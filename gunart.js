// The guns as you see them in your hands, on the floor and in the menus, and every part that goes on them.
// Made like the other weapons (weapons.js): real metres, the grip at 0, the muzzle toward +z. Magazines and parts are
// models of their own, set on at the points below, so what you see is always what is really on it.

const GUN_POINTS={                         // y, z, size. side also has x: how far out it sits
  pistol:{ sight:[.084,-.03,.8], muzzle:[.068,.118,.8], mag:[-.026,-.06,.6], side:[.029,.066,.8,0], left:[.02,-.045,.02] },
  revolver:{ sight:[.098,.02,.85], muzzle:[.075,.24,.8], side:[.04,.15,.8,0], left:[.02,-.045,.015] },
  coach:{ sight:[.1,.02,1], muzzle:[.074,.56,1], side:[.03,.34,1,0], left:[.02,.005,.27] },
  pump:{ sight:[.094,-.0,1], muzzle:[.073,.62,1], mag:[.036,.5,1], under:[.008,.2,1], side:[.05,.46,1,.03], left:[.02,.0,.3] },
  rifle:{ sight:[.094,.02,1], muzzle:[.074,.72,1], mag:[.012,.075,.9], under:[.03,.44,1], side:[.06,.42,1,.026], left:[.02,.0,.29] },
  carbine:{ sight:[.108,.03,1], muzzle:[.074,.5,1], mag:[-.006,.085,1], under:[.036,.27,1], side:[.074,.34,1,.03], left:[.02,-.005,.29] },
  nailer:{ mag:[-.01,.07,.8], side:[.05,.1,.9,.036], left:[.02,-.03,.05] },
};
const BOX_MAG=new Set(["pistol","rifle","carbine"]);      // these show a magazine, and none while you load

