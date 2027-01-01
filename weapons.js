// Weapons and hand tools, made to be seen up close. The handle runs up from 0, and the business end faces +z.
// Everything is in real metres, a little thicker than life so that it still reads on a phone.

// ---------- Making shapes ----------
// A skin over a row of rings. That one idea makes bats, blades, stocks and strings.

let madeShapes=0;
// rings: the same number of points in each. options: sharp (degrees where an edge starts), paint(p,n) gives a
// color, fine makes the grain smaller, grain is the axis it runs along, inside is for a hole: open on top, seen from within.
function skin(rings,{sharp=38,paint,fine=3,grain=1,inside=false}={}) {
  const n=rings[0].length, points=rings.flat(), faces=[];
  rings.slice(1).forEach((_,r)=>{ for (let i=0;i<n;i++) {
    const a=r*n+i, b=r*n+(i+1)%n, c=a+n, d=b+n;
    faces.push([a,b,c],[b,d,c]);
  } });
  for (const [r,turn] of inside?[[rings.length-1,0]]:[[0,1],[rings.length-1,0]]) {          // close both ends
    const mid=points.length, ring=rings[r];
    points.push([0,1,2].map(k=>ring.reduce((s,p)=>s+p[k],0)/n));
    for (let i=0;i<n;i++) { const a=r*n+i, b=r*n+(i+1)%n; faces.push(turn?[b,a,mid]:[a,b,mid]); }
  }
  const minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const volume=faces.reduce((s,[a,b,c])=>s+dot(points[a],cross(points[b],points[c])),0);
  if (volume<0!==inside) faces.forEach(f=>f.reverse());
  const real=faces.map(f=>[f,cross(minus(points[f[1]],points[f[0]]),minus(points[f[2]],points[f[0]]))]).filter(([,m])=>Math.hypot(...m)>1e-12);
  // Corners closer together than a hair count as one, so round things look round.
  const key=i=>points[i].map(v=>Math.round(v*2e4)).join(), around=new Map();
  real.forEach(([f,m],k)=>f.forEach(i=>{ const at=key(i); if (!around.has(at)) around.set(at,[]); around.get(at).push(k); }));
  const limit=Math.cos(sharp/57.3), position=[], normal=[];
  for (const [f,m] of real) for (const i of f) {
    const size=Math.hypot(...m), sum=[0,0,0];
    for (const k of around.get(key(i))) { const o=real[k][1]; if (dot(m,o)>=limit*size*Math.hypot(...o)-1e-15) for (let j=0;j<3;j++) sum[j]+=o[j]; }
    const l=Math.hypot(...sum)||1;
    position.push(...points[i]); normal.push(sum[0]/l,sum[1]/l,sum[2]/l);
  }
  const shape=new THREE.BufferGeometry(), name="made"+(++madeShapes);
  shape.setAttribute("position",new THREE.Float32BufferAttribute(position,3));
  shape.setAttribute("normal",new THREE.Float32BufferAttribute(normal,3));
  shape.made={paint,fine,grain};
  SHAPES[name]=shape;
  return name;
}
// More rows between the ones given, so that rust has corners to sit on.
const dense=(rows,k)=>rows.flatMap((r,i)=>i?repeat(k,j=>r.map((v,c)=>rows[i-1][c]+(v-rows[i-1][c])*(j+1)/k)):[r]);
const part=(shape,c,surface="wood",at=[0,0,0],turn=[0,0,0],size=[1,1,1])=>[shape,c,size,at,turn,surface];
const circle=(n,rx,ry=rx,turn=0)=>repeat(n,i=>{ const a=(i+turn)/n*6.2832; return [Math.sin(a)*rx,Math.cos(a)*ry]; });
// A round thing on a lathe. profile: height, radius. bump(angle,height) makes it crooked.
const lathe=(profile,options={})=>{
  const {n=14,flat=1,bump=()=>1,lean=()=>[0,0]}=options;
  return skin(profile.map(([y,r])=>circle(n,1).map(([a,b],i)=>{ const k=r*bump(i/n*6.2832,y), [x,z]=lean(y); return [a*k*flat+x,y,b*k+z]; })),options);
};
// A smooth line through some points, with a cross-section carried along it.
// section(t) gives the ring; "side" is the way its first number points.
function sweep(line,section,{steps=20,side=[1,0,0],...options}={}) {
  const curve=new THREE.CatmullRomCurve3(line.map(p=>new THREE.Vector3(...p)),false,"centripetal"), across=new THREE.Vector3(), up=new THREE.Vector3();
  return skin(repeat(steps+1,i=>{
    const t=i/steps, at=curve.getPoint(t), along=curve.getTangent(t);
    across.set(...side).addScaledVector(along,-along.dot(across.set(...side))).normalize(); up.crossVectors(along,across);
    return section(t).map(([a,b])=>[at.x+across.x*a+up.x*b,at.y+across.y*a+up.y*b,at.z+across.z*a+up.z*b]);
  }),options);
}
const cord=(line,wide,steps=16,side=[1,0,0])=>sweep(line,()=>circle(6,wide/2),{steps,side,sharp:80});
// Cord wound around a handle, one turn beside the other.
const winding=(from,to,radius,wide,flat=1)=>{
  const turns=Math.max(1,(to-from)/(wide*.94)), n=Math.ceil(turns*9), r=typeof radius==="function"?radius:()=>radius;
  return skin(repeat(n+1,i=>{ const t=i/n, a=t*turns*6.2832, y=from+(to-from)*t, out=[Math.sin(a)*flat,Math.cos(a)];
    return circle(5,wide/2).map(([p,q])=>[out[0]*(r(y)+p*.75),y+q,out[1]*(r(y)+p*.75)]); }),{sharp:80,fine:5});
};
// A flat thing cut from an outline, thick in the middle and sharp at the rim: feathers, stone points, teeth.
// rows: height, back, front (along z), half its thickness.
const slab=(rows,options={})=>skin(rows.map(([y,back,front,thick,bevel=.3])=>{ const b=(front-back)*bevel; return [[0,back],[thick,back+b],[thick,front-b],[0,front],[-thick,front-b],[-thick,back+b]].map(([x,z])=>[x,y,z]); }),{sharp:12,...options});
const noisy=(x,y,z,s)=>worldNoise((x+z*.7)*s+31,(y+z*.6)*s+7);
const shades={}, shade=(hex,v=1)=>{ const c=shades[hex]||=new THREE.Color(hex); return [c.r*v,c.g*v,c.b*v]; };
const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
// Steel with rust in patches, and a bright rim where it is ground.
const rusty=(steelHex,rust=.4,bright=()=>0)=>(p,n)=>blend(blend(shade(steelHex),shade(0x643a27,.75+.5*noisy(p.x,p.y,p.z,31)),step01(.72-rust*.5,.95-rust*.45,noisy(p.x*2,p.y,p.z,17))*.74),shade(0xdfe4e2),bright(p,n));
const gripWood=(hex,dark,from,to)=>p=>blend(shade(hex,.86+.28*noisy(p.x*3,p.y*.35,p.z*3,16)),shade(dark),step01(to,from,p.y)*.75);

