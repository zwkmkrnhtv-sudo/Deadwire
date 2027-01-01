// What you find where. A place says what lies around there, a container says what fits in it.
// Numbers are how likely a thing is next to the others in the same list.

const PLACE_LOOT={
  house:{ cloth:9, food:9, lightbulb:5, cell:5, plastic:5, cleaner:5, glass:7, sewing:2, pot:2, tape:3, bandage:3, nails:3, glue:2, mallet:1.2, driver:1.2, papers:.6 },
  garage:{ bolts:9, nails:7, oil:5, tube:5, sheet:5, tape:5, motor:3, bearing:4, cell:3, wrench:2.5, driver:1.6, pliers:1.6, mallet:1.6, manual:2, filter:2 },
  hardware:{ nails:12, bolts:9, glue:5, tape:6, rope:6, lightbulb:6, cable:7, fuse:5, sheet:5, glass:8, tube:4, mallet:2.5, saw:2.5, driver:2.5, wrench:2, pliers:2.5, shovel:2, manual:1.4 },
  grocer:{ food:16, plastic:7, cleaner:7, seed:4, bandage:3, cell:4, feed:3, lightbulb:2, tape:2, glass:3 },
  diner:{ food:14, cleaner:6, glass:5, pot:4, cloth:4, plastic:4, filter:2 },
  clinic:{ bandage:14, kit:6, cleaner:8, cloth:5, plastic:4, glass:3, papers:4, filter:3, drive:.5 },
  farm:{ seed:9, food:6, fertilizer:8, feed:8, rope:4, cloth:4, tube:2, nails:4, shovel:2.5, sprinkler:2.5, oil:2, saw:1.5, glass:2, sewing:1 },
  factory:{ bearing:8, bolts:8, sheet:8, tube:8, motor:5, oil:6, filter:4, cable:5, fuse:3, wrench:2, manual:3, gears:1, circuit:2 },
  electric:{ cable:10, fuse:8, lightbulb:6, cell:7, circuit:4, motor:3, plastic:4, driver:3, pliers:2.5, manual:1.5, drive:.8 },
  police:{ arrow:7, bandage:6, cell:5, cloth:4, papers:3, kit:2, tape:3, helmet:.4, cable:2, drive:.8 },
  church:{ cloth:8, food:6, glass:4, lightbulb:3, rope:3, papers:2, cell:2, sewing:1.5 },
  camp:{ food:9, rope:6, cloth:5, bandage:5, cell:5, tape:5, arrow:4, cable:3, nails:3, shovel:1.2, papers:1.5 },
  army:{ bandage:7, kit:2.5, arrow:6, cell:6, cable:5, sheet:4, bolts:4, filter:4, circuit:3, papers:4, drive:1.5, food:5 },
  lab:{ papers:12, drive:5, circuit:6, cable:5, fuse:5, glass:5, filter:5, cleaner:4, kit:2, manual:1, motor:2 },
  school:{ papers:8, glue:6, cloth:5, food:6, plastic:5, lightbulb:5, tape:5, cell:4, cleaner:4, manual:2, sewing:2 },
  classroom:{ papers:10, glue:7, tape:5, plastic:5, cell:4, lightbulb:4, cloth:3, manual:2.5, circuit:1.5, fuse:2 },
  books:{ papers:16, manual:6, glue:4, tape:4, lightbulb:4, cloth:2, drive:1 },
  ranger:{ rope:7, food:6, bandage:6, cell:5, cable:3, arrow:5, hide:4, shovel:2, saw:2, papers:3, toolbox:.3, kit:2 },
  boats:{ rope:12, tube:6, cloth:7, oil:6, food:6, glue:4, motor:3, filter:3, nails:5, pliers:1.5, plastic:5 },
  heavy:{ bearing:9, motor:8, gears:3, sheet:9, tube:9, oil:7, filter:5, bolts:8, cable:5, circuit:3, manual:3, toolbox:.5, wrench:2 },
  science:{ papers:12, drive:7, circuit:8, cable:5, fuse:5, glass:5, filter:5, cleaner:4, kit:3, manual:2, motor:2, cell:5 },
  // Rooms in a home, and a few that look the same in every building
  kitchen:{ food:14, pot:4, cleaner:6, plastic:6, glass:5, filter:3, lightbulb:3, tube:2.5, cloth:2, motor:1.2, feed:1 },
  bathroom:{ bandage:10, cleaner:12, kit:2.5, cloth:5, plastic:5, tube:4, glass:3, lightbulb:3 },
  bedroom:{ cloth:14, sewing:4, cell:5, lightbulb:5, hide:3, papers:2, bandage:2, tape:2, food:1 },
  living:{ cell:7, lightbulb:6, cable:6, cloth:5, glass:5, papers:3, glue:3, fuse:3, seed:2, circuit:1.5, food:3, manual:.8 },
  office:{ papers:11, cell:6, tape:6, cable:5, lightbulb:5, glue:4, fuse:4, manual:2.5, circuit:2, drive:1.6 },
  storeroom:{ nails:10, bolts:6, rope:6, tape:6, glue:5, plastic:5, sheet:4, tube:4, oil:3, filter:2, mallet:2.5, saw:2, shovel:2, food:4, toolbox:.25 },
  lockerroom:{ cloth:6, arrow:5, bandage:5, cell:5, tape:4, rope:3, papers:2, driver:1.5, wrench:1.5, helmet:.5 },
  street:{ nails:4, plastic:5, sheet:4, cable:3, glass:3, tape:2, cloth:3, oil:2, bearing:1.5, tube:3 },
};
// Which list a building uses. Some have a name of their own.
const LOOT_PLACE={ cabin:"house", familyhouse:"house", oldhouse:"house", hillhouse:"house", farmstead:"house", barnhall:"farm", apartments:"house", garage:"garage", workshop:"factory", warehouse:"factory", store:"grocer",
  bungalow:"house", townhouse:"house", motel:"house", bunkhouse:"ranger", ranger:"ranger", boathouse:"boats", school:"school", factory:"heavy", sciencehall:"science", toolshop:"hardware", pharmacy:"clinic", bookshop:"books", fishshop:"boats", fuelstop:"garage",
  "Halden Laboratory":"science", "Halden Bunkhouse":"army", "Guard House":"army",
  grocer:"grocer", diner:"diner", clinic:"clinic", police:"police", church:"church", radioshop:"electric", lab:"lab", relayVault:"lab", "Crossroads Hardware":"hardware" };
