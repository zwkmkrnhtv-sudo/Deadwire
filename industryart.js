// How industry.js looks: the mill, the mixer, the ammunition press, the drill, the arc furnace, the oil generator, the
// goods depot and the control unit, with the parts of them that move.

const vessel=(r,h,c,wear=.55)=>part(lathe([[0,r*.3],[.02,r*.72],[r*.18,r*.96],[r*.3,r],[h-r*.3,r],[h-r*.18,r*.96],[h-.02,r*.72],[h,r*.3],[h+.01,.01]],{n:28,sharp:50,fine:1,paint:chipped(c,wear)}),0xffffff,"metal");
const moved=(p,x,y,z,turn=[0,0,0])=>{ const q=p.slice(); q[3]=[x,y,z]; q[4]=turn; return q; };
const hoop=(r,h,c=0x3a3f40)=>part(lathe([[0,r],[.01,r*1.03],[h,r*1.03],[h+.01,r]],{n:28,sharp:40}),c,"metal");
const gauge=(x,y,z,d=.2)=>[pipe(0x2d3233,d+.05,.06,x,y,z,90),pipe(0xd6d0c0,d,.07,x,y,z+.002,90),plainBox(0x8a3a2c,.018,d*.42,.01,x+d*.1,y+d*.1,z+.045,0,0,-38)];
const lamps=(x,y,z,n=3)=>repeat(n,i=>["ball",[0x7fae7c,0xb9912c,0xa8553f][i%3],[.05,.05,.04],[x+i*.1,y,z],[0,0,0],"plain"]);
const cabinetOf=(c,w,h,d,x,y,z)=>[steel(c,w,h,d,x,y+h/2,z),steel(c-0x0a0a0a,w*.88,h*.86,.03,x,y+h/2,z+d/2+.01),plainBox(0x26282a,.03,.18,.04,x+w*.34,y+h*.5,z+d/2+.04),plainBox(0xb9912c,w*.3,.11,.012,x-w*.15,y+h*.78,z+d/2+.03)];
const lattice=(x,z,wide,high,c=0x6a5a2a)=>{
  const list=[], top=.32, at=y=>wide*(1-(1-top)*y/high)/2, lean=Math.atan((wide-wide*top)/2/high)*57.3, long=Math.hypot(high,(wide-wide*top)/2);
  for (const s of sides) for (const q of sides) list.push(steel(c,.11,long,.11,x+s*(at(0)+at(high))/2,high/2,z+q*(at(0)+at(high))/2,-q*lean,0,s*lean));
  const floors=5;
  for (let i=0;i<=floors;i++) { const y=.12+i*(high-.2)/floors, a=at(y); for (const s of sides) list.push(steel(c,a*2,.07,.07,x,y,z+s*a),steel(c,.07,.07,a*2,x+s*a,y,z)); }
  for (let i=0;i<floors;i++) { const y=.12+(i+.5)*(high-.2)/floors, a=at(y), rise=(high-.2)/floors, far=Math.hypot(rise,a*2), tilt=Math.atan2(a*2,rise)*57.3*(i%2?1:-1); for (const s of sides) list.push(steel(0x5a4d26,.045,far,.045,x,y,z+s*a,0,0,tilt),steel(0x5a4d26,.045,far,.045,x+s*a,y,z,tilt,0,0)); }
  return list;
};

// The control unit: a box of boards with a fan, a plug and a label somebody wrote by hand.
MODELS.brain=[steel(0x4b5550,1.3,.5,.95,0,.27,0),steel(0x59645e,1.34,.05,.99,0,.54,0),...repeat(7,i=>plainBox(0x22272a,.5,.018,.03,-.3,.16+i*.045,.485)),plainBox(0xd0c9b0,.36,.17,.012,.34,.36,.485,0,0,2),plainBox(0x3a3833,.26,.016,.014,.34,.39,.488,0,0,2),plainBox(0x3a3833,.2,.016,.014,.31,.34,.488,0,0,2),
  ...repeat(4,i=>pipe(0x2c3032,.09,.08,-.42+i*.16,.6,.25)),part(lathe([[0,.24],[.04,.25],[.05,.2],[.05,.02]],{n:20,sharp:40}),0x2c3032,"metal",[.33,.565,-.1]),...repeat(5,i=>plainBox(0x6f7672,.19,.012,.05,.33+.1*Math.cos(i*1.2566),.6,-.1+.1*Math.sin(i*1.2566),0,-i*72,18)),
  plainBox(0x3d5f46,.5,.02,.34,-.32,.575,-.2),...repeat(6,i=>plainBox(i%2?0x26282a:0xa78a4a,.09,.05,.07,-.5+(i%3)*.17,.6,-.3+(i>2?.17:0))),part(cord([[.6,.3,-.2],[.86,.2,-.1],[.9,.06,.2],[.66,.04,.5]],.07),0x1f1f1e,"cloth"),...sides.flatMap(s=>[steel(0x7d8886,.1,.08,.2,s*.66,.1,.3),pipe(0x9a9f9c,.06,.04,s*.66,.16,.3)]),["ball",0x7fae7c,[.06,.06,.05],[.12,.2,.49],[0,0,0],"plain"]];

