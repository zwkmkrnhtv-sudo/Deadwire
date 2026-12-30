// Two ways to run these: open test.html in a browser, or type "node tests.js".
// Run them after every change. A cross means something that worked is now broken.
// Found a bug? First add a test here that shows it, then fix it.

const RULE_FILES = ["settings","items","pieces","techs","world","inventory","rules","build","state"].map(f => f + ".js");
const inBrowser = typeof document !== "undefined";
if (!inBrowser) for (const file of RULE_FILES)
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
function setStock(key, n) {               // exactly this many in the pack
  takeFrom(game.slots, key, carried(key));
  if (n) receive({ [key]: n });
}
function expect(ok, problem) { if (!ok) throw new Error(problem); }
function run(seconds, controls = still, each = () => {}) {
  for (let i = 0; i < seconds * 60; i++) { updateGame(1 / 60, controls); each(); }
}
function unpackValueDeep(text) { return JSON.parse(text, unpackValue); }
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
  setStock("wood", 100);
  expect(placePiece("wall", 3, 3) && carried("wood") === 100 - SETTINGS.pieces.wall.cost.wood, "wood is " + carried("wood"));
  removePiece(3, 3);
  expect(carried("wood") === 100 - SETTINGS.pieces.wall.cost.wood / 2, "wood is " + carried("wood"));
});
test("You can't build without wood, on the house, on another piece or on yourself", () => {
  expect(!placePiece("wall", 0, 0), "built on the house");
  expect(!placePiece("wall", toCell(game.hero.x), toCell(game.hero.z)), "built on the hero");
  placePiece("wall", 3, 3);
  expect(!placePiece("turret", 3, 3), "built on a wall");
  setStock("wood", 0);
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
    expect(carried(key) === total && !interact(), key);
  }
  expect(placePiece("turret", 4, 4) && carried("scrap") === 5 && carried("stone") === 30, "mixed payment");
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
  const before = carried("stone");
  expect(repair(0,3) && piece.hp === SETTINGS.pieces.stone.hp && carried("stone") < before, "wall repair");
  game.houseHp -= 80;
  expect(repair(1,1) && game.houseHp === SETTINGS.houseHp, "house repair");
});
test("No scrap from kills or dawn", () => {
  const before = carried("scrap");
  hurtZombie(oneZombie("walker",10,10),100);
  game.elapsed = SETTINGS.nightSeconds - 1;
  run(1);
  expect(game.phase === "day" && game.day === 2 && carried("scrap") === before, "unexpected reward or clock");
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
  const at = game.slots.findIndex(s=>s?.key==="wood");
  expect(game.slots.length === 30 && at>=6 && moveStack(at,0), "move");
  receive({wood:5});
  expect(game.slots[0].key === "wood" && game.slots[at].key === "blaster" && carried("wood") === 45, "swap");
  expect(pay({wood:45}) && !game.slots[0], "empty stack");
  receive({wood:25});
  expect(game.slots.filter(s=>s?.key==="wood").length === 1, "duplicate");
});
test("Technology respects costs, locks and prerequisites", () => {
  newGame(1);
  expect(!research("Construction") && research("Survival") && !research("Survival"), "requirements");
  expect(research("Construction") && !research("Manufacturing") && carried("scrap")===0, "locked");
  receive({stone:2});
  placePiece("stone",2,3);
  expect(pieceAt(2,3).hp===420, "masonry");
});
test("Farm, craft at a bench and use a medkit", () => {
  expect(!beginRecipe("kit") && placePiece("plot",0,3) && interact() && !interact(), "early harvest or crafting");
  updateStructures(SURVIVAL.cropDays*(SETTINGS.daySeconds+SETTINGS.nightSeconds));
  expect(interact() && carried("food")===4 && !pieceAt(0,3).planted, "crop");
  expect(placePiece("bench",1,2) && beginRecipe("kit") && carried("food")===3, "craft");
  run(2.1);
  game.hero.hp=20;
  const kit=game.slots.findIndex(s=>s?.key==="kit");
  expect(consume(kit) && game.hero.hp===90 && !consume(kit), "healing");
});

