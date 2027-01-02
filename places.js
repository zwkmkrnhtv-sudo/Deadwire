// Big places worth a trip, the things only they have, and the radio that tells you about them.

// ---------- Where they are ----------

// a and b: how far it reaches left-right and near-far. infected: who is there when you first come.
// nodes: things to search, at even spots. blocks: x, z, half as wide, half as deep. props: model, x, z, turn.
const PLACES = {
  farm:{ name:"Hollow Farm", ground:"farm", x:-178, z:-16, a:27, b:20, risk:2, infected:{walker:9,runner:1,big:1},
    nodes:[["hay",-164,-10],["hay",-162,-12],["hay",-182,-28],["hay",-164,-26],["wreck",-198,-6],["herbs",-184,0],["herbs",-180,-2],["herbs",-176,0],["herbs",-172,-2],["berries",-200,-16],["berries",-202,-20],["crate",-160,-22],["debris",-186,-14]],
    blocks:[[-159.5,-26,2.1,2.1],[-187,-4,1.2,2],[-166,-13.5,1.5,1]],
    props:[["silo",-159.5,-26,0],["tractor",-187,-4,.5],["haystack",-166,-13.5,.2],["scarecrow",-178,2,.3],["trough",-180,-19,.1],["windpump",-200,-28,.4],...[0,1,2,3,4,5,6].map(i=>["furrow",-184+i*2.2,-1,0]),...[0,1,2,3,4,5,6,7,8,9,10,11,12].map(i=>["farmFence",-203+i*4,4.2,0]),...[0,1,2,3,4,5].map(i=>["farmFence",-205,2-i*4,1.571])] },
  town:{ name:"Millbrook", streets:[[192,-62,48,5.3],[192,-62,5.3,48]], x:192, z:-62, a:46, b:46, risk:3, infected:{walker:24,runner:8,big:2}, indoors:.5,
    nodes:[["wreck",176,-60],["wreck",212,-64],["wreck",194,-88],["wreck",190,-34],["wreck",206,-36],["wreck",216,-34],["crate",186,-84],["crate",218,-84],["crate",170,-40],["cache",228,-84],["debris",166,-84],["debris",222,-40],["debris",182,-104],["salvage",210,-38],["herbs",174,-28],["herbs",178,-24],["berries",166,-22]],
    blocks:[[196,-61.4,4.6,1.35],[226,-64,2.2,1.1],[160,-60.4,2.2,1.1],[190,-50,1.1,2.2],[152,-26,1,1]],
    props:[["junction",192,-62,0],...[1,2,3,4,5].flatMap(i=>[["street",192-i*8,-62,0],["street",192+i*8,-62,0],["street",192,-62-i*8,1.571],["street",192,-62+i*8,1.571]]),...[-44,44].flatMap(v=>[["street",192+v,-62,0,.002],["street",192,-62+v,1.571,.002]]),
      ["bus",196,-61.4,.12],["car",226,-64,.25],["carBurnt",160,-60.4,-.3],["car",190,-50,1.7],
      ["streetLamp",166,-67.2,0],["streetLamp",184,-67.2,0],["streetLamp",216,-67.2,0],["streetLamp",174,-56.8,3.142],["streetLamp",208,-56.8,3.142],["streetLamp",228,-56.8,3.142],["streetLamp",186.8,-84,1.571],["streetLamp",197.2,-36,-1.571],
      ["waterTower",152,-26,0],["hydrant",186.4,-67.6,0],["hydrant",198,-56.2,0],["barricade",236,-62,1.571],["barricade",148,-62,1.571],["barricade",192,-105,0],["barricade",192,-19,0],["bench2",167,-68.4,0],["bench2",176,-29,0],["phoneBox",198.6,-68.6,0],["phoneBox",185.4,-55.4,3.142]] },
  nine:{ name:"Site Nine", ground:"base", x:44, z:-178, a:23, b:18, risk:4, infected:{walker:8,runner:4,big:1},
    nodes:[["cache",28,-168],["cache",60,-188],["footlocker",32,-184],["footlocker",36,-184],["wreck",58,-170],["crate",30,-172],["salvage",62,-182],["debris",26,-188]],
    blocks:[[44,-190,3.1,2.3],[27,-190,1.5,1.5],[61.5,-165,1.5,1.5],[53,-181,1.35,3.1]],
    props:[["hatch",44,-188.6,0],["watchTower",27,-190,0],["watchTower",61.5,-165,0],["armyTruck",53,-181,.12],["armyTent",34,-185.4,.06],["helipad",36,-171,0],["sandbags",41,-163,0],["sandbags",49,-163,0],["radarDish",60,-191,-.6],...[0,1,2,3,4,5].map(i=>["wireFence",23+i*4,-195.6,0]),...[6,7,8,9,10].map(i=>["wireFence",23+i*4,-195.6,0]),...[0,1,2,3,4].map(i=>["wireFence",21+i*4-.2,-160.4,0]),...[8,9,10].map(i=>["wireFence",21+i*4+.4,-160.4,0]),...[0,1,2,3,4,5,6,7,8].map(i=>["wireFence",20.8,-162.4-i*4,1.571]),...[0,1,2,3,4,5,6,7,8].map(i=>["wireFence",67,-162.4-i*4,1.571])] },
  four:{ name:"Site Four", ground:"base", x:150, z:172, a:24, b:20, risk:5, infected:{walker:8,runner:4,guard:4,big:1},
    nodes:[["cache",130,184],["footlocker",134,160],["footlocker",138,160],["wreck",166,184],["crate",164,158],["salvage",170,176],["debris",128,170],["cache",172,158]],
    blocks:[[150,161.4,3.1,2.3],[165,168,2.1,2.1],[132,166,3.2,2.1],[158,183,1.35,3.1],[129,189,1.5,1.5]],
    props:[["hatch",150,161.4,0],["radioMast",165,168,0],["radioHut",132,166,0],["armyTruck",158,183,-.1],["watchTower",129,189,.1],["radarDish",140,157,.5],["radarDish",145,155.6,.2],["radarDish",157,156,-.4],["armyTent",168.5,157,-.1],["sandbags",147,189,0],["sandbags",155,189,0],
      ...[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>["wireFence",128+i*4,152.6,0]),...[0,1,2,3].map(i=>["wireFence",128+i*4,191.4,0]),...[8,9,10,11].map(i=>["wireFence",128+i*4,191.4,0]),...[0,1,2,3,4,5,6,7,8].map(i=>["wireFence",126,155-0+i*4.1,1.571]),...[0,1,2,3,4,5,6,7,8].map(i=>["wireFence",174,155+i*4.1,1.571])] },
};
PLACES.thirty={ name:"Sorrel Observatory", ground:"base", x:-20, z:752, a:23, b:20, risk:5, infected:{walker:9,runner:5,guard:2,big:1},
  nodes:[["cache",-38,764],["footlocker",-6,766],["footlocker",-3,764],["crate",-37,742],["wreck",-2,742],["desk",-31,758],["salvage",-36,753],["debris",-10,768]],
  blocks:[[-20,739.4,3.1,2.3],[-31,749,4.4,4.4],[-7.5,757,3.2,2.1],[-3,749,1.1,2.3]],
  props:[["hatch",-20,739.4,0],["observatory",-31,749,.5],["radioHut",-7.5,757,0],["armyTruck",-29,765,1.45],["carB",-3,749,.08],["radarDish",-9,739,-.5],["sandbags",-24,770,0],["sandbags",-16,770,0],["telescope",-13,746,.7],["telescope",-22,760,2.4],["bench2",-14,750,1.2],
    ...[0,1,2,3,4,5,6,7,8,9,10].map(i=>["wireFence",-41+i*4,732.4,0]),...[0,1,2,3].map(i=>["wireFence",-41+i*4,771.4,0]),...[7,8,9,10].map(i=>["wireFence",-41+i*4,771.4,0]),...[0,1,2,3,4,5,6,7,8].map(i=>["wireFence",-43,734.6+i*4.1,1.571]),...[0,1,2,3,4,5,6,7,8].map(i=>["wireFence",3,734.6+i*4.1,1.571])] };
