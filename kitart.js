// How health.js and guardworks.js look: bottles, pills, home-made clothes on a table, the medical bench,
// the purifier, the alarm, the electric fence, the big battery, and what grows besides vegetables.

const glassy=(profile,c,n=22)=>part(lathe(profile,{n,sharp:46,fine:1}),c,"plain");
const jarOf=(r,h,c,neck=.6)=>glassy([[0,r*.9],[.05,r],[h*.72,r],[h*.86,r*neck*1.1],[h*.92,r*neck],[h,r*neck]],c);
const capOn=(r,y,h,c,x=0,z=0)=>part(lathe([[0,r*.97],[h*.15,r],[h*.9,r],[h,r*.92],[h+.01,.01]],{n:20,sharp:40,fine:1}),c,"plain",[x,y,z]);
const setAt=(list,x,y,z,k=1,turn=0)=>list.map(([shape,c,size,p,rot,s,...rest])=>{ const t=turn/57.2958; return [shape,c,size.map(v=>v*k),[x+(p[0]*Math.cos(t)+p[2]*Math.sin(t))*k,y+p[1]*k,z+(p[2]*Math.cos(t)-p[0]*Math.sin(t))*k],[rot[0],rot[1]+turn,rot[2]],s,...rest]; });
const leafSprig=(c,n,tall,wide=1)=>repeat(n,i=>part(cropLeaf,[c,0x5f7340,0x6c7f4c][i%3],"plain",[wobble(i,.05),tall*(i/n),wobble(i+3,.05)],[0,i*137,38+12*wobble(i)],[wide*(1.1-.5*i/n),wide*(1.1-.5*i/n),wide]));
const PET=0x9fb9bd;

