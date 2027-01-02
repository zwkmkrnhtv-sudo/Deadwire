// The rules of the game. Nothing in this file draws, plays a sound or reads the keyboard,
// so test.html can play whole rounds of it in a second.
//
// Positions: x is left and right, z is near and far. A square is named by whole numbers, cx and cz.
// The house stands on square 0, 0.

let game;

function newGame(seed = Date.now(), { name = "", difficulty = "Survivor", rules = {}, mode = "Normal", penalty = "keep" } = {}) {
  seed = Math.abs(Math.floor(seed)) % 2147483647 || 1;
  game = {
    version: 7, name, difficulty,
    mode, penalty, over: null,                    // what dying means here: death.js
    stats: { hordes: 0, down: 0, deaths: 0, friends: 0 },
    rules: { ...DIFFICULTIES[difficulty], ...rules },
    phase: "day",            // "day", "night", "lost"
    day: 1, elapsed: 0, played: 0,
    seed, world: seed,       // the dice, and the number the land is made from
    slots: emptySlots(SETTINGS.belt + SETTINGS.pockets), selected: 0,
    gear: { head: null, torso: null, legs: null, feet: null, back: null, extra: null },
    learned: new Set(), jobs: [],
    plans: [],                                    // what you want to build or make next: plans.js
    cars: freshCars(),                            // cars that run again: vehicles.js
    callow: freshCallow(),                        // the lock and the flights at Fort Callow: lockdown.js
    shelter: null,                                 // the rooms you dug yourself: shelter.js
    meet: null, meetRest: 0,                      // what you run into on the way: encounters.js
    folk: makeFolk(),                             // everyone who is still alive: folk.js
    base: "", homes: {}, visitedBases: 0,         // where you live: headquarters.js. Land and buildings that are yours: properties.js
    houseHp: HOUSE_LEVELS[0].hp, houseLevel: 0, cabin: {}, doorOpen: false,
    hero: { hunger: 100, stamina: 100, x: -1.2, z: -.6, angle: -.7, hp: SETTINGS.hero.hp, wait: 0, resting: 0, calm: 0, attack: null, cut: 0, sick: 0, healing: 0, effects: {} },
    pieces: new Map(),       // "cx,cz" -> piece
    layers: new Map(),       // floors and roofs: "base:cx,cz" -> piece
    edges: new Map(),        // house walls on the edges of squares: "cx,cz,x" -> piece
    rotation: 0, builds: 0,
    chest: { slots: emptySlots(HOUSE_LEVELS[0].slots) },
    drops: [], nodes: new Map(), taken: new Map(), visited: {},
    decoded:false, wardenDown:false, crew:[],
    pins:[], tracking:0, armed:{},          // armed: which guns you have found for sure, in loot

    found: new Set(), radio: { fixed: false, amp: false, heard: [] }, places: {}, supply: null, seen: new Set(), openDoors: new Set(),
    bunkers: {}, cages: [], trapped: 0, poundings: new Map(),
    swing: 0, target: null,
    zombies: [], animals: [], bullets: [], lures: [], goal: 0, toSpawn: [], spawnWait: 0,
    events: [],              // what just happened, for sounds and effects
  };
  // You wake up in the house with the clothes you have on. One axe lies on the table; the trunk holds a little.
  game.gear.torso = newStack("jacket");
  dropAt(...SETTINGS.table, [newStack("axe")]);
  for (const [key, n] of Object.entries(SETTINGS.trunk)) putIn(game.chest.slots, newStack(key, n));
  growLand();
  homeCoop();
  firstAnimals();
}

// Random numbers from a seed: the same seed gives the same round, so a test never passes by luck.
function random() {
  game.seed = (game.seed * 48271) % 2147483647;
  return game.seed / 2147483647;
}

function happened(type, x = 0, z = 0, more) {
  game.events.push(more === undefined ? { type, x, z } : { type, x, z, more });
}

// ---------- Day and night ----------

const hordeEvery = () => game.rules.hordeEvery || SETTINGS.hordeInterval;
const hordeDay = (day = game.day) => day % hordeEvery() === 0;
const daysToHorde = () => (hordeEvery() - game.day % hordeEvery()) % hordeEvery();
const phaseLength = () => game.phase === "day" ? dayLong() : nightLong();
// Seconds until the next horde night starts, for the countdown.
function secondsToHorde() {
  const whole = dayLong() + nightLong();
  if (game.phase === "night") return hordeDay() ? 0 : nightLong() - game.elapsed + (daysToHorde() - 1) * whole + dayLong();
  return daysToHorde() * whole + dayLong() - game.elapsed;
}

function hordeFor(day) {
  const wave = Math.max(1, Math.round(day / hordeEvery())), last = SETTINGS.hordes.length;
  const base = SETTINGS.hordes[Math.min(wave, last) - 1], more = 1 + Math.max(0, wave - last) * SETTINGS.hordeGrowth;
  const counts = {};
  let all = 0;
  for (const [kind, n] of Object.entries(base)) all += counts[kind] = Math.max(1, Math.round(n * more * game.rules.hordeSize));
  if (all > SETTINGS.hordeMost) for (const kind in counts) counts[kind] = Math.ceil(counts[kind] * SETTINGS.hordeMost / all);
  return counts;
}

