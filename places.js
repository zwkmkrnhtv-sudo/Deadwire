// Big places worth a trip, the things only they have, and the radio that tells you about them.

// ---------- Where they are ----------

// a and b: how far it reaches left-right and near-far. infected: who is there when you first come.
// nodes: things to search, at even spots. blocks: x, z, half as wide, half as deep. props: model, x, z, turn.
const PLACES = {
  farm:{ name:"Hollow Farm", x:-178, z:-16, a:27, b:20, risk:2, infected:{walker:9,runner:1,big:1},
    nodes:[["hay",-164,-10],["hay",-162,-12],["hay",-176,-24],["hay",-168,-24],["cupboard",-194,-24],["cupboard",-190,-24],["wreck",-198,-6],["herbs",-184,0],["herbs",-180,-2],["herbs",-176,0],["herbs",-172,-2],["berries",-200,-16],["berries",-202,-20],["crate",-160,-22],["debris",-186,-14]],
    blocks:[[-159.5,-26,2.1,2.1],[-187,-4,1.2,2],[-166,-13.5,1.5,1]],
    props:[["silo",-159.5,-26,0],["tractor",-187,-4,.5],["haystack",-166,-13.5,.2],["scarecrow",-178,2,.3],["trough",-180,-19,.1],["windpump",-200,-28,.4],...[0,1,2,3,4,5,6].map(i=>["furrow",-184+i*2.2,-1,0]),...[0,1,2,3,4,5,6,7,8,9,10,11,12].map(i=>["farmFence",-203+i*4,4.2,0]),...[0,1,2,3,4,5].map(i=>["farmFence",-205,2-i*4,1.571])] },
  town:{ name:"Millbrook", x:192, z:-62, a:34, b:27, risk:3, infected:{walker:15,runner:6,big:2},
    nodes:[["cupboard",168,-76],["cupboard",172,-76],["cupboard",196,-76],["cupboard",200,-76],["medbox",184,-58],["medbox",188,-58],["footlocker",182,-76],["footlocker",188,-76],["wreck",178,-66],["wreck",204,-66],["wreck",192,-46],["wreck",164,-48],["wreck",220,-48],["crate",208,-70],["crate",176,-70],["debris",164,-60],["debris",216,-64],["cache",210,-76],["cache",214,-58]],
    blocks:[[196,-65.6,4.6,1.35],[210,-46.5,2.2,1.1],[172,-45.6,2.2,1.1],[161,-68,1,1]],
    props:[...[0,1,2,3,4,5,6,7].flatMap(i=>[["street",164+i*8,-66,0],["street",164+i*8,-47,0]]),["crossing",178,-56.5,0],["crossing",192,-56.5,0],["crossing",206,-56.5,0],["bus",196,-65.6,.12],["car",210,-46.5,.25],["carBurnt",172,-45.6,-.3],["streetLamp",166,-62.6,0],["streetLamp",190,-62.6,0],["streetLamp",214,-62.6,0],["streetLamp",178,-43.6,0],["streetLamp",202,-43.6,0],["waterTower",161,-68,0],["hydrant",186,-62.4,0],["barricade",222,-66,1.571],["barricade",222,-47,1.571],["bench2",182,-70,0],["phoneBox",206,-70.4,0]] },
  twelve:{ name:"Site Twelve", x:44, z:-178, a:23, b:18, risk:4, infected:{walker:8,runner:4,big:1},
    nodes:[["cache",28,-168],["cache",60,-188],["footlocker",32,-184],["footlocker",36,-184],["wreck",58,-170],["crate",30,-172],["salvage",62,-182],["debris",26,-188]],
    blocks:[[44,-190,3.1,2.3],[27,-190,1.5,1.5],[61.5,-165,1.5,1.5],[53,-181,1.35,3.1]],
    props:[["hatch",44,-188.6,0],["watchTower",27,-190,0],["watchTower",61.5,-165,0],["armyTruck",53,-181,.12],["armyTent",34,-185.4,.06],["helipad",36,-171,0],["sandbags",41,-163,0],["sandbags",49,-163,0],["radarDish",60,-191,-.6],...[0,1,2,3,4,5].map(i=>["wireFence",23+i*4,-195.6,0]),...[6,7,8,9,10].map(i=>["wireFence",23+i*4,-195.6,0]),...[0,1,2,3,4].map(i=>["wireFence",21+i*4-.2,-160.4,0]),...[8,9,10].map(i=>["wireFence",21+i*4+.4,-160.4,0]),...[0,1,2,3,4,5,6,7,8].map(i=>["wireFence",20.8,-162.4-i*4,1.571]),...[0,1,2,3,4,5,6,7,8].map(i=>["wireFence",67,-162.4-i*4,1.571])] },
};
// Buildings: name, kind, x, z, risk, the place they belong to.
const PLACE_SITES = [
  ["Farmhouse","farmhouse",-192,-23,0,"farm"],["Barn","barn",-172,-24,0,"farm"],
  ["Diner","diner",170,-75,0,"town"],["Police station","police",184,-75,0,"town"],["Town house","townhouse",198,-75,0,"town"],["Workshop","garage",212,-75,0,"town"],
  ["Radio shop","radioshop",172,-57,0,"town"],["Clinic","clinic",186,-57,0,"town"],["Grocer","store",200,-57,0,"town"],["Row house","townhouse",214,-57,0,"town"],
];
// How far outside a place you are. Below 0 is inside.
const outside = (place, x, z) => Math.max(Math.abs(x - place.x) - place.a, Math.abs(z - place.z) - place.b);
const placeAt = (x, z, more = 0) => { for (const key in PLACES) if (outside(PLACES[key], x, z) < more) return key; return null; };

