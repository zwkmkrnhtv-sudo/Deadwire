// What tells you that a boss is about to strike: its body, the dust it stirs up, its lamp, and a sound for every moment.
// Nothing is painted on the floor. Whoever wants marks turns them on in the camera settings. The fights are in boss.js and howler.js.

const MODELS_ROCK=[["rockB",0x8b887f,[1.25,.95,1.1],[0,.42,0],[12,30,8],"stone"],["rockA",0x7b7870,[.7,.55,.65],[.42,.2,.2],[40,10,0],"stone"],cement(0x9a978d,.95,.14,.8,-.08,.84,-.02,9,0,-6),...[[.3,.5,.45,70,0,20],[-.35,.6,.35,60,0,-30],[.05,.9,-.35,-40,0,15]].map(([x,y,z,a,b,c])=>pipe(0x6a3f2c,.045,.8,x,y,z,a,b,c))];
MODELS.ramRock=MODELS_ROCK;

const bossCues=new WeakMap();
// True once for each attack, when it has come as far as `at`.
function cue(z,name,u,at) {
  let c=bossCues.get(z);
  if (!c || c.does!==z.does || z.t>c.t+.02) bossCues.set(z,c={ does:z.does, heard:new Set() });
  c.t=z.t;
  if (u<at || c.heard.has(name)) return false;
  c.heard.add(name);
  return true;
}
const bossSound=(name,z)=>playSound(name,z.x,z.z);
const nearShake=(z,most)=>{ if (!options.shake) return; const far=Math.hypot(z.x-game.hero.x,z.z-game.hero.z); lens.shake=Math.max(lens.shake,most*Math.max(0,1-far/22)); };
// A round shadow: dark nearly to its edge, which is soft.
function shadePicture() {
  const n=64, data=new Uint8Array(n*n*4);
  for (let y=0;y<n;y++) for (let x=0;x<n;x++) { const d=Math.hypot(x+.5-n/2,y+.5-n/2)/(n/2), v=clamp01((1-d)/.55); data.set([255,255,255,255*v*v*(3-2*v)],(y*n+x)*4); }
  const t=new THREE.DataTexture(data,n,n); t.magFilter=t.minFilter=THREE.LinearFilter; t.needsUpdate=true;
  return t;
}
// A soft dark or bright spot on the floor: a shadow that gathers, or the light of a lamp.
function floorSpot(name,x,z,wide,deep,turn,color,strong,bright=false) {
  const m=markMesh(name,()=>new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),color,strong);
  if (!m.material.map) { m.material.map=bright?roundPicture(false):shadePicture(); m.material.toneMapped=true; if (bright) m.material.blending=THREE.AdditiveBlending; m.material.needsUpdate=true; }
  m.material.opacity=strong; m.position.set(flatX(x),.07,z); m.rotation.y=turn; m.scale.set(wide,1,deep);
}
// A glow in the air that faces you, in a color of its own.
function warmGlow(name,x,y,z,size,color,strong) {
  const m=markMesh(name,()=>new THREE.PlaneGeometry(1,1),color,strong);
  if (!m.material.map) { m.material.map=roundPicture(false); m.material.blending=THREE.AdditiveBlending; m.material.needsUpdate=true; m.renderOrder=3; }
  m.material.opacity=strong; m.position.set(flatX(x),y,z); m.quaternion.copy(camera.quaternion); m.scale.setScalar(size);
}
// Grit that comes loose from the ceiling.
const ceilingGrit=(x,z,wide)=>{ const a=Math.random()*6.28, r=Math.sqrt(Math.random())*wide; puff(x+Math.sin(a)*r,2.9,z+Math.cos(a)*r,0x8d8a80,1,.5,.07); if (Math.random()<.3) dustAt(x+Math.sin(a)*r,2.7,z+Math.cos(a)*r,0x9a958a,1,.3,.7,.3); };

// ---------- The Ram ----------

