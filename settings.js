// Every number that changes how the game plays lives here.
// Want a tougher zombie or a cheaper wall? Change it here and reload the page.

const SETTINGS = {
  cell: 2,            // how wide one building square is
  gridHalf: 10,       // the yard is 21 x 21 squares: 10 each way from the beacon
  startScrap: 150,
  dawnScrap: 50,      // extra scrap for getting through a night
  beaconHp: 300,

  hero: { hp: 100, speed: 8, reload: 0.22, damage: 20, range: 18, heal: 4, restTime: 4 },
  bulletSpeed: 40,

  // The pieces you can build. Add one here, add its model in models.js, and it gets a button by itself.
  // solid: zombies and the hero can't walk through it.
  pieces: {
    wall:   { name: "Wall",   cost: 10, hp: 140, solid: true },
    spikes: { name: "Spikes", cost: 15, hp: 60,  solid: false, damage: 30, slow: 0.45, wear: 8 },
    turret: { name: "Turret", cost: 50, hp: 90,  solid: true, range: 10, damage: 14, reload: 0.6 },
  },

  // damage is for one hit, and a zombie hits once a second.
  zombies: {
    walker: { hp: 60,  speed: 2.0, damage: 14, scrap: 5,  size: 1 },
    runner: { hp: 35,  speed: 4.2, damage: 9,  scrap: 6,  size: 0.85 },
    big:    { hp: 320, speed: 1.4, damage: 45, scrap: 25, size: 1.7 },
  },

  // One line for each night. Get through the last one and you win.
  nights: [
    { walker: 8 },
    { walker: 12, runner: 4 },
    { walker: 14, runner: 8, big: 1 },
    { walker: 22, runner: 16, big: 4 },
    { walker: 30, runner: 26, big: 8 },
  ],
  spawnGap: 1.1,      // seconds between zombies on night 1; later nights are faster
};
