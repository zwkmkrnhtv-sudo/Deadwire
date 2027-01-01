// Power you can see: poles, cables, lamps, and the machines that need it.

MODELS.powerPole=[timber(0x5b4a39,.24,5.2,.24,0,2.6,0),timber(0x4f4032,1.7,.14,.16,0,4.75,0),timber(0x4f4032,1.2,.12,.14,0,4.2,0),...[-.7,.7].map(x=>["tube",0x8fa39a,[.14,.22,.14],[x,4.93,0],[0,0,0],"plain"]),...[-.48,.48].map(x=>["tube",0x8fa39a,[.13,.2,.13],[x,4.36,0],[0,0,0],"plain"]),
  steel(0x59605f,.34,.5,.26,.2,1.5,0),plainBox(0xb9912c,.2,.2,.03,.2,1.52,.14),pipe(0x33393a,.05,2.4,.16,2.9,.06),...repeat(4,i=>["rockS",[0x807d74,0x6d6b62][i%2],[.3,.2,.28],[Math.sin(i*1.6)*.26,.07,Math.cos(i*1.6)*.26],[0,i*50,0],"stone"])];
MODELS.gridLight=[steel(0x3a3f40,.42,.06,.42,0,.03,0),pipe(0x4b5250,.07,2.1,0,1.08,0),steel(0x4b5250,.3,.08,.14,0,2.12,.04),["tube",0x59605f,[.42,.2,.42],[0,2.3,.1],[70,0,0],"metal"],...repeat(3,i=>steel(0x3a3f40,.02,.4,.02,(i-1)*.13,2.24,.24)),pipe(0x26282a,.03,.7,.1,.34,-.08,0,14)];
MODELS.gridLightOn=[["ball",0xffe2ad,[.3,.3,.16],[0,2.27,.2],[0,0,0],"plain"]];
MODELS.crusher=[steel(dark,1.8,.22,1.6,0,.12,0),tin(rust,1.5,.8,1.3,0,.62,0),...sides.map(s=>steel(iron,.14,1.5,1.5,s*.78,.95,0)),
  ...sides.flatMap(s=>[steel(0x6a706e,.08,.7,1.2,s*.55,1.75,0,0,0,-s*24)]),steel(0x6a706e,1.1,.7,.08,0,1.75,-.6,-22),steel(0x6a706e,1.1,.7,.08,0,1.75,.6,22),
  ["tube",iron,[.95,.14,.95],[.88,1.0,.2],[0,0,90],"metal"],["tube",dark,[.3,.2,.3],[.95,1.0,.2],[0,0,90],"metal"],steel(0x59605f,.7,.06,.7,0,.34,.95,28),...repeat(5,i=>["rockS",[0x807d74,0x6d6b62,0x8f8b80][i%3],[.2,.15,.18],[(i-2)*.13,.2+.05*(i%2),1.1+(i%2)*.1],[0,i*40,0],"stone"]),plainBox(amber,.3,.1,.04,-.45,1.2,.68)];
MODELS.crusherJaw=[steel(0x7d837d,.9,.6,.14,0,0,0,12),...repeat(5,i=>steel(0x59605f,.1,.6,.06,i*.18-.36,0,.09,12))];
MODELS.recycler=[steel(dark,1.8,.2,1.6,0,.1,0),tin(0x4f6a58,1.6,1.1,1.3,0,.75,0),...sides.map(s=>steel(iron,.1,1.2,1.36,s*.82,.8,0)),steel(0x6a706e,1.0,.5,.9,-.25,1.55,0),steel(0x26282a,.8,.06,.7,-.25,1.81,0),
  steel(0x59605f,.5,.4,.1,.45,.6,.68),steel(0x3a3f40,.7,.5,.5,.45,.28,.95),...repeat(4,i=>["box",[0x7a4428,0x6a706e,0x4c5f66,0x8a7d58][i],[.2,.12,.16],[.3+(i%2)*.25,.56,.88+Math.floor(i/2)*.16],[i*20,i*35,0],"metal"]),
  pipe(0x4b5250,.2,1.1,.55,1.85,-.35),...repeat(3,i=>plainBox([0x7fae7c,amber,0xa8553f][i],.1,.1,.04,-.55+i*.17,1.1,.67)),canvas(0x33393a,1.2,.02,.12,-.05,.98,.665)];
