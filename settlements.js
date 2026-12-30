// The farm, the town and the radio: buildings, props, things to search and the few things there is only one of.

// ---------- Buildings: eight by six metres, open to the south ----------

// All of them share one shell. The back wall is tall, the sides step down, so you can look in.
function shell({ wall, c, high=3.6, floor=0x6e6c65, planks=false, trim=0x5c4a38, second=0, inner, roof=0x6b706b }) {
  const stuff=wall, out=[cement(0x6e6c65,8.1,.18,6.1,0,0,0)], post=wall===timber?timber:masonry;
  out.push(...(planks?repeat(9,i=>timber([floor,floor+0x080604,floor-0x0a0806][i%3],7.6,.06,.62,0,.12,i*.64-2.56)):[cement(floor,7.55,.05,5.55,0,.11,0)]));
  const tall=high+second;
  out.push(...repeat(4,i=>stuff(c,2.02,tall-(second&&i===3?.9:0),.26,i*2-3,(tall-(second&&i===3?.9:0))/2,-3)));
  if (inner) out.push(...repeat(4,i=>canvas(inner,1.86,high-.5,.03,i*2-3,(high-.5)/2+.2,-2.84)));
  out.push(...sides.flatMap(s=>[[high,-2],[high*.8,0],[high*.42,2]].map(([h,z],i)=>stuff(c,.26,h-(s>0&&i===1?.35:0),2.02,s*3.9,(h-(s>0&&i===1?.35:0))/2,z))));
  out.push(...sides.map(s=>stuff(c,2.44,1.05,.26,s*2.77,.52,3)),...sides.map(s=>cement(0x8a867a,2.56,.1,.38,s*2.77,1.1,3)));
  out.push(...sides.flatMap(s=>[post(trim,.3,tall+.1,.34,s*3.9,tall/2,-2.98),post(trim,.28,high*.45+.1,.34,s*3.9,high*.22,2.98),post(trim,.22,1.25,.36,s*1.56,.62,3)]));
  out.push(post(trim,8.2,.22,.4,0,tall+.02,-3));
  if (second) out.push(...repeat(4,i=>timber([0x6d5a48,0x786450][i%2],1.9,.12,1.5-.5*(i%2),i*2-3,high,-2.1+.2*(i%2),2)),...[-2,1].flatMap(x=>windowFrame(x,high+second*.48,-2.8,{boarded:x>0})));
  out.push(...repeat(4,i=>tin([roof,0x7f7a6e,0x7a5b46][i%3],2.0,.06,[1.8,1.1,1.6,.8][i],i*2-3,tall+.12,-3+[1.8,1.1,1.6,.8][i]/2,5+wobble(i,3),0,wobble(i,2))));
  out.push(...repeat(9,i=>["rockS",[0x807d74,0x6f6d66,c][i%3],[.34,.2,.3],[wobble(i,3.3),.16,i%2?-2.4+wobble(i+3,.2):2.5+wobble(i,.2)],[0,i*55,0],"stone"]));
  return out;
}
const legs=(x,z,w,d,h,c=0x5b4734)=>sides.flatMap(a=>sides.map(b=>timber(c,.08,h,.08,x+a*w/2,h/2+.12,z+b*d/2)));
const tableAt=(x,z,w,d,h=.8,c=0x87755c)=>[timber(c,w,.07,d,x,h+.12,z),...legs(x,z,w-.16,d-.16,h)];
const signBoard=(c,edge,y=3.55,w=3.4)=>[steel(edge,w+.16,1.0,.1,0,y,3.02),plainBox(c,w,.84,.13,0,y,3.03),...sides.map(s=>steel(0x3f4546,.1,y+.1,.1,s*(w/2+.05),y/2,3.0))];
siteLights.farmhouse=[-1.2,3.0,-2.3]; siteLights.barn=[0,3.6,-2.2];

