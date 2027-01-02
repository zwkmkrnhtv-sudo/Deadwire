// Fighting: blows, arrows, things you throw, and what a hit does. Weapons themselves are lines in items.js.

const FISTS={damage:8,time:.45,reach:1.7,arc:.7,push:.35,stamina:3,hits:1,stun:.12,lands:.42,hold:.03,force:.5,how:"fist"};
const meleeOf=stack=>ITEMS[stack?.key]?.melee || FISTS;
const dull=stack=>stack?.life===0?.5:1;  // worn out: half the damage, but never useless
const ammoFor=gun=>gun.ammo?carried(gun.ammo):Infinity;
const angleBetween=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
const sizeOf=foe=>foe.model?1:(SETTINGS.zombies[foe.kind]||SETTINGS.animals[foe.kind]).size;

// The closest thing worth hitting. The attack button and the space bar turn you toward it.
function nearestFoe(range) {
  const {x,z}=game.hero, bow=!!ITEMS[held()?.key]?.gun, high=towerOf(game.hero)?TOWER_UP*.5:0;
  let best=range, found=null;
  for (const list of [game.zombies,raidersNear,game.animals]) {
    for (const foe of list) {
      const far=Math.hypot(foe.x-x,foe.z-z)-.4*sizeOf(foe);
      if (far<best && !(foe.rising>.4) && !(foe.down>0) && !(isUnder(x) && !clearLine(bunkerAt(x),x,z,foe.x,foe.z,.1)) && !(bow && stuckAt(x,z,foe.x,foe.z,high))) { best=far; found=foe; }
    }
    if (found) return found;             // the infected come first
  }
  return null;
}
const reachNow=()=>gunOf(held())?.range || ITEMS[held()?.key]?.throw?.range || meleeOf(held()).reach;