PLACES.thirty.blocks.push([-29,765,3.1,1.35]);
// Buildings: name, kind, x, z of the middle, risk, the place they belong to. Kinds are in blueprints.js.
const PLACE_SITES = [
  ["Farmhouse","farmstead",-192,-23,0,"farm"],["Barn","barnhall",-172,-24,0,"farm"],
  ["Clinic","clinic",157,-74,0,"town"],["Police station","police",176,-74,0,"town"],["Grocer","grocer",207,-75,0,"town"],["Diner","diner",227,-74,0,"town"],
  ["Blue house","familyhouse",154,-94,0,"town"],["Old house","oldhouse",174,-94,0,"town"],["Church","church",208,-96,0,"town"],["Hill house","hillhouse",228,-96,0,"town"],
  ["Radio shop","radioshopNorth",160,-51,0,"town"],["Elm Court","apartmentsNorth",177,-50,0,"town"],["Workshop","workshopNorth",208,-50,0,"town"],["Corner house","familyhouseNorth",226,-50,0,"town"],["Garden house","hillhouse",160,-34,0,"town"],
];
// How far outside a place you are. Below 0 is inside.
const outside = (place, x, z) => Math.max(Math.abs(x - place.x) - place.a, Math.abs(z - place.z) - place.b);
// Which places reach close to a spot, sorted by squares of 64 metres. Asked for every blade of grass.
const placesBy = new Map(), NOWHERE = [], placeCell = (x, z) => (Math.floor(x / 64) + 256) * 512 + Math.floor(z / 64) + 256;
function sortPlaces() {
  placesBy.clear();
  for (const key in PLACES) { const p = PLACES[key]; for (let a = Math.floor((p.x - p.a - 90) / 64); a <= Math.floor((p.x + p.a + 90) / 64); a++) for (let b = Math.floor((p.z - p.b - 90) / 64); b <= Math.floor((p.z + p.b + 90) / 64); b++) { const at = placeCell(a * 64, b * 64); if (!placesBy.has(at)) placesBy.set(at, []); placesBy.get(at).push(key); } }
}
sortPlaces();
const placesNear = (x, z) => placesBy.get(placeCell(x, z)) || NOWHERE;
const placeAt = (x, z, more = 0) => { for (const key of placesNear(x, z)) if (outside(PLACES[key], x, z) < more) return key; return null; };

