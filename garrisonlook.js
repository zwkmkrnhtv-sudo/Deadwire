// How Fort Callow looks: its concrete wall, the gate, a helicopter that didn't make it, gun racks, the panel of the lock,
// the armor and the goggles you can learn to make there, and how the night looks through them.

Object.assign(HOUSE_LOOKS,{
  command:{ door:0x4f5a3c, wall:cement, c:0x85877a, trim:0x4f5546, inner:0x8f9482, roof:0x5f625a, glass:"slit", leaf:"steel", floor:0x868a80, sign:["COMMAND",0x3a4030,0xd6cfb8], dish:true, mast:true, boarded:4 },
  armory:{ door:0x8a5a2c, wall:cement, c:0x77796f, trim:0x3f4440, inner:0x7f8478, roof:0x585c57, glass:"slit", leaf:"steel", floor:0x74766f, sign:["ARMORY",0x2f332f,0xd9a24a], boarded:3 },
  barracks:{ door:0x5f6a44, wall:timber, c:0x6a6d52, trim:0x8a8768, inner:0x8f8f76, roof:0x555a4c, leaf:"wood", planks:0x6b5f48, sign:["BARRACKS",0x3a4030,0xd6cfb8], boarded:3, tops:[{level:0,i:0,j:0,w:8,d:4,along:"x",rise:1.7,tin:true}] },
  messhall:{ ...HOUSE_LOOKS.diner, door:0x5f6a44, wall:timber, c:0x72745a, trim:0x8a8768, roof:0x5a5f50, checker:false, awning:0, sign:["MESS",0x3a4030,0xd6cfb8] },
  motorpool:{ ...HOUSE_LOOKS.warehouse, door:0x8a5a2c, c:0x626a54, trim:0x3f4440, sign:["MOTORS",0x3a4030,0xd9a24a] },
});

// ---------- Inside ----------

