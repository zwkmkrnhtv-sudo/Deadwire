// The land: hills, roads, regions, what grows where, and the walls you bump into.

const SITES = [                          // name, kind, x, z, risk
  ["Pine Rest","cabin",-32,-26,1],["West Garage","garage",-54,8,2],
  ["Relay Camp","camp",28,30,1],["Crossroads Hardware","store",46,6,2],
  ["Freight Depot","warehouse",-86,68,3],["North Lab","lab",54,-88,4],
  ["Ridge Station","camp",-102,-98,3],["East Mill","warehouse",112,76,4],
  ["Creek House","cabin",12,112,2],["Hill Market","store",-4,-124,3],
];

SITES.push(["Site Twelve","relayVault",-118,112,3]);
SITES.push(...PLACE_SITES);
// What is close to a spot. The land asks this for every blade of grass, so it has to be quick.
const NEAR=32, sitesBy=new Map(), NOTHING=[];
const nearCell=(x,z)=>(Math.floor(x/NEAR)+256)*512+Math.floor(z/NEAR)+256;
for (const site of SITES) for (const a of [-24,0,24]) for (const b of [-24,0,24]) {
  const key=nearCell(site[2]+a,site[3]+b);
  if (!sitesBy.has(key)) sitesBy.set(key,[]);
  if (!sitesBy.get(key).includes(site)) sitesBy.get(key).push(site);
}
const sitesNear=(x,z)=>sitesBy.get(nearCell(x,z))||NOTHING;

// Everything that stands within so many metres of a spot, without asking all the others.
const sitesAround=(x,z,far)=>{
  const out=new Set();
  for (let a=x-far;a<=x+far+NEAR;a+=NEAR) for (let b=z-far;b<=z+far+NEAR;b+=NEAR) for (const site of sitesNear(a,b)) if (Math.hypot(site[2]-x,site[3]-z)<far+(site.pad||5)) out.add(site);
  return [...out];
};
// Shared geography. Keep the land flat under the home, each landmark and each big place.
const PLACE_LIST=Object.values(PLACES);
function landHeight(x,z) {
  const edge=Math.max(0,Math.min(1,(Math.hypot(x,z)-10)/23));
  // Small mounds, and paths worn a little into the ground. This is only for the eye: walking is flat.
  const path=road(x,z), worn=Math.max(0,1-path/2.6), wet=heartEdge(x,z)>HEART-30?smoothStep(4,30,shore(x,z)):1;
  let small=(.24*Math.sin(x*.21+1)*Math.sin(z*.17)+.1*Math.sin(x*.47)*Math.sin(z*.53+2))*wet-.17*worn*worn*(3-2*worn)*wet;
  const wide=roadNear(x,z); if (wide && wide.line.kind!=="track") small*=smoothStep(ROAD_KINDS[wide.line.kind].half+.6,ROAD_KINDS[wide.line.kind].half+4,wide.d);      // wide roads are even
  let near=null, d=14;
  for (const key of placesNear(x,z)) { const far=outside(PLACES[key],x,z); if (far<d) { d=far; near=PLACES[key]; } }
  if (near) {                            // parts of one town lie on one level
    const heart=PLACES[near.level]||near, flat=heart.high??=relief(heart.x,heart.z);
    return flat+(relief(x,z)+small-flat)*Math.max(0,d/14);
  }
  // Around a building it is flat for some metres more: that is where you add rooms.
  let height=edge*(relief(x,z)+small);
  for (const site of sitesNear(x,z)) {
    const {2:sx,3:sz,pad=6,house}=site, flat=house?pad+4:pad, d=Math.max(Math.abs(x-sx),Math.abs(z-sz));
    if (d<flat+7) height+=((site.high??=relief(sx,sz))-height)*Math.min(1,1-(d-flat)/7);
  }
  return height;
}
// How far from a path you are. Wide roads are counted from the edge of their wheel tracks.
function road(x,z) {
  const old=heartEdge(x,z)<HEART-3?Math.min(Math.abs(x-3*Math.sin(z*.12)),Math.abs(z-7-2.5*Math.sin(x*.09)),
    Math.abs(x+55+6*Math.cos(z*.065)),Math.abs(z+46+5*Math.sin(x*.08))):Infinity;
  const other=roadNear(x,z);
  return other?Math.min(old,Math.max(0,other.d-ROAD_KINDS[other.line.kind].half+1.3)):old;
}
// The top of a bridge: a little higher in the middle.
const deckAt=(b,x,z)=>{ const t=((x-b.x)*b.ux+(z-b.z)*b.uz)/b.long; return BANK+.12+.5*(1-t*t); };
function district(x,z) {
  if (isUnder(x)) return bunkerAt(x).name+(bunkerAt(x).own?"":" · Below");
  const level=levelOf(x), inside=siteInside(x,z);
  if (inside) { const room=roomHere(x,z); return inside.name+(level<0?" · Cellar":level?" · Floor "+(level+1):"")+(room?" · "+room.name:""); }
  x=flatX(x);
  if (Math.hypot(x,z)<16) return "Homestead";
  if (game.base && !levelOf(x) && !siteInside(x,z) && fromBase(x,z)<16) return "Your base";
  const place=PLACES[placeAt(x,z)];
  if (place) return place.name+" · Risk "+place.risk;
  for (const {0:name,2:sx,3:sz,4:danger,pad=6} of sitesNear(x,z))
    if (Math.hypot(x-sx,z-sz)<pad+6) return name+" · Risk "+danger;
  const near=shore(x,z), water=near<6 && (LAKES.find(l=>Math.hypot((x-l.x)/l.a,(z-l.z)/l.b)<1.3) || nearLine(riverCells,x,z)?.line);
  if (water) return (bridgeAt(x,z,2)?"Bridge over the ":"")+water.name;
  if (!inHeart(x,z)) { const path=roadNear(x,z); return countryAt(x,z).here.name+(path?.line.name && path.d<6?" · "+path.line.name:""); }
  return z < -40 ? "North Ridge" : x < -22 ? "Pinewood" : x>38 ? "Quarry" : "Low Fields";
}

