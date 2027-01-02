// Where you live, the ground shows it: bare earth around the fire and in front of the workbench, a worn strip
// along the palisade, churned mud at the gate. It comes from what stands there, so there is nothing to save.

// How bare it gets, and how many metres around the thing.
const TROD={ campfire:[1,3.4], gate:[1,2.9], coop:[.95,2.7], plot:[.55,.8], lamp:[.55,1.1], gridLight:[.55,1.1], powerPole:[.45,.9], solarRack:[.5,1], yardBell:[.8,1.8], greenhouse:[.7,1.5], foundation:[.7,1.1], paving:[.6,.9], boards:[.6,.9] };
function wearOf(kind) {
  const s=SETTINGS.pieces[kind];
  if (!s || s.indoors) return null;
  return TROD[kind]||=s.trap?[.8,1.2]:JOINS.has(kind)?[.85,1.5]:s.slots||s.makes||/Workshop|Manufacturing|Farming/.test(s.cat)?[.95,2.5]:[.75,1.5];
}

const trod={pieces:new Map(), cells:new Map(), tiles:new Set(), cover:new Set(), grower:null, game:null, built:-1};
const wearKey=(x,z)=>Math.floor(x/2)*8192+Math.floor(z/2);
function stampWear(spot,add) {
  const [x,z,w,d,,reach]=spot, r=reach+1.2;
  for (let a=Math.floor((x-w-r)/2);a<=Math.floor((x+w+r)/2);a++) for (let b=Math.floor((z-d-r)/2);b<=Math.floor((z+d+r)/2);b++) {
    const key=a*8192+b, list=trod.cells.get(key);
    if (add) list?list.push(spot):trod.cells.set(key,[spot]);
    else if (list) { const left=list.filter(s=>s!==spot); left.length?trod.cells.set(key,left):trod.cells.delete(key); }
  }
  // The pictures of the ground and the grass that have to be made again.
  for (const [size,list] of [[TILE,trod.tiles],[CELL,trod.cover]]) for (let a=Math.floor((x-w-r)/size);a<=Math.floor((x+w+r)/size);a++) for (let b=Math.floor((z-d-r)/size);b<=Math.floor((z+d+r)/size);b++) list.add(a+","+b);
}
// How worn it is at one spot, 0 to 1. rough: the noise of the ground there, so that the edge is never a circle.
function baseWear(x,z,rough) {
  const list=trod.cells.get(wearKey(x,z));
  if (!list) return 0;
  let most=0;
  for (const [px,pz,w,d,much,reach] of list) {
    const off=Math.hypot(Math.max(0,Math.abs(x-px)-w),Math.max(0,Math.abs(z-pz)-d))+rough*reach;
    if (off<reach) most=Math.max(most,much*step01(reach,reach*.3,off));
  }
  return most;
}
function updateWear() {
  if (trod.game!==game || trod.built!==game.builds) {
    trod.game=game; trod.built=game.builds;
    const now=new Map();
    for (const p of game.pieces.values()) { const how=wearOf(p.kind); if (how && !isUnder(p.x)) now.set(p.kind+p.cx+","+p.cz+","+p.rotation,[p,how]); }
    for (const [key,spot] of trod.pieces) if (!now.has(key)) { stampWear(spot,false); trod.pieces.delete(key); }
    for (const [key,[p,how]] of now) if (!trod.pieces.has(key)) { const [w,d]=footprint(p.kind,p.rotation), spot=[p.x,p.z,w,d,...how]; trod.pieces.set(key,spot); stampWear(spot,true); }
  }
  // One tile of ground a frame, and the grass bit by bit. What is not there yet gets it right from the start.
  for (const key of trod.tiles) {
    trod.tiles.delete(key);
    const [a,b]=key.split(",").map(Number);
    if (tileJob?.a===a && tileJob.b===b) tileJob=null;
    if (terrain.has(key)) { for (const _ of maskTile(a,b)); break; }
  }
  while (!trod.grower && trod.cover.size) {
    const [key]=trod.cover; trod.cover.delete(key); coverGrowers.delete(key);
    if (coverCells.has(key)) trod.grower={key,steps:growCover(...key.split(",").map(Number))};
  }
  if (trod.grower) { const s=trod.grower.steps.next(); if (s.done) { coverCells.set(trod.grower.key,s.value); trod.grower=null; cover.dirty=true; } }
}
