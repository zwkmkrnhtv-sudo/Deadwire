// The big base buildings: ones that take several squares, work by themselves or help you when you stand close.
// What they cost and what they do is in pieces.js. How they look is in yard.js.

// ---------- Buildings of more than one square ----------

const quarter=turn=>((Math.round(turn/(Math.PI/2))%4)+4)%4;
function footprint(kind,turn=0) {        // squares wide and deep, the way it is turned
  const [w,d]=SETTINGS.pieces[kind]?.size||[1,1];
  return quarter(turn)%2?[d,w]:[w,d];
}
function cellsOf(kind,cx,cz,turn=0) {    // every square it stands on. cx, cz is the one you pointed at.
  const [w,d]=footprint(kind,turn), list=[], left=cx-Math.floor((w-1)/2), far=cz-Math.floor((d-1)/2);
  for (let i=0;i<w;i++) for (let j=0;j<d;j++) list.push([left+i,far+j]);
  return list;
}
function middleOf(kind,cx,cz,turn=0) {
  const [w,d]=footprint(kind,turn);
  return [(cx-Math.floor((w-1)/2)+(w-1)/2)*2,(cz-Math.floor((d-1)/2)+(d-1)/2)*2];
}
// Which big building stands on a square. Worked out again only after something was built or fell down.
let bigCells=new Map(), bigFor=null, bigMark="";
function bigAt(key) {
  if (bigFor!==game.pieces || bigMark!==game.builds+"/"+game.pieces.size) {
    bigFor=game.pieces; bigMark=game.builds+"/"+game.pieces.size;
    bigCells=new Map();
    for (const p of game.pieces.values()) if (SETTINGS.pieces[p.kind]?.size) for (const [a,b] of cellsOf(p.kind,p.cx,p.cz,p.rotation)) bigCells.set(a+","+b,p);
  }
  return bigCells.get(key);
}
const pieceAt=(cx,cz)=>game.pieces.get(cx+","+cz)||bigAt(cx+","+cz);
// How far a spot is from the edge of a piece. 0 is touching it.
function farFrom(piece,x,z) {
  const [w,d]=footprint(piece.kind,piece.rotation);
  return Math.hypot(Math.max(0,Math.abs(x-piece.x)-w),Math.max(0,Math.abs(z-piece.z)-d));
}
const anyBuilt=kind=>{ for (const p of game.pieces.values()) if (p.kind===kind) return true; return false; };

// ---------- Machines ----------

// A machine takes what it needs out of its own slots, works, and puts the result back in.
const countBox=(slots,key)=>slots.reduce((n,s)=>n+(s?.key===key?s.n:0),0);
function nextJob(piece) {
  const recipes=SETTINGS.pieces[piece.kind].makes;
  for (const job of piece.recipe ? [recipes[piece.recipe-1]] : recipes)
    if (Object.entries(job.needs).every(([key,n])=>countBox(piece.slots,key)>=n) && !madeEnough(piece,job) && roomInBox(piece.slots,job)) return job;
  return null;
}
function roomInBox(slots,job) {          // the result fits, counting what is used up
  const test=slots.map(s=>s && {...s});
  for (const [key,n] of Object.entries(job.needs)) takeFrom(test,key,n);
  return Object.entries(job.gives).every(([key,n])=>!putIn(test,newStack(key,n)));
}
function runMachine(piece,dt) {
  if (!piece.job) {
    piece.look=(piece.look||0)-dt;       // nothing to do: look again in half a second
    if (piece.look>0) return;
    piece.look=.5;
    const job=nextJob(piece);
    if (!job) return;
    piece.job=SETTINGS.pieces[piece.kind].makes.indexOf(job); piece.job++;       // 0 means idle
    piece.left=job.time;
  }
  const job=SETTINGS.pieces[piece.kind].makes[piece.job-1];
  if (!job || !Object.entries(job.needs).every(([key,n])=>countBox(piece.slots,key)>=n)) { piece.job=0; return; }
  piece.left-=dt*workPace(piece)*(piece.motor?POWER.boost:1)*(knows("Tuning")?BONUS.tuning:1);
  if (piece.left>0) return;
  piece.job=0; piece.look=0;
  if (!roomInBox(piece.slots,job)) return;
  for (const [key,n] of Object.entries(job.needs)) takeFrom(piece.slots,key,n);
  for (const [key,n] of Object.entries(job.gives)) putIn(piece.slots,newStack(key,n));
}
// The armory looks after what hangs in it.
function careFor(piece,dt) {
  if (!piece.slots) {                    // a grindstone: what you hold while you stand at it
    const s=held(), life=s && (ITEMS[s.key]?.melee || ITEMS[s.key]?.kind==="Tools") && ITEMS[s.key].life;
    if (life && s.life<life && levelOf(piece.x)===levelOf(game.hero.x) && Math.hypot(piece.x-game.hero.x,piece.z-game.hero.z)<2.2) s.life=Math.min(life,(s.life||0)+dt*SETTINGS.pieces[piece.kind].cares*game.rules.craftSpeed);
    return;
  }
  for (const s of piece.slots) { const life=s && ITEMS[s.key]?.life; if (life && s.life<life) s.life=Math.min(life,(s.life||0)+dt*SETTINGS.pieces[piece.kind].cares); }
}