Object.assign(MODELS,{
  rawwater:[jarOf(.52,1.5,0x6f7a5c),part(lathe([[0,.47],[.9,.47],[.91,.01]],{n:20,fine:1}),0x565c3c,"plain",[0,.06,0]),capOn(.34,1.46,.16,0x474c40),part(cord([[-.33,1.5,0],[-.6,1.2,.1],[-.5,.8,.2]],.05),0x8d7f62,"cloth")],
  waterBottle:[glassy([[0,.42],[.06,.48],[.34,.46],[.38,.49],[.72,.47],[.78,.49],[1.12,.47],[1.42,.26],[1.5,.2],[1.66,.2]],PET),part(lathe([[0,.45],[1.05,.45],[1.06,.01]],{n:20,fine:1}),0x86a9b2,"plain",[0,.05,0]),capOn(.24,1.62,.18,0x2f5f78),part(lathe([[0,.495],[.34,.495]],{n:20,fine:1}),0xd9dad0,"plain",[0,.4,0])],
  herb:[...repeat(3,k=>setAt(leafSprig([0x667a45,0x748651,0x5c6f3e][k],12,1.5,1.25),(k-1)*.24,.1,wobble(k,.1),1,k*50).map(p=>p)).flat(),part(winding(.2,.5,.17,.05),0xb39a66,"cloth"),...repeat(4,i=>part(circleStem(i),0x7c7a48,"plain"))],
  tea:[part(lathe([[0,.44],[.05,.5],[.95,.56],[1,.56],[1,.5],[.84,.49],[.83,.01]],{n:24,sharp:44,fine:1,paint:chipped(0xb8b4a2,.35,0x2f3232)}),0xffffff,"plain"),part(lathe([[0,.49],[.01,.01]],{n:20,fine:1}),0x6a5426,"plain",[0,.86,0]),part(cord([[.5,.82,0],[.84,.78,0],[.86,.4,0],[.52,.28,0]],.1),0xa5a190,"plain"),...repeat(3,i=>part(cropLeaf,0x5f7340,"plain",[wobble(i,.2),.9,wobble(i+2,.16)-.15],[88,i*50,0],[.5,.34,.5]))],
  soup:[part(lathe([[0,.5],[.06,.6],[.3,.86],[.62,1],[.66,1],[.66,.94],[.5,.88],[.49,.01]],{n:26,sharp:44,fine:1,paint:chipped(0x59615f,.5,0x2f3232)}),0xffffff,"metal"),part(lathe([[0,.89],[.01,.01]],{n:22,fine:1}),0x8a5c26,"plain",[0,.52,0]),...repeat(9,i=>["ball",[0xb5632a,0x6e7f3f,0xb9a878][i%3],[.2+.05*(i%2),.12,.18],[Math.sin(i*2.4)*.18*Math.sqrt(i+1),.55,Math.cos(i*2.4)*.18*Math.sqrt(i+1)],[0,i*40,0],"plain"]),steel(0x9a9f9c,.09,.05,1.3,.62,.86,.3,-24,50)],
  bar:[part(skin([[0,.95],[.04,1],[.3,1],[.36,.94],[.37,.6]].map(([y,k])=>softBox(.85*k,.36*k,.09).map(([x,z])=>[x,y+.05*noisy(x*3,y,z*3,4),z])),{sharp:60,paint:p=>{ const v=noisy(p.x*2,p.y*2,p.z*2,9); return v>.66?shade(0x5c1a24,.9):v>.5?shade(0xc2a25e):shade(0x7a5330,.7+v*.6); }}),0xffffff,"plain",[.1,0,-.2],[0,16,0]),part(skin([[0,.95],[.04,1],[.3,1],[.36,.94],[.37,.6]].map(([y,k])=>softBox(.5*k,.36*k,.09).map(([x,z])=>[x,y,z])),{sharp:60,paint:p=>{ const v=noisy(p.x*2+4,p.y*2,p.z*2,9); return v>.62?shade(0x5c1a24,.9):shade(0x7a5330,.7+v*.6); }}),0xffffff,"plain",[-.3,0,.55],[0,-24,0]),canvas(0xb7ab88,1.9,.03,1.5,0,-.01,.1,0,8)],
  antiseptic:[glassy([[0,.42],[.05,.46],[1,.46],[1.2,.3],[1.28,.18],[1.4,.18]],0x6a3f1e),capOn(.22,1.38,.24,0xd6d3c4),wrapped("gauze",.468,.62,3.2,[0,.52,0])],
  antibiotic:[glassy([[0,.48],[.05,.52],[.98,.52],[1.04,.46],[1.12,.46]],0xa35a1e),capOn(.52,1.08,.26,0xd6d3c4),wrapped("firstaid",.53,.62,3.4,[0,.52,0]),...repeat(3,i=>part(lathe([[0,.02],[.02,.1],[.09,.1],[.11,.02]],{n:14,fine:1}),0xd9d4c2,"plain",[.62+.16*i,.01,.4-.2*i],[0,0,0]))],
  painkiller:[part(skin([[0,1],[.03,1],[.035,1]].map(([y,k])=>softBox(.78*k,.5*k,.06).map(([x,z])=>[x,y,z])),{sharp:30,fine:1}),0xa9aeac,"metal",[0,.12,.1],[14,10,0]),...repeat(10,i=>["ball",0xd8d2c0,[.19,.13,.19],[-.52+.26*(i%5),.19-(i<5?.05:-.05),.1+(i<5?.18:-.16)],[14,10,0],"plain"]),part(skin([[0,1],[.34,1]].map(([y,k])=>softBox(.8*k,.3*k,.02).map(([x,z])=>[x,y,z])),{sharp:30,fine:1}),0xc9c4b2,"plain",[.05,0,-.55],[0,-8,0]),sticker("gauze",1.2,.3,[.1,.18,-.245],[0,-8,0])],
  stim:[part(lathe([[0,.1],[.02,.17],[1.3,.17],[1.34,.13]],{n:18,sharp:44,fine:1}),0xb9a24a,"plain",[-.72,.3,0],[0,0,-90]),part(lathe([[0,.18],[.3,.18]],{n:18,fine:1}),0x33393a,"plain",[-.2,.3,0],[0,0,-90]),pipe(0xb0532f,.3,.16,-.8,.3,0,0,0,90,"plain"),pipe(0x8d9390,.2,.2,.68,.3,0,0,0,90),pipe(0xc9cdca,.05,.5,.95,.3,0,0,0,90),canvas(0x59604a,2.1,.14,.9,.05,.07,0,0,4),...[-.5,.35].map(x=>canvas(0x474c3a,.14,.34,.5,x,.22,0,0,4))],
  coat:[torso([[.02,.62],[.06,.66],[.7,.56],[1.1,.46],[1.6,.47],[1.86,.42],[2,.3],[2.06,.2]],0x4a3322,1.45),...sides.map(s=>sleeve(s,0x43301f)),part(lathe([[1.94,.24],[2.02,.32],[2.24,.36],[2.26,.3],[2.05,.2]],{n:18,flat:1.25,sharp:70}),0x3b2819,"cloth"),plainBox(0x1f1610,.06,2.02,.03,0,1.02,.475,-3),belting([[-.66,.98,.1],[-.4,.98,.42],[.4,.98,.42],[.66,.98,.1]],.13,0x2c1d13,.03),steel(0x9a8a62,.16,.15,.04,0,.98,.5)],
  cloak:[part(skin([[0,1.06],[.02,1.05],[.35,.98],[.8,.86],[1.2,.7],[1.5,.52],[1.7,.36],[1.8,.27]].map(([y,r],k)=>repeat(52,i=>{ const a=i/52*6.2832, fold=Math.sin(a*9+.6*Math.sin(a*2))*.085*(1-y/2)+.03*Math.sin(a*23), rag=k<2?-.14*noisy(Math.sin(a)*3,1,Math.cos(a)*3,2.2)+.06:0; return [Math.sin(a)*r*(1+fold)*1.1,y+rag,Math.cos(a)*r*(1+fold)*.84]; })),{sharp:70,fine:1,paint:p=>{ const v=noisy(p.x*1.4,p.y*1.4,p.z*1.4,3.2), w=noisy(p.x+5,p.y,p.z,4.5); return shade(v>.56?0x3f3322:w>.62?0x7c7146:0x4d5238,(.72+.3*noisy(p.x,p.y,p.z,16))*(p.y<.1?.7:1)); }}),0xffffff,"cloth"),part(lathe([[1.66,.3],[1.72,.46],[1.88,.5],[2.0,.42],[1.98,.3]],{n:26,sharp:80}),0x434834,"cloth"),part(lathe([[1.6,.36],[1.66,.44],[1.76,.44],[1.8,.3]],{n:26,sharp:80}),0x3a3f2d,"cloth",[.04,0,.03],[4,0,3])],
  respirator:[part(lathe([[0,.2],[.04,.36],[.3,.62],[.55,.72],[.62,.7]],{n:26,flat:.9,sharp:60}),0x35383a,"plain",[0,.72,.62],[-90,0,0]),pipe(0x24282a,.4,.18,0,.6,.72,78),...sides.flatMap(s=>[pipe(0x2c3032,.34,.22,s*.5,.56,.42,62,s*44),pipe(0x6a3b32,.68,.32,s*.66,.52,.6,70,s*46),pipe(0xb7ae94,.52,.04,s*.77,.5,.7,70,s*46,0,"cloth")]),part(cord([[-.66,.85,.1],[-.9,1.1,-.5],[0,1.28,-.95],[.9,1.1,-.5],[.66,.85,.1]],.1,24),0x1f1e1c,"cloth"),part(cord([[-.66,.6,.1],[-.85,.5,-.5],[0,.42,-.9],[.85,.5,-.5],[.66,.6,.1]],.1,24),0x1f1e1c,"cloth")],
  toolbelt:[part(lathe([[0,.94],[.28,.94],[.28,.9],[0,.9]],{n:32,flat:.72,sharp:30}),0x5a4028,"cloth",[0,.62,0]),steel(0x8a8271,.3,.36,.07,0,.76,.7),...[[-.66,.5,-28],[.66,.5,28],[-.9,-.1,-88],[.5,-.58,150]].flatMap(([x,z,r],i)=>[stuffed(puffBox,0x6a4c30,.46,.5,.2,x,.5,z,"cloth",0,r),stuffed(puffBox,0x523a25,.5,.16,.23,x,.72,z,"cloth",0,r)]),...setAt(MODELS.driver||[],-.62,.5,.5,.42,-20),...setAt(MODELS.mallet||[],.95,-.05,.02,.62,90)],
});
function circleStem(i) { return cord([[wobble(i,.06),0,wobble(i+1,.06)],[wobble(i,.08),.45,wobble(i+2,.07)]],.05,4); }