// ---------- Things there is only one of ----------

const FINDS = {
  log12:{name:"Shift log",model:"archive12",about:"02:14. We pulled the power. The monitor in isolation still counted footsteps. One set was ours.",where:"Site Twelve"},
  memo12:{name:"Dispatch note",model:"archive12",about:"03:10. Twelve walked past every open door to get to the radio. I hid the plans in the southeast server room.",where:"Site Twelve"},
  roadmap:{ name:"Road map", about:"Route 7 and every town along it, from before. Someone has drawn a circle around Arden Quay.", where:"Crossroads Hardware" },
  neural:{name:"Neural control blueprint",model:"decoder12",about:"Bring the plans to your cabin radio. Six phase cores recovered.",where:"Site Twelve"},
  battery:{ name:"Car battery", about:"Still holds a charge. For the radio.", x:-55.6, z:7.4, where:"West Garage" },
  wire:{ name:"Copper wire", about:"A whole roll. A good antenna for the radio.", x:26.2, z:31.6, where:"Relay Camp" },
  hens:{ name:"Three hens", about:"Alive and cross. Their coop is beside your cabin.", x:-172.4, z:-25, where:"Hollow Farm" },
  amp:{ name:"Signal amplifier", about:"With this the radio hears much further.", x:171, z:-58.4, where:"Millbrook" },
  board:{ name:"Targeting board", about:"From a police drone. Turrets need one like it.", x:185.4, z:-76.6, where:"Millbrook" },
  gunbook:{ name:"Armorer's handbook", model:"bookGreen", about:"Every spring and pin, drawn by someone who loved his work. With it you can learn gunsmithing.", where:"Millbrook" },
  gundrawings:{ name:"Arsenal drawings", model:"planRoll", about:"Measured to a hundredth. With them you can build what the soldiers had.", where:"Halden Station" },
  notes:{ name:"Doctor's notes", about:"How they caught them alive: the cage trap.", x:9999, z:0, where:"Site Nine", quiet:true },
  ramcoil:{ name:"The Ram's coil", about:"It made the Ram that strong. Research it at home for your own zombie.", where:"Site Nine", when:()=>bunkerState("nine").boss==="dead" },
  tape:{ name:"Operator's tape", about:"'It got into the microphone. Now it talks through everything. It can't shout through concrete. Cut the loudspeakers first.'", x:9999, z:0, where:"Site Four", quiet:true },
  voicebox:{ name:"The Howler's voice", about:"A throat microphone, still warm. Research it at home for your own zombie.", where:"Site Four", when:()=>bunkerState("four").boss==="dead" },
  nightlog:{ name:"Night log", about:"'It sees us and we don't see it. It can't bear light any more. Three breakers feed the four floodlights in its hall. Turn one on, wait behind it, and let it come.'", x:9999, z:0, where:"Site Thirty", quiet:true },
  lenses:{ name:"The Lurker's lenses", about:"Two lenses that turn starlight into day. Research them at home for your own zombie.", where:"Site Thirty", when:()=>bunkerState("thirty").boss==="dead" },
  helmet:{ name:"Control helmet", about:"The only one that still works. It was made for Seven.", where:"Site Nine", when:()=>bunkerState("nine").boss==="dead" },
};
const found = key => game.found.has(key);
function findNear() {
  const { x, z } = game.hero;
  for (const key in FINDS) {
    const f = FINDS[key];
    if (Math.abs(f.x - x) < 2.4 && Math.abs(f.z - z) < 2.4 && !found(key) && sameRoom(f, game.hero)) return { kind: "find", key, x: f.x, z: f.z };
  }
  return null;
}
function takeFind(key) {
  if (!FINDS[key] || found(key)) return false;
  if(key==="neural") {
    if(!game.wardenDown || !heard("echo12")) return false;
    const chips=[newStack("phaseCore",SITE_REWARD)];
    if(!receiveStacks(chips)) dropAt(game.hero.x,game.hero.z,chips);
  }
  game.found.add(key);
  happened("found", FINDS[key].x, FINDS[key].z, key);
  return true;
}