// ---------- Spiked bat ----------

const batProfile=[[0,.012],[.004,.031],[.016,.037],[.03,.034],[.044,.021],[.07,.0185],[.2,.0185],[.32,.0205],[.42,.0255],[.5,.032],[.58,.039],[.66,.0435],[.76,.0455],[.84,.0445],[.875,.0385],[.892,.026],[.898,.008]];
const batRadius=y=>{ const i=Math.max(1,batProfile.findIndex(p=>p[0]>=y)), [a,r]=batProfile[i-1], [b,s]=batProfile[i]; return r+(s-r)*(y-a)/(b-a); };
const NAIL=lathe([[-.02,.0036],[.99,.0036],[1,.0036]].map(([y,r])=>[y*.034,r]),{n:6,sharp:70,paint:rusty(0x767d7b,.2)});
const NAIL_HEAD=lathe([[0,.002],[.001,.0066],[.003,.0066],[.0046,.004]],{n:9,sharp:50,paint:rusty(0x8d9492,.2)});
// Hammered in by hand: no two at the same depth or angle, and a few went in crooked.
const nails=repeat(21,i=>{
  const y=.565+((i*5)%21)/21*.285, a=i*2.4+wobble(i,.4), r=batRadius(y), deep=[.55,.8,.38,.95,.66][i%5], turn=[0,a*57.3-90+wobble(i+8,16),-90+wobble(i+3,24)];
  const way=new THREE.Vector3(0,1,0).applyEuler(new THREE.Euler(...turn.map(d=>d/57.3))), at=[Math.sin(a)*(r-.004),y,Math.cos(a)*(r-.004)];
  return [part(NAIL,0xffffff,"metal",at,turn,[1,deep,1]),part(NAIL_HEAD,0xffffff,"metal",at.map((v,k)=>v+way.getComponent(k)*.034*deep),turn)];
}).flat();
MODELS.hold_bat=[
  part(lathe(batProfile,{n:18,sharp:60,fine:4,paint:p=>{ const c=gripWood(0xb98d55,0x6a4a2c,.3,.5)(p), scuff=step01(.6,.8,noisy(p.x*4,p.y*1.5,p.z*4,14))*step01(.5,.62,p.y); return blend(c,shade(0x5b3f28),scuff*.55); }}),0xffffff),
  part(winding(.05,.285,.0205,.0125),0x3d4a3c,"cloth"),part(winding(.285,.3,.0215,.007),0xc26a2e,"cloth"),
  part(winding(.5,.528,y=>batRadius(y)+.001,.0055),0x4c5355,"metal"),...nails];

// ---------- Club ----------

