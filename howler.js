// Site Four: the Howler. It was a radio operator once. Its shout goes through anything but concrete, so
// stand behind a pillar when it comes. Four loudspeakers feed it, and as long as they hum it hardly feels a blow.

SETTINGS.zombies.howler={ hp:1500, speed:3.2, damage:15, breaks:0, size:1.62, boss:true, name:"The Howler" };
const HOWL={ warn:1.9, reach:18, damage:20, between:6.8, freeBetween:9, swipe:.72, swipeReach:3.1, swipeArc:1.15,
  leap:1.15, fly:.34, land:2.6, landDamage:20, leapBetween:5, rest:1.05, choke:120, choked:3.2, freed:3.6, fed:.12, open:1.35, weak:2, most:5 };
const ECHO={ every:13, reach:8.5, least:2, stun:2.8 };                  // the same thing, in a companion

const speakersLeft=b=>b.spots.S.filter(([,,i,j])=>!cutAt(bunkerState(b.key),i,j)).length;
BOSSES.howler={
  does:updateHowler, first:3.4,
  takes:z=>z.does==="stunned"?HOWL.weak:z.does==="sleep"||z.does==="roar"?.1:speakersLeft(bunkerAt(z.x))?HOWL.fed:z.does==="rest"?HOWL.open:1,
  hint:z=>{ const n=speakersLeft(bunkerAt(z.x)); return z.does==="shout"?"Get behind a pillar":teach(z,{leap:"It is about to jump",swipe:"Step back"})||(n?`Cut the loudspeakers · ${n} left`:z.does==="stunned"?"Hit it now":""); },
};
// Out of its reach, or something solid in between.
const safeFrom=(b,z,who)=>Math.hypot(who.x-z.x,who.z-z.z)>HOWL.reach || !clearLine(b,z.x,z.z,who.x,who.z,.1);