const PLACE_WORDS={ house:"homes", garage:"garages", hardware:"the hardware store at Crossroads", grocer:"grocers", diner:"diners", clinic:"clinics", farm:"farms", factory:"warehouses and workshops", electric:"the radio shop",
  police:"the police station", church:"the church", camp:"camps", kitchen:"kitchens", bathroom:"bathrooms", bedroom:"bedrooms", living:"living rooms", office:"offices", storeroom:"storerooms", lockerroom:"locker rooms", army:"military sites", lab:"labs", street:"wrecks and rubble", school:"schools", classroom:"classrooms", books:"bookshops", ranger:"ranger stations and bunkhouses", boats:"boathouses by the lake", heavy:"the factories of Graywater", science:"the labs of Halden" };

// rolls: how many different things, least and most. fits: these kinds are three times as likely. only: nothing else goes in.
const BOXES={
  crate:{ rolls:[1,3], fits:["Parts","Materials"] },
  cache:{ rolls:[2,4], fits:["Tools","Parts"] },
  cupboard:{ rolls:[1,3], fits:["Food","Supplies"] },
  wardrobe:{ rolls:[1,2], only:["cloth","sewing","cell","bandage","papers"] },
  medbox:{ rolls:[1,3], only:["bandage","kit","cleaner","cloth"] },
  desk:{ rolls:[1,2], fits:["Research"] },
  safe:{ rolls:[2,3], fits:["Research"], rich:3 },
  footlocker:{ rolls:[1,3], fits:["Medical","Tools"] },
  salvage:{ rolls:[1,2], fits:["Parts","Materials"] },
  wreck:{ rolls:[1,2], fits:["Parts","Materials"] },
  debris:{ rolls:[0,1], fits:["Materials"] },
};

// What lies in a building: by its name, by its sign, or by what it was built as.
const listOf=house=>LOOT_PLACE[house.name]||LOOT_PLACE[house.plan.kind.replace("North","").split("@")[0]]||LOOT_PLACE[baseKind(house.plan.kind)]||"house";
function lootPlace(node) {
  if (isUnder(node.x)) return "army";
  const house=siteInside(node.x,node.z);
  if (house) {
    // In a home every room has its own things. Elsewhere only the rooms that every building has.
    const own=listOf(house), room=roomHere(node.x,node.z)?.loot;
    if (room && (own==="house" || ["kitchen","bathroom","bedroom","office","lockerroom"].includes(room))) return room;
  }
  if (house) return listOf(house);
  const x=flatX(node.x), z=node.z;
  const place=PLACES[placeAt(x,z,4)];
  if (place) return place.ground==="farm"?"farm":place.ground==="base"?(place.industry?"heavy":"army"):"street";
  return sitesNear(x,z).some(s=>Math.max(Math.abs(s[2]-x),Math.abs(s[3]-z))<8)?"camp":"street";
}

// The list for one container in one place: [thing, weight].
function lootTable(place,kind) {
  const box=BOXES[kind], list=[], own=PLACE_LOOT[place];
  for (const [key,w] of Object.entries(box.only && !Object.keys(own).some(k=>box.only.includes(k))?PLACE_LOOT.clinic:own)) {
    if (box.only && !box.only.includes(key)) continue;
    const item=ITEMS[key];
    list.push([key,w*(box.fits?.includes(item.kind)?3:1)*(box.rich && item.rare?box.rich:1)]);
  }
  return list;
}
function rollLoot(node) {
  const box=BOXES[node.kind], goods={};
  if (!box) return goods;
  const first=firstGun(lootPlace(node),node.kind);
  if (first) Object.assign(goods,first);
  const list=lootTable(lootPlace(node),node.kind), all=list.reduce((sum,[,w])=>sum+w,0);
  let rolls=box.rolls[0]+Math.floor(random()*(box.rolls[1]-box.rolls[0]+1));
  rolls=Math.floor(rolls*Math.max(.5,game.rules.loot)+random());
  while (rolls-->0) {
    let at=random()*all, pick=list[0];
    for (const one of list) { at-=one[1]; if (at<=0) { pick=one; break; } }
    const [key]=pick, [least,most]=ITEMS[key].find||[1,1];
    if (goods[key] && ITEMS[key].stack===1) continue;
    goods[key]=(goods[key]||0)+least+Math.floor(random()*(most-least+1));
  }
  return goods;
}
// Where to look for something, best places first.
const WILD={};                           // what nature gives, in words: health.js
function whereIs(key) {
  if (WILD[key]) return WILD[key];
  return Object.entries(PLACE_LOOT).filter(([,list])=>list[key]).map(([place,list])=>[place,list[key]/Object.values(list).reduce((a,b)=>a+b,0)])
    .sort((a,b)=>b[1]-a[1]).slice(0,3).map(([place])=>PLACE_WORDS[place]).join(", ").replace(/, ([^,]*)$/," and $1");
}