function tickTime(dt) {
  const length = phaseLength(), warning = length - SETTINGS.warningSeconds;
  if (game.phase === "day" && hordeDay() && game.elapsed < warning && game.elapsed + dt >= warning)
    happened("warning");
  game.elapsed += dt;
  if (game.elapsed < length - 1e-8) return;
  game.elapsed = 0;
  if (game.phase === "night") return dawn();
  game.phase = "night";
  const counts = hordeDay() ? hordeFor(game.day) : SETTINGS.patrol;
  for (const [kind, count] of Object.entries(counts))
    for (let i = 0; i < count; i++) game.toSpawn.push(kind);
  for (let i = game.toSpawn.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [game.toSpawn[i], game.toSpawn[j]] = [game.toSpawn[j], game.toSpawn[i]];
  }
  sendDrover(game.toSpawn);
  game.spawnGap = Math.min(SETTINGS.spawnGap, (nightLong() - 12) / game.toSpawn.length);
  game.spawnWait = 1;
  happened("night");
}
function dawn() {
  if (hordeDay()) {
    game.stats.hordes++;
    game.toSpawn = [];
    game.zombies = game.zombies.filter(z => z.roam);
  }
  game.phase = "day";
  game.elapsed = 0;
  game.day++;
  regrow();
  for (const p of game.pieces.values()) if (p.kind === "coop" && found("hens")) { p.eggs = Math.min(SETTINGS.pieces.coop.most, (p.eggs || 0) + SETTINGS.pieces.coop.lays * (p.fed ? BONUS.feed : 1)); p.fed = false; }
  supplyDawn();
  flightDawn();
  outpostDawn();
  shelterDawn();
  meetDawn();
  happened("dawn");
}
// After the house fell: the horde moves on, and you dig yourself out. What you built and stored is still yours.
function recover() {
  if (game.phase !== "lost" || isOver()) return;
  for (const key in game.places) sleepPlace(key);
  if (bunkerNow()) clearBunker(bunkerNow());
  game.zombies = []; game.toSpawn = []; game.bullets = [];
  patchBase();
  game.hero.dead = null; // the player dug themselves out; the death penalty was already paid
  game.phase = "night";
  if (hordeDay()) game.stats.hordes--;   // this one you didn't hold
  dawn();
}

function addZombie(kind, x, z, more = {}) {
  const hp = SETTINGS.zombies[kind].hp * game.rules.enemies;
  const zombie = { kind, x, z, angle: 0, hp, maxHp: hp, look: Math.floor(random() * 1e6), rising: 1, wait: 0, ...more };
  game.zombies.push(zombie);
  return zombie;
}
// They come from outside your base, however big it is.
function spawnEdge() {
  const { x, z } = baseSpot();
  let far = 0;
  for (const map of [game.pieces, game.edges]) for (const p of map.values()) if (!levelOf(p.x)) { const r = Math.max(Math.abs(p.x - x), Math.abs(p.z - z)); if (r < 60 && r > far) far = r; }
  return Math.min(SETTINGS.spawnMost, Math.max(SETTINGS.spawnRadius, far + 9));
}
function spawnZombie(kind) {
  const edge = spawnEdge(), home = baseSpot();
  let x, z;
  // They come from a side where no river or lake lies between you.
  for (let tries = 0; tries < 14; tries++) {
    const along = (random() * 2 - 1) * edge;
    [x, z] = [[along, -edge], [along, edge], [-edge, along], [edge, along]][Math.floor(random() * 4)];
    if (![.2, .35, .5, .6, .7, .8, .9, 1].some(t => tooDeep(home.x + x * t, home.z + z * t))) break;
  }
  // Spawn outside a wall even if the player fortified the whole spawn ring, and never inside a building.
  const base = home, wall = () => solidAt(base.x + x, base.z + z, .45) || siteWall(base.x + x, base.z + z, .45) || siteInside(base.x + x, base.z + z);
  while (wall() && Math.max(Math.abs(x), Math.abs(z)) < edge + 40) {
    if (Math.abs(x) >= Math.abs(z)) x += Math.sign(x) * SETTINGS.cell;
    else z += Math.sign(z) * SETTINGS.cell;
  }
  const end = SETTINGS.gridHalf * SETTINGS.cell - 1, within = v => Math.max(-end, Math.min(end, v));
  addZombie(kind, within(base.x + x), within(base.z + z));
}

// ---------- One step of the game ----------

