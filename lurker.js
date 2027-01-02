// Site Thirty: the Lurker. They built night lenses into its eyes. It sees everything in the dark, and it can't bear light.
// Four floodlights stand around its hall. Turn one on and let it come to you through the beam: then it stands there blind.
// In the dark your blows hardly find it. It climbs along the ceiling, and it knows how to put a light out.

SETTINGS.zombies.lurker={ hp:1750, speed:4.3, damage:19, breaks:0, size:1.5, boss:true, name:"The Lurker" };
const LURK={ rake:.66, again:.4, rakeReach:2.8, rakeArc:1.15, crouch:.95, dash:17, dashLong:14, dashWide:1.25, dashDamage:28, climb:.75, above:2.8, crawl:5.3, drop:.55, land:2.3, landDamage:30,
  rest:1, dazed:3.1, least:1.7, used:4.5, smash:.8, between:2.5, dark:.3, seen:.65, weak:2, screamAt:.5, most:5, wise:.3 };
const FLOOD={ on:10, cool:16, out:4.6, wide:4.3 };                       // how long one burns and cools, and where its light falls: how far in front, how wide
const PROWL={ first:3, quick:1.2, sees:1.5 };                            // the same thing, in a companion

// ---------- The floodlights ----------

const floodsOf=b=>b.floods||=(b.spots.F||[]).map(([x,z,i,j])=>{ const [bx,bz]=b.spots.b[0], far=Math.hypot(bx-x,bz-z); return {key:i+","+j,x,z,turn:Math.atan2(bx-x,bz-z),lx:x+(bx-x)/far*FLOOD.out,lz:z+(bz-z)/far*FLOOD.out}; });
const breakersLeft=b=>(b.spots.x||[]).filter(([,,i,j])=>!bunkerState(b.key).on?.includes(i+","+j)).length;
const floodNow=(z,f)=>z?.lamps?.[f.key]||0;                              // above 0: burns for so long. Below 0: too hot for so long
const floodBurns=(b,f)=>bunkerState(b.key).boss==="dead" || floodNow(bossNow(),f)>0;
const lightOn=(b,z,x,zz)=>floodsOf(b).find(f=>floodNow(z,f)>0 && Math.hypot(x-f.lx,zz-f.lz)<FLOOD.wide);
function useFlood(b,key) {
  const z=bossNow(), f=floodsOf(b).find(q=>q.key===key), now=floodNow(z,f);
  if (!z || now>0) return "";
  if (now<0) return "floodhot";
  (z.lamps||={})[key]=FLOOD.on;
  happened("flood",f.x,f.z,key);
  return "";
}
function floodOut(z,f,broken) { if (floodNow(z,f)<=0) return; z.lamps[f.key]=-FLOOD.cool; happened("floodout",f.x,f.z,broken?"broken":"hot"); }
function tickFloods(b,z,dt) {
  for (const f of floodsOf(b)) {
    const now=floodNow(z,f);
    if (now>0) { z.lamps[f.key]=now-dt; if (now<=dt) { z.lamps[f.key]=.01; floodOut(z,f,false); } }
    else if (now<0) z.lamps[f.key]=Math.min(0,now+dt);
  }
}

// ---------- The fight ----------

