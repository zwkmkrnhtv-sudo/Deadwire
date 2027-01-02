// A shelter you dig yourself. A hatch on your own land, a few metres of stairs, and one room. From there you dig the
// others, one wall at a time, and furnish them like a house. It needs air as it grows, and it is never quite safe: when
// the big horde comes, the strong ones go for the hatch, and behind a broken hatch they come down. No drawing: shelterlook.js.
//
// For the rest of the game it is one more bunker (bunker.js), only that its drawing changes while you dig.

const SHELTER_PAGE=-32;
// The rooms: first column, first row, squares wide and deep. h is where the stairs come down.
const DIG_ROOMS={ a:[1,1,5,4], b:[7,1,5,4], c:[13,1,5,4], d:[1,6,5,4], e:[7,6,5,4], f:[13,6,5,4], g:[1,11,5,5], h:[7,11,5,5], i:[13,11,5,5] };
// Where one room opens into the next: column, row, and the two rooms.
const DIG_WAYS=[[6,2,"a","b"],[12,2,"b","c"],[6,7,"d","e"],[12,7,"e","f"],[6,13,"g","h"],[12,13,"h","i"],[3,5,"a","d"],[9,5,"b","e"],[15,5,"c","f"],[3,10,"d","g"],[9,10,"e","h"],[15,10,"f","i"]];
const DIG={ cost:{plank:10,block:8,bolts:6}, strokes:6, stamina:11, stone:12, air:3, stale:.35, guests:4, perHorde:1.5, most:14, hears:46 };
const HATCHES=new Set(["shelterHatch","blastHatch"]);

Object.assign(TECHS,{
  Dugout:{ name:"Dig a shelter", branch:"Settlement", about:"A hatch in your yard and rooms below it: storage, beds, a laboratory, whatever you carry down.", needs:["Expansion","Construction"], cost:{steel:10,block:20,bolts:12,papers:4} },
  Bulkhead:{ name:"Blast hatch", branch:"Settlement", about:"Turns your hatch into one that takes three times as much.", needs:["Dugout","Machines"], cost:{steel:18,gears:6,circuit:3,papers:4} },
  Growlight:{ name:"Crops without sun", branch:"Agriculture", about:"Shelves with lamps that grow food under the ground.", needs:["Dugout","Greenhouses","Grid"], cost:{lightbulb:8,cable:8,tube:6,papers:3} },
});
Object.assign(SETTINGS.pieces,{
  shelterHatch:{ name:"Shelter hatch", cat:"Structures", tech:"Dugout", about:"The way down to rooms you dig yourself. One for every world. Strong infected try to break it when the horde comes.", cost:{steel:12,block:16,plank:12,bolts:12}, tools:["wrench","shovel"], hp:2000, solid:true, next:"blastHatch" },
  blastHatch:{ name:"Blast hatch", cat:"Structures", tech:"Bulkhead", about:"A hatch from a bunker's own plans. Takes three times as much.", cost:{steel:34,block:20,gears:6,motor:2,bolts:16}, tools:["wrench","shovel"], hp:6000, solid:true },
  airFan:{ name:"Ventilator", cat:"Power", tech:"Dugout", grid:true, station:true, kw:.5, always:true, below:true, about:"Fresh air for three more rooms of a shelter. Uses half a kW all the time.", cost:{motor:1,sheet:3,filter:2,cable:2}, tools:["driver"], hp:120, solid:true },
  growShelf:{ name:"Grow shelf", cat:"Farming", tech:"Growlight", grid:true, station:true, kw:.5, always:true, below:true, about:"Three seeds give six meals under lamps, without sun and without rain. Stops growing when the power is out.", cost:{tube:4,sheet:3,lightbulb:3,cable:2,plastic:2}, tools:["driver"], hp:110, solid:true, crop:{seeds:3,food:6,rate:1.5,inside:true} },
});
// What else may stand down there, besides everything that is made for rooms.
const BELOW_TOO=new Set(["bank","bigbank","purifier","partsBin"]);

// ---------- The drawing of it ----------

