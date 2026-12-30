// The infected that listen to you. A control helmet makes one of them a friend: it follows, guards or waits,
// and it fights. A friend is never lost: one that goes down is back at the cabin the next morning.

const FRIENDS_MOST=3;
const FRIEND={ hp:110, hpSpecial:190, damage:15, damageSpecial:22, every:.95, speed:5.2, hurry:8.8, sees:9, stays:13, heal:2.2 };
const ORDERS={ follow:"Follow me", guard:"Guard the cabin", stay:"Wait here" };
const NAMES=["Rusty","Gus","Mabel","Otto","Pip","Hank","Dot","Moss","Biscuit","Tank"];
// What a boss leaves behind. research: what you have to learn first.
const POWERS={
  ram:{ name:"Ram", about:"Runs straight through a group and knocks them down.", research:"Ram", cost:{scrap:15,circuit:2}, every:7, damage:55, reach:10 },
};

function addFriend({name,special=false,look,x,z}) {
  const used=new Set(game.friends.map(f=>f.name)), hp=special?FRIEND.hpSpecial:FRIEND.hp;
  const friend={name:name||NAMES.find(n=>!used.has(n))||"Friend",special,look:look??Math.floor(random()*1e6),kind:"walker",x,z,angle:0,hp,maxHp:hp,order:"follow",spot:null,power:null,wait:0,powerWait:0,down:0};
  game.friends.push(friend);
  happened("friend",x,z,friend.name);
  return friend;
}
const friendComes=f=>!f.down && f.order==="follow" && Math.hypot(f.x-game.hero.x,f.z-game.hero.z)<30;
function orderFriend(f,order) {
  if (!ORDERS[order]) return false;
  f.order=order;
  f.spot=order==="stay"?{x:f.x,z:f.z}:order==="guard"?{x:-3+3*game.friends.indexOf(f),z:7}:null;
  happened("order",f.x,f.z,order);
  return true;
}
function whyNotPower(f,power) {
  if (f.power===power) return "Fitted";
  if (!knows(POWERS[power].research)) return "Learn "+TECHS[POWERS[power].research].name;
  return affordable(POWERS[power].cost)?"":"Need more";
}
function fitPower(f,power) {
  if (whyNotPower(f,power)) return false;
  pay(POWERS[power].cost);
  f.power=power; f.powerWait=0;
  happened("fitted",f.x,f.z,power);
  return true;
}
function hurtFriend(f,damage) {
  if (f.down) return;
  f.hp-=damage;
  f.flinch=.16; f.calm=5;
  if (f.hp>0) return;
  f.hp=0; f.down=1; f.dash=0;
  happened("frienddown",f.x,f.z,f.name);
}
// Each morning the ones that went down are back at the cabin.
function friendsDawn() {
  game.friends.forEach((f,i)=>{ if (f.down) { Object.assign(f,{down:0,hp:f.maxHp*.6,x:-3+3*i,z:7}); if (f.order==="stay") orderFriend(f,"guard"); } });
}

