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
  if (piece.kind==="shockwire") return touchFence(zombie,piece);
  if (!spec.slow) return 1;
  hurtPiece(piece,spec.wear*dt*sizeOf(zombie));
  return harm(zombie,spec.damage*dt)?spec.slow:null;
}
// ---------- The leaf trap ----------

const roomOf=kind=>SETTINGS.zombies[kind].size>1.4?3:1;
const caughtIn=piece=>(piece.caught||[]).reduce((n,z)=>n+roomOf(z.kind),0);
const pitFull=piece=>caughtIn(piece)>=SETTINGS.pieces.pit.room;
function fallIn(zombie,piece) {
  if(zombie.warden) return 1;
  if (Math.hypot(zombie.x-piece.x,zombie.z-piece.z)>.85) return 1;
  if (caughtIn(piece)+roomOf(zombie.kind)>SETTINGS.pieces.pit.room) return 1;       // no room: it goes around
  (piece.caught||=[]).push({kind:zombie.kind,look:zombie.look,x:zombie.x,z:zombie.z});
  zombie.hp=0;
  happened("fall",piece.x,piece.z,piece);
  return null;
}
// An open pit stops you at its rim, but it never holds you. The infected go around one that is full.
function atPit(x,z,fromX,fromZ,onlyFull=false) {
  for (const a of [-.25,.25]) for (const b of [-.25,.25]) {           // the rim reaches a little over the square
    const piece=pieceAt(toCell(x+a),toCell(z+b));
    if (piece?.kind!=="pit" || !piece.caught?.length || (onlyFull && !pitFull(piece))) continue;
    const far=Math.hypot(x-piece.x,z-piece.z);
    if (far<1.2 && far<Math.hypot(fromX-piece.x,fromZ-piece.z)) return piece;
  }
  return null;
}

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
  if (piece.kind!=="log" && piece.kind!=="shockwire") return;
  piece.wait=Math.max(0,(piece.wait||0)-dt);
  if (piece.kind==="shockwire") return;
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
const trapNeeds=piece=>piece.kind==="pit"?(piece.caught?.length?"Pull out":""):piece.kind==="jaws" && piece.shut?"Set":piece.kind==="fire" && piece.fuel<.95 && !piece.burning?"Refuel":"";
function tendTrap(piece) {
  if (!trapNeeds(piece)) return false;
  if (piece.kind==="pit") {              // one body at a time, the top one first. What it carried is yours.
    const body=piece.caught.pop(), n=roomOf(body.kind)*2;
    if (!receive({scrap:n})) dropAt(piece.x,piece.z+1.6,[{key:"scrap",n}]);
    happened("pulled",piece.x,piece.z,{piece,body,at:piece.caught.length});
    return true;
  } else if (piece.kind==="fire") { if (!pay(SETTINGS.pieces.fire.refuel)) return false; piece.fuel=1; }
  else piece.shut=false;
  happened("build",piece.x,piece.z);
  return true;
}
