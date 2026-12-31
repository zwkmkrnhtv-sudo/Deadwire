// Where you live. It starts at the cabin. Later a radio station you built can take its place: hordes go
// there, you wake up there, and the radio works there. The old place stays as it is.
// It also has claiming: an old building becomes yours and you can put your things inside.

const CABIN={x:0,z:3,name:"Home"};
const basePost=()=>game.base?game.pieces.get(game.base):null;
// The middle of your headquarters: the spot the horde walks to.
function baseSpot() { const p=basePost(); return p?{x:p.x,z:p.z}:{x:0,z:0}; }
const baseHouse=()=>{ const p=basePost(); return p?siteInside(p.x,p.z):null; };
const baseName=()=>!game.base?"cabin":baseHouse()?.name.toLowerCase() || "base";
// "Home" on the map and in the goals moves along.
const HOME={ get x() { return baseSpot().x; }, get z() { const {z}=baseSpot(); return game.base?z:3; }, name:"Home" };
const fromBase=(x,z)=>{ const b=baseSpot(); return Math.hypot(flatX(x)-b.x,z-b.z); };
const baseHp=()=>{ const p=basePost(); return p?p.hp/p.maxHp:game.houseHp/houseMost(); };
const nearPost=(x,z,far=3.2)=>[...game.pieces.values()].find(p=>p.kind==="radioPost" && Math.hypot(p.x-x,p.z-z)<far && sameRoom(p,{x,z}));
const atRadio=()=>homeInterior(game.hero.x,game.hero.z) || !!nearPost(game.hero.x,game.hero.z);

// ---------- Moving ----------

// Why this can't become your headquarters right now, in a few words. Empty when it can.
function whyNotMove(post) {
  if (post && game.base===post.cx+","+post.cz || !post && !game.base) return "You live here";
  if (post && !knows("Relocation")) return "Learn "+TECHS.Relocation.name.toLowerCase()+" first";
  if (!game.radio.fixed) return "Fix the cabin's radio first";
  if (game.phase==="night" && hordeDay()) return "Not while a horde is out there";
  if (post && post.hp<post.maxHp*.5) return "Repair it first";
  if (!post && game.houseHp<houseMost()*.25) return "Repair the cabin first";
  return "";
}
function moveBase(post) {
  if (whyNotMove(post)) return false;
  game.base=post?post.cx+","+post.cz:"";
  if (post) game.visitedBases=(game.visitedBases||0)+1;
  happened("moved",post?post.x:0,post?post.z:3,baseName());
  return true;
}
// The horde broke in. The station isn't gone: you patch it up in the morning.
function baseFell() {
  if (!game.base) return game.houseHp<=0;
  if (game.houseHp<=0) game.houseHp=1;   // the empty cabin can't be lost while you live elsewhere
  const post=basePost();
  if (!post) { game.base=""; return false; }
  return post.hp<=0;
}
function patchBase() {
  const post=basePost();
  if (post) post.hp=post.maxHp*.2; else game.houseHp=houseMost()*.2;
  const {x,z}=baseSpot();
  Object.assign(game.hero,{ x:post?x+1.6:0, z:post?z:4, hp:50, resting:0, tower:null });
  stepClear(game.hero);
}

// ---------- Claiming a building ----------

const CLAIM={ cost:{plank:20,nails:20,sheet:2}, tools:["mallet"], tech:"Settling" };
const claimCost=()=>scaled(CLAIM.cost,game.rules.buildCost);
const infectedIn=house=>game.zombies.filter(z=>z.hp>0 && siteInside(z.x,z.z)===house).length;
const buildingHere=()=>{ const h=siteInside(game.hero.x,game.hero.z); return h && !h.home?h:null; };
function whyNotClaim(house) {
  if (!house) return "Go inside a building";
  if (claimed(house)) return "It's yours";
  if (PROTECTED.has(house.plan.kind)) return "Nobody can live here";
  if (!knows(CLAIM.tech)) return "Learn "+TECHS[CLAIM.tech].name.toLowerCase()+" first";
  if (infectedIn(house)) return "Clear every floor first";
  return !affordable(claimCost())?"Need more":missingTool(CLAIM.tools)?needTool(CLAIM.tools):"";
}
function claimHouse(house=buildingHere()) {
  if (whyNotClaim(house) || !pay(claimCost())) return false;
  useTools(CLAIM.tools);
  game.homes[house.name]={name:house.name,day:game.day,reach:0,dressed:true};
  planHouse(house);
  happened("claimed",game.hero.x,game.hero.z,house.name);
  return true;
}
// Can something stand on this square inside a building? Doorways, stairs and the furniture that is there stay free.
function whyNotRoom(spec,house,cx,cz) {
  if (!claimed(house)) return "Claim this building first";
  if (spec.trap || spec.edge || spec.layer==="roof" || spec.layer==="base" || [...JOINS].some(k=>SETTINGS.pieces[k]===spec) || spec.climbs || spec.crop) return "Not indoors";
  const x=cx*2, z=cz*2, level=levelOf(x), floor=floorOf(house,level), [i,j]=houseCell(house,x,z);
  if (!floor?.room(i,j)) return "No floor here";
  const stairs=[floor.hole,floor.plan.stairs && house.plan.stairs.find(s=>s.level===level)].filter(Boolean);
  if (stairs.some(s=>[0,1,-1,2].some(k=>i===s.i+s.a*k && j===s.j+s.b*k))) return "Keep the stairs free";
  if (spec.layer) return "";
  if (house.plan.doors.some(d=>{ const [a,b]=SIDE_WAY[d.side], di=(d.x-a)/2, dj=(d.z-b)/2; return d.level===level && (di===i && dj===j || di+a===i && dj+b===j); })) return "Keep the doorway free";
  if (floor.blocks.some(([a,b,w,d])=>Math.abs(a-i*2)<w+.7 && Math.abs(b-j*2)<d+.7)) return "Furniture in the way";
  return "";
}
