// Every number that changes how the game plays lives here.
// Want a tougher zombie or a cheaper wall? Change it here and reload the page.

const SETTINGS = {
  cell: 2,            // how wide one building square is
  gridHalf: 76,
  start: { wood: 40, stone: 20, scrap: 10 },
  houseHp: 500,
  houseRepair: { wood: 8, stone: 4 },
  repairFraction: 0.25,
  reach: 3.6,
  harvestTime: 0.65,
  regrowDays: 2,
  yields: {
    tree: { wood: 25 }, rock: { stone: 20 }, crate: { scrap: 15 },
    debris: { scrap: 10 }, salvage: { scrap: 20 },
  },
  daySeconds: 180, nightSeconds: 60, hordeInterval: 3, warningSeconds: 45,
  spawnRadius: 28,
  spawnGap: 0.85,

  hero: { hp: 100, speed: 8, reload: 0.22, damage: 20, range: 18, heal: 4, restTime: 4 },
  bulletSpeed: 40,

  // The pieces you can build. Add one here, add its model in models.js, and it gets a button by itself.
  // solid: zombies and the hero can't walk through it.
  pieces: {
    wall:   { name: "Wall",   cost: { wood: 10 }, hp: 140, solid: true },
    stone: { name: "Stone", cost: { stone: 12 }, hp: 320, solid: true },
    plot: { name:"Crop plot", cost:{ wood:8, stone:2 }, hp:70, solid:false },
    bench: { name:"Workbench", cost:{ wood:15, scrap:5 }, hp:140, solid:true },
    gate: { name: "Gate", cost: { wood: 15, scrap: 2 }, hp: 160, solid: true },
    spikes: { name: "Spikes", cost: { wood: 8, stone: 3 }, hp: 60,  solid: false, damage: 30, slow: 0.45, wear: 8 },
    turret: { name: "Turret", cost: { stone: 10, scrap: 20 }, hp: 90,  solid: true, range: 10, damage: 14, reload: 0.6 },
  },

  // damage is for one hit, and a zombie hits once a second.
  zombies: {
    walker: { hp: 60,  speed: 2.0, damage: 14, size: 1 },
    runner: { hp: 35,  speed: 4.2, damage: 9,  size: 0.85 },
    big:    { hp: 320, speed: 1.4, damage: 45, size: 1.7 },
  },

  // Repeat the last wave after reaching the toughest horde.
  patrol: { walker: 3 },
  hordes: [
    { walker: 12, runner: 4 },
    { walker: 18, runner: 8, big: 1 },
    { walker: 22, runner: 16, big: 4 },
    { walker: 30, runner: 26, big: 8 },
  ],
};

// One stack per item type. The first six positions are the equipped belt.
const ITEMS = {
  blaster: ["Blaster", "Hold on the ground to fire."],
  axe: ["Axe", "Chop trees for wood."],
  pick: ["Pickaxe", "Mine boulders for stone."],
  pry: ["Pry bar", "Salvage crates, debris and metal piles."],
  food: ["Food", "Eat to recover 25 health."],
  ration: ["Ration", "Eat to recover 55 health."],
  kit: ["Medkit", "Use to recover 70 health."],
  wood: ["Wood", "Timber for walls, gates and workbenches."],
  stone: ["Stone", "Reinforce walls and defenses."],
  scrap: ["Scrap", "Recovered metal for equipment and research."],
};
const GEAR = {
  capacity: 24, starterFood:2, cropYield:2, masonryBonus:100, harvestMultiplier:.7, growthMultiplier:2,
  belt: ["blaster","axe","pick","pry","food",null],
  tools: { tree:"axe", rock:"pick", crate:"pry", debris:"pry", salvage:"pry" },
  healing: { food:25, kit:70, ration:55 },
  recipes: { ration: { food:2 }, kit: { food:1, scrap:2 } },
};
const TECH = {
  Survival: ["Field training","Harvest 30% faster.", { scrap:5 }],
  Construction: ["Masonry","Add 100 health to new stone walls.", { stone:10, scrap:5 }, "Survival"],
  Agriculture: ["Irrigation","Grow crops twice as fast.", { wood:10, scrap:5 }, "Survival"],
  Manufacturing: ["Assembly line","Automate production.", { scrap:40 }, "Construction", true],
  Electricity: ["Power grid","Connect generators and batteries.", { scrap:30 }, "Manufacturing", true],
  "Zombie modification": ["Signal control","Command modified infected.", { scrap:60 }, "Electricity", true],
  Transportation: ["Motor pool","Restore vehicles.", { scrap:50 }, "Manufacturing", true],
};

