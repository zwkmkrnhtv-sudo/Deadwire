// Site Nine: what fills its hall and its laboratory. They bred the Ram here: a ring to hold it, coils to
// drive it, a window to watch it, and dummies for it to run at. Drawn by under.js.

const COPPER=0xa5622e, IVORY=0xb9b39c;
// Painted lines on the floor: a ring made of short pieces, so it lies flat and can be worn away.
const dashes=(n,r,wide,color,gone=.12,from=0,to=6.283)=>repeat(n,i=>{ const a=from+(i+.5)/n*(to-from); return hash(i+n,7)<gone?[]:[plainBox(color,(to-from)*r/n*.86,.012,wide,Math.sin(a)*r,.008,Math.cos(a)*r,0,a*57.3)]; }).flat();
Object.assign(MODELS,{
  // Where it was held: a steel plate in the floor, clamps torn open, and the ring nobody may cross
  nineRing:[
    ["tube",0x4d5356,[5.0,.05,5.0],[0,.02,0],[0,0,0],"metal"],["tube",0x3a4043,[4.3,.056,4.3],[0,.02,0],[0,0,0],"metal"],["tube",0x565d60,[2.5,.062,2.5],[0,.02,0],[0,0,0],"metal"],
    ...repeat(12,i=>{ const a=i*.5236; return steel(0x2b3033,.07,.012,1.7,Math.sin(a)*1.7,.052,Math.cos(a)*1.7,0,a*57.3); }),...repeat(16,i=>{ const a=i*.3927+.2; return ["tube",0x868c86,[.13,.05,.13],[Math.sin(a)*2.34,.05,Math.cos(a)*2.34],[0,0,0],"metal"]; }),
    ...dashes(34,3.5,.28,0xb98a2e,.18),...dashes(34,3.5,.28,0xb98a2e,.18).map(p=>{ const q=[...p]; q[1]=0x24241f; q[3]=[p[3][0]*1.0,p[3][1]-.004,p[3][2]*1.0]; q[2]=[p[2][0]*1.3,.012,p[2][2]*1.02]; return q; }),
    ...dashes(40,5.2,.10,0xa9a48e,.3),
  ],
  nineClamp:[
    steel(0x4b5255,.9,.22,.7,0,.11,0),steel(0x2f3538,.7,.5,.34,0,.42,-.14),...hazard(.86,.14,0,.14,.36,5),...sides.map(s=>steel(0x6a7276,.16,.9,.24,s*.36,.62,.08,-24,0,s*14)),...sides.map(s=>steel(0x8d5a32,.18,.2,.5,s*.44,1.02,.32,30,0,s*10)),
    pipe(0x23282a,.07,.8,.2,.5,-.4,50),...repeat(3,i=>["tube",0x70767a,[.16,.05,.2],[0,.06,.5+i*.17],[90*(i%2),0,90*(i%2)],"metal"]),
  ],
  // The coils that drove it
  nineCoils:[
    steel(0x3a4043,1.7,.3,1.5,0,.15,0),...hazard(1.6,.14,0,.2,.76,8),steel(0x50575a,1.6,.18,1.4,0,2.5,0),
    ...[[-.42,-.3],[.42,-.3],[0,.34]].flatMap(([x,z])=>[["tube",0x2a2f31,[.34,2.1,.34],[x,1.35,z],[0,0,0],"metal"],...repeat(9,i=>["tube",i%2?COPPER:0xbd7438,[.52,.1,.52],[x,.5+i*.2,z],[0,i*20,0],"metal"])]),
    ...sides.map(s=>steel(0x59605f,.1,2.3,.1,s*.78,1.3,.66)),pipe(0x23282a,.12,.9,.5,2.9,-.4),pipe(0x23282a,.12,.9,-.3,2.9,-.5),steel(0x59605f,.5,.5,.14,.0,1.0,.8),plainBox(0xb9b39c,.36,.26,.02,.0,1.06,.88),
  ],
  nineCoilsOn:[...[[-.42,-.3],[.42,-.3],[0,.34]].map(([x,z])=>["ball",0xffb45a,[.2,.2,.2],[x,2.34,z]]),["box",0xffb45a,[.3,.05,.02],[0,1.1,.9]]],
  // Computers of the laboratory
  nineRack:[
    steel(0x2c3134,1.6,2.2,.8,0,1.1,-.2),...[-.53,0,.53].map(x=>steel(0x3c4346,.48,2.06,.04,x,1.1,.21)),...repeat(18,i=>steel([0x565d60,0x4a5154,0x626a6c][i%3],.42,.09,.03,(i%3)*.53-.53,.3+Math.floor(i/3)*.32,.235)),
    ...repeat(9,i=>plainBox(0x1a1e20,.38,.06,.02,(i%3)*.53-.53,.46+Math.floor(i/3)*.62,.24)),steel(0x59605f,1.5,.06,.6,0,.86,.5),steel(0x59605f,.06,.84,.5,-.68,.42,.5),steel(0x59605f,.06,.84,.5,.68,.42,.5),steel(IVORY,.5,.42,.4,-.3,1.1,.44,-4,10),plainBox(0x1d2c2a,.4,.3,.02,-.27,1.12,.65,-4,10),steel(0x8f9086,.5,.03,.2,-.25,.9,.74,0,6),...papersOn(.35,.9,.5),
  ],
  nineRackOn:[["box",0x6fd0b0,[.38,.28,.01],[-.268,1.12,.664],[-4,10,0]],...repeat(12,i=>["box",[0x7fe0a0,0xffb45a,0x7fe0a0][i%3],[.03,.03,.01],[(i%3)*.53-.66+.06*(i%4),.3+Math.floor(i/3)*.64,.255]])],
  // The window they watched from, hit from this side
  nineWindow:[
    steel(0x3a4043,5.9,1.7,.16,0,1.95,1.02),plainBox(0x10181a,5.5,1.34,.05,0,1.95,1.1),plainBox(0x35514f,1.7,1.3,.02,-1.9,1.95,1.13),plainBox(0x2f4846,1.1,1.3,.02,2.2,1.95,1.13),...[-.95,.95].map(x=>steel(0x50575a,.14,1.4,.12,x,1.95,1.12)),
    ...repeat(11,i=>{ const a=i*.571; return plainBox(0x9fb8b2,.018,.34+.16*(i%3),.01,-1.9+Math.sin(a)*.34,1.9+Math.cos(a)*.34,1.145,0,0,-a*57.3); }),...repeat(8,i=>["blade",0x6f8f8a,[.3,.34+.1*(i%3),.02],[-.7+i*.2,i%2?1.44:2.5,1.13],[0,0,i%2?0:180],"plain"]),
    steel(0x50575a,6.1,.14,.3,0,1.08,1.06),...hazard(5.6,.1,0,1.08,1.22,20),...repeat(12,i=>plainBox(0x8fb0aa,.16,.02,.12,wobble(i,2.2),.02,1.5+Math.abs(wobble(i+3,.5)),0,i*53)),
  ],
  nineBoard:[steel(0x50575a,1.7,1.05,.05,0,1.75,1.04),plainBox(0xaaa997,1.58,.93,.02,0,1.75,1.07),...repeat(5,i=>plainBox(0x3b4a5c,.5-.06*(i%3),.022,.01,-.42,2.06-i*.13,1.084,0,0,wobble(i,2))),["tube",0x8a3a2c,[.44,.01,.44],[.36,1.78,1.084],[90,0,0],"plain"],["tube",0xaaa997,[.38,.014,.38],[.36,1.78,1.084],[90,0,0],"plain"],...repeat(4,i=>plainBox(0x8a3a2c,.02,.24,.01,.36+Math.sin(i*1.57+.8)*.28,1.78+Math.cos(i*1.57+.8)*.28,1.085,0,0,-i*90-46)),canvas(0xc2b98e,.26,.34,.01,.02,1.5,1.088,0,0,6)],
  // What it ran at
  nineDummy:[
    ["tube",0x6b6f68,[.9,.08,.9],[0,.04,0],[0,0,0],"metal"],pipe(0x59605f,.1,.7,0,.4,0),canvas(0x9a8c62,.5,.78,.32,0,1.06,0,6,0,5),canvas(0x857850,.3,.34,.3,.03,1.62,.03,6,0,9),...sides.map(s=>canvas(0x8f8159,.16,.16,.6,s*.34,1.2,.16,20,s*14)),
    ["tube",0x9a3226,[.34,.02,.34],[0,1.1,.175],[96,0,0],"plain"],["tube",0xb9b39c,[.22,.024,.22],[0,1.1,.178],[96,0,0],"plain"],["tube",0x9a3226,[.1,.028,.1],[0,1.1,.18],[96,0,0],"plain"],plainBox(0x3a3830,.06,.3,.02,.16,.86,.17,0,0,20),
  ],
  nineDummyDown:[
    canvas(0x9a8c62,.52,.3,.8,0,.16,0,0,20),canvas(0x857850,.3,.28,.32,.5,.15,-.66,0,40),canvas(0x8f8159,.16,.14,.6,-.5,.08,.3,0,70),canvas(0x8f8159,.15,.14,.5,.5,.08,.4,0,-30),["tube",0x9a3226,[.34,.02,.34],[0,.318,0],[0,0,0],"plain"],["tube",0xb9b39c,[.2,.024,.2],[0,.32,0],[0,0,0],"plain"],
    ...repeat(9,i=>canvas(0xb3a77e,.14,.05,.12,wobble(i,.9),.03,wobble(i+4,.8),0,i*50)),["tube",0x6b6f68,[.9,.08,.9],[-1.0,.2,-.5],[24,0,30],"metal"],
  ],
  // Broken wall where it hit
  nineHit:[
    plainBox(0x2b2e2d,.9,.8,.014,0,1.15,1.006,0,0,18),plainBox(0x393c3a,.7,.95,.018,.05,1.12,1.006,0,0,-24),...repeat(9,i=>{ const a=i*.698+.2, l=.4+.3*(i%3); return plainBox(0x2b2e2d,.025,l,.012,Math.sin(a)*(.35+l/2),1.15+Math.cos(a)*(.35+l/2),1.008,0,0,-a*57.3); }),...repeat(3,i=>pipe(0x6b4a34,.03,.5,-.2+i*.2,1.1,1.1,60,i*30)),
    ...repeat(10,i=>["rockS",[0x807d74,0x6f6d66,0x8f8c84][i%3],[.36+.1*(i%3),.24,.3],[wobble(i,.9),.08,1.35+Math.abs(wobble(i+5,.6))],[i*31,i*47,0],"stone"]),
  ],
  // A barrier to hide behind, pushed over
  nineBarrier:[cement(0x868880,1.9,.3,.66,0,.15,0),cement(0x8d8f87,1.8,.5,.34,0,.5,0),cement(0x868880,1.8,.3,.24,0,.84,0),...hazard(1.7,.16,0,.84,.13,7),...repeat(4,i=>plainBox(0x5b5f5b,.02,.3,.01,-.5+i*.33,.5,.176,0,0,wobble(i,40)))],
  nineFlood:[...repeat(3,i=>pipe(0x4b5255,.045,1.3,Math.sin(i*2.1)*.26,.55,Math.cos(i*2.1)*.26,Math.cos(i*2.1)*-22,0,Math.sin(i*2.1)*22)),pipe(0x59605f,.05,1.0,0,1.5,0),steel(0x3a4043,.62,.34,.16,0,2.05,.04,24),part(cord([[0,.3,-.1],[-.2,.03,-.5],[-.9,.03,-.7],[-1.5,.03,-.3]],.03,10),0x23282a,"plain")],
  nineFloodOn:[["box",0xffc878,[.54,.26,.02],[0,2.02,.125],[24,0,0]]],
  nineGurney:[steel(0x8a918c,.78,.06,1.8,0,.78,0),canvas(0xa8a48f,.72,.12,1.7,0,.87,0),canvas(0xbab59d,.5,.1,.34,0,.96,-.62),...repeat(3,i=>canvas(0x4a3a2c,.8,.03,.09,0,.94,-.2+i*.42)),...sides.flatMap(a=>sides.map(b=>steel(0x6a7276,.05,.74,.05,a*.32,.4,b*.7))),...sides.flatMap(a=>sides.map(b=>["tube",0x23282a,[.14,.05,.14],[a*.32,.07,b*.7],[0,0,90],"plain"])),canvas(0xa8a48f,.5,.4,.03,.4,.68,.4,0,90,6)],
});
function papersOn(x,y,z) { return repeat(4,i=>canvas([0xb5ad90,0xa59d80][i%2],.2,.006,.28,x+wobble(i,.14),y+i*.007,z+wobble(i+3,.1),0,i*31)); }
for (const kind of ["nineCoilsOn","nineRackOn","nineFloodOn"]) for (const p of MODELS[kind]) { p[4]||=[0,0,0]; p[5]="glow"; }

