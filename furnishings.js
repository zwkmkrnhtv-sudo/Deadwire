// Furniture for each room of a home, and what a finished room gives you.
// The models are the ones that stand in the old buildings (furniture.js). foot: half as wide, half as deep,
// and how far it stands back from the middle of its square, so its back is at the wall.

const against=(w,d)=>[w,d,.85-d];
Object.assign(SETTINGS.pieces,{
  // Kitchen
  stove:{ name:"Kitchen stove", cat:"Furniture", about:"Cook indoors, without smoke.", cost:{sheet:3,tube:2,fuse:1,cable:1}, tools:["wrench"], hp:140, foot:against(.36,.34), station:true, actsAs:"campfire", indoors:true },
  fridge:{ name:"Fridge", cat:"Furniture", about:"Room for a lot of food. Cooking nearby uses what's inside.", cost:{sheet:3,motor:1,plastic:3,cable:1}, tools:["driver"], hp:150, foot:against(.9,.34), slots:16, indoors:true },
  basin:{ name:"Sink", cat:"Furniture", about:"Clean water for a kitchen or a bathroom.", cost:{tube:2,sheet:1,plastic:1,filter:1}, tools:["wrench"], hp:90, foot:against(.35,.27), indoors:true },
  // Bathroom
  tub:{ name:"Bathtub", cat:"Furniture", about:"Wash the road off.", cost:{block:4,tube:2,cleaner:1,glue:1}, tools:["wrench"], hp:160, foot:against(.75,.36), indoors:true },
  medchest:{ name:"Medicine cabinet", cat:"Furniture", about:"Ten slots for bandages and kits. You heal faster next to it.", cost:{sheet:2,glass:1,cleaner:2,bandage:2}, tools:["driver"], hp:90, foot:against(.45,.25), slots:10, indoors:true },
  // Bedroom
  closet:{ name:"Wardrobe", cat:"Furniture", about:"Sixteen slots, made for clothes.", cost:{plank:6,nails:8,cloth:2,glue:1}, tools:["mallet"], hp:110, foot:against(.6,.32), slots:16, indoors:true },
  floorlamp:{ name:"Floor lamp", cat:"Furniture", about:"Warm light for one room. It has its own batteries.", cost:{lightbulb:1,cell:1,cable:1,cloth:1}, tools:["driver"], hp:50, foot:against(.2,.2), light:1.55, indoors:true },
  // Living room
  sofa:{ name:"Sofa", cat:"Furniture", about:"Soft, mostly.", cost:{plank:4,nails:6,cloth:5,hide:2}, tools:["mallet"], hp:90, foot:against(.85,.4), indoors:true },
  bookcase:{ name:"Bookcase", cat:"Furniture", about:"Manuals and old novels.", cost:{plank:6,nails:6,papers:1}, tools:["mallet"], hp:90, foot:against(.6,.2), slots:8, indoors:true },
  televisor:{ name:"Television", cat:"Furniture", about:"Static, and sometimes something else.", cost:{circuit:1,glass:1,plastic:2,cable:2,tape:1}, tools:["driver"], hp:60, foot:against(.55,.26), indoors:true },
  potted:{ name:"House plant", cat:"Furniture", about:"Something green that isn't trying to eat you.", cost:{seed:2,fertilizer:1,block:1}, hp:30, foot:against(.22,.22), indoors:true },
  // Office
  writing:{ name:"Desk", cat:"Furniture", about:"Eight slots, and room to think.", cost:{plank:5,nails:6,bolts:2,lightbulb:1}, tools:["mallet"], hp:100, foot:against(.7,.35), slots:8, indoors:true },
  cabinet:{ name:"Filing cabinet", cat:"Furniture", about:"Fourteen slots for papers and small parts.", cost:{sheet:3,bolts:4}, tools:["wrench"], hp:140, foot:against(.5,.28), slots:14, indoors:true },
  // Workshop
  toolwall:{ name:"Tool wall", cat:"Furniture", about:"A place for every tool. Twelve slots.", cost:{plank:4,bolts:4,rope:1,glue:1}, tools:["mallet"], hp:90, foot:against(.8,.12), slots:12, indoors:true },
  grinder:{ name:"Grindstone", cat:"Furniture", about:"Stand next to it with a tool or a blade in your hand, and it gets sharp again.", cost:{block:2,gears:1,bearing:1,bolts:2}, tools:["wrench"], hp:180, foot:[.35,.35,0], cares:2, indoors:true },
  lockers:{ name:"Steel lockers", cat:"Furniture", about:"Twenty-four slots, and hard to break.", cost:{sheet:5,bolts:6}, tools:["wrench"], hp:240, foot:against(.65,.26), slots:24, indoors:true },
});

// A room is finished when these stand within eight metres of each other in the same building.
// near: it works while you are this close to it. Without near it works everywhere.
const ROOM_SETS={
  kitchen:{ name:"Kitchen", needs:["stove","fridge","basin"], near:12, gives:"Food fills you up half as much again, and cooking takes half the time." },
  bathroom:{ name:"Bathroom", needs:["tub","basin","medchest"], near:12, gives:"You heal three times as fast." },
  bedroom:{ name:"Bedroom", needs:["bed","closet","floorlamp"], near:0, gives:"Rest in the bed and running takes a third less stamina for five minutes." },
  living:{ name:"Living room", needs:["sofa","bookcase","table"], near:16, gives:"You get hungry half as fast at home." },
  office:{ name:"Office", needs:["writing","cabinet","floorlamp"], near:0, gives:"Every technology costs a tenth less." },
  workshop:{ name:"Workshop", needs:["bench","toolwall","lockers"], near:12, gives:"You craft half as fast again, and tools wear out half as fast." },
};
const setSpots={ mark:"", game:null, spots:{} };
function finishedRooms() {
  const mark=game.pieces.size+":"+game.builds;
  if (setSpots.game===game && setSpots.mark===mark) return setSpots.spots;
  const all=[...game.pieces.values()], spots={};
  for (const [key,set] of Object.entries(ROOM_SETS)) spots[key]=all.filter(p=>p.kind===set.needs[0] && set.needs.every(need=>all.some(q=>q.kind===need && levelOf(q.x)===levelOf(p.x) && Math.hypot(q.x-p.x,q.z-p.z)<=8 && siteInside(q.x,q.z)===siteInside(p.x,p.z))));
  return Object.assign(setSpots,{mark,game,spots}).spots;
}
function hasRoom(key) {
  const spots=finishedRooms()[key], far=ROOM_SETS[key].near, h=game.hero;
  return far?spots.some(p=>levelOf(p.x)===levelOf(h.x) && Math.hypot(p.x-h.x,p.z-h.z)<=far):spots.length>0;
}
const roomParts=key=>ROOM_SETS[key].needs.map(kind=>[kind,anyBuilt(kind)]);
const RESTED=300;                        // seconds that a night in a real bedroom lasts
const byCabinet=()=>{ const h=game.hero; for (const p of game.pieces.values()) if (p.kind==="medchest" && levelOf(p.x)===levelOf(h.x) && Math.hypot(p.x-h.x,p.z-h.z)<2.6) return true; return false; };
function restInBed() {
  game.hero.stamina=100;
  if (!hasRoom("bedroom")) return false;
  game.hero.rested=RESTED;
  return true;
}
