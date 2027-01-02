// The late game of a base: machines that work to order, belts that turn corners and sort, a depot that shares
// everything between stores and machines, a drill, an arc furnace, a loom, a mixer and an ammunition press.
// Power, single machines and straight belts are in base.js, what companions do for machines in rules.js. No drawing.

items({ brain:["Control unit","Two boards, a relay and a lot of patience. It runs the big machines.","Parts",{ rare:1 }] });
Object.assign(RECIPES,{ brain:{ needs:{circuit:2,cable:2,sheet:1}, tools:["driver"], time:6, at:"bench", tech:"Fabrication", group:"Supplies" } });
SETTINGS.pieces.assembler.makes.push({needs:{circuit:2,cable:2,sheet:1},gives:{brain:1},time:8});

Object.assign(SETTINGS.pieces,{
  loom:{ name:"Textile mill", cat:"Manufacturing", tech:"Textiles", grid:true, kw:3, picks:true, slots:8, about:"Turns plant fiber into cloth, rope and bandages. Needs 3 kW while working.", cost:{steel:3,plank:8,motor:1,bolts:8,gears:1}, tools:["wrench"], hp:190, solid:true,
    makes:[{needs:{fiber:6},gives:{cloth:2},time:6},{needs:{fiber:8},gives:{rope:1},time:5},{needs:{cloth:1},gives:{bandage:3},time:3},{needs:{cloth:1,plastic:1},gives:{tape:2},time:4}] },
  vat:{ name:"Chemical mixer", cat:"Manufacturing", tech:"Chemistry", grid:true, kw:3, picks:true, slots:8, about:"Medicine, cleaner, glue and fertilizer by the batch. Needs 3 kW while working.", cost:{steel:3,tube:4,glass:3,motor:1,brain:1}, tools:["wrench","driver"], hp:180, solid:true,
    makes:[{needs:{herb:2,cleaner:1},gives:{antiseptic:3},time:5},{needs:{mushroom:6,antiseptic:1,water:2},gives:{antibiotic:2},time:10},{needs:{oil:1,water:2},gives:{cleaner:4},time:5},{needs:{hide:1,water:1},gives:{glue:3},time:5},{needs:{herb:2,stone:2,water:1},gives:{fertilizer:3},time:6}] },
  ammoPress:{ name:"Ammunition press", cat:"Manufacturing", tech:"Munitions", grid:true, kw:4, picks:true, slots:8, about:"Fills the three kinds of ammunition by the box, and wastes less than your hands do. Needs 4 kW while working.", cost:{steel:6,gears:2,motor:1,bearing:2,brain:1}, tools:["wrench","driver"], hp:220, solid:true,
    makes:[{needs:{primer:3,ore:2},gives:{rounds:12},time:5},{needs:{primer:2,scrap:3,plastic:1},gives:{shells:8},time:5},{needs:{primer:4,ore:3},gives:{longs:10},time:6},{needs:{sheet:1,cleaner:1},gives:{primer:14},time:5}] },
  drill:{ name:"Ore drill", cat:"Manufacturing", tech:"Drilling", grid:true, kw:6, picks:true, slots:8, size:[2,2], about:"Brings stone and ore out of the ground, all day and all night. The more rock in the land, the faster. Needs 6 kW.", cost:{steel:10,motor:2,bearing:3,tube:6,brain:1}, tools:["wrench"], hp:380, solid:true,
    makes:[{needs:{},gives:{ore:1},time:10},{needs:{},gives:{stone:3},time:9}] },
  furnace:{ name:"Arc furnace", cat:"Manufacturing", tech:"Arcs", grid:true, kw:10, picks:true, slots:8, size:[2,2], about:"Steel and glass without a stick of wood, and twice as fast as a smelter. Needs 10 kW while working.", cost:{steel:12,block:16,cable:8,brain:2,tube:4}, tools:["wrench","driver"], hp:420, solid:true,
    makes:[{needs:{ore:3},gives:{steel:1},time:3},{needs:{scrap:6},gives:{steel:1},time:4},{needs:{stone:4},gives:{glass:2},time:3}] },
  oilgen:{ name:"Oil generator", cat:"Power", tech:"Arcs", grid:true, slots:3, burns:{oil:90}, output:20, about:"Burns machine oil, up to 20 kW. One oil lasts a minute and a half at full load.", cost:{steel:8,motor:2,tube:4,brain:1}, tools:["wrench"], hp:260, solid:true },
  depot:{ name:"Goods depot", cat:"Storage", tech:"Stocknet", grid:true, station:true, kw:3, always:true, reach:16, size:[2,2], slots:60, about:"Everything within 16 m works out of one store: machines get what they need, and what they finish is put away. Uses 3 kW all the time.", cost:{steel:10,plank:16,motor:2,brain:2,cable:8}, tools:["wrench","driver"], hp:420, solid:true },
});
Object.assign(SETTINGS.pieces.dynamo,{ burns:{wood:POWER.woodSeconds}, output:POWER.generator });

