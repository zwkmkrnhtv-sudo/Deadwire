// People who are still alive: what they do all day, who they are afraid of, and what happens when you meet them.
// Who they are and where they live is in camps.js. Only those close to you really walk and fight. Everybody
// else is simply where the hour puts them, so the whole country can be inhabited without costing anything.

const FOLK={ near:58, far:74, think:.35, walk:1.35, road:1.9, run:3.7, talk:2.7, sees:13, stands:1.9, down:45, away:4,
  hail:15, patience:16, letGo:28, calls:7, toll:14, grudge:2, pack:3, damage:{ zombie:26, hero:11, boss:15, folk:14, arrow:9 } };
const STANDING=[[0,"Stranger"],[20,"Known here"],[55,"Friend"],[100,"One of us"]];
const FIGHTS=new Set(["guard","boss","raider"]);

// ---------- Everybody ----------

const folkNumber=text=>{ let h=2166136261; for (const c of text) h=Math.imul(h^c.charCodeAt(0),16777619); return (h^(h>>>15))>>>0; };
// Makes everyone as they are on the first day. saved: what an older day remembers of them.
function makeFolk(saved={}) {
  const people=[], known=saved.people||{}, number=(v,or)=>Number.isFinite(v)?v:or;
  const add=(id,group,name,model,role,weapon,more)=>{
    const s=known[id]||{}, maxHp=role==="boss"?130:role==="raider"?85:role==="guard"?130:100;
    people.push({id,group,name,model,role,weapon,maxHp,hp:Math.min(maxHp,number(s.hp,maxHp)),gone:number(s.gone,0),down:Math.max(0,Math.min(FOLK.down,number(s.down,0))),met:number(s.met,0),asked:number(s.asked,0),fed:number(s.fed,0),look:folkNumber(id)%99991,x:0,z:0,angle:0,act:"stand",awake:false,wait:0,mind:0,scan:0,path:[],...more});
  };
  for (const camp in LIVES) for (const [name,model,role,weapon,days,night] of LIVES[camp]) add(camp+":"+name,camp,name,model,role,weapon,{camp,days,night});
  for (const band in BANDS) BANDS[band].people.forEach(([name,model,role,weapon],slot)=>add(band+":"+name,BANDS[band].group,name,model,role,weapon,{band,slot}));
  const bands=Object.fromEntries(Object.keys(BANDS).map(key=>[key,{at:number(saved.bands?.[key]?.at,BANDS[key].end*(folkNumber(key)%100)/100),way:saved.bands?.[key]?.way<0?-1:1}]));
  const groups=Object.fromEntries(Object.keys(PEOPLES).map(key=>{ const s=saved.groups?.[key]||{}; return [key,{standing:number(s.standing,0),met:number(s.met,0),day:number(s.day,0),today:number(s.today,0),healed:number(s.healed,0)}]; }));
  const units=Object.fromEntries([...Object.keys(PEOPLES),...Object.keys(BANDS)].map(key=>[key,{truce:number(saved.units?.[key]?.truce,0),grudge:number(saved.units?.[key]?.grudge,0),spared:number(saved.units?.[key]?.spared,0)}]));
  return {people,bands,groups,units,beaten:number(saved.beaten,0),deals:number(saved.deals,0),saved:number(saved.saved,0),tales:(Array.isArray(saved.tales)?saved.tales:[]).filter(Number.isInteger),stalls:readStalls(saved.stalls),rumors:(Array.isArray(saved.rumors)?saved.rumors:[]).filter(r=>r && Number.isFinite(r.x) && Number.isFinite(r.z) && typeof r.name==="string").slice(-12)};
}
const readStalls=all=>Object.fromEntries(Object.entries(all||{}).filter(([,v])=>v && Number.isFinite(v.round) && v.goods).map(([id,v])=>[id,{round:v.round,goods:Object.fromEntries(Object.entries(v.goods).filter(([key,n])=>ITEMS[key] && Number.isFinite(n) && n>0))}]));
// A save keeps only what can't be worked out again.
function packFolk(f) {
  if (!f) return undefined;
  const keep=(all,keys)=>Object.fromEntries(Object.entries(all).map(([k,v])=>[k,Object.fromEntries(keys.filter(q=>v[q]).map(q=>[q,typeof v[q]==="number"?Math.round(v[q]*10)/10:v[q]]))]).filter(([,v])=>Object.keys(v).length));
  return {people:keep(Object.fromEntries(f.people.map(p=>[p.id,{...p,hp:p.hp<p.maxHp?Math.max(1,p.hp):0}])),["hp","gone","down","met","asked","fed"]),bands:keep(f.bands,["at","way"]),groups:keep(f.groups,["standing","met","day","today","healed"]),units:keep(f.units,["truce","grudge","spared"]),beaten:f.beaten,deals:f.deals,saved:f.saved,tales:f.tales,stalls:f.stalls,rumors:f.rumors};
}