const clubLean=y=>[.016*Math.sin(y*3.4),.03*Math.sin(y*2.6)-.02*y];
const clubBump=(a,y)=>1+.07*Math.sin(a*3+y*9)+.05*Math.sin(a*5-y*23)+.34*Math.exp(-(((y-.62)/.035)**2)-((Math.cos((a-1.1)/2)-1)**2)*14)+.3*Math.exp(-(((y-.79)/.04)**2)-((Math.cos((a-3.9)/2)**2-1)**2)*9)+.26*Math.exp(-(((y-.45)/.03)**2)-((Math.cos((a-5.2)/2)**2-1)**2)*12);
const clubSkin=p=>blend(shade(0x8a6a48,.85+.3*noisy(p.x*4,p.y*.4,p.z*4,15)),shade(0x4b3828,.7+.7*noisy(p.x*3,p.y*1.2,p.z*3,24)),step01(.4,.54,p.y+.05*Math.sin(p.x*90))*step01(.915,.9,p.y));
MODELS.hold_club=[
  part(lathe([[0,.015],[.006,.023],[.03,.0225],[.12,.0215],[.26,.0225],[.36,.025],[.42,.0275],[.45,.029],[.48,.03],[.54,.034],[.58,.037],[.6,.0385],[.62,.0395],[.64,.0405],[.68,.043],[.73,.046],[.76,.048],[.79,.0495],[.82,.0505],[.86,.0505],[.89,.0485],[.908,.044],[.914,.03],[.917,.01]],{n:18,sharp:48,fine:3,bump:clubBump,lean:clubLean,paint:p=>p.y>.909?shade(0xc09a68):clubSkin(p)}),0xffffff),
  part(sweep([[.03,.5,.01],[.055,.545,.02],[.066,.575,.034]],t=>circle(8,.012-.004*t),{steps:5,paint:clubSkin}),0xffffff),part(lathe([[0,.006],[.002,.008],[.004,.002]],{n:8}),0xc09a68,"wood",[.066,.575,.034],[50,40,0]),
  part(winding(.045,.27,.0245,.012),0x9a7446,"cloth",[.006,0,.012]),part(cord([[.02,.05,.03],[.035,.0,.045],[.03,-.06,.04],[.036,-.1,.045]],.009,8),0x9a7446,"cloth"),
  part(winding(.665,.7,.0475,.0085),0x6d5a3a,"cloth",clubLean(.68).flatMap((v,i)=>i?[0,v]:[v]))];

// ---------- Spear ----------

const flake=(p,n)=>shade(0x8d938f,.55+.75*noisy(p.x*9,p.y*2,p.z*2,33)+.22*n.x);
const point=[[1.95,-.018,.018,.008],[1.98,-.03,.03,.012],[2.0,-.05,.046,.014],[2.04,-.058,.056,.017],[2.09,-.055,.057,.018],[2.14,-.05,.047,.017],[2.19,-.041,.042,.015],[2.24,-.032,.029,.012],[2.29,-.018,.019,.008],[2.335,-.003,.004,.002]];
const feather=(c,x,y,z,ry,rz)=>part(slab([[0,-.004,.004,.001],[-.04,-.014,.012,.0014],[-.11,-.02,.017,.0014],[-.18,-.018,.013,.0012],[-.23,-.003,.002,.001]],{fine:6}),c,"plain",[x,y,z],[0,ry,rz]);
MODELS.hold_spear=[
  part(lathe([[0,.012],[.01,.0185],[.3,.0205],[.7,.0215],[1.1,.021],[1.5,.0205],[1.9,.019],[2.02,.012]],{n:12,sharp:60,fine:3,bump:(a,y)=>1+.05*Math.sin(a*2+y*7),lean:y=>[.009*Math.sin(y*3),.012*Math.sin(y*2.1)],paint:p=>shade(0x9a7850,.78+.4*noisy(p.x*4,p.y*.5,p.z*4,13))}),0xffffff),
  part(slab(point.map(([y,a,b,t],i)=>[y,a-(i%2?.005:0),b+(i%2?0:.005),t,.42]),{sharp:4,paint:flake}),0xffffff,"stone"),
  part(winding(1.86,1.975,y=>.0215+Math.max(0,y-1.93)*.12,.0085),0xc2a468,"cloth"),part(winding(.52,.74,.0235,.012),0x7c5736,"cloth",[.009,0,.011]),part(winding(1.1,1.28,.023,.012),0x7c5736,"cloth",[-.003,0,.007]),
  part(cord([[.02,1.87,.012],[.034,1.82,.02],[.032,1.77,.022]],.005,6),0xc2a468,"cloth"),feather(0xd07a35,.034,1.79,.022,20,14),feather(0xe6dcc4,-.03,1.85,.004,-30,-12)];

// ---------- Machete ----------

