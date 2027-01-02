// The house you defend and the old places on the map. Each one becomes a single mesh.
// Walls stand exactly where homeWall and siteWall in world.js say they are.

const WINDOWS=[];                        // where the house glows at night
function windowFrame(x,y,z,{boarded=false,face=1,lit=null}={}) {
  // Lamplight behind the glass: brighter at the top, with a dark curtain at each side.
  if(lit) lit.push(...[[0xb0764a,.32,.56],[0x945a36,-.1,.28],[0x744228,-.42,.36]].map(([c,up,h])=>plainBox(c,.8,h,.02,x,y+up,z+face*.125)),...sides.map(s=>plainBox(0x43241a,.17,1.2,.02,x+s*.48,y,z+face*.125)));
  return [
    timber(beam,1.5,1.66,.16,x,y,z), plainBox(0x26302f,1.22,1.36,.2,x,y,z),
    timber(pale,.06,1.36,.27,x,y,z),timber(pale,1.24,.06,.27,x,y,z),
    ...sides.map(s=>timber(pale,.13,1.62,.24,x+s*.68,y,z)),timber(pale,1.62,.14,.26,x,y+.78,z),timber(old,1.7,.1,.42,x,y-.82,z),
    ...(boarded?repeat(3,i=>timber([old,0x6d5c4a,pale][i],1.72,.24,.07,x+wobble(i,.06),y-.45+i*.45,z+face*.17,0,0,wobble(i+2,9))):
      sides.map(s=>timber(0x4e5a4c,.34,1.5,.09,x+s*.96,y-(s>0?.03:0),z+face*.05,0,0,s>0?2.5:0))),
  ];
}
// Lapped boards, a little uneven, with a few newer ones nailed over the holes.
function boards(n,make,fixed) {
  return repeat(n,i=>make(i,(fixed?[0x9c8769,0xa28e70,0x978163,0x9f8a6c,0xa69276]:[0x7c6c59,0x857562,0x716250,0x8d7d68,0x6b5f51])[(i*3+(i>>2))%5]));
}
// Your cabin comes apart: the wall that faces the camera goes away while you are inside.
// fixed: after the first step, without the holes, patches and boards on the windows. The later steps are in cabinlook.js.
const homeParts=fixed=>{
const parts={}, houseSide=s=>[
    ...boards(12,(i,c)=>timber(c,.13,.27,9.9,s*2.9,.42+i*.25,-2,0,0,-s*4),fixed),
    ...repeat(6,i=>timber(beam,.24,3.15,.18,s*2.86,1.74,2.8-i*1.93)),
    ...(fixed?[]:[timber(0x6d5c4a,.06,.32,1.7,s*2.99,1.15,-3.6,3),timber(pale,.06,.3,1.3,s*2.99,2.25,.4,-4),timber(old,.06,.28,1.1,s*2.99,.75,1.5,6)]),
    ...repeat(9,i=>masonry([0x7d7a70,0x6d6b64,0x8a8679][i%3],.3,.42+wobble(i,.06),.98,s*3.02,.14,2.35-i*1.1,0,wobble(i,2))),
];
parts.houseBack=[
  ...boards(12,(i,c)=>timber(c,5.9,.27,.13,0,.42+i*.25,-6.86,-4),fixed),
  timber(beam,.2,3.2,.24,-2.92,1.76,-6.88),timber(beam,.2,3.2,.24,2.92,1.76,-6.88),
  ...sides.flatMap(s=>windowFrame(s*1.48,1.93,-6.7,{face:-1,boarded:!fixed && s<0})),
];
parts.houseLeft=[
  ...houseSide(-1),                      // firewood outside
  ...repeat(17,i=>["tube",[0x7a6750,0x6b5945,0x8b775c][i%3],[.25,.34,.25],[-3.17,.17+.22*Math.floor(i/6),-4.6+(i%6)*.26+(Math.floor(i/6)%2)*.12],[0,0,90],"wood"]),
];
parts.houseRight=[
  ...houseSide(1),                       // a meter box and cable outside
  steel(0x59605f,.16,.62,.46,3.03,1.75,1.5),steel(amber,.02,.14,.14,3.12,1.86,1.5),pipe(dark,.05,1.5,3.04,2.75,1.5),pipe(dark,.05,1.2,3.04,.85,1.62),
];
parts.facade=[
  ...sides.flatMap(s=>[
    ...boards(12,(i,c)=>timber(c,2.02,.27,.13,s*1.95,.42+i*.25,2.86,4),fixed),
    ...repeat(4,i=>masonry([0x7d7a70,0x8a8679,0x6d6b64][i%3],.5,.44+wobble(i,.05),.3,s*(1.2+i*.52),.14,2.98,0,wobble(i,2))),
    ...windowFrame(s*1.95,1.88,2.95,{boarded:!fixed && s>0,lit:fixed?null:WINDOWS}),
    timber(beam,.18,3.14,.26,s*.99,1.77,2.9),
    timber(beam,.22,3.12,.28,s*2.9,1.76,2.9),
    timber(beam,.17,2.86,.17,s*1.32,1.53,4.3,0,0,s*.8),
    timber(beam,.12,1.05,.12,s*1.32,2.6,3.95,-46),
  ]),
  timber(beam,2.05,.5,.24,0,3.02,2.86),
  // The doorway: posts close to the leaf, boards beside and above it.
  ...sides.flatMap(s=>[timber(beam,.12,2.12,.24,s*.62,1.33,2.88),...repeat(9,i=>timber([old,pale][i%2],.3,.27,.13,s*.8,.42+i*.25,2.87))]),timber(beam,1.36,.13,.24,0,2.4,2.88),...repeat(2,i=>timber([pale,old][i],1.9,.18,.13,0,2.55+i*.17,2.87)),
  timber(beam,2.95,.15,.15,0,2.9,4.3),
  ...repeat(3,i=>tin(fixed?[0x5a655f,0x606b64,0x56615c][i]:[0x6b706b,0x7f7a6e,0x74604f][i],1.02,.05,1.9,i*1-1,3.14+.012*i,3.62,11,0,wobble(i,1))),
  ...repeat(4,i=>timber([old,pale,0x786450][i%3],2.76,.09,.33,0,.24-i*.012,3.06+i*.35)),
  timber(0x6d5c4a,1.9,.12,.36,0,.08,4.62),
  // A kerosene lamp on a hook, sandbags by the steps.
  steel(dark,.05,.05,.5,.0,2.86,3.1),
  ...(fixed?[timber(0x6f5b45,1.5,.26,.3,-1.95,.98,3.24),...repeat(6,i=>["ball",[0x5a6b3c,0x8a4a34,0x66783c][i%3],[.26,.26,.26],[-2.5+i*.22,1.16,3.24],[0,i*40,0],"cloth"])]:[]),...repeat(fixed?0:5,i=>["ball",[0x94875f,0x8a7d58,0x9c906c][i%3],[.7,.3,.42],[i<3?-1.95+i*.02:-1.9,.14+(i%3)*.2,3.3+(i<3?0:.36)+wobble(i,.03)],[0,wobble(i,8),0],"cloth"]),
  steel(0x59605f,.4,.26,.12,1.5,2.95,3.0),steel(amber,.3,.05,.13,1.5,2.95,3.01),
];
// Rusted sheets that overlap, some replaced, one patched with a tarp.
parts.houseRoof=[
  ...sides.flatMap(s=>[
    timber(0x453a30,3.96,.12,10.7,s*1.73,4.1,-2,0,0,-s*29),
    ...repeat(12,i=>repeat(2,j=>{
      const down=j?.98:-.98, x=s*(1.76+down*Math.cos(.506)), y=4.24-down*Math.sin(.506)-j*.03;
      const c=(fixed?[0x5a655f,0x606b64,0x56615c,0x5d6862,0x646f68,0x586360]:[0x5d6462,0x686b65,0x555d5e,0x73695c,0x616763,0x7a5b46])[(i*5+j*3+(s>0?2:0))%6];
      return tin(c,2.08,.045,.96,x,y+.014*(i%2),i*.91-7,0,wobble(i+j*5,.7),-s*29+wobble(i*3+j,.6));
    })).flat(),
    timber(beam,.12,.24,10.9,s*3.52,3.2,-2),
    steel(0x5b6160,.16,.13,10.95,s*3.64,3.23,-2),pipe(0x5b6160,.1,2.9,s*3.42,1.75,3.22),
    ...repeat(8,i=>timber(fixed?(i%2?0x9c8769:0xa28e70):i%2?0x7c6c59:0x857562,5.9-i*.72,.23,.13,0,3.32+i*.215,-2+s*4.86,s*4)),
    timber(beam,3.98,.24,.13,s*1.75,4.1,3.42,0,0,-s*29),timber(beam,3.98,.24,.13,s*1.75,4.1,-7.42,0,0,-s*29),
  ]),
  ...(fixed?[]:[canvas(0x4d5a49,1.9,.05,2.5,1.72,4.36,.7,0,3,-29),...repeat(4,i=>timber(old,.12,.1,.5,i%2?2.5:.98,i%2?3.98:4.82,i<2?-.35:1.75,0,0,-29))]),
  steel(0x565c5b,.5,.07,10.95,0,5.13,-2),...sides.map(s=>steel(0x656a67,.34,.05,10.95,s*.17,5.1,-2,0,0,-s*29)),
  bricks(0x7d5140,.78,2.9,.92,2,4.9,-3.3),cement(0x6f6d66,1,.16,1.14,2,6.4,-3.3),pipe(0x5b4a40,.34,.4,1.85,6.65,-3.3),pipe(0x5b4a40,.28,.3,2.18,6.6,-3.2),
  steel(iron,.07,2.7,.07,-1.65,5.62,-1),
  ...repeat(5,i=>steel(0x6a706e,1.5-i*.21,.045,.05,-1.65,6.85-i*.26,-1,0,20)),steel(0x6a706e,.05,.05,1.1,-1.65,6.3,-1,0,20),steel(amber,.12,.12,.12,-1.65,7,-1),
  timber(beam,1.12,.62,.16,0,3.94,3.0),
  ...repeat(4,i=>timber(old,1,.09,.17,0,3.73+i*.14,3.05,28)),
];
return parts;
};
Object.assign(MODELS,homeParts(false));
for (const [name,parts] of Object.entries(homeParts(true))) MODELS[name+"1"]=parts;
MODELS.house=[
  masonry(0x66645c,6.02,.5,10.02,0,-.06,-2),
  ...repeat(24,i=>timber([0x86705a,0x786450,0x6d5a48][i%3],5.7,.09,.405,0,.23,2.77-i*.415)),
];
// Cot, quilt, pillow, radio table, storage trunk and a woven runner.
MODELS.homeStuff=[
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
const OLD_DOOR=[
  timber(0x3b4a40,1.8,2.54,.12,.9,1.51,0),
  ...repeat(5,i=>timber([0x4a5b4e,0x435346,0x51614f][i%3],.345,2.48,.17,.18+i*.36,1.51,0)),
  plainBox(0x1d2626,1.05,.62,.2,.9,2.12,0),timber(0x3b4a40,1.12,.07,.23,.9,2.12,0),timber(0x3b4a40,.07,.66,.23,.9,2.12,0),
  ...[.6,1.55].map(y=>steel(iron,1.76,.13,.2,.9,y,0)),steel(rust,.55,.4,.19,.45,.95,0,0,0,3),
  steel(0x8f7a4a,.1,.22,.3,1.62,1.3,0),
];
MODELS.bulb=[["ball",0xffd08a,[.2,.28,.2],[0,0,0],[0,0,0],"plain"]];
MODELS.homeGlow=WINDOWS;
MODELS.door=OLD_DOOR.map(([sh,c,size,[x,y,z],r,k])=>[sh,c,size,[x-.9,y-.24,z],r,k]);

// ---------- The old places ----------

const siteLights={};                     // where a lamp still burns at each kind of place
function landmark(kind) {
  const parts=[], add=(...more)=>{ for(const one of more) typeof one[0]==="string"?parts.push(one):add(...one); };
  if(kind==="camp") {
    add(repeat(5,i=>["rockD",0x716e64,[.5,.2,.5],[wobble(i,2.6),.02,wobble(i+4,2)],[0,i*40,0],"stone"]));
    // A ridge tent with a sagging fly, a fire ring, a log to sit on and supplies.
    add(sides.map(s=>canvas([0x5c6649,0x525b42][s>0?1:0],1.62,.05,3.5,-3.7+s*.56,.86,-.82,0,0,-s*56)),
      canvas(0x3a4030,.05,1.1,1.2,-3.7,.55,-2.5,0,90),pipe(old,.08,1.65,-3.7,.82,.95,0,0,0,"wood"),pipe(old,.08,1.65,-3.7,.82,-2.55,0,0,0,"wood"),
      pipe(old,.07,3.6,-3.7,1.6,-.8,90,0,0,"wood"),canvas(0x8a7c58,1.1,.12,2.4,-3.7,.1,-.9),
      ...sides.map(s=>sides.map(b=>pipe(0x9a8f74,.025,1.1,-3.7+s*1.42,.42,-.8+b*1.9,b*40,0,s*42,"cloth"))),
      repeat(9,i=>["rockS",[0x77746a,0x66645c][i%2],[.42,.34,.38],[1.7+Math.sin(i*.7)*.78,.1,1+Math.cos(i*.7)*.78],[0,i*40,0],"stone"]),
      plainBox(0x1d1a18,1,.06,1,1.7,.04,1),repeat(4,i=>timber(0x2e2722,.13,.13,.95,1.7,.16+i*.03,1,8,i*47)),
      ["tube",0x6b5b4b,[.42,1.9,.4],[3.05,.2,.1],[90,-18,0],"wood"],
      steel(army,.5,.42,.3,-2.2,.2,1.7,0,25),steel(army,.5,.42,.3,-2.45,.2,2.15,0,12),canvas(0x8c7857,.5,.3,.36,3,.15,1.8,0,30));
    // The mast that gave the relay its name, with a dish, its guy ropes and a cable to the radio on the table
    const mx=.1, mz=-4.1;
    add(sides.map(s=>sides.map(t=>steel(0x7d837d,.07,6.6,.07,mx+s*.26,3.3,mz+t*.26,-t*1.9,0,s*1.9))),repeat(8,i=>{ const w=.62-.05*i, y=.5+i*.8; return [steel(0x6a706e,w,.05,.05,mx,y,mz+w*.45),steel(0x6a706e,.05,.05,w,mx+w*.45,y,mz),steel(0x8a5a3c,w*1.3,.04,.04,mx,y+.4,mz+w*.42,0,0,i%2?42:-42)]; }),
      ["ball",0xa3a69c,[1.3,.34,1.3],[mx+.35,4.7,mz+.5],[64,20,0],"metal"],steel(0x59605f,.06,.06,.5,mx+.42,4.75,mz+.95),steel(0xc9682c,.16,.2,.16,mx,6.7,mz),...[[1.9,-1.1,-38,0],[-1.5,1.7,40,0]].map(([x,z])=>pipe(0x3a3f40,.02,.1,mx+x,.05,mz+z)),cement(0x77756c,1.0,.16,1.0,mx,.06,mz));
    const tx=4.0, tz=2.1;
    add(repeat(4,i=>timber([0x7d6b57,0x8a7a62][i%2],1.5,.04,.19,tx,.76,tz-.3+i*.2)),sides.map(s=>sides.map(t=>steel(0x59605f,.04,.78,.04,tx+s*.62,.38,tz+t*.26,0,0,s*12))),steel(army,.56,.32,.34,tx-.34,.94,tz-.08,0,8),plainBox(0x22282a,.2,.1,.02,tx-.4,1.0,tz+.1,0,8),steel(0xb9a06a,.05,.05,.03,tx-.18,.94,tz+.11),pipe(0x3a3f40,.02,.9,tx-.56,1.5,tz-.2),
      canvas(0xb5ab8a,.5,.01,.36,tx+.3,.79,tz+.05,0,-9),canvas(0x8a4a34,.1,.1,.1,tx+.62,.83,tz-.16),plainBox(0x2a2c2c,7.3,.03,.03,2.05,.045,-1.0,0,-58),
      canvas(0x4f5a45,.48,.05,.44,tx-.1,.44,tz+.85,0,10),canvas(0x4f5a45,.48,.46,.05,tx-.06,.72,tz+1.07,-12,10),sides.map(s=>steel(0x59605f,.04,.62,.04,tx-.1+s*.22,.28,tz+.86,0,10,s*24)));
    // Sandbags toward the woods, water, fuel and a lantern on the tent pole
    add(repeat(13,i=>{ const a=i<7?i*.3:.15+(i-7)*.3; return canvas([0x8c7f5f,0x7d7254,0x978a68][i%3],.62,.2,.34,-3.2-Math.sin(a)*1.5,i<7?.11:.3,1.9+Math.cos(a)*1.5,0,a*57.3+wobble(i,8),wobble(i,4)); }),
      steel(0x6f3a2e,.3,.44,.18,4.9,.24,.9,0,20),steel(0x4e5a3a,.3,.44,.18,4.62,.24,.62,0,-14),tube(0x5f7f8a,.3,.42,.3,-.5,.23,-2.4,"plain"),
      steel(0x3a3f40,.16,.04,.16,-3.7,1.42,1.06),plainBox(0xffc069,.1,.16,.1,-3.7,1.32,1.06),steel(0x3a3f40,.16,.04,.16,-3.7,1.22,1.06));
    siteLights.camp=[1.7,.5,1];
    return parts;
  }
  return parts;
}
