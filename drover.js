// The Drover: whoever leads the big hordes later on. It comes with the fifth of them, and with every third after that.
// It stays behind the others and rings them on with a bell on a pole. Up close it sweeps with the pole, or brings the
// bell down. What it is about to do you read from how it stands and what you hear. Nothing here draws: droverlook.js.
//
// It walks like the rest of the horde (rules.js). Here is only what it does besides.

SETTINGS.zombies.drover={ hp:1400, speed:1.75, damage:26, breaks:30, size:1.55, boss:true, leads:true, name:"The Drover" };
const DROVER={ first:5, every:3, shield:520, leaks:.12, front:1.15, ring:2.1, between:13, hurry:5, haste:1.5, hears:48, behind:21, until:.45, patience:14, march:2,
  sweep:.95, sweepReach:3.7, sweepArc:1.2, slam:1.25, slamReach:4.3, slamDamage:32, slamPieces:150, rush:2.1, rushWind:.75, rushPace:7.4, rushDamage:24, rest:1.4, stunned:3.4, weak:1.6, pause:1.5, echoEvery:60 };

const droverComes=(day,every=hordeEvery())=>{ const wave=Math.round(day/every); return wave>=DROVER.first && (wave-DROVER.first)%DROVER.every===0; };
const droverNow=()=>game.zombies.find(z=>z.kind==="drover" && z.hp>0);
function droverDo(z,does,seconds=0) { z.does=does; z.t=seconds; z.whole=seconds; (z.seen||={})[does]=(z.seen[does]||0)+1; }
const DROVER_HINTS={ ring:"It rings them on. Its shield is down", sweep:"Step back from its pole", slam:"Get away from the bell", rush:"It comes with its shield. Step aside", rest:"Hit it now", stunned:"Its shield is gone. Hit it now" };
const droverHint=z=>z.does==="stunned" || z.seen?.[z.does]<=2?DROVER_HINTS[z.does]||"":z.shield>0?"Its shield stops what comes from the front":"";

// One of them, early in the horde: the last in the list comes first.
function sendDrover(list) { if (hordeDay() && droverComes(game.day)) list.splice(Math.floor(list.length*.85),0,"drover"); return list; }

