// Two ways to run these: open test.html in a browser, or type "node tests.js".
// Run them after every change. A cross means something that worked is now broken.
// Found a bug? First add a test here that shows it, then fix it.

const inBrowser = typeof document !== "undefined";
if (!inBrowser) for (const file of ["settings.js", "rules.js"])
  require("vm").runInThisContext(require("fs").readFileSync(__dirname + "/" + file, "utf8"));

const still = { moveX: 0, moveZ: 0, aimX: 0, aimZ: 5, shooting: false };
let crosses = 0;

function test(name, check) {
  let problem = "";
  try { newGame(1); receive({ wood:1960, stone:1980, scrap:1990 }); check(); } catch (error) { problem = error.message || String(error); crosses++; }
  const text = problem ? name + ": " + problem : name;
  if (!inBrowser) return console.log(problem ? "BAD  " : "good ", text);
  const line = document.createElement("div");
  line.className = problem ? "bad" : "good";
  line.textContent = text;
  document.getElementById("list").append(line);
}
function expect(ok, problem) { if (!ok) throw new Error(problem); }
function run(seconds, controls = still, each = () => {}) {
  for (let i = 0; i < seconds * 60; i++) { updateGame(1 / 60, controls); each(); }
}
// A zombie of our own, with no others around
function oneZombie(kind, x, z) {
  game.phase = "night"; game.toSpawn = ["walker"]; game.spawnWait = 1e9;
  const zombie = { kind, x, z, angle: 0, hp: SETTINGS.zombies[kind].hp, rising: 0, wait: 0 };
  game.zombies.push(zombie);
  return zombie;
}
// A stand-in player that shoots at the nearest zombie
function player() {
  const { hero, zombies } = game;
  let near = null, best = 17;
  for (const z of zombies) { const far = Math.hypot(z.x - hero.x, z.z - hero.z); if (far < best) { best = far; near = z; } }
  return near ? { ...still, aimX: near.x, aimZ: near.z, shooting: true } : still;
}
function buildBase() {
  for (const [x, z] of [[2, 2], [-2, -2], [2, -2], [-2, 2], [0, -3], [0, 3], [3, 0], [-3, 0]]) placePiece("turret", x, z);
  for (let i = -4; i <= 4; i++) for (const [x, z] of [[i, -4], [i, 4], [-4, i], [4, i]]) placePiece("wall", x, z);
}
test("Building costs wood, and removing gives half back", () => {
  game.stock.wood = 100;
  expect(placePiece("wall", 3, 3) && game.stock.wood === 100 - SETTINGS.pieces.wall.cost.wood, "wood is " + game.stock.wood);
  removePiece(3, 3);
  expect(game.stock.wood === 100 - SETTINGS.pieces.wall.cost.wood / 2, "wood is " + game.stock.wood);
});
test("You can't build without wood, on the house, on another piece or on yourself", () => {
  expect(!placePiece("wall", 0, 0), "built on the house");
  expect(!placePiece("wall", toCell(game.hero.x), toCell(game.hero.z)), "built on the hero");
  placePiece("wall", 3, 3);
  expect(!placePiece("turret", 3, 3), "built on a wall");
  game.stock.wood = 0;
  expect(!placePiece("wall", 4, 4), "built for free");
});
test("The hero moves, and stops at a wall", () => {
  for (let i = -3; i <= 3; i++) placePiece("wall", 4, i);
  run(3, { ...still, moveX: 1 });
  expect(game.hero.x > 4, "did not move");
  expect(game.hero.x < 7, "went through the wall, to x " + game.hero.x);
});
test("The blaster stops a zombie", () => {
  oneZombie("walker", 0, 14);
  run(4, { ...still, aimX: 0, aimZ: 14, shooting: true });
  expect(!game.zombies.length, "it is still there");
});
test("A turret stops a zombie by itself", () => {
  placePiece("turret", 3, 0);
  oneZombie("walker", 16, 0);
  run(12);
  expect(!game.zombies.length, "it is still there");
});
test("Spikes hurt and wear out", () => {
  placePiece("spikes", 5, 0);
  const zombie = oneZombie("walker", 13, 0);
  run(3);
  expect(zombie.hp < SETTINGS.zombies.walker.hp, "no harm done");
  expect(!pieceAt(5, 0) || pieceAt(5, 0).hp < SETTINGS.pieces.spikes.hp, "they did not wear");
});
test("Zombies break walls, and are never inside one", () => {
  buildBase();
  for (const [key, piece] of game.pieces) if (piece.kind === "turret") game.pieces.delete(key);
  const before = game.pieces.size;
  for (let i = 0; i < 12; i++) oneZombie(i % 3 ? "walker" : "big", 16, i * 1.5 - 8);
  run(25, still, () => { for (const z of game.zombies) expect(!solidAt(z.x, z.z, 0.4), "one is in a wall"); });
  expect(game.pieces.size < before, "no wall broke");
});
test("A knocked-out hero comes back", () => {
  oneZombie("big", 1, 6);
  run(3);
  expect(game.hero.resting > 0, "was never knocked out");
  game.zombies = [];
  run(SETTINGS.hero.restTime + 1);
  expect(game.hero.hp > 0 && game.hero.resting <= 0, "still out");
});
test("Harvest requires proximity and pays once per node", () => {
  newGame(1);
  expect(!interact(), "harvested from home");
  for (const [x,z,key,total] of [[-5,4,"wood",65],[5,4,"stone",40],[4,-5,"scrap",25]]) {
    Object.assign(game.hero,{x,z});
    expect(!interact(), "wrong tool worked");
    game.selected = {wood:1,stone:2,scrap:3}[key];
    expect(interact() && !interact(), "overlapping swings");
    run(1);
    expect(game.stock[key] === total && !interact(), key);
  }
  expect(placePiece("turret", 4, 4) && game.stock.scrap === 5 && game.stock.stone === 30, "mixed payment");
});
test("Open gates allow passage and cannot close on someone", () => {
  expect(placePiece("gate",0,3) && solidAt(0,6,.5), "missing gate");
  expect(interact() && !solidAt(0,6,.5), "blocked");
  game.hero.z = 6;
  expect(!interact(), "trapped");
  game.hero.z = 4;
  expect(interact() && solidAt(0,6,.5), "did not shut");
});
test("Repair spends materials only on damaged defenses", () => {
  placePiece("stone",0,3);
  const piece = pieceAt(0,3);
  expect(!repair(0,3), "unneeded repair");
  hurtPiece(piece, 150);
  const before = game.stock.stone;
  expect(repair(0,3) && piece.hp === SETTINGS.pieces.stone.hp && game.stock.stone < before, "wall repair");
  game.houseHp -= 80;
  expect(repair(1,1) && game.houseHp === SETTINGS.houseHp, "house repair");
});
test("No scrap from kills or dawn", () => {
  const before = game.stock.scrap;
  hurtZombie(oneZombie("walker",10,10),100);
  game.elapsed = SETTINGS.nightSeconds - 1;
  run(1);
  expect(game.phase === "day" && game.day === 2 && game.stock.scrap === before, "unexpected reward or clock");
});
test("A defended house survives past day five with scheduled warnings", () => {
  buildBase();
  const warnings = [];
  for (let i=0; i<60*6*(SETTINGS.daySeconds+SETTINGS.nightSeconds); i++) {
    updateGame(1/60, player());
    for (const event of game.events) if (event.type === "warning") warnings.push(game.day);
    game.events.length = 0;
  }
  expect(game.phase === "day" && game.day === 7 && warnings.join() === "3,6", "day " + game.day);
});
test("An undefended house can fall", () => {
  run(2 * (SETTINGS.daySeconds + SETTINGS.nightSeconds));
  expect(game.phase === "lost", "house still standing");
});

