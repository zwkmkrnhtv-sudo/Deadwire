// What you can see inside a building: the room you are in, and every room you can look into through an
// opening or an open door. Close a door and what is behind it is hidden again, the infected included.

const cellOf=(i,j)=>i+","+j;
// Can you look from one square to the next one on this side?
function looksThrough(house,floor,i,j,side) {
  const edge=side==="N"?floor.edges.get(i+","+(j-1)+",S"):side==="W"?floor.edges.get((i-1)+","+j+",E"):floor.edges.get(i+","+j+","+side);
  return !edge || edge.type==="rail" || edge.type==="way" || edge.type==="door" && doorOpenAt(house,edge.door);
}
// All squares of a floor that can be seen from these ones.
function squaresSeen(house,level,from) {
  const floor=floorOf(house,level), seen=new Set(), todo=[...from];
  while (floor && todo.length) {
    const [i,j]=todo.pop(), key=cellOf(i,j);
    if (seen.has(key) || !floor.room(i,j)) continue;
    seen.add(key);
    for (const side in SIDE_WAY) if (looksThrough(house,floor,i,j,side)) todo.push([i+SIDE_WAY[side][0],j+SIDE_WAY[side][1]]);
  }
  return seen;
}
const doorsteps=(house,open=true)=>house.plan.doors.filter(d=>d.outer && !d.level && (!open || doorOpenAt(house,d.n))).map(d=>[(d.x-SIDE_WAY[d.side][0])/2,(d.z-SIDE_WAY[d.side][1])/2]);
const lastLook={key:"",seen:new Set()};
// The squares you see right now: in your own building from where you stand, in another one through its open street doors.
function seenIn(house) {
  const h=game.hero, mine=siteInside(h.x,h.z)===house, level=mine?levelOf(h.x):0, at=mine?houseCell(house,h.x,h.z):null;
  const open=house.plan.doors.map(d=>doorOpenAt(house,d.n)?1:0).join(""), key=house.name+house.kind+level+":"+at+open;
  if (lastLook.key!==key || lastLook.game!==game) Object.assign(lastLook,{key,game,seen:squaresSeen(house,level,mine?[at]:doorsteps(house))});
  return lastLook.seen;
}
const roomSeen=(house,x,z)=>{ const [i,j]=houseCell(house,x,z); return seenIn(house).has(cellOf(i,j)); };
// Can you see what is at this spot? Not through walls, floors and closed doors.
function inView(x,z) {
  const house=siteInside(x,z), hero=game.hero, mine=siteInside(hero.x,hero.z), level=levelOf(hero.x);
  if (level< -10) return levelOf(x)===level;
  if (!house) return level>=0;
  if (house===mine) { if (levelOf(x)===level) return roomSeen(house,x,z); const hole=floorOf(house,level)?.hole; return !!hole && levelOf(x)===level-1 && alongStairs(house,hole,x,z)>.15; }
  return !mine && !levelOf(x) && houseOpen(house) && Math.hypot(house.x-hero.x,house.z-hero.z)<18 && roomSeen(house,x,z);
}
const houseOpen=house=>house.plan.doors.some(d=>d.outer && doorOpenAt(house,d.n));
