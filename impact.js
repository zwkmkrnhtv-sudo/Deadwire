// What a blow does to whoever it meets: a shove that slides and stops, a loss of balance, a fall, and getting up again.
// The numbers of each weapon are in items.js. How a hit looks is in reaction.js and ragdoll.js.

const IMPACT={
  slide:9,                               // how fast a shove dies down. A shove still carries just as far as the weapon says
  balance:2.4, regain:.9, regainAfter:.7,        // what it takes to knock somebody of normal size over, and how fast they find their feet
  down:1.25, rise:.62,                   // seconds off their feet, and how much of that is getting up
  windup:.3, strike:.52,                 // a hand comes up first: that long until it lands, and until it is over
  runUp:1.3, unaware:1.5,                // a blow with a run behind it, and one they never saw coming
  wall:2.6,                              // as fast as this into a wall takes the wind out of them
};
const balanceOf=foe=>IMPACT.balance*sizeOf(foe)**2*(foe.kind==="guard"?1.35:1);

// Remembers how somebody was hit, for the eyes and ears.
function markBlow(foe,dx,dz,force,how,by="") {
  foe.blow={dx,dz,force:force/Math.max(.6,sizeOf(foe)),how,by,hard:armored(foe)};
  foe.pushX=dx; foe.pushZ=dz;
}
const armored=foe=>foe.kind==="guard" || foe.kind==="howler" || foe.kind==="ram";
// Shoves somebody. far is how many metres they slide in all.
function shove(foe,dx,dz,far) {
  foe.vx=(foe.vx||0)+dx*far*IMPACT.slide;
  foe.vz=(foe.vz||0)+dz*far*IMPACT.slide;
}
// Takes their balance. Returns true when that was enough to put them on the ground.
function unbalance(foe,force) {
  if (foe.down>0 || foe.over || foe.rising>0 || SETTINGS.zombies[foe.kind]?.boss || !SETTINGS.zombies[foe.kind]) return false;
  foe.poise=(foe.poise??balanceOf(foe))-force;
  foe.steady=IMPACT.regainAfter;
  if (foe.poise>0) return false;
  foe.poise=balanceOf(foe);
  foe.down=IMPACT.down; foe.strike=null;
  happened("topple",foe.x,foe.z,foe);
  return true;
}
// Is something in the way there? For who is inside the cabin it is a room like any other: walls and furniture count, not the floor.
const noRoom=(x,z,size,who)=>{ const it=solidAt(x,z,size); return it==="house" && homeInterior(who.x,who.z)?homeWall(x,z,Math.min(size,.3)):it; };
// One moment of sliding. Walls, trees and your own pieces stop it. Returns false when they slid into a pit.
function slideOn(foe,dt) {
  if (foe.steady>0) foe.steady-=dt;
  else if (foe.poise!==undefined && !(foe.down>0)) foe.poise=Math.min(balanceOf(foe),foe.poise+IMPACT.regain*dt);
  if (!foe.vx && !foe.vz) return true;
  const keep=Math.exp(-IMPACT.slide*dt), share=(1-keep)/IMPACT.slide, speed=Math.hypot(foe.vx,foe.vz), size=Math.min(.45,.45*sizeOf(foe));
  const shut=(x,z)=>noRoom(x,z,size,foe) || siteWall(x,z,.3) || solidNode(x,z,.4);
  const x=foe.x+foe.vx*share, z=foe.z+foe.vz*share, was=!!shut(foe.x,foe.z);
  let stopped=false;
  if (was || !shut(x,foe.z)) foe.x=was && shut(x,foe.z)?foe.x:x; else { stopped=Math.abs(foe.vx)>speed*.6; foe.vx=0; }
  if (was || !shut(foe.x,z)) foe.z=was && shut(foe.x,z)?foe.z:z; else { stopped=stopped || Math.abs(foe.vz)>speed*.6; foe.vz=0; }
  if (stopped && speed>IMPACT.wall) { happened("slammed",foe.x,foe.z,foe); foe.flinch=.16; unbalance(foe,speed*.22); }
  // Whoever stands right behind gets some of it.
  if (speed>3 && SETTINGS.zombies[foe.kind]) for (const other of game.zombies) {
    if (other===foe || other.hp<=0 || other.rising>0 || SETTINGS.zombies[other.kind].boss) continue;
    const dx=other.x-foe.x, dz=other.z-foe.z, far=Math.hypot(dx,dz);
    if (far>.62*(sizeOf(foe)+sizeOf(other)) || dx*foe.vx+dz*foe.vz<=0) continue;
    const pass=.5*speed*Math.min(1,sizeOf(foe)/sizeOf(other))/IMPACT.slide;
    shove(other,dx/(far||1),dz/(far||1),pass); unbalance(other,speed*.14);
    foe.vx*=.45; foe.vz*=.45;
    break;
  }
  foe.vx*=keep; foe.vz*=keep;
  if (Math.hypot(foe.vx,foe.vz)<.05) foe.vx=foe.vz=0;
  if (SETTINGS.zombies[foe.kind]) { const pit=pieceAt(toCell(foe.x),toCell(foe.z)); if (pit?.kind==="pit" && stepOn(foe,pit,dt)===null) return false; }
  return true;
}