// ---------- Where somebody belongs at this hour ----------

const nightNow=()=>game.phase==="night";
function belongs(p) {
  if (p.band) {
    const b=BANDS[p.band], s=game.folk.bands[p.band], a=alongWay(b,s.at);
    if (nightNow()) { const turn=p.slot*2.2+1; return {x:a.x+a.dz*3+Math.sin(turn)*1.7,z:a.z-a.dx*3+Math.cos(turn)*1.7,lookX:a.x+a.dz*3,lookZ:a.z-a.dx*3,act:p.role==="guard"||p.role==="boss"?"guard":"warm"}; }
    const back=p.slot*1.9, side=(p.slot%2?1:-1)*(p.slot?.9:0), q=alongWay(b,s.at-back*s.way);
    return {x:q.x+q.dz*side,z:q.z-q.dx*side,lookX:q.x+q.dx*s.way*9,lookZ:q.z+q.dz*s.way*9,act:"stand",road:true};
  }
  if (p.spot) return {x:p.spot[0],z:p.spot[1],lookX:p.spot[2],lookZ:p.spot[3],act:p.spot[4],road:game.meet?.kind==="walk"};
  const place=PLACES[p.camp], spot=nightNow()?p.night:p.days[Math.floor(game.elapsed/dayLong()*5+(p.look%10)/10)%p.days.length];
  return {x:place.x+spot[0],z:place.z+spot[1],lookX:place.x+spot[2],lookZ:place.z+spot[3],act:spot[4]};
}
const unitOf=p=>p.band||p.group;
const standingFolk=p=>p.awake && !(p.down>0) && !p.gone;
const followers=()=>game.crew.filter(c=>!c.away && c.condition>0 && gap(c,game.hero)<14).length;
const clearWay=(a,b)=>{ const far=Math.hypot(b.x-a.x,b.z-a.z), n=Math.ceil(far/.9); for (let i=1;i<n;i++) { const x=a.x+(b.x-a.x)*i/n, z=a.z+(b.z-a.z)*i/n; if (siteWall(x,z,.05) || solidAt(x,z,.05)) return false; } return true; };

// ---------- Every moment ----------