function ramCues(z,does,u,dt,time,yaw,size) {
  const sx=Math.sin(yaw), sz=Math.cos(yaw), b=bunkerNow();
  if (does==="aim" || does==="charge") {          // the lamp on its helmet shows where it is looking
    let long=2; while (b && long<18 && !bunkerWall(b,z.x+sx*long,z.z+sz*long,.3)) long+=.5;
    const firm=does==="charge"?1:u>.64?1:.45+.2*Math.sin(time*9);
    floorSpot("ramLamp",z.x+sx*long*.55,z.z+sz*long*.55,2.6,long*1.15,yaw,0xffcf8a,.34*firm,true);
    warmGlow("ramEye",z.x+sx*1.1,1.35*size,z.z+sz*1.1,.5+.9*firm,0xffd9a0,.5*firm);
  }
  if (does==="aim") {
    for (const [name,at] of [["one",.1],["two",.32],["three",.52]]) if (cue(z,name,u,at)) { bossSound("hoof",z); dustAt(z.x-sx*1.5,.1,z.z-sz*1.5,0x9a958a,6,1.1,1.3,.5); puff(z.x-sx*1.2,.15,z.z-sz*1.2,0x77746b,5,4,.1); nearShake(z,.14); }
    if (cue(z,"set",u,.64)) { bossSound("clank",z); nearShake(z,.2); }
    if (Math.random()<dt*(6+16*u)) dustAt(z.x-sx*.9,1.5*size,z.z-sz*.9,0xc9c6bd,1,.5,.9,.28);          // steam from its back
  }
  if (does==="charge") {
    const c=poseOf(z); c.stomp=(c.stomp||0)-dt;
    if (c.stomp<=0) { c.stomp=.17; bossSound("stomp",z); nearShake(z,.3); dustAt(z.x,.1,z.z,0x9a958a,3,1.3,1.3,.42); ceilingGrit(z.x,z.z,2); }
  }
  if (does==="slam") {
    floorSpot("gloom",z.x,z.z,RAM.slamReach*2.5,RAM.slamReach*2.5,0,0x000000,.5*u);
    if (cue(z,"up",u,.02)) bossSound("heave",z);
    if (Math.random()<dt*26*u) ceilingGrit(z.x,z.z,RAM.slamReach);
  }
  if (does==="grab") {
    if (cue(z,"rip",u,.34)) { bossSound("crack",z); nearShake(z,.3); dustAt(z.x+sx*1.2,.1,z.z+sz*1.2,0xa8a59b,10,1.4,1.4,.5); puff(z.x+sx*1.2,.3,z.z+sz*1.2,0x85867f,12,5,.13); }
    if (cue(z,"lift",u,.62)) bossSound("heave",z);
    if (u>.34) { const up=clamp01((u-.34)/.4), k=up*up*(3-2*up); instance("ramRock",z.x+sx*(1.5-1.1*k),.1+3.5*k,z.z+sz*(1.5-1.1*k),yaw+.4,1); if (Math.random()<dt*9) puff(z.x+sx*.6,2.6*k+.4,z.z+sz*.6,0x85867f,1,1,.06); }
  }
  if (z.rock) {
    const r=z.rock, t=clamp01(r.t/RAM.rockFly), y=3.7*(1-t)+4.2*t*(1-t);
    instance("ramRock",r.x,y,r.z,time*3,1,t*5);
    floorSpot("rockShade",r.x,r.z,1.4+2.2*t,1.4+2.2*t,0,0x000000,.25+.4*t);
  }
}

// ---------- The Howler ----------

