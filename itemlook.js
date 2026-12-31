// Things you carry, as they look in the menus and on the ground. Clothes, food and small finds with soft, round shapes.

// ---------- Soft shapes, one unit big ----------

const orb=lathe(repeat(11,i=>{ const a=i/10*Math.PI; return [-Math.cos(a)*.5,Math.max(.001,Math.sin(a)*.5)]; }),{n:16,sharp:80});
// A stuffed box with round edges: bags, pouches, folded clothes. hard: how square it is.
const pillow=hard=>skin(repeat(13,i=>{
  const u=Math.cos(i/12*Math.PI), k=Math.pow(Math.max(0,1-Math.pow(Math.abs(u),hard)),1/hard);
  return repeat(28,j=>{ const a=j/28*6.2832, s=Math.sin(a), c=Math.cos(a), r=.5*k/Math.pow(Math.pow(Math.abs(s),hard)+Math.pow(Math.abs(c),hard),1/hard)+.0005; return [s*r,-u*.5,c*r]; });
}),{sharp:75});
const puffBox=pillow(6), puffBag=pillow(3.4);
const stuffed=(shape,c,w,h,d,x,y,z,surface="cloth",rx=0,ry=0,rz=0)=>[shape,c,[w,h,d],[x,y,z],[rx,ry,rz],surface];
const belting=(line,wide,c,thick=.05,surface="cloth")=>part(sweep(line,()=>[[-wide/2,-thick],[wide/2,-thick],[wide/2,thick],[-wide/2,thick]],{steps:18}),c,surface);
// A trunk of a body: a lathe squeezed flat, open where the neck was.
const torso=(profile,c,wide=1.55)=>part(lathe(profile,{n:26,flat:wide,sharp:70}),c,"cloth");

const SADDLE=0x5b4230, DRAB=0x565c44, DUST_CLOTH=0x7d6d52, WEBBING=0x3a352c;

// ---------- Food ----------

const leafy=(c,long,wide,x,y,z,ry,tilt)=>part(slab([[0,-.02,.02,.01],[long*.35,-wide,wide,.02],[long*.7,-wide*.7,wide*.7,.015],[long,-.01,.01,.004]]),c,"plain",[x,y,z],[tilt,ry,0]);
const fruit=(x,y,z,s,c=0x7c2329)=>[stuffed(orb,c,s,s,s,x,y,z,"plain"),stuffed(orb,0x3a1418,s*.24,s*.14,s*.24,x+s*.1,y+s*.46,z+s*.05,"plain")];
const cutOfMeat=(lean,fat,bone)=>[stuffed(orb,fat,2.05,.5,1.5,0,.42,0,"plain"),stuffed(orb,lean,1.86,.56,1.3,.02,.47,.02,"plain"),stuffed(orb,fat,.62,.5,.2,.1,.52,-.1,"plain",0,24),stuffed(orb,fat,.5,.5,.1,-.42,.52,.26,"plain",0,-32),
  part(lathe([[0,.17],[.5,.17],[.52,.1],[.3,.09]],{n:12}),bone,"plain",[.62,.3,-.18])];
