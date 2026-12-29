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
