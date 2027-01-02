// The big map: what kind of country lies where, the roads that join it, the river, the creek and the lake.
// Only numbers and questions about them. What it looks like is in landscape.js, roadlook.js and waterlook.js.
//
// x is east, z is south, in metres from your cabin. The land you start in (the heartland, HEART metres each way)
// keeps the hills and paths it always had. Everything beyond comes from the lists in this file.

const HEART=244;
const smoothStep=(a,b,v)=>{ const t=Math.max(0,Math.min(1,(v-a)/(b-a))); return t*t*(3-2*t); };
const heartEdge=(x,z)=>Math.max(Math.abs(x),Math.abs(z));

// ---------- Countries ----------

// roll: how likely each thing is on a free spot, one after the other (the rest stays open ground).
// woods: how thick the forest is inside and outside the thickets. trees: which kinds, and how often.
// grass: how its green differs from the heartland's. flowers: their colors, and how many.
// soil: how much leaves, stone, bare earth and dryness there is. relief: how high the hills are.
const COUNTRIES={
  tallpine:{ name:"Tallpine Forest", type:"Forest", good:"Thick woods, game and timber at your door. Far from everything else.", risk:2, map:"#2c3d2c", grass:[.84,1.0,.88], flowers:[["#d9d2b8",.3]], relief:3.2, woods:[.8,.5],
    trees:[["fir",3],["fir2",3],["fir3",3],["firOld",1.6],["birch",.7],["deadTree2",.5]], roll:{salvage:.004,debris:.008,herbs:.035,ore:.02,rock:.1}, small:{berries:.07,mushrooms:.14,stones:.03}, soil:{litter:.95,gravel:.1,dirt:0,dry:.3} },
  halden:{ name:"Halden Heights", type:"Rural settlement", good:"High and hard to reach. Stone and ore everywhere, and the old laboratories next door.", risk:4, map:"#56585a", grass:[1.0,.98,1.04], flowers:[["#a066b4",1.4],["#d8cfae",.3]], relief:6, woods:[.42,.12],
    trees:[["firOld",3],["fir3",2],["deadTree",1.5],["deadTree2",1.5],["birch",1]], roll:{salvage:.02,debris:.02,herbs:.02,ore:.1,rock:.24}, small:{berries:.03,mushrooms:.03,stones:.14}, soil:{litter:.15,gravel:.85,dirt:.2,dry:.55} },
  graywater:{ name:"Graywater", type:"Industrial district", good:"Big halls with room for machines, and motors and bearings to fill them.", risk:4, map:"#5b5650", grass:[1.12,.98,.84], flowers:[["#c9a83a",.5]], relief:1.2, woods:[.3,.08],
    trees:[["birch",3],["deadTree",2],["gold",1],["oak",.6]], roll:{salvage:.07,debris:.08,herbs:.03,ore:.05,rock:.05}, small:{berries:.02,mushrooms:.02,stones:.08}, soil:{litter:.1,gravel:.7,dirt:.5,dry:.8} },
  sillmoor:{ name:"Sillmoor", type:"Open countryside", good:"Wet meadows by the river. Herbs and berries, and a village close by.", risk:2, map:"#46523f", grass:[.80,1.03,.84], flowers:[["#a566bd",1.5],["#dcd8c6",.5]], relief:1.4, woods:[.5,.1],
    trees:[["birch",5],["gold",1.5],["oak2",1],["deadTree",.8]], roll:{salvage:.008,debris:.015,herbs:.12,ore:.01,rock:.04}, small:{berries:.11,mushrooms:.09,stones:.04}, soil:{litter:.3,gravel:.1,dirt:.15,dry:.1} },
  barrow:{ name:"Barrow Fields", type:"Farmland", good:"Flat, open and good soil. The best place for crops and animals.", risk:2, map:"#5d5f3c", grass:[1.10,1.02,.80], flowers:[["#c8452f",.7],["#bf9f3c",.7]], relief:1.1, woods:[.34,.03],
    trees:[["oak",3],["oak2",3],["gold",2],["birch",1]], roll:{salvage:.012,debris:.02,herbs:.07,ore:.005,rock:.03}, small:{berries:.06,mushrooms:.03,stones:.05}, soil:{litter:.12,gravel:.05,dirt:.3,dry:.9} },
  downs:{ name:"Sorrel Downs", type:"Open countryside", good:"Wide meadows with a view all around. Nothing can surprise you here.", risk:1, map:"#56603f", grass:[.97,1.10,.78], flowers:[["#c9a93c",1.5],["#e2ddcb",1.2],["#7f83bd",.5]], relief:4.2, woods:[.4,.05],
    trees:[["oak",2],["oak2",2],["gold",2.5],["birch",1.5]], roll:{salvage:.008,debris:.012,herbs:.09,ore:.02,rock:.06}, small:{berries:.09,mushrooms:.04,stones:.06}, soil:{litter:.15,gravel:.12,dirt:.05,dry:.6} },
  kester:{ name:"Kesterfield Outskirts", type:"Residential neighborhood", good:"Between town and country. Shops, schools and houses to search every day.", risk:3, map:"#525a46", grass:[.95,1.04,.84], flowers:[["#e2ddcb",.8],["#c2a53e",.6]], relief:1, woods:[.4,.1],
    trees:[["oak",3],["oak2",2],["birch",2],["gold",2]], roll:{salvage:.03,debris:.05,herbs:.06,ore:.01,rock:.03}, small:{berries:.05,mushrooms:.03,stones:.04}, soil:{litter:.25,gravel:.2,dirt:.25,dry:.5} },
  arden:{ name:"Arden Lakeland", type:"Open countryside", good:"Water on one side and the road on the other. Hard to surround.", risk:2, map:"#455a4c", grass:[.82,1.05,.88], flowers:[["#dcdde0",1.1],["#7d8fc2",.7]], relief:1.8, woods:[.5,.14],
    trees:[["birch",3],["oak2",2],["fir3",2],["gold",1]], roll:{salvage:.008,debris:.02,herbs:.08,ore:.01,rock:.1}, small:{berries:.1,mushrooms:.06,stones:.1}, soil:{litter:.3,gravel:.25,dirt:.1,dry:.2} },
  broadwood:{ name:"Broadwood", type:"Forest", good:"Old oaks and clearings. Plenty of everything that grows.", risk:3, map:"#3c4a2c", grass:[.90,1.03,.76], flowers:[["#d9d2b8",.5],["#8a78b4",.6]], relief:2.6, woods:[.74,.34],
    trees:[["oak",4],["oak2",4],["gold",2],["birch",1.4],["deadTree",.6]], roll:{salvage:.008,debris:.012,herbs:.05,ore:.015,rock:.05}, small:{berries:.1,mushrooms:.16,stones:.03}, soil:{litter:.9,gravel:.05,dirt:0,dry:.45} },
};
for (const key in COUNTRIES) COUNTRIES[key].key=key;
// Each country grows around a few middles. A spot belongs to the closest one.
const MIDDLES=[
  ["tallpine",0,-640],["tallpine",-210,-420],["tallpine",250,-800],["tallpine",-230,-880],["halden",-740,-760],["halden",-900,-480],
  ["graywater",640,-600],["graywater",830,-780],["sillmoor",-620,-90],["sillmoor",-470,-260],["sillmoor",-430,160],["sillmoor",-900,-120],
  ["barrow",-640,620],["barrow",-820,330],["barrow",-850,830],["barrow",-480,830],["downs",20,520],["downs",180,840],["downs",-140,800],["downs",200,390],
  ["kester",600,600],["kester",560,800],["arden",600,70],["arden",760,-130],["arden",420,-150],["broadwood",920,300],["broadwood",900,-260],["broadwood",860,620],["broadwood",420,-300],
].map(([key,x,z])=>[COUNTRIES[key],x,z]);
const wrinkle=(x,z)=>17*Math.sin(x*.021+1.3*Math.sin(z*.017))+13*Math.cos(z*.024+x*.009)+6*Math.sin(x*.07+z*.05);
// The country at a spot, its neighbor, and how far you are from the border: 0 on it, 1 deep inside.
const lie={here:null,next:null,deep:1};
function countryAt(x,z) {
  let a=null, b=null, least=Infinity, second=Infinity;
  const px=x+wrinkle(x,z), pz=z+wrinkle(z+300,x);
  for (const [one,mx,mz] of MIDDLES) {
    const d=(px-mx)*(px-mx)+(pz-mz)*(pz-mz);
    if (d<least) { if (one!==a) { second=least; b=a; } least=d; a=one; }
    else if (d<second && one!==a) { second=d; b=one; }
  }
  lie.here=a; lie.next=b||a; lie.deep=Math.min(1,(Math.sqrt(second)-Math.sqrt(least))/60);
  return lie;
}
// Barrow Fields is cut into parcels: wheat nobody brought in, plowed earth, stubble and pasture, with hedges between them.
const PARCEL={ long:58, deep:42, turn:.16 };
const parcel={ kind:"", edge:0, row:0 };
function parcelAt(x,z,l=countryAt(x,z)) {
  if (l.here.key!=="barrow" || l.deep<.25) return null;
  const c=Math.cos(PARCEL.turn), s=Math.sin(PARCEL.turn), u=x*c+z*s, v=z*c-x*s, a=Math.floor(u/PARCEL.long), b=Math.floor(v/PARCEL.deep), h=Math.abs(Math.sin(a*127.1+b*311.7)*43758.5453)%1;
  parcel.kind=h<.36?"wheat":h<.56?"plowed":h<.74?"stubble":"pasture";
  parcel.edge=Math.min(u-a*PARCEL.long,(a+1)*PARCEL.long-u,v-b*PARCEL.deep,(b+1)*PARCEL.deep-v);
  parcel.row=v;
  return parcel;
}
// How much of a number from the lists counts here: half and half on the border.
const blendOf=(l,get)=>{ const t=.5+.5*l.deep; return get(l.here)*t+get(l.next)*(1-t); };
const inHeart=(x,z)=>heartEdge(x,z)<HEART+8+6*Math.sin(x*.07)*Math.cos(z*.06);
const thicket=(x,z)=>Math.sin(x*.041+2*Math.sin(z*.019))*Math.cos(z*.037+1.6*Math.sin(x*.023))+.35*Math.sin(x*.11+z*.07);

