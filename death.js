// Dying: what it costs, how you come back, and the one life of Hardcore. The screens for it are in endscreen.js.
//
// game.mode says whether you can come back, game.penalty what you lose. Neither has anything to do with the
// difficulty. Whatever they say, the world itself is never touched: buildings, storage, research, companions,
// machines, the clock and the next horde stay as they are.

const MODES = {
  Normal: "You can die and come back to your headquarters.",
  Hardcore: "One life. When you die, this world is over for good. You can still look back at it under Saves.",
};
const PENALTIES = {
  keep: { name: "Keep everything", about: "You come back with everything you carried and wore." },
  pack: { name: "Lose inventory only", about: "What's in your backpack is gone. Your clothes and the six things on your belt stay." },
  all: { name: "Lose everything", about: "Backpack, belt and clothes are gone. What you stored at home is safe." },
};
const DEATH = { fall: 1.8, hunger: 35, calm: 3 };      // seconds until the screen comes, and how you come back
// These open a whole branch of research and can't be found again, so no death takes them.
const NEVER_LOST = new Set(["phaseCore"]);

const isHardcore = (one = game) => one.mode === "Hardcore";
const isOver = (one = game) => !!one.over;

// What you carry, in two lists: what stays with you and what doesn't.
function atStake(penalty = game.penalty) {
  const kept = [], lost = [];
  game.slots.forEach((s, i) => { if (s) (NEVER_LOST.has(s.key) || penalty === "keep" || penalty === "pack" && i < SETTINGS.belt ? kept : lost).push(s); });
  for (const s of Object.values(game.gear)) if (s) (penalty === "all" ? lost : kept).push(s);
  return { kept, lost };
}
const inShort = stacks => Object.entries(stacks.reduce((sum, s) => ({ ...sum, [s.key]: (sum[s.key] || 0) + s.n }), {}));

function takeLosses() {
  const { kept, lost } = atStake(), gone = new Set(lost);
  const fall = { kept: inShort(kept), lost: inShort(lost) };
  game.slots = game.slots.map(s => gone.has(s) ? null : s);
  for (const part in game.gear) if (gone.has(game.gear[part])) game.gear[part] = null;
  // Without a backpack there is less room. What may not be lost moves up.
  const room = SETTINGS.belt + SETTINGS.pockets + (ITEMS[game.gear.back?.key]?.room || 0);
  for (const s of game.slots.splice(room)) if (s) putIn(game.slots, s, SETTINGS.belt);
  return fall;
}

function die(by = "") {
  const hero = game.hero;
  if (hero.dead) return;
  hero.hp = 0;
  if (hero.drives) leaveCar(true);
  hero.attack = null;
  hero.tower = null;
  hero.resting = DEATH.fall;
  hero.dead = { by, day: game.day, place: district(hero.x, hero.z), ...(isHardcore() ? { kept: [], lost: [] } : takeLosses()) };
  game.stats.deaths++;
  if (isHardcore()) game.over = { day: game.day, played: Math.round(game.played) };
  game.swing = 0;
  happened("down");
}
// You lie there for a moment while the world goes on. Then the screen comes, and everything waits for you.
function lieStill(dt) {
  const hero = game.hero, before = hero.resting;
  hero.resting = Math.max(.01, hero.resting - dt);
  if (before > .01 && hero.resting <= .01) happened("dead");
}
function respawn() {
  const hero = game.hero;
  if (!hero.dead || isOver()) return false;
  if (bunkerNow()) clearBunker(bunkerNow());
  const at = baseSpot();
  // Search around headquarters, not the place the player died, even if all preferred spots are blocked.
  Object.assign(hero, at);
  growLand();
  for (const [a, b] of [[0, 4], [0, -8], [4, 0], [-4, 0], [0, 2], [2, 0], [0, -2], [-2, 0]])
    if (!walkBlocked(at.x + a, at.z + b, .5)) { hero.x = at.x + a; hero.z = at.z + b; break; }
  wellAgain(hero);
  Object.assign(hero, { dead: null, resting: 0, hp: SETTINGS.hero.hp, stamina: 100, hunger: Math.max(hero.hunger, DEATH.hunger), calm: 0, safe: DEATH.calm, angle: 0 });
  for (const z of game.zombies) if (z.roam) { z.after = 0; z.mad = 0; }
  growLand();
  stepClear(hero);
  happened("respawn", hero.x, hero.z);
  return true;
}

// ---------- What you did in this world ----------

const placesSeen = (one = game) => Object.keys(one.visited).filter(name => !name.endsWith(" below")).length;
const hordesBefore = (day, every) => Math.floor((day - 1) / every);
const worldStats = (one = game) => ({ days: one.day, hordes: one.stats.hordes, places: placesSeen(one), friends: one.stats.friends, down: one.stats.down, deaths: one.stats.deaths, played: one.played });