Object.assign(MODELS,{
  berry:[...[[0,.3,0,.62],[.52,.28,.16,.56],[-.5,.3,.1,.6],[.2,.27,.58,.54],[-.26,.26,.6,.5],[.26,.3,-.5,.58],[-.3,.3,-.46,.55],[.08,.74,.08,.56],[-.34,.7,.3,.46]].flatMap(([x,y,z,s],i)=>fruit(x,y,z,s,[0x7c2329,0x8f2d2c,0x651c28][i%3])),leafy(0x55643a,.95,.26,.5,.7,-.2,60,62),leafy(0x647044,.85,.24,-.42,.78,-.2,-50,58)],
  meat:cutOfMeat(0x7e302c,0xc9ad92,0xcfc4ac),
  steak:[...cutOfMeat(0x4e2c1c,0x8a5f3c,0xb8a688),...repeat(4,i=>stuffed(puffBox,0x24150e,.05,.05,.86-.16*Math.abs(i-1.5),-.6+i*.4,.735-.035*Math.abs(i-1.5),.04,"plain",0,28))],
  jerky:repeat(5,i=>part(sweep([[-.95+wobble(i,.1),.1,0],[-.4,.24+wobble(i,.08),.12],[.2,.08,-.1],[.85+wobble(i+3,.16),.24,.08]],t=>{ const w=(.13+.05*Math.sin(t*9+i*2)+.03*Math.sin(t*23+i))*Math.min(1,.35+Math.min(t,1-t)*9); return [[-w,-.045],[w,-.045],[w*.92,.045],[-w*.92,.045]]; },{steps:16,side:[0,0,1]}),[0x43201a,0x54281d,0x3a1c17,0x4a241b,0x5c2d20][i],"plain",[wobble(i,.1),i%2*.16,(i-2)*.3],[0,wobble(i+2,16),0])),
  food:[part(lathe([[0,.02],[0,.66],[.05,.7],[.1,.66],[1.7,.66],[1.75,.7],[1.8,.66],[1.76,.62],[1.76,.02]],{n:24}),0x9a9e98,"metal"),part(lathe([[.2,.672],[1.6,.672]],{n:24,sharp:70}),0x8a3f2c,"plain"),part(lathe([[.62,.682],[1.22,.682]],{n:24,sharp:70}),0xcdbf9c,"plain"),part(lathe([[.8,.69],[1.04,.69]],{n:24,sharp:70}),0x5b5138,"plain")],
  ration:[stuffed(puffBox,0x575a41,1.75,1.05,1.25,0,.55,0,"cloth"),stuffed(puffBox,0x4b4e38,1.8,.2,1.3,0,1.05,0,"cloth"),plainBox(0xb9ad8a,.95,.4,.02,0,.56,.635),...repeat(3,i=>plainBox(0x45422f,.7-i*.14,.05,.02,-.06*i,.67-i*.11,.65)),belting([[-.5,1.17,.66],[-.5,1.18,0],[-.5,1.17,-.66]],.14,WEBBING,.02)],
});

// ---------- Plants and small supplies ----------

