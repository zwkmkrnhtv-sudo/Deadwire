// Shared geography. Keep the land flat under the home and each landmark.
function elevation(x,z) {
  const edge = Math.max(0, Math.min(1,(Math.hypot(x,z)-10)/23));
  const hills = (a,b) => 1.45*Math.sin(a*.058)*Math.cos(b*.043)+.6*Math.sin(b*.104+a*.031);
  // Small mounds, and paths worn a little into the ground. This is only for the eye: walking is flat.
  const worn = Math.max(0,1-road(x,z)/2.6);
  const small = .24*Math.sin(x*.21+1)*Math.sin(z*.17)+.1*Math.sin(x*.47)*Math.sin(z*.53+2)-.17*worn*worn*(3-2*worn);
  for (const [,,sx,sz] of SITES) {
    const d = Math.max(Math.abs(x-sx),Math.abs(z-sz));
    if (d<13) return hills(sx,sz)+(hills(x,z)+small-hills(sx,sz))*Math.max(0,(d-6)/7);
  }
  return edge*(hills(x,z)+small);
}
function road(x,z) {
  return Math.min(Math.abs(x-3*Math.sin(z*.12)),Math.abs(z-7-2.5*Math.sin(x*.09)),
    Math.abs(x+55+6*Math.cos(z*.065)),Math.abs(z+46+5*Math.sin(x*.08)));
}
function district(x,z) {
  if (Math.hypot(x,z)<16) return "Homestead";
  for (const [name,,sx,sz,danger] of SITES)
    if (Math.hypot(x-sx,z-sz)<12) return name+" · Risk "+danger;
  return z < -40 ? "North Ridge" : x < -22 ? "Pinewood" : x>38 ? "Quarry" : "Low Fields";
}

function populateWorld() {
  const add = (kind,cx,cz)=>game.nodes.set(cx+","+cz,{kind,cx,cz,x:cx*2,z:cz*2});
  add("tree",-3,2); add("rock",3,2); add("crate",2,-3);
  add("herbs",-4,-1); add("ore",5,-2);
  const limit = SETTINGS.gridHalf-2;
  for (let i=-limit;i<=limit;i+=2) for (let j=-limit;j<=limit;j+=2) {
    const x=i*2,z=j*2;
    if (Math.max(Math.abs(i),Math.abs(j))<6 || road(x,z)<2 ||
        SITES.some(([,,a,b])=>Math.max(Math.abs(x-a),Math.abs(z-b))<7)) continue;
    const forest = x < -22 || Math.sin(i*.27)*Math.cos(j*.22)>.28;
    const roll = random();
    if (roll<.02) add("salvage",i,j);
    else if (roll<.05) add("debris",i,j);
    else if (roll<.10) add("herbs",i,j);
    else if (roll<.14) add("ore",i,j);
    else if (roll<(x>38?.35:.22)) add("rock",i,j);
    else if (roll<(forest?.72:.29)) add("tree",i,j);
  }
  for (const [name,kind,x,z,risk] of SITES) {
    game.ruins.push({name,kind,x,z,risk});
    add("cache",x/2+1,z/2-1);
    add("crate",x/2-1,z/2);
    if (risk>=3) add("cache",x/2+1,z/2+1);
  }
}

// A wall rectangle is shared by the hero and the infected. Entrances face south.
function siteWall(x,z,radius=0) {
  for (const [,kind,sx,sz] of SITES) {
    const a=Math.abs(x-sx), b=z-sz;
    if (kind==="camp" || a>4.1+radius || Math.abs(b)>3.2+radius) continue;
    if (a+radius>3.75 || b-radius< -2.85 || (b+radius>2.85 && a+radius>1.55)) return true;
  }
  return false;
}
function homeInterior(x,z) {
  return Math.abs(x)<3 && z<3 && z> -7;
}
function homeWall(x,z,radius) {
  if (Math.abs(x)>3+radius || z>3+radius || z< -7-radius) return false;
  return Math.abs(x)+radius>2.72 || z-radius< -6.72 ||
    (z+radius>2.7 && (!game.doorOpen || Math.abs(x)+radius>.94));
}
function walkBlocked(x,z,size) {
  if (homeWall(x,z,size) || siteWall(x,z,size)) return true;
  for (const a of [x-size,x+size]) for (const b of [z-size,z+size]) {
    const piece=pieceAt(toCell(a),toCell(b));
    if (piece && !piece.open && SETTINGS.pieces[piece.kind].solid) return true;
  }
  return false;
}
function homeAction() {
  const {x,z}=game.hero;
  if (Math.abs(x)<1.55 && Math.abs(z-3)<1.85) return {kind:"entry",open:game.doorOpen};
  if (homeInterior(x,z) && z< -1.6) return x>0?{kind:"locker",contents:game.chest}:{kind:"bed"};
}
function localAction() {
  const {x,z}=game.hero;
  const drop=game.drops.find(d=>Math.hypot(x-d.x,z-d.z)<1.65);
  if (drop) return drop;
  const item=nearby();
  const home=homeAction();
  if (home && (!item || (home.kind!=="entry" && z< -3.2) || Math.hypot(x-item.x,z-item.z)>2.6)) return home;
  return item || home;
}

