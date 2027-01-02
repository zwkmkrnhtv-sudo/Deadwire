// How the Drover looks, moves and sounds: a wide oilskin hat over a sack, a long coat, a shield bolted together from road
// signs, and the bell on its pole. And the bell for your own yard. What it does is in drover.js.

const signPlate=(c,w,h,x,y,z,ry=0,rz=0)=>part(skin([[-1,0],[1,0]].map(([s])=>[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([a,b])=>[a,b,s*.006])),{sharp:30,fine:1,paint:p=>noisy(p.x*7+x*9,p.y*7,1,4)>.66?shade(0x6a4226,.7+.5*noisy(p.x*20,p.y*20,1,2)):shade(c,.72+.4*noisy(p.x*3,p.y*3,1,8))}),0xffffff,"metal",[x,y,z],[0,ry,rz]);
const SHIELD_AT=[.13,.86,.2], SHIELD_LEAN=[58,0,0];
const shieldPart=(list)=>movedTo(list,SHIELD_AT[0],SHIELD_AT[1],SHIELD_AT[2],SHIELD_LEAN,1);
const bellShape=(k=1)=>lathe([[0,.2],[.02,.215],[.05,.2],[.12,.165],[.22,.14],[.3,.125],[.35,.085],[.37,.03],[.345,.02],[.3,.1],[.1,.15],[.02,.185]].map(([y,r])=>[y*k,r*k]),{n:24,sharp:40,fine:1,paint:p=>blend(shade(0x8a6a34,.75+.45*noisy(p.x*6,p.y*6,p.z*6,4)),shade(0x3f5f50,.9),.65*step01(.5,.75,noisy(p.x*4,p.y*5,p.z*4,9)))});
Object.assign(MODELS,{
  // A flour sack with two holes, tied at the neck, under a hat that has seen much rain.
  droverHead:[part(lathe([[1.47,.085],[1.5,.1],[1.56,.118],[1.68,.132],[1.78,.13],[1.86,.1],[1.89,.04]],{n:20,sharp:60,fine:1,grain:1,bump:(a,y)=>1+.05*Math.sin(a*5+y*30)+.05*Math.cos(a),paint:p=>shade(0x8a7a5c,.5+.6*noisy(p.x*5,p.y*5,p.z*5,6)-(p.y<1.6?.14:0))}),0xffffff,"cloth",[0,0,.02]),
    ...sides.map(s=>["ball",0x0b0908,[.045,.036,.02],[s*.048,1.735,.142],[0,s*18,s*8],"plain"]),...repeat(5,i=>plainBox(0x2e261b,.008,.03,.006,-.04+i*.02,1.63+.003*(i%2),.152,0,0,i*17-34)),
    strap([[.1,1.505,.03],[.06,1.5,.1],[0,1.5,.125],[-.06,1.5,.1],[-.1,1.505,.03],[-.06,1.51,-.06],[0,1.51,-.085],[.06,1.51,-.06],[.1,1.505,.03]],.022,0x5b4a30),
    part(lathe([[1.8,.15],[1.815,.33],[1.83,.335],[1.835,.16],[1.9,.145],[1.985,.125],[2.0,.06],[2.0,.001]],{n:26,sharp:45,fine:1,grain:1,bump:(a,y)=>y<1.832?1+.09*Math.sin(a*2+.6)+.03*Math.sin(a*5):1,lean:y=>[0,y<1.82?0:0],paint:p=>shade(0x3a382b,.55+.75*noisy(p.x*4,p.y*4,p.z*4,7))}),0xffffff,"cloth",[0,-.02,.0],[-5,0,2])],
  droverEyes:[...sides.map(s=>["ball",0xffb45a,[.016,.016,.01],[s*.048,1.735,.152],[0,0,0],"glow"])],
  droverChest:[part(lathe([[1.06,.235],[1.2,.25],[1.36,.255],[1.46,.2],[1.5,.12]],{n:22,sharp:50,fine:1,grain:1,bump:(a,y)=>(1-.24*Math.abs(Math.cos(a)))*(1+.02*Math.sin(a*9+y*20)),paint:p=>shade(0x3d3b2d,.5+.75*noisy(p.x*4,p.y*3,p.z*4,5))}),0xffffff,"cloth",[0,0,-.01]),
    strap([[.2,1.45,.06],[.1,1.33,.2],[-.06,1.18,.22],[-.19,1.06,.13]],.06,0x5a452c),...repeat(5,i=>part(bellShape(.17),0xffffff,"metal",[.15-i*.075,1.335-i*.062,.215+.012*Math.sin(i*1.5)],[8,0,i*9-18])),
    ...sides.map(s=>part(sweep([[s*.1,1.49,.12],[s*.13,1.35,.215],[s*.11,1.2,.225],[s*.1,1.07,.215]],()=>[[-.035,-.008],[.035,-.008],[.035,.008],[-.035,.008]],{steps:10,side:[1,0,0],sharp:40}),0x2f2d22,"cloth")),
    canvas(0x4c4634,.3,.34,.13,0,1.27,-.25,8),...sides.map(s=>canvas(0x6b5f45,.1,.26,.1,s*.19,1.3,-.25,8)),timber(0x5d4a33,.62,.05,.05,0,1.5,-.24,0,0,4),steel(0x3a3f40,.03,.05,.16,-.3,1.52,-.2),["tube",0x3a3f40,[.11,.03,.11],[-.3,1.47,-.13],[0,0,0],"metal"],["tube",0x3a3f40,[.11,.03,.11],[-.3,1.29,-.13],[0,0,0],"metal"],...[0,1,2,3].map(i=>["tube",0x3a3f40,[.012,.17,.012],[-.3+.045*Math.sin(i*1.57+.78),1.38,-.13+.045*Math.cos(i*1.57+.78)],[0,0,0],"metal"])],
  droverLamp:[["ball",0xffc070,[.075,.13,.075],[-.3,1.38,-.13],[0,0,0],"glow"]],
  droverCoat:[part(skin(repeat(7,i=>{ const t=i/6, y=1.06-.62*t, r=.225+.13*t; return repeat(19,j=>{ const a=.34+j/18*(6.2832-.68), w=1+.06*Math.sin(a*7+i)*t; return [Math.sin(a)*r*w,y-(j%3===1&&i===6?.07:0),Math.cos(a)*r*.86*w]; }); }),{sharp:50,fine:1,grain:1,open:true,paint:p=>shade(0x3a382b,.42+.8*noisy(p.x*4,p.y*3,p.z*4,5)+(p.y<.62?-.12:0))}),0xffffff,"cloth"),strap([[.2,1.04,.1],[.1,1.03,.2],[0,1.03,.22],[-.1,1.03,.2],[-.2,1.04,.1]],.06,0x4a3823),...repeat(3,i=>["tube",0x8a918e,[.06,.03,.06],[.16-i*.05,.98,.235],[90,0,0],"metal"])],
  droverShield:shieldPart([signPlate(0x5c5a4e,.74,1.06,0,0,-.02),signPlate(0xc79a2c,.62,.62,-.04,.28,.0,0,45),signPlate(0x8f9a92,.66,.36,.06,-.3,.012,0,-4),signPlate(0x7d3a2c,.34,.34,.26,.02,.024,0,12),["tube",0xb9b4a0,[.42,.012,.42],[-.22,-.04,.03],[90,0,0],"metal"],["tube",0x8a3a2c,[.34,.016,.34],[-.22,-.04,.032],[90,0,0],"metal"],
    ...repeat(8,i=>["tube",0x9aa09c,[.035,.03,.035],[(i%2?1:-1)*.3,.44-.28*(i>>1),.03],[90,0,0],"metal"]),pipe(0x6a716f,.04,1.12,.37,0,.0),pipe(0x6a716f,.04,1.12,-.37,0,.0),plainBox(0x26241e,.2,.05,.008,-.05,.34,.014,0,0,-38),plainBox(0x26241e,.05,.2,.008,.02,.25,.014,0,0,-8)]),
  droverPole:[pipe(0x6b5237,.05,2.5,-.275,.8,.33,90),...[-.3,.28,.9].map(z=>["tube",0x3a3f40,[.064,.05,.064],[-.275,.8,z],[90,0,0],"metal"]),steel(0x4a5154,.05,.42,.05,-.275,.95,1.5),steel(0x4a5154,.05,.05,.1,-.275,1.13,1.46),
    part(bellShape(1.15),0xffffff,"metal",[-.275,1.14,1.03],[90,0,0]),["ball",0x3a3f40,[.07,.07,.07],[-.275,1.14,1.02],[0,0,0],"metal"],...repeat(3,i=>canvas([0x7a3a2c,0x6b6250,0x4c4634][i],.05,.02,.42,-.3+i*.03,.78,1.1-i*.12,6*i,10*i-8,0))],
  droverBellProp:[part(bellShape(1.3),0xffffff,"metal",[0,.02,0],[0,0,14])],
  yardBell:[...sides.map(s=>timber(0x6a543c,.16,2.5,.16,s*.62,1.25,0,0,0,s*3)),timber(0x59462f,1.66,.18,.2,0,2.46,0,0,0,1),timber(0x6a543c,1.1,.1,.1,0,.5,0),...sides.flatMap(s=>[timber(0x59462f,.1,.1,.9,s*.62,.06,0),...[1,-1].map(d=>timber(0x59462f,.09,.8,.09,s*.62,.4,d*.22,d*-28,0,0)),timber(0x59462f,.09,.5,.09,s*.42,2.24,0,0,0,s*-46)]),steel(0x4a5154,.1,.2,.1,0,2.3,0),tin(0x6a6f5e,2.0,.03,.55,0,2.68,-.2,18),tin(0x7a5f4a,2.0,.03,.55,0,2.68,.2,-18)],
  yardBellSwing:[part(bellShape(1.5),0xffffff,"metal",[0,-.62,0]),["ball",0x3a3f40,[.09,.11,.09],[0,-.64,0],[0,0,0],"metal"],steel(0x4a5154,.06,.12,.06,0,-.05,0)], yardBellRope:[part(cord([[0,-.62,0],[.01,-1.0,.03],[-.02,-1.4,.05],[0,-1.55,.05]],.022,10),0x8a7550,"cloth"),["ball",0x8a7550,[.07,.09,.07],[0,-1.58,.05],[0,0,0],"cloth"]],
  yardBellPicture:[part(bellShape(1.5),0xffffff,"metal",[0,1.58,0])],
});
FINDS.bell.model="droverBellProp";
PIECE_MODELS.yardBell=["yardBell","yardBellPicture"];