// ---------- Lines: roads and water ----------

// Bends a few corner points into a smooth line with a point every few metres.
function bendPath(points,step=3) {
  const out=[];
  for (let k=0;k<points.length-1;k++) {
    const a=points[Math.max(0,k-1)], b=points[k], c=points[k+1], d=points[Math.min(points.length-1,k+2)], n=Math.max(1,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/step));
    for (let i=0;i<n;i++) { const t=i/n, q=[0,1].map(m=>.5*(2*b[m]+(c[m]-a[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t*t+(3*b[m]-a[m]-3*c[m]+d[m])*t*t*t)); out.push(q); }
  }
  out.push(points[points.length-1]);
  return out;
}
// main: asphalt, two lanes. rural: gravel, room for a truck. track: two ruts. half: half as wide.
const ROAD_KINDS={ main:{half:3.7}, rural:{half:2.7}, track:{half:1.3} };
const ROADS=[
  { name:"Route 7", kind:"main", at:[[238,-62],[285,-63],[330,-48],[352,-18],[372,0],[384,0]] },
  { name:"Route 7", kind:"main", at:[[400,80],[402,130],[430,210],[468,290],[520,370],[556,430],[560,466]] },
  { name:"Route 7", kind:"main", at:[[480,580],[420,584],[330,604],[240,580],[140,566],[104,566]] },
  { name:"Route 7", kind:"main", at:[[40,566],[-40,562],[-140,584],[-240,562],[-312,560],[-362,560],[-440,572],[-500,590],[-536,590]] },
  { name:"Foundry Road", kind:"main", at:[[192,-108],[196,-150],[236,-240],[320,-330],[430,-410],[540,-462],[592,-500],[600,-528]] },
  { name:"Thornby Lane", kind:"rural", at:[[-240,5],[-262,-4],[-296,-30],[-328,-46],[-378,-52],[-440,-62],[-520,-76],[-586,-80]] },
  { name:"Barrow Road", kind:"rural", at:[[-600,546],[-606,500],[-622,420],[-592,300],[-640,180],[-652,60],[-648,-24]] },
  { name:"Heights Road", kind:"rural", at:[[-648,-136],[-668,-200],[-716,-290],[-690,-400],[-738,-520],[-724,-610],[-720,-652]] },
  { name:"Logging Road", kind:"rural", at:[[568,-600],[500,-636],[400,-652],[300,-640],[160,-606],[76,-622]] },
  { name:"Logging Road", kind:"rural", at:[[4,-640],[-60,-646],[-160,-662],[-290,-690],[-400,-692],[-452,-694],[-504,-702],[-570,-718],[-644,-720]] },
  { name:"Mill Road", kind:"rural", at:[[192,-16],[196,20],[222,92],[222,140],[250,200],[298,300],[326,390],[338,430],[346,470],[362,560],[368,594]] },
  { name:"Callow Road", kind:"rural", at:[[556,430],[586,440],[640,444],[686,426],[700,404],[700,392]] },
  { name:"", kind:"track", at:[[1,-240],[-8,-290],[-20,-340],[30,-440],[10,-530],[38,-608]] },
  { name:"", kind:"track", at:[[-2,240],[18,310],[-10,390],[-2,420],[6,452],[30,490],[66,540]] },
  { name:"", kind:"track", at:[[-52,240],[-70,300],[-118,390],[-126,420],[-134,450],[-120,520],[-132,578]] },
  { name:"", kind:"track", at:[[-52,-240],[-76,-330],[-164,-430],[-140,-550],[-108,-652]] },
  { name:"", kind:"track", at:[[-240,-43],[-262,-38],[-290,-28]] },
  { name:"", kind:"track", at:[[240,8],[290,20],[340,10],[374,1]] },
  { name:"", kind:"track", at:[[240,-45],[262,-52],[282,-62]] },
  { name:"", kind:"track", at:[[300,-640],[290,-700],[262,-770]] },
  { name:"", kind:"track", at:[[-108,-652],[-96,-740],[-62,-830]] },
  { name:"", kind:"track", at:[[-592,300],[-680,330],[-770,440],[-800,470]] },
  { name:"", kind:"track", at:[[-640,600],[-720,660],[-800,742]] },
  { name:"", kind:"track", at:[[-540,596],[-534,640],[-500,700],[-476,770]] },
  { name:"", kind:"track", at:[[462,62],[486,130],[560,232],[700,262],[820,250],[900,290]] },
  { name:"", kind:"track", at:[[720,660],[800,640],[880,600],[930,480],[900,290]] },
  { name:"", kind:"track", at:[[400,-60],[420,-150],[520,-260],[640,-250],[760,-300],[850,-280]] },
  { name:"", kind:"track", at:[[672,-536],[700,-490],[760,-420],[770,-360],[760,-300]] },
  { name:"", kind:"track", at:[[-296,-28],[-299,-19],[-300,-10]] },
  { name:"", kind:"track", at:[[427,206],[420,213],[416,220]] },
  { name:"", kind:"track", at:[[-88,340],[-74,348],[-62,356]] },
  { name:"", kind:"track", at:[[702,262],[690,238],[672,206]] },
  { name:"", kind:"track", at:[[274,-316],[280,-322],[286,-326]] },
  { name:"", kind:"track", at:[[850,-280],[836,-274],[822,-266]] },
  { name:"", kind:"track", at:[[150,566],[190,660],[170,760],[200,850]] },
  { name:"", kind:"track", at:[[-30,562],[-38,620],[-52,690],[-50,750],[-40,790],[-20,792],[-20,772]] },
];
const WATER=-2, BANK=WATER+1.05;         // how high the water stands everywhere, and the land beside it
// half: half as wide. A river is too deep to cross, except on a bridge.
const RIVERS=[
  { name:"River Sill", half:9, at:[[-470,-1100],[-446,-900],[-480,-760],[-478,-690],[-430,-560],[-376,-410],[-344,-260],[-362,-120],[-352,-40],[-330,60],[-354,200],[-312,350],[-338,500],[-337,570],[-292,720],[-332,880],[-300,1100]] },
  { name:"Sorrel Creek", half:4, at:[[636,176],[590,262],[522,330],[440,400],[336,432],[220,452],[110,426],[0,430],[-120,436],[-210,420],[-290,452],[-334,470]] },
];
const LAKES=[
  { name:"Lake Arden", x:640, z:58, a:156, b:118 }, { name:"Halden Tarn", x:-838, z:-570, a:46, b:38 }, { name:"Barrow Pond", x:-712, z:560, a:26, b:20 }, { name:"Miller's Pool", x:150, z:-470, a:24, b:30 },
];
const CELLS=32, lineKey=(x,z)=>(Math.floor(x/CELLS)+256)*512+Math.floor(z/CELLS)+256;
// Which pieces of a line pass close to each square of 32 metres.
function indexLines(lines,reach) {
  const cells=new Map();
  for (const line of lines) {
    line.path=bendPath(line.at);
    for (let k=0;k<line.path.length-1;k++) {
      const [ax,az]=line.path[k], [bx,bz]=line.path[k+1], piece={line,k,ax,az,dx:bx-ax,dz:bz-az,long:Math.hypot(bx-ax,bz-az)||1};
      for (let x=Math.floor((Math.min(ax,bx)-reach)/CELLS);x<=Math.floor((Math.max(ax,bx)+reach)/CELLS);x++) for (let z=Math.floor((Math.min(az,bz)-reach)/CELLS);z<=Math.floor((Math.max(az,bz)+reach)/CELLS);z++) {
        const key=lineKey(x*CELLS+1,z*CELLS+1); if (!cells.has(key)) cells.set(key,[]); cells.get(key).push(piece);
      }
    }
  }
  return cells;
}
const roadCells=indexLines(ROADS,16), riverCells=indexLines(RIVERS,70);
// The closest line around a spot, or null. d: metres from its middle. x, z: that spot on the line.
function nearLine(cells,x,z) {
  const list=cells.get(lineKey(x,z));
  if (!list) return null;
  let best=null, least=Infinity, bt=0;
  for (const p of list) {
    const t=Math.max(0,Math.min(1,((x-p.ax)*p.dx+(z-p.az)*p.dz)/(p.long*p.long))), dx=x-p.ax-p.dx*t, dz=z-p.az-p.dz*t, d=(dx*dx+dz*dz)/(p.line.half?1:1);
    if (d<least) { least=d; best=p; bt=t; }
  }
  return {d:Math.sqrt(least),line:best.line,k:best.k,x:best.ax+best.dx*bt,z:best.az+best.dz*bt,dx:best.dx/best.long,dz:best.dz/best.long};
}
const roadNear=(x,z)=>nearLine(roadCells,x,z);
// How far from the water's edge: below 0 is in it. Infinity where there is none around.
function shore(x,z) {
  let d=Infinity;
  const r=nearLine(riverCells,x,z);
  if (r) d=r.d-r.line.half-1.2*Math.sin(x*.19+z*.13);
  for (const l of LAKES) {
    const dx=(x-l.x)/l.a, dz=(z-l.z)/l.b;
    if (Math.abs(x-l.x)>l.a*1.2+80 || Math.abs(z-l.z)>l.b*1.2+80) continue;
    const far=Math.hypot(dx,dz), turn=Math.atan2(dz,dx), edge=1+.1*Math.sin(turn*3+l.x)+.06*Math.sin(turn*5+l.z);
    d=Math.min(d,(far/edge-1)*Math.min(l.a,l.b));
  }
  return d;
}

// ---------- Bridges ----------

const BRIDGES=[];
for (const road of ROADS) for (const river of RIVERS) for (let i=0;i<road.path.length-1;i++) for (let j=0;j<river.path.length-1;j++) {
  const [ax,az]=road.path[i], [bx,bz]=road.path[i+1], [cx,cz]=river.path[j], [ex,ez]=river.path[j+1], d=(bx-ax)*(ez-cz)-(bz-az)*(ex-cx);
  if (!d) continue;
  const t=((cx-ax)*(ez-cz)-(cz-az)*(ex-cx))/d, u=((cx-ax)*(bz-az)-(cz-az)*(bx-ax))/d;
  if (t<0 || t>=1 || u<0 || u>=1) continue;
  const long=Math.hypot(bx-ax,bz-az), ux=(bx-ax)/long, uz=(bz-az)/long, across=Math.abs(ux*(ez-cz)-uz*(ex-cx))/Math.hypot(ex-cx,ez-cz);
  BRIDGES.push({x:ax+(bx-ax)*t,z:az+(bz-az)*t,ux,uz,half:ROAD_KINDS[road.kind].half+.5,long:(river.half+4.5)/Math.max(.5,across),kind:road.kind,river:river.name});
}
function bridgeAt(x,z,more=0) {
  for (const b of BRIDGES) {
    const dx=x-b.x, dz=z-b.z;
    if (Math.abs(dx)>24 || Math.abs(dz)>24) continue;
    if (Math.abs(dx*b.ux+dz*b.uz)<b.long+more && Math.abs(dx*b.uz-dz*b.ux)<b.half+more) return b;
  }
  return null;
}
// Too deep to walk. You can stand in the shallows and on a bridge; its rails hold you there.
function tooDeep(x,z,size=0) {
  if (heartEdge(x,z)<HEART+20) return false;
  const d=shore(x,z);
  if (d>1) return false;
  const on=bridgeAt(x,z);
  if (on) return Math.abs((x-on.x)*on.uz-(z-on.z)*on.ux)>on.half-.25-size*.5;
  return d<-1.6;
}

// ---------- How high the land is, before houses and paths ----------

const roll1=(x,z)=>Math.sin(x*.0131+2.1*Math.sin(z*.0052))*Math.cos(z*.0117+1.4)+.5*Math.sin(x*.027+z*.019);
function relief(x,z) {
  const out=smoothStep(HEART+6,HEART+110,heartEdge(x,z));
  let h=1.45*Math.sin(x*.058)*Math.cos(z*.043)+.6*Math.sin(z*.104+x*.031);
  if (!out) return h;
  const l=countryAt(x,z);
  h+=out*(blendOf(l,c=>c.relief)*.8*(.75+roll1(x,z)));
  const d=shore(x,z);
  if (d<75) h+=(BANK-h)*smoothStep(75,10,d)-2.75*smoothStep(5,-7,d);      // down to the bank, and then the bed
  return h;
}
