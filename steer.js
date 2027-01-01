// How the infected get around: past cars, trees and corners, around each other, each at a pace of its own.
// Nobody plans a route here. They look a few steps ahead, pick a side and keep to it until the way is clear again.

const STEER={look:1.8, free:4.5, size:.42, every:.13, patience:7, turns:[.4,.75,1.1,1.5,1.9,2.4], yaw:{walker:5,runner:8.5,big:3.2}};

// Only what always stands there. What you built is for them to break, not to walk around.
// Next to a building the way through its doors comes from floors.js, and then only things count, not its walls.
let steerWalls=true, steerHome=true, steerSize=STEER.size;
function openGround(x,z) {
  if (solidNode(x,z,steerSize) || steerHome && homeWall(x,z,steerSize)) return false;
  if (steerWalls) return !siteWall(x,z,steerSize);
  if (tooDeep(x,z,steerSize)) return false;
  for (const [a,b,wide,deep] of blocksNear(x,z)) if (Math.abs(x-a)<wide+steerSize && Math.abs(z-b)<deep+steerSize) return false;
  return true;
}
function wayOpen(from,angle,far) {
  const dx=Math.sin(angle), dz=Math.cos(angle);
  for (let s=Math.min(.45,far);s<=far;s+=.45) if (!openGround(from.x+dx*s,from.z+dz*s)) return false;
  return true;
}
// around: the cabin is in the way too. inSight: they go straight for it, in the same room.
// The direction to walk in, to get to something that lies at this angle and this far away.
function steer(foe,angle,far,dt,around,inSight) {
  const crowd=foe.crowd||0;
  foe.crowd=crowd*Math.max(0,1-6*dt);
  const indoors=levelOf(foe.x) || siteInside(foe.x,foe.z) || homeInterior(foe.x,foe.z);
  if (indoors && !inSight) return angle;            // floors.js leads from room to room
  steerHome=indoors || around; steerSize=indoors?.34:STEER.size;      // in a room: around the table
  steerWalls=indoors || !housesNear(foe.x,foe.z).some(h=>!h.home && inRing(h,foe.x,foe.z));
  foe.think=(foe.think||0)-dt;
  if (foe.think<=0) {
    foe.think=STEER.every*(.8+.4*((foe.look||0)%7)/6);      // not all in the same picture
    foe.bend=pickWay(foe,angle,far);
  }
  // Someone is in front: a little to the side, and round whoever they're crowding.
  const push=crowd*.95, both=angle+foe.bend+push;
  return push && !wayOpen(foe,both,.9)?angle+foe.bend:both;
}
function pickWay(foe,angle,far) {
  const near=Math.min(far,STEER.look);
  if (foe.side) {
    foe.along=(foe.along||0)+STEER.every;
    if (wayOpen(foe,angle,Math.min(far,STEER.free))) { foe.side=0; foe.along=0; return 0; }
    if (foe.along>STEER.patience) { foe.side=-foe.side; foe.along=0; }      // this leads nowhere: try the other way
  } else if (wayOpen(foe,angle,near)) return 0;
  const own=(foe.look||0)%2?1:-1;
  for (const turn of STEER.turns) for (const s of foe.side?[foe.side]:[own,-own]) if (wayOpen(foe,angle+turn*s,Math.min(1.35,STEER.look))) { foe.side=s; return turn*s; }
  if (foe.side) { foe.side=-foe.side; foe.along=0; }
  return 0;
}
// Turning takes them a moment, and they slow down for it. Returns the share of their pace that is left.
function turnTo(foe,angle,dt) {
  const off=Math.atan2(Math.sin(angle-foe.angle),Math.cos(angle-foe.angle)), most=(STEER.yaw[foe.kind]||5)*dt;
  foe.angle+=Math.max(-most,Math.min(most,off));
  return .3+.7*Math.max(0,Math.cos(off));
}
// Some are quicker than others, and nobody walks evenly. On average it comes out at the pace in the settings.
function ownPace(foe) {
  const n=foe.look||0;
  return (.9+.2*((n*7)%11)/10)*(1+.22*Math.sin(game.played*(3.1+(n%5)*.35)+n));
}
// Called for every two that are close: whoever has the other one in the way remembers on which side.
function noteCrowd(a,b,dx,dz,far,room) {
  if (far>room*1.35) return;
  for (const [me,x,z] of [[a,dx,dz],[b,-dx,-dz]]) {
    const ahead=(x*Math.sin(me.angle)+z*Math.cos(me.angle))/far;
    if (ahead<.45) continue;
    const beside=x*Math.cos(me.angle)-z*Math.sin(me.angle), s=Math.abs(beside)<.12?((me.look||0)%2?1:-1):-Math.sign(beside);
    me.crowd=(me.crowd||0)*.6+s*.4*ahead;
  }
}
// Wedged between the furniture for three seconds, without beating on anything: then they shove their way over it.
function wedged(foe,dt) {
  if (foe.over>0) return false;
  foe.shove=Math.max(0,(foe.shove||0)-dt);
  if (foe.shove>0) return true;
  foe.still=(foe.still||0)+dt;
  if (foe.still<1.5) return false;
  const stuck=foe.wait<=0 && foe.stillX!==undefined && Math.hypot(foe.x-foe.stillX,foe.z-foe.stillZ)<.3;
  foe.count=stuck?(foe.count||0)+1:0;
  foe.still=0; foe.stillX=foe.x; foe.stillZ=foe.z;
  if (foe.count>=2) { foe.count=0; foe.shove=1.4; }
  return foe.shove>0;
}
// Does a building or something else that always stands there stop this step?
function inWay(foe,x,z,dt) {
  const house=siteInside(x,z);
  if (!house) return siteWall(x,z,.3);
  return wedged(foe,dt)?houseWall(house,x,z,.18,false):siteWall(x,z,.22);
}