// controls: { moveX, moveZ, aimX, aimZ, shooting, sprint }
let clearedFor = null;
function updateGame(dt, controls) {
  meetFolk();
  if (isOver()) return lieStill(dt); // only finish the death animation, not another moment of the world
  if (clearedFor !== game) { clearedFor = game; settleCars(); if (!game.hero.tower && !game.hero.drives) stepClear(game.hero); for (const c of game.crew) if (!c.away && !c.rides) stepClear(c, .32); }        // an old save can put you inside something solid
  if (game.phase === "lost") return;
  game.played += dt;
  tickTime(dt);
  controls = guideHands(controls);
  survival(dt, controls);
  if (game.hero.drives) drive(dt, controls); else updateHero(dt, controls);
  growLand();
  // A pre-collision save or newly streamed block may contain an occupied trunk.
  if(!game.hero.drives && solidNode(game.hero.x,game.hero.z,.5)) clearNode(game.hero);
  harvest(dt);
  updateJobs(dt);
  explore(dt);
  updateAnimals(dt);
  updateGoals(dt);
  updateStructures(dt);
  updateBullets(dt);

  game.spawnWait -= dt;
  if (game.toSpawn.length && game.spawnWait <= 0) {
    spawnZombie(game.toSpawn.pop());
    game.spawnWait = game.spawnGap || SETTINGS.spawnGap;
  }
  updateZombies(dt);
  updateBursts(dt);
  updateCrew(dt);
  updateMeet(dt);
  updateCallow(dt);
  updateFolk(dt);

  if (baseFell() && !isOver()) { // an ended Hardcore world must reach its own ending
    game.houseHp = Math.max(0, game.houseHp);
    game.phase = "lost";
    happened("lost");
  }
}

function survival(dt, controls) {
  const hero = game.hero;
  updateHealth(dt);
  hero.hunger = Math.max(0, hero.hunger - dt * SURVIVAL.hungerPerSecond * game.rules.needs * (feels("fed") ? .5 : 1) * gearFactor("hunger") * (hasRoom("living") ? .5 : 1));
  hero.rested = Math.max(0, (hero.rested || 0) - dt);
  updateStance(controls);
  const rate = hero.running ? (feels("rush") ? 0 : -1) * SURVIVAL.staminaPerSecond * (hero.rested > 0 ? .67 : 1) * (knows("Distance") ? BONUS.distance : 1) : game.swing ? 0 : shelterAir() * SURVIVAL.recovery * breathing();
  hero.stamina = Math.min(100, Math.max(0, hero.stamina + dt * rate));
  if (hero.stamina === 0) hero.exhausted = true;
  if (hero.stamina > 20) hero.exhausted = false;
}

function updateHero(dt, controls) {
  const hero = game.hero, spec = SETTINGS.hero;
  if (hero.dead) return lieStill(dt);
  hero.safe = Math.max(0, (hero.safe || 0) - dt);
  hero.calm -= dt;                       // you heal quickly once nothing has hit you for a while
  hero.hp = Math.min(Math.max(hero.hp, hpMost()), hero.hp + spec.heal * healsNow() * shelterAir() * dt * (hero.calm > 0 ? .2 : 1) * (nursed() ? 4 : hasRoom("bathroom") ? 3 : byCabinet() ? 2 : 1) * (hero.hunger > 0 ? 1 : .2));

  let { moveX, moveZ } = controls;
  if (hero.tower) {                      // on the watchtower you only turn and shoot
    if (!towerOf(hero)) hero.tower = null;
    moveX = moveZ = 0;
  }
  const length = Math.hypot(moveX, moveZ);
  if (length > 1) { moveX /= length; moveZ /= length; }        // diagonal is not faster
  const edge = (SETTINGS.gridHalf + 0.5) * SETTINGS.cell;
  const clamp = (v) => Math.max(-edge, Math.min(edge, v));
  // Try left-right and near-far on their own, so the hero slides along walls.
  const step = spec.speed * dt * paceNow() * aimPace() * gearFactor("speed");
  const page = levelOf(hero.x) * PAGE, x = clamp(hero.x - page + moveX * step) + page, z = clamp(hero.z + moveZ * step);
  if (hero.tower) {
    hero.angle = Math.atan2(controls.aimX - hero.x, controls.aimZ - hero.z);
    return updateAttack(dt, controls);
  }
  const was0 = { x: hero.x, z: hero.z };
  if (!walkBlocked(x, hero.z, 0.5) && !propAhead(x, hero.z, hero.x, hero.z) && !atPit(x, hero.z, hero.x, hero.z)) hero.x = x;
  if (!walkBlocked(hero.x, z, 0.5) && !propAhead(hero.x, z, hero.x, hero.z) && !atPit(hero.x, z, hero.x, hero.z)) hero.z = z;
  if (moveX || moveZ) throughDoor(hero, was0, moveX, moveZ, step);
  if (hero.x === was0.x && hero.z === was0.z && (moveX || moveZ)) stepClear(hero);      // never stuck for good
  const was = hero.x;
  if (climb(hero)) { controls.aimX += hero.x - was; happened("climb", hero.x, hero.z); }

  hero.angle = Math.atan2(controls.aimX - hero.x, controls.aimZ - hero.z);
  updateAttack(dt, controls);
}

