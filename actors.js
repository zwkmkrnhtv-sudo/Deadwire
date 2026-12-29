// The same articulated rig drives the player and infected. Limb transforms are
// batched by mesh so adding a crowd doesn't mean adding a draw call per limb.
function outfit(name,coat,pants,skin,build,cap) {
  const human=name==="survivor";
  MODELS[name+"Body"]=[
    plank(coat,.6*build,.69,.4,0,1.21,0),
    plank(coat,.68*build,.21,.42,0,1.47,0),
    plank(0x282a27,.64*build,.11,.44,0,.92,0),
    plank(0x92805c,.15,.1,.05,0,.92,.238),
    plank(skin,.21,.17,.22,0,1.61,0),
    lump(skin,.45,.5,.42,0,1.85,.04),
    plank(skin,.335,.18,.33,0,1.75,.074),
    plank(0x423930,.38,.16,.37,0,2.01,.01),
    ...sides.flatMap(s=>[
      plank(0x262621,.088,.034,.052,s*.089,1.861,.226),
      plank(0x625542,.18,.18,.15,s*.235*build,1,.25),
      plank(0x3c3931,.081,.53,.06,s*.212,1.31,.2),
    ]),
  ];
  if(cap) MODELS[name+"Body"].push(["tube",cap,[.48,.155,.48],[0,2.05,.01]],plank(cap,.42,.045,.31,0,2,.25));
  if(human) MODELS[name+"Body"].push(
    plank(0x272d2c,.4,.11,.08,0,1.86,.235),
    plank(0x374846,.29,.07,.092,0,1.86,.24),
    plank(0xb75620,.47,.14,.42,0,1.62,0),
    plank(0x675337,.55,.69,.28,0,1.27,-.32),
    plank(0x393e30,.59,.22,.33,0,1.51,-.34),
    plank(0x907455,.35,.27,.11,0,1.18,-.51),
    plank(amber,.19,.055,.14,0,1.24,-.51),
    plank(iron,.08,.54,.08,-.28,1.76,-.38)
  );
  else MODELS[name+"Body"].push(plank(0x473d35,.15,.052,.04,0,1.74,.243),plank(0x463d34,.1,.7,.045,.01,1.24,.231,0,0,30));
  MODELS[name+"Leg"]=[
    plank(pants,.242*build,.41,.29,0,-.17,0),
    plank(pants,.214*build,.37,.242,0,-.53,0,-8),
    plank(0x423a30,.25,.23,.27,0,-.691,.043),
    plank(0x2d2926,.26,.16,.39,0,-.8,.084),
    plank(0x262623,.26,.047,.39,0,-.868,.084),
    plank(0x565347,.23,.17,.09,0,-.395,.12),
  ];
  MODELS[name+"Arm"]=[
    plank(coat,.211*build,.37,.25,0,-.122,0),
    plank(human?0x464e3d:skin,.167,.33,.2,0,-.415,.074,-26),
    plank(human?0x272a29:skin,.178,.183,.185,0,-.594,.17),
    plank(human?amber:0x5c5144,.219*build,.058,.259,0,-.155,0),
  ];
}
outfit("survivor",0x536043,0x414740,0xb38b6c,1,0x4b5143);
outfit("walker",0x5f625d,0x4b4239,0x90936d,.93);
outfit("worker",0x935736,0x393f44,0x969276,1.05,0x9f742e);
outfit("runner",0x67413a,0x414345,0x948e65,.81);
outfit("big",0x404c41,0x373636,0x7d8266,1.36);
MODELS.armor=[plank(0x303734,.59,.48,.12,0,1.27,.295),plank(0x989170,.28,.05,.13,0,1.4,.3)];
MODELS.roll=[["tube",0x76806a,[.3,.77,.3],[0,1.72,-.34],[0,0,90]]];
let recoil=0;
const poses=new WeakMap();
function animateActor(actor,dt,time,input) {
  const human=actor===game.hero;
  const pose=poses.get(actor)||{x:actor.x,z:actor.z,phase:0,yaw:actor.angle,motion:0};
  poses.set(actor,pose);
  const x=actor.x,z=actor.z;
  const distance=Math.hypot(x-pose.x,z-pose.z);
  pose.x=x; pose.z=z;
  if (dt) {
    pose.motion+=(Math.min(1,distance/(dt*1.6))-pose.motion)*Math.min(1,dt*14);
    pose.phase+=Math.min(.95,distance*(human?1.86:2.6));
    const delta=actor.angle-pose.yaw;
    pose.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*(human?22:9)));
  }
  const yaw=pose.yaw, sin=Math.sin(yaw),cos=Math.cos(yaw);
  const name=human?"survivor":actor.kind==="walker" && actor.variant?"worker":actor.kind;
  const size=human?1:SETTINGS.zombies[actor.kind].size;
  const width=name==="big"?.46:name==="runner"?.29:.35;
  const walk=Math.sin(pose.phase)*pose.motion;
  const breath=.017*Math.sin(time*2.7+x*.56);
  const y=elevation(x,z)+(homeInterior(x,z)?.27:0)+(game.layers.has("base:"+toCell(x)+","+toCell(z))?.13:0)
    +size*(.055*Math.abs(walk)-2*Math.max(0,actor.rising||0));
  const progress=human && game.swing?1-game.swing/(SETTINGS.harvestTime*(game.learned.has("Survival")?GEAR.harvestMultiplier:1)):0;
  const swing=Math.sin(progress*Math.PI);
  const lean=actor.resting>0?-1.42:human?.105*pose.motion+.19*swing:(name==="runner"?.25:.12)-2.4*(actor.flinch||0);
  const sway=human?.035*walk:.085*Math.sin(pose.phase+x);
  function part(id,side,height,forward,angle,roll=0,ratio=1) {
    instance(id,x+size*(cos*side+sin*forward),y+size*height,z+size*(cos*forward-sin*side),yaw,size*ratio,angle,roll);
  }
  part(name+"Body",0,breath,0,lean,sway);
  if(human && game.worn.vest) part("armor",0,breath,0,lean,sway);
  if(human && game.worn.pack) part("roll",0,breath,0,lean,sway);
  if(actor.resting>0) return;
  const tool=input.tool==="blaster"?"weapon":input.tool;
  const holding=human && ["weapon","axe","pick","pry","repair"].includes(tool);
  const raise=swing*1.26-.84*Math.sin(progress*2*Math.PI);
  for(const s of sides) {
    part(name+"Leg",s*width*.48,.894,0,s*walk*(actor.running?.93:.63));
    const arm=human?(holding?-1.23+raise*.55: -s*walk*.54):-.96-.26*s*walk-.24*Math.sin(time*4+x);
    part(name+"Arm",s*width,1.45+breath,lean*1.41,arm,human?-.14*s:.07*s);
  }
  if(holding) part(tool,.21,1.41+breath-raise*.28,.56+lean-recoil,tool==="weapon"?-recoil:.36+raise,0,tool==="weapon"?1:.74);
}