const OLIVE=0x56603f, GUNMETAL=0x2f3436;
// A rifle as it hangs in a rack: barrel up.
const rackGun=(x,tall=1)=>[pipe(GUNMETAL,.035,.62*tall,x,1.26,.06,-5),steel(GUNMETAL,.045,.3,.09,x,.9,.08,-5),timber(0x5f4330,.045,.42,.11,x,.58,.1,-5),steel(0x23282a,.035,.16,.05,x,.82,.15,-24)];
Object.assign(MODELS,{
  gunRack:[steel(0x4a5046,1.84,1.9,.05,0,.97,-.2),steel(0x3d433b,1.9,.1,.5,0,.1,0),...[.52,1.42].map(y=>steel(0x3d433b,1.86,.07,.16,0,y,.0)),...sides.map(s=>steel(0x3d433b,.07,1.95,.42,s*.92,.98,0)),
    ...[-.72,-.48,0,.24,.72].flatMap((x,i)=>rackGun(x,i%2?.85:1)),...repeat(9,i=>steel(0x59605a,.02,.08,.1,-.84+i*.21,1.42,.1)),["box",0x8a2f22,[.16,.1,.03],[.8,1.72,-.16],[0,0,0],"plain"],canvas(0xc2bba0,.3,.2,.01,-.55,1.72,-.165,0,0,-4)],
  ammoCrates:[...[[-.36,.17,0,2],[.4,.17,.04,-3],[-.3,.5,.02,-4]].flatMap(([x,y,z,r],i)=>[timber([0x5c6242,0x525a3c,0x636a48][i],.72,.31,.46,x,y,z,0,r),...sides.map(s=>timber(0x484f35,.05,.33,.48,x+s*.3,y,z,0,r)),pipe(0x8f8a70,.03,.16,x,y+.05,z+.25,0,0,90,"cloth"),canvas(0xb7b08f,.26,.08,.01,x+.02,y-.05,z+.236,0,r)]),
    timber(0x636a48,.72,.04,.46,.5,.56,-.1,24,10,14),...repeat(14,i=>["tube",0xb08a3e,[.035,.1,.035],[.24+(i%7)*.05,.37,-.08+.1*Math.floor(i/7)],[0,0,0],"metal"])],
  briefMap:[timber(0x6d5a48,2.0,1.3,.05,0,1.6,-.05),canvas(0xa39a70,1.86,1.16,.02,0,1.6,-.015),...repeat(6,i=>canvas([0x5f7a4a,0x6f8a96,0x8a6a44][i%3],.4+.12*(i%2),.26,.005,wobble(i,.62),1.6+wobble(i+2,.34),0,0,0,i*23)),
    ...repeat(4,i=>["box",0xa3302a,[.5,.014,.008],[wobble(i,.5),1.6+wobble(i+1,.3),.008],[0,0,i*41-50],"plain"]),...repeat(7,i=>["ball",i%3?0xa3302a:0x2f4f7a,[.04,.04,.04],[wobble(i+4,.8),1.6+wobble(i,.46),.015],[0,0,0],"plain"]),canvas(0xd0c8a8,.3,.22,.006,.72,1.22,.01,0,0,7)],
  vaultPanel:[steel(0x3a3f3d,.6,.9,.16,0,1.25,-.04),steel(0x555c56,.54,.84,.03,0,1.25,.05),plainBox(0x0f1a14,.36,.2,.02,0,1.48,.07),["box",0x9fe08a,[.3,.03,.01],[-.0,1.51,.083],[0,0,0],"glow"],["box",0x6fae60,[.18,.02,.01],[-.06,1.45,.083],[0,0,0],"glow"],
    steel(0x23282a,.22,.05,.05,0,1.28,.08),plainBox(0x0b0c0b,.18,.012,.02,0,1.285,.105),...repeat(9,i=>plainBox(0xa9a58f,.05,.05,.02,-.09+(i%3)*.09,1.13-.08*Math.floor(i/3),.075)),["ball",0xb0321f,[.1,.1,.08],[.21,1.14,.08],[0,0,0],"plain"],...sides.map(s=>pipe(0x4a504c,.05,1.2,s*.16,2.25,-.06))],
  flightDesk:[steel(0x59605a,2.0,.06,.76,0,.78,0),...sides.map(s=>steel(0x4a504c,.06,.76,.7,s*.92,.38,0)),steel(0x3f4543,1.5,.7,.32,0,1.16,-.18),...[-.46,.02].map((x,i)=>["tube",i?0x14201a:0x10251a,[.38,.05,.38],[x,1.2,-.01],[90,0,0],"plain"]),
    ...repeat(3,i=>part(cord(repeat(18,k=>[Math.sin(k/17*6.283)*(.05+i*.055)-.46,1.2+Math.cos(k/17*6.283)*(.05+i*.055),.022]),.006,40),0x5fae6c,"glow")),["box",0x8fe08f,[.006,.18,.006],[-.46+.05,1.27,.024],[0,0,-32],"glow"],
    ...repeat(8,i=>["box",[0xb0321f,0xc8a13a,0x59605a][i%3],[.05,.05,.03],[.34+.1*(i%4),1.05+.14*Math.floor(i/4),.0],[0,0,0],"plain"]),pipe(0x23282a,.03,.3,.62,.95,.14,24,0,12),["ball",0x23282a,[.08,.08,.08],[.66,1.1,.2],[0,0,0],"plain"],canvas(0xc9c2a4,.34,.01,.26,-.5,.82,.18,0,14),canvas(0xb7ae8c,.3,.012,.22,.1,.82,.22,0,-8)],
  door_vault:[steel(0x4f5654,DOOR_WIDE,DOOR_TALL,.14,HALF_W,DOOR_TALL/2),...[.36,1.02,1.68].map(y=>steel(0x3d4341,DOOR_WIDE-.08,.14,.2,HALF_W,y,0)),...sides.flatMap(z=>[part(lathe([[0,.2],[.03,.24],[.06,.24],[.07,.18]],{n:24,sharp:40,fine:1}),0x8d9390,"metal",[HALF_W,1.34,z*.1],[z*90,0,0]),...repeat(4,i=>pipe(0xa3a8a4,.035,.46,HALF_W,1.34,z*.17,0,0,i*45)),
    ...repeat(6,i=>["box",i%2?0x26282a:0xb9912c,[.17,.1,.01],[.1+i*.176,.12,z*.072],[0,0,0],"plain"])])],
  card:[["box",0xb9b39a,[1.5,.06,.95],[0,.4,0],[24,16,0],"plain"],["box",0xa3302a,[1.5,.062,.2],[0,.53,-.3],[24,16,0],"plain"],["box",0x26282a,[1.3,.064,.12],[.03,.33,.16],[24,16,0],"plain"],["box",0x8a7f5c,[.34,.066,.36],[-.44,.47,-.0],[24,16,0],"plain"]],
});