Object.assign(TECHS,{
  Textiles:{ name:"Textile work", branch:"Manufacturing", about:"A powered mill that makes cloth, rope and bandages from plants.", needs:["Lines","Tailoring"], cost:{gears:1,cloth:4,manual:1} },
  Chemistry:{ name:"Applied chemistry", branch:"Manufacturing", about:"A mixer for medicine, cleaner, glue and fertilizer.", needs:["Fabrication","Medicine"], cost:{antiseptic:2,tube:2,papers:2} },
  Munitions:{ name:"Ammunition line", branch:"Manufacturing", about:"A press that fills rounds and shells by the box.", needs:["Precision","Fabrication"], cost:{steel:6,gunparts:2,manual:1} },
  Arcs:{ name:"Arc furnace", branch:"Manufacturing", about:"Steel without wood, and a generator that burns oil.", needs:["Highvoltage","Fabrication"], cost:{steel:10,circuit:3,manual:2} },
  Drilling:{ name:"Deep drilling", branch:"Processing", about:"A drill that brings up stone and ore by itself.", find:"survey", needs:["Fabrication"], cost:{steel:8,bearing:3,papers:2} },
  Stocknet:{ name:"Storage network", branch:"Automation", about:"A goods depot: every store and machine around it shares its goods.", find:"stock", needs:["Fabrication"], cost:{circuit:4,cable:8,drive:2} },
});
RIGS.tender={ name:"Machinist's kit", need:"Fabrication", cost:{gears:1,oil:1,cloth:1}, about:"Stands at a machine: it runs half as fast again and stays in good repair" };
Object.assign(PLACE_LOOT.science||{},{brain:.25}); Object.assign(PLACE_LOOT.factory||{},{brain:.2});

// ---------- Working to order ----------

// "Keep at most": a machine stops when there is that much of what it makes around it, in itself and in every store.
const ORDERS=[0,10,25,50,100,250], STOCK={ around:45, every:1 };
let counted={ at:-1, by:new Map() };
function stockAround(piece,key) {
  const second=Math.floor((game.played||0)*4)/4, name=piece.cx+","+piece.cz+key;
  if (counted.at!==second || counted.pieces!==game.pieces) counted={ at:second, pieces:game.pieces, by:new Map() };
  if (!counted.by.has(name)) { let n=0; for (const p of game.pieces.values()) if (p.slots && Math.abs(p.x-piece.x)<STOCK.around && Math.abs(p.z-piece.z)<STOCK.around) n+=countBox(p.slots,key); counted.by.set(name,n); }
  return counted.by.get(name);
}
const madeEnough=(piece,job)=>!!piece.until && Object.keys(job.gives).every(key=>stockAround(piece,key)>=piece.until);

// ---------- Machines that depend on where they stand ----------

// 1 is ordinary land. Hills with a lot of rock give more than twice that, a marsh half.
function richLand(x,z) {
  const land=countryAt(flatX(x),z).here, roll=land.roll||{};
  return Math.round(Math.max(.5,Math.min(2.5,.45+(roll.ore||.02)*9+(roll.rock||.05)*5.5))*10)/10;
}
const landPace=piece=>piece.kind==="drill"?(piece.rich||=richLand(piece.x,piece.z))*drillBoost(piece):1;
// Somebody stands at it who knows what they do.
const TEND={ boost:1.5, mends:.6, tires:45, reach:1.5 };
const workPace=piece=>landPace(piece)*(piece.tended>0?TEND.boost:1);