const RED=0x8c3b2a, RED2=0x7a3226;
Object.assign(MODELS,{
  farmhouse:[...shell({wall:timber,c:0xb9b3a0,high:3.4,second:1.7,planks:true,floor:0x7a6650,trim:0x7f7a6a,inner:0x8d9a84,roof:0x4e5f52}),
    // Porch posts, a stove with a pipe, a kitchen table, a cupboard and a rocking chair.
    ...sides.flatMap(s=>[timber(0xa9a28e,.16,2.6,.16,s*3.7,1.3,4.6),timber(0xa9a28e,.12,.1,1.5,s*3.7,2.55,3.85)]),timber(0xa9a28e,7.6,.14,.16,0,2.62,4.6),...repeat(6,i=>timber([0x7a6650,0x6d5a48][i%2],7.5,.08,.27,0,.1,3.35+i*.28)),
    ...repeat(5,i=>tin([0x4e5f52,0x5a6a58,0x6b5a45][i%3],1.52,.05,1.7,i*1.5-3,2.78,3.85,14,0,wobble(i,2))),
    steel(0x3a3f40,.95,.8,.65,-3,.52,-2.35),steel(0x23282a,.4,.32,.04,-3,.5,-2.0),pipe(0x3a3f40,.18,2.6,-3,2.2,-2.45),["tube",0x8f7a4a,[.3,.24,.3],[-3.15,1.05,-2.3],[0,0,0],"metal"],
    ...tableAt(.6,-1,1.7,1),plainBox(0xc9c2ae,.28,.03,.28,.3,.97,-1),["tube",0x7a4438,[.12,.15,.12],[.9,1.02,-.8],[0,0,0],"plain"],...tableAt(2.95,.4,.6,.6,.42,0x7a4438),timber(0x7a4438,.6,.8,.07,2.95,.9,.68,-10)],
  barn:[...shell({wall:timber,c:RED,high:4.3,second:1.1,planks:true,floor:0x6d5a45,trim:0xc9c2ae,roof:0x6b5f56}),
    // The gable, white crosses on the walls, a hay loft and two stalls.
    ...repeat(6,i=>timber([RED,RED2][i%2],7.4-i*1.25,.34,.24,0,5.55+i*.33,-3)),...sides.map(s=>timber(0xc9c2ae,4.6,.2,.34,s*1.98,6.6,-2.98,0,0,-s*27)),
    ...sides.flatMap(s=>[-2,0].flatMap(z=>[timber(0xc9c2ae,.06,.14,2.5,s*4.05,1.5,z,38),timber(0xc9c2ae,.06,.14,2.5,s*4.05,1.5,z,-38)])),
    timber(0x5b4734,7.4,.12,1.9,0,3.0,-2.0),...[-3.2,-1.1,1.1,3.2].map(x=>timber(0x4f3f30,.2,3,.2,x,1.5,-1.1)),...repeat(5,i=>canvas([0xb59a54,0xa88c48][i%2],1.3,.62,.9,i*1.45-2.9,3.4,-2.1,0,wobble(i,9))),
    ...sides.flatMap(s=>repeat(3,i=>timber(0x7d6b57,.07,.16,2.6,s*1.15,.45+i*.42,-1.6))),...repeat(10,i=>["ball",[0xb59a54,0xa88c48][i%2],[.9,.16,.8],[wobble(i,3),.16,wobble(i+4,1.9)],[0,i*40,0],"cloth"]),
    timber(0x6d5a45,.07,3.1,.12,2.2,1.55,-.95,14),timber(0x6d5a45,.07,3.1,.12,2.75,1.55,-.95,14),...repeat(7,i=>timber(0x6d5a45,.55,.06,.07,2.47,.4+i*.4,-.72-i*.1))],
  diner:[...rooms("diner",{top:"flat",door:0x7a3a2c,boarded:1,wall:tin,c:0x9db0a6,high:3.3,floor:0x8d8a80,trim:0x8a3a2c,inner:0xc9bfa6,roof:0x8a3a2c}),
    ...repeat(28,i=>plainBox(i%2?0x2d3130:0xc6c1b2,.92,.03,.92,(i%8)*.94-3.3+(Math.floor(i/8)%2?0:0),.15,Math.floor(i/8)*.94-1.6+((i+Math.floor(i/8))%2?0:0))),
    ...repeat(3,i=>plainBox([0xc6c1b2,0x8a3a2c,0x2d3130][i],7.5,.14,.05,0,1.2+i*.16,-2.8)),
    steel(0xb4bab6,5.2,.08,.75,-.8,1.18,-1.35),plainBox(0x8a3a2c,5.1,1.0,.6,-.8,.65,-1.35),...repeat(5,i=>pipe(0xaab0ac,.09,.72,i*1.05-2.9,.5,-.45)),...repeat(5,i=>["tube",0x8a3a2c,[.42,.12,.42],[i*1.05-2.9,.9,-.45],[0,0,0],"cloth"]),
    ...sides.map(s=>canvas(0x8a3a2c,.35,1.1,1.5,3.1+s*.35-.35,.65,1.2+s*0)),...tableAt(2.95,1.2,.55,1.3),
    ...signBoard(0xc6a04a,0x8a3a2c,3.7,3.0),["tube",0xe6dcc4,[.55,.5,.12],[-.55,3.72,3.12],[90,0,0],"plain"],plainBox(0xe6dcc4,.5,.42,.06,-.55,3.72,3.12),["tube",0x7a4438,[.62,.05,.1],[-.55,3.5,3.12],[0,0,0],"plain"],...repeat(3,i=>plainBox(0xe6dcc4,.05,.2,.05,-.7+i*.15,4.03,3.12,0,0,wobble(i,20))),...repeat(5,i=>plainBox(0x8a3a2c,.13,.13,.06,.3+i*.24,3.55+.08*i,3.12,0,0,45))],
  police:[...rooms("police",{top:"flat",door:0x3f5060,boarded:2,wall:bricks,c:0x5b6470,high:3.2,second:2.6,floor:0x7a7c7c,trim:0x8a8d8a,inner:0x8c948f,roof:0x4c5355}),
    // Cells on the left, a desk, lockers, the sign with a star.
    ...repeat(9,i=>steel(0x59605f,.05,2.3,.05,-3.6+i*.28,1.25,-.9)),...repeat(6,i=>steel(0x59605f,.05,2.3,.05,-1.3,1.25,-2.6+i*.3)),steel(0x59605f,2.4,.08,.08,-2.45,2.42,-.9),steel(0x59605f,.08,.08,1.8,-1.3,2.42,-1.75),timber(0x6d5a48,1.7,.1,.6,-2.9,.5,-2.5),
    ...tableAt(.8,-.6,1.8,.8,.8,0x6d5a48),steel(0x23282a,.5,.36,.4,1.1,1.12,-.6),plainBox(0x3f5b56,.4,.26,.02,1.1,1.13,-.39),canvas(0xc9c2ae,.3,.05,.4,.4,.96,-.55,0,14),
    ...repeat(3,i=>steel([0x4d5d68,0x566772][i%2],.6,1.9,.5,3.3,1.07,-2.3+i*.64,0,0,0)),...repeat(3,i=>steel(0x2b3336,.03,.3,.36,2.98,1.6,-2.3+i*.64)),
    ...signBoard(0x2f4660,0xb9beb8,3.75,2.8),...repeat(5,i=>["cone",0xd9c27a,[.26,.42,.08],[Math.sin(i*1.2566)*.2,3.77+Math.cos(i*1.2566)*.2,3.12],[0,0,-i*72],"metal"]),["tube",0xd9c27a,[.3,.08,.3],[0,3.77,3.12],[90,0,0],"metal"],
    ...sides.map(s=>steel(s<0?0x2f58a0:0xa0302a,.36,.16,.2,s*.9,4.36,3.02))],
  townhouse:[...rooms("townhouse",{top:"gable",door:0x4e5f52,boarded:1,wall:bricks,c:0x8a5a44,high:3.1,second:2.7,planks:true,floor:0x7a6650,trim:0x9a937f,inner:0xa39a7c,roof:0x5b4a42}),
    // A sofa, a rug, a lamp, stairs that lead nowhere now and a chimney.
    canvas(0x5a6b74,1.9,.42,.8,-2.4,.42,-1.9),canvas(0x5a6b74,1.9,.6,.22,-2.4,.8,-2.25),...sides.map(s=>canvas(0x4e5e66,.24,.6,.8,-2.4+s*.95,.55,-1.9)),canvas(0x7a4438,2.4,.03,1.6,-1.9,.16,-.4),
    ...repeat(8,i=>timber(0x6d5a48,1.0,.1,.32,3.2,.25+i*.34,.7-i*.36)),timber(0x5b4734,.08,.12,3.6,2.72,1.7,-.6,43),...repeat(4,i=>timber(0x5b4734,.06,.8,.06,2.72,.9+i*.6,.4-i*.62)),
    bricks(0x7d5140,.9,7.2,.7,-1,3.6,-3.4),cement(0x6f6d66,1.06,.14,.86,-1,7.2,-3.4),pipe(0x3a3f40,.05,1.5,.9,.85,-2.4),["cone",0xc9b27a,[.5,.36,.5],[.9,1.75,-2.4],[0,0,0],"cloth"],canvas(0xb7ad8c,1.0,1.3,.04,2.2,4.6,-2.8,0,0,2)],
  radioshop:[...rooms("radioshop",{top:"flat",front:0x3f5a52,door:0x5a4632,boarded:0,wall:bricks,c:0x6f6a55,high:3.3,floor:0x77756a,trim:0x4e5a4c,inner:0x7c8a7a,roof:0x4e5f52}),
    ...repeat(3,j=>timber(0x6d5a48,7,.08,.62,0,.65+j*.85,-2.45)),...repeat(14,i=>{ const j=i%3, x=-3.1+(i*.47)%6.4, w=.42+.16*(i%3); return [steel([0x59605f,0x6b4a34,0x3a3f40,0x7f7a5a][i%4],w,.42,.4,x,.93+j*.85,-2.45,0,wobble(i,9)),plainBox([0x2f3a36,0xc9a24a,0x1d2422][i%3],w*.5,.2,.03,x-.05,.97+j*.85,-2.24)]; }).flat(),
    ...tableAt(2.3,.5,1.5,.8,.85,0x5b4734),steel(0x59605f,.7,.4,.42,2.2,1.18,.45,0,10),plainBox(0x3f6b4a,.4,.26,.02,2.14,1.2,.68,0,10),...repeat(6,i=>pipe([0xa8402a,0xc9a24a,0x2f5a7a][i%3],.03,.7,1.75+i*.1,.95,.75,60+i*7,i*40)),
    // The mast on the roof, with a dish: you see it from far away.
    ...sides.flatMap(a=>sides.map(b=>steel(0x6a706e,.07,6.4,.07,2.6+a*.32,6.6,-2.6+b*.32,-b*2.4,0,a*2.4))),...repeat(7,i=>[steel(0x6a706e,.72-.05*i,.05,.05,2.6,4+i*.85,-2.28),steel(0x6a706e,.05,.05,.72-.05*i,2.92,4+i*.85,-2.6),steel(0x6a706e,.9-.06*i,.04,.04,2.6,4.4+i*.85,-2.28,0,0,38)]).flat(),
    part(lathe([[0,.05],[.06,.5],[.2,.95],[.24,.97],[.22,.94],[.09,.5],[.04,.05]],{n:18,sharp:30,paint:rusty(0xb4b8b0,.35)}),0xffffff,"metal",[2.6,6.2,-2.2],[62,0,0]),pipe(0x3a3f40,.04,.8,2.6,6.5,-1.75,62),steel(0xd9782c,.16,.2,.16,2.6,9.9,-2.6),
    ...signBoard(0x3f5a52,0xc9b27a,3.6,2.8),...repeat(3,i=>["tube",0xe6dcc4,[.36+i*.34,.05,.05],[.0,3.45+i*.17,3.12],[0,0,0],"plain"]),["ball",0xd9782c,[.16,.16,.1],[0,3.32,3.12],[0,0,0],"plain"]],
  clinic:[...rooms("clinic",{top:"flat",door:0x6f8a7c,boarded:1,wall:cement,c:0xc6c8bd,high:3.3,floor:0x9aa39a,trim:0x6f8a7c,inner:0xa9bab0,roof:0x7f8a84}),
    ...[-2.7,-.7].flatMap(x=>[steel(0xb9beb8,1.0,.08,2.1,x,.62,-1.5),canvas(0xd2cfc0,.94,.16,2.0,x,.74,-1.5),canvas(0xe2dfd2,.7,.14,.4,x,.88,-2.25),...sides.flatMap(a=>sides.map(b=>pipe(0x9aa09c,.05,.6,x+a*.44,.35,-1.5+b*.95))),canvas(0x7fa396,.96,.1,1.0,x,.84,-1.0)]),
    pipe(0x9aa09c,.04,2.6,-1.7,2.2,-1.6,90),canvas(0xa9c0b2,.04,1.6,1.8,-1.7,1.4,-1.7,0,4),steel(0xdadcd4,1.3,1.9,.5,2.5,1.07,-2.4),...repeat(3,i=>plainBox(0x9fb8b4,1.1,.04,.03,2.5,.6+i*.5,-2.13)),plainBox(0xa0302a,.3,.1,.03,2.5,1.75,-2.12),plainBox(0xa0302a,.1,.3,.03,2.5,1.75,-2.12),
    steel(0xb9beb8,.5,.05,.4,1.1,.95,-.6),pipe(0x9aa09c,.04,1.8,3.2,1.0,.2),plainBox(0xb7c8b4,.18,.3,.08,3.2,1.8,.28),
    ...signBoard(0xd9dbd0,0x6f8a7c,3.6,2.4),plainBox(0x3f7a5a,.62,.2,.06,0,3.6,3.12),plainBox(0x3f7a5a,.2,.62,.06,0,3.6,3.12)],
});