MODELS.loom=[cement(0x7f7d74,1.85,.1,1.6,0,.05,0),
  ...sides.flatMap(s=>[steel(0x3f5147,.12,.14,1.5,s*.84,.2,0),steel(0x3f5147,.12,1.5,.16,s*.84,.9,-.5),steel(0x3f5147,.12,1.0,.16,s*.84,.66,.48),steel(0x3f5147,.12,.14,1.15,s*.84,1.1,0,26),steel(0x35443c,.1,1.15,.1,s*.84,.72,0,38),part(lathe([[0,.3],[.06,.3],[.07,.22],[.07,.03]],{n:24,sharp:36}),0x50564f,"metal",[s*.9,.72,-.18],[0,0,s*-90]),...repeat(8,i=>steel(0x59605a,.05,.09,.07,s*.94,.72+.31*Math.sin(i*.785),-.18+.31*Math.cos(i*.785),-i*45))]),
  steel(0x35443c,1.7,.12,.16,0,1.68,-.5),pipe(0xb9ad8d,.42,1.5,0,.46,-.56,0,0,90,"cloth"),pipe(0x6d5a48,.12,1.66,0,.46,-.56,0,0,90,"wood"),pipe(0xa59a7c,.34,1.44,0,.5,.56,0,0,90,"cloth"),pipe(0x6d5a48,.1,1.66,0,.5,.56,0,0,90,"wood"),timber(0x7b6852,1.56,.09,.14,0,1.0,.5),
  ...repeat(26,i=>part(cord([[-.68+i*.054,.66,-.56],[-.68+i*.054,1.14,-.36],[-.68+i*.054,1.02,.1]],.011,3),i%5?0xcfc6a8:0xa88f5c,"cloth")),canvas(0xb9ad8d,1.42,.014,.4,0,1.02,.29),canvas(0xb0a483,1.42,.46,.014,0,.8,.49,7),
  ...repeat(7,i=>[pipe(0x6d5a48,.05,.2,-.66+i*.22,1.8,-.5,0,0,0,"wood"),part(lathe([[0,.07],[.17,.045],[.18,.01]],{n:14,sharp:60}),[0xc6b98f,0x8d7a4c,0x9b9f8e][i%3],"cloth",[-.66+i*.22,1.76,-.5])]).flat(),
  ...setAt(MODELS.cloth||[],.3,.1,.05,.3,20),steel(0x6c7674,.34,.3,.3,-.58,.3,.05),pipe(0x3a3f40,.24,.3,-.3,.32,.05,0,0,90),...lamps(-.68,.4,.21)];
MODELS.loomFrame=[timber(0x8a785e,1.5,.07,.05,0,.3,0),timber(0x8a785e,1.5,.07,.05,0,-.06,0),...repeat(24,i=>plainBox(0x9a9f9c,.008,.3,.012,-.66+i*.0574,.12,0))];
MODELS.loomShuttle=[part(skin([[0,.3],[.02,1],[.06,1],[.08,.3]].map(([y,k])=>softBox(.3*k,.07*k,.03).map(([x,z])=>[x,y,z])),{sharp:60}),0x6d4a2c,"wood"),pipe(0xc6b98f,.045,.16,0,.07,0,0,0,90,"cloth")];