// ---------- Outside ----------

// A wall of concrete panels, four metres each, heavier at the foot, with wire along the top.
const wirecoil=(w,y)=>part(cord(repeat(44,k=>[-w/2+w*k/43,y+.2*Math.sin(k*1.25),.2*Math.cos(k*1.25)]),.013,88),0x6a5f52,"metal");
const panelWall=(c,more=[])=>[cement(c-0x0a0a08,1.95,.44,.84,-.985,.22,0),cement(c-0x0a0a08,1.95,.44,.84,.985,.22,0),...sides.flatMap(s=>[cement(c,1.95,2.5,.28,s*.985,1.55,0),...[-1,1].map(z=>cement(c-0x050504,1.94,.52,.1,s*.985,.58,z*.24,z*-34)),plainBox(0x1c1d1b,.05,.12,.3,s*1.4,2.45,0),plainBox(0x1c1d1b,.05,.12,.3,s*.55,2.45,0)]),
  plainBox(0x22231f,.022,2.5,.24,0,1.55,0),wirecoil(3.9,2.98),...[-1.9,-.6,.7,1.9].map(x=>pipe(0x5f5348,.035,.5,x,2.95,0,18)),...more];
Object.assign(MODELS,{
  blastWall:panelWall(0x8b8c82,[...repeat(3,i=>canvas([0x5f5a48,0x6b6a58,0x565c46][i],.3+.2*(i%2),.9-.2*i,.006,wobble(i,1.6),1.9-.3*i,.146,0,0,wobble(i,4)))]),
  blastWallB:panelWall(0x83857c,[...repeat(5,i=>["box",i%2?0x26282a:0xb9912c,[.36,.16,.01],[-.72+i*.36,1.5,.146],[0,0,-18],"plain"]),...repeat(4,i=>["rockS",0x7b7c73,[.3,.22,.26],[1.2+wobble(i,.5),.1,.66+wobble(i+2,.24)],[0,i*50,0],"stone"]),...repeat(3,i=>pipe(0x6f4530,.022,.34,1.5+i*.12,2.78,.02+wobble(i,.06),wobble(i,16),0,wobble(i+2,22)))]),
  wallDown:[cement(0x85877d,1.95,2.5,.28,-1.0,.42,.3,74,8),cement(0x7d7f75,1.7,2.1,.28,1.1,.24,-.2,86,-14,4),cement(0x7b7d73,1.95,.44,.84,-.9,.18,-1.2,0,10,6),...repeat(12,i=>["rockS",[0x7b7c73,0x8b8c82,0x6d6e66][i%3],[.36+.2*(i%3),.24+.1*(i%2),.34],[wobble(i,2.2),.12,wobble(i+4,1.9)],[0,i*47,i*9],"stone"]),...repeat(7,i=>pipe(0x6f4530,.024,.8,wobble(i,1.9),.55,wobble(i+2,1.4),30+wobble(i,40),0,wobble(i+1,50))),part(cord(repeat(34,k=>[-2.1+k*.12,.35+.26*Math.sin(k*1.3),.9+.24*Math.cos(k*1.3)+.2*Math.sin(k*.3)]),.013,70),0x6a5f52,"metal")],
  gateArm:[steel(0x4b504d,.34,1.1,.34,-6.2,.55,0),steel(0x59605f,.5,.4,.24,-6.2,1.0,0),...repeat(7,i=>plainBox(i%2?0xb0a892:0x9a3326,1.1,.14,.1,-5.5+i*1.05,1.32+i*.42,0,0,0,21.8)),steel(0x33383a,.5,.5,.3,-6.75,.84,0)],
  guardBox:[timber(0x6a6d52,1.5,2.3,.07,0,1.25,-.7),...sides.map(s=>timber(0x62664c,.07,2.3,1.4,s*.72,1.25,0)),timber(0x6a6d52,1.5,1.0,.07,0,.6,.7),timber(0x555a42,1.5,.3,.08,0,2.25,.7),darkPane(1.3,.9,0,1.6,.69,0),timber(0x4c4f40,1.84,.1,1.8,0,2.46,0,3),cement(0x7b7c73,1.7,.14,1.6,0,.05,0),plainBox(0xa3302a,.5,.16,.01,0,.72,.745),pipe(0x4b504d,.05,.5,.5,2.7,-.4)],
  fuelTank:[part(lathe([[0,.05],[.02,.7],[.22,1.12],[.4,1.16],[4.6,1.16],[4.78,1.12],[4.98,.7],[5,.05]],{n:30,sharp:44,fine:2,paint:chipped(0x5f6a4a,.42)}),0xffffff,"metal",[0,1.5,-2.5],[90,0,0]),...[-1.5,1.5].flatMap(z=>[cement(0x7b7c73,2.0,.6,.44,0,.3,z),steel(0x4b504d,.06,1.2,.12,1.12,.9,z),steel(0x4b504d,.06,1.2,.12,-1.12,.9,z)]),
    pipe(0x59605f,.1,1.5,.5,1.2,2.55),pipe(0x59605f,.3,.16,0,2.72,.4),["box",0xb9912c,[.02,.34,.9],[1.165,1.62,0],[0,0,0],"plain"],["box",0x26282a,[.022,.08,.7],[1.17,1.62,0],[0,0,0],"plain"],...repeat(7,i=>steel(0x59605f,.4,.03,.03,0,.5+i*.34,2.72)),...sides.map(s=>pipe(0x59605f,.035,2.6,s*.2,1.5,2.72))],
});
// The helicopter: a long body, a cabin of cracked glass, one blade in the ground, the tail broken off behind it.
{ const ring=(z,w,h,y,n=22)=>repeat(n,i=>{ const a=i/n*6.2832, s=Math.sin(a), c=Math.cos(a); return [Math.sign(s)*Math.abs(s)**.72*w,y+Math.sign(c)*Math.abs(c)**.72*h,z]; }), paint=chipped(0x4f593d,.3), smoke=p=>{ const k=noisy(p.x*1.2,p.y*1.4,p.z*.9,5); return paint(p).map(v=>v*(k>.55?.42:k>.45?.7:1)); };
  const HULL=[[2.95,.06,.06,.86],[2.8,.42,.34,.9],[2.35,.82,.66,1.06],[1.6,1.02,.94,1.26],[.4,1.08,1.02,1.32],[-.9,1.06,1.0,1.34],[-1.9,.86,.8,1.5],[-2.7,.5,.46,1.72],[-3.5,.3,.3,1.84]];
  const body=skin(HULL.map(r=>ring(...r)),{sharp:34,fine:1,grain:1,paint:smoke});
  const hullAt=z=>{ const n=Math.max(1,HULL.findIndex(r=>r[0]<=z)), a=HULL[n-1], b=HULL[n], t=(z-a[0])/(b[0]-a[0]); return a.map((v,i)=>v+(b[i]-v)*t); };
  // Glass lies on the hull between two heights, from one end to the other.
  const pane=(from,to,low,high)=>part(skin(repeat(6,i=>{ const [z,w,h,y]=hullAt(from+(to-from)*i/5); return ring(z,w*1.015,h*1.015,y,44).map(([a,b,c])=>[a,Math.min(high,Math.max(low,b)),c]); }),{sharp:34,fine:1,grain:1,paint:p=>{ const crack=noisy(p.x*6,p.y*6,p.z*6,9); return crack>.84?[.1,.12,.12]:[.012+.02*crack,.018+.025*crack,.02+.026*crack]; }}),0xffffff,"plain",[0,-.32,0],[-5,0,9]);
  const tail=skin([[0,.3,.3,0],[-1.4,.22,.23,.04],[-2.7,.15,.17,.1],[-3.1,.1,.12,.14]].map(r=>ring(...r,14)),{sharp:34,fine:1,grain:1,paint});
  MODELS.helicopter=[part(body,0xffffff,"metal",[0,-.32,0],[-5,0,9]),pane(2.74,2.14,1.0,9),pane(2.06,1.58,1.2,9),pane(1.3,.32,1.36,1.94),pane(.02,-.9,1.36,1.94),part(tail,0xffffff,"metal",[.9,.34,-4.0],[0,24,0]),
    steel(0x4b5439,.06,1.0,.6,2.1,.9,-6.6,12,24,8),...repeat(3,i=>steel(0x2b2e2c,.03,.9,.1,2.2,.95,-6.7,i*60+12,24)),
    ...sides.flatMap(s=>[pipe(0x3a3f35,.07,4.2,s*1.15,.1,.3,90,0,0),pipe(0x3a3f35,.05,.7,s*1.0,.36,1.2,0,0,s*22),pipe(0x3a3f35,.05,.7,s*1.0,.36,-.9,0,0,s*22)]),
    steel(0x464e38,1.0,.5,1.9,-.16,2.24,-.3,-5,0,9),pipe(0x33383a,.22,.6,-.24,2.6,-.1,0,0,9),["tube",0x3d4240,[.6,.12,.6],[-.28,2.9,-.1],[0,0,9],"metal"],
    steel(0x2b2e2c,4.6,.05,.28,-2.4,2.42,.5,0,-14,17),steel(0x2b2e2c,2.1,.05,.28,.9,3.0,-.2,0,24,-4),steel(0x2b2e2c,.28,.05,3.8,.1,2.5,-2.2,-13,10,0),steel(0x2b2e2c,2.6,.05,.28,3.4,.12,1.9,0,38,0),
    ...repeat(9,i=>["rockS",[0x3a3b36,0x55564c][i%2],[.3,.16,.28],[wobble(i,2.6),.05,wobble(i+3,3)],[0,i*40,0],"stone"]),["box",0xb7b08f,[.5,.14,.01],[1.13,1.0,-1.2],[0,90,9],"plain"]];
}
MODELS.townSignCallow=townBoard("FORT CALLOW",0x3a4030);
Object.assign(PROP_SHADOW,{ helicopter:[1.6,3.4], guardBox:[.9,.9], fuelTank:[1.3,2.7], blastWall:[2,.5], blastWallB:[2,.5], wallDown:[2.2,1.6] });
for (const k of ["blastWall","blastWallB","helicopter","fuelTank","gateArm","guardBox","townSignCallow"]) TALL.add(k);
for (const k of ["gunRack","flightDesk","briefMap"]) TALL_STUFF.add(k);
Object.assign(TAKEN_APART,{ gunRack:{steel:2,sheet:1}, ammoCrates:{plank:3}, briefMap:{plank:2,papers:1}, flightDesk:{circuit:2,cable:3}, vaultPanel:{circuit:1} });
Object.assign(THING_NAMES,{ gunRack:"Gun rack", ammoCrates:"Ammunition crates", briefMap:"Briefing map", flightDesk:"Flight desk", vaultPanel:"Lock panel" });

