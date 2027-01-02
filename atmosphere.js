// Light, weather and the film look, from sunrise to deep night, and the graphics settings that decide
// how much of it a phone or a computer has to draw.

// ---------- Graphics settings ----------

// sharp: most pixels for each point of the screen. cover: how far plants are drawn. farTrees: from here on, simpler trees.
const LOOKS={
  Low:   {sharp:1,   cover:15, grass:.3, plants:.6, grassRoom:1500,  farTrees:16, shadowEvery:3, fullBody:0, depth:false},
  Medium:{sharp:1.5, cover:22, grass:.62,plants:1,  grassRoom:6000,  farTrees:30, shadowEvery:2, fullBody:9, depth:false},
  High:  {sharp:2,   cover:30, grass:1,  plants:1,  grassRoom:18000, farTrees:46, shadowEvery:1, fullBody:20, depth:true},
  Ultra: {sharp:2.5, cover:42, grass:1.3,plants:1.3,grassRoom:42000, farTrees:80, shadowEvery:1, fullBody:40, depth:true},
};
const look={level:"Medium",...LOOKS.Medium};
let saving=0;                            // steps taken to save work on a slow device

// Until the player chooses: Medium on a phone or tablet, High on a computer.
function chooseLook() {
  if(options.auto===false) return Object.assign(look,LOOKS[options.quality],{level:options.quality});
  options.auto=true;
  options.quality=matchMedia("(pointer:coarse)").matches?"Medium":"High";
  if(options.shadows!=="Off") options.shadows=options.quality;
  Object.assign(look,LOOKS[options.quality],{level:options.quality});
}
function applyLook() {
  chooseLook();
  saving=0;
  look.grass*=options.plants; look.plants=Math.min(1.25,look.plants*options.plants);
  cover.dirty=true;
  renderer.setPixelRatio(Math.min(devicePixelRatio,look.sharp)*options.sharpness);
  sun.castShadow=options.shadows!=="Off";
  dressTorch();
  const size=look.level==="Ultra"?4096:options.shadows==="High"?2048:look.level==="Low"?1024:1536;
  if(sun.shadow.mapSize.x!==size) {
    sun.shadow.mapSize.set(size,size);
    sun.shadow.map?.dispose();
    sun.shadow.map=null;
  }
  scene.traverse(one=>{ if(one.paintName) one.material=materialOf(one.paintName); });
  readPictures();
  dressCrowds();
  resizeView();
  buildPrograms();
}
// Builds every drawing program now, in the menu, and not in the middle of a fight. Drawing into a picture first needs other programs.
function buildPrograms() {
  if(!viewReady) return;
  if(look.depth) renderer.setRenderTarget(deep.picture);
  renderer.compile(scene,camera);
  renderer.setRenderTarget(null);
}
// Slow for a few seconds: give up a little beauty at a time, so the game stays smooth.
function drawLess() {
  saving++;
  if(look.depth) look.depth=false;
  else if(renderer.getPixelRatio()>1.25) renderer.setPixelRatio(1.25);
  else if(look.cover>16) Object.assign(look,{cover:16,grass:look.grass*.6,farTrees:16});
  else if(renderer.getPixelRatio()>1) renderer.setPixelRatio(1);
  else if(saving<7) renderer.setPixelRatio(.8);
  else sun.castShadow=false;
  cover.dirty=true;
  resizeView();
}

// ---------- The film look ----------

// Bright spots roll off softly, shadows lean cool and light leans warm. It costs nothing extra to draw.
THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace(
  "vec3 CustomToneMapping( vec3 color ) { return color; }",`uniform float moonlit;
  vec3 CustomToneMapping(vec3 color) {
    float moon=moonlit<1.5?moonlit:0., goggles=max(0.,moonlit-2.);      // 2 and up: night goggles, garrisonlook.js
    vec3 x=max(color*toneMappingExposure*1.12,0.);
    vec3 film=(x*(2.35*x+.09))/(x*(2.3*x+.62)+.15);       // a little light stays in the shadows
    float light=dot(film,vec3(.2126,.7152,.0722));
    float warm=smoothstep(.62,1.05,(film.r+.01)/(film.b+.01));
    film=mix(film,light*vec3(.66,.95,1.38),moon*.55*(1.-smoothstep(.14,.42,light))*(1.-warm));      // by moonlight the eye sees little color. Lamps and fires keep theirs
    film.g+=moon*1.4*max(0.,min(film.r,film.b*1.15)*1.03-film.g);
    film.b=mix(film.b,max(0.,min(film.b,film.g-.7*max(0.,film.r-film.g))),min(1.,moon*2.)*.5);                      // where lamplight fades into moonlight, nothing turns pink
    film*=mix(vec3(.965,.995,1.04),vec3(1.02,1.,.965),smoothstep(.04,.5,light));
    if (goggles>0.) { float seen=pow(clamp(light*1.7-.008,0.,1.),.82); film=mix(film,vec3(.34,1.,.44)*seen+vec3(.25,.3,.25)*smoothstep(.72,1.,seen),goggles); }
    return clamp(film,0.,1.);
  }`);

