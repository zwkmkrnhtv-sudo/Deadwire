// The rules of the game. Nothing in this file draws, plays a sound or reads the keyboard,
// so test.html can play whole rounds of it in a second.
//
// Positions: x is left and right, z is near and far. A square is named by whole numbers, cx and cz.
// The house stands on square 0, 0.

let game;

function newGame(seed = Date.now()) {
  game = {
    phase: "day",            // "day", "night", "lost"
    day: 1, elapsed: 0,
    nodes: new Map(), ruins: [], swing: 0,
    stock: {}, slots: [...GEAR.belt, ...Array(GEAR.capacity).fill(null)],
    learned: new Set(), selected: 0,
    houseHp: SETTINGS.houseHp,
    hero: { x: 0, z: 4, angle: 0, hp: SETTINGS.hero.hp, wait: 0, resting: 0 },
    pieces: new Map(),       // "cx,cz" -> piece
    zombies: [],
    bullets: [],
    toSpawn: [],
    spawnWait: 0,
    events: [],              // what just happened, for sounds and effects
    seed: seed % 2147483647 || 1,
  };
  receive({ ...SETTINGS.start, blaster:1, axe:1, pick:1, pry:1, food:GEAR.starterFood });
  populateWorld();

}

// Random numbers from a seed: the same seed gives the same round, so a test never passes by luck.
function random() {
  game.seed = (game.seed * 48271) % 2147483647;
  return game.seed / 2147483647;
}

function happened(type, x = 0, z = 0) {
  game.events.push({ type, x, z });
}

// ---------- Building ----------

const toCell = (v) => Math.round(v / SETTINGS.cell);
const pieceAt = (cx, cz) => game.pieces.get(cx + "," + cz);

const atHome = (x, z) => Math.abs(x) <= 1 && Math.abs(z) <= 1;
const affordable = cost => Object.entries(cost).every(([key, n]) => game.stock[key] >= n);

// Slot entries identify stacks. Counts live in one place even after swapping.
function moveStack(from, to) {
  const slots = game.slots;
  if (!slots[from] || !(to in slots)) return false;
  [slots[from], slots[to]] = [slots[to], slots[from]];
  return true;
}

function receive(goods) {
  const missing = Object.keys(goods).filter(k => goods[k] && !game.slots.includes(k));
  if (missing.length > game.slots.filter(k => !k).length) return false;
  for (const key of missing) {
    const pocket = game.slots.indexOf(null, GEAR.belt.length);
    game.slots[pocket < 0 ? game.slots.indexOf(null) : pocket] = key;
  }
  for (const [key,n] of Object.entries(goods)) game.stock[key] = (game.stock[key] || 0) + n;
  return true;
}

function consume(key) {
  if (!GEAR.healing[key] || game.hero.resting > 0 || game.hero.hp >= SETTINGS.hero.hp || !pay({[key]:1})) return false;
  game.hero.hp = Math.min(SETTINGS.hero.hp, game.hero.hp + GEAR.healing[key]);
  return true;
}

function research(key) {
  const [, , cost, prior, locked] = TECH[key];
  if (locked || game.learned.has(key) || (prior && !game.learned.has(prior)) || !pay(cost)) return false;
  game.learned.add(key);
  return true;
}

function craft(key) {
  const recipe = GEAR.recipes[key];
  if (!recipe || !nearby("bench") || !affordable(recipe) || !receive({[key]:1})) return false;
  return pay(recipe);
}

function pay(cost) {
  if (!affordable(cost)) return false;
  for (const [key, n] of Object.entries(cost)) {
    game.stock[key] -= n;
    if (!game.stock[key]) game.slots[game.slots.indexOf(key)] = null;
  }
  return true;
}

function populateWorld() {
  function add(kind, cx, cz) {
    game.nodes.set(cx + "," + cz, { kind, cx, cz, x: cx * SETTINGS.cell, z: cz * SETTINGS.cell });
  }
  add("tree", -3, 2);
  add("rock", 3, 2);
  add("crate", 2, -3);
  const limit = SETTINGS.gridHalf - 2;
  for (let x = -limit; x <= limit; x += 2) for (let z = -limit; z <= limit; z += 2) {
    if (Math.max(Math.abs(x), Math.abs(z)) < 6) continue;
    const forest = Math.sin(x / 4) * Math.cos(z / 5) > 0;
    const roll = random();
    if (roll < 0.018) {
      game.ruins.push({ x: x * SETTINGS.cell, z: z * SETTINGS.cell });
      add("crate", x, z + 1);
    } else if (roll < 0.05) add("salvage", x, z);
    else if (roll < 0.09) add("debris", x, z);
    else if (roll < 0.2) add("rock", x, z);
    else if (roll < (forest ? 0.68 : 0.31)) add("tree", x, z);
  }
}

