// Every number that changes how the game plays lives here, or in the lists next to it:
// items.js (things and recipes), pieces.js (what you can build), techs.js (research), infected.js (enemies).
// Want a tougher zombie or a longer day? Change it here and reload the page.

const SETTINGS = {
  cell: 2,            // how wide one building square is
  gridHalf: 76,       // the world reaches this many squares from the house each way
  start: { wood: 40, stone: 20, scrap: 10 },
  kit: { blaster:1, axe:1, pick:1, pry:1, food:2, seed:2, jacket:1 },   // what a new survivor carries besides that
  houseHp: 500,
  houseRepair: { wood: 8, stone: 4 },
  repairFraction: 0.25,
  reach: 3.6,
  harvestTime: 0.65,
  regrowDays: 2,
  yields: {           // what one tree, rock or pile gives
    tree: { wood: 25 }, rock: { stone: 20 }, crate: { scrap: 15 },
    debris: { scrap: 10 }, salvage: { scrap: 20 },
    herbs: { seed:3, fiber:6 }, ore: { ore:8, stone:10 }, cache: { seed:4, food:2, scrap:22, ore:6, fiber:5 },
  },
  tools: { tree:"axe", rock:"pick", ore:"pick", crate:"pry", debris:"pry", salvage:"pry", cache:"pry", herbs:"" },
  daySeconds: 180, nightSeconds: 60, hordeInterval: 3, warningSeconds: 45,
  spawnRadius: 28,
  spawnGap: 0.85,

  hero: { hp: 100, speed: 8, heal: 4, restTime: 4 },
  bulletSpeed: 40,

  belt: 6, pockets: 24,                  // equipment slots at the bottom of the screen, and backpack slots
  shareRange: 14,                        // storage this close is used for crafting and building too

  // damage is for one hit, and a zombie hits once a second.
  zombies: {
    walker: { hp: 60,  speed: 2.2, damage: 12, size: 1 },
    runner: { hp: 35,  speed: 4.2, damage: 9,  size: 0.85 },
    big:    { hp: 320, speed: 1.4, damage: 45, size: 1.7 },
  },

  patrol: { walker: 3 },                 // a quiet night
  hordes: [                              // every third night; after the last line they keep growing
    { walker: 12, runner: 4 },
    { walker: 18, runner: 8, big: 1 },
    { walker: 22, runner: 16, big: 4 },
    { walker: 30, runner: 26, big: 8 },
  ],
  hordeGrowth: 0.18,                     // each horde after the last line is this much bigger
  hordeMost: 160,
};

const SURVIVAL = {
  hungerPerSecond: .036, staminaPerSecond: 15, recovery: 13, sprint: 1.55,
  swingCost: 7, cropDays: 2, saveSeconds: 30, wanderRange: 9,
  knockback: .39,
};

// Rules a player can change for their own game. 1 is normal.
const RULES = {
  resources:   { name:"Resources gathered",  values:[.5,1,1.5,2,3] },
  loot:        { name:"Loot in containers",  values:[.5,1,1.5,2] },
  needs:       { name:"Hunger speed",        values:[0,.5,1,1.5,2] },
  hordeEvery:  { name:"Days between hordes", values:[2,3,4,5,7], normal:3 },
  hordeSize:   { name:"Horde size",          values:[.4,.7,1,1.4,2] },
  enemies:     { name:"Infected strength",   values:[.5,.75,1,1.35,1.75] },
  buildCost:   { name:"Building cost",       values:[.5,1,1.5] },
  craftSpeed:  { name:"Crafting speed",      values:[.5,1,2,4] },
  researchCost:{ name:"Research cost",       values:[.5,1,1.5] },
};
const DIFFICULTIES = {
  Relaxed:  { resources:1.5, loot:1.5, needs:.5, hordeEvery:3, hordeSize:.7, enemies:.75, buildCost:.5, craftSpeed:2, researchCost:.5 },
  Survivor: { resources:1, loot:1, needs:1, hordeEvery:3, hordeSize:1, enemies:1, buildCost:1, craftSpeed:1, researchCost:1 },
  Hardened: { resources:1, loot:.5, needs:1.5, hordeEvery:3, hordeSize:1.4, enemies:1.35, buildCost:1, craftSpeed:1, researchCost:1 },
};
