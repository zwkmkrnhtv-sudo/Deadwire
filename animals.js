// The animals: where they live, how they flee and fight, and what a hunt brings.
// Nothing in here draws. Their bodies are in creatures.js.

SETTINGS.animals={
  // sight: how close you can come. It's further when you run. speed: when they flee or charge.
  deer:  { hp:45, speed:8.3, walk:1.3, sight:8.5, size:1,   herd:[2,4], gives:{meat:4,hide:3} },
  rabbit:{ hp:10, speed:7.4, walk:1.8, sight:6,   size:.4,  herd:[1,3], gives:{meat:1,hide:1} },
  boar:  { hp:95, speed:5.4, walk:1.1, sight:0,   size:.85, herd:[1,2], gives:{meat:6,hide:2}, damage:14 },
};
const WILDLIFE={ most:11, near:34, far:46, gone:72, every:2.5 };

function addAnimal(kind,x,z,more={}) {
  const hp=SETTINGS.animals[kind].hp;
  const animal={kind,x,z,homeX:x,homeZ:z,angle:random()*6.28,hp,maxHp:hp,look:Math.floor(random()*1e6),idle:random()*4,flee:0,angry:0,wait:0,pace:0,...more};
  game.animals.push(animal);
  return animal;
}
function addHerd(kind,x,z,count) {
  for (let i=0;i<count;i++) {
    const a=x+(random()*2-1)*3, b=z+(random()*2-1)*3;
    if (!walkBlocked(a,b,.4)) addAnimal(kind,a,b,{homeX:x,homeZ:z,young:kind==="deer" && i===2});
  }
}
// A new game starts with a few in sight of the house.
function firstAnimals() {
  addHerd("deer",13,15,2);
  addHerd("rabbit",-9,13,2);
}
// Keeps some around you wherever you go. They come from outside your view.
function stockAnimals(dt) {
  game.herdWait=(game.herdWait||0)-dt;
  if (game.herdWait>0) return;
  game.herdWait=WILDLIFE.every;
  const {x,z}=game.hero;
  if (isUnder(x)) { game.animals=[]; return; }
  game.animals=game.animals.filter(a=>Math.hypot(a.x-x,a.z-z)<WILDLIFE.gone);
  if (game.phase!=="day" || game.animals.length>=WILDLIFE.most) return;
  const way=random()*6.283, far=WILDLIFE.near+random()*(WILDLIFE.far-WILDLIFE.near), a=x+Math.sin(way)*far, b=z+Math.cos(way)*far;
  const edge=SETTINGS.gridHalf*2-4, wild=Math.hypot(a,b), forest=inHeart(a,b)?a< -22||b< -40:thicket(a,b)>.06, roll=random();
  if (Math.max(Math.abs(a),Math.abs(b))>edge || wild<18 || walkBlocked(a,b,1) || placeAt(a,b,4) || sitesNear(a,b).some(([,,sx,sz])=>Math.hypot(a-sx,b-sz)<9)) return;
  const kind=wild>38 && roll<(forest?.3:.12)?"boar":roll<(forest?.75:.5)?"deer":"rabbit", [low,high]=SETTINGS.animals[kind].herd;
  addHerd(kind,a,b,low+Math.floor(random()*(high-low+1)));
}

function updateAnimals(dt) {
  stockAnimals(dt);
  const hero=game.hero, hidden=hero.resting>0||homeInterior(hero.x,hero.z);
  for (const a of game.animals) {
    const spec=SETTINGS.animals[a.kind];
    a.wait-=dt;
    a.flinch=Math.max(0,(a.flinch||0)-dt);
    slideOn(a,dt);
    if (a.stun>0) { a.stun-=dt; a.pace=0; continue; }
    a.look2=(a.look2||0)-dt;
    if (a.look2<=0) {                    // a glance around, a few times a second
      a.look2=.2;
      const far=Math.hypot(hero.x-a.x,hero.z-a.z), sight=spec.sight*noticeNow();
      if (!hidden && far<sight) frighten(a,hero);
      for (const z of game.zombies) if (Math.abs(z.x-a.x)<6 && Math.abs(z.z-a.z)<6) { frighten(a,z); break; }
      if (hidden || far>16) a.angry=0;
    }
    if (a.angry>0) { charge(a,spec,dt); continue; }
    if (a.flee>0) {
      a.flee-=dt;
      a.pace=spec.speed*(a.young?.9:1);
      if (!walk(a,a.pace*dt)) a.angle+=1.1*(a.look%2?1:-1);
      if (a.flee<=0) { a.homeX=a.x; a.homeZ=a.z; a.idle=1+random()*3; }
      continue;
    }
    // Graze, look up, stroll on.
    a.idle-=dt;
    if (a.idle<=0) {
      a.idle=3+random()*6;
      a.angle=Math.hypot(a.homeX-a.x,a.homeZ-a.z)>7?Math.atan2(a.homeX-a.x,a.homeZ-a.z):random()*6.283;
    }
    a.pace=a.idle<1.8?spec.walk:0;
    if (a.pace && !walk(a,a.pace*dt)) a.idle=0;
  }
  game.animals=game.animals.filter(a=>a.hp>0);
}
function walk(a,step) {
  const x=a.x+Math.sin(a.angle)*step, z=a.z+Math.cos(a.angle)*step, edge=SETTINGS.gridHalf*2;
  if (walkBlocked(x,z,.35) || Math.max(Math.abs(x),Math.abs(z))>edge) return false;
  a.x=x; a.z=z;
  return true;
}
function frighten(a,from) {
  if (a.angry>0) return;
  if (a.flee<=.4) a.angle=Math.atan2(a.x-from.x,a.z-from.z)+(random()-.5)*.9;
  a.flee=2.6+random();
}
// A boar only fights when you hurt it.
function charge(a,spec,dt) {
  const hero=game.hero, dx=hero.x-a.x, dz=hero.z-a.z, far=Math.hypot(dx,dz);
  a.angry-=dt;
  a.angle=Math.atan2(dx,dz);
  a.pace=far>1.25?spec.speed:0;
  if (far>1.25) { walk(a,Math.min(far-1.1,spec.speed*dt)); return; }
  if (a.wait>0) return;
  a.wait=1.2;
  hurtHero(spec.damage,a.kind);
}
function hurtAnimal(a,amount) {
  a.hp-=amount;
  const spec=SETTINGS.animals[a.kind];
  for (const other of game.animals) if (other!==a && other.kind===a.kind && Math.hypot(other.x-a.x,other.z-a.z)<14 && a.kind!=="boar") frighten(other,game.hero);
  if (a.hp>0) {
    if (spec.damage && a.hp>a.maxHp*.25) { a.angry=9; a.flee=0; } else { a.angry=0; a.flee=0; frighten(a,game.hero); }
    return happened("hit",a.x,a.z,a);
  }
  const goods=scaled(spec.gives,game.rules.resources*(a.young?.5:1));
  dropAt(a.x,a.z,Object.entries(goods).map(([key,n])=>newStack(key,n)));
  happened("hunted",a.x,a.z,a);
}
