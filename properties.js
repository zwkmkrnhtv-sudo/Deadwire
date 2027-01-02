// Land and buildings that are yours. Everything about one property stands in game.homes under its id:
//   a building: its name on the map, like "Blue house". Open land: "post:12,-30", after the post you put there.
//   { name, day, reach, half } : what you call it, since when, how often you made it bigger. The cabin's land is always yours.
// Later versions keep what you changed in a building in the same place.

const PROPERTY_KINDS={ cabin:"Cabin", familyhouse:"Family house", oldhouse:"Family house", hillhouse:"Family house", farmstead:"Farmhouse", barnhall:"Barn", apartments:"Apartment building", grocer:"Shop", store:"Shop", diner:"Diner", radioshop:"Shop with a flat",
  workshop:"Workshop", garage:"Garage", warehouse:"Warehouse", clinic:"Clinic", police:"Police station", church:"Church", lab:"Laboratory",
  bungalow:"Bungalow", townhouse:"Terraced house", school:"School", motel:"Motel", factory:"Factory", sciencehall:"Research hall", ranger:"Ranger station", boathouse:"Boathouse", bunkhouse:"Bunkhouse" };
const PROTECTED=new Set(["relayVault"]);          // the story needs these as they are

// What each part of the heartland is good for. Beyond it the countries in atlas.js say it themselves. The first one that fits counts. No type: nobody can settle there.
const REGIONS=[
  { name:"Military ground", at:(x,z)=>["nine","four","thirty"].some(p=>outside(PLACES[p],x,z)<8) || Math.hypot(x+118,z-112)<18 },
  { name:"Millbrook", type:"Residential neighborhood", good:"Rooms and furniture are there already, and the whole town to search is next door.", at:(x,z)=>outside(PLACES.town,x,z)<10 },
  { name:"Hollow Fields", type:"Farmland", good:"Open, flat land for crops and animals.", at:(x,z)=>outside(PLACES.farm,x,z)<30 || x<-130 },
  { name:"Freight Yards", type:"Industrial district", good:"Big halls with room for machines.", at:(x,z)=>Math.hypot(x+86,z-68)<46 || Math.hypot(x-112,z-76)<46 },
  { name:"North Ridge", type:"Forest", good:"Quiet, and wood grows at your door.", at:(x,z)=>z<-40 },
  { name:"Pinewood", type:"Forest", good:"Quiet, and wood grows at your door.", at:(x,z)=>x<-22 },
  { name:"Quarry Hills", type:"Rural settlement", good:"Stone and ore close by, and the road to Millbrook.", at:(x,z)=>x>38 },
  { name:"Low Fields", type:"Open countryside", good:"Room to build whatever you like.", at:()=>true },
];
const townRegions={};
function regionAt(x,z) {
  x=flatX(x);
  if (inHeart(x,z)) return REGIONS.find(r=>r.at(x,z));
  const here=countryAt(x,z).here, place=PLACES[placeAt(x,z,10)];
  if (!place) return here;
  if (place.camp) return townRegions[place.name]||={name:place.name,good:PEOPLES[place.camp].about};      // somebody lives here already
  const type=place.ground==="farm"?"Farmland":place.ground==="base"?"Industrial district":"Residential neighborhood", name=place.town||place.name;
  return townRegions[name]||={name,type,good:here.good};
}

// ---------- How far your land reaches ----------