// ---------- Does a blow get there? ----------

// Nothing solid between two people. over: a spear goes over the top of what you built.
function blowClear(a,b,over=false) {
  if (!sameRoom(a,b)) return false;
  const far=Math.hypot(b.x-a.x,b.z-a.z), n=Math.ceil(far/.22);
  for (let i=1;i<n;i++) {
    const at=i/n*far, x=a.x+(b.x-a.x)*i/n, z=a.z+(b.z-a.z)*i/n;
    if (at<.25 || far-at<.42) continue;                    // the room they stand in themselves
    const wall=solidAt(x,z,.03);
    if (wall==="house"?homeWall(x,z,0):wall && !over) return false;
    if (solidNode(x,z,-.05) || siteWall(x,z,0)) return false;
  }
  return true;
}
// Your swing met nobody. Did it meet a wall, a tree or a rock?
const KNOCKS={tree:"wood",rock:"stone",ore:"stone"};
function blowMeetsWall(hero,spec) {
  for (let far=.55;far<Math.min(1.7,spec.reach*.8);far+=.2) {
    const x=hero.x+Math.sin(hero.angle)*far, z=hero.z+Math.cos(hero.angle)*far, node=solidNode(x,z,0), piece=node?null:solidAt(x,z,.03);
    if (!node && !piece && !siteWall(x,z,0)) continue;
    if (!node && !piece && tooDeep(x,z,0)) return;
    const what=node?KNOCKS[node.kind]||"wood":piece && piece!=="house"?/stone|cement|concrete|brick/i.test(piece.kind)?"stone":/steel|metal|turret|fence|generator|gate|tank/i.test(piece.kind)?"metal":"wood":"wood";
    happened("knock",x,z,what);
    return true;
  }
}

// ---------- Their hands ----------

// Somebody raises an arm. It lands a moment later, so you can step back, or hit first.
function hit(zombie,spec,target) {
  if (zombie.wait>0 || zombie.strike) return;
  zombie.wait=1;
  zombie.strike={t:0,target};
}
function updateStrike(zombie,dt) {
  const s=zombie.strike, before=s.t;
  s.t+=dt;
  if (before<IMPACT.windup && s.t>=IMPACT.windup) landHand(zombie,s);
  if (s.t>=IMPACT.strike) zombie.strike=null;
}
function landHand(zombie,{target}) {
  const hero=game.hero, spec=SETTINGS.zombies[zombie.kind];
  if (target==="hero") {
    const dx=hero.x-zombie.x, dz=hero.z-zombie.z, far=Math.hypot(dx,dz);
    if (hero.resting>0 || hero.tower || far>1.4+.3*spec.size || (far>.7 && angleBetween(Math.atan2(dx,dz),zombie.angle)>1.15) || !blowClear(zombie,hero)) return happened("missed",zombie.x,zombie.z);
    hero.blow={dx:dx/(far||1),dz:dz/(far||1),force:Math.min(2.4,.5+spec.damage/18),how:"fist"};
    hurtHero(spec.damage*game.rules.enemies,zombie.kind);
  } else if (target==="house") {
    game.houseHp-=spec.breaks*SETTINGS.houseTough*game.rules.enemies;
    happened("house",zombie.x*.85,zombie.z*.85);
  } else if (target.hp>0) {
    happened("thump",target.x,target.z);
    hurtPiece(target,spec.breaks*game.rules.enemies);
  }
}
