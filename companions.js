// How the bosses, your friends and the cage look and move, and the marks on the floor that warn you.

// ---------- What they wear ----------

// These sit on the body as it stands straight, so they follow its bones.
const horn=s=>[part(cord([[s*.1,1.86,.02],[s*.3,1.92,.06],[s*.44,1.82,.2],[s*.46,1.64,.38],[s*.36,1.52,.52],[s*.24,1.5,.58]],.13,18),0x6f7472,"metal"),["cone",0xb9beb8,[.13,.26,.13],[s*.17,1.5,.63],[70,0,-s*52],"metal"],...repeat(3,i=>["tube",0xc8952f,[.16,.05,.16],[s*(.3+i*.075),1.91-i*.045,.07+i*.06],[i*24,0,-s*(78-i*22)],"metal"])];
Object.assign(MODELS,{
  ramHead:[part(skin([[1.6,.17,.15],[1.7,.185,.18],[1.8,.18,.18],[1.88,.14,.14],[1.93,.05,.05]].map(([y,w,d])=>circle(12,w,d).map(([a,c])=>[a,y,c+.02])),{sharp:40,fine:1,paint:rusty(0x7c8482,.35)}),0xffffff,"metal"),
    steel(0x59605f,.4,.26,.07,0,1.76,.23,-14),steel(0x4c5355,.32,.1,.08,0,1.62,.24,10),...repeat(4,i=>["tube",0xb9beb8,[.045,.05,.045],[(i%2?1:-1)*.15,1.68+(i>1?.15:0),.27],[80,0,0],"metal"]),
    ...sides.flatMap(horn),pipe(0x3a3f40,.03,.4,.1,2.08,-.08,-12,0,-16),pipe(0x3a3f40,.025,.2,-.12,2.0,-.08,20,0,40),...repeat(3,i=>part(cord([[wobble(i,.08),1.62,-.14],[wobble(i+2,.1),1.5,-.3],[wobble(i+4,.12),1.38,-.34]],.03,8),[0xa8402a,0x2b3336,0xc9a24a][i],"plain"))],
  ramEyes:[["box",0xff3a1c,[.3,.035,.02],[0,1.715,.275],[-14,0,0]]],
  ramBack:[steel(0x4c5355,.5,.62,.16,0,1.24,-.33,6),...sides.map(s=>["tube",0x3a3f40,[.2,.62,.2],[s*.17,1.24,-.46],[6,0,0],"metal"]),...sides.flatMap(s=>repeat(5,i=>["tube",[0xb8682c,0xd07a38][i%2],[.29,.055,.29],[s*.17,1.02+i*.11,-.44-i*.012],[6,0,0],"metal"])),
    ...sides.map(s=>steel(0x5b4a38,.09,.7,.04,s*.2,1.24,.27,0,0,s*9)),steel(0x5b4a38,.62,.09,.04,0,1.06,.28),steel(0x9aa09c,.13,.13,.05,0,1.06,.3),...repeat(5,i=>["tube",0x59605f,[.1,.03,.14],[.3,1.0-i*.09,.24-.01*i],[90*(i%2),0,90*(i%2)],"metal"])],
  ramCoils:[...sides.map(s=>["ball",0xff8a2a,[.17,.17,.17],[s*.17,1.62,-.5]]),...sides.map(s=>["tube",0xff8a2a,[.215,.5,.215],[s*.17,1.24,-.47],[6,0,0]])],
  ramArmL:shoulder(1), ramArmR:shoulder(-1), ramFistL:cuff(1), ramFistR:cuff(-1),
  // A friend: a slim ring around the head with a visor, an aerial and a small pack.
  rig:[part(lathe([[.128,-.045],[.146,-.03],[.146,.03],[.128,.045]],{n:16,sharp:40,paint:rusty(0xaab4b2,.05)}),0xffffff,"metal",[0,1.765,.0]),...sides.map(s=>steel(0x3a4a4e,.05,.13,.13,s*.145,1.75,-.01)),steel(0x3a4a4e,.07,.09,.07,0,1.79,-.15),pipe(0x59605f,.016,.36,.145,1.98,-.03),steel(0x2b3336,.2,.24,.09,0,1.3,-.2),pipe(0x23282a,.022,.42,.05,1.56,-.19,8)],
  rigLight:[["box",0x59d0e8,[.21,.035,.02],[0,1.765,.142]],["ball",0x7fe4f6,[.05,.05,.05],[.145,2.17,-.03]],["box",0x59d0e8,[.09,.03,.01],[0,1.36,-.25]]],
  ramKit:[...sides.map(s=>part(cord([[s*.09,1.83,.08],[s*.2,1.86,.14],[s*.24,1.8,.27],[s*.18,1.74,.36]],.05,12),0x8a918e,"metal")),["tube",0x3a3f40,[.12,.3,.12],[0,1.28,-.27],[0,0,0],"metal"],...repeat(3,i=>["tube",0xc9743a,[.17,.035,.17],[0,1.19+i*.09,-.27],[0,0,0],"metal"])],
  cage:[steel(0x4c5355,1.9,.12,1.9,0,.08,0),...repeat(5,i=>steel(0x59605f,1.8,.03,.08,0,.15,i*.4-.8)),...sides.flatMap(a=>sides.map(b=>steel(0x565e63,.13,2.4,.13,a*.88,1.25,b*.88))),...sides.flatMap(a=>repeat(6,i=>pipe(0x767d78,.05,2.2,a*.88,1.25,i*.29-.72))),...repeat(6,i=>pipe(0x767d78,.05,2.2,i*.29-.72,1.25,-.88)),
    ...sides.flatMap(a=>[steel(0x565e63,.1,.1,1.8,a*.88,2.4,0),steel(0x6b4a34,.09,.09,1.8,a*.88,1.2,0)]),steel(0x6b4a34,1.8,.09,.09,0,1.2,-.88),steel(0x565e63,1.86,.1,.1,0,2.4,.88),steel(0x565e63,1.86,.1,.1,0,2.4,-.88),...repeat(5,i=>steel(0x59605f,.07,.05,1.8,i*.4-.8,2.45,0)),...sides.map(s=>steel(0x4c5355,.09,1.6,.1,s*.8,3.1,.92)),steel(0x4c5355,1.7,.1,.12,0,3.9,.92),["tube",0x767d78,[.26,.08,.26],[0,3.78,.92],[90,0,0],"metal"],...hazard(1.7,.14,0,.1,.97,9)],
  cageDoor:[...repeat(6,i=>pipe(0x8a918e,.05,2.1,i*.26-.65,1.1,0)),...[.12,1.1,2.1].map(y=>steel(0x6b4a34,1.5,.09,.08,0,y,0)),...repeat(5,i=>["cone",0x767d78,[.07,.16,.07],[i*.3-.6,.05,0],[180,0,0],"metal"])],
  baitBowl:[["tube",0x6b7074,[.5,.12,.5],[0,.2,-.2],[0,0,0],"metal"],["ball",0x8a4a34,[.34,.2,.3],[0,.28,-.2],[0,30,0],"cloth"]],
});
function shoulder(s) { return [part(skin([[1.24,.13,.13],[1.36,.2,.2],[1.5,.2,.21],[1.6,.13,.14],[1.63,.03,.03]].map(([y,w,d])=>circle(9,w,d).map(([a,c])=>[a+s*.33,y,c])),{sharp:36,fine:1,paint:rusty(0x5b6264,.4)}),0xffffff,"metal"),...repeat(3,i=>["cone",0x9aa09c,[.08,.18,.08],[s*(.36+.06*i),1.66-i*.08,-.08+.09*i],[0,0,-s*(14+i*18)],"metal"]),steel(0xc8952f,.05,.2,.22,s*.525,1.42,0)]; }
function cuff(s) { return [part(skin([[.72,.12,.13],[.8,.17,.18],[.98,.16,.17],[1.06,.12,.12]].map(([y,w,d])=>circle(8,w,d).map(([a,c])=>[a+s*.3,y,c])),{sharp:30,fine:1,paint:rusty(0x6a7072,.5)}),0xffffff,"metal"),...repeat(4,i=>["tube",0x59605f,[.09,.03,.13],[s*.36,.68-i*.1,.02*i],[90*(i%2),0,90*(i%2)],"metal"])]; }
for (const kind of ["ramEyes","ramCoils","rigLight"]) for (const p of MODELS[kind]) { p[4]||=[0,0,0]; p[5]="glow"; }
const wornM=new THREE.Matrix4();
const strapOn=(kind,root,bone)=>addMatrix(kind,wornM.multiplyMatrices(root,boneFrames[bone]));

