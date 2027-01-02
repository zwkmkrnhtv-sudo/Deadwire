// Military bunkers: what is under the ground. A bunker is a drawing made of letters, so another one
// is another drawing. Like the floors of a building it is kept on a page of its own, far down (see floors.js):
// right under its hatch, and the stairs take you there and back.
// Nothing in this file draws. The pictures are in under.js, the bosses in boss.js.

// One letter is two by two metres.
//   # wall   . floor   E the stairs up   p pillar   v an air shaft the infected climb out of
//   D blast door, opens with the power   L the lower door, opened from the desk   k generator   n the desk
//   s the cell of the one that listens   g its glass   b where the boss sleeps   T glass tank   B bunk   t table
//   F a floodlight   x a breaker that feeds the floodlights
//   C a door that needs the key card   c the table the card lies on   S loudspeakers   R a rack of radio gear   m a machine: coils in the hall, computers in the laboratory
// note: what lies on the desk. leaves: what the boss leaves behind, and how far from its place.
const BUNKERS = {
  // props: what stands around in it. Model, column, row, turn in degrees. You walk around them, the infected climb over.
  nine:{ props:[["nineClamp",7.6,3.6,45],["nineClamp",10.4,3.6,-45],["nineClamp",7.6,6.4,135],["nineClamp",10.4,6.4,-135],["nineDummy",3.4,3.6,110],["nineDummyDown",13.9,5,30],["nineDummyDown",4.3,7.8,-60],
      ["nineFlood",3.3,6,65],["nineFlood",14.7,4.1,-80],["nineFlood",12.6,8.6,-140],["nineGurney",5,11.3,86],["nineGurney",13.1,14.1,12]],
    name:"Site Nine", place:"nine", door:[44,-186.5], page:-20, z:-210, boss:"ram", note:"notes", leaves:[["ramcoil",-1.4],["helmet",1.4]],
    plan:[
      "###################",
      "####mv.......vm####",
      "###.............###",
      "###..p.......p..###",
      "###.............###",
      "###......b......###",
      "###.............###",
      "###..p.......p..###",
      "###.............###",
      "####m.........m####",
      "#########L#########",
      "#...#.........#...#",
      "#.s.g..T...T..D...#",
      "#...#.........#...#",
      "#####..T...T..#####",
      "####m....n....m####",
      "####...........####",
      "#########D#########",
      "#B..B#.......#..k.#",
      "#....#.......#....#",
      "#...............t.#",
      "#B..B#.......#....#",
      "######.......######",
      "########.E.########",
      "###################",
    ],
    infected:[["walker",7,19],["walker",11,20],["runner",9,18],["walker",2,20],["walker",3,18],["walker",6,13],["walker",12,14],["runner",9,12],["walker",8,16],["runner",16,12]],
    nodes:[["footlocker",3,18],["footlocker",3,21],["footlocker",1,19],["medbox",5,16],["cache",16,11],["cache",17,13],["footlocker",15,13],["cupboard",14,20],["medbox",13,16]] },
  four:{ name:"Site Four", place:"four", door:[150,163.5], page:-24, z:150, boss:"howler", note:"tape", leaves:[["voicebox",0]], studio:true,
    plan:[
      "#######################",
      "#####.v.........v.#####",
      "####...............####",
      "###.S....p...p....S.###",
      "###.................###",
      "###...p.........p...###",
      "###.................###",
      "###........b........###",
      "###.................###",
      "###...p.........p...###",
      "###.................###",
      "###.S....p...p....S.###",
      "####...............####",
      "###########L###########",
      "#..R.R..#.....#..R.R..#",
      "#.......#.....#.......#",
      "#..R.R.....n.....R.R..#",
      "#.......#.....#.......#",
      "#########.....#########",
      "###########D###########",
      "#.....#.........#.....#",
      "#.k...#.........#.B.B.#",
      "#.....C..p...p........#",
      "#.....#.........#.....#",
      "#######.........#.B.B.#",
      "#.....#.........#.....#",
      "#.t............####.###",
      "#.....#.......###.....#",
      "#######...E...###..c..#",
      "#######################",
    ],
    infected:[["guard",10,21],["walker",13,24],["walker",8,23],["guard",19,20],["walker",21,22],["runner",18,25],["walker",3,25],["guard",19,27],["walker",3,20],
      ["guard",10,15],["walker",12,17],["runner",3,15],["walker",6,17],["guard",19,15],["walker",16,17]],
    nodes:[["footlocker",17,20],["footlocker",21,20],["footlocker",21,25],["medbox",1,27],["cupboard",3,27],["cache",1,23],["cache",5,20],["desk",1,14],["cache",7,17],["desk",21,14],["medbox",15,14],["footlocker",21,17]] },
  // dark: the power only brings the tanks and a few red lamps back.
  thirty:{ name:"Site Thirty", place:"thirty", door:[-20,741.5], page:-28, z:728, boss:"lurker", note:"nightlog", leaves:[["lenses",0]], dark:true,
    props:[["darkBed",3.4,5.2,90],["darkBed",3.4,8.6,86],["darkBed",18.6,5,-90],["darkBed",18.6,8.4,-97],["darkScreen",3.7,6.9,4],["darkScreen",18.2,6.7,-7],["darkCart",5.2,7.4,20],["darkCart",16.9,9.3,-60],["darkLampDown",8.6,2.6,0],["darkLampDown",14.2,11.2,140],["darkLampDown",13.8,5.9,70],["darkBed",18.6,10.7,-88],
      ["nineGurney",7.6,14.5,84],["darkCart",14.3,18.3,10],["darkScreen",10,14.2,0],["darkBed",2,14.6,90],["darkBed",20,17.6,0],["darkLampDown",9.4,24.4,40],["nineGurney",13.4,20.6,15]],
    plan:[
      "#######################",
      "#####v...........v#####",
      "####F.............F####",
      "###.................###",
      "###...T....T....T...###",
      "###.................###",
      "###.................###",
      "###........b........###",
      "###.................###",
      "###.................###",
      "###...T....T....T...###",
      "###.................###",
      "####F.............F####",
      "###########L###########",
      "#.....#.........#.....#",
      "#.x...#..T...T..#...x.#",
      "#..........n..........#",
      "#.....#..T...T..#.....#",
      "#..m..#.........#..m..#",
      "###########D###########",
      "#.....#.........#.....#",
      "#.B.B.#.........#..k..#",
      "#...............#.....#",
      "#.B.B.#.........C.....#",
      "#.....#.........#.....#",
      "#######.........#######",
      "#..x..#.........#..c..#",
      "#.....................#",
      "#.....#.........#.....#",
      "#######....E....#######",
      "#######################",
    ],
    infected:[["walker",9,24],["runner",13,22],["walker",3,22],["guard",14,26],["walker",4,27],["walker",18,27],["runner",20,24],["walker",18,22],["walker",8,20],
      ["guard",11,18],["runner",8,16],["walker",14,16],["walker",3,17],["runner",5,14],["walker",19,14],["guard",18,16]],
    nodes:[["footlocker",1,20],["footlocker",3,20],["footlocker",5,24],["medbox",1,28],["cupboard",5,28],["cache",17,20],["cache",21,24],["cupboard",17,28],["medbox",1,14],["desk",5,18],["cache",21,14],["medbox",17,14],["desk",17,18],["footlocker",7,28],["cache",15,14]] },
};
for (const key in BUNKERS) {
  const b=BUNKERS[key];
  b.key=key; b.x=b.page*PAGE+b.door[0]; b.wide=b.plan[0].length; b.deep=b.plan.length;
  b.left=b.x-b.wide; b.top=b.z-b.deep;
  b.spots={};
  if (b.plan.some(row=>row.length!==b.wide)) throw Error(b.name+" is crooked");
  b.plan.forEach((row,j)=>[...row].forEach((c,i)=>{ if (!"#.".includes(c)) (b.spots[c]||=[]).push([b.left+i*2+1,b.top+j*2+1,i,j]); }));
  b.arena=b.spots.L[0][3]; b.lab=b.spots.D[0][3];                    // rows: the boss's hall is above the first, the lab above the second
}
const BUNKER_PAGES=Object.values(BUNKERS).map(b=>b.page*PAGE_BLOCKS);    // in blocks of land, see growLand
const isUnder=x=>x< -10*PAGE;
const bunkerAt=x=>{ if (isUnder(x)) { const page=levelOf(x); if (page===SHELTER_PAGE) return shelterBunker(); for (const key in BUNKERS) if (BUNKERS[key].page===page) return BUNKERS[key]; } return null; };
const bunkerNow=()=>bunkerAt(game.hero.x);
const spotOf=(b,i,j)=>[b.left+i*2+1,b.top+j*2+1];
const cellIn=(b,x,z)=>[Math.floor((x-b.left)/2),Math.floor((z-b.top)/2)];
const letterAt=(b,i,j)=>b.plan[j]?.[i]??"#";
const cutAt=(s,i,j)=>!!s.cut?.includes(i+","+j);
const bunkerState=key=>key==="own"?shelterState():game.bunkers[key]||={power:false,lower:false,boss:"asleep",cell:"shut",left:BUNKERS[key].infected.map((_,i)=>i)};
// Where you are on the land: under the ground that is the way in.
function surfaceSpot(who=game.hero) {
  const b=bunkerAt(who.x);
  return b?{x:b.door[0],z:b.door[1]}:{x:flatX(who.x),z:who.z};
}