const hatchPiece=()=>{ const s=game.shelter, p=s && game.pieces.get(s.cx+","+s.cz); return p && HATCHES.has(p.kind)?p:null; };
const isDug=id=>!!game.shelter?.rooms.includes(id);
const roomOfDig=(i,j)=>{ for (const id in DIG_ROOMS) { const [a,b,w,d]=DIG_ROOMS[id]; if (i>=a && i<a+w && j>=b && j<b+d) return id; } return ""; };
let dug=null, dugFor=null, dugMark="";
// The shelter as a bunker. Made anew when a room is dug or something is set down in it.
function shelterBunker() {
  const s=game?.shelter;
  if (!s) return null;
  const mark=s.rooms+"/"+game.builds+"/"+game.pieces.size;
  if (dug && dugFor===s && dugMark===mark) return dug;
  const wide=19, deep=17, x=SHELTER_PAGE*PAGE+s.cx*2, z=s.cz*2, left=x-wide, top=z-deep, stands=new Set();
  for (const p of game.pieces.values()) if (isUnder(p.x) && SETTINGS.pieces[p.kind].solid) stands.add((p.x-left-1)/2+","+(p.z-top-1)/2);
  const plan=Array.from({length:deep},(_,j)=>Array.from({length:wide},(_,i)=>{
    const room=roomOfDig(i,j);
    if (i===9 && j===15) return "E";
    if (room) return !isDug(room)?"#":stands.has(i+","+j)?"o":".";
    return DIG_WAYS.some(([a,b,p,q])=>a===i && b===j && isDug(p) && isDug(q))?".":"#";
  }).join(""));
  dugFor=s; dugMark=mark;
  return dug={ own:true, key:"own", name:"Your shelter", page:SHELTER_PAGE, door:[s.cx*2,s.cz*2], x, z, wide, deep, left, top, plan, arena:-1, lab:-1, infected:[], nodes:[], leaves:[], spots:{E:[[left+19,top+31,9,15]]} };
}
const inShelter=who=>isUnder(who.x) && !!bunkerAt(who.x)?.own;
const SHELTER_STATE={ power:false, lower:true, boss:"none", cell:"shut", left:[] };
const shelterState=()=>{ SHELTER_STATE.power=airAndLight().lit; return SHELTER_STATE; };

// ---------- Setting things down ----------

function whyNotHatch(x,z) {
  if (game.shelter) return "You already have a shelter";
  if (siteInside(x,z) || homeInterior(x,z)) return "Only in the open";
  return ownLandAt(x,z)===null?"Not your land":"";
}
function startShelter(piece) { game.shelter={cx:piece.cx,cz:piece.cz,rooms:"h",cuts:{}}; }
const hatchStays=piece=>HATCHES.has(piece.kind) && !!game.shelter && (game.shelter.rooms.length>1 || [...game.pieces.values()].some(p=>isUnder(p.x)) || isUnder(game.hero.x));
function whyNotBelow(spec,cx,cz) {
  const b=shelterBunker();
  if (!b || !inShelter({x:cx*2})) return "Not down here";
  if (spec.edge || spec.trap || spec.size || spec.layer || !(spec.indoors || spec.below || [...BELOW_TOO].some(k=>SETTINGS.pieces[k]===spec))) return "Not down here";
  const [i,j]=cellIn(b,cx*2,cz*2), c=letterAt(b,i,j);
  if (c==="#") return "Dig first";
  if (c==="E" || i===9 && j===14) return "The stairs stay free";
  if (DIG_WAYS.some(([a,d,p,q])=>(a===i && d===j) || (a%6?a===i && Math.abs(d-j)===1:d===j && Math.abs(a-i)===1))) return "The way stays free";
  if (pieceAt(cx,cz)) return "Already built";
  return (spec.foot?underFoot(spec.foot,cx,cz):spec.solid && occupied(cx,cz))?"Someone is there":"";
}

// ---------- Air and light ----------