function nearby(kind) {
  let best = SETTINGS.reach, target = null;
  const { x, z } = game.hero;
  const radius = Math.ceil(best / SETTINGS.cell);
  for (let i = toCell(x) - radius; i <= toCell(x) + radius; i++)
    for (let j = toCell(z) - radius; j <= toCell(z) + radius; j++) {
      const item = pieceAt(i, j) || game.nodes.get(i + "," + j);
      if (!item || item.returnDay || (kind && item.kind !== kind)) continue;
      if (!SETTINGS.yields[item.kind] && !["gate","plot","bench"].includes(item.kind)) continue;
      const distance = Math.hypot(item.x - x, item.z - z);
      if (distance <= best) { target = item; best = distance; }
    }
  return target;
}

function occupied(cx, cz) {
  const close = who => Math.abs(who.x - cx * SETTINGS.cell) < 1.6 && Math.abs(who.z - cz * SETTINGS.cell) < 1.6;
  return close(game.hero) || game.zombies.some(close);
}

function interact() {
  const item = nearby();
  if (!item || game.swing || game.hero.resting > 0) return false;
  if (item.kind === "plot") {
    if (item.growth < 1 || !receive({food:GEAR.cropYield})) return false;
    item.growth = 0;
    happened("food", item.x, item.z);
  } else if (item.kind === "gate") {
    if (item.open && occupied(item.cx, item.cz)) return false;
    item.open = !item.open;
    happened("build", item.x, item.z);
  } else {
    if (!GEAR.tools[item.kind] || game.slots[game.selected] !== GEAR.tools[item.kind]) return false;
    game.swing = SETTINGS.harvestTime * (game.learned.has("Survival") ? GEAR.harvestMultiplier : 1);
    game.target = item;
  }
  return true;
}

function harvest(dt) {
  if (!game.swing) return;
  const item = game.target;
  const dx = item.x - game.hero.x, dz = item.z - game.hero.z;
  if (game.hero.resting > 0 || Math.hypot(dx, dz) > SETTINGS.reach) {
    game.swing = 0;
    return;
  }
  game.hero.angle = Math.atan2(dx, dz);
  game.swing = Math.max(0, game.swing - dt);
  if (game.swing) return;
  if (!receive(SETTINGS.yields[item.kind])) { happened("full"); return; }
  item.returnDay = game.day + SETTINGS.regrowDays;
  happened(item.kind, item.x, item.z);
}

function repairCost(cx, cz) {
  if (atHome(cx, cz)) return game.houseHp < SETTINGS.houseHp ? SETTINGS.houseRepair : null;
  const piece = pieceAt(cx, cz);
  if (!piece) return null;
  const spec = SETTINGS.pieces[piece.kind];
  if (piece.hp >= piece.maxHp) return null;
  return Object.fromEntries(Object.entries(spec.cost).map(([k,n]) => [k, Math.ceil(n * SETTINGS.repairFraction)]));
}

function repair(cx, cz) {
  const cost = repairCost(cx, cz);
  if (!cost || !pay(cost)) return false;
  if (atHome(cx, cz)) {
    game.houseHp = Math.min(SETTINGS.houseHp, game.houseHp + SETTINGS.houseHp * SETTINGS.repairFraction);
  } else {
    const piece = pieceAt(cx, cz);
    piece.hp = piece.maxHp;
  }
  happened("build", cx * SETTINGS.cell, cz * SETTINGS.cell);
  return true;
}

function canPlace(kind, cx, cz) {
  const spec = SETTINGS.pieces[kind];
  if (Math.max(Math.abs(cx), Math.abs(cz)) > SETTINGS.gridHalf || atHome(cx, cz) || pieceAt(cx, cz)) return false;
  const node = game.nodes.get(cx + "," + cz);
  if (node && !node.returnDay) return false;
  if (game.ruins.some(r => r.x === cx * SETTINGS.cell && r.z === cz * SETTINGS.cell)) return false;
  return affordable(spec.cost) && !(spec.solid && occupied(cx, cz));
}

