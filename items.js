// Every thing you can carry, and every recipe. One line is one item. The picture is a model of the same name.
//   key: [name, what it is for, kind, extra]
// extra: stack (most in one slot), rare (0 common, 1 uncommon, 2 rare, 3 prototype), tool, wear, food, heal...

const RARITY = ["Common","Uncommon","Rare","Prototype"];
const KINDS = ["Tools","Defense gear","Clothing","Food","Medical","Materials","Parts","Supplies"];
const STACK = { Tools:1, "Defense gear":1, Clothing:1, Food:50, Medical:20, Materials:999, Parts:200, Supplies:50 };

const ITEMS = {};
function items(list) {
  for (const [key,[name,about,kind,more={}]] of Object.entries(list))
    ITEMS[key] = { name, about, kind, rare:0, stack:STACK[kind], ...more };
}
items({
  // gun: damage, reload time, range, how many bolts, spread. life: uses before it needs repair.
  blaster:["Blaster","Hold on the ground to fire. Never runs out.","Defense gear",{ gun:{damage:20,reload:.22,range:18}, life:1500 }],
  axe:["Axe","Chops trees for wood.","Tools",{ tool:1, life:160 }],
  pick:["Pickaxe","Mines rocks for stone and ore.","Tools",{ tool:1, life:160 }],
  pry:["Pry bar","Opens crates, junk and metal piles.","Tools",{ tool:1, life:160 }],
  hoe:["Garden hoe","Keep it in your pack: crops grow 25% faster.","Tools",{ rare:1 }],
  wood:["Wood","For walls, tools and fuel.","Materials"],
  stone:["Stone","For strong walls and floors.","Materials"],
  scrap:["Scrap","Old metal. A material, never money.","Materials"],
  ore:["Metal ore","For armor and tools.","Materials"],
  fiber:["Plant fiber","Weave it into cloth and rope.","Materials"],
  plank:["Planks","Sawn wood for floors and furniture.","Materials"],
  block:["Stone blocks","Cut stone for paving and masonry.","Materials"],
  seed:["Seeds","Plant them in an empty crop plot.","Supplies"],
  food:["Food","A tin of something. Eat it.","Food",{ eat:32, heal:25 }],
  ration:["Ration","A full meal in a box.","Food",{ eat:60, heal:55, rare:1 }],
  kit:["Medkit","Heals 70.","Medical",{ heal:70, rare:1 }],
  box:["Crate kit","Everything for one storage crate.","Supplies"],
  patch:["Repair kit","Fixes a damaged wall, or a worn tool.","Supplies",{ rare:1 }],
  // wear: where it goes. armor: share of damage it stops.
  jacket:["Field jacket","You get hungry 20% slower.","Clothing",{ wear:"torso", armor:.05, hunger:.8, life:400 }],
  vest:["Plate vest","Stops 30% of the damage.","Clothing",{ wear:"torso", armor:.3, rare:2, life:300 }],
  pack:["Trail pack","Adds six slots while you wear it.","Clothing",{ wear:"back", room:6, rare:1 }],
});

const WEAR = { head:"Head", torso:"Torso", legs:"Legs", feet:"Feet", back:"Backpack", extra:"Accessory" };

// What you can make: needs, seconds, and where. No place means in your hands.
const RECIPES = {
  plank:{ needs:{wood:3}, time:1, group:"Building" },
  block:{ needs:{stone:3}, time:1, group:"Building" },
  box:{ needs:{plank:2,scrap:1}, time:2, group:"Building" },
  patch:{ needs:{fiber:2,wood:2}, time:2, group:"Supplies" },
  axe:{ needs:{wood:4,stone:3}, time:2, group:"Tools" },
  pick:{ needs:{wood:4,ore:2}, time:2, group:"Tools" },
  pry:{ needs:{ore:3}, time:2, group:"Tools" },
  hoe:{ needs:{wood:4,ore:2}, time:2, at:"bench", group:"Tools" },
  ration:{ needs:{food:2}, time:1, group:"Food" },
  kit:{ needs:{food:1,scrap:2}, time:2, at:"bench", group:"Supplies" },
  jacket:{ needs:{fiber:4}, time:2, group:"Clothing" },
  vest:{ needs:{fiber:5,ore:6}, time:5, at:"bench", group:"Clothing" },
  pack:{ needs:{fiber:6,scrap:3}, time:4, at:"bench", group:"Clothing" },
};
const QUEUE = 6;                         // how many jobs can wait
