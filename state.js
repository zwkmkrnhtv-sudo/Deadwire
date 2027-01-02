// Turns the running game into one line of text and back, for saves and for save files you can share.
// Old saves are brought up to date here, one version at a time, so they keep working.

const STATE_VERSION = 11;

const typeOf = value => Object.prototype.toString.call(value).slice(8, -1);
const packValue = (key, value) => typeOf(value) === "Map" ? { $map: [...value] } : typeOf(value) === "Set" ? { $set: [...value] } : value;
const unpackValue = (key, value) => value?.$map ? new Map(value.$map) : value?.$set ? new Set(value.$set) : value;

function packGame(one = game) {
  // The land grows back by itself, and sounds, bolts and a half-finished swing don't need keeping.
  const { nodes, events, bullets, cages, target, swing, hero: { attack, loading, ...hero }, ...rest } = one;
  const calm = list => list?.map(({ strike, blow, ...who }) => who);
  delete hero.blow;
  return JSON.stringify({ ...rest, zombies: calm(rest.zombies), animals: calm(rest.animals), folk: packFolk(one.folk), meet: packMeet(one.meet), hero, version: STATE_VERSION }, packValue);
}
function unpackGame(text) {
  return makeWhole(typeof text === "string" ? JSON.parse(text, unpackValue) : structuredClone(text));
}

// ---------- Older versions ----------

