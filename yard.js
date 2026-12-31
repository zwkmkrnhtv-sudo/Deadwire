// How the big base buildings look. Each one is a list of parts, like everything else, made from old wood,
// tin and whatever could be carried home. Moving bits (a saw blade, flames, smoke) are drawn by drawYard.

const TIN_OLD=[0x6b706b,0x7f7a6e,0x74604f,0x5f6865], BARK=[0x6b5945,0x7a6750,0x5e4d3c,0x8b775c];
const log=(c,w,l,x,y,z,rx=0,ry=0,rz=0)=>["tube",c,[w,l,w],[x,y,z],[rx,ry,rz],"wood"];
const rockAt=(c,w,h,d,x,y,z,turn=0)=>["rockS",c,[w,h,d],[x,y,z],[0,turn,0],"stone"];
// A roof of overlapping sheets. It slopes down to the front, or both ways from a ridge along x.
function sheets(w,run,x,y,z,tilt,colors=TIN_OLD) {
  const n=Math.ceil(w/1.02);
  return repeat(n,i=>tin(colors[(i*3+(i>>1))%colors.length],1.1*w/(n*1.02)+.02,.05,run+wobble(i,.06),x+(i-(n-1)/2)*w/n,y+(i%2)*.02,z,tilt,0,wobble(i+2,.8)));
}
function gableRoof(w,d,y,rise,colors) {  // ridge along x, over a building w by d
  const half=d/2+.28, run=Math.hypot(half,rise)+.08, tilt=Math.atan2(rise,half)*57.3;
  return [...sides.flatMap(s=>sheets(w+.6,run,0,y+rise/2,s*half/2,s*tilt,colors)),steel(0x565c5b,w+.66,.07,.3,0,y+rise+.05,0),
    ...sides.flatMap(s=>sides.map(t=>timber(beam,.1,.14,run,s*(w/2+.22),y+rise/2-.09,t*half/2,t*tilt)))];
}
const gableEnds=(w,d,y,rise,colors)=>sides.flatMap(s=>repeat(Math.round(rise/.26),i=>timber(colors[(i*3+(s>0?1:0))%colors.length],.12,.27,d*(1-(i+.5)*.26/rise),s*(w/2-.06),y+.13+i*.26,0)));
// Lapped boards from u0 to u1 along a wall. turn: along x (front, back) or along z (the sides).
function boarded(u0,u1,y0,y1,at,alongX,colors) {
  const n=Math.round((y1-y0)/.26), l=u1-u0, m=(u0+u1)/2;
  return repeat(n,i=>{ const c=colors[(i*3+(i>>2)+Math.round(u0*5+20))%colors.length], y=y0+(i+.5)*(y1-y0)/n, t=wobble(i+u0,.5); return alongX?timber(c,l,.275,.09,m,y,at,-3,0,t):timber(c,.09,.275,l,at,y,m,t,0,0); });
}
const GREY_BOARDS=[0x7c6c59,0x857562,0x716250,0x8d7d68,0x6b5f51], GREEN_BOARDS=[0x55604e,0x5d6856,0x4c5646,0x636d5b], RED_BOARDS=[0x6a4234,0x744a3b,0x5e3a2e];
const post=(x,z,h,w=.17,c=beam)=>timber(c,w,h,w,x,h/2,z,0,wobble(x+z,3));
const packedEarth=(w,d)=>["ball",0x5a4c3b,[w,.05,d],[0,.0,0],[0,0,0],"cloth"];

