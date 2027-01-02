// Building, repairing, gathering, farming and crafting.

const toCell = (v) => Math.round(v / SETTINGS.cell);
const topPiece = (cx, cz, side) => side ? edgeAt(cx, cz, side) : pieceAt(cx, cz) || game.layers.get("roof:" + cx + "," + cz) || game.layers.get("rug:" + cx + "," + cz) || game.layers.get("base:" + cx + "," + cz);
const atHome = (x, z) => Math.abs(x) <= 1 && z >= -3 && z <= 1;
const knows = tech => !tech || game.learned.has(tech);
const scaled = (goods, by) => Object.fromEntries(Object.entries(goods).map(([key, n]) => [key, Math.max(1, Math.round(n * by))]));
const priceOf = kind => scaled(SETTINGS.pieces[kind].cost, game.rules.buildCost);

// ---------- Placing ----------

function occupied(cx, cz) {
  const close = who => Math.abs(who.x - cx * SETTINGS.cell) < 1.5 && Math.abs(who.z - cz * SETTINGS.cell) < 1.5;
  return close(game.hero) || game.zombies.some(close) || game.crew.some(c=>!c.away && close(c));
}
// Furniture may stand close to you, just not on you.
function underFoot([w, d, back = 0], cx, cz) {
  const turned = Math.abs(Math.sin(game.rotation)) > .7, mx = cx * 2 - Math.sin(game.rotation) * back, mz = cz * 2 - Math.cos(game.rotation) * back;
  const on = who => Math.abs(who.x - mx) < (turned ? d : w) + .32 && Math.abs(who.z - mz) < (turned ? w : d) + .32;
  return on(game.hero) || game.zombies.some(on) || game.crew.some(c => !c.away && on(c));
}
// Why this can't stand here, in two or three words. Empty when it can.
function whyNot(kind, cx, cz, side, turn = game.rotation) {
  const spec = SETTINGS.pieces[kind];
  if (!spec) return "Unknown";
  if (!knows(spec.tech)) return "Not learned yet";
  if (spec.find && !found(spec.find)) return "You need " + FINDS[spec.find].name.toLowerCase();
  if (isUnder(cx * 2)) return whyNotBelow(spec, cx, cz) || (!affordable(priceOf(kind)) ? "Need more" : missingTool(spec.tools) ? needTool(spec.tools) : "");
  if (!siteInside(cx * 2, cz * 2)) { const no = whyNotLand(kind, cx, cz); if (no) return no; }
  if (spec.edge) return Math.max(Math.abs(cx), Math.abs(cz)) > SETTINGS.gridHalf ? "Too far out" : whyNotEdge(kind, cx, cz, side || "z");
  const cells = spec.size ? cellsOf(kind, cx, cz, turn) : [[cx, cz]];
  for (const [a, b] of cells) { const no = whyNotHere(spec, a, b); if (no) return no; }
  if (spec.size) for (const [a, b] of cells) for (const [i, j, edge] of [[1, 0, "x"], [0, 1, "z"]])
    if (edgeAt(a, b, edge) && cells.some(([x, z]) => x === a + i && z === b + j)) return "Wall in the way";
  return !affordable(priceOf(kind)) ? "Need more" : missingTool(spec.tools) ? needTool(spec.tools) : "";
}
function whyNotHere(spec, cx, cz) {      // the same for one square
  const upstairs = levelOf(cx * 2) !== 0;
  const house = siteInside(cx * 2, cz * 2);
  if (!upstairs && spec.solid && carAt(cx * 2, cz * 2, .9)) return "A car is in the way";
  if (house && !house.home) {
    const no = whyNotRoom(spec, house, cx, cz);
    if (no) return no;
    if (spec.layer ? game.layers.has(spec.layer + ":" + cx + "," + cz) : pieceAt(cx, cz)) return "Already built";
    return spec.solid && !spec.foot && occupied(cx, cz) ? "Someone is there" : "";
  }
  if (upstairs && !(spec.indoors && loftSpot(cx, cz))) return "Not up here";
  if (!upstairs && Math.max(Math.abs(cx), Math.abs(cz)) > SETTINGS.gridHalf) return "Too far out";
  if (atHome(cx, cz) && !(spec.indoors && cz === -1 && Math.abs(cx) === 1)) return "House in the way";
  if (spec.layer ? game.layers.has(spec.layer + ":" + cx + "," + cz) : pieceAt(cx, cz)) return "Already built";
  if (spec.foot ? underFoot(spec.foot, cx, cz) : spec.solid && occupied(cx, cz)) return "Someone is there";
  if (upstairs) return "";
  const node = game.nodes.get(cx + "," + cz);
  if (node && !node.returnDay) return "Clear it first";
  if (houseAround(cx * 2, cz * 2, 1) || siteWall(cx * 2, cz * 2, .75) && !atHome(cx, cz) || sitesNear(cx * 2, cz * 2).some(([, , x, z]) => x === cx * 2 && z === cz * 2)) return "Ruin in the way";
  return "";
}
const canPlace = (kind, cx, cz, side) => !whyNot(kind, cx, cz, side);