function updateZombies(dt) {
  const home = baseSpot(), homeRoom = baseHouse();
  const hero = game.hero;
  for (const zombie of game.zombies) {
    if (zombie.rising > 0) { zombie.rising -= dt; continue; }
    const spec = SETTINGS.zombies[zombie.kind];
    zombie.wait -= dt;
    zombie.flinch = Math.max(0, (zombie.flinch || 0) - dt);
    zombie.mad = Math.max(0, (zombie.mad || 0) - dt);
    if (zombie.driven > 0) zombie.driven -= dt;
    if (zombie.kind === "drover") { if (droverActs(zombie, dt)) continue; }
    else if (spec.boss) { updateBoss(zombie, dt); continue; }
    if (zombie.over) { keepClimbing(zombie, dt); continue; }
    if (!slideOn(zombie, dt)) continue;
    if (zombie.down > 0) { zombie.down -= dt; zombie.stun = 0; continue; }          // off their feet
    if (zombie.stun > 0) { zombie.stun -= dt; continue; }
    if (zombie.strike) { updateStrike(zombie, dt); if (zombie.strike) continue; }
    if (isUnder(zombie.x)) { (inShelter(zombie) ? invade : updateUnder)(zombie, spec, dt); continue; }
    const cage = zombie.warden ? null : cageLure(zombie);
    if (cage && cageCatch(zombie, cage)) continue;
    // Those who live out there notice you when they are close and nothing solid is in between. Then they
    // stay after you for a while, around corners and over stairs.
    zombie.after = Math.max(0, (zombie.after || 0) - dt);
    if (zombie.roam) {
      const far = Math.hypot(hero.x - zombie.x, hero.z - zombie.z);
      if (hero.resting <= 0 && far < SURVIVAL.wanderRange * noticeNow() && (far < 3 * noticeNow() || sameRoom(zombie, hero))) zombie.after = SURVIVAL.chase;
      if (hero.resting > 0 || gap(hero, zombie) > SURVIVAL.wanderRange * 2.2) zombie.after = 0;
    }
    if (zombie.roam && zombie.after && !zombie.mad && !cage && folkCloser(zombie, hero) && huntFolk(zombie, dt)) { climb(zombie); continue; }
    if (zombie.roam && !zombie.after && !zombie.mad && !cage) {
      if (huntFolk(zombie, dt)) continue;
      wander(zombie, dt);
      climb(zombie);
      const pit = pieceAt(toCell(zombie.x), toCell(zombie.z));
      if (pit?.kind === "pit") fallIn(zombie, pit);
      continue;
    }

    // Go for the hero when close, or else for the house.
    const heroNear = hero.resting <= 0 && (zombie.roam ? zombie.after > 0 || zombie.mad > 0 : gap(hero, zombie) < (zombie.mad > 0 ? 14 : 6 * noticeNow()));
    // A noisy can draws them away, unless you stand right there.
    const lure = cage || !zombie.roam && !(heroNear && Math.hypot(hero.x - zombie.x, hero.z - zombie.z) < 2.6) && game.lures.find(l => Math.hypot(l.x - zombie.x, l.z - zombie.z) < 17);
    const hatch = lure || heroNear ? null : hatchFor(zombie);
    if (hatch && climbDown(zombie, hatch)) continue;
    const target = lure || (heroNear ? hero : hatch || home);
    let goal = wayTo(zombie, target);
    if (goal === home && !(homeRoom && inRing(homeRoom, zombie.x, zombie.z))) { marchStuck(zombie, dt); goal = marchStep(zombie) || goal; }
    const toX = goal.x - zombie.x, toZ = goal.z - zombie.z;
    const far = Math.hypot(toX, toZ) || 1;
    const straight = Math.atan2(toX, toZ), closeBy = target === hero && far < 1.6, way = closeBy ? straight : steer(zombie, straight, far, dt, target === hero && !homeInterior(hero.x, hero.z), goal === hero);

    let speed = spec.speed * turnTo(zombie, way, dt) * ownPace(zombie) * drivenPace(zombie);
    if (target === hero && far > 1.5 && far < 3.2 && Math.abs(zombie.crowd || 0) > .3) speed *= .4;      // no room in front: they wait behind the others
    if(zombie.warden) {
      zombie.cycle=((zombie.cycle||0)+dt)%WARDEN.period;
      if(zombie.cycle>WARDEN.rush) speed*=WARDEN.boost;
      else if(zombie.cycle>WARDEN.warn) speed=0;
    }
    const under = pieceAt(toCell(zombie.x), toCell(zombie.z));
    if (under) {
      const pace = stepOn(zombie, under, dt);
      if (pace === null) continue;
      speed *= pace;
    }
    if (zombie.burning > 0) {            // out of the fire, but still alight
      zombie.burning -= dt;
      if (!harm(zombie, 8 * dt)) continue;
    }
    if (zombie.held > 0) { zombie.held -= dt; continue; }

    const x = zombie.x + Math.sin(way) * speed * dt, z = zombie.z + Math.cos(way) * speed * dt;
    const blocked = solidAt(x, z, 0.45), full = atPit(x, z, zombie.x, zombie.z, true);
    if (full) {                          // around the rim, always the same way for the same one
      const way = zombie.look % 2 ? 1 : -1, dx = full.x - zombie.x, dz = full.z - zombie.z, l = Math.hypot(dx, dz) || 1;
      const sx = zombie.x - way * dz / l * speed * dt, sz = zombie.z + way * dx / l * speed * dt;
      if (!solidAt(sx, sz, .45)) { zombie.x = sx; zombie.z = sz; }
      continue;
    }
    if (lure && far < 1.6) continue;
    if (heroNear && !lure && goal === hero && !hero.tower && far < 1.4 && blowClear(zombie, hero)) lightFuse(zombie, dt) || (angleBetween(straight, zombie.angle) < .7 && hit(zombie, spec, "hero"));
    else if (blocked && blocked !== "house" && startClimb(zombie, blocked)) continue;
    else if (blocked && lightFuse(zombie, dt)) continue;
    else if (blocked) {
      // Slide around corners when a diagonal route is open. Break closed defenses.
      if (blocked !== "house" && Math.abs(toX) > 1 && Math.abs(toZ) > 1 && !solidAt(x, zombie.z, .45)) zombie.x = x;
      else if (blocked !== "house" && Math.abs(toX) > 1 && Math.abs(toZ) > 1 && !solidAt(zombie.x, z, .45)) zombie.z = z;
      else hit(zombie, spec, blocked);
    }
    else if (solidNode(x,z,.4)) {
      const n=solidNode(x,z,.4), ax=zombie.x-n.x, az=zombie.z-n.z;
      const sign=ax*toZ-az*toX>=0?1:-1;
      const k=speed*dt/(Math.hypot(ax,az)||1);
      const tx=zombie.x+(ax*.2-sign*az)*k, tz=zombie.z+(az*.2+sign*ax)*k;
      if(!walkBlocked(tx,tz,.4) && !solidAt(tx,tz,.4)) { zombie.x=tx; zombie.z=tz; }
      else if(solidNode(zombie.x,zombie.z,.4)) clearNode(zombie);
    }
    else if (inWay(zombie, x, z, goal === hero && far < 1.3 ? 0 : dt)) beatDoor(zombie) || beatWall(zombie) || (houseAround(zombie.x, zombie.z) ? slip : aroundRuin)(zombie, x, z, speed * dt);
    else { zombie.x = x; zombie.z = z; }
    climb(zombie);
    if (target === hero) meetOnStairs(zombie, hero);
  }
  game.zombies = game.zombies.filter((z) => z.hp > 0);
  spreadOut();
}
// Out through the open south side of a ruin, or round the outside of it.
function aroundRuin(zombie, x, z, step) {
  const site = SITES.find(({ 2: a, 3: b, house }) => !house && Math.abs(a - x) < 5 && Math.abs(b - z) < 4);
  if (!site) {                           // a wreck or a silo: slip along it
    const a = Math.sign(Math.sin(zombie.angle)) || 1, b = Math.sign(Math.cos(zombie.angle)) || 1;
    if (!siteWall(zombie.x + a * step, zombie.z, .3)) zombie.x += a * step;
    else if (!siteWall(zombie.x, zombie.z + b * step, .3)) zombie.z += b * step;
    else if (!siteWall(zombie.x - a * step, zombie.z, .3)) zombie.x -= a * step * 3;
    return;
  }
  const [, , a, b] = site, side = Math.sign(zombie.x - a) || 1;
  const inside = Math.abs(zombie.x - a) < 3.75 && Math.abs(zombie.z - b) < 2.85;
  const dx = Math.sign((inside ? a : a + side * 4.6) - zombie.x) * step, dz = Math.sign(b + 4 - zombie.z) * step;
  if (!siteWall(zombie.x + dx, zombie.z) && !solidAt(zombie.x + dx, zombie.z, .45)) zombie.x += dx;
  if (!siteWall(zombie.x, zombie.z + dz) && !solidAt(zombie.x, zombie.z + dz, .45)) zombie.z += dz;
}

