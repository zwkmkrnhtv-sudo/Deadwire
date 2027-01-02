// What you carry, wear and store. Nothing in here draws anything.
// A slot holds a stack, { key, n, life }, or null. life is how much use a tool has left in it. A gun also has load and on.

const emptySlots = n => Array(n).fill(null);
const stackMax = key => ITEMS[key]?.stack || 1;
function newStack(key, n = 1) {
  const life = ITEMS[key]?.life;
  if (ITEMS[key]?.gun?.mag) return { key, n, life, load: 0, on: {} };      // guns.js
  return life ? { key, n, life } : { key, n };
}
const lifeShare = stack => ITEMS[stack?.key]?.life ? stack.life / ITEMS[stack.key].life : 1;
const countIn = (slots, key) => slots.reduce((sum, s) => sum + (s?.key === key ? s.n : 0), 0);

// Puts a stack away: first onto stacks of the same thing, then in empty slots. Says how many didn't fit.
function putIn(slots, stack, first = 0) {
  const most = stackMax(stack.key);
  if (most > 1) for (const s of slots) {
    if (s?.key !== stack.key || s.n >= most) continue;
    const n = Math.min(stack.n, most - s.n);
    s.n += n; stack.n -= n;
    if (!stack.n) return 0;
  }
  const order = slots.map((_, i) => (i + first) % slots.length);
  for (const i of order) {
    if (slots[i]) continue;
    if (most === 1 && stack.n === 1) { slots[i] = stack; return 0; }      // one weapon or tool stays the same thing wherever it goes, so a blow under way still wears it down
    const n = Math.min(stack.n, most);
    slots[i] = { ...stack, n };
    stack.n -= n;
    if (!stack.n) return 0;
  }
  return stack.n;
}
const copySlots = slots => slots.map(s => s && { ...s });
function takeFrom(slots, key, n, worn) {       // says how many it could not find. worn: a list that notes how worn each one was
  for (let i = slots.length - 1; i >= 0 && n; i--) {
    const s = slots[i];
    if (s?.key !== key) continue;
    const taken = Math.min(n, s.n);
    s.n -= taken; n -= taken;
    if (worn && s.life !== undefined) worn.push([key, s.life]);
    if (!s.n) slots[i] = null;
  }
  return n;
}

// All of it goes in, or none of it.
function receiveStacks(stacks) {
  const trial = copySlots(game.slots);
  for (const stack of stacks) if (putIn(trial, { ...stack }, SETTINGS.belt)) return false;
  for (const stack of stacks) putIn(game.slots, { ...stack }, SETTINGS.belt);
  return true;
}
function receive(goods) {
  return receiveStacks(Object.entries(goods).filter(([, n]) => n > 0).map(([key, n]) => newStack(key, n)));
}

// ---------- Storage close by counts as yours ----------

let linkedList = [], linkedFor = "";
function linked() {
  const { x, z } = game.hero, mark = [x, z, game.pieces.size, game.builds].join();
  if (linkedFor === mark && linkedList.game === game) return linkedList;
  linkedFor = mark;
  linkedList = [];
  linkedList.game = game;
  const near = (a, b) => Math.hypot(flatX(a) - flatX(x), b - z) <= SETTINGS.shareRange;
  if (near(1.8, -4.3)) linkedList.push(game.chest);
  for (const piece of game.pieces.values()) if (piece.slots && near(piece.x, piece.z)) linkedList.push(piece);
  for (const car of game.cars || []) if (near(car.x, car.z)) linkedList.push(car);
  return linkedList;
}
const carried = key => countIn(game.slots, key);
const have = key => linked().reduce((sum, box) => sum + countIn(box.slots, key), carried(key));
const affordable = cost => Object.entries(cost).every(([key, n]) => have(key) >= n);
function pay(cost, worn) {
  if (!affordable(cost)) return false;
  for (let [key, n] of Object.entries(cost)) {
    n = takeFrom(game.slots, key, n, worn);
    for (const box of linked()) if (n) n = takeFrom(box.slots, key, n, worn);
  }
  return true;
}

// ---------- Moving things around ----------