// ---------- The marks on the floor ----------

const marks={};
function markMesh(name,shape,color,opacity) {
  if (!marks[name]) {
    marks[name]=new THREE.Mesh(shape(),new THREE.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,fog:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));
    marks[name].renderOrder=2; marks[name].frustumCulled=false;
    scene.add(marks[name]);
  }
  marks[name].visible=true;
  return marks[name];
}
const flatRing=(a,b)=>()=>new THREE.RingGeometry(a,b,48).rotateX(-Math.PI/2);
const flatStrip=()=>new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2).translate(0,0,.5);
const clearMarks=()=>{ for (const m of Object.values(marks)) m.visible=false; };
// The strip fills up; when it's full, the charge comes.
function warnStrip(z,share) {
  const b=bunkerNow(), sx=Math.sin(z.angle), sz=Math.cos(z.angle);
  let long=1; while (long<RAM.longest && !bunkerWall(b,z.x+sx*long,z.z+sz*long,.6)) long+=.5;
  for (const [name,wide,far,opacity] of [["strip",RAM.wide*2,long,.26],["stripFill",RAM.wide*2,long*share,.4]]) {
    const m=markMesh(name,flatStrip,0xff3a1c,opacity);
    m.position.set(z.x,.05+(name==="strip"?0:.01),z.z); m.rotation.y=z.angle; m.scale.set(wide,1,Math.max(.01,far));
  }
}
function warnRing(z,share) {
  const edge=markMesh("ring",flatRing(.95,1),0xff3a1c,.8), fill=markMesh("ringFill",flatRing(0,1),0xff3a1c,.3);
  edge.position.set(z.x,.06,z.z); edge.scale.setScalar(RAM.slamReach);
  fill.position.set(z.x,.05,z.z); fill.scale.setScalar(Math.max(.01,RAM.slamReach*share));
}

