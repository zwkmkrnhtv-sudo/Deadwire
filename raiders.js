// How bandits fight. They know you are dangerous: whoever shoots stays behind something between shots, whoever strikes
// comes from the side while another keeps you busy, and when it goes badly they lose heart. No drawing, no sound.
//
// p.raid holds what one of them is up to right now. It is never saved: a fight that is loaded begins anew.

const RAID={ busy:2, ring:4.3, back:2.9, hide:[1.1,2.1], look:3, keep:[5.5,16], try:26, lose:.5, yield:11, guns:2 };
// aim: seconds you see it coming. shots: how many, and how long between them. miss: how far off, in degrees. load: seconds behind cover.
const RAID_ARMS={
  bow:{ aim:.95, shots:1, every:0, miss:4, load:1.5, far:17, damage:9 },
  pistol:{ aim:.8, shots:3, every:.34, miss:6.5, load:2.6, far:16, damage:8, loud:30 },
  coach:{ aim:1.05, shots:2, every:.75, miss:3, load:3.4, far:11, damage:5, pellets:6, spread:9, loud:36 },
};
// Guns turn up among them after the first big horde, as they do in the houses. Until then they have what they always had.
const LATE_ARMS={ "toll:Moss":"pistol", "nest:Rook":"coach", "tollmen:Flint":"pistol", "heights:Kern":"coach", "crows:Tatter":"pistol", "poachers:Magpie":"pistol" };
const raidArms=p=>{ p.first??=p.weapon; return LATE_ARMS[p.id] && game.day>hordeEvery()+1?LATE_ARMS[p.id]:p.first; };

const matesOf=p=>folkNear.filter(o=>o!==p && unitOf(o)===unitOf(p) && standingFolk(o));
const hidden=(at,foe)=>!clearWay(at,foe);

// A place out of sight of the foe, with a step next to it from which you can shoot.
function findCover(p,foe,arms) {
  const mates=matesOf(p), [least,most]=RAID.keep; let best=null, score=1e9;
  for (let i=0;i<RAID.try;i++) {
    const a=i*2.4+p.look%7, r=.6+8.4*((i+1)/RAID.try), at={x:p.x+Math.sin(a)*r,z:p.z+Math.cos(a)*r}, far=gap(at,foe);
    if (far<least || far>Math.min(most,arms.far) || !crewClear(at.x,at.z) || !hidden(at,foe) || mates.some(o=>o.raid?.spot && gap(o.raid.spot,at)<1.4)) continue;
    const cost=r+Math.abs(far-9)*.5;
    if (cost>=score) continue;
    for (const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]]) {
      const out={x:at.x+dx*1.35,z:at.z+dz*1.35};
      if (!crewClear(out.x,out.z) || !clearWay(out,foe) || !clearWay(at,out)) continue;
      score=cost; best={spot:at,out}; break;
    }
  }
  return best;
}
const goTo=(p,at,dt,pace,stop=.3)=>{ p.pace=pace; return crewWalk(p,at,dt,stop); };

function raidOn(p,foe,dt) {
  if (foe.hp<=0 || foe.down>0 || foe.dead) { p.mind=0; p.raid=null; return; }
  const r=p.raid||={what:"come",t:0,cover:0,turn:p.look%2?1:-1}, arms=RAID_ARMS[p.weapon];
  p.act="guard"; r.t=Math.max(0,r.t-dt); r.cover-=dt;
  return arms?shootAt(p,foe,r,arms,dt):closeIn(p,foe,r,dt);
}

// ---------- From behind something ----------

