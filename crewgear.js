// What companions wear for each module: weathered metal, straps and a few small lights. Each piece follows one bone.
// Numbers are metres on a body that stands straight: feet at 0, hips .93, chest 1.3, eyes 1.7, hands at .69 and .28 to the side.

const WORN_IRON=0x5a615f, WORN_ZINC=0x7d8684, LEATHER=0x3d3227;
const legBrace=s=>[...[-1,1].map(e=>steel(WORN_IRON,.022,.34,.045,s*.1+e*.085,.7,0)),strap([[s*.1-.09,.84,0],[s*.1,.84,.095],[s*.1+.09,.84,0],[s*.1,.84,-.095],[s*.1-.09,.84,0]],.05,LEATHER),
  part(ROUND,WORN_ZINC,"metal",[s*.19,.52,0],[0,0,90],[.085,.03,.085]),part(ROUND,WORN_ZINC,"metal",[s*.01,.52,0],[0,0,90],[.085,.03,.085])];
const shinBrace=s=>[...[-1,1].map(e=>steel(WORN_IRON,.022,.36,.04,s*.1+e*.075,.31,0)),strap([[s*.1-.08,.4,0],[s*.1,.4,.08],[s*.1+.08,.4,0],[s*.1,.4,-.09],[s*.1-.08,.4,0]],.045,LEATHER),
  pipe(WORN_ZINC,.035,.26,s*.1,.3,-.1),pipe(0x2b3336,.05,.14,s*.1,.4,-.1),strap([[s*.1-.075,.17,0],[s*.1,.17,.08],[s*.1+.075,.17,0],[s*.1,.17,-.085],[s*.1-.075,.17,0]],.04,LEATHER)];
Object.assign(MODELS,{
  braceThighL:legBrace(1), braceThighR:legBrace(-1), braceShinL:shinBrace(1), braceShinR:shinBrace(-1),
  // The frame: bars over the shoulders and down the chest, a plate in front.
  frameRig:[...sides.flatMap(s=>[part(cord([[s*.15,1.02,.13],[s*.17,1.25,.17],[s*.17,1.44,.12],[s*.17,1.51,-.02],[s*.17,1.42,-.15],[s*.15,1.05,-.15]],.022,18),WORN_IRON,"metal"),part(ROUND,0x2b3336,"metal",[s*.17,1.5,-.02],[90,0,0],[.06,.05,.06])]),
    ...[1.08,1.24].map(y=>steel(WORN_IRON,.32,.035,.02,0,y,.165,-4)),tin(0x6a6f62,.25,.23,.02,0,1.32,.18,-6),steel(WORN_IRON,.34,.035,.02,0,1.12,-.16),...rivets([[.1,1.41,.18],[-.1,1.41,.18],[.1,1.23,.195],[-.1,1.23,.195]])],
  // The tool arm: a steel splint with a hook and a blade below the hand.
  gripRig:[steel(WORN_IRON,.03,.36,.05,-.33,.86,0),strap([[-.34,1,0],[-.275,1,.06],[-.22,1,0],[-.275,1,-.06],[-.34,1,0]],.05,LEATHER),strap([[-.33,.8,0],[-.275,.8,.055],[-.225,.8,0],[-.275,.8,-.055],[-.33,.8,0]],.04,LEATHER),
    pipe(0x2b3336,.06,.18,-.35,.93,-.04),pipe(WORN_ZINC,.03,.2,-.35,.8,-.04),part(cord([[-.33,.7,0],[-.33,.58,.01],[-.31,.5,.06],[-.29,.5,.13],[-.28,.55,.17]],.022,16),WORN_ZINC,"metal"),steel(WORN_ZINC,.012,.15,.06,-.35,.6,-.03,14),plainBox(0xd9782c,.02,.03,.02,-.35,1.03,-.04)],
  // The worker's harness: a tool belt with a hammer, a coil and pockets.
  workRig:[strap([[-.17,1,0],[-.12,1,.13],[0,1,.16],[.12,1,.13],[.17,1,0],[.12,1,-.13],[0,1,-.16],[-.12,1,-.13],[-.17,1,0]],.06,LEATHER),...sides.map(s=>canvas(0x59523c,.09,.12,.06,s*.15,.93,.09,0,s*40)),timber(0x7d6b57,.025,.24,.025,.19,.88,-.04,8),steel(WORN_IRON,.04,.05,.12,.19,1.0,-.05),
    pipe(0xb39a66,.12,.05,-.18,.92,-.05,0,0,90,"cloth"),steel(0xa98a4a,.05,.05,.015,0,1,.165)],
  // Sensors: a dish and two lenses at the temple.
  sensorRig:[steel(0x2b3336,.06,.07,.1,-.13,1.79,.09),pipe(WORN_ZINC,.04,.03,-.145,1.8,.15,90),pipe(WORN_ZINC,.03,.03,-.115,1.77,.15,90),part(lathe([[0,.02],[.02,.06],[.045,.085],[.05,.08],[.02,.045],[.01,0]],{n:14,sharp:40}),0x8d9690,"metal",[-.15,1.9,.0],[-60,-20,0]),pipe(WORN_IRON,.012,.1,-.14,1.85,.02)],
  // A scout: binoculars, a long aerial, a bedroll and a map case.
  scoutRig:[pipe(0x7d765c,.13,.36,0,1.5,-.24,0,0,90,"cloth"),...sides.map(s=>strap([[s*.12,1.44,-.2],[s*.12,1.51,-.3],[s*.12,1.57,-.24],[s*.12,1.51,-.17]],.03,LEATHER)),pipe(WORN_IRON,.014,.85,-.17,1.72,-.2,-6,0,3),steel(0xd9782c,.05,.035,.004,-.195,2.12,-.245),
    ...sides.map(s=>pipe(0x2b3336,.045,.11,s*.03,1.24,.2,80)),part(cord([[-.05,1.24,.19],[-.09,1.4,.13],[0,1.5,-.06],[.09,1.4,.13],[.05,1.24,.19]],.008,16),LEATHER,"cloth"),canvas(0x59523c,.05,.2,.15,.2,1.02,-.03)],
  // A carrier: a pack frame with a crate and a sack.
  haulRig:[...sides.map(s=>pipe(WORN_IRON,.025,.72,s*.17,1.3,-.2)),...[1,1.28,1.6].map(y=>pipe(WORN_IRON,.022,.36,0,y,-.2,0,0,90)),steel(WORN_IRON,.36,.02,.24,0,.98,-.32),timber(0x7d6b57,.34,.26,.24,0,1.13,-.33),...[1.04,1.13,1.22].map(y=>timber(0x94836b,.36,.05,.26,0,y,-.33)),
    canvas(0x8a7a58,.3,.2,.2,0,1.38,-.31,0,8,4),strap([[-.1,1.24,-.46],[-.1,1.44,-.42],[-.1,1.5,-.3],[-.1,1.45,-.2]],.03,LEATHER),strap([[.1,1.24,-.46],[.1,1.44,-.42],[.1,1.5,-.3],[.1,1.45,-.2]],.03,LEATHER)],
  // A strip of tape on the arm tells the teams apart.
  team1:[strap([[.325,1.25,0],[.26,1.25,.07],[.2,1.25,0],[.26,1.25,-.07],[.325,1.25,0]],.06,0xb0532f)], team2:[strap([[.325,1.25,0],[.26,1.25,.07],[.2,1.25,0],[.26,1.25,-.07],[.325,1.25,0]],.06,0x4f7f8a)], team3:[strap([[.325,1.25,0],[.26,1.25,.07],[.2,1.25,0],[.26,1.25,-.07],[.325,1.25,0]],.06,0xb7a55e)],
});
const CREW_GEAR={ drive:[["braceThighL","thighL"],["braceThighR","thighR"],["braceShinL","shinL"],["braceShinR","shinR"]], frame:[["frameRig","chest"]], grip:[["gripRig","foreR"]], worker:[["workRig","hips"]],
  sensor:[["sensorRig","head"]], scout:[["scoutRig","chest"]], hauler:[["haulRig","chest"]] };
