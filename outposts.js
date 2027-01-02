// Outposts: a few places on the map give more than any other. With an outpost mast there, the land is yours, what you
// build on it makes use of what the place has, and your companions bring home what it yields. The big hordes still only
// go to your headquarters, but after each of them a smaller group tries one of your outposts. No drawing.
//
// An outpost is a property like any other (properties.js): game.homes["post:12,-30"], with `outpost` naming its deposit.

const DEPOSITS=[
  { id:"seam", name:"Halden Seam", kind:"vein", x:-760, z:-420 },
  { id:"cut", name:"Tallpine Cut", kind:"vein", x:-140, z:-280 },
  { id:"bottoms", name:"Barrow Bottoms", kind:"soil", x:-660, z:680 },
  { id:"acre", name:"Ferry Acre", kind:"soil", x:240, z:760 },
  { id:"stand", name:"Grandfather Stand", kind:"oldwood", x:200, z:-740 },
  { id:"heart", name:"Broadwood Heart", kind:"oldwood", x:580, z:-300 },
  { id:"spring", name:"Black Spring", kind:"oil", x:480, z:-560 },
  { id:"sump", name:"Drover's Sump", kind:"oil", x:-420, z:-20 },
];
const DEPOSIT_KINDS={
  vein:{ name:"Rich vein", mark:"#c98a5a", good:"An ore drill works three times as fast here.", drill:3 },
  soil:{ name:"Black soil", mark:"#8fae5a", good:"Crops grow twice as fast here, and you harvest half as much again.", grow:2, crop:1.5 },
  oldwood:{ name:"Old forest", mark:"#4f8f5c", good:"Every tree gives twice the wood, and grows back in a day.", wood:2 },
  oil:{ name:"Oil seep", mark:"#6d6a8a", good:"An oil generator here hardly needs any fuel.", fuel:6 },
};
// What you can't walk through there: middle, half as wide, half as deep, seen from the spot.
const DEPOSIT_BLOCKS={ vein:[[-2.6,-1.4,1.5,1.2],[-.6,-2.7,1,.8],[1.5,-2.2,.75,.65],[3,.2,1.2,1]], oldwood:[[-.6,-.8,.95,.95],[2.1,-.8,.6,2.8]], oil:[[3,-1.8,.55,.5]], soil:[] };
const depositBlocks=()=>DEPOSITS.flatMap(d=>DEPOSIT_BLOCKS[d.kind].map(([x,z,w,h])=>[d.x+x,d.z+z,w,h]));
const OUTPOST={ near:16, most:2, more:2, first:7, perHorde:3, top:30, guard:5, turret:4, fence:3, wall:.25, held:20, steal:.3, harm:.45, close:95 };
const depositById=Object.fromEntries(DEPOSITS.map(d=>[d.id,d]));
const depositNear=(x,z,far=OUTPOST.near)=>DEPOSITS.find(d=>Math.hypot(d.x-flatX(x),d.z-z)<far);

Object.assign(TECHS,{
  Outposts:{ name:"Outposts", branch:"Settlement", about:"A mast on a rich place makes it yours. Two of them at the same time.", needs:["Logistics","Expansion"], cost:{steel:12,cable:6,circuit:3,papers:3} },
  Network:{ name:"Outpost network", branch:"Settlement", about:"Two more outposts, and carriers who keep going until you call them back.", needs:["Outposts"], cost:{steel:20,circuit:6,motor:4,papers:5} },
});
SETTINGS.pieces.outpostMast={ name:"Outpost mast", cat:"Structures", tech:"Outposts", about:"Only on a rich place. Makes 30 by 30 metres yours, and puts to use what the place has.", cost:{steel:10,tube:6,cable:4,circuit:2,cloth:3}, tools:["wrench"], hp:520, solid:true };
ANYWHERE.add("outpostMast");

// ---------- Yours ----------