// True while it is busy with something else than walking.
function droverActs(z,dt) {
  const hero=game.hero, dx=hero.x-z.x, dz=hero.z-z.z, far=Math.hypot(dx,dz)||1, can=!hero.dead && hero.resting<=0 && !levelOf(hero.x) && !hero.tower;
  const turn=(to,quick)=>{ const off=Math.atan2(Math.sin(to-z.angle),Math.cos(to-z.angle)); z.angle+=Math.max(-quick*dt,Math.min(quick*dt,off)); };
  if (!z.does) { Object.assign(z,{ does:"walk", t:0, next:1, bell:4, shield:DROVER.shield*game.rules.enemies }); happened("drover",z.x,z.z); }
  z.stun=z.down=0; if (z.strike?.target==="hero") z.strike=null;
  z.t-=dt; z.next-=dt; z.bell-=dt; if (z.stung>0) z.stung-=dt;
  if (z.does==="rest" || z.does==="stunned") { if (z.t<=0) droverDo(z,"walk"); return true; }
  if (z.does==="ring") {
    if (!z.rang && z.t<z.whole*.45) { z.rang=true; ringOn(z); }
    if (z.t<=0) { z.rang=false; droverDo(z,"walk"); }
    return true;
  }
  if (z.does==="sweep") {                // a wide blow from its right to its left
    if (z.t>z.whole*.4) turn(Math.atan2(dx,dz),2.6);
    if (z.t>0) return true;
    happened("droversweep",z.x,z.z);
    const reached=who=>{ const a=who.x-z.x, b=who.z-z.z; return Math.hypot(a,b)<DROVER.sweepReach && Math.abs(Math.atan2(Math.sin(Math.atan2(a,b)-z.angle),Math.cos(Math.atan2(a,b)-z.angle)))<DROVER.sweepArc; };
    if (can && reached(hero)) droverHits(z,SETTINGS.zombies.drover.damage,2);
    for (const c of game.crew) if (!c.away && !isUnder(c.x) && reached(c)) hurtCrew(c,SETTINGS.zombies.drover.damage);
    droverDo(z,"rest",DROVER.rest*.7); return true;
  }
  if (z.does==="slam") {
    if (z.t>z.whole*.5) turn(Math.atan2(dx,dz),1.8);
    if (z.t>0) return true;
    happened("droverslam",z.x,z.z);
    if (can && Math.hypot(hero.x-z.x,hero.z-z.z)<DROVER.slamReach) droverHits(z,DROVER.slamDamage,2.8);
    for (const c of game.crew) if (!c.away && !isUnder(c.x) && Math.hypot(c.x-z.x,c.z-z.z)<DROVER.slamReach) hurtCrew(c,DROVER.slamDamage);
    for (const p of [...game.pieces.values(),...game.edges.values()]) if (!levelOf(p.x) && Math.hypot(p.x-z.x,p.z-z.z)<DROVER.slamReach) hurtPiece(p,DROVER.slamPieces*game.rules.enemies);
    droverDo(z,"rest",DROVER.rest); return true;
  }
  if (z.does==="rush") {                 // behind its shield, straight at you. It can't turn much on the way
    const gone=z.whole-z.t;
    if (gone<DROVER.rushWind) { turn(Math.atan2(dx,dz),4); return true; }
    if (!z.ran) { z.ran=true; happened("droverrush",z.x,z.z); }
    turn(Math.atan2(dx,dz),.5);
    const sx=Math.sin(z.angle), sz=Math.cos(z.angle), step=DROVER.rushPace*dt, x=z.x+sx*step, nz=z.z+sz*step;
    const wall=walkBlocked(x+sx*.5,nz+sz*.5,.6);
    if (!wall) { z.x=x; z.z=nz; }
    for (const c of game.crew) if (!c.away && !isUnder(c.x) && !z.met?.includes(c.id) && Math.hypot(c.x-z.x,c.z-z.z)<1.7) { (z.met||=[]).push(c.id); hurtCrew(c,DROVER.rushDamage); }
    const met=can && Math.hypot(hero.x-z.x,hero.z-z.z)<1.75;
    if (met) droverHits(z,DROVER.rushDamage,2.4);
    if (wall) for (const p of [...game.pieces.values(),...game.edges.values()]) if (!levelOf(p.x) && Math.hypot(p.x-x-sx*.8,p.z-nz-sz*.8)<1.9) hurtPiece(p,DROVER.slamPieces*game.rules.enemies);
    if (met || wall || z.t<=0) { if (met || wall) happened("rushhit",z.x+sx,z.z+sz); z.ran=false; z.met=null; droverDo(z,"rest",DROVER.rest*(wall?1.5:1)); }
    return true;
  }
  const angry=z.hp<z.maxHp*.5;
  // Whoever shoots at it from afar, or stands within reach of a run, gets its shield.
  if (can && z.shield>0 && far>4.2 && far<(z.stung>0?15:8) && z.next<=0) { z.next=DROVER.pause*(z.stung>0?1.6:3); z.stung=0; happened("droverrushes",z.x,z.z); droverDo(z,"rush",DROVER.rush); return true; }
  if (can && far<3.3 && z.next<=0) {     // up close: first the sweep, then the bell, in turn
    z.next=DROVER.pause*(angry?.7:1); z.turns=(z.turns||0)+1;
    const slam=z.turns%2===0;
    happened(slam?"droverlift":"droverswing",z.x,z.z);
    droverDo(z,slam?"slam":"sweep",(slam?DROVER.slam:DROVER.sweep)*(angry?.85:1)); return true;
  }
  const herd=game.zombies.reduce((n,q)=>n+(!q.roam && q!==z && q.hp>0?1:0),0)+game.toSpawn.length;
  if (z.bell<=0 && herd>3 && !(can && far<5)) { z.bell=DROVER.between*(angry?.7:1); droverDo(z,"ring",DROVER.ring); return true; }
  // As long as there are enough of them it lets the others go first, for a while. Whoever comes close gets its attention.
  z.most=Math.max(z.most||0,herd);
  const home=baseSpot();
  if ((z.waited||0)<DROVER.patience && herd>z.most*DROVER.until && herd>5 && Math.hypot(home.x-z.x,home.z-z.z)<DROVER.behind && !(can && far<9)) { z.waited=(z.waited||0)+dt; turn(Math.atan2(home.x-z.x,home.z-z.z),2); return true; }
  return false;
}
// The bell: everybody who hears it forgets what held them and runs.
function ringOn(z) {
  for (const q of game.zombies) if (q!==z && !q.roam && q.hp>0 && !levelOf(q.x) && Math.hypot(q.x-z.x,q.z-z.z)<DROVER.hears) { q.driven=DROVER.hurry; q.held=Math.min(q.held||0,.2); q.stun=0; }
  happened("droverbell",z.x,z.z);
}
// It marches until it is near, and then takes its time.
const drivenPace=q=>q.kind==="drover"?(Math.hypot(q.x-baseSpot().x,q.z-baseSpot().z)>DROVER.behind+3?DROVER.march:1):q.driven>0?DROVER.haste:1;
function droverHits(z,damage,push) {
  const hero=game.hero, dx=hero.x-z.x, dz=hero.z-z.z, far=Math.hypot(dx,dz)||1;
  hurtHero(damage*game.rules.enemies,"drover");
  for (let i=0;i<8;i++) {                // thrown back, but never into a wall
    const x=hero.x+dx/far*push/8, nz=hero.z+dz/far*push/8;
    if (walkBlocked(x,nz,.5)) break;
    hero.x=x; hero.z=nz;
  }
}
// Its shield is made of road signs. It stops blows and shots from the front, until it breaks.
const shieldUp=z=>z.shield>0 && !["ring","rest","stunned"].includes(z.does);
function droverTakes(z,amount) {
  if (Math.hypot(game.hero.x-z.x,game.hero.z-z.z)>4) z.stung=4;
  if (z.does==="stunned" || z.does==="rest") return amount*(z.does==="stunned"?DROVER.weak:1.25);
  const blow=z.blow, from=blow?Math.atan2(-blow.dx,-blow.dz):null;
  z.blow=null;
  if (!shieldUp(z) || from===null || Math.abs(Math.atan2(Math.sin(from-z.angle),Math.cos(from-z.angle)))>DROVER.front) return amount;
  z.shield-=amount;
  happened("shieldhit",z.x+Math.sin(z.angle)*.9,z.z+Math.cos(z.angle)*.9);
  if (z.shield<=0) { happened("shieldbreak",z.x,z.z); z.rang=false; droverDo(z,"stunned",DROVER.stunned); }
  return amount*DROVER.leaks;
}
function droverBeaten(z) {
  if (z.beaten) return;
  z.beaten=true;
  game.stats.drovers=(game.stats.drovers||0)+1;
  for (const q of game.zombies) if (!q.roam && q!==z) { q.driven=0; if (q.hp>0 && !levelOf(q.x)) q.stun=Math.max(q.stun||0,2.5); }      // without the bell they stand there for a moment
  dropAt(z.x,z.z,[newStack("steel",6),newStack("gears",3),newStack("papers",2)]);
  happened("droverdown",z.x,z.z,z);
  if (!found("bell")) takeFind("bell");
}