function placePiece(kind, cx, cz, side) {
  const spec = SETTINGS.pieces[kind];
  if (spec?.edge) side ||= "z"; else side = undefined;
  if (!canPlace(kind, cx, cz, side)) return false;
  const [x, z] = side ? edgeMiddle(cx, cz, side) : middleOf(kind, cx, cz, game.rotation);
  const piece = { kind, cx, cz, x, z, angle: 0, wait: 0, rotation: side ? (side === "x" ? Math.PI / 2 : 0) : game.rotation };
  if (side) piece.side = side;
  piece.hp = piece.maxHp = healthOf(kind);
  if (kind==="press" || spec.picks) piece.recipe=1;
  if (spec.slots) piece.slots = emptySlots(spec.slots);
  if (spec.crop) piece.growth = 0;
  if (kind === "fire") piece.fuel = 1;
  pay(priceOf(kind));
  useTools(spec.tools);
  if (side) game.edges.set(cx + "," + cz + "," + side, piece);
  else if (spec.layer) game.layers.set(spec.layer + ":" + cx + "," + cz, piece);
  else game.pieces.set(cx + "," + cz, piece);
  if (kind === "claimPost") addPost(piece);
  if (kind === "outpostMast") addOutpost(piece);
  if (HATCHES.has(kind)) startShelter(piece);
  game.builds++;
  happened("build", piece.x, piece.z);
  planDone("piece", kind);
  return true;
}
// The coop stands beside the cabin from the start, on the first of these squares that is free.
const COOP_SPOTS = [[-4, 1], [5, 1], [-4, -2], [5, -4], [-5, 4], [-6, 0], [7, 2], [-7, -3], [0, -6], [3, -6]];
function homeCoop() {
  if ([...game.pieces.values()].some(p => p.kind === "coop")) return;
  for (const [cx, cz] of COOP_SPOTS) {
    if (topPiece(cx, cz) || SIDE_CELLS.some(([a, b]) => pieceAt(cx + a, cz + b)?.kind === "coop") || Math.hypot(game.hero.x - cx * 2, game.hero.z - cz * 2) < 1.8) continue;
    dropNode(game.nodes.get(cx + "," + cz));
    game.pieces.set(cx + "," + cz, { kind: "coop", cx, cz, x: cx * 2, z: cz * 2, angle: 0, wait: 0, rotation: 0, hp: healthOf("coop"), maxHp: healthOf("coop") });
    game.builds++;
    return;
  }
}
const SIDE_CELLS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function forget(piece) {
  const layer = SETTINGS.pieces[piece.kind].layer, at = piece.cx + "," + piece.cz;
  if (piece.side) game.edges.delete(at + "," + piece.side);
  else if (layer) game.layers.delete(layer + ":" + at);
  else game.pieces.delete(at);
  game.builds++;
}
const JOINED = new Set(["wall","gate","plankWall","windowWall","houseDoor"]);       // what a boatbuilder's joints make stronger
const healthOf = kind => Math.round((SETTINGS.pieces[kind].hp + (kind === "stone" && knows("Construction") ? BONUS.masonry : 0)) * (JOINED.has(kind) && knows("Joinery") ? BONUS.joinery : 1));

const refundOf = kind => Object.fromEntries(Object.entries(priceOf(kind)).map(([k, n]) => [k, Math.floor(n / 2)]));
function removePiece(cx, cz, side) {     // gives half of the materials back
  const piece = topPiece(cx, cz, side);
  if (!piece || hatchStays(piece) || piece === basePost() || piece.subject || piece.slots?.some(Boolean) || piece.caught?.length || piece.kind === "tower" && towerOf(game.hero) === piece || !receive(refundOf(piece.kind))) return false;
  if (piece.kind === "claimPost" || piece.kind === "outpostMast") delete game.homes["post:" + cx + "," + cz];      // you give the land up
  if (HATCHES.has(piece.kind)) game.shelter = null;
  forget(piece);
  happened("remove", piece.x, piece.z);
  return true;
}