// What the boss leaves behind lies where it slept.
for (const b of Object.values(BUNKERS)) for (const [key,off] of b.leaves) { const [x,z]=b.spots.b[0]; Object.assign(FINDS[key],{x:x+off,z}); }

const SOLID_LETTERS="o#pTkntBScRmFx";
function closedAt(b,letter) {
  if (SOLID_LETTERS.includes(letter)) return true;
  const s=bunkerState(b.key);
  return letter==="D"?!s.power:letter==="L"?!s.lower || s.boss==="awake":letter==="g"?s.cell!=="open":letter==="C"?!s.open:false;
}
const PROP_SIZE={nineClamp:.4,nineDummy:.35,nineFlood:.15,nineGurney:.6,darkBed:.75,darkCart:.4};
// A prop stops you only while you walk toward it, so nobody can get stuck in one.
function propAhead(x,z,fromX,fromZ) {
  const b=isUnder(x)?bunkerAt(x):null;
  return !!b?.props?.some(([name,i,j])=>{ const r=PROP_SIZE[name], px=b.left+i*2+1, pz=b.top+j*2+1, d=Math.hypot(x-px,z-pz); return r && d<r+.4 && d<Math.hypot(fromX-px,fromZ-pz); });
}
// Half as wide as the thing in a cell: a pillar is thinner than its square.
const BLOCK_SIZE={o:.8,m:.82,p:.75,T:.8,k:.9,n:.85,t:.8,B:.85,S:.8,c:.7,R:.8,F:.5,x:.5};
function bunkerWall(b,x,z,radius=0) {
  const [a1,b1]=cellIn(b,x-radius,z-radius), [a2,b2]=cellIn(b,x+radius,z+radius);
  for (let i=a1;i<=a2;i++) for (let j=b1;j<=b2;j++) {
    const letter=letterAt(b,i,j);
    if (letter==="." || letter==="o" && radius<=.2 || !closedAt(b,letter)) continue;      // you look and shoot over furniture
    const half=BLOCK_SIZE[letter];
    if (!half) return letter;
    if (letter==="p" && bunkerState(b.key).broken?.includes(i+","+j)) continue;
    const [cx,cz]=spotOf(b,i,j);
    if (Math.abs(x-cx)<half+radius && Math.abs(z-cz)<half+radius) return letter;
  }
  return "";
}

