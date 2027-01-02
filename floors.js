// How the buildings from blueprints.js work: walls, doors, stairs, and how the infected find their way.
//
// The rules only know left-right and near-far. So an upper floor is simply kept somewhere else: the same
// building, PAGE metres further east for each storey. Nothing up there can touch anything below by accident.
// flatX brings a spot back to where you see it, and elevation knows how high it is.

const PAGE=8192, STOREY=3.2, SILL=.15, HOME_FLOOR=.27;
const levelOf=x=>Math.round(x/PAGE), flatX=x=>x-PAGE*Math.round(x/PAGE);
const SIDE_WAY={ N:[0,-1], S:[0,1], E:[1,0], W:[-1,0] };
const DOOR_HALF=.6, WIDE_HALF=.93, WALL_HALF=.13;      // a door for people, and a gate or an opening without a door

// ---------- Reading a blueprint ----------

const HOUSES=[], layouts={}, housesBy=new Map();      // housesBy: which ones stand in each block of 32 metres, with room to grow
// Things to search that are furniture: solid, and still there when they are empty.
const STANDS=new Set(["cupboard","footlocker","wardrobe","desk","safe","crate","cache"]);
function readPlan(kind) {
  if (layouts[kind]) return layouts[kind];
  const plan=BLUEPRINTS[kind], low=plan.low||0, w=plan.floors[0].rooms[0].length, d=Math.max(...plan.floors.map(f=>f.rooms.length));
  const doors=[], stairs=[], place=text=>{ const [i,j,rest]=text.split(","), [side,type="door"]=rest.split(" "); return {i:+i,j:+j,side,type}; };
  const floors=plan.floors.map((f,n)=>{
    const level=n+low, room=(i,j)=>{ const c=f.rooms[j]?.[i]; return c && c!==" "?c:""; }, edges=new Map();
    for (let i=-1;i<w;i++) for (let j=-1;j<d;j++) for (const [side,a,b] of [["E",1,0],["S",0,1]]) {
      const here=room(i,j), there=room(i+a,j+b);
      if (here!==there) edges.set(i+","+j+","+side,{type:"wall",outer:!here||!there,face:here?side:{E:"W",S:"N"}[side]});
    }
    return {level,room,edges,squares:f.rooms.flatMap((row,j)=>[...row].flatMap((c,i)=>c===" "?[]:[[i,j,c]])),plan:f,blocks:[]};
  });
  const layout={kind,plan,low,i0:0,j0:0,w,d,baseW:w,baseD:d,floors,doors,stairs};      // squares go from i0,j0 up to w,d
  const edgeKey=(i,j,side)=>side==="N"?i+","+(j-1)+",S":side==="W"?(i-1)+","+j+",E":i+","+j+","+side;
  layout.edgeAt=(level,i,j,side)=>floors[level-low]?.edges.get(edgeKey(i,j,side));
  floors.forEach(floor=>{
    for (const text of floor.plan.doors) {
      const at=place(text), edge=floor.edges.get(edgeKey(at.i,at.j,at.side)), [a,b]=SIDE_WAY[at.side];
      edge.type=at.type==="way"?"way":"door"; edge.half=at.type==="way" || at.type==="gate"?WIDE_HALF:DOOR_HALF;
      if (at.type==="way") continue;
      edge.door=doors.length;
      doors.push({n:doors.length,level:floor.level,x:at.i*2+a,z:at.j*2+b,side:at.side,flat:b!==0,type:at.type,outer:edge.outer});
    }
    if (floor.plan.stairs) {
      const {i,j,side}=place(floor.plan.stairs), [a,b]=SIDE_WAY[side], up=floors[floor.level-low+1], step={level:floor.level,i,j,a,b,side};
      stairs.push(step);
      // A rail along both sides, and across the end you can't use.
      const rail=(f,x,y,s)=>{ const key=edgeKey(x,y,s), old=f.edges.get(key); if (!old || old.type!=="wall") f.edges.set(key,{type:"rail",outer:false,face:s}); };
      for (const f of [floor,up]) for (const k of [0,1]) for (const s of a?["N","S"]:["E","W"]) rail(f,i+a*k,j+b*k,s);
      rail(floor,i+a,j+b,side); rail(up,i,j,FLIP_TO[side]);
      up.hole=step;
    }
  });
  floors.forEach(floor=>keepDoorsFree(layout,floor));
  floors.forEach(floor=>{ for (const [model,i,j,side] of [...floor.plan.stuff,...floor.plan.loot.filter(([kind])=>STANDS.has(kind))]) { const s=standAt(model,i,j,side); if (s.wide) floor.blocks.push([s.x,s.z,s.wide,s.deep]); } });
  return layouts[kind]=layout;
}
// Furniture that stands in the way of a door is pushed along its wall, as little as it takes.
function keepDoorsFree(layout,floor) {
  const items=[...floor.plan.stuff,...floor.plan.loot.filter(([kind])=>STANDS.has(kind))], block=([model,i,j,side])=>{ const s=standAt(model,i,j,side); return [s.x,s.z,s.wide,s.deep]; };
  const paths=layout.doors.filter(d=>d.level===floor.level && d.type!=="gate").map(d=>[d.x,d.z,d.flat?.38:1.2,d.flat?1.2:.38]);
  const meet=([a,b,w,d],[x,z,p,q])=>Math.abs(a-x)<w+p-.01 && Math.abs(b-z)<d+q-.01, home=([x,z])=>floor.room(Math.round(x/2),Math.round(z/2));
  for (const item of items) {
    const now=block(item), letter=home(now);
    if (!now[2] || !paths.some(p=>meet(now,p))) continue;
    const others=items.filter(o=>o!==item).map(block).filter(b=>b[2]), [,i,j,side]=item, up=side.toUpperCase(), axes=side!==up?["i","j"]:SIDE_WAY[up][0]?["j"]:["i"];
    let best=null;
    for (let k=1;k<=24 && !best;k++) for (const axis of axes) for (const way of [1,-1]) {
      if (best) continue;
      const by=way*k*.05, tried=[item[0],axis==="i"?i+by:i,axis==="j"?j+by:j,side], b=block(tried);
      const inside=[[1,1],[1,-1],[-1,1],[-1,-1]].every(([s,t])=>home([b[0]+s*(b[2]+.12),b[1]+t*Math.max(0,b[3]-.05)])===letter && home([b[0]+s*Math.max(0,b[2]-.05),b[1]+t*(b[3]+.0)])===letter);
      if (inside && !paths.some(p=>meet(b,p)) && !others.some(o=>meet(b,[o[0],o[1],o[2],o[3]]))) best=tried;
    }
    if (best) { item[4]=i; item[5]=j; item[1]=best[1]; item[2]=best[2]; }      // it keeps its old square, saves know it by that else (layout.tight||=[]).push(layout.kind+" "+floor.level+" "+item.join());
  }
}
// Where a building stands in the world. Rooms you added count.
function measure(house) {
  const {i0,j0,w,d}=house.plan;
  house.box={x0:house.ox+i0*2-1,x1:house.ox+w*2-1,z0:house.oz+j0*2-1,z1:house.oz+d*2-1};
}
const inBox=(house,x,z,more=0)=>x>house.box.x0-more && x<house.box.x1+more && z>house.box.z0-more && z<house.box.z1+more;
const FLIP_TO={ N:"S", S:"N", E:"W", W:"E" };
// Where a piece of furniture stands: its back against the wall it is given, or free when the letter is small.
function standAt(model,i,j,side) {
  const [w=.8,d=.6]=FURNITURE[model]||[], big=side.toUpperCase(), [a,b]=SIDE_WAY[big], free=side!==big, off=free?0:1-WALL_HALF-.02-d;
  return { x:i*2+a*off, z:j*2+b*off, yaw:{N:0,S:Math.PI,E:-Math.PI/2,W:Math.PI/2}[big], wide:!FURNITURE[model]?.length?0:b?w:d, deep:b?d:w };
}
for (const site of SITES) if (BLUEPRINTS[site[1]]) {
  const [name,kind,x,z]=site, plan=readPlan(kind), ox=2*Math.round((x-plan.w+1)/2), oz=2*Math.round((z-plan.d+1)/2);
  const house={name,kind,site,plan,ox,oz,x:ox+plan.w-1,z:oz+plan.d-1,wide:plan.w,deep:plan.d,ways:new Map()};
  measure(house);
  site.house=house; site.pad=Math.max(plan.w,plan.d)+2;
  site[2]=house.x; site[3]=house.z;
  HOUSES.push(house);
  for (let a=Math.floor((house.box.x0-12)/32);a<=Math.floor((house.box.x1+12)/32);a++) for (let b=Math.floor((house.box.z0-12)/32);b<=Math.floor((house.box.z1+12)/32);b++) { const key=a+","+b; if (!housesBy.has(key)) housesBy.set(key,[]); housesBy.get(key).push(house); }
}
const houseNamed=new Map(HOUSES.map(h=>[h.name,h]));
const spotIn=(name,level,i,j)=>{ const h=houseNamed.get(name); return {x:h.ox+i*2+level*PAGE,z:h.oz+j*2}; };
Object.assign(FINDS.log12,spotIn("Site Twelve",0,2,1));
Object.assign(FINDS.memo12,spotIn("Site Twelve",-1,1,1));
Object.assign(FINDS.neural,spotIn("Site Twelve",-1,4,4));
Object.assign(FINDS.roadmap,spotIn("Crossroads Hardware",0,4,2));
Object.assign(FINDS.amp,spotIn("Radio shop",1,2.4,1));
Object.assign(FINDS.board,spotIn("Police station",-1,1,3));
Object.assign(FINDS.gunbook,spotIn("Police station",1,4,3)); Object.assign(FINDS.gundrawings,spotIn("Guard House",1,4,3));
Object.assign(FINDS.battery,spotIn("West Garage",0,1,1));

