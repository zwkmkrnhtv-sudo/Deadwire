// The rules of the game. Nothing in this file draws, plays a sound or reads the keyboard,
// so test.html can play whole rounds of it in a second.
//
// Positions: x is left and right, z is near and far. A square is named by whole numbers, cx and cz.
// The beacon stands on square 0, 0.

let game;

function newGame(seed = Date.now()) {
  game = {
    phase: "day",            // "day", "night", "won" or "lost"
    night: 1,
    scrap: SETTINGS.startScrap,
    beaconHp: SETTINGS.beaconHp,
    hero: { x: 0, z: 4, angle: 0, hp: SETTINGS.hero.hp, wait: 0, resting: 0 },
    pieces: new Map(),       // "cx,cz" -> piece
    zombies: [],
    bullets: [],
    toSpawn: [],
    spawnWait: 0,
    events: [],              // what just happened, for sounds and effects
    seed: seed % 2147483647 || 1,
  };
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

function canPlace(kind, cx, cz) {
  const half = SETTINGS.gridHalf, spec = SETTINGS.pieces[kind];
  if (Math.abs(cx) > half || Math.abs(cz) > half) return false;
  if ((cx === 0 && cz === 0) || pieceAt(cx, cz)) return false;
  if (game.scrap < spec.cost) return false;
  if (spec.solid) {                      // never build on top of someone
    const inTheWay = (who) =>
      Math.abs(who.x - cx * SETTINGS.cell) < 1.6 && Math.abs(who.z - cz * SETTINGS.cell) < 1.6;
    if (inTheWay(game.hero) || game.zombies.some(inTheWay)) return false;
  }
  return true;
}

function placePiece(kind, cx, cz) {
  if (!canPlace(kind, cx, cz)) return false;
  const spec = SETTINGS.pieces[kind];
  const piece = { kind, cx, cz, x: cx * SETTINGS.cell, z: cz * SETTINGS.cell, hp: spec.hp, angle: 0, wait: 0 };
  game.pieces.set(cx + "," + cz, piece);
  game.scrap -= spec.cost;
  happened("build", piece.x, piece.z);
  return true;
}

function removePiece(cx, cz) {           // gives half of the scrap back
  const piece = pieceAt(cx, cz);
  if (!piece) return false;
  game.scrap += Math.floor(SETTINGS.pieces[piece.kind].cost / 2);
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

// The solid piece (or "beacon") that something of this size would touch at x, z. Nothing there: null.
function solidAt(x, z, size) {
  for (const px of [x - size, x + size]) for (const pz of [z - size, z + size]) {
    const cx = toCell(px), cz = toCell(pz);
    if (cx === 0 && cz === 0) return "beacon";
    const piece = pieceAt(cx, cz);
    if (piece && SETTINGS.pieces[piece.kind].solid) return piece;
  }
  return null;
}

// ---------- Day and night ----------

function startNight() {
  if (game.phase !== "day") return;
  game.phase = "night";
  game.toSpawn = [];
  for (const [kind, count] of Object.entries(SETTINGS.nights[game.night - 1]))
    for (let i = 0; i < count; i++) game.toSpawn.push(kind);
  for (let i = game.toSpawn.length - 1; i > 0; i--) {          // shuffle them
    const j = Math.floor(random() * (i + 1));
    [game.toSpawn[i], game.toSpawn[j]] = [game.toSpawn[j], game.toSpawn[i]];
  }
  game.spawnWait = 1;
  happened("night");
}

function endNight() {
  if (game.night === SETTINGS.nights.length) {
    game.phase = "won";
    happened("won");
    return;
  }
  game.phase = "day";
  game.night++;
  game.scrap += SETTINGS.dawnScrap;
  game.beaconHp = Math.min(SETTINGS.beaconHp, game.beaconHp + 60);
  for (const piece of game.pieces.values()) piece.hp = SETTINGS.pieces[piece.kind].hp;   // dawn repairs everything
  happened("dawn");
}

function spawnZombie(kind) {
  const edge = (SETTINGS.gridHalf + 1) * SETTINGS.cell;
  const along = (random() * 2 - 1) * edge;
  const [x, z] = [[along, -edge], [along, edge], [-edge, along], [edge, along]][Math.floor(random() * 4)];
  game.zombies.push({ kind, x, z, angle: 0, hp: SETTINGS.zombies[kind].hp, rising: 1, wait: 0 });
}

// ---------- One step of the game ----------

// controls: { moveX, moveZ, aimX, aimZ, shooting }
function updateGame(dt, controls) {
  if (game.phase === "won" || game.phase === "lost") return;
  updateHero(dt, controls);
  updateTurrets(dt);
  updateBullets(dt);
  if (game.phase !== "night") return;

  game.spawnWait -= dt;
  if (game.toSpawn.length && game.spawnWait <= 0) {
    spawnZombie(game.toSpawn.pop());
    game.spawnWait = SETTINGS.spawnGap / (0.7 + game.night * 0.3);
  }
  updateZombies(dt);

  if (game.beaconHp <= 0) {
    game.beaconHp = 0;
    game.phase = "lost";
    happened("lost");
  } else if (!game.toSpawn.length && !game.zombies.length) endNight();
}

function updateHero(dt, controls) {
  const hero = game.hero, spec = SETTINGS.hero;
  if (hero.resting > 0) {                // knocked out: back by the beacon after a rest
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
  if (controls.shooting && hero.wait <= 0) {
    hero.wait = spec.reload;
    shoot(hero.x, hero.z, hero.angle, spec.damage, spec.range);
    happened("shot", hero.x, hero.z);
  }
}

function shoot(x, z, angle, damage, range) {
  const dx = Math.sin(angle), dz = Math.cos(angle);
  game.bullets.push({ x: x + dx, z: z + dz, dx, dz, angle, damage, left: range });
}

function updateTurrets(dt) {
  for (const piece of game.pieces.values()) {
    const spec = SETTINGS.pieces[piece.kind];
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
  game.scrap += SETTINGS.zombies[zombie.kind].scrap;
  happened("pop", zombie.x, zombie.z);
}

function updateZombies(dt) {
  const hero = game.hero;
  for (const zombie of game.zombies) {
    if (zombie.rising > 0) { zombie.rising -= dt; continue; }
    const spec = SETTINGS.zombies[zombie.kind];
    zombie.wait -= dt;

    // Go for the hero when close, or else for the beacon.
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
  if (target === "beacon") {
    game.beaconHp -= spec.damage;
    happened("beacon");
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