// height, back, edge, half the thickness: the belly swells toward the tip, and the tip is cut at a slant.
const blade=[[.165,-.017,.02,.0042],[.2,-.018,.024,.0042],[.3,-.02,.03,.0041],[.42,-.021,.037,.004],[.54,-.021,.046,.0038],[.62,-.0205,.052,.0036],[.67,-.019,.052,.0034],[.71,-.011,.045,.003],[.74,.006,.03,.0024],[.752,.016,.019,.0014]];
const bladeRows=dense(blade,4);
MODELS.hold_blade=[
  part(skin(bladeRows.map(([y,b,e,t])=>{ const g=e-(e-b)*.27, m=b+(g-b)*.5; return [[t,b],[t,m],[t,g],[0,e],[-t,g],[-t,m],[-t,b]].map(([x,z])=>[x,y,z]); }),{sharp:6,fine:2,paint:(p,n)=>{ const edge=bladeRows.reduce((v,r)=>Math.abs(r[0]-p.y)<Math.abs(v[0]-p.y)?r:v)[2]; return rusty(0x7d8785,.42-step01(-.012,.03,p.z)*.5,()=>Math.abs(p.z-edge)<.002?.95:0)(p,n); }}),0xffffff,"metal"),
  ...sides.map(s=>part(sweep([[s*.0085,-.012,-.004],[s*.0095,.03,.002],[s*.0095,.08,-.001],[s*.0095,.13,.002],[s*.0085,.168,.001]],t=>circle(10,.0085,.0185+.004*Math.cos(t*12.5)*(1-t*.4)),{steps:12,sharp:60,fine:4,paint:p=>shade(0x5a3b26,.75+.5*noisy(p.x*3,p.y,p.z*3,30))}),0xffffff)),
  part(sweep([[0,-.012,.0],[0,-.03,.012],[0,-.036,.03]],t=>circle(8,.013,.011-.003*t),{steps:6}),0x4a3120),
  ...sides.flatMap(s=>[.03,.085,.135].map(y=>part(lathe([[0,.0055],[.003,.0045],[.004,.001]],{n:8}),0xc9b27a,"metal",[s*.0165,y,.001],[0,0,-90*s]))),
  part(winding(.15,.178,y=>.021,.007,.8),0xc26a2e,"cloth"),part(cord([[0,-.02,.0],[.012,-.06,-.012],[.004,-.11,-.02],[-.006,-.08,-.03],[0,-.03,-.006]],.006,14),0x8c8064,"cloth"),
  ...[.3,.4].map(y=>part(lathe([[-.0052,.006],[.0052,.006]],{n:10}),0x191c1d,"metal",[0,y,-.008],[0,0,90]))];

// ---------- Sledgehammer ----------

const octagon=(w,h,cut)=>[[w-cut,h],[w,h-cut],[w,cut-h],[w-cut,-h],[cut-w,-h],[-w,cut-h],[-w,h-cut],[cut-w,h]];
const headRow=[[-.104,.027,.012],[-.1,.034,.013],[-.084,.0385,.013],[-.06,.0385,.013],[-.045,.033,.01],[-.028,.0345,.007],[.028,.0345,.007],[.045,.033,.01],[.06,.0385,.013],[.084,.0385,.013],[.1,.034,.013],[.104,.027,.012]];
MODELS.hold_hammer=[
  part(lathe([[0,.016],[.006,.025],[.03,.026],[.07,.022],[.3,.0195],[.6,.0205],[.85,.0225],[.97,.024],[1.005,.0225]],{n:14,flat:.82,sharp:60,fine:3,paint:gripWood(0xb48a56,0x5f4229,.35,.62)}),0xffffff),
  part(skin(headRow.map(([z,r,cut])=>octagon(r,r*1.04,cut).map(([x,y])=>[x,y+.955,z])),{sharp:20,grain:2,fine:2,paint:(p,n)=>Math.abs(p.z)>.0995?rusty(0x9ca3a0,.12)(p,n):Math.abs(p.z)<.03?shade(0xa8531f,.7+.6*noisy(p.x*3,p.y*3,p.z,40)):rusty(0x59605f,.35,()=>Math.abs(p.z)<.05?.05:.0)(p,n)}),0xffffff,"metal"),
  part(slab([[1.0,-.016,.016,.004],[1.008,-.015,.015,.003]]),0xc4cbc8,"metal"),
  part(winding(.86,.912,y=>.0245,.008,.85),0x4a3a2c,"cloth"),part(winding(.07,.33,y=>.0225,.014,.85),0x6b4a30,"cloth"),part(winding(.33,.345,y=>.0215,.008,.85),0xc26a2e,"cloth")];

// ---------- Bow ----------