function drawMachine(hall,s,x,z,n,time) {
  const yaw=hall?Math.atan2(bunkerNow().spots.b[0][0]-x,bunkerNow().spots.b[0][1]-z):z>bunkerNow().spots.n[0][1]-.5?Math.PI/2*(x<bunkerNow().spots.n[0][0]?1:-1):0;
  instance(hall?"nineCoils":"nineRack",x,0,z,yaw);
  if (!s.power) return;
  instance(hall?"nineCoilsOn":"nineRackOn",x,0,z,yaw);
  if (hall) glowAt(x,2.3,z,1.1+.2*Math.sin(time*13+x)); else glowAt(x+Math.sin(yaw)*.7,1.2,z+Math.cos(yaw)*.7,.5);
}
const NINE_WALLS=[["nineWindow",9,0],["nineBoard",6.4,0],["nineHit",11.9,0]];
const nineCables=[];
MODELS.nineCable=[part(cord([[0,.03,0],[.3,.03,1.1],[-.25,.03,2.3],[.2,.03,3.6],[0,.03,5.0],[.1,.03,6.2]],.05,22),0x1f2426,"plain"),part(cord([[.16,.03,0],[.0,.03,1.3],[.3,.03,2.5],[-.05,.03,3.8],[.25,.03,5.2],[.1,.03,6.2]],.04,22),0x6e3322,"plain")];
// What stands around down there.
function drawProps(b,s) {
  const hero=game.hero, near=(x,z)=>Math.hypot(x-hero.x,z-hero.z)<24;
  for (const [name,i,j,turn] of b.props) {
    const x=b.left+i*2+1, z=b.top+j*2+1; if (!near(x,z)) continue;
    instance(name,x,0,z,turn/57.3); addMatrix("contact",flatMatrix(x,z,0,.8,.8,.014));
    if (name==="nineFlood" && s.power) { const a=turn/57.3; instance("nineFloodOn",x,0,z,a); glowAt(x+Math.sin(a)*.2,2.02,z+Math.cos(a)*.2,1.2); addMatrix("warmth",flatMatrix(x+Math.sin(a)*2.4,z+Math.cos(a)*2.4,a,1.9,2.6,.06)); }
  }
}
function drawHallOfNine(b,s,time) {
  const hero=game.hero, [bx,bz]=b.spots.b[0], near=(x,z)=>Math.hypot(x-hero.x,z-hero.z)<24;
  if (near(bx,bz)) {
    instance("nineRing",bx,0,bz,0);
    for (const [x,z] of b.spots.m.slice(0,4)) instance("nineCable",bx+(x-bx)*.28,0,bz+(z-bz)*.28,Math.atan2(x-bx,z-bz));
  }
  for (const [name,i,j] of NINE_WALLS) instance(name,b.left+i*2+1,0,b.top+j*2+1,0);
}