function updateFriends(dt) {
  for (const f of game.friends) {
    if (f.down) continue;
    f.wait-=dt; f.powerWait-=dt; f.calm=(f.calm||0)-dt;
    f.flinch=Math.max(0,(f.flinch||0)-dt);
    if (f.calm<=0) f.hp=Math.min(f.maxHp,f.hp+FRIEND.heal*dt);
    if (f.dash>0) { dashOn(f,dt); continue; }
    const hero=game.hero, post=f.order==="follow"?hero:f.spot||{x:0,z:7};
    // Left behind: when you are far away, a follower catches up out of sight.
    f.lost=levelOf(f.x)!==levelOf(hero.x) || f.stuck>4?(f.lost||0)+dt:0;
    if (f.order==="follow" && hero.resting<=0 && (isUnder(f.x)!==isUnder(hero.x) || gap(hero,f)>42 || f.lost>4)) comeTo(f,hero);
    if (f.order==="guard" && Math.hypot(f.x-post.x,f.z-post.z)>60 && Math.hypot(f.x-hero.x,f.z-hero.z)>40) { f.x=post.x; f.z=post.z; }
    const b=bunkerAt(f.x);
    let foe=null, best=FRIEND.sees;
    for (const z of game.zombies) {
      if (z.rising>.3 || z.hp<=0 || z.does==="sleep" || Math.hypot(z.x-post.x,z.z-post.z)>FRIEND.stays) continue;
      const d=Math.hypot(z.x-f.x,z.z-f.z);
      if (d<best && sameRoom(f,z)) { best=d; foe=z; }
    }
    if (foe) {
      const reach=1.25+.4*sizeOf(foe);
      f.angle=Math.atan2(foe.x-f.x,foe.z-f.z);
      if (f.power && f.powerWait<=0 && best>2.6 && best<POWERS[f.power].reach) { f.powerWait=POWERS[f.power].every; f.dash=.62; f.hits=[]; happened("ramming",f.x,f.z); continue; }
      if (best>reach) walkFriend(f,foe,FRIEND.speed*dt);
      else if (f.wait<=0) {
        f.wait=FRIEND.every;
        const l=best||1;
        strikeFoe(foe,f.special?FRIEND.damageSpecial:FRIEND.damage,(foe.x-f.x)/l,(foe.z-f.z)/l,.5,.25);
      }
      continue;
    }
    const slot=game.friends.indexOf(f)*2.1+2.2, gx=f.order==="follow"?post.x-Math.sin(hero.angle+slot-2.2)*2.3:post.x, gz=f.order==="follow"?post.z-Math.cos(hero.angle+slot-2.2)*2.3:post.z;
    const goal=siteInside(post.x,post.z) || walkBlocked(gx,gz,.45)?post:{x:gx,z:gz}, far=Math.hypot(goal.x-f.x,goal.z-f.z);
    if (far>(goal===hero?1.9:f.order==="follow"?1.3:.5)) { f.angle=Math.atan2(goal.x-f.x,goal.z-f.z); walkFriend(f,goal,Math.min(far,(far>5?FRIEND.hurry:FRIEND.speed)*dt)); }
  }
}
function comeTo(f,hero) {
  const b=bunkerNow();
  for (let i=0;i<12;i++) {
    const a=hero.angle+Math.PI+i*.52, far=b?1.4:3, x=hero.x+Math.sin(a)*far, z=hero.z+Math.cos(a)*far;
    if (i<11 && walkBlocked(x,z,.45)) continue;
    f.x=i<11?x:hero.x; f.z=i<11?z:hero.z; f.stuck=0;
    return;
  }
}
// It walks around what is in the way, takes the stairs and opens doors. Your own gates let it through.
// When a wall of yours is in its way for long, it climbs over.
function walkFriend(f,goal,step) {
  const b=bunkerAt(f.x);
  if (b) return stepUnder(b,f,goal,step);
  const to=wayTo(f,goal), dx=to.x-f.x, dz=to.z-f.z, far=Math.hypot(dx,dz)||1, go=Math.min(step,far), x=f.x+dx/far*go, z=f.z+dz/far*go, climbs=(f.stuck||0)>1.6;
  const shut=(a,c)=>{ if (homeWall(a,c,.4) || siteWall(a,c,.3)) return true; const p=solidAt(a,c,.4); return !!p && p!=="house" && !p.open && !SETTINGS.pieces[p.kind].opens && !climbs; };
  if (!shut(x,z)) { f.x=x; f.z=z; climb(f); f.stuck=climbs?(f.stuck+step*.12>2.2?0:f.stuck+step*.12):0; return; }
  f.stuck=(f.stuck||0)+step/FRIEND.speed;
  const door=doorsNear(f.x,f.z,1.5).find(d=>!d.open);
  if (door) return useSiteDoor(door);
  const way=f.look%2?1:-1;
  for (const [a,c] of [[dx/far,0],[0,dz/far],[-way*dz/far,way*dx/far],[way*dz/far,-way*dx/far]]) if (!shut(f.x+a*step,f.z+c*step)) { f.x+=a*step; f.z+=c*step; climb(f); return; }
}
function dashOn(f,dt) {
  const power=POWERS[f.power], step=15*dt, x=f.x+Math.sin(f.angle)*step, z=f.z+Math.cos(f.angle)*step;
  f.dash-=dt;
  if (solidAt(x,z,.42)||siteWall(x,z,.42)||homeWall(x,z,.42)) { f.dash=0; return; }
  f.x=x; f.z=z;
  for (const foe of [...game.zombies]) {
    if (f.hits.includes(foe.look) || foe.hp<=0 || Math.hypot(foe.x-x,foe.z-z)>1.2+.3*sizeOf(foe)) continue;
    f.hits.push(foe.look);
    strikeFoe(foe,power.damage,Math.sin(f.angle),Math.cos(f.angle),2.4,1.1);
  }
}

// ---------- The cage trap ----------

// Bait it, and the next one that comes close walks in. Then it waits there for a control helmet.
const BAITS=["meat","berry","mushroom","food","egg"];
const baitNow=()=>BAITS.find(key=>carried(key)>0);
const cageNeeds=p=>p.caught?.length?(have("control")?"Fit helmet":"Look"):p.bait?"":"Bait";
function cageLure(zombie) {              // a cage that this one can smell
  if (sizeOf(zombie)>1.4 || !(game.cages?.length)) return null;
  return game.cages.find(p=>p.bait && !p.caught?.length && Math.hypot(p.x-zombie.x,p.z-zombie.z)<SETTINGS.pieces.cage.smell);
}
function cageCatch(zombie,piece) {
  if (Math.hypot(zombie.x-piece.x,zombie.z-piece.z)>1.75) return false;
  piece.caught=[{kind:zombie.kind,look:zombie.look}];
  piece.bait=null;
  zombie.hp=0;
  happened("caged",piece.x,piece.z);
  return true;
}
function useCage(piece) {
  if (piece.caught?.length) {
    if (!have("control")) return "nohelmet";
    if (game.friends.length>=FRIENDS_MOST) return "toomany";
    pay({control:1});
    const [who]=piece.caught;
    piece.caught=[];
    addFriend({look:who.look,x:piece.x,z:piece.z+1.6});
    return "friend";
  }
  if (piece.bait) return "";
  const bait=baitNow();
  if (!bait) return "nobait";
  takeFrom(game.slots,bait,1);
  piece.bait=bait;
  happened("build",piece.x,piece.z);
  return "baited";
}
function freeCaged(piece) {              // lets it go, far enough away
  if (!piece.caught?.length) return false;
  piece.caught=[];
  happened("build",piece.x,piece.z);
  return true;
}