{
const METAL=0x3d4345, WORN=0x8f9896, BLACK=0x23282a, POLY=0x2c3132;
const wornTo=(hex,rust=.14,edge=.5)=>{ const coat=rusty(hex,rust*.4); return (p,n)=>{ const c=coat(p,n), m=Math.max(Math.abs(n.x),Math.abs(n.y),Math.abs(n.z)); return blend(c,shade(WORN),step01(.93,.72,m)*edge*(.35+.65*noisy(p.x*3,p.y*3,p.z*3,60))); }; };
const poly=(hex=POLY)=>p=>shade(hex,.82+.36*noisy(p.x*3,p.y*3,p.z*3,46));
const walnut=(hex=0x7a4f2e)=>p=>shade(hex,.66+.6*noisy(p.x*3,p.y*2.4,p.z*.42,19)*(1-.2*noisy(p.x,p.y,p.z,80)));
// A bar that runs along the gun. rows: z, top, bottom, half its width.
const bar=(rows,paint,surface="steel",cut=.005,at)=>part(skin(rows.map(([z,top,low,w])=>softBox(w,(top-low)/2,cut).map(([x,y])=>[x,y+(top+low)/2,z])),{sharp:28,grain:2,fine:3,paint}),0xffffff,surface,at);
const tubeZ=(rows,y,paint,x=0,n=16)=>part(lathe(rows,{n,sharp:44,fine:3,paint}),0xffffff,"steel",[x,y,0],[90,0,0]);
// A grip: from under the receiver down and back. rows: y, half width, half depth, how far back.
const gripOf=(rows,paint,surface="poly")=>part(skin(rows.map(([y,w,d,back])=>softBox(w,d,.007).map(([x,z])=>[x,y,z+back])),{sharp:36,fine:4,paint}),0xffffff,surface);
const guard=(y,z0,z1,deep=.03)=>part(sweep([[0,y,z1],[0,y-deep*.75,z1-.004],[0,y-deep,(z0+z1)/2],[0,y-deep*.8,z0+.004],[0,y,z0]],()=>softBox(.0055,.002,.001),{steps:16,sharp:30,paint:wornTo(METAL)}),0xffffff,"steel");
const trigger=(y,z)=>part(sweep([[0,y,z],[0,y-.012,z+.004],[0,y-.023,z+.001]],()=>softBox(.0035,.003,.001),{steps:6,sharp:30}),0x9aa3a0,"steel");
const block=(w,h,l,x,y,z,c=BLACK,turn)=>part(skin([[-l/2],[l/2]].map(([d])=>softBox(w/2,h/2,Math.min(w,h)*.18).map(([a,b])=>[a,b,d])),{sharp:24,fine:4,paint:wornTo(c,.05,.35)}),0xffffff,"steel",[x,y,z],turn);
const stockOf=(rows,wood)=>part(skin(rows.map(([z,top,low,w])=>softBox(w,(top-low)/2,.012).map(([x,y])=>[x,y+(top+low)/2,z])),{sharp:36,grain:2,fine:4,paint:wood}),0xffffff);
const screws=(list,y,w)=>list.flatMap(z=>sides.map(s=>part(lathe([[0,.0042],[.0016,.0036],[.002,.001]],{n:8}),0x8f9896,"steel",[s*w,y,z],[0,0,-90*s])));

MODELS.hold_pistol=[
  bar([[-.09,.078,.054,.011],[-.086,.083,.052,.0135],[.112,.083,.052,.0135],[.117,.078,.056,.011]],wornTo(0x454c4e,.1,.75)),
  bar([[-.07,.053,.034,.0115],[.02,.053,.03,.012],[.1,.053,.036,.0115],[.104,.05,.04,.009]],poly(0x2f3536),"poly"),
  ...repeat(6,i=>sides.map(s=>block(.0016,.022,.0026,s*.0139,.068,-.082+i*.0062,0x1a1e1f))).flat(),
  gripOf([[.045,.0118,.022,-.036],[.01,.0128,.0235,-.034],[-.03,.0135,.0245,-.042],[-.07,.0138,.025,-.053],[-.078,.0128,.024,-.055]],poly(0x33393a)),
  ...sides.map(s=>part(skin([[.02,.018],[-.055,.0205]].map(([y,d],j)=>softBox(.0016,d,.0008).map(([x,z])=>[x+s*(.0132+j*.0006),y,z-.036-j*.013])),{sharp:30,fine:6,paint:p=>shade(0x1e2324,.7+.6*noisy(p.x,p.y*3,p.z*3,150))}),0xffffff,"poly")),
  guard(.036,-.012,.036),trigger(.036,.012),tubeZ([[.1,.0068],[.122,.0068],[.1222,.0042],[.11,.0042]],.068,wornTo(0x6b7472,.1)),
  block(.0034,.007,.006,0,.0865,.106,0x1a1e1f),block(.019,.006,.007,0,.0862,-.08,0x1a1e1f),block(.004,.0025,.0012,0,.0875,.1028,0xd8d2b8)];

const flute=(a)=>1-.13*Math.max(0,Math.cos(a*6))**3;
MODELS.hold_revolver=[
  tubeZ([[.04,.0125],[.23,.0112],[.236,.0105],[.2362,.0062],[.22,.006]],.075,wornTo(0x59615f,.22,.8)),
  bar([[.05,.061,.051,.006],[.215,.06,.051,.006],[.225,.058,.053,.004]],wornTo(0x59615f,.22,.7)),
  part(lathe([[-.02,.018],[-.017,.0225],[.021,.0225],[.024,.0195]],{n:36,sharp:30,fine:3,bump:(a,y)=>y>-.008?flute(a):1,paint:wornTo(0x6d7674,.18,.8)}),0xffffff,"steel",[0,.063,.014],[90,0,0]),
  bar([[-.045,.072,.034,.0085],[-.03,.088,.03,.0095],[-.008,.0905,.026,.0095],[-.0075,.0905,.084,.0095],[.036,.0905,.084,.0095],[.037,.0905,.028,.0095],[.05,.088,.032,.0095]].slice(0,3),wornTo(0x4f5755,.2,.8)),
  bar([[-.01,.0915,.0845,.0085],[.052,.0915,.0845,.0085]],wornTo(0x4f5755,.2,.8)),bar([[-.01,.04,.028,.0088],[.052,.042,.03,.0088]],wornTo(0x4f5755,.2,.8)),bar([[.037,.0905,.03,.0088],[.052,.0885,.034,.0088]],wornTo(0x4f5755,.2,.8)),
  part(sweep([[0,.06,-.042],[0,.03,-.034],[0,-.01,-.04],[0,-.05,-.06],[0,-.078,-.066]],t=>softBox(.0118+.0035*Math.sin(t*3.1),.0165+.007*t,.007),{steps:18,sharp:50,fine:4,paint:walnut(0x6f4327)}),0xffffff),
  part(sweep([[0,.08,-.03],[0,.098,-.046],[0,.1,-.058]],t=>softBox(.0038,.0055-.002*t,.0015),{steps:8,sharp:30,paint:wornTo(0x6d7674,.1)}),0xffffff,"steel"),
  guard(.032,-.014,.038),trigger(.032,.012),block(.0032,.011,.018,0,.0905,.221,0x454c4e),...screws([-.022],.05,.0092)];

MODELS.hold_coach=[
  ...sides.map(s=>tubeZ([[.02,.0155],[.06,.015],[.3,.0128],[.545,.012],[.552,.0118],[.5522,.0093],[.53,.0092]],.074,wornTo(0x3f4547,.3,.7),s*.0122,18)),
  bar([[.05,.09,.0845,.003],[.54,.0865,.0815,.0028]],wornTo(0x3f4547,.2)),part(lathe([[0,.0035],[.003,.003],[.0045,.001]],{n:8}),0xc9b27a,"steel",[0,.088,.54]),
  bar([[-.07,.074,.03,.013],[-.05,.088,.026,.0215],[.03,.09,.03,.0265],[.05,.088,.04,.0265]],wornTo(0x777f7b,.34,.6)),
  part(sweep([[.0,.09,-.05],[.012,.098,-.07],[.012,.098,-.085]],()=>softBox(.005,.0028,.001),{steps:7,sharp:30}),0x8f9896,"steel"),
  ...[-.006,.006].map((x,i)=>part(sweep([[x,.03,.006-i*.022],[x,.016,.01-i*.022],[x,.004,.006-i*.022]],()=>softBox(.0032,.0028,.001),{steps:6,sharp:30}),0x9aa3a0,"steel")),guard(.03,-.04,.032,.034),
  stockOf([[-.39,.05,-.082,.0185],[-.38,.056,-.088,.022],[-.3,.06,-.066,.0222],[-.2,.056,-.03,.019],[-.13,.052,-.006,.0168],[-.085,.064,.008,.0175],[-.06,.076,.022,.019]],walnut(0x6b4326)),
  stockOf([[.05,.062,.034,.021],[.07,.062,.028,.024],[.2,.064,.032,.0235],[.27,.064,.04,.02],[.285,.062,.05,.015]],walnut(0x6b4326)),
  part(skin([[-.396,1],[-.389,1]].map(([z,k])=>softBox(.0215*k,.069*k,.012).map(([x,y])=>[x,y-.016,z])),{sharp:30,fine:6}),0x2a2320,"cloth"),
  part(winding(-.02,.02,y=>.0295,.0075,.82),0xb99a66,"cloth",[0,.05,.17],[90,0,0]),...screws([-.02,.02],.06,.0255)];

MODELS.hold_pump=[
  tubeZ([[.05,.0135],[.3,.0122],[.61,.0118],[.616,.0114],[.6162,.0092],[.59,.009]],.073,wornTo(METAL,.24,.7),0,18),
  tubeZ([[.05,.0118],[.5,.0118],[.508,.0095],[.512,.002]],.046,wornTo(0x343a3c,.2,.6)),
  part(lathe([[0,.0035],[.003,.003],[.0045,.001]],{n:8}),0xc9b27a,"steel",[0,.084,.6]),block(.03,.046,.012,0,.06,.495,0x343a3c),
  bar([[-.085,.07,.034,.0135],[-.07,.09,.026,.0185],[-.06,.093,.024,.0192],[.05,.093,.024,.0192],[.062,.088,.032,.017]],wornTo(0x454c4e,.18,.7)),
  block(.003,.017,.055,.0185,.07,.004,0x6b7472),guard(.026,-.045,.024,.034),trigger(.026,-.004),
  stockOf([[.15,.066,.03,.019],[.158,.07,.024,.024],...repeat(10,i=>[.17+i*.0145,.07,i%2?.0265:.023,i%2?.0225:.0248]),[.322,.068,.03,.019]],walnut(0x5d3c24)),
  stockOf([[-.41,.046,-.084,.0185],[-.4,.053,-.09,.022],[-.31,.058,-.068,.022],[-.21,.055,-.032,.019],[-.14,.05,-.016,.0178],[-.1,.06,.004,.0178],[-.078,.074,.022,.0172]],walnut(0x5d3c24)),
  part(skin([[-.421,1],[-.408,1]].map(([z,k])=>softBox(.0215*k,.069*k,.012).map(([x,y])=>[x,y-.019,z])),{sharp:30,fine:6}),0x2a2320,"cloth"),
  ...[[-.02,0],[.0,1],[.02,2]].map(([z])=>part(lathe([[0,.0088],[.042,.0088],[.043,.007]],{n:10,paint:p=>p.y<.012?shade(0xb99a4a):shade(0x8f2f22)}),0xffffff,"poly",[-.027,.04,z*.95-.012]))];

MODELS.hold_rifle=[
  tubeZ([[.06,.0142],[.12,.0125],[.2,.0102],[.71,.0084],[.718,.0098],[.73,.0098],[.7302,.0055],[.71,.005]],.074,wornTo(0x3a4042,.16,.6),0,16),
  tubeZ([[-.1,.0095],[-.094,.0135],[.07,.0145]],.074,wornTo(0x454c4e,.14,.7)),block(.0035,.012,.03,0,.088,.69,0x343a3c),block(.016,.008,.014,0,.09,.16,0x343a3c),
  part(sweep([[.01,.074,-.055],[.03,.07,-.056],[.045,.05,-.06]],()=>circle(8,.0042),{steps:8,sharp:70,paint:wornTo(0x8d9694,.05)}),0xffffff,"steel"),part(lathe([[-.009,.001],[-.006,.0075],[0,.0095],[.006,.0075],[.009,.001]],{n:12,sharp:80}),0xa4aca9,"steel",[.047,.045,-.061]),
  stockOf([[-.44,.04,-.086,.019],[-.43,.05,-.094,.023],[-.35,.064,-.08,.0235],[-.26,.066,-.05,.0222],[-.19,.056,-.022,.0188],[-.13,.046,-.012,.018],[-.08,.058,.002,.0195],[-.03,.068,.016,.022],[.1,.07,.018,.0228],[.25,.07,.03,.0215],[.4,.069,.04,.0185],[.475,.067,.05,.0145],[.482,.064,.054,.01]],walnut(0x7d5230)),
  part(skin([[-.451,1],[-.438,1]].map(([z,k])=>softBox(.0225*k,.07*k,.012).map(([x,y])=>[x,y-.022,z])),{sharp:30,fine:6}),0x2a2320,"cloth"),
  guard(.016,-.05,.026,.032),trigger(.018,-.008),...[.2,.36].map(z=>part(winding(-.008,.008,y=>.0255,.006,.84),0x7f6a48,"cloth",[0,.055,z],[90,0,0])),
  part(cord([[0,.032,.43],[.026,.0,.3],[.034,-.05,.05],[.028,-.085,-.2],[.004,-.07,-.37]],.011,24),0x4a3a2a,"cloth")];

MODELS.hold_carbine=[
  tubeZ([[.25,.0098],[.47,.0092],[.474,.0112],[.505,.0112],[.507,.0098],[.5072,.0058],[.49,.005]],.074,wornTo(0x343a3c,.12,.6)),
  bar([[-.1,.092,.052,.0155],[-.095,.0965,.05,.0172],[.1,.0965,.05,.0172],[.106,.092,.054,.0155]],wornTo(0x3a4143,.1,.65)),
  bar([[-.088,.052,.028,.014],[-.02,.052,.022,.0152],[.055,.052,.018,.0155],[.115,.052,.016,.0155],[.12,.05,.02,.0135]],wornTo(0x363c3e,.08,.55)),
  bar([[.106,.095,.05,.018],[.112,.1,.045,.0215],[.345,.1,.045,.0215],[.352,.096,.05,.018]],poly(0x31383a),"poly",.009),
  ...sides.flatMap(s=>repeat(5,i=>block(.0016,.012,.026,s*.0218,.076,.145+i*.041,0x14181a))),
  ...repeat(21,i=>block(.017,.0045,.0058,0,.1035,-.088+i*.0205,0x2b3133)),
  block(.02,.004,.43,0,.1005,.12,0x2b3133),
  gripOf([[.03,.0128,.018,-.05],[.0,.0132,.02,-.05],[-.045,.0145,.0215,-.064],[-.085,.015,.023,-.077],[-.092,.0135,.021,-.079]],poly(0x2b3133)),guard(.024,-.03,.026,.03),trigger(.026,-.004),
  tubeZ([[-.3,.0125],[-.1,.0125]],.07,wornTo(0x2f3537,.1)),
  part(skin([[-.345,.03,-.066,.016],[-.337,.083,-.072,.019],[-.27,.088,-.01,.0185],[-.19,.088,.045,.0178],[-.183,.084,.05,.015]].map(([z,top,low,w])=>softBox(w,(top-low)/2,.008).map(([x,y])=>[x,y+(top+low)/2,z])),{sharp:32,fine:4,paint:poly(0x31383a)}),0xffffff,"poly"),
  block(.005,.026,.006,0,.118,.335,0x2b3133),block(.002,.01,.02,.0178,.073,.02,0x6b7472),part(winding(-.016,.016,y=>.0205,.0085,.95),0x6f6a4c,"cloth",[0,.07,-.14],[90,0,0]),
  part(lathe([[0,.006],[.002,.0075],[.004,.006]],{n:10}),0x7c5a2c,"steel",[-.0175,.06,-.05],[0,0,90])];

MODELS.hold_nailer=[
  bar([[-.075,.1,.05,.02],[-.066,.11,.04,.0275],[.07,.11,.036,.0275],[.09,.1,.04,.022]],p=>shade(0xb5832c,.72+.45*noisy(p.x*3,p.y*3,p.z*3,26)),"poly",.011),
  ...sides.flatMap(s=>repeat(4,i=>block(.0016,.004,.05,s*.0279,.058+i*.01,-.02,0x1b2022))),
  bar([[.082,.095,.045,.014],[.088,.098,.035,.0165],[.16,.092,.02,.0145],[.168,.086,.028,.01]],wornTo(0x6b7472,.22,.7)),tubeZ([[.16,.0085],[.2,.0075],[.202,.0048]],.052,wornTo(0x8d9694,.15)),
  gripOf([[.05,.0165,.022,-.03],[.0,.016,.021,-.032],[-.06,.0165,.022,-.036],[-.068,.02,.034,-.03],[-.072,.024,.042,-.024],[-.108,.024,.042,-.024],[-.113,.021,.039,-.024]],p=>p.y<-.066?shade(0x23292b,.9):shade(0x2f3638,.8+.4*noisy(p.x*3,p.y*3,p.z*3,50))),
  block(.012,.018,.05,0,-.094,.02,0xb5832c),guard(.038,-.008,.035,.03),trigger(.04,.01),part(winding(-.012,.012,y=>.0335,.0075,.84),0x8d8f88,"cloth",[0,.073,-.045],[90,0,0])];

// ---------- Magazines ----------

const magBody=(long,lean,paint=wornTo(0x343a3c,.16,.6))=>[part(skin(repeat(7,i=>{ const t=i/6, y=.02-t*long; return softBox(.0108,.0265,.004).map(([x,z])=>[x,y,z+lean*t*t]); }),{sharp:30,grain:1,fine:4,paint}),0xffffff,"steel"),
  ...sides.flatMap(s=>[-.008,.008].map(d=>part(skin(repeat(5,i=>{ const t=.25+i/4*.7; return softBox(.001,.0016,.0005).map(([x,z])=>[x+s*.0112,.02-t*long,z+d+lean*t*t]); }),{sharp:40}),0x1a1e1f,"steel"))),
  block(.026,.008,.06,0,.017-long,lean+.002,0x23292b)];
MODELS.mag_std=magBody(.11,.014); MODELS.mag_bigmag=magBody(.19,.046,wornTo(0x4a4636,.2,.55));
MODELS.mag_quickmag=[...magBody(.095,.01,wornTo(0x3d4a40,.1,.5)),part(cord([[0,-.068,-.008],[0,-.1,-.006],[0,-.108,.014],[0,-.1,.034],[0,-.068,.034]],.009,16),0xb0652a,"cloth")];
// A longer tube under the barrel of the pump gun, and a second strip on the nail gun.
MODELS.tube_bigmag=[tubeZ([[0,.0135],[.1,.0135],[.106,.011],[.11,.002]],.01,wornTo(0x4a4636,.15,.6)),tubeZ([[-.012,.0155],[.006,.0155]],.01,wornTo(0x6b7472,.1))];

// ---------- Parts ----------

MODELS.on_dot=[block(.022,.007,.05,0,.004,0,0x2b3133),block(.0035,.03,.03,-.0135,.021,.004,0x2b3133),block(.0035,.03,.03,.0135,.021,.004,0x2b3133),block(.03,.0035,.03,0,.037,.004,0x2b3133),
  part(skin([[-.0008],[.0008]].map(([z])=>softBox(.0118,.0135,.001).map(([x,y])=>[x,y+.0215,z+.012])),{sharp:20}),0x5f7f86,"steel"),["ball",0xff5138,[.0045,.0045,.0045],[0,.0215,.0095],[0,0,0],"glow"],block(.008,.006,.01,.018,.012,.0,0x1b2022)];
const scopeOf=(l,r0,r1,knob=.011)=>[...[-l*.2,l*.2].map(z=>block(.02,.024,.013,0,.008,z,0x2b3133)),
  tubeZ([[-l*.5,.002],[-l*.5,r0*.82],[-l*.497,r0],[-l*.36,r0],[-l*.29,.0125],[l*.22,.0125],[l*.33,r1],[l*.5,r1],[l*.503,r1*.88],[l*.48,r1*.86],[l*.475,.001]],.03,(p,n)=>p.y>l*.47||p.y<-l*.494?blend(shade(0x2f4a5c),shade(0x9fc4d2),step01(.2,.9,noisy(p.x*2,p.y,p.z*2,60))):wornTo(0x2a3032,.05,.5)(p,n),0,22),
  part(lathe([[0,knob],[.011,knob],[.013,knob*.8],[.0132,.001]],{n:16,sharp:30}),0x30373a,"steel",[0,.041,0]),part(lathe([[0,knob],[.011,knob],[.013,knob*.8],[.0132,.001]],{n:16,sharp:30}),0x30373a,"steel",[.011,.03,0],[0,0,-90])];
MODELS.on_scope=scopeOf(.2,.0165,.018); MODELS.on_longscope=[...scopeOf(.32,.019,.0245,.013),part(winding(-.018,.018,y=>.0135,.008),0x6f6a4c,"cloth",[0,.03,-.045],[90,0,0])];
MODELS.on_quiet=[tubeZ([[-.012,.0115],[-.008,.0168],[.15,.0168],[.156,.0145],[.1562,.0062],[.14,.006]],0,wornTo(0x2c3133,.12,.5),0,20),part(winding(-.022,.022,y=>.0172,.0075),0x5d5a44,"cloth",[0,0,.045],[90,0,0])];
MODELS.on_brake=[tubeZ([[-.01,.0108],[-.006,.0138],[.05,.0138],[.054,.0118],[.0542,.006]],0,wornTo(0x6b7472,.18,.8),0,8),...[.006,.02,.034].map(z=>block(.0285,.0058,.0072,0,0,z+.004,0x121617))];
MODELS.on_choke=[tubeZ([[-.03,.0268],[-.026,.0285],[.008,.0275],[.012,.0262],[.0122,.018],[-.004,.0175]],0,wornTo(0x8d9694,.1,.8),0,24)];
MODELS.on_grip=[block(.022,.01,.055,0,-.004,0,0x2b3133),part(skin([[-.006,.0125,.0185,0],[-.03,.0115,.0162,-.001],[-.06,.0125,.0172,-.004],[-.092,.0142,.0192,-.008],[-.098,.0125,.017,-.009]].map(([y,w,d,back])=>softBox(w,d,.006).map(([x,z])=>[x,y,z+back])),{sharp:36,fine:4,paint:poly(0x31383a)}),0xffffff,"poly")];
MODELS.on_bipod=[block(.026,.014,.03,0,-.006,0,0x2b3133),...sides.flatMap(s=>[part(sweep([[s*.012,-.01,0],[s*.04,-.1,.022],[s*.066,-.19,.044]],()=>circle(8,.0048),{steps:6,sharp:70,paint:wornTo(0x3a4143,.15,.6)}),0xffffff,"steel"),part(lathe([[-.008,.0075],[.006,.0075],[.008,.005]],{n:10}),0x1b2022,"cloth",[s*.066,-.192,.044])])];
MODELS.on_gunlamp=[block(.012,.018,.032,-.004,0,0,0x2b3133),tubeZ([[-.05,.0095],[-.046,.0118],[.012,.0118],[.022,.0155],[.046,.0155],[.048,.0142],[.0482,.0125],[.044,.001]],0,(p,n)=>p.y>.042?shade(0xfff3cf,1.25):wornTo(0x2f3537,.06,.6)(p,n),.0125,18)];
MODELS.on_laser=[block(.02,.02,.052,.008,0,0,0x31383a),tubeZ([[.024,.006],[.032,.006],[.0322,.001]],.0,p=>p.y>.0318?shade(0xff4630):shade(0x1b2022),.008,12),block(.006,.004,.012,.008,.0115,-.01,0xb0652a)];

// A bright streak for a round on its way, and an empty case.
MODELS.tracer=[["ball",0xffe2a0,[.022,.022,1.7],[0,0,-.3],[0,0,0],"poly"],["ball",0xfff8e0,[.034,.034,.5],[0,0,.2],[0,0,0],"poly"]];
MODELS.laserLine=[["box",0xff3a28,[.012,.012,1],[0,0,.5],[0,0,0],"plain"]]; MODELS.laserSpot=[["ball",0xff5a3c,[.09,.09,.09],[0,0,0],[0,0,0],"plain"]];
MODELS.casing=[part(lathe([[-.014,.0052],[-.0125,.0058],[.012,.0055],[.014,.0045],[.0142,.001]],{n:9,sharp:40}),0xc49a46,"steel",[0,0,0],[90,0,0])];

// ---------- Ammunition and care, for the menus: about two units high like the other supplies ----------

const big=(parts,k,at=[0,0,0],turn=[0,0,0])=>parts.map(([sh,c,size,[x,y,z],r,s])=>[sh,c,size.map(v=>v*k),[x*k+at[0],y*k+at[1],z*k+at[2]],r,s]);
const roundOf=(r,h,tip,c=0xc49a46,lead=0x9a5f38)=>part(lathe([[0,r*.94],[.03,r],[.06,r*.86],[.09,r*.96],[h*.62,r*.93],[h*.66,tip],[h*.84,tip*.82],[h*.96,tip*.36],[h,.001]],{n:16,sharp:40,fine:1,paint:p=>p.y>h*.64?shade(lead,.9+.2*noisy(p.x,p.y,p.z,8)):shade(c,.8+.4*noisy(p.x,p.y,p.z,6))}),0xffffff,"metal");
const onEnds=(one,spots)=>spots.map(([x,z,r=0,y=0])=>{ const [sh,c,size,,,s]=one; return [sh,c,size,[x,y,z],r?[90,r,0]:[0,0,0],s]; });
const ammoBox=(w,h,d,c,stripe)=>[part(skin([[0,1],[.02,1.02],[h,1.02]].map(([y,k])=>softBox(w*k,d*k,.04).map(([x,z])=>[x,y,z])),{sharp:30,fine:1,paint:p=>p.y>h*.35&&p.y<h*.72?shade(stripe,.85+.25*noisy(p.x,p.y,p.z,7)):shade(c,.8+.35*noisy(p.x,p.y,p.z,7))}),0xffffff,"plain")];
MODELS.rounds=[...ammoBox(.72,.72,.46,0x7a6a48,0x8f3a26),...onEnds(roundOf(.1,.62,.085),[[-.5,.74],[-.22,.82],[.08,.72],[.42,.9,70,.1]]),...onEnds(roundOf(.1,.5,.085),repeat(8,i=>[-.52+i%4*.34,-.2+Math.floor(i/4)*.34]).map(([x,z])=>[x,z,0,.52]))];
MODELS.shells=[...ammoBox(.72,.66,.46,0x6a5f48,0x3f5a4a),...[[-.45,.78],[-.1,.86],[.32,.8]].map(([x,z],i)=>part(lathe([[0,.17],[.03,.18],[.06,.165],[.24,.17],[.245,.155],[.8,.155],[.83,.13],[.84,.001]],{n:18,sharp:38,fine:1,paint:p=>p.y<.243?shade(0xc49a46,.85+.3*noisy(p.x,p.y,p.z,6)):shade(0x94301f,.8+.35*noisy(p.x,p.y,p.z,6))}),0xffffff,"plain",[x,i===2?.17:0,z],i===2?[90,60,0]:[0,0,0]))];
MODELS.longs=[...ammoBox(.72,.6,.46,0x4f5744,0xb99a4a),...onEnds(roundOf(.095,1.12,.06),[[-.46,.76],[-.2,.84],[.06,.76],[.38,.92,64,.1]])];
MODELS.primer=[part(lathe([[0,.001],[.02,.62],[0,.66],[.05,.72],[.34,.76],[.37,.74],[.34,.7],[.08,.64],[.07,.001]],{n:30,sharp:36,fine:1,paint:rusty(0x7f8886,.35)}),0xffffff,"metal"),...repeat(22,i=>{ const a=i*2.4, r=.1+.5*Math.sqrt(i/22); return part(lathe([[0,.07],[.02,.08],[.04,.068],[.3,.07],[.3,.055],[.06,.05],[.05,.001]],{n:12,sharp:38,fine:1}),i%4?0xc49a46:0xa4aca9,"metal",[Math.sin(a)*r,.14+.07*(i%3),Math.cos(a)*r],[wobble(i,70)+60,i*50,0]); })];
MODELS.gunparts=[part(skin([[0,1],[.03,1.02],[.07,1]].map(([y,k])=>softBox(.95*k,.7*k,.1).map(([x,z])=>[x,y,z])),{sharp:30,fine:1}),0x6a6450,"cloth"),...big([tubeZ([[-.11,.0095],[.11,.0085],[.112,.005]],0,wornTo(0x59615f,.2,.7))],7.4,[-.1,.15,-.36],[0,90,0]).map(([a,b,c,d,,f])=>[a,b,c,d,[90,0,74],f]),
  part(sweep(repeat(50,i=>[-.3+i*.014,.16+.07*Math.cos(i*.9),.12+.07*Math.sin(i*.9)]),()=>circle(6,.017),{steps:150,sharp:80}),0xa4aca9,"metal"),...repeat(5,i=>part(lathe([[0,.03],[.02,.05],[.06,.05],[.07,.03],[.34-.04*(i%3),.03],[.35-.04*(i%3),.001]],{n:12,sharp:36}),i%2?0x8d9694:0xb0924e,"metal",[-.62+i*.27,.12,.46+wobble(i,.06)],[90,wobble(i,60),0])),
  ...big([trigger(.02,0)],11,[.58,.22,0]).map(([a,b,c,d,,f])=>[a,b,c,d,[0,0,90],f]),...big([bar([[-.05,.02,0,.006],[.05,.016,.002,.006]],wornTo(METAL,.1,.8))],6,[.42,.1,-.3]).map(([a,b,c,d,,f])=>[a,b,c,d,[0,50,0],f])];
MODELS.gunkit=[part(skin([[0,.96],[.03,1],[.3,1],[.33,.96]].map(([y,k])=>softBox(.95*k,.6*k,.14).map(([x,z])=>[x,y,z])),{sharp:36,fine:1,paint:p=>shade(0x59603f,.75+.45*noisy(p.x,p.y,p.z,6))}),0xffffff,"cloth"),
  part(lathe([[0,.001],[.01,.2],[.03,.22],[.6,.22],[.66,.16],[.72,.07],[.9,.05],[.98,.03],[1.0,.001]],{n:20,sharp:38,fine:1,paint:p=>p.y>.68?shade(0xb0382a):p.y>.2&&p.y<.5?shade(0xd2c6a0,.85+.2*noisy(p.x,p.y,p.z,8)):shade(0x3a5548)}),0xffffff,"plain",[-.5,.33,-.05]),
  ...[[-.02,.3],[.22,.2]].map(([x,r],i)=>part(lathe([[-.8,.016],[.3,.016],[.31,.04],...repeat(14,j=>[.33+j*.03,j%2?.085:.05]),[.76,.016],[.8,.001]],{n:14,sharp:60,fine:1,paint:p=>p.y>.32?shade(i?0xb0924e:0x2b3133):shade(0x9aa3a0)}),0xffffff,"metal",[x+.2,.4,r-.1],[90,82-i*9,0])),part(skin([[0,1],[.07,1.04],[.14,.9]].map(([y,k])=>softBox(.3*k,.22*k,.1).map(([x,z])=>[x+.02*Math.sin(y*30),y,z])),{sharp:60,fine:1}),0xc2b48e,"cloth",[.52,.33,.24],[0,24,0])];
}

