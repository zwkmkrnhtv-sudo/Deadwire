// How the shelter you dig yourself looks and sounds: earth held back by boards and beams, work lamps on a cable, the hatch
// in your yard, and what you set down there. What it does is in shelter.js.

const EARTH=0x5a4128;
const earthWall=(h,cut)=>part(skin(repeat(5,k=>{ const y=k/4*h; return [[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]].map(([x,z],i)=>[x*(.97+.03*noisy(i,y*3,x+z,2)),y,z*(.97+.03*noisy(i+4,y*3,x-z,2))]); }),{sharp:20,fine:1,grain:1,paint:p=>p.y>h-.02?shade(0x2c2014,.5+.7*noisy(p.x*2,1,p.z*2,6)):noisy(p.x*3,p.y*3,p.z*3,5)>.82?shade(0x7a7468,.8+.4*noisy(p.x*7,p.y*7,p.z*7,3)):shade(EARTH,(cut&&p.y>h-.05?.42:.55)+.75*noisy(p.x*2.2,p.y*4,p.z*2.2,9))}),0xffffff,"stone");
// Boards along a side of the square, two beams and a post. yaw 0 is the side toward the south.
const shored=h=>[...repeat(Math.round(h/.34),i=>timber([0x6a543c,0x75603f,0x5d4a35,0x7c6747][i*3%4],1.94,.3,.06,wobble(i,.015),.17+i*.34,.99,wobble(i+2,1.2),0,wobble(i,.7))),
  ...sides.map(s=>timber(0x4f3e2c,.18,h,.16,s*.9,h/2,1.04)),timber(0x59462f,2.0,.16,.18,0,h-.1,1.05,0,0,.6)];