// ---------- What grows and lies around ----------

// The land is made in blocks as you walk, always the same for the same world number.
// Only what you took is remembered, in game.taken, so saves stay small.
const BLOCK=16;                          // squares along one side of a block
const PAGE_BLOCKS=8192/2/BLOCK;          // so many blocks further east is the same spot one floor up, see PAGE in floors.js
const land={game:null, blocks:new Map(), at:""};
function luck(i,j,k=0) {
  let h=Math.imul(i+k*7919,374761393)+Math.imul(j-k*104729,668265263)+Math.imul(game.world|0,1442695041);
  h=Math.imul(h^(h>>>13),1274126177);
  h^=h>>>16;
  return (h>>>0)/4294967296;
}
const HOME_NODES=[["tree",-3,2],["rock",3,2],["crate",2,-3],["herbs",-4,-1],["ore",5,-2],
  ["berries",-4,3],["berries",6,4],["berries",-6,2],["berries",6,1],["berries",3,-5],["mushrooms",-5,-4],["stones",2,5],["stones",-2,5],["stones",6,-1],["stones",-6,-2],["tree",-6,5],["tree",6,6],["debris",7,-3]];
// What always stands at the same spot, sorted by block: home, the places, camps and what lies in the bunkers.
const standing=new Map();
function standsAt(kind,cx,cz) { const key=Math.floor(cx/BLOCK)+","+Math.floor(cz/BLOCK); if (!standing.has(key)) standing.set(key,[]); standing.get(key).push([kind,cx,cz]); }
for (const node of HOME_NODES) standsAt(...node);
const fixedPlaces=()=>{
  for (const place of PLACE_LIST) for (const [kind,x,z] of place.nodes) standsAt(kind,x/2,z/2);
  for (const key in BUNKERS) for (const [kind,i,j] of BUNKERS[key].nodes) { const [x,z]=spotOf(BUNKERS[key],i,j); standsAt(kind,x/2,z/2); }
  for (const {2:x,3:z,4:risk,5:place,house} of SITES) {
    if (place || house) continue;          // the big places and the buildings say themselves what is where
    const cx=Math.round(x/2), cz=Math.round(z/2);
    standsAt("cache",cx+1,cz-1); standsAt("crate",cx-1,cz); if (risk>=3) standsAt("cache",cx+1,cz+1);
  }
  fixedPlaces.done=true;
};
// What grows on one free square, or nothing. small: the second throw, for the little things.
function wildAt(i,j) {
  if (depositNear(i*2,j*2,6.5)) return "";               // what lies there is drawn by outpostlook.js
  const x=i*2, z=j*2, roll=luck(i,j), more=luck(i,j,3);
  if (inHeart(x,z)) {
    const forest=x < -22 || Math.sin(i*.27)*Math.cos(j*.22)>.28;
    return roll<.02?"salvage":roll<.05?"debris":roll<.10?"herbs":roll<.14?"ore":roll<(x>38?.35:.22)?"rock":roll<(forest?.72:.29)?"tree":
      more<.075?"berries":more<(forest?.19:.105)?"mushrooms":more<(forest?.22:.155)?"stones":"";
  }
  const water=shore(x,z);
  if (water<2.5) return "";
  const l=countryAt(x,z), here=luck(i,j,5)<.5+.5*l.deep?l.here:l.next, {roll:r,small:s,woods:[thick,thin]}=here, bed=Math.max(0,1-water/16);
  // In the fields nothing stands in the way, and all that grows wild grows along the edges.
  const field=parcelAt(x,z,l);
  if (field && field.kind!=="pasture") { if (field.edge>3) return ""; return roll<.34?"tree":roll<.42?"rock":more<.3?"berries":more<.36?"stones":""; }
  let sum=0;
  for (const kind of ["salvage","debris","herbs","ore","rock"]) if (roll<(sum+=r[kind]*(bed && (kind==="herbs"||kind==="rock")?1+bed:1))) return kind;
  if (roll<sum+(1-sum)*(thicket(x,z)>.06?thick:thin)*(1-.6*bed)) return "tree";
  sum=0;
  for (const kind of ["berries","mushrooms","stones"]) if (more<(sum+=s[kind]*(kind==="stones"?1+3*bed:1))) return kind;
  return "";
}
// Nothing wild grows through a boat, a fruit tree or the board of a town.
const KEEP_OFF={rowboatOut:2.2,fruitTree:1.9,townSign:2.6}, offLimits=new Map();
function inTheThing(x,z) {
  if (!offLimits.size) for (const place of PLACE_LIST) for (const [kind,a,b] of place.props) {
    const far=KEEP_OFF[kind.startsWith("townSign")?"townSign":kind];
    if (far) for (let i=Math.floor((a-far)/16);i<=Math.floor((a+far)/16);i++) for (let j=Math.floor((b-far)/16);j<=Math.floor((b+far)/16);j++) { const key=i+","+j; if (!offLimits.has(key)) offLimits.set(key,[]); offLimits.get(key).push([a,b,far]); }
  }
  return (offLimits.get(Math.floor(x/16)+","+Math.floor(z/16))||NOTHING).some(([a,b,far])=>Math.hypot(a-x,b-z)<far);
}
function growBlock(a,b) {
  const list=[], limit=SETTINGS.gridHalf-2, page=Math.round(a/PAGE_BLOCKS), a0=a-page*PAGE_BLOCKS;
  if (!fixedPlaces.done) fixedPlaces();
  const add=(kind,cx,cz,more)=>{
    const key=cx+","+cz;
    if (game.nodes.has(key) || topPiece(cx,cz) || !more && houseAround(cx*2,cz*2,0) && siteInside(cx*2,cz*2)) return;
    const node={kind,cx,cz,x:cx*2,z:cz*2,...more}, back=game.taken.get(key);
    if (back) node.returnDay=back;
    game.nodes.set(key,node);
    list.push(node);
  };
  const fixed=standing.get(a+","+b)||NOTHING;
  for (const [kind,cx,cz] of fixed) if (!page && Math.abs(cx)<9 && Math.abs(cz)<9) add(kind,cx,cz);
  if (!page) for (let i=a*BLOCK;i<(a+1)*BLOCK;i+=2) for (let j=b*BLOCK;j<(b+1)*BLOCK;j+=2) {
    const x=i*2,z=j*2;
    if (Math.max(Math.abs(i),Math.abs(j))>limit || Math.max(Math.abs(i),Math.abs(j))<6) continue;
    const kind=wildAt(i,j);
    if (kind && road(x,z)>=2 && !placeAt(x,z,1) && !sitesNear(x,z).some(({2:sx,3:sz,pad=6})=>Math.max(Math.abs(x-sx),Math.abs(z-sz))<pad+1) && !inTheThing(x,z)) add(kind,i,j);
  }
  for (const [kind,cx,cz] of fixed) add(kind,cx,cz);
  for (const house of housesBy.get(a0+","+b)||NOTHING) {
    const floor=floorOf(house,page);
    if (floor) for (const [kind,i,j,side,wasI=i,wasJ=j] of floor.plan.loot) {
      const cx=Math.floor((house.ox+page*PAGE)/2+wasI), cz=Math.floor(house.oz/2+wasJ);
      if (Math.floor(cx/BLOCK)!==a || Math.floor(cz/BLOCK)!==b) continue;
      const at=standAt(kind,i,j,side);
      add(kind,cx,cz,{x:house.ox+page*PAGE+at.x,z:house.oz+at.z,turn:at.yaw});
    }
  }
  return list;
}
const FLOOR_PAGES=[0,-1,1,2].map(n=>n*PAGE_BLOCKS);         // the same blocks on the other floors
// Makes the blocks around you and around every companion that gathers somewhere else, and forgets the rest.
// Upper floors only where a building is, and the pages of a bunker only above it.
const BUNKERS_AT=(i,j)=>{ const out=[0]; for (const h of housesBy.get(i+","+j)||NOTHING) for (const f of h.plan.floors) if (f.level && !out.includes(f.level*PAGE_BLOCKS)) out.push(f.level*PAGE_BLOCKS); for (const p of BUNKER_PAGES) if (standing.has((i+p)+","+j)) out.push(p); return out; };
function growLand(x=flatX(game.hero.x),z=game.hero.z,wide=3) {
  const a=Math.floor(x/2/BLOCK),b=Math.floor(z/2/BLOCK), crews=new Set();
  for (const c of game.crew) if (c.order==="Gather" && c.job?.area && !["farm","mend"].includes(c.job.resource)) crews.add(Math.floor(flatX(c.job.area.x)/2/BLOCK)+","+Math.floor(c.job.area.z/2/BLOCK));
  const at=a+","+b+";"+[...crews].join(";");
  if (land.game!==game) { planHouses(); Object.assign(land,{game,blocks:new Map(),at:""}); game.nodes=new Map(); }
  if (land.at===at) return;
  land.at=at;
  for (let i=a-wide;i<=a+wide;i++) for (let j=b-wide;j<=b+wide;j++)
    for (const page of BUNKERS_AT(i,j)) if (!land.blocks.has((i+page)+","+j)) land.blocks.set((i+page)+","+j,growBlock(i+page,j));
  const wanted=new Set();
  for (const spot of crews) { const [i,j]=spot.split(",").map(Number); for (let p=i-1;p<=i+1;p++) for (let q=j-1;q<=j+1;q++) { const key=p+","+q; wanted.add(key); if (!land.blocks.has(key)) land.blocks.set(key,growBlock(p,q)); } }
  for (const [key,list] of land.blocks) {
    if (wanted.has(key)) continue;
    const [i,j]=key.split(",").map(Number);
    if (Math.max(Math.abs(i-a-PAGE_BLOCKS*Math.round((i-a)/PAGE_BLOCKS)),Math.abs(j-b))<=wide+1) continue;
    for (const node of list) if (game.nodes.get(node.cx+","+node.cz)===node) game.nodes.delete(node.cx+","+node.cz);
    land.blocks.delete(key);
  }
}
function takeNode(node,day=game.day+(SETTINGS.regrow[node.kind]||SETTINGS.regrowDays)) {
  if (node.kind==="tree" && depositAt(node.x,node.z)?.wood) day=Math.min(day,game.day+1);
  node.returnDay=day;
  game.taken.set(node.cx+","+node.cz,day);
}
function regrow() {                      // each dawn; never through a floor or a wall
  for (const [key,day] of game.taken) {
    if (day>game.day) continue;
    const [cx,cz]=key.split(",").map(Number);
    if (topPiece(cx,cz) || occupied(cx,cz)) continue;
    game.taken.delete(key);
    const node=game.nodes.get(key);
    if (node) delete node.returnDay;
  }
}