// ---------- Things there is only one of ----------

const FINDS = {
  battery:{ name:"Car battery", about:"Still holds a charge. For the radio.", x:-55.6, z:7.4, where:"West Garage" },
  wire:{ name:"Copper wire", about:"A whole roll. A good antenna for the radio.", x:26.2, z:31.6, where:"Relay Camp" },
  hens:{ name:"Three hens", about:"Alive and cross. Build them a chicken coop at home.", x:-172.4, z:-25, where:"Hollow Farm" },
  amp:{ name:"Signal amplifier", about:"With this the radio hears much further.", x:171, z:-58.4, where:"Millbrook" },
  board:{ name:"Targeting board", about:"From a police drone. Turrets need one like it.", x:185.4, z:-76.6, where:"Millbrook" },
  notes:{ name:"Doctor's notes", about:"How the control helmets work.", x:9999, z:0, where:"Site Twelve", quiet:true },
  ramcoil:{ name:"The Ram's coil", about:"It made the Ram that strong. Research it at home for your own zombie.", x:998.6, z:-14, where:"Site Twelve", when:()=>bunkerState("twelve").boss==="dead" },
  helmet:{ name:"Control helmet", about:"The only one that still works.", x:1001.4, z:-14, where:"Site Twelve", when:()=>bunkerState("twelve").boss==="dead" },
};
const found = key => game.found.has(key);
function findNear() {
  const { x, z } = game.hero;
  for (const key in FINDS) {
    const f = FINDS[key];
    if (Math.abs(f.x - x) < 2.4 && Math.abs(f.z - z) < 2.4 && !found(key) && (!f.when || f.when())) return { kind: "find", key, x: f.x, z: f.z };
  }
  return null;
}
function takeFind(key) {
  if (!FINDS[key] || found(key)) return false;
  game.found.add(key);
  happened("found", FINDS[key].x, FINDS[key].z, key);
  return true;
}

// ---------- The radio ----------

// It stands in the cabin and is broken at first. Each signal comes in once its time is there, and waits until you listen.
const RADIO = [2.05, -.4];
const SIGNALS = [
  { id:"farm", from:"Hollow Farm", when:()=>true, place:"farm",
    text:["This is Hollow Farm, west of the pines, on the long road.","The fences are down and we had to run. The hens are still in the barn.","If anyone hears this: take them. Please don't let them have the hens."] },
  { id:"town", from:"Millbrook", when:()=>found("hens") || game.day > hordeEvery() + 1, place:"town",
    text:["Millbrook calling, east of the quarry. The power is gone and the streets are full.","The radio shop has an amplifier. With that you could hear the army channel.","The police left a drone behind, too. Somebody clever could use its eyes."] },
  { id:"twelve", from:"Site Twelve", when:()=>game.radio.amp, place:"twelve",
    text:["...all stations. This is Site Twelve, far north, past the old lab.","We taught one of them to listen. It works. The second one we made too strong.","The strong one is loose below. Do not open the lower door. I say again, do not..."] },
  { id:"after", from:"Unknown", when:()=>found("ramcoil"),
    text:["Somebody beat the Ram? Then listen well. Twelve was only the first.","There are more sites. Each one has a thing in it that went wrong, and each one went wrong in its own way.","I will find them for you. Give me time."] },
];
const waitingSignal = () => game.radio.fixed ? SIGNALS.find(s => !game.radio.heard.includes(s.id) && s.when()) : null;
const heard = id => game.radio.heard.includes(id);
const RADIO_PARTS = ["battery", "wire"];
// Works on the radio with what you have. Gives back what happened: "fixed", "stronger", or "" for nothing.
function mendRadio() {
  if (!game.radio.fixed) {
    if (!RADIO_PARTS.every(found)) return "";
    game.radio.fixed = true;
    happened("radio", ...RADIO, "fixed");
    return "fixed";
  }
  if (found("amp") && !game.radio.amp) {
    game.radio.amp = true;
    happened("radio", ...RADIO, "stronger");
    return "stronger";
  }
  return "";
}
function listen() {
  const signal = waitingSignal();
  if (!signal) return null;
  game.radio.heard.push(signal.id);
  happened("signal", ...RADIO, signal.id);
  return signal;
}