let folkNear=[], raidersNear=[], folkFor=null, folkScan=0;
// A world that was just opened knows nobody of the one before it.
function meetFolk() { if (folkFor!==game) { folkFor=game; folkNear=[]; raidersNear=[]; folkScan=0; } }
function updateFolk(dt) {
  const f=game.folk, hero=game.hero;
  if (!f) return;
  meetFolk();
  for (const key in f.bands) {
    const s=f.bands[key], b=BANDS[key];
    if (nightNow() || s.held>0) { s.held=Math.max(0,(s.held||0)-dt); continue; }
    s.at+=s.way*FOLK.road*dt;
    if (s.at<=0 || s.at>=b.end) { s.at=Math.max(0,Math.min(b.end,s.at)); s.way=s.at<=0?1:-1; }
  }
  if ((folkScan-=dt)<=0) { folkScan=.25; scanFolk(); meetRaiders(.25); }
  for (const p of folkNear) stepFolk(p,dt);
  keepApart(dt);
  if (folkNear.some(p=>p.quiet)) folkNear=folkNear.filter(p=>!p.quiet);
}
function scanFolk() {
  const f=game.folk, {x,z}=surfaceSpot(), under=isUnder(game.hero.x);
  folkNear=[];
  for (const p of everyone()) {
    if (p.gone && !(p.awake && (p.down>0 || p.gives>0 || p.leaves>0))) { if (game.day<p.gone+FOLK.away) { p.awake=false; continue; } p.gone=0; p.hp=p.maxHp; p.awake=false; }
    const at=p.awake?p:belongs(p), far=under?999:Math.hypot(at.x-x,at.z-z);
    if (!p.awake && far<FOLK.near) wakeFolk(p,at);
    else if (p.awake && far>FOLK.far) { p.awake=false; p.hp=p.maxHp; p.down=0; p.says=""; continue; }
    if (p.awake) { p.quiet=false; folkNear.push(p); }
  }
  for (const key in f.units) { const u=f.units[key]; if ((u.angry || u.hail) && !folkNear.some(p=>unitOf(p)===key)) { u.angry=false; u.hail=null; } }
  raidersNear=folkNear.filter(p=>isRaider(p.group) && standingFolk(p) && f.units[unitOf(p)].angry);
}
function wakeFolk(p,at) {
  Object.assign(p,{awake:true,x:at.x,z:at.z,angle:Math.atan2(at.lookX-at.x,at.lookZ-at.z),act:at.act,path:[],plan:null,raid:null,gives:0,leaves:0,weapon:isRaider(p.group)?raidArms(p):p.weapon,down:p.down>0?p.down:0,blow:0,aiming:false,flinch:0,mind:0});
  if (p.act!=="sit" && !crewClear(p.x,p.z)) stepClear(p,.32);
}
function stepFolk(p,dt) {
  p.wait=Math.max(0,p.wait-dt); p.scan-=dt; p.flinch=Math.max(0,(p.flinch||0)-dt);
  if (p.saysLeft>0 && (p.saysLeft-=dt)<=0) p.says="";
  if (p.down>0) {
    p.act="down"; p.aiming=false; p.blow=0;
    if ((p.down-=dt)>0) return;
    if (isRaider(p.group)) { p.awake=false; p.quiet=true; return; }
    p.hp=p.maxHp*.6; p.act="stand"; sayAs(p,"up");
  }
  if (p.gives>0) return standGivenUp(p,dt);
  if (p.leaves>0) { p.leaves-=dt; runFrom(p,{from:game.hero},dt); if (p.leaves<=0 || gap(p,game.hero)>26) { p.leaves=0; p.awake=false; p.quiet=true; } return; }
  if (p.stun>0) { p.stun-=dt; p.blow=0; p.draw=0; p.aiming=false; p.act="guard"; return; }        // a good hit stops them for a moment
  if (p.blow>0) { const was=p.blow; p.blow=Math.max(0,p.blow-dt/.62); if (was>.5 && p.blow<=.5) landFolkBlow(p); }
  if ((p.mind-=dt)<=0 || !p.plan) { p.mind=FOLK.think*(.85+.3*(p.look%7)/7); p.plan=decide(p); }
  const plan=p.plan;
  p.aiming=false;
  if (p.band && plan.what!=="home") game.folk.bands[p.band].held=.6;      // nobody is left behind
  if (plan.what==="fight") return isRaider(p.group)?raidOn(p,plan.foe,dt):fightOn(p,plan.foe,dt);
  if (plan.what==="flee") return runFrom(p,plan,dt);
  if (plan.what==="face") {                 // you are being talked to, or stopped
    p.act=isRaider(p.group)?"guard":"talk";
    if (plan.close && gap(p,game.hero)>plan.close) { p.pace=FOLK.run*.6; crewWalk(p,game.hero,dt,plan.close); } else turnFolk(p,game.hero,dt);
    return;
  }
  const at=belongs(p), far=Math.hypot(at.x-p.x,at.z-p.z), road=at.road;
  if (p.band && far>4.5) game.folk.bands[p.band].held=.6;              // the others wait
  p.pace=road?FOLK.road*(far>1.2?1.6:1.05):far>14?FOLK.run*.7:FOLK.walk;
  if (road?far>.25:far>.35) {
    p.act="stand";
    // Up from a log, or down onto one: the last step goes over what stands in the way for everybody else.
    if (!crewClear(p.x,p.z) || far<1.3 && !crewClear(at.x,at.z)) { const way=crewClear(p.x,p.z)?at:freeSpot(p)||at, k=Math.min(1,p.pace*dt/(Math.hypot(way.x-p.x,way.z-p.z)||1)); turnFolk(p,way,dt); p.x+=(way.x-p.x)*k; p.z+=(way.z-p.z)*k; return; }
    if (!crewWalk(p,at,dt,road?.2:.3)) return;
  }
  p.act=at.act;
  turnFolk(p,{x:at.lookX,z:at.lookZ},dt);
}
// The closest free spot around somebody who sits on something.
function freeSpot(p) { for (const r of [.5,.8,1.2,1.7]) for (let i=0;i<8;i++) { const x=p.x+Math.sin(i*.785)*r, z=p.z+Math.cos(i*.785)*r; if (crewClear(x,z)) return {x,z}; } return null; }
const turnFolk=(p,to,dt)=>{ const want=Math.atan2(to.x-p.x,to.z-p.z), d=Math.atan2(Math.sin(want-p.angle),Math.cos(want-p.angle)); p.angle+=d*Math.min(1,dt*7); };