// The same parts somewhere else: on the wall behind the bench and on its mat.
function movedTo(parts,x,y,z,turn,k=1) {
  const all=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn.map(d=>d/57.3))),new THREE.Vector3(k,k,k)), one=new THREE.Matrix4(), q=new THREE.Quaternion(), e=new THREE.Euler(), p=new THREE.Vector3(), s=new THREE.Vector3();
  return parts.map(([shape,c,size,at,t=[0,0,0],surface])=>{
    one.compose(p.set(...at),q.setFromEuler(e.set(...t.map(d=>d/57.3))),s.set(...size)).premultiply(all).decompose(p,q,s); e.setFromQuaternion(q);
    return [shape,c,[s.x,s.y,s.z],[p.x,p.y,p.z],[e.x*57.3,e.y*57.3,e.z*57.3],surface];
  });
}
MODELS.gunbench.push(...movedTo(MODELS.hold_coach,-.12,1.72,-.42,[0,90,0],1.05),...movedTo(MODELS.hold_pistol,-.3,1.43,-.42,[0,90,0],1.1),
  ...movedTo(MODELS.hold_carbine.slice(0,1),-.3,1.125,.12,[0,64,0],1),...movedTo(MODELS.hold_revolver,-.52,1.13,.24,[0,120,90],1.15),...movedTo(MODELS.mag_std,-.02,1.125,.24,[90,20,0],1.1));