MODELS.vat=[cement(0x7f7d74,1.85,.14,1.75,0,.07,0),
  part(lathe([[0,.12],[.3,.16],[.72,.6],[.76,.64],[1.5,.64],[1.52,.67],[1.57,.67],[1.58,.6],[1.66,.5],[1.72,.2],[1.73,.01]],{n:32,sharp:50,fine:1,paint:chipped(0x8b938c,.5,0x5b4a3c)}),0xffffff,"metal",[-.18,.42,-.14]),moved(hoop(.645,.05),-.18,1.3,-.14),moved(hoop(.645,.05),-.18,1.74,-.14),
  ...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>steel(0x4b5250,.1,1.24,.1,-.18+a*.52,.72,-.14+b*.52,b*4,0,-a*4)),pipe(0x7d8886,.13,.5,-.18,.34,-.14),pipe(0xb0532f,.06,.36,-.18,.32,.1,90),steel(0xb0532f,.24,.03,.05,-.18,.34,.27),
  steel(0x3a4a50,.3,.4,.3,-.18,2.42,-.14),pipe(0x59645e,.34,.34,-.18,2.66,-.14),pipe(0x2c3032,.2,.1,-.18,2.86,-.14),part(cord([[-.02,2.5,-.14],[.5,2.5,-.3],[.74,1.9,-.5],[.74,1.0,-.5]],.05),0x1f1f1e,"cloth"),
  ...cabinetOf(0x59645e,.42,.9,.3,.72,.14,-.55),...lamps(.62,.82,-.37),...gauge(.14,1.62,.44),
  part(cord([[.4,1.7,-.14],[.62,1.72,0],[.68,1.5,.2],[.68,.9,.3]],.09),0x8d9390,"metal"),moved(vessel(.24,.86,0x4f6f7a),.66,.14,.34),moved(hoop(.243,.04),.66,.4,.34),moved(hoop(.243,.04),.66,.72,.34),
  ...setAt(MODELS.cleaner||[],-.72,.14,.62,.22,20),...setAt(MODELS.glue||[],-.44,.14,.68,.2,-10),pipe(0x6a3f1e,.17,.26,.1,.27,.66,0,0,0,"plain"),pipe(0xd6d3c4,.1,.06,.1,.43,.66,0,0,0,"plain"),tin(0xb9912c,.34,.22,.015,-.18,1.52,.515,0,0,2),plainBox(0x26282a,.05,.12,.012,-.18,1.53,.53)];
MODELS.vatShaft=[steel(0x8d9390,.06,.05,.42,0,0,0),steel(0x8d9390,.42,.05,.06,0,0,0),pipe(0xb9912c,.12,.07,0,.02,0)];

MODELS.ammoPress=[cement(0x7f7d74,1.85,.1,1.5,0,.05,0),...cabinetOf(0x50594c,1.66,.78,1.16,0,.1,0),steel(0x6c7674,1.76,.08,1.26,0,.92,0),
  pipe(0x8d9390,.84,.07,-.22,1.0,.08),...sides.map(s=>pipe(0xa9aeac,.1,1.05,-.22+s*.34,1.5,-.34)),steel(0x50594c,.96,.22,.5,-.22,2.06,-.26),pipe(0x59605f,.26,.34,-.22,2.3,-.26),
  part(lathe([[0,.07],[.3,.1],[.5,.3],[.74,.32],[.75,.29],[.5,.27],[.3,.06]],{n:24,sharp:50,fine:1,paint:chipped(0x8a7238,.6)}),0xffffff,"metal",[.5,1.2,-.3]),pipe(0x59605f,.09,.5,.5,1.1,-.3),part(cord([[.5,1.14,-.3],[.3,1.08,-.2],[.12,1.06,-.02]],.07),0x8d9390,"metal"),
  ...repeat(9,i=>["ball",i%3?0xa98a45:0x9a6a3c,[.07,.07,.07],[.42+wobble(i,.12),1.9+wobble(i+3,.03),-.3+wobble(i+7,.12)],[0,0,0],"metal"]),
  ...setAt(MODELS.rounds||[],.62,.96,.34,.24,-15),...setAt(MODELS.shells||[],.3,.96,.46,.22,20),...repeat(8,i=>pipe(0xb08d3e,.045,.13,.56+(i%4)*.07,1.02,.1+(i>3?.07:0))),
  ...gauge(-.68,1.5,-.02,.16),steel(0x4b5250,.06,.7,.06,-.68,1.28,-.08),...lamps(-.7,.72,.62),part(cord([[-.22,2.2,-.5],[-.3,1.6,-.62],[-.5,.7,-.64]],.05),0x1f1f1e,"cloth")];
MODELS.ammoDial=[pipe(0xb5bab7,.72,.045,0,0,0),pipe(0x59605f,.16,.1,0,.03,0),...repeat(12,i=>pipe(i%4===3?0x3a3f40:0xb08d3e,.055,.15,.28*Math.cos(i*.5236),.09,.28*Math.sin(i*.5236)))];
MODELS.ammoRam=[pipe(0xa9aeac,.14,.6,0,.3,0),steel(0x6c7674,.86,.12,.3,0,0,0),...repeat(3,i=>pipe(0xb5bab7,.06,.26,-.2+i*.2,-.16,.16))];