// ---------- The radio ----------

// It stands in the cabin and is broken at first. Each signal comes in once its time is there, and waits until you listen.
const RADIO = [2.05, -.4];
const SIGNALS = [
  { id:"echo12", from:"Repeating carrier · 12", when:()=>game.day>hordeEvery() || heard("twelve"),
    text:["Three clicks. Then a voice, over and over: they walked past us. They walked past us and went for your lights.","It comes from the southwest, beyond Freight Depot. Somebody there found out how to make them listen.","Go downstairs. Beware of the Warden. Bring the control plans back to this radio."] },
  { id:"farm", from:"Hollow Farm", when:()=>true, place:"farm",
    text:["This is Hollow Farm, west of the pines, on the long road.","The fences are down and we had to run. The hens are still in the barn.","If anyone hears this: take them. Please don't let them have the hens."] },
  { id:"landing", from:"Sill Landing", when:()=>game.day>1 && heard("farm"), place:"landing",
    text:["Hello? This is Sill Landing, on the river, straight west of the pines. There are six of us. We are alive, and we have a fire.","We trade. Bring rope, cloth or nails. Nobody here wants money.","One thing. If somebody stops you on a road and asks for a toll, pay it, or be quick. They are not with us."] },
  { id:"town", from:"Millbrook", when:()=>found("hens") || game.day > hordeEvery() + 1, place:"town",
    text:["Millbrook calling, east of the quarry. The power is gone and the streets are full.","The radio shop keeps an amplifier upstairs. With that you could hear the army channel.","The police locked a drone in their cellar, too. Somebody clever could use its eyes."] },
  { id:"twelve", from:"Site Twelve", when:()=>game.radio.amp && !heard("echo12"),
    text:["...all stations. Site Twelve is lost. The test subject is awake.","It was supposed to listen to us. It doesn't listen to anybody.","Do not open the lower door. I say again, do not..."] },
  { id:"nine", from:"Site Nine", when:()=>game.decoded && game.crew.length>0 && game.radio.amp, place:"nine",
    text:["...anyone. This is Site Nine, far north, past the old lab. We heard Twelve go quiet.","One of ours listens. We call it Seven. The other one we only made strong. Too strong.","It is loose in the lower hall. If you come for Seven, bring something heavy and stay near the pillars."] },
  { id:"after", from:"Unknown", when:()=>found("ramcoil"),
    text:["Somebody beat the Ram? Then listen well. There are more sites than Nine and Twelve.","Each one has a thing in it that went wrong, and each one went wrong in its own way.","I will find them for you. Give me time."] },
  { id:"four", from:"Site Four", when:()=>heard("after"), place:"four",
    text:["(A long tone. Then a voice that is too loud for any radio.)","Unknown: that is Site Four, far in the southeast, under the big mast. Its operator never stopped sending.","The soldiers down there still wear their armor, so hit hard. And when it breathes in, get behind concrete."] },
  { id:"after4", from:"Unknown", when:()=>found("voicebox"),
    text:["It is quiet now. I had forgotten what quiet sounds like.","Two of them are gone. I am still listening for the others."] },
  { id:"thirty", from:"Site Thirty", when:()=>heard("after4"), place:"thirty",
    text:["(Somebody breathes. For a long time there is no voice.)","Unknown: I found the third. Site Thirty, under the old observatory on the Sorrel Downs, far in the south.","They wanted one that sees in the dark. Take a lamp with you. And whatever light you find down there, turn it on."] },
  { id:"after30", from:"Unknown", when:()=>found("lenses"),
    text:["Three. I didn't think anybody would get to three.","You have its eyes now. Sleep with a lamp on for a while.","There is more out there. It has learned to be quiet."] },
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

// What to do at a lead, in a few words.
const leadWords=l=>({deposit:"A rich place. Put an outpost mast there",callow:found("armorycard")?"Start the lock on the armory, and stay close":"The captain kept the card upstairs in the command building",flight:"On the helipad. It stays until the next one",thirty:"Look under the old observatory",four:"Look under the big mast",nine:"Something is under the ground there",echo12:"Find Site Twelve and search below ground",decode:"Return the blueprint to your cabin radio",farm:"Bring the hens home",landing:"People who trade, by the river",town:[!found("amp")&&"an amplifier",!found("board")&&"a targeting board"].filter(Boolean).join(" and "),supply:"It won't be there for long",battery:"A battery for the radio",wire:"Copper wire for the radio"}[l.id]||l.what||"Have a look around there");
// What the radio and the map show. A lead is a rough area: size says how rough.
function leads() {
  const list = [];
  if (!game.radio.fixed) for (const key of RADIO_PARTS) if (!found(key)) list.push({ id: key, name: FINDS[key].where, x: FINDS[key].x, z: FINDS[key].z, size: 12, main: true });
  if (heard("farm") && !found("hens")) list.push({ id: "farm", name: PLACES.farm.name, x: PLACES.farm.x, z: PLACES.farm.z, size: 34, main: true });
  if (heard("town") && !(found("amp") && found("board"))) list.push({ id: "town", name: PLACES.town.name, x: PLACES.town.x, z: PLACES.town.z, size: 42, main: true });
  if (heard("echo12") && !game.decoded) list.push(found("neural")?
    {id:"decode",name:"Cabin radio",x:0,z:0,size:8,main:true}:
    {id:"echo12",name:"Repeating carrier",x:-111,z:105,size:21,main:true});
  if (heard("nine") && bunkerState("nine").cell!=="open") list.push({ id: "nine", name: PLACES.nine.name, x: PLACES.nine.x + 7, z: PLACES.nine.z + 6, size: 44, main: true });
  if (heard("four") && !found("voicebox")) list.push({ id: "four", name: PLACES.four.name, x: PLACES.four.x - 7, z: PLACES.four.z - 5, size: 46, main: true });
  if (heard("thirty") && !found("lenses")) list.push({ id: "thirty", name: "Site Thirty", x: PLACES.thirty.x + 8, z: PLACES.thirty.z - 6, size: 44, main: true });
  if (heard("landing") && !game.visited[PLACES.landing.name]) list.push({ id: "landing", name: PLACES.landing.name, x: PLACES.landing.x + 9, z: PLACES.landing.z + 6, size: 30, main: true });
  list.push(...trailLeads(),...rumorLeads(),...meetLeads(),...callowLeads(),...depositLeads());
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
    if (!game.places[key]?.awake && !placesNear(flatX(hero.x), hero.z).includes(key)) continue;
    const place = PLACES[key], far = outside(place, flatX(hero.x), hero.z);
    if (far > 34) { if (far > 60 && game.places[key]?.awake) sleepPlace(key); continue; }
    const state = placeState(key);
    if (far < 0 && !game.visited[place.name]) happened("arrived", hero.x, hero.z, key);
    if (far < 0) game.visited[place.name] ||= game.day;
    if (state.awake) continue;
    state.awake = true;
    state.left.forEach((kind, n) => { for (let tries = 0; tries < 30; tries++) {
      const room = kind !== "big" && tries < 20 && n % 10 < 10 * (place.indoors || 0) ? roomFor(key) : null, x = room ? room.x : place.x + (random() * 2 - 1) * (place.a - 2), z = room ? room.z : place.z + (random() * 2 - 1) * (place.b - 2);
      if (Math.hypot(x - hero.x, z - hero.z) < 13 || walkBlocked(x, z, .7)) continue;
      addZombie(kind, x, z, { roam: true, place: key, originX: x, originZ: z, idle: random() * 4, rising: 0 });
      break;
    } });
    state.left = [];
  }
}

