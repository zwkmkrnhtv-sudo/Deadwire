// Left-behind cars: a shell with a waist and round shoulders, glass set into it, wheel arches, lamps and seams.
// A car looks along +z and is about 4.3 metres long. Settlements.js and streets.js paint and park them.

const CAR_GLASS=0x1d2627, SEAM=0x1a1a18;
const carTyre=lathe([[-.115,.24],[-.108,.31],[-.085,.335],[.085,.335],[.108,.31],[.115,.24]],{n:18,sharp:42,fine:2});
const carRim=lathe([[.02,.03],[.05,.075],[.052,.1],[.03,.17],[.035,.21],[.075,.235],[.07,.25],[.0,.25]],{n:14,sharp:40,fine:2});
// s is the side it is on. A flat one sits lower and spreads.
const wheel=(x,z,flatTyre=0)=>{ const s=x<0?-1:1, y=.335-flatTyre*.05;
  return [part(carTyre,0x211f1d,"cloth",[x,y,z],[0,0,90],[1-flatTyre*.13,1+flatTyre*.25,1]),part(carRim,0x82888a,"metal",[x+s*.06,y,z],[0,0,-90*s])]; };

// Half a cross-section: from the sill up over the shoulder to the middle. k makes the car narrower at its ends.
const carRing=(z,sill,belt,top,k)=>{
  const half=[[.74,sill],[.84,sill+.07],[.875,sill+(belt-sill)*.55],[.85,belt-.045],[.79,belt],[.5,top],[.2,top+.012]].map(([x,y])=>[x*k,y]);
  return [...half,...half.slice().reverse().map(([x,y])=>[-x,y])].map(([x,y])=>[x,y,z]);
};
const cabinRing=(z,foot,roof)=>{ const h=Math.max(.02,roof-.82), w=.79-h*.3, half=[[.79,.82],[w+.03,.82+h*.82],[w-.045,.82+h*.97],[w-.25,.82+h]]; void foot; return [...half,...half.slice().reverse().map(([x,y])=>[-x,y])].map(([x,y])=>[x,y,z]); };