// ---------- Buildings ----------

MODELS.medbench=[
  ...sides.flatMap(s=>sides.map(q=>timber(0x5f4d3c,.12,.95,.12,s*.84,.48,q*.36))),timber(0x6d5a48,1.9,.09,.95,0,.98,0),canvas(0xc2bda8,1.5,.02,.9,-.14,1.035,.01),timber(0x5f4d3c,1.8,.07,.8,0,.28,0),
  timber(0x6d5a48,1.9,.9,.06,0,1.5,-.45),...[1.42,1.86].map(y=>timber(0x7b6852,1.84,.05,.24,0,y,-.32)),
  ...repeat(6,i=>setAt([MODELS.antiseptic,MODELS.antibiotic,MODELS.waterBottle][i%3],-.74+i*.27,1.445,-.32,.2,i*40)).flat(),...repeat(5,i=>setAt([MODELS.antibiotic,MODELS.antiseptic][i%2],-.7+i*.34,1.885,-.32,.17,i*70)).flat(),
  ...setAt(MODELS.kit,-.55,.32,.02,.34,8),canvas(0xd0cbb8,.4,.16,.5,.35,.4,0,0,10),canvas(0xa9a48f,.38,.12,.46,.35,.53,0,0,-4),
  ...repeat(3,i=>pipe(0x9fb4b2,.07,.24,.34+i*.11,1.16,.12,0,0,0,"plain")),timber(0x7a5636,.42,.05,.12,.45,1.1,.12),pipe(0x3a3f40,.24,.16,.74,1.11,.2),pipe(0x9fb4b2,.17,.2,.74,1.29,.2,0,0,0,"plain"),["ball",0x8fb0a4,[.24,.22,.24],[.74,1.3,.2],[0,0,0],"plain"],
  steel(0x9a9f9c,.3,.02,.05,-.35,1.05,.26,0,30),steel(0x9a9f9c,.26,.02,.04,-.3,1.05,.16,0,-12),plainBox(0x2f6a4a,.34,.1,.02,.7,1.66,-.41),plainBox(0x2f6a4a,.1,.34,.021,.7,1.66,-.41),pipe(0x3a3f40,.05,.5,-.86,1.28,-.1),["cone",0x4f5a52,[.26,.2,.26],[-.8,1.56,.02],[30,0,-14],"metal"]];
