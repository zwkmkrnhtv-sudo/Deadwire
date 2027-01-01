// What a base grows into once you know more: a medical bench, clean water by the barrel, and a base that wakes you up and
// bites back. The buildings, what you learn for them, and how the alarm, the fence and the purifier work. No drawing.

Object.assign(SETTINGS.pieces,{
  medbench:{ name:"Medical bench", cat:"Research", tech:"Medicine", about:"Make antibiotics, painkillers and stimulants.", cost:{plank:8,glass:4,cleaner:2,cloth:2}, tools:["mallet"], hp:130, solid:true, indoors:true, station:true },
  purifier:{ name:"Water purifier", cat:"Manufacturing", tech:"Purification", grid:true, kw:2, slots:4, about:"Turns raw water into clean water. Near a shore or a rain tank it fills up by itself. Needs 2 kW while working.", cost:{sheet:4,tube:4,filter:3,motor:1}, tools:["wrench"], hp:170, solid:true,
    makes:[{needs:{rawwater:2},gives:{water:2},time:6}] },
  alarm:{ name:"Motion alarm", cat:"Defense", tech:"Highvoltage", grid:true, station:true, kw:.5, always:true, reach:18, about:"Rings when something comes within 18 m, and tells you from where. Uses half a kW.", cost:{circuit:1,cable:3,cell:1,sheet:1}, tools:["driver"], hp:80, solid:true, foot:[.25,.25] },
  shockwire:{ name:"Electric fence", cat:"Traps", tech:"Highvoltage", grid:true, station:true, kw:1, guards:5, trap:true, slow:.5, wear:1.5, jolt:16, throws:2.6, reload:1.1, about:"Throws back whatever touches it while it has power. Uses 1 kW, and only while something is close.", cost:{wood:3,cable:3,scrap:3}, tools:["pliers"], hp:150 },
  bigbank:{ name:"Industrial battery", cat:"Power", tech:"Highvoltage", grid:true, station:true, holds:1800, about:"Stores as much as five battery banks.", cost:{steel:6,cell:16,cable:6,circuit:1}, tools:["driver","wrench"], hp:260, solid:true },
});
SETTINGS.pieces.bank.holds=POWER.capacity;

Object.assign(TECHS,{
  Medicine:{ name:"Medicine", branch:"Survival", about:"A medical bench for antibiotics and painkillers. Companions can carry a medic's bag.", needs:["Survival"], cost:{herb:6,cleaner:2,papers:1} },
  Tailoring:{ name:"Tailoring", branch:"Survival", about:"Leather coats, camouflage cloaks, respirators and tool belts.", needs:["Survival"], cost:{cloth:6,hide:4,papers:1} },
  Purification:{ name:"Clean water", branch:"Electricity", about:"A purifier that turns raw water into clean water by itself.", needs:["Grid"], cost:{filter:2,tube:2,manual:1} },
  Highvoltage:{ name:"High voltage", branch:"Electricity", about:"Electric fences, motion alarms and industrial batteries.", find:"voltage", needs:["Grid","Electronics"], cost:{circuit:2,cable:6,manual:1} },
});
RIGS.medic={ name:"Medic's bag", need:"Medicine", cost:{bandage:4,antiseptic:2,cloth:1}, about:"Stays close and looks after your wounds" };

// ---------- The fence ----------

const isLive=piece=>!!piece.powered && !piece.paused;
// Somebody walks into it. Gives back how fast they can go on, like stepOn in traps.js.
function touchFence(zombie,piece) {
  const spec=SETTINGS.pieces.shockwire;
  if (!isLive(piece)) return spec.slow;
  if ((piece.wait||0)>0) return spec.slow;
  piece.wait=spec.reload;
  hurtPiece(piece,spec.wear*sizeOf(zombie));
  happened("jolt",zombie.x,zombie.z);           // back to where it came from
  strikeFoe(zombie,spec.jolt,-Math.sin(zombie.angle||0),-Math.cos(zombie.angle||0),spec.throws,1);
  return zombie.hp>0?0:null;
}
// It only draws power while there is somebody to keep out.
const fenceBusy=piece=>game.zombies.some(z=>!(z.rising>0) && Math.abs(z.x-piece.x)<SETTINGS.pieces.shockwire.guards && Math.abs(z.z-piece.z)<SETTINGS.pieces.shockwire.guards);

// ---------- The alarm ----------

const ALARM={ every:.5, quiet:25 };
function updateAlarm(piece,dt) {
  piece.hush=Math.max(0,(piece.hush||0)-dt); piece.look=(piece.look||0)-dt;
  if (piece.look>0) return;
  piece.look=ALARM.every;
  if (!isLive(piece) || levelOf(piece.x)) return;
  let near=null, best=SETTINGS.pieces.alarm.reach;
  for (const z of game.zombies) { const far=Math.hypot(z.x-piece.x,z.z-piece.z); if (far<best && !(z.rising>0) && !isUnder(z.x)) { best=far; near=z; } }
  // It rings once for a group, and again when it was quiet for a while.
  if (near && !piece.hush) happened("alarm",piece.x,piece.z,{ x:near.x, z:near.z });
  if (near) piece.hush=ALARM.quiet;
}

// ---------- The purifier ----------

const byWater=piece=>shore(piece.x,piece.z)<6 || [...game.pieces.values()].some(p=>p.kind==="tank" && farFrom(p,piece.x,piece.z)<4);
function drawWater(piece,dt) {
  if ((piece.sip=(piece.sip||0)-dt)>0) return;
  piece.sip=2;
  if (!piece.paused && countBox(piece.slots,"rawwater")<2 && byWater(piece)) putIn(piece.slots,newStack("rawwater",2));
}

// ---------- A companion with a medic's bag ----------

const BAG={ near:7, every:10, heals:8, cleans:12 };
function medicStep(c,dt) {
  if (!c.modules?.includes("medic")) return;
  c.bag=Math.max(0,(c.bag||0)-dt);
  const hero=game.hero;
  if (c.bag || c.away || !(c.condition>0) || gap(c,hero)>BAG.near || !sameRoom(c,hero) || hero.hp>=hpMost()-1 && !(hero.cut>0) && !sickness()) return;
  c.bag=BAG.every; hero.cut=0; hero.sick=Math.max(0,sickness()-BAG.cleans); hero.hp=Math.max(hero.hp,Math.min(hpMost(),hero.hp+BAG.heals));
  happened("tended",hero.x,hero.z,c.name);
}
