// The house you defend and the old places on the map. Each one becomes a single mesh.
// Walls stand exactly where homeWall and siteWall in world.js say they are.

const WINDOWS=[];                        // where the house glows at night
function windowFrame(x,y,z,{boarded=false,face=1,lit=null}={}) {
  if(lit) lit.push(plainBox(0xe08c3a,1.12,1.2,.02,x,y,z+face*.125));
  return [
    timber(beam,1.5,1.66,.16,x,y,z), plainBox(0x26302f,1.22,1.36,.2,x,y,z),
    timber(pale,.06,1.36,.27,x,y,z),timber(pale,1.24,.06,.27,x,y,z),
    ...sides.map(s=>timber(pale,.13,1.62,.24,x+s*.68,y,z)),timber(pale,1.62,.14,.26,x,y+.78,z),timber(old,1.7,.1,.42,x,y-.82,z),
    ...(boarded?repeat(3,i=>timber([old,0x6d5c4a,pale][i],1.72,.24,.07,x+wobble(i,.06),y-.45+i*.45,z+face*.17,0,0,wobble(i+2,9))):
      sides.map(s=>timber(0x4e5a4c,.34,1.5,.09,x+s*.96,y-(s>0?.03:0),z+face*.05,0,0,s>0?2.5:0))),
  ];
}
// Lapped boards, a little uneven, with a few newer ones nailed over the holes.
function boards(n,make) {
  return repeat(n,i=>make(i,[0x7c6c59,0x857562,0x716250,0x8d7d68,0x6b5f51][(i*3+(i>>2))%5]));
}
// Your house comes apart: the wall that faces the camera goes away while you are inside.
const houseSide=s=>[
    ...boards(12,(i,c)=>timber(c,.13,.27,9.9,s*2.9,.42+i*.25,-2,0,0,-s*4)),
    ...repeat(6,i=>timber(beam,.24,3.15,.18,s*2.86,1.74,2.8-i*1.93)),
    timber(0x6d5c4a,.06,.32,1.7,s*2.99,1.15,-3.6,3),timber(pale,.06,.3,1.3,s*2.99,2.25,.4,-4),timber(old,.06,.28,1.1,s*2.99,.75,1.5,6),
    ...repeat(9,i=>masonry([0x7d7a70,0x6d6b64,0x8a8679][i%3],.3,.42+wobble(i,.06),.98,s*3.02,.14,2.35-i*1.1,0,wobble(i,2))),
];
MODELS.houseBack=[
  ...boards(12,(i,c)=>timber(c,5.9,.27,.13,0,.42+i*.25,-6.86,-4)),
  timber(beam,.2,3.2,.24,-2.92,1.76,-6.88),timber(beam,.2,3.2,.24,2.92,1.76,-6.88),
  ...sides.flatMap(s=>windowFrame(s*1.48,1.93,-6.7,{face:-1,boarded:s<0})),
];
MODELS.houseLeft=[
  ...houseSide(-1),                      // firewood outside
  ...repeat(17,i=>["tube",[0x7a6750,0x6b5945,0x8b775c][i%3],[.25,.34,.25],[-3.17,.17+.22*Math.floor(i/6),-4.6+(i%6)*.26+(Math.floor(i/6)%2)*.12],[0,0,90],"wood"]),
];
MODELS.houseRight=[
  ...houseSide(1),                       // a meter box and cable outside
  steel(0x59605f,.16,.62,.46,3.03,1.75,1.5),steel(amber,.02,.14,.14,3.12,1.86,1.5),pipe(dark,.05,1.5,3.04,2.75,1.5),pipe(dark,.05,1.2,3.04,.85,1.62),
];
MODELS.house=[
  masonry(0x66645c,6.02,.5,10.02,0,-.06,-2),
  ...repeat(24,i=>timber([0x86705a,0x786450,0x6d5a48][i%3],5.7,.09,.405,0,.23,2.77-i*.415)),
  // Cot, quilt, pillow, radio table, storage trunk and a woven runner.
  timber(beam,1.64,.42,2.96,-1.69,.55,-4.94),
  canvas(0xaaa58e,1.57,.22,2.86,-1.69,.86,-4.94),
  canvas(0x54614f,1.61,.12,2,-1.69,1,-4.59),
  canvas(0xbdb298,1.19,.25,.57,-1.69,1.04,-6),
  canvas(0x8c7857,1.65,.035,.15,-1.69,1.08,-5.27),
  canvas(0x6e4534,2.25,.04,4,0,.295,-1),
  ...sides.map(s=>canvas(0xa88b61,.09,.047,4,s*.92,.3,-1)),
  timber(beam,1.46,.92,.72,1.78,.74,-6.18),
  ...repeat(5,i=>["tube",[0xb0743a,0x7a4438,0x5c6649][i%3],[.19,.25,.19],[1.3+i*.24,1.32,-6.2],[0,0,0],"metal"]),canvas(0x8c7857,.5,.2,.34,2.05,1.3,-5.98,0,12),
  ...MODELS.crate.map(([sh,c,sz,[x,y,z],r,k])=>[sh,c,sz,[1.78+x,.27+y,-4.35+z],r,k]),
];
MODELS.facade=[
  ...sides.flatMap(s=>[
    ...boards(12,(i,c)=>timber(c,2.02,.27,.13,s*1.95,.42+i*.25,2.86,4)),
    ...repeat(4,i=>masonry([0x7d7a70,0x8a8679,0x6d6b64][i%3],.5,.44+wobble(i,.05),.3,s*(1.2+i*.52),.14,2.98,0,wobble(i,2))),
    ...windowFrame(s*1.95,1.88,2.95,{boarded:s>0,lit:WINDOWS}),
    timber(beam,.18,3.14,.26,s*.99,1.77,2.9),
    timber(beam,.22,3.12,.28,s*2.9,1.76,2.9),
    timber(beam,.17,2.86,.17,s*1.32,1.53,4.3,0,0,s*.8),
    timber(beam,.12,1.05,.12,s*1.32,2.6,3.95,-46),
  ]),
  timber(beam,2.05,.5,.24,0,3.02,2.86),
  timber(beam,2.95,.15,.15,0,2.9,4.3),
  ...repeat(3,i=>tin([0x6b706b,0x7f7a6e,0x74604f][i],1.02,.05,1.9,i*1-1,3.14+.012*i,3.62,11,0,wobble(i,1))),
  ...repeat(4,i=>timber([old,pale,0x786450][i%3],2.76,.09,.33,0,.24-i*.012,3.06+i*.35)),
  timber(0x6d5c4a,1.9,.12,.36,0,.08,4.62),
  // A kerosene lamp on a hook, sandbags by the steps.
  steel(dark,.05,.05,.5,.0,2.86,3.1),
  ...repeat(5,i=>["ball",[0x94875f,0x8a7d58,0x9c906c][i%3],[.7,.3,.42],[i<3?-1.95+i*.02:-1.9,.14+(i%3)*.2,3.3+(i<3?0:.36)+wobble(i,.03)],[0,wobble(i,8),0],"cloth"]),
  steel(0x59605f,.4,.26,.12,1.5,2.95,3.0),steel(amber,.3,.05,.13,1.5,2.95,3.01),
];
MODELS.homeDoor=[
  timber(0x3b4a40,1.8,2.54,.12,.9,1.51,0),
  ...repeat(5,i=>timber([0x4a5b4e,0x435346,0x51614f][i%3],.345,2.48,.17,.18+i*.36,1.51,0)),
  plainBox(0x1d2626,1.05,.62,.2,.9,2.12,0),timber(0x3b4a40,1.12,.07,.23,.9,2.12,0),timber(0x3b4a40,.07,.66,.23,.9,2.12,0),
  ...[.6,1.55].map(y=>steel(iron,1.76,.13,.2,.9,y,0)),steel(rust,.55,.4,.19,.45,.95,0,0,0,3),
  steel(0x8f7a4a,.1,.22,.3,1.62,1.3,0),
];
// Rusted sheets that overlap, some replaced, one patched with a tarp.
MODELS.houseRoof=[
  ...sides.flatMap(s=>[
    timber(0x453a30,3.96,.12,10.7,s*1.73,4.1,-2,0,0,-s*29),
    ...repeat(12,i=>repeat(2,j=>{
      const down=j?.98:-.98, x=s*(1.76+down*Math.cos(.506)), y=4.24-down*Math.sin(.506)-j*.03;
      const c=[0x5d6462,0x686b65,0x555d5e,0x73695c,0x616763,0x7a5b46][(i*5+j*3+(s>0?2:0))%6];
      return tin(c,2.08,.045,.96,x,y+.014*(i%2),i*.91-7,0,wobble(i+j*5,.7),-s*29+wobble(i*3+j,.6));
    })).flat(),
    timber(beam,.12,.24,10.9,s*3.52,3.2,-2),
    steel(0x5b6160,.16,.13,10.95,s*3.64,3.23,-2),pipe(0x5b6160,.1,2.9,s*3.42,1.75,3.22),
    ...repeat(8,i=>timber(i%2?0x7c6c59:0x857562,5.9-i*.72,.23,.13,0,3.32+i*.215,-2+s*4.86,s*4)),
    timber(beam,3.98,.24,.13,s*1.75,4.1,3.42,0,0,-s*29),timber(beam,3.98,.24,.13,s*1.75,4.1,-7.42,0,0,-s*29),
  ]),
  canvas(0x4d5a49,1.9,.05,2.5,1.72,4.36,.7,0,3,-29),...repeat(4,i=>timber(old,.12,.1,.5,i%2?2.5:.98,i%2?3.98:4.82,i<2?-.35:1.75,0,0,-29)),
  steel(0x565c5b,.5,.07,10.95,0,5.13,-2),...sides.map(s=>steel(0x656a67,.34,.05,10.95,s*.17,5.1,-2,0,0,-s*29)),
  bricks(0x7d5140,.78,2.9,.92,2,4.9,-3.3),cement(0x6f6d66,1,.16,1.14,2,6.4,-3.3),pipe(0x5b4a40,.34,.4,1.85,6.65,-3.3),pipe(0x5b4a40,.28,.3,2.18,6.6,-3.2),
  steel(iron,.07,2.7,.07,-1.65,5.62,-1),
  ...repeat(5,i=>steel(0x6a706e,1.5-i*.21,.045,.05,-1.65,6.85-i*.26,-1,0,20)),steel(0x6a706e,.05,.05,1.1,-1.65,6.3,-1,0,20),steel(amber,.12,.12,.12,-1.65,7,-1),
  timber(beam,1.12,.62,.16,0,3.94,3.0),
  ...repeat(4,i=>timber(old,1,.09,.17,0,3.73+i*.14,3.05,28)),
];
MODELS.bulb=[["ball",0xffd08a,[.2,.28,.2],[0,0,0],[0,0,0],"plain"]];
MODELS.homeGlow=WINDOWS;
MODELS.door=MODELS.homeDoor.map(([sh,c,size,[x,y,z],r,k])=>[sh,c,size,[x-.9,y-.24,z],r,k]);

