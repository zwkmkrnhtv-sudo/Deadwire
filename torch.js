// The headlamp, and the light on a gun: a real cone of light where you look, with shadows behind everything in it, and a faint beam in the air.

let torch=null, torchBeam=null;
const torchNow={on:0};
function setUpTorch() {
  torch=new THREE.SpotLight(0xfff3df,0,21,.47,.62,1.15);
  torch.shadow.mapSize.set(768,768); torch.shadow.camera.near=.5; torch.shadow.camera.far=21; torch.shadow.bias=-.002; torch.shadow.normalBias=.03; torch.shadow.autoUpdate=false;
  scene.add(torch,torch.target);
  // Dense in the middle and at the lamp, nothing at the edges: each side of the cone only shows where you look through a lot of it.
  const n=28, far=10, wide=Math.tan(.4)*far, points=[], out=[];
  for (let i=0;i<n;i++) for (const [a,z] of [[i,0],[i,1],[i+1,1],[i,0],[i+1,1],[i+1,0]]) { const t=a/n*6.283, r=.05+z*wide; points.push(Math.cos(t)*r,Math.sin(t)*r,far*z); out.push(Math.cos(t),Math.sin(t),-.4); }
  const shape=new THREE.BufferGeometry();
  shape.setAttribute("position",new THREE.Float32BufferAttribute(points,3)); shape.setAttribute("normal",new THREE.Float32BufferAttribute(out,3));
  torchBeam=new THREE.Mesh(shape,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{strength:{value:0},clock:shared.clock},
    vertexShader:`varying float vFar; varying vec3 vOut,vSee,vAt; void main() { vFar=position.z/10.; vAt=(modelMatrix*vec4(position,1.)).xyz; vOut=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.); vSee=normalize(-p.xyz); gl_Position=projectionMatrix*p; }`,
    fragmentShader:`uniform float strength,clock; varying float vFar; varying vec3 vOut,vSee,vAt;
      void main() {
        float through=pow(abs(dot(normalize(vOut),normalize(vSee))),2.6), drift=.78+.22*sin(vAt.x*1.7+clock*.5+sin(vAt.z*2.1-clock*.35)*1.6);
        gl_FragColor=vec4(vec3(1.,.95,.82)*strength*through*drift*pow(max(0.,1.-vFar),1.7),1.);
      }`}));
  torchBeam.frustumCulled=false; torchBeam.renderOrder=3; torchBeam.visible=false;
  scene.add(torchBeam);
}
// Shadows of the lamp cost a picture of their own, so phones go without.
function dressTorch() { if (torch) torch.castShadow=(look.level==="High" || look.level==="Ultra") && options.shadows!=="Off"; }
const torchWay=new THREE.Vector3();
function drawTorch(hero,below,dt) {
  const car=carNow();
  if (car) {
    torchNow.on+=((car.works!==false?below?1:clamp01(night*1.3-.15):0)-torchNow.on)*(1-Math.exp(-dt*9));
    const on=torchNow.on<.01?0:torchNow.on;
    carLamps(car,on); torch.shadow.needsUpdate=torch.castShadow && on>0; torchBeam.visible=on>0;
    if (on) { torchBeam.position.copy(torch.position); torchBeam.lookAt(torch.target.position); torchBeam.material.uniforms.strength.value=on*(.07+.16*(typeof weather==="undefined"?0:weather.fog+.5*weather.rain)); }
    return;
  }
  torch.angle=.47; torch.distance=torch.shadow.camera.far=21;
  const ready=!(hero.resting>0) && !hero.dead, head=ITEMS[game.gear.extra?.key]?.light && ready, onGun=!head && ready && !building() && !!gunOf(held())?.light, worn=head || onGun, want=worn?below?1:clamp01(night*1.3-.15):0;
  torchNow.on+=(want-torchNow.on)*(1-Math.exp(-dt*9));
  const on=torchNow.on<.01?0:torchNow.on, yaw=poseOf(hero).yaw, x=flatX(hero.x), y=floorAt(hero.x,hero.z)+(towerOf(hero)?TOWER_UP:0), sneaks=.35*(poseOf(hero).sneak||0);
  torch.intensity=on*125;
  torch.shadow.needsUpdate=torch.castShadow && on>0;
  torchBeam.visible=on>0;
  if (!on) return;
  torch.position.set(x+Math.sin(yaw)*.3,y+(onGun?1.42:1.9)-sneaks,hero.z+Math.cos(yaw)*.3);
  const far=towerOf(hero)?10:7;              // from a watchtower you light up the ground further away
  torch.target.position.set(x+Math.sin(yaw)*far,y+.35-(towerOf(hero)?TOWER_UP:0),hero.z+Math.cos(yaw)*far);
  torchBeam.position.copy(torch.position);
  torchBeam.lookAt(torch.target.position);
  const thick=typeof weather==="undefined"?0:weather.fog+.5*weather.rain;
  torchBeam.material.uniforms.strength.value=on*(.085+.16*thick)*(siteInside(hero.x,hero.z)?.6:1);
}