// ---------- Getting home in time ----------

const walkHome = () => { const { x, z } = surfaceSpot(); return fromBase(x, z) / STANCE.travel + (bunkerNow() ? 6 : 0); };
function homeWarning() {
  if (!game.radio.fixed || game.warnedDay === game.day || game.phase !== "day" || !hordeDay() || walkHome() < 6) return;
  if (dayLong() - game.elapsed > walkHome() * 1.5 + 35) return;
  game.warnedDay = game.day;
  happened("headhome", game.hero.x, game.hero.z);
}

function wakeWarden() {
  const h=game.hero;
  if(game.wardenDown || levelOf(h.x)!==-1 || siteInside(h.x,h.z)?.kind!=="relayVault" || game.zombies.some(z=>z.warden)) return;
  const {x,z}=spotIn("Site Twelve",-1,5,2);
  const w=addZombie("big",x,z,{warden:true,roam:true,originX:x,originZ:z,idle:0,after:30});
  w.maxHp=w.hp*=WARDEN_POWER;
  happened("warden",x,z);
}
function decodePlans() {
  if(game.decoded || !found("neural") || !heard("echo12") || !atRadio()) return false;
  game.decoded=true;
  return true;
}

const SEEN=20, MAP=SETTINGS.gridHalf*2;                    // the map is made of squares this wide