MODELS.purifier=[cement(0x7f7d74,1.7,.14,1.5,0,.07,0),
  part(lathe([[0,.36],[.06,.42],[1.2,.42],[1.36,.34],[1.46,.1],[1.47,.01]],{n:26,sharp:50,fine:1,paint:chipped(0x4f6f7a,.5)}),0xffffff,"metal",[-.42,.14,-.12]),part(lathe([[0,.27],[.04,.31],[.94,.31],[1.02,.26],[1.03,.01]],{n:24,sharp:50,fine:1,paint:chipped(0x6a706e,.5)}),0xffffff,"metal",[.42,.14,-.3]),
  ...[.5,1.1].map(y=>pipe(0x3a3f40,.87,.05,-.42,y,-.12)),pipe(0x59605f,.09,1.0,0,1.3,-.2,0,0,80),pipe(0x59605f,.09,.5,.42,1.28,-.3),part(cord([[.42,.34,0],[.42,.3,.34],[.1,.28,.5],[-.3,.3,.42]],.08,18),0x26282a,"cloth"),
  steel(0x59605f,.5,.3,.34,.46,.32,.42),pipe(0x3a3f40,.24,.2,.46,.52,.42),pipe(0xd6d0c0,.24,.05,-.42,.98,.32,90),pipe(0x26282a,.27,.04,-.42,.98,.31,90),plainBox(0x8a3a2c,.02,.09,.02,-.42,1.0,.35,0,0,-40),
  pipe(0x7d8886,.06,.3,-.42,.5,.42,90),pipe(0x7d8886,.05,.14,-.42,.44,.56),steel(0xb0532f,.16,.03,.05,-.42,.56,.46),part(lathe([[0,.17],[.02,.2],[.3,.24],[.31,.21],[.05,.18]],{n:20,sharp:50,fine:1}),0x6d7d78,"metal",[-.42,.14,.58]),
  ...repeat(3,i=>plainBox([0x7fae7c,amber,0xa8553f][i],.06,.06,.03,.34+i*.11,.42,.6))];
MODELS.alarm=[steel(0x3a3f40,.34,.05,.34,0,.03,0),pipe(0x4b5250,.07,1.55,0,.8,0),tin(0x6a706e,.3,.4,.2,0,.95,.1),plainBox(0x26282a,.18,.05,.02,0,1.05,.205),plainBox(0x26282a,.18,.05,.02,0,.97,.205),
  part(lathe([[0,.06],[.1,.08],[.3,.22],[.34,.23],[.33,.2],[.08,.04]],{n:22,sharp:60,fine:1,paint:chipped(0x8a8a7c,.6)}),0xffffff,"metal",[0,1.43,.08],[90,0,0]),part(lathe([[0,.06],[.1,.08],[.3,.22],[.34,.23],[.33,.2],[.08,.04]],{n:22,sharp:60,fine:1,paint:chipped(0x8a8a7c,.6)}),0xffffff,"metal",[0,1.43,-.08],[90,180,0]),
  pipe(0x33393a,.14,.1,0,1.63,0),pipe(0x7a3326,.13,.12,0,1.73,0,0,0,0,"plain"),part(cord([[.05,1.15,0],[.12,.85,.06],[.06,.5,.05],[.2,.06,.14]],.035,14),0x1f1f1e,"cloth")];