// Up to 0.48 each floor was kept 1024 metres further east than the one below. Now it is PAGE metres, so the land
// can be bigger than that. Moves every spot in a save: numbers called x or somethingX, squares called cx, and keys like "513,-1".
function movePages(value, name = "") {
  const shift = (v, old) => v + Math.round(v / old) * (PAGE - 1024) * old / 1024;
  const text = s => s.replace(/^([a-z]+:)?(-?\d+)(,-?\d+(?:,[xz])?)$/, (all, mark = "", cx, rest) => Math.abs(cx) < 256 ? all : mark + shift(+cx, 512) + rest);
  if (typeof value === "string") return text(value);
  if (typeof value === "number") return /^x$|[a-z]X$/.test(name) ? shift(value, 1024) : name === "cx" ? shift(value, 512) : value;
  const type = typeOf(value);
  if (type === "Map") return new Map([...value].map(([k, v]) => [typeof k === "string" ? text(k) : k, movePages(v)]));
  if (type === "Set") return new Set([...value].map(v => movePages(v)));
  if (type === "Array") return value.map(v => movePages(v));
  if (type === "Object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [text(k), movePages(v, k)]));
  return value;
}

const UPGRADES = {
  // 0.49 has the big map.
  10(old) { const { path, ...rest } = movePages(old); for (const c of rest.crew || []) c.path = []; return { ...rest, version: 11 }; },
  // 0.4 and 0.5 kept one count for each kind of thing. Now every slot holds its own stack.
  1(old) {
    const stock = { ...old.stock }, chest = { slots: emptySlots(18) }, rest = [];
    const pile = goods => Object.entries(goods || {}).filter(([key, n]) => ITEMS[key] && n > 0).map(([key, n]) => newStack(key, n));
    const slots = emptySlots(SETTINGS.belt + SETTINGS.pockets), gear = { head: null, torso: null, legs: null, feet: null, back: null, extra: null };
    if (old.worn?.pack && stock.pack) { gear.back = newStack("pack"); stock.pack--; for (let i = 0; i < 6; i++) slots.push(null); }
    if (old.worn?.vest && stock.vest) { gear.torso = newStack("vest"); stock.vest--; }
    else if (old.worn?.jacket && stock.jacket) { gear.torso = newStack("jacket"); stock.jacket--; }
    (old.slots || []).forEach((key, i) => {
      if (!ITEMS[key] || !(stock[key] > 0) || !(i in slots)) return;
      const n = Math.min(stock[key], stackMax(key));
      slots[i] = { ...newStack(key), n };
      stock[key] -= n;
    });
    for (const stack of pile(stock)) { const left = putIn(slots, stack, SETTINGS.belt); if (left) rest.push({ ...stack, n: left }); }
    const store = (box, stacks) => { for (const s of stacks) while (s.n) { const left = putIn(box.slots, { ...s }); if (left) box.slots.push(null); s.n = left; } };
    store(chest, [...pile(old.chest), ...rest]);
    const pieces = new Map(old.pieces);
    for (const piece of pieces.values()) if (piece.kind === "locker") {
      piece.slots = emptySlots(18);
      store(piece, pile(piece.contents));
      delete piece.contents;
    }
    const drops = (old.drops || []).map(d => ({ kind: "pickup", x: d.x, z: d.z, slots: pile(d.goods) })).filter(d => d.slots.length);
    const jobs = old.job && RECIPES[old.job.key] ? [{ key: old.job.key, n: 1, left: Math.max(.1, old.job.left) }] : [];
    const { stock: a, worn, nodes, ruins, job, ...keep } = old;
    return { ...keep, version: 2, world: old.seed, slots, gear, chest, pieces, drops, jobs, taken: new Map(), visited: {} };
  },
  // 0.6 still had the blaster. It becomes a bow with arrows, so nobody is left without a weapon.
  2(old) {
    const swap = slots => slots?.map(s => s?.key === "blaster" ? newStack("bow") : s);
    const slots = swap(old.slots) || [];
    if (slots.some(s => s?.key === "bow")) putIn(slots, { key: "arrow", n: 40 }, SETTINGS.belt);
    const pieces = new Map(old.pieces);
    for (const p of pieces.values()) if (p.slots) p.slots = swap(p.slots);
    const { x, z } = old.hero;
    return { ...old, version: 3, slots, pieces, chest: { slots: swap(old.chest?.slots || []) }, animals: [], hero: { ...old.hero, x, z } };
  },
  // 0.8 had no radio. Whoever builds turrets already has understood the targeting board.
  3(old) {
    const turrets = new Set(old.learned || []).has("Turrets") || [...new Map(old.pieces).values()].some(p => p.kind === "turret");
    return { ...old, version: 4, goal: 0, goalSkip: true, found: new Set(turrets ? ["board"] : []) };
  },
  // 0.9 let you build the coop. Now one stands at the cabin from the start.
  4(old) { return { ...old, version: 5, coopDue: true }; },
  // 0.13 has new goals between the old ones. Go past everything that is done already.
  5(old) { return { ...old, version: 6, goal: Math.min(old.goal || 0, 22), goalSkip: old.goalSkip || old.goal > 21 }; },
  // 0.19 puts the research site right after the first horde, and has the goals in a new order.
  // 0.48 lets you choose what dying means. Older worlds go on as they were: you come back with everything.
  9(old) {
    const rules = old.rules || {}, hordes = hordesBefore(old.day || 1, rules.hordeEvery || SETTINGS.hordeInterval);
    return { ...old, version: 10, mode: "Normal", penalty: "keep", over: null, stats: { hordes, down: 0, deaths: 0, friends: (old.crew || []).length }, hero: { ...old.hero, resting: 0 } };
  },
  // 0.24 splits Settling into five. Whoever had it knows them all.
  8(old) { const known = [...(old.learned || [])]; return { ...old, version: 9, learned: new Set(known.includes("Settling") ? [...known, "Expansion", "Renovation", "Portable", "Relocation"] : known) }; },
  // 0.22 gives every building and piece of land you own an entry of its own.
  7(old) { return { ...old, version: 8, landDue: true, claimed: undefined, homes: { ...old.homes, ...Object.fromEntries((old.claimed || []).map(name => [name, { name, day: old.day || 1, reach: 0 }])) } }; },
  6(old) { return { ...old, version: 7, older: fromOldStart(old), goal: Math.min(old.goal || 0, 6), goalSkip: (old.goal || 0) > 5 || !!old.goalSkip, searched: (old.goal || 0) > 5 || old.goalSkip ? 3 : 0 }; },
};

// Whatever a save doesn't have yet gets the value of a new game. Things this version doesn't know are left out.
function makeWhole(state) {
  if (!state || typeof state !== "object" || !(state.hero && typeOf(state.pieces) === "Map")) throw new Error("This is not a Deadwire save");
  let version = state.version || 1;
  if (version > STATE_VERSION) throw new Error("This save is from a newer Deadwire");
  if (state.learned) state.learned = new Set(state.learned);
  while (version < STATE_VERSION) state = UPGRADES[version++](state);
  const running = game;
  newGame(state.world || 1);
  const blank = game;
  game = running;
  const whole = { ...blank, ...state, version: STATE_VERSION, nodes: new Map(), events: [], bullets: [], swing: 0, target: null };
  whole.hero = { ...blank.hero, ...state.hero };
  soundHealth(whole.hero);
  whole.gear = { ...blank.gear, torso: null, ...state.gear };
  whole.pins=Array.isArray(state.pins)?state.pins.filter(p=>p && Number.isInteger(p.id) && p.id>0 && p.id<=MAP_PINS && typeof p.name==="string" && [p.x,p.z].every(v=>Number.isFinite(v) && Math.abs(v)<=SETTINGS.gridHalf*2)).slice(0,MAP_PINS):[];
  whole.found = new Set([...(state.found || [])].filter(key => FINDS[key]));
  whole.radio = { ...blank.radio, ...state.radio };
  whole.folk = makeFolk(state.folk);
  whole.cars = readCars(state.cars);
  whole.callow = readCallow(state.callow);
  if (whole.hero.drives && !whole.cars.some(c => c.id === whole.hero.drives)) whole.hero.drives = null;
  whole.meet = readMeet(state.meet);
  whole.plans = readPlans(state.plans);
  whole.meetRest = Number.isFinite(state.meetRest) ? state.meetRest : 0;
  whole.rules = { ...DIFFICULTIES.Survivor, ...state.rules };
  whole.difficulty = state.difficulty || "Survivor";
  whole.mode = MODES[state.mode] ? state.mode : "Normal";
  whole.penalty = PENALTIES[state.penalty] ? state.penalty : "keep";
  whole.armed = state.armed && typeof state.armed === "object" ? { ...state.armed } : {};
  whole.stats = Object.fromEntries(Object.keys(blank.stats).map(key => [key, Math.max(0, Math.floor(state.stats?.[key]) || 0)]));
  for (const key of ["x", "z", "hp", "hunger", "stamina"]) if (!Number.isFinite(whole.hero[key])) whole.hero[key] = blank.hero[key];
  for (const key of ["day", "elapsed", "houseHp", "seed"]) if (!Number.isFinite(whole[key])) whole[key] = blank[key];
  const known = slots => slots.map(s => s && ITEMS[s.key] && s.n > 0 ? soundGun(s) : null);
  whole.slots = known(whole.slots);
  whole.chest = { slots: known(whole.chest?.slots || blank.chest.slots) };
  for (const map of [whole.pieces, whole.layers, whole.edges]) for (const [key, piece] of map) {
    const spec = SETTINGS.pieces[piece.kind];
    if (!spec) { map.delete(key); continue; }
    if (spec.slots) piece.slots = known(piece.slots || emptySlots(spec.slots));
    piece.maxHp ||= spec.hp;
  }
  whole.houseLevel = Math.max(0, Math.min(HOUSE_LEVELS.length - 1, whole.houseLevel || 0));
  while (whole.chest.slots.length < HOUSE_LEVELS[whole.houseLevel].slots) whole.chest.slots.push(null);
  whole.animals = (whole.animals || []).filter(a => SETTINGS.animals[a.kind]);
  whole.drops = whole.drops.map(d => ({ ...d, slots: known(d.slots || []).filter(Boolean) })).filter(d => d.slots.length);
  whole.zombies = (whole.zombies || []).filter(z => SETTINGS.zombies[z.kind]);
  for (const z of whole.zombies) { z.strike = null; z.maxHp ||= SETTINGS.zombies[z.kind].hp; z.look ||= Math.floor(Math.abs(z.x * 977 + z.z * 131)); }
  if (!whole.cabin || typeof whole.cabin !== "object") whole.cabin = {};
  whole.homes = Object.fromEntries(Object.entries(whole.homes || {}).filter(([id, h]) => h && (houseOf(id) || Number.isFinite(h.x) && Number.isFinite(h.z))).map(([id, h]) => [id, { ...h, name: String(h.name || id).slice(0, 24), reach: Math.max(0, Math.min(LAND.steps, h.reach | 0)) }]));
  if (whole.landDue) {
    delete whole.landDue; delete whole.claimed;
    const other = game;
    game = whole;
    adoptLand();
    game = other;
  }
  if (whole.coopDue) {
    delete whole.coopDue;
    const other = game;
    game = whole;
    homeCoop();
    game = other;
  }
  return whole;
}

// Up to 0.6 every game began with all tools and a weapon. Such a world keeps them, so the menu says so.
// Worlds from 0.7 to 0.12 can't be told apart from those once they were saved again, so they count as old too.
function fromOldStart(state) {
  if (typeof state !== "string") return (state.version || 1) < 3 || !!state.older || state.version === 6 && "goalSkip" in state;
  const version = +(/"version":(\d+)/.exec(state)?.[1] || 1);
  return version < 3 || version === 6 && state.includes('"goalSkip"') || state.includes('"older":true');
}

// ---------- A save as a file ----------

const FILE_MARK = "DEADWIRE-SAVE";
const wrapSave = (record) => JSON.stringify({ mark: FILE_MARK, ...record });
function unwrapSave(text) {
  let record;
  try { record = JSON.parse(text); } catch { throw new Error("This is not a Deadwire save"); }
  if (record?.mark !== FILE_MARK || !record.state) throw new Error("This is not a Deadwire save");
  makeWhole(JSON.parse(record.state, unpackValue));          // throws when something is wrong with it
  const { mark, ...rest } = record;
  return rest;
}
