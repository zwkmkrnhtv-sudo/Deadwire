// Every number that changes how the game plays lives here, or in the lists next to it:
// items.js (things, weapons and recipes), pieces.js (what you can build), techs.js (research), animals.js.
// Want a tougher zombie or a longer day? Change it here and reload the page.

const SETTINGS = {
  cell: 2,            // how wide one building square is
  gridHalf: 500,      // the world reaches this many squares from the house each way
  trunk: { food:2, wood:12, patch:1, seed:2 },     // what lies in the trunk at home on the first day
  table: [-2.15, .55],                             // the axe waits here
  houseTough: .34,                       // thick walls: a blow does this much of its damage
  houseRepair: { wood: 8, stone: 4 },
  repairFraction: 0.25,
  reach: 3.6,
  harvestTime: 0.9,                      // one tree or rock, in two blows
  strikes: [.33, .83],
  regrowDays: 2,
  regrow: { berries:1, mushrooms:1, stones:3, hay:4, cupboard:6, wreck:6, medbox:6, footlocker:6, wardrobe:6, desk:6, safe:12 },      // days, where it's different
  yields: {           // what one tree, rock or pile gives
    tree: { wood: 25 }, rock: { stone: 20 }, crate: { scrap: 15 },
    debris: { scrap: 10 }, salvage: { scrap: 20 },
    herbs: { seed:3, fiber:6 }, ore: { ore:8, stone:10 }, cache: { food:1, scrap:12 },
    berries: { berry:6, seed:1 }, mushrooms: { mushroom:3 }, stones: { stone:6 },
    hay: { fiber:14, seed:1 }, cupboard: { food:1 }, wreck: { scrap:18 }, medbox: {}, footlocker: { arrow:6 },
    wardrobe: { cloth:1 }, desk: {}, safe: { circuit:1 },
  },
  finds: {            // what else can be in there, and how often
    crate: { food:.2, arrow:.1 }, debris: { food:.12, fiber:.3 },
    cache: { circuit:.5, kit:.1, patch:.3, arrow:.3, lampcap:.08, ration:.15 },
    salvage: { circuit:.12, ore:.4 },
    cupboard: { ration:.15, seed:.2 }, wreck: { circuit:.35, patch:.3 }, medbox: { kit:.35 }, footlocker: { patch:.5, kit:.25, helmet:.12, vest:.05 }, hay: { food:.1 },
    wardrobe: { patch:.5, boots:.12, jacket:.1, pack:.06 }, desk: { circuit:.4, food:.2, patch:.15 }, safe: { circuit:.6, kit:.6, helmet:.25, vest:.2, lampcap:.2, ration:.4 },
  },
  tools: { tree:"axe", rock:"pick", ore:"pick", salvage:"pry", cache:"pry", crate:"", debris:"", herbs:"", berries:"", mushrooms:"", stones:"", hay:"", cupboard:"", wreck:"pry", medbox:"", footlocker:"", wardrobe:"", desk:"", safe:"pry" },
  daySeconds: 180, nightSeconds: 60, hordeInterval: 3, warningSeconds: 45,
  spawnRadius: 28, spawnMost: 56,        // how far out the horde appears: further when your base is big
  spawnGap: 0.85,

  hero: { hp: 100, speed: 3.7, heal: 4 },
  bulletSpeed: 40,

  belt: 6, pockets: 24,                  // equipment slots at the bottom of the screen, and backpack slots
  shareRange: 14,                        // storage this close is used for crafting and building too

  // damage is for one hit on you, breaks is for one hit on a wall. A zombie hits once a second.
  zombies: {
    walker: { hp: 60,  speed: 2.2, damage: 12, breaks: 7, size: 1 },
    runner: { hp: 35,  speed: 4.2, damage: 9,  breaks: 5, size: 0.85 },
    big:    { hp: 320, speed: 1.4, damage: 40, breaks: 38, size: 1.7 },
  },

  patrol: { walker: 3 },                 // a quiet night
  hordes: [                              // every third night; after the last line they keep growing
    { walker: 9, runner: 2 },
    { walker: 12, runner: 3, big: 1 },
    { walker: 15, runner: 6, climber: 3, big: 2 },
    { walker: 21, runner: 11, climber: 5, guard: 4, gas: 3, big: 4 },
  ],
  hordeGrowth: 0.18,                     // each horde after the last line is this much bigger
  hordeMost: 160,
};

const SURVIVAL = {
  hungerPerSecond: .05, staminaPerSecond: 6, recovery: 15,
  swingCost: 7, cropDays: 2, saveSeconds: 30, wanderRange: 9, chase: 7,
  knockback: .39,
};

// How long a day and a night are, in seconds. Worlds from before the big map keep their short days.
const dayLong=()=>SETTINGS.daySeconds*(game?.rules?.dayLength||1), nightLong=()=>SETTINGS.nightSeconds*(game?.rules?.dayLength||1);

// Rules a player can change for their own game. 1 is normal.
const RULES = {
  resources:   { name:"Resources gathered",  values:[.5,1,1.5,2,3] },
  loot:        { name:"Loot in containers",  values:[.5,1,1.5,2] },
  needs:       { name:"Hunger speed",        values:[0,.5,1,1.5,2] },
  hordeEvery:  { name:"Days between hordes", values:[2,3,4,5,7], normal:3 },
  hordeSize:   { name:"Horde size",          values:[.4,.7,1,1.4,2] },
  dayLength:   { name:"Length of a day",     values:[1,1.5,2,3], fresh:1.5 },      // fresh: what a new world starts with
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

const SITE_REWARD=6, WARDEN_POWER=1.45;

const NODE_RADIUS={tree:.3,rock:.49,ore:.49};

const WARDEN={period:7,warn:4.7,rush:5.7,boost:2.6};

const POWER={reach:10,pole:24,drop:12,solar:6,generator:8,woodSeconds:15,capacity:360,step:1,upgrade:{gears:2},boost:1.5};

const MAP_PINS=8, PIN_DISTANCE=6;
