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
  for (const job of SETTINGS.pieces[piece.kind].makes)
    if (Object.entries(job.needs).every(([key,n])=>countBox(piece.slots,key)>=n) && roomInBox(piece.slots,job)) return job;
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
  piece.left-=dt;
  if (piece.left>0) return;
  piece.job=0; piece.look=0;
  if (!roomInBox(piece.slots,job)) return;
  for (const [key,n] of Object.entries(job.needs)) takeFrom(piece.slots,key,n);
  for (const [key,n] of Object.entries(job.gives)) putIn(piece.slots,newStack(key,n));
}
// The armory looks after what hangs in it.
function careFor(piece,dt) {
  for (const s of piece.slots) { const life=s && ITEMS[s.key]?.life; if (life && s.life<life) s.life=Math.min(life,(s.life||0)+dt*SETTINGS.pieces[piece.kind].cares); }
}

// ---------- Growing ----------

const cropOf=kind=>SETTINGS.pieces[kind].crop;
function growRate(piece) {
  const house=cropOf(piece.kind), rain=weatherNow().rain && !house.inside;
  let rate=(game.learned.has("Agriculture")?BONUS.crops:1)*(carried("hoe")?BONUS.hoe:1)*(rain?BONUS.rain:1)*(house.rate||1);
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
  hurtHero(SETTINGS.pieces.tower.fall);
}
const heroReach=()=>towerOf(game.hero)?SETTINGS.pieces.tower.reach:1;