MODELS.drill=[cement(0x77756c,3.5,.16,3.5,0,.08,0),...lattice(-.3,-.3,2.1,6.2,0x8a7230),
  steel(0x59605f,.7,.18,.7,-.3,6.28,-.3),pipe(0x3a3f40,.46,.16,-.3,6.45,-.3,0,0,90),...sides.map(s=>steel(0x4b5250,.07,.3,.4,-.3+s*.16,6.45,-.3)),
  part(lathe([[0,.5],[.3,.48],[.32,.4],[.32,.24]],{n:26,sharp:40,fine:1,paint:chipped(0x59645e,.5)}),0xffffff,"metal",[-.3,.16,-.3]),pipe(0x17191a,.44,.02,-.3,.49,-.3,0,0,0,"plain"),
  moved(vessel(.42,1.5,0x6b4a38),1.25,.3,-1.1),...sides.map(s=>steel(0x4b5250,.1,.2,.8,1.25+s*.3,.25,-1.1)),part(cord([[1.25,.5,-.68],[1.1,.3,-.4],[.5,.28,-.3],[.16,.32,-.3]],.13),0x24282a,"cloth"),
  ...cabinetOf(0x50594c,.7,1.25,.5,1.25,.16,.55),...gauge(1.12,1.12,.82,.16),...lamps(1.3,1.12,.82),part(cord([[1.25,1.35,.5],[.9,1.9,.3],[.4,2.6,.1],[.25,3.6,0]],.05),0x1f1f1e,"cloth"),
  ...repeat(16,i=>{ const a=i*2.4, r=.2+.055*i; return ["rockS",[0x6f675a,0x7c7263,0x5b544a,0x7a5a3c][i%4],[.42-.014*i,.3-.008*i,.4-.013*i],[-1.0+Math.cos(a)*r,.2+(i<6?.2-.03*i:0),1.15+Math.sin(a)*r*.6],[i*31,i*67,0],"stone"]; }),
  steel(0x59605f,.5,.05,1.3,-.66,.52,.55,24),...sides.map(s=>steel(0x4b5250,.04,.16,1.3,-.66+s*.25,.58,.55,24)),...repeat(3,i=>pipe(0x8d9390,.13,2.3,1.5,.24+i*.02,1.2+i*.17,90,0,0)),tin(0xb9912c,.5,.36,.02,.65,1.2,.66,0,0,-2),plainBox(0x26282a,.06,.2,.012,.65,1.22,.675),timber(0x6d5a48,.3,.12,.3,1.5,.16,-.1)];
MODELS.drillHead=[steel(0xb0762a,.62,.5,.5,0,0,0),pipe(0x3a3f40,.3,.34,0,.4,0),...sides.map(s=>pipe(0x59605f,.14,.5,s*.38,0,0)),...repeat(4,i=>steel(0x8a5f22,.64,.03,.52,0,-.15+i*.1,0)),part(cord([[0,.55,0],[.02,1.2,0],[0,1.9,0]],.03,4),0x6f7672,"metal")];
MODELS.drillPipe=[pipe(0x8d9390,.15,3.6,0,-1.8,0),...repeat(8,i=>part(cord([[.07,-3.5+i*.2,0],[.0,-3.45+i*.2,.11],[-.11,-3.4+i*.2,0],[0,-3.35+i*.2,-.11],[.07,-3.3+i*.2,0]],.05,8),0x6f6455,"metal")),pipe(0x59605f,.24,.16,0,-.12,0)];

