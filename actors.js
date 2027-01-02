// How people and infected move. Poses are worked out each frame from what they are doing, and blended,
// so nobody slides: the legs turn over exactly as fast as the ground goes by.

const FIGURE_SCALE=1.1;
const hue=(...list)=>list.map(h=>new THREE.Color(h));
const HERO_LOOKS={
  skin:hue(0xc99a76,0x8a5a3c,0xe0b594,0xa9744f,0x5f3d2a), hair:hue(0x3a2a1e,0x16120f,0x8a5a2c,0xb99a5e,0x6e6a63),
  coat:hue(0x5b5a40,0x6b5238,0x45525c,0x703f2e,0x484b48), trim:hue(0x7d4a30,0x94804e,0x4b7480,0x84847a,0x6e3026), legs:hue(0x545a60,0x6d6149,0x5c4d3a,0x34383a),
};
for (const key of ["coat","trim","legs"]) for (const c of HERO_LOOKS[key]) c.multiplyScalar(key==="trim"?.66:.8);      // worn for months
const DEAD={
  skin:hue(0x988673,0x7f7668,0x9c9282,0x6f6052,0x8a7e74,0x8b8a74), hair:hue(0x2d2620,0x4a3a28,0x6b675e,0x1c1a18,0x7a5a38),
  coat:hue(0x5d6a72,0x7a4636,0x474c4b,0x8a8068,0x55613f,0x6a5648,0x9a9484,0x3f4a58,0x7c6a3c,0x5a3c40,0x4c5c58), legs:hue(0x3f4a58,0x5a4c3a,0x33363a,0x6b624c,0x4a4a40), boots:hue(0x2c2622,0x3d3228,0x1d1d1e),
};
for (const [list,much] of [[DEAD.skin,.56],[DEAD.coat,.72],[DEAD.legs,.82]]) for (const c of list) c.multiplyScalar(much);   // unwashed for months
let recoil=0;

// ---------- Small tools for poses ----------

const bends=JOINTS.map(()=>new THREE.Quaternion()), bendTurn=new THREE.Euler(), hipMove=new THREE.Vector3(), rootM=new THREE.Matrix4();
const bend=(bone,x=0,y=0,z=0)=>bends[bone].setFromEuler(bendTurn.set(x,y,z,"YXZ"));
const reachA=new THREE.Vector3(), reachB=new THREE.Vector3(), reachC=new THREE.Vector3(), reachQ=new THREE.Quaternion();
const foreWay={L:new THREE.Vector3(),R:new THREE.Vector3()};       // which way each forearm points
// Bends an arm so the hand lands on a spot in front of the chest. out says which way the elbow points.
function reachFor(side,target,out) {
  const s=side==="L"?1:-1, upper=B["arm"+side], fore=B["fore"+side], root=JOINTS[upper], a=ARM.upper, b=.35;
  reachA.set(target.x-root[0],target.y-root[1],target.z-root[2]);
  const far=Math.min(a+b-.004,Math.max(.12,reachA.length()));
  reachA.normalize();
  const along=(a*a-b*b+far*far)/(2*far), up=Math.sqrt(Math.max(0,a*a-along*along));
  reachB.set(s*(out??.55),-1,-.45); reachB.addScaledVector(reachA,-reachB.dot(reachA)).normalize();
  reachC.copy(reachA).multiplyScalar(along).addScaledVector(reachB,up);                   // the elbow, from the shoulder
  reachB.copy(reachA).multiplyScalar(far).sub(reachC).normalize();                          // from elbow to hand
  foreWay[side].copy(reachB);
  bends[upper].setFromUnitVectors(reachA.set(s*.0596,-.998,0).normalize(),reachC.normalize());
  bends[fore].setFromUnitVectors(reachA.set(s*.0167,-.998,.056).normalize(),reachB.applyQuaternion(reachQ.copy(bends[upper]).invert()));
}
const mixNumber=(a,b,t)=>a+(b-a)*t;
const mixPose=(a,b,t)=>a.map((v,i)=>mixNumber(v,b[i],t));