// ---------- What you learn to make ----------

const plateAt=(w,h,x,y,z,ry=0,rx=0)=>part(skin([0,.25,.75,1].map(t=>{ const k=t===0||t===1?.9:1; return softBox(w/2*k,.022,.016).map(([a,b])=>[a,(t-.5)*h,b]); }),{sharp:36,fine:1,paint:rusty(0x4a5142,.12)}),0xffffff,"cloth",[x,y,z],[rx,ry,0]);
Object.assign(MODELS,{
  // On the table and in the backpack
  armorvest:[torso([[.02,.6],[.06,.64],[.7,.6],[1.2,.52],[1.6,.5],[1.8,.4],[1.9,.28]],0x3f4636,1.4),...[[0,1.18,.62,.8,.84],[0,.42,.64,.86,.5]].map(([x,y,z,w,h])=>["box",0x565e49,[w,h,.1],[x,y,z],[-4,0,0],"cloth"]),...[1.46,1.18,.9].map(y=>["box",0x2c3128,[.84,.05,.02],[0,y,.69],[-4,0,0],"cloth"]),
    ...[-.28,0,.28].map(x=>["box",0x4b523f,[.24,.36,.16],[x,.5,.74],[-4,0,0],"cloth"]),...[-.28,0,.28].map(x=>["box",0x2c3128,[.25,.12,.17],[x,.66,.745],[-4,0,0],"cloth"]),...sides.flatMap(s=>[["box",0x3a4132,[.2,.5,.34],[s*.44,1.86,.06],[0,0,s*16],"cloth"],["box",0x1d211c,[.1,.06,.05],[s*.4,1.66,.5],[0,0,0],"plain"],["box",0x565e49,[.08,.5,.5],[s*.86,.66,0],[0,0,0],"cloth"]])],
  nightgoggles:[...sides.flatMap(s=>[part(lathe([[0,.3],[.1,.34],[.72,.34],[.76,.42],[1.02,.42],[1.06,.36]],{n:24,sharp:40,fine:1,paint:rusty(0x3a403c,.14)}),0xffffff,"metal",[s*.4,.62,-.2],[78,0,0]),["tube",0x8fe08f,[.66,.03,.66],[s*.4,.84,.83],[78,0,0],"plain"],["tube",0x23282a,[.5,.1,.5],[s*.4,.57,-.24],[78,0,0],"plain"]]),
    steel(0x2b302e,.5,.24,.5,0,.66,.05),steel(0x4b524f,.3,.3,.3,0,.92,-.2),pipe(0x6a706c,.12,.34,.0,1.1,-.1,0,0,90),part(cord([[-.78,.6,-.1],[-1.0,.66,-.8],[-.5,.72,-1.3],[.5,.72,-1.3],[1.0,.66,-.8],[.78,.6,-.1]],.07,28),0x4a4636,"cloth"),["ball",0xb0321f,[.1,.07,.1],[.14,1.08,.06],[0,0,0],"plain"]],
  // On you
  wornPlates:[plateAt(.27,.3,0,1.36,.168),plateAt(.25,.13,0,1.13,.166),plateAt(.28,.32,0,1.36,-.142,180),...sides.flatMap(s=>[plateAt(.11,.15,s*.105,1.535,.01,s*90,-62),["box",0x2c3128,[.05,.1,.2],[s*.178,1.2,.02],[0,0,s*4],"cloth"]]),...[-.075,0,.075].flatMap(x=>[["box",0x4b523f,[.062,.095,.036],[x,1.12,.198],[0,0,0],"cloth"],["box",0x2c3128,[.064,.03,.038],[x,1.158,.199],[0,0,0],"cloth"]]),...[1.45,1.37,1.29].map(y=>["box",0x2c3128,[.25,.012,.008],[0,y,.186],[0,0,0],"cloth"])],
  wornGoggles:[part(sweep([[-.112,1.775,-.06],[-.11,1.775,.07],[-.07,1.772,.136],[0,1.77,.152],[.07,1.772,.136],[.11,1.775,.07],[.112,1.775,-.06]],()=>[[-.014,-.006],[.014,-.006],[.014,.006],[-.014,.006]],{steps:16,side:[0,1,0],sharp:40}),0x3a3a2c,"cloth"),
    ...sides.map(s=>part(lathe([[0,.026],[.01,.03],[.06,.03],[.064,.036],[.088,.036],[.09,.03]],{n:16,sharp:40,paint:rusty(0x2f3533,.14)}),0xffffff,"metal",[s*.036,1.728,.15],[88,0,0])),steel(0x262b29,.05,.03,.05,0,1.735,.17),steel(0x3a403c,.034,.07,.026,0,1.79,.158)],
  wornGogglesLit:[...sides.map(s=>["tube",0x8fe89a,[.06,.006,.06],[s*.036,1.731,.241],[88,0,0],"glow"])],
  // On the pickup: bars on the windshield, mesh on the sides, a plate over the back window
  cabArmor:[...repeat(7,i=>pipe(0x3c4142,.032,.8,-.6+i*.2,1.53,.79,-41)),...[1.28,1.5,1.72].map(y=>pipe(0x33383a,.036,1.4-(y-1.28)*.16,0,y+.045,.745+(1.495-y)*.875+.06,0,0,90)),
    ...sides.flatMap(s=>[...repeat(6,i=>["box",0x3c4142,[.022,.5,.026],[s*.866,1.5,-.24+i*.16],[0,0,s*10],"metal"]),...[1.3,1.5,1.7].map(y=>["box",0x3c4142,[.026,.03,1.0],[s*(.874-(y-1.5)*.17),y,.14],[0,0,0],"metal"]),["box",0x5b5d58,[.03,.34,1.2],[s*.985,.86,.2],[0,0,s*-2],"metal"],...[[-.34,.98],[.74,.98],[-.34,.74],[.74,.74]].map(([z,y])=>["tube",0x8c8f8a,[.04,.03,.04],[s*1.003,y,z],[0,0,90],"metal"])]),
    steel(0x565953,1.3,.46,.03,0,1.5,-.52,8),...repeat(4,i=>plainBox(0x1c1f1d,.9,.03,.034,0,1.38+i*.08,-.522,8)),steel(0x565953,1.4,.035,.62,0,1.855,-.06),...[[-.6,-.3],[.6,-.3],[-.6,.18],[.6,.18]].map(([x,z])=>["tube",0x8c8f8a,[.05,.03,.05],[x,1.878,z],[0,0,0],"metal"])],
  // What the plane drops: a pallet under a net, and the parachute that came down behind it
  flightLoad:[...[-.62,0,.62].map(x=>timber(0x8a7552,.16,.1,1.5,x,.05,0)),...repeat(6,i=>timber(0x9a865e,1.5,.04,.2,0,.12,-.62+i*.25)),...[[-.34,.42,-.3,.66,.56,.6,0x5c6242],[.36,.38,-.26,.62,.48,.66,0x636a48],[-.3,.36,.4,.7,.44,.56,0x525a3c],[.38,.34,.42,.56,.4,.5,0x6a6f5a],[0,.84,-.02,.8,.38,.62,0x5c6242]].map(([x,y,z,w,h,d,c],i)=>["box",c,[w,h,d],[x,y,z],[0,wobble(i,5),0],"wood"]),
    ...repeat(6,i=>part(cord([[-.78,.14,-.7+i*.28],[-.74,.66,-.7+i*.28],[-.3,1.06,-.6+i*.24],[.3,1.06,-.6+i*.24],[.74,.64,-.7+i*.28],[.78,.14,-.7+i*.28]],.014,20),0x8d8468,"cloth")),canvas(0xc8742c,.5,.02,.5,0,1.045,0,0,12),
    part(skin(repeat(8,i=>{ const t=i/7; return repeat(26,k=>{ const a=k/26*6.2832, r=.1+1.75*t*(1+.16*Math.sin(a*5+i)), y=.05+.3*(1-t)*(1+.5*Math.sin(a*3+i*.7))+.05*Math.sin(a*9+i); return [Math.sin(a)*r+.3,Math.max(.02,y),Math.cos(a)*r*.8-2.5]; }); }).reverse(),{sharp:70,fine:1,grain:1,paint:p=>{ const a=Math.atan2(p.x-.3,(p.z+2.5)/.8), c=Math.floor((a+3.1416)/.7854)%2?0xb35f28:0xc2baa0; return shade(c,.8+.3*noisy(p.x*2,p.y*2,p.z*2,4)); }}),0xffffff,"cloth"),
    ...[-.5,.2,.9].map((x,i)=>part(cord([[x*.6,.5,-.7],[x*.8,.1,-1.2],[x+.1,.16,-1.9]],.012,12),0xa9a085,"cloth"))],
});
PROP_SHADOW.flightLoad=[1,1];
function wearExtras(root) {
  if (game.gear.torso?.key==="armorvest") strapOn("wornPlates",root,B.chest);
  if (goggled()) { strapOn("wornGoggles",root,B.head); if (goggleNow>.3) strapOn("wornGogglesLit",root,B.head); }
}

