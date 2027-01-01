// Every thing you can carry, and every recipe. One line is one item. The picture is a model of the same name.
//   key: [name, what it is for, kind, extra]
// extra: stack (most in one slot), rare (0 common, 1 uncommon, 2 rare, 3 prototype), tool, wear, food, heal...

const RARITY = ["Common","Uncommon","Rare","Prototype"];
const KINDS = ["Tools","Weapons","Clothing","Food","Medical","Materials","Parts","Supplies"];
const STACK = { Tools:1, Weapons:1, Clothing:1, Food:50, Medical:20, Materials:999, Parts:200, Supplies:50 };

const ITEMS = {};
function items(list) {
  for (const [key,[name,about,kind,more={}]] of Object.entries(list))
    ITEMS[key] = { name, about, kind, rare:0, stack:STACK[kind], ...more };
}
items({
  // melee: damage, seconds for one swing, how far and how wide it reaches, push, stamina, how many it can hit at once, stun,
  // lands: how far into the swing it connects. hold: the hand stops that long when it does. force: what it does to their balance.
  axe:["Axe","Chops trees for wood. Better than bare hands in a fight.","Tools",{ tool:1, life:160, melee:{damage:18,time:.7,reach:2,arc:.7,push:.4,stamina:6,hits:1,stun:.25,lands:.46,hold:.06,force:1,how:"cut"} }],
  pick:["Pickaxe","Mines rocks for stone and ore.","Tools",{ tool:1, life:160, melee:{damage:16,time:.75,reach:2,arc:.6,push:.4,stamina:6,hits:1,stun:.25,lands:.5,hold:.07,force:1.1,how:"stab"} }],
  pry:["Crowbar","Opens metal piles and supply caches.","Tools",{ tool:1, life:160, melee:{damage:15,time:.55,reach:1.9,arc:.7,push:.4,stamina:5,hits:1,stun:.25,lands:.44,hold:.05,force:.9,how:"blunt"} }],
  club:["Wooden club","Simple and quick to make. Hits two at once.","Weapons",{ life:130, melee:{damage:23,time:.58,reach:2.2,arc:1,push:.8,stamina:5,hits:2,stun:.4,lands:.46,hold:.06,force:1.3,how:"blunt"} }],
  spear:["Stone spear","Keeps them away from you, and reaches over walls.","Weapons",{ life:130, melee:{damage:31,time:.62,reach:3.4,arc:.36,push:.6,stamina:5,hits:1,stun:.35,over:true,lands:.42,hold:.06,force:1.2,how:"stab"} }],
  bat:["Spiked bat","Scrap nails in good wood.","Weapons",{ rare:1, life:220, melee:{damage:38,time:.56,reach:2.3,arc:1.05,push:.9,stamina:6,hits:2,stun:.45,lands:.46,hold:.07,force:1.7,how:"blunt"} }],
  blade:["Scrap machete","The fastest weapon there is.","Weapons",{ rare:1, life:220, melee:{damage:29,time:.36,reach:2.2,arc:.9,push:.3,stamina:4,hits:2,stun:.2,lands:.42,hold:.035,force:.6,how:"cut"} }],
  hammer:["Sledgehammer","Slow. Knocks a whole group back.","Weapons",{ rare:2, life:260, melee:{damage:82,time:1.05,reach:2.6,arc:1.25,push:2.2,stamina:13,hits:5,stun:1.1,lands:.52,hold:.11,force:3.2,how:"blunt"} }],
  // gun: damage, reload time, range, what it shoots, how many it goes through.
  bow:["Hunting bow","Quiet, and good for hunting. Needs arrows.","Weapons",{ life:200, gun:{damage:34,reload:.85,range:20,ammo:"arrow"} }],
  crossbow:["Crossbow","Slow to load. One bolt goes through two.","Weapons",{ rare:2, life:260, gun:{damage:88,reload:1.7,range:26,ammo:"arrow",pierce:1} }],
  arrow:["Arrows","For a bow or a crossbow.","Supplies",{ stack:60 }],
  can:["Clatter can","Throw it. The noise draws the infected away for 9 seconds.","Weapons",{ stack:10, throw:{range:15,lure:9} }],
  hoe:["Garden hoe","Keep it in your pack: crops grow 25% faster.","Tools",{ rare:1 }],
  wood:["Wood","For walls, tools and fuel.","Materials"],
  stone:["Stone","For strong walls and floors.","Materials"],
  scrap:["Scrap","Old metal. A material, never money.","Materials"],
  ore:["Metal ore","For armor and tools.","Materials"],
  fiber:["Plant fiber","Weave it into cloth and rope.","Materials"],
  plank:["Planks","Sawn wood for floors and furniture.","Materials"],
  block:["Stone blocks","Cut stone for paving and masonry.","Materials"],
  steel:["Steel","From a smelter. For what has to last.","Materials",{ rare:1 }],
  hide:["Hide","For boots, packs and padding.","Materials"],
  phaseCore:["Phase core","A sealed controller from Site Twelve. Used for zombie research.","Parts",{rare:3}],
  gears:["Mechanical parts","Fit these at a machine to increase its speed.","Parts",{rare:2}],
  circuit:["Circuit board","From old machines. Supply caches in the ruins have them.","Parts",{ rare:1 }],
  seed:["Seeds","Plant them in an empty crop plot.","Supplies"],
  berry:["Berries","Sweet, and everywhere. They grow back in a day.","Food",{ eat:9, heal:4 }],
  mushroom:["Mushrooms","Fine as they are, better in a stew.","Food",{ eat:8, heal:2 }],
  meat:["Raw meat","Grill it over a campfire first.","Food",{ eat:7 }],
  steak:["Grilled meat","A proper meal.","Food",{ eat:38, heal:25 }],
  jerky:["Smoked meat","Keeps for weeks. From a smokehouse.","Food",{ eat:36, heal:20 }],
  stew:["Hunter's stew","Meat, mushrooms and berries. Fills you right up.","Food",{ eat:80, heal:60, stack:10, rare:1 }],
  egg:["Egg","Fresh from your own hens. Better fried.","Food",{ eat:6 }],
  friedegg:["Fried eggs","Breakfast, at last.","Food",{ eat:34, heal:15 }],
  food:["Tinned food","A tin of something. Eat it.","Food",{ eat:32, heal:25 }],
  ration:["Ration","A full meal in a box.","Food",{ eat:60, heal:55, rare:1 }],
  kit:["Medkit","Heals 70.","Medical",{ heal:70, rare:1 }],
  box:["Crate kit","Everything for one storage crate.","Supplies"],
  patch:["Repair kit","Fixes a damaged wall, or a worn tool.","Supplies",{ rare:1 }],
  // wear: where it goes. armor: share of damage it stops.
  jacket:["Field jacket","You get hungry 20% slower.","Clothing",{ wear:"torso", armor:.05, hunger:.8, life:400 }],
  vest:["Plate vest","Stops 30% of the damage.","Clothing",{ wear:"torso", armor:.3, rare:2, life:300 }],
  helmet:["Steel helmet","Stops 12% of the damage.","Clothing",{ wear:"head", armor:.12, rare:1, life:300 }],
  guards:["Padded trousers","Knee and shin plates. Stops 10%.","Clothing",{ wear:"legs", armor:.1, rare:1, life:300 }],
  boots:["Trail boots","You walk 8% faster.","Clothing",{ wear:"feet", speed:1.08, armor:.03, rare:1, life:500 }],
  lampcap:["Headlamp","Lights the way at night.","Clothing",{ wear:"extra", light:1, rare:1 }],
  pack:["Trail pack","Adds six slots while you wear it.","Clothing",{ wear:"back", room:6, rare:1 }],
  bigpack:["Expedition pack","Adds twelve slots while you wear it.","Clothing",{ wear:"back", room:12, rare:2 }],
});