// ---------- What now? ----------

function foeOf(p) {
  const raider=isRaider(p.group), bow=p.weapon==="bow", hero=game.hero, unit=game.folk.units[unitOf(p)];
  let best=null, least=bow?17:FOLK.sees;
  for (const z of game.zombies) if (z.hp>0 && !(z.rising>.2) && !z.boss && Math.abs(z.x-p.x)<least) { const d=gap(z,p); if (d<least && sameRoom(z,p)) { least=d; best=z; } }
  for (const o of folkNear) if (isRaider(o.group)!==raider && standingFolk(o)) { const d=gap(o,p); if (d<least) { least=d; best=o; } }
  if (raider && unit.angry && !hero.dead && hero.resting<=0) { const d=gap(hero,p)*.7; if (d<Math.max(least,24)) best=d<least || !best?hero:best; }
  return best;
}
function decide(p) {
  const raider=isRaider(p.group), unit=game.folk.units[unitOf(p)], hero=game.hero;
  if (p.runs>0) { p.runs-=FOLK.think; if (p.runs>0) return {what:"flee",from:p.fears||hero}; if (raider && gap(p,hero)>22) { p.gone=game.day; p.awake=false; p.quiet=true; } }
  const foe=foeOf(p);
  if (foe) {
    if (raider && p.hp<p.maxHp*.28 || !FIGHTS.has(p.role)) {
      if (raider) { p.runs=9; p.fears=foe; sayAs(p,"runs",true); return {what:"flee",from:foe}; }
      if (gap(foe,p)<(p.plan?.what==="flee"?12:8)) { sayAs(p,"fear"); return {what:"flee",from:foe}; }
    } else { if (foe!==hero) sayAs(p,foe.kind?p.spot?"needhelp":"fight":"raid"); return {what:"fight",foe}; }
  }
  if (raider && unit.hail) return {what:"face",close:p.role==="boss"?3.4:7+p.look%3};
  if (talkingTo===p || greets(p)) return {what:"face"};
  return {what:"home"};
}
// Somebody friendly looks up when you come close for the first time that day.
function greets(p) {
  const hero=game.hero, g=game.folk.groups[p.group];
  if (p.bait && gap(p,hero)<18) sayAs(p,"bait");
  if (isRaider(p.group) || hero.dead || isUnder(hero.x) || gap(p,hero)>5.5) { p.greet=0; return false; }
  if (p.greeted!==game.day && !(game.folk.hush>game.played) && clearWay(p,hero)) {
    p.greeted=game.day; p.greet=4.5; game.folk.hush=game.played+4;
    sayAs(p,p.spot && game.meet?.kind==="walk"?"walk":followers()?"beasts":g.met?p.role==="guard"?"guardKnown":"hello":p.role==="guard"?"guard":PEOPLES[p.group].kind==="shy"?"shy":"first",true);
    g.met||=game.day;
  }
  return p.act!=="sit" && (p.greet=(p.greet||0)-FOLK.think)>0;
}
let talkingTo=null;                       // who you have a talk with: talkmenu.js
function sayAs(p,kind,must=false) {
  if (!must && (p.saysLeft>0 || (p.spoke||0)>game.played)) return;
  const text=lineFor(p,kind);
  if (!text) return;
  p.says=text; p.saysLeft=Math.max(2.6,text.length*.075); p.spoke=game.played+9;
  happened("speech",p.x,p.z,p.model);
}

// ---------- Fighting and running ----------

