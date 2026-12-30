// Everything you can build. Add one line here and a model with the same name in structures.js,
// and it gets its own button and picture.
// solid: nobody walks through it. layer: floors and roofs share a square with other things.
// slots: how much it stores. tech: what you have to learn first. next: what it can be upgraded to.

const CATEGORIES = ["Structures","Defense","Storage","Furniture","Farming","Manufacturing","Power","Research","Transportation","Decoration"];

SETTINGS.pieces = {
  wall:{ name:"Wall", cat:"Structures", about:"Split logs around packed earth.", cost:{wood:10}, hp:140, solid:true, next:"stone" },
  stone:{ name:"Stone wall", cat:"Structures", about:"More than twice as tough as wood.", cost:{stone:12}, hp:320, solid:true },
  gate:{ name:"Gate", cat:"Structures", about:"Opens for you. Zombies have to break it.", cost:{wood:15,scrap:2}, hp:160, solid:true, opens:true },
  door:{ name:"Door", cat:"Structures", about:"For rooms you build yourself.", cost:{wood:8,scrap:1}, hp:130, solid:true, opens:true },
  foundation:{ name:"Foundation", cat:"Structures", about:"A solid base to build on.", cost:{stone:5,wood:3}, hp:240, layer:"base" },
  boards:{ name:"Wood floor", cat:"Structures", about:"Plank floor.", cost:{plank:1}, hp:90, layer:"base" },
  paving:{ name:"Stone floor", cat:"Structures", about:"Flat stones.", cost:{block:2}, hp:180, layer:"base" },
  roof:{ name:"Roof", cat:"Structures", about:"Hides itself when you walk under it.", cost:{wood:6}, hp:120, layer:"roof" },
  spikes:{ name:"Spikes", cat:"Defense", about:"Slows and hurts what walks over it. Wears out.", cost:{wood:8,stone:3}, hp:60, damage:30, slow:.45, wear:8 },
  turret:{ name:"Turret", cat:"Defense", about:"Fires by itself at anything close.", cost:{scrap:20,ore:8,circuit:1}, tech:"Turrets", hp:90, solid:true, range:10, damage:14, reload:.6 },
  lamp:{ name:"Floodlight", cat:"Defense", about:"Lights up the yard at night.", cost:{wood:4,scrap:3}, hp:75, solid:true, indoors:true },
  locker:{ name:"Storage crate", cat:"Storage", about:"Crafting and building nearby use what's inside.", cost:{box:1}, hp:150, solid:true, slots:18, indoors:true },
  plot:{ name:"Crop plot", cat:"Farming", about:"Plant seeds, wait two days, eat.", cost:{wood:8,stone:2}, hp:70 },
  campfire:{ name:"Campfire", cat:"Furniture", about:"Grill meat and cook stew. A little light at night.", cost:{wood:6,stone:4}, hp:60, station:true },
  bench:{ name:"Workbench", cat:"Manufacturing", about:"Needed for better gear.", cost:{wood:15,scrap:5}, hp:140, solid:true, indoors:true, station:true },
};
const pieceName = kind => SETTINGS.pieces[kind]?.name || kind;
