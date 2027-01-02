// The rich places on the map (outposts.js) and the mast you put there: how they look and sound.

const seamRock=(n,k,x,z,ry)=>part(skin(repeat(7,i=>{ const t=i/6, w=k*(.35+.75*Math.sin(Math.min(1,t*.8+.24)*2.6))*(1-.5*t); return repeat(11,j=>{ const a=j/11*6.2832, r=w*(1+.24*noisy(Math.sin(a)*2+n,t*3,Math.cos(a)*2,1.7)+.16*Math.sin(a*3+n+t*2)); return [Math.sin(a)*r*1.25,t*k*1.15,Math.cos(a)*r]; }); }),{sharp:22,fine:1,grain:1,paint:p=>{
  const band=Math.abs(((p.y+p.x*.55+p.z*.2)*2.3+n+.35*noisy(p.x*2,p.y*2,p.z*2,3))%1-.5), rust=noisy(p.x*1.6,p.y*1.6,p.z*1.6,7), base=shade(0x5f5d57,.72+.5*rust);
  return band<.05?shade(0x8f6a45,.7+.5*rust):band<.1?blend(base,shade(0x5f3c28,.85),.7):rust>.7?blend(base,shade(0x5f3c28,.8),.45):base; }}),0xffffff,"stone",[x,-.12*k,z],[0,ry,0]);
