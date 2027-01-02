// Two ways to run these: open test.html in a browser, or type "node tests.js".
// Run them after every change. A cross means something that worked is now broken.
// Found a bug? First add a test here that shows it, then fix it.

const RULE_FILES = ["settings","items","supplies","pieces","techs","atlas","places","scenery","blueprints","towns","camps","garrison","world","floors","trails","bunker","loot","boss","howler","lurker","horde","guide","friends","teams","transport","stance","sight","rooms","furnishings","headquarters","properties","renovate","storeys","dressing","inventory","base","cabin","walls","traps","animals","steer","impact","combat","guns","health","guardworks","industry","barter","folktalk","folk","raiders","encounters","vehicles","lockdown","outposts","shelter","drover","titlescene","plans","death","goals","rules","build","state","impacttests","guntests","qatests","movetests","folktests","planstests","healthtests","industrytests","losstests","vehicletests","darktests","garrisontests","raidertests","outposttests","sheltertests","drovertests"].map(f => f + ".js");
const inBrowser = typeof document !== "undefined";
if (!inBrowser) for (const file of RULE_FILES)
  require("vm").runInThisContext(require("fs").readFileSync(__dirname + "/" + file, "utf8"));

const still = { moveX: 0, moveZ: 0, aimX: 0, aimZ: 5, shooting: false };
let crosses = 0;

// A yard to test in: outside, no animals, and a player who already has the tools.
function freshGame() {
  newGame(1);
  game.animals=[]; game.drops=[]; game.herdWait=1e9; game.goal=99;
  game.chest.slots=emptySlots(18);
  Object.assign(game.hero,{x:0,z:4,angle:0});
  ["bow","axe","pick","pry"].forEach((key,i)=>game.slots[i]=newStack(key));
  game.slots[4]={key:"food",n:2}; game.slots[5]={key:"seed",n:2};
  receive({wood:40,stone:20,scrap:10,arrow:240});
  game.learned.add("Turrets");
  game.homes.yard={name:"Test yard",x:0,z:0,half:900,day:1,reach:0};       // build wherever a test wants to
  stockUp();
}
// Tools and small parts in the trunk, for tests that are about something else.
function stockUp(to=game.chest.slots,n=300) {
  for (const key of ["toolbox","shovel","sewing","pot"]) to.push(newStack(key));
  for (const [key,item] of Object.entries(ITEMS)) if (["Parts","Materials","Supplies","Research","Medical"].includes(item.kind) && !(key in PLAIN)) to.push({key,n});
}
// The same in the pack, for tests far from the trunk or about the trunk itself.
function carryStock() { game.chest.slots.length=HOUSE_LEVELS[game.houseLevel||0].slots; stockUp(game.slots); }
const PLAIN={wood:1,stone:1,scrap:1,ore:1,fiber:1,plank:1,block:1,steel:1,hide:1,circuit:1,seed:1,arrow:1,box:1,patch:1,kit:1,phaseCore:1,gears:1,feed:1,fertilizer:1};
if (!inBrowser) test("The menu preview can start without a WebGL renderer",()=>{
  const context={flat:true,renderer:undefined,setTouch(){},applyVolume(){},matchMedia:()=>({matches:false})};
  require("vm").runInNewContext(require("fs").readFileSync(__dirname+"/saves.js","utf8")+"\napplyOptions()",context);
});
if (!inBrowser) test("Rebinding a key to another action actually gives that action the key",()=>{
  const vm=require("vm"), fs=require("fs"), events={}, received=[];
  const element={addEventListener(){},firstElementChild:{style:{}},classList:{toggle(){}}};
  const context=vm.createContext({RULES,options:{keys:{},touch:"Auto"},playing:true,panel:"",received,canvas:element,
    addEventListener:(name,fn)=>events[name]=fn, document:{getElementById:()=>element,body:element},
    el:()=>element,matchMedia:()=>({matches:false}),saveOptions(){},keyPressed(){}});
  for(const name of ["input","title"]) vm.runInContext(fs.readFileSync(__dirname+"/"+name+".js","utf8"),context);
  vm.runInContext('drawScreen=()=>{}; keyPressed=code=>received.push(actionFor(code)); waitingForKey="right"; setUpInput(canvas);',context);
  const event={code:"KeyW",target:{tagName:"BODY"},preventDefault(){}};
  events.keydown(event); // assign the existing Move up key to Move right
  events.keydown(event); // press it in the game
  expect(received[0]==="right" && vm.runInContext('isDown("right") && !isDown("up")',context),"the original action still receives the reassigned key");
  expect(vm.runInContext('keyFor("up")==="" && keyFor("right")==="KeyW"',context),"two actions claim one key");
  events.keyup(event);
  expect(vm.runInContext('!isDown("right")',context),"the remapped key is stuck down");
});
test("Solid trunks and rocks block walking until harvested",()=>{
  for(const key of ["-3,2","3,2"]) {
    const n=game.nodes.get(key);
    expect(walkBlocked(n.x,n.z,.4),n.kind+" missing collision");
    takeNode(n);
    expect(!walkBlocked(n.x,n.z,.4),"stuck after harvesting");
  }
});

if(!inBrowser) test("The map shows only what you have seen, one name for each place, and the big roads once you have a road map",()=>{
  const vm=require("vm"), read=n=>require("fs").readFileSync(__dirname+"/"+n+".js","utf8"), context=vm.createContext({game,DEPOSITS,DEPOSIT_KINDS,outpostIds,carsKnown,carRuns,SETTINGS,STANCE,SEEN,MAP,MAP_PINS,letters,placeAt,PLACES,HOUSES,SITES,ROADS,NOTHING,HEART,leads,leadWords,flatX,shore,heartEdge,inHeart,countryAt,thicket,relief,
    HOME,baseHouse,landOf,houseOf,homeName,planNow:()=>null,homeFacts:typeof homeFacts==="undefined"?id=>({at:game.homes[id]}):homeFacts,settlementOpen:()=>false,clean:t=>t,claimHTML:()=>"",hordeDay,secondsToHorde,found,note:"",surfaceSpot,isUnder,trackedPin,lens:{toEyeZ:1,toEyeX:0},towardEye:()=>1,requestAnimationFrame:()=>{},el:()=>null});
  vm.runInContext(read("radio")+"\n"+read("worldmap"),context);
  const show=code=>vm.runInContext(code,context);
  game.seen=new Set(["-3,0"]);
  const map=show("mapHTML()").split("</svg>")[0];
  expect(map.split(">West Garage</text>").length===2,"duplicate or missing label");
  const first=show("roadLines(1)"); context.game.seen=new Set(["4,4"]); expect(first!==show("roadLines(1)"),"the roads of another save");
  show("aimMap(0,0,2000)"); expect(!/Kesterfield|Halden/.test(show("mapInner()")),"towns you never heard of");
  game.found.add("roadmap"); expect(/>Kesterfield</.test(show("mapInner()")) && !/Site Four/.test(show("mapInner()")),"the road map shows nothing");
  game.visited["Halden Station"]=1; expect(/>Halden</.test(show("mapInner()")),"a place you have been to");
  show("aimMap(0,0,300);zoomMap(.5,{x:100,z:0})"); const v=show("mapView"); expect(v.wide===150 && Math.abs(v.x-50)<.01,"zoom around a spot: "+v.x+" "+v.wide);
  show("zoomMap(.01)"); expect(v.wide===90,"too close"); show("aimMap(5000,0,90)"); expect(v.x<=MAP+60,"off the map");
});

function test(name, check) {
  let problem = "";
  try { freshGame(); receive({ wood:1960, stone:1980, scrap:1990 }); check(); } catch (error) { problem = error.message || String(error); crosses++; }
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
// A player with a spear or a club: goes to the closest one, hits it, and backs off when hurt.
function fighter() {
  const h=game.hero, foe=nearestFoe(60);
  if (!foe) return { ...still, moveX:-h.x/9, moveZ:(5-h.z)/9 };
  let dx=foe.x-h.x, dz=foe.z-h.z;
  const far=Math.hypot(dx,dz)||1, go=h.hp<38?-1:far>reachNow()-.35?1:far<reachNow()-1?-.8:0;
  // Around the house, not into it.
  const behind=go>0 && [.25,.5,.75].some(t=>Math.abs(h.x+dx*t)<3.7 && h.z+dz*t<3.7 && h.z+dz*t>-7.7);
  if (behind) { const side=Math.sign(h.x||foe.x||1); if (Math.abs(h.x)<4.2) { dx=side*far; dz=h.z>-2?.4:-.4; } else { dx=0; dz=Math.sign(foe.z-h.z)*far; } }
  return { ...still, moveX:dx/far*go, moveZ:dz/far*go, aimX:foe.x, aimZ:foe.z, shooting:far<reachNow()+.4 };
}
function buildBase() {
  receive({ore:200,circuit:20});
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
  expect(game.hero.x < 7.3, "went through the wall, to x " + game.hero.x);
});
test("Arrows stop a zombie, and are used up", () => {
  oneZombie("walker", 0, 14);
  run(4, { ...still, aimX: 0, aimZ: 14, shooting: true });
  expect(!game.zombies.length && carried("arrow") < 240, "it is still there");
  setStock("arrow", 0);
  oneZombie("walker", 0, 14);
  run(2, { ...still, aimX: 0, aimZ: 14, shooting: true });
  expect(!game.bullets.length && game.zombies[0].hp === 60, "shot without arrows");
});
test("A turret stops a zombie by itself", () => {
  receive({ore:20,circuit:2});
  placePiece("turret", 3, 0);
  oneZombie("walker", 16, 0);
  run(12);
  expect(!game.zombies.length, "it is still there");
});
test("Spikes hurt and wear out", () => {
  game.hero.z = 40;
  for (const z of [-1, 1, 0]) placePiece("spikes", 5, z);
  const zombie = oneZombie("walker", 13, 0);
  run(3);
  expect(zombie.hp < SETTINGS.zombies.walker.hp, "no harm done");
  expect([-1, 0, 1].some(z => !pieceAt(5, z) || pieceAt(5, z).hp < SETTINGS.pieces.spikes.hp), "they did not wear");
});
test("Zombies break walls, and are never inside one", () => {
  buildBase();
  for (const [key, piece] of game.pieces) if (piece.kind === "turret") game.pieces.delete(key);
  const before = game.pieces.size;
  for (let i = 0; i < 12; i++) oneZombie(i % 3 ? "walker" : "big", 16, i * 1.5 - 8);
  run(25, still, () => { for (const z of game.zombies) expect(!solidAt(z.x, z.z, 0.4), "one is in a wall"); });
  expect(game.pieces.size < before, "no wall broke");
});
// Puts a few things in the pack, on the belt and on the body, and kills the hero.
function dieWith(penalty, mode = "Normal") {
  freshGame();
  Object.assign(game, { penalty, mode });
  game.slots = emptySlots(SETTINGS.belt + SETTINGS.pockets + 6);
  game.slots[0] = newStack("axe"); game.slots[5] = newStack("berry", 4);
  game.slots[7] = newStack("wood", 30); game.slots[35] = newStack("phaseCore", 3);
  Object.assign(game.gear, { torso: newStack("jacket"), back: newStack("pack"), feet: newStack("boots") });
  const before = { day: game.day, elapsed: game.elapsed, chest: JSON.stringify(game.chest), learned: game.learned.size };
  hurtHero(9999, "walker");
  return before;
}
const worn = () => Object.values(game.gear).filter(Boolean).length;
test("You die, lie there, and come back at home with the clock running on", () => {
  oneZombie("big", 1, 6);
  run(3.5);
  expect(game.hero.dead?.by === "big", "was never killed");
  const clock = game.elapsed, day = game.day;
  run(1, still); expect(game.hero.resting > 0 && game.hero.hp === 0, "up again by itself");
  expect(game.elapsed > clock || game.day > day, "the clock stood still");
  const at = game.elapsed;
  expect(respawn(), "no way back");
  expect(game.elapsed === at && game.hero.hp === 100 && !game.hero.dead && game.hero.resting === 0, "not back");
  hurtHero(50); expect(game.hero.hp === 100, "hit in the first moment");
  expect(fromBase(game.hero.x, game.hero.z) < 10 && game.stats.deaths === 1, "not at home");
  expect(!respawn(), "twice");
});
test("A Hardcore death still ends the world if the headquarters falls at the same time", () => {
  freshGame();
  game.mode="Hardcore"; game.day=3; game.phase="night";
  Object.assign(game.hero,{x:0,z:9,hp:1});
  oneZombie("big",0,10).angle=Math.PI;     // it faces you: nobody strikes backwards any more
  for (let i=0;i<60 && !game.hero.dead;i++) { if (game.zombies[0].strike?.t>IMPACT.windup-1/60) game.houseHp=0; run(1/60); }
  expect(game.hero.dead?.by==="big","the hero did not die in that simulation step");
  run(2);
  expect(game.hero.dead && game.events.some(e=>e.type==="dead"), "death screen never comes");
  expect(game.phase!=="lost" && !game.events.some(e=>e.type==="lost"), "base loss overrides the Hardcore ending");
  game=unpackGame(packGame());
  expect(game.hero.dead && isOver() && !respawn(), "wrong result after loading");
});
test("Keep everything: nothing is lost", () => {
  const was = dieWith("keep"); respawn();
  expect(carried("axe") && carried("wood") === 30 && carried("berry") === 4 && worn() === 3, "something is gone");
  expect(JSON.stringify(game.chest) === was.chest && game.day === was.day, "the world changed");
});
test("Lose your pack: belt and clothes stay", () => {
  const was = dieWith("pack");
  expect(game.hero.dead.lost.length === 1 && game.hero.dead.lost[0][0] === "wood" && game.hero.dead.lost[0][1] === 30, "the list of what is lost");
  respawn();
  expect(carried("axe") && carried("berry") === 4 && !carried("wood") && worn() === 3, "wrong things");
  expect(carried("phaseCore") === 3 && JSON.stringify(game.chest) === was.chest, "research or storage lost");
});
test("Lose everything: only what no one can find twice stays, and the world is untouched", () => {
  const was = dieWith("all"); respawn();
  expect(!carried("axe") && !carried("berry") && !carried("wood") && !worn(), "something is left");
  expect(carried("phaseCore") === 3 && game.slots.length === SETTINGS.belt + SETTINGS.pockets, "the pack");
  expect(JSON.stringify(game.chest) === was.chest && game.elapsed === was.elapsed && game.learned.size === was.learned, "the world changed");
  run(2, still); expect(game.hero.hp > 0, "died again");
});
test("Hardcore: one life, and the end is kept in the save", () => {
  dieWith("all", "Hardcore");
  expect(isOver() && carried("wood") === 30 && worn() === 3, "the penalty counts too");
  expect(!respawn() && game.hero.dead, "came back");
  const back = unpackGame(packGame());
  expect(back.mode === "Hardcore" && back.over && back.hero.dead && worldStats(back).days === game.day, "not in the save");
});
test("A Hardcore death just before dawn cannot count an extra survived horde",()=>{
  game.mode="Hardcore"; game.day=hordeEvery(); game.phase="night";
  game.elapsed=nightLong()-.1;
  const before=worldStats(), elapsed=game.elapsed;
  hurtHero(9999,"walker");
  run(2);
  expect(game.events.some(e=>e.type==="dead"),"never reached ending screen");
  expect(game.day===before.days && game.stats.hordes===before.hordes && game.elapsed===elapsed && game.played===before.played,"the ended world kept playing");
  const back=unpackGame(packGame());
  expect(back.over.day===before.days && worldStats(back).days===before.days && worldStats(back).hordes===before.hordes,"the final report changed on reload");
});
test("Older saves come back with everything, and a broken setting does no harm", () => {
  freshGame(); game.day = 8;
  const old = JSON.parse(packGame(), unpackValue); old.version = 9; old.hero.resting = 2;
  for (const key of ["mode", "penalty", "over", "stats"]) delete old[key];
  const back = makeWhole(old);
  expect(back.mode === "Normal" && back.penalty === "keep" && !back.over && back.stats.hordes === 2 && back.hero.resting === 0, "wrong");
  const odd = JSON.parse(packGame(), unpackValue); Object.assign(odd, { mode: "x", penalty: 7, stats: { deaths: "no" } });
  const fixed = makeWhole(odd); expect(fixed.mode === "Normal" && fixed.penalty === "keep" && fixed.stats.deaths === 0, "not mended");
});
test("Harvest requires proximity and pays once per node", () => {
  freshGame();
  expect(!interact(), "harvested from home");
  for (const [x,z,key,total] of [[-5,4,"wood",65],[5,4,"stone",40],[4,-5,"scrap",25]]) {
    Object.assign(game.hero,{x,z});
    game.selected = 0;
    expect(key==="scrap" || !interact(), "wrong tool worked");
    game.selected = {wood:1,stone:2,scrap:3}[key];
    expect(interact() && !interact(), "overlapping swings");
    run(1);
    expect(carried(key) === total && !interact(), key);
  }
  receive({ore:8,circuit:1});
  expect(placePiece("turret", 4, 4) && carried("scrap") === 5 && !carried("ore"), "mixed payment");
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
  expect(repair(1,1) && game.houseHp === houseMost(), "house repair");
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
  freshGame();
  const at = game.slots.findIndex(s=>s?.key==="wood");
  expect(game.slots.length === 30 && at>=6 && moveStack(at,0), "move");
  receive({wood:5});
  expect(game.slots[0].key === "wood" && game.slots[at].key === "bow" && carried("wood") === 45, "swap");
  expect(pay({wood:45}) && !game.slots[0], "empty stack");
  receive({wood:25});
  expect(game.slots.filter(s=>s?.key==="wood").length === 1, "duplicate");
});
test("Technology respects costs, locks and prerequisites", () => {
  freshGame();
  expect(!research("Construction") && research("Survival") && !research("Survival"), "requirements");
  expect(research("Construction") && !research("Manufacturing") && carried("scrap")===0, "locked");
  receive({stone:2});
  expect(placePiece("stone",2,3),"stone palisade");
  expect(pieceAt(2,3).hp===440, "masonry");
});
test("Farm, craft at a bench and use a medkit", () => {
  game.chest.slots.length=18; expect(!beginRecipe("kit") && placePiece("plot",0,3) && interact() && !interact(), "early harvest or crafting");
  updateStructures(SURVIVAL.cropDays*(SETTINGS.daySeconds+SETTINGS.nightSeconds));
  expect(interact() && carried("food")===4 && !pieceAt(0,3).planted, "crop");
  receive({fiber:2,cloth:1,cleaner:1}); game.chest.slots.length=18;
  expect(!beginRecipe("kit") && beginRecipe("bandage"),"bandage first"); run(1.1);
  expect(placePiece("bench",1,2) && carried("bandage")===2 && beginRecipe("kit") && !carried("bandage"), "craft");
  run(2.1);
  game.hero.hp=20;
  const kit=game.slots.findIndex(s=>s?.key==="kit");
  expect(consume(kit) && game.hero.hp===90 && !consume(kit), "healing");
});