// ---------- Finding the way ----------

// How many steps each square is from a goal. Worked out again a few times a second at most.
const ways=new Map();
function wayMap(b,x,z) {
  const [gi,gj]=cellIn(b,x,z), key=b.key+gi+","+gj, old=ways.get(key);
  if (old && Math.abs(game.played-old.at)<.5 && old.game===game) return old.far;
  const far=new Int16Array(b.wide*b.deep).fill(-1), todo=[[gi,gj]];
  far[gj*b.wide+gi]=0;
  for (let n=0;n<todo.length;n++) {
    const [i,j]=todo[n], d=far[j*b.wide+i];
    for (const [a,c] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const at=(j+c)*b.wide+i+a;
      if (i+a<0 || j+c<0 || i+a>=b.wide || j+c>=b.deep || far[at]>=0 || closedAt(b,letterAt(b,i+a,j+c))) continue;
      far[at]=d+1; todo.push([i+a,j+c]);
    }
  }
  if (ways.size>24) ways.clear();
  ways.set(key,{at:game.played,game,far});
  return far;
}
const stepsTo=(b,from,goal)=>{ const [i,j]=cellIn(b,from.x,from.z); return wayMap(b,goal.x,goal.z)[j*b.wide+i]??-1; };
function clearLine(b,x1,z1,x2,z2,radius=.4) {
  const far=Math.hypot(x2-x1,z2-z1), n=Math.ceil(far/.5);
  for (let k=1;k<n;k++) if (bunkerWall(b,x1+(x2-x1)*k/n,z1+(z2-z1)*k/n,radius)) return false;
  return true;
}
// The next spot to walk to on the way to a goal: straight there when nothing is between.
function nextSpot(b,from,goal) {
  if (clearLine(b,from.x,from.z,goal.x,goal.z)) return goal;
  const far=wayMap(b,goal.x,goal.z), [i,j]=cellIn(b,from.x,from.z);
  let best=far[j*b.wide+i], spot=null;
  for (const [a,c] of [[1,0],[-1,0],[0,1],[0,-1]]) {
    const d=far[(j+c)*b.wide+i+a];
    if (d>=0 && (best<0 || d<best)) { best=d; const [x,z]=spotOf(b,i+a,j+c); spot={x,z}; }
  }
  return spot;
}
// One step for anybody down here. It slides along walls.
function stepUnder(b,who,goal,step,radius=.42) {
  const to=nextSpot(b,who,goal);
  if (!to) return false;
  const dx=to.x-who.x, dz=to.z-who.z, far=Math.hypot(dx,dz)||1, go=Math.min(step,far);
  const x=who.x+dx/far*go, z=who.z+dz/far*go;
  let moved=false;
  if (!bunkerWall(b,x,who.z,radius)) { who.x=x; moved=true; }
  if (!bunkerWall(b,who.x,z,radius)) { who.z=z; moved=true; }
  if (!moved) { const [i,j]=cellIn(b,who.x,who.z), [cx,cz]=spotOf(b,i,j); who.x+=(cx-who.x)*.2; who.z+=(cz-who.z)*.2; }
  return true;
}