// ---------- Its bell, in your yard ----------

FINDS.bell={ name:"The Drover's bell", about:"They followed it wherever it went. Yours might listen to it too.", x:9999, z:0, where:"The horde", when:()=>!!game.stats.drovers, quiet:true };
TECHS.Bell={ name:"The Drover's bell", branch:"Zombie research", about:"A bell for your yard. Ring it, and your companions hurry and hit harder for a while.", find:"bell", needs:["Command"], cost:{steel:8,gears:2,circuit:2,papers:2} };
SETTINGS.pieces.yardBell={ name:"Yard bell", cat:"Defense", tech:"Bell", about:"Ring it: for 25 seconds every companion within 45 metres is faster and hits harder, and the infected close by lose their way for a moment. Then it needs a minute and a half.", cost:{plank:10,steel:4,rope:3,bolts:6}, tools:["wrench"], hp:260, solid:true, station:true };
const RALLY={ long:25, reach:45, pace:1.4, hits:1.6, again:90, dazes:13, dazed:2.5 };
const rallied=c=>c.rally>0;
function ringYard(piece) {
  if (piece.hush>0) return Math.ceil(piece.hush);
  piece.hush=RALLY.again;
  let n=0;
  for (const c of game.crew) if (!c.away && c.condition>0 && Math.hypot(flatX(c.x)-piece.x,c.z-piece.z)<RALLY.reach) { c.rally=RALLY.long; n++; }
  for (const q of game.zombies) if (q.hp>0 && !levelOf(q.x) && !SETTINGS.zombies[q.kind].boss && Math.hypot(q.x-piece.x,q.z-piece.z)<RALLY.dazes) q.stun=Math.max(q.stun||0,RALLY.dazed);
  happened("yardbell",piece.x,piece.z,n);
  return 0;
}