// ---------- Growing ----------

const cropOf=kind=>SETTINGS.pieces[kind].crop;
const cropFood=(kind,piece)=>Math.round(cropOf(kind).food*(knows("Seedcraft")?BONUS.seedcraft:1)*(piece && depositAt(piece.x,piece.z)?.crop||1));
function growRate(piece) {
  const house=cropOf(piece.kind), rain=weatherNow().rain && !house.inside;
  let rate=(game.learned.has("Agriculture")?BONUS.crops:1)*(carried("hoe")?BONUS.hoe:1)*(carried("sprinkler")?BONUS.sprinkler:1)*(rain?BONUS.rain:1)*(house.rate||1)*(SETTINGS.pieces[piece.kind].kw && !piece.powered?0:1)*(depositAt(piece.x,piece.z)?.grow||1);
  for (const p of game.pieces.values()) if (p.kind==="tank" && farFrom(p,piece.x,piece.z)<SETTINGS.pieces.tank.reach) { rate*=BONUS.water; break; }
  return rate;
}

// ---------- Being close to something helps ----------

const nursed=()=>{ for (const p of game.pieces.values()) if (p.kind==="infirmary" && farFrom(p,game.hero.x,game.hero.z)<3.5) return true; return false; };

// ---------- The watchtower ----------

// Up there nobody can reach you and your arrows fly further. They beat on the tower instead.
const TOWER_UP=4.6;
const towerOf=hero=>{ if (!hero.tower) return null; const p=game.pieces.get(hero.tower); return p?.kind==="tower"?p:null; };
function climbTower(piece) {
  const hero=game.hero;
  if (hero.tower) return leaveTower();
  hero.tower=piece.cx+","+piece.cz;
  hero.x=piece.x; hero.z=piece.z; hero.attack=null;
  happened("climb",hero.x,hero.z);
  return true;
}
// Down the ladder, to a free spot next to it.
function leaveTower(piece=towerOf(game.hero)) {
  const hero=game.hero;
  hero.tower=null;
  if (piece) for (let k=0;k<32;k++) {
    const far=k<16?2.75:3.6, a=piece.rotation+k*Math.PI/8, x=piece.x+Math.sin(a)*far*1.05, z=piece.z+Math.cos(a)*far*1.05;
    if (!walkBlocked(x,z,.5)) { hero.x=x; hero.z=z; break; }
  }
  happened("climb",hero.x,hero.z);
  return true;
}
// Called when a tower falls while you stand on it.
function towerFell(piece) {
  if (game.hero.tower!==piece.cx+","+piece.cz) return;
  game.hero.tower=null;
  hurtHero(SETTINGS.pieces.tower.fall,"fall");
}
const heroReach=()=>towerOf(game.hero)?SETTINGS.pieces.tower.reach:1;

// Power islands are derived from building positions. Never serialize references
// to the same building twice. Rebuild only when a building changes or a save loads.
let wiring;
const linkReach=(a,b)=>a.kind==="powerPole" && b.kind==="powerPole"?POWER.pole:a.kind==="powerPole" || b.kind==="powerPole"?POWER.drop:POWER.reach;
const linkFar=(a,b)=>Math.hypot(flatX(a.x)-flatX(b.x),a.z-b.z);
const linked2=(a,b)=>linkFar(a,b)<=linkReach(a,b);
// The cables you see: the shortest way to join everything of one network, poles first.
function cables() {
  const islands=powerIslands();
  if(wiring.cables) return wiring.cables;
  wiring.cables=[];
  for(const group of islands) {
    const open=new Set(group.slice(1)), joined=[group[0]];
    while(open.size) {
      let best=null, least=Infinity;
      for(const a of joined) for(const b of open) {
        if(!linked2(a,b)) continue;
        const far=linkFar(a,b)-(a.kind==="powerPole" || b.kind==="powerPole"?6:0);
        if(far<least) { least=far; best=[a,b]; }
      }
      if(!best) break;
      open.delete(best[1]); joined.push(best[1]);
      if(linkFar(...best)>2.9) wiring.cables.push(best);        // neighbours touch, they need no cable
    }
  }
  return wiring.cables;
}
function powerIslands() {
  if(wiring?.pieces===game.pieces && wiring.version===game.builds && wiring.count===game.pieces.size) return wiring.islands;
  const islands=[], remaining=new Set([...game.pieces.values()].filter(p=>SETTINGS.pieces[p.kind].grid));
  for(const first of remaining) {
    const group=[first];
    remaining.delete(first);
    for(const a of group) for(const b of remaining) if(linked2(a,b)) {
      group.push(b);
      remaining.delete(b);
    }
    islands.push(group);
  }
  wiring={pieces:game.pieces,version:game.builds,count:game.pieces.size,islands};
  return islands;
}