MODELS.furnace=[cement(0x6f6c64,3.5,.2,3.5,0,.1,0),
  part(lathe([[0,.9],[.08,1.05],[.3,1.14],[1.1,1.18],[1.14,1.24],[1.24,1.24],[1.27,1.16],[1.4,1.08],[1.56,.8],[1.64,.5],[1.65,.01]],{n:36,sharp:46,fine:1,paint:chipped(0x5d4a3f,.7,0x2f2c2a)}),0xffffff,"metal",[-.3,.34,.2]),moved(hoop(1.17,.09,0x33302e),-.3,.84,.2),moved(hoop(1.19,.09,0x33302e),-.3,1.24,.2),
  ...repeat(12,i=>steel(0x3c3836,.09,.95,.07,-.3+1.19*Math.cos(i*.5236),.95,.2+1.19*Math.sin(i*.5236),0,-i*30+90)),
  ...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>steel(0x3a3f40,.24,.3,.24,-.3+a*.8,.3,.2+b*.8)),
  steel(0x59605f,.46,.12,.6,-.3,.66,1.5,-14),steel(0x59605f,.06,.2,.6,-.53,.74,1.5,-14),steel(0x59605f,.06,.2,.6,-.07,.74,1.5,-14),steel(0x26221f,.6,.5,.12,-.3,.9,1.34),
  ...[-.42,0,.42].map(x=>pipe(0x2b2a29,.22,1.0,-.3+x,2.25,.2+(x?.16:-.24),0,0,0,"plain")),...[-.42,0,.42].flatMap((x,i)=>[steel(0x8a6a3a,.16,.16,1.7,-.3+x,2.62,-.55+(x?.1:-.15)),steel(0x9a7a44,.34,.2,.34,-.3+x,2.62,.2+(x?.16:-.24)),part(cord([[-.3+x,2.62,-1.3],[-.3+x*1.2,2.1,-1.62],[-.3+x*1.3,1.9,-1.5]],.13),0x24282a,"cloth")]),
  steel(0x4b5250,.3,2.9,.26,-.95,1.6,-1.15),steel(0x4b5250,.3,2.9,.26,.35,1.6,-1.15),steel(0x59605f,1.7,.2,.34,-.3,3.05,-1.15),
  steel(0x56615b,1.0,1.5,.8,1.2,.95,-1.15),...repeat(9,i=>steel(0x49534e,.05,1.2,.16,.8+i*.1,.95,-.68)),...[-.25,0,.25].flatMap(x=>[part(lathe([[0,.09],[.05,.12],[.1,.07],[.15,.11],[.2,.06],[.25,.1],[.3,.05],[.36,.05]],{n:16,sharp:30}),0x6d4a34,"plain",[1.2+x,1.7,-1.15]),part(cord([[1.2+x,2.05,-1.15],[.8+x*.6,2.5,-1.3],[.2+x,2.7,-1.35],[-.3+x*1.6,2.62,-1.3]],.045),0x1f1f1e,"cloth")]),
  ...cabinetOf(0x50594c,.6,1.1,.42,1.35,.2,.7),...gauge(1.22,1.06,.93,.15),...lamps(1.36,1.06,.93),tin(0xb9912c,.44,.34,.02,1.2,1.3,-.58,0,0,2),plainBox(0x26282a,.05,.19,.012,1.2,1.31,-.565,0,0,20),
  ...setAt(MODELS.steel||[],1.2,.2,1.4,.34,20),...setAt(MODELS.ore||[],.75,.2,1.45,.3,-30),...repeat(5,i=>["rockS",[0x3a3430,0x4a3b33][i%2],[.24,.16,.22],[-1.3+i*.17,.24,1.5+wobble(i,.12)],[i*40,i*70,0],"stone"])];
MODELS.furnaceHot=[["ball",0xffa94a,[.62,.16,.62],[0,0,0],[0,0,0],"glow"],["box",0xff8a3a,[.3,.05,.8],[0,-1.22,1.28],[-14,0,0],"glow"],["box",0xffc46a,[.34,.28,.05],[0,-1.06,1.13],[0,0,0],"glow"]];