const poses=new WeakMap();
function poseOf(actor) {
  let pose=poses.get(actor);
  if (!pose) poses.set(actor,pose={x:actor.x,z:actor.z,phase:(actor.look||0)%7,yaw:actor.angle||0,speed:0,turn:0,busy:0,way:0,act:"",hit:0});
  return pose;
}
function follow(pose,actor,dt,quick,scale=0) {       // scale: how big they are, for feet that are planted (feet.js)
  const dx=actor.rides?0:actor.x-pose.x, dz=actor.rides?0:actor.z-pose.z, far=Math.hypot(dx,dz);
  pose.x=actor.x; pose.z=actor.z; pose.x0=flatX(actor.x); pose.scale=scale;
  if (actor.rides) { pose.feet=null; pose.yaw=actor.angle; pose.speed=0; }
  if (!scale || far>3 || pose.feet && Math.abs(pose.feet.L.x-pose.x0)+Math.abs(pose.feet.L.z-pose.z)>4) pose.feet=null;
  if (scale) pose.ground=floorAt(actor.x,actor.z)+(actor.rides?RIDE_UP:0);
  if (!dt || far>3) { if (scale) pose.feet||=newFeet(pose,actor,scale); return; }
  const before=pose.speed;
  pose.speed+=(far/dt-pose.speed)*(1-Math.exp(-dt*14));
  // Weight: the body leans into a start and back when it stops.
  pose.push=(pose.push||0)+(Math.max(-1,Math.min(1,(pose.speed-before)/dt*.03))-(pose.push||0))*(1-Math.exp(-dt*7));
  pose.calm=pose.speed>.25?0:(pose.calm||0)+dt;          // how long it has stood still
  const off=Math.atan2(Math.sin(actor.angle-pose.yaw),Math.cos(actor.angle-pose.yaw)), step=off*(1-Math.exp(-dt*quick));
  pose.yaw+=step;
  pose.turn+=(Math.max(-.32,Math.min(.32,step/dt*.06))-pose.turn)*(1-Math.exp(-dt*8));
  // Which way the feet go, seen from the body. Walking backward runs the same steps the other way round.
  let way=far>.002?Math.atan2(Math.sin(Math.atan2(dx,dz)-pose.yaw),Math.cos(Math.atan2(dx,dz)-pose.yaw)):0, back=1;
  if (Math.abs(way)>1.75) { way=Math.atan2(Math.sin(way-Math.PI),Math.cos(way-Math.PI)); back=-1; }
  pose.way+=(way-pose.way)*(1-Math.exp(-dt*12));
  pose.back=back;
  const swing=actor===game.hero?Math.min(.8,.25+pose.speed*.054):Math.min(.86,.27+pose.speed*.068);
  pose.swing=swing;
  if (scale) { stepFeet(pose,actor,dt,scale,Math.abs(dx)>100?0:dx,dz); pose.phase=pose.feet.cycle*6.283+1.571; return; }
  pose.phase+=back*6.283*far/(4*LEG*Math.sin(swing)*(1+Math.max(0,pose.speed-4)*.13));
}
// Hips, knees and feet. limp makes one leg lag. Returns how far the hips come down so a foot is on the ground.
function stride(pose,{limp=0,crouch=0,wide=0,speed=pose.speed,size=1,runs=3}={}) {
  const go=Math.min(1,speed/(1.1*size)), a=(pose.swing||.3)*go, run=Math.max(0,Math.min(1,(speed-runs)/4));
  if (pose.feet) { pose.wide=wide; pose.limp=limp; return hipsOver(pose,crouch,run); }      // plantLegs bends them, just before the bones are placed
  let lowest=0;
  for (const s of sides) {
    const side=s>0?"L":"R", at=pose.phase+(s>0?0:Math.PI), drag=s>0?1-limp:1;
    const forward=a*Math.sin(at)*drag+crouch*.9, knee=crouch*1.75+go*(.1+run*.22)+a*(1.25+run*.75)*Math.max(0,Math.cos(at))*drag;
    bend(B["thigh"+side],-forward,s*wide*.4,s*wide);
    bend(B["shin"+side],knee);
    const tilt=forward-knee;
    bend(B["foot"+side],tilt*.8+.25*go*Math.max(0,-Math.sin(at)));
    lowest=Math.max(lowest,.41*Math.cos(forward)+.39*Math.cos(tilt)+.1);
  }
  return lowest-.9+run*.05*Math.abs(Math.sin(pose.phase));
}

// ---------- What the hands do ----------

// Where the right hand holds a tool, how it is turned, and what the back does:
// hand x, y, z, turn x, y, z, bend forward, twist
const HOLD={
  shoulder:[-.2,1.2,.2, -.62,0,.16, 0,.05],
  low:[-.27,.98,.16, .5,.1,.1, .02,0],
  pistol:[-.06,1.43,.52, 0,.03,0, .03,-.1], pistolLow:[-.17,1.1,.3, .55,.3,0, .02,-.08],
  gun:[-.13,1.41,.38, 0,.05,0, .04,-.3], gunLow:[-.1,1.14,.32, .3,.25,0, .03,-.16],
  spear:[-.25,1.12,.08, .5,.12,.05, .02,-.1],
  one:[-.27,.95,.16, .55,.1,.1, .02,0],
  bow:[.1,1.34,.5, 0,-.15,-.12, .02,-.5], bowLow:[.27,.98,.18, .35,.2,-.3, .03,0],
};
const SMALL_GUNS=new Set(["pistol","revolver","nailer"]);
// Fighting: ready, struck. A tool points along the turn: forward is 1.5, to the right is a turn of -1.6.
const BLOWS={
  sweep:[[-.36,1.32,-.02,1.05,-2,0,-.02,-.8],[.14,1.06,.48,1.5,.85,0,.24,.62]],
  thrust:[[-.27,1.16,-.16,1.42,.1,0,-.04,-.5],[-.12,1.26,.54,1.2,-.04,0,.24,.42]],
  smash:[[-.1,1.72,.02,-1.15,0,.1,-.26,-.12],[-.02,.94,.46,1.95,0,0,.6,.08]],
  hew:[[-.3,1.58,.02,-.35,-.9,.1,-.1,-.62],[.05,1.0,.5,1.62,.3,0,.36,.42]],                       // down at an angle
  swat:[[-.38,1.4,-.08,.7,-2.25,0,-.06,-1.0],[.2,1.12,.45,1.5,1.25,0,.2,.88]],                    // the whole back in it
  slash:[[-.34,1.56,.06,.15,-1.4,0,-.04,-.6],[.15,.96,.5,1.72,.75,0,.22,.5]], backslash:[[.2,1.34,.22,1.05,1.9,0,.02,.62],[-.3,1.12,.46,1.5,-1.05,0,.16,-.42]],
};
const BLOW_FOR={axe:"hew",pick:"smash",pry:"sweep",club:"sweep",bat:"swat",blade:"slash",spear:"thrust",hammer:"smash"};
// Back, strike, and home again. The strike meets its target exactly when the rules say so: a sweep in the middle of it, a thrust at the end.
function swingCurve(u,lands,through) {
  const from=Math.max(.12,lands-.15), to=Math.min(.95,lands+(through?.06:.012));
  return u<from?-Math.sin(u/from*1.571):u<to?-1+2*((u-from)/(to-from))**1.7:1-smoother((u-to)/(1-to));
}
const THROUGH=new Set(["sweep","hew","swat","slash","backslash"]);
const STROKES={                          // ready, struck
  chop:[[-.24,1.4,.12,-1.25,0,.55,-.12,-.62],[.0,1.08,.46,1.42,0,-.35,.32,.42]],
  mine:[[-.1,1.62,.08,-1.0,0,.1,-.22,-.12],[-.02,.98,.45,1.85,0,0,.52,.06]],
  pry:[[-.06,1.02,.42,.75,0,.1,.3,-.1],[-.06,.9,.36,1.5,0,.1,.5,.1]],
  build:[[-.2,1.42,.2,-.7,0,.1,-.02,-.2],[-.14,1.06,.46,1.35,0,0,.24,.1]],
};
const STROKE_FOR={tree:"chop",rock:"mine",ore:"mine",salvage:"pry",cache:"pry"};
const GRIPS={axe:[.13,.5,1.1],pick:[.13,.52,1.1],pry:[.18,.44,1.1],repair:[.1,0,1.15],hoe:[.2,.62,1.05],
  club:[.1,.21,1.12],bat:[.1,.2,1.12],blade:[.08,0,1.2],hammer:[.18,.54,1.1],spear:[.62,1.18,1],can:[0,0,1.4]};