MODELS.recyclerTeeth=[["tube",0x7d837d,[.24,.78,.24],[0,0,0],[0,0,90],"metal"],...repeat(6,i=>steel(0x9a9e96,.08,.36,.08,(i-2.5)*.13,0,0,i*30))];
MODELS.fabricator=[steel(dark,1.85,.18,1.5,0,.09,0),steel(0x5a655f,1.7,.8,1.35,0,.58,0),steel(0x6c7674,1.75,.08,1.4,0,1.0,0),...sides.map(s=>steel(iron,.1,1.0,.1,s*.78,1.5,-.55)),steel(iron,1.66,.12,.16,0,1.98,-.55),
  steel(0x3a4a50,.7,.5,.14,.45,1.45,-.62),plainBox(0x6f8f86,.56,.34,.03,.45,1.46,-.54),...repeat(3,i=>steel(0x59605f,.4,.18,.03,-.5,.35+i*.24,.69)),...repeat(5,i=>["tube",[0x9a7a3a,0x59605f,0x8a4a34][i%3],[.12,.1,.12],[-.6+i*.14,1.09,.4],[0,0,0],"metal"]),plainBox(amber,.24,.08,.04,.5,.72,.69)];
MODELS.fabricatorArm=[steel(0xb9912c,.12,.5,.12,0,-.25,0),steel(0x3a3f40,.26,.12,.2,0,0,0),["cone",0x9a9e96,[.1,.18,.1],[0,-.56,0],[180,0,0],"metal"]];
MODELS.assembler=[steel(dark,1.85,.18,1.6,0,.09,0),timber(0x6d5a48,1.8,.1,1.5,0,.92,0),...sides.flatMap(s=>sides.map(q=>steel(iron,.12,.8,.12,s*.8,.5,q*.62))),steel(0x59605f,1.6,.34,1.2,0,.4,0),...sides.map(s=>pipe(iron,.1,1.3,s*.8,1.55,-.6)),steel(iron,1.75,.14,.2,0,2.2,-.6),steel(0x4c5f66,.5,.5,.3,-.45,1.24,-.5),plainBox(0x31403e,.36,.24,.03,-.45,1.3,-.34),
  timber(0x8a785e,.5,.26,.36,.42,1.1,.2),steel(0x7d837d,.3,.05,.06,-.2,1.0,.4,0,30),steel(0x8a3a2c,.05,.05,.3,-.4,1.0,.35,0,50),...repeat(3,i=>["tube",0x9a9e96,[.08,.05,.08],[-.1+i*.12,.99,.55],[0,0,0],"metal"]),plainBox(amber,.24,.08,.04,.5,.46,.62)];
MODELS.controlMast=[cement(0x7f7d74,1.5,.24,1.5,0,.1,0),...sides.flatMap(s=>sides.map(q=>steel(0x6a706e,.08,6.6,.08,s*.36,3.5,q*.36,-q*3,0,s*3))),...repeat(7,i=>[steel(0x59605f,.74-.05*i,.05,.05,0,.7+i*.85,.36-.03*i),steel(0x59605f,.05,.05,.74-.05*i,.36-.03*i,.7+i*.85,0),steel(0x59605f,.74-.05*i,.05,.05,0,1.1+i*.85,-.36+.03*i,0,0,24)]).flat(),
  pipe(0x9a9e96,.07,1.9,0,7.6,0),...[6.2,6.9].flatMap((y,i)=>[["tube",0x8d8f88,[.7,.16,.7],[(i?-1:1)*.34,y,.1],[90,(i?-1:1)*50,0],"metal"]]),...sides.flatMap(s=>[steel(0x8d938c,.1,.9,.16,s*.3,5.4,.26)]),steel(0x4f5a52,.7,.9,.4,.62,.68,.4),plainBox(amber,.3,.1,.04,.62,.9,.62),pipe(0x26282a,.05,3,.3,1.9,.3)];