// Now and then a crate comes down somewhere. You don't have to go, but it's good things.
const CRATE_GOODS = [["ration",2],["kit",2],["circuit",2],["arrow",30],["patch",2],["ore",20],["seed",8],["food",4],["plank",20],["block",16]];
function supplyDawn() {
  if (game.supply && game.day > game.supply.day + 2) {
    game.drops = game.drops.filter(d => !d.supply);
    game.supply = null;
  }
  if (!game.radio.fixed || game.supply || random() > .6) return;
  for (let tries = 0; tries < 20; tries++) {
    const a = random() * 6.283, far = 70 + random() * 110, x = Math.sin(a) * far, z = Math.cos(a) * far;
    if (placeAt(x, z, 10) || walkBlocked(x, z, 2)) continue;
    const goods = [...CRATE_GOODS], slots = [];
    for (let i = 0; i < 4; i++) { const [key, n] = goods.splice(Math.floor(random() * goods.length), 1)[0]; slots.push({ ...newStack(key), n: Math.max(1, Math.round(n * game.rules.loot)) }); }
    game.supply = { x, z, day: game.day };
    game.drops.push({ kind: "pickup", supply: true, x, z, slots });
    happened("supply", x, z);
    return;
  }
}

// What the radio and the map show. A lead is a rough area: size says how rough.
function leads() {
  const list = [];
  if (!game.radio.fixed) for (const key of RADIO_PARTS) if (!found(key)) list.push({ id: key, name: FINDS[key].where, x: FINDS[key].x, z: FINDS[key].z, size: 12, main: true });
  if (heard("farm") && !found("hens")) list.push({ id: "farm", name: PLACES.farm.name, x: PLACES.farm.x, z: PLACES.farm.z, size: 34, main: true });
  if (heard("town") && !(found("amp") && found("board"))) list.push({ id: "town", name: PLACES.town.name, x: PLACES.town.x, z: PLACES.town.z, size: 42, main: true });
  if (heard("twelve") && !game.friends.length) list.push({ id: "twelve", name: PLACES.twelve.name, x: PLACES.twelve.x + 7, z: PLACES.twelve.z + 6, size: 44, main: true });
  if (game.supply && game.drops.some(d => d.supply)) list.push({ id: "supply", name: "Supply crate", x: game.supply.x + 9, z: game.supply.z - 7, size: 22 });
  return list;
}

// ---------- Who lives there now ----------

// The infected of a place wake when you come close and sleep when you are far away. Those you
// got rid of stay gone for some days.
const REFILL_DAYS = 5;
function placeState(key) {
  const all = Object.entries(PLACES[key].infected).flatMap(([kind, n]) => Array(Math.max(1, Math.round(n * Math.min(1.5, game.rules.hordeSize)))).fill(kind));
  const state = game.places[key] ||= { day: game.day, left: all, awake: false };
  if (!state.awake && game.day >= state.day + REFILL_DAYS) Object.assign(state, { day: game.day, left: all });
  return state;
}
function sleepPlace(key) {
  const state = placeState(key);
  if (!state.awake) return;
  state.awake = false;
  state.left = game.zombies.filter(z => z.place === key && z.hp > 0).map(z => z.kind);
  game.zombies = game.zombies.filter(z => z.place !== key);
}
function visitPlaces() {
  const hero = game.hero;
  for (const key in PLACES) {
    const place = PLACES[key], far = outside(place, hero.x, hero.z);
    if (far > 34) { if (far > 60 && game.places[key]?.awake) sleepPlace(key); continue; }
    const state = placeState(key);
    if (far < 0 && !game.visited[place.name]) happened("arrived", hero.x, hero.z, key);
    if (far < 0) game.visited[place.name] ||= game.day;
    if (state.awake) continue;
    state.awake = true;
    for (const kind of state.left) for (let tries = 0; tries < 30; tries++) {
      const x = place.x + (random() * 2 - 1) * (place.a - 2), z = place.z + (random() * 2 - 1) * (place.b - 2);
      if (Math.hypot(x - hero.x, z - hero.z) < 13 || walkBlocked(x, z, .7)) continue;
      addZombie(kind, x, z, { roam: true, place: key, originX: x, originZ: z, idle: random() * 4, rising: 0 });
      break;
    }
    state.left = [];
  }
}

// ---------- Getting home in time ----------

const walkHome = () => { const { x, z } = surfaceSpot(); return Math.hypot(x, z) / SETTINGS.hero.speed + (bunkerNow() ? 6 : 0); };
function homeWarning() {
  if (!game.radio.fixed || game.warnedDay === game.day || game.phase !== "day" || !hordeDay() || walkHome() < 6) return;
  if (SETTINGS.daySeconds - game.elapsed > walkHome() * 1.5 + 35) return;
  game.warnedDay = game.day;
  happened("headhome", game.hero.x, game.hero.z);
}