// A line of belts is one transfer, from the store or machine behind its first tile to the one its last arrow points at.
// Inspect both ends before reserving power. Machine inputs stay in place, and the receiving recipe determines what moves.
function conveyorRoute(start) {
  const [dx,dz]=beltWay(start), from=pieceAt(start.cx-dx,start.cz-dz);
  if(!from?.slots || SETTINGS.pieces[from.kind].burns) return null;
  const {line,to}=beltLine(start);
  if(!to?.slots || from===to) return null;
  return {from,to,line};
}
function activeRecipes(p) {
  const all=SETTINGS.pieces[p.kind].makes;
  return p.recipe?[all[p.recipe-1]]:all;
}
function shipment(route) {
  const {from,to}=route, recipes=activeRecipes(to), source=SETTINGS.pieces[from.kind].makes;
  const sourceNeeds=from.recipe?activeRecipes(from)?.flatMap(r=>Object.keys(r.needs))||[]:[];
  const wants=recipes?.flatMap(r=>Object.keys(r.needs));
  let best=null, least=Infinity;
  for(const s of from.slots) {
    if(!s || sortsOut(route,s.key) || !["Materials","Parts","Supplies","Food","Medical","Ammunition"].includes(ITEMS[s.key].kind)) continue;
    if(source && (!source.some(r=>r.gives[s.key]) || sourceNeeds.includes(s.key))) continue;
    if(SETTINGS.pieces[to.kind].burns && !SETTINGS.pieces[to.kind].burns[s.key] || wants && !wants.includes(s.key)) continue;
    const n=countBox(to.slots,s.key);
    if(n>=least || putIn(copySlots(to.slots),{...s,n:1})) continue;
    best=s; least=n;
  }
  return best;
}
// Lights go on at dusk.
const fuelIn=p=>Object.keys(SETTINGS.pieces[p.kind].burns||{}).find(key=>countBox(p.slots,key));
const darkNow=()=>game.phase==="night" || game.elapsed>dayLong()*.86 || game.elapsed<dayLong()*.04;
function powerStep(group) {
  const banks=[], engines=[], loads=[];
  let solar=0;
  for(const p of group) {
    p.powered=false;
    const spec=SETTINGS.pieces[p.kind];
    if(p.paused) continue;
    if(p.kind==="solarRack" && game.phase==="day") { solar+=POWER.solar; p.powered=true; }
    if(spec.holds) banks.push(p);
    if(spec.burns && (p.fuel>0 || fuelIn(p))) engines.push(p);
    if(spec.makes && (p.job || nextJob(p)) || spec.always || spec.guards && fenceBusy(p) || spec.shines && darkNow()) loads.push({cost:spec.kw,p});
  }
  for(const p of group) if(p.kind==="conveyor") {
    const route=conveyorRoute(p);
    if(route && route.line.every(b=>!b.paused)) loads.push({cost:route.line.length*SETTINGS.pieces.conveyor.kw,route});
  }
  const stored=banks.reduce((a,b)=>a+(b.charge||0),0);
  const available=solar+engines.reduce((n,p)=>n+SETTINGS.pieces[p.kind].output,0)+stored/POWER.step;
  let spent=0;
  for(const {cost,p,route} of loads) {
    if(cost+spent>available) continue;
    if(route) {
      const s=shipment(route);
      if(!s) continue;
      putIn(route.to.slots,{...s,n:1});
      takeFrom(route.from.slots,s.key,1);
      for(const b of route.line) { b.powered=true; b.load=s.key; }
    } else p.powered=true;
    spent+=cost;
  }
  let balance=(solar-spent)*POWER.step;
  for(const b of banks) {
    const charge=b.charge||0, change=Math.max(-charge,Math.min(SETTINGS.pieces[b.kind].holds-charge,balance));
    b.charge=charge+change; balance-=change;
    b.powered=change!==0;
  }
  for(const engine of engines) {
    if(balance>=0) break;
    if(!engine.fuel) {
      const key=fuelIn(engine);
      takeFrom(engine.slots,key,1);
      engine.fuel=SETTINGS.pieces[engine.kind].burns[key]*(engine.kind==="oilgen" && depositAt(engine.x,engine.z)?.fuel||1);
    }
    engine.fuel=Math.max(0,engine.fuel-POWER.step);
    engine.powered=true;
    balance+=SETTINGS.pieces[engine.kind].output*POWER.step;
  }
}
function updatePower(dt) {
  game.powerClock=(game.powerClock??POWER.step)-dt;
  if(game.powerClock>1e-8) return;
  if(Math.abs(game.powerClock)<1e-8) game.powerClock=0;
  game.powerClock+=POWER.step;
  for(const group of powerIslands()) powerStep(group);
}
function setMachine(p,command) {
  const spec=SETTINGS.pieces[p.kind];
  if(command==="pause") { p.paused=!p.paused; p.powered=false; }
  else if(command==="upgrade" && spec.makes && !p.motor && knows("Lines") && pay(POWER.upgrade)) p.motor=true;
  else if(spec.makes && (+command===0 || spec.makes[+command-1]) && +command!==(p.recipe||0)) {
    p.recipe=+command;
    p.look=p.job=0;
  }
}
