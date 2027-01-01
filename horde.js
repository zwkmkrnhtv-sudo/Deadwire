// How a horde finds its way in. They look for the gap in your walls, or for the weakest spot, and take that.
// So a way you leave open on purpose, with traps in it, works. Brutes and gas carriers do not look: they go straight for the wall.

const MARCH={ far:32, again:1.4, wear:5, tree:3, ruin:5, water:80, full:7, climb:3 };        // far: in squares from the house. wear: how much wall counts as one square of walking
const STRAIGHT=new Set(["big","gas"]), CLIMBS=new Set(["wall","gate"]);
SETTINGS.zombies.climber={ hp:45, speed:3.3, damage:11, breaks:4, size:.92, climbs:1.5 };
SETTINGS.zombies.gas={ hp:75, speed:1.75, damage:12, breaks:0, size:1.04, burst:{reach:3.6, pieces:120, foes:75, hero:34, house:70, fuse:1.4} };

const marchSize=MARCH.far*2+1, marches=new Map();
const middle={cx:0,cz:0,key:"",house:null};      // the square of the headquarters. The map of ways lies around it
function aimMarch() {
  if (middle.game===game && middle.key===game.base) return;
  const {x,z}=baseSpot();
  Object.assign(middle,{game,key:game.base,cx:Math.round(x/2),cz:Math.round(z/2),house:baseHouse()});
  ruins=null; marches.clear();
}
const marchAt=(cx,cz)=>Math.abs(cx-middle.cx)>MARCH.far || Math.abs(cz-middle.cz)>MARCH.far?-1:(cz-middle.cz+MARCH.far)*marchSize+cx-middle.cx+MARCH.far;
const marchCell=at=>[at%marchSize-MARCH.far+middle.cx,Math.floor(at/marchSize)-MARCH.far+middle.cz];
// What it costs to step into each square. Only what stands there is looked at, so this is quick.
let ruins=null;                          // the old places never move
function squareCosts(climbs) {
  if (!ruins) { ruins=new Float64Array(marchSize*marchSize); for (let at=0;at<ruins.length;at++) { const [cx,cz]=marchCell(at); ruins[at]=siteWall(cx*2,cz*2,.5) || siteInside(cx*2,cz*2)?MARCH.ruin:1; if (tooDeep(cx*2,cz*2,.5)) ruins[at]=MARCH.water; } }
  const into=ruins.slice(), put=(cx,cz,cost)=>{ const at=marchAt(cx,cz); if (at>=0) into[at]=Math.max(into[at],cost); };
  for (const n of game.nodes.values()) if (NODE_RADIUS[n.kind] && !n.returnDay) put(n.cx,n.cz,MARCH.tree);
  for (const p of game.pieces.values()) {
    const cost=!p.open && SETTINGS.pieces[p.kind].solid?climbs && CLIMBS.has(p.kind)?1+MARCH.climb:1+Math.max(1,p.hp/MARCH.wear):p.kind==="pit" && pitFull(p)?MARCH.full:1;
    if (cost===1) continue;
    if (!SETTINGS.pieces[p.kind].size) { put(p.cx,p.cz,cost); continue; }
    for (const [cx,cz] of cellsOf(p.kind,p.cx,p.cz,p.rotation)) put(cx,cz,cost);
  }
  return into;
}
function edgeCost(cx,cz,a,b) {
  if (!game.edges.size) return 0;
  const wall=a?edgeAt(a>0?cx:cx-1,cz,"x"):edgeAt(cx,b>0?cz:cz-1,"z");
  return wall && !wall.open?Math.max(1,wall.hp/MARCH.wear):0;
}
// From the house outward: for every square, which square comes next on the cheapest way in.
// Costs are counted in tenths, so squares of the same cost can wait in one row.
function planMarch(climbs) {
  const n=marchSize*marchSize, far=new Int32Array(n).fill(1e9), next=new Int32Array(n).fill(-1), into=Int32Array.from(squareCosts(climbs),v=>Math.round(v*10)), rows=[], edges=game.edges.size>0;
  const push=(d,at)=>(rows[d]||=[]).push(at);
  const goals=[];                        // the cabin's squares, every square of the building you live in, or the station alone
  if (!game.base) for (let cx=-1;cx<2;cx++) for (let cz=-3;cz<2;cz++) goals.push([cx,cz]);
  else if (middle.house) { const h=middle.house; for (let i=0;i<h.wide;i++) for (let j=0;j<h.deep;j++) if (h.plan.floors.find(f=>f.level===0).room(i,j)) goals.push([h.ox/2+i,h.oz/2+j]); }
  else goals.push([middle.cx,middle.cz]);
  for (const [cx,cz] of goals) { far[marchAt(cx,cz)]=0; push(0,marchAt(cx,cz)); }
  for (let d=0;d<rows.length;d++) for (const at of rows[d]||NOTHING) {
    if (d>far[at]) continue;
    const [cx,cz]=marchCell(at), home=d===0, here=d+(home?10:into[at]);
    for (let a=-1;a<2;a++) for (let b=-1;b<2;b++) {
      if (!a && !b) continue;
      const to=marchAt(cx+a,cz+b);
      if (to<0) continue;
      // Corners only where every square around is free.
      if (a && b && (home || edges || into[at]!==10 || into[to]!==10 || into[marchAt(cx+a,cz)]!==10 || into[marchAt(cx,cz+b)]!==10)) continue;
      const cost=here+(a && b?4:Math.round(edgeCost(cx,cz,a,b)*10));
      if (cost<far[to]) { far[to]=cost; next[to]=at; push(cost,to); }
    }
  }
  return {game,at:game.played,far,next};
}
function marchFor(climbs) {
  let plan=marches.get(climbs);
  if (!plan || plan.game!==game || game.played-plan.at>MARCH.again || game.played<plan.at) marches.set(climbs,plan=planMarch(climbs));
  return plan;
}
// The next spot to walk to, or null: then straight for the house.
function marchStep(zombie) {
  if (STRAIGHT.has(zombie.kind) || levelOf(zombie.x)) return null;
  aimMarch();
  const at=marchAt(toCell(zombie.x),toCell(zombie.z));
  if (at<0) return null;
  if (zombie.lost>0) return null;
  const next=marchFor(!!SETTINGS.zombies[zombie.kind].climbs).next[at];
  if (next<0) return null;
  const [cx,cz]=marchCell(next);
  const free=!pieceAt(cx,cz) && !atHome(cx,cz), aside=free?(((zombie.look||0)%17)/16-.5)*.8:0;      // not all in one line
  return {x:cx*2+aside,z:cz*2+aside*((zombie.look||0)%2?1:-1)};
}
// Caught on something for a while: then straight on, for a moment.
function marchStuck(zombie,dt) {
  zombie.lost=Math.max(0,(zombie.lost||0)-dt);
  zombie.tried=(zombie.tried||0)+dt;
  if (zombie.tried<2) return;
  if (zombie.markX!==undefined && zombie.wait<=0 && Math.hypot(zombie.x-zombie.markX,zombie.z-zombie.markZ)<.25) zombie.lost=1.2;
  zombie.tried=0; zombie.markX=zombie.x; zombie.markZ=zombie.z;
}