// One room breathes through the hatch, and so do the next two. After that every ventilator does three more.
let airAt=-9, airIs={need:0,have:0,ok:true,lit:false}, airFor=null;
function airAndLight() {
  if (airFor===game.shelter && Math.abs(game.played-airAt)<.5) return airIs;
  airAt=game.played; airFor=game.shelter;
  let have=0, lit=false;
  for (const p of game.pieces.values()) if (isUnder(p.x) && p.powered) { lit=true; if (p.kind==="airFan") have++; }
  const need=Math.max(0,Math.ceil(((game.shelter?.rooms.length||0)-3)/DIG.air));
  return airIs={need,have,ok:have>=need,lit};
}
// How much of your rest you get: little where the air is stale.
const shelterAir=()=>inShelter(game.hero) && !airAndLight().ok?DIG.stale:1;

// ---------- In, out, and digging ----------

const hatchNear=()=>{ const p=hatchPiece(), h=game.hero; return p && !levelOf(h.x) && Math.hypot(h.x-p.x,h.z-p.z)<2.5?p:null; };
// The wall you stand at, when there is a room to dig behind it.
function digSpot() {
  const b=bunkerNow(), h=game.hero;
  let best=null, least=2.1;
  for (const [i,j,p,q] of DIG_WAYS) {
    if (isDug(p)===isDug(q)) continue;
    const [x,z]=spotOf(b,i,j), far=Math.hypot(h.x-x,h.z-z);
    if (far<least) { least=far; best={kind:"dig",x,z,i,j,room:isDug(p)?q:p}; }
  }
  return best;
}
function shelterAction() {
  const h=game.hero;
  if (!isUnder(h.x)) { const p=hatchNear(); return p?{kind:"shelter",x:p.x,z:p.z}:null; }
  const b=bunkerNow(), [x,z]=b.spots.E[0];
  if (Math.hypot(h.x-x,h.z-z)<1.5) return {kind:"stairs",x,z};
  return digSpot();
}
function enterShelter() {
  const b=shelterBunker(), [x,z]=b.spots.E[0];
  game.crew.filter(c=>!c.away && comesAlong(c)).forEach((c,i)=>{ moveCrew(c,x-1.4+i%3*1.4,z-1.2); });
  Object.assign(game.hero,{x,z:z-1.7,angle:Math.PI});
  game.animals=[]; game.lures=[]; game.bullets=[];
  happened("stairs",x,z,"down");
}
function leaveShelter() {
  const b=shelterBunker(), [x,z]=b.door, turn=hatchPiece()?.rotation||0;
  // Out on the side the hatch opens to, or wherever there is room.
  const ways=[0,1,-1,2,.5,-.5,1.5,-1.5].map(q=>turn+q*Math.PI/2), way=ways.find(a=>!walkBlocked(x+Math.sin(a)*1.9,z+Math.cos(a)*1.9,.45))??turn;
  game.crew.filter(c=>inShelter(c) && c.order==="Follow").forEach((c,i)=>moveCrew(c,x+Math.sin(way)*(2.6+i*.5),z+Math.cos(way)*(2.6+i*.5)));
  Object.assign(game.hero,{x:x+Math.sin(way)*1.9,z:z+Math.cos(way)*1.9,angle:way});
  game.bullets=[];
  happened("stairs",x,z,"up");
}
// One stroke against the wall. The first one takes the beams and blocks that will hold the new room up.
function digOn(item) {
  const s=game.shelter, h=game.hero, n=s.cuts[item.room]||0;
  if (!n && !affordable(DIG.cost)) return "digneeds";
  if (!toolFor("pick") && !have("pick")) return "digpick";
  if (h.stamina<DIG.stamina) return "digtired";
  if (!n) pay(DIG.cost);
  h.stamina-=DIG.stamina;
  s.cuts[item.room]=n+1;
  happened("digging",item.x,item.z,n+1);
  if (n+1<DIG.strokes) return "";
  delete s.cuts[item.room];
  s.rooms+=item.room;
  receive({stone:DIG.stone});
  happened("dug",item.x,item.z);
  return airAndNext();
}
function airAndNext() { airFor=null; return airAndLight().ok?"dug":"dugstale"; }

// ---------- They come for it ----------