Object.assign(MODELS,{
  uWallOwn:[earthWall(3.1)], uWallLowOwn:[earthWall(.62,true),plainBox(0x2a1f15,1.96,.03,1.96,0,.63,0)],
  ownBoards:shored(2.9), ownBoardsLow:[...shored(.34)],
  uFloorOwn:[...repeat(6,i=>timber([0x6b573e,0x77624a,0x5f4d38][i*5%3],.31,.09,1.98,-.83+i*.332,-.05,0,0,0,wobble(i,.5))),plainBox(0x2a2119,2,.06,2,0,-.1,0)],
  uFloorOwnB:[part(skin([[[-1,-.02,-1],[1,-.02,-1],[1,-.02,1],[-1,-.02,1]],[[-1,.001,-1],[1,.001,-1],[1,.001,1],[-1,.001,1]]],{sharp:20,fine:1,grain:1,paint:p=>shade(EARTH,.5+.7*noisy(p.x*2.6,1,p.z*2.6,4))}),0xffffff,"stone")],
  ownLamp:[pipe(0x2a2e2e,.03,.5,0,2.62,1.12),steel(0x3a3f40,.16,.1,.16,0,2.36,1.2),...repeat(5,i=>pipe(0x3a3f40,.012,.26,Math.sin(i*1.257)*.085,2.2,1.2+Math.cos(i*1.257)*.085)),["tube",0x3a3f40,[.19,.02,.19],[0,2.08,1.2],[0,0,0],"metal"],part(cord([[-1,2.72,1.1],[-.5,2.6,1.13],[0,2.86,1.12],[.5,2.62,1.13],[1,2.72,1.1]],.014,14),0x1f2223,"plain")],
  ownLampOn:[["ball",0xffd9a0,[.11,.15,.11],[0,2.2,1.2],[0,0,0],"glow"]],
  ownFrame:[...sides.map(s=>timber(0x59462f,.22,2.5,.34,s*.86,1.25,0)),timber(0x4f3e2c,2.1,.24,.4,0,2.58,0),timber(0x6a543c,2.0,.05,.5,0,2.73,0),...sides.map(s=>timber(0x59462f,.1,.7,.12,s*.62,2.3,0,0,0,s*42))],
  // The wall you can dig through: bare earth between the boards, with a chalk mark.
  digFace:[part(skin(repeat(7,i=>{ const a0=i/6; return repeat(9,j=>{ const b=j/8, edge=Math.sin(Math.PI*b)*Math.sin(Math.PI*Math.min(1,a0*.9+.06)); return [(b-.5)*1.5,.08+a0*2.15,1.0+.13*Math.sqrt(Math.max(0,edge))*(1+.6*noisy(b*9,a0*9,2,5))]; }); }),{sharp:25,fine:1,grain:1,open:true,paint:p=>noisy(p.x*4,p.y*4,1,7)>.78?shade(0x8a8478,.9):shade(0x6b4c2c,.55+.8*noisy(p.x*3,p.y*3,2,8))}),0xffffff,"stone"),
    plainBox(0xd9d2c0,.5,.05,.02,0,1.35,1.19,0,0,45),plainBox(0xd9d2c0,.5,.05,.02,0,1.35,1.19,0,0,-45)],
  digHole:[["ball",0x1c130c,[1,1.3,.14],[0,1.15,1.1],[0,0,0],"stone"]],
  digHeap:[heap(0x5a4128,0,1.55,.8,.42,.5,2),...repeat(9,i=>["rockS",[0x7a7468,0x5f5a50,0x6b4c2c][i%3],[.16+.06*(i%3),.13,.16],[wobble(i,.8),.06,1.5+wobble(i+3,.4)],[0,i*41,0],"stone"])],
  ownShores:[timber(0x59462f,.16,1.9,.16,-.55,.85,1.45,-28,0,0),timber(0x59462f,.16,1.9,.16,.55,.85,1.45,-28,0,0)],
  // ---------- In your yard ----------
  shelterHatch:[cement(0x7d7c73,1.96,.34,1.96,0,.13,0),...sides.map(s=>cement(0x85847b,.24,.62,1.9,s*.86,.42,0)),cement(0x85847b,1.9,.86,.22,0,.52,-.84),
    ...sides.flatMap(s=>[steel(0x5d655c,.7,.06,1.66,s*.36,.72,.02,20),...repeat(3,i=>steel(0x4a5149,.62,.03,.07,s*.36,.93-i*.19,-.5+i*.52,20)),pipe(0x9aa09c,.035,.26,s*.1,.68,.36,0,0,90),steel(0x3a3f40,.1,.05,.16,s*.66,.95,-.6,20)]),
    timber(0x6d5a48,.1,.1,1.7,0,.77,.05,20),...repeat(5,i=>["rockS",[0x6f6d66,0x5b5a54][i%2],[.26,.16,.24],[wobble(i,1),.06,.98+wobble(i+3,.12)],[0,i*55,0],"stone"])],
  blastHatch:[cement(0x85867f,2.0,.4,2.0,0,.16,0),...sides.map(s=>cement(0x8d8e86,.3,.84,1.96,s*.84,.52,0)),cement(0x8d8e86,1.96,1.2,.3,0,.7,-.82),
    steel(0x59625f,1.38,.16,1.7,0,.84,.03,20),...repeat(4,i=>steel(0x454d4b,1.3,.07,.1,0,1.18-i*.18,-.62+i*.44,20)),["tube",0x9aa09c,[.5,.06,.5],[0,.98,.05],[20,0,0],"metal"],["tube",0x59625f,[.38,.08,.38],[0,.985,.055],[20,0,0],"metal"],steel(0x9aa09c,.46,.04,.05,0,1.0,.06,20),steel(0x9aa09c,.05,.04,.46,0,1.0,.06,20),
    ...sides.flatMap(s=>repeat(3,i=>["tube",0x8a908a,[.09,.12,.09],[s*.58,1.16-i*.22,-.52+i*.56],[20,0,0],"metal"])),...hazard(1.3,.1,0,.52,.985,7)],
  hatchBroken:[cement(0x7d7c73,1.96,.34,1.96,0,.13,0),...sides.map(s=>cement(0x85847b,.24,.5,1.9,s*.86,.36,0,0,0,s*3)),cement(0x85847b,1.9,.7,.22,0,.44,-.84,0,2),plainBox(0x0d0a08,1.44,.03,1.6,0,.34,.02),
    steel(0x5d655c,.7,.06,1.5,-1.05,.4,.5,12,24,38),steel(0x5d655c,.72,.06,1.2,.5,.5,.3,-34,10,14),...repeat(8,i=>["rockS",[0x6f6d66,0x85847b,0x5b5a54][i%3],[.3,.2,.26],[wobble(i,1.1),.12,wobble(i+3,1.1)],[i*20,i*55,0],"stone"])],
  airFan:[steel(0x59605f,1.1,1.3,.5,0,.7,-.5),steel(0x3a3f40,1.2,.1,.6,0,.06,-.5),["tube",0x2b3132,[.86,.12,.86],[0,.82,-.24],[90,0,0],"metal"],["tube",0x14181a,[.76,.02,.76],[0,.82,-.17],[90,0,0],"plain"],...repeat(3,i=>["tube",0x767d78,[.28+i*.24,.012,.28+i*.24],[0,.82,-.12],[90,0,0],"metal"]),steel(0x767d78,.78,.02,.02,0,.82,-.12),steel(0x767d78,.02,.78,.02,0,.82,-.12),
    part(cord([[0,1.3,-.5],[0,1.9,-.5],[0,2.3,-.58],[0,2.5,-.85]],.2,18),0x8a8f8a,"metal"),...repeat(7,i=>["tube",0x6f7570,[.42,.02,.42],[0,1.4+i*.11,-.5],[0,0,0],"metal"]),...repeat(2,i=>plainBox([0xb0503a,0x5f8a5a][i],.07,.07,.02,-.4,1.2-i*.14,-.24))],
  airFanBlades:[...repeat(4,i=>["box",0x6a716c,[.3,.1,.015],[Math.cos(i*1.571)*.19,Math.sin(i*1.571)*.19,0],[24,0,i*90],"metal"]),["tube",0x3a3f40,[.14,.08,.14],[0,0,0],[90,0,0],"metal"]],
  growShelf:[...sides.flatMap(a=>sides.map(b=>steel(0x6a706e,.06,1.9,.06,a*.86,.95,b*.38-.35))),...[.3,1.08].flatMap(y=>[steel(0x59605f,1.8,.05,.86,0,y,-.35),...repeat(3,i=>plainBox(0x35393a,.52,.18,.74,-.58+i*.58,y+.11,-.35)),...repeat(3,i=>plainBox(0x3a2a1a,.46,.02,.68,-.58+i*.58,y+.2,-.35))]),...[.98,1.84].flatMap(y=>[steel(0x8a908a,1.7,.05,.16,0,y,-.35)]),pipe(0x3a3f40,.03,1.7,.9,.95,-.78)],
  growLight:[...[.945,1.805].map(y=>["box",0xe6c8f0,[1.6,.02,.1],[0,y,-.35],[0,0,0],"glow"])],
});
Object.assign(PIECE_MODELS,{ shelterHatch:["shelterHatch"], blastHatch:["blastHatch"], airFan:["airFan","fanPicture"], growShelf:["growShelf","growLight"] });
MODELS.fanPicture=movedTo(MODELS.airFanBlades,0,.82,-.15,[0,0,0],1);