// ---------- Sun, moon, mist ----------

const HOURS={
  day:    {sun:0xffe9c6, power:5.9, sky:0xaac6e6, ground:0x85765c, fill:1.95, air:0xa3b0b4, mist:.08, wind:1.1},
  dawn:   {sun:0xffc88e, power:7.6, sky:0xb0bcd6, ground:0x7d6d58, fill:2.2,  air:0xb8a892, mist:.32, wind:.7},
  sunset: {sun:0xffa662, power:8.6, sky:0xa9aecb, ground:0x7d6a5a, fill:2.05,  air:0xb8987a, mist:.14, wind:1.1},
  night:  {sun:0x86bfe0, power:3.5, sky:0x3f7096, ground:0x2b3a40, fill:1.9, air:0x101c2e, mist:.13, wind:.8},
};
for(const hour of Object.values(HOURS)) for(const key of ["sun","sky","ground","air"]) hour[key]=new THREE.Color(hour[key]);
const air={sun:new THREE.Color(),sky:new THREE.Color(),ground:new THREE.Color(),air:new THREE.Color(),power:0,fill:0,mist:0,wind:0};
const greyAir=new THREE.Color(), RUSTY={moon:new THREE.Color(0xffa27a),haze:new THREE.Color(0x4a2f2a)};
const sunWay=new THREE.Vector3(), sideWay=new THREE.Vector3(), upWay=new THREE.Vector3(), spotAt=new THREE.Vector3();