const LAND={ cabin:46, town:8, country:14, post:15, step:7, steps:3 };
const houseOf=id=>houseNamed.get(id);
const landSeen=new Map();
// The land that belongs to a property: from, to in both directions. Next to other buildings it ends before their wall.
function landOf(id,reach=game.homes[id]?.reach||0) {
  if (!id) return {x0:-LAND.cabin,x1:LAND.cabin,z0:-LAND.cabin,z1:LAND.cabin};
  const own=game.homes[id], house=houseOf(id), key=id+":"+reach+":"+(own?.half||"");
  if (landSeen.has(key)) return landSeen.get(key);
  const more=(house?regionAt(house.x,house.z).type==="Residential neighborhood"?LAND.town:LAND.country:own.half||LAND.post)+reach*LAND.step, edge=SETTINGS.gridHalf*2+1;
  const box=house?{x0:house.ox-1,x1:house.ox+house.wide*2-1,z0:house.oz-1,z1:house.oz+house.deep*2-1}:{x0:own.x,x1:own.x,z0:own.z,z1:own.z}, land={x0:box.x0-more,x1:box.x1+more,z0:box.z0-more,z1:box.z1+more};
  for (const h of own?.half?[]:HOUSES) {
    if (h===house) continue;
    const a={x0:h.ox-3,x1:h.ox+h.wide*2+1,z0:h.oz-3,z1:h.oz+h.deep*2+1};
    if (a.x1<=land.x0 || a.x0>=land.x1 || a.z1<=land.z0 || a.z0>=land.z1) continue;
    // Cut off the side where the least is lost.
    const cuts=[["x0",a.x1,box.x0],["x1",a.x0,box.x1],["z0",a.z1,box.z0],["z1",a.z0,box.z1]].filter(([side,to,mine])=>side[1]==="0"?to<=mine:to>=mine).sort((p,q)=>Math.abs(p[1]-land[p[0]])-Math.abs(q[1]-land[q[0]]));
    if (cuts.length) land[cuts[0][0]]=cuts[0][1];
  }
  for (const k in land) land[k]=Math.max(-edge,Math.min(edge,k[1]==="0"?Math.ceil(land[k]/2)*2-1:Math.floor(land[k]/2)*2+1));
  if (landSeen.size>200) landSeen.clear();
  landSeen.set(key,land);
  return land;
}
const inLand=(land,x,z)=>x>=land.x0 && x<=land.x1 && z>=land.z0 && z<=land.z1;
const landSize=land=>Math.round((land.x1-land.x0)*(land.z1-land.z0));
// Whose land is this? The id of your property, "" for the cabin's, or null when it isn't yours.
function ownLandAt(x,z) {
  if (isUnder(x)) { const s=levelOf(x)===SHELTER_PAGE && game.shelter; if (!s) return null; x=s.cx*2; z=s.cz*2; }      // a shelter belongs to the land above it
  x=flatX(x);
  for (const id in game.homes) if (inLand(landOf(id),x,z)) return id;
  return inLand(landOf(""),x,z)?"":null;
}
// Your nearest land, for showing where it ends.
function landNear(x,z,far=40) {
  let best=null, least=far;
  for (const id of ["",...Object.keys(game.homes)]) { const l=landOf(id), d=Math.hypot(Math.max(l.x0-x,0,x-l.x1),Math.max(l.z0-z,0,z-l.z1)); if (d<least || d===least && id) { least=d; best=id; } }
  return best;
}
// What you may put up anywhere: a camp for a night, and what keeps you alive.
const ANYWHERE=new Set(["campfire","locker","claimPost","powerPole"]);
const needsLand=kind=>{ const s=SETTINGS.pieces[kind]; return !s.trap && !JOINS.has(kind) && !ANYWHERE.has(kind); };
function whyNotLand(kind,cx,cz) {
  const x=flatX(cx*2), z=cz*2;
  if (kind==="outpostMast") return whyNotOutpost(x,z);
  if (HATCHES.has(kind)) return whyNotHatch(x,z);
  if (kind==="claimPost") return !regionAt(x,z).type?"Nobody can settle here":ownLandAt(x,z)!==null?"Already your land":"";
  return needsLand(kind) && ownLandAt(x,z)===null?"Not your land":"";
}

// ---------- Your properties ----------

