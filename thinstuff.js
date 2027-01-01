// What lies and hangs about in halls, on stairs and in the middle of rooms: radiators, shoes by the door, a worn runner,
// bags nobody took along, paper, pipes and the plaster that came down. You walk past it or over it. Where: dressing.js.
// The wall is at z=-.6 behind a thing that stands against it.

{
const shoe=(c,x,z,turn,tall=0)=>{ const t=turn/57.3, s=Math.sin(t), k=Math.cos(t); return [canvas(shade(c,.45),.1,.025,.28,x,.014,z,0,turn),canvas(c,.095,.07,.17,x+s*.05,.05,z+k*.05,0,turn),canvas(shade(c,.85),.09,.09+tall,.11,x-s*.07,.075+tall/2,z-k*.07,0,turn)]; };
const sheet=(i,x,z,y=.006,size=1)=>plainBox([0xc9c3ad,0xb7ad90,0xd2cdbb,0xa9a184][i%4],.21*size,.003,.29*size,x,y+(i%5)*.0025,z,0,i*67);
const crumb=(i,x,z,s)=>["box",[0xb6ae9c,0xa49c8a,0xc4bdab,0x8f8674][i%4],[s*(1+.5*luckOf(i+3)),.05+.05*luckOf(i+9),s],[x,.03+.02*luckOf(i),z],[wobble(i,14),i*53,wobble(i+4,14)],"stone"];
Object.assign(MODELS,{
  radiator:[...repeat(11,i=>enamel([0xa39b86,0x9a927e,0xaaa28d][i%3],.075,.56,.13,(i-5)*.094,.40,-.50)),steel(0x8d8672,1.06,.05,.09,0,.66,-.50),steel(0x8d8672,1.06,.05,.09,0,.14,-.50),...sides.map(s=>steel(0x6f5a44,.05,.12,.12,s*.42,.06,-.50)),pipe(0x7a5f48,.03,.3,.56,.16,-.5,0,0,90),pipe(0x7a5f48,.03,.16,.56,.08,-.5),tube(0x4a3a2c,.06,.05,.06,.56,.22,-.5,"metal"),canvas(0x6e6a56,.34,.2,.02,-.2,.58,-.415,-6,0,4)],
  shoePile:[...shoe(0x3a2d22,-.4,-.42,6,.1),...shoe(0x3a2d22,-.27,-.40,-8,.1),...shoe(0x7a4a34,-.06,-.43,14),...shoe(0x7a4a34,.07,-.36,38),...shoe(0x4f5a60,.27,-.42,-4),...shoe(0x4f5a60,.38,-.43,3),pipe(0x23282a,.045,.72,.52,.36,-.5,8,0,7,"cloth"),tube(0x8a5630,.02,.16,.02,.478,.76,-.45,"wood"),canvas(0x4a4030,1.1,.012,.34,0,.004,-.4)],
  bagsLeft:[canvas(0x6b3f2c,.58,.4,.19,-.22,.21,-.45,-5),steel(0xa08a5a,.05,.04,.01,-.34,.3,-.35),steel(0xa08a5a,.05,.04,.01,-.1,.3,-.35),canvas(0x3a2a20,.16,.03,.03,-.22,.43,-.45),stuffed(pillow(4),0x4f5a46,.42,.36,.28,.33,.18,-.42,"cloth",0,12,4),canvas(0x39402f,.22,.05,.02,.33,.2,-.28),sheet(3,.1,-.3),canvas(0x8c8468,.3,.02,.22,-.3,.012,-.28,0,24)],
  paperDrift:[...repeat(15,i=>sheet(i,wobble(i,.52),-.36+wobble(i+5,.2))),...repeat(5,i=>plainBox([0x8a7a4a,0x5f6a5a][i%2],.25,.014,.33,-.25+i*.13,.012+i*.01,-.42+wobble(i,.06),0,i*23)),plainBox(0x8f8a78,.38,.01,.28,.3,.012,-.2,0,31),plainBox(0x4a463a,.3,.002,.05,.31,.019,-.24,0,31),...repeat(3,i=>["ball",0xb9b29c,[.08,.07,.08],[wobble(i+2,.5),.035,-.15+wobble(i,.08)],[0,0,0],"cloth"])],
  wallPipes:[pipe(0x6a7068,.07,2.5,-.3,1.25,-.53),pipe(0x7a5040,.05,2.5,-.18,1.25,-.54),...repeat(3,i=>steel(0x4b504d,.3,.05,.05,-.24,.4+i*.85,-.56)),steel(0x59665e,.34,.44,.14,.25,1.25,-.52),steel(0x6b7a70,.30,.40,.02,.25,1.25,-.44),tube(0x9c3f2c,.05,.03,.05,.34,1.25,-.42,"metal",[90,0,0]),pipe(0x59605f,.035,.42,.03,1.35,-.54,0,0,90),pipe(0x59605f,.03,1.0,.25,1.98,-.55),canvas(0x3a3428,.5,.004,.16,-.2,.003,-.46)],
  runner:[canvas(0x5a3a32,.9,.012,2.56,0,.007,0,0,1.5),...sides.map(s=>canvas(0x9a8258,.04,.014,2.5,s*.37,.008,0,0,1.5)),...repeat(6,i=>canvas(0x7a6444,.22,.015,.22,0,.008,-1.05+i*.42,0,46)),canvas(0x46382e,.5,.0155,.9,.06,.008,.5,0,-6),canvas(0x3e332a,.3,.016,.5,-.16,.008,-.7,0,18),["tube",0x53352e,[.07,.88,.07],[0,.035,1.28],[0,0,90],"cloth"]],
  plasterFall:[tube(0x8f8878,.95,.006,.7,.12,.003,.1,"stone"),tube(0x9b9483,.6,.008,.5,-.25,.005,-.12,"stone"),tube(0x857e6e,.4,.007,.34,.42,.004,-.3,"stone"),
    ...repeat(22,i=>{ const a=luckOf(i*3+1)*6.283, far=Math.pow(luckOf(i*5+2),.8)*.66; return crumb(i,Math.sin(a)*far*1.1+.04,Math.cos(a)*far*.85,.06+.17*Math.pow(luckOf(i*7+4),2)*(1.3-far)); }),
    ...repeat(4,i=>timber([0x6d5a48,0x7d6b57][i%2],.045,.02,.42+.3*luckOf(i+40),-.3+i*.2+wobble(i,.06),.05+.02*i,wobble(i+3,.24),wobble(i,5),62+wobble(i+6,24))),canvas(0xa9a18c,.5,.02,.36,-.22,.06,.16,7,24,-5)],
});
}
