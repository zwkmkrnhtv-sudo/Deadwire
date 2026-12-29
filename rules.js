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
    layers:new Map(), drops:[], chest:{}, worn:{jacket:true}, doorOpen:false, rotation:0,
    nodes: new Map(), ruins: [], swing: 0,
    stock: {}, slots: [...GEAR.belt, ...Array(GEAR.capacity).fill(null)],
    learned: new Set(), selected: 0,
    houseHp: SETTINGS.houseHp,
    hero: { hunger:100, stamina:100, x: 0, z: 4, angle: 0, hp: SETTINGS.hero.hp, wait: 0, resting: 0 },
    pieces: new Map(),       // "cx,cz" -> piece
    zombies: [],
    bullets: [],
    toSpawn: [],
    spawnWait: 0,
    events: [],              // what just happened, for sounds and effects
    seed: seed % 2147483647 || 1,
  };
  receive({ ...SETTINGS.start, blaster:1, axe:1, pick:1, pry:1, food:GEAR.starterFood, seed:2,jacket:1 });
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

const atHome = (x, z) => Math.abs(x) <= 1 && z >= -3 && z <= 1;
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
  if (!GEAR.healing[key] || game.hero.resting > 0 || (game.hero.hp >= SETTINGS.hero.hp && (key==="kit" || game.hero.hunger>=100)) || !pay({[key]:1})) return false;
  if (key!=="kit") game.hero.hunger=Math.min(100, game.hero.hunger+SURVIVAL.meal);
  game.hero.hp = Math.min(SETTINGS.hero.hp, game.hero.hp + GEAR.healing[key]);
  return true;
}

function research(key) {
  const [, , cost, prior, locked] = TECH[key];
  if (locked || game.learned.has(key) || (prior && !game.learned.has(prior)) || !pay(cost)) return false;
  game.learned.add(key);
  return true;
}

function pay(cost) {
  if (!affordable(cost)) return false;
  for (const [key, n] of Object.entries(cost)) {
    game.stock[key] -= n;
    if (!game.stock[key]) game.slots[game.slots.indexOf(key)] = null;
  }
  return true;
}

function nearby(kind) {
  let best = SETTINGS.reach, target = null;
  const { x, z } = game.hero;
  const radius = Math.ceil(best / SETTINGS.cell);
  for (let i = toCell(x) - radius; i <= toCell(x) + radius; i++)
    for (let j = toCell(z) - radius; j <= toCell(z) + radius; j++) {
      const item = pieceAt(i, j) || game.nodes.get(i + "," + j);
      if (!item || item.returnDay || (kind && item.kind !== kind)) continue;
      if (!SETTINGS.yields[item.kind] && !["gate","door","plot","bench","locker"].includes(item.kind)) continue;
      const distance = Math.hypot(item.x - x, item.z - z);
      if (distance <= best) { target = item; best = distance; }
    }
  return target;
}

function occupied(cx, cz) {
  const close = who => Math.abs(who.x - cx * SETTINGS.cell) < 1.6 && Math.abs(who.z - cz * SETTINGS.cell) < 1.6;
  return close(game.hero) || game.zombies.some(close);
}