function blendHours(shares) {
  for(const key of ["sun","sky","ground","air"]) air[key].setRGB(0,0,0);
  air.power=air.fill=air.mist=air.wind=0;
  for(const [name,share] of Object.entries(shares)) {
    if(share<=0) continue;
    const hour=HOURS[name];
    for(const key of ["sun","sky","ground","air"]) { air[key].r+=hour[key].r*share; air[key].g+=hour[key].g*share; air[key].b+=hour[key].b*share; }
    for(const key of ["power","fill","mist","wind"]) air[key]+=hour[key]*share;
  }
}
function drawLight(dt, time) {
  const day=game.phase==="day";
  const fraction=clamp01(game.elapsed/(day?dayLong():nightLong()));
  const dawn=day?step01(.16,0,fraction):0, dusk=day?step01(.76,.95,fraction):0, dark=day?step01(.96,1.02,fraction):0;
  // How dark it is, for the lamps: they come on at dusk and go out after sunrise.
  const goal=isUnder(game.hero.x)?1:day?Math.max(dusk*.5+dark,dawn*.35):1;
  night+=(goal-night)*(1-Math.exp(-dt*3)); shared.dark.value=night;
  const alert=!day && hordeDay();
  blendHours(day?{dawn,sunset:dusk*(1-dark),night:dark,day:1-dawn-dusk*(1-dark)-dark}:
    {sunset:step01(.07,0,fraction)*.5,dawn:step01(.93,1,fraction)*.8,night:1-step01(.07,0,fraction)*.5-step01(.93,1,fraction)*.8});
  // On a horde night the moon comes up rusty behind the smoke.
  if(alert) { const deep=step01(.02,.14,fraction)*step01(1,.94,fraction); air.sun.lerp(RUSTY.moon,.16*deep); air.air.lerp(RUSTY.haze,.5*deep); air.power*=1+.5*deep; air.fill*=1+.05*deep; }
  // Clouds take the sun and turn everything a little grey; lightning lights it all up for a moment.
  updateWeather(dt);
  const {cloud,fog,rain,flash}=weather, dull=Math.max(cloud,fog*.7);
  air.power*=1-.6*dull; air.fill*=1+.22*dull*(1-night)+flash*(options.calm?.25:1.6);
  for(const key of ["sky","ground","air"]) { const c=air[key], g=c.r*.3+c.g*.55+c.b*.15; c.lerp(greyAir.setRGB(g*.97,g,g*1.05),dull*.55); }
  air.air.multiplyScalar(1-.16*rain); air.mist=Math.min(.95,air.mist+fog*.7+rain*.18); air.wind*=1+rain*.7+weather.storm*.8;
  const cellar=levelOf(game.hero.x)<0;    // no sky down there, only what falls down the stairs
  if(cellar) { air.power=1.3; air.fill=1.7; air.mist=0; air.sun.setHex(0xd8cbb0); air.sky.setHex(0x8f8a7c); air.ground.setHex(0x3a3630); air.air.setHex(0x060707); }
  // The sun crosses the sky from east to west. At the change to moonlight it is faint, so the jump doesn't show.
  if(day) { const a=.35+fraction*2.45; sunWay.set(Math.cos(a)*.95-.42,Math.sin(a)*.95+.26-.34*Math.max(dawn,dusk),.6); }      // low sun, long shadows, in the morning and the evening
  else sunWay.set(.85-fraction*.4,1.15,.3);
  const faint=day?step01(1,.965,fraction)*(.45+.55*step01(0,.03,fraction)):step01(0,.05,fraction)*step01(1,.96,fraction);
  shared.moonlit.value=isUnder(game.hero.x) || cellar?0:.5*(day?dark:1-step01(.07,0,fraction)*.8-step01(.93,1,fraction)*.8);
  sun.color.copy(air.sun);
  sun.intensity=air.power*(.12+.88*faint);
  sky.color.copy(air.sky);
  sky.groundColor.copy(air.ground);
  sky.intensity=air.fill*1.3;
  updateGoggles(dt);
  // Keep the shadow picture on whole pixels as you walk, or its edges shimmer.
  sunWay.normalize();
  const wide=Math.min(46,(camera.aspect<1?27:31)*Math.max(.85,options.zoom)), box=sun.shadow.camera, pixel=2*wide/sun.shadow.mapSize.x;
  if(box.right!==wide) { Object.assign(box,{left:-wide,right:wide,top:wide,bottom:-wide,near:1,far:130}); box.updateProjectionMatrix(); }
  sideWay.crossVectors(UP,sunWay).normalize();
  upWay.crossVectors(sunWay,sideWay);
  spotAt.set(lens.x-lens.toEyeX*5,0,lens.z-lens.toEyeZ*5);
  spotAt.addScaledVector(sideWay,-(spotAt.dot(sideWay)%pixel)).addScaledVector(upWay,-(spotAt.dot(upWay)%pixel));
  sun.target.position.copy(spotAt);
  sun.position.copy(spotAt).addScaledVector(sunWay,62);
  // Haze starts behind the player, however far the camera stands.
  const eye=camera.position.distanceTo(shared.hero.value), reach=options.distance*(1-.42*fog-.12*rain);
  shared.hazeSpan.value.set(eye+4-night*4,eye+reach*1.02-night*8);
  shared.mist.value.set(air.air.r,air.air.g,air.air.b,air.mist);
  // Cloud shadows: most on a bright day with some wind, none at night, under a closed sky or indoors.
  const sky0=cellar||isUnder(game.hero.x)||homeInterior(flatX(game.hero.x),game.hero.z)||siteInside(game.hero.x,game.hero.z)?0:.36*(1-night)*(1-dull);
  shared.clouds.value.set(time*.028,time*.011,shared.clouds.value.z+(sky0-shared.clouds.value.z)*(1-Math.exp(-dt*1.5)));
  shared.clock.value=time;
  shared.wind.value=air.wind;
  scene.background.copy(air.air);
  scene.fog.color.copy(air.air);
  scene.fog.near=eye+8; scene.fog.far=eye+reach+14;
  const flame=1+.05*Math.sin(time*9)+.04*Math.sin(time*23.7);
  houseGlow.color.set(alert?0xff9a44:0xffb050);
  houseGlow.intensity=night*(homeInterior(flatX(game.hero.x),game.hero.z)?72:185)*flame*(game.houseHp>0?1:0);
  materialOf("halo").opacity=night*(look.depth?.34:.55)*flame;
  materialOf("warmth").opacity=.10+night*(look.depth?.10:.3);
  materialOf("lightPool").opacity=night*(look.depth?.95:.5);          // without the last pass, light is added after the film look and counts for more
  materialOf("glow").color.setScalar(.75+.5*night);
  if(isUnder(game.hero.x)) { underLight(); sky.intensity*=1+1.1*goggleNow; } else { materialOf("halo").color.setHex(0xffb669); materialOf("lightPool").color.setHex(look.depth?0xffd9a0:0xffbe78); }
  updateDust(time); if(cellar) dust.visible=false;
  drawRain();
}