function fightOn(p,foe,dt) {
  const far=gap(foe,p), gone=foe.hp<=0 || foe.down>0 || foe.dead;
  if (gone) { p.mind=0; return; }
  p.act="guard"; p.pace=FOLK.run;
  if (p.weapon==="bow") {
    if (far<4.5 && p.wait>.3) { runFrom(p,{from:foe},dt); return; }
    if (far>16 || !clearWay(p,foe)) { crewWalk(p,foe,dt,9); p.draw=0; return; }
    turnFolk(p,foe,dt*1.4);
    if (p.wait>0) return;
    p.aiming=true;
    if ((p.draw=(p.draw||0)+dt)<.95) return;
    p.draw=0; p.wait=1.9+(p.look%5)*.12;
    const miss=((game.played*977+p.look)%1-.5)*.13, a=Math.atan2(foe.x-p.x,foe.z-p.z)+miss;
    game.bullets.push({kind:"arrow",by:isRaider(p.group)?"raider":"folk",from:p.id,x:p.x+Math.sin(a),z:p.z+Math.cos(a),dx:Math.sin(a),dz:Math.cos(a),angle:a,damage:FOLK.damage.arrow,left:20,pierce:0,from0:[p.x,p.z],...(campOf(p)?{up:2,whole:20}:{})});
    happened("shot",p.x,p.z,"bow");
    return;
  }
  const reach=p.weapon==="spear"?2.5:1.7;
  if (far>reach) { if (!(p.blow>0)) crewWalk(p,foe,dt,reach*.85); return; }
  turnFolk(p,foe,dt*1.5);
  if (p.wait>0 || p.blow>0) return;
  p.blow=1; p.wait=p.role==="boss"?1.15:1.45;
  happened("swing",p.x,p.z,p.weapon);
}
function landFolkBlow(p) {
  const foe=p.plan?.foe;
  if (!foe || foe.hp<=0 || gap(foe,p)>(p.weapon==="spear"?3.1:2.3)) return;
  hurtByFolk(p,foe,Math.sin(p.angle),Math.cos(p.angle));
}
function hurtByFolk(p,foe,dx,dz,shot=0) {
  const d=FOLK.damage, raider=isRaider(p.group);
  if (foe===game.hero) hurtHero((shot||(p.role==="boss"?d.boss:d.hero))*game.rules.enemies,"raider");
  else if (foe.model) hurtFolk(foe,shot?shot*1.5:d.folk,p);
  else strikeFoe(foe,raider?d.folk:d.zombie,dx,dz,.5,.25);
}
// An arrow somebody else shot: it hits whoever it was not shot by.
function folkArrow(bullet,fromX=bullet.x,fromZ=bullet.z) {
  const raider=bullet.by==="raider", p=everyone().find(p=>p.id===bullet.from), hits=(o,wide)=>{ const ax=flatX(fromX), x=flatX(o.x)-ax, z=o.z-fromZ, along=Math.max(0,Math.min(Math.hypot(flatX(bullet.x)-ax,bullet.z-fromZ),x*bullet.dx+z*bullet.dz)); return Math.hypot(x-bullet.dx*along,z-bullet.dz*along)<wide; };
  if (!p) return;
  const foe=raider && !game.hero.dead && hits(game.hero,.6)?game.hero:folkNear.find(o=>isRaider(o.group)!==raider && standingFolk(o) && hits(o,.6)) || game.zombies.find(z=>z.hp>0 && !(z.rising>.4) && hits(z,.9));
  if (!foe) return;
  bullet.left=0;
  hurtByFolk(p,foe,bullet.dx,bullet.dz,bullet.damage);
}
function hurtFolk(p,damage,by=null) {
  if (!standingFolk(p)) return;
  p.hp-=damage; p.flinch=.16;
  happened("hit",p.x,p.z);
  if (by==="hero" && isRaider(p.group)) enrage(unitOf(p));
  if (p.hp>0) return;
  p.stun=0; p.hp=1; p.down=isRaider(p.group)?26:FOLK.down; p.plan=null; p.act="down"; p.says="";
  happened("folkdown",p.x,p.z,p.name);
  if (isRaider(p.group)) raiderFalls(p,by);
}
// They are beaten, not dead: after a while they crawl off, and stay away for some days. What they carried stays here.
function raiderFalls(p,by) {
  // From this moment they count as gone. Or you could save, or walk away and come back, and empty the same pockets twice.
  p.gone=game.day;
  const f=game.folk;
  dropPurse(p);
  loseHeart(p);
  if (by!=="hero") return;
  f.beaten++;
  for (const key in PEOPLES) if (!isRaider(key)) earn(key,p.role==="boss"?6:2);
}
function dropPurse(p) {
  const roll=k=>(folkNumber(p.id+k+game.day)%1000)/1000, goods=[["food",1+Math.floor(roll("a")*3)],["scrap",4+Math.floor(roll("b")*9)],["nails",6+Math.floor(roll("c")*10)],["arrow",5+Math.floor(roll("d")*9)],["rounds",4+Math.floor(roll("g")*8)],["shells",2+Math.floor(roll("h")*5)],["cloth",2+Math.floor(roll("e")*3)],["patch",1],["ration",1]];
  const take=[...goods].sort((a,b)=>roll(a[0])-roll(b[0])).slice(0,p.role==="boss"?3:2).map(([key,n])=>({...newStack(key),n}));
  if (p.role==="boss") { const key=["kit","circuit","gears","cell","cable"][Math.floor(roll("z")*5)]; take.push({...newStack(ITEMS[key]?key:"kit"),n:ITEMS[key]?.kind==="Parts"?2:1}); }
  const ammo={pistol:"rounds",coach:"shells"}[p.weapon];
  if (ammo && !take.some(s=>s.key===ammo)) take.push({...newStack(ammo),n:3+Math.floor(roll("g")*6)});
  // It falls in front of their feet: they go down backward.
  const spot=[.9,-1.2,0].map(d=>[p.x+Math.sin(p.angle)*d,p.z+Math.cos(p.angle)*d]).find(([x,z])=>crewClear(x,z))||[p.x,p.z];
  dropAt(...spot,take);
  game.drops.at(-1).bag=true;
}
function runFrom(p,{from},dt) {
  p.pace=FOLK.run; p.act="stand";
  const a=Math.atan2(p.x-from.x,p.z-from.z), home=p.camp && !isRaider(p.group) && PLACES[p.camp];
  // Campers run behind the fire, as long as that isn't where the danger comes from.
  if (home && gap(from,home)>5 && gap(p,home)>3) { crewWalk(p,home,dt,2); return; }
  for (const off of [0,.5,-.5,1.1,-1.1,1.8,-1.8]) {
    const x=p.x+Math.sin(a+off)*p.pace*dt, z=p.z+Math.cos(a+off)*p.pace*dt;
    if (!crewClear(x,z)) continue;
    p.x=x; p.z=z; p.angle=a+off; climb(p); return;
  }
  p.act="cower";
}
// People step out of each other's way, and out of yours.
function keepApart(dt) {
  const all=folkNear, push=(p,o,room)=>{ const dx=p.x-o.x, dz=p.z-o.z; if (dx>room || dx<-room || dz>room || dz<-room) return; const far=Math.hypot(dx,dz)||.01; if (far>=room) return; const k=Math.min(.5,(room-far)*4*dt)/far, x=p.x+dx*k, z=p.z+dz*k; if (crewClear(x,z)) { p.x=x; p.z=z; } };
  for (let i=0;i<all.length;i++) {
    const p=all[i];
    if (p.down>0 || p.act==="sit") continue;
    push(p,game.hero,.85);
    for (let j=0;j<all.length;j++) if (i!==j && !(all[j].down>0)) push(p,all[j],.7);
  }
}