// ---------- The old places ----------

const siteLights={};                     // where a lamp still burns at each kind of place
function landmark(kind) {
  const parts=[], add=(...more)=>{ for(const one of more) typeof one[0]==="string"?parts.push(one):add(...one); };
  if(kind==="camp") {
    add(repeat(5,i=>["rockD",0x716e64,[.5,.2,.5],[wobble(i,2.6),.02,wobble(i+4,2)],[0,i*40,0],"stone"]));
    // A ridge tent with a sagging fly, a fire ring, a log to sit on and supplies.
    add(sides.map(s=>canvas([0x5c6649,0x525b42][s>0?1:0],1.62,.05,3.5,-1.8+s*.56,.86,-.82,0,0,-s*56)),
      canvas(0x3a4030,.05,1.1,1.2,-1.8,.55,-2.5,0,90),pipe(old,.08,1.65,-1.8,.82,.95,0,0,0,"wood"),pipe(old,.08,1.65,-1.8,.82,-2.55,0,0,0,"wood"),
      pipe(old,.07,3.6,-1.8,1.6,-.8,90,0,0,"wood"),canvas(0x8a7c58,1.1,.12,2.4,-1.8,.1,-.9),
      ...sides.map(s=>sides.map(b=>pipe(0x9a8f74,.025,1.1,-1.8+s*1.42,.42,-.8+b*1.9,b*40,0,s*42,"cloth"))),
      repeat(9,i=>["rockS",[0x77746a,0x66645c][i%2],[.42,.34,.38],[1.7+Math.sin(i*.7)*.78,.1,1+Math.cos(i*.7)*.78],[0,i*40,0],"stone"]),
      plainBox(0x1d1a18,1,.06,1,1.7,.04,1),repeat(4,i=>timber(0x2e2722,.13,.13,.95,1.7,.16+i*.03,1,8,i*47)),
      ["tube",0x6b5b4b,[.42,1.9,.4],[3.05,.2,.1],[90,-18,0],"wood"],
      steel(army,.5,.42,.3,-3.2,.2,1.1,0,25),steel(army,.5,.42,.3,-3.35,.2,1.6,0,12),canvas(0x8c7857,.5,.3,.36,3,.15,1.8,0,30));
    siteLights.camp=[1.7,.5,1];
    return parts;
  }
  const metal=["garage","warehouse","lab"].includes(kind);
  const wall={garage:[tin,0x7c7d74],warehouse:[tin,0x6d7a78],lab:[cement,0x8d8f88],store:[bricks,0x7d5747],cabin:[timber,0x7c6c59]}[kind];
  const [stuff,c]=wall;
  add(cement(0x6e6c65,8.1,.16,6.1,0,.0,0),kind==="cabin"||kind==="store"?repeat(9,i=>timber([0x786450,0x86705a,0x6d5a48][i%3],7.6,.06,.62,0,.1,i*.64-2.56)):cement(0x7a786f,7.5,.05,5.5,0,.09,0));
  if(kind==="cabin") {
    add(boards(13,(i,b)=>timber(b,8,.29,.24,0,.2+i*.255,-3)),
      sides.map(s=>[boards(10-(s>0?3:0),(i,b)=>timber(b,.24,.29,6-(i>6?1.6:0),s*3.9,.2+i*.255,i>6?-.8:0)),boards(5-(s>0?2:0),(i,b)=>timber(b,2.44,.29,.24,s*2.77,.2+i*.255,3))]));
  } else {
    add(repeat(4,i=>stuff(c,2.02,3.4-(i===3&&metal?.35:0),.26,i*2-3,1.7,-3)),
      sides.map(s=>repeat(3,i=>stuff(c,.24,[2.7,2.4,1.5][i]-(s>0?.2*i:0),2,s*3.9,[1.35,1.2,.75][i]-(s>0?.1*i:0),i*2-2))),
      sides.map(s=>stuff(c,2.46,1.2-(s>0?.25:0),.26,s*2.77,.6-(s>0?.12:0),3)),
      sides.map(s=>cement(0x7a786f,2.5,.12,.34,s*2.77,1.24-(s>0?.25:0),3)));
  }
  // Frame, broken eaves, windows, ivy, rubble along the walls.
  const post=metal?steel:timber, pc=metal?0x565c5b:beam;
  add(sides.flatMap(s=>[post(pc,.26,3.75,.3,s*3.88,1.87,-2.92),post(pc,.24,2.85,.26,s*3.88,1.42,-.95),post(pc,.24,1.7,.26,s*3.88,.85,1.05),post(pc,.28,1.45,.32,s*3.88,.72,2.95),post(pc,.2,1.35,.32,s*1.56,.67,3)]),
    post(pc,8,.2,.24,0,3.45,-2.86),post(pc,.18,.18,2.3,-3.88,2.85,-1.85),post(pc,.16,.16,1.8,2.2,3.2,-2.1,14),
    sides.flatMap(s=>windowFrame(2*s,1.95,-2.8,{boarded:(s>0)===(kind!=="store")})),
    repeat(4,i=>(metal?tin:timber)(metal?[0x6b706b,0x7f7a6e,0x7a5b46][i%3]:[0x6b5f51,0x7c6c59][i%2],1.96,.06,[1.7,1.2,1.75,.8][i],i*2-3,3.55,-2.95+[1.7,1.2,1.75,.8][i]/2,3+wobble(i,2),0,wobble(i,1.5))),
    repeat(9,i=>["rockS",[0x807d74,0x6f6d66,wall[1]][i%3],[.36,.2,.3],[wobble(i,3.4),.14,i%2?-2.5+wobble(i+3,.2):2.5+wobble(i,.2)],[0,i*55,0],"stone"]));
  if(kind==="lab") {
    add(steel(0xaaa99c,1.3,1.3,.08,0,2.15,-2.82),steel(amber,.92,.2,.1,0,2.15,-2.79),steel(amber,.2,.92,.1,0,2.15,-2.79),
      pipe(iron,.16,7,-3,3.5,-2),repeat(5,i=>steel(iron,.7-.09*i,.05,.05,-3,2+i,-2,0,45*(i%2))),["ball",0x8d8f88,[1.9,.6,1.9],[-3,6.4,-2],[28,0,0],"metal"],
      steel(0x6d7370,1.1,1.75,.6,2.6,.97,-2.4),repeat(4,i=>plainBox(i%2?0xd9782c:0x3f5b56,.18,.09,.04,2.25+i*.22,1.45-.2*(i%2),-2.08)),steel(0x7d8280,1.8,.08,.8,-.6,1,-2.35),
      sides.map(s=>steel(iron,.08,.95,.7,-.6+s*.8,.55,-2.35)),pipe(0x8a5630,.6,.95,-3.3,.55,.6),pipe(0x565c41,.6,.95,-3.25,.55,1.35));
    siteLights.lab=[0,2.9,-2.4];
  }
  if(kind==="store") add(repeat(11,i=>canvas(i%2?0xa9a28c:0x7a4438,.7,.05,1.62,i*.7-3.5,3.05-wobble(i,.03),-2.05,16)),timber(0x5d6a5a,4.4,.8,.1,0,3.95,-2.75,-4),timber(cream,3.9,.12,.12,0,3.95,-2.69,-4),
    sides.map(s=>[timber(0x6d5c4a,.9,1.7,.5,s*3.2,.95,-1.6+.9*(s>0)),repeat(3,i=>timber(pale,.95,.05,.55,s*3.2,.5+i*.55,-1.6+.9*(s>0))),repeat(5,i=>steel([0x7a4438,0x5c6649,0x8f7a4a][i%3],.17,.22,.17,s*3.2-.32+i*.16,.64+.55*(i%3),-1.5+.9*(s>0)))]),
    timber(old,1.7,.95,.62,2.4,.55,1.6,0,0,0),timber(pale,1.8,.07,.72,2.4,1.05,1.6));
  if(kind==="garage") add(repeat(4,i=>["tube",0x272624,[1.02,.3,1.02],[-2.9+wobble(i,.05),.26+i*.3,-2.1],[wobble(i,2),i*30,0],"plain"]),
    pipe(0x8a5630,.62,.95,3.3,.57,-1.9),pipe(0x59605f,.62,.95,3.25,.57,-1.15),pipe(0x7a4438,.62,.95,3.32,.42,.1,0,30,90),
    steel(0x7a4438,.95,.85,.5,-.2,.52,-2.5),repeat(3,i=>steel(dark,.85,.03,.04,-.2,.3+i*.24,-2.24)),steel(0x7d8280,1.6,.06,.05,1.4,1.1,-2.7),repeat(5,i=>steel(0x9aa09c,.05,.4,.04,.75+i*.32,1.5,-2.68,0,0,wobble(i,8))),
    timber(old,2.3,.6,.12,0,3.98,-2.8,0,0,-3));
  if(kind==="warehouse") add(repeat(3,i=>timber(old,6.6,.12,.85,0,.5+i*.95,-2.4)),repeat(4,i=>steel(iron,.1,3.1,.8,i*2.1-3.15,1.6,-2.4)),
    repeat(9,i=>timber([0x7d6b57,pale,0x6d5c4a][i%3],.72,.55,.6,(i%5)*1.3-2.6+wobble(i,.12),.85+Math.floor(i/5)*.95,-2.4,0,wobble(i,8))),
    canvas(army,1.5,.55,.75,1.9,2.68,-2.4,0,4),timber(old,1.25,.14,1.2,3,.18,1.7),repeat(3,i=>canvas(0x8c8158,.95,.24,.62,3,.36+i*.22,1.7,0,wobble(i,14))));
  if(kind==="cabin") add(masonry(0x77746a,1.5,1.35,.75,-2.6,.75,-2.6),plainBox(0x171412,.85,.7,.5,-2.6,.6,-2.35),masonry(0x84806f,.95,3.6,.6,-2.6,2.9,-2.75),repeat(7,i=>["rockS",[0x8a8679,0x6d6b64][i%2],[.5,.34,.4],[-2.6+wobble(i,.32),1.5+i*.42,-2.42],[0,i*70,0],"stone"]),
    timber(old,1.9,.09,.95,1.9,.88,-1.9),sides.map(s=>timber(beam,.12,.8,.8,1.9+s*.8,.45,-1.9)),timber(pale,.5,.07,.5,.6,.5,-1.7,0,20,4));
  siteLights[kind] ||= [kind==="garage"?1:-.8,3.05,-2.35];
  add(steel(dark,.3,.18,.3,siteLights[kind][0],siteLights[kind][1]+.14,siteLights[kind][2]));
  return parts;
}
for(const [,kind,,,,place] of SITES) if(!place) MODELS[kind] ||= landmark(kind);      // the rest is in settlements.js