Object.assign(MODELS,{
  fiber:[...repeat(18,i=>part(sweep([[wobble(i,.3),0,wobble(i+5,.3)],[wobble(i,.13),.9,wobble(i+5,.13)],[wobble(i,.4)+wobble(i+3,.2),1.9+wobble(i+9,.25),wobble(i+5,.4)]],t=>circle(5,.045*(1-t*.6)),{steps:8}),[0x8f8653,0x767848,0xa39661][i%3],"plain")),part(lathe([[.72,.24],[.76,.3],[.98,.3],[1.02,.24]],{n:14}),0x6b5133,"cloth")],
  seed:[part(lathe([[0,.02],[0,.5],[.12,.66],[.5,.72],[.85,.52],[1,.3],[1.1,.3],[1.3,.5],[1.26,.44],[1.1,.2]],{n:20,sharp:80,bump:(a,y)=>1+.05*Math.sin(a*7)*y}),0x9a8562,"cloth"),part(lathe([[.98,.3],[1.02,.36],[1.1,.36],[1.14,.3]],{n:14}),0x5a4630,"cloth"),...repeat(11,i=>stuffed(orb,[0xb59a5e,0x8b6f3c,0xc9b178][i%3],.2,.1,.13,.5+wobble(i,.5),.06,.72+wobble(i+4,.34),"plain",0,i*47))],
  papers:[...repeat(5,i=>part(slab([[-.8,-.6,.6,.012,.02],[.8,-.6,.6,.012,.02]]),[0xb9b096,0xc8bfa4,0xa89f86][i%3],"plain",[wobble(i,.1),.1+i*.05,wobble(i+3,.08)],[0,wobble(i+1,13),90])),...repeat(6,i=>plainBox(0x4f4a3e,.9-(i%3)*.16,.012,.045,wobble(4,.1)-(i%3)*.08,.33,-.4+i*.15)),stuffed(orb,0x6e4a30,.34,.015,.34,.42,.335,.36,"plain"),belting([[-.72,.32,-.5],[-.8,.2,-.55],[-.72,.06,-.5]],.12,0x7b807a,.02,"metal")],
  lightbulb:[part(lathe([[.72,.3],[.86,.31],[1.05,.42],[1.3,.6],[1.55,.68],[1.8,.63],[2,.46],[2.1,.24],[2.13,.01]],{n:22,sharp:80}),0xd9d2b6,"plain"),part(lathe([[.1,.05],[.12,.16],[.2,.27],...repeat(9,i=>[.24+i*.055,i%2?.31:.27]),[.74,.3]],{n:18,sharp:60}),0x8f7f52,"metal"),part(lathe([[0,.01],[.02,.1],[.12,.12]],{n:12}),0x2f3030,"plain")],
  kit:[stuffed(puffBox,0xc4c1b1,1.95,1.25,.95,0,.64,0,"metal"),stuffed(puffBox,0xb2af9f,1.99,.08,.99,0,.86,0,"metal"),plainBox(0x3f7150,.62,.2,.03,0,.44,.475),plainBox(0x3f7150,.2,.62,.031,0,.44,.475),...sides.map(s=>steel(0x6d7370,.16,.26,.08,s*.66,.84,.48)),belting([[-.42,1.24,0],[-.36,1.5,0],[.36,1.5,0],[.42,1.24,0]],.14,0x4a4c46,.03,"metal")],
  // A roll of canvas with tools in its pockets
  mendkit:[stuffed(puffBag,DUST_CLOTH,2,.62,1.1,0,.34,0,"cloth",0,0,0),stuffed(puffBag,0x6b5c44,2.04,.3,.5,0,.52,-.32),...sides.map(s=>belting([[s*.55,.05,.6],[s*.55,.72,.35],[s*.55,.74,-.3],[s*.55,.1,-.6]],.13,SADDLE,.025)),steel(0x8d9694,.1,.1,1.1,-.2,.74,.25,0,8),timber(0x7a5636,.14,.14,.6,-.12,.74,.86,0,8),steel(0x8d9694,.12,.06,1.2,.22,.72,.2,0,-7),part(lathe([[0,.16],[.1,.2],[.34,.2],[.44,.16]],{n:14}),0x8d3b2b,"cloth",[.1,.8,-.35],[0,0,90])],
});
PIECE_MODELS.patch=["mendkit"]; delete PIECE_MODELS.seed; delete PIECE_MODELS.fiber;

// ---------- Clothes, folded or standing as if somebody were inside ----------

const sleeve=(s,c,wide=.27)=>part(sweep([[s*.44,1.84,0],[s*.74,1.56,.02],[s*.88,1.02,.1],[s*.86,.46,.22]],t=>circle(12,wide*(1-.28*t),wide*(1.05-.3*t)),{steps:14,sharp:80}),c,"cloth");
const jacketBody=c=>torso([[.08,.38],[.1,.46],[.5,.47],[1.1,.46],[1.6,.47],[1.86,.42],[2,.3],[2.06,.2]],c,1.5);
MODELS.jacket=[jacketBody(DRAB),...sides.map(s=>sleeve(s,0x50563f)),part(lathe([[1.94,.24],[2.02,.3],[2.2,.32],[2.22,.27],[2.05,.2]],{n:18,flat:1.25,sharp:70}),0x474c38,"cloth"),plainBox(0x2e302a,.05,1.75,.03,0,1.06,.475),
  ...sides.flatMap(s=>[stuffed(puffBox,0x4c5240,.42,.4,.12,s*.36,.52,.42),stuffed(puffBox,0x434938,.44,.12,.15,s*.36,.72,.42),stuffed(puffBox,0x4c5240,.34,.32,.1,s*.33,1.44,.41)]),part(lathe([[.06,.4],[.08,.485],[.2,.485],[.22,.4]],{n:26,flat:1.5}),0x41463a,"cloth")];