Object.assign(MODELS,{
  sawmill:[
    packedEarth(6.1,4.2),
    ...[-2.7,0,2.7].flatMap(x=>[post(x,-1.7,3.3),post(x,1.6,2.6)]),timber(beam,5.7,.2,.17,0,3.3,-1.7),timber(beam,5.7,.2,.17,0,2.6,1.6),
    ...[-2.7,0,2.7].map(x=>timber(old,.12,.16,3.7,x,3.03,-.05,11.8)),...sheets(6,4.0,0,3.17,-.05,11.8),
    ...boarded(-2.7,2.7,.2,2.1,-1.78,true,GREY_BOARDS),timber(beam,1.5,.1,.1,-2.05,2.5,-1.7,0,0,42),timber(beam,1.5,.1,.1,2.05,2.5,-1.7,0,0,-42),
    // The bench, its rails and a log on the way to the blade
    ...[-1.9,-.4,1.1].flatMap(x=>sides.map(s=>timber(beam,.14,.8,.14,x,.4,s*.42+.1))),...sides.map(s=>timber(0x6d5c4a,4.0,.14,.2,-.3,.84,s*.4+.1)),...sides.map(s=>steel(0x59605f,4.0,.06,.07,-.3,.94,s*.4+.1)),
    ...repeat(4,i=>timber(old,.12,.08,1.0,-2.0+i*1.12,.8,.1)),log(BARK[1],.5,1.9,-1.35,1.22,.1,0,0,90),log(0xb0946c,.44,1.93,-1.35,1.22,.1,0,0,90),timber(0xb0946c,1.3,.1,.44,.95,1.03,.1),
    // The engine, its belt and a fuel can
    steel(0x5a6250,.8,.62,.6,.3,.42,-1.1),steel(dark,.5,.3,.45,.3,.86,-1.1),pipe(0x3a3f40,.1,1.0,.62,1.3,-1.25),pipe(iron,.42,.12,-.18,.55,-1.1,0,0,90),canvas(0x2a2622,.05,.06,1.1,-.2,.86,-.55,38),steel(0x7a3a2c,.3,.4,.2,1.1,.22,-1.35),
    // Logs waiting, planks done, sawdust
    ...repeat(6,i=>log(BARK[i%4],.36,1.7,-2.35+(i%3)*.38+(i>2?.19:0),.2+(i>2?.32:0),-.95+wobble(i,.05),90)),
    ...repeat(12,i=>timber([0xa08a68,0x94805f,0xab9572][i%3],1.9,.075,.27,1.9+wobble(i,.05),.12+Math.floor(i/3)*.09,-.6+(i%3)*.3,0,wobble(i,2))),timber(beam,.1,.08,1.0,1.3,.05,-.3),timber(beam,.1,.08,1.0,2.5,.05,-.3),
    ["ball",0xb79d6e,[1.5,.42,1.1],[.35,.04,.75],[0,20,0],"cloth"],["ball",0xa88e62,[.8,.26,.7],[1.1,.04,1.0],[0,0,0],"cloth"],
    ...repeat(4,i=>["tube",[0x77746b,0x8a8679][i%2],[.5,.24,.44],[2.35,.13+(i>2?.22:0),.75+(i%3)*.4],[0,i*30,0],"stone"]),steel(amber,.34,.22,.04,-2.7,1.9,1.71),
  ],
  sawBlade:[steel(0x9aa09c,.035,.86,.86,0,0,0),steel(0x9aa09c,.036,.86,.86,0,0,0,45),steel(0x8a908c,.037,.86,.86,0,0,0,22.5),steel(0x8a908c,.038,.86,.86,0,0,0,67.5),pipe(0x4a4f4f,.2,.16,0,0,0,0,0,90)],
  smelter:[
    packedEarth(4.3,4.2),
    // A stone tower with an iron mouth, hooped with old steel
    masonry(0x6d6b64,2.6,.5,2.5,-.35,.25,-.45),
    ...repeat(6,j=>repeat(4,k=>{ const a=k*90+(j%2?0:0), w=2.3-j*.17, [dx,dz]=[[0,1],[1,0],[0,-1],[-1,0]][k]; return masonry([0x7d7a70,0x6d6b64,0x8a8679,0x625f57][(j+k)%4],dx?.5:w,.36,dx?w-.4:.5,-.35+dx*(w/2-.25),.66+j*.36,-.45+dz*(w/2-.25),0,wobble(j+k,1.2)); })).flat(),
    plainBox(0x1c1512,1.2,2.0,1.2,-.35,1.4,-.45),
    ...[1.2,2.0].map((y,i)=>[steel(0x54443a,2.24-i*.36,.1,.06,-.35,y,.7-i*.18),...sides.map(s=>steel(0x54443a,.06,.1,2.2-i*.36,-.35+s*(1.12-i*.18),y,-.45))]).flat(),
    bricks(0x6b4538,1.05,1.7,1.05,-.35,3.55,-.45),bricks(0x5e3b30,1.2,.2,1.2,-.35,4.4,-.45),
    steel(0x3a3633,.95,.72,.1,-.35,.95,.74),steel(iron,1.1,.12,.14,-.35,1.36,.75),...sides.map(s=>steel(iron,.12,.8,.14,-.35+s*.52,.95,.75)),
    // The pouring trough and a mould with bars in it
    steel(0x4a4542,.36,.12,.9,-.35,.5,1.2,14),steel(0x54504b,1.0,.2,.6,-.35,.14,1.62),...repeat(3,i=>steel(0x7d8486,.22,.1,.46,-.65+i*.3,.24,1.62)),
    // Bellows, ore, wood and bars that are done
    timber(old,.7,.08,.95,1.35,.95,-.6,0,8,12),canvas(0x4f3d30,.6,.3,.85,1.35,.76,-.6,0,8,6),timber(old,.7,.08,.95,1.35,.56,-.6,0,8),pipe(iron,.12,.5,.92,.72,-.55,0,0,90),post(1.7,-.6,1.5,.13),
    ...repeat(9,i=>rockAt([0x7a5a48,0x6f6a66,0x8a6a50][i%3],.42,.34,.38,1.25+wobble(i,.42),.14+(i>5?.24:0),.85+wobble(i+4,.4),i*50)),timber(beam,1.5,.3,.08,1.3,.15,1.45),timber(beam,.08,.3,1.3,.52,.15,.85),
    ...repeat(6,i=>steel([0x828a8c,0x757d80][i%2],.6,.1,.2,-1.55+(i%2)*.02,.12+Math.floor(i/2)*.11,1.25+(i%2)*.26)),
    ...repeat(5,i=>log(BARK[i%4],.2,1.0,-1.75,.12+(i>2?.18:0),-1.2+(i%3)*.22+(i>2?.11:0),0,0,90)),
  ],
  smokehouse:[
    packedEarth(4.1,4.0),
    ...repeat(3,j=>[...sides.map(s=>masonry([0x7d7a70,0x6d6b64,0x8a8679][j],2.7,.3,.34,0,.15+j*.28,s*1.0-.3,0,wobble(j+s,1))),...sides.map(s=>masonry([0x6d6b64,0x8a8679,0x7d7a70][j],.34,.3,1.9,s*1.2,.15+j*.28,-.3))]).flat(),
    ...boarded(-1.25,-.42,.85,2.35,.72,true,RED_BOARDS),...boarded(.42,1.25,.85,2.35,.72,true,RED_BOARDS),...boarded(-1.25,1.25,.85,2.35,-1.32,true,RED_BOARDS),...sides.flatMap(s=>boarded(-1.3,.7,.85,2.35,s*1.25,false,RED_BOARDS)),
    ...sides.flatMap(s=>[timber(beam,.16,2.35,.16,s*1.25,1.2,.72),timber(beam,.16,2.35,.16,s*1.25,1.2,-1.32),timber(beam,.1,1.6,.12,s*.44,1.55,.76)]),
    timber(0x5a4838,.82,1.5,.08,0,1.58,.74),...[1.15,2.0].map(y=>steel(iron,.7,.07,.1,.02,y,.79)),steel(iron,.05,.2,.1,.3,1.6,.8),
    ...gableRoof(2.5,2.1,2.35,.95).map(([sh,c,sz,[x,y,z],r,k])=>[sh,c,sz,[x,y,z-.3],r,k]),...gableEnds(2.5,2.0,2.35,.95,RED_BOARDS).map(([sh,c,sz,[x,y,z],r,k])=>[sh,c,sz,[x,y,z-.3],r,k]),
    steel(0x59605f,.5,.4,.5,0,3.42,-.3),steel(0x4c5355,.7,.07,.7,0,3.72,-.3),
    // A rack outside, with meat drying on it
    ...sides.flatMap(s=>[timber(beam,.09,1.7,.09,s*.8,.82,1.5,10),timber(beam,.09,1.7,.09,s*.8,.82,1.72,-10)]),log(BARK[1],.08,1.9,0,1.6,1.61,0,0,90),...repeat(6,i=>canvas([0x6a3328,0x7a4030,0x55281f][i%3],.2,.55+.1*(i%2),.06,-.62+i*.25,1.28,1.61,0,wobble(i,14))),
    ...repeat(7,i=>log(BARK[i%4],.17,.85,1.62,.1+Math.floor(i/3)*.16,-.8+(i%3)*.2+(i>2&&i<6?.1:0),0,0,90)),
  ],
  greenhouse:[
    ...sides.flatMap(s=>[masonry(0x77746a,5.8,.36,.24,0,.18,s*1.82),masonry(0x6d6b64,.24,.36,3.6,s*2.8,.18,0)]),
    // Beds
    ...[-1.05,1.05].flatMap(z=>[plainBox(0x3b2c20,5.2,.3,1.0,0,.18,z),...sides.map(s=>timber(old,5.3,.34,.07,0,.19,z+s*.53))]),timber(0x75644e,5.4,.06,.8,0,.06,0),
    // A frame of old window bars
    ...repeat(7,i=>{ const x=-2.76+i*.92; return [...sides.map(s=>steel(0x6f7672,.07,1.75,.07,x,1.2,s*1.8)),...sides.map(s=>steel(0x6f7672,.07,.07,2.1,x,2.52,s*.91,s*27))]; }).flat(),
    ...[.95,2.05].flatMap(y=>sides.map(s=>steel(0x6f7672,5.6,.06,.06,0,y,s*1.8))),steel(0x59605f,5.75,.1,.14,0,3.0,0),...sides.map(s=>steel(0x6f7672,5.6,.05,.05,0,2.55,s*.9)),
    ...sides.flatMap(s=>[steel(0x6f7672,.06,.06,3.6,s*2.76,2.05,0),...[-.45,.45].map(z=>steel(0x6f7672,.07,2.0,.07,s*2.76,1.2,z)),steel(0x6f7672,.06,.9,.06,s*2.76,2.5,0)]),
    // Here and there a pane is gone and a board or a sheet covers it
    timber(old,.9,.95,.05,-1.38,1.5,1.83,0,0,2),canvas(0x8f9488,.9,.03,1.95,1.38,2.54,-.92,-27),timber(0x857562,.88,.5,.05,2.3,.7,-1.83),
    pipe(0x4a4f4f,.05,5.3,0,2.3,-.2,0,0,90),...repeat(5,i=>canvas(0x7a6750,.02,.5,.02,-2+i,2.05,-.2)),
    steel(0x5a6a6a,.42,.5,.42,-2.3,.32,2.25),timber(old,.6,.3,.4,2.2,.17,2.25,0,12),...repeat(3,i=>["tube",0x8a5a40,[.24,.24,.24],[1.4+i*.27,.13,2.22],[0,0,0],"cloth"]),
  ],
  greenhouseGlass:[
    ...sides.map(s=>plainBox(0x93a89f,5.5,1.0,.02,0,1.5,s*1.8)),
    ...sides.map(s=>plainBox(0x9fb3aa,5.5,.02,1.95,0,2.52,s*.9,s*27)),...sides.map(s=>plainBox(0x93a89f,.02,1.6,3.5,s*2.76,1.22,0)),
  ],
  tank:[
    packedEarth(4.0,4.0),
    ...sides.flatMap(a=>sides.map(b=>[masonry(0x716f64,.42,.3,.42,a*1.15,.1,b*1.15),timber(beam,.2,2.1,.2,a*1.1,1.1,b*1.1,-b*2.5,0,a*2.5)])).flat(),
    ...sides.flatMap(s=>[timber(beam,2.7,.2,.2,0,2.15,s*1.0),timber(old,2.7,.11,.11,0,1.1,s*1.14,0,0,s*36),timber(old,.11,.11,2.7,s*1.14,1.1,0,s*36)]),...repeat(6,i=>timber(GREY_BOARDS[i%5],.42,.09,2.7,-1.08+i*.43,2.3,0)),
    // The tank: barrel staves in steel hoops
    pipe(0x5f6865,2.1,1.7,0,3.2,0,0,0,0,"sheet"),...repeat(18,i=>{ const a=i*20/57.3; return timber(GREY_BOARDS[i%5],.38,1.72,.09,Math.sin(a)*1.06,3.2,Math.cos(a)*1.06,0,i*20); }),...[2.55,3.15,3.8].map(y=>pipe(0x54443a,2.26,.07,0,y,0)),
    pipe(0x33443f,1.95,.05,0,3.95,0,0,0,0,"plain"),
    // Rain runs in from a spread sheet, and out through a tap with a hose
    ...sides.map(s=>timber(beam,.12,3.0,.12,s*1.2,3.85,-1.12)),...sheets(2.8,1.7,0,4.75,-.75,24),
    pipe(iron,.1,2.2,.6,1.35,1.05),steel(0x7a3a2c,.2,.06,.2,.6,.75,1.2),pipe(0x4d5a44,.08,1.2,1.1,.06,1.4,90,60),pipe(0x4d5a44,.08,.8,.68,.1,1.25,90),
    ...repeat(7,i=>steel(0x6a6f6b,.5,.05,.05,-1.35,.35+i*.32,0,0,90)),...sides.map(s=>steel(0x6a6f6b,.06,2.4,.06,-1.35,1.25,s*.24)),steel(0x8a908c,.5,.45,.5,1.5,.22,-.9),
  ],
  station:[
    // An army tent with one side open, a desk, a board and a chair
    ...repeat(9,i=>timber([0x6d5a48,0x75644e][i%2],3.7,.07,.4,0,.04,-1.6+i*.4)),
    ...sides.flatMap(s=>[canvas(0x5a6148,1.95,.05,3.7,s*.92,2.62,0,0,0,-s*21),canvas([0x535a43,0x5f664d][s>0?1:0],.05,2.2,3.6,s*1.78,1.15,0,0,0,s*3),pipe(old,.09,2.95,0,1.48,s*1.75),canvas(0x4c523d,.3,.26,3.66,s*1.8,2.2,0)]),
    canvas(0x565d45,3.5,2.3,.05,0,1.15,-1.78),...repeat(3,i=>canvas(0x565d45,2.6-i*.95,.3,.05,0,2.4+i*.24,-1.78)),...sides.map(s=>canvas(0x4f563f,.55,2.1,.06,s*1.48,1.08,1.78,0,s*20)),
    timber(0x7d6b57,2.2,.08,.85,.35,.86,-1.15),...sides.flatMap(a=>sides.map(b=>timber(beam,.08,.84,.08,.35+a*1.0,.43,-1.15+b*.34))),
    steel(0x3f4a48,.62,.46,.46,-.2,1.14,-1.3),plainBox(0x6fae8f,.48,.32,.02,-.2,1.16,-1.06),steel(dark,.55,.05,.24,-.2,.93,-.88),...repeat(3,i=>pipe(0x8fa39a,.09,.26,.55+i*.17,1.03,-1.2,0,0,0,"plain")),steel(0x8a908c,.24,.34,.24,1.15,1.07,-1.15),pipe(0x3a3f40,.1,.34,1.15,1.34,-1.08,30),
    canvas(0xb9b09a,.4,.02,.3,.75,.92,-.95,0,20),canvas(0xa9a08a,.36,.02,.28,.4,.93,-.92,0,-12),
    timber(0x6d5a48,.07,1.35,1.5,-1.6,1.45,-.6),...repeat(7,i=>canvas([0xb9b09a,0xa58f78,0x8f9a8a][i%3],.03,.3+.06*(i%2),.26,-1.55,1.2+(i%2)*.5,-1.15+Math.floor(i/2)*.34,wobble(i,8))),...repeat(3,i=>canvas(0x7a3428,.02,.02,.5,-1.52,1.45+wobble(i,.2),-.8+i*.22,wobble(i,40))),
    timber(old,.5,.07,.5,.3,.5,-.25),...sides.flatMap(a=>sides.map(b=>timber(beam,.06,.5,.06,.3+a*.2,.25,-.25+b*.2))),steel(0x4c5355,.5,.95,.6,1.4,.48,.2),steel(0x59605f,.44,.03,.02,1.4,.7,.51),steel(0x59605f,.44,.03,.02,1.4,.35,.51),
    ["tube",0x7a6236,[.2,.26,.2],[0,2.35,-.2],[0,0,0],"metal"],pipe(0x33393a,.03,.4,0,2.65,-.2),
    ...sides.flatMap(s=>[0,1].map(k=>canvas(0x9a8c68,.02,.02,1.5,s*2.0,1.3,(k?1:-1)*1.1,(k?1:-1)*35,s*60))),
  ],
  infirmary:[
    ...repeat(9,i=>timber([0x6d5a48,0x75644e][i%2],3.5,.07,.4,0,.04,-1.6+i*.4)),
    ...sides.flatMap(s=>[canvas(0x9c9a86,2.0,.05,3.6,s*.9,2.5,0,0,0,-s*25),canvas([0x8f8d7a,0x98967f][s>0?1:0],.05,2.0,3.5,s*1.76,1.05,0,0,0,s*3),pipe(old,.09,2.9,0,1.45,s*1.7),canvas(0x87856f,.05,.28,3.56,s*1.84,1.98,0)]),
    canvas(0x928f7b,3.5,2.05,.05,0,1.02,-1.74),...repeat(4,i=>canvas(0x928f7b,2.8-i*.8,.22,.05,0,2.15+i*.2,-1.74)),...sides.map(s=>canvas(0x8a8873,.6,2.0,.06,s*1.42,1.02,1.74,0,s*24)),
    ...sides.flatMap(s=>[canvas(0x4a6a4e,.34,.03,1.05,s*.95,2.51,.1,0,0,-s*25),canvas(0x4a6a4e,1.05,.03,.34,s*.95,2.515,.1,0,0,-s*25)]),
    ...sides.flatMap(s=>[...[-.75,.75].flatMap(z=>[-.3,.3].map(x=>pipe(0x6f7672,.05,.5,s*.95+x,.26,-.45+z))),canvas(0x6a7058,.72,.12,1.8,s*.95,.54,-.45),canvas(0xa9a792,.6,.12,.36,s*.95,.64,-1.12),canvas(s>0?0x5f6a60:0x7a705c,.76,.07,1.05,s*.95,.62,-.1)]),
    timber(0x7d6b57,.62,.7,.45,0,.35,-1.35),steel(0xb7b3a4,.4,.26,.3,0,.83,-1.35),canvas(0x4a6a4e,.16,.05,.31,0,.97,-1.35),pipe(0x8a908c,.04,1.7,.42,.85,-.95),canvas(0xa8b0a4,.16,.3,.08,.42,1.55,-.88),
    timber(old,.7,.4,.5,-1.1,.2,1.95,0,10),canvas(0xa09c86,.5,.12,.35,-1.1,.44,1.95,0,10),
    ...sides.flatMap(s=>[0,1].map(k=>canvas(0x9a8c68,.02,.02,1.4,s*2.0,1.1,(k?1:-1)*1.1,(k?1:-1)*35,s*60))),
  ],
  shed:[
    masonry(0x66645c,5.7,.34,3.6,0,.05,-.05),...repeat(9,i=>timber([0x6d5a48,0x75644e][i%2],5.6,.05,.4,0,.23,-1.65+i*.4)),
    ...boarded(-2.75,-1.0,.25,2.6,1.65,true,GREY_BOARDS),...boarded(1.0,2.75,.25,2.6,1.65,true,GREY_BOARDS),...boarded(-2.75,2.75,.25,2.6,-1.75,true,GREY_BOARDS),...sides.flatMap(s=>boarded(-1.75,1.65,.25,2.6,s*2.75,false,GREY_BOARDS)),
    ...sides.flatMap(s=>[timber(beam,.2,2.7,.2,s*2.75,1.35,1.65),timber(beam,.2,2.7,.2,s*2.75,1.35,-1.75),timber(beam,.17,2.5,.2,s*1.02,1.3,1.68)]),timber(beam,2.3,.24,.2,0,2.55,1.68),timber(beam,5.7,.16,.2,0,2.64,1.66),
    // Double doors, one ajar, with crates and sacks behind
    plainBox(0x1a1714,1.95,2.2,.05,0,1.35,1.5),...repeat(3,i=>timber([0x5a4838,0x64503e][i%2],.32,2.15,.08,-.82+i*.32,1.33,1.7)),timber(beam,.95,.14,.06,-.5,.75,1.76),timber(beam,.95,.14,.06,-.5,1.95,1.76),timber(beam,.12,1.5,.05,-.5,1.35,1.77,0,0,-38),
    ...repeat(3,i=>timber([0x64503e,0x5a4838][i%2],.32,2.15,.08,.95+i*.1,1.33,1.82+i*.3,0,-72)),
    ...gableRoof(5.5,3.4,2.65,1.15,[0x5d6462,0x686b65,0x73695c,0x616763]),...gableEnds(5.5,3.4,2.65,1.15,GREY_BOARDS),
    timber(0x7d6b57,.8,.7,.7,2.2,.36,2.15,0,8),timber(beam,.84,.08,.74,2.2,.7,2.15,0,8),timber(0x87755c,.6,.5,.55,2.15,.98,2.15,0,-10),...repeat(3,i=>["ball",[0x94875f,0x8a7d58][i%2],[.62,.34,.44],[-2.1+i*.28,.18+(i===2?.26:0),2.12-(i===2?.05:0)],[0,i*30,0],"cloth"]),
    ["tube",0x5c6649,[.56,.84,.56],[-1.35,.44,2.15],[0,0,0],"metal"],steel(0x59605f,.36,.22,.12,0,2.85,1.78),
  ],
  armory:[
    cement(0x6b6962,3.7,.3,3.5,0,.08,-.1),
    ...sides.flatMap(s=>[tin(TIN_OLD[s>0?0:3],.08,2.4,3.3,s*1.78,1.4,-.1),...repeat(6,i=>steel(0x565c5b,.05,2.4,.05,s*1.83,1.4,-1.6+i*.6))]),tin(0x656b66,3.6,2.4,.08,0,1.4,-1.75),
    ...sides.flatMap(s=>[steel(iron,.16,2.6,.16,s*1.76,1.4,1.52),steel(iron,.16,2.6,.16,s*1.76,1.4,-1.72)]),steel(iron,3.6,.18,.16,0,2.62,1.52),
    ...sheets(3.9,3.8,0,2.86,-.1,5),
    // The wall of weapons and a counter with a vice, a whetstone and a lamp
    timber(0x5f4f3f,3.4,1.5,.07,0,1.75,-1.66),...[1.35,2.05].map(y=>timber(beam,3.3,.07,.12,0,y,-1.58)),
    ...repeat(3,i=>[log(0x7d6146,.06,1.3,-1.35+i*.32,1.7,-1.56,0,0,wobble(i,8)),steel(0x8d9390,.24,.14,.06,-1.3+i*.32,2.22,-1.55)]).flat(),
    steel(0x7c8280,.1,.95,.03,-.25,1.8,-1.56,0,0,14),timber(0x4a3a2c,.09,.26,.05,-.1,1.24,-1.56,0,0,14),...[.25,.75].map((x,i)=>[timber(0x6b4f38,.1,.75,.06,x,1.62,-1.56,0,0,i?-10:8),steel(0x4c5355,.62,.07,.06,x+.02,1.98,-1.56)]).flat(),
    steel(0x5f6a5c,.55,.62,.1,1.35,1.78,-1.56),steel(0x6a7058,.34,.24,.34,1.35,2.28,-1.5),
    timber(0x6d5a48,2.3,.1,.8,.35,.98,-1.1),...sides.flatMap(a=>sides.map(b=>timber(beam,.1,.9,.1,.35+a*1.05,.5,-1.1+b*.3))),steel(0x59605f,.26,.2,.32,-.5,1.12,-1.0),["tube",0x8a8679,[.5,.14,.5],[.95,1.28,-1.05],[90,0,0],"stone"],steel(0x3a3f40,.1,.3,.24,.95,1.1,-1.05),
    ...sides.map(s=>steel([0x55656a,0x4c5b60][s>0?1:0],.62,1.7,.55,-1.3,1.1,.1+s*.33)),...sides.map(s=>steel(0x33393b,.02,.3,.3,-.98,1.6,.1+s*.33)),
    timber(0x5c6649,.9,.42,.5,1.15,.45,.75,0,10),timber(0x4c5539,.94,.08,.54,1.15,.68,.75,0,10),timber(0x5c6649,.7,.34,.45,1.2,.88,.72,0,-6),
    ...repeat(5,i=>["ball",[0x94875f,0x8a7d58,0x9c906c][i%3],[.72,.3,.42],[1.15+(i%2)*.36-(i>3?.1:0),.15+Math.floor(i/2)*.24,1.75],[0,wobble(i,8),0],"cloth"]),
    steel(0x33393b,1.5,.42,.05,-.55,2.62,1.63),...repeat(3,i=>plainBox(0xb8a874,.26,.05,.02,-.95+i*.4,2.62,1.67)),
  ],
  tower:[
    ...sides.flatMap(a=>sides.map(b=>[masonry(0x716f64,.6,.4,.6,a*1.62,.12,b*1.62),log(0x5e4d3c,.32,4.8,a*1.5,2.4,b*1.5,b*-2.6,0,a*2.6),log(0x5e4d3c,.24,2.6,a*1.36,5.8,b*1.36)])).flat(),
    ...sides.flatMap(s=>[1.3,2.9].flatMap((y,k)=>[timber(0x6d5c4a,3.2-k*.12,.16,.14,0,y,s*(1.62-k*.08)),timber(0x6d5c4a,.14,.16,3.2-k*.12,s*(1.62-k*.08),y,0)])),
    ...sides.flatMap(s=>[timber(old,3.3,.13,.1,0,2.1,s*1.6,0,0,s*27),timber(old,3.3,.13,.1,0,2.1,-s*1.6,0,0,s*27),timber(old,.1,.13,3.3,s*1.6,2.1,0,s*27),timber(old,.1,.13,3.3,-s*1.6,3.7,0,s*27)]),
    // The platform
    ...sides.map(s=>timber(beam,3.5,.22,.22,0,4.42,s*1.3)),...repeat(8,i=>timber(GREY_BOARDS[i%5],.44,.1,3.5,-1.55+i*.443,4.57,0,0,wobble(i,.6))),
    ...sides.flatMap(s=>[...repeat(3,i=>timber(GREY_BOARDS[(i+2)%5],3.4,.26,.09,0,4.82+i*.29,-1.62*s,0,0,wobble(i+s,1)))]).slice(0,3),
    ...sides.flatMap(s=>repeat(3,i=>timber(GREY_BOARDS[(i+1)%5],.09,.26,3.3,s*1.62,4.82+i*.29,0,wobble(i+s*3,1)))),
    timber(old,1.15,.13,.12,-1.1,5.5,1.62),timber(old,1.15,.13,.12,1.1,5.5,1.62),...sides.map(s=>repeat(2,i=>timber(GREY_BOARDS[i],1.1,.26,.09,s*1.12,4.84+i*.29,1.62))).flat(),
    ["ball",0x94875f,[.7,.3,.4],[-1.1,4.78,-1.2],[0,20,0],"cloth"],timber(0x7d6b57,.5,.4,.4,1.15,4.83,-1.15,0,15),pipe(0x8f7a4a,.3,.3,1.25,6.35,1.25),
  ],
  // Its roof goes away while you are up there.
  towerRoof:[...sides.map(s=>timber(beam,3.3,.16,.16,0,7.05,s*1.36)),...gableRoof(3.0,3.0,7.12,.95,[0x5b4a3a,0x65533f,0x524233]),...gableEnds(3.0,2.9,7.12,.95,GREY_BOARDS),steel(iron,.05,1.0,.05,.6,8.5,0),canvas(0x7e2f26,.6,.36,.03,.92,8.75,0,0,0,-4)],
  towerLadder:[...sides.map(s=>timber(old,.09,5.6,.09,s*.27,2.72,1.95,-4)),...repeat(13,i=>timber(pale,.56,.07,.08,0,.35+i*.4,2.12-.028*i))],
});
Object.assign(MODELS,{
  steel:repeat(6,i=>["box",[0x8f989a,0x7f888b][i%2],[1.7,.26,.42],[(i%2)*.04,.16+Math.floor(i/2)*.29,(i%2-.5)*.5+(i>3?.0:0)],[0,wobble(i,4),0],"metal"]),
  jerky:repeat(5,i=>["box",[0x6a3328,0x7a4030,0x55281f][i%3],[.36,1.5+.2*(i%2),.12],[(i-2)*.36,.85,wobble(i,.12)],[wobble(i,6),0,wobble(i+2,7)],"cloth"]),
});
PIECE_MODELS.tower=["tower","towerRoof","towerLadder"];
PIECE_MODELS.sawmill=["sawmill"];
PIECE_MODELS.greenhouse=["greenhouse","greenhouseGlass"];