// Strung, so the limbs bend toward you, and the tips turn away again. The string ties on at .63, -.33.
const bowLimb=s=>[[0,s*-.03,.004],[0,s*.1,.004],[0,s*.24,-.03],[0,s*.38,-.105],[0,s*.5,-.205],[0,s*.585,-.29],[0,s*.63,-.324],[0,s*.665,-.335]];
MODELS.hold_bow=[
  ...sides.map(s=>part(sweep(bowLimb(s),t=>circle(10,.0215-.0125*t,.0145-.006*t),{steps:26,sharp:70,fine:4,paint:p=>blend(shade(0x9c6a38,.8+.4*noisy(p.x*4,p.y,p.z*3,16)),shade(0x5a3a22),step01(.2,.08,Math.abs(p.y))*.6)}),0xffffff)),
  ...sides.map(s=>part(sweep([[0,s*.615,-.312],[0,s*.645,-.331],[0,s*.675,-.336]],t=>circle(8,.0105-.004*t,.009-.003*t),{steps:6,sharp:70}),0xe2d6ba,"plain")),
  part(winding(-.075,.075,.0225,.0105),0x6b4a30,"cloth",[0,0,.003]),...sides.map(s=>part(winding(-.012,.012,.0205,.0055),0xd9c79a,"cloth",[0,s*.1,.003])),
  ...sides.flatMap(s=>[[.3,-.06,.0185,24],[.46,-.17,.0155,42]].map(([y,z,r,a])=>part(winding(-.014,.014,r,.005,1.05),0xd9c79a,"cloth",[0,s*y,z],[-s*a,0,0]))),
  part(winding(-.008,.008,.0195,.005,1.05),0xc26a2e,"cloth",[0,.335,-.079],[-28,0,0]),part(slab([[0,-.012,.014,.004],[.016,-.01,.016,.003]]),0x4a3120,"cloth",[.021,-.016,.004])];
MODELS.bowString=[["tube",0xe4dbc0,[.0055,1,.0055],[0,0,0],[0,0,0],"plain"]];
MODELS.arrow=[["tube",0xc09a64,[.0125,.76,.0125],[0,1.3,0],[90,0,0],"wood"],part(slab([[0,-.007,.007,.003],[.02,-.022,.022,.005],[.045,-.017,.017,.0045],[.085,-.001,.001,.001]].map(r=>[...r.slice(0,4),.45]),{sharp:4,paint:flake}),0xffffff,"stone",[0,1.3,.37],[90,0,0]),
  part(winding(-.02,.02,.0075,.005),0xd9c79a,"cloth",[0,1.3,.36],[90,0,0]),["tube",0x2f2620,[.014,.012,.014],[0,1.3,-.385],[90,0,0],"plain"],
  ...[0,120,240].map(a=>part(slab([[0,0,.003,.0008],[.02,0,.02,.0009],[.1,0,.021,.0009],[.135,0,.002,.0008]]),a?0xe6dcc4:0xd07a35,"plain",[0,1.3,-.35],[90,0,0].map((v,i)=>i===1?a:v)))];
MODELS.nocked=MODELS.arrow.map(([sh,c,size,[x,y,z],r,k])=>[sh,c,size,[x,y-1.3,z+.36],r,k]);

// ---------- Crossbow ----------