MODELS.vest=[torso([[.1,.4],[.12,.48],[.9,.5],[1.5,.46],[1.72,.38],[1.74,.3]],0x4d5140,1.42),stuffed(puffBox,0x575b48,1.05,1.15,.3,0,1,.42),...sides.map(s=>belting([[s*.42,1.62,.44],[s*.46,2.02,.14],[s*.46,2.02,-.14],[s*.42,1.6,-.42]],.26,0x444836,.05)),
  ...repeat(3,i=>[stuffed(puffBox,0x474b39,.3,.5,.2,-.36+i*.36,.62,.62),stuffed(puffBox,0x3b3f30,.32,.14,.23,-.36+i*.36,.84,.62)]).flat(),...repeat(3,i=>plainBox(0x3b3f30,.98,.05,.02,0,1.18+i*.14,.575)),belting([[-.72,.6,.1],[-.6,.62,.42],[.6,.62,.42],[.72,.6,.1]],.12,0x393c30,.02)];
const boot=s=>[part(sweep([[s*.46,1.55,-.3],[s*.46,1.1,-.3],[s*.46,.62,-.28],[s*.46,.38,-.12]],t=>circle(16,.27-.02*Math.sin(t*3),.32+.05*t),{steps:12,sharp:80}),SADDLE,"cloth"),stuffed(puffBag,SADDLE,.56,.5,1.28,s*.46,.34,.12),stuffed(puffBag,0x4c3627,.55,.4,.5,s*.46,.31,.5),stuffed(puffBox,0x2a2622,.6,.16,1.36,s*.46,.09,.12,"plain"),
  part(lathe([[1.46,.27],[1.5,.33],[1.62,.33],[1.64,.26]],{n:18,flat:.86}),0x3f2f24,"cloth",[s*.46,0,-.3]),...repeat(5,i=>cord([[s*.46-.15,.66+i*.17,.02-i*.035],[s*.46,.7+i*.17,.09-i*.045],[s*.46+.15,.74+i*.17,.02-i*.035]],.045,4)).map(shape=>part(shape,0xb5a583,"cloth")),stuffed(puffBag,0x6b4f3a,.26,.8,.14,s*.46,1.06,-.0,"cloth",-8)];
MODELS.boots=sides.flatMap(boot);
MODELS.pack=[stuffed(puffBag,DUST_CLOTH,1.5,1.75,.95,0,.92,0),stuffed(puffBag,0x6e5f46,1.56,.62,1.08,0,1.56,.02,"cloth",6),stuffed(puffBag,0x6b5d45,1.1,.75,.42,0,.6,.5),...sides.map(s=>belting([[s*.42,1.6,.56],[s*.42,1.25,.6],[s*.42,.95,.72]],.13,SADDLE,.02)),...sides.map(s=>steel(0x8a7c58,.18,.13,.05,s*.42,1.08,.69)),belting([[-.2,1.84,0],[-.12,2.06,0],[.12,2.06,0],[.2,1.84,0]],.1,SADDLE,.03)];
MODELS.bigpack=[stuffed(puffBag,DRAB,1.55,2.2,1.05,0,1.12,0),stuffed(puffBag,0x474d3a,1.62,.6,1.2,0,2.1,.03,"cloth",5),...sides.map(s=>stuffed(puffBag,0x50563f,.5,1.15,.75,s*.88,.75,0)),stuffed(puffBag,0x50563f,1.05,.85,.42,0,.72,.56),part(lathe([[-.92,.02],[-.92,.26],[-.85,.29],[.85,.29],[.92,.26],[.92,.02]],{n:18}),0x7a6c50,"cloth",[0,2.5,0],[0,0,90]),
  ...sides.map(s=>belting([[s*.45,2.76,.12],[s*.45,2.5,.36],[s*.45,1.9,.66],[s*.45,1.3,.66]],.12,WEBBING,.02)),...sides.map(s=>steel(0x8a7c58,.17,.12,.05,s*.45,1.5,.68))];
