// Every number that changes how the game plays lives here.
// Want a tougher zombie or a cheaper wall? Change it here and reload the page.

const SETTINGS = {
  cell: 2,            // how wide one building square is
  gridHalf: 40,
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
  growSeconds: 45,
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