// ---------- Belts ----------

// A belt line follows its arrows from tile to tile, around corners too, until it runs into a store or a machine.
const BELT_MOST=80;
const beltWay=piece=>{ const t=quarter(piece.rotation); return [[0,1],[1,0],[0,-1],[-1,0]][t]; };
function beltLine(start) {
  const line=[], seen=new Set();
  let to=start;
  while (to?.kind==="conveyor" && !seen.has(to) && line.length<BELT_MOST) {
    const [dx,dz]=beltWay(to), from=line.at(-1);
    if (from) { const [a,b]=beltWay(from); if (a===-dx && b===-dz) return { line, to:null }; }        // head to head: nothing moves
    line.push(to); seen.add(to);
    to=pieceAt(to.cx+dx,to.cz+dz);
  }
  return { line, to:to?.kind==="conveyor"?null:to };
}
// What a line may carry: everything, or the one thing you picked at its start.
const sortsOut=(route,key)=>!!route.line[0].only && route.line[0].only!==key;
function pickForBelt(piece,key) { piece.only=key && ITEMS[key]?key:undefined; }

// ---------- The depot ----------

const DEPOT={ every:.5, load:3 };
const depotReach=(depot,p)=>p!==depot && !!p.slots && p.kind!=="armory" && !levelOf(p.x)===!levelOf(depot.x) && farFrom(p,depot.x,depot.z)<=SETTINGS.pieces.depot.reach;
const keepsGoods=p=>!activeRecipes(p) && !SETTINGS.pieces[p.kind].burns;
// Once every half second: one thing put away, and one thing fetched.
function updateDepot(piece,dt) {
  piece.sip=(piece.sip||0)-dt;
  if (piece.sip>0 || !piece.powered || piece.paused) return;
  piece.sip=DEPOT.every;
  const all=[...game.pieces.values()].filter(p=>depotReach(piece,p)), stores=[piece,...all.filter(keepsGoods)], works=all.filter(p=>!keepsGoods(p));
  if (!works.length) return;
  const turn=piece.turn=((piece.turn||0)+1)%works.length, order=[...works.slice(turn),...works.slice(0,turn)];
  const away=order.find(p=>readyIn(p));
  if (away) {
    const s=readyIn(away), home=stores.find(b=>countBox(b.slots,s.key) && putIn(copySlots(b.slots),{...s,n:1})===0) || stores.find(b=>putIn(copySlots(b.slots),{...s,n:1})===0);
    if (home) { const n=Math.min(DEPOT.load,s.n), rest=putIn(home.slots,newStack(s.key,n)); takeFrom(away.slots,s.key,n-rest); piece.busy=1; }
  }
  for (const p of order) {
    if (p.paused) continue;
    const wants=wantsOf(p), key=Object.keys(wants).find(k=>countBox(p.slots,k)<wants[k] && stores.some(b=>countBox(b.slots,k)) && putIn(copySlots(p.slots),newStack(k,1))===0);
    if (!key) continue;
    const from=stores.find(b=>countBox(b.slots,key)), n=Math.min(DEPOT.load,wants[key]-countBox(p.slots,key),countBox(from.slots,key)), rest=putIn(p.slots,newStack(key,n));
    takeFrom(from.slots,key,n-rest); piece.busy=1;
    break;
  }
}

// ---------- A companion at a machine ----------

const tendTargets=()=>[...game.pieces].filter(([,p])=>SETTINGS.pieces[p.kind].makes && p.slots);
function tendStep(c,dt) {
  const p=game.pieces.get(c.job.target);
  if (!p || !SETTINGS.pieces[p.kind].makes) { c.task="Needs a new place"; return; }
  if (farFrom(p,c.x,c.z)>TEND.reach || !sameRoom(c,p)) { c.task="Going to the "+pieceName(p.kind).toLowerCase(); crewWalk(c,p,dt,1); return; }
  c.path=[]; c.angle=Math.atan2(p.x-c.x,p.z-c.z);
  p.hp=Math.min(p.maxHp||p.hp,p.hp+TEND.mends*dt);
  const works=!!p.job && !p.paused && (!SETTINGS.pieces[p.kind].kw || p.powered);
  c.task=works?"Running the "+pieceName(p.kind).toLowerCase():"Waiting at the "+pieceName(p.kind).toLowerCase();
  if (!works) return;
  p.tended=.6; c.job.time=(c.job.time||0)+dt;
  if (c.job.time>=TEND.tires) { c.job.time=0; c.xp++; c.condition=Math.max(0,c.condition-1); }
}