// ---------- Weather ----------

// Four spells of weather a day, always the same for the same world number. The first day is clear.
const WEATHER=[["clear",.5],["cloudy",.72],["rain",.86],["fog",.95],["storm",1]];
function weatherKind(day,part) {
  if (day<2) return "clear";
  const roll=luck(day*4+part,77,5);
  return WEATHER.find(([,to])=>roll<to)[0];
}
function weatherNow() {
  const at=(game.phase==="day"?game.elapsed/dayLong()*3:3+game.elapsed/nightLong()), kind=weatherKind(game.day,Math.min(3,Math.floor(at)));
  return { kind, rain:kind==="storm"?1:kind==="rain"?.6:0, cloud:{clear:0,cloudy:.75,rain:.85,fog:.5,storm:1}[kind], fog:kind==="fog"?1:0, storm:kind==="storm"?1:0 };
}

// ---------- Walls ----------

// What stands in the open and blocks the way, sorted by squares of 16 metres.
const blocksBy=new Map();
function blocksNear(x,z) {
  if (!blocksBy.size) for (const place of [...PLACE_LIST,{blocks:depositBlocks()}]) for (const block of place.blocks) {
    const [a,b,w,d]=block;
    for (let i=Math.floor((a-w-1.5)/16);i<=Math.floor((a+w+1.5)/16);i++) for (let j=Math.floor((b-d-1.5)/16);j<=Math.floor((b+d+1.5)/16);j++) { const key=(i+512)*1024+j+512; if (!blocksBy.has(key)) blocksBy.set(key,[]); blocksBy.get(key).push(block); }
  }
  return blocksBy.get((Math.floor(x/16)+512)*1024+Math.floor(z/16)+512)||NOTHING;
}
// Shared by the hero and the infected. Buildings with rooms are in floors.js.
function siteWall(x,z,radius=0) {
  if (isUnder(x)) return !!bunkerWall(bunkerAt(x),x,z,radius);
  const home=game && nearHome(flatX(x),z) && homeHouse();
  if (home && Math.abs(flatX(x))<4+radius && Math.abs(z+2)<6+radius && houseWall(home,x,z,radius*.8)) return true;
  for (const site of sitesNear(flatX(x),z)) {
    if (site.house) { if (inBox(site.house,flatX(x),z,1+radius) && houseWall(site.house,x,z,radius*.8)) return true; continue; }
    const [,kind,sx,sz]=site, a=Math.abs(x-sx), b=z-sz;
    if (SITE_BLOCKS[kind]?.some(([i,j,w,d])=>Math.abs(x-sx-i)<w+radius*.6 && Math.abs(b-j)<d+radius*.6)) return true;
    if (kind==="camp" || a>4.1+radius || Math.abs(b)>3.2+radius) continue;
    if (a+radius>3.75 || b-radius< -2.85 || (b+radius>2.85 && a+radius>1.55)) return true;
  }
  if (levelOf(x)) return !siteInside(x,z);
  if (tooDeep(x,z,radius) || carAt(x,z,radius)) return true;
  for (const [bx,bz,wide,deep] of meetBlocks()) if (Math.abs(x-bx)<wide+radius && Math.abs(z-bz)<deep+radius) return true;      // a camp nobody came back to
  for (const [bx,bz,wide,deep] of blocksNear(x,z)) if (Math.abs(x-bx)<wide+radius && Math.abs(z-bz)<deep+radius) return true;      // wrecks, silos and the like
  return false;
}
function homeInterior(x,z) {
  return Math.abs(x)<3 && z<3 && z> -7;
}
// What stands in your cabin: the bed, the radio's table, the trunk, and the side table until the stairs take its place.
// Middle, half as wide, half as deep.
const HOME_BLOCKS=[[-1.69,-4.94,.84,1.5],[1.78,-6.18,.73,.36],[1.78,-4.35,.62,.45],[-2.2,.55,.48,.75],
  [2.3,1.98,.38,.42],[-2.25,2.02,.42,.38],[-2.48,-2,.2,.46,-1],[2.4,-2.2,.26,.5,1]];       // the iron stove, the armchair, and two things that make way when you build on their square