MODELS.oilgen=[steel(0x2f3432,1.9,.14,1.1,0,.1,0),...sides.map(s=>steel(0x3a3f40,1.96,.18,.12,0,.1,s*.5)),
  steel(0x6b5a2c,.95,.5,.62,-.25,.46,0),steel(0x7a672f,.82,.22,.46,-.25,.8,0),...repeat(4,i=>[pipe(0x59605f,.16,.16,-.55+i*.2,.97,0),pipe(0x3a3f40,.07,.3,-.55+i*.2,.78,.3,90)]).flat(),pipe(0x3c3836,.12,.86,-.25,.74,.42,0,0,90),
  part(cord([[.14,.74,.42],[.34,.9,.42],[.36,1.3,.3],[.36,1.9,.3]],.11),0x4a3b33,"metal"),part(lathe([[0,.06],[.04,.13],[.46,.13],[.5,.06]],{n:18,sharp:40,paint:chipped(0x59504a,.8)}),0xffffff,"metal",[.36,1.3,.3]),
  pipe(0x50594c,.66,.66,.56,.52,0,0,0,90),...repeat(6,i=>part(lathe([[0,.335],[.02,.35],[.04,.335]],{n:24,sharp:40}),0x444c42,"metal",[.3+i*.1,.52,0],[0,0,-90])),pipe(0x2c3032,.3,.1,.94,.52,0,0,0,90),
  steel(0x3a3f40,.12,.78,.8,-.86,.58,0),...repeat(9,i=>steel(0x59605f,.03,.03,.72,-.93,.28+i*.075,0)),
  part(lathe([[0,.2],[.02,.24],[.94,.24],[.96,.2],[.97,.01]],{n:24,sharp:46,fine:1,paint:chipped(0x7a3326,.5)}),0xffffff,"metal",[.1,1.42,-.3],[0,0,90]),...sides.map(s=>steel(0x3a3f40,.07,.5,.44,-.38+s*.34,1.06,-.3)),pipe(0x2c3032,.1,.08,-.3,1.68,-.3),part(cord([[.06,1.3,-.1],[.1,1.0,-.1],[0,.9,.1]],.04),0x24282a,"cloth"),
  ...cabinetOf(0x50594c,.44,.44,.2,.56,.9,.1),...gauge(.5,1.24,.22,.13),...lamps(.6,1.24,.22)];
MODELS.oilgenFan=[pipe(0x8d9390,.14,.08,0,0,0,0,0,90),...repeat(6,i=>steel(0x6f7672,.02,.3,.13,0,.17*Math.cos(i*1.0472),.17*Math.sin(i*1.0472),i*60,0,16))];

MODELS.depot=[cement(0x7f7d74,3.6,.14,3.5,0,.07,0),
  ...[-1.7,0,1.7].flatMap(x=>[steel(0x6b4a2c,.1,3.1,.1,x,1.6,-1.6),steel(0x6b4a2c,.1,2.7,.1,x,1.4,1.5)]),steel(0x59432c,3.6,.12,.12,0,3.12,-1.6),steel(0x59432c,3.6,.12,.12,0,2.72,1.5),...[-1.7,-.57,.57,1.7].map(x=>steel(0x59432c,.09,.1,3.2,x,2.95,-.05,7.3)),
  tin(0x6c5f52,1.24,.05,3.6,-1.22,3.05,-.05,7.3),tin(0x7a7468,1.24,.05,3.6,0,3.07,-.05,7.3),tin(0x6f5646,1.24,.05,3.6,1.22,3.05,-.05,7.3),
  ...[.55,1.25,1.95].map(y=>timber(0x6d5a48,3.3,.07,.86,0,y,-1.15)),...[-1.6,0,1.6].map(x=>steel(0x4b5250,.07,2.3,.8,x,1.2,-1.15)).flatMap(()=>[]),...[-1.62,-.02,1.62].flatMap(x=>sides.map(s=>steel(0x46584f,.08,2.4,.08,x,1.3,-1.15+s*.38))),
  ...repeat(12,i=>{ const y=[.14,.59,1.29,1.99][i>>2]??.59, x=-1.25+(i%4)*.82; return timber([0x8a785e,0x7b6852,0x6d5a48,0x93815f][(i*5)%4],.62,.38+.05*(i%3),.6,x,y+.21,-1.15,0,wobble(i,7)); }),...repeat(5,i=>pipe([0x4f6f7a,0x7a3326,0x50594c][i%3],.4,.46,-1.2+i*.6,2.27,-1.2)),
  ...repeat(6,i=>canvas(0xa08f6c,.5,.18,.34,-1.15+(i%2)*.1,.24+(i>>1)*.17,.9,0,i*9)),
  timber(0x5f4d3c,1.3,.07,.66,.9,.94,.85),...[[.3,.56],[1.5,.56],[.3,1.12],[1.5,1.12]].map(([x,z])=>timber(0x5f4d3c,.08,.8,.08,x,.54,z)),
  steel(0x33393a,.52,.4,.34,1.15,1.18,.75,0,-12),plainBox(0x5f8f78,.4,.28,.01,1.11,1.2,.925,0,-12),steel(0x59605f,.46,.04,.18,.95,1.0,1.03,0,-6),part(cord([[1.2,1.0,.6],[1.4,1.5,.3],[1.66,2.2,0],[1.66,2.7,-.2]],.04),0x1f1f1e,"cloth"),plainBox(0xd0c9b0,.22,.012,.3,.55,.985,.9,0,14),plainBox(0xc2b98f,.2,.012,.28,.6,.995,.84,0,-8),
  ...repeat(6,i=>plainBox([0xd0c9b0,0xc2a25e,0xb9b6a6][i%3],.2,.26,.01,.1+i*.27,1.62+wobble(i,.05),-.69,0,0,wobble(i,4))),steel(0x8d8f88,3.5,.1,.1,0,2.62,.3),...lamps(1.35,1.12,.93)];
