// The bosses: experiments that went wrong. Each one shows you what it's about to do before it does it.
// Site Nine: the Ram. It charges in a straight line. Get it to run into a pillar and it can't move for a moment.
// Stay far away for long, and it tears a piece out of the floor and throws it.

SETTINGS.zombies.ram={ hp:1800, speed:2.7, damage:34, breaks:0, size:2.05, boss:true, name:"The Ram" };
const RAM={ grab:1.3, rockFrom:6.5, rockFly:.85, rockLand:1.9, rockDamage:18, aim:1.35, charge:15.5, wide:1.35, longest:27, stunPillar:3.4, stunWall:1.7, rest:1.0, slamUp:1.0, slamReach:3.7, slamDamage:26, between:3.2, weak:2 };

const bossNow=()=>game.zombies.find(z=>z.boss);
const bossTakes=z=>BOSSES[z.kind].takes(z);
const BOSSES={ram:{ does:updateRam, takes:z=>z.does==="stunned"?RAM.weak:z.does==="sleep"||z.does==="roar"?.25:1, hint:z=>z.does==="stunned"?"Hit it now":teach(z,{aim:"It runs where its lamp points",slam:"Get away from it",grab:"It will throw that. Keep moving"}) }};      // howler.js adds its own
function bossDo(z,does,seconds) { z.does=does; z.t=seconds; z.whole=seconds; (z.seen||={})[does]=(z.seen[does]||0)+1; }
// A word about a move, the first two times you see it. After that you know how it looks and sounds.
const teach=(z,words)=>z.seen?.[z.does]<=2 && words[z.does] || "";