function interact(item=nearby()) {
  if (!item || game.swing || game.hero.resting > 0) return false;
  if (item.kind==="entry") {
    if (game.doorOpen && Math.abs(game.hero.z-2.85)<.7) return false;
    game.doorOpen=!game.doorOpen;
    happened("build",0,3);
  } else if (item.kind==="pickup") return takeDrop(item);
  else if (item.kind === "plot") {
    if (!item.planted) {
      if (!pay({seed:1})) return false;
      item.planted=true;
      return true;
    }
    if (item.growth < 1 || !receive({food:GEAR.cropYield})) return false;
    item.growth = 0; item.planted=false;
    happened("food", item.x, item.z);
  } else if (item.kind === "gate" || item.kind==="door") {
    if (item.open && occupied(item.cx, item.cz)) return false;
    item.open = !item.open;
    happened("build", item.x, item.z);
  } else {
    if (!(item.kind in GEAR.tools) || (GEAR.tools[item.kind] && game.slots[game.selected] !== GEAR.tools[item.kind])) return false;
    if (game.hero.stamina<SURVIVAL.swingCost) return false;
    game.hero.stamina-=SURVIVAL.swingCost;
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

function topPiece(cx,cz) {
  return pieceAt(cx,cz) || game.layers.get("roof:"+cx+","+cz) || game.layers.get("base:"+cx+","+cz);
}

function repairCost(cx, cz) {
  const piece = topPiece(cx,cz);
  if (!piece && atHome(cx, cz)) return game.houseHp < SETTINGS.houseHp ? SETTINGS.houseRepair : null;
  if (!piece) return null;
  const spec = SETTINGS.pieces[piece.kind];
  if (piece.hp >= piece.maxHp) return null;
  return Object.fromEntries(Object.entries(spec.cost).map(([k,n]) => [k, Math.ceil(n * SETTINGS.repairFraction)]));
}

function repair(cx, cz) {
  const cost = repairCost(cx, cz);
  if (!cost || !pay(game.stock.patch ? {patch:1}:cost)) return false;
  if (!topPiece(cx,cz) && atHome(cx, cz)) {
    game.houseHp = Math.min(SETTINGS.houseHp, game.houseHp + SETTINGS.houseHp * SETTINGS.repairFraction);
  } else {
    const piece = topPiece(cx, cz);
    piece.hp = piece.maxHp;
  }
  happened("build", cx * SETTINGS.cell, cz * SETTINGS.cell);
  return true;
}

function canPlace(kind, cx, cz) {
  const spec = SETTINGS.pieces[kind];
  if (!spec || Math.max(Math.abs(cx), Math.abs(cz)) > SETTINGS.gridHalf) return false;
  if (atHome(cx,cz) && !(["lamp","bench","locker"].includes(kind) && cz===-1 && Math.abs(cx)===1)) return false;
  if (spec.layer ? game.layers.has(spec.layer+":"+cx+","+cz) : pieceAt(cx,cz)) return false;
  const node = game.nodes.get(cx + "," + cz);
  if (node && !node.returnDay) return false;
  if (siteWall(cx*2,cz*2,.75) || game.ruins.some(r => r.x === cx*2 && r.z === cz*2)) return false;
  return affordable(spec.cost) && !(spec.solid && occupied(cx, cz));
}

function placePiece(kind, cx, cz) {
  if (!canPlace(kind, cx, cz)) return false;
  const spec = SETTINGS.pieces[kind];
  const piece = { kind, cx, cz, x: cx * SETTINGS.cell, z: cz * SETTINGS.cell, hp: spec.hp, angle: 0, wait: 0 };
  if (kind === "stone" && game.learned.has("Construction")) piece.hp += GEAR.masonryBonus;
  piece.maxHp = piece.hp;
  if (kind === "plot") piece.growth = 0;
  piece.rotation=game.rotation;
  if (spec.layer) game.layers.set(spec.layer+":"+cx+","+cz,piece);
  else game.pieces.set(cx + "," + cz, piece);
  pay(spec.cost);
  happened("build", piece.x, piece.z);
  return true;
}

function removePiece(cx, cz) {           // gives half of the materials back
  const piece = topPiece(cx, cz);
  if (!piece || Object.keys(piece.contents||{}).length) return false;
  const refund = Object.entries(SETTINGS.pieces[piece.kind].cost).map(([k,n]) => [k, Math.floor(n/2)]);
  if (!receive(Object.fromEntries(refund))) return false;
  if (SETTINGS.pieces[piece.kind].layer) game.layers.delete(SETTINGS.pieces[piece.kind].layer+":"+cx+","+cz);
  else game.pieces.delete(cx + "," + cz);
  happened("remove", piece.x, piece.z);
  return true;
}

function hurtPiece(piece, amount) {
  piece.hp -= amount;
  if (piece.hp > 0) return;
  game.pieces.delete(piece.cx + "," + piece.cz);
  if (piece.contents) game.drops.push({kind:"pickup",x:piece.x,z:piece.z,goods:piece.contents});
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
    if (hordeDay()) {
      game.toSpawn=[];
      game.zombies=game.zombies.filter(z=>z.roam);
    }
    game.phase = "day";
    game.day++;
    for (const node of game.nodes.values())
      if (node.returnDay <= game.day && !topPiece(node.cx,node.cz)) delete node.returnDay;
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
  game.zombies.push({ kind, x, z, variant:game.toSpawn.length%2, angle: 0, hp: SETTINGS.zombies[kind].hp, rising: 1, wait: 0 });
}

// ---------- One step of the game ----------

// controls: { moveX, moveZ, aimX, aimZ, shooting }
function updateGame(dt, controls) {
  if (game.phase === "lost") return;
  tickTime(dt);
  survival(dt,controls);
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
  hero.hp = Math.min(spec.hp, hero.hp + spec.heal * dt * (hero.hunger>0?1:.2));

  let { moveX, moveZ } = controls;
  const length = Math.hypot(moveX, moveZ);
  if (length > 1) { moveX /= length; moveZ /= length; }        // diagonal is not faster
  const edge = (SETTINGS.gridHalf + 0.5) * SETTINGS.cell;
  const clamp = (v) => Math.max(-edge, Math.min(edge, v));
  // Try left-right and near-far on their own, so the hero slides along walls.
  const step = spec.speed * dt * (hero.running?SURVIVAL.sprint:1);
  const x = clamp(hero.x + moveX * step), z = clamp(hero.z + moveZ * step);
  if (!walkBlocked(x, hero.z, 0.5)) hero.x = x;
  if (!walkBlocked(hero.x, z, 0.5)) hero.z = z;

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
    if (piece.kind === "plot" && piece.planted) {
      const rate = game.learned.has("Agriculture") ? GEAR.growthMultiplier : 1;
      piece.growth = Math.min(1, piece.growth + dt * rate * (game.stock.hoe ? 1.25:1) / (SURVIVAL.cropDays*(SETTINGS.daySeconds+SETTINGS.nightSeconds)));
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
      const push=SURVIVAL.knockback/size;
      const x=zombie.x+bullet.dx*push,z=zombie.z+bullet.dz*push;
      if (!solidAt(x,z,.45) && !siteWall(x,z)) { zombie.x=x; zombie.z=z; }
      zombie.flinch=.16;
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
    zombie.flinch=Math.max(0,(zombie.flinch||0)-dt);
    if (zombie.roam && (hero.resting>0 || Math.hypot(hero.x-zombie.x,hero.z-zombie.z)>SURVIVAL.wanderRange)) {
      wander(zombie,dt);
      continue;
    }

    // Go for the hero when close, or else for the house.
    const heroNear = hero.resting <= 0 && Math.hypot(hero.x - zombie.x, hero.z - zombie.z) < (zombie.roam?SURVIVAL.wanderRange:5);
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
      if (blocked!=="house" && Math.abs(toX)>1 && Math.abs(toZ)>1 && !solidAt(x,zombie.z,.45)) zombie.x=x;
      else if (blocked!=="house" && Math.abs(toX)>1 && Math.abs(toZ)>1 && !solidAt(zombie.x,z,.45)) zombie.z=z;
      else hit(zombie,spec,blocked);
    }
    else if (siteWall(x,z)) {
      const site=game.ruins.find(r=>Math.abs(r.x-x)<5 && Math.abs(r.z-z)<4);
      if (site) {
        const side=Math.sign(zombie.x-site.x)||1;
        const inside=Math.abs(zombie.x-site.x)<3.75 && Math.abs(zombie.z-site.z)<2.85;
        const aimX=inside?site.x:site.x+side*4.6;
        const aimZ=site.z+4;
        const dx=Math.sign(aimX-zombie.x)*speed*dt, dz=Math.sign(aimZ-zombie.z)*speed*dt;
        if (!siteWall(zombie.x+dx,zombie.z) && !solidAt(zombie.x+dx,zombie.z,.45)) zombie.x+=dx;
        if (!siteWall(zombie.x,zombie.z+dz) && !solidAt(zombie.x,zombie.z+dz,.45)) zombie.z+=dz;
      }
    }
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
    hero.hp -= spec.damage*(game.worn.vest?1-SURVIVAL.damageReduction:1);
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