function hurtHero(damage, by = "") {
  const hero = game.hero;
  if (hero.dead || hero.safe > 0) return;
  if (hero.drives && by !== "crash") { damage = carTakes(damage, by); if (!damage) return; }
  if (by === "gas") damage *= gearFactor0("gas");
  const through = (1 - armor()) * eased();
  hero.hp -= damage * through;
  openWound(damage, through, by);
  hero.calm = 5;
  for (const s of Object.values(game.gear)) wearDown(s, damage / 6);
  happened("ouch", hero.x, hero.z, damage);
  if (hero.hp <= 0) die(by);
}

// Zombies push each other apart, but never into a wall.
function spreadOut() {
  const all = game.zombies;
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    const a = all[i], b = all[j], dx = b.x - a.x, dz = b.z - a.z;
    if (dx > 2 || dx < -2 || dz > 2 || dz < -2) continue;
    const far = Math.hypot(dx, dz) || 0.01;
    const room = 0.55 * (SETTINGS.zombies[a.kind].size + SETTINGS.zombies[b.kind].size);
    noteCrowd(a, b, dx, dz, far, room);
    if (far >= room) continue;
    const px = (dx / far) * (room - far) * 0.2, pz = (dz / far) * (room - far) * 0.2;
    const shut = (x, z, who) => noRoom(x, z, .45, who) || solidNode(x, z, .4) || (isUnder(x) && siteWall(x, z, .4));
    if (!SETTINGS.zombies[a.kind].boss && !shut(a.x - px, a.z - pz, a)) { a.x -= px; a.z -= pz; }
    if (!SETTINGS.zombies[b.kind].boss && !shut(b.x + px, b.z + pz, b)) { b.x += px; b.z += pz; }
  }
}