function repairCost(cx, cz, side) {
  const piece = topPiece(cx, cz, side);
  if (!piece && !side && atHome(cx, cz)) return game.houseHp < houseMost() ? SETTINGS.houseRepair : null;
  if (!piece || piece.hp >= piece.maxHp) return null;
  return scaled(SETTINGS.pieces[piece.kind].cost, SETTINGS.repairFraction);
}
function repair(cx, cz, side) {
  const cost = repairCost(cx, cz, side);
  if (!cost || !pay(have("patch") ? { patch: 1 } : cost)) return false;
  const piece = topPiece(cx, cz, side);
  if (piece) piece.hp = piece.maxHp;
  else game.houseHp = Math.min(houseMost(), game.houseHp + houseMost() * SETTINGS.repairFraction);
  happened("build", cx * SETTINGS.cell, cz * SETTINGS.cell);
  return true;
}
// Turns a piece into the next better one, in place. You pay the new price minus what the old one gives back.
function upgradeCost(cx, cz, side) {
  const piece = topPiece(cx, cz, side), next = SETTINGS.pieces[piece?.kind]?.next;
  if (!next) return null;
  const back = refundOf(piece.kind);
  return Object.fromEntries(Object.entries(priceOf(next)).map(([k, n]) => [k, n - (back[k] || 0)]).filter(([, n]) => n > 0));
}
function upgradePiece(cx, cz, side) {
  const cost = upgradeCost(cx, cz, side), piece = topPiece(cx, cz, side), next = SETTINGS.pieces[piece?.kind]?.next;
  if (!cost || !knows(SETTINGS.pieces[next].tech) || !pay(cost)) return false;
  piece.kind = next;
  piece.hp = piece.maxHp = healthOf(next);
  const room = SETTINGS.pieces[next].slots;
  if (room) piece.slots = [...(piece.slots || []), ...emptySlots(Math.max(0, room - (piece.slots || []).length))];
  game.builds++;
  happened("build", piece.x, piece.z);
  return true;
}

function hurtPiece(piece, amount) {
  const held = piece.hp > 0;
  piece.hp -= amount;
  if (piece.hp > 0) return;
  if (HATCHES.has(piece.kind)) { piece.hp = 0; if (held) happened("hatchbreak", piece.x, piece.z); return; }      // broken open, but never gone
  if (piece === basePost()) { piece.hp = 0; return; }      // your headquarters: headquarters.js says what happens
  forget(piece);
  if (piece.kind === "tower") towerFell(piece);
  dropAt(piece.x, piece.z, piece.slots || []);
  happened("break", piece.x, piece.z);
}

// The solid piece (or "house") that something of this size would touch at x, z. Nothing there: null.
function solidAt(x, z, size) {
  for (const px of [x - size, x + size]) for (const pz of [z - size, z + size]) {
    const cx = toCell(px), cz = toCell(pz);
    if (atHome(cx, cz)) return "house";
    const piece = pieceAt(cx, cz);
    if (piece && touches(piece, x, z, size)) return piece;
  }
  return edgeHit(x, z, size);
}

// ---------- Using what is close ----------

const usable = kind => kind in SETTINGS.yields || SETTINGS.pieces[kind]?.crop || SETTINGS.pieces[kind]?.climbs || SETTINGS.pieces[kind]?.opens || kind==="radioPost" || SETTINGS.pieces[kind]?.actsAs || kind === "bed" || kind === "jaws" || kind === "fire" || kind === "pit" || kind === "cage" || kind === "coop" || SETTINGS.pieces[kind]?.station || SETTINGS.pieces[kind]?.slots;
function nearby(kind) {
  let best = SETTINGS.reach, target = null;
  const { x, z } = game.hero, up = towerOf(game.hero);
  if (up && !kind) return up;            // up there, only the ladder
  const radius = Math.ceil(best / SETTINGS.cell);
  for (let i = toCell(x) - radius; i <= toCell(x) + radius; i++)
    for (let j = toCell(z) - radius; j <= toCell(z) + radius; j++) {
      const item = pieceAt(i, j) || game.nodes.get(i + "," + j);
      if (!item || item.returnDay || (kind && item.kind !== kind && SETTINGS.pieces[item.kind]?.actsAs !== kind) || !usable(item.kind) || (SETTINGS.pieces[item.kind]?.trap && !trapNeeds(item))) continue;
      const distance = SETTINGS.pieces[item.kind]?.size ? farFrom(item, x, z) + 1.4 : Math.hypot(item.x - x, item.z - z);
      if (distance <= best && sameRoom(item, game.hero)) { target = item; best = distance; }
    }
  if (!kind) for (const wall of game.edges.values()) {
    const distance = Math.hypot(wall.x - x, wall.z - z);
    if (SETTINGS.pieces[wall.kind].opens && distance < Math.min(best, 2.2)) { target = wall; best = distance; }
  }
  return target;
}