// Called for every square that is still earth, next to one that isn't. a, d: the way to the open side.
function drawOwnWall(b,i,j,x,z,low,a,d,yaw,lamps) {
  const face=DIG_WAYS.find(([p,q,m,n])=>p===i && q===j && isDug(m)!==isDug(n));
  if (face) {
    const room=isDug(face[2])?face[3]:face[2], n=game.shelter.cuts[room]||0;
    if (!low) { instance("digFace",x,0,z,yaw); if (n) { const k=.35+.6*n/DIG.strokes; instance("digHole",x,0,z,yaw,1,0,0,k); } }
    instance("digHeap",x,0,z,yaw,.5+.1*n);      // a little earth lies there already, so you find the spot
    if (n) { if (!low) instance("ownShores",x,0,z,yaw); }
    return;
  }
  instance(low?"ownBoardsLow":"ownBoards",x,0,z,yaw);
  if (low || (i*7+j*3+a+d*2+70)%5) return;
  instance("ownLamp",x,0,z,yaw); instance("ownLampOn",x,0,z,yaw);
  lamps.push([x+a*1.5,z+d*1.5,x+a*1.2,z+d*1.2]);
}
function drawShelterFrames(b) {
  for (const [i,j,p,q] of DIG_WAYS) if (isDug(p) && isDug(q)) { const [x,z]=spotOf(b,i,j); instance("ownFrame",x,0,z,j%5===0?0:1.571); }
}
// The pieces that are only found down there, and the hatch. True when it is drawn.
function drawShelterPiece(piece,base,time) {
  const {kind,x,z,rotation:yaw=0}=piece, c=Math.cos(yaw), s=Math.sin(yaw), put=(name,dx,dy,dz,turn=0,size=1,tilt=0,roll=0)=>instance(name,x+dx*c+dz*s,base+dy,z+dz*c-dx*s,yaw+turn,size,tilt,roll);
  if (HATCHES.has(kind)) { put(piece.hp>0?kind:"hatchBroken",0,0,0); return true; }
  if (kind==="airFan") { put("airFan",0,0,0); put("airFanBlades",0,.82,-.15,0,1,0,piece.powered?time*14:.3); return true; }
  if (kind==="growShelf") {
    put("growShelf",0,0,0);
    if (piece.powered) { put("growLight",0,0,0); warmGlow("grow"+piece.cx+"_"+piece.cz,x,base+1.1,z,2.6,0xe2b8ee,.3); }
    if (piece.planted) for (let i=0;i<6;i++) put(sproutOf(piece)||(piece.growth>=1?"ripe":"sprouts"),-.58+(i%3)*.58,(i<3?.5:1.28),-.35,i*1.3,.2+.34*piece.growth);
    return true;
  }
  return false;
}
Object.assign(SOUNDS,{
  digging:()=>{ hiss(900,.05,.22,2,"bandpass"); hiss(260,.22,.3,.8,"lowpass",.03); tone(150,70,.12,.16,"triangle"); hiss(1800,.3,.06,1,"bandpass",.14); },
  dug:()=>{ hiss(180,1.1,.4,.6,"lowpass"); tone(70,38,.7,.3,"triangle"); [0,.1,.24,.4].forEach((d,i)=>hiss(700+i*220,.1,.14,1.6,"bandpass",.2+d)); },
  hatchbreak:()=>{ tone(92,30,1,.4,"sawtooth"); hiss(300,.6,.5,.7,"lowpass"); [.12,.3,.52].forEach(d=>{ tone(420,160,.16,.14,"square",d); hiss(2400,.1,.12,2,"bandpass",d); }); },
  breach:()=>{ tone(80,46,.9,.3,"sawtooth"); hiss(200,.7,.3,.8,"lowpass",.1); },
});