function placePiece(kind, cx, cz) {
  if (!canPlace(kind, cx, cz)) return false;
  const spec = SETTINGS.pieces[kind];
  const piece = { kind, cx, cz, x: cx * SETTINGS.cell, z: cz * SETTINGS.cell, hp: spec.hp, angle: 0, wait: 0 };
  if (kind === "stone" && game.learned.has("Construction")) piece.hp += GEAR.masonryBonus;
  piece.maxHp = piece.hp;
  if (kind === "plot") piece.growth = 0;
  game.pieces.set(cx + "," + cz, piece);
  pay(spec.cost);
  happened("build", piece.x, piece.z);
  return true;
}

function removePiece(cx, cz) {           // gives half of the materials back
  const piece = pieceAt(cx, cz);
  if (!piece) return false;
  const refund = Object.entries(SETTINGS.pieces[piece.kind].cost).map(([k,n]) => [k, Math.floor(n/2)]);
  if (!receive(Object.fromEntries(refund))) return false;
  game.pieces.delete(cx + "," + cz);
  happened("remove", piece.x, piece.z);
  return true;
}

function hurtPiece(piece, amount) {
  piece.hp -= amount;
  if (piece.hp > 0) return;
  game.pieces.delete(piece.cx + "," + piece.cz);
  happened("break", piece.x, piece.z);
}

// The solid piece (or "house") that something of this size would touch at x, z. Nothing there: null.
function solidAt(x, z, size) {
  for (const px of [x - size, x + size]) for (const pz of [z - size, z + size]) {
    const cx = toCell(px), cz = toCell(pz);
    if (atHome(cx, cz)) return "house";
    const piece = pieceAt(cx, cz);
    if (piece && !piece.open && SETTINGS.pieces[piece.kind].solid) return piece;
  }
  return null;
}

// ---------- Day and night ----------

function hordeDay() {
  return game.day % SETTINGS.hordeInterval === 0;
}

function tickTime(dt) {
  const length = game.phase === "day" ? SETTINGS.daySeconds : SETTINGS.nightSeconds;
  const warning = length - SETTINGS.warningSeconds;
  if (game.phase === "day" && hordeDay() && game.elapsed < warning && game.elapsed + dt >= warning)
    happened("warning");
  game.elapsed += dt;
  if (game.elapsed < length - 1e-8) return;
  game.elapsed = 0;
  if (game.phase === "night") {
    game.phase = "day";
    game.day++;
    for (const [key, node] of game.nodes)
      if (node.returnDay <= game.day && !game.pieces.has(key)) delete node.returnDay;
    happened("dawn");
    return;
  }
  game.phase = "night";
  const wave = Math.min(SETTINGS.hordes.length, game.day / SETTINGS.hordeInterval);
  const counts = hordeDay() ? SETTINGS.hordes[wave - 1] : SETTINGS.patrol;
  for (const [kind, count] of Object.entries(counts))
    for (let i = 0; i < count; i++) game.toSpawn.push(kind);
  for (let i = game.toSpawn.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [game.toSpawn[i], game.toSpawn[j]] = [game.toSpawn[j], game.toSpawn[i]];
  }
  game.spawnWait = 1;
  happened("night");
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
  game.zombies.push({ kind, x, z, angle: 0, hp: SETTINGS.zombies[kind].hp, rising: 1, wait: 0 });
}

// ---------- One step of the game ----------

// controls: { moveX, moveZ, aimX, aimZ, shooting }
function updateGame(dt, controls) {
  if (game.phase === "lost") return;
  tickTime(dt);
  updateHero(dt, controls);
  harvest(dt);
  updateStructures(dt);
  updateBullets(dt);

  game.spawnWait -= dt;
  if (game.toSpawn.length && game.spawnWait <= 0) {
    spawnZombie(game.toSpawn.pop());
    game.spawnWait = SETTINGS.spawnGap;
  }
  updateZombies(dt);

  if (game.houseHp <= 0) {
    game.houseHp = 0;
    game.phase = "lost";
    happened("lost");
  }
}