for (const kind in CLOSED) buildWalls(kind);

// ---------- Cars ----------

const wheel=(x,z,flatTyre=0)=>[["tube",0x1e1d1b,[.68-flatTyre*.1,.24,.68],[x,.33-flatTyre*.06,z],[0,0,90],"plain"],["tube",0x7f8684,[.34,.26,.34],[x,.33-flatTyre*.06,z],[0,0,90],"metal"]];
function carParts(c,{rust=.45,burnt=false,long=2.1,bus=false}={}) {
  const paint=(p,n)=>{ const w=step01(.72-rust*.5,.95-rust*.45,noisy(p.x*.4,p.y*.5,p.z*.4,5)), low=step01(.5,.2,p.y); return blend(blend(shade(c,.85+.3*noisy(p.x,p.y,p.z,3)),shade(burnt?0x2a2522:0x6f4026,.7+.6*noisy(p.x,p.y,p.z,9)),Math.max(w,low*.7)),shade(0x1b1a19),burnt?.45:0); };
  const row=(z,w,h,y)=>softBox(w,h,.13).map(([a,b])=>[a,b+y,z]), roof=(z,w,h,t)=>[[w,0],[w-.05,h*.5],[t,h],[-t,h],[-w+.05,h*.5],[-w,0]].map(([a,b])=>[a,b+.86,z]);
  const L=long, out=[part(skin([row(-L,.7,.17,.62),row(-L+.12,.82,.26,.62),row(-L*.55,.86,.3,.62),row(L*.45,.86,.28,.6),row(L*.8,.84,.24,.56),row(L-.1,.8,.2,.52),row(L,.68,.13,.5)],{sharp:34,fine:1,grain:2,paint}),0xffffff,"metal"),
    part(skin([roof(-L*.72,.74,.03,.66),roof(-L*.45,.78,.52,.6),roof(L*.08,.78,.55,.6),roof(L*.42,.76,.04,.68)],{sharp:20,fine:1,grain:2,paint:p=>p.y>1.36?paint(p):shade(burnt?0x141313:0x26302f,.8+.5*noisy(p.x,p.y,p.z,6))}),0xffffff,"metal"),
    ...sides.flatMap(s=>[steel(burnt?0x2a2522:c,.05,.56,.07,s*.72,1.13,-L*.18,0,0,s*13),plainBox(burnt?0x1b1a19:0xd9d2b0,.26,.13,.05,s*.55,.62,L-.03),plainBox(burnt?0x1b1a19:0x7a1f1a,.24,.12,.05,s*.58,.68,-L+.01)]),
    steel(0x59605f,1.5,.12,.12,0,.38,L+.02),steel(0x59605f,1.5,.12,.12,0,.4,-L-.02),...sides.flatMap(s=>[...wheel(s*.8,L*.6,s>0?1:0),...wheel(s*.8,-L*.58,0)])];
  return out;
}
const sideways=parts=>parts.map(([a,c,s,[x,y,z],[rx,ry,rz]=[0,0,0],k])=>[a,c,s,[z,y,-x],[rx,ry,rz],k]);      // only for round things
Object.assign(MODELS,{
  car:carParts(0x5f7f86), carBurnt:carParts(0x4a3a32,{burnt:true,rust:.8}), wreck:[...carParts(0x9a8a56,{rust:.7}),steel(0x6b4a34,1.3,.05,1.1,.1,1.05,1.75,-38,6,0),["tube",0x1e1d1b,[.62,.22,.62],[1.3,.12,1.1],[0,0,8],"plain"]],
  bus:(()=>{
    const c=0xb0843a, paint=p=>{ const w=step01(.55,.8,noisy(p.x*.3,p.y*.4,p.z*.3,4)); return p.y>1.35&&p.y<2.1?shade(0x28302f):blend(shade(c,.8+.35*noisy(p.x,p.y,p.z,2)),shade(0x6f4026),w*.9); };
    const row=(x,w,h,y)=>softBox(w,h,.2).map(([a,b])=>[x,b+y,a]);
    return [part(skin([row(-4.5,.95,.95,1.55),row(-4.4,1.15,1.15,1.6),row(-3,1.18,1.18,1.6),row(0,1.18,1.18,1.6),row(3,1.18,1.18,1.6),row(4.3,1.15,1.12,1.58),row(4.5,.95,.9,1.5)],{sharp:30,fine:1,grain:0,paint}),0xffffff,"metal"),
      ...sides.flatMap(s=>[...repeat(6,i=>plainBox(i===2?0x111413:0x3b4744,1.05,.66,.05,i*1.3-3.4,1.86,s*1.18)),steel(0x3a3f40,8.6,.07,.05,0,1.28,s*1.19),steel(0x23282a,8.6,.05,.05,0,1.0,s*1.19)]),
      ...[-2.9,2.7].flatMap(x=>sides.map(s=>["tube",0x1e1d1b,[1.0,.3,1.0],[x,.48,s*1.0],[90,0,0],"plain"])),...[-2.9,2.7].flatMap(x=>sides.map(s=>["tube",0x7f8684,[.5,.32,.5],[x,.48,s*1.0],[90,0,0],"metal"])),
      steel(0x59605f,.14,.24,2.3,4.6,.6,0),...sides.map(s=>plainBox(0xd9d2b0,.05,.2,.28,4.52,.95,s*.8)),canvas(0x7d7a62,2.2,.08,1.5,-1.4,2.82,.1,0,8,3),...repeat(3,i=>canvas(0x8c7857,.7,.35,.5,.8+i*.8,2.9,-.2+.2*(i%2),0,i*25))];
  })(),
});