const ONE_HAND=new Set(["blade","can","repair"]);
// Slow back, quick strike, and the strike lands two thirds of the way in.
const strokeCurve=u=>u<.46?-Math.sin(u/.46*1.571):u<.66?-1+2*((u-.46)/.2)**2:1-smoother((u-.66)/.34);

// Fists close around whatever you hold. Each one sits on the handle and points away from its own forearm.
const fists={L:new THREE.Matrix4(),R:new THREE.Matrix4()}, gripping={L:false,R:false}, fistX=new THREE.Vector3(), fistY=new THREE.Vector3(), fistZ=new THREE.Vector3();
function closeFist(side,at,along,size=1.16) {
  fistY.set(...along).applyQuaternion(toolQ);
  fistZ.copy(foreWay[side]).addScaledVector(fistY,-foreWay[side].dot(fistY));
  if (fistZ.length()<.25) fistZ.addScaledVector(fistX.set(0,0,1).applyQuaternion(toolQ),.6).addScaledVector(fistY,-fistZ.dot(fistY));
  fistZ.normalize(); fistX.crossVectors(fistY,fistZ).normalize();
  fists[side].makeBasis(fistX,fistY,fistZ).scale(toolS.setScalar(size)).setPosition(at);
  gripping[side]=true;
}
const toolM=new THREE.Matrix4(), toolQ=new THREE.Quaternion(), toolP=new THREE.Vector3(), toolS=new THREE.Vector3(), handL=new THREE.Vector3();
const loadHand=new THREE.Vector3();
function holdTool(kind,[x,y,z,rx,ry,rz],oneHand,pose) {
  // From far away a weapon is drawn a little bigger, so you can still tell which one you hold.
  const grow=1+.35*clamp01((camera.position.distanceTo(shared.hero.value)-10)/14);
  const [right,left,real]=GRIPS[kind]||[0,0,1], scale=real*grow;
  if (kind==="bow") {                    // the left hand holds it, the right one draws the string
    toolQ.setFromEuler(bendTurn.set(rx,ry,rz,"YXZ")); toolP.set(x,y,z);
    reachFor("L",toolP,.7); closeFist("L",toolP,[0,1,0]);
    if (pose.aim>.3) { handL.set(0,-.01,-.33-.36*(pose.draw||0)).multiplyScalar(grow).applyQuaternion(toolQ).add(toolP); reachFor("R",handL,1.3); }
    toolM.compose(toolP,toolQ,toolS.setScalar(grow));
    return;
  }
  toolQ.setFromEuler(bendTurn.set(rx,ry,rz,"YXZ"));
  toolP.set(x,y,z);
  reachFor("R",toolP,.6); closeFist("R",toolP,[0,1,0]);
  if (ITEMS[kind]?.gun) { handL.set(...(GUN_POINTS[kind]?.left||[.03,0,.27])).multiplyScalar(scale);
    const l=kind===held()?.key && game.hero.loading;
    if (l) { const t=Math.min(1,l.t/l.whole), away=Math.sin(Math.min(1,t*1.6)*Math.PI/2)*Math.sin(t*Math.PI); handL.lerp(loadHand.set(.03,-.1-.2*away,.09-.14*away),Math.min(1,Math.min(t,1-t)*6)); }      // down to your belt and back
    handL.applyQuaternion(toolQ).add(toolP); reachFor("L",handL,.7); closeFist("L",handL,[0,0,1]); }
  else if (!oneHand && left) { handL.set(0,(left-right)*scale,0).applyQuaternion(toolQ).add(toolP); reachFor("L",handL,.7); closeFist("L",handL,[0,1,0]); }
  toolM.compose(toolP,toolQ,toolS.setScalar(scale)).multiply(boneLocal.makeTranslation(0,-right,0));
}

// ---------- The hero ----------