const swingTime = () => SETTINGS.harvestTime * gearFactor("hands") * (SETTINGS.tools[game.target?.kind] === "" ? .7 : 1) * (game.learned.has("Survival") ? BONUS.harvest : 1);
const yieldOf = kind => scaled(SETTINGS.yields[kind], game.rules.resources * (kind === "tree" && knows("Forestry") ? BONUS.forestry : 1));
// What was in it: always the same basics, and sometimes a lucky find.
function lootOf(node) {
  const kind = node.kind, goods = richerWood(yieldOf(kind), node);
  for (const [key, chance] of Object.entries(SETTINGS.finds[kind] || {}))
    if (random() < chance * game.rules.loot) goods[key] = (goods[key] || 0) + ({ arrow: 6, fiber: 3, ore: 4 }[key] || 1);
  if (BOXES[kind]) for (const [key, n] of Object.entries(rollLoot(node))) goods[key] = (goods[key] || 0) + n;
  return goods;
}

function interact(item = nearby()) {
  const hero = game.hero;
  if (!item || game.swing || hero.resting > 0) return false;
  if (item.kind === "entry") {
    if (game.doorOpen && (Math.abs(hero.z - 2.85) < .7 || game.crew.some(c=>!c.away && Math.abs(c.x)<1.4 && Math.abs(c.z-2.85)<.7))) return false;
    game.doorOpen = !game.doorOpen;
    happened("build", 0, 3); happened("homedoor", 0, 2.9);
  } else if (item.kind === "shore") return scoopWater();
  else if (item.kind === "tank") return drawTank(item);
  else if (item.kind === "pickup") return takeDrop(item);
  else if (SETTINGS.pieces[item.kind]?.climbs) return climbTower(item);
  else if (SETTINGS.pieces[item.kind]?.crop) {
    const crop = cropOf(item.kind);
    if (!item.planted) {
      return sow([item], canChoose() ? game.sown || "food" : "food") > 0;
    }
    if (item.growth < 1 && !item.fed && carried("fertilizer")) {      // once for each crop
      takeFrom(game.slots, "fertilizer", 1);
      item.fed = true;
      item.growth = Math.min(1, item.growth + BONUS.fertilizer);
      happened("fed", item.x, item.z, "plot");
      return true;
    }
    if (item.growth < 1 || !receive(harvestOf(item, cropFood(item.kind,item)))) return false;
    item.fed = false;
    item.growth = 0; item.planted = false;
    happened("food", item.x, item.z);
  } else if (item.kind === "coop") {
    if (!item.eggs && !item.fed && found("hens") && carried("feed")) {
      takeFrom(game.slots, "feed", 1);
      item.fed = true;
      happened("fed", item.x, item.z, "coop");
      return true;
    }
    if (!item.eggs || !receive({ egg: item.eggs })) return false;
    happened("food", item.x, item.z, { egg: item.eggs });
    item.eggs = 0;
  } else if (item.kind === "siteDoor") return useSiteDoor(item);
  else if (item.kind === "find") return takeFind(item.key);
  else if (SETTINGS.pieces[item.kind]?.trap) return tendTrap(item);
  else if (SETTINGS.pieces[item.kind]?.opens) {
    if (item.open && (item.side ? Math.abs(hero.x - item.x) < 1 && Math.abs(hero.z - item.z) < 1 : occupied(item.cx, item.cz))) return false;
    item.open = !item.open;
    happened("build", item.x, item.z);
  } else {
    if (!(item.kind in SETTINGS.tools)) return false;
    const tool = SETTINGS.tools[item.kind];
    if (tool && (held()?.key !== tool || held().life === 0)) return false;
    if (!feels("rush") && hero.stamina < SURVIVAL.swingCost) return false;
    if (!feels("rush")) hero.stamina -= SURVIVAL.swingCost;
    game.target = item;
    game.swing = swingTime();
    hero.attack = null;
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
  // Two blows: chips fly at each, and the second one brings it down.
  const whole = swingTime(), before = 1 - game.swing / whole;
  game.swing = Math.max(0, game.swing - dt);
  const now = 1 - game.swing / whole;
  if (SETTINGS.strikes.some(at => before < at && now >= at)) happened("strike", item.x, item.z, item.kind);
  if (game.swing) return;
  const goods = lootOf(item);
  if (!receive(goods)) {
    if (!BOXES[item.kind]) { happened("full"); return; }
    // What doesn't fit in the pack lies on the ground, so nothing you found is lost.
    const rest = Object.entries(goods).map(([key, n]) => { const s = newStack(key, n); return { ...s, n: putIn(game.slots, s, SETTINGS.belt) }; }).filter(s => s.n);
    dropAt(game.hero.x, game.hero.z, rest);
    game.spilled = true;
  }
  if (SETTINGS.tools[item.kind]) wearDown(held());
  if (BOXES[item.kind]) game.searched = (game.searched || 0) + 1;
  takeNode(item);
  happened(item.kind, item.x, item.z, goods);
  if (game.spilled) happened("full", game.hero.x, game.hero.z, "spill");
  delete game.spilled;
}

// ---------- Things that work on their own ----------

function updateStructures(dt) {
  updatePower(dt);
  for (const piece of game.pieces.values()) {
    const spec = SETTINGS.pieces[piece.kind];
    if (spec.crop && piece.planted) piece.growth = Math.min(1, piece.growth + dt * growRate(piece) / CROPS[sownIn(piece)].time / (SURVIVAL.cropDays * (dayLong() + nightLong())));
    if (piece.kind === "purifier") drawWater(piece, dt);
    if (piece.kind === "depot") updateDepot(piece, dt);
    if (spec.makes && !piece.paused && (!spec.kw || piece.powered)) runMachine(piece, dt);
    if (piece.tended > 0) piece.tended -= dt;
    if (spec.cares) careFor(piece, dt);
    if (spec.trap) { updateTrap(piece, dt); continue; }
    if (piece.kind === "yardBell") { piece.hush = Math.max(0, (piece.hush || 0) - dt); continue; }
    if (piece.kind === "alarm") { updateAlarm(piece, dt); continue; }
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

// ---------- Crafting and research ----------

// Why a recipe can't start, in a few words. Empty when it can.
function whyNotCraft(key, n = 1) {
  const recipe = RECIPES[key];
  if (!recipe) return "Unknown";
  if (!knows(recipe.tech)) return "Not learned";
  if (recipe.at && !nearby(recipe.at)) return "At a " + pieceName(recipe.at).toLowerCase();
  if (game.jobs.length >= QUEUE) return "Queue full";
  if (!affordable(scaled(recipe.needs, n))) return "Need more";
  return missingTool(recipe.tools) ? needTool(recipe.tools) : "";
}
function beginRecipe(key, n = 1) {       // pays now, and joins the queue
  if (whyNotCraft(key, n)) return false;
  const worn = [];                       // a damaged club stays a damaged club, if you change your mind
  pay(scaled(RECIPES[key].needs, n), worn);
  useTools(RECIPES[key].tools);
  game.jobs.push({ key, n, left: RECIPES[key].time, ...(worn.length ? { worn } : {}) });
  return true;
}
function cancelJob(i) {                  // gives back what the unmade part cost
  const job = game.jobs[i];
  if (!job) return false;
  const worn = [...(job.worn || [])], back = Object.entries(scaled(RECIPES[job.key].needs, job.n)).filter(([, n]) => n > 0).flatMap(([key, n]) =>
    ITEMS[key].life ? Array.from({ length: n }, () => { const i = worn.findIndex(w => w[0] === key); return { ...newStack(key), ...(i < 0 ? {} : { life: worn.splice(i, 1)[0][1] }) }; }) : [newStack(key, n)]);
  if (!receiveStacks(back)) return false;
  game.jobs.splice(i, 1);
  return true;
}
function updateJobs(dt) {
  const job = game.jobs[0];
  if (!job) return;
  job.left = Math.max(0, job.left - dt * game.rules.craftSpeed * (hasRoom("workshop") ? 1.5 : 1) * (RECIPES[job.key].group === "Food" && hasRoom("kitchen") ? 2 : 1));
  if (job.left > 0 || !receive({ [madeBy(job.key)]: RECIPES[job.key].makes || 1 })) return;
  happened("crafted", game.hero.x, game.hero.z, job.key);
  planDone("recipe", job.key);
  job.left = RECIPES[job.key].time;
  for (const key in RECIPES[job.key].needs) for (let n = RECIPES[job.key].needs[key]; n > 0 && job.worn; n--) { const i = job.worn.findIndex(w => w[0] === key); if (i < 0) break; job.worn.splice(i, 1); }
  if (!--job.n) game.jobs.shift();
}

const techCost = key => scaled(TECHS[key].cost, game.rules.researchCost * (anyBuilt("station") ? BONUS.study : 1) * (hasRoom("office") ? .9 : 1));
function whyNotLearn(key) {
  const tech = TECHS[key];
  if (game.learned.has(key)) return "Learned";
  if (tech.branch==="Zombie research") {
    if(!game.decoded) return "Locked";
    if(key!=="Analysis" && !anyBuilt("scopeDesk")) return "Build workstation";
  }
  if (tech.needs?.some(one => !game.learned.has(one)) || (tech.find && !found(tech.find))) return "Locked";
  return affordable(techCost(key)) ? "" : "Need more";
}
function research(key) {
  if (!TECHS[key] || whyNotLearn(key)) return false;
  pay(techCost(key));
  game.learned.add(key);
  happened("learned", game.hero.x, game.hero.z, key);
  planDone("tech", key);
  return true;
}

// The link only transfers ordinary, active infected. Each pod owns one record.
const pods=()=>[...game.pieces.values()].filter(p=>p.kind==="cell12");
const labReady=()=>anyBuilt("scopeDesk") && !!nearby("rigBench");
function linkTarget() {
  return game.zombies.find(z=>z.hp>0 && !z.warden && z.kind!=="big" && !SETTINGS.zombies[z.kind].burst && z.rising<=0 &&
    gap(z,game.hero)<=CREW.reach && sameRoom(game.hero,z));
}
const newSubject=(kind,look,condition)=>({name:"Echo "+(game.serial=(game.serial||0)+1),kind,look,condition,modules:[],cargo:{},role:"Escort",task:"Contained",xp:0});
function contain() {
  const pod=pods().find(p=>!p.subject), z=linkTarget();
  if(!knows("Containment") || !pod || !z) return false;
  pod.subject=newSubject(z.kind,z.look,Math.ceil(100*z.hp/z.maxHp));
  game.zombies.splice(game.zombies.indexOf(z),1);
  return true;
}
const subjects=()=>[...pods().filter(p=>p.subject).map(p=>p.subject),...game.crew];
const paceOf=c=>(c.modules.includes("drive")?CREW.fast:CREW.pace)*(prowls(c)?PROWL.quick:1)*(rallied(c)?RALLY.pace:1);
const workTime=c=>CREW.workTime*(c.modules.includes("grip")?.6:1);
const loadOf=c=>Object.values(c.cargo).reduce((a,b)=>a+b,0);
const limitOf=c=>c.modules.includes("cargo")?CREW.expanded:CREW.capacity;
function fitRig(c,key) {
  const mod=RIGS[key], pod=pods().find(p=>p.subject===c);
  if(!mod || !subjects().includes(c) || !labReady() || !knows(mod.need) || c.modules.includes(key) || c.modules.length>=CREW.slots) return false;
  if(!pod && gap(c,game.hero)>CREW.reach) return false;
  if(pod && (key!=="link" || crewFull())) return false;
  if(!pay(mod.cost)) return false;
  c.modules.push(key);
  if(pod) {
    delete pod.subject;
    Object.assign(c,{x:game.hero.x,z:game.hero.z,angle:0,wait:0,scan:0,path:[],order:"Follow",task:"Follow"});
    for(const [a,b] of SIDE_CELLS) {
      const x=c.x+a*1.25,z=c.z+b*1.25;
      if(crewClear(x,z) && crewClear((x+c.x)/2,(z+c.z)/2) && !game.crew.some(other=>gap(other,{x,z})<1)) {
        c.x=x; c.z=z; break;
      }
    }
    game.crew.push(c);
    game.stats.friends++;
    happened("friend",c.x,c.z,c.name);
  }
  return true;
}

function detachRig(c,key) {
  if(!game.crew.includes(c) || !labReady() || gap(c,game.hero)>CREW.reach || key==="link" || !c.modules.includes(key)) return false;
  if(key==="cargo" && loadOf(c)>CREW.capacity) return false;
  if(key==="worker" && c.order==="Gather" || key==="hauler" && c.order==="Haul" || key==="tender" && c.order==="Tend") issueOrder(c,"Cancel");
  c.modules.splice(c.modules.indexOf(key),1);
  return true;
}