// ---------- Along the street ----------

const lampPost=0x4c5355;
Object.assign(MODELS,{
  street:[cement(0x55554f,8.02,.07,7.4,0,.0,0),...repeat(2,i=>plainBox(0xb7ad8c,1.7,.012,.14,i*4-2,.042,0)),...sides.flatMap(s=>[cement(0x8a877b,8.02,.2,.24,0,.05,s*3.82),...repeat(4,i=>cement([0x97948a,0x8d8a80,0x9c998d][(i+(s>0?1:0))%3],1.96,.15,1.7,i*2-3,.045,s*4.82,0,0,wobble(i+s,.5)))]),
    ...repeat(6,i=>plainBox(0x3c3c38,.05+.03*(i%2),.014,1.1+.6*(i%3),wobble(i,3.5),.038,wobble(i+5,2.6),0,i*37)),...repeat(5,i=>["ball",[0x5f6e3f,0x717b46][i%2],[.4,.14,.26],[wobble(i+2,3.7),.06,(i%2?1:-1)*3.6],[0,i*50,0],"cloth"])],
  crossing:[cement(0x5b5b55,5.6,.06,12,0,-.005,0),...sides.map(s=>cement(0x8a877b,.22,.18,11.8,s*2.9,.03,0))],
  streetLamp:[pipe(lampPost,.17,5.4,0,2.7,0),["tube",lampPost,[.36,.5,.36],[0,.25,0],[0,0,0],"metal"],pipe(lampPost,.1,1.7,0,5.45,.75,78),steel(0x3a3f40,.34,.14,.7,0,5.55,1.6,-8),plainBox(0xc9b98a,.24,.04,.5,0,5.47,1.6,-8)],
  waterTower:[...sides.flatMap(a=>sides.map(b=>pipe(0x5c6466,.2,8.2,a*1.55,4.1,b*1.55,b*-4,0,a*4))),...[2.6,5.4].flatMap(y=>[...sides.map(s=>steel(0x5c6466,3.4-y*.1,.1,.1,0,y,s*(1.8-y*.06))),...sides.map(s=>steel(0x5c6466,.1,.1,3.4-y*.1,s*(1.8-y*.06),y,0))]),
    part(lathe([[0,1.0],[.25,1.9],[.3,2.15],[2.6,2.15],[2.65,2.25],[3.3,1.1],[3.6,.15]],{n:20,sharp:26,fine:1,paint:(p,n)=>rusty(0x8d9a92,.55)({x:p.x*.12,y:p.y*.05,z:p.z*.12},n)}),0xffffff,"metal",[0,8.1,0]),pipe(0x5c6466,.4,8,0,4,0),steel(0x4c5355,4.9,.08,.08,0,8.9,2.2),steel(0x4c5355,4.9,.08,.08,0,8.9,-2.2)],
  hydrant:[["tube",0xa0402a,[.26,.6,.26],[0,.4,0],[0,0,0],"metal"],["ball",0xa0402a,[.3,.24,.3],[0,.72,0],[0,0,0],"metal"],["tube",0xa0402a,[.36,.08,.36],[0,.14,0],[0,0,0],"metal"],...sides.map(s=>["tube",0x8a3524,[.14,.12,.14],[s*.17,.5,0],[0,0,90],"metal"])],
  barricade:[...repeat(3,i=>[cement(0x9a978b,1.9,.5,.62,i*2.1-2.1,.25,wobble(i,.15),0,wobble(i,8)),cement(0x9a978b,1.86,.5,.32,i*2.1-2.1,.72,wobble(i,.15),0,wobble(i,8)),...repeat(3,k=>plainBox(k%2?0xd9d2b8:0xb5482c,.5,.22,.02,i*2.1-2.7+k*.6,.74,wobble(i,.15)+.175,0,wobble(i,8)))]).flat(),...repeat(5,i=>["ball",[0x94875f,0x8a7d58][i%2],[.72,.3,.44],[i*.75-1.5,1.1,wobble(i,.1)],[0,wobble(i,12),0],"cloth"])],
  bench2:[...repeat(3,i=>timber(0x6d5a48,1.7,.05,.14,0,.48,i*.17-.17)),...repeat(2,i=>timber(0x6d5a48,1.7,.13,.05,0,.72+i*.2,-.28)),...sides.map(s=>steel(0x3a3f40,.07,.9,.5,s*.7,.42,-.05))],
  phoneBox:[steel(0x9a3426,.95,.12,.95,0,2.4,0),steel(0x9a3426,.95,.1,.95,0,.06,0),...sides.flatMap(a=>sides.map(b=>steel(0x9a3426,.09,2.3,.09,a*.42,1.2,b*.42))),...repeat(3,i=>steel(0x9a3426,.86,.05,.05,0,.7+i*.6,-.42)),plainBox(0x2b3532,.8,2.1,.02,0,1.2,-.41),steel(0x23282a,.3,.42,.16,0,1.35,-.3)],
  // The farm
  silo:[part(lathe([[0,1.95],[.1,2.0],[6.6,2.0],[6.7,2.08],[7.3,1.7],[7.9,.9],[8.15,.2]],{n:22,sharp:24,fine:1,paint:(p,n)=>rusty(0xa3aaa4,.5)({x:p.x*.14,y:p.y*.06,z:p.z*.14},n)}),0xffffff,"sheet"),...repeat(6,i=>["tube",0x6a706e,[4.06,.06,4.06],[0,.8+i*1.15,0],[0,0,0],"metal"]),...repeat(14,i=>steel(0x4c5355,.5,.05,.06,0,.5+i*.46,2.12)),...sides.map(s=>steel(0x4c5355,.06,6.6,.06,s*.25,3.4,2.12))],
  haystack:[["ball",0xb59a54,[3,2.3,2.2],[0,.75,0],[0,0,0],"cloth"],["ball",0xa88c48,[2.2,1.9,1.8],[.3,1.25,.1],[0,40,0],"cloth"],...repeat(16,i=>pipe([0xc9ae68,0xa88c48][i%2],.03,.7,Math.sin(i*2.4)*1.1,.9+.7*((i*5)%7)/7,Math.cos(i*2.4)*.8,60*Math.cos(i*2.4),0,-60*Math.sin(i*2.4),"plain")),pipe(0x6d5a48,.05,1.7,1.1,1.6,.5,0,0,-24,"wood")],
  scarecrow:[pipe(0x6d5a48,.09,2.2,0,1.1,0,0,0,0,"wood"),pipe(0x6d5a48,.07,1.7,0,1.45,0,0,0,88,"wood"),canvas(0x6b4a38,.62,.8,.3,0,1.25,0),...sides.map(s=>canvas(0x6b4a38,.62,.2,.22,s*.5,1.46,0,0,0,s*-4)),["ball",0xb7a274,[.36,.4,.36],[0,1.95,0],[0,0,0],"cloth"],["cone",0x8a7444,[.62,.4,.62],[0,2.25,0],[0,0,6],"cloth"],["tube",0x8a7444,[.8,.04,.8],[0,2.08,0],[0,0,6],"cloth"],...repeat(8,i=>pipe(0xc9ae68,.02,.3,(i%2?1:-1)*(.8+.02*i),1.42,wobble(i,.06),wobble(i,40),0,70,"plain"))],
  trough:[timber(0x6d5a48,2.2,.5,.08,0,.35,.35,-10),timber(0x6d5a48,2.2,.5,.08,0,.35,-.35,10),...sides.map(s=>timber(0x5b4734,.1,.55,.8,s*1.1,.32,0)),plainBox(0x3d5550,2.1,.03,.55,0,.46,0)],
  windpump:[...sides.flatMap(a=>sides.map(b=>steel(0x6a706e,.09,7.4,.09,a*.75,3.6,b*.75,-b*5,0,a*5))),...repeat(4,i=>[steel(0x6a706e,1.5-i*.28,.05,.05,0,1+i*1.6,.85-i*.16),steel(0x6a706e,.05,.05,1.5-i*.28,.85-i*.16,1+i*1.6,0)]).flat(),steel(0x8a5630,.05,.8,1.3,0,7.3,-1.3),steel(0x59605f,.08,.08,1.6,0,7.3,-.4)],
  windWheel:repeat(12,i=>steel([0x9aa09c,0x8a7a6a][i%2],.26,.95,.03,Math.sin(i*.5236)*.72,Math.cos(i*.5236)*.72,0,0,22,-i*30)).concat([["tube",0x59605f,[.26,.12,.26],[0,0,0],[90,0,0],"metal"]]),
  furrow:[...repeat(7,i=>["ball",[0x54402c,0x604a33][i%2],[.8,.34,1.5],[0,.02,i*1.2-3.6],[0,wobble(i,8),0],"plain"]),...repeat(9,i=>{ const z=i*.95-3.8, h=.9+.5*((i*7)%5)/5; return [pipe(0xa08a4a,.035,h,wobble(i,.1),h/2+.1,z,wobble(i,8),0,wobble(i+3,9),"plain"),...repeat(3,k=>plainBox(0xb39a55,.05,.5,.012,wobble(i,.1)+Math.sin(k*2+i)*.14,.35+k*.24*h,z+Math.cos(k*2+i)*.14,38*Math.cos(k*2+i),0,-38*Math.sin(k*2+i)))]; }).flat()],
  farmFence:[...[-1.95,0].map((x,i)=>timber(0x7d6b57,.14,1.25,.14,x,.6,0,0,0,wobble(i,4))),timber(0x87755c,3.9,.13,.06,0,.95,.06,0,0,1.5),timber(0x7d6b57,3.9,.13,.06,0,.55,.06,0,0,-2)],
  tractor:[part(skin([[-.2,.34,.3,1.05],[.3,.36,.34,1.05],[1.4,.33,.3,1.0],[1.55,.28,.24,.98]].map(([z,w,h,y])=>softBox(w,h,.07).map(([a,b])=>[a,b+y,z])),{sharp:30,fine:1,grain:2,paint:rusty(0x8c3b2a,.5)}),0xffffff,"metal"),steel(0x3a3f40,.6,.5,.9,0,.8,-.5),...sides.flatMap(s=>[["tube",0x1e1d1b,[1.5,.4,1.5],[s*.85,.75,-.75],[0,0,90],"plain"],["tube",0xb0843a,[.7,.42,.7],[s*.85,.75,-.75],[0,0,90],"metal"],["tube",0x1e1d1b,[.75,.24,.75],[s*.6,.37,1.25],[0,0,90],"plain"],["tube",0xb0843a,[.36,.26,.36],[s*.6,.37,1.25],[0,0,90],"metal"],steel(0x8c3b2a,.42,.07,1.2,s*.85,1.55,-.7,-4)]),
    steel(0x23282a,.5,.1,.45,0,1.2,-.85),steel(0x23282a,.5,.5,.08,0,1.45,-1.08,-8),pipe(0x3a3f40,.09,1.0,.2,1.8,.9),pipe(0x23282a,.04,.7,0,1.4,-.25,-35),["tube",0x23282a,[.46,.04,.46],[0,1.72,-.42],[55,0,0],"metal"]],
});