const heap=(c,x,z,w,h,d,n)=>part(skin(repeat(5,i=>{ const t=i/4; return repeat(16,j=>{ const a=j/16*6.2832, r=(1-t*.86)*(1+.13*Math.sin(a*3+n)+.08*Math.sin(a*7+n*2)); return [Math.sin(a)*r*w,h*Math.sin(t*1.5708),Math.cos(a)*r*d]; }); }),{sharp:60,fine:1,grain:1,paint:p=>shade(c,.62+.7*noisy(p.x*3,p.y*3,p.z*3,11))}),0xffffff,"cloth",[x,-.05,z]);
const surveyStake=(x,z,ry=0)=>[timber(0xb7a27a,.06,1.15,.06,x,.55,z,0,ry,3),canvas(0xd2622a,.2,.07,.02,x+.1,1.02,z,0,ry,-8)];
Object.assign(MODELS,{
  veinSpot:[seamRock(1,1.5,-2.6,-1.4,20),seamRock(4,1.05,-.6,-2.7,110),seamRock(7,.8,1.5,-2.2,200),seamRock(9,1.25,3.0,.2,300),seamRock(12,.55,-3.2,1.2,40),seamRock(15,.45,1.9,1.9,160),
    ...repeat(22,i=>["rockS",[0x6a675f,0x7c4a2e,0x8a6a48,0x55534d][i%4],[.2+.14*(i%3),.13,.2+.1*(i%2)],[wobble(i,4.4),.04,wobble(i+7,3.6)],[0,i*47,0],"stone"]),
    // A test pit somebody began, with the tools still there
    heap(0x4c3a2c,.2,.6,1.5,.34,1.1,3),timber(0x8a7552,.05,1.3,.05,1.0,.62,.5,0,0,24),steel(0x6a6f6c,.5,.06,.07,1.24,1.2,.5,0,0,24),...surveyStake(-1.4,2.3,20),...surveyStake(3.9,-1.9,200)],
  soilSpot:[...[[-3.2,-2],[-1.1,-2.3],[1.1,-2],[3.1,-2.2]].map(([x,z],i)=>part(skin(repeat(13,k=>{ const t=k/12, z0=z+t*5.4, end=Math.min(1,Math.sin(Math.PI*(.06+.88*t))*2.2), h=end*(.15+.05*Math.sin(t*19+i)+.03*Math.sin(t*41+i*3)); return [[-.72,-.05],[-.5,h*.7],[-.16,h],[.2,h*.95],[.52,h*.65],[.74,-.05]].map(([a,y],m)=>[x+a*(.55+.45*end)+.1*Math.sin(t*7+i*2)+.05*Math.sin(t*31+m*2.3),y,z0]); }).reverse(),{sharp:70,fine:1,grain:1,paint:p=>shade(0x432c0a,.3+.95*noisy(p.x*6,p.y*6,p.z*6,12))}),0xffffff,"cloth")),
    ...repeat(60,i=>["rockS",[0x2e1f09,0x3a280d,0x4a3413][i%3],[.07+.05*(i%3),.06+.04*(i%2),.08+.04*(i%4)],[-3.2+2.1*(i%4)+wobble(i,.75),.07+.08*(i%2),-1.9+5*((i*13%60)/60)],[i*40,i*71,0],"stone"]),
    ...repeat(44,i=>["blade",[0x6f8a3c,0x8a9a4a,0x5d7a38][i%3],[.2,.42+.16*(i%3),.2],[-3.2+2.1*(i%4)+wobble(i,.25),.3,-1.8+4.6*((i*7%44)/44)],[8,i*61,6],"plain"]),
    timber(0x6d5743,.09,1.9,.09,4.3,.95,-.6),timber(0x6d5743,1.5,.07,.07,4.3,1.45,-.6,0,0,2),canvas(0x7a6a52,1.1,.62,.08,4.3,1.28,-.58,2),["ball",0xb9a67c,[.32,.36,.32],[4.3,1.86,-.6],[0,0,0],"cloth"],part(lathe([[0,.38],[.03,.36],[.05,.19],[.2,.15],[.22,.02]],{n:16,sharp:50}),0x8a7344,"cloth",[4.3,1.98,-.6],[0,0,5]),
    ...surveyStake(-4.3,2.6,15),...surveyStake(4.2,3.1,120)],
  woodSpot:[part(lathe([[-.1,1.55],[.08,1.28],[.3,1.02],[.62,.9],[.96,.87],[1.0,.84]],{n:26,sharp:50,fine:1,lean:y=>[0,0],bump:(a,y)=>1+(.16*Math.sin(a*7)+.09*Math.sin(a*13+2))*Math.max(.3,1-y),paint:p=>shade(0x4f4033,.6+.8*noisy(p.x*3,p.y*.8,p.z*3,9))}),0xffffff,"wood",[-.6,0,-.8]),
    part(lathe([[0,.84],[.02,.83]],{n:26,sharp:50,fine:1,paint:p=>{ const r=Math.hypot(p.x,p.z); return shade(r>.76?0x5b4938:0xb08f62,.74+.26*Math.abs(Math.sin(r*46+.6*noisy(p.x*3,0,p.z*3,3)))); }}),0xffffff,"wood",[-.6,1.0,-.8]),
    ...repeat(7,i=>{ const a=i*.9+.2; return part(cord([[-.6+Math.sin(a)*1.1,.2,-.8+Math.cos(a)*1.1],[-.6+Math.sin(a)*1.9,.14,-.8+Math.cos(a)*1.9],[-.6+Math.sin(a+.16)*2.8,-.06,-.8+Math.cos(a+.16)*2.8]],.15-.01*i,10),0x4f4033,"wood"); }),
    // The trunk lies next to it, half sawn into lengths
    ...repeat(3,i=>part(lathe([[0,.62],[.02,.66],[.6,.65],[1.2,.63],[1.7,.62-.03*i],[1.72,.58-.03*i]],{n:20,sharp:50,fine:1,paint:p=>p.y<.01||p.y>1.71?shade(0xb08f62,.74+.26*Math.abs(Math.sin(Math.hypot(p.x,p.z)*46))):shade(0x54463a,.6+.8*noisy(p.x*4,p.y,p.z*4,9))}),0xffffff,"wood",[2.0+i*.12,.6-.03*i,-2.6+i*1.95],[90,0,4*i])),
    ...repeat(16,i=>["box",0xc2a271,[.16,.03,.1],[1.2+wobble(i,1.6),.05,wobble(i+4,3)],[0,i*40,0],"wood"]),...surveyStake(-3.2,1.9,40),...surveyStake(3.9,2.8,200)],
  oilSpot:[part(lathe([[0,1.9],[.012,1.84],[.016,.02]],{n:30,sharp:80,bump:a=>1+.16*Math.sin(a*3)+.08*Math.sin(a*5+1)}),0x0b0c0d,"plain",[-.9,.05,.5],[0,0,0]),part(lathe([[0,.8],[.01,.76],[.014,.02]],{n:22,sharp:80,bump:a=>1+.14*Math.sin(a*2+1)}),0x0b0c0d,"plain",[2.2,.05,1.7]),
    ...repeat(18,i=>["rockS",[0x2b2927,0x3a3733,0x4a463f][i%3],[.28,.16,.24],[-.9+Math.sin(i*.35)*(2.2+wobble(i,.25)),.04,.5+Math.cos(i*.35)*(2.0+wobble(i+2,.25))],[0,i*50,0],"stone"]),
    // An old hand pump and what it filled
    steel(0x5a5f5c,.5,.1,.5,1.6,.05,-1.9),pipe(0x6c726e,.14,1.3,1.6,.7,-1.9),steel(0x6c726e,.9,.07,.07,1.75,1.3,-1.9,0,0,-14),pipe(0x6c726e,.08,.5,1.85,.95,-1.9,0,0,90),
    ...[[2.9,-2.1,0],[3.5,-1.6,40],[2.7,-1.3,80]].map(([x,z,r],i)=>part(lathe([[0,.27],[.02,.29],[.3,.28],[.32,.295],[.34,.28],[.6,.28],[.62,.295],[.64,.28],[.86,.29],[.88,.27]],{n:22,sharp:40,fine:1,paint:chipped([0x3e5560,0x7a3a2a,0x55584a][i],.7)}),0xffffff,"metal",i===2?[x,.28,z]:[x,0,z],i===2?[90,r,0]:[0,r,0])),...surveyStake(-3.6,-1.2,10),...surveyStake(.6,3.6,150)],
  // The mast: a lattice of pipes on a concrete foot, a flag, an antenna, a lamp, and a box for the switches
  outpostMast:[cement(0x77746a,1.2,.22,1.2,0,.08,0),...sides.flatMap(a=>sides.map(b=>pipe(0x6c726e,.06,4.7,a*.24,2.5,b*.24,b*-2.4,0,a*2.4))),
    ...repeat(7,i=>{ const y=.6+i*.62, w=.5-.05*i; return [...sides.map(s=>steel(0x5b615d,w,.035,.035,0,y,s*w/2,0,0,(i%2?1:-1)*0)),...sides.map(s=>steel(0x5b615d,.035,.035,w,s*w/2,y,0)),...sides.map(s=>steel(0x4f5552,.03,.72,.03,0,y+.31,s*w/2,0,0,(i%2?1:-1)*36))]; }).flat(),
    pipe(0x8a8f8b,.045,1.9,0,5.6,0),...[5.5,5.9,6.3].map((y,i)=>steel(0x8a8f8b,.9-.2*i,.025,.025,0,y,0,0,i*40)),steel(0x4b5a4c,.44,.6,.24,.02,1.25,.3),plainBox(0x232826,.36,.02,.01,.02,1.4,.425),["box",0xe0954a,[.12,.05,.02],[-.08,1.16,.425],[0,0,0],"plain"],part(cord([[.1,.95,.34],[.3,.5,.5],[.5,.06,.4]],.022,10),0x1d2122,"plain"),
    ...repeat(6,i=>canvas([0x8d8364,0x9a8f6e][i%2],.66,.24,.38,Math.sin(i*1.05)*.98,.11,Math.cos(i*1.05)*.98,0,i*60,0))],
  outpostFlag:[canvas(0xb4552a,1.1,.62,.02,.62,0,0),canvas(0xe6dcc0,1.1,.12,.025,.62,0,0)],
  outpostLamp:[["ball",0xffc27a,[.12,.12,.12],[0,0,0],[0,0,0],"glow"]],
  outpostBroken:[cement(0x77746a,1.2,.22,1.2,0,.08,0),...sides.flatMap(a=>sides.map(b=>pipe(0x6c726e,.06,1.5+.3*a,a*.26,.9,b*.26,b*-3,0,a*3))),...repeat(4,i=>pipe(0x6c726e,.06,3.2,1.7+(i%2)*.3,.3+.16*(i>>1),-.4+(i>>1)*.3,0,20,82)),...repeat(5,i=>steel(0x5b615d,.035,.5,.035,.6+i*.55,.4,-.1,0,20,20*(i%2?1:-1))),canvas(0x9a4a28,1.0,.5,.02,2.9,.1,.5,86,20,0),steel(0x4b5a4c,.44,.6,.24,-.5,.34,.6,70,0,20)],
});
Object.assign(PIECE_MODELS,{ outpostMast:["outpostMast","outpostFlagPicture"] });
MODELS.outpostFlagPicture=movedTo(MODELS.outpostFlag,0,4.5,0,[0,0,0],1);
const DEPOSIT_BARE={ vein:3.4, soil:4.2, oldwood:3, oil:3.6 };       // so close nothing else grows
const DEPOSIT_LOOK={ vein:"veinSpot", soil:"soilSpot", oldwood:"woodSpot", oil:"oilSpot" };
function drawDeposits(here,far) {
  for (const d of DEPOSITS) if (Math.hypot(d.x-here.x,d.z-here.z)<far+5) {
    instance(DEPOSIT_LOOK[d.kind],d.x,elevation(d.x,d.z),d.z,0);
    addMatrix("contactBox",flatMatrix(d.x,d.z,0,9,7,.06));
  }
}
Object.assign(SOUNDS,{
  outpost:()=>{ [0,.16,.32].forEach((d,i)=>tone(330*(1+i*.25),330*(1+i*.25),.3,.1,"triangle",d)); hiss(500,.3,.2,.8,"lowpass"); },
});
// The flag turns with the wind, and the lamp blinks slowly at night.
function drawMast(piece,base,time) {
  const broken=piece.hp<=1, {x,z}=piece;
  instance(broken?"outpostBroken":"outpostMast",x,base,z,piece.rotation||0);
  if (broken) return;
  instance("outpostFlag",x,base+4.55,z,.6+.22*Math.sin(time*1.3+x),1,.05*Math.sin(time*2.1),.06*Math.sin(time*2.7));
  if (night>.1 && Math.sin(time*2)>.2) { instance("outpostLamp",x,base+6.6,z,0); glowAt(x,base+6.6,z,.9); }
}