// ---------- The Ram ----------

const ramLook={ parts:2**PARTS.bareArm+2**PARTS.growth, dyes:hue(0x9c8478,0x4a4440,0x33353a,0x241f1c,0x1c1a18,0x5c2f28),
  sizes:{[B.chest]:[1.62,1.04,1.6],[B.hips]:[1.38,1,1.35],[B.head]:[1,1,1],[B.armL]:[1.75,1.06,1.75],[B.armR]:[1.75,1.06,1.75],[B.foreL]:[2,1.08,2],[B.foreR]:[2,1.08,2],[B.thighL]:[1.45,1,1.45],[B.thighR]:[1.45,1,1.45],[B.shinL]:[1.3,1,1.3],[B.shinR]:[1.3,1,1.3]} };
function animateRam(z,dt,time,falling=0) {
  const pose=poseOf(z), size=SETTINGS.zombies.ram.size, does=falling?"dead":z.does, u=z.whole?clamp01(1-z.t/z.whole):0;
  follow(pose,z,dt,does==="charge"?30:9);
  const go=(name,to,quick=9)=>pose[name]=(pose[name]??to)+(to-(pose[name]??to))*(1-Math.exp(-dt*quick));
  const sway=Math.sin(pose.phase), breath=Math.sin(time*1.6), shake=Math.sin(time*31);
  // stoop: how far it bends down. arms: turn at the shoulder, and out to the side.
  const S={ sleep:[1.02,-.5,.1,.62,.5],roar:[-.32,-.5,1.0,.1,-.5],walk:[.5,-.3,.34,.14,-.05],aim:[1.0,.75,.5,.42,-.5],charge:[1.12,1.0,.5,.3,-.62],slam:[-.3,-2.75,.3,.12,-.2],rest:[.72,.0,.22,.3,.1],stunned:[.86,.35,.5,.72,.45],dead:[.4,-.4,.9,.5,.3] }[does]||[.5,-.3,.34,.14,0];
  const slammed=does==="rest" && z.t>RAM.rest-.35, stoop=go("stoop",slammed?1.15:S[0],slammed?26:8), arm=go("armX",slammed?-.7:S[1],slammed?26:9), out=go("armZ",S[2]), crouch=go("low",S[3]), nod=go("nod",S[4]);
  const lift=stride(pose,{crouch,wide:.16,size});
  if (does==="aim") { const paw=Math.sin(time*11)*.35; bend(B.thighR,-crouch*.9+.35+paw,0,-.16); bend(B.shinR,crouch*1.5+.3-paw*.6); }
  const rough=does==="roar"?.05*shake:does==="aim"?.02*shake:does==="stunned"?.09*Math.sin(time*5):0;
  bend(B.hips,.06,.08*sway,.06*Math.cos(pose.phase));
  bend(B.chest,stoop+.04*breath+rough-(z.flinch||0)*.5,.12*sway*(does==="walk"?1:.3),.05*Math.sin(pose.phase+1)+rough*.6);
  bend(B.head,nod-(does==="walk"?.12:0)+(does==="roar"?-.2:0),(does==="stunned"?.5*Math.sin(time*4.3):.12*Math.sin(time*.7)),does==="stunned"?.3*Math.sin(time*3.1):rough);
  for (const s of sides) {
    const side=s>0?"L":"R", hit=does==="walk"?-.3*s*sway:0;
    bend(B["arm"+side],arm+hit+.05*breath,0,s*out); bend(B["fore"+side],does==="slam"?-.35:does==="roar"?-.9:-.45,0,does==="roar"?-s*.2:0);
  }
  placeBones(bends,ramLook.sizes,hipMove.set(0,lift,0));
  const root=falling?rootAt(z,pose.yaw,FIGURE_SCALE*size,.3*Math.min(1,falling*2)*size,1.35*smoother(clamp01(falling*1.4))):rootAt(z,pose.yaw,FIGURE_SCALE*size), fade=falling?clamp01((falling-2.2)/1.4):0;
  if (fade>=1) return;
  drawFigure("infected",root,{dyes:ramLook.dyes,parts:ramLook.parts,flash:(z.flinch||0)*1.5,fade});
  strapOn("ramHead",root,B.head); strapOn("ramBack",root,B.chest);
  if (!falling) {
    const lit=does==="sleep"?0:does==="stunned"?(Math.sin(time*18)>-.3?1:0):1;
    if (does!=="stunned" && does!=="sleep") strapOn("ramEyes",root,B.head);
    if (lit) strapOn("ramCoils",root,B.chest);
    const back=does==="charge"||does==="stunned"?2.2:does==="aim"?1.2+u:.9;
    if (lit) glowAt(z.x-Math.sin(pose.yaw)*.5,1.5*size,z.z-Math.cos(pose.yaw)*.5,back);
  }
  for (const side of ["L","R"]) { strapOn("ramArm"+side,root,B["arm"+side]); strapOn("ramFist"+side,root,B["fore"+side]); }
  if (falling) return;
  if (does==="aim") warnStrip(z,u);
  if (does==="slam") warnRing(z,u);
  if (does==="charge" && Math.random()<.6) dustAt(z.x,.2,z.z,0x9a958a,2,1.4,1.2,.4);
  if (does==="stunned") for (let i=0;i<3;i++) { const a=time*3+i*2.09; instance("glint",z.x+Math.sin(z.angle)*1.2+Math.sin(a)*.9,1.35*size,z.z+Math.cos(z.angle)*1.2+Math.cos(a)*.9,time*3,.9); }
}
let ramFalls=null;