const held = () => game.slots[game.selected];
// Moves a stack to another slot: joins the same kind, or swaps.
function moveStack(from, to, a = game.slots, b = game.slots) {
  if (!a[from] || !(to in b) || (a === b && from === to)) return false;
  const s = a[from], t = b[to], most = stackMax(s.key);
  if (t && t.key === s.key && most > 1) {
    const n = Math.min(s.n, most - t.n);
    if (!n) return false;
    t.n += n; s.n -= n;
    if (!s.n) a[from] = null;
    return true;
  }
  a[from] = t; b[to] = s;
  return true;
}
function splitStack(i, slots = game.slots) {
  const s = slots[i];
  if (!s || s.n < 2) return false;
  let to = slots.findIndex((one, k) => !one && (slots !== game.slots || k >= SETTINGS.belt));
  if (to < 0) to = slots.indexOf(null);
  if (to < 0) return false;
  const half = Math.floor(s.n / 2);
  slots[to] = { ...s, n: half };
  s.n -= half;
  return true;
}
function sortSlots(slots, first = 0) {
  const all = slots.slice(first).filter(Boolean), out = emptySlots(slots.length - first);
  const place = s => KINDS.indexOf(ITEMS[s.key].kind) * 100 + Object.keys(ITEMS).indexOf(s.key);
  all.sort((a, b) => place(a) - place(b) || b.n - a.n);
  for (const s of all) if (putIn(out, stackMax(s.key) === 1 ? s : { ...s })) return;      // never at the price of losing something
  out.forEach((s, i) => slots[first + i] = s);
}
// Sends one whole stack to the other side, as far as it fits.
function sendStack(i, from, to) {
  const s = from[i];
  if (!s) return false;
  const before = s.n, left = putIn(to, stackMax(s.key) === 1 ? s : { ...s }, to === game.slots ? SETTINGS.belt : 0);
  if (left === before) return false;
  if (left) s.n = left; else from[i] = null;
  return true;
}
// Put away everything the box already has some of.
function stashMatching(box) {
  let moved = 0;
  for (let i = SETTINGS.belt; i < game.slots.length; i++)
    if (game.slots[i] && countIn(box, game.slots[i].key) && sendStack(i, game.slots, box)) moved++;
  return moved;
}
// Empties the backpack into a box. What is in your hands stays with you, and so does what it shoots with.
function stowAll(box) {
  let moved = 0;
  const keeps = new Set(game.slots.slice(0, SETTINGS.belt).map(s => ITEMS[s?.key]?.gun?.ammo).filter(Boolean));
  for (let i = SETTINGS.belt; i < game.slots.length; i++) if (game.slots[i] && !keeps.has(game.slots[i].key) && sendStack(i, game.slots, box)) moved++;
  return moved;
}
function dropAt(x, z, stacks) {
  stacks = stacks.filter(Boolean);
  if (stacks.length) game.drops.push({ kind: "pickup", x, z, slots: stacks });
}
function dropStack(i) {
  if (!game.slots[i]) return false;
  dropAt(game.hero.x, game.hero.z, [game.slots[i]]);
  game.slots[i] = null;
  return true;
}
function takeDrop(drop) {
  const left = [];
  for (const s of drop.slots) { const n = putIn(game.slots, stackMax(s.key) === 1 ? s : { ...s }, SETTINGS.belt); if (n) left.push({ ...s, n }); }
  if (left.length === drop.slots.length && left.every((s, i) => s.n === drop.slots[i].n)) return false;
  drop.slots = left;
  if (!left.length) game.drops.splice(game.drops.indexOf(drop), 1);
  return true;
}

// ---------- Clothes and tools ----------

const worn = place => ITEMS[game.gear[place]?.key];
const pocketsNow = () => SETTINGS.belt + SETTINGS.pockets + (worn("back")?.room || 0);
// A bigger or smaller backpack. Things in the lost slots move up; false when they don't fit.
function fitPockets() {
  const most = pocketsNow(), slots = game.slots;
  while (slots.length < most) slots.push(null);
  const extra = slots.slice(most).filter(Boolean), trial = copySlots(slots.slice(0, most));
  for (const s of extra) if (putIn(trial, { ...s }, SETTINGS.belt)) return false;
  slots.length = most;
  for (const s of extra) putIn(slots, s, SETTINGS.belt);
  return true;
}
function wear(i) {
  const s = game.slots[i], place = ITEMS[s?.key]?.wear;
  if (!place) return false;
  const old = game.gear[place] || null;
  game.gear[place] = s;
  game.slots[i] = old;
  if (fitPockets()) return true;
  game.gear[place] = old;
  game.slots[i] = s;
  return false;
}
function takeOff(place) {
  const s = game.gear[place];
  if (!s) return false;
  game.gear[place] = null;
  if (fitPockets() && receiveStacks([s])) return true;
  game.gear[place] = s;
  fitPockets();
  return false;
}
const armor = () => Math.min(.8, Object.values(game.gear).reduce((sum, s) => sum + (s ? (ITEMS[s.key].armor || 0) * (s.life === 0 ? .3 : 1) : 0), 0));
const gearFactor0 = name => Math.min(1, ...Object.values(game.gear).map(s => ITEMS[s?.key]?.[name] ?? 1));       // the one thing that helps most, also all the way to nothing
const gearFactor = name => Object.values(game.gear).reduce((all, s) => all * (ITEMS[s?.key]?.[name] || 1), 1);
// Use wears things down. A worn-out tool stays in your hand, but does nothing until it's fixed.
function wearDown(stack, amount = 1) {
  if (!stack || !ITEMS[stack.key]?.life) return;
  const before = stack.life;
  stack.life = Math.max(0, stack.life - amount * (knows("Tempering") ? BONUS.tempering : 1) * (ITEMS[stack.key].melee || ITEMS[stack.key].kind === "Tools" ? gearFactor("spares") : 1));
  if (before && !stack.life) happened("worn", game.hero.x, game.hero.z);
}
const fixedWith = key => ITEMS[key]?.fix || "patch";
function fixStack(stack) {
  const whole = ITEMS[stack?.key]?.life;
  if (!whole || stack.life >= whole || !pay({ [fixedWith(stack.key)]: 1 })) return false;
  stack.life = whole;
  return true;
}
function consume(i = game.selected) {
  const hero = game.hero, stack = game.slots[i], item = ITEMS[stack?.key];
  if (!item || hero.resting > 0 || !helpOf(item)) return false;
  hero.hunger = Math.min(100, hero.hunger + (item.eat || 0) * (hasRoom("kitchen") ? 1.5 : 1));
  hero.hp = Math.max(hero.hp, Math.min(hpMost(), hero.hp + (item.heal || 0) * (knows("Surgery") && !item.eat ? BONUS.surgery : 1)));
  feelIt(item);
  if (!--stack.n) game.slots[i] = null;
  happened(item.drink ? "drink" : "eat", hero.x, hero.z);
  return true;
}