const WEAR = { head:"Head", torso:"Torso", legs:"Legs", feet:"Feet", back:"Backpack", extra:"Accessory" };

// What you can make: needs, seconds, and where. No place means in your hands.
const RECIPES = {
  plank:{ needs:{wood:3}, time:1, group:"Building" },
  block:{ needs:{stone:3}, time:1, group:"Building" },
  box:{ needs:{plank:2,scrap:1}, time:2, group:"Building" },
  patch:{ needs:{fiber:2,wood:2}, time:2, group:"Supplies" },
  axe:{ needs:{wood:4,stone:3}, time:2, group:"Tools" },
  pick:{ needs:{wood:4,stone:4}, time:2, group:"Tools" },
  pry:{ needs:{wood:1,scrap:5}, time:2, group:"Tools" },
  club:{ needs:{wood:8}, time:2, group:"Weapons" },
  spear:{ needs:{wood:6,stone:4,fiber:2}, time:3, group:"Weapons" },
  bow:{ needs:{wood:8,fiber:5}, time:3, group:"Weapons" },
  arrow:{ needs:{wood:2,stone:1,fiber:1}, time:1, makes:8, group:"Weapons" },
  can:{ needs:{scrap:3,stone:1}, time:1, makes:2, group:"Weapons" },
  bat:{ needs:{club:1,scrap:8}, time:3, at:"bench", group:"Weapons" },
  blade:{ needs:{wood:3,scrap:8,ore:6}, time:4, at:"bench", group:"Weapons" },
  hammer:{ needs:{wood:8,ore:16}, time:5, at:"bench", tech:"Weapons", group:"Weapons" },
  crossbow:{ needs:{wood:12,ore:8,scrap:8,fiber:4}, time:6, at:"bench", tech:"Weapons", group:"Weapons" },
  hoe:{ needs:{wood:4,ore:2}, time:2, at:"bench", group:"Tools" },
  steak:{ needs:{meat:1}, time:2, at:"campfire", group:"Food" },
  friedegg:{ needs:{egg:2}, time:2, at:"campfire", group:"Food" },
  stew:{ needs:{meat:2,mushroom:2,berry:3}, time:4, at:"campfire", group:"Food" },
  ration:{ needs:{food:2}, time:1, group:"Food" },
  kit:{ needs:{fiber:4,berry:4}, time:2, at:"bench", group:"Supplies" },
  jacket:{ needs:{fiber:4,hide:2}, time:2, group:"Clothing" },
  vest:{ needs:{fiber:5,ore:6}, time:5, at:"bench", group:"Clothing" },
  helmet:{ needs:{ore:8,fiber:2}, time:4, at:"bench", group:"Clothing" },
  guards:{ needs:{hide:3,ore:4}, time:4, at:"bench", group:"Clothing" },
  boots:{ needs:{hide:3,scrap:2}, time:3, at:"bench", group:"Clothing" },
  lampcap:{ needs:{scrap:6,fiber:2}, time:3, at:"bench", group:"Clothing" },
  bigpack:{ needs:{pack:1,hide:8,fiber:8,scrap:6}, time:6, at:"bench", group:"Clothing" },
  pack:{ needs:{hide:3,fiber:4,scrap:2}, time:4, at:"bench", group:"Clothing" },
};
const QUEUE = 6;                         // how many jobs can wait
