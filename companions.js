// How the bosses, your friends and the cage look and move, and the marks on the floor that warn you.

// ---------- What they wear ----------

// These sit on the body as it stands straight, so they follow its bones.
const LINK=sweep(repeat(13,i=>[Math.sin(i*.5236)*.032,Math.cos(i*.5236)*.05,0]),()=>circle(5,.011),{steps:18,sharp:80,paint:rusty(0x5a605e,.5)});
const chain=(n,at,step,turn=0)=>repeat(n,i=>part(LINK,0xffffff,"metal",[at[0]+step[0]*i,at[1]+step[1]*i,at[2]+step[2]*i],[wobble(i,9),turn+90*(i%2),wobble(i+3,9)]));
const ROUND=lathe([[-.5,.4],[-.44,.5],[.44,.5],[.5,.4]],{n:16,sharp:35});
const plates=(rows,n,options)=>skin(rows.map(([y,w,d,z=0])=>circle(n,w,d).map(([a,c])=>[a,y,c+z])),options);
const strap=(line,wide,c)=>part(sweep(line,()=>[[-wide/2,-.008],[wide/2,-.008],[wide/2,.008],[-wide/2,.008]],{steps:18,sharp:30}),c,"cloth");
const rivets=list=>list.map(([x,y,z])=>["ball",0x9aa09a,[.026,.026,.026],[x,y,z],[0,0,0],"metal"]);
// Horns bent out of steel pipe, like a ram's: up and out from the temple, around, and forward again.
const HORN_LINE=[[.07,1.83,.03],[.14,1.92,-.02],[.25,1.965,-.08],[.37,1.92,-.12],[.44,1.8,-.08],[.44,1.67,.03],[.37,1.59,.14],[.3,1.6,.25],[.29,1.68,.32]];
const hornSteel=(p,n)=>blend(rusty(0x9a9d94,.42)(p,n),shade(0xd8d6c8),step01(.1,.3,p.z)*.6);
const ramHorn=(s,wide,size=1,rings=10)=>part(sweep(HORN_LINE.map(([x,y,z])=>[s*(.07+(x-.07)*size),1.83+(y-1.83)*size,.03+(z-.03)*size]),t=>circle(10,wide*(1-.86*t**1.5)*(1+.14*Math.max(0,Math.sin(t*rings*6.2832))**6)),{steps:rings*7,sharp:50,fine:1,paint:hornSteel}),0xffffff,"metal");
const PACK_STRAPS=[...sides.map(s=>strap([[s*.1,1.2,-.13],[s*.11,1.4,-.12],[s*.115,1.485,-.01],[s*.11,1.42,.1],[s*.1,1.28,.165],[s*.13,1.14,.09],[s*.12,1.12,-.08]],.04,0x3d3227)),strap([[-.1,1.33,.155],[0,1.325,.178],[.1,1.33,.155]],.026,0x3d3227)];
Object.assign(MODELS,{
  // The Ram: a welded helmet it can't take off, plates, coils on its back, and fists cast in concrete.
  ramHead:[part(plates([[1.55,.1,.12,.04],[1.62,.128,.15,.045],[1.7,.142,.168,.05],[1.78,.138,.162,.05],[1.84,.115,.135,.045],[1.885,.07,.085,.04],[1.9,.02,.025,.04]],20,{sharp:46,fine:2,paint:rusty(0x5f6664,.5)}),0xffffff,"metal"),
    ...sides.flatMap(s=>[steel(0x6d7471,.15,.11,.026,s*.066,1.785,.205,-22,s*27),steel(0x59605d,.155,.13,.03,s*.07,1.635,.212,8,s*27),steel(0x454b49,.05,.24,.03,s*.142,1.7,.145,0,s*62)]),steel(0x747b77,.045,.33,.05,0,1.71,.235,-3),steel(0x3a403e,.2,.07,.05,0,1.575,.2,16),
    ...repeat(5,i=>plainBox(0x0d0e0e,.012,.07,.012,i*.026-.052,1.605,.252-.012*Math.abs(i-2),8)),...rivets(sides.flatMap(s=>[[s*.03,1.83,.2],[s*.12,1.82,.165],[s*.13,1.76,.175],[s*.035,1.585,.245],[s*.13,1.59,.18],[s*.132,1.67,.185]])),
    ...sides.flatMap(s=>[ramHorn(s,.075),part(ROUND,0x454b49,"metal",[s*.135,1.8,.0],[0,0,90],[.15,.05,.15]),...rivets([[s*.165,1.85,.02],[s*.165,1.76,.03],[s*.165,1.8,-.05]])]),
    ...repeat(4,i=>part(cord([[wobble(i,.07),1.66,-.1],[wobble(i+2,.1),1.52,-.27],[wobble(i+4,.12),1.38,-.34]],.026,10),[0x7a3226,0x1e2324,0x8a7a3a,0x23282a][i],"plain"))],
  ramEyes:[...sides.map(s=>["box",0xff3a1c,[.075,.02,.02],[s*.062,1.712,.224],[0,s*27,-s*14]])],
  ramBack:[steel(0x454b49,.46,.56,.09,0,1.3,-.27,8),...sides.map(s=>part(ROUND,0x2f3536,"metal",[s*.13,1.3,-.38],[8,0,0],[.2,.6,.2])),...sides.flatMap(s=>repeat(6,i=>part(ROUND,[0x9c5a2a,0xb06a34][i%2],"metal",[s*.13,1.09+i*.085,-.352-i*.0118],[8,0,0],[.25,.035,.25]))),
    ...sides.map(s=>part(cord([[s*.13,1.6,-.42],[s*.2,1.68,-.36],[s*.26,1.62,-.2],[s*.22,1.5,-.1]],.045,14),0x1e2324,"plain")),part(cord([[-.12,1.0,-.34],[0,.93,-.38],[.12,1.0,-.34]],.04,10),0x7a3226,"plain"),
    ...sides.flatMap(s=>[strap([[s*.2,1.36,-.25],[s*.21,1.56,-.2],[s*.21,1.64,-.02],[s*.2,1.55,.18],[s*.13,1.36,.335],[s*.03,1.2,.35]],.075,0x33291f),strap([[s*.04,1.16,.35],[s*.2,1.13,.28],[s*.31,1.14,.05],[s*.24,1.16,-.2]],.065,0x33291f)]),
    part(ROUND,0x59605d,"metal",[0,1.2,.36],[90,0,0],[.2,.05,.2]),part(ROUND,0x1c2021,"metal",[0,1.2,.385],[90,0,0],[.14,.02,.14]),...rivets(repeat(6,i=>[Math.sin(i*1.047)*.083,1.2+Math.cos(i*1.047)*.083,.387])),...chain(5,[.2,1.12,.29],[.02,-.075,-.005])],
  // The coils on its back: dull red at rest, white hot before it charges.
  ramCoils:[...sides.map(s=>["tube",0x2e1009,[.208,.5,.208],[s*.13,1.3,-.38],[8,0,0]]),["tube",0xd8913c,[.1,.02,.1],[0,1.2,.39],[90,0,0]]],
  ramCoilsHot:[...sides.map(s=>["tube",0xe8702a,[.212,.5,.212],[s*.13,1.3,-.38],[8,0,0]]),...sides.map(s=>["ball",0xf0a05a,[.1,.1,.1],[s*.13,1.62,-.43]]),["tube",0xffd9a0,[.1,.022,.1],[0,1.2,.39],[90,0,0]]],
  uChain:chain(10,[0,.03,-.9],[0,0,.095]).map((p,i)=>[p[0],p[1],[1.25,1.25,1.25],[.05*Math.sin(i),.03,p[3][2]],[90,i%2?12:-8,i%2?70:0],p[5]]),
  ramArmL:shoulder(1), ramArmR:shoulder(-1), ramFistL:cuff(1), ramFistR:cuff(-1),
  // A friend: a steel cap with a visor and an aerial, and a small pack on its back.
  rig:[part(plates([[1.722,.103,.133,.05],[1.735,.11,.14,.05],[1.755,.108,.138,.05],[1.79,.104,.132,.048],[1.825,.09,.114,.046],[1.853,.062,.08,.044],[1.868,.022,.03,.042]],18,{sharp:50,fine:2,paint:rusty(0x4f5957,.3)}),0xffffff,"metal"),
    part(sweep([[-.108,1.735,.03],[-.09,1.735,.13],[0,1.735,.196],[.09,1.735,.13],[.108,1.735,.03]],()=>circle(6,.012),{steps:20,sharp:80}),0x2b3336,"metal"),steel(0x59605f,.02,.02,.24,0,1.866,.045,4),
    ...sides.flatMap(s=>[part(ROUND,0x2b3336,"metal",[s*.112,1.7,.045],[0,0,90],[.075,.03,.075]),part(cord([[s*.108,1.69,.05],[s*.088,1.6,.07],[s*.045,1.555,.115],[0,1.548,.135]],.014,12),0x2f261d,"plain")]),
    pipe(0x59605f,.01,.27,.122,1.84,.03,-4,0,-3),...rivets([[-.07,1.81,.12],[.07,1.81,.12],[-.085,1.8,-.01],[.085,1.8,-.01]])],
  rigLight:[part(sweep([[-.094,1.708,.115],[-.055,1.704,.165],[0,1.702,.184],[.055,1.704,.165],[.094,1.708,.115]],()=>[[-.004,-.014],[.004,-.014],[.004,.014],[-.004,.014]].map(([a,b])=>[a,b]),{steps:12,side:[0,0,1],sharp:30}),0x3c93a8,"glow"),["ball",0x59b4c6,[.032,.032,.032],[.128,1.98,.02]]],
  rigPack:[...PACK_STRAPS,steel(0x4b5a57,.2,.26,.09,0,1.3,-.175),canvas(0x454634,.23,.12,.11,0,1.19,-.175),steel(0x2b3336,.14,.09,.02,.01,1.36,-.225),part(cord([[.05,1.42,-.17],[.07,1.53,-.2],[.05,1.66,-.1],[.03,1.73,-.075]],.018,12),0x1e2324,"plain"),part(cord([[-.05,1.42,-.17],[-.03,1.54,-.21],[-.02,1.68,-.1]],.014,12),0x7a3226,"plain"),...rivets([[-.08,1.41,-.222],[.08,1.41,-.222],[-.08,1.26,-.222],[.08,1.26,-.222]])],
  rigPackLight:[["box",0x59d0e8,[.1,.03,.01],[.01,1.36,-.238]]],
  ramKit:[...sides.flatMap(s=>[ramHorn(s,.034,.5,7),part(ROUND,0x454b49,"metal",[s*.106,1.78,.02],[0,0,90],[.08,.03,.08])])],
  ramKitBack:[part(ROUND,0x2f3536,"metal",[0,1.31,-.28],[0,0,0],[.12,.3,.12]),...repeat(4,i=>part(ROUND,[0x9c5a2a,0xb06a34][i%2],"metal",[0,1.2+i*.072,-.28],[0,0,0],[.16,.03,.16]))],
  ramKitLight:[["tube",0xff8a2a,[.132,.24,.132],[0,1.31,-.28],[0,0,0]]],
  cage:[steel(0x4c5355,1.9,.12,1.9,0,.08,0),...repeat(5,i=>steel(0x59605f,1.8,.03,.08,0,.15,i*.4-.8)),...sides.flatMap(a=>sides.map(b=>steel(0x565e63,.13,2.4,.13,a*.88,1.25,b*.88))),...sides.flatMap(a=>repeat(6,i=>pipe(0x767d78,.05,2.2,a*.88,1.25,i*.29-.72))),...repeat(6,i=>pipe(0x767d78,.05,2.2,i*.29-.72,1.25,-.88)),
    ...sides.flatMap(a=>[steel(0x565e63,.1,.1,1.8,a*.88,2.4,0),steel(0x6b4a34,.09,.09,1.8,a*.88,1.2,0)]),steel(0x6b4a34,1.8,.09,.09,0,1.2,-.88),steel(0x565e63,1.86,.1,.1,0,2.4,.88),steel(0x565e63,1.86,.1,.1,0,2.4,-.88),...repeat(5,i=>steel(0x59605f,.07,.05,1.8,i*.4-.8,2.45,0)),...sides.map(s=>steel(0x4c5355,.09,1.6,.1,s*.8,3.1,.92)),steel(0x4c5355,1.7,.1,.12,0,3.9,.92),["tube",0x767d78,[.26,.08,.26],[0,3.78,.92],[90,0,0],"metal"],...hazard(1.7,.14,0,.1,.97,9)],
  cageDoor:[...repeat(6,i=>pipe(0x8a918e,.05,2.1,i*.26-.65,1.1,0)),...[.12,1.1,2.1].map(y=>steel(0x6b4a34,1.5,.09,.08,0,y,0)),...repeat(5,i=>["cone",0x767d78,[.07,.16,.07],[i*.3-.6,.05,0],[180,0,0],"metal"])],
  baitBowl:[["tube",0x6b7074,[.5,.12,.5],[0,.2,-.2],[0,0,0],"metal"],["ball",0x8a4a34,[.34,.2,.3],[0,.28,-.2],[0,30,0],"cloth"]],
});
function shoulder(s) {                  // three plates over each other, and spikes of cut rebar
  const plate=(y,w,d,h,c,rust)=>part(skin(dense([[y-h,w,d],[y-h*.4,w*1.04,d*1.04],[y,w*.93,d*.95],[y+h*.35,w*.62,d*.66],[y+h*.5,.02,.02]],2).map(([a,b,e])=>circle(16,b,e).map(([p,q])=>[p+s*.31,a,q-.01])),{sharp:46,fine:1,paint:rusty(c,rust)}),0xffffff,"metal");
  return [plate(1.33,.155,.165,.12,0x4c5351,.55),plate(1.43,.175,.185,.12,0x596160,.45),plate(1.53,.18,.19,.13,0x68706d,.42),...repeat(3,i=>["cone",0x8f948e,[.045,.24,.045],[s*(.41+.045*i),1.6-i*.085,-.09+.04*i],[-20+wobble(i,14),0,-s*(38+i*18)],"metal"]),
    ...repeat(5,i=>steel(i%2?0x1c1c1a:0xa8812c,.04,.09,.012,s*.31+(i-2)*.04,1.4,.182-.009*Math.abs(i-2)**1.6,-4,(i-2)*9)),...rivets(repeat(6,i=>[s*.31+Math.sin(i*.9-2.2)*.18,1.335,Math.cos(i*.9-2.2)*.19-.01]))];
}
function cuff(s) {                      // the hands are cast in concrete, with rebar in it
  const lumpy=(a,y)=>1+.1*Math.sin(a*3+y*17+s)+.06*Math.sin(a*5-y*31);
  return [part(skin([[.58,.08,.09],[.6,.145,.16],[.69,.175,.185],[.8,.17,.18],[.88,.145,.15],[.91,.09,.1]].map(([y,w,d])=>circle(13,w,d).map(([a,c])=>{ const k=lumpy(Math.atan2(a,c),y); return [a*k+s*.275,y,c*k+.035]; })),{sharp:28,fine:1,paint:p=>blend(shade(0x8b897f,.8+.35*noisy(p.x,p.y,p.z,24)),shade(0x4f3a2b),step01(.62,.9,noisy(p.x*2,p.y,p.z,9))*.7)}),0xffffff,"concrete"),
    ...repeat(5,i=>pipe(0x6b4a34,.018,.2+.05*(i%3),s*.275+wobble(i,.12),.66+.03*i,.07+wobble(i+3,.13),60+wobble(i,40),0,wobble(i+5,50))),part(ROUND,0x454b49,"metal",[s*.27,.95,.02],[0,0,0],[.25,.08,.26]),...rivets([[s*.27,.95,.15],[s*.27-.11,.95,.08],[s*.27+.11,.95,.08]]),...chain(5,[s*.4,.95,-.02],[s*.006,-.08,-.004],40)];
}
for (const kind of ["ramEyes","ramCoils","ramCoilsHot","rigLight","rigPackLight","ramKitLight"]) for (const p of MODELS[kind]) { p[4]||=[0,0,0]; p[5]="glow"; }
// A rack for wood and stone, worn over the pack.
MODELS.cargoRig=[tin(0x59614a,.44,.5,.24,0,1.27,-.33),steel(0x3a3f40,.48,.05,.28,0,1.5,-.33),steel(0x3a3f40,.48,.05,.28,0,1.04,-.33),...sides.map(s=>canvas(0x3d3227,.05,.53,.27,s*.13,1.27,-.33)),...repeat(3,i=>timber([0x7d6b57,0x94836b][i%2],.6,.09,.09,.02*i,1.58+.075*(i>1),-.38+.1*(i%2),0,wobble(i,6)))];
// The same helmet lying around, and as a thing in your pack: bigger, so you can see what it is.
const laidDown=(kinds,big,up)=>kinds.flatMap(kind=>MODELS[kind].map(([shape,c,size,[x,y,z],turn,surface])=>[shape,c,size.map(v=>v*big),[x*big,(y-1.55)*big+up,z*big],turn,surface]));
MODELS.helmetProp=laidDown(["rig","rigLight"],2.1,.03); MODELS.control=laidDown(["rig","rigLight"],3.2,.05);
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
    m.position.set(flatX(z.x),.05+(name==="strip"?0:.01),z.z); m.rotation.y=z.angle; m.scale.set(wide,1,Math.max(.01,far));
  }
}
function warnRing(z,share) {
  const edge=markMesh("ring",flatRing(.95,1),0xff3a1c,.8), fill=markMesh("ringFill",flatRing(0,1),0xff3a1c,.3);
  edge.position.set(flatX(z.x),.06,z.z); edge.scale.setScalar(RAM.slamReach);
  fill.position.set(flatX(z.x),.05,z.z); fill.scale.setScalar(Math.max(.01,RAM.slamReach*share));
}