// ---------- Where am I? ----------

const houseCell=(house,x,z)=>[Math.round((flatX(x)-house.ox)/2),Math.round((z-house.oz)/2)];
const floorOf=(house,level)=>house.plan.floors[level-house.plan.low];
// The building around a spot, on any floor, or null.
function siteInside(x,z) {
  const level=levelOf(x), fx=flatX(x);
  for (const house of housesNear(fx,z)) {
    const [i,j]=houseCell(house,x,z);
    if (floorOf(house,level)?.room(i,j)) return house;
  }
  return null;
}
// The building whose walls you stand at: inside it, or up to three metres away.
function houseAround(x,z,more=3) {
  for (const h of housesNear(flatX(x),z)) {
    if (inBox(h,flatX(x),z,more)) return h;
  }
  return null;
}
// How far along the stairs: 0 at the foot, 1 at the top. null when you're not on them.
function alongStairs(house,step,x,z) {
  const lx=flatX(x)-house.ox-step.i*2, lz=z-house.oz-step.j*2, along=lx*step.a+lz*step.b, off=lx*step.b+lz*step.a;
  if (Math.abs(off)>1 || along<-1 || along>3) return null;
  const flat=step.landing||0;            // a landing at the foot is level
  return Math.max(0,((along+1)/4-flat)/(1-flat));
}
function stepUp(x,z) {
  if (isUnder(x)) return -landHeight(flatX(x),z);      // a bunker is flat
  const house=siteInside(x,z), level=levelOf(x);
  if (!house) { const b=!level && bridgeAt(x,z); return b?deckAt(b,x,z)-landHeight(x,z):level*STOREY; }
  const floor=floorOf(house,level);
  let up=(house.home?(level?HOME_FLOOR:0):SILL)+level*STOREY;       // at home the ground floor is added where things are drawn
  if (floor.plan.stairs) { const t=alongStairs(house,house.plan.stairs.find(s=>s.level===level),x,z); if (t!==null) return up+t*STOREY; }
  if (floor.hole) { const t=alongStairs(house,floor.hole,x,z); if (t!==null) return up-(1-t)*STOREY; }
  return up;
}
const elevation=(x,z)=>landHeight(flatX(x),z)+stepUp(x,z);
// Halfway up the stairs you are on the next floor.
function climb(who) {
  const house=siteInside(who.x,who.z);
  if (!house) return false;
  const level=levelOf(who.x), floor=floorOf(house,level), up=floor.plan.stairs && house.plan.stairs.find(s=>s.level===level);
  if (up && alongStairs(house,up,who.x,who.z)>.55) { who.x+=PAGE; return true; }
  const down=floor.hole && alongStairs(house,floor.hole,who.x,who.z);
  if (floor.hole && down!==null && down<.45) { who.x-=PAGE; return true; }
  return false;
}
// Two in the middle of the same stairs can still count to different floors. Whoever comes joins the other one's.
function meetOnStairs(who,other) {
  const a=levelOf(who.x), b=levelOf(other.x), house=Math.abs(a-b)===1 && Math.hypot(flatX(who.x)-flatX(other.x),who.z-other.z)<1 && siteInside(who.x,who.z);
  if (!house) return;
  const steps=house.plan.stairs?.find(s=>s.level===Math.min(a,b)), at=steps?alongStairs(house,steps,flatX(who.x)+steps.level*PAGE,who.z):null;
  if (at!==null && at>=.45 && at<=.55) who.x+=(b-a)*PAGE;
}
// How far it really is to walk there, roughly. Floors count.
const gap=(a,b)=>Math.hypot(flatX(a.x)-flatX(b.x),a.z-b.z)+5*Math.abs(levelOf(a.x)-levelOf(b.x));