function shootAt(p,foe,r,arms,dt) {
  const far=gap(foe,p);
  if (campOf(p) && p.weapon==="bow" && clearWay(p,foe)) return fightOn(p,foe,dt,true);          // the archers on the fence stay up there
  if (r.what!=="shoot" && far<3.6) {                                       // too close: away from here, and then something new
    r.spot=null; r.cover=0;
    if (r.flee===undefined || r.flee<=0) { r.flee=1.1; }
    r.flee-=dt; if (r.flee>0) return runFrom(p,{from:foe},dt);
  } else r.flee=undefined;
  if (r.what==="shoot") return pullTrigger(p,foe,r,arms,dt);
  if (r.cover<=0) {
    r.cover=RAID.look;
    if (!r.spot || !hidden(r.spot,foe) || !clearWay(r.out,foe) || gap(r.spot,foe)>arms.far || gap(r.spot,foe)<RAID.keep[0]*.7) {
      const found=findCover(p,foe,arms); r.spot=found?.spot||null; r.out=found?.out||null; r.what="come";
      if (found) sayAs(p,"cover");
    }
  }
  // A way that turned out to be blocked: something else, then.
  if (["come","back","out"].includes(r.what) && r.spot) { if ((r.long=(r.long||0)+dt)>4) { r.spot=null; r.cover=RAID.look*.5; r.long=0; r.what="come"; } } else r.long=0;
  const begin=()=>{ r.what="shoot"; r.left=arms.shots; r.t=arms.aim; happened("raidaim",p.x,p.z,p.weapon); };
  if (!r.spot) {                                                            // out in the open: never the same place twice
    if (far>arms.far*.85 || !clearWay(p,foe)) { goTo(p,foe,dt,FOLK.run,2); return; }
    if (r.t>0) return sideStep(p,foe,r,dt,FOLK.run*.5);
    return begin();
  }
  if (r.what==="come" || r.what==="back") {
    if (!goTo(p,r.spot,dt,r.what==="back"?FOLK.run*.8:FOLK.run)) return;
    if (r.what==="come") r.t=RAID.hide[0]+(p.look%10)/10*(RAID.hide[1]-RAID.hide[0]);
    r.what="wait";
  }
  if (r.what==="wait") {
    turnFolk(p,foe,dt); p.act="cower";
    if (r.t>0) return;
    r.what="out";
  }
  if (goTo(p,r.out,dt,FOLK.run*.62,.25)) { if (clearWay(p,foe)) begin(); else { r.spot=null; r.cover=0; } }
}
function pullTrigger(p,foe,r,arms,dt) {
  turnFolk(p,foe,dt*1.5); p.aiming=true;
  p.draw=p.weapon==="bow"?Math.min(.95,(p.draw||0)+dt):0;
  if (r.t>0) return;
  if (!clearWay(p,foe)) r.left=0; else {
    const miss=(random()+random()-1)*arms.miss/57.3, a=p.angle+miss;
    for (let i=0;i<(arms.pellets||1);i++) {
      const b=a+(arms.pellets?((i+.5)/arms.pellets*2-1)*arms.spread/57.3:0);
      game.bullets.push({kind:p.weapon==="bow"?"arrow":"round",by:"raider",from:p.id,x:p.x+Math.sin(b)*.9,z:p.z+Math.cos(b)*.9,dx:Math.sin(b),dz:Math.cos(b),angle:b,damage:arms.damage,left:arms.far+4,whole:arms.far+4,pierce:0,from0:[p.x,p.z]});
    }
    p.draw=0;
    if (arms.loud) { happened("raidshot",p.x,p.z,p); makeNoise(p.x,p.z,arms.loud); } else happened("shot",p.x,p.z,"bow");
    r.left--;
  }
  if (r.left>0) { r.t=arms.every; return; }
  r.what="back"; r.t=arms.load; p.aiming=false;
  if (arms.loud) sayAs(p,"loads");
}
// Slowly around the foe, and the other way when something stands there.
function sideStep(p,foe,r,dt,pace) {
  const a=Math.atan2(p.x-foe.x,p.z-foe.z)+r.turn*.5, far=Math.max(3,gap(p,foe)), to={x:foe.x+Math.sin(a)*far,z:foe.z+Math.cos(a)*far}, dx=to.x-p.x, dz=to.z-p.z, k=pace*dt/(Math.hypot(dx,dz)||1);
  turnFolk(p,foe,dt*1.3);
  if (crewClear(p.x+dx*k,p.z+dz*k)) { p.x+=dx*k; p.z+=dz*k; climb(p); } else r.turn=-r.turn;
}

// ---------- With something in the hand ----------