const outpostIds=()=>Object.keys(game.homes).filter(id=>game.homes[id].outpost);
const mastOf=id=>game.pieces.get(id.slice(5));
const outpostMost=()=>knows("Network")?OUTPOST.most+OUTPOST.more:OUTPOST.most;
function whyNotOutpost(x,z) {
  const d=depositNear(x,z);
  if (!d) return "Only on a rich place";
  if (ownLandAt(x,z)!==null) return "Already your land";
  if (outpostIds().some(id=>game.homes[id].outpost===d.id)) return "You have an outpost here";
  return outpostIds().length>=outpostMost()?"No more than "+outpostMost()+" outposts":"";
}
function addOutpost(piece) {
  const d=depositNear(piece.x,piece.z);
  game.homes["post:"+piece.cx+","+piece.cz]={x:piece.x,z:piece.z,name:d.name,day:game.day,reach:0,outpost:d.id};
  happened("outpost",piece.x,piece.z,d.name);
}
// What the place gives to something that stands on its land. Nothing while the mast is broken.
function depositAt(x,z) {
  for (const id in game.homes) { const home=game.homes[id]; if (home.outpost && inLand(landOf(id),flatX(x),z)) return mastOf(id)?.hp>1?DEPOSIT_KINDS[depositById[home.outpost]?.kind]||null:null; }
  return null;
}
const drillBoost=piece=>depositAt(piece.x,piece.z)?.drill||1;
function richerWood(goods,node) {
  const k=node.kind==="tree" && depositAt(node.x,node.z)?.wood;
  return k?Object.fromEntries(Object.entries(goods).map(([key,n])=>[key,key==="wood"?n*k:n])):goods;
}

// ---------- Who comes for it ----------

// How well a place could hold out without you: guards, turrets with something to shoot, fences and walls.
function outpostGuard(id) {
  let n=0; const mine=p=>ownLandAt(p.x,p.z)===id;
  for (const c of game.crew) if (!c.away && c.condition>0 && c.order==="Guard" && mine(c)) n+=OUTPOST.guard*(c.modules.includes("armor")||c.modules.includes("plate")?1.4:1);
  for (const p of game.pieces.values()) { if (!mine(p)) continue; const spec=SETTINGS.pieces[p.kind]; if (p.kind==="turret" || spec.turret) n+=OUTPOST.turret; else if (spec.guards && p.powered) n+=OUTPOST.fence; else if (JOINS.has(p.kind)) n+=OUTPOST.wall; }
  for (const e of game.edges.values()) if (mine(e)) n+=OUTPOST.wall;
  return Math.round(n);
}
const raidStrength=()=>Math.round(Math.min(OUTPOST.top,OUTPOST.first+OUTPOST.perHorde*Math.max(0,game.stats.hordes-2))*game.rules.hordeSize);
// The morning after a big horde, somewhere else. You only read about it, unless you slept there.
function outpostDawn() {
  const ids=outpostIds().filter(id=>mastOf(id)?.hp>1 && game.day-game.homes[id].day>=2);
  if (!ids.length || !hordeDay(game.day-1)) return;
  const id=ids[Math.floor(random()*ids.length)], home=game.homes[id], mast=mastOf(id), held=outpostGuard(id), came=raidStrength();
  if (Math.hypot(mast.x-flatX(game.hero.x),mast.z-game.hero.z)<OUTPOST.close) return;
  const share=Math.min(1,held/Math.max(1,came)); let lost=0;
  if (share<1) {
    mast.hp=Math.max(1,mast.hp-mast.maxHp*OUTPOST.harm*(1-share*.6));
    for (const slots of storesAt(id)) for (let i=0;i<slots.length;i++) { const s=slots[i]; if (!s) continue; const n=Math.floor(s.n*OUTPOST.steal*(1-share)+random()); if (n<=0) continue; lost+=Math.min(n,s.n); if (n>=s.n) slots[i]=null; else s.n-=n; }
  }
  home.raid={day:game.day,held:share>=1,lost,came,guard:held};
  happened("outpostraid",mast.x,mast.z,{name:home.name,...home.raid,broken:mast.hp<=1});
}
const depositLeads=()=>{
  if (!knows("Outposts") || outpostIds().length) return [];
  const {x,z}=surfaceSpot();
  return DEPOSITS.map(d=>[Math.hypot(d.x-x,d.z-z),d]).sort((a,b)=>a[0]-b[0]).slice(0,2).map(([,d])=>({id:"deposit",name:d.name,x:d.x,z:d.z,size:18}));
};
// For the settlement menu: what the place gives, and how safe it is without you.
function outpostRows(id) {
  const home=game.homes[id], kind=home?.outpost && DEPOSIT_KINDS[depositById[home.outpost]?.kind];
  if (!kind) return [];
  const mast=mastOf(id), held=outpostGuard(id), come=raidStrength(), r=home.raid;
  return [["Outpost",kind.name+". "+kind.good],["Mast",mast?.hp>1?Math.round(mast.hp/mast.maxHp*100)+"%":"Broken: repair it, or the place gives nothing extra"],
    ["Guard",held+" against "+come+" after the next big horde"+(held>=come?". That holds":". Send guards, or build turrets and walls")],...(r?[["Last raid","Day "+r.day+": "+(r.held?"held":r.lost+" things taken, mast damaged")]]:[])];
}
