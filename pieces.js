// Everything you can build. Add one line here and a model with the same name in structures.js,
// and it gets its own button and picture.
// solid: nobody walks through it. layer: floors and roofs share a square with other things.
// slots: how much it stores. tech: what you have to learn first. next: what it can be upgraded to.

const CATEGORIES = ["Structures","Defense","Traps","Storage","Furniture","Farming","Manufacturing","Power","Research","Transportation","Decoration"];

SETTINGS.pieces = {
  wall:{ name:"Palisade", cat:"Defense", about:"Sharpened logs. They join up by themselves.", cost:{wood:10}, hp:150, solid:true, next:"stone" },
  stone:{ name:"Stone palisade", cat:"Defense", about:"Logs in a stone wall. More than twice as tough.", cost:{stone:12,wood:4}, hp:340, solid:true },
  gate:{ name:"Gate", cat:"Defense", about:"Opens for you. Zombies have to break it.", cost:{wood:15,scrap:2}, hp:170, solid:true, opens:true },
  // edge: stands on the edge of a square, so rooms and floors fit together.
  plankWall:{ name:"House wall", cat:"Structures", about:"Build your own house. Stands on the edge of a square.", cost:{wood:6}, hp:130, solid:true, edge:true, next:"brickWall" },
  windowWall:{ name:"House wall with window", cat:"Structures", about:"Lets light in.", cost:{wood:6,scrap:1}, hp:110, solid:true, edge:true, next:"brickWindow" },
  houseDoor:{ name:"House door", cat:"Structures", about:"Opens and closes. Zombies have to break it.", cost:{wood:7,scrap:1}, hp:130, solid:true, edge:true, opens:true },
  brickWall:{ name:"Brick house wall", cat:"Structures", about:"Tougher, and it looks good.", cost:{block:3}, hp:300, solid:true, edge:true },
  brickWindow:{ name:"Brick wall with window", cat:"Structures", about:"Tougher, and it lets light in.", cost:{block:3,scrap:1}, hp:260, solid:true, edge:true },
  door:{ name:"Old door", about:"From before house walls.", cost:{wood:8,scrap:1}, hp:130, solid:true, opens:true },
  foundation:{ name:"Foundation", cat:"Structures", about:"A solid base to build on.", cost:{stone:5,wood:3}, hp:240, layer:"base" },
  boards:{ name:"Wood floor", cat:"Structures", about:"Plank floor.", cost:{plank:1}, hp:90, layer:"base" },
  paving:{ name:"Stone floor", cat:"Structures", about:"Flat stones.", cost:{block:2}, hp:180, layer:"base" },
  roof:{ name:"Roof", cat:"Structures", about:"Hides itself when you walk under it.", cost:{wood:6}, hp:120, layer:"roof" },
  // trap: something happens when they step on it. traps.js says what.
  spikes:{ name:"Stakes", cat:"Traps", about:"Sharpened logs. They slow and hurt what walks into them, and wear out.", cost:{wood:8,stone:3}, hp:60, trap:true, damage:30, slow:.45, wear:8 },
  wire:{ name:"Barbed wire", cat:"Traps", about:"They crawl through it. Lasts much longer than stakes.", cost:{scrap:6,wood:3}, hp:150, trap:true, damage:7, slow:.22, wear:6 },
  jaws:{ name:"Jaw trap", cat:"Traps", about:"Snaps shut and holds one for 6 seconds. Set it again by hand.", cost:{ore:6,scrap:5}, hp:90, trap:true, damage:45, holds:6, tech:"Traps" },
  log:{ name:"Swinging log", cat:"Traps", about:"Knocks everything close by off its feet, again and again.", cost:{wood:24,fiber:6,scrap:2}, hp:200, solid:true, trap:true, damage:34, reach:3.1, reload:5, wear:5, tech:"Traps" },
  fire:{ name:"Fire trench", cat:"Traps", about:"Lights when they step in. Needs new wood after 25 seconds of burning.", cost:{wood:12,stone:8}, hp:160, trap:true, damage:24, lasts:25, refuel:{wood:5}, tech:"Traps" },
  pit:{ name:"Leaf trap", cat:"Traps", about:"A deep pit under fallen leaves. The fall kills them. It holds five, then you have to pull them out.", cost:{wood:14,fiber:10}, hp:200, trap:true, room:5, tech:"Traps" },
  cage:{ name:"Cage trap", cat:"Traps", about:"Bait it with food. It catches one alive, for a control helmet.", cost:{ore:14,scrap:16,wood:6}, hp:260, solid:true, tech:"Control", smell:11 },
  turret:{ name:"Turret", cat:"Defense", about:"Fires by itself at anything close.", cost:{scrap:20,ore:8,circuit:1}, tech:"Turrets", hp:90, solid:true, range:10, damage:14, reload:.6 },
  lamp:{ name:"Floodlight", cat:"Defense", about:"Lights up the yard at night.", cost:{wood:4,scrap:3}, hp:75, solid:true, indoors:true },
  locker:{ name:"Storage crate", cat:"Storage", about:"Crafting and building nearby use what's inside.", cost:{box:1}, hp:150, solid:true, slots:18, indoors:true },
  shelf:{ name:"Shelf", cat:"Storage", about:"Twelve slots against a wall.", cost:{wood:8}, hp:90, solid:true, slots:12, indoors:true },
  fireplace:{ name:"Fireplace", cat:"Furniture", about:"Cook indoors. Warm light at night.", cost:{stone:18,scrap:2}, hp:200, solid:true, station:true, actsAs:"campfire", indoors:true },
  table:{ name:"Table", cat:"Furniture", about:"For your own house.", cost:{wood:8}, hp:60, indoors:true },
  chair:{ name:"Chair", cat:"Furniture", about:"Take a seat.", cost:{wood:4}, hp:40, indoors:true },
  bed:{ name:"Bed", cat:"Furniture", about:"Rest here and your stamina comes back at once.", cost:{wood:10,fiber:8}, hp:80, indoors:true },
  rug:{ name:"Rug", cat:"Furniture", about:"Makes it a home.", cost:{fiber:6}, hp:30, layer:"rug" },
  plot:{ name:"Crop plot", cat:"Farming", about:"Plant seeds, wait two days, eat.", cost:{wood:8,stone:2}, hp:70 },
  coop:{ name:"Chicken coop", cat:"Farming", about:"Your hens lay three eggs a day.", cost:{wood:18,fiber:6,scrap:2}, hp:120, solid:true, find:"hens", lays:3, most:9 },
  campfire:{ name:"Campfire", cat:"Furniture", about:"Grill meat and cook stew. A little light at night.", cost:{wood:6,stone:4}, hp:60, station:true },
  bench:{ name:"Workbench", cat:"Manufacturing", about:"Needed for better gear.", cost:{wood:15,scrap:5}, hp:140, solid:true, indoors:true, station:true },
};
const pieceName = kind => SETTINGS.pieces[kind]?.name || kind;