MODELS.helmet=[part(lathe([[.42,.9],[.46,.94],[.7,.93],[1,.86],[1.25,.68],[1.42,.42],[1.48,.16],[1.49,.01]],{n:26,flat:.88,sharp:80}),0x555b43,"cloth"),part(lathe([[.4,.86],[.42,1],[.5,1.02],[.54,.92]],{n:26,flat:.88}),0x474c39,"cloth"),part(lathe([[.62,.95],[.64,.965],[.74,.95],[.75,.93]],{n:26,flat:.88}),0x2f3029,"cloth"),...sides.map(s=>belting([[s*.74,.46,.1],[s*.66,.1,.2],[0,-.12,.32]],.09,WEBBING,.02))];
MODELS.guards=sides.flatMap(s=>[stuffed(puffBag,0x3f4035,.66,1.5,.42,s*.5,.8,0),part(skin(repeat(9,i=>{ const t=i/8, w=.3*Math.sin(.35+t*2.44); return repeat(9,k=>{ const a=(k/8-.5)*2.3; return [Math.sin(a)*w*1.15,t*.8,Math.cos(a)*(.2+w*.35)]; }).concat(repeat(9,k=>{ const a=(.5-k/8)*2.3; return [Math.sin(a)*w,t*.8,Math.cos(a)*(.1+w*.35)]; })); }),{sharp:60}),0x4a4f49,"metal",[s*.5,.44,.06]),...[.34,1.26].map(y=>part(lathe([[0,.34],[.02,.36],[.12,.36],[.14,.34]],{n:18,flat:1}),WEBBING,"cloth",[s*.5,y,0],[0,0,0],[1,1,.72]))]);
MODELS.lampcap=[part(lathe([[.4,.72],[.42,.76],[.62,.76],[.85,.68],[1.02,.46],[1.08,.16],[1.09,.01]],{n:24,sharp:80}),0x34393a,"cloth"),stuffed(puffBox,0x2b2f30,1.05,.07,.75,0,.44,.85,"cloth",8),part(lathe([[.6,.765],[.62,.785],[.76,.775],[.77,.75]],{n:24}),0x1f2222,"cloth"),steel(0x565c5b,.36,.28,.2,0,.72,.8),part(lathe([[0,.12],[.06,.15],[.1,.13]],{n:16}),0xfff0c8,"glow",[0,.72,.88],[90,0,0])];

const mushroomCap=(x,z,k,c)=>[part(lathe([[0,.2],[.05,.24],[.6,.17],[.95,.16]],{n:14,sharp:80}),0xc9bda0,"plain",[x,0,z],[0,0,0],[k,k,k]),part(lathe([[.86,.1],[.84,.62],[.9,.68],[1.05,.64],[1.24,.46],[1.36,.22],[1.39,.01]],{n:20,sharp:80,bump:(a,y)=>1+.04*Math.sin(a*3+x)}),c,"plain",[x,0,z],[4,x*30,-5],[k,k,k])];
MODELS.mushroom=[...mushroomCap(0,0,1.05,0x7d5230),...mushroomCap(.82,.42,.68,0x8f6238),...mushroomCap(-.72,.46,.56,0x6e4729)];
// A skin, spread flat with its legs out, and folded over once
const pelt=(k)=>lathe([[0,.01],[0,.92*k],[.05,.95*k],[.09,.9*k],[.1,.01]],{n:40,sharp:70,flat:1.35,bump:a=>.82+.3*Math.pow(Math.abs(Math.cos(a*2)),3)*(1+.3*Math.cos(a))+.03*Math.sin(a*11)});
MODELS.hide=[part(pelt(1),0x5e4430,"cloth",[0,.06,0],[2,14,0]),part(pelt(.78),0x7a5b3f,"cloth",[.08,.15,.06],[-3,40,4]),part(pelt(.5),0x8a6a4a,"cloth",[-.05,.24,0],[3,-10,-3])];

// ---------- Tools and bottles that were too square ----------

