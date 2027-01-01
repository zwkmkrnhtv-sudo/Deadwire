// How people who are still alive look and move. Who they are and what they do is decided in folk.js.

const FOLK_DYES={
  coat:hue(0x5f6650,0x655a49,0x4f5d68,0x5a4038,0x6a6658,0x45523f,0x756a50,0x4f4750), legs:hue(0x4c525a,0x5f5340,0x3c3f3e,0x6a6250), boots:hue(0x3a2e25,0x2a2522,0x4a3a2a),
  hair:hue(0x30241b,0x17130f,0x4a3626,0x8f8a80,0x54452f,0x38261d), trim:[[.34,.85,1.9],[.42,1.0,1.1],[.30,.66,.62],[.5,.42,.9]].map(c=>new THREE.Color(...c)),
  raiderCoat:hue(0x33302c,0x3f3229,0x2c3032,0x463a30), raiderLegs:hue(0x2e2f2e,0x3a332a),
};
const folkLooks=new WeakMap(), FOLK_SKIN={ folk1:hue(0xcfa07c,0xb98a66), folk2:hue(0x7a4f38,0x5f3d2a), folk3:hue(0xc69c74,0xa9805c), folk4:hue(0xd9b092,0xc49a7c), raider1:hue(0xb98d6c,0x9c7458), raider2:hue(0x6b4632,0x8f6446) };
function folkLook(who) {
  let l=folkLooks.get(who);
  if (l) return l;
  const n=who.look||1, pick=(list,k)=>list[Math.floor(n/k)%list.length], raider=who.model.startsWith("raider"), tall=.96+(n%11)/11*.08, bulk=.97+(n%7)/7*.09;
  l={ model:who.model, n, scale:FIGURE_SCALE*tall, parts:n%4===0 && !raider && who.model!=="folk2"?0:2**PARTS.cap,
    dyes:[pick(FOLK_SKIN[who.model],3),pick(raider?FOLK_DYES.raiderCoat:FOLK_DYES.coat,1),pick(raider?FOLK_DYES.raiderLegs:FOLK_DYES.legs,3),pick(FOLK_DYES.boots,2),who.model==="folk3"?FOLK_DYES.hair[3]:pick(FOLK_DYES.hair,5),pick(FOLK_DYES.trim,1)],
    sizes:{[B.chest]:[bulk,1,bulk],[B.head]:[1.05,1.03,1.05],[B.foreL]:[1.08,1,1.08],[B.foreR]:[1.08,1,1.08],[B.footL]:[1.18,1.08,1.07],[B.footR]:[1.18,1.08,1.07]} };
  folkLooks.set(who,l);
  return l;
}
const folkM=new THREE.Matrix4();
// act: what the hands and legs are busy with. stand, sit, work, tend, guard, talk, warm, lie, cower, down
function animateFolk(who,dt,time) {
  const l=folkLook(who), pose=poseOf(who), n=l.n, act=who.act||"stand";
  follow(pose,who,dt,9,l.scale);
  const run=Math.min(1,pose.speed/5.5), go=Math.min(1,pose.speed/1.2), still=1-go, t=time+n*1.7, breath=Math.sin(t*1.7), tool=who.weapon;
  pose.was??=act; pose.into=pose.was===act?Math.min(1,(pose.into??1)+dt*2.5):0; pose.was=act;
  const sitting=act==="sit" && go<.2?smoother(pose.into):0, busy=still*smoother(pose.into);
  pose.aim=Math.max(0,Math.min(1,(pose.aim||0)+(who.aiming?dt*5:-dt*3)));
  let lift=stride(pose,{runs:3.6,crouch:act==="cower"?.5*busy:act==="tend"?.34*busy:.03}), root, stoop=.05+run*.17, twist=0, nod=0, turn=0;
  const shift=still*Math.sin(t*.5), glance=still*(.6*Math.sin(t*.33)*Math.max(0,Math.sin(t*.57+1))+.3*Math.sin(t*.81)*Math.max(0,Math.sin(t*.21)));
  if (act==="tend") stoop+=.62*busy; if (act==="work") stoop+=.3*busy; if (act==="cower") stoop+=.5*busy; if (act==="warm") stoop+=.12*busy;
  if (act==="talk") nod=.09*Math.sin(t*3.1)*busy;
  if (sitting) {
    for (const s of sides) { const side=s>0?"L":"R"; bend(B["thigh"+side],-1.38*sitting,s*.16,s*.1); bend(B["shin"+side],(1.3+.12*(n%3)*(s>0?1:-.6))*sitting); bend(B["foot"+side],-.05*sitting); }
    lift=-.47*sitting; stoop=.24*sitting; turn=.1*Math.sin(t*.3);
  }
  const flinch=Math.min(1,(who.flinch||0)*3+(who.stun>0?.6:0));
  bend(B.hips,0,pose.way*.8*(1-sitting),-pose.turn*.4+.04*go*Math.cos(pose.phase)+shift*.04*(1-sitting));
  bend(B.chest,stoop+breath*.014+pose.push*.14-flinch*.5,twist-pose.way*.8*(1-sitting)-(.06+.05*run)*go*Math.sin(pose.phase)+turn+glance*.2+flinch*.3,-shift*.05);
  bend(B.head,-stoop*.6+nod+.04*Math.sin(t*.7),glance*.85*(1-pose.aim),.05*Math.sin(t*.43));
  for (const s of sides) {
    const arm=B[s>0?"armL":"armR"], fore=B[s>0?"foreL":"foreR"], k=Math.sin(pose.phase+(s>0?Math.PI:0))*go;
    bend(arm,-k*(.38+.4*run)+.03,0,s*(.07+.02*(n%3))); bend(fore,-.16-run*1.1-.2*Math.max(0,k));
  }
  if (sitting) for (const s of sides) reachFor(s>0?"L":"R",handL.set(s*.15,1.0+.02*breath,.34),.9);
  if (act==="warm" && still>.5) for (const s of sides) reachFor(s>0?"L":"R",handL.set(s*(.13+.02*Math.sin(t*2)),1.13+.03*Math.sin(t*1.3+s),.44),.5);
  if (act==="tend" && still>.5) for (const s of sides) reachFor(s>0?"L":"R",handL.set(s*.13+.05*Math.sin(t*2.3+s),.86+.07*Math.sin(t*4.1+s*1.5),.46),.5);
  if (act==="cower" && still>.5) for (const s of sides) reachFor(s>0?"L":"R",handL.set(s*.08,1.62,.14),.9);
  if (act==="talk" && still>.5) { reachFor("R",handL.set(-.2+.07*Math.sin(t*2.2),1.14+.09*Math.sin(t*2.9),.36),.6); if (n%2) reachFor("L",handL.set(.2+.05*Math.sin(t*1.7),1.1+.06*Math.sin(t*2.4+1),.33),.6); }
  if (act==="guard" && !tool && still>.5) { reachFor("L",handL.set(-.1,1.2,.23),.9); reachFor("R",handL.set(.1,1.16,.25),.9); }
  let shown=null;
  if (act!=="down") pose.fell=0;
  const blow=who.blow>0?1-who.blow:0;
  if (act==="work" && still>.5) {
    const share=(t*.62)%1, [ready,struck]=STROKES.build; shown="repair"; gripping.L=gripping.R=false;
    holdTool("repair",mixPose(ready,struck,(strokeCurve(share)+1)/2),true,pose);
  } else if (tool && !sitting && act!=="tend" && act!=="warm" && act!=="cower") {
    shown=tool; gripping.L=gripping.R=false;
    let shape=tool==="bow"?mixPose(HOLD.bowLow,HOLD.bow,pose.aim):ITEMS[tool]?.gun?mixPose(HOLD.gunLow,HOLD.gun,pose.aim):tool==="spear"?HOLD.spear:tool==="blade"?HOLD.one:mixPose(HOLD.shoulder,HOLD.low,smoother(clamp01(run*2)));
    if (blow && BLOW_FOR[tool]) { const [ready,struck]=BLOWS[BLOW_FOR[tool]]; shape=mixPose(shape,mixPose(ready,struck,(strokeCurve(blow)+1)/2),Math.min(1,blow*7,(1-blow)*4+.1)); }
    pose.draw=tool==="bow"?pose.aim*(who.wait>0?.2:1):0;
    holdTool(tool,shape,ONE_HAND.has(tool) || !blow && !ITEMS[tool]?.gun,pose);
  }
  if (act==="down") {
    for (const s of sides) { bend(B[s>0?"armL":"armR"],-.5,0,s*.9); bend(B[s>0?"foreL":"foreR"],-.7); bend(B[s>0?"thighL":"thighR"],-.5*(s>0?1:.3)); bend(B[s>0?"shinL":"shinR"],.9*(s>0?1:.4)); }
    bend(B.hips); bend(B.chest,.1); bend(B.head,.1,.5); 
    // They go down over half a second, and get up again the same way.
    const fell=pose.fell=Math.min(1,(pose.fell||0)+dt*2.1), f=who.down<.7?Math.max(0,who.down/.7):fell*fell*(2.2-1.2*fell);
    root=rootAt(who,pose.yaw,l.scale,.16*f,-1.5*f); lift=0; shown=null;
  } else root=rootAt(who,pose.yaw,l.scale);
  if (pose.feet && !sitting && act!=="down") plantLegs(pose,l.sizes,hipMove.set(0,lift,0));
  placeBones(bends,l.sizes,hipMove.set(0,lift,0));
  const near=Math.hypot(who.x-game.hero.x,who.z-game.hero.z)<look.fullBody, kind=l.model+(near?"":"Far");
  if (!FIGURES[kind]) return;            // their shapes are still on the way
  drawFigure(kind,folkM.copy(root),{dyes:l.dyes,parts:l.parts,flash:(who.flinch||0)*2.2});
  if (shown) {
    boneLocal.multiplyMatrices(folkM,boneFrames[B.chest]).multiply(toolM);
    addMatrix("hold_"+shown,boneLocal);
    if (shown==="bow") drawBowString(boneLocal,pose.draw||0);
  }
}