function wearModules(f,root) {
  for (const m of f.modules||[]) for (const [kind,bone] of CREW_GEAR[m]||[]) if (!(m==="hauler" && f.modules.includes("cargo"))) strapOn(kind,root,B[bone]);
  if (f.team) strapOn("team"+f.team,root,B.armL);
}

// ---------- A photo for the menu ----------

const portraits=new Map();
const portraitKey=c=>c.name+c.look+c.modules.join()+(c.team||0);
// Taken of the real one, where it stands. Kept until it wears something else.
function portraitOf(c) {
  const key=portraitKey(c), old=portraits.get(key);
  if (old || flat || c.away || gap(c,game.hero)>16 || !sameRoom(c,game.hero) || !inView(c.x,c.z)) return old||"";
  const eye=camera.position.clone(), turn=camera.quaternion.clone(), fov=camera.fov, near=camera.near, yaw=poseOf(c).yaw, y=floorAt(c.x,c.z), x=flatX(c.x);
  const who=shared.hero.value.clone();
  camera.position.set(x+Math.sin(yaw+.35)*2.6,y+1.65,c.z+Math.cos(yaw+.35)*2.6);
  camera.lookAt(x,y+1.2,c.z); camera.fov=34; camera.near=.2; camera.updateProjectionMatrix();
  shared.hero.value.set(900,0,900);
  renderScene();
  const from=renderer.domElement, small=document.createElement("canvas"), side=Math.min(from.width,from.height);
  small.width=small.height=160;
  small.getContext("2d")?.drawImage(from,(from.width-side)/2,(from.height-side)/2,side,side,0,0,160,160);
  camera.position.copy(eye); camera.quaternion.copy(turn); camera.fov=fov; camera.near=near; camera.updateProjectionMatrix();
  shared.hero.value.copy(who);
  pictureTaken=true;                     // so the menu draws the waiting scene again
  const picture=small.toDataURL("image/jpeg",.8);
  if (portraits.size>60) portraits.clear();
  portraits.set(key,picture);
  return picture;
}