const barEnd=(line,c,wide,steps=18)=>part(sweep(line,()=>circle(6,wide),{steps,sharp:30}),c,"metal");
Object.assign(MODELS,{
  pry:[barEnd([[0,.12,0],[0,.9,0],[0,1.72,0],[0,1.98,.08],[0,2.06,.3],[0,1.92,.5]],0x6b2f24,.1,26),part(slab([[0,-.05,.05,.1],[.3,-.02,.03,.13]]),0x8d9694,"metal",[0,1.94,.48],[118,0,0]),part(slab([[0,-.05,.05,.1],[.34,-.015,.02,.15]]),0x8d9694,"metal",[0,.14,0],[180,0,0]),part(lathe([[.35,.11],[.36,.13],[1.05,.13],[1.06,.11]],{n:12}),0x23211f,"cloth")],
  wrench:[stuffed(puffBox,0x7f8886,.3,1.35,.12,0,1.02,0,"metal"),part(lathe([[-.09,.2],[-.09,.36],[-.06,.39],[.06,.39],[.09,.36],[.09,.2],[-.09,.2]],{n:20,inside:false,sharp:30}),0x7f8886,"metal",[0,.24,0],[90,0,0]),stuffed(puffBag,0x7f8886,.66,.42,.17,0,1.76,0,"metal"),...sides.map(s=>stuffed(puffBox,0x7f8886,.24,.46,.17,s*.235,1.98,0,"metal",0,0,-s*4))],
  glue:[part(lathe([[0,.02],[0,.5],[.08,.56],[1.02,.56],[1.16,.5],[1.3,.24],[1.42,.2]],{n:22,sharp:60}),0xc9bfa2,"plain"),part(lathe([[.3,.57],[.9,.57]],{n:22}),0x7c3527,"plain"),part(lathe([[1.4,.22],[1.46,.24],[1.62,.2],[2.05,.05],[2.08,.01]],{n:16,sharp:60}),0xb1642f,"plain")],
  plastic:[part(lathe([[0,.02],[0,.42],[.06,.48],[1.1,.48],[1.34,.36],[1.5,.17],[1.56,.17],[1.57,.2],[1.76,.2],[1.78,.01]],{n:20,sharp:55}),0xaeb8b4,"plain",[-.35,0,-.2]),part(lathe([[1.555,.205],[1.77,.21]],{n:16}),0x7c3527,"plain",[-.35,0,-.2]),stuffed(puffBox,0x7f96a0,1.15,.6,.85,.5,.3,.35,"plain"),stuffed(puffBox,0x5f7682,1.2,.12,.9,.5,.62,.35,"plain")],
  cable:[...repeat(5,i=>part(lathe(repeat(9,k=>{ const a=k/8*6.2832; return [Math.sin(a)*.1,.72+Math.cos(a)*.1]; }),{n:26,sharp:80}),[0x26292a,0x303435][i%2],"plain",[wobble(i,.05),.1+i*.17,wobble(i+4,.05)],[wobble(i,3),0,wobble(i+2,3)])),...sides.map(s=>part(lathe(repeat(9,k=>{ const a=k/8*6.2832; return [Math.sin(a)*.12,.17+Math.cos(a)*.05]; }),{n:14,sharp:80}),0x9c6a3a,"cloth",[s*.72,.45,0],[90,0,0],[1,1,2.6])),part(cord([[.7,.8,.2],[1,.7,.5],[1.05,.2,.7],[.8,.06,.95]],.17,14),0x26292a,"plain"),steel(0xb08a4a,.08,.08,.3,.68,.07,1.08,0,-40)],
});
for (const key of ["pry","wrench","glue","plastic","cable"]) delete PIECE_MODELS[key];

// ---------- The crops in your plots: young plants with real leaves ----------

const cropLeaf=slab([[0,-.03,.03,.012],[.3,-.1,.1,.02],[.62,-.15,.15,.016],[.88,-.09,.09,.01],[1,-.01,.01,.003]]);
MODELS.sprouts=[-.55,0,.55].flatMap((x,a)=>[-.55,0,.55].flatMap((z,b)=>{ const k=.8+.3*(((a*5+b*3)%4)/3); return repeat(7,i=>part(cropLeaf,[0x55683a,0x64763f,0x495c35][i%3],"plain",[x+wobble(a+b*3,.06),.02,z+wobble(b+a*2,.06)],[0,i*51+a*30+b*17,18+(i%3)*17],[k,k,k])); }));
const POT_LEAF=slab([[0,-.05,.05,.02],[.5,-.16,.16,.03],[1,-.2,.2,.02],[1.5,-.1,.1,.012],[1.75,-.01,.01,.004]]);