// A glow that always faces the camera.
function glowAt(x,y,z,size) { instance("halo",x,y,z,lens.yaw,size,-lens.tilt); }
// Light on the ground below a lamp.
function poolAt(x,z,size) { if (night>.1 && look.level!=="Low") for (const part of [1,.9,.55]) addMatrix("lightPool",flatMatrix(x,z,0,size*part,size*part,.4)); }
let homeSpot=null;
function homeShadow() {
  if(!homeSpot) { transform.position.set(0,.03,-2); transform.rotation.set(0,0,0); transform.scale.set(4.6,1,6.9); transform.updateMatrix(); homeSpot=transform.matrix.clone(); }
  return homeSpot;
}

// ---------- Dust and seeds in the air by day, fireflies at night ----------

let dust=null;
function setUpDust() {
  const many=90,spots=new Float32Array(many*3),r=landscapeSeed(55);
  for(let i=0;i<spots.length;i++) spots[i]=r();
  const shape=new THREE.BufferGeometry();
  shape.setAttribute("position",new THREE.BufferAttribute(spots,3));
  dust=new THREE.Points(shape,new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{clock:shared.clock,hero:shared.hero,color:{value:new THREE.Color()},strength:{value:0},night:{value:0},size:{value:3}},
    vertexShader:`uniform float clock,size,night; uniform vec3 hero; varying float vShow;
      void main() {
        vec3 room=vec3(40.,5.,34.), p=position*room;
        p+=vec3(clock*(.5+position.y*.5),sin(clock*.6+position.x*40.)*.5,clock*.16);
        p.xz=mod(p.xz-hero.xz+room.xz*.5,room.xz)-room.xz*.5;
        vShow=smoothstep(20.,13.,length(p.xz))*mix(.6+.4*sin(clock+position.z*60.),max(0.,sin(clock*1.6+position.z*90.)),night);
        gl_Position=projectionMatrix*viewMatrix*vec4(hero.x+p.x,hero.y-.6+p.y,hero.z+p.z,1.);
        gl_PointSize=size;
      }`,
    fragmentShader:`uniform vec3 color; uniform float strength; varying float vShow;
      void main() { float d=length(gl_PointCoord-.5); gl_FragColor=vec4(color,smoothstep(.5,.1,d)*vShow*strength); }`,
  }));
  dust.frustumCulled=false;
  dust.renderOrder=4;
  scene.add(dust);
}
function updateDust() {
  const u=dust.material.uniforms;
  dust.visible=!isUnder(game.hero.x) && look.level!=="Low" && weather.rain<.2;
  u.night.value=night;
  u.color.value.setRGB(.95,.9-.02*night,.72-.45*night);
  u.strength.value=.34+.4*night;
  u.size.value=renderer.getPixelRatio()*(2.4+night*1.6);
}

// ---------- Soft shade in corners (High only) ----------