// ---------- The infected and the living ----------

const preyOf=new WeakMap();
// One that lives out there goes for whoever is closest, and that isn't always you.
// In their own camp they stand on the step behind the fence, and shoot over it.
const campOf=p=>p.camp && Math.hypot(p.x-PLACES[p.camp].x,p.z-PLACES[p.camp].z)<Math.max(PLACES[p.camp].a,PLACES[p.camp].b)+2;
// Somebody stands much closer to it than you do.
const folkCloser=(zombie,hero)=>{ const far=gap(zombie,hero)*.7; return far>1 && folkNear.some(p=>standingFolk(p) && !p.hiding && gap(p,zombie)<far && sameRoom(p,zombie) && clearWay(zombie,p)); };
function huntFolk(zombie,dt) {
  if (!folkNear.length) return false;
  let hunt=preyOf.get(zombie);
  if (!hunt) preyOf.set(zombie,hunt={wait:0,who:null});
  if ((hunt.wait-=dt)<=0) { hunt.wait=.5; hunt.who=null; let least=9; for (const p of folkNear) if (standingFolk(p)) { const d=gap(p,zombie); if (d<least && sameRoom(p,zombie)) { least=d; hunt.who=p; } } }
  const p=hunt.who, spec=SETTINGS.zombies[zombie.kind];
  if (!p || !standingFolk(p)) return false;
  const far=gap(p,zombie), dx=p.x-zombie.x, dz=p.z-zombie.z;
  zombie.angle=Math.atan2(dx,dz);
  if (far<1.35) { if (zombie.wait<=0) { zombie.wait=1.1; hurtFolk(p,spec.damage); } return true; }
  const step=spec.speed*dt, x=zombie.x+dx/far*step, z=zombie.z+dz/far*step;
  if (!walkBlocked(x,z,.35)) { zombie.x=x; zombie.z=z; } else if (!walkBlocked(x,zombie.z,.35)) zombie.x=x; else if (!walkBlocked(zombie.x,z,.35)) zombie.z=z; else hunt.who=null;
  return true;
}