// ---------- In and out ----------

function enterBunker(key) {
  const b=BUNKERS[key], s=bunkerState(key), [x,z]=b.spots.E[0];
  game.crew.filter(c=>!c.away && comesAlong(c)).forEach((c,i)=>moveCrew(c,x-1.4+i*1.4,z-1.2));
  Object.assign(game.hero,{x,z:z-1.6,angle:Math.PI});
  if (s.boss==="awake") { s.boss="asleep"; s.cut=[]; }
  game.zombies=game.zombies.filter(q=>!isUnder(q.x));
  for (const n of s.left) { const [kind,i,j]=b.infected[n], [zx,zz]=spotOf(b,i,j); addZombie(kind,zx,zz,{roam:true,place:"under",spot:n,originX:zx,originZ:zz,idle:random()*4,rising:0}); }
  if (s.boss!=="dead") { const [bx,bz]=b.spots.b[0]; addZombie(b.boss,bx,bz,{roam:true,place:"under",boss:true,rising:0,does:"sleep",t:0}); }
  game.animals=[];
  if (!game.visited[b.name+" below"]) game.visited[b.name+" below"]=game.day;
  happened("stairs",x,z,"down");
}
function leaveBunker() {
  const b=bunkerNow();
  if (!b) return;
  if (b.own) return leaveShelter();
  clearBunker(b);
  const [x,z]=b.door;
  game.crew.filter(c=>isUnder(c.x)).forEach((c,i)=>moveCrew(c,x-1.4+i*1.4,z+2.6));
  Object.assign(game.hero,{x,z:z+1.7,angle:0});
  happened("stairs",x,z,"up");
}
// The ones still standing are remembered. A boss you didn't beat heals and goes back to sleep.
function clearBunker(b) {
  if (b.own) return;
  const s=bunkerState(b.key);
  s.left=game.zombies.filter(q=>isUnder(q.x) && q.hp>0 && q.spot!==undefined).map(q=>q.spot);
  if (s.boss==="awake") { s.boss="asleep"; s.cut=[]; }
  game.zombies=game.zombies.filter(q=>!isUnder(q.x));
  game.lures=[]; game.bullets=[];
}

// ---------- What you can do down here ----------

