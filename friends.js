// What companions can do beyond the laboratory: Seven, coming along under the ground, the Ram's power,
// and the cage trap that catches the next one. Orders, modules and work are in rules.js and build.js.

const RUN={ every:7, damage:55, reach:10, least:2.6, speed:15, long:.62 };
const crewFull=()=>game.crew.filter(c=>!c.special).length>=CREW.limit;      // Seven is extra
const comesAlong=c=>c.order==="Follow" && !isUnder(c.x) && gap(c,game.hero)<30;
function moveCrew(c,x,z) { Object.assign(c,{x,z,path:[],dash:0}); }
function freeSeven(x,z) {
  const seven={name:"Seven",special:true,kind:"walker",look:17647,condition:100,modules:["link"],cargo:{},role:"Escort",task:"Follow",order:"Follow",xp:10,x,z,angle:0,wait:0,scan:0,path:[]};
  game.crew.push(seven);
  happened("friend",x,z,"Seven");
  return seven;
}
function hurtCrew(c,damage) {
  const was=c.condition;
  c.condition=Math.max(0,c.condition-damage*(c.modules.includes("frame")?.3:.6));
  c.flinch=.16;
  if (was>0 && !c.condition) happened("worndown",c.x,c.z,c.name);
}
// ---------- Under the ground ----------
function walkUnder(c,goal,dt,stop) {
  if (!isUnder(goal.x)) return false;
  if (gap(c,goal)<=stop && sameRoom(c,goal)) return true;
  const x=c.x, z=c.z;
  stepUnder(bunkerAt(c.x),c,goal,Math.max(paceOf(c),gap(c,goal)>6?7:0)*dt);
  if (Math.hypot(c.x-x,c.z-z)>.001) c.angle=Math.atan2(c.x-x,c.z-z);
  return false;
}
// You are above and it isn't: it finds its own way up.
function bringUp(c) {
  const b=bunkerAt(c.x), i=game.crew.indexOf(c);
  moveCrew(c,b.door[0]-1.4+i*1.4,b.door[1]+2.6);
  if (c.anchor && isUnder(c.anchor.x)) c.anchor=crewPoint(c);
}

// ---------- The Ram's power ----------
function ramReady(c,goal,dt) {
  if (!c.modules.includes("ram")) return false;
  c.charge=(c.charge||0)-dt;
  if (c.charge>0) return false;
  const foe=game.zombies.find(z=>{ const d=gap(z,c); return z.hp>0 && z.rising<=0 && z.does!=="sleep" && d>RUN.least && d<RUN.reach && gap(z,goal)<13 && sameRoom(c,z); });
  if (!foe) return false;
  Object.assign(c,{charge:RUN.every,dash:RUN.long,ran:[],angle:Math.atan2(foe.x-c.x,foe.z-c.z)});
  happened("ramming",c.x,c.z);
  return true;
}
function ramOn(c,dt) {
  const step=RUN.speed*dt, sx=Math.sin(c.angle), sz=Math.cos(c.angle), x=c.x+sx*step, z=c.z+sz*step;
  c.dash-=dt;
  if (!crewClear(x,z) || solidAt(x,z,.35)) { c.dash=0; return; }
  c.x=x; c.z=z;
  for (const foe of [...game.zombies]) {
    if (c.ran.includes(foe.look) || foe.hp<=0 || Math.hypot(foe.x-x,foe.z-z)>1.2+.3*sizeOf(foe)) continue;
    c.ran.push(foe.look);
    strikeFoe(foe,RUN.damage,sx,sz,2.4,1.1);
    c.xp++;
  }
}

// ---------- The cage trap ----------

// Bait it, and the next one that comes close walks in. Then it goes to a free containment module.
const BAITS=["meat","berry","mushroom","food","egg"];
const baitNow=()=>BAITS.find(key=>carried(key)>0);
const freePod=()=>pods().find(p=>!p.subject);
const cageNeeds=p=>p.caught?.length?(freePod()?"To the lab":"Look"):p.bait?"":"Bait";
function cageLure(zombie) {              // a cage that this one can smell
  if (sizeOf(zombie)>1.4 || SETTINGS.zombies[zombie.kind].burst || !(game.cages?.length)) return null;
  return game.cages.find(p=>p.bait && !p.caught?.length && Math.hypot(p.x-zombie.x,p.z-zombie.z)<SETTINGS.pieces.cage.smell);
}
function cageCatch(zombie,piece) {
  if (Math.hypot(zombie.x-piece.x,zombie.z-piece.z)>1.75) return false;
  piece.caught=[{kind:zombie.kind,look:zombie.look}];
  piece.bait=null;
  zombie.hp=0;
  game.trapped=(game.trapped||0)+1;
  happened("caged",piece.x,piece.z);
  return true;
}
function useCage(piece) {
  if (piece.caught?.length) {
    const pod=freePod();
    if (!pod) return "nopod";
    const [{kind,look}]=piece.caught;
    piece.caught=[];
    pod.subject=newSubject(kind,look,100);
    happened("build",piece.x,piece.z);
    return "moved";
  }
  if (piece.bait) return "";
  const bait=baitNow();
  if (!bait) return "nobait";
  takeFrom(game.slots,bait,1);
  piece.bait=bait;
  happened("build",piece.x,piece.z);
  return "baited";
}

// A farmer reserves only seeds in its own pack. Recheck the field on every
// approach because another worker or the player may have finished it first.
function tendFields(c,box,dt) {
  const j=c.job, held=c.cargo.seed||0;
  let p=game.pieces.get(j.field);
  if(!p || !cropOf(p.kind) || p.planted!==j.reaping || (p.planted && p.growth<1)) {
    j.progress=0; j.field=null; c.path=[];
    const supply=held+countBox(box.slots,"seed");
    let best=Infinity, needsSeeds=false;
    for(const [key,f] of game.pieces) {
      const crop=cropOf(f.kind);
      if(!crop || gap(f,j.area)>CREW.workRadius || (f.planted && f.growth<1)) continue;
      if(!f.planted && crop.seeds>supply) { needsSeeds=true; continue; }
      const score=gap(c,f)+(!!f.planted===!!held?1000:0);
      if(score<best) { best=score; j.field=key; j.reaping=f.planted; p=f; }
    }
    if(!j.field) {
      if(held) return false;
      c.task=needsSeeds?"Waiting for seeds":"Waiting for crops"; c.delay=2;
      return true;
    }
  }
  const crop=cropOf(p.kind);
  if(!p.planted && held<crop.seeds) {
    c.task="Fetching seeds";
    if(!crewWalk(c,box,dt,1.95)) return true;
    if(countBox(box.slots,"seed")<crop.seeds-held) { j.field=null; return true; }
    takeFrom(box.slots,"seed",crop.seeds-held);
    c.cargo.seed=crop.seeds;
    return true;
  }
  c.task=p.planted?"Harvesting":"Planting";
  if(farFrom(p,c.x,c.z)>1 || !sameRoom(c,p)) {
    crewWalk(c,p,dt,1);
    return true;
  }
  c.path=[];
  c.angle=Math.atan2(p.x-c.x,p.z-c.z);
  j.progress+=dt;
  if(j.progress<CREW.workTime) return true;
  if(p.planted) {
    c.cargo.food=crop.food;
    c.condition=Math.max(0,c.condition-1);
  } else {
    c.cargo.seed-=crop.seeds;
    if(!c.cargo.seed) delete c.cargo.seed;
  }
  p.growth=0; p.planted=!p.planted;
  j.field=null; j.progress=0;
  return true;
}