MODELS.alarmOn=[["ball",0xff5a34,[.17,.17,.17],[0,1.74,0],[0,0,0],"glow"]];
MODELS.shockwire=[...sides.flatMap(s=>[timber(0x5b4a39,.12,1.5,.12,s*.92,.75,0,0,0,s*2),...[.35,.72,1.08,1.38].map(y=>["tube",0x9a937c,[.1,.09,.1],[s*.85,y,.0],[0,0,90],"plain"])]),
  ...[.35,.72,1.08,1.38].map((y,i)=>part(cord([[-.86,y,0],[0,y-.03-.02*(i%2),.02],[.86,y,0]],.022,8),0x6f7672,"metal")),...repeat(4,i=>part(cord([[-.62+i*.42,.35,.0],[-.60+i*.42,.9,.02],[-.63+i*.42,1.38,0]],.016,5),0x5f6663,"metal")),
  tin(0xb9912c,.3,.2,.02,.3,.93,.04,0,0,3),plainBox(0x26282a,.05,.13,.02,.3,.93,.055,0,0,20),plainBox(0x26282a,.05,.1,.02,.33,.9,.056,0,0,-30)];
MODELS.sparks=[...repeat(5,i=>["box",0xbfe0ff,[.02,.16,.02],[wobble(i,.14),wobble(i+4,.16),wobble(i+8,.05)],[0,i*40,wobble(i+2,70)],"glow"])];
MODELS.bigbank=[steel(dark,1.85,.16,1.2,0,.08,0),...repeat(2,r=>repeat(4,i=>[part(skin([[0,.97],[.03,1],[.52,1],[.56,.94]].map(([y,k])=>softBox(.2*k,.44*k,.03).map(([x,z])=>[x,y,z])),{sharp:32,fine:1,paint:chipped(0x3d4a46,.4)}),0xffffff,"plain",[-.66+i*.44,.18+r*.72,0]),pipe(0x8a6a35,.07,.07,-.74+i*.44,.78+r*.72,.2),pipe(0x6a706e,.07,.07,-.58+i*.44,.78+r*.72,.2)])).flat(2),
  steel(0x59605f,1.85,.06,1.15,0,.87,0),...sides.flatMap(s=>sides.map(q=>steel(iron,.08,1.75,.08,s*.9,.9,q*.54))),steel(0x6c7674,1.9,.06,1.2,0,1.78,0),...repeat(3,i=>part(cord([[-.58+i*.44,1.53,.2],[-.44+i*.44,1.62,.24],[-.3+i*.44,1.53,.2]],.05,10),i%2?0x8a2f22:0x1f1f1e,"cloth")),...repeat(3,i=>part(cord([[-.58+i*.44,.81,.2],[-.44+i*.44,.86,.3],[-.3+i*.44,.81,.2]],.05,10),0x1f1f1e,"cloth")),
  tin(0x4f5a52,.5,.3,.1,.55,1.32,.6),pipe(0xd6d0c0,.16,.03,.44,1.34,.66,90),plainBox(0x7fae7c,.06,.06,.03,.66,1.34,.66),plainBox(amber,.4,.1,.02,-.55,1.66,.57)];
PIECE_MODELS.water=["waterBottle"];
for (const kind of ["medbench","purifier","alarm","shockwire","bigbank"]) PIECE_MODELS[kind]=[kind];

// ---------- What grows ----------

