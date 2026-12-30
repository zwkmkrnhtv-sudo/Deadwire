// Traps, and what they do to whoever walks in. What they cost and how strong they are is in pieces.js.

// Someone steps on a piece. Gives back how fast they can still walk: 0 is stuck, null means they are gone.
function stepOn(zombie,piece,dt) {
  const spec=SETTINGS.pieces[piece.kind];
  if (!spec.trap) return 1;
  if (piece.kind==="jaws") {
    if (piece.shut || sizeOf(zombie)>1.4) return 1;
    piece.shut=true;
    zombie.held=spec.holds/sizeOf(zombie);
    happened("snap",piece.x,piece.z);
    return harm(zombie,spec.damage)?0:null;
  }
  if (piece.kind==="fire") {
    if (!(piece.fuel>0)) return 1;
    if (!piece.burning) happened("ignite",piece.x,piece.z);
    piece.burning=2.5;                   // it burns on a little after they are through
    zombie.burning=3;
    return harm(zombie,spec.damage*dt)?.8:null;
  }
  if (piece.kind==="pit") return fallIn(zombie,piece);
  if (!spec.slow) return 1;
  hurtPiece(piece,spec.wear*dt*sizeOf(zombie));
  return harm(zombie,spec.damage*dt)?spec.slow:null;
}
// ---------- The leaf trap ----------

const roomOf=kind=>SETTINGS.zombies[kind].size>1.4?3:1;
const caughtIn=piece=>(piece.caught||[]).reduce((n,z)=>n+roomOf(z.kind),0);
const pitFull=piece=>caughtIn(piece)>=SETTINGS.pieces.pit.room;
function fallIn(zombie,piece) {
  if (Math.hypot(zombie.x-piece.x,zombie.z-piece.z)>.85) return 1;
  if (caughtIn(piece)+roomOf(zombie.kind)>SETTINGS.pieces.pit.room) return .7;      // no room: over the others' heads
  (piece.caught||=[]).push({kind:zombie.kind,look:zombie.look,x:zombie.x,z:zombie.z});
  zombie.hp=0;
  happened("fall",piece.x,piece.z,piece);
  return null;
}
// An open pit stops you at its rim, but it never holds you.
function atPit(x,z,fromX,fromZ) {
  const piece=pieceAt(toCell(x),toCell(z));
  if (piece?.kind!=="pit" || !piece.caught?.length) return false;
  const far=Math.hypot(x-piece.x,z-piece.z);
  return far<1.05 && far<Math.hypot(fromX-piece.x,fromZ-piece.z);
}
const threatNear=(at,far)=>game.zombies.some(z=>Math.hypot(z.x-at.x,z.z-at.z)<far);

function harm(zombie,amount) {           // false when that was the end of it
  zombie.hp-=amount;
  if (zombie.hp>0) return true;
  zombie.hp=0;
  hurtZombie(zombie,0);
  return false;
}

// Once a step for each trap that does something by itself.
function updateTrap(piece,dt) {
  const spec=SETTINGS.pieces[piece.kind];
  if (piece.kind==="fire") {
    if (piece.fuel===undefined) piece.fuel=1;
    if (!piece.burning) return;
    piece.burning=Math.max(0,piece.burning-dt);
    piece.fuel=Math.max(0,piece.fuel-dt/spec.lasts);
    if (!piece.fuel) piece.burning=0;
  }
  if (piece.kind!=="log") return;
  piece.wait=Math.max(0,(piece.wait||0)-dt);
  if (piece.swing>0) {                   // it hits half a beat after it's let go
    const before=piece.swing;
    piece.swing=Math.max(0,piece.swing-dt);
    if (before>.55 && piece.swing<=.55) for (const z of game.zombies) {
      const dx=z.x-piece.x, dz=z.z-piece.z, far=Math.hypot(dx,dz)||1;
      if (far<spec.reach && z.hp>0) strikeFoe(z,spec.damage,dx/far,dz/far,3.4,1.2);
    }
  }
  if (piece.wait<=0 && game.zombies.some(z=>!(z.rising>0) && Math.hypot(z.x-piece.x,z.z-piece.z)<spec.reach-.3)) {
    piece.wait=spec.reload; piece.swing=.8;
    happened("logswing",piece.x,piece.z);
    hurtPiece(piece,spec.wear);
  }
}
// What your hands do with a trap: set it again, or lay new wood. Empty when nothing needs doing.
const trapNeeds=piece=>piece.kind==="pit"?(piece.caught?.length?`Clear ${caughtIn(piece)} of ${SETTINGS.pieces.pit.room}`:""):piece.kind==="jaws" && piece.shut?"Set":piece.kind==="fire" && piece.fuel<.95 && !piece.burning?"Refuel":"";
function tendTrap(piece) {
  if (!trapNeeds(piece)) return false;
  if (piece.kind==="pit") {              // what they carried is yours, and new leaves go on top
    if (threatNear(piece,6)) return false;
    const found={scrap:caughtIn(piece)*2};
    if (!receive(found)) dropAt(piece.x,piece.z+1.4,[{key:"scrap",n:found.scrap}]);
    piece.caught=[];
  } else if (piece.kind==="fire") { if (!pay(SETTINGS.pieces.fire.refuel)) return false; piece.fuel=1; }
  else piece.shut=false;
  happened("build",piece.x,piece.z);
  return true;
}