// ---------- Put together ----------

// Every piece of this gun: model, and where it sits. loading: the magazine is out.
function gunPieces(stack,loading=false) {
  const key=stack.key, at=GUN_POINTS[key], on=stack.on||{}, list=[["hold_"+key,0,0,0,1]];
  if (!at) return list;
  if (!loading && BOX_MAG.has(key)) list.push(["mag_"+(on.mag||"std"),0,at.mag[0],at.mag[1],at.mag[2]]);
  else if (on.mag && !BOX_MAG.has(key)) list.push([key==="pump"?"tube_bigmag":"mag_bigmag",0,at.mag[0],at.mag[1],at.mag[2]]);
  for (const spot of ["sight","muzzle","under","side"]) if (on[spot]) { const [y,z,k,x=0]=at[spot]; list.push(["on_"+on[spot],-x,y,z,k]); }
  return list;
}
const gunAt=new THREE.Matrix4(), gunMove=new THREE.Matrix4();
const gunTip=new THREE.Vector3(), gunRail=new THREE.Vector3(), gunDrawn={at:-9};
function drawGun(stack,matrix,loading) {
  const at=GUN_POINTS[stack.key], [y,z]=at.muzzle||[.06,.2], long={quiet:.155,brake:.055}[stack.on?.muzzle]||0;
  gunTip.set(0,y,z+long).applyMatrix4(matrix); gunRail.set(-(at.side?.[3]||0)-.008,at.side?.[0]||y,(at.side?.[1]||z)+.035).applyMatrix4(matrix); gunDrawn.at=clock;
  for (const [name,x,y,z,k] of gunPieces(stack,loading)) addMatrix(name,gunAt.copy(matrix).multiply(gunMove.makeScale(k,k,k).setPosition(x,y,z)));
}
// The same as one model, for pictures in the menus: one for every mix of parts you ever look at.
function gunModel(stack) {
  const parts=Object.values(stack.on||{}), id=stack.key+(parts.length?"+"+parts.join("+"):""), name="hold_"+id+"Gun";
  MODELS[name] ||= gunPieces(stack).flatMap(([piece,x,y,z,k])=>MODELS[piece].map(([shape,c,size,at,turn,s])=>[shape,c,size.map(v=>v*k),[at[0]*k+x,at[1]*k+y,at[2]*k+z],turn,s]));
  PIECE_MODELS[id] ||= [name];
  return id;
}
for (const key of GUNS) gunModel({key});
// Small parts are shown bigger than they are.
for (const [key,k] of Object.entries({dot:25,scope:9.5,longscope:6.4,quiet:11.5,brake:28,choke:24,bigmag:8.6,quickmag:13,grip:17,bipod:8.2,gunlamp:19,laser:26})) {
  const parts=MODELS["on_"+key] || MODELS["mag_"+key];
  MODELS["pic_"+key]=parts.map(([shape,c,size,at,turn,s])=>[shape,c,size.map(v=>v*k),at.map(v=>v*k),turn,s]); PIECE_MODELS[key]=["pic_"+key];
}