MODELS.depotHook=[steel(0xb9912c,.34,.2,.3,0,0,0),pipe(0x3a3f40,.12,.36,0,.1,0,90),part(cord([[0,-.1,0],[.01,-.5,0],[0,-.9,0]],.025,4),0x6f7672,"metal"),steel(0x59605f,.14,.12,.1,0,-.95,0),part(cord([[0,-1,0],[.07,-1.08,0],[.05,-1.17,0],[-.05,-1.15,0]],.035),0x8d9390,"metal")];
MODELS.depotLoad=[timber(0x8a785e,.56,.4,.5,0,-1.42,0),steel(0x3a3f40,.58,.04,.52,0,-1.3,0),...sides.map(s=>part(cord([[s*.27,-1.22,0],[0,-1.12,0]],.025,3),0x6f7672,"metal"))];

for (const kind of ["loom","vat","ammoPress","drill","furnace","oilgen","depot"]) PIECE_MODELS[kind]=[kind];
PIECE_MODELS.brain=["brain"];

// Belts: a rubber belt over rollers, between two low painted rails on short legs. Straight, and turning from either side.
const beltLeg=(x,z,turn=0)=>[steel(0x3a3f40,.07,.3,.07,x,.15,z,0,turn),steel(0x3a3f40,.2,.03,.14,x,.015,z,0,turn)];
MODELS.belt=[plainBox(0x232527,1.06,.05,2,0,.33,0),steel(0x59605f,.9,.06,1.96,0,.27,0),...repeat(7,i=>plainBox(0x2f3334,1.05,.012,.03,0,.359,i*.286-.857)),...repeat(5,i=>pipe(0x8d9294,.09,1.16,0,.25,i*.4-.8,0,0,90)),
  ...sides.flatMap(s=>[steel(0xa98a3c,.07,.17,2,s*.6,.36,0),steel(0x59605f,.1,.035,2,s*.6,.455,0),...beltLeg(s*.56,-.7),...beltLeg(s*.56,.7),...[-.5,.5].map(z=>pipe(0x3a3f40,.05,.02,s*.64,.36,z,0,0,90))]),
  ...[-.5,.35].flatMap(z=>sides.map(q=>plainBox(0xb0a273,.06,.006,.34,q*.11,.364,z,0,q*-39))),steel(0x50594c,.24,.2,.32,.76,.24,-.2),pipe(0x3a3f40,.14,.1,.76,.24,.02,90)];