test("Rations and medkits use the same inventory as the hotbar", () => {
  freshGame();
  placePiece("bench",1,2); game.chest.slots.length=18;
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
  receive({pack:1,vest:1}); game.chest.slots.length=18;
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
  expect(game.hero.stamina<90 && game.hero.z>18,"sprint "+game.hero.stamina+" "+game.hero.z);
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
  const house=HOUSES.find(h=>h.name==="North Lab");
  Object.assign(game.hero,{x:house.x+1,z:house.z+house.deep+1.2});
  run(.25);
  expect(game.zombies.length<=4 && game.zombies.length>1 && game.zombies.every(z=>z.roam),"local infected");
  const door=doorAction(); expect(door && walkBlocked(door.x,door.z,.5),"walks through a closed door");
  interact(door); expect(!walkBlocked(door.x,door.z,.5) && walkBlocked(door.x+1.2,door.z,.5),"site geometry");
});
test("A hit pushes a zombie back without pushing it through a wall",()=>{
  const target=oneZombie("walker",0,9);
  shoot(0,7,0,20,10);
  updateBullets(.025); for (let i=0;i<30;i++) slideOn(target,1/60);
  expect(target.z>9.2 && target.z<9.2+SURVIVAL.knockback && target.flinch>0,"no reaction");
  target.z=8.5;
  game.pieces.set("0,5",{kind:"wall"});
  shoot(0,6.5,0,20,10);
  updateBullets(.025); for (let i=0;i<30;i++) slideOn(target,1/60);
  expect(target.blow.how==="bullet" && !solidAt(target.x,target.z,.45),"pushed into structure");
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

test("Crossing the storage range immediately changes which items can be spent",()=>{
  setStock("wood",0);
  game.chest.slots[0]=newStack("wood",50);
  Object.assign(game.hero,{x:1.8+SETTINGS.shareRange-.1,z:-4.3});
  expect(have("wood")===50,"wood not reachable inside range");
  game.hero.x+=.2;
  expect(!have("wood") && !pay({wood:1}) && countIn(game.chest.slots,"wood")===50,"spent from outside the storage range");
  game.hero.x-=.2;
  expect(have("wood")===50 && pay({wood:1}) && countIn(game.chest.slots,"wood")===49,"storage not available on re-entering range");
});
test("Storage close by is used for building and crafting, but not from far away",()=>{
  setStock("wood",0);
  game.chest.slots[0]={key:"wood",n:50};
  expect(have("wood")===50 && placePiece("wall",2,3) && countIn(game.chest.slots,"wood")===40,"house storage");
  Object.assign(game.hero,{x:60,z:60});
  expect(have("wood")===0 && !affordable({wood:1}),"used from far away");
});
test("Stacks split, sort and stop at their limit",()=>{
  freshGame();
  const at=game.slots.findIndex(s=>s?.key==="wood");
  expect(splitStack(at) && game.slots.filter(s=>s?.key==="wood").length===2 && carried("wood")===40,"split");
  sortSlots(game.slots,SETTINGS.belt);
  expect(game.slots.filter(s=>s?.key==="wood").length===1 && carried("wood")===40 && game.slots[0].key==="bow","sort");
  receive({wood:2000});
  expect(carried("wood")===2040 && game.slots.every(s=>!s || s.n<=stackMax(s.key)),"stack limit");
});
test("Tools wear out, stop working and can be fixed",()=>{
  freshGame();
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
  expect(total(6)>total(3) && total(15)>total(12) && total(30)>total(15) && total(3000)<=SETTINGS.hordeMost+6,"growth");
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
test("Digging out a fallen headquarters after a Normal death lets you move again",()=>{
  game.mode="Normal"; game.penalty="all";
  hurtHero(9999,"walker");
  game.houseHp=0;
  run(.1);
  expect(game.phase==="lost" && game.hero.dead && !carried("axe"),"not a fallen headquarters with a death penalty");
  recover();
  expect(!game.hero.dead && game.hero.hp>0 && game.phase==="day","still dead after rebuilding");
  const x=game.hero.x;
  run(.5,{...still,moveX:1});
  expect(game.hero.x>x && game.stats.deaths===1 && !carried("axe"),"could not move, or death losses were undone");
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
// ---------- Added in 0.22: renovating ----------

function ownHouse(name) {                 // stand in it, everything learned, a full pack
  for (const h of HOUSES) if (h.basePlan) { h.plan=h.basePlan; h.kind=h.baseKind; h.ways=new Map(); }
  for (const t of Object.keys(TECHS)) game.learned.add(t);
  const house=HOUSES.find(h=>h.name===name); game.zombies=[]; game.animals=[]; game.homes[name]={name,day:1,reach:0,dressed:true}; planHouse(house);
  Object.assign(game.hero,{x:house.x,z:house.z+90}); growLand(house.x,house.z);
  game.slots=emptySlots(300); receive({plank:900,nails:900,block:900,stone:900,wood:900,sheet:300,bolts:300,glass:90,steel:90,motor:5,rope:9,mallet:1});
  return house;
}
const partNear=(h,level,x,z)=>partAt(h,h.ox+x+level*PAGE,h.oz+z);
const wallOf=(h,level,test)=>{ for (const [key,e] of floorOf(h,level).edges) if (e.type==="wall" && test(e,key)) { const [i,j,s]=key.split(","), [a,b]=SIDE_WAY[s]; const p=partNear(h,level,+i*2+a,+j*2+b); if (p?.type==="edge" && !partOptions(p)[0]?.no?.includes("Stairs")) return p; } };
test("A wall inside your house can go, come back in stone, and paths and sight follow",()=>{
  const h=ownHouse("Blue house"), p=wallOf(h,0,e=>!e.outer), [a,b]=SIDE_WAY[p.side], before={x:p.x-a*.7,z:p.z-b*.7}, after={x:p.x+a*.7,z:p.z+b*.7};
    expect(houseWall(h,p.x,p.z,.3,false) && !sameRoom(before,after),"no wall there"); const planks=carried("wood");
    expect(changePart(p,"remove"),"remove "+JSON.stringify(partOptions(p).find(o=>o.id==="remove"))); expect(!houseWall(h,p.x,p.z,.3,false) && sameRoom(before,after),"still solid"); expect(carried("wood")>planks,"gives nothing back");
    const q=partAt(h,p.x,p.z); expect(q?.type==="edge" && !q.edge,"can't pick the gap"); expect(changePart(q,"wall:brick"),"brick: "+partOptions(q).find(o=>o.id==="wall:brick").no); expect(houseWall(h,p.x,p.z,.3,false) && !sameRoom(before,after) && partInfo(partAt(h,p.x,p.z)).name==="Brick wall","brick wall");
    const other=HOUSES.find(o=>o!==h && (o.baseKind||o.kind)===h.baseKind); expect(!other || !other.plan.changed,"changed another house");
});
test("Doors: a new one opens and closes, holds as long as its kind, and nobody can wall up a room",()=>{
  const h=ownHouse("Blue house"), p=wallOf(h,0,(e,k)=>!e.outer && ["door:wooden","door:metal"].every(id=>true)); let done=null;
    for (const [key,e] of floorOf(h,0).edges) { if (e.type!=="wall") continue; const [i,j,s]=key.split(","), [a,b]=SIDE_WAY[s], q=partNear(h,0,+i*2+a,+j*2+b); if (q?.type==="edge" && partOptions(q).some(o=>o.id==="door:metal" && !o.no) && changePart(q,"door:metal")) { done=q; break; } }
    expect(done,"no place for a door"); const near=doorsNear(done.x,done.z,.5)[0]; expect(near && !near.open && near.door.blows===18,"door "+near?.door.blows); useSiteDoor(near); expect(!houseWall(h,done.x,done.z,.3,false),"doesn't open");
    const saved=unpackGame(packGame(game)); expect(saved.openDoors.has(doorKey(h,near.door.n)),"saved open door");
    for (const d of [...h.plan.doors]) { const q=partAt(h,h.ox+d.x+d.level*PAGE,h.oz+d.z); if (q?.type==="edge") for (const o of partOptions(q)) if (o.id.startsWith("wall:") && !o.no) changePart(q,o.id); }
    const all=h.plan.floors.reduce((n,f)=>n+f.squares.length,0); expect(squaresReached(h,h.plan)===all,"closed off: "+squaresReached(h,h.plan)+" of "+all);
});
test("Removing an open door and building a new one does not reopen the replacement",()=>{
  const h=ownHouse("Blue house");
  let p=null;
  for(const [key,e] of floorOf(h,0).edges) {
    if(e.type!=="wall") continue;
    const [i,j,side]=key.split(","),[a,b]=SIDE_WAY[side], q=partNear(h,0,+i*2+a,+j*2+b);
    if(q?.type==="edge" && partOptions(q).some(o=>o.id==="door:metal" && !o.no) && changePart(q,"door:metal")) { p=q; break; }
  }
  expect(p,"no place for the first door");
  const door=doorsNear(p.x,p.z,.5)[0];
  expect(door && useSiteDoor(door) && doorOpenAt(h,door.door.n),"first door did not open");
  expect(changePart(partAt(h,p.x,p.z),"remove"),"could not remove the door");
  game=unpackGame(packGame()); growLand();
  expect(changePart(partAt(h,p.x,p.z),"door:metal"),"could not build a replacement");
  const replacement=doorsNear(p.x,p.z,.5)[0];
  expect(replacement && !replacement.open && houseWall(h,p.x,p.z,.3,false),"a brand new door inherited the removed door's open state");
});
test("Furniture goes and the floor changes, and it is all there after loading",()=>{
  const h=ownHouse("Blue house"), s=h.plan.floors[0].plan.stuff.find(s=>standAt(...s).wide), at=standAt(...s), n=h.plan.floors[0].plan.stuff.length, p=partNear(h,0,at.x,at.z); expect(p.type==="stuff","picked "+p?.type);
    expect(changePart(p,"remove") && h.plan.floors[0].plan.stuff.length===n-1 && !houseWall(h,p.x,p.z,.1),"still there");
    const f=wallOf(h,0,e=>!e.outer), square=floorOf(h,0).squares.map(([i,j])=>partNear(h,0,i*2,j*2)).find(q=>q?.type==="floor"); expect(changePart(square,"floor:tile") && Object.keys(game.homes["Blue house"].floors).length>0,"floor "+JSON.stringify(partOptions(square).slice(0,2)));
    changePart(f,"wall:metal"); const kind=h.kind; game=unpackGame(packGame(game)); plannedFor=null; planHouses(); expect(h.kind!==kind && h.plan.floors[0].plan.stuff.length===n-1 && partInfo(partAt(h,f.x,f.z)).name==="Metal wall" && h.plan.floors[0].covers.size>0,"after loading");
    newGame(3); planHouses(); expect(h.plan===h.basePlan && h.plan.floors[0].plan.stuff.length===n,"a new world starts clean");
});
test("Damaged parts can be mended, and mending all of them makes the house whole",()=>{
  const h=ownHouse("Creek House"), from=conditionOf(h); expect(from<95,"already whole"); let n=0;
    for (const f of h.plan.floors) for (const [key,e] of [...f.edges]) if (e.worn) { const [i,j,s]=key.split(","), [a,b]=SIDE_WAY[s]; const p={type:"edge",house:h,level:f.level,id:partId(f.level,key),key,edge:h.plan.floors[f.level-h.plan.low].edges.get(key),i:+i,j:+j,side:s,x:h.ox+i*2+a+f.level*PAGE,z:h.oz+j*2+b}; if (changePart(p,"fix")) n++; }
    expect(n>0 && conditionOf(h)>from && conditionOf(h)>=97,"condition "+from+" to "+conditionOf(h)+" after "+n);
});
test("The infected break through a wall of yours when there's no other way, and you can close the hole",()=>{
  const h=ownHouse("Creek House"), p=wallOf(h,0,e=>e.outer && e.face==="S"||e.outer && e.face==="E"), [a,b]=SIDE_WAY[p.edge.face];
    const z={kind:"walker",x:p.x+a*.6,z:p.z+b*.6,angle:Math.atan2(-a,-b),wait:0}; let n=0; while(n<400 && h.plan.edgeAt(0,p.i,p.j,p.side).type==="wall") { z.wait=0; if(!beatWall(z)) break; n++; }
    const q=partAt(h,p.x,p.z); expect(q.edge.hole && n>8,"after "+n+" blows: "+q.edge.type); expect(changePart(q,"fix") && partAt(h,p.x,p.z).edge.type==="wall","close it");
    expect(!beatWall({...z,x:HOUSES.find(o=>!claimed(o)).x,z:HOUSES.find(o=>!claimed(o)).z}),"beats on others' walls");
});

test("A broken wall cannot be restored through a companion standing in the opening",()=>{
  const h=ownHouse("Creek House"), p=wallOf(h,0,e=>e.outer && (e.face==="S"||e.face==="E")), [a,b]=SIDE_WAY[p.edge.face];
  const z={kind:"walker",x:p.x+a*.6,z:p.z+b*.6,angle:Math.atan2(-a,-b),wait:0};
  for(let n=0;n<400 && h.plan.edgeAt(0,p.i,p.j,p.side).type==="wall";n++) { z.wait=0; if(!beatWall(z)) break; }
  let hole=partAt(h,p.x,p.z);
  expect(hole.edge.hole,"no opening");
  const crew={x:p.x,z:p.z}; game.crew.push(crew);
  expect(!changePart(hole,"fix") && partAt(h,p.x,p.z).edge.hole,"a wall was built through the companion");
  crew.x+=a*3; crew.z+=b*3;
  expect(changePart(partAt(h,p.x,p.z),"fix") && partAt(h,p.x,p.z).edge.type==="wall","cannot restore after the companion moves");
});
test("New rooms grow onto the house, open with a door, and can go again",()=>{
  const h=ownHouse("Blue house"); game.nodes.clear(); const f0=floorOf(h,0), lots=[]; for(let i=-3;i<9;i++) for(let j=-3;j<9;j++) { const q=partNear(h,0,i*2,j*2); if(q?.type==="lot" && !partOptions(q)[0].no) lots.push([i,j]); }
  expect(lots.length>5,"lots: "+lots.length+" "+JSON.stringify(partOptions(partNear(h,0,-2,4)))); const west=lots.find(([i])=>i===-1); expect(west,"none on the west side"); const [i,j]=west, p=partNear(h,0,i*2,j*2), box={...h.box};
  expect(changePart(p,"room") && h.plan.i0===-1 && h.box.x0===box.x0-2 && floorOf(h,0).room(i,j)==="+","added"); const x=h.ox+i*2, z=h.oz+j*2; expect(siteInside(x,z)===h && roomAt(h,0,i,j).name==="New room" && houseWall(h,x-1,z,.3,false) && houseWall(h,x+1,z,.3,false),"walls all around");
  const wall=partAt(h,x+1,z); expect(changePart(wall,"door:wooden")||changePart(partAt(h,x+1,z),"way:way"),"a way in: "+JSON.stringify(partOptions(partAt(h,x+1,z)).filter(o=>/door|way/.test(o.id)).map(o=>o.no))); const f=wayField(h,0,i,j); expect(f.has(wayKey(h,0,2,3)) && f.has(wayKey(h,0,5,3)),"can't walk there");
  const text=packGame(game); game=unpackGame(text); plannedFor=null; planHouses(); expect(floorOf(h,0).room(i,j)==="+","saved"); expect(changePart(partAt(h,x,z),"remove") && h.box.x0===box.x0 && !siteInside(x,z),"take it down: "+JSON.stringify(partOptions(partAt(h,x,z))[0]));
  const land=landSize(landOf("Blue house")); expect(growProperty("Blue house") && landSize(landOf("Blue house"))>land,"more land: "+whyNotMoreLand("Blue house"));
});
test("The starter cabin can be changed inside from the first day, and keeps it through every step",()=>{
  for (const t of Object.keys(TECHS)) game.learned.add(t); game.zombies=[]; game.animals=[]; game.slots=emptySlots(300); receive({plank:900,nails:900,block:900,stone:900,wood:900,steel:90,glass:90,lightbulb:9,cable:20,cloth:20,sheet:90,bolts:90,toolbox:1});
  game.cabin={}; HOMES.forEach(planHouse); Object.assign(game.hero,{x:.9,z:1.8}); const pick=(x,z)=>partAt(yourHouse(),x,z);
  expect(!homeHouse() && yourHouse()===HOMES[0] && siteInside(0,0)===null,"a plain cabin"); expect(partOptions(pick(-2.95,0))[0].no==="Later","outer walls first come with the steps");
  expect(partOptions(pick(-1,-5)).every(o=>o.no),"through the bed: "+JSON.stringify(partOptions(pick(-1,-5)).map(o=>o.no)));
  expect(changePart(pick(0,-1),"wall:plank"),"a wall: "+partOptions(pick(0,-1)).find(o=>o.id==="wall:plank")?.no); expect(homeHouse()===HOMES[0] && siteWall(0,-1,.3) && !sameRoom({x:0,z:-.3},{x:0,z:-1.8}),"solid and in the way of your eyes");
  let made=1; for (const x of [-2,2]) { const q=pick(x,-1), o=partOptions(q).find(o=>o.id==="wall:plank"); if (!o) throw Error(x+" "+JSON.stringify([q.type,q.key,q.edge,partOptions(q)])); if (!o.no) { changePart(q,"wall:plank"); made++; } else expect(/closes off|Furniture/.test(o.no),o.no); } expect(made<3,"walled yourself in");
  expect(changePart(pick(0,0),"floor:tile"),"floor"); expect(changePart(pick(0,-1),"door:wooden") && doorsNear(0,-1,.4).length===1,"a door: "+partOptions(pick(0,-1)).map(o=>o.id+o.no).join()); useSiteDoor(doorsNear(0,-1,.4)[0]); expect(!siteWall(0,-1,.3),"opens");
  game=unpackGame(packGame(game)); plannedFor=null; planHouses(); expect(homeHouse()===HOMES[0] && doorsNear(0,-1,.4).length===1,"saved");
  for (let k=1;k<4;k++) { Object.assign(game.hero,{x:1,z:1.8}); expect(upgradeHouse(),"step "+k+": "+whyNotHouse()); expect(homeHouse()===HOMES[k] && homeHouse().plan.changed && doorsNear(0,-1,.4).length===1 && floorOf(homeHouse(),0).covers.size>2,"kept at step "+k); }
  const all=homeHouse().plan.floors.reduce((n,f)=>n+f.squares.length,0); expect(squaresReached(homeHouse(),homeHouse().plan)>=all-2,"reach "+squaresReached(homeHouse(),homeHouse().plan)+" of "+all);
  expect(changePart(pick(-2.95,-4),"wall:brick") && partInfo(pick(-2.95,-4)).name.startsWith("Brick"),"brick outside: "+JSON.stringify(partOptions(pick(-2.95,-4)).slice(0,3))); expect(!partOptions(pick(-2.95,-4)).some(o=>/door|way|gate|remove/.test(o.id)),"no holes in the outer walls");
  const old=JSON.parse(packGame(game)); delete old.cabin; const g=makeWhole({...game,cabin:undefined}); expect(g.cabin && !Object.keys(g.cabin).length,"a save without it"); game.cabin={}; game.houseLevel=0; HOMES.forEach(planHouse); expect(!homeHouse(),"plain again");
});
test("The ground is even where a house can grow, and has no steps in it",()=>{
  let worst=0, bad=[]; for(const h of HOUSES) { const y=landHeight(h.x,h.z); for(let x=h.box.x0-5;x<=h.box.x1+5;x+=1) for(let z=h.box.z0-5;z<=h.box.z1+5;z+=1) worst=Math.max(worst,Math.abs(landHeight(x,z)-y)); if(worst>.6) { bad.push(h.name+" "+worst.toFixed(2)); worst=0; } }
  let step=0,where=""; for(let x=-190;x<190;x+=2.5) for(let z=-190;z<190;z+=2.5) { const d=Math.abs(landHeight(x,z)-landHeight(x+.05,z)); if(d>step) { step=d; where=x+","+z; } } expect(!bad.length && step<.08,"uneven: "+bad.join()+" step "+step.toFixed(2)+" at "+where);
});

// ---------- Added in 0.24: settlement technologies ----------

test("The settlement technologies come one after another, and an old save that knew Settling knows them all",()=>{
  for (const k of ["Settling","Expansion","Renovation","Portable","Relocation"]) expect(TECHS[k].branch==="Settlement",k); expect(BRANCHES.includes("Settlement"),"branch");
  game.learned=new Set(["Survival","Construction","Carpentry","Settling"]); const h=HOUSES.find(h=>h.name==="Blue house"); game.zombies=[]; stockUp(game.slots); game.slots=[...game.slots,...emptySlots(80)]; receive({mallet:1,plank:300,nails:300,sheet:40,stone:90,rope:9}); game.homes={}; Object.assign(game.hero,{x:h.x,z:h.z});
  expect(!whyNotClaim(h) && claimHouse(h),"claim: "+whyNotClaim(h)); expect(/property expansion/.test(whyNotMoreLand(h.name)),"land"); expect(whyNot("radioPost",h.ox/2-2,h.oz/2+1)==="Not learned yet","radio");
  const lot=partAt(h,h.ox-2,h.oz+4); expect(/property expansion/.test(partOptions(lot)[0].no),"rooms: "+partOptions(lot)[0].no); const metal=HOUSES[0]&&[...floorOf(h,0).edges].find(([k,e])=>e.outer&&e.type==="wall")[0], [i,j,s]=metal.split(","), [a,b]=SIDE_WAY[s], q=partAt(h,h.ox+i*2+a,h.oz+j*2+b); expect(/advanced renovation/.test(partOptions(q).find(o=>o.id==="wall:metal").no) && !/Learn/.test(partOptions(q).find(o=>o.id==="wall:plank").no),"walls");
  game.learned.add("Portable"); const post={kind:"radioPost",cx:-27,cz:-40,hp:9,maxHp:9}; game.radio.fixed=true; expect(/settlement relocation/.test(whyNotMove(post)),"moving: "+whyNotMove(post));
  const asOld=g=>packGame(g).replace(/"version":\d+/,'"version":8'); const old={...game,learned:new Set(["Settling","Carpentry"])}; const up=unpackGame(asOld(old)); expect(up.learned.has("Relocation") && up.learned.has("Expansion"),"old save "+[...up.learned]); const none=unpackGame(asOld({...game,learned:new Set(["Survival"])})); expect(!none.learned.has("Relocation"),"given for nothing");
});

// ---------- Added in 0.22: property of your own ----------

const ownNothing=()=>{ game.homes={}; };
test("Every building has facts, land of its own and a region, and no land reaches into another building",()=>{
  ownNothing();
  for(const h of HOUSES) { const a=aboutHouse(h), l=a.land; expect(PROTECTED.has(h.plan.kind) || a.region.type && a.region.good && a.kind!=="Building" && a.rooms.length && a.condition>35 && a.condition<95,h.name+" facts "+JSON.stringify([a.kind,a.region.name,a.rooms,a.condition]));
    expect(l.x0<=h.ox-1 && l.x1>=h.ox+h.wide*2-1 && l.z0<=h.oz-1 && l.z1>=h.oz+h.deep*2-1,h.name+" is bigger than its land"); if(!PROTECTED.has(h.plan.kind)) expect(a.size>=(baseKind(h.plan.kind)==="townhouse"?200:300),h.name+" has too little land: "+a.size);
    for(const o of HOUSES) if(o!==h) expect(l.x1<=o.ox-1 || l.x0>=o.ox+o.wide*2-1 || l.z1<=o.oz-1 || l.z0>=o.oz+o.deep*2-1,h.name+" reaches into "+o.name); }
  expect(landSize(landOf("Creek House",2))>landSize(landOf("Creek House",0)),"doesn't grow");
});
test("You build on your own land. Elsewhere only a camp, traps and palisades",()=>{
  ownNothing(); game.nodes.clear(); game.animals=[]; for(const t of Object.keys(TECHS)) game.learned.add(t); stockUp(game.slots); setStock("wood",300); setStock("plank",200);
  const at=(k,x,z)=>{ Object.assign(game.hero,{x:x*2+2.4,z:z*2}); return whyNot(k,x,z); };
  expect(!at("table",8,8) && !at("foundation",-10,12),"at home"); expect(at("table",-30,-42)==="Not your land" && at("plankWall",-30,-42)==="Not your land","anywhere: "+at("table",-30,-42)); for(const k of ["campfire","wall","spikes","locker"]) expect(at(k,-30,-42)!=="Not your land",k);
  expect(at("claimPost",8,8)==="Already your land" && at("claimPost",22,-80)==="Nobody can settle here","posts: "+at("claimPost",22,-80));
  Object.assign(game.hero,{x:-57,z:-84}); if(!pieceAt(-30,-42)) expect(placePiece("claimPost",-30,-42),"post: "+whyNot("claimPost",-30,-42)); expect(!at("table",-27,-40) && homeName(ownLandAt(-54,-80))==="Camp 1","your own camp");
  game=unpackGame(packGame(game)); game.nodes.clear(); expect(!at("table",-27,-40) && at("table",-10,-42)==="Not your land","saved"); expect(removePiece(-30,-42) && at("table",-27,-40)==="Not your land","given up");
});
test("A 0.21 save keeps its claimed buildings, and what stands outside gets land of its own",()=>{
  ownNothing(); const old={...game,version:7,claimed:["Grocer","Nowhere"]}; delete old.homes; for(const [cx,cz] of [[-30,-42],[-31,-42],[60,-20]]) old.pieces.set(cx+","+cz,{kind:"table",cx,cz,x:cx*2,z:cz*2,angle:0,wait:0,rotation:0,hp:60,maxHp:60});
  game=makeWhole(unpackGame.length?old:old); expect(game.homes.Grocer && !game.homes.Nowhere && !("claimed" in game),"claims "+JSON.stringify(game.homes)); expect(ownLandAt(-60,-84)!==null && ownLandAt(-62,-84)!==null && ownLandAt(120,-40)!==null,"land"); expect(Object.keys(game.homes).length===3,"camps: "+Object.keys(game.homes)); expect(game.pieces.size>=3,"pieces");
});

// ---------- Added in 0.21: rooms, doors and line of sight ----------

test("You slide into a doorway when you walk at it a little off, in every building and at home",()=>{
  let bad=[]; const walk=(x,z,a,b,n=100)=>{ Object.assign(game.hero,{x,z,stamina:100}); for(let i=0;i<n;i++) updateGame(1/60,{moveX:a,moveZ:b,aimX:x+a*9,aimZ:z+b*9}); };
  game.animals=[]; game.doorOpen=true; walk(.7,5,0,-1); expect(homeInterior(game.hero.x,game.hero.z),"home: "+game.hero.x+","+game.hero.z);
  for(const house of HOUSES) { const d=house.plan.doors.find(d=>d.type==="main"), [a,b]=SIDE_WAY[d.side]; game.zombies=[]; game.openDoors.add(doorKey(house,d.n)); game.nodes.clear(); growLand(house.x,house.z);
    walk(house.ox+d.x+a*1.6+b*.6,house.oz+d.z+b*1.6+a*.6,-a,-b,70); if(siteInside(game.hero.x,game.hero.z)!==house) bad.push(house.name); }
  expect(!bad.length,"not in: "+bad.join());
});
test("Every room has a name and a door that fits, and every door has a model name",()=>{
  for(const house of HOUSES) for(const floor of house.plan.floors) { floor.plan.rooms.forEach((row,j)=>[...row].forEach((c,i)=>{ if(c!==" ") { const t=roomTypes(house.plan.kind,floor.level-house.plan.low); expect(ROOMS[t[c]],house.kind+" "+floor.level+" room "+c); } }));
    for(const d of house.plan.doors) if(!d.outer) expect(doorStyle(house,d)!=="plain" || /hall|stairs/i.test(roomAt(house,d.level,(d.x-SIDE_WAY[d.side][0])/2,(d.z-SIDE_WAY[d.side][1])/2).name),house.kind+" plain door"); }
});

test("They beat on the door only when they know you are there, and it takes them a while",()=>{
  const house=HOUSES.find(h=>h.name==="Blue house"), d=house.plan.doors.find(d=>d.type==="main"), [a,b]=SIDE_WAY[d.side]; game.animals=[]; game.nodes.clear(); game.openDoors.clear(); game.elapsed=5; roomFor=()=>null;
  const heard=[], old=happened; happened=(t,...r)=>{ heard.push(t); old(t,...r); };
  try {
    const put=more=>{ game.zombies=[]; heard.length=0; game.openDoors.clear(); game.poundings.clear(); const z=addZombie("walker",house.ox+d.x+a*1.2,house.oz+d.z+b*1.2,{rising:0,roam:true,originX:house.ox+d.x+a*3,originZ:house.oz+d.z+b*3,idle:9,...more}); Object.assign(game.hero,{x:house.ox+d.x-a*2,z:house.oz+d.z-b*2,hp:100}); return z; };
    const quiet={...still,sneak:true}; put({}); for(let i=0;i<360;i++) updateGame(1/60,quiet); expect(!heard.includes("pound"),"it doesn't know, but beats on the door");
    put({after:4}); run(6); const blows=heard.filter(t=>t==="pound").length; expect(blows>=4 && blows<=7,"blows: "+blows); expect(!doorOpenAt(house,d.n),"open too soon"); run(7); expect(heard.includes("doorbreak") && doorOpenAt(house,d.n),"it never gives way: "+heard.filter(t=>t==="pound").length);
    put({after:4}); Object.assign(game.hero,{x:house.ox+2,z:house.oz}); for(let i=0;i<900;i++) updateGame(1/60,quiet); expect(!heard.includes("doorbreak"),"it never loses interest");
  } finally { happened=old; }
});

test("Everything you find is good for something you build, or for a tool, a gun, a meal, a wound or a car",()=>{
  const built=new Set(Object.values(SETTINGS.pieces).filter(s=>s.cat).flatMap(s=>Object.keys(s.cost))), all=new Set(Object.values(PLACE_LOOT).flatMap(l=>Object.keys(l)));
  const idle=[...all].filter(k=>["Parts","Materials","Supplies"].includes(ITEMS[k].kind) && !built.has(k) && !ITEMS[k].life && !GUNS.some(g=>ITEMS[g].gun.ammo===k || ITEMS[g].fix===k || k in RECIPES[g].needs || k in RECIPES[ITEMS[g].gun.ammo].needs) && !["arrow","feed","manual"].includes(k) && !forCars(k)); expect(!idle.length,"no use in building: "+idle);
  for(const k of all) expect(usesOf(k).length || ITEMS[k].eat || ITEMS[k].heal || ITEMS[k].cures || ITEMS[k].effect || ITEMS[k].kind==="Tools" || ITEMS[k].kind==="Clothing" || ["arrow","feed","seed"].includes(k) || GUNS.includes(k),k+" has no use at all");
});
test("Finished rooms help: kitchen, bathroom, bedroom, living room, office and workshop",()=>{
  game.nodes.clear(); game.animals=[]; stockUp(game.slots); setStock("wood",300); setStock("plank",200); setStock("circuit",9); setStock("block",40); setStock("hide",20); setStock("seed",9); setStock("glue",9); setStock("fiber",40); setStock("gears",3);
  for(const [n,[key,set]] of Object.entries(ROOM_SETS).entries()) { Object.assign(game.hero,{x:20+n*20,z:40}); expect(!hasRoom(key),key+" too early"); set.needs.forEach((kind,i)=>{ Object.assign(game.hero,{x:20+n*20+i*2,z:43}); if(!anyBuilt(kind) || key!=="x") expect(placePiece(kind,10+n*10+i,20),kind+": "+whyNot(kind,10+n*10+i,20)); }); expect(hasRoom(key),key+" isn't finished"); expect(set.gives && roomParts(key).every(p=>p[1]),key); }
  Object.assign(game.hero,{x:20,z:43,hunger:20}); game.slots[0]=newStack("food",3); game.selected=0; consume(0); expect(Math.abs(game.hero.hunger-20-ITEMS.food.eat*1.5)<.01,"kitchen: "+game.hero.hunger); expect(restInBed() && game.hero.rested===RESTED,"bed");
  receive({mallet:1}); Object.assign(game.hero,{x:-20,z:43}); expect(placePiece("grinder",-10,20),"grindstone: "+whyNot("grinder",-10,20)); const blunt=newStack("bat"); blunt.life=5; game.slots[0]=blunt; game.hero.z=41.5; run(5); expect(blunt.life>10,"still blunt: "+blunt.life);
  const far=[...game.pieces.values()].find(p=>p.kind==="fridge"); forget(far); game.builds++; expect(!hasRoom("kitchen"),"still a kitchen"); game=unpackGame(packGame(game)); expect(hasRoom("office") && anyBuilt("closet"),"saved");
  for(const [kind,s] of Object.entries(SETTINGS.pieces)) if(s.foot?.[2]) { const p={kind,x:0,z:0,rotation:0}; expect(touches(p,0,-s.foot[2],.3) && !touches(p,0,.9,.3),kind+" stands in the wrong place"); p.rotation=Math.PI/2; expect(touches(p,-s.foot[2],0,.3),kind+" turned"); }
});

// ---------- Added in 0.20: a headquarters that moves, and buildings you claim ----------

function settle(x,z) {                   // everything learned, a repaired radio, and a station at this square
  game.nodes.clear(); game.animals=[]; stockUp(game.slots); game.radio.fixed=true; for (const t of Object.keys(TECHS)) game.learned.add(t); setStock("circuit",9); setStock("plank",200); setStock("wood",200);
  Object.assign(game.hero,{x:x*2+2.2,z:z*2}); expect(placePiece("radioPost",x,z),"station: "+whyNot("radioPost",x,z)); return pieceAt(x,z);
}
test("A radio station becomes your headquarters, and the horde goes there",()=>{
  const post=settle(-40,30); expect(HOME.x===0 && HOME.z===3 && baseName()==="cabin","before"); expect(moveBase(post) && !moveBase(post) && HOME.x===-80 && HOME.z===60 && walkHome()<3,"moved");
  expect(!removePiece(-40,30) && atRadio(),"taken down while you live there"); game=unpackGame(packGame(game)); expect(game.base==="-40,30" && basePost()?.kind==="radioPost","saved"); game.nodes.clear();
  for (let i=0;i<30;i++) spawnZombie("walker"); expect(game.zombies.every(z=>{ const far=Math.max(Math.abs(z.x+80),Math.abs(z.z-60)); return far>=26 && far<100; }),"the horde comes from around the new base");
  game.zombies=game.zombies.slice(0,6); Object.assign(game.hero,{x:0,z:9}); const house=game.houseHp, hp=basePost().hp; game.phase="night"; game.day=3; run(26); expect(basePost().hp<hp && game.houseHp===house,"they beat on the station: "+basePost().hp+" "+game.zombies.map(z=>[z.x|0,z.z|0]).join(" "));
  basePost().hp=.5; run(3); expect(game.phase==="lost","lost"); recover(); expect(game.phase==="day" && basePost() && basePost().hp>100 && fromBase(game.hero.x,game.hero.z)<5 && !walkBlocked(game.hero.x,game.hero.z,.5),"back at the new base");
  game.day=4; Object.assign(game.hero,{x:0,z:0}); expect(moveBase(null) && HOME.x===0 && pieceAt(-40,30),"back to the cabin");
});
test("Respawning at a moved headquarters finds a free spot even if the usual eight are blocked",()=>{
  const post=settle(-30,-42);
  expect(moveBase(post),"could not move headquarters");
  for(const [a,b] of [[0,2],[0,-4],[2,0],[-2,0],[0,1],[1,0],[0,-1],[-1,0]]) {
    const cx=post.cx+a,cz=post.cz+b;
    Object.assign(game.hero,{x:cx*2+2.2,z:cz*2});
    expect(placePiece("wall",cx,cz),"could not block respawn candidate: "+whyNot("wall",cx,cz));
  }
  Object.assign(game.hero,{x:0,z:30});
  hurtHero(9999,"walker");
  game=unpackGame(packGame());
  growLand();
  expect(respawn(),"could not respawn");
  expect(fromBase(game.hero.x,game.hero.z)<14 && !walkBlocked(game.hero.x,game.hero.z,.5),"respawned at the death location or in a wall");
});
test("You claim a cleared building, furnish it, and live there",()=>{
  settle(-40,30); const house=HOUSES.find(h=>h.kind==="grocer"), spot=(i,j)=>[house.ox/2+i,house.oz/2+j]; Object.assign(game.hero,{x:house.ox+4,z:house.oz+8}); growLand(); game.nodes.clear();
  expect(whyNot("locker",...spot(0,5))==="Claim this building first","before: "+whyNot("locker",...spot(0,5))); const z=addZombie("walker",house.ox+10,house.oz+8,{rising:0,roam:true,originX:0,originZ:0,idle:9}); expect(/floor/.test(whyNotClaim(house)) && !claimHouse(house),"with one inside"); z.hp=0; game.zombies=[];
  expect(claimHouse(house) && claimed(house) && !claimHouse(house),"claim: "+whyNotClaim(house)); expect(whyNot("locker",...spot(3,5))==="Keep the doorway free" && whyNot("locker",...spot(0,3))==="Furniture in the way" && whyNot("wall",...spot(1,4))==="Not indoors",[whyNot("locker",...spot(3,5)),whyNot("locker",...spot(0,3)),whyNot("wall",...spot(1,4))].join());
  Object.assign(game.hero,{x:house.ox+14,z:house.oz+4}); const free=house.plan.floors[0].squares.map(([i,j])=>spot(i,j)).find(s=>{ Object.assign(game.hero,{x:s[0]*2+(s[0]*2>house.x?-2:2),z:s[1]*2}); return !whyNot("radioPost",...s); }); expect(free && placePiece("radioPost",...free),"station inside: "+free); const post=pieceAt(...free); expect(moveBase(post) && baseHouse()===house && baseName()==="grocer","headquarters");
  Object.assign(game.hero,{x:0,z:0}); game.phase="night"; game.day=3; for (let i=0;i<8;i++) spawnZombie("walker"); const hp=post.hp; run(75); expect(post.hp<hp,"they never got in: "+game.zombies.map(z=>[Math.round(z.x-house.ox),Math.round(z.z-house.oz)]).join(" "));
  for (let i=0;i<40;i++) { const r=roomFor("town"); expect(!r || siteInside(r.x,r.z)!==house,"somebody moved in"); }
});

// ---------- Added in 0.19.1: solid furniture, rooms, walking and sneaking ----------

test("You walk, run or sneak, and the infected notice each differently",()=>{
  game.nodes=new Map(); game.animals=[]; const go=more=>{ Object.assign(game.hero,{x:0,z:14,stamina:100}); run(1,{...still,moveZ:1,...more}); return game.hero.z-14; };
  const walk=go({}), fast=go({sprint:true}), slow=go({sneak:true}); expect(walk>3 && walk<4.5 && fast>walk*1.8 && slow<walk*.6,[walk,fast,slow].join()); expect(!go({sneak:true,sprint:true})<fast-.1 && !game.hero.sneaking,"running wins");
  const seenAt=(far,more)=>{ game.zombies=[]; const z=addZombie("walker",0,14+far,{rising:0,roam:true,originX:0,originZ:14+far,idle:9}); Object.assign(game.hero,{x:0,z:14,stamina:100}); run(.1,{...still,...more}); return z.after>0; };
  expect(seenAt(7,{}) && !seenAt(7,{sneak:true}) && seenAt(2.5,{sneak:true}) && !seenAt(11,{}) && seenAt(11,{sprint:true,moveZ:1}),"notice");
});
test("The first blow from hiding counts three times",()=>{
  game.nodes=new Map(); game.animals=[]; const blow=more=>{ game.zombies=[]; Object.assign(game.hero,{x:0,z:14,stamina:100,attack:null,wait:0}); const z=addZombie("big",0,15.6,{rising:0,roam:true,originX:0,originZ:15.6,idle:9,after:more.seen?5:0}); game.hero.sneaking=!!more.sneak; game.hero.angle=0; const hp=z.hp; landBlow(); return hp-z.hp; };
  const plain=blow({}); expect(Math.abs(blow({sneak:true})-plain*3)<.01 && blow({sneak:true,seen:true})===plain,"ambush");
});
test("Bed, tables and trunk are solid, and nobody is stuck in them",()=>{
  for (const [x,z] of [[-1.7,-5],[1.8,-6],[1.8,-4.3],[-2.2,.5]]) { expect(walkBlocked(x,z,.5),"through the furniture at "+x+","+z); Object.assign(game.hero,{x,z}); const text=packGame(); game=unpackGame(text); growLand(); run(.1); expect(!walkBlocked(game.hero.x,game.hero.z,.5) && homeInterior(game.hero.x,game.hero.z),"stuck at "+x+","+z); }
  const free=(x,z)=>!walkBlocked(x,z,.5); expect(free(0,0) && free(.1,-3) && free(.2,-5) && free(-1.2,-.6),"no way through the cabin");
  Object.assign(game.hero,{x:.35,z:-5}); expect(homeAction()?.kind==="locker","trunk"); Object.assign(game.hero,{x:-.3,z:-5}); expect(homeAction()?.kind==="bed","bed"); Object.assign(game.hero,{x:1.2,z:-.4}); expect(!walkBlocked(1.2,-.4,.5) && homeAction()?.kind==="radio","radio out of reach");
  Object.assign(game.hero,{x:-1.3,z:.5}); expect(!walkBlocked(-1.3,.5,.5) && Math.hypot(-1.3-SETTINGS.table[0],.5-SETTINGS.table[1])<1.5,"the axe is out of reach");
});

test("Inside you see only your room, and the next one when its door is open",()=>{
  const house=HOUSES.find(h=>h.kind==="familyhouse"), plan=house.plan; game.openDoors.clear();
  const inner=plan.doors.find(d=>!d.outer && !d.level), [a,b]=SIDE_WAY[inner.side], here=[house.ox+inner.x-a,house.oz+inner.z-b], there=[house.ox+inner.x+a,house.oz+inner.z+b];
  Object.assign(game.hero,{x:here[0],z:here[1]}); expect(inView(...here) && !inView(...there),"through a closed door"); const few=seenIn(house).size;
  const z=addZombie("walker",...there,{rising:0,roam:true,originX:there[0],originZ:there[1],idle:9}); expect(!inView(z.x,z.z),"the one in the kitchen shows");
  useSiteDoor(doorsNear(...here,2).find(d=>d.door===inner)); expect(inView(z.x,z.z) && seenIn(house).size>few,"the open door shows nothing");
  useSiteDoor(doorsNear(...here,2).find(d=>d.door===inner)); expect(!inView(z.x,z.z),"closed again");
  Object.assign(game.hero,{x:house.x,z:house.z+house.deep+6}); expect(!inView(...here),"from outside through closed doors");
  const main=plan.doors.find(d=>d.type==="main"), [c,e]=SIDE_WAY[main.side], step=[house.ox+main.x-c,house.oz+main.z-e]; game.openDoors.add(doorKey(house,main.n)); Object.assign(game.hero,{x:house.ox+main.x+c*2,z:house.oz+main.z+e*2}); expect(inView(...step),"from the street through an open door");
});
test("In a bunker walls and shut blast doors block your view too",()=>{
  enterBunker("nine"); const b=BUNKERS.nine, s=bunkerState("nine"), at=(i,j)=>{ const [x,z]=spotOf(b,i,j); return {x,z}; }, seen=(i,j)=>inView(...spotOf(b,i,j));
  Object.assign(game.hero,at(9,19)); s.power=false;
  expect(seen(9,21) && seen(7,18),"not even your own room"); expect(!seen(9,15),"through the shut door"); expect(!seen(1,18),"through the wall of the bunks");
  s.power=true; expect(seen(9,15),"the open door shows nothing"); expect(!seen(9,5),"through the lower door"); s.lower=true; expect(seen(9,5),"the hall stays hidden");
});
test("You need a straight line to see something: an open door shows a slice of the next room",()=>{
  let slices=0; for (const house of HOUSES) for (const d of house.plan.doors) { if (d.outer || d.level) continue; const [a,b]=SIDE_WAY[d.side]; game.openDoors.clear(); game.openDoors.add(doorKey(house,d.n));
    const room=side=>floorOf(house,0).room((d.x+a*side)/2,(d.z+b*side)/2), count=()=>[...seenIn(house)].filter(c=>floorOf(house,0).room(...c.split(",").map(Number))===room(1)).length;
    Object.assign(game.hero,{x:house.ox+d.x-a,z:house.oz+d.z-b}); const all=floorOf(house,0).squares.filter(s=>s[2]===room(1)).length, near=count(); expect(near>0,house.name+": nothing through the door"); if (near<all) slices++;
    Object.assign(game.hero,{x:house.ox+d.x+a*.7,z:house.oz+d.z+b*.7}); expect(count()>=near,house.name+": less from inside the room"); }
  expect(slices>8,"only "+slices+" slices");
  // Your own square room shows whole.
  const shop=HOUSES.find(h=>h.kind==="grocer"); game.openDoors.clear(); Object.assign(game.hero,{x:shop.ox+8,z:shop.oz+7}); expect([...seenIn(shop)].length===32,"the shop: "+seenIn(shop).size);
});

if(!inBrowser) test("No two files use the same name for something",()=>{
  const fs=require("fs"), seen=new Map(), twice=[]; for (const f of fs.readdirSync(__dirname).filter(f=>f.endsWith(".js") && !/^(three|tests)/.test(f)))
    for (const [,name] of fs.readFileSync(__dirname+"/"+f,"utf8").matchAll(/^(?:async )?(?:function|const|let|class) +([A-Za-z_]\w*)/gm)) { if (seen.has(name)) twice.push(name+" in "+seen.get(name)+" and "+f); seen.set(name,f); }
  expect(!twice.length,twice.join(", "));      // the later one wins without a word: that is how the doors of all buildings went missing in 0.13
});

// ---------- Added in 0.19: control after the first horde, teams, carriers and scouts ----------

const friend=(modules=[],more={})=>{ const c={...newSubject("walker",5,100),modules:["link",...modules],x:game.hero.x+2,z:game.hero.z,angle:0,wait:0,scan:0,path:[],order:"Hold",anchor:{x:game.hero.x+2,z:game.hero.z},...more}; game.crew.push(c); return c; };
test("Companions keep out of each other's way and stand still when you do", () => {
  game.nodes=new Map(); game.animals=[]; Object.assign(game.hero,{x:0,z:30}); game.crew=[];
  for (let i=0;i<5;i++) friend([],{order:"Follow",special:true,x:game.hero.x,z:game.hero.z+3});
  if (game.crew.length<5) return expect(false,"five friends");
  for (let i=0;i<600;i++) { game.zombies=[]; updateCrew(1/60); }
  const near=Math.min(...game.crew.flatMap((a,i)=>game.crew.slice(0,i).map(b=>gap(a,b))));
  expect(near>.6,"they stand apart, "+near.toFixed(2)+" m"); expect(game.crew.every(c=>gap(c,game.hero)>.8 && gap(c,game.hero)<4.5),"around you");
  const at=game.crew.map(c=>c.x+c.z); for (let i=0;i<120;i++) { game.zombies=[]; updateCrew(1/60); }
  expect(game.crew.every((c,i)=>Math.abs(c.x+c.z-at[i])<.08),"and they stand still");
});
test("Surviving the first horde brings the signal, and no amplifier is needed",()=>{
  newGame(5); game.radio.fixed=true; listen(); expect(waitingSignal()===null || waitingSignal()?.id!=="echo12","too early");
  game.day=hordeEvery(); expect(waitingSignal()?.id!=="echo12","before the horde"); game.day=hordeEvery()+1;
  expect(waitingSignal().id==="echo12" && listen().id==="echo12" && !game.radio.amp && leads().some(l=>l.id==="echo12"),"after the horde");
  game.wardenDown=true; expect(takeFind("neural"),"blueprint"); Object.assign(game.hero,{x:0,z:0}); expect(decodePlans() && game.decoded,"decode");
  expect(waitingSignal()?.id!=="nine","Site Nine needs the amplifier"); friend(); game.radio.amp=true; game.found.add("hens"); while(waitingSignal() && waitingSignal().id!=="nine") listen(); expect(waitingSignal()?.id==="nine","then Site Nine");
});
test("You lead one companion at first, and more with each step of research",()=>{
  expect(crewLimit()===0,"without control"); const seen=[]; for(const t of ["Control","Command","Augment","Teams"]) { game.learned.add(t); seen.push(crewLimit()); }
  expect(seen.join()==="1,2,3,5",seen.join()); for(const t of Object.keys(LEAD)) expect(TECHS[t],t);
  game.learned.delete("Teams"); game.learned.delete("Augment"); game.learned.delete("Command"); friend(); expect(crewFull(),"one is enough"); game.crew[0].special=true; expect(!crewFull(),"special ones are extra");
});
test("A carrier feeds a machine and brings back what it made",()=>{
  Object.assign(game.hero,{x:0,z:12}); game.nodes.clear(); for(const t of ["Machines","Analysis","Command"]) game.learned.add(t); carryStock(); receive({wood:200,scrap:90,stone:90,block:40});
  expect(placePiece("sawmill",4,8) && placePiece("partsBin",-3,8),"build: "+whyNot("sawmill",4,8)); const mill=pieceAt(4,8), bin=pieceAt(-3,8), key=p=>p.cx+","+p.cz; bin.slots[0]={key:"wood",n:60};
  const c=friend(["hauler"]); expect(!issueOrder(friend([]),"Haul",key(mill),key(bin)),"without a harness"); expect(issueOrder(c,"Haul",key(mill),key(bin)) && c.role==="Carrier","order");
  run(90); expect(countBox(bin.slots,"plank")>=10 && countBox(bin.slots,"wood")<30,"planks "+countBox(bin.slots,"plank")+" wood "+countBox(bin.slots,"wood")+" "+c.task);
  const total=()=>countBox(bin.slots,"wood")+countBox(mill.slots,"wood")+(c.cargo.wood||0)+2*(countBox(bin.slots,"plank")+countBox(mill.slots,"plank")+(c.cargo.plank||0)); expect(Math.abs(total()-60)<=2,"goods lost: "+total());
  game=unpackGame(packGame(game)); const again=game.crew[0]; expect(again.job.target===key(mill),"saved"); run(5); game.pieces.delete(key(mill)); run(2); expect(/new place/.test(again.task),again.task); expect(orderAll("Hold")===1 && again.order==="Haul" && issueOrder(again,"Hold") && !again.job,"stop");
});
test("A carrier moves goods from one store to another and stops when it is full",()=>{
  Object.assign(game.hero,{x:0,z:12}); game.nodes.clear(); game.learned.add("Analysis"); carryStock(); receive({wood:90,scrap:20}); placePiece("partsBin",-3,8); placePiece("shelf",4,8);
  const bin=pieceAt(-3,8), shelf=pieceAt(4,8); bin.slots[0]={key:"nails",n:50}; shelf.slots=shelf.slots.map((s,i)=>i?newStack("axe"):null); const c=friend(["hauler"]); issueOrder(c,"Haul","4,8","-3,8"); run(40);
  expect(countBox(shelf.slots,"nails")===50 && !loadOf(c),"moved "+countBox(shelf.slots,"nails")); bin.slots[1]={key:"glue",n:9}; run(10); expect(countBox(bin.slots,"glue")===9,"took what has no room");
});
test("A scout is gone for a while, fills in the map, brings news, and hears you call",()=>{
  newGame(9); game.animals=[]; Object.assign(game.hero,{x:0,z:9}); const c=friend(["scout"]), before=game.seen.size;
  expect(!issueOrder(friend([]),"Scout"),"without the set"); expect(issueOrder(c,"Scout") && c.away,"go"); const away={...c.away}; run(1); expect(c.away && gap(c,game.hero)<9,"where it left from");
  game=unpackGame(packGame(game)); const d=game.crew[0]; expect(d.away.left>20,"saved"); d.away.left=.05; run(.2);
  expect(!d.away && d.order==="Hold" && d.news && game.seen.size>before+5 && seenAt(away.x,away.z) && d.condition===88,"news: "+d.news+" "+d.condition);
  issueOrder(d,"Scout"); expect(d.away.x!==away.x || d.away.z!==away.z,"the same place again"); issueOrder(d,"Follow"); expect(d.away.left<=SCOUT.back,"doesn't hear"); run(SCOUT.back+.2); expect(!d.away && d.order==="Follow","comes back to you");
  d.condition=10; expect(!issueOrder(d,"Scout"),"too worn");
});
test("A carrier brings goods from one of your places to another, and nothing gets lost",()=>{
  newGame(9); game.animals=[]; game.nodes.clear(); for (const t of ["Analysis","Settling"]) game.learned.add(t); receive({wood:90,nails:20,scrap:20,plank:20});
  const far=[60,52]; game.homes["post:60,52"]={x:120,z:104,name:"Camp 1",day:1,reach:0};
  Object.assign(game.hero,{x:120,z:112}); growLand(); for (let i=-4;i<=4;i++) for (let j=-4;j<=4;j++) game.nodes.delete((far[0]+i)+","+(far[1]+j)); expect(placePiece("shelf",far[0]+1,far[1]+1),"shelf: "+whyNot("shelf",far[0]+1,far[1]+1));
  const shelf=pieceAt(far[0]+1,far[1]+1), chest=game.chest.slots; chest.fill(null); chest[0]={key:"wood",n:70}; chest[1]={key:"nails",n:15}; Object.assign(game.hero,{x:0,z:9}); growLand();
  const c=friend(["hauler"]), total=()=>countIn(chest,"wood")+countIn(shelf.slots,"wood")+(c.away?.load||[]).reduce((n,s)=>n+(s.key==="wood"?s.n:0),0);
  expect(!sendGoods(c,"","post:60,52","wood"),"without the technology"); game.learned.add("Logistics"); expect(!sendGoods(friend([]),"","post:60,52"),"without the harness"); expect(!sendGoods(c,"",""),"to the same place");
  expect(sendGoods(c,"","post:60,52","wood") && c.away.road,"go: "+whyNotSend(c,"","post:60,52")); for (let i=0;i<8;i++) { run(5); expect(total()===70,"lost some: "+total()); }
  game=unpackGame(packGame(game)); const d=game.crew.find(q=>q.away), box=pieceAt(far[0]+1,far[1]+1); expect(d.away.road && d.away.to==="post:60,52","saved");
  for (let i=0;i<40 && d.away;i++) run(5); expect(!d.away && countIn(box.slots,"wood")===70 && countIn(box.slots,"nails")===0 && countIn(game.chest.slots,"nails")===15,"brought "+countIn(box.slots,"wood")+", "+d.news); expect(d.order==="Hold" && gap(d,game.hero)<12,"back where you sent it");
  expect(sendGoods(d,"post:60,52","") && issueOrder(d,"Follow"),"call back"); run(8); expect(!d.away && d.order==="Follow" && countIn(box.slots,"wood")===70,"comes back empty");
});
test("A carrier returns its load safely if its source camp is given up mid-trip",()=>{
  game.homes={}; game.animals=[]; game.nodes.clear();
  for(const t of Object.keys(TECHS)) game.learned.add(t);
  stockUp(game.slots); receive({plank:100,nails:100,wood:100,cloth:8,rope:8,mallet:1});
  Object.assign(game.hero,{x:-57,z:-84});
  expect(placePiece("claimPost",-30,-42),"post: "+whyNot("claimPost",-30,-42));
  const id="post:-30,-42";
  Object.assign(game.hero,{x:-57,z:-80});
  expect(placePiece("shelf",-27,-40),"shelf: "+whyNot("shelf",-27,-40));
  const shelf=pieceAt(-27,-40); shelf.slots[0]=newStack("wood",10);
  const c=friend(["hauler"]);
  expect(sendGoods(c,id,"","wood"),"could not send carrier");
  roadStep(c,c.away.left+.01);
  expect(c.away.leg==="bring" && units(c.away.load)===10 && !countIn(shelf.slots,"wood"),"cargo not picked up");
  expect(removePiece(-30,-42) && !isPlace(id),"camp not given up");
  game=unpackGame(packGame());
  const back=game.crew[0];
  const before=game.drops.reduce((n,d)=>n+countIn(d.slots,"wood"),0);
  roadStep(back,back.away.left+.01);
  expect(!back.away && back.order==="Hold","carrier did not return");
  expect(game.drops.reduce((n,d)=>n+countIn(d.slots,"wood"),0)===before+10,"carried goods disappeared");
});
test("Teams take orders on their own, and a tool arm works faster",()=>{
  const a=friend(), b=friend(), c=friend(["grip"]); a.team=1; b.team=2; expect(orderAll("Follow",1)===1 && a.order==="Follow" && b.order==="Hold","team 1"); expect(orderAll("Follow")===3,"everyone"); expect(workTime(c)<workTime(a),"tool arm");
});

// ---------- Added in 0.18: everyday supplies and tools ----------

const SMALL=Object.keys(ITEMS).filter(k=>["Parts","Materials","Supplies","Research","Medical"].includes(ITEMS[k].kind) || ITEMS[k].job);
test("Every supply and tool is good for something, and can be found or made",()=>{
  const made=new Set(Object.keys(RECIPES).map(madeBy)), alone={arrow:1,kit:1,patch:1,bandage:1,seed:1,feed:1,fertilizer:1,sprinkler:1,box:1,phaseCore:1};
  for(const key of SMALL) {
    expect(usesOf(key).length || alone[key] || ITEMS[key].cures || ITEMS[key].effect,key+" is useless");
    expect(made.has(key) || whereIs(key) || SETTINGS.yields.tree[key] || Object.values(SETTINGS.yields).some(y=>y[key]) || Object.values(SETTINGS.finds).some(y=>y[key]) || Object.values(SETTINGS.pieces).some(p=>p.makes?.some(m=>m.gives[key])) || ["hide","phaseCore"].includes(key),key+" can't be had");
  }
  for(const list of [RECIPES,SETTINGS.pieces,TECHS,HOUSE_LEVELS]) for(const [name,r] of Object.entries(list)) for(const key of [...Object.keys(r.needs&&!Array.isArray(r.needs)?r.needs:{}),...Object.keys(r.cost||{}),...(r.tools||[])]) expect(ITEMS[key],name+" needs unknown "+key);
  for(const [place,list] of Object.entries(PLACE_LOOT)) { expect(PLACE_WORDS[place],place); for(const key in list) expect(ITEMS[key],place+" has unknown "+key); }
});
test("Nobody gets stuck: all tools and small parts for the first days can be made from what grows and lies outside",()=>{
  const have=new Set(["wood","stone","scrap","ore","fiber","seed","berry","mushroom","meat","hide","food"]), open=new Set();
  for(let i=0;i<9;i++) for(const [key,r] of Object.entries(RECIPES)) if(!r.tech && Object.keys(r.needs).every(k=>have.has(k)) && (r.tools||[]).every(k=>have.has(k))) have.add(madeBy(key));
  for(const key of ["mallet","saw","driver","wrench","pliers","shovel","sewing","pot","toolbox","nails","bolts","sheet","tube","rope","cloth","bandage","glue"]) expect(have.has(key),key+" can't be made");
});
test("A tool is needed, isn't used up, and wears a little",()=>{
  game.chest.slots.length=18; receive({plank:20,nails:20,wood:60}); game.nodes.clear();
  expect(whyNot("drawers",4,4)==="Needs a hammer" && !placePiece("drawers",4,4),"built without a hammer");
  receive({mallet:1}); expect(placePiece("drawers",4,4) && pieceAt(4,4).slots.length===30,"with a hammer");
  const s=game.slots.find(s=>s?.key==="mallet"); expect(s.life===ITEMS.mallet.life-1,"wear");
  s.life=0; expect(whyNot("drawers",5,5)==="Needs a hammer","with a broken hammer");
  receive({toolbox:1}); expect(placePiece("drawers",5,5) && game.slots.find(s=>s?.key==="toolbox").life===ITEMS.toolbox.life-1,"with a toolbox");
  const wood=carried("wood"), plank=carried("plank"); expect(beginRecipe("plank2"),"saw"); run(1.1); expect(carried("plank")===plank+2 && carried("wood")===wood-3,"two planks from three wood");
});
const roomSpot=(h,name)=>{ for(const f of h.plan.floors) for(let j=0;j<h.deep;j++) for(let i=0;i<h.wide;i++) if(f.room(i,j) && roomAt(h,f.level,i,j).name===name) return {x:h.ox+i*2+f.level*PAGE,z:h.oz+j*2}; };
test("What you find fits the place and the container",()=>{
  const roll=(name,kind,room,times=250)=>{ const h=HOUSES.find(h=>h.name===name), all={}, at=roomSpot(h,room); for(let i=0;i<times;i++) for(const [k,n] of Object.entries(rollLoot({kind,...at}))) all[k]=(all[k]||0)+n; return all; };
  const shop=roll("Crossroads Hardware","crate","Shop"), home=roll("Blue house","cupboard","Kitchen"), ward=roll("Clinic","medbox","Ward"), works=roll("Workshop","crate","Garage");
  const washed=roll("Blue house","medbox","Bathroom"), slept=roll("Blue house","wardrobe","Bedroom"); expect(washed.cleaner>50 && !washed.food && slept.cloth>100 && !slept.cleaner,"rooms "+JSON.stringify([washed,slept]));
  expect(shop.nails>50 && shop.cable>10 && !shop.food,"hardware store "+JSON.stringify(shop)); expect(home.food>20 && !home.bearing && home.cloth,"home "+JSON.stringify(home));
  expect(ward.bandage>50 && Object.keys(ward).every(k=>BOXES.medbox.only.includes(k)),"clinic"); expect(works.bearing && works.sheet && !works.cloth,"workshop");
  expect(lootPlace({x:SITES[2][2],z:SITES[2][3]})==="camp" && lootPlace({x:PLACES.farm.x,z:PLACES.farm.z+6})!=="house","camp or farm: "+lootPlace({x:PLACES.farm.x,z:PLACES.farm.z+6}));
  game.rules={...game.rules,loot:2}; const more=Object.keys(roll("Workshop","crate","Garage",1)); game.rules={...game.rules,loot:0}; expect(more,"rolls");
});
test("Two worlds have different finds, and what doesn't fit lies at your feet",()=>{
  const first=seed=>{ newGame(seed); const h=HOUSES.find(h=>h.name==="Workshop"); return JSON.stringify([1,2,3,4,5].map(()=>rollLoot({kind:"cache",x:h.ox+.5,z:h.oz+.5}))); };
  expect(first(5)===first(5) && first(5)!==first(6),"dice");
  freshGame(); game.slots.fill(null); for(let i=0;i<game.slots.length;i++) game.slots[i]={key:"wood",n:999};
  const node={kind:"desk",cx:0,cz:2,x:0,z:4}; Object.assign(game.hero,{x:0,z:4}); game.nodes.set("0,2",node); game.rules={...game.rules,loot:2};
  expect(interact(node),"search"); run(1.1); expect(node.returnDay && game.drops.length===1 && game.drops[0].slots.length,"lost what didn't fit");
});
test("Fertilizer moves a crop ahead once, and fed hens lay twice as much",()=>{
  receive({fertilizer:3,feed:2}); placePiece("plot",0,3); interact(); const p=pieceAt(0,3); expect(p.planted && interact(p) && Math.abs(p.growth-BONUS.fertilizer)<.01 && !interact(p) && carried("fertilizer")===2,"fertilizer");
  const coop=[...game.pieces.values()].find(p=>p.kind==="coop"); game.found.add("hens"); Object.assign(game.hero,{x:coop.x+1.6,z:coop.z}); coop.eggs=0;
  expect(interact(coop) && coop.fed && carried("feed")===1 && !interact(coop),"feed"); game.day=2; game.elapsed=0; game.phase="day"; const eggs=()=>{ game.phase="night"; game.elapsed=1e6; run(.1); return coop.eggs; };
  expect(eggs()===6 && !coop.fed,"eggs "+coop.eggs);
});

// ---------- Added in 0.7 ----------

test("You start in the house with one axe on the table, and no weapon",()=>{
  newGame(5);
  expect(homeInterior(game.hero.x,game.hero.z) && !game.slots.some(Boolean),"hands not empty");
  expect(game.drops.length===1 && game.drops[0].slots[0].key==="axe" && game.gear.torso.key==="jacket","axe");
  expect(countIn(game.chest.slots,"food")===2 && !("blaster" in ITEMS) && !placePiece("turret",4,5),"trunk or turret");
  Object.assign(game.hero,{x:-1.4,z:.6});
  expect(localAction()===game.drops[0] && interact(localAction()) && carried("axe")===1,"take it");
});
test("Every difficulty starts with nothing but one axe, clothes and a little food",()=>{
  for(const difficulty of Object.keys(DIFFICULTIES)) {
    newGame(31,{difficulty});
    const all=[...game.slots,...Object.values(game.gear),...game.chest.slots,...game.drops.flatMap(d=>d.slots),...[...game.pieces.values()].flatMap(p=>p.slots||[])].filter(Boolean);
    const list=all.map(s=>s.key).sort().join();
    expect(list==="axe,food,jacket,patch,seed,wood",difficulty+" has "+list);
    expect(all.find(s=>s.key==="food").n<=2 && all.find(s=>s.key==="wood").n<=12 && !all.some(s=>ITEMS[s.key].kind==="Weapons"),"too much");
    expect(!game.learned.size && !game.crew.length && !game.found.size && !game.decoded && game.houseLevel===0,"something is unlocked");
    expect(game.day===1 && daysToHorde()===2 && homeInterior(game.hero.x,game.hero.z),"day, horde or place");
  }
});
if(!inBrowser) test("The menu can tell a world that began with every tool",()=>{
  newGame(5); expect(!fromOldStart(packGame()),"a new world");
  const again=packGame(unpackGame(packGame())); expect(!fromOldStart(again),"a new world, loaded and saved");
  const old=require("fs").readFileSync(__dirname+"/old-save.json","utf8");
  expect(fromOldStart(old),"a 0.5 world");
  const kept=unpackGame(old); expect(countIn(kept.slots,"axe") && countIn(kept.slots,"pick"),"tools taken away"); expect(fromOldStart(packGame(kept)),"a 0.5 world, saved again");
});
test("From one axe you can reach every tool with what lies near the house",()=>{
  newGame(5); game.animals=[]; game.herdWait=1e9;
  receive({axe:1});
  const close=kind=>[...game.nodes.values()].filter(n=>n.kind===kind && Math.max(Math.abs(n.cx),Math.abs(n.cz))<9);
  const gather=kind=>{
    const node=close(kind).find(n=>!n.returnDay), tool=SETTINGS.tools[kind];
    expect(node,"no "+kind+" near the house");
    Object.assign(game.hero,{x:node.x+1.5,z:node.z,stamina:100});
    if (tool) moveStack(game.slots.findIndex(s=>s?.key===tool),game.selected);
    expect(interact(node),"can't gather "+kind); run(1.2);
  };
  gather("tree"); gather("stones"); gather("stones"); gather("debris"); gather("herbs");
  for (const key of ["pick","pry","spear","club"]) { expect(beginRecipe(key),"recipe "+key+": "+whyNotCraft(key)); run(4); expect(carried(key)===1,key); }
  gather("rock"); gather("berries");
  expect(close("berries").length>=4 && carried("berry")===6,"berries");
});
test("A club hits what is in front of you, not behind you or through a wall",()=>{
  game.slots[0]=newStack("club");
  Object.assign(game.hero,{x:20,z:20});
  const front=oneZombie("walker",20,21.6), behind=oneZombie("walker",20,18.2);
  front.stun=behind.stun=1;
  run(.5,{...still,aimX:20,aimZ:30,shooting:true});
  expect(front.hp<60 && behind.hp===60 && front.z>21.6,"wrong one");
  game.zombies=[]; game.hero.attack=null;
  Object.assign(game.hero,{x:20,z:20});
  game.pieces.set("10,11",{kind:"wall",cx:10,cz:11,x:20,z:22,hp:99,maxHp:99});
  const hidden=oneZombie("walker",20,23.4); hidden.stun=9;
  game.slots[0]=newStack("bat"); run(1.2,{...still,aimX:20,aimZ:30,shooting:true});
  expect(hidden.hp===60,"through a wall");
  game.slots[0]=newStack("spear"); run(1.4,{...still,aimX:20,aimZ:30,shooting:true});
  expect(hidden.hp<60,"a spear reaches over");
});
test("Bare hands still work, and a worn weapon hits half as hard",()=>{
  game.selected=6; game.slots[6]=null;
  oneZombie("walker",0,5.6).stun=2;
  run(.5,{...still,aimX:0,aimZ:9,shooting:true});
  expect(game.zombies[0].hp===60-FISTS.damage,"fists "+game.zombies[0].hp);
  expect(dull({life:0})===.5 && dull({life:3})===1,"worn");
});
test("Deer run away, can be hunted, and give meat and hide",()=>{
  Object.assign(game.hero,{x:30,z:20});
  const deer=addAnimal("deer",30,26);
  run(1.5);
  expect(Math.hypot(deer.x-30,deer.z-20)>8,"did not run");
  hurtAnimal(deer,99); updateAnimals(.1);
  expect(!game.animals.length && game.drops.length===1 && countIn(game.drops[0].slots,"meat")===4 && countIn(game.drops[0].slots,"hide")===3,"catch");
});
test("A boar leaves you alone until you hurt it",()=>{
  Object.assign(game.hero,{x:30,z:20});
  const boar=addAnimal("boar",30,24);
  run(2);
  expect(game.hero.hp===100,"attacked first");
  hurtAnimal(boar,10); run(3);
  expect(game.hero.hp<100,"did not fight back");
});
test("Animals keep to the land and never stand in the house or a wall",()=>{
  newGame(3); game.phase="day";
  for (let i=0;i<150*60;i++) {
    updateAnimals(1/60);
    if (i%30===0) for (const a of game.animals) expect(!walkBlocked(a.x,a.z,.3),a.kind+" in a wall at "+a.x+","+a.z);
  }
  expect(game.animals.length>=4 && game.animals.length<=WILDLIFE.most+4,"count "+game.animals.length);
});
test("Meat needs a campfire",()=>{
  receive({meat:2});
  expect(!beginRecipe("steak") && placePiece("campfire",1,3) && beginRecipe("steak"),"fire");
  run(2.1); game.hero.hunger=20;
  expect(consume(game.slots.findIndex(s=>s?.key==="steak")) && game.hero.hunger>55,"meal");
});
test("A clatter can draws the infected away from the house",()=>{
  Object.assign(game.hero,{x:0,z:40});
  game.slots[0]={key:"can",n:1}; game.selected=0;
  const z=oneZombie("walker",0,47); z.stun=.6;
  run(.1,{...still,aimX:14,aimZ:40,shooting:true});
  z.x=10; z.z=30; run(2);
  expect(!game.slots[0] && game.lures.length===1 && z.x>10 && z.z>31,"not drawn "+z.x+","+z.z);
});
test("Turrets need research in the ruins first",()=>{
  game.learned=new Set(); receive({ore:200,circuit:20}); game.found.add("board");
  expect(whyNot("turret",4,5)==="Not learned yet" && !research("Turrets"),"open too early");
  for (const key of ["Survival","Construction","Weapons","Electronics","Turrets"]) expect(research(key),key);
  expect(placePiece("turret",4,5),"still locked");
});
test("A new player with a spear, a few walls and spikes gets through the first horde",()=>{
  let held=0;
  for (let seed=11;seed<=528;seed+=11) {          // 48 nights. Twelve were mostly luck: the same game held 7 of them or 10
    newGame(seed); game.animals=[]; game.day=3; game.elapsed=SETTINGS.daySeconds-1;
    Object.assign(game.hero,{x:0,z:6}); game.slots[0]=newStack("spear"); receive({wood:200,stone:60});
    for (const [x,z] of [[4,0],[-4,0],[0,6],[3,5],[-3,5]]) placePiece("spikes",x,z);
    for (const [x,z] of [[4,2],[-4,2],[4,-2],[-4,-2]]) placePiece("wall",x,z);
    for (let i=0;i<61*60 && game.phase!=="lost";i++) updateGame(1/60,fighter());
    if (game.phase!=="lost" && game.houseHp>0) held++;
  }
  expect(held>=28,"only "+held+" of 48");
});
test("A 0.6 save opens: the blaster became a bow with arrows",()=>{
  const old=unpackValueDeep(packGame(game));
  old.version=2; old.slots[0]={key:"blaster",n:1,life:900};
  delete old.animals; delete old.lures; delete old.goal;
  game=makeWhole(old); growLand(); run(2);
  expect(game.slots[0].key==="bow" && carried("arrow")>=40 && Array.isArray(game.animals) && game.goal>=0,"bow");
});

// ---------- Added in 0.8 ----------

test("Palisades join their neighbors and close the gap between them",()=>{
  game.nodes=new Map();
  for (const [x,z] of [[6,6],[7,6],[8,6],[8,7]]) expect(placePiece("wall",x,z),"place");
  expect(armsOf(pieceAt(6,6))===5 && armsOf(pieceAt(7,6))===5 && armsOf(pieceAt(8,6))===6 && armsOf(pieceAt(8,7))===10,"arms "+[6,7,8].map(x=>armsOf(pieceAt(x,6))));
  Object.assign(game.hero,{x:14,z:15});
  run(1,{...still,moveZ:-1});
  expect(game.hero.z>12.5 && game.hero.z<13.1,"hero at "+game.hero.z);
  removePiece(7,6);
  run(1,{...still,moveZ:-1});
  expect(game.hero.z<11,"gap still closed");
});
test("House walls stand on the edges of squares, with a door you can use",()=>{
  game.nodes=new Map();
  receive({plank:9});
  for (const [cx,cz] of [[8,8],[9,8],[8,9],[9,9]]) expect(placePiece("boards",cx,cz),"floor");
  const walls=[[8,7,"z"],[9,7,"z"],[7,8,"x"],[7,9,"x"],[9,8,"x"],[9,9,"x"],[8,9,"z"]];
  for (const w of walls) expect(placePiece("plankWall",...w),"wall "+w);
  expect(placePiece("houseDoor",9,9,"z") && game.edges.size===8 && !placePiece("plankWall",9,9,"z"),"door");
  Object.assign(game.hero,{x:18,z:22});
  run(.6,{...still,moveZ:-1});
  expect(game.hero.z>19.5,"walked through the door");
  expect(interact(nearby()) && edgeAt(9,9,"z").open,"open");
  run(1.05,{...still,moveZ:-1});
  expect(game.hero.z<18.4 && game.hero.z>15.4,"inside "+game.hero.z);
  run(2,{...still,moveX:-1});
  expect(game.hero.x>15.5,"left through a wall");
  expect(whyNot("table",8,8)==="Someone is there","a table on your feet"); Object.assign(game.hero,{x:18,z:18});
  expect(placePiece("roof",8,8) && placePiece("table",8,8),"roof and furniture");
  expect(walkBlocked(16,16,.5) && !walkBlocked(16,17.2,.5),"a table is as big as it looks");
  expect(upgradePiece(8,7,"z")===false && receive({block:9}) && upgradePiece(8,7,"z") && edgeAt(8,7,"z").kind==="brickWall","brick");
  expect(removePiece(8,7,"z") && game.edges.size===7,"remove");
});
test("The infected break a house wall that is in their way",()=>{
  for (let i=6;i<=9;i++) placePiece("plankWall",7,i-7,"x");
  Object.assign(game.hero,{x:0,z:40});
  oneZombie("walker",22,2); oneZombie("walker",22,1);
  const before=game.edges.size;
  run(45,still,()=>{ for (const z of game.zombies) expect(!edgeHit(z.x,z.z,.4),"inside a wall"); });
  expect(game.edges.size<before,"still whole");
});
test("Traps: wire slows, jaws hold one, a log knocks them back and fire burns out",()=>{
  game.nodes=new Map();
  receive({ore:30,scrap:60,fiber:30});
  expect(whyNot("jaws",8,0)==="Not learned yet","open too early");
  research("Survival"); expect(research("Traps"),"research");
  Object.assign(game.hero,{x:0,z:60}); carryStock();
  expect(placePiece("jaws",8,0),"jaws");
  let z=oneZombie("walker",18,0);
  run(3); const at=z.x; run(2);
  expect(pieceAt(8,0).shut && z.hp<=15 && Math.abs(z.x-at)<.01,"not held");
  game.zombies=[]; Object.assign(game.hero,{x:16,z:2});
  expect(nearby()===pieceAt(8,0) && interact(nearby()) && !pieceAt(8,0).shut,"set again");
  Object.assign(game.hero,{x:0,z:60}); removePiece(8,0);
  expect(placePiece("log",8,0),"log");
  z=oneZombie("walker",21,.2); run(2.5);
  expect(z.hp<60 && pieceAt(8,0).wait>0,"log missed");
  game.zombies=[]; removePiece(8,0);
  expect(placePiece("fire",8,0),"fire");
  z=oneZombie("walker",19,0); run(3);
  expect(z.hp<60 && z.burning>0 && pieceAt(8,0).fuel<1,"no fire");
  game.zombies=[]; pieceAt(8,0).fuel=0; pieceAt(8,0).burning=0;
  Object.assign(game.hero,{x:16,z:2});
  const wood=carried("wood");
  expect(interact(nearby()) && pieceAt(8,0).fuel===1 && carried("wood")===wood-5,"refuel");
});
test("The leaf trap kills five, then they go around it until you pull them out",()=>{
  game.nodes=new Map();
  receive({wood:60,fiber:40,scrap:40});
  expect(whyNot("pit",8,0)==="Not learned yet","open too early");
  research("Survival"); research("Traps");
  Object.assign(game.hero,{x:0,z:60}); expect(whyNot("pit",8,0)==="Needs a shovel","without a shovel"); carryStock();
  expect(placePiece("pit",8,0),"dig");
  const pit=pieceAt(8,0);
  for (let i=0;i<7;i++) oneZombie("walker",19+i*1.5,0);
  run(16,still,()=>{ if (pitFull(pit)) for (const z of game.zombies) expect(Math.hypot(z.x-16,z.z)>.8,"walks on air"); });
  expect(caughtIn(pit)===5 && game.zombies.length===2 && game.zombies.every(z=>z.x<14.5),"caught "+caughtIn(pit)+" left "+game.zombies.map(z=>z.x.toFixed(1)));
  expect(removePiece(8,0)===false,"filled in with them inside");
  const again=unpackGame(packGame(game)); expect([...again.pieces.values()].find(p=>p.kind==="pit").caught.length===5,"forgotten in the save");
  Object.assign(game.hero,{x:16,z:2.4}); game.zombies=[];
  run(2,{...still,moveZ:-1}); expect(game.hero.z>1.1,"walked into the hole "+game.hero.z);
  const scrap=carried("scrap");
  for (let left=4;left>=0;left--) expect(nearby()===pit && trapNeeds(pit)==="Pull out" && interact(nearby()) && pit.caught.length===left,"pull "+left);
  expect(!trapNeeds(pit) && carried("scrap")===scrap+10,"scrap");
  Object.assign(game.hero,{x:0,z:60});
  oneZombie("big",19,0); oneZombie("big",21.5,0); run(9);
  expect(caughtIn(pit)===3 && game.zombies.length===1,"a brute takes three places: "+caughtIn(pit));
});
test("The cabin radio: find the parts, fix it, follow the signals",()=>{
  expect(mendRadio()==="" && !waitingSignal(),"works without parts");
  expect(leads().length===2 && leads().every(l=>l.main),"both parts are leads");
  for (const key of RADIO_PARTS) { Object.assign(game.hero,{x:FINDS[key].x+.6,z:FINDS[key].z+.6}); const item=findNear(game.hero); expect(item && interact(item) && found(key),"take "+key); }
  expect(mendRadio()==="fixed" && waitingSignal().id==="farm" && listen().id==="farm" && !waitingSignal(),"first signal");
  expect(leads().length===1 && leads()[0].size>20,"a rough area, not a door");
  game.found.add("hens"); expect(listen().id==="town","second signal");
  game.found.add("amp"); game.found.add("board"); expect(mendRadio()==="stronger" && listen().id==="twelve" && !leads().length,"the last signal");
  const again=unpackGame(packGame(game)); expect(again.radio.amp && again.radio.heard.length===3 && again.found.has("hens"),"forgotten in the save");
});
test("Turrets need the board from the town, and hens need finding first",()=>{
  receive({wood:200,stone:200,scrap:200,fiber:100,circuit:20,ore:100,plank:50,block:50});
  expect(whyNot("coop",8,4)!=="","a coop without hens");
  game.found.add("hens"); Object.assign(game.hero,{x:0,z:12});
  expect(placePiece("coop",8,4),"build the coop: "+whyNot("coop",8,4));
  const coop=pieceAt(8,4); game.day++; coop.eggs=9; Object.assign(game.hero,{x:coop.x,z:coop.z+1.6});
  expect(interact(coop) && carried("egg")===9 && coop.eggs===0,"eggs "+carried("egg"));
});
test("A place wakes when you come and sleeps when you leave",()=>{
  Object.assign(game.hero,{x:PLACES.farm.x+PLACES.farm.a+20,z:PLACES.farm.z}); visitPlaces();
  const many=game.zombies.filter(z=>z.place==="farm").length;
  expect(many>5,"nobody there: "+many);
  for (const z of game.zombies) expect(!walkBlocked(z.x,z.z,.4),"stands in a wall");
  game.zombies.splice(0,3);
  Object.assign(game.hero,{x:0,z:0}); visitPlaces(); expect(!game.zombies.some(z=>z.place),"still awake");
  Object.assign(game.hero,{x:PLACES.farm.x+PLACES.farm.a+20,z:PLACES.farm.z}); visitPlaces();
  expect(game.zombies.filter(z=>z.place==="farm").length===many-3,"the ones you beat came straight back");
  Object.assign(game.hero,{x:0,z:0}); visitPlaces(); game.day+=6;
  Object.assign(game.hero,{x:PLACES.farm.x+PLACES.farm.a+20,z:PLACES.farm.z}); visitPlaces();
  expect(game.zombies.filter(z=>z.place==="farm").length>=many-1,"never comes back");
});
// Walks over everything that can be reached from the street, stairs too, and gives back the spots.
function walkAll(house) {
  for (const d of house.plan.doors) game.openDoors.add(doorKey(house,d.n));
  const step=.4, seen=new Set(), main=house.plan.doors.find(d=>d.type!=="door"), [a,b]=SIDE_WAY[main.side], todo=[[house.ox+main.x+a,house.oz+main.z+b]], spots=[];
  while (todo.length) {
    const [x,z]=todo.pop(), key=Math.round(x/step)+","+Math.round(z/step);
    if (seen.has(key) || !houseAround(x,z,2) || walkBlocked(x,z,.5)) continue;
    seen.add(key); const who={x,z}; climb(who); spots.push(who);
    for (const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]) todo.push([who.x+i*step,who.z+j*step]);
  }
  return spots;
}
test("Every room, every thing to search and every find can be reached",()=>{
  const bad=[];
  for (const house of HOUSES) {
    const spots=walkAll(house), near=(x,z,far)=>spots.some(s=>Math.hypot(s.x-x,s.z-z)<far && sameRoom(s,{x,z}));
    for (const floor of house.plan.floors) {
      const page=floor.level*PAGE, stairs=[floor.hole,floor.plan.stairs && house.plan.stairs.find(s=>s.level===floor.level)].filter(Boolean);
      floor.plan.rooms.forEach((row,j)=>[...row].forEach((c,i)=>{
        if (c===" " || stairs.some(s=>(s.i===i && s.j===j) || (s.i+s.a===i && s.j+s.b===j)) || floor.blocks.some(([a,b,w,d])=>Math.abs(a-i*2)<w && Math.abs(b-j*2)<d)) return;
        if (!near(house.ox+i*2+page,house.oz+j*2,1.5)) bad.push(house.kind+" floor "+floor.level+" "+c+i+","+j);
      }));
      for (const [kind,i,j,side] of floor.plan.loot) { const s=standAt(kind,i,j,side); if (!near(house.ox+s.x+page,house.oz+s.z,SETTINGS.reach-.6)) bad.push(house.kind+" "+floor.level+" "+kind+i+","+j); }
    }
    for (const f of Object.values(FINDS)) if (siteInside(f.x,f.z)===house && !near(f.x,f.z,2.2)) bad.push(house.name+" find");
  }
  expect(!bad.length,bad.length+": "+bad.slice(0,60).join("; "));
});
test("Every region has one thing nobody else has, and it teaches something that works",()=>{
  const regions=new Set(Object.values(TRAILS).map(t=>t.region)); expect(regions.size===Object.keys(COUNTRIES).length,"regions "+regions.size);
  for (const [key,t] of Object.entries(TRAILS)) {
    for (const f of [FINDS[key],FINDS[LETTER+key]]) { const x=flatX(f.x); expect(siteInside(f.x,f.z) && countryAt(x,f.z).here.key===t.region && !inHeart(x,f.z),key+" lies elsewhere"); expect(!walkBlocked(f.x,f.z,.2),key+" under furniture"); expect(Object.keys(ITEMS).every(k=>!new RegExp("undefined").test(f.about+f.name)),"text"); }
    const tech=TECHS[t.tech]; expect(tech?.find===key,"no technology for "+key); for (const k of Object.keys(tech.cost)) expect(ITEMS[k]||SETTINGS.materials?.[k]||k in TECHS.Survival.cost,t.tech+" costs "+k);
    game.found.delete(key); game.learned=new Set(Object.keys(TECHS).filter(k=>k!==t.tech)); game.slots=emptySlots(60); receive(tech.cost); game.decoded=true; if (tech.branch==="Zombie research") game.pieces.set("90,90",{kind:"scopeDesk",x:180,z:180,hp:9}); expect(whyNotLearn(t.tech)==="Locked",t.tech+" without the find: "+whyNotLearn(t.tech));
    game.hero.x=FINDS[key].x; game.hero.z=FINDS[key].z; expect(interact(localAction()) && found(key),"take "+key+" "+JSON.stringify(localAction())); expect(!whyNotLearn(t.tech),t.tech+": "+whyNotLearn(t.tech));
  }
  const both=(tech,get)=>{ game.learned=new Set(["Survival"]); const a=get(); game.learned.add(tech); return get()/a; }, close=(a,b)=>Math.abs(a-b)<.02;
  const wear=()=>{ const s=newStack("axe",1); wearDown(s,10); return ITEMS.axe.life-s.life; };
  expect(close(both("Tempering",wear),.6),"tempering"); expect(close(both("Joinery",()=>healthOf("wall")),1.5) && close(both("Joinery",()=>healthOf("stone")),1),"joinery");
  expect(both("Forestry",()=>yieldOf("tree").wood)>1.2 && close(both("Forestry",()=>yieldOf("rock").stone),1),"forestry "+both("Forestry",()=>yieldOf("tree").wood)); expect(both("Seedcraft",()=>cropFood("plot"))>1.3,"seeds");
  const kit=()=>{ game.hero.hp=5; game.slots=emptySlots(4); game.slots[0]=newStack("bandage",1); consume(0); return game.hero.hp-5; }; expect(close(both("Surgery",kit),1.5),"surgery");
  const run=()=>{ game.hero.stamina=100; game.hero.rested=0; Object.assign(game.hero,{x:20,z:20,resting:0}); game.swing=0; survival(1,{sprint:true,moveX:1,moveZ:0}); return 100-game.hero.stamina; }; expect(close(both("Distance",run),BONUS.distance),"distance "+both("Distance",run));
  game.hero.running=false; game.hero.sneaking=true; expect(close(both("Tracking",noticeNow),BONUS.tracking),"tracking"); game.learned=new Set(["Control"]); const n=crewLimit(); game.learned.add("Resonance"); expect(crewLimit()===n+3,"resonance");
});
test("The strong radio calls from the regions, at most two at a time, and a letter does the same",()=>{
  game.radio.fixed=true; game.radio.heard=SIGNALS.filter(s=>!s.id.startsWith("trail:")).map(s=>s.id); game.day=2; game.radio.amp=true; expect(!waitingSignal(),"before the first horde"); game.day=5;
  game.radio.amp=false; expect(!waitingSignal(),"without the amplifier"); game.radio.amp=true; const a=listen(), b=listen(); expect(a && b && a!==b && !waitingSignal(),"two"); expect(leads().filter(l=>l.id.startsWith("trail:")).length===2,"leads");
  const key=a.id.slice(6); game.found.add(key); expect(leads().filter(l=>l.id.startsWith("trail:")).length===1 && listen(),"the next one"); game.found.add(LETTER+"halden"); expect(trailOpen("halden") && letters().length===1,"a letter");
  game.day=60; game.learned.add("Teams"); for (let i=0;i<20;i++) { for (const k of Object.keys(TRAILS)) if (heard("trail:"+k)) game.found.add(k); listen(); } expect(Object.keys(TRAILS).every(found) && !waitingSignal(),"all of them: "+Object.keys(TRAILS).filter(k=>!found(k))); game=unpackGame(packGame(game)); expect(Object.keys(TRAILS).every(found) && letters().length===1 && heard("trail:halden"),"saved");
});
test("The radio warns you in time to walk home before a horde",()=>{
  game.radio.fixed=true; game.day=3; game.phase="day"; Object.assign(game.hero,{x:-178,z:-16});
  game.elapsed=10; homeWarning(); expect(!game.warnedDay,"too early");
  game.elapsed=SETTINGS.daySeconds-walkHome()*1.5-20; homeWarning();
  expect(game.warnedDay===3 && game.events.some(e=>e.type==="headhome"),"no warning");
  expect(SETTINGS.daySeconds-game.elapsed>walkHome(),"too late to get back");
});
test("Supply crates only come once the radio works, and go away again",()=>{
  for (let i=0;i<30;i++) supplyDawn(); expect(!game.supply,"without a radio");
  game.radio.fixed=true; for (let i=0;i<40 && !game.supply;i++) supplyDawn();
  expect(game.supply && leads().some(l=>l.id==="supply") && game.drops.filter(d=>d.supply).length===1,"no crate");
  game.day=game.supply.day+3; game.radio.fixed=false; supplyDawn(); expect(!game.supply && !game.drops.some(d=>d.supply),"stays for ever");
});
test("An older save joins the story at the radio, not at the first axe",()=>{
  const old=unpackValueDeep(packGame(game)); old.version=3; for (const k of ["found","radio","places","supply","seen"]) delete old[k]; old.goal=15; old.day=5;
  game=makeWhole(old); growLand(); run(1);
  expect(game.radio && !game.radio.fixed && /radio|battery|wire/i.test(goalNow().text),"asks for: "+goalNow().text);
});
test("What stands in the streets leaves the way to every door and every find free",()=>{
  freshGame(); const wrong=[];
  for (const key in PLACES) for (const [x,z,w,d] of PLACES[key].blocks) {
    for (const h of HOUSES) { for (const door of h.plan.doors) if (door.outer && !door.level && Math.abs(h.ox+door.x-x)<w+1.1 && Math.abs(h.oz+door.z-z)<d+1.1) wrong.push(h.name+" door "+x+","+z);
      if (Math.abs(h.x-x)<h.wide+w-.1 && Math.abs(h.z-z)<h.deep+d-.1 && h.plan.floors.find(f=>f.level===0).squares.some(([i,j])=>Math.abs(h.ox+i*2-x)<w+1 && Math.abs(h.oz+j*2-z)<d+1)) wrong.push("in "+h.name+" "+x+","+z); }
    for (const [kind,nx,nz] of PLACES[key].nodes) if (Math.abs(nx-x)<w+.5 && Math.abs(nz-z)<d+.5) wrong.push(kind+" "+nx+","+nz);
  }
  expect(!wrong.length,wrong.join(" | "));
});
test("Buildings: closed doors, stairs, and walls nothing goes through",()=>{
  const house=HOUSES.find(h=>h.name==="Clinic"), door=house.plan.doors[0], x=house.ox+door.x, z=house.oz+door.z;
  Object.assign(game.hero,{x,z:z+1.6});
  run(1,{...still,moveZ:-1}); expect(game.hero.z>z+.4,"through a closed door");
  const at=localAction(); expect(at?.kind==="siteDoor" && interact(at) && doorOpenAt(house,door.n),"open it");
  run(.4,{...still,moveZ:-1}); expect(siteInside(game.hero.x,game.hero.z)===house,"walk in");
  expect(interact(doorAction()),"shut it behind you");
  game.places.town={day:1,left:[],awake:true}; game.zombies=[];
  const z1=oneZombie("walker",x+1.5,z+5); let inside=0;
  run(3,still,()=>{ z1.mad=9; if (siteInside(z1.x,z1.z)) inside++; }); expect(!inside && game.hero.hp===100,"walked through the wall");
  run(14,still,()=>{ z1.mad=9; }); expect(doorOpenAt(house,door.n),"never beats the door down");
  game=unpackGame(packGame(game)); expect(doorOpenAt(house,door.n),"door forgotten in the save");
});
test("Saving mid-horde preserves blows already dealt to a closed door",()=>{
  const house=HOUSES.find(h=>h.name==="Grocer"), door=house.plan.doors.find(d=>d.outer && d.level===0);
  const x=house.ox+door.x, z=house.oz+door.z;
  const foe={kind:"walker",x,z,wait:0};
  game.day=3; game.phase="night";
  const blows=door.blows||DOOR_BLOWS.outer;
  for(let i=0;i<blows-1;i++) { foe.wait=0; expect(beatDoor(foe),"cannot pound the door"); }
  expect(!doorOpenAt(house,door.n),"door opened too early");
  game=unpackGame(packGame());
  growLand(); foe.wait=0;
  expect(beatDoor(foe) && doorOpenAt(house,door.n),"door regained all its resistance after loading");
});
test("The infected follow you over stairs, up and down",()=>{
  for (const [name,level] of [["Elm Court",2],["Police station",-1],["Freight Depot",1]]) {
    freshGame(); game.places.town={day:1,left:[],awake:true};
    const house=HOUSES.find(h=>h.name===name), step=house.plan.stairs.find(s=>level<0?s.level===level:s.level===level-1);
    // You stand where the stairs end, a walker stands in the street behind the building.
    const [a,b]=level<0?[-step.a,-step.b]:[step.a*2,step.b*2];
    Object.assign(game.hero,{x:house.ox+(step.i+a)*2+level*PAGE,z:house.oz+(step.j+b)*2});
    expect(!walkBlocked(game.hero.x,game.hero.z,.5),"no room to stand: "+name);
    const z1=oneZombie("runner",house.x,house.z-house.deep-2.5); z1.roam=true; let pages=new Set();
    for (let t=0;t<90 && game.hero.hp===100;t++) run(1,still,()=>{ z1.mad=30; z1.after=9; pages.add(levelOf(z1.x)); });
    expect(game.hero.hp<100,name+": stuck on floor "+levelOf(z1.x)+" at "+((flatX(z1.x)-house.ox)/2).toFixed(1)+","+((z1.z-house.oz)/2).toFixed(1));
  }
});
test("You can put another floor on a building of yours, walk up there and furnish it, and the infected follow",()=>{
  const own=name=>{ freshGame(); for (const t of Object.keys(TECHS)) if (t!=="Storeys") game.learned.add(t); const h=HOUSES.find(h=>h.name===name); game.homes[name]={name,day:1,reach:0,dressed:true}; Object.assign(game.hero,{x:h.x,z:h.z+h.deep+4}); growLand(); planHouse(h); for (const n of game.nodes.values()) if (siteInside(n.x,n.z)===h) n.returnDay=99; game.zombies=[]; return h; };
  let house=own("Blue house"); expect(/^Learn/.test(whyNotRaise(house)) && !raiseHouse(house),"without the technology"); game.learned.add("Storeys"); game.slots=emptySlots(200); expect(whyNotRaise(house)==="Need more","for free: "+whyNotRaise(house));
  receive({plank:200,nails:200,steel:30,mallet:1,saw:1}); const floors=house.plan.floors.length, planks=carried("plank"); expect(raiseHouse(house) && house.plan.floors.length===floors+1 && carried("plank")<planks && !canGrowUp(house),"raise: "+whyNotRaise(house));
  // Every free square of the new floor can be reached on foot, and a walker in the street gets up there.
  for (const [name,times] of [["Blue house",0],["Grocer",2],["Hill Market",2],["Workshop",1],["Corner house",1],["Farmhouse",1],["Diner",1],["Clinic",1]]) {
    if (times) { house=own(name); for (let k=0;k<times;k++) { game.homes[name]=withStory(house,stairSpot(house)); planHouse(house); } }
    const spots=walkAll(house), top=topFloor(house), L=top.level, near=(i,j)=>spots.some(s=>levelOf(s.x)===L && Math.hypot(flatX(s.x)-house.ox-i*2,s.z-house.oz-j*2)<1.5), hole=(i,j)=>[0,1].some(k=>i===top.hole.i+top.hole.a*k && j===top.hole.j+top.hole.b*k);
    const lost=top.squares.filter(([i,j])=>!hole(i,j) && !near(i,j)); expect(!lost.length,name+": can't reach "+lost.join(" ")+" on floor "+L);
    const step=house.plan.stairs[house.plan.stairs.length-1]; game.openDoors.clear(); game.zombies=[];
    Object.assign(game.hero,{x:house.ox+(step.i+step.a*2)*2+L*PAGE,z:house.oz+(step.j+step.b*2)*2,hp:100}); if (PLACES.town && name!=="Hill Market" && name!=="Farmhouse") game.places.town={day:1,left:[],awake:true};
    const z1=addZombie("runner",house.x,house.z+house.deep+2.5,{rising:0,roam:true,originX:house.x,originZ:house.z}); for (let t=0;t<280 && game.hero.hp===100;t++) run(1,still,()=>{ z1.mad=30; z1.after=9; }); expect(game.hero.hp<100,name+": stuck on floor "+levelOf(z1.x));
  }
  house=own("Grocer"); game.homes.Grocer=withStory(house,stairSpot(house)); planHouse(house); receive({wood:60,plank:20,nails:20}); const top=topFloor(house), at=top.squares.map(([i,j])=>[house.ox/2+i+PAGE/2,house.oz/2+j]).find(([a,b])=>{ Object.assign(game.hero,{x:a*2+2,z:b*2}); return !whyNot("shelf",a,b); });
  expect(at && placePiece("shelf",...at),"furnish it"); game=unpackGame(packGame(game)); growLand(); planHouses(); expect(house.plan.floors.length===2 && pieceAt(...at)?.kind==="shelf","saved"); freshGame(); planHouses(); expect(house.plan.floors.length===1,"another world has it too");
});
test("An old save inside a new wall puts you on free ground",()=>{
  const house=HOUSES.find(h=>h.name==="Grocer"); Object.assign(game.hero,{x:house.ox-1,z:house.oz}); game=unpackGame(packGame(game)); growLand(); run(.1);
  expect(!walkBlocked(game.hero.x,game.hero.z,.5),"still stuck");
});
test("The coop stands at the cabin from the start, never on something you built",()=>{
  newGame(5); const coop=[...game.pieces.values()].find(p=>p.kind==="coop");
  expect(coop && Math.hypot(coop.x,coop.z)<14,"no coop");
  game.day=1; dawn(); expect(!coop.eggs,"eggs without hens"); game.found.add("hens"); dawn(); expect(coop.eggs===3,"no eggs");
  game.pieces.clear(); for (const [cx,cz] of COOP_SPOTS.slice(0,2)) game.pieces.set(cx+","+cz,{kind:"wall",cx,cz,x:cx*2,z:cz*2,hp:9,maxHp:9});
  homeCoop(); expect(game.pieces.size===3 && pieceAt(...COOP_SPOTS[0]).kind==="wall","took a place");
});
const richHouse=()=>{ receive({plank:400,block:300,steel:60,fiber:200,box:3}); for (const t of ["Construction","Carpentry","Machines","Agriculture","Greenhouses","Weapons"]) game.learned.add(t); };
test("The cabin gets better in three steps, and nothing you put there is lost",()=>{
  receive({plank:20}); carryStock(); game.houseHp=300; placePiece("bench",1,-1); placePiece("shelf",-1,-1); placePiece("wall",2,0); placePiece("wall",0,3); game.chest.slots[17]=newStack("ore",7);
  expect(upgradeHouse() && houseMost()===850 && game.houseHp===650 && game.chest.slots.length===24,"patched");
  expect(/Masonry/i.test(whyNotHouse()) && !upgradeHouse(),"without knowing how");
  richHouse(); Object.assign(game.hero,{x:-2,z:1.5});
  expect(upgradeHouse() && houseMost()===1400,"rebuilt"); expect(!walkBlocked(game.hero.x,game.hero.z,.4),"stuck after rebuilding");
  Object.assign(game.hero,{x:-2,z:1.5});
  expect(upgradeHouse() && houseMost()===2200 && !upgradeHouse(),"big");
  expect(pieceAt(1,-1).kind==="bench" && pieceAt(-1,-1).kind==="shelf" && pieceAt(2,0).kind==="wall" && pieceAt(0,3).kind==="wall" && game.chest.slots[17].n===7,"lost something");
  game=unpackGame(packGame(game)); expect(houseMost()===2200 && game.chest.slots.length===48,"forgotten in the save");
});
test("Every step of the cabin can be walked through, and upstairs is yours to fill",()=>{
  richHouse(); carryStock(); const U=PAGE/2;
  for (let step=0;step<4;step++) {
    if (step) expect(upgradeHouse(),"step "+step);
    game.doorOpen=true; Object.assign(game.hero,{x:0,z:5});
    run(1.1,{...still,moveZ:-1}); expect(homeInterior(game.hero.x,game.hero.z),"can't get in at step "+step);
    game.doorOpen=false; run(1,{...still,moveZ:1}); expect(homeInterior(game.hero.x,game.hero.z),"through a closed door at step "+step);
    game.doorOpen=true; run(1,{...still,moveX:1}); expect(game.hero.x<2.8,"through the wall at step "+step);
    Object.assign(game.hero,{x:0,z:-4}); expect(homeAction()?.kind==="bed" || homeAction()?.kind==="locker","no trunk at step "+step);
  }
  placePiece("shelf",-1,-1);
  Object.assign(game.hero,{x:0,z:2.15}); run(.55,{...still,moveX:-1}); run(1.35,{...still,moveZ:-1});
  expect(levelOf(game.hero.x)===1 && Math.abs(elevation(game.hero.x,game.hero.z)-3.47)<.1,"up the stairs: "+game.hero.x+","+game.hero.z+" at "+elevation(game.hero.x,game.hero.z));
  const spots=walkAll(homeHouse()), near=(x,z)=>spots.some(s=>Math.hypot(s.x-x,s.z-z)<1.3);
  for (const [cx,cz] of LOFT) expect(near(PAGE+cx*2,cz*2),"workroom square "+cx+","+cz); expect(near(PAGE,-4.5),"bedroom");
  Object.assign(game.hero,{x:PAGE,z:-2});
  expect(placePiece("bench",U+1,-1) && placePiece("locker",U+1,1) && !canPlace("turret",U,0) && !canPlace("bench",U,-1) && !canPlace("bench",U-1,0) && !canPlace("wall",U+8,0),"what goes upstairs");
  pieceAt(U+1,1).slots[0]=newStack("ore",9); expect(have("ore")>=9 && nearby("bench"),"upstairs storage and bench");
  Object.assign(game.hero,{x:PAGE,z:-4.5}); expect(homeAction()?.kind==="bed","no bed upstairs");
  game=unpackGame(packGame(game)); run(.1); expect(levelOf(game.hero.x)===1 && pieceAt(U+1,1).slots[0].n===9,"upstairs after loading");
  const z=oneZombie("walker",0,9); z.mad=9; const hp=game.houseHp; run(8); expect(z.z>3 && game.houseHp<hp && game.hero.hp===100,"it should beat on the house");
});
test("A save from before the big map keeps everything upstairs and below ground where it was",()=>{
  const old=unpackValueDeep(packGame(game)); old.version=10;
  Object.assign(old.hero,{x:1024.5,z:-4.5});
  old.pieces=new Map([["513,-1",{kind:"shelf",cx:513,cz:-1,x:1026,z:-2,hp:9,maxHp:60,rotation:0,slots:[null]}],["4,6",{kind:"campfire",cx:4,cz:6,x:8,z:12,hp:9,maxHp:60,rotation:0}]]);
  old.taken=new Map([["-10225,-90",9],["-59,7",9],["607,-31",8]]);
  old.zombies=[{kind:"walker",x:-20*1024+44,z:-178,originX:-20*1024+40,originZ:-170,hp:30}];
  const now=makeWhole(old);
  expect(now.hero.x===PAGE+.5 && now.pieces.get((PAGE/2+1)+",-1")?.x===PAGE+2 && now.pieces.get("4,6")?.x===8,"pieces");
  expect(now.taken.get((-10*PAGE+15)+",-90")===9 && now.taken.get("-59,7")===9 && now.taken.get((PAGE/2+95)+",-31")===8,"what was taken: "+[...now.taken.keys()]);
  expect(now.zombies[0].x===-20*PAGE+44 && now.zombies[0].originX===-20*PAGE+40,"the infected below");
});
test("Big buildings take all their squares, turn, and come away whole",()=>{
  richHouse(); Object.assign(game.hero,{x:0,z:4});
  game.nodes.clear();
  expect(placePiece("sawmill",8,8) && ["7,8","8,8","9,8","7,9","8,9","9,9"].every(k=>pieceAt(...k.split(",").map(Number))?.kind==="sawmill") && !pieceAt(10,8),"squares");
  expect(!canPlace("wall",9,9) && !canPlace("shed",10,9) && canPlace("wall",10,9) && walkBlocked(14.5,18,.4),"overlaps");
  expect(!canPlace("plankWall",8,8,"x") && canPlace("plankWall",9,8,"x"),"a house wall through the middle");
  game.rotation=Math.PI/2; expect(placePiece("shed",-8,8) && pieceAt(-7,9) && pieceAt(-7,7) && !pieceAt(-6,8),"turned");
  game=unpackGame(packGame(game)); expect(pieceAt(-7,9)?.kind==="shed" && pieceAt(-7,9)===pieceAt(-8,8),"after loading");
  const wood=have("plank"); Object.assign(game.hero,{x:-16,z:12}); expect(removePiece(-7,9) && !pieceAt(-8,8) && have("plank")>wood,"take away");
  game.rotation=0; placePiece("wall",12,12); expect(!canPlace("smelter",11,11),"next to a wall square");
  const z=oneZombie("big",18,22.6); hurtPiece(pieceAt(9,9),9999); expect(!pieceAt(7,8) && game.drops.length>=0,"falls down whole");
});
test("The horde comes from outside, however big the base is",()=>{
  expect(spawnEdge()===28,"small base "+spawnEdge()); game.pieces.set("20,3",{kind:"wall",cx:20,cz:3,x:40,z:6,hp:9,maxHp:9,rotation:0}); expect(spawnEdge()===49,"big base");
  for (let i=0;i<20;i++) spawnZombie("walker"); expect(game.zombies.every(z=>Math.max(Math.abs(z.x),Math.abs(z.z))>=48),"inside the base");
});
test("Machines work by themselves and stop when they are full or empty",()=>{
  richHouse(); game.nodes.clear();
  placePiece("sawmill",8,8); const m=pieceAt(8,8);
  m.slots[0]=newStack("wood",10); m.slots[1]=newStack("stone",4); run(16);
  expect(countBox(m.slots,"plank")===5 && countBox(m.slots,"block")===2 && !countBox(m.slots,"wood"),"made "+JSON.stringify(m.slots));
  placePiece("smelter",12,8); const s=pieceAt(12,8); s.slots[0]=newStack("ore",7); s.slots[1]=newStack("wood",9); run(20);
  expect(countBox(s.slots,"steel")===2 && countBox(s.slots,"ore")===1,"steel "+JSON.stringify(s.slots));
  m.slots=m.slots.map((_,i)=>i?newStack("ore",999):newStack("wood",999)); run(5); expect(m.slots[0].n===999,"lost wood in a full mill");
  placePiece("smokehouse",8,12); const k=pieceAt(8,12); k.slots[0]=newStack("meat",2); k.slots[1]=newStack("wood",1); run(10); expect(countBox(k.slots,"jerky")===2,"no smoked meat");
});
test("A greenhouse, a rain tank, an armory, a medic tent and a research tent do what they say",()=>{
  richHouse(); carryStock(); game.nodes.clear(); receive({kit:3,circuit:3,seed:8});
  placePiece("greenhouse",8,8); const g=pieceAt(8,8), dry=growRate(g); placePiece("tank",11,8); expect(Math.abs(growRate(g)/dry-1.5)<.01,"water");
  Object.assign(game.hero,{x:16,z:20}); expect(nearby()===g && interact(g) && g.planted,"plant"); g.growth=1; const food=carried("food"); expect(interact(g) && carried("food")===food+9,"harvest");
  placePiece("armory",12,12); const a=pieceAt(12,12); a.slots[0]={...newStack("axe"),life:0}; run(10); expect(a.slots[0].life>10,"armory");
  Object.assign(game.hero,{x:16,z:20,hp:20,calm:9}); run(1); const slow=game.hero.hp-20; placePiece("infirmary",8,12); Object.assign(game.hero,{hp:20,calm:9}); run(1); expect(game.hero.hp-20>slow*3,"medic tent");
  const cost=techCost("Electronics").scrap; expect(placePiece("station",4,8) && techCost("Electronics").scrap<cost,"research tent");
});
test("On the watchtower they can't reach you, and it can fall",()=>{
  richHouse(); game.nodes.clear(); placePiece("tower",8,8); const t=pieceAt(8,8);
  Object.assign(game.hero,{x:t.x,z:t.z+2.7}); expect(nearby()===t && interact(t) && game.hero.tower,"climb");
  run(1,{...still,moveX:1}); expect(game.hero.x===t.x && localAction()===t,"walked off");
  const z=oneZombie("walker",t.x,t.z+5); z.mad=99; const hp=t.hp; run(6); expect(t.hp<hp && game.hero.hp===100,"it should beat the tower");
  game=unpackGame(packGame(game)); run(.1); expect(towerOf(game.hero),"after loading");
  expect(interact(localAction()) && !game.hero.tower && !walkBlocked(game.hero.x,game.hero.z,.4),"down again");
  const again=pieceAt(8,8); game.zombies=[]; interact(again); hurtPiece(again,9999); expect(!game.hero.tower && game.hero.hp<100,"falls with it"); run(.2,{...still,moveX:1}); expect(game.hero.x>again.x,"can walk again");
});
// Down there, with everything a visitor needs.
function goUnder() {
  Object.assign(game.hero,{x:44,z:-184.5}); growLand();
  expect(localAction()?.kind==="hatch" && useBunker(localAction())==="down" && bunkerNow()===BUNKERS.nine,"the hatch");
  return BUNKERS.nine;
}
const standBy=(b,letter,off=0)=>{ const [x,z]=b.spots[letter][0]; Object.assign(game.hero,{x,z:z+off}); };
test("Site Nine: down, power, notes, the lower door, and up again",()=>{
  const b=goUnder(), s=bunkerState("nine");
  expect(Math.abs(flatX(b.x)-44)<1 && isUnder(game.hero.x) && district(game.hero.x,game.hero.z)==="Site Nine · Below" && elevation(game.hero.x,game.hero.z)<.001,"where it is");
  expect(b.plan.every(r=>r.length===b.wide) && game.zombies.filter(z=>z.place==="under").length===b.infected.length+1,"who is there");
  game.zombies=game.zombies.filter(z=>z.boss);
  const steps=stepsTo(b,game.hero,{x:b.spots.b[0][0],z:b.spots.b[0][1]});
  expect(steps<0,"the way is open too early");
  standBy(b,"k",2.4); expect(useBunker(localAction())==="power" && s.power,"switch"); ways.clear(); expect(stepsTo(b,game.hero,{x:b.spots.n[0][0],z:b.spots.n[0][1]+2})>0,"power");
  standBy(b,"n",2); expect(useBunker(localAction())==="notes" && found("notes"),"notes");
  expect(useBunker(localAction())==="lower" && s.lower,"desk"); ways.clear(); expect(stepsTo(b,game.hero,{x:b.spots.b[0][0],z:b.spots.b[0][1]})>0,"lower door");
  growLand(); expect([...game.nodes.values()].filter(n=>isUnder(n.x)).length===b.nodes.length,"things to search");
  expect([...game.nodes.values()].every(n=>!isUnder(n.x) || letterAt(b,...cellIn(b,n.x,n.z))==="."),"nodes stand in the walls");
  standBy(b,"E",-1); expect(localAction().kind==="stairs" && useBunker(localAction())==="up" && !isUnder(game.hero.x) && !game.zombies.some(z=>isUnder(z.x)),"up");
  expect(!walkBlocked(game.hero.x,game.hero.z,.4) && bunkerState("nine").left.length===0,"outside");
});
test("Nothing goes through a wall down there, and they find you",()=>{
  const b=goUnder(), s=bunkerState("nine");
  s.power=true; Object.assign(game.rules,{enemies:.01});
  game.zombies=game.zombies.filter(z=>!z.boss);
  standBy(b,"n",2); for (const z of game.zombies) z.heard=60;
  run(14,still,()=>{ for (const z of game.zombies) if (isUnder(z.x)) { z.heard=60; expect(!bunkerWall(b,z.x,z.z,.3),"in a wall"); } });
  expect(game.zombies.filter(z=>Math.hypot(z.x-game.hero.x,z.z-game.hero.z)<3).length>4,"they get lost");
  shoot(game.hero.x,game.hero.z,Math.PI,50,90,0,"arrow"); const far=b.spots.L[0][1]; run(1,still,()=>expect(game.bullets.every(q=>q.z>far-1.2),"an arrow through the door"));
});
test("The Ram wakes, runs into a pillar, and you can beat it",()=>{
  const b=goUnder(), s=bunkerState("nine"); s.power=s.lower=true;
  game.zombies=game.zombies.filter(z=>z.boss);
  const ram=bossNow(); expect(ram.does==="sleep","awake");
  const [px,pz]=b.spots.p[2]; Object.assign(game.hero,{x:b.x,z:b.spots.L[0][1]-6,hp:100});
  run(2.4,still); expect(s.boss==="awake" && closedAt(b,"L"),"the door stays open");
  Object.assign(ram,{x:px+6,z:pz,does:"aim",t:.2,whole:1,angle:-Math.PI/2}); Object.assign(game.hero,{x:px-1.5,z:pz,hp:100});
  let hit=false; game.rules.enemies=.01;
  run(3,still,()=>{ hit||=ram.does==="stunned"; expect(!bunkerWall(b,ram.x,ram.z,.8),"in a wall"); });
  expect(hit && s.cracks,"it never hit the pillar");
  bossDo(ram,"stunned",9); const hp=ram.hp; hurtZombie(ram,50); expect(hp-ram.hp===100,"weak when stunned");
  hurtZombie(ram,9999); game.zombies=game.zombies.filter(z=>z.hp>0);
  expect(s.boss==="dead" && !closedAt(b,"L"),"beaten");
  Object.assign(game.hero,{x:FINDS.helmet.x,z:FINDS.helmet.z}); expect(interact(localAction()) && found("helmet"),"helmet");
  Object.assign(game.hero,{x:FINDS.ramcoil.x-1,z:FINDS.ramcoil.z}); expect(interact(localAction()) && found("ramcoil"),"coil");
  standBy(b,"g"); game.hero.x+=1.9; expect(useBunker(localAction())==="friend" && game.crew[0].name==="Seven" && s.cell==="open","Seven");
  Object.assign(game.hero,{x:b.x,z:b.spots.L[0][1]-6}); run(5,still);
  expect(Math.hypot(game.crew[0].x-game.hero.x,game.crew[0].z-game.hero.z)<4,"it doesn't come along");
  standBy(b,"E",-1); useBunker(localAction()); expect(!isUnder(game.crew[0].x),"left below");
});
test("The Ram throws a piece of the floor at whoever stays far away, and a pillar stops it",()=>{
  const b=goUnder(), s=bunkerState("nine"); s.power=s.lower=true; game.zombies=game.zombies.filter(z=>z.boss); const ram=bossNow(), [bx,bz]=b.spots.b[0]; s.boss="awake";
  const face=()=>{ Object.assign(ram,{x:bx,z:bz,next:0,turns:1,called:true}); bossDo(ram,"walk",0); };
  let spot=null; for (let a=0;a<6.28 && !spot;a+=.2) { const x=bx+Math.sin(a)*8, z=bz+Math.cos(a)*8; if (cellIn(b,x,z)[1]<b.arena-1 && !bunkerWall(b,x,z,.6) && clearLine(b,bx,bz,x,z,.5)) spot=[x,z]; } expect(spot,"no room");
  Object.assign(game.hero,{x:spot[0],z:spot[1],hp:100}); face(); run(.1,still); expect(ram.does==="grab","it does "+ram.does); run(RAM.grab+RAM.rockFly+.2,still); expect(game.hero.hp<100 && !ram.rock,"missed "+game.hero.hp);
  face(); Object.assign(game.hero,{x:spot[0],z:spot[1],hp:100}); run(RAM.grab+.15,still); expect(ram.rock,"nothing thrown"); game.hero.x+=(bx-spot[0])*.01+2.6*Math.sign(bz-spot[1]||1); const hp=game.hero.hp; ram.next=9; run(RAM.rockFly,still); expect(game.hero.hp===hp || Math.hypot(game.hero.x-spot[0],game.hero.z-spot[1])<RAM.rockLand,"no way to step aside");
  const [px,pz]=b.spots.p[2], dx=px-bx, dz=pz-bz, far=Math.hypot(dx,dz); Object.assign(game.hero,{x:bx+dx/far*(far+1.6),z:bz+dz/far*(far+1.6),hp:100}); bossDo(ram,"rest",9); ram.rock={fromX:bx,fromZ:bz,toX:game.hero.x,toZ:game.hero.z,x:bx,z:bz,t:0}; run(1,still); expect(game.hero.hp===100 && !ram.rock,"through concrete");
  const text=packGame(); game=unpackGame(text); expect(true);
});
test("Stay under the Ram's fists, and after two blows it runs you over",()=>{
  const b=goUnder(), s=bunkerState("nine"); s.power=s.lower=true; game.zombies=game.zombies.filter(z=>z.boss); const ram=bossNow(), [bx,bz]=b.spots.b[0]; s.boss="awake"; Object.assign(ram,{x:bx,z:bz,called:true,next:1}); bossDo(ram,"walk",0);
  const did=[]; run(9,still,()=>{ Object.assign(game.hero,{x:ram.x+1.9,z:ram.z,hp:100}); if (did[did.length-1]!==ram.does) did.push(ram.does); }); const list=did.filter(d=>d!=="walk"&&d!=="rest"); expect(list.slice(0,4).join()==="slam,slam,aim,charge",list.join());
});
test("A word about a boss's move, only the first two times",()=>{
  goUnder(); const ram=bossNow(), say=()=>BOSSES.ram.hint(ram); for (const n of [1,2]) { bossDo(ram,"aim",1); expect(say(),"no word the time "+n); } bossDo(ram,"aim",1); expect(!say(),"it keeps explaining"); bossDo(ram,"grab",1); expect(say().includes("throw"),"the throw"); bossDo(ram,"stunned",1); expect(say()==="Hit it now","stunned");
});
test("A boss you leave sleeps again, and being knocked out takes you home",()=>{
  const b=goUnder(), s=bunkerState("nine"); s.power=s.lower=true;
  game.zombies=game.zombies.filter(z=>z.boss); Object.assign(game.hero,{x:b.x,z:b.z-10}); run(1,still);
  expect(s.boss==="awake","asleep"); hurtHero(9999); respawn();
  expect(s.boss==="asleep" && !isUnder(game.hero.x) && !bossNow() && !closedAt(b,"L"),"home");
});
test("Companions under the ground: the boss wears them down, and they never stay behind",()=>{
  const b=goUnder(), c=freeSeven(b.x,b.spots.E[0][1]-3); bunkerState("nine").power=true; game.zombies=[];
  standBy(b,"n",2); run(7,still); expect(gap(c,game.hero)<3,"it doesn't follow through the door");
  hurtCrew(c,50); expect(c.condition===70,"condition "+c.condition); c.modules.push("frame"); hurtCrew(c,50); expect(c.condition===55,"the frame");
  issueOrder(c,"Hold"); hurtHero(9999); respawn(); run(1,still); expect(!isUnder(c.x) && !isUnder(c.anchor.x),"left below");
  for(const t of ["Control","Command","Augment"]) game.learned.add(t); expect(!crewFull(),"Seven takes a place"); for(let i=0;i<3;i++) game.crew.push({...c,special:false}); expect(crewFull(),"no limit");
});
test("The Ram's power runs through a whole group",()=>{
  game.zombies=[]; Object.assign(game.hero,{x:0,z:18}); game.nodes.clear();
  const c=freeSeven(0,20); c.modules.push("ram"); game.phase="day";
  const row=[0,1,2].map(i=>Object.assign(oneZombie("walker",0,25+i),{look:100+i,roam:true,idle:9,originX:0,originZ:25})); run(1.2,still);
  expect(row.filter(z=>z.hp<20).length>1,"the run "+row.map(z=>z.hp)+" "+c.x+","+c.z);
});
test("The cage trap: bait it, one walks in, and it goes to the lab",()=>{
  for (const t of ["Analysis","Containment","Cage"]) game.learned.add(t); receive({ore:80,scrap:40,wood:40,stone:40}); carryStock();
  Object.assign(game.hero,{x:12.5,z:16}); game.nodes.clear(); expect(placePiece("cage",8,8),"build: "+whyNot("cage",8,8)); const p=pieceAt(8,8);
  game.cages=[p]; expect(useCage(p)==="baited" && p.bait,"bait");
  Object.assign(game.hero,{x:-10,z:-10}); const z=Object.assign(oneZombie("walker",16,25),{roam:true,idle:9,look:77,originX:16,originZ:25}); game.phase="day";
  run(9,still); expect(p.caught?.length===1 && !game.zombies.includes(z) && game.trapped===1,"it doesn't walk in");
  expect(!removePiece(8,8),"removed with one inside"); expect(useCage(p)==="nopod","without a module");
  Object.assign(game.hero,{x:12.5,z:20}); expect(placePiece("cell12",8,10),"module: "+whyNot("cell12",8,10));
  expect(useCage(p)==="moved" && pods()[0].subject.look===77 && pods()[0].subject.condition===100 && !p.caught.length,"to the lab");
  const copy=makeWhole(JSON.parse(JSON.stringify(game,packValue),unpackValue)); expect(copy.trapped===1 && copy.version===STATE_VERSION,"saved");
});
test("An older save goes on at the first goal that isn't done",()=>{
  placePiece("bench",1,2); game.learned.add("Survival");
  const old=JSON.parse(JSON.stringify(game,packValue),unpackValue); Object.assign(old,{version:5,goal:26,day:9,houseLevel:1,decoded:true,found:new Set(["battery","wire"]),radio:{fixed:true,amp:true,heard:["farm","town","twelve","echo12"]}}); delete old.bunkers;
  game=makeWhole(old); expect(game.goal===6 && game.goalSkip,"start"); updateGoals(9); expect(/Infection Analysis/.test(GOALS[game.goal][0]),GOALS[game.goal][0]);
});
test("Site Nine calls when the first companion stands, and shows on the map",()=>{
  game.radio.fixed=game.radio.amp=true; game.radio.heard=["farm","town","twelve","echo12"]; game.decoded=true;
  expect(!waitingSignal(),"too early"); freeSeven(0,9); expect(waitingSignal()?.id==="nine","no call"); game.radio.heard.push("nine"); expect(leads().some(l=>l.id==="nine"),"no lead");
});
test("The radio and the map open whatever you have heard: every lead has words",()=>{
  game.radio.fixed=true; game.radio.heard=SIGNALS.map(s=>s.id); game.supply={x:50,z:50,day:game.day}; game.drops.push({kind:"pickup",supply:true,x:50,z:50,slots:[]});
  const all=leads(); expect(all.some(l=>l.id==="landing") && all.length>4,"too few"); for (const l of all) expect(leadWords(l)?.length>5,l.id+" says nothing");
  game.radio.fixed=false; for (const l of leads()) expect(leadWords(l).length>5,l.id);
});
// Site Four: another plan, a key card, and a boss that is fed by loudspeakers.
function goFour() {
  Object.assign(game.hero,{x:150,z:165.4}); growLand();
  expect(useBunker(localAction())==="down" && bunkerNow()===BUNKERS.four,"the hatch");
  return BUNKERS.four;
}
function studio() {                      // in the hall, awake, nobody else there
  const b=goFour(), s=bunkerState("four"); s.open=s.power=s.lower=true;
  game.zombies=game.zombies.filter(z=>z.boss); Object.assign(game.hero,{x:b.x,z:b.spots.L[0][1]-6,hp:100}); run(2.3,still);
  expect(s.boss==="awake","asleep");
  return {b,s,boss:bossNow()};
}
test("Site Four: the card, the generator, the tape, the lower door",()=>{
  const b=goFour(), s=bunkerState("four"), way=(letter,off=0)=>{ ways.clear(); return stepsTo(b,game.hero,{x:b.spots[letter][0][0],z:b.spots[letter][0][1]+off}); };
  expect(b.infected.every(([,i,j])=>letterAt(b,i,j)===".") && b.nodes.every(([,i,j])=>letterAt(b,i,j)==="."),"something stands in a wall");
  game.zombies=game.zombies.filter(z=>z.boss);
  expect(way("c",-2)>0 && way("k",2)<0 && way("n",2)<0,"which doors are open");
  const [cx,cz]=b.spots.C[0]; Object.assign(game.hero,{x:cx+1.6,z:cz}); expect(useBunker(localAction())==="nocard","without a card");
  standBy(b,"c",-1.6); expect(useBunker(localAction())==="card","card");
  Object.assign(game.hero,{x:cx+1.6,z:cz}); expect(useBunker(localAction())==="carddoor" && way("k",2)>0,"card door");
  standBy(b,"k",2.4); expect(useBunker(localAction())==="power" && way("n",2)>0,"power");
  standBy(b,"n",2); expect(useBunker(localAction())==="tape" && found("tape") && !found("notes") && useBunker(localAction())==="lower" && way("b",3)>0,"desk");
  growLand(); expect([...game.nodes.values()].filter(n=>isUnder(n.x)).length===b.nodes.length,"things to search");
});
test("The Howler: a pillar saves you, cut cables make it weak",()=>{
  const {b,s,boss}=studio(), [px,pz]=b.spots.p[4], dx=px-boss.x, dz=pz-boss.z, far=Math.hypot(dx,dz);
  const at=k=>Object.assign(game.hero,{x:boss.x+dx/far*k,z:boss.z+dz/far*k,hp:100});
  at(far-3); bossDo(boss,"shout",.1); boss.mark=boss.hp; run(.2,still); expect(game.hero.hp<90,"the shout misses");
  at(far+1.8); bossDo(boss,"shout",.1); boss.mark=boss.hp; run(.2,still); expect(game.hero.hp===100,"through concrete");
  let hp=boss.hp; hurtZombie(boss,100); expect(hp-boss.hp<15,"it feels everything");
  const home=[boss.x,boss.z]; run(3,still); expect(boss.x===home[0] && boss.z===home[1],"it left its cables");
  game.rules.enemies=.01;
  for (const [x,z] of b.spots.S) { Object.assign(game.hero,{x:x+(x<b.x?1.8:-1.8),z,hp:100}); expect(!walkBlocked(game.hero.x,z,.4) && localAction()?.kind==="speaker","can't reach a cable"); useBunker(localAction()); }
  expect(speakersLeft(b)===0 && boss.does==="stunned","freed"); hp=boss.hp; hurtZombie(boss,100); expect(hp-boss.hp===200,"not weak");
  bossDo(boss,"shout",1); boss.mark=boss.hp; hurtZombie(boss,130); run(.1,still); expect(boss.does==="stunned","its shout can't be broken");
  bossDo(boss,"walk",0); boss.next=9; boss.leapNext=0; Object.assign(game.hero,{x:b.x-9,z:b.spots.b[0][1],hp:100}); Object.assign(boss,{x:b.x,z:b.spots.b[0][1]});
  let flew=false; run(1.6,still,()=>{ flew||=boss.does==="fly"; expect(!bunkerWall(b,boss.x,boss.z,.6),"in a wall"); }); expect(flew && Math.abs(boss.x-game.hero.x)<4,"no leap");
  hurtZombie(boss,99999); game.zombies=game.zombies.filter(z=>z.hp>0); expect(s.boss==="dead","beaten");
  Object.assign(game.hero,{x:FINDS.voicebox.x,z:FINDS.voicebox.z}); expect(interact(localAction()) && found("voicebox"),"its voice");
});
test("Leave the Howler, and its cables are whole again",()=>{
  const {b,s}=studio(), [x,z]=b.spots.S[0]; Object.assign(game.hero,{x:x+1.8,z}); useBunker(localAction()); expect(s.cut.length===1,"cut");
  hurtHero(9999); respawn(); expect(s.boss==="asleep" && !s.cut.length,"still cut");
});
test("Guards: light blows lose half, heavy ones go through",()=>{
  const z=oneZombie("guard",0,20); hurtZombie(z,20); expect(z.hp===75,"light "+z.hp); hurtZombie(z,60); expect(z.hp===15,"heavy "+z.hp);
});
test("The Howler's voice: a group stands still",()=>{
  game.zombies=[]; Object.assign(game.hero,{x:0,z:18}); game.nodes.clear(); game.phase="day";
  const c=freeSeven(0,20); c.modules.push("howl"); const row=[0,1,2].map(i=>Object.assign(oneZombie("walker",-2+i*2,27),{roam:true,idle:9,originX:0,originZ:27}));
  run(.1,still); expect(row.every(z=>z.stun>2) && c.breath>12,"they walk on"); const at=row[0].z; run(1.5,still); expect(row[0].z===at,"moved");
});
test("One word for the whole team",()=>{
  const a=freeSeven(0,12), c=freeSeven(2,12); expect(nextOrder()==="Hold" && orderAll("Hold")===2 && a.order==="Hold" && c.order==="Hold","hold"); expect(nextOrder()==="Follow" && orderAll("Follow")===2 && a.order==="Follow","follow");
  c.modules.push("worker"); c.order="Gather"; orderAll("Hold"); expect(c.order==="Gather" && a.order==="Hold","the worker stopped");
});
test("Site Four calls after the Ram is beaten",()=>{
  game.radio.fixed=game.radio.amp=true; game.radio.heard=["farm","town","twelve","echo12","nine"]; expect(!waitingSignal(),"too early");
  game.found.add("ramcoil"); expect(listen().id==="after" && listen().id==="four" && leads().some(l=>l.id==="four"),"no call");
});
// A closed ring of palisades around the house, all of one kind.
function ring(kind,far,leave=()=>false) {
  game.nodes.clear(); Object.assign(game.hero,{x:0,z:40}); receive({wood:1900,stone:1900});
  for (let i=-far;i<=far;i++) for (const [x,z] of [[i,-far],[i,far],[-far,i],[far,i]]) if (!pieceAt(x,z) && !leave(x,z)) expect(placePiece(kind,x,z),whyNot(kind,x,z));
  Object.assign(game.hero,{x:0,z:100});
}
test("They find the gap you leave, and walk through it",()=>{
  ring("wall",6,(x,z)=>x===-6 && z===0);
  const z=oneZombie("walker",22,0); z.look=5; run(36,still,()=>expect(!solidAt(z.x,z.z,.4) || solidAt(z.x,z.z,.4)==="house","in a wall"));
  expect([...game.pieces.values()].every(p=>p.kind!=="wall" || p.hp===150),"it broke something"); expect(game.houseHp<houseMost(),"not at the house "+z.x+","+z.z);
});
test("Without a gap they go for the weakest spot, and a brute goes straight on",()=>{
  ring("stone",6); const weak=pieceAt(0,6); weak.hp=30;
  const z=oneZombie("walker",22,0); z.look=5; run(25); expect(!pieceAt(0,6) && [...game.pieces.values()].filter(p=>p.kind==="stone").length===47,"not the weak one: "+game.pieces.size);
  game.zombies=[]; const big=oneZombie("big",22,0); big.look=5; run(20); expect(!pieceAt(6,0) || pieceAt(6,0).hp<340,"the brute went around "+big.x+","+big.z);
});
test("Climbers get over wood, but not over stone",()=>{
  ring("wall",6); let z=oneZombie("climber",20,0); z.look=5; run(15); expect(Math.max(Math.abs(z.x),Math.abs(z.z))<10 && [...game.pieces.values()].filter(p=>p.kind==="wall").length===48 && game.houseHp<houseMost(),"it stays outside "+z.x+","+z.z);
  for (const p of game.pieces.values()) { p.kind="stone"; p.hp=340; } game.zombies=[]; z=oneZombie("climber",20,0); z.look=5; run(9); expect(z.x>11,"over stone");
  const copy=unpackGame(packGame(game)); expect(copy.zombies[0].kind==="climber","saved");
});
test("A gas carrier goes off at your wall, or where you stop it",()=>{
  ring("wall",6); const z=oneZombie("gas",18,0), near=oneZombie("walker",60,60); z.look=near.look=5; run(9); expect(z.hp<=0 && pieceAt(6,0)?.hp!==150,"no bang");
  game.zombies=[]; const a=oneZombie("gas",30,30), b=oneZombie("gas",32,30), c=oneZombie("walker",31,31), far=oneZombie("walker",40,30); hurtZombie(a,500); game.zombies=game.zombies.filter(q=>q.hp>0); game.toSpawn=[]; run(.6);
  expect(b.hp<=0 && c.hp<=0 && far.hp===60,"the row "+b.hp+" "+c.hp+" "+far.hp);
});
test("The warning names kinds that come for the first time",()=>{
  expect(newTonight(3).length===0 && newTonight(6).join()==="big" && newTonight(9).join()==="climber" && newTonight(12).sort().join()==="gas,guard","who "+newTonight(9)+" "+newTonight(12));
});
test("House walls and traps come back from a save",()=>{
  placePiece("houseDoor",8,8,"x"); edgeAt(8,8,"x").open=true; placePiece("wire",8,4);
  const a=packGame(game); game=unpackGame(a);
  expect(packGame(game)===a && edgeAt(8,8,"x").open && pieceAt(8,4).kind==="wire","changed");
  const old=unpackValueDeep(a); delete old.edges; delete old.houseLevel;
  game=makeWhole(old); expect(game.edges.size===0 && houseMost()===500,"a 0.7 save");
});

if (!inBrowser) test("A save from 0.5 opens with everything in it",()=>{
  const old=unpackValueDeep(require("fs").readFileSync(__dirname+"/old-save.json","utf8"));
  game=makeWhole(old); growLand();
  run(1); expect(/battery/.test(goalNow().text),"goal "+goalNow().text); game=makeWhole(unpackValueDeep(require("fs").readFileSync(__dirname+"/old-save.json","utf8"))); growLand();
  expect(game.day===5 && game.hero.x===3 && game.houseHp===410,"day, place or house");
  expect(carried("wood")===1234 && carried("scrap")===77 && game.slots[0].key==="axe" && game.slots[5].key==="food","pack");
  expect(game.gear.back.key==="pack" && game.slots.length===36 && game.gear.torso.key==="vest" && carried("jacket")===1,"clothes");
  expect(countIn(game.chest.slots,"ore")===40 && countIn(pieceAt(4,4).slots,"stone")===300,"storage");
  expect(game.pieces.size===7 && game.layers.size===2 && game.learned.has("Survival") && pieceAt(5,4).growth===.4,"base");
  run(5);
  expect(game.phase!=="lost","does not run");
});
if (!inBrowser) test("A browser without IndexedDB keeps a save that can be exported to a file",()=>{
  const vm=require("vm"), fs=require("fs"), status={};
  const context=vm.createContext({game,STATE_VERSION,packGame,flat:true,playing:false,panel:"",el:()=>status});
  vm.runInContext(fs.readFileSync(__dirname+"/saves.js","utf8"),context);
  vm.runInContext('started=true; writeSave("auto"); writeSave("manual");',context);
  const rows=vm.runInContext("records",context);
  expect(rows["1/auto"]?.state && rows["1/manual"]?.state,"no save exists to export");
  const restored=unpackGame(rows["1/manual"].state);
  expect(restored.day===game.day && countIn(restored.slots,"wood")===carried("wood"),"the fallback save cannot be loaded");
});
if (!inBrowser) test("A world you deleted stays deleted when you leave it, unless you save it yourself",()=>{
  freshGame(); const vm=require("vm"), fs=require("fs"), said=[], context=vm.createContext({game,STATE_VERSION,packGame,flat:true,playing:false,panel:"",el:()=>({})});
  vm.runInContext(fs.readFileSync(__dirname+"/saves.js","utf8"),context);
  const keys=code=>vm.runInContext(code+";Object.keys(records).sort().join()",context);
  expect(keys('started=true;writeSave("auto")')==="1/auto","no autosave"); expect(keys('deletePlace(1);writeSave();writeSave("auto")')==="","it comes back: "+keys(""));
  expect(keys('records["1/manual"]={state:"x",date:1};writeSave("manual")')==="1/manual,2/manual","your own save is refused, or lands on somebody else's: "+keys(""));
  expect(keys('writeSave("auto")')==="1/manual,2/auto,2/manual","no autosaves after that: "+keys(""));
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

test("Site Twelve needs the second transmission, the Warden and a return to the cabin",()=>{
  expect(!research("Analysis") && !takeFind("neural"),"early unlock");
  game.radio={fixed:true,amp:true,heard:["farm","town","twelve"]};
  expect(listen().id==="echo12" && leads().some(l=>l.id==="echo12"),"signal");
  Object.assign(game.hero,spotIn("Site Twelve",-1,3,2));
  wakeWarden(); wakeWarden();
  const w=game.zombies.find(z=>z.warden);
  expect(w && game.zombies.length===1 && !walkBlocked(w.x,w.z,.4) && !takeFind("neural"),"warden");
  hurtZombie(w,w.hp); updateZombies(1/60);
  Object.assign(game.hero,spotIn("Site Twelve",-1,4,4));
  expect(interact(findNear()) && carried("phaseCore")===SITE_REWARD && !decodePlans(),"recovery");
  game=unpackGame(packGame());
  Object.assign(game.hero,{x:2,z:0});
  expect(decodePlans() && research("Analysis") && !research("Interface"),"research gate");
});
function testLab() {
  game.decoded=true; receive({phaseCore:6,circuit:16,ore:20});
  expect(research("Analysis") && placePiece("scopeDesk",-1,3),"desk");
  for(const key of ["Interface","Containment","Control","Command","Augment","Worker"]) expect(research(key),key);
  for(const [key,i,j] of [["rigBench",1,2],["cell12",2,3],["partsBin",0,4]])
    expect(placePiece(key,i,j),key+" "+whyNot(key,i,j));
  addZombie("big",0,6,{rising:0});
  expect(!contain(),"brute eligible");
  addZombie("runner",0,5,{rising:0});
  expect(contain() && !removePiece(2,3),"capture");
  game.zombies=[];
}
test("Containment survives loading, needs a station and creates a named companion",()=>{
  testLab();
  game=unpackGame(packGame());
  const c=subjects()[0];
  game.hero.x=20;
  expect(!fitRig(c,"link"),"remote modification");
  game.hero.x=0;
  expect(fitRig(c,"link") && !fitRig(c,"link") && !pods()[0].subject,"activation");
  c.name="Relay"; issueOrder(c,"Follow");
  game.hero.x=-7;
  for(let i=0;i<180;i++) updateCrew(1/60);
  expect(gap(c,game.hero)<2,"follow");
  issueOrder(c,"Guard"); const target=addZombie("walker",c.x,c.z+1,{rising:0});
  updateCrew(.1);
  expect(target.hp<target.maxHp && c.condition<100,"guard");
  const saved=unpackGame(packGame()).crew[0];
  expect(saved.name==="Relay" && saved.order==="Guard" && saved.xp && saved.modules.includes("link"),"save");
});
test("A worker gathers, saves its load, waits at a full store and resumes",()=>{
  testLab();
  const c=subjects()[0];
  expect(fitRig(c,"link") && fitRig(c,"worker"),"worker");
  game.nodes=new Map([["-3,2",{cx:-3,cz:2,x:-6,z:4,kind:"tree"}]]);
  const box=game.pieces.get("0,4");
  box.slots=box.slots.map(()=>newStack("axe"));
  expect(issueOrder(c,"Gather","tree","0,4"),"order");
  for(let i=0;i<600;i++) updateCrew(1/60);
  expect(c.cargo.wood===25 && c.task==="Storage full","cargo "+c.task+" "+c.x+","+c.z);
  game=unpackGame(packGame());
  const store=game.pieces.get("0,4");
  store.slots[0]=null;
  for(let i=0;i<300;i++) updateCrew(1/60);
  expect(countIn(store.slots,"wood")===25 && !loadOf(game.crew[0]) && game.crew[0].job.store==="0,4","delivery");
});

test("An older save with the original call gets the follow-up without losing its cabin",()=>{
  game.houseLevel=2;
  game.radio={fixed:true,amp:true,heard:["farm","town","twelve"]};
  const old=unpackValueDeep(packGame());
  for(const key of ["crew","decoded","wardenDown"]) delete old[key];
  game=unpackGame(old);
  expect(!game.decoded && !game.crew.length && game.houseLevel===2 && waitingSignal()?.id==="echo12","upgrade");
});
test("A companion follows through an open cabin door in both directions",()=>{
  testLab();
  const c=subjects()[0];
  expect(fitRig(c,"link"),"activation");
  game.doorOpen=true;
  game.hero.z=-1;
  for(let i=0;i<120;i++) updateCrew(1/60);
  expect(homeInterior(c.x,c.z),"stayed outside");
  game.hero.z=8;
  for(let i=0;i<180;i++) updateCrew(1/60);
  expect(c.z>5,"stuck inside");
});
test("A companion takes a detour around a trunk and returns to the settlement",()=>{
  testLab();
  const c=subjects()[0];
  fitRig(c,"link");
  c.x=-10; c.z=4;
  game.nodes.set("-3,2",{cx:-3,cz:2,x:-6,z:4,kind:"tree"});
  issueOrder(c,"Home");
  for(let i=0;i<400;i++) {
    updateCrew(1/60);
    expect(!solidNode(c.x,c.z,.32),"walked through tree");
  }
  expect(gap(c,HOME)<1.5,"stopped at "+c.x+","+c.z);
});

test("Removing a rig cannot lose cargo or unlink a companion",()=>{
  testLab();
  const c=subjects()[0];
  expect(fitRig(c,"link") && fitRig(c,"cargo"),"attach");
  c.cargo.wood=55;
  expect(!detachRig(c,"link") && !detachRig(c,"cargo"),"lost equipment");
  c.cargo={};
  expect(detachRig(c,"cargo") && limitOf(c)===CREW.capacity,"remove");
});
function gridYard() {
  game.nodes.clear();
  receive({steel:50,plank:40,circuit:20,ore:20});
  expect(!research("Grid") && !canPlace("press",2,3),"too early");
  for(const key of ["Survival","Construction","Machines","Grid","Lines"]) expect(research(key),key);
}
function plant(kind,x,z,turn=0) {
  game.rotation=turn*Math.PI/2;
  expect(placePiece(kind,x,z),kind+" "+whyNot(kind,x,z));
  return pieceAt(x,z);
}
function factoryTime(seconds) {
  for(let i=0;i<seconds*60;i++) updateStructures(1/60);
}
test("Poles carry power across a field, lights go on at dusk, and every machine makes everything it promises",()=>{
  gridYard(); for (const t of Object.keys(TECHS)) game.learned.add(t); game.homes.yard={name:"Yard",x:0,z:0,half:900,reach:0}; game.slots=emptySlots(300); receive({wood:900,stone:900,scrap:900,steel:200,cable:200,bolts:200,lightbulb:30,sheet:200,motor:20,bearing:20,block:90,circuit:40,glass:40,plank:90,drive:9,cell:20,plastic:40,oil:9,tube:40,toolbox:1});
  const put=(k,x,z)=>{ Object.assign(game.hero,{x:x*2,z:z*2+3}); return plant(k,x,z); };
  game.elapsed=60; const rack=put("solarRack",12,12), bank=put("bank",13,12), lamp=put("gridLight",32,12); factoryTime(2); expect(powerIslands().length===2,"joined through the air");
  put("powerPole",17,12); put("powerPole",28,12); factoryTime(5); expect(powerIslands().length===1 && cables().length===3,"islands "+powerIslands().length+" cables "+cables().length); expect(!lamp.powered && bank.charge>0,"lamp by day"); game.phase="night"; const c=bank.charge; factoryTime(3); expect(lamp.powered && bank.charge<c,"lamp at night"); game.phase="day"; game.elapsed=60;
  for (let i=0;i<4;i++) put("solarRack",12+i,14); let k=0; for (const kind of ["crusher","recycler","fabricator","assembler"]) { const m=put(kind,20+2*k++,14); SETTINGS.pieces[kind].makes.forEach((job,n)=>{ m.slots.fill(null); setMachine(m,String(n+1)); for (const [key,x] of Object.entries(job.needs)) { expect(ITEMS[key],key); putIn(m.slots,newStack(key,x)); } bank.charge=360; factoryTime(job.time+3); for (const [key,x] of Object.entries(job.gives)) expect(ITEMS[key] && countBox(m.slots,key)===x,kind+" "+n+" "+key+" "+plantStatusText(m)); }); }
  function plantStatusText(m) { return JSON.stringify([m.powered,m.job,m.left,m.slots.filter(Boolean)]); }
});
test("Powered control masts let you lead more than twenty, and without power the last ones stand still",()=>{
  gridYard(); for (const t of Object.keys(TECHS)) game.learned.add(t); game.homes.yard={name:"Yard",x:0,z:0,half:900,reach:0}; game.slots=emptySlots(300); receive({steel:200,cable:200,circuit:90,drive:30,scrap:200,glass:90,toolbox:1,cell:60,plastic:40}); const put=(k,x,z)=>{ Object.assign(game.hero,{x:x*2,z:z*2+3}); return plant(k,x,z); }; game.elapsed=60;
  const base=crewLimit(); for (let i=0;i<4;i++) put("solarRack",12+i,12); const masts=[]; for (let i=0;i<6;i++) masts.push(put("controlMast",12+i,14)); factoryTime(3); expect(base===8 && crewLimit()===8+18,"limit "+base+" "+crewLimit());
  game.crew=Array.from({length:23},(_,i)=>({name:"E"+i,kind:"walker",look:i,condition:100,modules:["link"],cargo:{},order:"Follow",team:0,xp:0,x:20+i%6*1.5,z:36+Math.floor(i/6)*1.5,angle:0,wait:0,delay:0,scan:0,path:[],anchor:{x:20,z:36},task:""})); Object.assign(game.hero,{x:20,z:60}); game.zombies=[]; updateCrew(.05); expect(!game.crew.some(c=>/No signal/.test(c.task)),"signal"); for (const m of masts) setMachine(m,"pause"); factoryTime(2); updateCrew(.05); expect(game.crew.filter(c=>/No signal/.test(c.task)).length===15,"without power: "+game.crew.filter(c=>/No signal/.test(c.task)).length);
});
test("Solar charges only its own island and batteries keep a press running at night",()=>{
  gridYard();
  const rack=plant("solarRack",1,3), bank=plant("bank",2,3), distant=plant("bank",10,3);
  const press=plant("press",3,3);
  factoryTime(6);
  expect(bank.charge===36 && !distant.charge && powerIslands().length===2,"isolation or charge "+bank.charge);
  game.phase="night";
  putIn(press.slots,newStack("scrap",6));
  factoryTime(7);
  expect(countBox(press.slots,"steel")===1 && bank.charge<36 && !rack.powered,"night production");
  removePiece(1,3); removePiece(2,3);
  expect(powerIslands().length===2,"rebuild");
});
test("A power cut pauses a saved batch without losing its ingredients",()=>{
  gridYard();
  const engine=plant("dynamo",-1,4), machine=plant("press",0,4);
  putIn(engine.slots,newStack("wood",2));
  factoryTime(2);
  expect(countBox(engine.slots,"wood")===2,"idle burn");
  putIn(machine.slots,newStack("scrap",6)); factoryTime(3);
  setMachine(engine,"pause"); factoryTime(1);
  const left=machine.left;
  expect(left>0 && left<6 && countBox(engine.slots,"wood")===1,"fuel or cycle");
  game=unpackGame(packGame());
  const press=pieceAt(0,4);
  factoryTime(8);
  expect(press.left===left && countBox(press.slots,"scrap")===6,"work during blackout");
  setMachine(pieceAt(-1,4),"pause"); factoryTime(6);
  expect(countBox(press.slots,"steel")===1 && !countBox(press.slots,"scrap"),"resume");
});
test("Belts face the arrows and back up safely at a full store",()=>{
  gridYard();
  plant("solarRack",-2,4);
  const src=plant("shelf",-2,5), a=plant("conveyor",-1,5,1), b=plant("conveyor",0,5,1), dest=plant("shelf",1,5);
  putIn(src.slots,newStack("wood",6));
  dest.slots.fill(null); dest.slots=dest.slots.map(()=>newStack("axe"));
  factoryTime(2); expect(countBox(src.slots,"wood")===6,"lost cargo");
  dest.slots[0]=null; factoryTime(3);
  expect(countBox(dest.slots,"wood")===3 && countBox(src.slots,"wood")===3 && a.powered && b.powered,"delivery");
  expect(removePiece(0,5),"break line");
  plant("conveyor",0,5,3);
  factoryTime(3);
  expect(countBox(src.slots,"wood")===3,"wrong direction");
});
test("A conveyor can unload finished goods after the machine recipe is changed",()=>{
  gridYard();
  const press=plant("press",1,5), dest=plant("shelf",1,7);
  plant("conveyor",1,6); plant("solarRack",2,4);
  dest.slots.fill(newStack("axe"));
  setMachine(press,"4"); putIn(press.slots,newStack("scrap",4));
  factoryTime(6);
  expect(countBox(press.slots,"nails")===10,"first batch did not finish");
  setMachine(press,"5");
  putIn(press.slots,newStack("steel",1));
  dest.slots[0]=null;
  factoryTime(2);
  const shipped=countBox(dest.slots,"nails");
  expect(shipped>0 && countBox(press.slots,"nails")+shipped===10,"previous finished batch is stuck");
  expect(countBox(press.slots,"steel")===1 && !countBox(dest.slots,"steel"),"new recipe input was stolen");
});
test("A worker bin feeds a press that sends only finished parts to a shelf",()=>{
  gridYard(); game.learned.add("Analysis");
  const bin=plant("partsBin",1,3), press=plant("press",1,5), shelf=plant("shelf",1,7);
  plant("conveyor",1,4); plant("conveyor",1,6); plant("solarRack",2,4);
  setMachine(press,"2");
  for(const [key,n] of [["wood",30],["scrap",2],["steel",1]]) putIn(bin.slots,newStack(key,n));
  factoryTime(13);
  expect(countBox(shelf.slots,"gears")===2 && countBox(bin.slots,"wood")===30,"recipe routing");
  Object.assign(game.hero,{x:2,z:12});
  setMachine(press,"upgrade");
  expect(press.motor && !countBox(shelf.slots,"gears"),"upgrade");
  const old=unpackGame(packGame());
  expect(old.pieces.get("1,5").motor && old.pieces.get("1,5").recipe===2,"machine save");
});

test("Tracking a saved pin leaves the horde alarm in charge",()=>{
  expect(markSpot(52,-80) && !markSpot(Infinity,0),"coordinates");
  changePin(1,"name","Water tower");
  game=unpackGame(packGame());
  expect(fieldGoal().at.name==="Water tower","lost marker");
  game.day=hordeEvery(); game.phase="night";
  expect(fieldGoal().hot && fieldGoal().at===HOME,"warning hidden");
  changePin(1,"remove");
  expect(!trackedPin() && !game.pins.length,"remove");
});
test("A full map can reuse a removed pin number",()=>{
  for(let i=0;i<MAP_PINS;i++) expect(markSpot(i*10,8),"pin");
  expect(!markSpot(-44,13) && markSpot(10,8) && game.tracking===2,"limit");
  changePin(2,"remove");
  expect(markSpot(-44,13) && game.tracking===2,"reuse");
});

test("Workers keep gathering at another place while you are far away, also after loading",()=>{
  testLab(); game.zombies=[]; game.animals=[];
  Object.assign(game.hero,{x:-110,z:-40}); growLand();
  const tree=[...game.nodes.values()].filter(n=>n.kind==="tree" && !n.returnDay).sort((a,b)=>gap(a,game.hero)-gap(b,game.hero))[0], spot=[[2,0],[0,2],[-2,0],[0,-2],[2,2],[-2,-2]].map(([a,b])=>[tree.cx+a,tree.cz+b]).find(([a,b])=>!game.nodes.has(a+","+b) && crewClear(a*2,b*2));
  Object.assign(game.hero,{x:spot[0]*2+1.9,z:spot[1]*2+1.9});
  const key=spot.join(), box={...JSON.parse(JSON.stringify(pieceAt(0,4))),cx:spot[0],cz:spot[1],x:spot[0]*2,z:spot[1]*2}; box.slots=box.slots.map(()=>null); game.pieces.set(key,box);
  const c=freeSeven(game.hero.x,game.hero.z); c.modules.push("worker"); expect(issueOrder(c,"Gather","tree",key),"order");
  Object.assign(game.hero,{x:200,z:-60}); growLand();
  expect(land.blocks.size<700 && game.nodes.has(tree.cx+","+tree.cz),"the trees there are gone");
  for(let i=0;i<1200;i++) { growLand(); updateCrew(.05); }
  const first=countBox(game.pieces.get(key).slots,"wood"); expect(first>0,"no wood: "+c.task);
  game=unpackGame(packGame()); Object.assign(game.hero,{x:200,z:-60}); growLand();
  for(let i=0;i<1600;i++) { growLand(); updateCrew(.05); }
  const more=countBox(game.pieces.get(key).slots,"wood"), one=game.crew.find(f=>f.special); expect(more>first,"stopped after loading: "+one.task);
  issueOrder(one,"Hold"); growLand(); expect(!game.nodes.has(tree.cx+","+tree.cz),"kept for nobody");
});

test("A builder mends walls with materials from its store, keeps away from the infected and waits when nothing is left",()=>{
  testLab(); game.animals=[]; game.zombies=[];
  for (const x of [3,4,5]) expect(placePiece("wall",x,7),"wall "+x);
  const walls=[3,4,5].map(x=>pieceAt(x,7)), box=pieceAt(0,4), c=freeSeven(2,9); walls.forEach(w=>w.hp=10);
  Object.assign(game.hero,{x:3,z:10}); expect(!issueOrder(c,"Gather","mend","0,4"),"without the module"); c.modules.push("worker");
  expect(issueOrder(c,"Gather","mend","0,4") && c.role==="Builder","order"); box.slots=box.slots.map(()=>null);
  for(let i=0;i<60;i++) updateCrew(.05); expect(c.task==="Needs materials in its store","empty store: "+c.task);
  const cost=scaled(SETTINGS.pieces.wall.cost,SETTINGS.repairFraction); for (const [key,n] of Object.entries(cost)) putIn(box.slots,newStack(key,n*2));
  for(let i=0;i<900;i++) updateCrew(.05); expect(walls.filter(w=>w.hp===w.maxHp).length===2 && !countBox(box.slots,Object.keys(cost)[0]) && game.mended===2,"two mended, "+c.task);
  for (const [key,n] of Object.entries(cost)) putIn(box.slots,newStack(key,n*3)); addZombie("walker",8,16.5,{rising:0});
  for(let i=0;i<300;i++) updateCrew(.05); expect(walls.some(w=>w.hp===10),"beside an infected"); game.zombies=[];
  game=unpackGame(packGame()); for(let i=0;i<900;i++) updateCrew(.05);
  expect([3,4,5].every(x=>pieceAt(x,7).hp===pieceAt(x,7).maxHp),"after loading"); const one=game.crew[0]; expect(one.task==="Nothing to repair" && !loadOf(one),"walls done: "+one.task);
  game.houseHp=houseMost()*.5; for (const [key,n] of Object.entries(SETTINGS.houseRepair)) putIn(pieceAt(0,4).slots,newStack(key,n*2)); for(let i=0;i<1400;i++) updateCrew(.05);
  expect(game.houseHp===houseMost(),"the cabin "+game.houseHp+" "+one.task); expect(one.task==="Nothing to repair" && !loadOf(one),"then: "+one.task);
});

test("Farm workers wait for seeds, resume after loading and deliver meals",()=>{
  testLab();
  const c=freeSeven(0,5); c.modules.push("worker");
  const box=pieceAt(0,4);
  expect(placePiece("plot",3,5),"plot");
  expect(!issueOrder(c,"Gather","farm","0,4"),"early unlock");
  game.learned.add("Agriculture");
  expect(issueOrder(c,"Gather","farm","0,4"),"order");
  updateCrew(.1);
  expect(c.task==="Waiting for seeds","empty");
  putIn(box.slots,newStack("seed",1));
  for(let i=0;i<200 && !c.cargo.seed;i++) updateCrew(.05);
  expect(c.cargo.seed===1 && !countBox(box.slots,"seed"),"pickup");
  game=unpackGame(packGame());
  const plot=pieceAt(3,5);
  for(let i=0;i<200;i++) updateCrew(.05);
  expect(plot.planted,"plant");
  plot.growth=1;
  for(let i=0;i<200;i++) updateCrew(.05);
  expect(!plot.planted && countBox(pieceAt(0,4).slots,"food")===2,"delivery");
});

test("Farm workers respect greenhouse costs and keep the harvest when storage fills",()=>{
  testLab(); richHouse();
  const c=freeSeven(0,5), box=pieceAt(0,4);
  c.modules.push("worker");
  game.nodes.clear();
  expect(placePiece("greenhouse",4,5),whyNot("greenhouse",4,5));
  const field=pieceAt(4,5);
  putIn(box.slots,newStack("seed",2));
  expect(issueOrder(c,"Gather","farm","0,4"),"order");
  const work=()=>{ for(let i=0;i<300;i++) updateCrew(.05); };
  work();
  expect(!field.planted && countBox(box.slots,"seed")===2,"short");
  putIn(box.slots,newStack("seed",1)); work();
  expect(field.planted && !loadOf(c),"planting");
  box.slots.fill(newStack("wood",1)); field.growth=1; work();
  expect(c.cargo.food===9 && c.task==="Storage full","lost crop");
  box.slots[0]=null; work();
  expect(!loadOf(c) && countBox(box.slots,"food")===9,"retry");
});

test("A companion that lost you catches up, out of sight and on dry land",()=>{
  testLab(); game.nodes.clear();
  const c=freeSeven(0,12); issueOrder(c,"Follow");
  Object.assign(game.hero,{x:90,z:12}); growLand();
  for(let i=0;i<200;i++) { updateCrew(.05); if(gap(c,game.hero)<30) break; }
  const far=gap(c,game.hero);
  expect(far>18 && far<30 && crewClear(c.x,c.z) && !tooDeep(c.x,c.z),"at "+far);
  Object.assign(c,{x:game.hero.x+1,z:12}); issueOrder(c,"Hold"); const {x}=c; Object.assign(game.hero,{x:x+120}); growLand();
  for(let i=0;i<200;i++) updateCrew(.05);
  expect(Math.abs(c.x-x)<2,"one that waits stays");
});

if (!inBrowser) test("Losing pointer capture releases both the touch stick and the attack/build pointer",()=>{
  const vm=require("vm"), fs=require("fs");
  const target=()=>({handlers:{},addEventListener(n,f){this.handlers[n]=f;},setPointerCapture(){},
    firstElementChild:{style:{}},classList:{toggle(){},remove(){}},getBoundingClientRect:()=>({left:0,top:0,width:100})});
  const pad=target(), canvas=target(), attack=target(), body=target();
  const context=vm.createContext({options:{keys:{},touch:"Auto"},playing:true,panel:"",canvas,
    document:{getElementById:()=>pad,body},el:()=>attack,addEventListener(){},matchMedia:()=>({matches:true}),
    wakeSound(){},building:()=>false,toolStarted(){},useTool(){}});
  vm.runInContext(fs.readFileSync(__dirname+"/input.js","utf8")+"\nreadInput=()=>{}; setUpInput(canvas);",context);
  const event={pointerId:1,pointerType:"touch",clientX:95,clientY:50};
  pad.handlers.pointerdown(event);
  expect(vm.runInContext("stick.id===1 && stick.x>0",context),"stick did not move");
  pad.handlers.lostpointercapture?.({...event,type:"lostpointercapture"});
  expect(vm.runInContext("stick.id===null && stick.x===0 && stick.z===0",context),"stick stays down after capture is lost");
  canvas.handlers.pointerdown({...event,pointerId:2});
  expect(vm.runInContext("input.using && viewFinger===2",context),"touch did not start");
  canvas.handlers.lostpointercapture?.({...event,pointerId:2,type:"lostpointercapture"});
  expect(vm.runInContext("!input.using && viewFinger===null",context),"touch keeps using the tool after capture is lost");
  const mouse={...event,pointerId:3,pointerType:"mouse",button:0};
  canvas.handlers.pointerdown(mouse);
  expect(vm.runInContext("input.using && viewFinger===3",context),"mouse did not start");
  canvas.handlers.lostpointercapture?.({...mouse,type:"lostpointercapture"});
  expect(vm.runInContext("!input.using && viewFinger===null",context),"mouse keeps using the tool after capture is lost");
});
testImpact({test,expect,run,still,freshGame,oneZombie});
testVehicles({test,expect,freshGame,oneZombie});testDark({test,expect,run,still,freshGame,oneZombie});testShelter({test,expect,run,still,freshGame});test("A town's street and the road that leads to it meet, and every road has a width", () => {
  for (const line of ROADS) expect(ROAD_KINDS[line.kind]?.half > 1, line.name + " has no width");
  let met = 0;
  for (const key in PLACES) for (const [x, z, w, d] of PLACES[key].streets || []) for (const s of [-1, 1]) {
    const flat = w > d, half = flat ? w : d, at = far => flat ? [x + s * far, z] : [x, z + s * far], road = roadNear(...at(half + 2));
    if (road?.line.kind !== "main" || road.d > 2) continue;
    const tiles = PLACES[key].props.filter(p => /^street/.test(p[0]) && Math.abs(flat ? p[2] - z : p[1] - x) < 1);
    if (!tiles.length) continue;                            // a town in several parts: the street is laid by another part
    const end = Math.max(...tiles.map(p => s * (flat ? p[1] - x : p[2] - z) + 4));
    if (end < half - 20) continue;
    met++; expect(end >= half - .5, key + " stops " + (half - end) + " metres short");
  }
  expect(met >= 6, "only " + met + " street ends looked at");
});
test("You can lead a companion yourself: your body stands still, the signal ends, and pain brings you back",()=>{
  freshGame(); Object.assign(game.hero,{x:12,z:12,hp:100}); freeSeven(14,12); const c=game.crew[0], go=(x,z,more)=>({...still,moveX:x,moveZ:z,aimX:c.x+x*5,aimZ:c.z+z*5,...more});
  expect(startGuide(c)!=="" && !guideNow(),"without the technology"); for (const t of ["Containment","Control","Command"]) game.learned.add(t);
  expect(startGuide(c)==="" && guideNow()===c,"can't start");
  const at=c.x; run(1,go(1,0)); expect(c.x>at+1 && game.hero.x===12,"it doesn't walk, or you do");
  oneZombie("walker",c.x+1.1,c.z); const foe=game.zombies[0], hp=foe.hp; run(.5,go(0,0,{aimX:foe.x,aimZ:foe.z,shooting:true})); expect(foe.hp<hp,"no blow");
  game.zombies=[]; c.condition=100; run(20,go(0,1)); expect(guideNow()===c && gap(c,game.hero)<=GUIDE.reach+.01,"it left the signal: "+gap(c,game.hero));
  expect(!/guid/i.test(JSON.stringify(packGame(game))),"it is in the save");
  game.hero.hp-=6; run(.1,go(0,1)); expect(!guideNow(),"pain doesn't bring you back"); const z=game.hero.z; run(.5,{...still,moveZ:1}); expect(game.hero.z>z+.5,"your hands are not yours again");
  Object.assign(c,{x:game.hero.x+2,z:game.hero.z}); startGuide(c); c.condition=0; run(.1,still); expect(!guideNow(),"a worn out one still obeys"); c.condition=100;
  startGuide(c); freshGame(); run(.1,still); expect(!guideNow(),"it came along into another world");
});
test("The crowd behind the title walks around, stays out of walls and away from you, and is gone in a new game",()=>{
  titleYard();
  const crowd = game.zombies, start = crowd.map(z => [z.x, z.z]), hero = game.hero;
  expect(crowd.length >= 7, "only " + crowd.length + " came");
  for (let i = 0; i < 6000; i++) {
    wanderTitle(.05);
    for (const z of crowd) {
      expect(!solidAt(z.x, z.z, .4), "one stands in a wall or a tree");
      expect(Math.hypot(z.x - hero.x, z.z - hero.z) > 2.5, "one reached you");
      expect(Math.hypot(z.x, z.z) < 22, "one walked off");
    }
  }
  expect(crowd.some((z, i) => Math.hypot(z.x - start[i][0], z.z - start[i][1]) > 3), "nobody moved");
  newGame(5); expect(!game.zombies.length, "they came along into the game");
});
testDrover({test,expect,run,still,freshGame});testOutposts({test,expect,run,still,freshGame});testRaiders({test,expect,run,still,freshGame});testGarrison({test,expect,run,still,freshGame,oneZombie});testGuns({test,expect,run,still,freshGame,oneZombie});testFound({test,expect,run,still,freshGame,oneZombie});testFoundMore({test,expect,freshGame});testHealth({test,expect,run,still,freshGame,oneZombie});testIndustry({test,expect,freshGame,oneZombie});testLoss({test,expect,freshGame});
testMoves({test,expect,freshGame});
testFolk({test,expect,run,still,freshGame});
testPlans({test,expect,run,still,freshGame});
const result = crosses ? crosses + " not working" : "All good";
if (inBrowser) document.getElementById("result").textContent = result;
else { console.log(result); process.exitCode = crosses ? 1 : 0; }