// ---------- Things to search ----------

Object.assign(MODELS,{
  hay:[canvas(0xb59a54,1.5,.75,.95,0,.38,0,0,8),canvas(0xa88c48,1.45,.7,.9,.1,1.1,.05,0,-10),...[-.4,.4].flatMap(x=>[canvas(0x7a6a3a,.04,.77,.97,x,.38,0,0,8),canvas(0x7a6a3a,.04,.72,.92,x+.1,1.1,.05,0,-10)]),...repeat(10,i=>pipe(0xc9ae68,.022,.5,wobble(i,.7),.1+.13*i,.5*(i%2?1:-1),wobble(i,60),i*40,60,"plain"))],
  cupboard:[timber(0x87755c,1.5,.9,.6,0,.5,0),timber(0x6d5a48,1.6,.07,.68,0,.98,0),timber(0x87755c,1.5,.9,.4,0,1.95,-.12),...sides.flatMap(s=>[timber(0x9a8a6c,.66,.76,.04,s*.36,.5,.31),timber(0x9a8a6c,.66,.76,.04,s*.36-(s>0?0:.0),1.95,.1,0,s>0?-38:0),steel(0xc9b27a,.05,.12,.05,s*.1,.55,.35)]),...repeat(4,i=>["tube",[0xb0743a,0x7a4438,0x5c6649][i%3],[.16,.22,.16],[i*.2+.1,1.1,-.05],[0,0,0],"metal"])],
  medbox:[steel(0xdadcd4,.9,1.5,.5,0,.8,0),plainBox(0xa0302a,.34,.11,.03,0,1.2,.26),plainBox(0xa0302a,.11,.34,.03,0,1.2,.26),steel(0xb9beb8,.04,1.3,.03,.32,.8,.26),canvas(0xe2dfd2,.4,.16,.3,-.1,1.62,0,0,14),["tube",0x7fa396,[.12,.22,.12],[.26,1.66,.05],[0,0,0],"plain"]],
  footlocker:[steel(0x566772,1.3,.55,.7,0,.35,0),steel(0x4d5d68,1.34,.14,.74,0,.68,0,-6),...sides.map(s=>steel(0x2b3336,.08,.6,.74,s*.42,.36,0)),steel(0xc9b27a,.14,.16,.05,0,.56,.37)],
});