MODELS.mastEye=[["ball",0xd8543a,[.2,.2,.2],[0,0,0],[0,0,0],"plain"]];
MODELS.wireLine=[["tube",0x15181a,[.045,1,.045],[0,0,0],[0,0,0],"plain"]];
for (const kind of ["powerPole","gridLight","crusher","recycler","fabricator","assembler","controlMast"]) PIECE_MODELS[kind]=[kind];

// ---------- Moving parts ----------

function drawPowered(piece,put,time) {
  const {kind}=piece, on=piece.job && piece.powered;
  if (kind==="crusher") put("crusherJaw",0,1.72,on?.12*Math.sin(time*9):0);
  if (kind==="recycler") put("recyclerTeeth",-.25,1.84,0,0,1,on?time*4:.3);
  if (kind==="fabricator") put("fabricatorArm",on?Math.sin(time*1.7)*.5:0,1.9+(on?.08*Math.sin(time*7):.02),.1-.5+(on?.35+.25*Math.sin(time*1.1):.2));
  if (kind==="controlMast" && piece.powered && Math.sin(time*2.4)>-.2) put("mastEye",0,8.6,0);
  if (kind==="alarm" && piece.powered && (piece.hush>20?Math.sin(time*16)>0:Math.sin(time*2.2)>.93)) put("alarmOn",0,0,0);
  if (kind==="shockwire" && piece.powered && (piece.wait||0)>SETTINGS.pieces.shockwire.reload-.28) for (let i=0;i<3;i++) put("sparks",-.5+i*.5,.5+.35*((i*7+Math.floor(time*30))%3),0,time*9+i);
  if (kind==="gridLight" && piece.powered) put("gridLightOn",0,0,0);
}
// Where a cable ends on a piece, and how far it hangs.
const cableTop=p=>({powerPole:4.9,controlMast:1.15,gridLight:.12,conveyor:.2,alarm:.5,shockwire:.35}[p.kind]??1.0);
const wireDown=new THREE.Vector3(0,1,0), wireWay=new THREE.Vector3();
function drawCables(hero,far) {
  if (levelOf(hero.x)<0) return;
  for (const [a,b] of cables()) {
    const ax=flatX(a.x), bx=flatX(b.x);
    if (Math.min(Math.hypot(ax-hero.x,a.z-hero.z),Math.hypot(bx-hero.x,b.z-hero.z))>far) continue;
    const pole=a.kind==="powerPole" || b.kind==="powerPole", long=Math.hypot(bx-ax,b.z-a.z), n=pole?Math.max(4,Math.ceil(long/3)):Math.max(3,Math.ceil(long/2)), sag=pole?Math.min(1.1,long*.05):0;
    const ya=elevation(a.x,a.z), yb=elevation(b.x,b.z);
    // Between machines a cable lies on the ground, from a pole it hangs in the air.
    const at=t=>{ const x=ax+(bx-ax)*t, z=a.z+(b.z-a.z)*t, up=pole?ya+cableTop(a)+(yb+cableTop(b)-ya-cableTop(a))*t-sag*4*t*(1-t):(t===0?ya:t===1?yb:landHeight(x,z))+(t===0||t===1?.35:.07); return [x+(pole||t===0||t===1?0:Math.sin(t*9)*.12),up,z]; };
    let from=at(0);
    for (let k=1;k<=n;k++) {
      const to=at(k/n);
      wireWay.set(to[0]-from[0],to[1]-from[1],to[2]-from[2]);
      const size=wireWay.length();
      transform.position.set((from[0]+to[0])/2,(from[1]+to[1])/2,(from[2]+to[2])/2);
      transform.quaternion.setFromUnitVectors(wireDown,wireWay.normalize());
      transform.scale.set(1,size,1); transform.updateMatrix();
      addMatrix("wireLine",transform.matrix);
      from=to;
    }
  }
}