const heroDyes=[], HERO_SIZE={[B.head]:[1.03,1.02,1.03]};
const nothing=new THREE.Color(1,1,1);
function heroLook(who=game.hero) {
  const l=who.style||{}, pick=(list,i=0)=>list[i%list.length];
  heroDyes[0]=pick(HERO_LOOKS.skin,l.skin); heroDyes[1]=pick(HERO_LOOKS.coat,l.coat); heroDyes[2]=pick(HERO_LOOKS.legs,l.legs);
  heroDyes[3]=BOOT; heroDyes[4]=pick(HERO_LOOKS.hair,l.hair); heroDyes[5]=pick(HERO_LOOKS.trim,l.trim);
  return heroDyes;
}
const BOOT=new THREE.Color(0x3a2e25);
const bit=(...parts)=>parts.reduce((sum,p)=>sum+2**p,0);
const WORN_PARTS={helmet:[PARTS.helmet],lampcap:[PARTS.lamp],jacket:[PARTS.jacket],vest:[PARTS.jacket,PARTS.vest],guards:[PARTS.guards],boots:[PARTS.trail],pack:[PARTS.pack],bigpack:[PARTS.bigPack],coat:[PARTS.armor],cloak:[PARTS.hood],respirator:[PARTS.mask],toolbelt:[PARTS.tool],armorvest:[PARTS.jacket,PARTS.vest]};
function heroParts() {
  const on=new Set([PARTS.scarf]);
  for (const s of Object.values(game.gear)) for (const p of WORN_PARTS[s?.key]||[]) on.add(p);
  if (on.has(PARTS.hood)) on.delete(PARTS.scarf);         // the cloak has its own collar
  if (!on.has(PARTS.armor)) on.add(on.has(PARTS.jacket)?PARTS.jacket:PARTS.shirt);
  if (!on.has(PARTS.pack) && !on.has(PARTS.bigPack)) on.add(PARTS.bag);
  if (!on.has(PARTS.helmet)) on.add(game.hero.style?.cap===false?PARTS.hair:PARTS.cap);
  for (const side of ["L","R"]) if (!gripping[side]) on.add(PARTS["hand"+side]);
  return bit(...on);
}
function rootAt(actor,yaw,scale,lift=0,tilt=0,roll=0) {
  transform.position.set(flatX(actor.x),floorAt(actor.x,actor.z)+(actor===game.hero && towerOf(actor)?TOWER_UP:0)+(actor.rides?RIDE_UP:0)+lift,actor.z);
  transform.rotation.set(tilt,yaw,roll,"YXZ");
  transform.scale.setScalar(scale);
  transform.updateMatrix();
  return rootM.copy(transform.matrix);
}
const floorAt=(x,z)=>elevation(x,z)+(homeInterior(x,z)?.27:0)+(game.layers.has("base:"+toCell(x)+","+toCell(z))?.13:0);