const SURVIVAL = {
  hungerPerSecond: .036, staminaPerSecond: 15, recovery: 13, sprint: 1.55,
  swingCost: 7, meal: 32, cropDays: 2, saveSeconds: 30, wanderRange: 9,
  harvestGear: {tree:"axe",rock:"pick",ore:"pick",herbs:"",cache:"pry"},
  wardrobe: {jacket:"Clothing", vest:"Armor", pack:"Backpack"},
  packSlots: 6, damageReduction: .3, knockback: .39,
};
Object.assign(SETTINGS.pieces,{
  foundation:{name:"Foundation",cost:{stone:5,wood:3},hp:240,layer:"base"},
  boards:{name:"Wood floor",cost:{plank:1},hp:90,layer:"base"},
  paving:{name:"Stone floor",cost:{block:2},hp:180,layer:"base"},
  roof:{name:"Roof",cost:{wood:6},hp:120,layer:"roof"},
  door:{name:"Door",cost:{wood:8,scrap:1},hp:130,solid:true},
  locker:{name:"Storage crate",cost:{box:1},hp:150,solid:true},
  lamp:{name:"Floodlight",cost:{wood:4,scrap:3},hp:75,solid:true},
});
Object.assign(ITEMS,{
  seed:["Seeds","Plant in an empty crop plot."], fiber:["Plant fiber","Weave into equipment."],
  ore:["Metal ore","Used for armor and tools."], plank:["Planks","Build crates or use for timber construction."],
  block:["Stone blocks","Cut stone for construction."], box:["Crate kit","Build a storage crate under Storage."],
  patch:["Repair kit","Used first when repairing damage."], hoe:["Garden hoe","Keep in your pack for faster crop growth."],
  jacket:["Field jacket","Wear to slow hunger loss."],vest:["Plate vest","Reduces damage by 30%."],
  pack:["Trail pack","Adds six slots when worn."],
});
Object.assign(SETTINGS.yields,{
  herbs:{seed:3,fiber:6}, ore:{ore:8,stone:10}, cache:{seed:4,food:2,scrap:22,ore:6,fiber:5},
});
Object.assign(GEAR.tools,SURVIVAL.harvestGear);
Object.assign(GEAR.recipes,{
  plank:{wood:3},block:{stone:3},box:{plank:2,scrap:1},patch:{fiber:2,wood:2},
  axe:{wood:4,stone:3},pick:{wood:4,ore:2},pry:{ore:3},hoe:{wood:4,ore:2},
  vest:{fiber:5,ore:6},pack:{fiber:6,scrap:3},jacket:{fiber:4},
});
const CRAFT_TIME = {kit:2,ration:1,plank:1,block:1,vest:5,pack:4};
const SITES = [
  ["Pine Rest","cabin",-32,-26,1],["West Garage","garage",-54,8,2],
  ["Relay Camp","camp",28,30,1],["Crossroads","store",46,6,2],
  ["Freight Depot","warehouse",-86,68,3],["North Lab","lab",54,-88,4],
  ["Ridge Station","camp",-102,-98,3],["East Mill","warehouse",112,76,4],
  ["Creek House","cabin",12,112,2],["Hill Market","store",-4,-124,3],
];