test("24 backpack slots and six belt slots share stacks", () => {
  newGame(1);
  expect(game.slots.length === 30 && moveStack(6,0), "move");
  receive({wood:5});
  expect(game.slots[0] === "wood" && game.slots[6] === "blaster" && game.stock.wood === 45, "swap");
  expect(pay({wood:45}) && !game.slots[0], "empty stack");
  receive({wood:25});
  expect(game.slots.filter(k=>k==="wood").length === 1, "duplicate");
});
test("Technology respects costs, locks and prerequisites", () => {
  newGame(1);
  expect(!research("Construction") && research("Survival") && !research("Survival"), "requirements");
  expect(research("Construction") && !research("Manufacturing") && game.stock.scrap===0, "locked");
  receive({stone:2});
  placePiece("stone",2,3);
  expect(pieceAt(2,3).hp===420, "masonry");
});
test("Farm, craft at a bench and use a medkit", () => {
  expect(!craft("kit") && placePiece("plot",0,3) && !interact(), "early harvest or crafting");
  run(GEAR.growSeconds+1);
  expect(interact() && game.stock.food===4 && !interact(), "crop");
  expect(placePiece("bench",1,2) && craft("kit") && game.stock.food===3, "craft");
  game.hero.hp=20;
  expect(consume("kit") && game.hero.hp===90 && !consume("kit"), "healing");
});

test("Rations and medkits use the same inventory as the hotbar", () => {
  newGame(1);
  placePiece("bench",1,2);
  expect(craft("ration") && !game.slots[4] && !craft("kit"), "food spent twice");
  moveStack(game.slots.indexOf("ration"), 5);
  game.hero.hp = 5;
  expect(consume(game.slots[5]) && game.hero.hp === 60 && !game.slots[5], "ration use");
});
test("A full pack rejects new stacks without losing existing items", () => {
  game.slots = game.slots.map((key,i)=>key || "reserved"+i);
  const wood = game.stock.wood;
  expect(!receive({wood:5,kit:1}) && game.stock.wood===wood, "partial deposit");
  expect(receive({wood:5}) && game.stock.wood===wood+5, "existing stack");
});

const result = crosses ? crosses + " not working" : "All good";
if (inBrowser) document.getElementById("result").textContent = result;
else { console.log(result); process.exitCode = crosses ? 1 : 0; }
