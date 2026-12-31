// What you can see inside a building: only what has a straight line to your eyes. Walls and closed doors
// are in the way, so from the living room you see a slice of the kitchen through its open door.
// Every question here is asked with lines on the floor plan. darkness.js draws what you can't see.

const cellOf=(i,j)=>i+","+j;
// Everything that blocks the view on one floor, as lines [x1,z1,x2,z2] in the building's own metres.
const sightLines=new Map();
function linesOf(house,level) {
  const doors=house.plan.doors.filter(d=>d.level===level), key=house.name+level+house.kind+doors.map(d=>doorOpenAt(house,d.n)?1:0).join("");
  let lines=sightLines.get(key);
  if (lines) return lines;
  if (sightLines.size>60) sightLines.clear();
  sightLines.set(key,lines=[]);
  for (const [at,edge] of floorOf(house,level)?.edges||[]) {
    const [i,j,side]=at.split(","), x=i*2+(side==="E"?1:0), z=j*2+(side==="S"?1:0), add=(from,to)=>lines.push(side==="E"?[x,z+from,x,z+to]:[x+from,z,x+to,z]);
    if (edge.type==="rail") continue;
    if (edge.type==="wall" || edge.type==="door" && !doorOpenAt(house,edge.door)) add(-1,1); else { add(-1,-edge.half); add(edge.half,1); }
  }
  return lines;
}
const crosses=([a,b,c,d],x1,z1,x2,z2)=>a===c?(x1<a)!==(x2<a) && within(z1+(z2-z1)*(a-x1)/(x2-x1),b,d):(z1<b)!==(z2<b) && within(x1+(x2-x1)*(b-z1)/(z2-z1),a,c);
const within=(v,from,to)=>v>=from && v<=to;
const clearSight=(lines,x1,z1,x2,z2)=>!lines.some(l=>crosses(l,x1,z1,x2,z2));

// Where you look from, in the building's metres: null when nothing of that floor can be seen.
function eyeIn(house) {
  const h=game.hero, mine=siteInside(h.x,h.z)===house;
  if (!mine && (levelOf(h.x) || !houseOpen(house) || Math.hypot(house.x-h.x,house.z-h.z)>18+house.wide)) return null;
  return {x:flatX(h.x)-house.ox,z:h.z-house.oz,level:mine?levelOf(h.x):0,mine};
}
const houseOpen=house=>!!house.plan.open || house.plan.doors.some(d=>d.outer && doorOpenAt(house,d.n));
// Can you see this spot, or something this wide around it?
function spotSeen(house,x,z,wide=0) {
  const eye=eyeIn(house);
  if (!eye || levelOf(x)!==eye.level) return false;
  const lines=linesOf(house,eye.level), lx=flatX(x)-house.ox, lz=z-house.oz;
  return clearSight(lines,eye.x,eye.z,lx,lz) || wide>0 && [[wide,0],[-wide,0],[0,wide],[0,-wide]].some(([a,b])=>clearSight(lines,lx,lz,lx+a,lz+b) && clearSight(lines,eye.x,eye.z,lx+a,lz+b));
}
const roomSeen=(house,x,z)=>spotSeen(house,x,z,.6);

// The squares of a floor of which you see something. Worked out again when you move or a door does.
const lastLook={key:"",seen:new Set()};
function squaresSeen(house,eye) {
  const floor=floorOf(house,eye.level), lines=linesOf(house,eye.level), seen=new Set();
  floor.rooms.forEach((row,j)=>[...row].forEach((c,i)=>{
    if (c!==" " && [[0,0],[.8,.8],[-.8,.8],[.8,-.8],[-.8,-.8],[0,.8],[0,-.8],[.8,0],[-.8,0]].some(([a,b])=>clearSight(lines,eye.x,eye.z,i*2+a,j*2+b))) seen.add(cellOf(i,j));
  }));
  return seen;
}
function seenIn(house) {
  const eye=eyeIn(house), key=eye?house.name+house.kind+eye.level+eye.mine+Math.round(eye.x*5)+","+Math.round(eye.z*5)+house.plan.doors.map(d=>doorOpenAt(house,d.n)?1:0).join(""):house.name;
  if (lastLook.key!==key || lastLook.game!==game) Object.assign(lastLook,{key,game,seen:eye?squaresSeen(house,eye):new Set()});
  return lastLook.seen;
}
// Can you see what is at this spot? Not through walls, floors and closed doors.
function inView(x,z) {
  const house=siteInside(x,z), hero=game.hero, mine=siteInside(hero.x,hero.z), level=levelOf(hero.x);
  if (level< -10) return levelOf(x)===level;
  if (!house) return level>=0;
  if (house===mine && levelOf(x)!==level) { const hole=floorOf(house,level)?.hole; return !!hole && levelOf(x)===level-1 && alongStairs(house,hole,x,z)>.15; }
  return (house===mine || !mine) && spotSeen(house,x,z,.35);
}
// How far you see in each direction, all around: for the picture of what is dark.
const RAYS=720, rays=new Float32Array(RAYS);
function lookAroundIn(house,eye) {
  const lines=linesOf(house,eye.level);
  for (let k=0;k<RAYS;k++) {
    const turn=k*Math.PI*2/RAYS, dx=Math.cos(turn), dz=Math.sin(turn);
    let far=99;
    for (const [a,b,c,d] of lines) {
      if (a===c) { const t=(a-eye.x)/dx; if (t>0 && t<far && within(eye.z+dz*t,b,d)) far=t; }
      else { const t=(b-eye.z)/dz; if (t>0 && t<far && within(eye.x+dx*t,a,c)) far=t; }
    }
    rays[k]=far;
  }
  return rays;
}