// Dust, flakes and scraps of paper that are pulled toward its mouth. Where they begin to move, the shout will still be heard.
function drawnIn(x,z,reach,strong) {
  if (dustBits.length>=230) return;
  const a=Math.random()*6.2832, far=reach*(.35+.65*Math.random()), life=.55+.25*Math.random(), paper=Math.random()<.25;
  chipColor.set(paper?0xd8d2bf:0x9fb0b2);
  dustBits.push({ x:flatX(x)+Math.sin(a)*far, y:.25+Math.random()*1.3, z:z+Math.cos(a)*far, r:chipColor.r,g:chipColor.g,b:chipColor.b, t:0, life, size:paper?.34:.75, a:(paper?.95:.42)*strong, vx:-Math.sin(a)*far*.8/life, vy:.9, vz:-Math.cos(a)*far*.8/life });
}
// The air itself rushes toward its mouth, in thin streaks. Behind a pillar there are none: there the shout can't reach you.
const STREAKS=70;
let airStreaks=null;
function airRush(b,z,u,time) {
  if (!airStreaks) {
    airStreaks=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:0xcfe4e4,transparent:true,opacity:.3,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}),STREAKS);
    airStreaks.frustumCulled=false; airStreaks.renderOrder=3; scene.add(airStreaks); marks.airStreaks=airStreaks;
  }
  airStreaks.visible=true; airStreaks.material.opacity=.1+.3*u;
  let n=0;
  for (let i=0;i<STREAKS*(look.level==="Low"?.5:1);i++) {
    const a=i*2.39996, run=(time*(.8+.5*u)+i*.7548)%1, far=.6+(HOWL.reach-.6)*(1-run*run), x=z.x+Math.sin(a)*far, zz=z.z+Math.cos(a)*far;
    if (run>.97 || b && !clearLine(b,z.x,z.z,x,zz,.1)) continue;
    transform.position.set(flatX(x),.5+1.1*run+.5*((i*.618)%1)*(1-run),zz); transform.rotation.set(0,a,0); transform.scale.set(.034,.034,(.35+1.5*run)*Math.min(1,(1-run)*6)*Math.min(1,run*8)+.01);
    transform.updateMatrix(); airStreaks.setMatrixAt(n++,transform.matrix);
  }
  airStreaks.count=n; airStreaks.instanceMatrix.needsUpdate=true;
}
function howlerCues(z,does,u,dt,time,yaw,size) {
  const sx=Math.sin(yaw), sz=Math.cos(yaw);
  if (does==="shout") {
    airRush(bunkerNow(),z,u,time);
    for (let n=dt*(50+150*u)*(look.level==="Low"?.5:1); n>0; n--) if (Math.random()<n) drawnIn(z.x,z.z,HOWL.reach,.5+.5*u);
    if (cue(z,"whine",u,.55)) bossSound("whine",z);
    if (u>.5 && Math.random()<dt*20) ceilingGrit(z.x,z.z,HOWL.reach*.6);
    nearShake(z,.1*u);
  }
  if (does==="swipe" && cue(z,"back",u,.05)) bossSound("swish",z);
  if (does==="leap") {
    if (cue(z,"claws",u,.06)) { bossSound("claws",z); dustAt(z.x,.1,z.z,0x9a958a,7,1.6,1.1,.45); }
    if (cue(z,"snarl",u,.56)) { bossSound("snarl",z); nearShake(z,.16); }
  }
  if (does==="leap" && u>.56 || does==="fly") floorSpot("landing",z.toX??z.x,z.toZ??z.z,HOWL.land*(does==="fly"?2.3:1.3),HOWL.land*(does==="fly"?2.3:1.3),0,0x000000,does==="fly"?.3+.35*u:.16);
}

Object.assign(SOUNDS,{
  hoof:()=>{ hiss(420,.22,.34,.8,"lowpass"); hiss(2200,.18,.1,1.4,"bandpass",.02,900); tone(70,42,.16,.2,"triangle"); },
  clank:()=>{ tone(410,390,.3,.1,"square"); tone(655,640,.22,.07,"square",.01); hiss(3000,.05,.16,2); },
  stomp:()=>{ tone(74,30,.2,.34,"triangle"); hiss(190,.16,.3,.7,"lowpass"); },
  heave:()=>{ tone(62,118,.8,.16,"sawtooth"); hiss(380,.85,.14,1.2,"bandpass",0,900); },
  crack:()=>{ hiss(700,.3,.4,.7,"lowpass"); for (let i=0;i<5;i++) hiss(1400+500*i,.04,.16,2.4,"bandpass",.03+.05*i); tone(88,36,.35,.3,"triangle"); },
  ripup:()=>{ tone(96,70,.5,.14,"sawtooth"); hiss(520,.4,.14,1,"bandpass"); },
  hurl:()=>{ hiss(420,.5,.26,1,"bandpass",0,1300); tone(130,70,.3,.14,"sawtooth"); },
  rockfall:()=>{ tone(90,26,.5,.36,"triangle"); hiss(260,.5,.42,.6,"lowpass"); for (let i=0;i<5;i++) hiss(1100+400*(i%3),.06,.12,1.8,"bandpass",.08+.07*i); },
  whine:()=>{ tone(900,2600,.8,.035,"sine"); tone(907,2630,.8,.03,"sine"); },
  swish:()=>hiss(500,.5,.16,1.3,"bandpass",0,1900),
  claws:()=>{ for (let i=0;i<4;i++) hiss(2600-300*i,.12,.12,3,"bandpass",i*.07,1500); },
  snarl:()=>{ tone(120,190,.4,.13,"sawtooth"); tone(127,201,.4,.1,"sawtooth"); hiss(900,.4,.13,1.6); },
});