// ---------- Climbers ----------

// Over a wooden palisade or a gate. Stone is too smooth for them, and so is a house.
function startClimb(zombie,wall) {
  const up=SETTINGS.zombies[zombie.kind].climbs;
  if (!up || !CLIMBS.has(wall.kind)) return false;
  const dx=wall.x-zombie.x, dz=wall.z-zombie.z, side=Math.abs(dx)>Math.abs(dz), x=side?wall.x+Math.sign(dx)*1.35:zombie.x, z=side?zombie.z:wall.z+Math.sign(dz)*1.35;
  if (solidAt(x,z,.4) || siteWall(x,z,.3)) return false;
  zombie.over={t:0,whole:up,x,z,fromX:zombie.x,fromZ:zombie.z};
  happened("climbing",wall.x,wall.z);
  return true;
}
function keepClimbing(zombie,dt) {
  const o=zombie.over;
  o.t+=dt;
  const u=Math.min(1,o.t/o.whole), k=Math.max(0,Math.min(1,(u-.45)/.4));
  zombie.x=o.fromX+(o.x-o.fromX)*k; zombie.z=o.fromZ+(o.z-o.fromZ)*k;
  zombie.angle=Math.atan2(o.x-o.fromX,o.z-o.fromZ);
  if (u>=1) { zombie.over=null; happened("thump",zombie.x,zombie.z); }
}
// How high it is now, for the eye.
const climbHeight=zombie=>{ const o=zombie.over; if (!o) return 0; const u=Math.min(1,o.t/o.whole); return 1.7*Math.min(1,u/.45)*Math.min(1,(1-u)/.15); };

