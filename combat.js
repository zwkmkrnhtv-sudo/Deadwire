// Fighting: blows, arrows, things you throw, and what a hit does. Weapons themselves are lines in items.js.

const FISTS={damage:8,time:.45,reach:1.7,arc:.7,push:.35,stamina:3,hits:1,stun:.12};
const LANDS=.45;                         // how far into a swing it hits
const meleeOf=stack=>ITEMS[stack?.key]?.melee || FISTS;
const dull=stack=>stack?.life===0?.5:1;  // worn out: half the damage, but never useless
const ammoFor=gun=>gun.ammo?carried(gun.ammo):Infinity;
const angleBetween=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
const sizeOf=foe=>foe.model?1:(SETTINGS.zombies[foe.kind]||SETTINGS.animals[foe.kind]).size;

// The closest thing worth hitting. The attack button and the space bar turn you toward it.
function nearestFoe(range) {
  const {x,z}=game.hero;
  let best=range, found=null;
  for (const list of [game.zombies,raidersNear,game.animals]) {
    for (const foe of list) {
      const far=Math.hypot(foe.x-x,foe.z-z)-.4*sizeOf(foe);
      if (far<best && !(foe.rising>.4) && !(foe.down>0) && !(isUnder(x) && !clearLine(bunkerAt(x),x,z,foe.x,foe.z,.1))) { best=far; found=foe; }
    }
    if (found) return found;             // the infected come first
  }
  return null;
}
const reachNow=()=>{ const item=ITEMS[held()?.key]; return item?.gun?.range || item?.throw?.range || meleeOf(held()).reach; };

function updateAttack(dt,controls) {
  const hero=game.hero, blow=hero.attack;
  hero.wait-=dt;
  if (blow) {
    const before=blow.t;
    blow.t+=dt;
    if (before<blow.whole*LANDS && blow.t>=blow.whole*LANDS) landBlow(blow);
    if (blow.t>=blow.whole) hero.attack=null;
    return;
  }
  if (!controls.shooting || game.swing || hero.wait>0) return;
  const stack=held(), item=ITEMS[stack?.key];
  if (item?.gun) return fire(stack,item.gun);
  if (item?.throw) return throwIt(stack,item.throw,controls);
  const spec=meleeOf(stack), tired=hero.stamina<spec.stamina;
  hero.stamina=Math.max(0,hero.stamina-spec.stamina);
  hero.attack={t:0,whole:spec.time*(tired?1.6:1)};
  happened("swing",hero.x,hero.z,stack?.key);
}
function landBlow() {
  const hero=game.hero, stack=held(), spec=meleeOf(stack), near=[];
  for (const list of [game.zombies,raidersNear,game.animals]) for (const foe of list) {
    const dx=foe.x-hero.x, dz=foe.z-hero.z, far=Math.hypot(dx,dz);
    if (foe.hp<=0 || foe.down>0 || foe.rising>.4 || far>spec.reach+.45*sizeOf(foe) || (far>.6 && angleBetween(Math.atan2(dx,dz),hero.angle)>spec.arc)) continue;
    // Walls stop a blow. A spear goes over the top.
    const wall=solidAt((foe.x+hero.x)/2,(foe.z+hero.z)/2,.05);
    if (wall==="house" || (wall && !spec.over) || !sameRoom(foe,hero)) continue;
    near.push([far,foe,dx/(far||1),dz/(far||1)]);
  }
  near.sort((a,b)=>a[0]-b[0]);
  if (near.length && ambush(near[0][1])>1) happened("ambush",hero.x,hero.z);
  for (const [,foe,dx,dz] of near.slice(0,spec.hits)) strikeFoe(foe,spec.damage*dull(stack)*ambush(foe),dx,dz,spec.push,spec.stun);
  if (near.length && stack && ITEMS[stack.key].melee) wearDown(stack);
}
function strikeFoe(foe,damage,dx,dz,push,stun=0) {
  if (SETTINGS.zombies[foe.kind]?.boss) push=stun=0;
  const by=push/Math.max(.6,sizeOf(foe)), x=foe.x+dx*by, z=foe.z+dz*by;
  if (!solidAt(x,z,.45) && !siteWall(x,z,.3)) { foe.x=x; foe.z=z; }
  foe.flinch=.16;
  foe.stun=Math.max(foe.stun||0,stun/sizeOf(foe));
  foe.mad=6;                             // whoever gets hit comes after you
  foe.pushX=dx; foe.pushZ=dz;
  if (foe.model) hurtFolk(foe,damage,"hero"); else if (SETTINGS.animals[foe.kind]) hurtAnimal(foe,damage); else hurtZombie(foe,damage);
  game.zombies=game.zombies.filter(z=>z.hp>0);
}