// ---------- The Ram ----------

const ramLook={ dyes:hue(0x8a7468,0x4a4440,0x33353a,0x241f1c,0x1c1a18,0x5c2f28),
  sizes:{[B.chest]:[1.62,1.04,1.6],[B.hips]:[1.38,1,1.35],[B.head]:[1,1,1],[B.armL]:[1.75,1.06,1.75],[B.armR]:[1.75,1.06,1.75],[B.foreL]:[2,1.08,2],[B.foreR]:[2,1.08,2],[B.thighL]:[1.45,1,1.45],[B.thighR]:[1.45,1,1.45],[B.shinL]:[1.3,1,1.3],[B.shinR]:[1.3,1,1.3]} };
function animateRam(z,dt,time,falling=0) {
  const pose=poseOf(z), size=SETTINGS.zombies.ram.size, does=falling?"dead":z.does, u=z.whole?clamp01(1-z.t/z.whole):0;
  follow(pose,z,dt,does==="charge"?30:9,falling||does==="aim"?0:FIGURE_SCALE*size);
  const go=(name,to,quick=9)=>pose[name]=(pose[name]??to)+(to-(pose[name]??to))*(1-Math.exp(-dt*quick));
  const sway=Math.sin(pose.phase), breath=Math.sin(time*1.6), shake=Math.sin(time*31);
  // stoop: how far it bends down. arms: turn at the shoulder, and out to the side.
  const S={ sleep:[1.02,-.5,.1,.62,.5],roar:[-.32,-.5,1.0,.1,-.5],walk:[.5,-.3,.34,.14,-.05],aim:[1.0,.75,.5,.42,-.5],charge:[1.12,1.0,.5,.3,-.62],slam:[-.3,-2.75,.3,.12,-.2],grab:u<.45?[1.5,-.75,.16,.62,-.5]:[-.28,-2.7,.24,.16,-.15],rest:[.72,.0,.22,.3,.1],stunned:[.86,.35,.5,.72,.45],dead:[.4,-.4,.9,.5,.3] }[does]||[.5,-.3,.34,.14,0];
  const slammed=does==="rest" && z.t>RAM.rest-.35, stoop=go("stoop",slammed?1.15:S[0],slammed?26:8), arm=go("armX",slammed?-.7:S[1],slammed?26:9), out=go("armZ",S[2]), crouch=go("low",S[3]), nod=go("nod",S[4]);
  const lift=stride(pose,{crouch,wide:.16,size});
  if (does==="aim") { const paw=Math.sin(time*11)*.35; bend(B.thighR,-crouch*.9+.35+paw,0,-.16); bend(B.shinR,crouch*1.5+.3-paw*.6); }
  const rough=does==="roar"?.05*shake:does==="aim"?.02*shake:does==="stunned"?.09*Math.sin(time*5):0;
  bend(B.hips,.06,.08*sway,.06*Math.cos(pose.phase));
  bend(B.chest,stoop+.04*breath+rough-(z.flinch||0)*.5,.12*sway*(does==="walk"?1:.3),.05*Math.sin(pose.phase+1)+rough*.6);
  bend(B.head,nod-(does==="walk"?.12:0)+(does==="roar"?-.2:0),(does==="stunned"?.5*Math.sin(time*4.3):.12*Math.sin(time*.7)),does==="stunned"?.3*Math.sin(time*3.1):rough);
  for (const s of sides) {
    const side=s>0?"L":"R", hit=does==="walk"?-.3*s*sway:0;
    bend(B["arm"+side],arm+hit+.05*breath,0,s*out); bend(B["fore"+side],does==="slam"||does==="grab"&&u>=.45?-.35:does==="roar"?-.9:-.45,0,does==="roar"?-s*.2:0);
  }
  hipMove.set(0,lift,0);
  if (pose.feet) plantLegs(pose,ramLook.sizes,hipMove);
  placeBones(bends,ramLook.sizes,hipMove);
  const root=falling?rootAt(z,pose.yaw,FIGURE_SCALE*size,.3*Math.min(1,falling*2)*size,1.35*smoother(clamp01(falling*1.4))):rootAt(z,pose.yaw,FIGURE_SCALE*size), fade=falling?clamp01((falling-2.2)/1.4):0;
  if (fade>=1) return;
  drawFigure("brute",root,{dyes:ramLook.dyes,parts:0,flash:(z.flinch||0)*1.5,fade});
  strapOn("ramHead",root,B.head); strapOn("ramBack",root,B.chest);
  if (!falling) {
    const lit=does==="sleep"?0:does==="stunned"?(Math.sin(time*18)>-.3?1:0):1;
    if (does!=="stunned" && does!=="sleep") strapOn("ramEyes",root,B.head);
    const hot=does==="charge"||does==="stunned"||does==="aim"&&(u>.64||Math.sin(time*(14+30*u))>.5-u*1.4);   // it flickers on, faster and faster
    if (lit) strapOn(hot?"ramCoilsHot":"ramCoils",root,B.chest);
    if (lit) warmGlow("ramGlow",z.x-Math.sin(pose.yaw)*.5,1.5*size,z.z-Math.cos(pose.yaw)*.5,does==="aim"?1.4+1.6*u:hot?2.8:1.3,0xff7a30,hot?.5:.16);
  }
  for (const side of ["L","R"]) { strapOn("ramArm"+side,root,B["arm"+side]); strapOn("ramFist"+side,root,B["fore"+side]); }
  if (falling) return;
  ramCues(z,does,u,dt,time,pose.yaw,size);
  if (options.marks && does==="aim") warnStrip(z,u);
  if (options.marks && does==="slam") warnRing(z,u);
  if (does==="charge" && Math.random()<.6) dustAt(z.x,.2,z.z,0x9a958a,2,1.4,1.2,.4);
  if (does==="stunned") for (let i=0;i<3;i++) { const a=time*3+i*2.09; instance("glint",z.x+Math.sin(z.angle)*1.2+Math.sin(a)*.9,1.35*size,z.z+Math.cos(z.angle)*1.2+Math.cos(a)*.9,time*3,.9); }
}
let ramFalls=null;