// The stairs of the big cabin need the room by the door. square: 1 or -1, where one of your own pieces can stand.
const homeBlockStands=i=>!((i===3 || i===5) && game.houseLevel===3) && !(HOME_BLOCKS[i][4] && game.pieces.has(HOME_BLOCKS[i][4]+",-1"));
const homeFurniture=(x,z,r)=>HOME_BLOCKS.some(([a,b,w,d],i)=>Math.abs(x-a)<w+r && Math.abs(z-b)<d+r && homeBlockStands(i));
// Furniture and fireplaces out in the places without rooms, measured from their middle.
const SITE_BLOCKS={ camp:[[1.7,1,.6,.6],[.1,-4.1,.35,.35],[4,2.1,.7,.35]] };
function homeWall(x,z,radius) {
  if (Math.abs(x)>3+radius || z>3+radius || z< -7-radius) return false;
  return homeFurniture(x,z,radius*.6) || Math.abs(x)+radius>2.72 || z-radius< -6.72 ||
    (z+radius>2.7 && (!game.doorOpen || Math.abs(x)+Math.min(radius,.34)>DOOR_HALF));
}
// Only resource nodes have a footprint. Scattered ground cover stays passable.
function solidNode(x,z,size) {
  const n=game.nodes.get(toCell(x)+","+toCell(z));
  if(!n || n.returnDay || !NODE_RADIUS[n.kind]) return null;
  return (x-n.x)**2+(z-n.z)**2 < (NODE_RADIUS[n.kind]+size)**2 ? n : null;
}
function walkBlocked(x,z,size) {
  if(solidNode(x,z,size)) return true;
  if (homeWall(x,z,size) || siteWall(x,z,size)) return true;
  for (const a of [x-size,x+size]) for (const b of [z-size,z+size]) {
    const piece=pieceAt(toCell(a),toCell(b));
    if (piece && touches(piece,x,z,size)) return true;
  }
  return !!edgeHit(x,z,size);
}