// ---------- Bows, and turrets ----------

function fire(stack,gun) {
  const hero=game.hero;
  hero.wait=gun.reload;
  if (gun.ammo && takeFrom(game.slots,gun.ammo,1)) { hero.wait=.6; happened("empty",hero.x,hero.z,gun.ammo); return; }
  shoot(hero.x,hero.z,hero.angle,gun.damage*dull(stack),gun.range*heroReach(),gun.pierce,"arrow");
  wearDown(stack);
  happened("shot",hero.x,hero.z,stack.key);
}
function shoot(x,z,angle,damage,range,pierce=0,kind="bullet") {
  const dx=Math.sin(angle), dz=Math.cos(angle);
  const bullet={kind,x:x+dx,z:z+dz,dx,dz,angle,damage,left:range,pierce};
  if (kind==="arrow" && towerOf(game.hero)) { bullet.up=TOWER_UP; bullet.whole=range; }        // it comes down from the watchtower
  game.bullets.push(bullet);
}
function throwIt(stack,spec,controls) {
  const hero=game.hero, far=Math.min(spec.range,Math.max(3,Math.hypot(controls.aimX-hero.x,controls.aimZ-hero.z)));
  hero.wait=1;
  if (!--stack.n) game.slots[game.selected]=null;
  game.bullets.push({kind:"can",x:hero.x,z:hero.z,dx:Math.sin(hero.angle),dz:Math.cos(hero.angle),angle:hero.angle,damage:0,left:far,whole:far,lure:spec.lure});
  happened("throw",hero.x,hero.z);
}
function updateBullets(dt) {
  for (const bullet of game.bullets) {
    const step=(bullet.kind==="can"?14:bullet.kind==="arrow"?30:SETTINGS.bulletSpeed)*dt;
    bullet.x+=bullet.dx*step;
    bullet.z+=bullet.dz*step;
    bullet.left-=step;
    if (bullet.kind!=="can" && siteWall(bullet.x,bullet.z)) { bullet.left=0; continue; }
    if (bullet.kind==="can") {
      if (bullet.left<=0) { game.lures.push({x:bullet.x,z:bullet.z,left:bullet.lure}); happened("clatter",bullet.x,bullet.z); }
      continue;
    }
    if (bullet.by) { folkArrow(bullet); continue; }          // somebody else's
    for (const list of [game.zombies,raidersNear,game.animals]) for (const foe of list) {
      if (bullet.left<=0 || foe.hp<=0 || foe.down>0 || foe===bullet.last || Math.hypot(foe.x-bullet.x,foe.z-bullet.z)>.9*Math.max(.7,sizeOf(foe))) continue;
      if (list===game.animals && bullet.kind!=="arrow") continue;          // turrets leave animals alone
      if (bullet.pierce>0) { bullet.pierce--; bullet.last=foe; } else bullet.left=0;
      strikeFoe(foe,bullet.damage,bullet.dx,bullet.dz,SURVIVAL.knockback);
    }
  }
  game.bullets=game.bullets.filter(b=>b.left>0);
  for (const lure of game.lures) lure.left-=dt;
  if (game.lures.length) game.lures=game.lures.filter(l=>l.left>0);
}
function hurtZombie(zombie,amount) {
  amount=zombie.boss?amount*bossTakes(zombie):throughArmor(zombie,amount);
  zombie.hp-=amount;
  if (zombie.hp>0) return happened("hit",zombie.x,zombie.z);
  game.stats.down++;
  if (folkNear.length) witnessed(zombie);
  if(zombie.warden) game.wardenDown=true;
  if (zombie.boss) return bossBeaten(zombie);
  goesOff(zombie);
  happened("pop",zombie.x,zombie.z,zombie);
}