// ---------- Friends ----------

const SEVEN_DYES=hue(0xb39a80,0x6f8087,0x66757c,0x3a2e25,0xb8b2a4,0x8fa09a);      // the coverall of Site Twelve, washed out, and white hair
const FRIEND_COATS=hue(0x8fa09a,0x6f8790,0x8a8f78);
function friendLook(f) {
  const l=lookOf(f);
  if (l.friend && !(f.special && FIGURES.seven && l.model!=="seven")) return l;
  Object.assign(l,{friend:true,arms:"hang",limp:0,tilt:0,scale:FIGURE_SCALE*(f.special?1.06:1),dyes:[...l.dyes]});
  if (f.special && FIGURES.seven) { l.model="seven"; l.parts=0; l.dyes=SEVEN_DYES; }
  else if (f.special) { l.dyes[1]=FRIEND_COATS[0]; l.dyes[5]=FRIEND_COATS[1]; l.dyes[2]=new THREE.Color(0x4a5a60); }
  return l;
}
function animateFriend(f,dt,time,helmet=true) {
  friendLook(f);
  if (f.dash>0) { const pose=poseOf(f); pose.speed=Math.max(pose.speed,9); }
  animateInfected(f,dt,time);
  if (f.kind==="climber") { strapOn("climberL",rootM,B.foreL); strapOn("climberR",rootM,B.foreR); }
  if (!helmet) return;
  if (!(f.down>0)) wearKit(f,rootM);
  if (f.modules?.includes("ram")) { strapOn("ramKit",rootM,B.head); strapOn("ramKitBack",rootM,B.chest); strapOn("ramKitLight",rootM,B.chest); }
  if (f.modules?.includes("howl")) { strapOn("howlKit",rootM,B.head); strapOn("howlKitBack",rootM,B.chest); strapOn("howlKitLight",rootM,B.chest); }
  if (f.modules?.includes("night")) { strapOn("nightKit",rootM,B.head); if (isDark(f) && f.condition>0) strapOn("nightKitLight",rootM,B.head); }
}
function drawCrew(hero,far,dt,time) {
  game.crew.forEach((c,i)=>{
    if (c.away || c.rides && carById(c.rides)?.kind!=="truck" || gap(c,hero)>far || !inView(c.x,c.z) || !onScreen(flatX(c.x),elevation(c.x,c.z),c.z,5)) return;
    animateFriend(c,dt,time);
    if (c.rides) return;
    addMatrix("contact",flatMatrix(c.x,c.z,0,.62,.62,.05));
    const ring=markMesh("friend"+i,flatRing(.93,1),0x8fc4cc,.24), pulse=1+.05*Math.sin(time*3);
    ring.material.color.setHex(c===guiding?0xe6c27a:c.condition>0?0x8fc4cc:0xd9782c);
    ring.position.set(flatX(c.x),elevation(c.x,c.z)+.07,c.z); ring.scale.setScalar(.85*pulse);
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
  drawCaught(p,p.caught[0],dt,time);
}
// Whoever is behind bars turns to you, and reaches out when you come close.
function drawCaught(p,record,dt,time) {
  let who=cagedActors.get(record);
  if (!who) cagedActors.set(record,who={kind:record.kind,look:record.look,x:p.x,z:p.z,angle:p.rotation,wait:0,flinch:0});
  const h=game.hero, near=Math.hypot(h.x-p.x,h.z-p.z)<7;
  who.angle=near?Math.atan2(h.x-p.x,h.z-p.z):p.rotation+.6*Math.sin(time*.5); who.wait=near?1-((time*.7)%1):0;
  animateInfected(who,dt,time);
  drawKindGear(who,time);
}
