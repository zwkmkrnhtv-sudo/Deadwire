// What stays behind where somebody walked: prints of boots in soft earth, dirt carried onto the street and into rooms,
// and wet soles in the rain. One mesh for all of them. A print costs something only when it is made.

const TRACKS={most:{Low:40,Medium:110,High:220,Ultra:320}, life:38, far:22};
let tracks=null;
function solePicture() {                 // left half: a boot with its tread. right half: a foot that was dragged
  const w=64, h=64, data=new Uint8Array(w*h*4);
  for (let y=0;y<h;y++) for (let x=0;x<w;x++) {
    const v=y/h*2-1, boot=x<32, u=((x%32)+.5)/16-1;
    let a;
    if (boot) {
      const ball=1-Math.hypot((u-.05)/.62,(v-.36)/.52), heel=1-Math.hypot(u/.5,(v+.62)/.3), waist=Math.abs(u)<.3 && v>-.5 && v<.1?.3:0;
      a=Math.max(step01(0,.16,ball),step01(0,.2,heel),waist)*(Math.sin(v*34)>-.25?1:.45);
    } else a=step01(0,.35,1-Math.hypot(u/.42,v/.96))*(.55+.45*Math.sin(u*13+v*2));
    data.set([255,255,255,255*clamp01(a)],(y*w+x)*4);
  }
  const t=new THREE.DataTexture(data,w,h); t.magFilter=THREE.LinearFilter; t.minFilter=THREE.LinearMipmapLinearFilter; t.generateMipmaps=true; t.needsUpdate=true;
  return t;
}
function setUpTracks() {
  const most=TRACKS.most.Ultra, shape=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  shape.setAttribute("look",new THREE.InstancedBufferAttribute(new Float32Array(most*4),4));      // when it was made, how dark, which picture, how long it stays
  const paint=new THREE.ShaderMaterial({ transparent:true, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2, uniforms:{clock:shared.clock,sole:{value:solePicture()}},
    vertexShader:`attribute vec4 look; uniform float clock; varying vec2 vAt; varying float vDark, vMud;
      void main() {
        vMud=step(1.5,look.z);
        float age=clock-look.x;
        vDark=look.y*(1.-smoothstep(look.w*.45,look.w,age))*step(0.,age);
        vAt=vec2((uv.x+look.z-2.*vMud)*.5,1.-uv.y);
        gl_Position=vDark<.01?vec4(2.,2.,2.,1.):projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`uniform sampler2D sole; varying vec2 vAt; varying float vDark, vMud;
      void main() {                 // pressed into the earth it is dark with a raised edge; carried onto a street it is dried mud
        float a=texture2D(sole,vAt).a, edge=max(0.,texture2D(sole,vAt+vec2(.03,.05)).a-a);
        vec3 pressed=mix(vec3(.010,.008,.006),vec3(.30,.24,.17),clamp(edge*1.4-a,0.,1.));
        gl_FragColor=vec4(mix(pressed,vec3(.040,.023,.011),vMud),max(a,edge*.55*(1.-vMud))*vDark);
      }`});
  tracks=new THREE.InstancedMesh(shape,paint,most);
  tracks.frustumCulled=false; tracks.count=0; tracks.renderOrder=1; tracks.at=0; tracks.carried=new WeakMap();
  scene.add(tracks);
}
// How clearly somebody's foot shows here, and how long it stays.
const printHere={dark:0,life:0,mud:0};
function readGround(x,z,who) {
  const on=ground(x,z), wet=typeof weather==="undefined"?0:weather.rain, carried=tracks.carried.get(who)||0;
  printHere.dark=0; printHere.mud=0; printHere.life=TRACKS.life*(1-.6*wet);
  if (on==="puddle") { tracks.carried.set(who,9); return; }
  if (on==="hard" || on==="wood") {      // only what the soles brought along
    printHere.dark=.62*Math.min(1,carried/7); printHere.mud=2; printHere.life=TRACKS.life*.8;
    if (wet>.3 && on==="hard" && !siteInside(x,z)) { printHere.dark=Math.max(printHere.dark*.6,.35); printHere.mud=0; printHere.life=5; }
    tracks.carried.set(who,Math.max(0,carried-1));
    return;
  }
  const s=groundAt(x,z), soft=s.dirt*(1-.6*s.gravel);
  printHere.dark=.16+.7*soft+.2*wet*(1-s.gravel);
  if (soft>.3 || wet>.4) tracks.carried.set(who,Math.min(9,carried+3));
}
// Another world, or an older save: nobody has walked there yet. With less detail chosen, the prints over the limit go at once.
function tidyTracks() {
  if (!tracks) return;
  const most=TRACKS.most[look.level]||110;
  if (tracks.game!==game) { tracks.game=game; tracks.count=tracks.at=0; tracks.carried=new WeakMap(); }
  if (tracks.count>most) { tracks.count=most; tracks.at%=most; }
}
const trackTurn=new THREE.Quaternion(), trackLean=new THREE.Quaternion();
function leavePrint(who,foot,size,dragged) {
  if (!tracks || flat || levelOf(who.x) || isUnder(who.x) || homeInterior(foot.x,foot.z)) return;
  readGround(foot.x,foot.z,who);
  if (printHere.dark<.05) return;
  const most=TRACKS.most[look.level]||110, i=tracks.at=(tracks.at+1)%most, house=siteInside(foot.x,foot.z), long=(dragged?.5:.34)*size, a=tracks.geometry.attributes.look;
  transform.position.set(foot.x+Math.sin(foot.yaw)*.07*size,foot.y+.03,foot.z+Math.cos(foot.yaw)*.07*size);
  trackLean.setFromUnitVectors(UP,house?UP:slope(foot.x,foot.z));
  transform.quaternion.copy(trackLean).multiply(trackTurn.setFromAxisAngle(UP,foot.yaw));
  transform.scale.set(.2*size,1,long*1.12);
  transform.updateMatrix();
  tracks.setMatrixAt(i,transform.matrix);
  a.setXYZW(i,shared.clock.value,Math.min(.95,printHere.dark*1.35),(dragged?1:0)+printHere.mud,printHere.life);
  tracks.count=Math.max(tracks.count,i+1);
  tracks.instanceMatrix.needsUpdate=a.needsUpdate=true;
}
// Everybody whose feet came down since the last picture.
function printsOf(who,size,limp=0) {
  const feet=poseOf(who).feet;
  if (!feet) return;
  for (const foot of [feet.L,feet.R]) if (foot.trod) {
    foot.trod=false;
    if (!levelOf(who.x) && look.level!=="Low" && inView(foot.x,foot.z)) stirUp(who,foot,poseOf(who).speed||0);
    if (Math.abs(foot.x-flatX(game.hero.x))+Math.abs(foot.z-game.hero.z)<TRACKS.far) leavePrint(who,foot,size,foot===feet.L && limp>.35);
  }
}