const DUSTY=[0x4c5a30,0x56643a,0x465432];
const inRows=make=>[-.55,0,.55].flatMap((x,a)=>[-.55,0,.55].flatMap((z,b)=>make(x+wobble(a+b*3,.06),z+wobble(b+a*2,.06),a*3+b)));
MODELS.growHerb=inRows((x,z,i)=>setAt(leafSprig([0x5c6c3c,0x4f5f34,0x67774a][i%3],9,.5,.62),x,.02,z,.9,i*47));
MODELS.growFlax=inRows((x,z,i)=>repeat(3,k=>{ const dx=wobble(i*3+k,.12), dz=wobble(i+k*5,.12); return [part(cord([[x+dx,0,z+dz],[x+dx*1.3,.5,z+dz*1.2],[x+dx*1.9,.95,z+dz*1.6]],.022,5),0x7c8a52,"plain"),["ball",0x5f7596,[.1,.05,.1],[x+dx*1.9,.97,z+dz*1.6],[20,0,0],"plain"]]; }).flat());
MODELS.growSun=[[-.5,-.5],[.5,-.45],[-.45,.5],[.52,.5]].flatMap(([x,z],i)=>{ const lean=wobble(i,.12), top=1.45+.2*wobble(i+2), y=top+.02; return [part(cord([[x,0,z],[x+lean*.4,top*.5,z],[x+lean,top,z+.05]],.06,8),0x66743f,"plain"),...repeat(6,k=>part(cropLeaf,DUSTY[k%3],"plain",[x+lean*.3,.2+k*.19,z],[0,k*137+i*30,52],[1.25,.72,1])),
  ["ball",0x35261a,[.32,.09,.32],[x+lean,y,z+.12],[64,0,0],"plain"],...repeat(16,k=>{ const a=k/16*6.283; return part(cropLeaf,k%2?0xa87a22:0x8f6418,"plain",[x+lean+Math.cos(a)*.15,y+Math.sin(a)*.065,z+.13-Math.sin(a)*.135],[64,0,a*57.3-90],[.55,.24,.5]); })]; });
// Real soil in the beds, raked into rows, with clods and small stones.
const soilPaint=p=>{ const v=noisy(p.x*4,p.y*4,p.z*4,11), w=noisy(p.x,p.y,p.z,3); return blend(shade(0x33271b,.7+.55*v),shade(0x4d3d2a),step01(.5,.8,w)*.6); };
MODELS.plot=[plainBox(0x2a2018,1.8,.2,1.8,0,.12,0),...repeat(4,i=>part(sweep(repeat(7,k=>[-.87+k*.29,.19+.02*wobble(i*7+k),i*.45-.68+.02*wobble(k+i)]),t=>circle(9,.215+.012*Math.sin(t*23+i),.105+.018*Math.sin(t*31+i*2)),{steps:18,side:[0,0,1],sharp:80,fine:1,paint:soilPaint}),0xffffff,"stone")),
  ...repeat(14,i=>["rockS",i%4?0x3f3122:0x6f6a5e,[.07+.04*((i*5)%3)/2,.05,.07],[wobble(i*3,.8),.28,wobble(i*3+1,.8)],[i*30,i*70,0],"stone"]),...MODELS.plot.slice(5)];
// Ripe vegetables: ribbed squashes between the leaves, and tomatoes that hang on them.
const squash=skin([[0,.03],[.02,.12],[.09,.19],[.17,.2],[.24,.15],[.27,.05],[.265,.01]].map(([y,r])=>repeat(24,i=>{ const a=i/24*6.2832, k=1-.09*Math.abs(Math.sin(a*4)); return [Math.sin(a)*r*k,y,Math.cos(a)*r*k]; })),{sharp:80,fine:1,paint:p=>blend(shade(0x9c5a22,.7+.4*noisy(p.x*3,p.y*3,p.z*3,9)),shade(0x5f6a34),step01(.55,.75,noisy(p.x*2+3,p.y*2,p.z*2,4)))});
MODELS.ripe=repeat(5,i=>{ const x=(i%3-1)*.5+wobble(i,.1), z=(i<3?-.3:.36)+wobble(i+2,.08), k=.95+.25*wobble(i+1); return [part(squash,0xffffff,"plain",[x,.46,z],[wobble(i,14),i*50,wobble(i+3,14)],[k,k,k]),pipe(0x5c5a32,.045,.1,x+.01,.46+.29*k,z,12,0,8,"plain")]; }).flat()
  .concat(repeat(9,i=>["ball",[0x8a2a1a,0x9c3a1e,0xa8622a][i%3],[.13,.12,.13],[wobble(i*3,.62),.62+.1*wobble(i),wobble(i*3+1,.55)],[0,i*40,0],"plain"]));
const GROWS={ herb:"growHerb", flax:"growFlax", sunflower:"growSun" };
const sproutOf=piece=>GROWS[piece.crop]||"";