function updateHero(dt, controls) {
  const hero = game.hero, spec = SETTINGS.hero;
  if (hero.resting > 0) {                // knocked out: back by the house after a rest
    hero.resting -= dt;
    if (hero.resting <= 0) hero.hp = spec.hp;
    return;
  }
  hero.hp = Math.min(spec.hp, hero.hp + spec.heal * dt);

  let { moveX, moveZ } = controls;
  const length = Math.hypot(moveX, moveZ);
  if (length > 1) { moveX /= length; moveZ /= length; }        // diagonal is not faster
  const edge = (SETTINGS.gridHalf + 0.5) * SETTINGS.cell;
  const clamp = (v) => Math.max(-edge, Math.min(edge, v));
  // Try left-right and near-far on their own, so the hero slides along walls.
  const x = clamp(hero.x + moveX * spec.speed * dt), z = clamp(hero.z + moveZ * spec.speed * dt);
  if (!solidAt(x, hero.z, 0.5)) hero.x = x;
  if (!solidAt(hero.x, z, 0.5)) hero.z = z;

  hero.angle = Math.atan2(controls.aimX - hero.x, controls.aimZ - hero.z);
  hero.wait -= dt;
  if (!game.swing && controls.shooting && hero.wait <= 0) {
    hero.wait = spec.reload;
    shoot(hero.x, hero.z, hero.angle, spec.damage, spec.range);
    happened("shot", hero.x, hero.z);
  }
}

function shoot(x, z, angle, damage, range) {
  const dx = Math.sin(angle), dz = Math.cos(angle);
  game.bullets.push({ x: x + dx, z: z + dz, dx, dz, angle, damage, left: range });
}

function updateStructures(dt) {
  for (const piece of game.pieces.values()) {
    const spec = SETTINGS.pieces[piece.kind];
    if (piece.kind === "plot") {
      const rate = game.learned.has("Agriculture") ? GEAR.growthMultiplier : 1;
      piece.growth = Math.min(1, piece.growth + dt * rate / GEAR.growSeconds);
    }
    if (!spec.reload) continue;          // only pieces that shoot have a reload time
    piece.wait -= dt;
    let target = null, best = spec.range;
    for (const zombie of game.zombies) {
      const far = Math.hypot(zombie.x - piece.x, zombie.z - piece.z);
      if (far < best && zombie.rising <= 0) { best = far; target = zombie; }
    }
    if (!target) continue;
    piece.angle = Math.atan2(target.x - piece.x, target.z - piece.z);
    if (piece.wait <= 0) {
      piece.wait = spec.reload;
      shoot(piece.x, piece.z, piece.angle, spec.damage, spec.range + 2);
      happened("turret", piece.x, piece.z);
    }
  }
}

function updateBullets(dt) {
  const step = SETTINGS.bulletSpeed * dt;
  for (const bullet of game.bullets) {
    bullet.x += bullet.dx * step;
    bullet.z += bullet.dz * step;
    bullet.left -= step;
    for (const zombie of game.zombies) {
      const size = 0.9 * SETTINGS.zombies[zombie.kind].size;
      if (zombie.hp <= 0 || Math.hypot(zombie.x - bullet.x, zombie.z - bullet.z) > size) continue;
      bullet.left = 0;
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

  happened("pop", zombie.x, zombie.z);
}

function updateZombies(dt) {
  const hero = game.hero;
  for (const zombie of game.zombies) {
    if (zombie.rising > 0) { zombie.rising -= dt; continue; }
    const spec = SETTINGS.zombies[zombie.kind];
    zombie.wait -= dt;

    // Go for the hero when close, or else for the house.
    const heroNear = hero.resting <= 0 && Math.hypot(hero.x - zombie.x, hero.z - zombie.z) < 5;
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
    else if (blocked) hit(zombie, spec, blocked);
    else { zombie.x = x; zombie.z = z; }
  }
  game.zombies = game.zombies.filter((z) => z.hp > 0);
  spreadOut();
}

function hit(zombie, spec, target) {
  if (zombie.wait > 0) return;
  zombie.wait = 1;
  if (target === "house") {
    game.houseHp -= spec.damage;
    happened("house");
  } else if (target === "hero") {
    const hero = game.hero;
    hero.hp -= spec.damage;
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
    hurtPiece(target, spec.damage);
  }
}

// Zombies push each other apart, but never into a wall.
function spreadOut() {
  const all = game.zombies;
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    const a = all[i], b = all[j], dx = b.x - a.x, dz = b.z - a.z, far = Math.hypot(dx, dz) || 0.01;
    const room = 0.55 * (SETTINGS.zombies[a.kind].size + SETTINGS.zombies[b.kind].size);
    if (far >= room) continue;
    const px = (dx / far) * (room - far) * 0.2, pz = (dz / far) * (room - far) * 0.2;
    if (!solidAt(a.x - px, a.z - pz, 0.45)) { a.x -= px; a.z -= pz; }
    if (!solidAt(b.x + px, b.z + pz, 0.45)) { b.x += px; b.z += pz; }
  }
}
