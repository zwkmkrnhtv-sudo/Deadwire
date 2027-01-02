// The cars that run again, and their wheels and extras, as lists of parts. A car looks along +z, its middle over 0.
// Wheels are their own models, so that they can turn and steer. How they move is in vehicleart.js.

const CAR_PAINT=[0x5e2b23,0x46595a,0x7f7d6e];         // pickup, wagon, van
const carSeam=(w,h,d,...at)=>["box",SEAM,[w,h,d],at,[0,0,0],"plain"];
const darkPane=(w,h,x,y,z,rx=0,ry=0,rz=0,c=0x263234)=>["box",c,[w,h,.02],[x,y,z],[rx,ry,rz],"plain"];
// Old paint that somebody still cares for: faded on top, dusty below, rust only where stones hit it.
const keptPaint=(c,rust=.22)=>(p,n)=>{
  const low=step01(.95,.35,p.y), chip=step01(.84-rust*.4,1.0-rust*.4,noisy(p.x*.8,p.y*.9,p.z*.7,9)*.55+noisy(p.x*3,p.y*3,p.z*3,9)*.45);
  return blend(blend(blend(shade(c,.84+.26*noisy(p.x*.5,p.y,p.z*.5,3)),shade(0xb0a690),.14*Math.max(0,n?.y||0)),shade(0x6b5a43,.8+.4*noisy(p.x,p.y*.5,p.z,6)),low*.55),shade(0x5a3722,.7+.6*noisy(p.x,p.y,p.z,20)),chip*.85);
};
const FENDER=(z,w,low,high,cut=.1)=>{ const half=[[w-.1,low],[w-.02,low+.06],[w,low+(high-low)*.55],[w-.03,high-cut],[w-cut-.03,high],[.3,high+.015]]; return [...half,...half.slice().reverse().map(([x,y])=>[-x,y])].map(([x,y])=>[x,y,z]); };
const headlamp=(x,y,z)=>[part(lathe([[0,.001],[.02,.115],[.045,.12],[.05,.1],[.02,.095],[.015,.001]],{n:18,sharp:40,fine:2}),0x8b9193,"metal",[x,y,z],[90,0,0]),part(lathe([[0,.095],[.018,.07],[.026,.001]],{n:16,sharp:70,fine:2}),0xd8d4c0,"plain",[x,y,z+.02],[90,0,0])];