// ---------- What moves ----------

const YARD_FIRE={ smelter:[-.35,.75,.62], smokehouse:null };
const YARD_SMOKE={ smelter:[-.35,4.6,-.45], smokehouse:[0,3.8,-.3], sawmill:[.62,1.9,-1.25] };
let smokeWait=0;
// Draws a big building. Gives false for pieces that are drawn the plain way.
function drawYard(piece,base,dt,time) {
  const {kind,x,z,rotation:yaw}=piece;
  const grid=SETTINGS.pieces[kind].grid;
  if (!grid && !SETTINGS.pieces[kind].size) return false;
  const s=Math.sin(yaw), c=Math.cos(yaw), put=(name,dx,y,dz,turn=0,size=1,tilt=0)=>instance(name,x+dx*c+dz*s,base+y,z+dz*c-dx*s,yaw+turn,size,tilt);
  put(kind,0,0,0);
  if(grid) {
    if(kind==="press") put("pressHead",0,piece.job && piece.powered?1.27+.29*Math.sin(time*5):1.56,0);
    if(kind==="conveyor" && piece.powered) put("parcel",0,.32,1-2*game.powerClock);
    drawPowered(piece,put,time);
    if(piece.powered && !["conveyor","gridLight","controlMast"].includes(kind)) put("online",0,kind==="press"?.52:.83,kind==="press"?.93:.67);
    return true;
  }
  if (kind==="tower") { put("towerLadder",0,0,0); if (towerOf(game.hero)!==piece) put("towerRoof",0,0,0); }
  if (kind==="sawmill") put("sawBlade",.25,.98,.1,0,1,piece.job && !piece.paused?time*26:.4);
  if (kind==="greenhouse") {
    put("greenhouseGlass",0,0,0);
    if (piece.planted) for (let i=0;i<5;i++) for (const dz of [-1.05,1.05]) instance(piece.growth>=1?"ripe":"sprouts",x+(i-2)*1.0*c+dz*s,base+(piece.growth>=1?.05:.3),z+dz*c-(i-2)*1.0*s,yaw+i,piece.growth>=1?.55:.6,0,0,.3+piece.growth*1.2);
  }
  const at=YARD_SMOKE[kind];
  if (piece.job && !piece.paused && at) {
    if (kind==="smelter") { drawFire(x+YARD_FIRE.smelter[0]*c+YARD_FIRE.smelter[2]*s,base+YARD_FIRE.smelter[1],z+YARD_FIRE.smelter[2]*c-YARD_FIRE.smelter[0]*s,HEARTH_FIRE,1,dt,time,0); if (night>.1) glowAt(x-.35*c+1.4*s,base+1,z+1.4*c+.35*s,1.2); }
    piece.puff=(piece.puff||0)-dt;
    if (piece.puff<=0) { piece.puff=kind==="sawmill"?.5:.32; dustAt(x+at[0]*c+at[2]*s,at[1],z+at[2]*c-at[0]*s,kind==="sawmill"?0x5a5852:0x77746c,1,.7,1.9,.5); }
  }
  return true;
}

