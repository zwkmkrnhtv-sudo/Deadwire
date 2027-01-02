// How people who are still alive look and move. Who they are and what they do is decided in folk.js.

const FOLK_DYES={
  coat:hue(0x5f6650,0x655a49,0x4f5d68,0x5a4038,0x6a6658,0x45523f,0x756a50,0x4f4750), legs:hue(0x4c525a,0x5f5340,0x3c3f3e,0x6a6250), boots:hue(0x3a2e25,0x2a2522,0x4a3a2a),
  hair:hue(0x30241b,0x17130f,0x4a3626,0x8f8a80,0x54452f,0x38261d), trim:[[.34,.85,1.9],[.42,1.0,1.1],[.30,.66,.62],[.5,.42,.9]].map(c=>new THREE.Color(...c)),
  raiderCoat:hue(0x33302c,0x3f3229,0x2c3032,0x463a30), raiderLegs:hue(0x2e2f2e,0x3a332a),
};
const FOLK_TALL={folk2:.965,folk4:.935,folk5:.96,raider4:1.03};         // the models are all built equally tall
const folkLooks=new WeakMap(), FOLK_SKIN={ folk1:hue(0xcfa07c,0xb98a66), folk2:hue(0x9a6a4c,0x7c5038,0xb58a68), folk3:hue(0xc69c74,0xa9805c), folk4:hue(0xd9b092,0xc49a7c), folk5:hue(0x6e4630,0x583625), raider1:hue(0xa67c5d,0x8f6a50), raider2:hue(0x6b4632,0x8f6446), raider3:hue(0xb08a70,0xa07a5c), raider4:hue(0xb48a6c) };
function folkLook(who) {
  let l=folkLooks.get(who);
  if (l) return l;
  const n=who.look||1, pick=(list,k)=>list[Math.floor(n/k)%list.length], raider=who.model.startsWith("raider"), tall=.96+(n%11)/11*.08, bulk=.97+(n%7)/7*.09;
  l={ model:who.model, n, scale:FIGURE_SCALE*tall*(FOLK_TALL[who.model]||1), parts:n%4===0 && !raider && who.model!=="folk2"?0:2**PARTS.cap,
    dyes:[pick(FOLK_SKIN[who.model],3),pick(raider?FOLK_DYES.raiderCoat:FOLK_DYES.coat,1),pick(raider?FOLK_DYES.raiderLegs:FOLK_DYES.legs,3),pick(FOLK_DYES.boots,2),who.model==="folk3"?FOLK_DYES.hair[3]:pick(FOLK_DYES.hair,5),pick(FOLK_DYES.trim,1)],
    sizes:{[B.chest]:[bulk,1,bulk],[B.head]:[1.02,1.01,1.02]} };
  const own=wardrobeOf(who,n); l.parts=own.parts; l.dyes[1]=own.coat; l.dyes[2]=own.legs; l.dyes[5]=own.trim;
  folkLooks.set(who,l);
  return l;
}
// What each of them may wear. Everybody gets one of these sets; whoever leads gets the last one. Toll takers wear road signs,
// tires and motorcycle helmets. The Crows hide under dark hoods and gas masks.
const WARDROBE={
  raider1:{ sets:[["hair","mask","armor","pack"],["mask","cap","guards","pack"],["helmet","guards","armor"],["hair","mask","guards"],["cap","pack","guards"],["helmet","mask","armor","guards"]], coat:hue(0x4a4640,0x3d4238,0x50433a,0x3a3d42), legs:hue(0x7d7359,0x5a5648,0x6b5a45,0x4c4f48), trim:hue(0x7a2f24,0x3c4a44,0x8a7a58,0x2f3336) },
  raider2:{ sets:[["hair","mask","armor"],["cap","armor","pack"],["helmet","armor","guards"],["hair","guards","pack"],["hair","mask","armor","guards"]], coat:hue(0x6a4f33,0x4d4a3a,0x54463c), legs:hue(0x3a4450,0x4a4438,0x33373a), trim:hue(0x4a3a30,0x39403a) },
  raider3:{ sets:[["mask","hood","bag"],["mask","cap","bag"],["scarf","hood","bag","hair"],["mask","hood"]], coat:hue(0x4a4743,0x504a40,0x42484c), legs:hue(0x55534e,0x5c5244), trim:hue(0x57534a,0x45423e) },
  raider4:{ sets:[["hair","cap","scarf","tool"],["hair","cap","scarf","armor","tool"]], coat:hue(0x3d2c20,0x2d2a28), legs:hue(0x3f3a33), trim:hue(0x6b2c22) },
  folk1:{ sets:[["hair","cap","guards"],["hair"],["helmet","pack"],["hair","guards","pack"],["cap","hair"],["helmet","guards"]], coat:hue(0x7a3b2e,0x40566a,0x59603f,0x8a6a3a), legs:hue(0x5f6a70,0x6a5a42,0x4c5250), trim:hue(0x5a5344,0x4a4f42,0x6a4a38) },
  folk2:{ sets:[["hair","vest"],["hair","cap","vest","bag"],["hair","scarf","pack"],["hair","helmet","vest"],["hair","scarf","bag"],["hair","cap","vest","pack"]], coat:hue(0x59603f,0x5c5344,0x4a5660,0x6a4f3a), legs:hue(0x54503f,0x44484c,0x5f5340), trim:hue(0x8a6f45,0x5a4338,0x4f6a68,0x7a3f34) },
  folk3:{ sets:[["hair","cap","bag"],["hair","helmet"],["hair","scarf","mask"],["cap","scarf","guards","hair"],["hair","cap","bag","scarf","pack"]], coat:hue(0x4a5a5c,0x6a4f38,0x55603f,0x5a4450), legs:hue(0x4a4238,0x3f444a), trim:hue(0x8a4a30,0x5f6a4a,0x7a6a48) },
  folk4:{ sets:[["hair","vest"],["hair","cap","vest"],["hair","scarf","mask"],["hair","helmet","vest"],["hair","cap","scarf","bag"]], coat:hue(0x7a5a46,0x5a6450,0x6a4a58,0x4f5d6a), legs:hue(0x46505c,0x5a4f40), trim:hue(0x8a4a36,0x6a7264,0x8a7a48) },
  folk5:{ sets:[["hair","bag","tool"],["hair","scarf"],["hair","scarf","mask"],["hair","guards"],["hair","bag","tool","mask"]], coat:hue(0x4c6a62,0x6a5a48,0x5a4f6a), legs:hue(0x4a5050,0x54493c), trim:hue(0x5a7a5a,0x8a6a40,0x6a4a4a) },
};
const wardrobeOf=(who,n)=>{
  const w=WARDROBE[who.model], lead=["boss","trader","medic"].includes(who.role), sets=w.sets, set=lead?sets.at(-1):sets[n%(sets.length-1)];
  return { parts:set.reduce((sum,key)=>sum+2**PARTS[key],0), coat:w.coat[Math.floor(n/2)%w.coat.length], legs:w.legs[Math.floor(n/3)%w.legs.length], trim:w.trim[n%w.trim.length] };
};
const folkM=new THREE.Matrix4();
// A hand goes to a spot little by little: k says how far it has come. So nobody jumps from one pose to the next.
const easeQ=[0,1,2].map(()=>new THREE.Quaternion()), easeTo=new THREE.Vector3();
function easeReach(side,x,y,z,out,k=1) {
  const upper=B["arm"+side], fore=B["fore"+side];
  easeQ[0].copy(bends[upper]); easeQ[1].copy(bends[fore]);
  reachFor(side,easeTo.set(x,y,z),out);
  for (const [i,bone] of [[0,upper],[1,fore]]) { easeQ[2].copy(bends[bone]); bends[bone].copy(easeQ[i]).slerp(easeQ[2],k); }
}
// What the hands do while somebody only stands there. Everybody changes it now and then, each at their own time.
const IDLES=[
  null,
  (t,k)=>{ easeReach("L",.235,1.03,.03,1.5,k); easeReach("R",-.235,1.03,.03,1.5,k); },                                // on the hips
  (t,k)=>{ easeReach("L",-.11,1.19+.006*Math.sin(t*1.7),.235,.9,k); easeReach("R",.10,1.15+.006*Math.sin(t*1.7),.255,.9,k); },   // arms crossed
  (t,k)=>{ easeReach("L",.115,1.33,.165,.8,k); },                                                                      // thumb behind a strap
  null,
  (t,k)=>{ easeReach("R",-.05,1.50+.012*Math.sin(t*5),.175,.5,k*(.5+.5*Math.sin(t*.9))); },                            // scratching the chin
  (t,k)=>{ easeReach("L",.235,1.03,.03,1.5,k); },
];
function idleHands(t,n,much) {
  const span=9+n%5, at=t/span+n*.37, idle=IDLES[(Math.floor(at)*5+n)%IDLES.length], into=at%1;
  if (idle) idle(t,much*smoother(clamp01(into*span/.9))*smoother(clamp01((1-into)*span/.9)));
}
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
  const rest=(n%2?1:-1)*.16*still*(1-sitting)*(act==="stand"||act==="guard"||act==="talk");   // nobody stands quite straight
  bend(B.hips,0,pose.way*.8*(1-sitting)+rest,-pose.turn*.4+.04*go*Math.cos(pose.phase)+shift*.04*(1-sitting));
  bend(B.chest,stoop+breath*.014+pose.push*.14-flinch*.5,twist-rest*.9-pose.way*.8*(1-sitting)-(.06+.05*run)*go*Math.sin(pose.phase)+turn+glance*.2+flinch*.3,-shift*.05);
  bend(B.head,-stoop*.6+nod+.04*Math.sin(t*.7),glance*.85*(1-pose.aim),.05*Math.sin(t*.43));
  for (const s of sides) {
    const arm=B[s>0?"armL":"armR"], fore=B[s>0?"foreL":"foreR"], k=Math.sin(pose.phase+(s>0?Math.PI:0))*go;
    bend(arm,-k*(.38+.4*run)+.03,0,s*(.07+.02*(n%3))); bend(fore,-.16-run*1.1-.2*Math.max(0,k));
  }
  const side=s=>s>0?"L":"R";
  if (sitting) for (const s of sides) easeReach(side(s),s*.15,1.0+.02*breath,.34,.9,sitting);
  if (act==="stand" && !tool) idleHands(t,n,busy);
  if (act==="warm") for (const s of sides) easeReach(side(s),s*(.13+.02*Math.sin(t*2)),1.13+.03*Math.sin(t*1.3+s),.44,.5,busy);
  if (act==="tend") for (const s of sides) easeReach(side(s),s*.13+.05*Math.sin(t*2.3+s),.86+.07*Math.sin(t*4.1+s*1.5),.46,.5,busy);
  if (act==="yield") for (const s of sides) easeReach(side(s),s*(.24+.01*Math.sin(t*3)),1.74+.02*Math.sin(t*2.3+s),.1,1.4,busy);
  if (act==="cower") for (const s of sides) easeReach(side(s),s*.08,1.62,.14,.9,busy);
  if (act==="talk") {                                                     // they speak in bursts, and the hands speak with them
    const word=busy*(.45+.55*smoother(clamp01(.5+1.2*Math.sin(t*.8)+.5*Math.sin(t*.31))));
    easeReach("R",-.2+.07*Math.sin(t*2.2),1.14+.09*Math.sin(t*2.9),.36,.6,word);
    if (n%2) easeReach("L",.2+.05*Math.sin(t*1.7),1.1+.06*Math.sin(t*2.4+1),.33,.6,word); else easeReach("L",.235,1.03,.03,1.5,busy);
  }
  if (act==="guard" && !tool) { easeReach("L",-.11,1.19,.235,.9,busy); easeReach("R",.10,1.15,.255,.9,busy); }
  let shown=null;
  if (act!=="down") pose.fell=0;
  const blow=who.blow>0?1-who.blow:0;
  if (act==="work" && still>.5) {
    const share=(t*.62)%1, [ready,struck]=STROKES.build; shown="repair"; gripping.L=gripping.R=false;
    holdTool("repair",mixPose(ready,struck,(strokeCurve(share)+1)/2),true,pose);
  } else if (tool && !sitting && act!=="tend" && act!=="warm" && act!=="cower" && act!=="yield") {
    shown=tool; gripping.L=gripping.R=false;
    let shape=tool==="bow"?mixPose(HOLD.bowLow,HOLD.bow,pose.aim):SMALL_GUNS.has(tool)?mixPose(HOLD.pistolLow,HOLD.pistol,pose.aim):ITEMS[tool]?.gun?mixPose(HOLD.gunLow,HOLD.gun,pose.aim):tool==="spear"?HOLD.spear:tool==="blade"?HOLD.one:mixPose(HOLD.shoulder,HOLD.low,smoother(clamp01(run*2)));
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