// ---------- Walls and doors ----------

const doorKey=(house,n)=>house.name+":"+n;
const doorOpenAt=(house,n)=>house.home && !n?game.doorOpen:game.openDoors.has(doorKey(house,n));
// Does something this big touch a wall or a piece of furniture here?
function houseWall(house,x,z,r,stuff=true) {
  const level=levelOf(x), floor=floorOf(house,level), lx=flatX(x)-house.ox, lz=z-house.oz;
  if (!floor) return level!==0;
  const T=WALL_HALF+r;
  for (let i=Math.round((lx-T)/2)-1;i<=Math.round((lx+T)/2);i++) for (let j=Math.round((lz-T)/2)-1;j<=Math.round((lz+T)/2);j++) {
    // Most edges are too far away. Only the close ones are looked up, because everybody asks this all the time.
    const offX=Math.abs(lx-2*i-1), offZ=Math.abs(lz-2*j-1), east=offX<T && floor.edges.get(i+","+j+",E"), south=offZ<T && floor.edges.get(i+","+j+",S");
    if (east && (east.type!=="rail" || offX<.06+r) && meets(house,east,Math.abs(lz-2*j),r)) return true;
    if (south && (south.type!=="rail" || offZ<.06+r) && meets(house,south,Math.abs(lx-2*i),r)) return true;
  }
  if (stuff) for (const [a,b,w,d] of floor.blocks) if (Math.abs(lx-a)<w+r*.6 && Math.abs(lz-b)<d+r*.6) return true;
  return level!==0 && !floor.room(Math.round(lx/2),Math.round(lz/2));
}
function meets(house,edge,off,r) {
  if (off>=1+WALL_HALF+r) return false;
  if (edge.type==="wall" || edge.type==="rail" || edge.type==="door" && !house.trial && !doorOpenAt(house,edge.door)) return true;
  return off+Math.min(r,edge.half-.26)>edge.half;      // big ones squeeze through
}
// Nothing solid between two spots? For hands, blows and eyes.
function sameRoom(a,b) {
  if (levelOf(a.x)!==levelOf(b.x)) return false;
  if (isUnder(a.x)) return clearLine(bunkerAt(a.x),a.x,a.z,b.x,b.z,.1);
  const house=siteInside(a.x,a.z)||siteInside(b.x,b.z);
  if (!house) return true;
  const far=Math.hypot(a.x-b.x,a.z-b.z), n=Math.ceil(far/.25);
  for (let k=1;k<n;k++) if (houseWall(house,a.x+(b.x-a.x)*k/n,a.z+(b.z-a.z)*k/n,.01,false)) return false;
  return true;
}
function doorsNear(x,z,reach) {
  const house=houseAround(x,z), level=levelOf(x), list=[];
  if (house) for (const door of house.plan.doors) {
    if (door.level!==level || house.home && !door.n) continue;             // your own front door is the "entry" in world.js
    const far=Math.hypot(flatX(x)-house.ox-door.x,z-house.oz-door.z);
    if (far<reach) list.push({kind:"siteDoor",house,door,x:house.ox+door.x+level*PAGE,z:house.oz+door.z,far,open:doorOpenAt(house,door.n)});
  }
  return list.sort((a,b)=>a.far-b.far);
}
const doorAction=()=>doorsNear(game.hero.x,game.hero.z,1.75)[0]||null;
function useSiteDoor({house,door,x,z}) {
  const key=doorKey(house,door.n);
  if (isBarred(house,door)) { happened("barred",x,z); return false; }
  if (game.openDoors.has(key)) {         // not while someone stands in it
    for (const who of [game.hero,...game.zombies,...game.crew.filter(c=>!c.away)]) if (Math.abs(who.x-x)<(door.flat?1.4:.7) && Math.abs(who.z-z)<(door.flat?.7:1.4)) return false;
    game.openDoors.delete(key);
  } else game.openDoors.add(key);
  happened("door",x,z,game.openDoors.has(key));
  return true;
}
// Those who know you are in there beat on a closed door until it gives way. You hear every blow. A door to the
// street holds longer, and several of them are faster than one. Sneak away from the door and they lose interest.
const DOOR_BLOWS={ outer:10, inner:6 };
function beatDoor(zombie) {
  const at=doorsNear(zombie.x,zombie.z,1.5).find(d=>!d.open && !isBarred(d.house,d.door));
  if (!at) return false;
  if (zombie.wait>0) return true;
  zombie.wait=1;
  const hero=game.hero, inside=siteInside(hero.x,hero.z)===at.house, key=doorKey(at.house,at.door.n), now=game.day*1e4+game.elapsed+(game.phase==="night"?5e3:0);
  let p=game.poundings.get(key);
  if (!p || Math.abs(now-p.at)>12) game.poundings.set(key,p={n:0});
  p.n+=sizeOf(zombie)>1.4?3:1; p.at=now;
  if (inside && zombie.roam && !(hero.sneaking && gap(hero,at)>5)) zombie.after=Math.max(zombie.after||0,3.2);
  if (p.n>=(at.door.blows||DOOR_BLOWS[at.door.outer?"outer":"inner"])) { game.poundings.delete(key); useSiteDoor(at); happened("doorbreak",at.x,at.z,{inside}); }
  else happened("pound",at.x,at.z,{inside,first:p.n<=3,metal:["metal","lab","bars","ward"].includes(at.door.outer?"":doorStyle(at.house,at.door))});
  return true;
}