function animateHero(dt,time,input) {
  const hero=game.hero, pose=poseOf(hero), down=hero.resting>0, item=ITEMS[input.tool];
  follow(pose,hero,dt,15,down || hero.tower?0:FIGURE_SCALE);
  pose.sneak=(pose.sneak||0)+((hero.sneaking?1:0)-(pose.sneak||0))*Math.min(1,dt*9);
  const run=Math.min(1,pose.speed/8), breath=Math.sin(time*1.9)*(1-run);
  let lift=stride(pose,{runs:4.3,crouch:.05+pose.sneak*.78+(game.swing && SETTINGS.tools[game.target?.kind]===""?.55:0)});
  // What the hands are doing: a stroke, a held tool, a meal, or nothing.
  const kind=building()?"repair":input.tool, tapping=pose.tap>0;
  pose.tap=Math.max(0,(pose.tap||0)-dt*2.6);
  let hold=null, shape=null, drive=0, force=0;
  pose.sinceBlow=hero.attack?0:(pose.sinceBlow||0)+dt;
  reel(hero,pose,dt);
  const hit=bentBy(pose);
  const blow=hero.attack, still=v=>v.map((n,i)=>n+(i===1?breath*.01+Math.abs(Math.sin(pose.phase))*.03*run:0));
  pose.aim=Math.max(0,(pose.aim||0)-dt);
  if (input.using || hero.wait>0 || recoil>0 || hero.aiming) pose.aim=1.6;
  if (hero.loading && !hero.aiming) pose.aim=Math.max(pose.aim,.2);
  if (kind==="bow") {                    // up when you shoot, low when you walk
    const up=smoother(Math.min(1,pose.aim*3));
    hold="bow"; shape=still(mixPose(HOLD.bowLow,HOLD.bow,up));
    pose.draw=up>.9 && ammoFor(item.gun)?1-Math.max(0,hero.wait)/item.gun.reload:0;
  } else if (item?.gun) {
    const [low,up]=SMALL_GUNS.has(kind)?[HOLD.pistolLow,HOLD.pistol]:[HOLD.gunLow,HOLD.gun], l=hero.loading, k=l?Math.sin(Math.min(1,l.t/l.whole)*Math.PI):0;
    hold=kind; shape=mixPose(low,up,smoother(Math.min(1,pose.aim*3))).slice();
    shape[2]-=recoil*1.1; shape[3]-=recoil*1.6+gunKick.up*.1; shape[1]+=breath*.006*(1-.7*(hero.steady||0));
    if (l) { shape[3]-=k*.42; shape[5]+=k*.5; shape[1]-=k*.07; shape[2]-=k*.06; pose.loads=l.t; } else pose.loads=0;      // tipped to the side while you load
  }
  else if (GRIPS[kind]) {
    hold=kind;
    shape=still(kind==="spear"?HOLD.spear:kind==="blade"||kind==="can"?HOLD.one:mixPose(HOLD.shoulder,HOLD.low,smoother(clamp01((pose.speed-4.3)/1.5))));
  }
  if (blow && BLOW_FOR[kind]) {
    if (pose.swung!==blow) { pose.swung=blow; pose.combo=!pose.combo && (pose.sinceBlow||9)<.5; }
    const share=blow.t/blow.whole, style=kind==="blade" && pose.combo?"backslash":BLOW_FOR[kind], [ready,struck]=BLOWS[style], curve=swingCurve(share,blow.lands||.45,THROUGH.has(style));
    // A new blow starts where the last one ended.
    shape=mixPose(shape,mixPose(ready,struck,(curve+1)/2),Math.min(1,share*7,(1-share)*4+.1));
    // The heavier the weapon, the more of you goes with it.
    force=Math.min(1.5,.35+(blow.heavy||.5)*.36)*Math.min(1,share*6,(1-share)*3); drive=curve*force;
  }
  const stroke=game.swing?STROKE_FOR[game.target?.kind]:tapping?"build":null;
  if (stroke) {
    const share=game.swing?1-game.swing/swingTime():1-pose.tap, v=strokeCurve(game.swing?(share*2)%1:share), [ready,struck]=STROKES[stroke];
    const mixed=mixPose(ready,struck,(v+1)/2), whole=Math.min(1,share*9,(1-share)*9+.25);
    shape=mixPose(shape||HOLD.shoulder,mixed,whole);
    hold||=game.swing?SETTINGS.tools[game.target?.kind]:"repair";
  }
  // Standing for a while: look around, shift the weight from one leg to the other.
  const rest=smoother(clamp01(((pose.calm||0)-1.5)/1.5))*(stroke||blow||pose.aim>0||down?0:1), glance=rest*(.75*Math.sin(time*.37)*Math.max(0,Math.sin(time*.61+1))+.35*Math.sin(time*.9)*Math.max(0,Math.sin(time*.23))), shift=rest*Math.sin(time*.55);
  pose.open=Math.max(0,(pose.open||0)-dt*1.7);
  const lean=.05+pose.sneak*.3+run*.2*(pose.back||1)+pose.push*.16+(shape?.[6]||0), twist=shape?.[7]||0, picking=game.swing && !stroke;
  const step=Math.min(1,pose.speed/2)*(1-run*.5);
  if (force) lift=stride(pose,{runs:4.3,crouch:.05+pose.sneak*.78+.13*force+.1*Math.max(0,drive)});
  bend(B.hips,run*.05+.1*drive+hit.f*.2,pose.way*.85+.07*step*Math.sin(pose.phase)+twist*.28,-pose.turn*.5+.045*step*Math.cos(pose.phase)+shift*.045-hit.l*.2);
  bend(B.chest,hit.f*.55+lean+breath*.012+(picking?.6:0)+(pose.open?.12*Math.sin(pose.open*Math.PI):0),-pose.way*.85+twist*.8+hit.s*.5-(.1*run+.09*step)*Math.sin(pose.phase)+glance*.25,.03*Math.sin(pose.phase)*run-pose.turn*.4-.04*step*Math.cos(pose.phase)-shift*.05-hit.l*.5);
  bend(B.head,-hit.vf*.5-lean*.75-(picking?.1:0)+rest*.05*Math.sin(time*.8),-twist*.7+glance*.8,-shift*.03);
  // Free arms swing against the legs.
  const swing=a=>{ const s=Math.sin(pose.phase+(a>0?Math.PI:0))*run; bend(B[a>0?"armL":"armR"],-s*.75+.04,0,a*.1); bend(B[a>0?"foreL":"foreR"],-.2-run*1.15-.25*Math.max(0,s)); };
  swing(1); swing(-1);
  if (picking) for (const side of ["L","R"]) reachFor(side,handL.set(side==="L"?.12:-.12,1.02+.07*Math.sin(time*16+(side==="L"?2:0)),.42),.6);
  else if (item && (item.eat||item.heal) && pose.eat>0) reachFor("R",handL.set(-.03,1.56,.17),.8);
  pose.eat=Math.max(0,(pose.eat||0)-dt);
  if (blow && !BLOW_FOR[kind]) {         // bare hands, left and right in turn
    if (pose.swung!==blow) { pose.swung=blow; pose.combo=!pose.combo; }
    const share=blow.t/blow.whole, at=blow.lands||.42, out=share<at?Math.max(0,(share-at*.45)/(at*.55))**2:1-smoother(Math.min(1,(share-at)/.45)), left=pose.combo;
    for (const side of ["L","R"]) { const s=side==="L"?1:-1, hits=(side==="L")===!!left; reachFor(side,handL.set(s*(hits?.14-.12*out:.16),1.36,hits?.24+.4*out:.26),.8); }
  }
  if (pose.open>0 && !stroke && !blow) { const out=Math.sin(Math.min(1,pose.open*1.15)*Math.PI); reachFor("L",handL.set(.1,1.02+.06*out,.2+.34*out),.7); }
  gripping.L=gripping.R=false;
  if (hold && !down) holdTool(hold,shape,ONE_HAND.has(hold)||(!stroke && !blow && !item?.gun)||pose.open>0,pose);
  let root;
  if (down) {
    for (const s of sides) { bend(B[s>0?"armL":"armR"],-.3,0,s*1.1); bend(B[s>0?"foreL":"foreR"],-.5); }
    bend(B.chest,.1); bend(B.head,.1,.5,0); bend(B.hips);
    root=rootAt(hero,pose.yaw,FIGURE_SCALE,.16,-1.5); lift=0;
  } else root=rootAt(hero,pose.yaw,FIGURE_SCALE);
  hipMove.set(0,lift,.13*drive);
  if (pose.feet) plantLegs(pose,HERO_SIZE,hipMove);
  placeBones(bends,HERO_SIZE,hipMove);
  drawFigure("survivor",root,{dyes:heroLook(),parts:heroParts(),flash:Math.max(0,pose.hit-=dt)*.5});
  wearExtras(root);
  if (hold && !down) {
    boneLocal.multiplyMatrices(root,boneFrames[B.chest]).multiply(toolM);
    if (GUN_POINTS[hold] && held()?.key===hold) drawGun(held(),boneLocal,!!hero.loading);
    else addMatrix("hold_"+hold+(hold==="crossbow" && (hero.wait>.25 || !ammoFor(item.gun))?"Spent":""),boneLocal);
    if (hold==="bow") drawBowString(boneLocal,pose.draw||0);
    for (const side of ["L","R"]) if (gripping[side]) addMatrix("fist"+side,boneLocal.multiplyMatrices(root,boneFrames[B.chest]).multiply(fists[side]));
  }
}
// The string runs from tip to tip through your fingers.
const stringM=new THREE.Matrix4(), stringA=new THREE.Vector3(), stringB=new THREE.Vector3(), stringUp=new THREE.Vector3(0,1,0);
function drawBowString(bow,draw) {
  const back=-.33-.36*draw;
  for (const s of sides) {
    stringA.set(0,s*.63,-.33); stringB.set(0,0,back);
    toolP.copy(stringA).add(stringB).multiplyScalar(.5); stringA.sub(stringB);
    toolQ.setFromUnitVectors(stringUp,toolS.copy(stringA).normalize());
    addMatrix("bowString",stringM.multiplyMatrices(bow,boneBack.compose(toolP,toolQ,toolS.set(1,stringA.length(),1))));
  }
  if (draw>.05) addMatrix("nocked",stringM.multiplyMatrices(bow,boneBack.makeTranslation(.02,0,back+.02)));
}