// Pins are surface coordinates. Never store a view object or a second reference.
const trackedPin=()=>game.pins.find(p=>p.id===game.tracking);
function markSpot(x,z,name) {          // name: for a new pin. One you have already keeps the name you gave it
  if(![x,z].every(v=>Number.isFinite(v) && Math.abs(v)<=SETTINGS.gridHalf*2)) return false;
  const existing=game.pins.find(p=>Math.hypot(p.x-x,p.z-z)<2);
  if(existing) { game.tracking=existing.id; return true; }
  if(game.pins.length>=MAP_PINS) return false;
  let id=1;
  while(game.pins.some(p=>p.id===id)) id++;
  game.pins.push({x:Math.round(x),z:Math.round(z),name:name?name.slice(0,20):"Pin "+id,id});
  game.tracking=id;
  return true;
}
function changePin(id,action,name="") {
  const pin=game.pins.find(p=>p.id===id);
  if(!pin) return;
  if(action==="track") game.tracking=game.tracking===id?0:id;
  if(action==="name") pin.name=name.trim().slice(0,20)||pin.name;
  if(action==="remove") {
    game.pins=game.pins.filter(p=>p!==pin);
    if(game.tracking===id) game.tracking=0;
  }
}
function fieldGoal(hints=true) {
  const goal=goalNow(), pin=trackedPin();
  if(pin && !goal.hot && !bunkerNow()) {
    const me=surfaceSpot();
    return {text:Math.hypot(me.x-pin.x,me.z-pin.z)<PIN_DISTANCE?"Reached "+pin.name:"Heading to "+pin.name,at:pin};
  }
  return hints?goal:{text:""};
}