// ---------- Gas carriers ----------

// They bring a gas bottle to your wall. It goes off there, or wherever you stop them, so stop them early.
function lightFuse(zombie,dt) {
  const burst=SETTINGS.zombies[zombie.kind].burst;
  if (!burst) return false;
  if (zombie.fuse===undefined) { zombie.fuse=burst.fuse; happened("fuse",zombie.x,zombie.z); }
  zombie.fuse-=dt;
  if (zombie.fuse<=0) { zombie.hp=0; hurtZombie(zombie,0); }
  return true;
}
function goesOff(zombie) {               // a beat later, so that a row of them goes one after the other
  if (SETTINGS.zombies[zombie.kind].burst) (game.bursts||=[]).push({x:zombie.x,z:zombie.z,kind:zombie.kind,t:.16});
}
function updateBursts(dt) {
  if (!game.bursts?.length) return;
  const due=[];
  game.bursts=game.bursts.filter(b=>{ b.t-=dt; if (b.t<=0) due.push(b); return b.t>0; });
  for (const {x,z,kind} of due) {
    const {reach,pieces,foes,hero,house}=SETTINGS.zombies[kind].burst, share=far=>1-.6*Math.max(0,far)/reach;
    happened("burst",x,z,reach);
    for (const p of [...game.pieces.values(),...game.edges.values()]) { const far=Math.hypot(p.x-x,p.z-z)-(SETTINGS.pieces[p.kind].size?1.2:0); if (far<reach && !levelOf(p.x)) hurtPiece(p,pieces*share(far)*game.rules.enemies); }
    for (const list of [game.zombies,game.animals]) for (const foe of [...list]) {
      const dx=foe.x-x, dz=foe.z-z, far=Math.hypot(dx,dz);
      if (foe.hp>0 && far<reach) strikeFoe(foe,SETTINGS.zombies[foe.kind]?.burst?999:foes*share(far),dx/(far||1),dz/(far||1),1.6,.8);
    }
    const h=game.hero, far=Math.hypot(h.x-x,h.z-z);
    if (h.resting<=0 && !h.tower && far<reach && sameRoom({x,z},h)) hurtHero(hero*share(far)*game.rules.enemies,"gas");
    for (const c of game.crew) { const d=Math.hypot(c.x-x,c.z-z); if (d<reach) hurtCrew(c,hero*share(d)); }
    if (Math.max(Math.abs(x)-3,Math.abs(z+2)-5)<reach) { game.houseHp-=house*SETTINGS.houseTough*game.rules.enemies; happened("house",x*.85,z*.85); }
  }
}

// ---------- Who comes ----------

const KIND_NAMES={ runner:"runners", big:"brutes", guard:"guards in armor", climber:"climbers", gas:"gas carriers" };
// Kinds that come tonight for the first time, for the warning.
function newTonight(day=game.day) {
  const before=day>hordeEvery()?hordeFor(day-hordeEvery()):{walker:1,runner:1};
  return Object.keys(hordeFor(day)).filter(kind=>!before[kind]);
}