// Companions share the building routes with the infected, but never attack doors.
// A bounded local search handles player-built obstacles between doorways.
const crewPoint=p=>({x:p.x,z:p.z});
function issueOrder(c,order,resource,store) {
  if(!game.crew.includes(c)) return false;
  if(c.away) {                           // out there it hears you, and turns around
    if(order==="Scout") return false;
    c.away.left=Math.min(c.away.left,SCOUT.back); c.away.after=order; return true;
  }
  if(order==="Scout") return sendScout(c);
  if(["Guard","Home"].includes(order) && !knows("Command")) return false;
  if(order==="Gather") {
    if(!c.modules.includes("worker") || !["tree","rock","farm","mend"].includes(resource) || (resource==="farm" && !knows("Agriculture")) || game.pieces.get(store)?.kind!=="partsBin" || levelOf(game.hero.x)) return false;
    c.job={resource,store,area:crewPoint(game.hero)};
  } else if(order==="Tend") {
    if(!c.modules.includes("tender") || !SETTINGS.pieces[game.pieces.get(resource)?.kind]?.makes) return false;
    c.job={resource:"tend",target:resource,time:0};
  } else if(order==="Haul") {
    if(!c.modules.includes("hauler") || !game.pieces.get(store)?.slots || !game.pieces.get(resource)?.slots || store===resource) return false;
    c.job={resource:"haul",store,target:resource,trips:0};
  } else if(!["Hold","Follow","Guard","Home","Cancel"].includes(order)) return false;
  else delete c.job;
  c.anchor=crewPoint(order==="Cancel"?c:game.hero);
  c.role=order==="Gather"?({farm:"Farmer",mend:"Builder"}[resource]||"Worker"):order==="Haul"?"Carrier":order==="Tend"?"Machinist":order==="Guard"?"Guard":"Escort";
  c.order=order==="Cancel"?"Hold":order;
  c.task=c.order;
  c.delay=0;
  c.path=[];
  c.scan=0;
  return true;
}
// One word for the whole team. Workers keep working, unless you call everybody to you.
function orderAll(order,team=0) {
  let n=0;
  for(const c of inTeam(team)) if((!["Gather","Haul","Tend","Scout","Transport"].includes(c.order) || order==="Follow") && issueOrder(c,order)) n++;
  if(n) happened("orders",game.hero.x,game.hero.z,[team,order]);
  return n;
}
const nextOrder=()=>game.crew.some(c=>c.order==="Follow")?"Hold":"Follow";
function crewClear(x,z) {
  return !walkBlocked(x,z,.32) && pieceAt(toCell(x),toCell(z))?.kind!=="pit";
}
function detour(c,goal) {
  const todo=[crewPoint(c)], seen=new Set(["0,0"]);
  let best=todo[0];
  for(let i=0;i<todo.length && i<180;i++) {
    const p=todo[i];
    if(gap(p,goal)<gap(best,goal)) best=p;
    if(gap(best,goal)<1) break;
    for(const [a,b] of SIDE_CELLS) {
      const x=p.x+a*.75,z=p.z+b*.75,k=Math.round((x-c.x)/.75)+","+Math.round((z-c.z)/.75);
      if(seen.has(k)) continue;
      seen.add(k);
      if(crewClear(x,z) && crewClear((x+p.x)/2,(z+p.z)/2)) todo.push({x,z,prev:p});
    }
  }
  const path=[];
  while(best.prev) { path.push(crewPoint(best)); best=best.prev; }
  return path;
}
// In or out of your cabin: line up with the door, then straight through.
function cabinDoor(who,goal) {
  const inside=homeInterior(who.x,who.z);
  if(levelOf(who.x) || levelOf(goal.x) || inside===homeInterior(goal.x,goal.z) || !game.doorOpen || Math.hypot(who.x,who.z)>14) return null;
  const lined=Math.abs(who.x)<.14 && (inside?who.z>1.9:who.z<3.9);
  return {x:0,z:lined===inside?3.8:2};
}
// Doorways are narrow. Walk at one a little beside its middle and you slide in instead of catching on the frame.
function throughDoor(hero,was,moveX,moveZ,step) {
  let door=null;
  if(!levelOf(hero.x) && game.doorOpen && Math.abs(hero.x)<1.3 && Math.abs(hero.z-2.86)<1.2) door={x:0,z:2.86,flat:true};
  else { const d=doorsNear(hero.x,hero.z,1.6).find(d=>d.open); if(d) door={x:d.x,z:d.z,flat:d.door.flat}; }
  if(!door) return;
  const along=door.flat?"z":"x", side=door.flat?"x":"z", go=door.flat?moveZ:moveX, off=door[side]-hero[side];
  if(Math.abs(go)<.35 || Math.abs(hero[along]-was[along])>step*.2 || (door[along]-hero[along])*go<-.5 || Math.abs(off)<.02 || Math.abs(off)>1) return;
  const to=hero[side]+Math.sign(off)*Math.min(Math.abs(off),step*.9), x=door.flat?to:hero.x, z=door.flat?hero.z:to;
  if(!walkBlocked(x,z,.5)) { hero.x=x; hero.z=z; }
}
function crewWalk(c,goal,dt,stop,ease=1) {
  if(isUnder(c.x)) return walkUnder(c,goal,dt,stop);
  if(gap(c,goal)<=stop && sameRoom(c,goal)) { c.path=[]; return true; }
  if(c.path?.length && gap(c,c.path.at(-1))<.13) c.path.pop();
  const next=c.path?.at(-1)||cabinDoor(c,goal)||wayTo(c,goal), dx=next.x-c.x,dz=next.z-c.z;
  const ratio=Math.min(1,(c.pace||paceOf(c))*ease*dt/(Math.hypot(dx,dz)||1));
  c.angle=Math.atan2(dx,dz);
  const x=c.x+dx*ratio,z=c.z+dz*ratio;
  if(crewClear(x,z)) {
    c.x=x; c.z=z;
    if(climb(c)) c.path=[];
  } else if(c.scan<=0) {
    c.path=detour(c,levelOf(c.x)===levelOf(goal.x)?goal:next);
    c.scan=CREW.scan;
    if(!c.path.length) c.task="Blocked · check doors";
  }
  return false;
}
function runWorker(c,dt) {
  const j=c.job, box=game.pieces.get(j.store);
  if(box?.kind!=="partsBin") { c.task="Reassign storage"; return; }
  if(j.resource==="farm" && c.condition>0 && loadOf(c)===(c.cargo.seed||0) && tendFields(c,box,dt)) return;
  if(j.resource==="mend" && c.condition>0 && mendThings(c,box,dt)) return;
  if(loadOf(c)) {
    c.task="Delivering";
    if(!crewWalk(c,box,dt,1.95)) return;
    const trial=copySlots(box.slots);
    for(const [key,n] of Object.entries(c.cargo)) if(putIn(trial,newStack(key,n))) {
      c.task="Storage full"; c.delay=1; return;
    }
    box.slots=trial;
    if(j.resource!=="mend" && (j.resource!=="farm" || c.cargo.food)) c.xp++;
    c.cargo={};
    return;
  }
  let node=game.nodes.get(j.node);
  if(!node || node.returnDay || node.kind!==j.resource || game.target===node && game.swing) {
    c.task="Returning to work area";
    if(!crewWalk(c,j.area,dt,2)) return;
    let distance=CREW.workRadius;
    j.node=null; j.progress=0;
    for(const [key,n] of game.nodes) if(n.kind===j.resource && !n.returnDay && !(game.target===n && game.swing) && gap(n,j.area)<=distance) {
      distance=gap(n,j.area); j.node=key;
    }
    if(!j.node) { c.task="Waiting for resources"; c.delay=2; }
    return;
  }
  c.task=j.resource==="tree"?"Gathering wood":"Gathering stone";
  if(!crewWalk(c,node,dt,1.8)) return;
  j.progress+=dt;
  if(j.progress<workTime(c)) return;
  const goods=richerWood(yieldOf(node.kind),node);
  for(const [key,n] of Object.entries(goods)) {
    const fit=Math.min(n,limitOf(c)-loadOf(c));
    if(fit) c.cargo[key]=fit;
    if(n>fit) dropAt(node.x,node.z,[newStack(key,n-fit)]);
  }
  takeNode(node); j.node=null; c.condition--;
}
// One blow of a companion. It wears down a little with each.
function crewBlow(c,foe,times=1) {
  const dx=foe.x-c.x, dz=foe.z-c.z, far=Math.hypot(dx,dz)||1;
  markBlow(foe,dx/far,dz/far,c.kind==="big"?2:.7,"fist"); if (!foe.boss) shove(foe,dx/far,dz/far,.18); foe.flinch=.16; unbalance(foe,c.kind==="big"?1.6:.5);
  if (foe.model) hurtFolk(foe,times*(CREW.damage+Math.min(8,Math.floor(c.xp/5))),"hero"); else hurtZombie(foe,times*(rallied(c)?RALLY.hits:1)*firstBlow(c,foe,CREW.damage+Math.min(8,Math.floor(c.xp/5))));
  c.condition=Math.max(0,c.condition-(c.modules.includes("frame")?1:2));
  c.xp++;
  game.zombies=game.zombies.filter(z=>z.hp>0);
}
function updateCrew(dt) {
  const limit=Math.max(LEAD_ALWAYS,crewLimit());
  const ranks={}; let led=0;
  for(const c of game.crew) {
    const signal=c.special || led++<limit;
    if(c.away) {
      const after=c.away.after;
      if(after && c.away.left<=dt) { if(c.away.road) endRoad(c,""); else scoutBack(c,true); issueOrder(c,after); }
      else if(c.away.road) roadStep(c,dt); else scoutStep(c,dt);
      continue;
    }
    if(c.rides) { if(game.hero.drives===c.rides) { c.wait=0; continue; } delete c.rides; stepClear(c,.32); }
    if(solidNode(c.x,c.z,.32)) clearNode(c);
    c.wait=Math.max(0,c.wait-dt*(rallied(c)?1.3:1)); if(c.rally>0) c.rally-=dt; medicStep(c,dt);
    c.scan-=dt;
    if(isUnder(c.x) && !isUnder(game.hero.x) && !staysBelow(c)) bringUp(c);
    if(!signal) { c.task="No signal: a control mast needs power"; continue; }
    if(c.dash>0) { ramOn(c,dt); continue; }
    if(c===guiding) { guideStep(c,dt); continue; }
    if(c.delay>0) { c.delay-=dt; continue; }
    if(c.order==="Gather" && (c.condition>0 || loadOf(c))) { runWorker(c,dt); continue; }
    if(c.order==="Haul" && (c.condition>0 || loadOf(c))) { haulStep(c,dt); continue; }
    if(c.order==="Tend" && c.condition>0) { tendStep(c,dt); continue; }
    if(["Gather","Haul","Tend"].includes(c.order)) issueOrder(c,"Hold");
    const goal=c.order==="Home"?HOME:c.order==="Follow"?game.hero:c.anchor;
    c.task=c.condition>0?c.order:"Needs service · movement only";
    if(c.condition>0 && c.wait<=0 && ["Guard","Follow"].includes(c.order)) {
      const radius=(c.order==="Guard"?(c.modules.includes("sensor")?9:6):3)*(prowls(c)?PROWL.sees:1);
      echoReady(c,dt);
      if(ramReady(c,goal,dt)) continue;
      const foe=raidersNear.find(z=>standingFolk(z) && gap(z,goal)<radius && gap(z,c)<radius && sameRoom(c,z)) || game.zombies.find(z=>z.hp>0 && z.rising<=0 && z.does!=="sleep" && gap(z,goal)<radius && gap(z,c)<radius && sameRoom(c,z));
      if(foe) {
        c.task="Defending";
        if(crewWalk(c,foe,dt,1.6)) {
          crewBlow(c,foe); c.wait=1;
        }
        continue;
      }
    }
    const spot=c.order==="Follow"?"you":Math.round(goal.x)+","+Math.round(goal.z), rank=ranks[spot]=(ranks[spot]??-1)+1;
    if(settle(c,goal,rank,dt,c.order==="Follow"?1.8:.65) && c.order==="Home") issueOrder(c,"Cancel");
  }
  makeRoom(dt);
}
// Around you, or around the spot they keep, in loose rings: they slow down as they come close, hurry when they
// fall behind, and once they stand they stay until you really leave. True when it stands where it should.
function settle(c,goal,rank,dt,close) {
  const ring=close+.6*Math.floor(Math.sqrt(rank)), far=gap(c,goal);
  if(c.stands && far<ring+.9 && sameRoom(c,goal)) return true;
  if(goal===game.hero && far>CREW.lost && catchUp(c,dt)) return false;
  return c.stands=crewWalk(c,goal,dt,ring,far>5 && close>1?CREW.hurry+Math.min(.9,Math.max(0,far-9)*.12):Math.min(1,.25+(far-ring)/1.1));
}
// The country is wide. One that lost you follows your tracks, and comes back into view behind you a little later.
function catchUp(c,dt) {
  c.behind=(c.behind||0)+dt;
  const {x,z}=game.hero;
  if(c.behind<5 || levelOf(x) || levelOf(c.x)) return false;
  const way=Math.atan2(c.x-x,c.z-z);
  for(let i=0;i<12;i++) {
    const a=way+(i%2?1:-1)*Math.ceil(i/2)*.5, nx=x+Math.sin(a)*CREW.joins, nz=z+Math.cos(a)*CREW.joins;
    if(tooDeep(nx,nz) || siteInside(nx,nz) || !crewClear(nx,nz)) continue;
    Object.assign(c,{x:nx,z:nz,path:[],behind:0,stands:false});
    return true;
  }
  return false;
}
// They keep out of each other's way and step aside for you. Whoever is on a way around something, or in a door, goes first.
function makeRoom(dt) {
  const all=game.crew.filter(c=>!c.away && !c.dash && c!==guiding), hero=game.hero, step=CREW.aside*dt;
  for(const c of all) {
    if(c.path?.length || c.order==="Gather" || c.order==="Haul" || c.order==="Tend" || doorsNear(c.x,c.z,1.2).length || Math.abs(flatX(c.x))<1 && Math.abs(c.z-2.9)<1.2) continue;
    let px=0, pz=0;
    const from=(o,room)=>{ let dx=c.x-o.x, dz=c.z-o.z, far=Math.hypot(dx,dz); if(far>=room) return; if(far<.02) { const a=all.indexOf(c)*2.4; dx=Math.sin(a); dz=Math.cos(a); far=1; } const push=(room-far)/room; px+=dx/far*push; pz+=dz/far*push; };
    from(hero,1.05);
    for(const o of all) if(o!==c) from(o,.95);
    const strong=Math.hypot(px,pz);
    if(strong<.06) continue;
    const go=Math.min(1,strong*2)*step/strong, x=c.x+px*go, z=c.z+pz*go;
    if(crewClear(x,z)) { c.x=x; c.z=z; } else if(crewClear(x,c.z)) c.x=x; else if(crewClear(c.x,z)) c.z=z;
  }
}