// Only so many strike at you at the same time. The others walk around you, and somebody is always behind you.
function closeIn(p,foe,r,dt) {
  const reach=p.weapon==="spear"?2.5:1.7, far=gap(foe,p), mates=matesOf(p).filter(o=>!RAID_ARMS[o.weapon] && o.plan?.foe===foe);
  if (p.blow>0) return turnFolk(p,foe,dt);
  if (r.what==="off") {                                                     // a step back after a blow
    if (r.t>0 && far<RAID.back+.6) { sideStep(p,foe,r,dt,FOLK.run*.35); const k=FOLK.run*.45*dt/far, x=p.x+(p.x-foe.x)*k, z=p.z+(p.z-foe.z)*k; if (crewClear(x,z)) { p.x=x; p.z=z; climb(p); } return; }
    r.what="come";
  }
  const busy=mates.filter(o=>o.raid?.what==="strike").length;
  if (r.what!=="strike") {
    if (busy<RAID.busy && !mates.some(o=>o.raid?.what!=="strike" && gap(o,foe)<far-.4) || foe!==game.hero) r.what="strike";
    else {                                                                  // the ring: each at their own side, the last one behind you
      const order=[p,...mates].filter(o=>o.raid?.what!=="strike").sort((a,b)=>a.look-b.look).indexOf(p), behind=foe.angle+Math.PI+(order%2?1:-1)*Math.ceil(order/2)*.95, at={x:foe.x+Math.sin(behind)*RAID.ring,z:foe.z+Math.cos(behind)*RAID.ring};
      if (order===0 && far<9) sayAs(p,"flank");
      if (gap(p,at)>1 && crewClear(at.x,at.z) && far>RAID.ring-.9) { p.pace=FOLK.run; crewWalk(p,at,dt,.8); return; }
      return sideStep(p,foe,r,dt,FOLK.run*.4);
    }
  }
  if (far>reach) {
    // Somebody who aims at them from far away doesn't get a straight line to shoot along.
    const weave=foe===game.hero && foe.aiming && far>4.5 && clearWay(p,foe)?Math.sin(game.played*3.1+p.look)*2.4:0;
    const a=Math.atan2(foe.x-p.x,foe.z-p.z), to=weave?{x:foe.x+Math.cos(a)*weave,z:foe.z-Math.sin(a)*weave}:foe;
    p.pace=FOLK.run; crewWalk(p,to,dt,reach*.85); return;
  }
  turnFolk(p,foe,dt*1.5);
  if (p.wait>0) return;
  p.blow=1; p.wait=p.role==="boss"?1.15:1.45;
  happened("swing",p.x,p.z,p.weapon);
  if (mates.length || p.look%3===0) { r.what="off"; r.t=p.role==="boss"?.5:1.15; }
}

// ---------- When it goes badly ----------

// Somebody fell. Without the one who leads them some run, and the last one standing gives up.
function loseHeart(p) {
  const unit=game.folk.units[unitOf(p)], left=matesOf(p);
  unit.fell=(unit.fell||0)+1;
  if (left.length===1 && unit.fell>=2) return giveUp(left[0]);
  if (p.role!=="boss" || !left.length) return;
  left.forEach((o,i)=>{ if (random()<RAID.lose) { o.runs=8; o.fears=game.hero; o.mind=0; o.raid=null; } });
  const loud=left.find(o=>!(o.runs>0))||left[0]; sayAs(loud,"bossdown",true);
}
// Everything they carried lies in front of you, and they wait for you to let them go. From now on they count as gone.
function giveUp(p) {
  if (p.gives>0 || p.gone) return;
  p.gives=RAID.yield; p.gone=game.day; p.plan=null; p.raid=null; p.blow=0; p.aiming=false; p.hp=Math.max(1,p.hp);
  dropPurse(p);
  sayAs(p,"yield",true);
  happened("yield",p.x,p.z);
}
function standGivenUp(p,dt) {
  p.act="yield"; p.aiming=false;
  turnFolk(p,game.hero,dt);
  if ((p.gives-=dt)>0 && gap(p,game.hero)<9) return;
  p.gives=0; p.leaves=12;
  for (const key in PEOPLES) if (!isRaider(key)) earn(key,2);               // word gets around that you let people live
}