// ---------- Raiders and you ----------

function enrage(unit) {
  const u=game.folk.units[unit];
  if (u.angry) return;
  u.angry=true; u.fell=0; u.hail=null; u.truce=0; u.grudge=game.day+FOLK.grudge;
  const loud=folkNear.find(p=>unitOf(p)===unit && standingFolk(p));
  if (loud) sayAs(loud,"attack",true);
  happened("raid",game.hero.x,game.hero.z);
}
function meetRaiders(dt) {
  const f=game.folk, hero=game.hero;
  for (const unit in f.units) {
    const u=f.units[unit], all=folkNear.filter(p=>unitOf(p)===unit && standingFolk(p) && !p.hiding);
    if (!all.length || !isRaider(all[0].group) || u.angry) continue;
    u.rest=Math.max(0,(u.rest||0)-dt);
    const near=all.reduce((a,b)=>gap(a,hero)<gap(b,hero)?a:b), far=gap(near,hero);
    if (u.hail) {
      if (far>FOLK.letGo || hero.dead) { u.hail=null; u.rest=25; sayAs(near,"letgo",true); continue; }
      if ((u.hail.left-=dt)<=0) enrage(unit);
      continue;
    }
    if (u.truce>=game.day || u.rest>0 || hero.dead || hero.resting>0 || hero.safe>0 || isUnder(hero.x) || levelOf(hero.x)) continue;
    if (!all.some(p=>gap(p,hero)<FOLK.hail*Math.max(.45,Math.min(1.25,noticeNow())) && sameRoom(p,hero) && clearWay(p,hero))) continue;
    if (followers()>=FOLK.pack) {           // nobody robs a person who walks in front of the dead
      for (const p of all) { p.runs=7; p.fears=hero; p.mind=0; }
      sayAs(near,"scared",true); u.truce=game.day; continue;
    }
    if (u.grudge>=game.day) { enrage(unit); continue; }
    u.hail={left:FOLK.patience,...tollNow()};
    if (!u.hail.key && u.spared<game.day) { u.hail=null; u.truce=game.day; u.spared=game.day+5; sayAs(all.find(p=>p.role==="boss")||near,"poor",true); continue; }
    sayAs(all.find(p=>p.role==="boss")||near,"stop",true);
    happened("hail",near.x,near.z);
  }
}
// What they ask for: some of what you have most of. Never the axe in your hand.
function tollNow() {
  let best=null, most=0;
  for (const key of new Set(game.slots.filter(Boolean).map(s=>s.key))) {
    const item=ITEMS[key];
    if (stackMax(key)<2 || ["Parts","Research"].includes(item.kind) || item.rare>1) continue;
    const worth=carried(key)*worthOf(key);
    if (worth>most) { most=worth; best=key; }
  }
  return best && most>=3?{key:best,n:Math.max(1,Math.min(Math.ceil(carried(best)*.6),Math.round(FOLK.toll/worthOf(best))))}:{key:"",n:0};
}
function payToll(unit) {
  const u=game.folk.units[unit], h=u?.hail;
  if (!h?.key || carried(h.key)<h.n || takeFrom(game.slots,h.key,h.n)) return false;
  u.hail=null; u.truce=game.day+1;
  const p=folkNear.find(p=>unitOf(p)===unit && p.role==="boss")||folkNear.find(p=>unitOf(p)===unit);
  if (p) sayAs(p,"paid",true);
  return true;
}

// ---------- Talking ----------