const claimed=house=>!!house && (house.home || house.name in game.homes);
const homeName=id=>id?game.homes[id]?.name||id:"Your cabin";
const kindOfHome=id=>{ if (!id) return "Cabin"; const h=houseOf(id); return h?PROPERTY_KINDS[baseKind(h.plan.kind)]||"Building":"Open land"; };
function addPost(piece) {                // a boundary post makes the land around it yours
  const id="post:"+piece.cx+","+piece.cz, n=Object.keys(game.homes).filter(k=>k.startsWith("post:")).length+1;
  game.homes[id]={x:piece.x,z:piece.z,name:"Camp "+n,day:game.day,reach:0};
}
// Up to 0.21 you could build anywhere. Whatever stands outside gets land of its own, so nothing is lost.
function adoptLand() {
  for (const p of [...game.pieces.values(),...game.edges.values(),...game.layers.values()]) {
    if (levelOf(p.x) || !SETTINGS.pieces[p.kind] || !needsLand(p.kind) && p.kind!=="radioPost" || ownLandAt(p.x,p.z)!==null || siteInside(p.x,p.z)) continue;
    const id="post:"+p.cx+","+p.cz, n=Object.keys(game.homes).filter(k=>k.startsWith("post:")).length+1;
    game.homes[id]={x:Math.round(p.x),z:Math.round(p.z),name:"Camp "+n,day:game.day,reach:0};
  }
}

// Making a property bigger, up to three times. A claimed building and open land work the same.
const MORE_LAND=[{plank:15,nails:15,rope:1},{plank:30,nails:30,bolts:8},{plank:50,nails:40,steel:4}];
const moreLandCost=id=>MORE_LAND[game.homes[id]?.reach]?scaled(MORE_LAND[game.homes[id].reach],game.rules.buildCost):null;
function whyNotMoreLand(id) {
  const cost=moreLandCost(id), now=landOf(id), next=cost && landOf(id,game.homes[id].reach+1);
  if (!knows("Expansion")) return "Learn "+TECHS.Expansion.name.toLowerCase()+" first";
  if (!cost) return "As big as it gets";
  if (landSize(next)<=landSize(now)) return "No free land around it";
  return !affordable(cost)?"Need more":missingTool(CLAIM.tools)?needTool(CLAIM.tools):"";
}
function growProperty(id) {
  if (whyNotMoreLand(id) || !pay(moreLandCost(id))) return false;
  useTools(CLAIM.tools);
  game.homes[id].reach++;
  game.builds++;
  happened("build",game.hero.x,game.hero.z);
  return true;
}

// ---------- Looking at a building ----------

// How much of a building is still whole. The same parts are broken in every world.
const partRoll=(house,key)=>{ let h=2166136261; for (const c of house.name+key) h=Math.imul(h^c.charCodeAt(0),16777619); h^=h>>>13; return ((h>>>0)%1000)/1000; };
const WORN=.3;
const partId=(level,key)=>level+":"+key;
const isWorn=(house,level,key)=>!house.home && partRoll(house,partId(level,key))<WORN;
function conditionOf(house) {
  let all=0, bad=0;
  for (const f of house.plan.floors) for (const [key,e] of f.edges) if (e.type==="wall") { all++; if (isWorn(house,f.level,key) && !e.fixed) bad++; }
  return Math.round(100-bad/Math.max(1,all)*100);
}
function roomsOf(house) {                // [name, how many], the way the plan has them
  const count={};
  for (const f of house.plan.floors) for (const letter of new Set(f.squares.map(s=>s[2]))) {
    const [i,j]=f.squares.find(s=>s[2]===letter), room=roomAt(house,f.level,i,j);
    if (room && room!==ROOMS.stairs) count[room.name]=(count[room.name]||0)+1;
  }
  return Object.entries(count);
}
function aboutHouse(house) {
  const region=regionAt(house.x,house.z), land=landOf(house.name);
  return { name:homeName(house.name) , kind:kindOfHome(house.name), region, land, size:landSize(land), floors:house.plan.floors.length, cellar:house.plan.low<0, rooms:roomsOf(house), condition:conditionOf(house),
    needs:[["Found it",true],["Every floor clear",!infectedIn(house)],["Learned "+TECHS[CLAIM.tech].name.toLowerCase(),knows(CLAIM.tech)],["The material",affordable(claimCost()) && !missingTool(CLAIM.tools)]] };
}