function bunkerAction() {
  const hero=game.hero, b=bunkerNow(), mine=game.shelter && (!b || b.own)?shelterAction():null;
  if (mine || b?.own) return mine;
  if (!b) {
    for (const key in BUNKERS) { const [x,z]=BUNKERS[key].door; if (Math.hypot(hero.x-x,hero.z-z)<2.3) return {kind:"hatch",key,x,z}; }
    return null;
  }
  const s=bunkerState(b.key), near=(letter,reach=2.3)=>{ const at=b.spots[letter]?.find(([x,z])=>Math.hypot(hero.x-x,hero.z-z)<reach); return at && {x:at[0],z:at[1]}; };
  let at;
  if (at=near("E",1.5)) return {kind:"stairs",...at};
  if (!s.power && (at=near("k",2.6))) return {kind:"generator",...at};
  if (!s.card && (at=near("c",2.3))) return {kind:"card",...at};
  if (!s.open && (at=near("C",2.4))) return {kind:"cardDoor",...at};
  if (s.boss==="awake" && (at=b.spots.S?.find(([x,z,i,j])=>!cutAt(s,i,j) && Math.hypot(hero.x-x,hero.z-z)<2.5))) return {kind:"speaker",x:at[0],z:at[1],i:at[2],j:at[3]};
  if (s.boss==="awake" && (at=floodsOf(b).find(f=>Math.hypot(hero.x-f.x,hero.z-f.z)<2.5 && floodNow(bossNow(),f)<=0))) return {kind:"flood",x:at.x,z:at.z,key:at.key};
  if (at=b.spots.x?.find(([x,z,i,j])=>!s.on?.includes(i+","+j) && Math.hypot(hero.x-x,hero.z-z)<2.3)) return {kind:"breaker",x:at[0],z:at[1],key:at[2]+","+at[3]};
  if (at=near("n",2.5)) return found(b.note) && s.lower?null:{kind:"console",...at};
  if (s.cell!=="open" && (at=near("g",2.6))) return {kind:"cell",...at};
  return null;
}
// Gives back a word for what happened, or "" for nothing.
function useBunker(item) {
  if (item.kind==="shelter") { enterShelter(); return hatchPiece().hp>0?"down":"hatchbroken"; }
  if (item.kind==="dig") return digOn(item);
  if (item.kind==="hatch") { enterBunker(item.key); return "down"; }
  const b=bunkerNow(), s=bunkerState(b.key);
  if (item.kind==="stairs") { if (s.boss==="awake") return "locked"; leaveBunker(); return "up"; }
  if (item.kind==="generator") {
    if (s.power) return "";
    s.power=true;
    // The noise wakes everybody up here.
    for (const z of game.zombies) if (z.place==="under" && !z.boss) z.heard=12;
    happened("power",item.x,item.z);
    return "power";
  }
  if (item.kind==="console") {
    if (!found(b.note)) { takeFind(b.note); return b.note; }
    if (s.lower) return "";
    if (breakersLeft(b)) return "breakers"+breakersLeft(b);
    s.lower=true;
    happened("lower",...b.spots.L[0]);
    return "lower";
  }
  if (item.kind==="card") { s.card=true; happened("card",item.x,item.z); return "card"; }
  if (item.kind==="cardDoor") {
    if (!s.card) return "nocard";
    s.open=true;
    happened("lower",item.x,item.z);
    return "carddoor";
  }
  if (item.kind==="speaker") { cutSpeaker(b,item); return ""; }
  if (item.kind==="flood") return useFlood(b,item.key);
  if (item.kind==="breaker") {
    if (!s.power) return "nocurrent";
    (s.on||=[]).push(item.key);
    happened("breaker",item.x,item.z,breakersLeft(b));
    return "breakerson"+breakersLeft(b);
  }
  if (item.kind==="cell") {
    if (!found("helmet")) return "nohelmet";
    s.cell="open";
    const [x,z]=b.spots.s[0];
    freeSeven(x,z);
    return "friend";
  }
  return "";
}

// ---------- The infected down here ----------

function updateUnder(zombie,spec,dt) {
  const b=bunkerAt(zombie.x), hero=game.hero, who=hero.resting<=0 && Math.hypot(hero.x-zombie.x,hero.z-zombie.z)<(zombie.heard>0?60:11*noticeNow())?hero:null;
  zombie.heard=Math.max(0,(zombie.heard||0)-dt);
  if (who && (zombie.mad>0 || clearLine(b,zombie.x,zombie.z,who.x,who.z,.2))) zombie.heard=Math.max(zombie.heard,4);
  if (!who || !(zombie.heard>0) || stepsTo(b,zombie,who)<0) return wander(zombie,dt);
  const far=Math.hypot(who.x-zombie.x,who.z-zombie.z), to=nextSpot(b,zombie,who)||who;
  zombie.angle=Math.atan2(to.x-zombie.x,to.z-zombie.z);
  if (far<1.4) hit(zombie,spec,"hero");
  else stepUnder(b,zombie,who,spec.speed*dt);
}