const standingName=n=>STANDING.filter(([from])=>n>=from).at(-1)[1];
// Most that one day can bring, so friendship takes some visits.
function earn(group,n,most=18) {
  const g=game.folk.groups[group];
  if (g.day!==game.day) { g.day=game.day; g.today=0; }
  n=Math.min(n,most-g.today);
  if (n<=0) return 0;
  const was=standingName(g.standing);
  g.today+=n; g.standing=Math.min(100,g.standing+n);
  if (standingName(g.standing)!==was) happened("standing",game.hero.x,game.hero.z,[group,standingName(g.standing)]);
  return n;
}
// Somebody saw you put one down.
function witnessed(foe) { const p=folkNear.find(p=>!isRaider(p.group) && standingFolk(p) && gap(p,foe)<16); if (p) earn(p.group,1,10); }
function folkInReach() {
  const hero=game.hero;
  let best=null, least=Infinity;
  for (const p of folkNear) {
    if (!standingFolk(p) || p.plan?.what==="fight" || p.runs>0) continue;
    const u=game.folk.units[unitOf(p)], far=gap(p,hero);
    if (isRaider(p.group)?!u.hail || far>FOLK.calls+3:far>FOLK.talk || !sameRoom(p,hero)) continue;
    if (far<least) { least=far; best=p; }
  }
  return best && {kind:"folk",who:best,x:best.x,z:best.z};
}
const giftNow=()=>["ration","stew","steak","jerky","friedegg","food","meat","mushroom","berry"].find(key=>carried(key)>=(ITEMS[key].eat<15?4:1));
function giveFood(p) {
  const key=giftNow(), g=game.folk.groups[p.group];
  if (!key || p.fed===game.day) return 0;
  takeFrom(game.slots,key,ITEMS[key].eat<15?4:1);
  p.fed=game.day;
  return earn(p.group,PEOPLES[p.group].kind==="shy"?9:6)||.5*(g.standing<100);
}
// A doctor sees you once a day, for nothing.
const canHeal=p=>p.role==="medic" && standingFolk(p) && p.hp>p.maxHp*.3 && game.folk.groups[p.group].healed!==game.day && (game.hero.hp<hpMost()-1 || sickness()>0 || game.hero.cut>0);
function healAt(p) {
  if (!canHeal(p)) return false;
  game.folk.groups[p.group].healed=game.day; wellAgain(game.hero); game.hero.hp=SETTINGS.hero.hp; happened("eat",game.hero.x,game.hero.z);
  return true;
}

// Everyone has heard of some place. Each tells you one a day, and you find it on your map.
const SECRET=new Set(["nine","four","thirty","haldenst"]);
function rumorFor(p) {
  const f=game.folk, known=name=>game.visited[name] || f.rumors.some(r=>r.name===name) || game.homes[name], list=[];
  for (const key in PLACES) { const q=PLACES[key], name=q.town||q.name; if (!SECRET.has(key) && q.camp!==p.group && !known(q.name) && !list.some(l=>l.name===name)) list.push({name,x:q.x,z:q.z,risk:q.camp?isRaider(q.camp)?"raider":"camp":"town"}); }
  for (const [name,kind,x,z,,place] of SITES) if (!place && kind!=="relayVault" && !known(name)) list.push({name,x,z,risk:kind==="camp"?"spot":"house"});
  const by=list.map(l=>({...l,far:Math.hypot(l.x-p.x,l.z-p.z)})).filter(l=>l.far>70 && l.far<620).sort((a,b)=>a.far-b.far).slice(0,7);
  return by.length?by[(folkNumber(p.id+game.day)+game.world)%by.length]:null;
}
function askAbout(p) {
  if (p.asked===game.day) return null;
  const r=rumorFor(p);
  if (!r) return null;
  p.asked=game.day;
  game.folk.rumors=[...game.folk.rumors,{name:r.name,x:r.x,z:r.z,risk:r.risk}].slice(-12);
  return r;
}
const rumorLeads=()=>(game.folk?.rumors||[]).filter(r=>!Object.values(PLACES).some(p=>(p.town||p.name)===r.name && game.visited[p.name]) && !game.visited[r.name] && Math.hypot(r.x-surfaceSpot().x,r.z-surfaceSpot().z)>24).slice(-4).map(r=>({id:"rumor:"+r.name,name:r.name,x:r.x+5,z:r.z-4,size:26}));