// ---------- What is in reach ----------

function homeAction() {
  const {x,z}=game.hero;
  if (homeUpstairs(x,z)) return z< -2.9?{kind:"bed"}:undefined;
  if (homeInterior(x,z) && Math.hypot(x-RADIO[0],z-RADIO[1])<1.5) return {kind:"radio",x:RADIO[0],z:RADIO[1]};
  if (Math.abs(x)<1.55 && Math.abs(z-3)<1.85) return {kind:"entry",open:game.doorOpen};
  if (homeInterior(x,z) && z< -1.6) return x>0?{kind:"locker",slots:game.chest.slots}:{kind:"bed"};
}
function localAction() {
  const {x,z}=game.hero;
  if (game.hero.drives) return carAction();
  const drop=game.drops.find(d=>Math.hypot(x-d.x,z-d.z)<1.65);
  if (drop) return drop;
  const only=findNear() || bunkerAction();
  if (only) return only;
  const post=callowAction();
  if (post) return post;
  const page=pageInReach();
  if (page) return page;
  const somebody=folkInReach();
  if (somebody) return somebody;
  const car=carAction();
  if (car) return car;
  const item=nearby() || shoreHere();
  const door=doorAction();
  if (door && (!item || !door.open || Math.hypot(x-item.x,z-item.z)>Math.hypot(x-door.x,z-door.z))) return door;
  const home=homeAction();
  if (home && (!item || (home.kind!=="entry" && z< -3.2) || Math.hypot(x-item.x,z-item.z)>2.6)) return home;
  return item || home;
}