// Your own lamp helps a little: you see where you hit.
function lampOnIt(z) {
  const h=game.hero, lamp=ITEMS[game.gear.extra?.key]?.light || gunOf(held())?.light;
  return !!lamp && Math.hypot(z.x-h.x,z.z-h.z)<12 && angleBetween(Math.atan2(z.x-h.x,z.z-h.z),h.angle)<.5;
}
BOSSES.lurker={
  does:updateLurker, first:2.6,
  takes:z=>z.does==="stunned"?LURK.weak:z.does==="sleep"||z.does==="roar"?.1:z.does==="above"||z.does==="drop"?0:lightOn(bunkerAt(z.x),z,z.x,z.z)?1:lampOnIt(z)?LURK.seen:LURK.dark,
  hint:z=>{ const b=bunkerAt(z.x), lit=floodsOf(b).some(f=>floodNow(z,f)>0);
    return z.does==="stunned"?"It's blind. Hit it now":teach(z,{above:"It is on the ceiling. Keep moving, or stand in the light",crouch:"It runs straight at you. Step aside",smash:"It wants the light out"})||(lit?"Let it come to you through the light":"Turn on a floodlight"); },
};
// Out of reach of every wall and tank, as close to a spot as it goes.
function landingSpot(b,x,z,wide=.75) {
  if (!bunkerWall(b,x,z,wide)) return [x,z];
  for (let far=.4;far<5;far+=.4) for (let k=0;k<12;k++) { const a=k*.5236, px=x+Math.sin(a)*far, pz=z+Math.cos(a)*far; if (cellIn(b,px,pz)[1]<b.arena && !bunkerWall(b,px,pz,wide)) return [px,pz]; }
  return [...b.spots.b[0]];
}
const lurkHits=(z,reached,damage,push)=>{ const hero=game.hero; if (hero.resting<=0 && reached(hero)) bossHits(z,damage,push); for (const c of game.crew) if (isUnder(c.x) && reached(c)) hurtCrew(c,damage); };
function updateLurker(z,dt,{b,hero,far,turn,inRoom,angry}) {
  const spec=SETTINGS.zombies.lurker, quick=angry?1.18:1;
  tickFloods(b,z,dt);
  z.used=Math.max(0,(z.used||0)-dt); z.rakeNext=(z.rakeNext??0)-dt;
  const high=z.does==="climb" || z.does==="above" || z.does==="drop", beam=high || z.does==="stunned" || z.used>0?null:lightOn(b,z,z.x,z.z);
  if (beam) {                            // the lenses burn out for a moment
    z.beam=beam.key; z.run=0;
    happened("dazzled",z.x,z.z);
    z.burns=(z.burns||0)+1;               // each time it gets used to it a little
    return bossDo(z,"stunned",Math.max(LURK.least,LURK.dazed-.25*(z.burns-1)));
  }
  if (z.does==="stunned") {
    if (z.t>0) return;
    z.used=LURK.used;
    const f=floodsOf(b).find(q=>q.key===z.beam && floodNow(z,q)>0);
    z.goal=f?.key;
    if (far<LURK.rakeReach) { z.run=0; return bossDo(z,"rake",LURK.again*1.2); }       // whoever still stands there gets its claws
    return bossDo(z,f?"hunt":"walk",f?5:0);
  }
  if (z.does==="rest") { if (z.t<=0) bossDo(z,"walk",0); return; }
  if (z.does==="hunt") {                 // straight to the lamp that hurt it
    const f=floodsOf(b).find(q=>q.key===z.goal);
    if (!f || floodNow(z,f)<=0 || z.t<=0) return bossDo(z,"walk",0);
    if (Math.hypot(f.x-z.x,f.z-z.z)<2.5) { z.angle=Math.atan2(f.x-z.x,f.z-z.z); return bossDo(z,"smash",LURK.smash); }
    z.angle=Math.atan2(f.x-z.x,f.z-z.z);
    const ring=Math.hypot(f.lx-z.x,f.lz-z.z), side=Math.sign((f.lx-z.x)*(f.z-z.z)-(f.lz-z.z)*(f.x-z.x))||1;
    // Along the edge of the light, and not through it.
    const to=!z.used && ring<FLOOD.wide+1.6 && Math.hypot(f.x-z.x,f.z-z.z)>3?{x:z.x+(f.x-z.x)*.2+(z.x-f.lx)/ring*(ring<FLOOD.wide+.8?2:.3)+(f.lz-z.z)/ring*side*2,z:z.z+(f.z-z.z)*.2+(z.z-f.lz)/ring*(ring<FLOOD.wide+.8?2:.3)-(f.lx-z.x)/ring*side*2}:f;
    const [gx,gz]=landingSpot(b,to.x,to.z,.7);
    stepUnder(b,z,to===f?f:{x:gx,z:gz},spec.speed*1.5*quick*dt,.7);
    return;
  }
  if (z.does==="smash") {
    if (z.t>0) return;
    const f=floodsOf(b).find(q=>q.key===z.goal);
    if (f) floodOut(z,f,true);
    lurkHits(z,who=>Math.hypot(who.x-z.x,who.z-z.z)<2.2,spec.damage,2);
    return bossDo(z,"rest",LURK.rest*.6);
  }
  if (z.does==="rake") {                 // left, right, and once more when it's angry
    if (z.t>.24) turn(4);
    if (z.t>0) return;
    happened("swipe",z.x,z.z);
    lurkHits(z,who=>Math.hypot(who.x-z.x,who.z-z.z)<LURK.rakeReach && angleBetween(Math.atan2(who.x-z.x,who.z-z.z),z.angle)<LURK.rakeArc,spec.damage,1.2);
    z.run=(z.run||0)+1;
    if (z.run<(angry?3:2)) { const [x,nz]=[z.x+Math.sin(z.angle)*.7,z.z+Math.cos(z.angle)*.7]; if (!bunkerWall(b,x,nz,.7)) { z.x=x; z.z=nz; } return bossDo(z,"rake",LURK.again); }
    z.run=0; z.rakeNext=.9;
    if (z.goal && floodNow(z,floodsOf(b).find(q=>q.key===z.goal))>0) return bossDo(z,"hunt",5);
    return bossDo(z,"rest",LURK.rest*.7);
  }
  if (z.does==="crouch") {               // low on all fours, its eyes only slits
    if (z.t>z.whole*.34) turn(9);
    if (z.t<=0) { z.ran=0; z.struck=false; bossDo(z,"dash",2); happened("leap",z.x,z.z); }
    return;
  }
  if (z.does==="dash") {
    const step=LURK.dash*dt, x=z.x+Math.sin(z.angle)*step, nz=z.z+Math.cos(z.angle)*step, wall=bunkerWall(b,x,nz,.8);
    if (!wall) { z.x=x; z.z=nz; z.ran+=step; }
    if (!z.struck) { const hit=who=>Math.hypot(who.x-z.x,who.z-z.z)<LURK.dashWide; if (hit(hero)) z.struck=true; lurkHits(z,hit,LURK.dashDamage,3); }
    if (!wall && z.ran<LURK.dashLong && z.t>0) return;
    if (wall) happened("crash",z.x,z.z,wall);
    if (angry && !z.twice && clearLine(b,z.x,z.z,hero.x,hero.z,.3)) { z.twice=true; return bossDo(z,"crouch",LURK.crouch*.7); }
    z.twice=false;
    return bossDo(z,"rest",wall?LURK.rest*1.5:LURK.rest);
  }
  if (z.does==="climb") { if (z.t<=0) bossDo(z,"above",LURK.above*(angry?.85:1)); return; }
  if (z.does==="above") {                // over your head. Grit falls from where it is
    const dx=hero.x-z.x, dz=hero.z-z.z, d=Math.hypot(dx,dz), step=Math.min(d,LURK.crawl*quick*dt), safe=lightOn(b,z,hero.x,hero.z);
    if (!safe || d>FLOOD.wide+1) { z.x+=dx/(d||1)*step; z.z+=dz/(d||1)*step; }
    if (z.t>0 && (d>.5 || safe || z.whole-z.t<.9)) return;
    [z.toX,z.toZ]=landingSpot(b,z.x,z.z);
    return bossDo(z,"drop",LURK.drop);
  }
  if (z.does==="drop") {
    z.x+=(z.toX-z.x)*Math.min(1,dt*14); z.z+=(z.toZ-z.z)*Math.min(1,dt*14);
    if (z.t>0) return;
    z.x=z.toX; z.z=z.toZ;
    happened("slam",z.x,z.z);
    lurkHits(z,who=>Math.hypot(who.x-z.x,who.z-z.z)<LURK.land,LURK.landDamage,3);
    return bossDo(z,"rest",LURK.rest*1.2);
  }
  if (!inRoom) return;
  if (!z.called && z.hp<z.maxHp*LURK.screamAt) {        // half beaten: a scream, every light goes out, and the others come
    z.called=true;
    for (const f of floodsOf(b)) if (floodNow(z,f)>0) { floodOut(z,f,true); z.lamps[f.key]=-5; }
    happened("roar",z.x,z.z,"call");
    const room=LURK.most-game.zombies.filter(q=>q.place==="under" && q.spot===undefined && !q.boss).length;
    if (room>=2) bossCalls(z,b,1);
    return bossDo(z,"roar",1.5);
  }
  const trap=far>3?lightOn(b,z,hero.x,hero.z):null;
  if (trap && z.thought!==trap.key) {    // you wait in the light: sometimes it goes around, for the lamp
    z.thought=trap.key;
    if (random()<LURK.wise+.08*(z.burns||0)) { z.goal=trap.key; return bossDo(z,"hunt",6); }
  }
  if (!trap && z.thought && floodNow(z,floodsOf(b).find(f=>f.key===z.thought))<=0) z.thought=null;
  if (far<LURK.rakeReach-.5 && z.rakeNext<=0) { z.run=0; return bossDo(z,"rake",LURK.rake*(angry?.88:1)); }
  if (z.next<=0) {
    z.turns=(z.turns||0)+1; z.next=LURK.between*(angry?.75:1);
    if (z.turns%2===0) { happened("climb",z.x,z.z); return bossDo(z,"climb",LURK.climb); }
    if (far>3.4 && clearLine(b,z.x,z.z,hero.x,hero.z,.6)) return bossDo(z,"crouch",LURK.crouch*(angry?.85:1));
  }
  turn(6);
  if (far>1.6) stepUnder(b,z,hero,spec.speed*quick*dt,.7);
}

// ---------- The Lurker's lenses ----------

// A companion with them: in the dark its first blow on somebody counts three times, and it walks faster.
const isDark=who=>isUnder(who.x) || levelOf(who.x)<0 || game.phase==="night";
const prowls=c=>!!c.modules?.includes("night") && isDark(c);
function firstBlow(c,foe,damage) {
  if (!prowls(c) || foe.boss || foe.prowled) return damage;
  foe.prowled=true;
  happened("prowl",foe.x,foe.z);
  return damage*PROWL.first;
}