// ---------- The infected ----------

// Close by they have all their folds. When many stand around you, only the closest do.
const closeUp={reach:99,count:0};
function infectedModel(at,l) {
  const near=Math.hypot(at.x-game.hero.x,at.z-game.hero.z)<Math.min(closeUp.reach,look.fullBody);
  if (near) closeUp.count++;
  return near?l.model:l.model+"Far";
}
function countCloseUp() {                // once a frame
  const most=look.fullBody*1.2;
  closeUp.reach=Math.min(look.fullBody,Math.max(2,Math.min(closeUp.reach,look.fullBody)*(closeUp.count>most?.96:closeUp.count<most*.8?1.01:1)));
  closeUp.count=0;
}
const zombieLooks=new WeakMap(), GUARD_CLOTH=hue(0x4d5640,0x575c46,0x434836), CLIMB_CLOTH=hue(0x3a4146,0x4a443c,0x2f3133), GAS_CLOTH=hue(0x6b5a38,0x4a4438);
const DEAD_TALL={dead3:.955,dead7:.935,dead9:.965};      // the models are all built equally tall
const DEAD_MODELS=["dead1","dead7","dead2","dead8","dead3","dead10","dead4","dead9","dead5","dead6"], HARD_HATS=hue(0xa8873a,0x8d8d84,0x5a6c78,0x7a3f30,0x4a5240,0x3c4048);
function lookOf(actor) {
  let l=zombieLooks.get(actor);
  if (l) return l;
  const n=actor.look||1, pick=(list,k)=>list[Math.floor(n/k)%list.length];
  const model=actor.kind==="big"?"brute":actor.kind==="runner"||actor.kind==="climber"?"runner":actor.kind==="gas"?["dead5","dead1"][n%2]:actor.kind==="guard"?"deadguard":DEAD_MODELS[n%10];
  const size=SETTINGS.zombies[actor.kind].size, bulk=.95+(n*5%13)/13*.13, tall=(.93+(n%17)/17*.13)*(DEAD_TALL[model]||1);
  // Thin and heavy comes from the body itself; this only adds a little, so no two of a kind are the same.
  let sizes;
  if (actor.kind==="big") sizes={[B.chest]:[1.06,1,1.06],[B.armL]:[1.06,1.03,1.06],[B.armR]:[1.06,1.03,1.06],[B.foreL]:[1.12,1.03,1.12],[B.foreR]:[1.12,1.03,1.12]};
  else { const limb=1+(bulk-1)*.6; sizes={[B.chest]:[bulk,1,bulk],[B.hips]:[bulk,1,bulk],[B.armL]:[limb,1,limb],[B.armR]:[limb,1,limb],[B.thighL]:[limb,1,limb],[B.thighR]:[limb,1,limb],[B.head]:[1.03,1.02,1.03]}; }
  l={ parts:actor.kind==="walker" && n%5>1?0:2**PARTS.cap, model, sizes, scale:FIGURE_SCALE*size*(actor.kind==="walker"?tall:1), n,
    dyes:[pick(DEAD.skin,1),pick(DEAD.coat,3),pick(DEAD.legs,5),pick(DEAD.boots,2),pick(DEAD.hair,11),pick(HARD_HATS,5)],
    limp:actor.kind==="walker" && n%3===0?.55:0, arms:actor.kind==="runner"?"back":actor.kind==="big"?"heavy":["reach","hang","one","reach"][n%4], tilt:((n%9)-4)*.07 };
  if (actor.kind==="guard") { l.dyes[1]=GUARD_CLOTH[n%2]; l.dyes[2]=GUARD_CLOTH[2]; l.arms=["reach","one","reach"][n%3]; }
  if (actor.kind==="climber") { l.dyes[1]=CLIMB_CLOTH[n%2]; l.dyes[2]=CLIMB_CLOTH[2]; l.arms="back"; Object.assign(l.sizes,{[B.armL]:[1,1.08,1],[B.armR]:[1,1.08,1],[B.foreL]:[1,1.1,1],[B.foreR]:[1,1.1,1]}); }
  if (actor.kind==="gas") { l.dyes[1]=GAS_CLOTH[0]; l.dyes[2]=GAS_CLOTH[1]; l.arms="hang"; l.limp=.4; }
  // How this one walks. drag: one leg trails. stagger: it sways from side to side. hunch: bent far over. stiff: upright, head on one side. halting: it stops for a moment, then goes on.
  if (actor.kind==="walker") {
    const gait=["drag","stagger","halting","hunch","stiff","stagger","halting"][Math.floor(n/3)%7];
    l.gait=gait; if (gait==="drag") l.limp=.72; else if (gait!=="halting") l.limp*=.5;
    if (gait==="hunch") l.arms="hang"; if (gait==="stiff") l.arms=n%2?"hang":"one";
  }
  l.filth=1+n%89;
  zombieLooks.set(actor,l);
  return l;
}
// Sets the pose somebody is in right now, and returns where they stand.
function poseInfected(actor,dt,time) {
  const pose=poseOf(actor), l=lookOf(actor), size=l.scale/FIGURE_SCALE, n=l.n, stunned=Math.min(1,Math.max(0,actor.stun||0)*4);
  follow(pose,actor,dt,7,actor.rising>0 || actor.over || !feetMatter(actor)?0:l.scale);
  reel(actor,pose,dt);
  const g=l.gait, sways=g==="stagger"?1:g==="halting"?.5:0, reeling=stunned*.5*Math.sin(time*7+n)+sways*(.6*Math.sin(pose.phase*.5+n)+.4*Math.sin(time*1.1+n*3))*Math.min(1,pose.speed*1.5+.25);
  const run=Math.min(1,pose.speed/3.6), sway=Math.sin(pose.phase), rise=Math.max(0,actor.rising||0);
  const lift=stride(pose,{limp:l.limp,crouch:(l.arms==="back"?.2:g==="stiff"?.06:.13+(n%4)*.035)+.1*stunned,wide:(l.arms==="heavy"?.1:.055+sways*.05)+.05*stunned,size});
  // A blow: arms up and down again in the first part of the second between two hits.
  // When they strike, the arms go up first, come down when it lands, and hang for a moment.
  const s=actor.strike, blow=!s && actor.wait>.55?(1-actor.wait)/.45:0, up=s?smoother(Math.min(1,s.t/(IMPACT.windup*.72)))*(s.t<IMPACT.windup*.72?1:Math.max(0,1-(s.t-IMPACT.windup*.72)/(IMPACT.windup*.28))):0;
  const lunge=s?(s.t<IMPACT.windup*.72?0:s.t<IMPACT.windup?((s.t-IMPACT.windup*.72)/(IMPACT.windup*.28))**1.5:Math.max(0,1-(s.t-IMPACT.windup)/.3)):Math.sin(Math.min(1,blow)*Math.PI), hit=bentBy(pose);
  const stoop=l.arms==="back"?.6:l.arms==="heavy"?.32:(g==="hunch"?.64:g==="stiff"?.08:.33+(n%5)*.055);
  const jerk=Math.max(0,Math.sin(time*.83+n*2.1)-.93)*14*(actor.kind==="big"?0:1);        // now and then the head snaps to one side
  bend(B.hips,.05+pose.push*.1+hit.f*.3+lunge*.12,.1*sway+hit.s*.25,.08*Math.cos(pose.phase)+l.limp*.16*sway+reeling*.11-hit.l*.3);
  bend(B.chest,stoop+.06*Math.sin(time*1.3+n)+lunge*.42-up*.3+hit.f*.75,.14*sway+hit.s*.6,.08*Math.sin(pose.phase+1)+l.tilt*.5+reeling*.14-hit.l*.7);
  bend(B.head,-stoop*.5+.1*Math.sin(time*.9+n)-hit.vf*1.1+hit.f*.35,.22*Math.sin(time*.6+n*2)+jerk*.5*(n%2?1:-1),l.tilt*2+(g==="stiff"?.42*(n%2?1:-1):0)+.08*Math.sin(time*1.7+n)-reeling*.12+jerk*.3+hit.vl*1.1);
  for (const s of sides) {
    const a=B[s>0?"armL":"armR"], f=B[s>0?"foreL":"foreR"], w=Math.sin(time*2.1+n+s);
    const loose=hit.much, throwX=-.9*loose*(hit.f<0?1:.35), throwZ=s*.55*loose-up*s*.1;
    if (rise>.05 || actor.over) { bend(a,-2.7+.3*w,0,s*.25); bend(f,-.5); continue; }
    if (l.arms==="back") { bend(a,.55+.35*s*sway*run-lunge*1.5-up*2.7+throwX,0,s*.35+throwZ); bend(f,-.5-lunge*.4); }
    else if (l.arms==="heavy") { bend(a,-.35-.35*s*sway-lunge*.9-up*2.3+throwX*.6,0,s*.32+throwZ*.6); bend(f,-.45-lunge*.3); }
    else if (l.arms==="reach" || (l.arms==="one" && s>0)) { bend(a,-1.18+.12*w-lunge*.1-up*1.35+throwX*.4,-s*.12,s*.06+throwZ); bend(f,-.35-.12*w); }
    else { bend(a,-.3-.4*s*sway*run-lunge*.95-(s>0?.22:0)*(n%3)-up*2+throwX,0,s*(.16+.05*(n%4))+throwZ); bend(f,-.38-.1*w-(s<0?.3:0)*(n%2)); }
  }
  hipMove.set(0,lift,.1*lunge-.05*up);
  if (pose.feet) plantLegs(pose,l.sizes,hipMove);
  placeBones(bends,l.sizes,hipMove);
  return rootAt(actor,pose.yaw,l.scale,-2*rise*size+(actor.over?climbHeight(actor):0));
}
function animateInfected(actor,dt,time) {
  if (actor.down>0) return drawDown(actor,dt,time);
  if (downBodies.has(actor)) downBodies.delete(actor);
  const l=lookOf(actor), root=poseInfected(actor,dt,time);
  drawFigure(infectedModel(actor,l),root,{dyes:l.dyes,parts:l.parts,flash:Math.max(0,(actor.flinch||0)-.08)*.6,filth:l.filth});
  drawStuck(actor,root);
}