// The farm pickup: a long hood, a small cab and an open bed.
function pickupParts(c) {
  const paint=keptPaint(c,.2), trim=0x7c8283, low=.46, roof=1.83, belt=1.16;
  const nose=skin([FENDER(.92,.93,low,1.19),FENDER(1.35,.95,low,1.18),FENDER(2.0,.95,low+.02,1.13),FENDER(2.38,.92,low+.05,1.07),FENDER(2.5,.86,low+.1,.99)],{sharp:34,fine:1,grain:2,paint});
  const cabRing=(z,foot,top,w,pinch)=>{ const half=[[w,foot],[w+.02,foot+(top-foot)*.3],[w-pinch*.35,foot+(top-foot)*.62],[w-pinch,top-.06],[w-pinch-.09,top]]; return [...half,...half.slice().reverse().map(([x,y])=>[-x,y])].map(([x,y])=>[x,y,z]); };
  const lower=skin([cabRing(-.52,low,belt,.93,.02),cabRing(.2,low,belt+.01,.945,.02),cabRing(.96,low,belt+.02,.94,.02)],{sharp:30,fine:1,grain:2,paint});
  const top=skin([cabRing(-.5,belt-.03,roof-.07,.86,.13),cabRing(-.38,belt-.03,roof,.88,.13),cabRing(.25,belt-.03,roof+.01,.89,.13),cabRing(.44,belt-.03,roof-.03,.89,.14),cabRing(1.0,belt-.04,belt+.02,.89,.06)],{sharp:28,fine:1,grain:2,paint});
  const lean=Math.atan2(.56,roof-belt-.03)*57.3, glassY=(roof+belt)/2, bedSide=(s,w=.07)=>part(skin([-2.5,-1.9,-1.2,-.56].map(z=>[[0,low+.06],[w,low+.1],[w+.02,.86],[w,1.06],[w+.02,1.1],[-.02,1.1],[-.02,1.04],[0,1.02]].map(([x,y])=>[s*(.87+x),y,z])),{sharp:32,fine:1,grain:2,paint}),0xffffff,"metal");
  return [part(nose,0xffffff,"metal"),part(lower,0xffffff,"metal"),part(top,0xffffff,"metal"),
    // Windshield and the small window behind the seats
    darkPane(1.5,.66,0,glassY-.01,.735,-lean,0,0,SEAM),darkPane(1.42,.59,0,glassY,.745,-lean),...[-.38,.28].map(x=>["box",0x141514,[.02,.42,.02],[x,glassY-.1,.86],[-lean,0,x*55],"plain"]),
    darkPane(1.18,.42,0,glassY+.03,-.455,8,0,0,SEAM),darkPane(1.1,.35,0,glassY+.03,-.465,8),
    // The bed: floor, sides, tailgate, ribs, and the arches over the wheels
    steel(0x4c4741,1.74,.05,1.98,0,.66,-1.52),...repeat(7,i=>steel(0x5d5850,.06,.02,1.94,-.72+i*.24,.69,-1.52)),bedSide(1),bedSide(-1),steel(c,1.74,.46,.06,0,.86,-.55),
    part(skin([.56,.62,1.04,1.09].map((y,i)=>[[-.86,-2.56-.02*(i%3?1:0)],[.86,-2.56-.02*(i%3?1:0)],[.86,-2.49],[-.86,-2.49]].map(([x,z])=>[x,y,z])),{sharp:30,fine:1,paint}),0xffffff,"metal"),steel(0x8a8f8f,.3,.04,.03,0,.98,-2.59),
    ...sides.flatMap(s=>[steel(0x3d3a35,.2,.24,.86,s*.78,.8,-1.5),
      // side windows, door seams, handles, steps, mirrors
      ["box",CAR_GLASS,[.02,.5,.72],[s*.838,glassY+.01,.06],[0,0,s*10],"plain"],["box",CAR_GLASS,[.02,.34,.3],[s*.845,glassY-.06,.56],[0,0,s*10],"plain"],["box",SEAM,[.03,.58,.03],[s*.842,glassY,.405],[0,0,s*10],"plain"],
      carSeam(.014,.68,.014,s*.958,.82,.84),carSeam(.014,.68,.014,s*.95,.82,-.42),carSeam(.014,.014,1.26,s*.95,.49,.21),steel(trim,.03,.03,.17,s*.965,1.02,-.28),steel(trim,.03,.03,1.35,s*.968,.78,.24),
      steel(0x2f3231,.18,.05,1.25,s*.98,.42,.2),pipe(0x2c2f2e,.03,.22,s*1.0,1.24,.82,0,0,s*70),["box",0x2c2f2e,[.16,.24,.07],[s*1.12,1.3,.82],[0,s*10,0],"plain"],["box",0x59666a,[.13,.2,.02],[s*1.12,1.3,.785],[0,s*10,0],"metal"],
      // black arches, headlamps, turn lamps, tail lamps
      ["tube",0x0e0e0d,[1.0,.03,1.0],[s*.948,.46,1.5],[0,0,90],"plain"],["tube",0x0e0e0d,[1.0,.03,1.0],[s*.94,.46,-1.5],[0,0,90],"plain"],
      ...headlamp(s*.66,.9,2.46),["box",0x9a6a28,[.15,.07,.05],[s*.68,.72,2.48],[0,0,0],"plain"],["box",0x6d1d18,[.12,.26,.05],[s*.82,.86,-2.56],[0,0,0],"plain"],["box",0xa9a292,[.12,.08,.052],[s*.82,.7,-2.56],[0,0,0],"plain"]]),
    ["box",0x131413,[1.02,.3,.05],[0,.9,2.47],[0,0,0],"plain"],...repeat(5,i=>steel(trim,1.0,.018,.03,0,.79+i*.055,2.5)),steel(trim,1.08,.035,.06,0,1.06,2.48),
    steel(0x777d7d,1.84,.16,.12,0,.55,2.56),steel(0x6b7171,1.78,.14,.12,0,.5,-2.64),["box",0xa9a695,[.46,.11,.015],[0,.56,2.63],[0,0,0],"plain"],["box",0xa9a695,[.44,.11,.015],[.4,.6,-2.71],[0,0,0],"plain"],
    carSeam(1.5,.01,.016,0,1.198,1.02),...sides.map(s=>["box",SEAM,[.014,.012,1.3],[s*.7,1.165,1.7],[3,s*2,0],"plain"]),
    steel(0x2b2a27,.7,.16,3.6,0,.42,0),pipe(0x3f3934,.06,.5,-.6,.36,-2.5,90),pipe(0x8a8f8f,.025,.5,.7,1.38,1.0,-14)];
}
// The station wagon: the town car with its roof drawn out to the back.
function wagonParts(c) {
  const L=2.3, all=repainted(carParts(c,{rust:.12,long:L}).slice(0,-8),[0,c,.04],[1,c,.04]), roof=1.42, paint=keptPaint(c,.04), sit=all[0];
  const rear=skin([cabinRing(-L*.95,0,.9),cabinRing(-L*.885,0,roof-.06),cabinRing(-L*.84,0,roof),cabinRing(-L*.3,0,roof),cabinRing(0,0,roof-.01)],{sharp:28,fine:1,grain:2,paint});
  return [sit,...all.slice(1,4),...all.slice(6),part(rear,0xffffff,"metal"),darkPane(1.18,.42,0,1.15,-L*.925,15,0,0,SEAM),darkPane(1.1,.36,0,1.15,-L*.93,15),
    ...sides.flatMap(s=>[["box",CAR_GLASS,[.02,.45,L*.3],[s*.718,1.12,-L*.68],[0,0,s*18],"plain"],pipe(0x8a8f8f,.03,2.1,s*.5,roof+.07,-L*.38,90),...[-.1,-.4,-.72].map(z=>steel(0x6c7272,.03,.08,.05,s*.5,roof+.03,L*z)),
      ["box",0x6b4a2c,[.012,.16,L*1.1],[s*.884,.52,-L*.08],[0,0,0],"wood"]])];
}
// The same paint for the cars that were only wrecks before.
const repainted=(parts,...list)=>{ list.forEach(([i,c,rust])=>{ SHAPES[parts[i][0]].made.paint=keptPaint(c,rust); }); return parts; };
const MODELS_CARS={ runPickup:pickupParts(CAR_PAINT[0]), runWagon:wagonParts(CAR_PAINT[1]), runVan:repainted(vanParts(CAR_PAINT[2],0x6c7466).slice(0,-8),[0,CAR_PAINT[2],.08],[1,0x5f6a5e,.08]) };
const bigTyre=lathe([[-.05,.24],[-.13,.25],[-.125,.33],[-.105,.375],[-.06,.392],[.06,.392],[.105,.375],[.125,.33],[.13,.25],[.05,.24]],{n:24,sharp:36,fine:2});
const bigRim=lathe([[.0,.001],[.045,.05],[.05,.1],[.02,.12],[.025,.2],[.075,.235],[.095,.262],[.0,.262],[-.1,.25]],{n:20,sharp:38,fine:2});
const wheelRim=[part(bigRim,0x8d918c,"plain",[.045,0,0],[0,0,-90]),...repeat(5,i=>{ const a=i*1.2566; return ["tube",0x3a3d3d,[.028,.03,.028],[.1,Math.cos(a)*.085,Math.sin(a)*.085],[0,0,90],"metal"]; }),...repeat(6,i=>{ const a=i*1.0472+.3; return ["tube",0x161615,[.05,.012,.05],[.078,Math.cos(a)*.16,Math.sin(a)*.16],[0,0,90],"plain"]; })];
Object.assign(MODELS,MODELS_CARS,{
  carWheel:[part(bigTyre,0x24211f,"cloth",[0,0,0],[0,0,90]),...repeat(22,i=>{ const a=i*.2856; return ["box",0x1b1918,[.2,.022,.05],[0,Math.cos(a)*.392,Math.sin(a)*.392],[a*57.3,i%2?9:-9,0],"cloth"]; }),...wheelRim],
  carHub:[...wheelRim], carBlocks:[...repeat(4,i=>["box",[0x8d5a44,0x7d5140,0x96654e,0x84584a][i],[.24,.075,.46],[(i%2)*.03-.015,.038+i*.077,0],[0,i%2?88:4,0],"stone"])],
  // what you put on
  bullbar:[...[.52,.78,1.02].map(y=>pipe(0x3c4142,.06,1.5-(y>1?.3:0),0,y,.06,0,0,90)),...sides.flatMap(s=>[pipe(0x3c4142,.065,.62,s*.42,.76,.06),pipe(0x3c4142,.05,.56,s*.74,.72,.02,12,0,s*-10),steel(0x33383a,.06,.1,.3,s*.42,.5,-.1)])],
  plates:[...sides.flatMap(s=>[steel(0x5b5d58,.03,.5,1.15,s*.99,.84,.24,0,0,s*-2),steel(0x676458,.03,.42,.8,s*1.0,.86,-.72,0,0,s*-2),...[[.7,1.02],[.7,.66],[-.2,1.02],[-.2,.66],[-.5,1.0],[-1.02,1.0]].map(([z,y])=>["tube",0x8c8f8a,[.045,.03,.045],[s*1.012,y,z],[0,0,90],"metal"])]),...repeat(3,i=>steel(0x565953,1.1,.07,.02,0,.0,0)).slice(0,0)],
  plateFront:[...repeat(4,i=>steel(0x565953,1.3,.085,.025,0,-.18+i*.12,0,-16)),...sides.map(s=>steel(0x484c49,.05,.5,.04,s*.6,0,.01,0))],
  rack:[...[-.55,-.18,.18,.55].map(x=>pipe(0x2f3434,.03,1.5,x,.1,0,90)),...[-.72,-.24,.24,.72].map(z=>pipe(0x2f3434,.035,1.28,0,.09,z,0,0,90)),...sides.flatMap(s=>[pipe(0x2f3434,.03,1.5,s*.63,.22,0,90),...[-.72,0,.72].map(z=>steel(0x2f3434,.03,.22,.03,s*.63,.11,z))])],
  rackLoad:[["box",0x5d5a3f,[.56,.2,.5],[-.25,.21,.35],[0,8,0],"cloth"],["box",0x4a5358,[.42,.26,.34],[.3,.24,.4],[0,-12,0],"cloth"],pipe(0x6c4a33,.16,.9,0,.2,-.35,0,0,90),...[-.3,.28].map(x=>["box",0x2a2724,[.03,.02,.34],[x,.295,-.35],[0,0,0],"cloth"])],
  beams:[steel(0x26292a,1.1,.06,.06,0,.06,0),...[-.42,-.14,.14,.42].flatMap(x=>[part(lathe([[0,.05],[.03,.095],[.07,.1],[.075,.085],[.05,.08],[.045,.001]],{n:14,sharp:40,fine:2}),0x2d3031,"metal",[x,.17,-.01],[90,0,0]),["tube",0xd9d5c4,[.15,.01,.15],[x,.17,.052],[90,0,0],"plain"]])],
  beamsLit:[-.42,-.14,.14,.42].map(x=>["ball",0xfff0cf,[.15,.15,.05],[x,.17,.065],[0,0,0],"glow"]),
  // The bolt thrower: a post on the bed, and on top a rail with two springs, a drum of bolts, a plate to stand behind and two handles.
  throwerBase:[steel(0x3a3f3e,.62,.05,.62,0,.025,0),pipe(0x474d4c,.13,.72,0,.38,0),...[0,90,180,270].map(r=>["box",0x3a3f3e,[.05,.34,.3],[Math.sin(r/57.3)*.16,.17,Math.cos(r/57.3)*.16],[-28,r,0],"metal"]),pipe(0x6c7270,.24,.07,0,.75,0)],
  throwerTop:[steel(0x454b49,.13,.13,1.25,0,.1,.18),steel(0x2f3433,.05,.05,1.4,0,.19,.24),part(lathe([[-.07,.05],[-.07,.17],[.07,.17],[.07,.05]],{n:18,sharp:40,fine:2}),0x59514a,"metal",[0,.3,-.06],[0,0,90]),
    ...sides.flatMap(s=>[["box",0x3d4243,[.52,.06,.045],[s*.28,.14,.62],[0,s*24,0],"metal"],["box",0x565c5b,[.3,.065,.03],[s*.2,.14,.645],[0,s*24,0],"metal"],pipe(0x8b8f8a,.05,.34,s*.24,.1,.3,90,s*-20,0),pipe(0x9aa09c,.012,.66,s*.27,.15,.3,90,s*48,0),pipe(0x2a2c2b,.04,.3,s*.14,.02,-.46,-50),steel(0x5f645f,.3,.5,.03,s*.27,.22,.02,0,s*14,0)]),
    steel(0x5a5f5a,.26,.12,.03,0,.44,.03),["cone",0xa9aeab,[.05,.14,.05],[0,.19,.98],[90,0,0],"metal"]],
  lampLit:[["ball",0xfff0cf,[.19,.19,.07],[0,0,0],[0,0,0],"glow"]], tailLit:[["box",0xb02a1c,[.13,.2,.04],[0,0,0],[0,0,0],"glow"]],
  // things to carry
  tyre:[part(bigTyre,0x24211f,"cloth",[0,.13,0],[0,0,0]),...repeat(22,i=>{ const a=i*.2856; return ["box",0x1b1918,[.05,.2,.022],[Math.sin(a)*.392,.13,Math.cos(a)*.392],[0,a*57.3,i%2?9:-9],"cloth"]; })],
  carbattery:[["box",0x26282a,[.34,.2,.19],[0,.1,0],[0,0,0],"plain"],["box",0x33363a,[.35,.03,.2],[0,.212,0],[0,0,0],"plain"],["box",0xb9a23a,[.2,.1,.004],[0,.1,.097],[0,0,0],"plain"],["tube",0x9a3326,[.045,.03,.045],[.12,.24,-.05],[0,0,0],"plain"],["tube",0x9aa09e,[.03,.05,.03],[.12,.25,-.05],[0,0,0],"metal"],["tube",0x9aa09e,[.03,.05,.03],[-.12,.25,-.05],[0,0,0],"metal"],pipe(0x1a1a1a,.018,.2,0,.25,.05,0,0,90)],
  petrol:[["box",0x8f2f22,[.3,.38,.15],[0,.19,0],[0,0,0],"metal"],...[18,-18].map(r=>["box",0x7c281d,[.3,.025,.008],[0,.19,.078],[0,0,r*2.6],"metal"]),pipe(0x7c281d,.025,.2,0,.44,0,0,0,90),...[-.1,.1].map(x=>["box",0x7c281d,[.025,.06,.03],[x,.41,0],[0,0,0],"metal"]),pipe(0x8b9193,.05,.05,.11,.4,.0,0,0,-24)]
});
