// Walls that join up: palisades run through the middle of a square, house walls stand on its edges.

const JOINS=new Set(["wall","stone","gate"]);
const SIDES=[[1,0],[0,1],[-1,0],[0,-1]];  // right, near, left, far: bits 1, 2, 4, 8
const armsSeen=new WeakMap();
// Which ways a palisade reaches out. It joins its neighbors, and a loose end runs on straight.
function armsOf(piece) {
  const seen=armsSeen.get(piece);
  if (seen && seen.builds===game.builds && seen.game===game) return seen.bits;
  let bits=0;
  SIDES.forEach(([a,b],i)=>{ if (JOINS.has(pieceAt(piece.cx+a,piece.cz+b)?.kind)) bits|=1<<i; });
  const across=bits&5, along=bits&10;
  if (piece.kind==="gate") bits=along && !across?10:across && !along?5:Math.abs(Math.sin(piece.rotation||0))>.7?10:5;
  else if (!bits) bits=Math.abs(Math.sin(piece.rotation||0))>.7?10:5;
  else if (!along) bits=5;
  else if (!across) bits=10;
  armsSeen.set(piece,{builds:game.builds,game,bits});
  return bits;
}
const THICK=.3;
// Does something of this size, standing at x and z, touch the piece in this square?
function touches(piece,x,z,size) {
  if (piece.open || !SETTINGS.pieces[piece.kind].solid) return false;
  if (!JOINS.has(piece.kind)) return true;
  const a=x-piece.x, b=z-piece.z, bits=armsOf(piece), t=THICK+size;
  return (Math.abs(b)<t && a<(bits&1?1+size:t) && -a<(bits&4?1+size:t)) || (Math.abs(a)<t && b<(bits&2?1+size:t) && -b<(bits&8?1+size:t));
}

// ---------- House walls ----------

// A wall on the edge of a square is named "cx,cz,x" (its right edge) or "cx,cz,z" (its near edge).
const edgeAt=(cx,cz,side)=>game.edges.get(cx+","+cz+","+side);
// The edge closest to a spot on the ground.
function edgeNear(x,z) {
  const cx=toCell(x), cz=toCell(z), a=x-cx*2, b=z-cz*2;
  return Math.abs(a)>Math.abs(b)?{cx:a>0?cx:cx-1,cz,side:"x"}:{cx,cz:b>0?cz:cz-1,side:"z"};
}
const edgeMiddle=(cx,cz,side)=>[cx*2+(side==="x"?1:0),cz*2+(side==="z"?1:0)];
// The house wall that something of this size would touch.
function edgeHit(x,z,size) {
  if (!game.edges.size) return null;
  const s=size+.1;
  for (let cx=Math.floor((x-s-1)/2);cx<=Math.ceil((x+s)/2);cx++) for (let cz=Math.floor((z-s-1)/2);cz<=Math.ceil((z+s)/2);cz++) for (const side of ["x","z"]) {
    const wall=edgeAt(cx,cz,side);
    if (!wall || wall.open) continue;
    const a=Math.abs(x-wall.x), b=Math.abs(z-wall.z);
    if (side==="x"?a<s && b<1+size:b<s && a<1+size) return wall;
  }
  return null;
}
const homeEdge=(cx,cz,side)=>atHome(cx,cz) || atHome(cx+(side==="x"?1:0),cz+(side==="z"?1:0));
function whyNotEdge(kind,cx,cz,side) {
  const [x,z]=edgeMiddle(cx,cz,side), close=who=>Math.abs(who.x-x)<(side==="x"?.65:1.4) && Math.abs(who.z-z)<(side==="z"?.65:1.4);
  if (homeEdge(cx,cz,side)) return "House in the way";
  if (edgeAt(cx,cz,side)) return "Already built";
  if (houseAround(x,z,1) || siteWall(x,z,.5)) return "Ruin in the way";
  if (close(game.hero) || game.zombies.some(close)) return "Someone is there";
  return affordable(priceOf(kind))?"":"Need more";
}

// ---------- Your house gets stronger ----------

const HOUSE_LEVELS=[
  { name:"Old house", hp:500 },
  { name:"Braced house", hp:850, cost:{wood:80,scrap:20} },
  { name:"Fortified house", hp:1300, cost:{block:24,ore:20,scrap:30} },
];
const houseMost=()=>HOUSE_LEVELS[game.houseLevel||0].hp;
const houseCost=()=>{ const next=HOUSE_LEVELS[(game.houseLevel||0)+1]; return next?scaled(next.cost,game.rules.buildCost):null; };
function upgradeHouse() {
  const cost=houseCost();
  if (!cost || !pay(cost)) return false;
  const before=houseMost();
  game.houseLevel=(game.houseLevel||0)+1;
  game.houseHp+=houseMost()-before;
  happened("build",0,3);
  return true;
}
