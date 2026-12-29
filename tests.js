// Two ways to run these: open test.html in a browser, or type "node tests.js".
// Run them after every change. A cross means something that worked is now broken.
// Found a bug? First add a test here that shows it, then fix it.

const inBrowser = typeof document !== "undefined";
if (!inBrowser) for (const file of ["settings.js", "world.js", "rules.js"])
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
  expect(!beginRecipe("kit") && placePiece("plot",0,3) && interact() && !interact(), "early harvest or crafting");
  updateStructures(SURVIVAL.cropDays*(SETTINGS.daySeconds+SETTINGS.nightSeconds));
  expect(interact() && game.stock.food===4 && !pieceAt(0,3).planted, "crop");
  expect(placePiece("bench",1,2) && beginRecipe("kit") && game.stock.food===3, "craft");
  run(2.1);
  game.hero.hp=20;
  expect(consume("kit") && game.hero.hp===90 && !consume("kit"), "healing");
});

test("Rations and medkits use the same inventory as the hotbar", () => {
  newGame(1);
  placePiece("bench",1,2);
  expect(beginRecipe("ration") && !game.slots[4] && !beginRecipe("kit"), "food spent twice");
  run(1.1);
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

test("Home door blocks movement, opens for entry and never closes through the player",()=>{
  run(.5,{...still,moveZ:-1});
  expect(game.hero.z>=3,"walked through door");
  expect(interact(localAction()),"open");
  run(.08,{...still,moveZ:-1});
  expect(!interact(homeAction()),"closed onto hero");
  run(.34,{...still,moveZ:-1});
  expect(homeInterior(game.hero.x,game.hero.z),"no entrance");
  expect(placePiece("bench",1,-1),"indoor crafting space");
});
test("A foundation, rotated door and roof share a grid space",()=>{
  game.rotation=Math.PI/2;
  for (const kind of ["foundation","roof","door"]) expect(placePiece(kind,0,3),kind);
  expect(pieceAt(0,3).rotation===game.rotation && interact() && !solidAt(0,6,.5),"rotation or opening");
  expect(removePiece(0,3) && topPiece(0,3).kind==="roof" && removePiece(0,3) && topPiece(0,3).kind==="foundation","layer removal");
});
test("Equipment, storage and drops preserve counts",()=>{
  receive({pack:1,vest:1});
  expect(wear("pack") && game.slots.length===36 && wear("vest"),"wear");
  const chest={contents:game.chest}, wood=game.stock.wood;
  expect(!dropStack("pack") && storeStack("wood",chest) && !game.stock.wood,"store");
  expect(storeStack("wood",chest,true) && dropStack("wood") && takeDrop(game.drops[0]),"retrieve");
  expect(game.stock.wood===wood && !game.drops.length && wear("pack") && game.slots.length===30,"counts");
});
test("Sprint drains stamina, rest restores it and food reduces hunger",()=>{
  run(2,{...still,moveZ:1,sprint:true});
  expect(game.hero.stamina<80 && game.hero.z>20,"sprint");
  run(4);
  expect(game.hero.stamina===100 && game.hero.hunger<100 && consume("food") && game.hero.hunger===100,"rest or food");
});
test("Crops require a seed and multiple days of growth",()=>{
  placePiece("plot",0,3);
  const piece=pieceAt(0,3);
  const cycle=SETTINGS.daySeconds+SETTINGS.nightSeconds;
  updateStructures(cycle);
  expect(piece.growth===0 && interact() && game.stock.seed===1,"plant");
  updateStructures(cycle);
  expect(piece.growth===.5 && !interact(),"harvested early");
  updateStructures(cycle);
  expect(interact() && !piece.planted && game.stock.food===4,"harvest");
});
test("Crafting takes time and does not double spend",()=>{
  const before=game.stock.wood;
  expect(beginRecipe("plank") && !beginRecipe("plank") && !game.stock.plank,"queue");
  run(1.1);
  expect(game.stock.wood===before-3 && game.stock.plank===1 && !game.job,"completion");
});
test("A distant landmark has loot and a limited local encounter",()=>{
  const site=game.ruins.find(r=>r.kind==="lab");
  Object.assign(game.hero,{x:site.x,z:site.z});
  run(.25);
  expect(game.zombies.length===site.risk && game.zombies.every(z=>z.roam),"local infected");
  expect(nearby("cache") && !walkBlocked(site.x,site.z+3,.5) && walkBlocked(site.x+3.6,site.z,.5),"site geometry");
});
test("A hit pushes a zombie back without pushing it through a wall",()=>{
  const target=oneZombie("walker",0,9);
  shoot(0,7,0,20,10);
  updateBullets(.025);
  expect(target.z>9 && target.flinch>0,"no reaction");
  target.z=8.5;
  game.pieces.set("0,5",{kind:"wall"});
  shoot(0,6.5,0,20,10);
  updateBullets(.025);
  expect(!solidAt(target.x,target.z,.45),"pushed into structure");
});

test("Harvested trees never regrow through a new foundation",()=>{
  const tree=game.nodes.get("-3,2");
  tree.returnDay=2;
  expect(placePiece("foundation",-3,2),"foundation");
  game.phase="night";
  tickTime(SETTINGS.nightSeconds);
  expect(tree.returnDay===2,"tree grew through floor");
  removePiece(-3,2);
  game.phase="night";
  tickTime(SETTINGS.nightSeconds);
  expect(!tree.returnDay,"tree failed to regrow");
});
test("Horde survivors leave at dawn and the next attack is larger",()=>{
  game.day=3;
  tickTime(SETTINGS.daySeconds);
  const first=game.toSpawn.length;
  spawnZombie(game.toSpawn.pop());
  tickTime(SETTINGS.nightSeconds);
  expect(game.phase==="day" && !game.zombies.length && !game.toSpawn.length,"no recovery");
  game.day=6;
  tickTime(SETTINGS.daySeconds);
  expect(game.toSpawn.length>first,"flat difficulty");
});
test("A harvest and a checkpoint retain the same node reference",()=>{
  game.hero.x=-5;
  game.selected=1;
  expect(interact(),"no swing");
  const original=game;
  game=structuredClone(game);
  run(1);
  expect(game.nodes.get("-3,2").returnDay && !original.nodes.get("-3,2").returnDay,"lost map link");
});

const result = crosses ? crosses + " not working" : "All good";
if (inBrowser) document.getElementById("result").textContent = result;
else { console.log(result); process.exitCode = crosses ? 1 : 0; }