function carParts(c,{rust=.45,burnt=false,long=2.1,bus=false}={}) {
  void bus;
  const L=long, glass=burnt?0x0e0d0c:CAR_GLASS, trim=burnt?0x2a2522:0x777d7e, seam=(w,h,d,...at)=>["box",SEAM,[w,h,d],at,[0,0,0],"plain"];
  const paint=(p,n)=>{ const old=step01(.78-rust*.5,1-rust*.45,noisy(p.x*.4,p.y*.5,p.z*.4,5)), low=step01(.52,.24,p.y)*(.4+.6*noisy(p.x,p.y,p.z*.6,4));
    return burnt?blend(shade(0x3a322c,.7+.6*noisy(p.x,p.y,p.z,4)),shade(0x171412),step01(.35,.7,noisy(p.x,p.y,p.z,7))):blend(blend(shade(c,.86+.24*noisy(p.x,p.y,p.z,3)),shade(0x4a3324,.7+.6*noisy(p.x,p.y,p.z,9)),Math.max(old*.55,low*.5)),shade(0x8d8a80),(n?.y||0)>.9?.1:0); };
  const body=skin([carRing(-L,.42,.66,.7,.84),carRing(-L+.07,.33,.79,.83,.94),carRing(-L*.62,.27,.84,.88,1),carRing(0,.25,.84,.86,1),carRing(L*.44,.25,.82,.86,1),carRing(L*.72,.27,.77,.815,.985),carRing(L-.1,.31,.69,.73,.93),carRing(L,.4,.6,.64,.84)],{sharp:33,fine:1,grain:2,paint});
  const roof=burnt?1.36:1.42, cabin=skin([cabinRing(-L*.74,0,.84),cabinRing(-L*.5,0,roof-.05),cabinRing(-L*.3,0,roof),cabinRing(L*.02,0,roof),cabinRing(L*.13,0,roof-.04),cabinRing(L*.47,0,.83)],{sharp:26,fine:1,grain:2,paint});
  const pane=(from,to,s,c=glass)=>{ const y0=.9, y1=roof-.1, lean=18; return ["box",c,[.02,(y1-y0)/Math.cos(lean/57.3),to-from],[s*(.795-(y1+y0-1.64)/2*.33),(y0+y1)/2,(from+to)/2],[0,0,s*lean],"plain"]; };
  const front=Math.atan2(L*.34,roof-.87)*57.3, back=Math.atan2(L*.24,roof-.89)*57.3, len=(a,b)=>Math.hypot(a,b);
  return [part(body,0xffffff,"metal"),part(cabin,0xffffff,"metal"),
    // The windshield and rear window are laid into the slopes, with a dark rubber edge.
    ["box",SEAM,[1.26,len(L*.34,roof-.87)*.86,.02],[0,(roof+.79)/2+.012,L*.3+.012],[-front,0,0],"plain"],["box",burnt?0x0c0b0a:0x2b383a,[1.18,len(L*.34,roof-.87)*.77,.02],[0,(roof+.79)/2+.02,L*.3+.016],[-front,0,0],"plain"],
    ["box",SEAM,[1.2,len(L*.24,roof-.89)*.84,.02],[0,(roof+.79)/2+.008,-L*.62-.008],[back,0,0],"plain"],["box",burnt?0x0c0b0a:0x2b383a,[1.12,len(L*.24,roof-.89)*.74,.02],[0,(roof+.79)/2+.016,-L*.62-.012],[back,0,0],"plain"],
    ...sides.flatMap(s=>[pane(-L*.49,-L*.2,s),pane(-L*.165,L*.13,s),
      seam(.012,.5,.014,s*.872,.56,L*.2),seam(.012,.5,.014,s*.876,.56,-L*.18),seam(.012,.5,.014,s*.874,.56,-L*.47),seam(.012,.012,L*.67,s*.868,.31,-L*.135),
      steel(trim,.03,.025,.15,s*.877,.7,-L*.11),steel(trim,.03,.025,.15,s*.877,.7,-L*.4),steel(trim,.02,.03,L*1.2,s*.881,.5,0),
      ["box",burnt?0x1c1a18:c,[.14,.1,.08],[s*.93,.93,L*.27],[0,s*12,0],"plain"],
      ...[L*.62,-L*.6].map(z=>["tube",0x0f0f0e,[.84,.02,.84],[s*.868,.37,z],[0,0,90],"plain"]),
      ["box",trim,[.36,.17,.04],[s*.53,.57,L-.005],[0,s*6,0],"metal"],["box",burnt?0x151413:0xc9c6b4,[.3,.12,.04],[s*.53,.57,L+.012],[0,s*6,0],"plain"],["box",0x8a5a22,[.1,.07,.04],[s*.7,.47,L-.015],[0,s*18,0],"plain"],
      ["box",burnt?0x151413:0x5c1714,[.34,.13,.04],[s*.54,.63,-L+.01],[0,-s*5,0],"plain"],["box",burnt?0x151413:0x9a968a,[.08,.13,.045],[s*.35,.63,-L+.008],[0,0,0],"plain"]]),
    ["box",0x141514,[.66,.15,.04],[0,.57,L+.002],[0,0,0],"plain"],...repeat(3,i=>steel(trim,.64,.012,.02,0,.52+i*.05,L+.025)),
    seam(1.3,.008,.014,0,.865,L*.46),...sides.map(s=>["box",SEAM,[.012,.012,L*.47],[s*.6,.826,L*.7],[6.2,s*3,0],"plain"]),seam(1.28,.01,.014,0,.872,-L*.75),
    steel(burnt?0x302a26:0x555b5b,1.62,.14,.13,0,.4,L+.035),steel(burnt?0x302a26:0x555b5b,1.62,.14,.13,0,.42,-L-.035),["box",0xa9a695,[.44,.11,.015],[0,.41,L+.108],[0,0,0],"plain"],["box",0xa9a695,[.44,.11,.015],[0,.43,-L-.108],[0,0,0],"plain"],
    pipe(0x3b3632,.05,.22,-.5,.27,-L-.04,90),
    ...sides.flatMap(s=>[...wheel(s*.79,L*.62,s>0?1:0),...wheel(s*.79,-L*.6,0)])];
}