// ---------- Finding the way ----------

// Squares of the building on every floor, and one ring of squares around it. The way to a goal is worked
// out once for a building and kept: how many steps each square is away from it.
const wayKey=(house,level,i,j)=>(level-house.plan.low)*4096+(j+8)*64+i+8;
// Where furniture leaves a way from one square to the next: how far beside the middle, or null when it fills it all.
// Somebody needs about half a metre to slip through.
function gapAt(floor,i,j,side) {
  const [a,b]=SIDE_WAY[side], x=i*2+a, z=j*2+b, key=x+","+z, known=(floor.gaps||=new Map()).get(key);
  if (known!==undefined) return known;
  let from=null, best=null;
  const ends=to=>{ if (from===null || to-from<.15) return; const t=Math.max(from+.1,Math.min(to-.1,0)); if (best===null || Math.abs(t)<Math.abs(best)) best=t; };
  for (let n=-8;n<=9;n++) {
    const t=n/10, shut=n===9 || floor.blocks.some(([p,q,w,d])=>[-.3,0,.3].some(s=>Math.abs(x+(a?a*s:t)-p)<w+.18 && Math.abs(z+(b?b*s:t)-q)<d+.18));
    if (shut) { ends(t-.1); from=null; } else from??=t;
  }
  floor.gaps.set(key,best);
  return best;
}
const squeezed=(floor,i,j,side)=>gapAt(floor,i,j,side)===null;
function shutOutside(house,floor,i,j,side) {
  const [a,b]=SIDE_WAY[side], key=i+","+j+side, known=(floor.shut||=new Map()).get(key);
  if (known!==undefined) return known;
  const shut=siteWall(house.ox+i*2+a,house.oz+j*2+b,.3) || siteWall(house.ox+(i+a)*2,house.oz+(j+b)*2,.3);
  floor.shut.set(key,shut);
  return shut;
}
function openStep(house,level,i,j,side) {
  const edge=house.plan.edgeAt(level,i,j,side), type=edge?.type, floor=house.plan.floors[level-house.plan.low];
  if (squeezed(floor,i,j,side)) return house.trial && type!=="wall" && type!=="rail"?1:type==="wall" || type==="rail"?0:30;
  if (type==="wall" && !house.trial && !house.home && claimed(house) && !(edge.outer && level)) return 10+WALLS[styleOf(house,edge)].hp/12;      // yours: they can break through, but not gladly through metal
  return !type || type==="way"?1:type==="door"?3:0;
}
// Furniture in the middle of a square: better go round it.
const cluttered=(floor,i,j)=>(floor.clutter||=new Map()).get(i+","+j)??(floor.clutter.set(i+","+j,floor.blocks.some(([a,b,w,d])=>Math.abs(i*2-a)<w+.25 && Math.abs(j*2-b)<d+.25)),floor.clutter.get(i+","+j));
function neighbours(house,level,i,j) {
  const list=[], {i0,j0,w,d,low,floors}=house.plan, floor=floors[level-low];
  const up=floor.plan.stairs && house.plan.stairs.find(s=>s.level===level), down=floor.hole;
  for (const side of "NESW") {
    const [a,b]=SIDE_WAY[side], x=i+a, y=j+b;
    if (level===0?x<i0-1||y<j0-1||x>w||y>d:!floor.room(x,y)) continue;
    const cost=openStep(house,level,i,j,side);
    // Outside something can stand against the building: then go around the other way.
    const shut=!house.trial && level===0 && !floor.room(i,j) && !floor.room(x,y) && shutOutside(house,floor,i,j,side);
    if (cost) list.push([level,x,y,cost+(cluttered(floor,x,y)?6:0)+(shut?30:0)]);
  }
  // The foot of the stairs belongs to the lower floor, the top half to the upper one.
  if (up && i===up.i && j===up.j) list.push([level+1,i+up.a,j+up.b,1]);
  if (down && i===down.i+down.a && j===down.j+down.b) list.push([level-1,down.i,down.j,1]);
  return list;
}
function wayField(house,level,i,j) {
  const goal=wayKey(house,level,i,j);
  let field=house.ways.get(goal);
  if (field) return field;
  if (house.ways.size>40) house.ways.clear();
  field=new Map([[goal,0]]);
  const list=[[level,i,j]];
  while (list.length) {                  // short enough that a plain list will do
    const [l,x,y]=list.shift(), so=field.get(wayKey(house,l,x,y));
    for (const [nl,nx,ny,cost] of neighbours(house,l,x,y)) {
      const key=wayKey(house,nl,nx,ny);
      if (!(field.get(key)<=so+cost)) { field.set(key,so+cost); list.push([nl,nx,ny]); }
    }
  }
  house.ways.set(goal,field);
  return field;
}
// On the stairs the square belongs to the floor you are nearer to.
function wayCell(house,x,z) {
  let level=levelOf(x), [i,j]=houseCell(house,x,z);
  const floor=floorOf(house,level), up=floor?.plan.stairs && house.plan.stairs.find(s=>s.level===level), down=floor?.hole;
  if (up && i===up.i+up.a && j===up.j+up.b) level++;
  else if (down && i===down.i && j===down.j) level--;
  return [level,i,j];
}
const inRing=(house,x,z)=>{ const [i,j]=houseCell(house,x,z); const {i0,j0,w,d}=house.plan; return i>=i0-1 && j>=j0-1 && i<=w && j<=d; };
// The next spot to walk to on the way to a goal: around the building, through a door, over the stairs.
function wayTo(who,goal) {
  let house=null;
  for (const h of housesNear(flatX(who.x),who.z)) if ((!h.home || h.plan.changed && homeInterior(who.x,who.z) && homeInterior(goal.x,goal.z)) && inRing(h,who.x,who.z)) { house=h; break; }
  if (!house) return levelOf(goal.x)?{x:flatX(goal.x),z:goal.z}:goal;
  const {i0,j0,w,d}=house.plan, inside=siteInside(who.x,who.z);
  let to;
  if (inRing(house,goal.x,goal.z)) {
    if (sameRoom(who,goal)) return goal;
    to=wayCell(house,goal.x,goal.z);
  } else {                               // leave on the side that is nearest to it
    if (!inside && sameWayOut(house,who,goal)) return goal;
    const [i,j]=houseCell(house,goal.x,goal.z);
    to=[0,Math.max(i0-1,Math.min(w,i)),Math.max(j0-1,Math.min(d,j))];
  }
  const field=wayField(house,...to), [level,i,j]=wayCell(house,who.x,who.z), so=field.get(wayKey(house,level,i,j));
  // On the same square but another floor, as on the stairs: to that spot on this floor, the steps do the rest.
  const there=()=>levelOf(goal.x)===levelOf(who.x)?goal:{x:flatX(goal.x)+levelOf(who.x)*PAGE,z:goal.z};
  if (so===undefined || so===0) return there();
  let best=Infinity, next=null;
  for (const n of neighbours(house,level,i,j)) { const f=field.get(wayKey(house,n[0],n[1],n[2])); if (f<so && f+n[3]<best) { best=f+n[3]; next=n; } }
  if (!next) return there();
  const page=levelOf(who.x)*PAGE, mx=house.ox+i*2, mz=house.oz+j*2, a=next[1]-i, b=next[2]-j, side=a>0?"E":a<0?"W":b>0?"S":"N";
  const beside=Math.abs(a)+Math.abs(b)===1 && next[0]===level?gapAt(house.plan.floors[level-house.plan.low],i,j,side)||0:0, off=(a?who.z-mz:flatX(who.x)-mx)-beside;
  // Line up with the door first, or a shoulder gets caught on the frame.
  if (Math.abs(off)>.16 && (house.plan.edgeAt(level,i,j,side) || inside)) return {x:(a?mx+a*.2:mx+beside)+page,z:(b?mz+b*.2:mz+beside)};
  return {x:house.ox+next[1]*2+(b?beside:0)+page,z:house.oz+next[2]*2+(a?beside:0)};
}
// Outside: is the straight line to the goal clear of the building?
function sameWayOut(house,who,goal) {
  const dx=flatX(goal.x)-who.x, dz=goal.z-who.z, far=Math.hypot(dx,dz)||1, reach=Math.min(far,house.box.x1-house.box.x0+house.box.z1-house.box.z0);
  for (let s=1;s<reach;s+=1) if (houseWall(house,who.x+dx/far*s,who.z+dz/far*s,.35)) return false;
  return true;
}
// Stuck on a corner or a table: slip along it.
function slip(zombie,x,z,step) {
  const thin=siteInside(zombie.x,zombie.z)?.22:.3, ok=(a,b)=>!siteWall(a,b,thin) && !solidAt(a,b,.45);
  if (Math.abs(x-zombie.x)>.002 && ok(x,zombie.z)) { zombie.x=x; return; }
  if (Math.abs(z-zombie.z)>.002 && ok(zombie.x,z)) { zombie.z=z; return; }
  const way=zombie.look%2?1:-1, a=Math.sin(zombie.angle)*step, b=Math.cos(zombie.angle)*step;
  for (const s of [way,-way]) if (ok(zombie.x+b*s,zombie.z-a*s)) { zombie.x+=b*s; zombie.z-=a*s; return; }
  if (siteWall(zombie.x,zombie.z,thin)) {   // pushed into something: back to the middle of the square
    const house=siteInside(zombie.x,zombie.z); if (!house) return;
    const [i,j]=houseCell(house,zombie.x,zombie.z), dx=house.ox+i*2-flatX(zombie.x), dz=house.oz+j*2-zombie.z, far=Math.hypot(dx,dz)||1;
    if (far>.05) { zombie.x+=dx/far*step; zombie.z+=dz/far*step; }
  }
}
// A free square inside one of a place's buildings, for those who never got out.
function roomFor(place) {
  const list=HOUSES.filter(h=>h.site[5]===place && !claimed(h) && h.name!==ARMORY), house=list[Math.floor(random()*list.length)];
  if (!house) return null;
  const floor=house.plan.floors[Math.floor(random()*house.plan.floors.length)], i=Math.floor(random()*house.wide), j=Math.floor(random()*house.deep);
  const x=house.ox+i*2+floor.level*PAGE, z=house.oz+j*2;
  return floor.room(i,j) && !houseWall(house,x,z,.45)?{x,z}:null;
}
// Inside something solid, from an old save or because something new stands there? Then you get the nearest
// free spot in the same room, or else one outside.
function stepClear(who,size=.5) {
  if (!walkBlocked(who.x,who.z,size)) return;
  const house=siteInside(who.x,who.z), home=homeInterior(who.x,who.z);
  for (const near of [true,false]) for (let r=.25;r<(near?4:14);r+=.25) for (let k=0;k<16;k++) {
    const x=who.x+Math.sin(k*.3927)*r, z=who.z+Math.cos(k*.3927)*r;
    if (walkBlocked(x,z,size) || (near?siteInside(x,z)!==house || homeInterior(x,z)!==home:siteInside(x,z))) continue;
    who.x=x; who.z=z; return;
  }
}
