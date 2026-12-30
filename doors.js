// Buildings you can go into. They are closed: four walls, a roof, and one door on the south side.
// The farm and the camps stay open. How they look is in houses.js.

const OPEN_KINDS=new Set(["camp","farmhouse","barn"]);
const isClosed=site=>!OPEN_KINDS.has(site[1]);
const DOOR_WIDE=.95;                     // half of the way through
const doorOpenAt=site=>game.openDoors.has(site[0]);
// The building around a spot, or null.
function siteInside(x,z) {
  for (const site of sitesNear(x,z)) if (Math.abs(x-site[2])<3.78 && Math.abs(z-site[3])<2.88 && isClosed(site)) return site;
  return null;
}
const sameRoom=(a,b)=>siteInside(a.x,a.z)===siteInside(b.x,b.z);
function siteDoorNear(x,z,reach=1.9) {
  for (const site of sitesNear(x,z)) if (isClosed(site) && Math.abs(x-site[2])<1.6 && Math.abs(z-site[3]-3)<reach) return site;
  return null;
}
function doorAction() {
  const site=siteDoorNear(game.hero.x,game.hero.z);
  return site?{kind:"siteDoor",site,x:site[2],z:site[3]+3,open:doorOpenAt(site)}:null;
}
function useSiteDoor(site) {
  if (doorOpenAt(site)) {
    for (const who of [game.hero,...game.zombies]) if (Math.abs(who.x-site[2])<1.4 && Math.abs(who.z-site[3]-3)<.75) return false;       // someone stands in it
    game.openDoors.delete(site[0]);
  } else game.openDoors.add(site[0]);
  happened("door",site[2],site[3]+3,doorOpenAt(site));
  return true;
}
// The infected find the door too, and beat on it until it gives way.
function throughDoor(zombie,goal) {
  const here=siteInside(zombie.x,zombie.z), there=siteInside(goal.x,goal.z);
  if (here===there) return goal;
  const site=here||there, x=site[2], z=site[3]+3, lined=Math.abs(zombie.x-x)<.42;
  if (here) return lined?{x,z:z+1.3}:{x,z:site[3]+1.6};
  // Around the corner first, then to the step in front of the door.
  if (zombie.z<z+.6 && Math.abs(zombie.x-x)<5.2 && !lined) return zombie.z<z-.2?{x:x+(Math.sign(zombie.x-x)||1)*5.4,z:zombie.z+1.5}:{x,z:z+1.1};
  return lined?{x,z:z-1.4}:{x,z:z+1.1};
}
function beatDoor(zombie) {
  const site=siteDoorNear(zombie.x,zombie.z,1.2);
  if (!site || doorOpenAt(site)) return false;
  if (zombie.wait>0) return true;
  zombie.wait=1;
  happened("thump",site[2],site[3]+3);
  zombie.beats=(zombie.beats||0)+(sizeOf(zombie)>1.4?3:1);
  if (zombie.beats>=5) { zombie.beats=0; useSiteDoor(site); }
  return true;
}