// The world is drawn into a picture first. A second, smaller pass looks at how deep each spot lies and
// darkens corners and the foot of things. The last pass puts both on the screen with the film look.
let deep=null, drawCount=0, triangleCount=0;
function setUpDepthPass() {
  const picture=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4});
  picture.depthTexture=new THREE.DepthTexture(4,4);
  const shade=new THREE.WebGLRenderTarget(2,2,{depthBuffer:false});
  const wall=new THREE.PlaneGeometry(2,2), eye=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const vertexShader="varying vec2 at; void main() { at=uv; gl_Position=vec4(position.xy,0.,1.); }";
  const pass=(uniforms,fragmentShader,toneMapped)=>{
    const material=new THREE.ShaderMaterial({uniforms,vertexShader,fragmentShader,depthTest:false,depthWrite:false,toneMapped});
    const stage=new THREE.Scene();
    stage.add(new THREE.Mesh(wall,material));
    return {stage,uniforms};
  };
  const depth={value:picture.depthTexture}, near={value:1}, far={value:1}, texel={value:new THREE.Vector2()}, lens={value:new THREE.Vector2()};
  const DEPTH="uniform sampler2D depth; uniform float near,far; float deepAt(vec2 p) { float z=texture2D(depth,p).x; return near*far/(far-z*(far-near)); }";
  deep={picture,shade,eye,near,far,texel,lens,
    corners:pass({depth,near,far,texel,lens},`varying vec2 at; uniform vec2 texel,lens; ${DEPTH}
      vec3 spot(vec2 p) { float d=deepAt(p); return vec3((p*2.-1.)*lens*d,-d); }
      void main() {
        vec3 here=spot(at), a=spot(at+vec2(texel.x,0.))-here, b=here-spot(at-vec2(texel.x,0.)), c=spot(at+vec2(0.,texel.y))-here, d=here-spot(at-vec2(0.,texel.y));
        vec3 facing=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
        vec2 cell=mod(floor(gl_FragCoord.xy),4.);
        float turn=(cell.x+cell.y*4.)*2.3999, reach=.95/(-here.z), hidden=0.;
        for(int i=0;i<12;i++) {
          float t=(float(i)+.5)/12., angle=turn+float(i)*2.3999;
          vec3 way=spot(at+vec2(cos(angle),sin(angle))/lens*.5*reach*sqrt(t))-here;
          float far2=dot(way,way);
          hidden+=max(0.,dot(way,facing)/sqrt(far2+.0004)-.12)*smoothstep(2.2,.2,far2);
        }
        gl_FragColor=vec4(vec3(1.-hidden/12.*1.9),1.);
      }`,false),
    last:pass({moonlit:shared.moonlit,depth,near,far,texel,picture:{value:picture.texture},shade:{value:shade.texture}},`varying vec2 at; uniform sampler2D picture,shade; uniform vec2 texel; ${DEPTH}
      void main() {
        float here=deepAt(at), sum=0., all=0.;
        for(int x=0;x<4;x++) for(int y=0;y<4;y++) {
          vec2 p=at+(vec2(x,y)-1.5)*texel;
          float w=.02+step(abs(deepAt(p)-here),.45);
          sum+=texture2D(shade,p).r*w; all+=w;
        }
        vec3 color=texture2D(picture,at).rgb;
        float dim=clamp(sum/all,0.,1.);
        color*=mix(vec3(.34,.31,.29),vec3(1.),dim);
        vec2 corner=at-.5;
        color*=1.-.14*smoothstep(.2,.62,corner.x*corner.x+corner.y*corner.y);
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,true)};
}
function resizeDepthPass() {
  if(!look.depth) return;
  if(!deep) setUpDepthPass();
  const size=renderer.getDrawingBufferSize(new THREE.Vector2());
  if(deep.picture.width===size.x && deep.picture.height===size.y) return;
  deep.picture.setSize(size.x,size.y);
  deep.shade.setSize(Math.ceil(size.x/2),Math.ceil(size.y/2));
  deep.texel.value.set(2/size.x,2/size.y);
}
let shadowTurn=0;
function renderScene() {
  // Phones redraw the shadows every second or third frame. Nobody can see that, and it saves a lot of work.
  renderer.shadowMap.autoUpdate=look.shadowEvery===1;
  if(shadowTurn++%look.shadowEvery===0) renderer.shadowMap.needsUpdate=true;
  renderer.info.autoReset=false; renderer.info.reset();          // one count for all passes together
  if(!look.depth) { renderer.render(scene,camera); meterDraws(); return; }
  const tall=Math.tan(camera.fov*Math.PI/360);
  deep.lens.value.set(tall*camera.aspect,tall);
  deep.near.value=camera.near; deep.far.value=camera.far;
  renderer.setRenderTarget(deep.picture);
  renderer.render(scene,camera);
  renderer.setRenderTarget(deep.shade);
  renderer.render(deep.corners.stage,deep.eye);
  renderer.setRenderTarget(null);
  renderer.render(deep.last.stage,deep.eye);
  meterDraws();
}