const beltTurn=s=>{
  const on=(r,a)=>[s*(-1+r*Math.cos(a)),1+r*Math.sin(a)], list=[], bits=12;
  for (let i=0;i<bits;i++) { const d=-90+(i+.5)*90/bits, a=d/57.3, yaw=-s*d; let [x,z]=on(1,a);
    list.push(plainBox(0x232527,1.06,.05,.215,x,.33+(i%2)*.002,z,0,yaw),plainBox(0x2f3334,1.05,.012,.03,x,.36,z,0,yaw));
    if (i%3===1) list.push(steel(0x59605f,.9,.06,.3,x,.27,z,0,yaw),pipe(0x8d9294,.09,1.16,x,.25,z,0,yaw,90));
    for (const [r,long] of [[.4,.075],[1.6,.225]]) { [x,z]=on(r,a); list.push(steel(0xa98a3c,.07,.17,long,x,.36,z,0,yaw),steel(0x59605f,.1,.035,long,x,.455,z,0,yaw)); if (r>1 && i%4===1 || r<1 && i===6) list.push(...beltLeg(x,z,yaw)); } }
  const [x,z]=on(1,-45/57.3); return [...list,...sides.map(q=>plainBox(0xb0a273,.06,.006,.34,x+q*.11*Math.cos(45/57.3)*1,.368,z-s*q*.11*Math.sin(45/57.3)*-1,0,s*45+q*-39))];
};
MODELS.beltLeft=beltTurn(1); MODELS.beltRight=beltTurn(-1);
PIECE_MODELS.conveyor=["belt"];
// The thing itself rides on it, as big as a shoe box.
const carriedLook=new Map();
function onBelt(key) {
  if (!carriedLook.has(key)) {
    const name=(PIECE_MODELS[key]||[key]).find(n=>MODELS[n]) || "parcel", shape=batchFor(name).geometry, long=longestSide(shape);
    carriedLook.set(key,{ name, size:.56/long, low:-shape.boundingBox.min.y*.56/long });
  }
  return carriedLook.get(key);
}
// Which way the goods come in: 0 from behind, 1 from its left, -1 from its right. Looked up again when something is built.
function beltBend(piece) {
  if (piece.bentAt===game.builds && piece.bend!==undefined) return piece.bend;
  piece.bentAt=game.builds;
  const [dx,dz]=beltWay(piece), from=(a,b)=>{ const p=pieceAt(piece.cx-a,piece.cz-b); if (p?.kind!=="conveyor") return false; const way=beltWay(p); return way[0]===a && way[1]===b; };
  if (pieceAt(piece.cx-dx,piece.cz-dz)?.slots || from(dx,dz)) return piece.bend=0;
  return piece.bend=from(dz,-dx)?1:from(-dz,dx)?-1:0;
}
function drawBelt(piece,put) {
  const bend=beltBend(piece), t=game.powerClock||0;
  put(bend>0?"beltLeft":bend<0?"beltRight":"belt",0,0,0);
  if (!piece.powered) return;
  const { name, size, low }=onBelt(piece.load||"scrap"), y=.365+low;
  if (!bend) return put(name,0,y,1-2*t,.3,size);
  const a=(-90+90*(1-t))/57.3;
  put(name,bend*(-1+Math.cos(a)),y,1+Math.sin(a),.3-bend*a,size);
}

// What moves while they work. Like drawPowered in gridlook.js, which calls this.
const puffs=new WeakMap();
const INDUSTRY_SMOKE={ oilgen:[.36,2.0,.3,0x4b4845,.45], furnace:[-.3,2.6,.2,0x8a867e,.3], drill:[-.3,.7,-.3,0x8a7a62,.5] };
function drawIndustry(piece,put,time) {
  const {kind}=piece, on=!!(piece.job && piece.powered), t=on?time:0, smoke=INDUSTRY_SMOKE[kind];
  if (smoke && (on || kind==="oilgen" && piece.powered)) {
    const [dx,y,dz,c,every]=smoke, s=Math.sin(piece.rotation||0), k=Math.cos(piece.rotation||0), x=piece.x+dx*k+dz*s, z=piece.z+dz*k-dx*s;
    if (!(Math.abs(time-(puffs.get(piece)||0))<every)) { puffs.set(piece,time); dustAt(x,y,z,c,1,.5,kind==="drill"?.9:1.6,kind==="drill"?.35:.42); }
    if (kind==="furnace" && night>.05) { glowAt(x,elevation(x,z)+2.1,z,3.2*night); poolAt(x,z+1,5.5); }
  }
  if (kind==="depot" && piece.powered && night>.1) poolAt(piece.x,piece.z+1,3.4);
  if (kind==="loom") { put("loomFrame",0,1.06+(on?.07*Math.sin(t*9):0),-.2); put("loomFrame",0,1.06-(on?.07*Math.sin(t*9):0),-.08); put("loomShuttle",on?.58*Math.sin(t*4.5):.5,1.04,.06); }
  if (kind==="vat") put("vatShaft",-.18,2.93,-.14,t*5);
  if (kind==="ammoPress") { const beat=t*1.6, step=Math.floor(beat)+Math.min(1,(beat%1)*3); put("ammoDial",-.22,1.06,.08,step*.5236); put("ammoRam",-.22,1.62-(on?.24*Math.max(0,Math.sin((beat%1)*6.283-1.9)):0),-.08); }
  if (kind==="drill") { const deep=on?1.1*(.5-.5*Math.cos(t*.5)):0; put("drillHead",-.3,4.3-deep,-.3); put("drillPipe",-.3,4.05-deep,-.3,t*7); }
  if (kind==="furnace" && on) put("furnaceHot",-.3,2.02,.2,0,1+.05*Math.sin(t*23));
  if (kind==="oilgen") put("oilgenFan",-.97,.58,0,0,1,piece.powered?time*16:0);
  if (kind==="depot") { const way=piece.busy>0; const x=Math.sin(time*.8)*1.2; put("depotHook",way?x:-1.2,2.5,.3); if (way) put("depotLoad",x,2.5,.3); }
}