// ---------- Friends ----------

const FRIEND_COATS=hue(0x8fa09a,0x6f8790,0x8a8f78);
function friendLook(f) {
  const l=lookOf(f);
  if (l.friend) return l;
  Object.assign(l,{friend:true,arms:"hang",limp:0,tilt:0,parts:2**PARTS.jacket+2**PARTS.sleeve,scale:FIGURE_SCALE*(f.special?1.06:1),dyes:[...l.dyes]});
  if (f.special) { l.dyes[1]=FRIEND_COATS[0]; l.dyes[5]=FRIEND_COATS[1]; l.dyes[2]=new THREE.Color(0x4a5a60); }
  return l;
}
function animateFriend(f,dt,time,helmet=true) {
  friendLook(f);
  if (f.down) { drawLying(f,f,f.angle,0,1); return; }
  if (f.dash>0) { const pose=poseOf(f); pose.speed=Math.max(pose.speed,9); }
  animateInfected(f,dt,time);
  if (!helmet) return;
  strapOn("rig",rootM,B.head);
  strapOn("rigLight",rootM,B.head);
  if (f.power==="ram") strapOn("ramKit",rootM,B.head);
}
function drawFriends(hero,far,dt,time) {
  game.friends.forEach((f,i)=>{
    if (Math.hypot(f.x-hero.x,f.z-hero.z)>far) return;
    animateFriend(f,dt,time);
    addMatrix("contact",flatMatrix(f.x,f.z,0,.62,.62,.05));
    if (f.down) return;
    const ring=markMesh("friend"+i,flatRing(.86,1),0x59d0e8,.55), pulse=1+.05*Math.sin(time*3);
    ring.position.set(f.x,elevation(f.x,f.z)+.07,f.z); ring.scale.setScalar(.85*pulse);
  });
}

// ---------- The cage ----------

const cagedActors=new WeakMap(), cageDrop=new WeakMap();
function drawCage(p,base,dt,time) {
  const full=p.caught?.length, y=cageDrop.get(p)??(full?0:1.75), goal=full?0:p.bait?1.75:.02, now=y+(goal-y)*Math.min(1,dt*(full?22:5));
  cageDrop.set(p,now);
  const sx=Math.sin(p.rotation), sz=Math.cos(p.rotation), rattle=full?.02*Math.sin(time*23)*(Math.sin(time*1.7)>.4?1:0):0;
  instance("cage",p.x,base,p.z,p.rotation,1,0,rattle);
  instance("cageDoor",p.x+sx*.93,base+.1+now,p.z+sz*.93,p.rotation);
  if (p.bait) instance("baitBowl",p.x,base,p.z,p.rotation);
  if (!full) return;
  let who=cagedActors.get(p.caught[0]);
  if (!who) cagedActors.set(p.caught[0],who={...p.caught[0],x:p.x,z:p.z,angle:p.rotation,wait:0,flinch:0});
  const h=game.hero, near=Math.hypot(h.x-p.x,h.z-p.z)<7;
  who.angle=near?Math.atan2(h.x-p.x,h.z-p.z):p.rotation+.6*Math.sin(time*.5); who.wait=near?1-((time*.7)%1):0;
  animateInfected(who,dt,time);
}