// ---------- The things there is only one of ----------

Object.assign(MODELS,{
  battery:[plainBox(0x1f2426,.62,.42,.36,0,.22,0),plainBox(0x8a3a2c,.64,.1,.38,0,.42,0),...sides.map(s=>["tube",s<0?0xa0302a:0x8a8f8c,[.1,.12,.1],[s*.19,.52,0],[0,0,0],"metal"]),plainBox(0xd9c27a,.3,.16,.01,0,.22,.185),pipe(0x1f2426,.05,.4,0,.62,0,0,0,90,"plain"),...sides.map(s=>pipe(0x1f2426,.05,.16,s*.19,.56,0,0,0,0,"plain"))],
  wire:MODELS.wire,
  wireRoll:[...repeat(7,i=>["tube",[0xb8682c,0xc9783a][i%2],[.62+.05*Math.sin(i*2),.05,.62+.05*Math.sin(i*2)],[0,.08+i*.05,0],[wobble(i,3),i*20,0],"metal"]),["tube",0x5b4734,[.3,.44,.3],[0,.22,0],[0,0,0],"wood"],["tube",0x6d5a48,[.76,.05,.76],[0,.03,0],[0,0,0],"wood"],["tube",0x6d5a48,[.76,.05,.76],[0,.44,0],[0,0,0],"wood"],part(cord([[.3,.3,.1],[.55,.2,.2],[.7,.05,.1],[.95,.03,.3]],.03,10),0xc9783a,"metal")],
  amp:[steel(0x4c5355,.85,.42,.55,0,.24,0),plainBox(0x23282a,.8,.34,.02,0,.24,.28),...repeat(3,i=>["tube",0xb9beb8,[.1,.05,.1],[-.27+i*.17,.2,.3],[90,0,0],"metal"]),plainBox(0xffb04a,.2,.12,.02,.24,.28,.295),...repeat(4,i=>["tube",0xd9d2c0,[.1,.24,.1],[-.27+i*.18,.55,-.05],[0,0,0],"plain"]),...repeat(4,i=>["ball",0xffb871,[.06,.1,.06],[-.27+i*.18,.55,.0],[0,0,0],"plain"]),...sides.map(s=>steel(0x8d9294,.05,.2,.3,s*.45,.3,0))],
  board:[plainBox(0x2a5a44,.7,.04,.5,0,.34,0,24),...repeat(5,i=>plainBox([0x14191b,0x2f3a3c][i%2],.14,.07,.14,(i%3)*.2-.2,.37-(i>2?-.08:.02),(i>2?-.14:.1),24)),...repeat(6,i=>plainBox(0xd9b44a,.05,.02,.12,i*.1-.25,.27,.21,24)),["tube",0x3a3f40,[.2,.2,.2],[.24,.45,-.02],[24,0,0],"metal"],["tube",0xc4402a,[.13,.03,.13],[.24,.56,.03],[24,0,0],"plain"],steel(0x59605f,.8,.1,.55,0,.06,0)],
  henCrate:[...repeat(3,j=>[...sides.map(s=>timber(0x87755c,1.3,.07,.05,0,.1+j*.27,s*.42)),...sides.map(s=>timber(0x87755c,.05,.07,.84,s*.65,.1+j*.27,0))]).flat(),...sides.flatMap(a=>sides.map(b=>timber(0x6d5a48,.08,.72,.08,a*.64,.36,b*.42))),...repeat(7,i=>pipe(0x9a8a6c,.03,.84,i*.2-.6,.7,0,90,0,0,"wood")),canvas(0xb59a54,1.2,.06,.76,0,.08,0)],
  hen:[part(skin([[-.2,.02,.34],[-.17,.07,.31],[-.08,.105,.25],[.03,.115,.24],[.12,.085,.27],[.17,.055,.33],[.2,.05,.4],[.225,.045,.445],[.25,.015,.45]].map(([z,r,y])=>circle(9,r,r*1.05).map(([a,b])=>[a,b+y,z])),{sharp:70,fine:4,paint:p=>p.y>.4?shade(0xb0683a):blend(shade(0xa8622f),shade(0x4e2c18),step01(-.05,-.2,p.z))}),0xffffff,"cloth"),
    ...sides.map(s=>part(slab([[.1,-.1,.03,.012],[.0,-.13,.06,.02],[-.09,-.08,.03,.01]]),0x8a4a24,"cloth",[s*.105,.25,.02],[0,0,s*10])),["cone",0x3a2014,[.05,.2,.14],[0,.42,-.22],[-38,0,0],"cloth"],
    ["cone",0xd9a23a,[.035,.07,.035],[0,.44,.28],[96,0,0],"plain"],plainBox(0xb32a1e,.015,.05,.09,0,.505,.22),plainBox(0xb32a1e,.03,.05,.02,0,.4,.25),...sides.map(s=>["ball",0x14100c,[.018,.02,.018],[s*.036,.46,.235],[0,0,0],"plain"]),...sides.map(s=>pipe(0xc9923a,.018,.17,s*.05,.09,.02,0,0,0,"plain")),...sides.map(s=>plainBox(0xc9923a,.05,.012,.09,s*.05,.01,.04))],
  coop:[...sides.flatMap(a=>sides.map(b=>timber(0x5b4734,.12,.7,.12,a*.72,.35,b*.5-.15))),timber(0x87755c,1.66,.09,1.24,0,.7,-.15),...repeat(4,i=>timber([RED,RED2][i%2],1.6,.26,.07,0,.88+i*.25,-.74)),...sides.flatMap(s=>repeat(4,i=>timber([RED2,RED][i%2],.07,.26,1.2,s*.78,.88+i*.25,-.15))),
    ...sides.map(s=>timber(RED,.5,1.0,.07,s*.54,1.26,.43)),timber(RED,.6,.35,.07,0,1.58,.43),plainBox(0x17110c,.56,.62,.03,0,1.05,.41),...sides.map(s=>timber(0xc9c2ae,.08,1.06,.1,s*.32,1.24,.45)),timber(0xc9c2ae,.72,.08,.1,0,1.4,.45),
    ...sides.map(s=>tin([0x6b706b,0x7a5b46][s>0?1:0],1.12,.05,1.6,s*.47,2.0,-.13,0,0,-s*28)),timber(0x7d6b57,.42,.05,1.1,0,.36,.92,36),...repeat(5,i=>timber(0x5b4734,.4,.05,.05,0,.14+i*.13,1.28-i*.18,36)),canvas(0xb59a54,1.4,.08,1.05,0,.77,-.15),...repeat(12,i=>pipe(0xc9ae68,.02,.4,wobble(i,.7),.06,.8+wobble(i+2,.5),90,i*33,0,"plain"))],
  nestEgg:[["ball",0xe6d8bc,[.13,.17,.13],[0,.08,0],[70,0,0],"plain"]],
  egg:[...[[-.5,0],[.45,.3],[.05,-.5]].map(([x,z],i)=>["ball",[0xe6d8bc,0xd9b996,0xeee4cf][i],[.8,1.05,.8],[x,.45,z],[70,i*70,0],"plain"]),...repeat(14,i=>pipe(0xb59a54,.05,1.4,wobble(i,.7),.1,wobble(i+4,.7),90,i*31,0,"plain"))],
  friedegg:[["tube",0x2f3435,[2,.16,2],[0,.1,0],[0,0,0],"metal"],pipe(0x3a3f40,.2,1.4,1.6,.16,.4,90,68,0),...[[-.3,.1],[.35,-.25]].flatMap(([x,z],i)=>[["ball",0xf0ebdc,[1.0,.16,.9],[x,.2,z],[0,i*50,0],"plain"],["ball",0xe09a2a,[.4,.26,.4],[x,.28,z],[0,0,0],"plain"]])],
});
FINDS.battery.model="battery"; FINDS.wire.model="wireRoll"; FINDS.hens.model="henCrate"; FINDS.amp.model="amp"; FINDS.board.model="board";