// ---------- Falling down ----------

// Somebody who lies still. over: 0 stands, 1 lies. curl bends the knees. lift is from the ground.
function drawLying(actor,at,yaw,lift,over,curl=1,fade=0) {
  const l=lookOf(actor), n=l.n, back=n%2?1:-1;
  bend(B.hips); bend(B.chest,-.2*back*over,.25*(n%3-1)); bend(B.head,-.45*back*over,.5*(n%5-2)*.4,.3*(n%3-1));
  for (const s of sides) { const side=s>0?"L":"R", k=((n+s*2)%5)/5;
    bend(B["arm"+side],(back>0?-1.9:-.7)*over*(.6+k*.7),0,s*(.35+.6*k)); bend(B["fore"+side],-(.5+.8*k)*over);
    bend(B["thigh"+side],-(.35+.85*k)*over*curl,0,s*.18); bend(B["shin"+side],(.7+.9*(1-k))*over*curl); bend(B["foot"+side],.4*over); }
  placeBones(bends,l.sizes,hipMove.set(0,0,0));
  const half=back*.86*l.scale/FIGURE_SCALE*over;      // the middle of the body stays over the spot
  rootAt({x:at.x-Math.sin(yaw)*half,z:at.z-Math.cos(yaw)*half},yaw,l.scale,lift+.12*over*l.scale+elevation(at.x,at.z)-elevation(at.x-Math.sin(yaw)*half,at.z-Math.cos(yaw)*half),back*1.53*over,.16*(n%3-1)*over);
  drawFigure(infectedModel(at,l),rootM,{dyes:l.dyes,parts:l.parts,flash:0,fade,filth:l.filth});
}