// A van or an ambulance: a tall box behind a short nose. cab is the color of the front.
const VAN_RING=(z,w,low,high,cut=.12)=>{ const half=[[w-.06,low],[w,low+.08],[w+.015,(low+high)/2],[w-.02,high-cut],[w-cut,high]]; return [...half,...half.slice().reverse().map(([x,y])=>[-x,y])].map(([x,y])=>[x,y,z]); };
function vanParts(c,cab=c) {
  const box=skin([VAN_RING(-2.5,.92,.5,2.34),VAN_RING(-2.42,.97,.46,2.42),VAN_RING(-.9,.98,.46,2.45),VAN_RING(.72,.97,.46,2.42)],{sharp:30,fine:1,grain:2,paint:rusty(c,.22)});
  const nose=skin([VAN_RING(.7,.96,.42,2.36),VAN_RING(1.02,.95,.4,2.28,.16),VAN_RING(1.72,.93,.4,1.36,.1),VAN_RING(2.3,.9,.42,1.2,.1),VAN_RING(2.46,.82,.5,1.02,.1)],{sharp:30,fine:1,grain:2,paint:rusty(cab,.24)});
  const lean=Math.atan2(.7,.92)*57.3, black=(w,h,d,at,turn=[0,0,0],k=SEAM)=>["box",k,[w,h,d],at,turn,"plain"];
  return [part(box,0xffffff,"metal"),part(nose,0xffffff,"metal"),black(1.5,.98,.02,[0,1.83,1.385],[-lean,0,0]),black(1.4,.88,.02,[0,1.835,1.392],[-lean,0,0],0x2b383a),
    ...[-.42,.3].map(x=>["box",0x141514,[.02,.5,.02],[x,1.62,1.57],[-lean,0,x*50],"plain"]),
    ...sides.flatMap(s=>[black(.02,.56,.56,[s*.965,1.72,.92],[0,0,0],CAR_GLASS),black(.012,1.3,.014,[s*.985,1.1,.6]),black(.012,.8,.014,[s*.96,.86,1.3]),steel(0x59605f,.03,.04,.16,s*.97,1.2,.76),steel(0x59605f,.04,.07,2.9,s*.99,.66,-.95),
      ["box",cab,[.12,.28,.1],[s*1.07,1.62,1.34],[0,s*12,0],"plain"],["tube",0x0f0f0e,[.86,.02,.86],[s*.962,.4,1.62],[0,0,90],"plain"],["tube",0x0f0f0e,[.86,.02,.86],[s*.99,.4,-1.7],[0,0,90],"plain"],
      ["box",0x777d7e,[.34,.22,.04],[s*.58,.86,2.44],[0,s*8,0],"metal"],["box",0xc9c6b4,[.27,.16,.04],[s*.58,.86,2.46],[0,s*8,0],"plain"],["box",0x5c1714,[.1,.34,.04],[s*.86,1.05,-2.5],[0,0,0],"plain"],black(.74,1.0,.02,[s*.42,1.66,-2.51],[0,0,0],CAR_GLASS),black(.014,1.7,.014,[s*.03,1.38,-2.515])]),
    ["box",0x141514,[.7,.2,.04],[0,.86,2.45],[0,0,0],"plain"],...repeat(3,i=>steel(0x777d7e,.68,.014,.02,0,.8+i*.06,2.475)),
    steel(0x555b5b,1.84,.17,.15,0,.52,2.5),steel(0x555b5b,1.84,.15,.15,0,.5,-2.56),["box",0xa9a695,[.46,.11,.015],[0,.53,2.585],[0,0,0],"plain"],
    ...sides.flatMap(s=>[...wheel(s*.88,1.62,s<0?1:0),...wheel(s*.91,-1.7,0)])];
}