// ---------- Through the goggles ----------

let goggleNow=0;                         // 0: off, 1: the whole picture is green
function updateGoggles(dt) {
  const dark=night>.45 || isUnder(game.hero.x), on=goggled() && dark && !game.hero.dead && !(game.hero.resting>0);
  goggleNow+=((on?1:0)-goggleNow)*(1-Math.exp(-dt*(on?5:12)));
  if (goggleNow<.01) goggleNow=0;
  if (goggleNow) { shared.moonlit.value=2+goggleNow; air.fill*=1+1.5*goggleNow; air.power*=1+.5*goggleNow; }
  const rim=el("goggles"); if (rim) rim.style.opacity=goggleNow;
}

// ---------- The alarm, and what is said ----------

function drawCallow(time) {
  const c=game.callow;
  if (!(c.left>0)) return;
  const h=vaultHouse(), on=.5+.5*Math.sin(time*6.5), x=h.x-4, z=h.z+h.deep+.25, y=landHeight(x,z)+3.1;
  if (Math.hypot(x-flatX(game.hero.x),z-game.hero.z)>options.distance) return;
  warmGlow("lockAlarm",x,y,z,1+2.2*on,0xff3a20,.25+.65*on); warmGlow("lockPanel",panelSpot().x,landHeight(panelSpot().x,panelSpot().z)+1.6,panelSpot().z+.2,.8,0x8fe08f,.25+.25*on);
}
const CALLOW_ACTS={ vaultPanel:1, beacon:1 };
const callowAct=item=>item.kind==="beacon"?"Repair":game.callow.left>0?"":"Start the lock";
const CALLOW_WORDS={ needcard:"It needs a key card. The captain's office is upstairs in the command building", turning:"The lock is turning. Hold out", turning0:"The lock turns. They heard that",
  needparts:"The beacon needs "+Object.entries(BEACON_COST).map(([k,n])=>n+" × "+ITEMS[k].name.toLowerCase()).join(", "), beacon:"The beacon calls. After the next big horde a plane will drop supplies on the helipad" };
