// What each room in a building is: its name, the door it gets, and what lies around in it.
// The letters are the ones on the floor plans in blueprints.js.

// door: a design from doorlook.js. first: when two rooms share a door, the higher one says how it looks.
// loot: a list of its own in PLACE_LOOT, otherwise the building's.
const ROOMS={
  kitchen:{ name:"Kitchen", door:"swing", first:7, loot:"kitchen" },
  bath:{ name:"Bathroom", door:"bath", first:9, loot:"bathroom" },
  bedroom:{ name:"Bedroom", door:"panel", first:6, loot:"bedroom" },
  living:{ name:"Living room", door:"glazed", first:3, loot:"living" },
  added:{ name:"New room", door:"plank", first:2 },
  hall:{ name:"Hall", door:"plain", first:0 },
  stairs:{ name:"Stairs", door:"plain", first:1 },
  office:{ name:"Office", door:"office", first:5, loot:"office" },
  barn:{ name:"Barn", door:"plank", first:2 },
  shop:{ name:"Shop", door:"glazed", first:2 },
  dining:{ name:"Dining room", door:"glazed", first:2 },
  store:{ name:"Storeroom", door:"plank", first:6, loot:"storeroom" },
  ward:{ name:"Ward", door:"ward", first:5 },
  waiting:{ name:"Waiting room", door:"glazed", first:1 },
  cell:{ name:"Cell", door:"bars", first:9 },
  lockers:{ name:"Locker room", door:"metal", first:6, loot:"lockerroom" },
  class:{ name:"Classroom", door:"office", first:5, loot:"classroom" },
  slip:{ name:"Boat hall", door:"plank", first:3 },
  garage:{ name:"Garage", door:"metal", first:4 },
  works:{ name:"Work floor", door:"metal", first:3 },
  lab:{ name:"Lab", door:"lab", first:8 },
  chapel:{ name:"Nave", door:"plank", first:2 },
  vestry:{ name:"Vestry", door:"plank", first:5 },
  briefing:{ name:"Briefing room", door:"office", first:5, loot:"office" },
  armory:{ name:"Armory", door:"lab", first:9 },
  bunks:{ name:"Dormitory", door:"metal", first:5, loot:"lockerroom" },
  guard:{ name:"Guard room", door:"metal", first:4, loot:"lockerroom" },
  signals:{ name:"Signal room", door:"metal", first:6 },
};
// One line for each floor, from the lowest up: letter:room.
const ROOM_PLANS={
  clinic:["W:ward T:bath E:ward H:hall R:waiting","A:store B:store C:ward H:hall O:office"],
  police:["C:cell D:store G:hall E:lockers","O:office L:lockers S:store H:hall R:waiting I:office","A:office B:store C:lockers H:hall D:office F:bedroom"],
  grocer:["K:store O:office S:shop"],
  diner:["K:kitchen T:bath D:dining"],
  apartments:["A:kitchen S:stairs B:bedroom H:hall C:bedroom D:living","A:bedroom S:stairs B:kitchen H:hall C:bath D:bedroom","A:living B:bedroom H:hall C:bath D:bedroom"],
  radioshop:["W:store S:shop F:shop","L:works B:bedroom A:works"],
  workshop:["T:bath O:office P:store G:garage"],
  church:["S:vestry A:chapel V:vestry N:chapel T:chapel"],
  familyhouse:["B:bath H:stairs K:kitchen L:living","T:bath H:hall C:bedroom A:bedroom"],
  cabin:["B:bedroom L:living K:kitchen"],
  store:["K:store O:office S:shop"],
  barnhall:["W:barn T:store"],
  garage:["G:garage O:office"],
  warehouse:["O:office W:works","A:office"],
  relayVault:["A:lab B:lab H:hall C:ward D:lab","R:office L:lab H:hall S:store W:works"],
  lab:["A:lab S:store B:lab H:hall C:office L:waiting D:ward"],
  bungalow:["B:bedroom T:bath K:kitchen H:hall C:bedroom L:living"],
  townhouse:["K:kitchen H:stairs L:living","A:bedroom H:hall B:bedroom T:bath"],
  school:["A:class B:class C:class O:office H:hall D:dining K:kitchen T:bath"],
  motel:["E:bath F:bath G:bath I:bath A:bedroom B:bedroom C:bedroom D:bedroom O:office"],
  factory:["O:office W:works","A:office"],
  sciencehall:["L:lab S:store M:lab H:hall C:ward R:waiting D:lockers","O:office A:lab B:lab H:hall P:office Q:lab"],
  ranger:["L:living H:stairs K:kitchen","R:office B:bedroom H:hall A:bedroom"],
  boathouse:["W:slip O:office"],
  command:["L:briefing S:store M:office H:hall C:ward R:waiting D:lockers","O:office A:store B:signals H:hall P:bunks Q:bunks"],
  armory:["V:armory B:armory G:guard"],
  barracks:["B:bunks T:bath L:lockers"],
  bunkhouse:["B:bedroom T:bath L:lockers"],
  cabin2:["*:living"], cabin3:["*:living","*:bedroom"],
};
const roomPlans={};
function roomTypes(kind,floor) {
  const key=kind+floor;
  if (roomPlans[key]) return roomPlans[key];
  const line=(ROOM_PLANS[baseKind(kind)]||ROOM_PLANS[{oldhouse:"familyhouse",hillhouse:"familyhouse",farmstead:"familyhouse"}[baseKind(kind)]]||[])[floor]||"";
  return roomPlans[key]=Object.fromEntries(line.split(" ").filter(Boolean).map(t=>t.split(":")));
}
// The room at a square of a building, or null.
function roomAt(house,level,i,j) {
  const letter=floorOf(house,level)?.room(i,j);
  if (letter==="+") return ROOMS.added;
  const types=roomTypes(house.plan.kind,level-house.plan.low);
  return letter?ROOMS[types[letter]||types["*"]]||ROOMS.hall:null;
}
function roomHere(x,z) {
  const house=siteInside(x,z);
  return house && !house.home?roomAt(house,levelOf(x),...houseCell(house,x,z)):null;
}
// Which design a door inside a building has: the room that says more about itself decides.
function doorStyle(house,door) {
  const [a,b]=SIDE_WAY[door.side], i=(door.x-a)/2, j=(door.z-b)/2, sides=[roomAt(house,door.level,i,j),roomAt(house,door.level,i+a,j+b)].filter(Boolean);
  const style=sides.sort((p,q)=>q.first-p.first)[0]?.door||"plain";
  return style==="swing" && LOOT_PLACE[baseKind(house.plan.kind)]==="house"?"glazed":style;      // the steel one is for the diner
}