const isStrong=kind=>SETTINGS.zombies[kind].breaks>=9;
// The hatch, when this one goes for it. Only out of a horde: whoever just lives out there doesn't care.
function hatchFor(zombie) {
  const s=game.shelter;
  if (!s || zombie.roam || game.phase!=="night") return null;
  const p=hatchPiece(), below=inShelter(game.hero);
  if (!p || Math.hypot(p.x-zombie.x,p.z-zombie.z)>DIG.hears) return null;
  if (p.hp<=0) return (s.down||0)<shelterGuests() && (below || isStrong(zombie.kind) || zombie.look%3===0)?p:null;
  return isStrong(zombie.kind) && (below || zombie.look%2===0)?p:null;
}
const shelterGuests=()=>Math.min(DIG.most,Math.round(DIG.guests+DIG.perHorde*game.stats.hordes));
// Down the stairs. True when it is no longer up here.
function climbDown(zombie,hatch) {
  if (hatch.hp>0 || Math.hypot(hatch.x-zombie.x,hatch.z-zombie.z)>2+.5*SETTINGS.zombies[zombie.kind].size) return false;
  const s=game.shelter, [x,z]=shelterBunker().spots.E[0];
  s.down=(s.down||0)+1;
  Object.assign(zombie,{x:x+(random()-.5)*.8,z:z-.9+(random()-.5)*.5,roam:true,place:"under",heard:20,idle:0,rising:.5,strike:null,stun:0,over:null});
  zombie.originX=zombie.x; zombie.originZ=zombie.z;
  if (s.down===1 || inShelter(game.hero)) happened("breach",hatch.x,hatch.z,s.down);
  return true;
}
// Down there they go for you, and for whatever you built when they can't reach you.
function invade(zombie,spec,dt) {
  const b=bunkerAt(zombie.x), hero=game.hero, below=inShelter(hero) && !hero.dead && hero.resting<=0;
  if (below && stepsTo(b,zombie,hero)>=0) { zombie.heard=Math.max(zombie.heard||0,6); return updateUnder(zombie,spec,dt); }
  zombie.scan=(zombie.scan||0)-dt;
  if (zombie.scan<=0 || !(zombie.prey?.hp>0) || game.pieces.get(zombie.prey.cx+","+zombie.prey.cz)!==zombie.prey) { zombie.scan=1.5; zombie.prey=preyBelow(b,zombie); }
  const prey=zombie.prey;
  if (!prey) return wander(zombie,dt);
  const far=Math.hypot(prey.x-zombie.x,prey.z-zombie.z);
  if (far<2) { zombie.angle=Math.atan2(prey.x-zombie.x,prey.z-zombie.z); return hit(zombie,spec,prey); }
  const to=nextSpot(b,zombie,prey);
  if (!to) return wander(zombie,dt);
  zombie.angle=Math.atan2(to.x-zombie.x,to.z-zombie.z);
  stepUnder(b,zombie,prey,spec.speed*.8*dt);
}
function preyBelow(b,zombie) {
  const steps=wayMap(b,zombie.x,zombie.z);
  let best=null, least=1e9;
  for (const p of game.pieces.values()) {
    if (!isUnder(p.x)) continue;
    const [i,j]=cellIn(b,p.x,p.z);
    for (const [a,c] of [[1,0],[-1,0],[0,1],[0,-1],[0,0]]) { const d=steps[(j+c)*b.wide+i+a]; if (d>=0 && d<least) { least=d; best=p; } }
  }
  return best;
}
function shelterDawn() { if (game.shelter) game.shelter.down=0; }
// Companions you told to stay down there stay.
const staysBelow=c=>inShelter(c) && ["Guard","Hold"].includes(c.order) && !!c.anchor && isUnder(c.anchor.x);

// ---------- What the menu says ----------

function shelterRows(id) {
  const s=game.shelter, p=hatchPiece();
  if (!s || !p || ownLandAt(p.x,p.z)!==id) return [];
  const air=airAndLight(), n=s.rooms.length, all=Object.keys(DIG_ROOMS).length, left=game.zombies.filter(z=>z.hp>0 && inShelter(z)).length;
  return [["Shelter",n+(n===1?" room":" rooms")+" of "+all+(left?" · "+left+" infected inside":"")],["Hatch",p.hp<=0?"Broken, repair it":Math.ceil(p.hp/p.maxHp*100)+"%"],["Air",air.ok?"Fresh":"Stale: "+(air.need-air.have)+" more ventilator"+(air.need-air.have===1?"":"s")+" with power"]];
}