let droverLight=null;      // where its lantern burns: view.js puts one of the few real lights there
const droverLook={ dyes:hue(0x6f6a5a,0x4a4636,0x3d3b2d,0x1c1a17,0x2a2620,0x55503f),
  sizes:{[B.chest]:[1.24,1.03,1.24],[B.hips]:[1.16,1,1.16],[B.head]:[1,1,1],[B.armL]:[1.3,1.04,1.3],[B.armR]:[1.3,1.04,1.3],[B.foreL]:[1.35,1.05,1.35],[B.foreR]:[1.35,1.05,1.35],[B.thighL]:[1.14,1,1.14],[B.thighR]:[1.14,1,1.14]} };
function animateDrover(z,dt,time,falling=0) {
  const pose=poseOf(z), size=SETTINGS.zombies.drover.size, does=falling?"dead":z.does||"walk", u=z.whole?clamp01(1-z.t/z.whole):0;
  follow(pose,z,dt,9,falling?0:FIGURE_SCALE*size);
  const go=(name,to,quick=8)=>pose[name]=(pose[name]??to)+(to-(pose[name]??to))*(1-Math.exp(-dt*quick));
  const breath=Math.sin(time*1.6), sway=Math.sin(pose.phase), up=does==="slam"&&u<.72, back=does==="sweep"&&u<.62, toll=does==="ring"?Math.sin(u*Math.PI*6)*(u>.15?1:u/.15):0;
  // stoop, twist, right arm (forward, out, elbow), left arm (forward, out, elbow), crouch, head
  const S={ walk:[.2,0,-.5,.4,-.9,-.55,.1,-.45,.1,.05],ring:[-.12,0,-1.75,.42,.1,-.1,.5,-.3,.03,-.25],sweep:back?[.1,.95,-1.15,.95,-.55,-.5,.3,-.5,.3,-.05]:[.42,-1.0,-.3,.35,.1,-.2,.7,-.3,.3,-.1],
    slam:up?[-.35,.12,-2.5,.15,-.15,-.3,.6,-.4,.05,-.2]:[.95,0,-.95,.05,.0,-.1,.6,-.4,.55,-.45],rush:u<.35?[-.18,.25,-.3,.5,-.7,-.9,.3,-.6,.3,-.1]:[.62,.1,-.3,.6,-.7,-1.15,-.05,-.4,.34,-.35],rest:[.72,-.1,-.75,.1,-.2,-.05,.35,-.25,.35,.1],stunned:[.35,.2,-.5,.7,-.9,-.9,1.0,-.9,.3,.45],dead:[.3,.3,-.6,.9,-.5,-.4,.9,-.4,.4,.4] }[does];
  const quick=(does==="slam"&&!up)||(does==="sweep"&&!back)?26:does==="ring"?12:8;
  const stoop=go("stoop",S[0],quick), twist=go("twist",S[1],quick), rx=go("rx",S[2],quick), rz=go("rz",S[3],quick), re=go("re",S[4],quick), lx=go("lx",S[5]), lz=go("lz",S[6]), le=go("le",S[7]), crouch=go("low",S[8],quick), nod=go("nod",S[9]);
  const lift=stride(pose,{crouch,wide:.08,size}), rough=does==="stunned"?.07*Math.sin(time*10):up?.018*Math.sin(time*34)*u:0;
  bend(B.hips,.03,.08*sway,.05*Math.cos(pose.phase));
  bend(B.chest,stoop+.04*breath+rough-(z.flinch||0)*.35,twist+.08*sway,.05*Math.sin(pose.phase+1)+.1*toll);
  bend(B.head,nod+rough,-twist*.7+(does==="stunned"?.6*Math.sin(time*5):.14*Math.sin(time*.8)),.1*Math.sin(time*1.1));
  bend(B.armR,rx+.03*breath+(does==="walk"?.05*sway:0),0,-(rz+.34*toll)); bend(B.foreR,re,0,-.1*toll);
  bend(B.armL,lx+.04*breath,0,lz); bend(B.foreL,le,0,0);
  hipMove.set(0,lift,0);
  if (pose.feet) plantLegs(pose,droverLook.sizes,hipMove);
  placeBones(bends,droverLook.sizes,hipMove);
  const root=falling?rootAt(z,pose.yaw,FIGURE_SCALE*size,.24*Math.min(1,falling*2)*size,-1.4*smoother(clamp01(falling*1.2))):rootAt(z,pose.yaw,FIGURE_SCALE*size,z.rising>0?-1.9*size*z.rising:0), fade=falling?clamp01((falling-2.2)/1.4):0;
  if (fade>=1) return;
  drawFigure("dead1",root,{dyes:droverLook.dyes,parts:0,flash:(z.flinch||0)*(shieldUp(z)?.35:1.4),fade});
  strapOn("droverHead",root,B.head); strapOn("droverChest",root,B.chest); strapOn("droverLamp",root,B.chest); strapOn("droverCoat",root,B.hips); strapOn("droverPole",root,B.foreR);
  if (z.shield>0 || z.shield===undefined) strapOn("droverShield",root,B.foreL);
  if (falling) return;
  strapOn("droverEyes",root,B.head);
  const e=eyeAt.set(0,1.735,.2).applyMatrix4(boneFrames[B.head]).applyMatrix4(root); warmGlow("droverEyes",e.x,e.y,e.z,does==="ring"?.5:.34,0xffa64a,.16);
  // The lantern on its back: at night you see from afar where it stands.
  const w=eyeAt.set(-.34,1.4,.12).applyMatrix4(boneFrames[B.chest]).applyMatrix4(root), dark=game.phase==="night"?1:0; warmGlow("droverLamp",w.x,w.y,w.z,1.5+.14*Math.sin(time*9)*Math.sin(time*5.3),0xffa850,.08+.2*dark); droverLight=dark && falling===0 ? {x:w.x,y:w.y+.6,z:w.z} : null;
  droverCues(z,does,u,dt,root);
}
const bellTip=new THREE.Vector3();
function droverCues(z,does,u,dt,root) {
  bellTip.set(-.275,1.14,1.15).applyMatrix4(boneFrames[B.foreR]).applyMatrix4(root);
  if (does==="slam") {
    if (cue(z,"up",u,.02)) bossSound("heave",z);
    if (u<.72) { floorSpot("gloom",z.x+Math.sin(z.angle)*1.4,z.z+Math.cos(z.angle)*1.4,DROVER.slamReach*1.9*(.5+.5*u),DROVER.slamReach*1.9*(.5+.5*u),0,0x000000,.42*u); if (Math.random()<dt*22*u) dustAt(z.x+(Math.random()-.5)*3,.1,z.z+(Math.random()-.5)*3,0x8f866f,1,.7,.9,.3); }
    if (options.marks) warnDisc(z.x,z.z,DROVER.slamReach,u);
  }
  if (does==="rush") { if (cue(z,"stamp",u,.06)) { bossSound("hoof",z); dustAt(z.x,.1,z.z,0x8f866f,4,1,1,.35); } if (u>.36 && Math.random()<dt*26) dustAt(z.x-Math.sin(z.angle)*.6,.1,z.z-Math.cos(z.angle)*.6,0x8f866f,1,1,1.1,.35); }
  if (does==="sweep" && cue(z,"back",u,.05)) { bossSound("creak",z); dustAt(z.x,.1,z.z,0x8f866f,4,1,1,.35); }
  if (does==="ring" && Math.random()<dt*8) puff(bellTip.x,bellTip.y,bellTip.z,0xc8a860,1,1,.04);
  if (does==="walk") { const c=poseOf(z), step=Math.floor(c.phase/Math.PI); if (step!==c.footfall) { c.footfall=step; if (Math.random()<.4) bossSound("littlebell",z); } }
  if (does==="stunned") for (let i=0;i<3;i++) { const a=performance.now()/330+i*2.09; instance("glint",z.x+Math.sin(a)*.8,elevation(z.x,z.z)+1.9*SETTINGS.zombies.drover.size,z.z+Math.cos(a)*.8,a,.9); }
}
function drawYardBell(piece,base,time) {
  const swing=piece.hush>RALLY.again-5?Math.sin((RALLY.again-piece.hush)*6.5)*.62*Math.max(0,(piece.hush-RALLY.again+5)/5):0;
  instance("yardBell",piece.x,base,piece.z,piece.rotation||0);
  instance("yardBellSwing",piece.x,base+2.24,piece.z,piece.rotation||0,1,swing); instance("yardBellRope",piece.x,base+2.24,piece.z,piece.rotation||0,1,-swing*.3);
}
const bellTone=(f,loud,long,delay=0)=>[1,2.01,2.74,3.76,5.4].forEach((k,i)=>tone(f*k,f*k*.997,long/(1+i*.6),loud/(1+i*1.3),"sine",delay));
Object.assign(SOUNDS,{
  littlebell:()=>bellTone(880+120*Math.random(),.035,.5),
  droverbell:()=>{ [0,.62,1.24].forEach(d=>{ bellTone(196,.3,2.4,d); hiss(2600,.04,.1,2,"bandpass",d); }); },
  drover:()=>{ [0,.9].forEach(d=>bellTone(174,.16,3.2,d)); },
  droverswing:()=>{ hiss(500,.5,.16,.9,"bandpass",.15); bellTone(300,.05,.6,.1); },
  droversweep:()=>{ hiss(1100,.22,.4,.8,"bandpass"); tone(140,60,.16,.2,"triangle",.06); bellTone(240,.14,1,.05); },
  droverrushes:()=>{ bellTone(220,.08,.8); tone(90,64,.5,.14,"sawtooth",.05); hiss(420,.3,.2,1,"lowpass",.1); },
  droverrush:()=>{ [0,.14,.28,.42,.56].forEach(d=>{ tone(80,45,.12,.2,"sine",d); hiss(1800,.07,.09,1.4,"bandpass",d); }); },
  rushhit:()=>{ tone(330,120,.2,.22,"square"); tone(80,36,.35,.4,"sine"); hiss(900,.25,.3,.8,"bandpass"); },
  droverlift:()=>{ tone(70,120,.9,.12,"sawtooth"); bellTone(260,.06,.8,.1); },
  droverslam:()=>{ tone(74,30,.7,.5,"sine"); hiss(200,.5,.5,.7,"lowpass"); bellTone(150,.4,2.6); },
  shieldhit:()=>{ tone(520,300,.1,.16,"square"); hiss(3000,.06,.2,2,"bandpass"); tone(210,190,.25,.12,"triangle",.01); },
  shieldbreak:()=>{ [0,.07,.16,.3].forEach((d,i)=>{ tone(640-i*90,200,.18,.16,"square",d); hiss(2600-i*300,.1,.2,1.5,"bandpass",d); }); tone(90,40,.5,.3,"sine"); },
  yardbell:()=>{ [0,.55,1.1,1.65].forEach(d=>bellTone(330,.22,2.2,d)); },
});