// The stock, from the butt to the nose: how far along, top, bottom, half its width.
const stock=[[-.4,.045,-.082,.017],[-.392,.052,-.09,.021],[-.36,.056,-.085,.0225],[-.28,.058,-.062,.022],[-.2,.056,-.036,.02],[-.13,.05,-.014,.018],[-.08,.056,-.006,.0185],[-.045,.073,-.002,.021],[-.01,.082,.008,.023],[.06,.084,.016,.0235],[.16,.084,.02,.0245],[.26,.084,.024,.0245],[.34,.084,.03,.0235],[.4,.083,.036,.023],[.425,.079,.044,.019]];
const stockWood=p=>shade(0x8b5e38,.72+.5*noisy(p.x*3,p.y*2.5,p.z*.45,17));
const softBox=(w,h,cut)=>octagon(w,h,Math.min(cut,h*.6,w*.7));
// The steel bow at the front. Drawn, its tips come back; loose, it lies almost straight.
const prod=tips=>sides.map(s=>part(sweep([[s*-.004,.062,.392],[s*.07,.062,.388],[s*.15,.062,.388-tips*.22],[s*.23,.062,.388-tips*.55],[s*.292,.062,.388-tips],[s*.312,.062,.394-tips]],t=>softBox(.019-.008*t,.0068-.0022*t,.003),{steps:16,side:[0,1,0],sharp:30,grain:0,paint:rusty(0x6d7675,.3,(p,n)=>Math.abs(n.y)>.8?.3:0)}),0xffffff,"metal"));
const crossbow=(tips,string)=>[
  part(skin(stock.map(([z,top,low,w])=>softBox(w,(top-low)/2,.012).map(([x,y])=>[x,y+(top+low)/2,z])),{sharp:32,grain:2,fine:4,paint:stockWood}),0xffffff),
  part(skin([[-.03,.012],[-.07,.0135],[-.098,.0145],[-.104,.011]].map(([y,w],i)=>softBox(w,.019,.008).map(([x,z])=>[x,y+.03*(i<1),z-.028+y*.35])),{sharp:36,fine:5,paint:stockWood}),0xffffff),
  // The rail with its groove, the lock, the trigger and its guard.
  ...sides.map(s=>part(skin([[-.0,.004],[.02,.0055],[.395,.0055],[.405,.003]].map(([z,h])=>softBox(.0048,h,.002).map(([x,y])=>[x+s*.0115,y+.0875,z])),{sharp:24,grain:2,paint:rusty(0x8f9896,.2,(p,n)=>n.y>.8?.4:0)}),0xffffff,"metal")),
  part(skin([[-.06,.004],[-.052,.0105],[.002,.0105],[.008,.006]].map(([z,h])=>softBox(.02,h,.004).map(([x,y])=>[x,y+.0855,z])),{sharp:24,grain:2,paint:rusty(0x4c5456,.25)}),0xffffff,"metal"),
  part(lathe([[-.0135,.0125],[.0135,.0125]],{n:12}),0xc9b27a,"metal",[0,.092,.012],[0,0,90]),
  part(sweep([[0,.012,.026],[0,-.012,.03],[0,-.034,.02],[0,-.04,.03]],()=>softBox(.0045,.0035,.0015),{steps:8,sharp:30}),0xb7bfbc,"metal"),
  part(sweep([[0,.02,.098],[0,-.03,.09],[0,-.056,.056],[0,-.056,.016],[0,-.046,-.022]],()=>softBox(.0075,.0022,.001),{steps:14,sharp:30}),0x3b4244,"metal"),
  part(sweep([[-.028,.05,.415],[-.034,.04,.455],[-.026,.034,.497],[0,.032,.508],[.026,.034,.497],[.034,.04,.455],[.028,.05,.415]],()=>circle(7,.0058),{steps:20,side:[0,1,0],sharp:70,paint:rusty(0x5a6263,.35)}),0xffffff,"metal"),
  // Cord on both sides of the bow lashes it down, a leather cheek piece, and a wrapped front.
  ...[.366,.415].map(z=>part(winding(-.011,.011,y=>.0335,.0075,.84),0xc2a468,"cloth",[0,.0585,z],[90,0,0])),
  part(winding(-.034,.034,y=>.031,.011,.86),0x6b4a30,"cloth",[0,.053,.285],[90,0,0]),part(skin([[-.345,1.03],[-.34,1.1],[-.262,1.1],[-.257,1.03]].map(([z,k])=>softBox(.0225*k,.0625*k,.014).map(([x,y])=>[x,y-.006+(z+.3)*.12,z])),{sharp:40,grain:2,fine:5}),0x6b4a30,"cloth"),
  part(winding(-.006,.006,.0275,.006,.95),0xc26a2e,"cloth",[0,.053,.238],[90,0,0]),
  ...prod(tips),...sides.map(s=>part(winding(-.012,.012,.0085,.005),0xe4dbc0,"cloth",[s*.302,.062,.391-tips],[0,0,90])),
  ...string];
const tight=(from,to)=>part(cord([from,to.map((v,i)=>(v+from[i])/2),to],.0062,2,[0,1,0]),0xe4dbc0,"plain");
const bolt=[["tube",0xc09a64,[.0135,.35,.0135],[0,.1,.2],[90,0,0],"wood"],part(lathe([[0,.0095],[.018,.0095],[.05,.001]],{n:8,paint:rusty(0xa5adaa,.15)}),0xffffff,"metal",[0,.1,.37],[90,0,0]),
  ...[0,115,245].map(a=>part(slab([[0,0,.003,.0008],[.012,0,.017,.0009],[.065,0,.015,.0009],[.08,0,.002,.0008]]),a?0xe6dcc4:0xd07a35,"plain",[0,.1,.03],[90,a+180,0]))];
MODELS.hold_crossbow=[...crossbow(.115,sides.map(s=>tight([s*.303,.066,.277],[s*.006,.1,.016]))),...bolt];
MODELS.hold_crossbowSpent=crossbow(.055,[tight([-.303,.066,.336],[0,.093,.322]),tight([0,.093,.322],[.303,.066,.336])]);

// ---------- Clatter can ----------