function explore(dt) {
  const h=game.hero;
  if (game.phase!=="day" || Math.hypot(h.x,h.z)<21) return;
  game.scoutDelay=(game.scoutDelay||0)-dt;
  if (game.scoutDelay>0) return;
  game.scoutDelay=.25;
  for (const site of game.ruins) {
    if (site.visited===game.day || Math.hypot(site.x-h.x,site.z-h.z)>17) continue;
    site.visited=game.day;
    for (let i=0;i<site.risk;i++) {
      const x=site.x-6+i*4,z=site.z+6;
      if (solidAt(x,z,.5) || Math.hypot(x-h.x,z-h.z)<5) continue;
      const kind=i>=2?"runner":"walker";
      game.zombies.push({kind,x,z,variant:i%2,hp:SETTINGS.zombies[kind].hp,angle:0,wait:0,rising:.6,roam:true,
        originX:x,originZ:z,idle:random()*3});
    }
  }
  game.zombies=game.zombies.filter(z=>!z.roam || Math.hypot(z.x-h.x,z.z-h.z)<48);
}

function wander(z,dt) {
  z.idle-=dt;
  if (z.idle<=0) {
    z.idle=2+random()*4;
    z.angle=Math.hypot(z.originX-z.x,z.originZ-z.z)>6 ?
      Math.atan2(z.originX-z.x,z.originZ-z.z) : random()*Math.PI*2;
  }
  if (z.idle<1.6) return;
  const x=z.x+Math.sin(z.angle)*dt,zNext=z.z+Math.cos(z.angle)*dt;
  if (!solidAt(x,zNext,.5) && !siteWall(x,zNext)) { z.x=x; z.z=zNext; }
  else z.idle=0;
}

function takeDrop(drop) {
  if (!receive(drop.goods)) return false;
  game.drops.splice(game.drops.indexOf(drop),1);
  return true;
}
function dropStack(key) {
  if (!game.stock[key] || game.worn[key] || !ITEMS[key]) return false;
  const goods={[key]:game.stock[key]};
  if (!pay(goods)) return false;
  game.drops.push({kind:"pickup",x:game.hero.x,z:game.hero.z,goods});
  return true;
}
function wear(key) {
  if (!SURVIVAL.wardrobe[key] || !game.stock[key]) return false;
  if (key==="pack") {
    const cap=GEAR.belt.length+GEAR.capacity;
    if (game.worn.pack && game.slots.slice(cap).some(Boolean)) return false;
    game.slots.length=cap;
    if (!game.worn.pack) game.slots.push(...Array(SURVIVAL.packSlots).fill(null));
  }
  game.worn[key]=!game.worn[key];
  return true;
}
function storeStack(key,container,take=false) {
  if (!container || !ITEMS[key]) return false;
  const stock=container.contents ||= {};
  if (take) {
    if (!stock[key] || !receive({[key]:stock[key]})) return false;
    delete stock[key];
  } else {
    if (game.worn[key] || !game.stock[key]) return false;
    const n=game.stock[key];
    if (!pay({[key]:n})) return false;
    stock[key]=(stock[key]||0)+n;
  }
  return true;
}
const requiresBench=key=>["kit","vest","pack","hoe"].includes(key);
function beginRecipe(key) {
  const cost=GEAR.recipes[key];
  if (!cost || game.job || (requiresBench(key) && !nearby("bench")) || !pay(cost)) return false;
  game.job={key,left:CRAFT_TIME[key]||2};
  return true;
}
function survival(dt,controls) {
  const hero=game.hero;
  hero.hunger=Math.max(0,hero.hunger-dt*SURVIVAL.hungerPerSecond*(game.worn.jacket?.8:1));
  hero.running=!!(controls.sprint && (controls.moveX || controls.moveZ) && hero.stamina>0 && !hero.exhausted && !game.swing && hero.resting<=0);
  const rate=hero.running?-SURVIVAL.staminaPerSecond:game.swing?0:SURVIVAL.recovery;
  hero.stamina=Math.min(100,Math.max(0,hero.stamina+dt*rate));
  if (hero.stamina===0) hero.exhausted=true;
  if (hero.stamina>20) hero.exhausted=false;
  if (game.job && (game.job.left-=dt)<=0 && receive({[game.job.key]:1})) {
    happened("crafted",hero.x,hero.z);
    game.job=null;
  }
  explore(dt);
}