function updateAttack(dt,controls) {
  const hero=game.hero, blow=hero.attack;
  hero.wait-=dt;
  updateGun(dt,controls);
  if (blow) {
    const before=blow.t, at=blow.whole*(blow.lands??.45);
    // The weapon stops for a moment in what it hit, and makes up for it on the way back. The swing takes as long as ever.
    if (blow.hold>0) { const stop=Math.min(dt,blow.hold); blow.hold-=stop; blow.late=(blow.late||0)+stop; dt-=stop; }
    blow.t+=dt*(blow.late && !(blow.hold>0)?(blow.whole-at)/Math.max(.05,blow.whole-at-blow.late):1);
    if (before<at && blow.t>=at) landBlow();
    for (const next of blow.queue||[]) if ((next.wait-=dt)<=0 && !next.done) { next.done=true; if (next.foe.hp>0 && canReach(next.foe,next.spec,1.12)) next.land(); }
    if (blow.t>=blow.whole) hero.attack=null;
    return;
  }
  if (!controls.shooting || game.swing || hero.wait>0) return;
  const stack=held(), item=ITEMS[stack?.key];
  if (isGun(stack)) return fireGun(stack);
  if (item?.gun) return fire(stack,item.gun);
  if (item?.throw) return throwIt(stack,item.throw,controls);
  const spec=meleeOf(stack), tired=hero.stamina<spec.stamina && !feels("rush");
  if (!feels("rush")) hero.stamina=Math.max(0,hero.stamina-spec.stamina);
  hero.attack={t:0,whole:spec.time*(tired?1.6:1),lands:spec.lands,heavy:spec.force,run:!!hero.running,with:stack||null};
  happened("swing",hero.x,hero.z,stack?.key);
}
function canReach(foe,spec,more=1) {
  const hero=game.hero, dx=foe.x-hero.x, dz=foe.z-hero.z, far=Math.hypot(dx,dz);
  if (foe.hp<=0 || foe.rising>.4 || foe.model && foe.down>0 || far>(spec.reach+.45*sizeOf(foe))*more || (far>.6 && angleBetween(Math.atan2(dx,dz),hero.angle)>spec.arc*more)) return false;
  return blowClear(hero,foe,spec.over);
}
function landBlow() {
  const hero=game.hero, swing=hero.attack, stack=swing?swing.with:held(), spec=meleeOf(stack), near=[];     // what you swung, also if you hold something else by now
  for (const list of [game.zombies,raidersNear,game.animals]) for (const foe of list) if (canReach(foe,spec)) near.push([Math.hypot(foe.x-hero.x,foe.z-hero.z),foe]);
  near.sort((a,b)=>a[0]-b[0]);
  if (!near.length) { if (blowMeetsWall(hero,spec) && swing) swing.hold=.05; return; }
  if (ambush(near[0][1])>1) happened("ambush",hero.x,hero.z);
  const land=foe=>{
    const dx=foe.x-hero.x, dz=foe.z-hero.z, far=Math.hypot(dx,dz)||1, secret=ambush(foe);
    const force=spec.force*(stack?.life===0?.7:1)*(swing?.run?IMPACT.runUp:1)*(secret>1?IMPACT.unaware:1);
    strikeFoe(foe,spec.damage*dull(stack)*secret,dx/far,dz/far,spec.push,spec.stun,{force,how:spec.how,by:"hero"});
  };
  // A wide swing meets them one after the other, from your right to your left.
  const all=near.slice(0,spec.hits).map(([,foe])=>foe), side=foe=>Math.sin(Math.atan2(foe.x-hero.x,foe.z-hero.z)-hero.angle);
  land(all[0]);
  const rest=all.slice(1).sort((a,b)=>side(a)-side(b));
  if (swing) { swing.hold=spec.hold; swing.queue=rest.map((foe,i)=>({foe,spec,wait:.03+.035*i,land:()=>{ land(foe); game.zombies=game.zombies.filter(z=>z.hp>0); }})); }
  else rest.forEach(land);
  game.zombies=game.zombies.filter(z=>z.hp>0);
  if (stack && ITEMS[stack.key].melee) wearDown(stack);
}
// push: metres. blow: how it was done, for their balance and for what you see and hear.
function strikeFoe(foe,damage,dx,dz,push,stun=0,{force=push,how="blunt",by=""}={}) {
  const size=sizeOf(foe);
  if (SETTINGS.zombies[foe.kind]?.boss) push=stun=0;
  markBlow(foe,dx,dz,force,how,by);
  if (push) shove(foe,dx,dz,push/Math.max(.6,size));
  foe.flinch=.16;
  foe.stun=Math.max(foe.stun||0,stun/size);
  if (stun) foe.strike=null;             // their arm never comes down
  foe.mad=6;                             // whoever gets hit comes after you
  unbalance(foe,force);
  if (foe.model) hurtFolk(foe,damage,by); else if (SETTINGS.animals[foe.kind]) hurtAnimal(foe,damage); else hurtZombie(foe,damage);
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
  if (kind==="arrow") bullet.from0=[x,z];      // its first step begins at the bow, not behind the wall in front of you
  game.bullets.push(bullet);
}
// What an arrow can't get past: a trunk, a rock, a closed gate, a wall you built. From a watchtower it goes over what you built.
const STOPS=new Set(["wall","stone","gate","plankWall","brickWall","houseDoor","door","shed","armory","tower","infirmary","greenhouse","tank","coop"]);
function stopsArrow(x,z,high=0) {
  const node=solidNode(x,z,-.04);
  if (node && (node.kind==="tree" || high<.6)) return node;
  if (siteWall(x,z) && !(high>1 && blocksNear(x,z).some(([a,b,w,d])=>Math.min(w,d)<.3 && Math.abs(x-a)<w && Math.abs(z-b)<d))) return "site";       // over a fence, not through it
  const piece=high>1?null:solidAt(x,z,.03);
  if (piece==="house") return homeWall(x,z,0) && (!homeFurniture(x,z,0) || Math.abs(x)>2.6 || z>2.6 || z< -6.6)?piece:null;      // the cabin's own walls and its door, not the table
  return piece && STOPS.has(piece.kind)?piece:null;
}
const heightOf=bullet=>bullet.up?bullet.up*Math.max(0,bullet.left)/bullet.whole:0;
// The first spot on the way where it sticks, or nothing.
function stuckAt(x0,z0,x1,z1,high=0) {
  const far=Math.hypot(x1-x0,z1-z0), n=Math.max(1,Math.ceil(far/.12));
  for (let i=1;i<=n;i++) { const x=x0+(x1-x0)*i/n, z=z0+(z1-z0)*i/n; if (stopsArrow(x,z,high)) return {x:x-(x1-x0)/far*.1,z:z-(z1-z0)/far*.1,far:far*i/n}; }
  return null;
}
function throwIt(stack,spec,controls) {
  const hero=game.hero, far=Math.min(spec.range,Math.max(3,Math.hypot(controls.aimX-hero.x,controls.aimZ-hero.z)));
  hero.wait=1;
  if (!--stack.n) game.slots[game.selected]=null;
  game.bullets.push({kind:"can",x:hero.x,z:hero.z,dx:Math.sin(hero.angle),dz:Math.cos(hero.angle),angle:hero.angle,damage:0,left:far,whole:far,lure:spec.lure});
  happened("throw",hero.x,hero.z);
}
// How close it came on its way, not only where it is now. An arrow has to go through them, not past them.
function missedBy(bullet,foe,x,z) {
  const along=Math.max(0,Math.min(Math.hypot(bullet.x-x,bullet.z-z),(foe.x-x)*bullet.dx+(foe.z-z)*bullet.dz));
  return Math.hypot(foe.x-x-bullet.dx*along,foe.z-z-bullet.dz*along)>(bullet.kind==="arrow"?.58:.9)*Math.max(.7,sizeOf(foe));
}
function updateBullets(dt) {
  const struck=new Map();
  for (const bullet of game.bullets) {
    const round=bullet.kind==="round", step=(bullet.kind==="can"?14:bullet.kind==="arrow"?30:round?75:SETTINGS.bulletSpeed)*dt;
    const [fromX,fromZ]=bullet.from0||[bullet.x,bullet.z];
    delete bullet.from0;
    bullet.x+=bullet.dx*step;
    bullet.z+=bullet.dz*step;
    bullet.left-=step; if (round) bullet.gone=(bullet.gone||0)+step;
    const stuck=bullet.kind==="arrow"||round?stuckAt(fromX,fromZ,bullet.x,bullet.z,heightOf(bullet)):null;
    if (stuck) { bullet.x=stuck.x; bullet.z=stuck.z; }               // whoever stood in front of it still gets hit
    if (bullet.kind!=="can" && !stuck && pastCar(bullet.car,()=>siteWall(bullet.x,bullet.z))) { bullet.left=0; happened("stick",fromX,fromZ,bullet); continue; }
    if (bullet.kind==="can") {
      if (bullet.left<=0) { game.lures.push({x:bullet.x,z:bullet.z,left:bullet.lure}); happened("clatter",bullet.x,bullet.z); }
      continue;
    }
    if (bullet.by) { folkArrow(bullet,fromX,fromZ); if (stuck && bullet.left>0) { bullet.left=0; happened("stick",stuck.x,stuck.z,bullet); } continue; }          // somebody else's
    for (const list of [game.zombies,raidersNear,game.animals]) for (const foe of list) {
      if (bullet.left<=0 || foe.hp<=0 || foe.model && foe.down>0 || foe===bullet.last || missedBy(bullet,foe,fromX,fromZ)) continue;
      if (list===game.animals && bullet.kind!=="arrow" && !round) continue;          // turrets leave animals alone
      if (bullet.pierce>0) { bullet.pierce--; bullet.last=foe; } else bullet.left=0;
      if (round) {                       // far out a round has lost a little. All pellets of one shot count together.
        const at=struck.get(foe) || {foe,damage:0,n:0,bullet}; at.damage+=bullet.damage*(1-bullet.fades*clampShare(bullet.gone/bullet.whole)); at.n++; struck.set(foe,at); continue;
      }
      strikeFoe(foe,bullet.damage,bullet.dx,bullet.dz,SURVIVAL.knockback,0,{force:bullet.kind==="arrow"?.35+bullet.damage/90:.3,how:bullet.kind==="arrow"?"arrow":"bullet",by:bullet.kind==="arrow"?"hero":""});
    }
    if (stuck && bullet.left>0) { bullet.left=0; happened("stick",stuck.x,stuck.z,bullet); }
  }
  if (struck.size) roundsLand(struck);
  game.bullets=game.bullets.filter(b=>b.left>0);
  for (const lure of game.lures) lure.left-=dt;
  if (game.lures.length) game.lures=game.lures.filter(l=>l.left>0);
}
function hurtZombie(zombie,amount) {
  amount=zombie.boss?amount*bossTakes(zombie):zombie.kind==="drover"?droverTakes(zombie,amount):throughArmor(zombie,amount);
  zombie.hp-=amount;
  if (zombie.hp>0) return happened("hit",zombie.x,zombie.z,zombie);
  game.stats.down++;
  if (folkNear.length) witnessed(zombie);
  if(zombie.warden) game.wardenDown=true;
  if (zombie.boss) return bossBeaten(zombie);
  if (zombie.kind==="drover") return droverBeaten(zombie);
  goesOff(zombie);
  happened("pop",zombie.x,zombie.z,zombie);
}
