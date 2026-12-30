// The rules of the game. Nothing in this file draws, plays a sound or reads the keyboard,
// so test.html can play whole rounds of it in a second.
//
// Positions: x is left and right, z is near and far. A square is named by whole numbers, cx and cz.
// The house stands on square 0, 0.

let game;

function newGame(seed = Date.now(), { name = "", difficulty = "Survivor", rules = {} } = {}) {
  seed = Math.abs(Math.floor(seed)) % 2147483647 || 1;
  game = {
    version: 2, name, difficulty,
    rules: { ...DIFFICULTIES[difficulty], ...rules },
    phase: "day",            // "day", "night", "lost"
    day: 1, elapsed: 0, played: 0,
    seed, world: seed,       // the dice, and the number the land is made from
    slots: emptySlots(SETTINGS.belt + SETTINGS.pockets), selected: 0,
    gear: { head: null, torso: null, legs: null, feet: null, back: null, extra: null },
    learned: new Set(), jobs: [],
    houseHp: SETTINGS.houseHp, doorOpen: false,
    hero: { hunger: 100, stamina: 100, x: 0, z: 4, angle: 0, hp: SETTINGS.hero.hp, wait: 0, resting: 0 },
    pieces: new Map(),       // "cx,cz" -> piece
    layers: new Map(),       // floors and roofs: "base:cx,cz" -> piece
    rotation: 0, builds: 0,
    chest: { slots: emptySlots(18) },
    drops: [], nodes: new Map(), taken: new Map(), visited: {},
    swing: 0, target: null,
    zombies: [], bullets: [], toSpawn: [], spawnWait: 0,
    events: [],              // what just happened, for sounds and effects
  };
  for (const [key, n] of Object.entries(SETTINGS.kit)) putIn(game.slots, newStack(key, n));
  wear(game.slots.findIndex(s => s?.key === "jacket"));
  receive(SETTINGS.start);
  growLand();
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
const phaseLength = () => game.phase === "day" ? SETTINGS.daySeconds : SETTINGS.nightSeconds;
// Seconds until the next horde night starts, for the countdown.
function secondsToHorde() {
  const whole = SETTINGS.daySeconds + SETTINGS.nightSeconds;
  if (game.phase === "night") return hordeDay() ? 0 : SETTINGS.nightSeconds - game.elapsed + (daysToHorde() - 1) * whole + SETTINGS.daySeconds;
  return daysToHorde() * whole + SETTINGS.daySeconds - game.elapsed;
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
  game.spawnGap = Math.min(SETTINGS.spawnGap, (SETTINGS.nightSeconds - 12) / game.toSpawn.length);
  game.spawnWait = 1;
  happened("night");
}
function dawn() {
  if (hordeDay()) {
    game.toSpawn = [];
    game.zombies = game.zombies.filter(z => z.roam);
  }
  game.phase = "day";
  game.elapsed = 0;
  game.day++;
  regrow();
  happened("dawn");
}
// After the house fell: the horde moves on, and you dig yourself out. What you built and stored is still yours.
function recover() {
  if (game.phase !== "lost") return;
  game.zombies = []; game.toSpawn = []; game.bullets = [];
  game.houseHp = SETTINGS.houseHp * .2;
  Object.assign(game.hero, { x: 0, z: 4, hp: 50, resting: 0 });
  game.phase = "night";
  dawn();
}

function addZombie(kind, x, z, more = {}) {
  const hp = SETTINGS.zombies[kind].hp * game.rules.enemies;
  const zombie = { kind, x, z, angle: 0, hp, maxHp: hp, look: Math.floor(random() * 1e6), rising: 1, wait: 0, ...more };
  game.zombies.push(zombie);
  return zombie;
}
function spawnZombie(kind) {
  const edge = SETTINGS.spawnRadius;
  const along = (random() * 2 - 1) * edge;
  let [x, z] = [[along, -edge], [along, edge], [-edge, along], [edge, along]][Math.floor(random() * 4)];
  // Spawn outside a wall even if the player fortified the whole spawn ring.
  while (solidAt(x, z, 0.45)) {
    if (Math.abs(x) >= Math.abs(z)) x += Math.sign(x) * SETTINGS.cell;
    else z += Math.sign(z) * SETTINGS.cell;
  }
  addZombie(kind, x, z);
}

// ---------- One step of the game ----------

// controls: { moveX, moveZ, aimX, aimZ, shooting, sprint }
function updateGame(dt, controls) {
  if (game.phase === "lost") return;
  game.played += dt;
  tickTime(dt);
  survival(dt, controls);
  updateHero(dt, controls);
  growLand();
  harvest(dt);
  updateJobs(dt);
  explore(dt);
  updateStructures(dt);
  updateBullets(dt);

  game.spawnWait -= dt;
  if (game.toSpawn.length && game.spawnWait <= 0) {
    spawnZombie(game.toSpawn.pop());
    game.spawnWait = game.spawnGap || SETTINGS.spawnGap;
  }
  updateZombies(dt);

  if (game.houseHp <= 0) {
    game.houseHp = 0;
    game.phase = "lost";
    happened("lost");
  }
}

function survival(dt, controls) {
  const hero = game.hero;
  hero.hunger = Math.max(0, hero.hunger - dt * SURVIVAL.hungerPerSecond * game.rules.needs * gearFactor("hunger"));
  hero.running = !!(controls.sprint && (controls.moveX || controls.moveZ) && hero.stamina > 0 && !hero.exhausted && !game.swing && hero.resting <= 0);
  const rate = hero.running ? -SURVIVAL.staminaPerSecond : game.swing ? 0 : SURVIVAL.recovery;
  hero.stamina = Math.min(100, Math.max(0, hero.stamina + dt * rate));
  if (hero.stamina === 0) hero.exhausted = true;
  if (hero.stamina > 20) hero.exhausted = false;
}

function updateHero(dt, controls) {
  const hero = game.hero, spec = SETTINGS.hero;
  if (hero.resting > 0) {                // knocked out: back by the house after a rest
    hero.resting -= dt;
    if (hero.resting <= 0) hero.hp = spec.hp;
    return;
  }
  hero.hp = Math.min(spec.hp, hero.hp + spec.heal * dt * (hero.hunger > 0 ? 1 : .2));

  let { moveX, moveZ } = controls;
  const length = Math.hypot(moveX, moveZ);
  if (length > 1) { moveX /= length; moveZ /= length; }        // diagonal is not faster
  const edge = (SETTINGS.gridHalf + 0.5) * SETTINGS.cell;
  const clamp = (v) => Math.max(-edge, Math.min(edge, v));
  // Try left-right and near-far on their own, so the hero slides along walls.
  const step = spec.speed * dt * (hero.running ? SURVIVAL.sprint : 1) * gearFactor("speed");
  const x = clamp(hero.x + moveX * step), z = clamp(hero.z + moveZ * step);
  if (!walkBlocked(x, hero.z, 0.5)) hero.x = x;
  if (!walkBlocked(hero.x, z, 0.5)) hero.z = z;

  hero.angle = Math.atan2(controls.aimX - hero.x, controls.aimZ - hero.z);
  hero.wait -= dt;
  const stack = held(), gun = ITEMS[stack?.key]?.gun;
  if (!gun || game.swing || !controls.shooting || hero.wait > 0) return;
  if (stack.life === 0) { hero.wait = .5; happened("broken", hero.x, hero.z); return; }
  hero.wait = gun.reload;
  const bolts = gun.bolts || 1;
  for (let i = 0; i < bolts; i++)
    shoot(hero.x, hero.z, hero.angle + (gun.spread || 0) * (i - (bolts - 1) / 2), gun.damage, gun.range, gun.pierce);
  wearDown(stack);
  happened("shot", hero.x, hero.z);
}

function shoot(x, z, angle, damage, range, pierce = 0) {
  const dx = Math.sin(angle), dz = Math.cos(angle);
  game.bullets.push({ x: x + dx, z: z + dz, dx, dz, angle, damage, left: range, pierce });
}

function updateBullets(dt) {
  const step = SETTINGS.bulletSpeed * dt;
  for (const bullet of game.bullets) {
    bullet.x += bullet.dx * step;
    bullet.z += bullet.dz * step;
    bullet.left -= step;
    for (const zombie of game.zombies) {
      const size = 0.9 * SETTINGS.zombies[zombie.kind].size;
      if (zombie.hp <= 0 || zombie === bullet.last || Math.hypot(zombie.x - bullet.x, zombie.z - bullet.z) > size) continue;
      if (bullet.pierce > 0) { bullet.pierce--; bullet.last = zombie; } else bullet.left = 0;
      const push = SURVIVAL.knockback / size;
      const x = zombie.x + bullet.dx * push, z = zombie.z + bullet.dz * push;
      if (!solidAt(x, z, .45) && !siteWall(x, z)) { zombie.x = x; zombie.z = z; }
      zombie.flinch = .16;
      zombie.pushX = bullet.dx; zombie.pushZ = bullet.dz;
      hurtZombie(zombie, bullet.damage);
      break;
    }
  }
  game.bullets = game.bullets.filter((b) => b.left > 0);
  game.zombies = game.zombies.filter((z) => z.hp > 0);
}

function hurtZombie(zombie, amount) {
  zombie.hp -= amount;
  if (zombie.hp > 0) return happened("hit", zombie.x, zombie.z);
  happened("pop", zombie.x, zombie.z, zombie);
}

function updateZombies(dt) {
  const hero = game.hero;
  for (const zombie of game.zombies) {
    if (zombie.rising > 0) { zombie.rising -= dt; continue; }
    const spec = SETTINGS.zombies[zombie.kind];
    zombie.wait -= dt;
    zombie.flinch = Math.max(0, (zombie.flinch || 0) - dt);
    if (zombie.roam && (hero.resting > 0 || Math.hypot(hero.x - zombie.x, hero.z - zombie.z) > SURVIVAL.wanderRange)) {
      wander(zombie, dt);
      continue;
    }

    // Go for the hero when close, or else for the house.
    const heroNear = hero.resting <= 0 && Math.hypot(hero.x - zombie.x, hero.z - zombie.z) < (zombie.roam ? SURVIVAL.wanderRange : 5);
    const toX = (heroNear ? hero.x : 0) - zombie.x, toZ = (heroNear ? hero.z : 0) - zombie.z;
    const far = Math.hypot(toX, toZ) || 1;
    zombie.angle = Math.atan2(toX, toZ);

    let speed = spec.speed;
    const under = pieceAt(toCell(zombie.x), toCell(zombie.z));
    if (under && under.kind === "spikes") {
      const spikes = SETTINGS.pieces.spikes;
      speed *= spikes.slow;
      zombie.hp -= spikes.damage * dt;
      hurtPiece(under, spikes.wear * dt);
      if (zombie.hp <= 0) { zombie.hp = 0; hurtZombie(zombie, 0); continue; }
    }

    const x = zombie.x + (toX / far) * speed * dt, z = zombie.z + (toZ / far) * speed * dt;
    const blocked = solidAt(x, z, 0.45);
    if (heroNear && far < 1.4) hit(zombie, spec, "hero");
    else if (blocked) {
      // Slide around corners when a diagonal route is open. Break closed defenses.
      if (blocked !== "house" && Math.abs(toX) > 1 && Math.abs(toZ) > 1 && !solidAt(x, zombie.z, .45)) zombie.x = x;
      else if (blocked !== "house" && Math.abs(toX) > 1 && Math.abs(toZ) > 1 && !solidAt(zombie.x, z, .45)) zombie.z = z;
      else hit(zombie, spec, blocked);
    }
    else if (siteWall(x, z)) aroundRuin(zombie, x, z, speed * dt);
    else { zombie.x = x; zombie.z = z; }
  }
  game.zombies = game.zombies.filter((z) => z.hp > 0);
  spreadOut();
}
// Out through the open south side of a ruin, or round the outside of it.
function aroundRuin(zombie, x, z, step) {
  const site = SITES.find(([, , a, b]) => Math.abs(a - x) < 5 && Math.abs(b - z) < 4);
  if (!site) return;
  const [, , a, b] = site, side = Math.sign(zombie.x - a) || 1;
  const inside = Math.abs(zombie.x - a) < 3.75 && Math.abs(zombie.z - b) < 2.85;
  const dx = Math.sign((inside ? a : a + side * 4.6) - zombie.x) * step, dz = Math.sign(b + 4 - zombie.z) * step;
  if (!siteWall(zombie.x + dx, zombie.z) && !solidAt(zombie.x + dx, zombie.z, .45)) zombie.x += dx;
  if (!siteWall(zombie.x, zombie.z + dz) && !solidAt(zombie.x, zombie.z + dz, .45)) zombie.z += dz;
}

function hit(zombie, spec, target) {
  if (zombie.wait > 0) return;
  zombie.wait = 1;
  const damage = spec.damage * game.rules.enemies;
  if (target === "house") {
    game.houseHp -= damage;
    happened("house");
  } else if (target === "hero") {
    const hero = game.hero;
    hero.hp -= damage * (1 - armor());
    for (const s of Object.values(game.gear)) wearDown(s, damage / 6);
    happened("ouch", hero.x, hero.z);
    if (hero.hp <= 0) {
      hero.hp = 0;
      hero.resting = SETTINGS.hero.restTime;
      for (const [x, z] of [[0, 4], [0, -4], [4, 0], [-4, 0], [0, 2], [2, 0], [0, -2], [-2, 0]])
        if (!solidAt(x, z, 0.5)) { hero.x = x; hero.z = z; break; }
      happened("down");
    }
  } else {
    happened("thump", target.x, target.z);
    hurtPiece(target, damage);
  }
}

// Zombies push each other apart, but never into a wall.
function spreadOut() {
  const all = game.zombies;
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    const a = all[i], b = all[j], dx = b.x - a.x, dz = b.z - a.z;
    if (dx > 2 || dx < -2 || dz > 2 || dz < -2) continue;
    const far = Math.hypot(dx, dz) || 0.01;
    const room = 0.55 * (SETTINGS.zombies[a.kind].size + SETTINGS.zombies[b.kind].size);
    if (far >= room) continue;
    const px = (dx / far) * (room - far) * 0.2, pz = (dz / far) * (room - far) * 0.2;
    if (!solidAt(a.x - px, a.z - pz, 0.45)) { a.x -= px; a.z -= pz; }
    if (!solidAt(b.x + px, b.z + pz, 0.45)) { b.x += px; b.z += pz; }
  }
}