const CALLOW_NEWS={ lockstop:"The lock has stopped. Start it again at the panel", lockopen:"The armory is open", barred:"No handle, no keyhole. The panel beside it opens this door", flight:"Radio: a plane dropped supplies at Fort Callow" };
Object.assign(SOUNDS,{
  lockstart:()=>{ hiss(260,.5,.4,.8,"lowpass"); tone(70,48,.6,.22,"square",.05); SOUNDS.siren?.(); },
  lockwave:()=>{ [0,.5,1].forEach(d=>{ tone(620,620,.24,.05,"square",d); tone(470,470,.22,.05,"square",d+.25); }); hiss(420,.3,.2,1,"bandpass",.1); tone(90,62,.35,.14,"square",.1); },
  lockstop:()=>{ tone(210,60,.7,.14,"sawtooth"); hiss(400,.3,.2,1,"bandpass",.1); },
  lockopen:()=>{ hiss(180,.7,.5,.7,"lowpass"); [0,.22,.44].forEach(d=>{ tone(130,70,.12,.26,"square",d); hiss(900,.06,.2,2,"bandpass",d); }); tone(55,40,1.2,.2,"sawtooth",.6); },
  barred:()=>{ tone(150,96,.12,.2,"square"); hiss(700,.1,.16,1.6,"bandpass"); },
  beacon:()=>{ [0,.3,.6].forEach((d,i)=>tone(880+i*220,880+i*220,.16,.07,"sine",d)); hiss(3000,.5,.05,1,"bandpass",.2); },
  flight:()=>{ tone(74,92,2.6,.1,"sawtooth"); tone(76,88,2.6,.08,"sawtooth",.1); hiss(300,2.8,.14,.7,"lowpass"); },
});