MODELS.hold_can=[
  part(lathe(dense([[-.05,.036],[-.05,.0405],[-.046,.0425],[-.041,.0395],[-.024,.0395],[-.019,.0412],[-.014,.0395],[-.006,.0395],[-.001,.0412],[.004,.0395],[.022,.0395],[.027,.0412],[.032,.0395],[.051,.0395],[.056,.0425],[.06,.0415],[.06,.0375],[.045,.037],[.044,.01]],2),{n:28,sharp:55,paint:(p,n)=>p.y<.0445&&Math.hypot(p.x,p.z)<.0372?shade(0x2a2320):rusty(0x9fa8a4,.3)(p,n)}),0xffffff,"metal"),
  part(skin([[-.012,.0405],[-.0118,.0419],[.0205,.0419],[.021,.0405]].map(([y,r],j)=>repeat(16,i=>{ const a=.5+i/15*4.9; return [Math.sin(a)*r,y+(i>13?wobble(i+j,.006):0),Math.cos(a)*r]; })),{sharp:50}),0x8f3a26,"plain"),
  part(lathe([[0,.037],[.0016,.0375],[.0025,.034],[.002,.004]],{n:18,sharp:50,paint:rusty(0xc3c9c6,.3)}),0xffffff,"metal",[0,.09,-.05],[-58,0,0]),
  part(cord([[-.04,.052,0],[-.046,.1,.006],[-.02,.142,.004],[.022,.142,-.004],[.046,.1,-.006],[.04,.052,0]],.0045,20),0x6d7472,"metal"),
  ...repeat(5,i=>part(NAIL,0xffffff,"metal",[Math.sin(i*1.3)*.02,.036,Math.cos(i*1.3)*.02],[wobble(i,26),i*70,wobble(i+4,26)],[.8,1.1,.8])),
  ...repeat(3,i=>part(lathe([[0,.005],[0,.0105],[.007,.0105],[.007,.005]],{n:6,sharp:20,paint:rusty(0x8f9896,.5)}),0xffffff,"metal",[Math.sin(i*2.1+.6)*.018,.047,Math.cos(i*2.1+.6)*.018],[wobble(i,30),i*50,20]))];

// ---------- Tools ----------

const handle=(to,wide,c=0xa87f4e,curve=0)=>part(lathe([[0,wide*.6],[.006,wide*1.18],[.03,wide*1.22],[.075,wide],[to*.4,wide*.95],[to*.75,wide*1.05],[to,wide*1.05]],{n:12,flat:.78,sharp:60,fine:3,lean:y=>[0,curve*Math.sin(y/to*5.2)],paint:gripWood(c,0x5f4229,to*.3,to*.6)}),0xffffff);
// An axe head: rings from the poll to the edge, taller and thinner as they go.
const axeHead=(y,rows,paint)=>part(skin(rows.map(([z,half,w,drop=0])=>softBox(w,half,Math.min(w*.5,.006)).map(([x,v])=>[x,y+v-drop,z])),{sharp:22,grain:2,fine:2,paint}),0xffffff,"metal");
MODELS.hold_axe=[handle(.86,.0195,0xa87f4e,.012),
  axeHead(.815,[[-.044,.026,.018],[-.04,.032,.021],[.016,.033,.022],[.032,.032,.0165],[.07,.038,.0105,.004],[.105,.053,.006,.012],[.124,.064,.0035,.017],[.136,.068,.0006,.019]],(p,n)=>p.z>.108?rusty(0xb9c1be,.08,()=>.7)(p,n):p.z<.03?rusty(0x5a6263,.45)(p,n):shade(0x9c4a24,.65+.7*noisy(p.x*2,p.y*3,p.z*3,34))),
  part(slab([[.846,-.014,.014,.003],[.864,-.012,.012,.002]]),0xc4cbc8,"metal"),part(winding(.05,.21,y=>.021,.012,.84),0x6b4a30,"cloth",[0,0,.007]),part(winding(.745,.775,y=>.0225,.007,.85),0xc2a468,"cloth",[0,0,-.011])];
MODELS.hold_pick=[handle(.9,.0195),
  part(sweep([[0,.79,-.29],[0,.845,-.16],[0,.872,0],[0,.845,.16],[0,.775,.315]],t=>{ const m=Math.abs(t-.5)*2; return softBox(.0175*(1-m*.55),t<.5?.017*(1-m*.35):.0185*(1-m*.8),.004); },{steps:22,sharp:24,grain:2,paint:(p,n)=>rusty(0x68716f,.4,()=>step01(.2,.29,Math.abs(p.z))*.65)(p,n)}),0xffffff,"metal"),
  part(skin([[.835,.021],[.84,.026],[.9,.026],[.905,.021]].map(([y,r])=>softBox(r*.9,r*1.15,.008).map(([x,z])=>[x,y,z])),{sharp:24,paint:rusty(0x4c5456,.3)}),0xffffff,"metal"),part(winding(.05,.22,y=>.021,.012,.84),0x6b4a30,"cloth")];
MODELS.hold_pry=[
  part(sweep([[0,-.012,-.03],[0,.012,-.008],[0,.06,0],[0,.3,0],[0,.6,0],[0,.715,.002],[0,.762,.03],[0,.752,.074],[0,.712,.098]],t=>t>.86||t<.05?softBox(.0135,.0105*(t>.86?1-(t-.86)*5:.55),.003):circle(6,.0125,.0125,.5).concat([[0,-.0125],[.004,-.0118]]).slice(0,8).sort((a,b)=>Math.atan2(a[0],a[1])-Math.atan2(b[0],b[1])),{steps:44,sharp:30,paint:(p,n)=>p.y>.735&&p.z>.045||p.y<.02?rusty(0xaab2af,.25,()=>.3)(p,n):blend(shade(0x9c3f24,.8+.4*noisy(p.x,p.y,p.z,20)),shade(0x6f7776),step01(.66,.82,noisy(p.x*3,p.y*1.4,p.z*3,19)))}),0xffffff,"metal"),part(winding(.1,.27,.0145,.011),0x3d4a3c,"cloth")];