// ---------- The infected that live out there ----------

function explore(dt) {
  const h=game.hero;
  game.placeWait=(game.placeWait||0)-dt;
  if (game.placeWait<=0) { game.placeWait=.3; visitPlaces(); homeWarning(); wakeWarden(); game.cages=[...game.pieces.values()].filter(p=>p.kind==="cage"); }
  if (game.phase!=="day" || levelOf(h.x) || Math.hypot(h.x,h.z)<21 || fromBase(h.x,h.z)<21) return;
  game.scoutDelay=(game.scoutDelay||0)-dt;
  if (game.scoutDelay>0) return;
  game.scoutDelay=.25;
  sitesAround(h.x,h.z,11).forEach(({0:name,2:sx,3:sz,4:risk,5:place,pad=6})=>{
    if (place || game.visited[name]===game.day || Math.hypot(sx-h.x,sz-h.z)>pad+11) return;
    game.visited[name]=game.day;
    for (let i=0;i<risk;i++) {
      const x=sx-6+i*4,z=sz+pad;
      if (walkBlocked(x,z,.5) || Math.hypot(x-h.x,z-h.z)<5) continue;
      addZombie(i>=2?"runner":"walker",x,z,{roam:true,originX:x,originZ:z,idle:random()*3,rising:.6});
    }
  });
  game.zombies=game.zombies.filter(z=>!z.roam || z.place || Math.hypot(z.x-h.x,z.z-h.z)<48);
}

function wander(z,dt) {
  z.idle-=dt;
  if (z.idle<=0) {
    z.idle=2+random()*4;
    z.angle=Math.hypot(z.originX-z.x,z.originZ-z.z)>6 ?
      Math.atan2(z.originX-z.x,z.originZ-z.z) : random()*Math.PI*2;
  }
  if (z.idle<1.6) return;
  if (z.drawn>0) z.drawn-=dt;             // somebody fired a gun: they come to see (guns.js)
  const fast=z.drawn>0?2*dt:dt, x=z.x+Math.sin(z.angle)*fast,zNext=z.z+Math.cos(z.angle)*fast;
  if (!solidAt(x,zNext,.5) && !siteWall(x,zNext,.3)) { z.x=x; z.z=zNext; }
  else z.idle=0;
}

function clearNode(actor) {
  for(const [a,b] of SIDE_CELLS) {
    const x=actor.x+a,z=actor.z+b;
    if(!walkBlocked(x,z,.5)) { actor.x=x; actor.z=z; return; }
  }
}