// ---------- What is going on with it ----------

// For the production page and the storage screen: how it is doing in a word, and what would help.
function plantState(p) {
  const spec=SETTINGS.pieces[p.kind], say=(tone,text,more="")=>({ tone, text, more });
  if (p.paused) return say("off","Paused");
  if (spec.holds) return say((p.charge||0)>1?"good":"off",Math.floor(p.charge||0)+" of "+spec.holds+" kJ");
  if (p.kind==="solarRack") return game.phase==="day"?say("good","Making "+POWER.solar+" kW"):say("off","Night, no sunlight");
  if (spec.burns) { const key=Object.keys(spec.burns)[0], n=countBox(p.slots,key); return p.powered?say("good","Running",n+" "+itemName(key).toLowerCase()+" left"):n||p.fuel>0?say("off","Ready as a backup",n+" "+itemName(key).toLowerCase()+" in it"):say("wait","Needs "+itemName(key).toLowerCase()); }
  if (p.kind==="conveyor") {
    const route=conveyorRoute(p);
    if (!route) return say("bad","Doesn't connect two things","The arrows lead from a store or machine to another one");
    if (route.line.some(b=>b.paused)) return say("off","Paused");
    const load=shipment(route);
    if (!load && !p.powered) return say("wait","Nothing to move right now");
    return p.powered?say("good","Moving"):say("bad","No power","Needs "+route.line.length*(SETTINGS.pieces.conveyor.kw||0)+" kW");
  }
  if (p.kind==="powerPole") return say("good","Carries power");
  if (p.kind==="gridLight") return darkNow()?p.powered?say("good","On"):say("bad","No power"):say("off","Off until dusk");
  if (p.kind==="controlMast") return p.powered?say("good",MAST.each+" more companions"):say("bad","No power");
  if (p.kind==="alarm") return p.powered?say("good","Listening"):say("bad","No power");
  if (p.kind==="shockwire") return p.powered?say("good","Live"):say("off","Waiting for somebody");
  if (p.kind==="depot") return p.powered?p.busy>0?say("good","Moving goods"):say("good","Nothing to move right now"):say("bad","No power","Needs "+spec.kw+" kW");
  if (!spec.makes) return say("off","Ready");
  const job=p.job && spec.makes[p.job-1], next=job||nextJob(p);
  if (next && spec.kw && !p.powered) return say("bad","No power","Needs "+spec.kw+" kW");
  if (job) return say("good",p.tended>0?"Working, with help":"Working");
  if (next) return say("good","Starting");
  const list=activeRecipes(p);
  if (list.every(r=>madeEnough(p,r))) return say("off","Enough in store","Stops at "+p.until);
  const wants=list.filter(r=>!madeEnough(p,r)), short=r=>Object.entries(r.needs).filter(([k,n])=>countBox(p.slots,k)<n);
  const best=wants.map(short).sort((a,b)=>a.length-b.length)[0];
  return best.length?say("wait","Needs "+best.map(([k])=>itemName(k).toLowerCase()).join(" and ")):say("wait","Full","Take something out");
}
function setOrder(p,n) { p.until=ORDERS.includes(+n) && +n?+n:undefined; p.look=0; }
// What a grid can give, what it is giving, and what it has put by.
function gridPower(group) {
  const on=group.filter(p=>!p.paused), sum=fn=>on.reduce((n,p)=>n+fn(p,SETTINGS.pieces[p.kind]),0);
  return { makes:sum((p,s)=>s.burns?(p.fuel>0||fuelIn(p)?s.output:0):p.kind==="solarRack" && game.phase==="day"?POWER.solar:0), uses:sum((p,s)=>p.powered && !s.burns && p.kind!=="solarRack"?s.kw||0:0), stored:sum(p=>p.charge||0), room:sum((p,s)=>s.holds||0) };
}