test("Rations and medkits use the same inventory as the hotbar", () => {
  newGame(1);
  placePiece("bench",1,2);
  expect(beginRecipe("ration") && !game.slots[4] && !beginRecipe("kit"), "food spent twice");
  run(1.1);
  moveStack(game.slots.findIndex(s=>s?.key==="ration"), 5);
  game.hero.hp = 5;
  expect(consume(5) && game.hero.hp === 60 && !game.slots[5], "ration use");
});
test("A full pack rejects new stacks without losing existing items", () => {
  game.slots = game.slots.map((s,i)=>s || {key:"reserved"+i,n:1});
  const wood = carried("wood");
  expect(!receive({wood:5,kit:1}) && carried("wood")===wood, "partial deposit");
  expect(receive({wood:5}) && carried("wood")===wood+5, "existing stack");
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
  const at=key=>game.slots.findIndex(s=>s?.key===key);
  receive({pack:1,vest:1});
  expect(wear(at("pack")) && game.slots.length===36 && wear(at("vest")) && carried("jacket")===1 && armor()===.3,"wear");
  const chest=game.chest.slots, wood=carried("wood");
  while(at("wood")>=0) expect(sendStack(at("wood"),game.slots,chest),"store");
  expect(!carried("wood") && countIn(chest,"wood")===wood,"stored count");
  chest.forEach((s,i)=>s && sendStack(i,chest,game.slots));
  while(at("wood")>=0) expect(dropStack(at("wood")),"drop");
  while(game.drops.length) expect(takeDrop(game.drops[0]),"retrieve");
  expect(carried("wood")===wood && takeOff("back") && game.slots.length===30 && carried("pack")===1,"counts");
});
test("Sprint drains stamina, rest restores it and food reduces hunger",()=>{
  run(2,{...still,moveZ:1,sprint:true});
  expect(game.hero.stamina<80 && game.hero.z>20,"sprint");
  run(4);
  expect(game.hero.stamina===100 && game.hero.hunger<100 && consume(4) && game.hero.hunger===100,"rest or food");
});
test("Crops require a seed and multiple days of growth",()=>{
  placePiece("plot",0,3);
  const piece=pieceAt(0,3);
  const cycle=SETTINGS.daySeconds+SETTINGS.nightSeconds;
  updateStructures(cycle);
  expect(piece.growth===0 && interact() && carried("seed")===1,"plant");
  updateStructures(cycle);
  expect(piece.growth===.5 && !interact(),"harvested early");
  updateStructures(cycle);
  expect(interact() && !piece.planted && carried("food")===4,"harvest");
});
test("Crafting takes time and does not double spend",()=>{
  const before=carried("wood");
  expect(beginRecipe("plank",2) && beginRecipe("block") && !carried("plank") && carried("wood")===before-6,"queue pays once");
  run(1.1);
  expect(carried("plank")===1 && game.jobs.length===2,"first one");
  run(2.1);
  expect(carried("plank")===2 && carried("block")===1 && !game.jobs.length && carried("wood")===before-6,"completion");
  setStock("wood",2);
  expect(!beginRecipe("plank"),"crafted without materials");
});
test("A distant landmark has loot and a limited local encounter",()=>{
  const [,,x,z,risk]=SITES.find(r=>r[1]==="lab"), site={x,z};
  Object.assign(game.hero,{x,z});
  run(.25);
  expect(game.zombies.length===risk && game.zombies.every(z=>z.roam),"local infected");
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
  takeNode(tree,2);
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
test("A save remembers which trees are gone",()=>{
  game.hero.x=-5;
  game.selected=1;
  expect(interact(),"no swing");
  run(1);
  expect(game.nodes.get("-3,2").returnDay===3,"not harvested");
  game=unpackGame(packGame(game));
  growLand();
  expect(game.nodes.get("-3,2").returnDay===3 && !game.nodes.get("3,2").returnDay,"forgot what was taken");
});

// ---------- Added in 0.6 ----------

test("Storage close by is used for building and crafting, but not from far away",()=>{
  setStock("wood",0);
  game.chest.slots[0]={key:"wood",n:50};
  expect(have("wood")===50 && placePiece("wall",2,3) && countIn(game.chest.slots,"wood")===40,"house storage");
  Object.assign(game.hero,{x:60,z:60});
  expect(have("wood")===0 && !affordable({wood:1}),"used from far away");
});
test("Stacks split, sort and stop at their limit",()=>{
  newGame(1);
  const at=game.slots.findIndex(s=>s?.key==="wood");
  expect(splitStack(at) && game.slots.filter(s=>s?.key==="wood").length===2 && carried("wood")===40,"split");
  sortSlots(game.slots,SETTINGS.belt);
  expect(game.slots.filter(s=>s?.key==="wood").length===1 && carried("wood")===40 && game.slots[0].key==="blaster","sort");
  receive({wood:2000});
  expect(carried("wood")===2040 && game.slots.every(s=>!s || s.n<=stackMax(s.key)),"stack limit");
});
test("Tools wear out, stop working and can be fixed",()=>{
  newGame(1);
  Object.assign(game.hero,{x:-5,z:4}); game.selected=1;
  held().life=1;
  expect(interact(),"last swing"); run(1);
  expect(held().life===0 && carried("wood")===65,"wear");
  Object.assign(game.hero,{x:-5,z:4});
  game.nodes.get("-3,2").returnDay=undefined;
  expect(!interact(game.nodes.get("-3,2")),"worked while broken");
  receive({patch:1});
  expect(fixStack(held()) && held().life===ITEMS.axe.life && !carried("patch"),"fix");
});
test("Hordes keep growing after the last line of the list, and come every third day",()=>{
  const total=day=>Object.values(hordeFor(day)).reduce((a,b)=>a+b);
  expect(total(6)>total(3) && total(15)>total(12) && total(30)>total(15) && total(3000)<=SETTINGS.hordeMost+3,"growth");
  expect([1,2,3,4,5,6].map(d=>+hordeDay(d)).join("")==="001001","days");
  game.rules.hordeEvery=5;
  expect(hordeDay(5) && !hordeDay(3),"own rule");
});
test("The countdown reaches zero exactly when the horde comes",()=>{
  const whole=secondsToHorde();
  expect(whole===2*(SETTINGS.daySeconds+SETTINGS.nightSeconds)+SETTINGS.daySeconds,"start "+whole);
  run(200);
  expect(Math.abs(secondsToHorde()-(whole-200))<.01,"at night "+secondsToHorde());
});
test("A fallen house can be dug out, and nothing you built is lost",()=>{
  placePiece("wall",4,4);
  game.houseHp=0; run(.1);
  expect(game.phase==="lost","not lost");
  const day=game.day;
  recover();
  expect(game.phase==="day" && game.day===day+1 && game.houseHp>0 && pieceAt(4,4) && carried("wood")>0,"recovery");
});
test("A wall becomes a stone wall in place, for the difference in price",()=>{
  placePiece("wall",4,4);
  const stone=carried("stone");
  expect(upgradePiece(4,4) && pieceAt(4,4).kind==="stone" && carried("stone")===stone-12 && !upgradePiece(4,4),"upgrade");
});
test("Difficulty changes prices, harvests and enemies",()=>{
  newGame(1,{difficulty:"Relaxed"});
  expect(priceOf("wall").wood===5 && yieldOf("tree").wood===38,"price or harvest");
  expect(addZombie("walker",20,20).hp===45,"enemy");
});
test("Saving and loading brings back exactly the same game",()=>{
  receive({pack:1}); wear(game.slots.findIndex(s=>s?.key==="pack"));
  for (const [k,x,z] of [["foundation",0,4],["roof",0,4],["door",0,4],["turret",3,4],["plot",5,4]]) placePiece(k,x,z);
  receive({box:1}); placePiece("locker",4,5); pieceAt(4,5).slots[2]={key:"ore",n:7};
  research("Survival"); beginRecipe("plank",3);
  run(70,{...still,moveX:.3,moveZ:.4});
  const a=packGame(game);
  game=unpackGame(a);
  expect(packGame(game)===a,"changed on the way");
  const b=unpackGame(a);
  run(30); const later=packGame(game);
  game=b; run(30);
  expect(packGame(game)===later,"plays on differently");
});
test("The land is the same after walking away and back",()=>{
  const list=()=>[...game.nodes.values()].filter(n=>Math.abs(n.cx)<14&&Math.abs(n.cz)<14).map(n=>n.kind+n.cx+","+n.cz).sort().join();
  const before=list(), size=game.nodes.size;
  Object.assign(game.hero,{x:-140,z:-140}); growLand();
  expect(!game.nodes.has("-3,2") && game.nodes.size<size*2,"kept everything");
  Object.assign(game.hero,{x:0,z:4}); growLand();
  expect(list()===before,"different land");
});
if (!inBrowser) test("A save from 0.5 opens with everything in it",()=>{
  const old=unpackValueDeep(require("fs").readFileSync(__dirname+"/old-save.json","utf8"));
  game=makeWhole(old); growLand();
  expect(game.day===5 && game.hero.x===3 && game.houseHp===410,"day, place or house");
  expect(carried("wood")===1234 && carried("scrap")===77 && game.slots[0].key==="axe" && game.slots[5].key==="food","pack");
  expect(game.gear.back.key==="pack" && game.slots.length===36 && game.gear.torso.key==="vest" && carried("jacket")===1,"clothes");
  expect(countIn(game.chest.slots,"ore")===40 && countIn(pieceAt(4,4).slots,"stone")===300,"storage");
  expect(game.pieces.size===6 && game.layers.size===2 && game.learned.has("Survival") && pieceAt(5,4).growth===.4,"base");
  run(5);
  expect(game.phase!=="lost","does not run");
});
test("A broken or foreign save is refused in plain words",()=>{
  for (const bad of ["","{}","[1]",'{"mark":"DEADWIRE-SAVE","state":"{}"}']) {
    let message="";
    try { unwrapSave(bad); } catch (error) { message=error.message; }
    expect(/not a Deadwire save/.test(message),"accepted "+bad+" "+message);
  }
  const ok=unwrapSave(wrapSave({day:1,state:packGame(game)}));
  expect(unpackGame(ok.state).slots.length===game.slots.length,"good one refused");
});

const result = crosses ? crosses + " not working" : "All good";
if (inBrowser) document.getElementById("result").textContent = result;
else { console.log(result); process.exitCode = crosses ? 1 : 0; }