MODELS.hold_repair=[handle(.36,.0155,0xb48a56),
  part(skin([[-.066,.002,.012,-.03],[-.05,.0045,.013,-.012],[-.028,.009,.0145,0],[.016,.013,.015,0],[.03,.0105,.0105,0],[.042,.0115,.0115,0],[.046,.0155,.0155,0],[.07,.0155,.0155,0],[.074,.013,.013,0]].map(([z,h,w,y])=>softBox(w,h,.005).map(([a,b])=>[a,b+.365+y,z])),{sharp:26,grain:2,paint:(p,n)=>rusty(0x7f8886,.25,()=>p.z>.068?.5:0)(p,n)}),0xffffff,"metal"),part(winding(.03,.15,y=>.0165,.011,.84),0xc26a2e,"cloth")];
MODELS.hold_hoe=[handle(1.02,.016),part(cord([[0,1.0,0],[0,1.045,.012],[0,1.05,.05],[0,1.02,.085]],.016,8),0x59605f,"metal"),part(slab([[-.0,-.085,.085,.003],[-.02,-.09,.09,.004],[-.1,-.082,.082,.0035],[-.108,-.08,.08,.001]],{paint:(p,n)=>rusty(0x7f8886,.45,()=>p.y<-.095?.7:0)(p,n)}),0xffffff,"metal",[0,1.03,.085],[-28,90,0]),part(winding(.96,1.0,y=>.0175,.007,.85),0xc2a468,"cloth")];

// ---------- Pictures for the menus ----------

// The business end of long things, and a handful of arrows.
const topOf=(parts,from)=>parts.filter(([a,,,at])=>at[1]>from || a.startsWith("made") && SHAPES[a].getAttribute("position").array.some((v,i)=>i%3===1 && v+at[1]>from+.4));
MODELS.hold_spearEnd=[part(lathe([[1.15,.02],[1.9,.019],[2.02,.012]],{n:12,sharp:60,fine:3}),0x8a6b48),...topOf(MODELS.hold_spear.slice(1),1.4)];
MODELS.arrows=repeat(5,i=>MODELS.arrow.map(([a,c,size,[x,y,z],t,k])=>[a,c,size.map(v=>v*2.4),[x*2.4+(i-2)*.2,(y-1.3)*2.4+.12*(i%2),z*2.4+.1*(i%3)],t,k])).flat();
MODELS.hold_bowPicture=[...MODELS.hold_bow,part("tube",0xe4dbc0,"plain",[0,0,-.33],[0,0,0],[.008,1.27,.008])];
Object.assign(PIECE_MODELS,Object.fromEntries(["club","spear","bat","blade","hammer","bow","crossbow","can","axe","pick"].map(k=>[k,["hold_"+k]])),{ spear:["hold_spearEnd"], bow:["hold_bowPicture"], arrow:["arrows"] });

// ---------- The fists that hold them ----------

// The handle runs up through the middle, the forearm comes from behind. Right hand; the left one is its mirror image.
const fist=side=>{
  const s=side==="R"?1:-1, leather=(p,n)=>shade(0x8a6a48,.72+.5*noisy(p.x,p.y,p.z,40)+.18*n.y), put=line=>line.map(([x,y,z])=>[x*s,y,z]);
  const rings=[[-.098,.03,.036],[-.07,.029,.033],[-.045,.03,.037],[-.015,.027,.044],[.018,.022,.046],[.036,.015,.043]];      // from the wrist to the knuckles
  return [part(skin(rings.map(([z,w,half])=>softBox(w,half,.012).map(([x,y])=>[x-(z<-.05?.016:.034)*s,y,z])),{sharp:50,paint:leather}),0xffffff,"cloth"),
    ...repeat(4,i=>{ const y=.034-.0225*i, r=i===3?.9:1; return part(cord(put([[-.036,y,.03],[-.014,y,.046*r],[.016,y-.001,.041*r],[.031,y-.002,.018],[.024,y-.002,-.003]]),.0235*r,9),0x86664a,"cloth"); }),
    part(cord(put([[-.03,.03,-.03],[-.004,.049,-.022],[.022,.047,-.001],[.034,.038,.02]]),.026,8),0x8d6d4c,"cloth"),
    part(winding(-.094,-.08,y=>.034,.01,1),0x4b382a,"cloth",[-.016*s,0,0],[90,0,0])];
};
MODELS.fistR=fist("R"); MODELS.fistL=fist("L");