// What every boss does: sleep until you come in, wake, then its own fight.
function updateBoss(z,dt) {
  const b=bunkerAt(z.x), hero=game.hero;
  if (!b || z.hp<=0) return;
  const s=bunkerState(b.key), [hi,hj]=cellIn(b,hero.x,hero.z), inRoom=hj<b.arena && hi>=0 && hero.resting<=0;
  const dx=hero.x-z.x, dz=hero.z-z.z, far=Math.hypot(dx,dz)||1;
  z.flinch=Math.max(0,(z.flinch||0)-dt); z.stun=0;
  z.t-=dt;
  z.next=(z.next??2)-dt;
  const turn=quick=>{ const off=Math.atan2(Math.sin(Math.atan2(dx,dz)-z.angle),Math.cos(Math.atan2(dx,dz)-z.angle)); z.angle+=Math.max(-quick*dt,Math.min(quick*dt,off)); };
  if (z.does==="sleep") {                // the door falls shut behind you
    if (inRoom && hj<b.arena-1) { s.boss="awake"; bossDo(z,"roar",2.1); happened("roar",z.x,z.z,"wake"); }
    return;
  }
  if (z.does==="roar") { turn(3); if (z.t<=0) { z.next=BOSSES[z.kind].first||.6; bossDo(z,"walk",0); } return; }
  if (z.rock) rockFlies(z,dt,b);
  BOSSES[z.kind].does(z,dt,{b,s,hero,dx,dz,far,turn,inRoom,angry:z.hp<z.maxHp*.5});
}
// A piece of the floor on its way. It falls where you stood when it was thrown, or on whatever is in between.
function rockFlies(z,dt,b) {
  const r=z.rock, hero=game.hero;
  r.t+=dt;
  const u=Math.min(1,r.t/RAM.rockFly), x=r.fromX+(r.toX-r.fromX)*u, nz=r.fromZ+(r.toZ-r.fromZ)*u, wall=u>.08 && bunkerWall(b,x,nz,.35);
  if (!wall) { r.x=x; r.z=nz; }
  if (u<1 && !wall) return;
  happened("rockfall",r.x,r.z);
  if (hero.resting<=0 && Math.hypot(hero.x-r.x,hero.z-r.z)<RAM.rockLand && clearLine(b,r.x,r.z,hero.x,hero.z,.1)) bossHits(z,RAM.rockDamage,1.6);
  for (const c of game.crew) if (Math.hypot(c.x-r.x,c.z-r.z)<RAM.rockLand) hurtCrew(c,RAM.rockDamage);
  delete z.rock;
}
function bossCalls(z,b,each) {           // more of them climb out of the air shafts
  for (const [x,zz] of b.spots.v||[]) for (let i=0;i<each;i++) addZombie(i?"runner":"walker",x+i*.8,zz+.8,{roam:true,place:"under",originX:x,originZ:zz,idle:0,rising:.9,heard:60});
}
function updateRam(z,dt,{b,hero,dx,dz,far,turn,inRoom,angry}) {
  const spec=SETTINGS.zombies.ram;
  if (z.does==="rest" || z.does==="stunned") { if (z.t<=0) bossDo(z,"walk",0); return; }
  if (z.does==="slam") {                 // arms up, then down
    if (z.t>0) { if (z.t>.35) turn(2.4); return; }
    happened("slam",z.x,z.z);
    if (Math.hypot(hero.x-z.x,hero.z-z.z)<RAM.slamReach && hero.resting<=0) bossHits(z,RAM.slamDamage,3.2);
    for (const c of game.crew) if (Math.hypot(c.x-z.x,c.z-z.z)<RAM.slamReach) hurtCrew(c,RAM.slamDamage);
    return bossDo(z,"rest",RAM.rest);
  }
  if (z.does==="grab") {                 // both hands in the floor, then up over its head
    if (z.t>z.whole*.3) turn(2.6);
    if (z.t>0) return;
    z.rock={ fromX:z.x+Math.sin(z.angle)*1.1, fromZ:z.z+Math.cos(z.angle)*1.1, toX:hero.x, toZ:hero.z, x:z.x, z:z.z, t:0 };
    happened("hurl",z.x,z.z);
    return bossDo(z,"rest",RAM.rest*.8);
  }
  if (z.does==="aim") {                  // its lamp follows you, then stays where it is: that is the way it will run
    if (z.t>z.whole*.36) z.angle=Math.atan2(dx,dz);
    if (z.t<=0) { z.ran=0; z.struck=false; bossDo(z,"charge",3); happened("charge",z.x,z.z); }
    return;
  }
  if (z.does==="charge") {
    const step=RAM.charge*(angry?1.12:1)*dt, sx=Math.sin(z.angle), sz=Math.cos(z.angle);
    const x=z.x+sx*step, nz=z.z+sz*step, wall=bunkerWall(b,x,nz,1.05);
    if (wall) {
      happened("crash",z.x+sx*1.3,z.z+sz*1.3,wall);
      if (wall==="p") crackPillar(b,x,nz);
      z.chain=0;
      return bossDo(z,"stunned",wall==="p"?RAM.stunPillar:RAM.stunWall);
    }
    z.x=x; z.z=nz; z.ran+=step;
    if (!z.struck && hero.resting<=0 && Math.hypot(hero.x-x,hero.z-nz)<RAM.wide+.35) { z.struck=true; bossHits(z,spec.damage,4.5); }
    for (const c of game.crew) if (Math.hypot(c.x-x,c.z-nz)<RAM.wide) hurtCrew(c,spec.damage*dt*8);
    for (const q of game.zombies) if (q!==z && Math.hypot(q.x-x,q.z-nz)<RAM.wide+.2) { q.hp=0; hurtZombie(q,0); }
    if (z.ran>RAM.longest || z.t<=0) {
      if (angry && !z.chain) { z.chain=1; return bossDo(z,"aim",RAM.aim*.7); }
      z.chain=0; bossDo(z,"rest",RAM.rest);
    }
    return;
  }
  // Walking: after you, until it's close enough to hit or far enough to run.
  if (!inRoom) return;
  if (angry && !z.called) {              // half beaten: it calls for help, once
    z.called=true;
    happened("roar",z.x,z.z,"call");
    bossCalls(z,b,2);
    return bossDo(z,"roar",1.5);
  }
  if (far<3 && z.next<1.8) {
    z.slams=(z.slams||0)+1;
    if (z.slams>2 && clearLine(b,z.x,z.z,hero.x,hero.z,.3)) {      // stay under its fists for long, and it runs you over
      z.slams=0; z.next=RAM.between*.7;
      happened("snort",z.x,z.z);
      return bossDo(z,"aim",RAM.aim*(angry?.85:1));
    }
    z.next=RAM.between*.7;
    return bossDo(z,"slam",RAM.slamUp*(angry?.88:1));
  }
  if (far>4.2 && z.next<=0 && clearLine(b,z.x,z.z,hero.x,hero.z,.3)) { 
    z.next=RAM.between*(angry?.7:1); z.turns=(z.turns||0)+1; z.slams=0;
    if (far>RAM.rockFrom && z.turns%3===2) { happened("ripup",z.x,z.z); return bossDo(z,"grab",RAM.grab*(angry?.85:1)); }
    happened("snort",z.x,z.z);
    return bossDo(z,"aim",RAM.aim*(angry?.85:1));
  }
  turn(4);
  if (far>1.9) stepUnder(b,z,hero,spec.speed*(angry?1.25:1)*dt,.95);
}
function bossHits(z,damage,push) {
  const hero=game.hero, b=bunkerNow(), dx=hero.x-z.x, dz=hero.z-z.z, far=Math.hypot(dx,dz)||1;
  hurtHero(damage*game.rules.enemies,z?.kind);
  if (hero.resting>0 || !b) return;
  for (let i=0;i<8;i++) {                // thrown back, but never into a wall
    const x=hero.x+dx/far*push/8, nz=hero.z+dz/far*push/8;
    if (bunkerWall(b,x,nz,.5)) break;
    hero.x=x; hero.z=nz;
  }
}
// A pillar holds two hits.
function crackPillar(b,x,z) {
  const s=bunkerState(b.key);
  const hit=b.spots.p.map(([px,pz,i,j])=>[Math.hypot(px-x,pz-z),i+","+j,px,pz]).sort((a,c)=>a[0]-c[0])[0];
  if (!hit || hit[0]>3) return;
  const key=hit[1];
  s.cracks||={};
  s.cracks[key]=(s.cracks[key]||0)+1;
  if (s.cracks[key]<2) return;
  (s.broken||=[]).push(key);
  happened("pillar",hit[2],hit[3]);
}
function bossBeaten(z) {
  const b=bunkerAt(z.x), s=bunkerState(b.key);
  s.boss="dead"; s.at=[z.x,z.z];
  for (const q of game.zombies) if (q!==z && isUnder(q.x) && q.spot===undefined) q.hp=0;
  happened("bossdown",z.x,z.z,z);
}