function cutSpeaker(b,{i,j,x,z}) {
  const s=bunkerState(b.key), boss=bossNow();
  if (s.boss!=="awake" || cutAt(s,i,j)) return;
  (s.cut||=[]).push(i+","+j);
  happened("speaker",x,z,speakersLeft(b));
  if (!boss) return;
  if (!speakersLeft(b)) { boss.next=2.5; boss.leapNext=1.5; bossDo(boss,"stunned",HOWL.freed); return happened("roar",boss.x,boss.z,"freed"); }
  bossCallsFew(boss,b);
  if (boss.does!=="shout") boss.next=Math.min(boss.next,1.2);           // it noticed
}
function bossCallsFew(z,b) {
  const room=HOWL.most-game.zombies.filter(q=>q.place==="under" && q.spot===undefined && !q.boss).length;
  if (room>=2) bossCalls(z,b,1);
}
function updateHowler(z,dt,{b,s,hero,dx,dz,far,turn,inRoom,angry}) {
  const fed=speakersLeft(b)>0, spec=SETTINGS.zombies.howler;
  z.leapNext=(z.leapNext??2)-dt; z.swipeNext=(z.swipeNext??0)-dt;
  if (z.does==="rest" || z.does==="stunned") { if (z.t<=0) bossDo(z,"walk",0); return; }
  if (z.does==="shout") {                // it breathes in: dust and paper are drawn toward it from as far as the shout will reach
    turn(2);
    if (!fed && z.mark-z.hp>HOWL.choke) { happened("choked",z.x,z.z); z.next=HOWL.freeBetween; return bossDo(z,"stunned",HOWL.choked); }
    if (z.t>0) return;
    happened("howl",z.x,z.z,HOWL.reach);
    if (inRoom && !safeFrom(b,z,hero)) bossHits(z,HOWL.damage,4);
    for (const c of game.crew) if (isUnder(c.x) && !safeFrom(b,z,c)) hurtCrew(c,HOWL.damage*.7);
    z.shouts=(z.shouts||0)+1;
    if (fed && z.shouts%2===0) bossCallsFew(z,b);
    if (!fed && angry && !z.twice) { z.twice=true; z.mark=z.hp; return bossDo(z,"shout",HOWL.warn*.62); }
    z.twice=false;
    return bossDo(z,"rest",HOWL.rest);
  }
  if (z.does==="swipe") {
    if (z.t>.25) turn(3);
    if (z.t>0) return;
    happened("swipe",z.x,z.z);
    const reached=who=>Math.hypot(who.x-z.x,who.z-z.z)<HOWL.swipeReach && angleBetween(Math.atan2(who.x-z.x,who.z-z.z),z.angle)<HOWL.swipeArc;
    if (hero.resting<=0 && reached(hero)) bossHits(z,spec.damage,2.2);
    for (const c of game.crew) if (reached(c)) hurtCrew(c,spec.damage);
    z.swipeNext=1;
    return bossDo(z,"rest",.45);
  }
  if (z.does==="leap") {                 // it crouches and looks at the spot where you were
    if (z.t>z.whole*.45) { z.toX=hero.x; z.toZ=hero.z; turn(9); }
    if (z.t<=0) { z.fromX=z.x; z.fromZ=z.z; bossDo(z,"fly",HOWL.fly); happened("leap",z.x,z.z); }
    return;
  }
  if (z.does==="fly") {
    const u=1-Math.max(0,z.t)/z.whole, x=z.fromX+(z.toX-z.fromX)*u, nz=z.fromZ+(z.toZ-z.fromZ)*u;
    const wall=bunkerWall(b,x,nz,.7);
    if (!wall) { z.x=x; z.z=nz; }
    if (z.t>0 && !wall) return;
    happened("slam",z.x,z.z);
    if (hero.resting<=0 && Math.hypot(hero.x-z.x,hero.z-z.z)<HOWL.land) bossHits(z,HOWL.landDamage,3);
    for (const c of game.crew) if (Math.hypot(c.x-z.x,c.z-z.z)<HOWL.land) hurtCrew(c,HOWL.landDamage);
    z.leapNext=HOWL.leapBetween*(angry?.75:1);
    return bossDo(z,"rest",HOWL.rest);
  }
  if (!inRoom) return;
  const shout=()=>{ z.next=fed?HOWL.between:HOWL.freeBetween*(angry?.75:1); z.mark=z.hp; happened("inhale",z.x,z.z); bossDo(z,"shout",HOWL.warn*(fed?1:.85)); };
  if (fed) {                             // still tied to its cables: it stays where it is
    turn(1.6);
    if (z.next<=0) return shout();
    if (far<HOWL.swipeReach-.3 && z.swipeNext<=0) bossDo(z,"swipe",HOWL.swipe);
    return;
  }
  if (z.next<=0) return shout();
  if (far<HOWL.swipeReach-.5 && z.swipeNext<=0) return bossDo(z,"swipe",HOWL.swipe*(angry?.85:1));
  if (far>4.5 && far<15 && z.leapNext<=0 && clearLine(b,z.x,z.z,hero.x,hero.z,.6)) return bossDo(z,"leap",HOWL.leap*(angry?.85:1));
  turn(5);
  if (far>1.7) stepUnder(b,z,hero,spec.speed*(angry?1.2:1)*dt,.7);
}

// ---------- The Howler's power ----------

// A companion with it shouts when several are close: everybody stands still for a moment.
function echoReady(c,dt) {
  if (!c.modules.includes("howl")) return false;
  c.breath=(c.breath||0)-dt;
  c.echo=Math.max(0,(c.echo||0)-dt);
  if (c.breath>0) return false;
  const near=game.zombies.filter(z=>z.hp>0 && z.rising<=0 && z.does!=="sleep" && gap(z,c)<ECHO.reach && sameRoom(c,z));
  if (near.length<ECHO.least) return false;
  c.breath=ECHO.every; c.echo=.7;
  for (const foe of near) if (!SETTINGS.zombies[foe.kind].boss) { foe.stun=Math.max(foe.stun||0,ECHO.stun); foe.flinch=.16; }
  c.xp++;
  happened("howl",c.x,c.z,ECHO.reach);
  return true;
}

// ---------- Guards ----------

// Soldiers who never left. Their vest and helmet stop half of every light blow; heavy ones and bolts go through.
SETTINGS.zombies.guard={ hp:85, speed:1.9, damage:15, breaks:9, size:1.04, armor:.5 };
const HEAVY=45;
const throughArmor=(foe,damage)=>{ const armor=SETTINGS.zombies[foe.kind]?.armor; return armor && damage<HEAVY?damage*armor:damage; };