const fallen=[];                         // those who just went down: they topple, lie still and turn to dust
// When too many fall at once, the rest go down like this: always the same way, and soon gone.
function dropSimply(actor) {
  if (fallen.length>40) fallen.shift();
  const pose=poseOf(actor);
  fallen.push({actor,t:0,yaw:pose.yaw,x:actor.x,z:actor.z,back:Math.cos((actor.pushX||0)||(actor.pushZ||0)?Math.atan2(actor.pushX||0,actor.pushZ||0)-pose.yaw:Math.PI)<0?-1:1,roll:((actor.look||0)%7-3)*.13});
}
function animateFallen(dt) {
  for (let i=fallen.length-1;i>=0;i--) {
    const f=fallen[i], l=lookOf(f.actor);
    f.t+=dt;
    if (f.t>2.4) { fallen.splice(i,1); continue; }
    const t=Math.min(1,f.t/.62), over=t*t*(1+.12*Math.sin(Math.max(0,f.t-.62)*18)*Math.exp(-Math.max(0,f.t-.62)*9)), soft=Math.sin(Math.min(1,f.t/.4)*1.57);
    const slide=soft*.75;
    bend(B.hips); bend(B.chest,-.25*f.back*soft,.2*f.roll); bend(B.head,-.5*f.back*soft,f.roll*3,f.roll*2);
    for (const s of sides) { const side=s>0?"L":"R";
      bend(B["arm"+side],(f.back>0?-2.1:-.9)*soft*(s>0?1:.8),0,s*(.3+.5*soft)); bend(B["fore"+side],-.7*soft);
      bend(B["thigh"+side],-.35*soft*(s>0?1:.4),0,s*.12*soft); bend(B["shin"+side],.8*soft*(s>0?.9:.35)); bend(B["foot"+side],.4*soft); }
    placeBones(bends,l.sizes,hipMove.set(0,-.12*soft*(1-t),0));
    const lie={x:f.x+Math.sin(f.yaw)*slide*f.back*.3,z:f.z+Math.cos(f.yaw)*slide*f.back*.3};
    rootAt(lie,f.yaw+f.roll,l.scale,.13*over*l.scale,f.back*1.5*Math.min(1,over),f.roll*over);
    drawFigure(infectedModel(lie,l),rootM,{dyes:l.dyes,parts:l.parts,flash:Math.max(0,.3-f.t)*1.4,filth:l.filth,fade:clamp01((f.t-1.25)/1.1)});
  }
}