// ---------- The radio at home ----------

Object.assign(MODELS,{
  radioDesk:[timber(0x7d6b57,1.0,.08,1.9,2.2,1.0,-.35),timber(0x6d5a48,.95,.07,1.8,2.2,.52,-.35),...sides.flatMap(a=>sides.map(b=>timber(beam,.09,.76,.09,2.2+a*.42,.62,-.35+b*.86))),canvas(0xc9c2ae,.36,.02,.28,1.95,1.05,.34,0,20),pipe(0xc9a24a,.02,.24,1.95,1.07,.3,90,40,0,"plain"),
    ...tableAt(1.2,-.2,.46,.46,.44,0x7a4438).map(([a,c,s,[x,y,z],r,k])=>[a,c,s,[x,y+.15,z],r,k])],
  radioSet:[part(skin([[-.62,.36],[-.6,.4],[.6,.4],[.62,.36]].map(([z,k])=>softBox(.26*k/.4,.33*k/.4,.05).map(([x,y])=>[x,y+.35,z])),{sharp:30,grain:2,fine:2,paint:rusty(0x5b665e,.3)}),0xffffff,"metal"),plainBox(0x2a302d,.02,.52,1.12,-.265,.35,0),plainBox(0x15191a,.02,.2,.5,-.28,.45,.2),
    ...repeat(6,i=>steel(0x767d78,.02,.02,.3,-.28,.22+i*.05,-.34)),...[[.5,.2,.12],[.3,.2,.09],[.1,.2,.09],[-.12,.45,.1]].map(([z,y,d])=>["tube",0x1f2426,[d,.07,d],[-.3,y,z],[0,0,90],"plain"]),...[[.5,.2],[.3,.2],[.1,.2],[-.12,.45]].map(([z,y])=>plainBox(0xd9d2c0,.02,.04,.012,-.34,y+.02,z)),
    pipe(0x59605f,.05,.6,0,.72,.3,90),...sides.map(s=>pipe(0x59605f,.05,.12,0,.68,.3+s*.28)),
    // A microphone on a stand and headphones.
    pipe(0x3a3f40,.03,.36,-.42,.2,.55,0,0,14),["tube",0x23282a,[.09,.16,.09],[-.47,.42,.55],[0,0,40],"metal"],["tube",0x3a3f40,[.2,.03,.2],[-.38,.02,.55],[0,0,0],"metal"],part(cord([[-.36,.05,-.6],[-.4,.24,-.55],[-.36,.3,-.45],[-.32,.24,-.36],[-.36,.05,-.32]],.025,14),0x23282a,"plain"),...[-.6,-.32].map(z=>["tube",0x23282a,[.15,.07,.15],[-.36,.08,z],[90,0,0],"cloth"])],
  // Broken: the side is off, and its insides hang out.
  radioBroken:[plainBox(0x14110e,.3,.4,.02,0,.36,-.625),...repeat(7,i=>part(cord([[wobble(i,.12),.4+.04*i-.12,-.6],[wobble(i+2,.2)-.1,.3,-.75-.03*i],[wobble(i+5,.3)-.15,.08,-.8-.02*i]],.018,8),[0xa8402a,0xc9a24a,0x2f5a7a,0x3f6b4a][i%4],"plain")),steel(0x5b665e,.5,.03,.62,-.1,.03,-.95,0,16,6),["tube",0x9a8a5a,[.09,.2,.09],[-.3,.06,-.7],[90,40,0],"plain"]],
  radioDial:[plainBox(0xffb45a,.015,.15,.44,-.293,.45,.2),plainBox(0x7a2a10,.012,.15,.012,-.302,.45,.12)],
  radioWires:[part(cord([[.1,.6,-.3],[.3,1.0,-.35],[.42,1.6,-.4],[.42,2.4,-.42]],.022,14),0xc9783a,"metal"),part(cord([[.0,.1,-.62],[-.1,.04,-.85],[.0,.04,-1.0]],.03,8),0xa0302a,"plain"),...MODELS.battery.map(([a,c,s,[x,y,z],r,k])=>[a,c,s.map(v=>v*.8),[z*.8+.05,y*.8,-x*.8-.92+1.7],r,k]).filter(()=>false)],
  radioLight:[["ball",0xff5a2a,[.1,.1,.1],[0,0,0]]],
});