// Power and production. Stationary assemblies share the same weathered surfaces
// as the mill. Only the ram, parcels and indicators move.
MODELS.solarRack=[
  ...sides.flatMap(s=>[cement(0x696963,.33,.23,1.24,.65*s,.1,0),steel(iron,.1,1.15,.12,.65*s,.6,0)]),
  steel(0x92928a,1.96,.14,1.76,0,1.18,0,24),
  ...repeat(24,i=>{
    const d=(Math.floor(i/6)-1.5)*.406;
    return plainBox(i%5?0x283845:0x344953,.293,.051,.385,(i%6-2.5)*.311,1.276-d*.407,d*.914,24);
  }),steel(dark,.6,.51,.3,0,.49,.43),plainBox(amber,.39,.09,.04,0,.58,.59)
];
MODELS.dynamo=[
  steel(dark,1.86,.24,1.51,0,.13,0),tin(army,1.53,.91,1.19,0,.66,0),
  ...sides.flatMap(s=>[pipe(iron,.09,1.23,s*.86,.64,.65),pipe(iron,.09,1.23,s*.86,.64,-.65),pipe(iron,.09,1.36,s*.86,1.25,0,90)]),
  ...repeat(7,i=>steel(dark,.65,.049,.1,-.34,.4+i*.089,.59)),
  tin(rust,.64,.34,.86,.27,1.25,-.08),pipe(dark,.18,.77,-.55,1.3,-.25),
  steel(iron,.54,.49,.14,.42,.71,.61),plainBox(amber,.34,.12,.05,.42,.77,.7)
];
MODELS.bank=[
  steel(iron,1.8,.22,1.26,0,.13,0),
  ...repeat(3,i=>[tin(dark,.51,1.14,1.04,(i-1)*.56,.79,0),
    steel(army,.49,.23,1.13,(i-1)*.56,1.19,0),pipe(amber,.12,.15,(i-1)*.56,1.4,.28)]).flat(),
  steel(rust,1.37,.06,.12,0,1.49,.28),...repeat(2,i=>steel(iron,1.77,.08,1.13,0,.38+i*.52,0))
];
MODELS.press=[
  tin(army,1.73,.65,1.54,0,.36,0),steel(dark,1.85,.13,1.62,0,.75,0),
  ...sides.flatMap(s=>[pipe(iron,.16,1.35,s*.71,1.39,.36),pipe(iron,.16,1.35,s*.71,1.39,-.44)]),
  tin(rust,1.81,.41,1.41,0,2,0),pipe(dark,.46,.59,0,2.25,0),
  ...repeat(6,i=>steel(i%2?dark:amber,.15,.22,.05,i*.23-.58,2,.72,0,0,-24)),
  steel(iron,.68,.38,.16,-.35,.43,.81),...repeat(5,i=>steel(dark,.53,.024,.05,-.35,.31+i*.053,.91))
];
MODELS.pressHead=[pipe(iron,.32,.72,0,.39,0),steel(dark,1.05,.2,.9,0,0,0)];
MODELS.conveyor=[
  ...sides.map(s=>steel(iron,.16,.3,2,s*.64,.16,0)),
  ...repeat(9,i=>pipe(i%2?0x424746:dark,.205,1.18,0,.17,i*.22-.88,0,0,90)),
  ...sides.map(s=>plainBox(amber,.17,.04,.86,.24*s,.29,0,0,-s*39))
];
MODELS.parcel=[timber(old,.73,.45,.54,0,.23,0),steel(iron,.12,.49,.58,0,.23,0)];
MODELS.gears=[pipe(iron,1.26,.31,0,.93,0,90),pipe(dark,.48,.36,0,.93,0,90),
  ...repeat(10,i=>steel(iron,.24,.31,.26,.68*Math.sin(i*Math.PI/5),.93+.68*Math.cos(i*Math.PI/5),0,0,0,-36*i))];
MODELS.online=[plainBox(0x9fe5b4,.31,.11,.08,0,0,0)];