// ---------- Drawing ----------

const PROP_SHADOW={car:[1.1,2.3],carBurnt:[1.1,2.3],bus:[4.7,1.5],tractor:[1.2,1.8],silo:[2.3,2.3],haystack:[1.7,1.3],waterTower:[2.2,2.2],phoneBox:[.7,.7],barricade:[3.3,.6],hydrant:[.35,.35]};
function drawPlaces(hero,far,dt,time) {
  for (const key in PLACES) {
    const place=PLACES[key];
    if (outside(place,hero.x,hero.z)>far) continue;
    for (const [kind,x,z,yaw] of place.props) {
      if (Math.abs(x-hero.x)>far+4 || Math.abs(z-hero.z)>far+4 || Math.hypot(x-hero.x,z-hero.z)>far+4) continue;
      const y=elevation(x,z);
      instance(kind,x,y,z,yaw);
      if (PROP_SHADOW[kind]) addMatrix("contactBox",flatMatrix(x,z,yaw,PROP_SHADOW[kind][0]*1.25,PROP_SHADOW[kind][1]*1.25,.09));
      if (kind==="windpump") instance("windWheel",x+.55*Math.sin(yaw),y+7.3,z+.55*Math.cos(yaw),yaw,1,0,time*.7*(1+.5*Math.sin(time*.23)));
      if (kind==="streetLamp" && night>.1 && Math.floor(x)%4<2 && Math.sin(time*31+x)+Math.sin(time*7.3+x)>-1.2) glowAt(x+1.6*Math.sin(yaw),y+5.4,z+1.6*Math.cos(yaw),1.5);
    }
  }
  for (const key in FINDS) {
    const f=FINDS[key];
    if (found(key) || Math.hypot(f.x-hero.x,f.z-hero.z)>30 || !sameRoom(f,hero)) continue;
    const y=elevation(f.x,f.z)+.14;
    instance(f.model,f.x,y,f.z,.35,1.15);
    if (key==="hens") for (let i=0;i<3;i++) instance("hen",f.x+i*.36-.36,y+.06,f.z+.1*(i-1),.8+i*1.9+.4*Math.sin(time*1.3+i),1.05,.1*Math.max(0,Math.sin(time*2.7+i*2)));
    // A soft light, so you notice it when you are close.
    const near=clamp01((26-Math.hypot(f.x-hero.x,f.z-hero.z))/10);
    addMatrix("warmth",flatMatrix(f.x,f.z,0,(1.5+.2*Math.sin(time*3))*near,(1.5+.2*Math.sin(time*3))*near,.2));
    instance("glint",f.x,y+1.1+.12*Math.sin(time*2.2),f.z,time*1.4,.9*near);
  }
}
MODELS.glint=[["cone",0xffc069,[.2,.24,.2],[0,.12,0],[0,0,0],"plain"],["cone",0xffc069,[.2,.24,.2],[0,-.12,0],[180,0,0],"plain"]];
// Three hens around the coop. They walk a bit, stop and peck.
function drawCoop(piece,base,dt,time) {
  instance("coop",piece.x,base,piece.z,piece.rotation);
  for (let i=0;i<Math.min(3,piece.eggs||0);i++) instance("nestEgg",piece.x+(i-1)*.22*Math.cos(piece.rotation)+.62*Math.sin(piece.rotation),base+.78,piece.z-(i-1)*.22*Math.sin(piece.rotation)+.62*Math.cos(piece.rotation),i);
  if (found("hens")) for (let i=0;i<3;i++) {
    const seed=piece.cx*3+piece.cz*7+i*11, leg=Math.floor(time/4+i*.33), t=(time/4+i*.33)%1;
    const spot=k=>{ const a=hash(k,seed)*6.283, r=1.35+hash(seed,k+5)*1.5; return [piece.x+Math.sin(a)*r,piece.z+Math.cos(a)*r]; };
    const [ax,az]=spot(leg), [bx,bz]=spot(leg+1), go=smoother(clamp01((t-.45)/.5)), walking=t>.45&&t<.95;
    const x=ax+(bx-ax)*go, z=az+(bz-az)*go, turn=Math.atan2(bx-ax,bz-az), old=Math.atan2(ax-spot(leg-1)[0],az-spot(leg-1)[1]);
    if (walkBlocked(x,z,.15) && !homeInterior(x,z)) continue;
    instance("hen",x,elevation(x,z)+(walking?.02*Math.abs(Math.sin(time*16)):0),z,t>.38?turn:old,1.25,walking?.06*Math.sin(time*16):Math.max(0,Math.sin(time*5+i*2))*.75*(Math.sin(time*.9+i)>0?1:0));
    addMatrix("contact",flatMatrix(x,z,0,.26,.26,.05));
  }
}
function drawRadio(time) {
  const [x,z]=[2.28,-.5], y=1.04, {fixed,amp}=game.radio;
  instance("radioDesk",0,0,0,0);
  instance("radioSet",x,y,z,0);
  if (!fixed) instance("radioBroken",x,y,z,0);
  else {
    instance("radioWires",x,y,z,0);
    instance("radioDial",x,y,z,0);
    if (amp) instance("amp",2.3,y,.42,-1.57,.7);
    if (waitingSignal() && Math.sin(time*6)>-.2) { instance("radioLight",x-.28,y+.6,z-.12,0,1.3); glowAt(x-.3,y+.6,z-.12,.5); }
  }
  if (!fixed && found("battery")) instance("battery",2.0,.58,-.2,.4,.75);
  if (!fixed && found("wire")) instance("wireRoll",2.2,.58,-.75,.4,.6);
}
