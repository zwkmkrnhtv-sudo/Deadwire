// What you run into on the way: people who need help, a camp nobody came back to, travellers, and sometimes a trick.
// One thing at a time, never close to home. Drawing is in folkview.js.

const MEET={ firstDay:2, rest:.8, look:25, near:62, far:96, end:150, home:120, place:46, wake:44, call:{ day:3, chance:.45, near:150, far:380, left:1.4 }, trap:6, visit:{ day:4, chance:.34 } };
// Who is out there, by the camp they belong to. The name, the body, what they do and what they carry.
const WANDERERS={
  landing:[["Teal","folk2","guard","bow"],["Corrie","folk4","hand",""],["Hob","folk1","guard","axe"],["Minnow","folk2","hand",""]],
  yard:[["Brill","folk3","trader",""],["Ditto","folk1","guard","bat"],["Roan","folk2","guard","spear"],["Patch","folk4","hand",""]],
  fold:[["Hazel","folk4","trader",""],["Barley","folk3","guard","spear"],["Linnet","folk2","hand","hoe"],["Reed","folk1","guard","bow"]],
};
// What was written down in the camps nobody came back to.
const TALES=[
  { name:"Two tents, one fire", lay:0, risk:0, goods:[["pot",1],["food",3],["cloth",3]], text:["We went north. The south road is full of them, and the north road only has crows.","We couldn't carry the stove or the pot. Take them. Cook something for us.","R. and the others"] },
  { name:"Somebody's sickbed", lay:1, risk:2, goods:[["kit",1],["bandage",2],["cleaner",1]], text:["Day 4. Anders is warm. We give him water and he knows our names.","Day 5. He is very quiet now. We sit with him in turns.","Day 6. He got up. We are writing this from the trees. Don't go into the big tent."] },
  { name:"A surveyor's camp", lay:2, risk:0, goods:[["papers",1],["tape",2],["driver",1],["lightbulb",1]], text:["Station 14. Ground firm, view good, batteries low.","I keep measuring because it is the only thing that still comes out the same every time.","I marked the next place on the sheet. If you can read a map, it is yours."] },
  { name:"A hunters' camp", lay:0, risk:1, goods:[["arrow",16],["hide",3],["jerky",3]], text:["Three deer on Monday. On Tuesday the deer were gone and something else was in the trees.","It doesn't run from arrows. It doesn't run from anything.","We left the arrows we had over. You'll want them."] },
  { name:"Twenty-two", lay:2, risk:0, goods:[["food",5],["cloth",2],["berry",10]], text:["We walked the whole class out of town along the tracks. Nobody let go of the rope.","We counted at the bridge. Twenty-two. All twenty-two.","If you find this and you have someone to count: count them again tonight."] },
  { name:"The listener's tent", lay:1, risk:0, goods:[["cell",3],["cable",3],["circuit",1]], text:["02:10. Three clicks, a voice, three clicks.","02:40. Same again. It isn't calling for help. It is calling for them.","03:15. I turned it off. I can still hear it. I am going to walk the other way until I can't."] },
  { name:"Last fire", lay:0, risk:3, goods:[["wrench",1],["sheet",3],["bolts",10],["oil",1]], text:["The van is dead. We take out what we can and bury the rest under the seats.","Somebody has to keep the fire going so the others can sleep. It's my turn.","(The rest of the page is empty.)"] },
  { name:"A wagon that broke", lay:2, risk:1, goods:[["nails",16],["rope",2],["glue",2],["plank",6]], text:["One wheel. All that way, and then one wheel.","We sold what we could to the tinkers and left what nobody wanted.","The road to the next place is good. You could be there before dark."] },
];
// What stands in such a camp: model, where, which way, how much room it takes. And where the bag and the page lie.
const LAYS=[
  { props:[["tentA",-3.4,-1.6,.5,1.2,1.4],["tentB",3.2,-2.2,-.45,1.3,1.3],["fireRing",0,1.2,0,.4,.4],["logSeat",-1.9,1.6,1.4,.3,.8],["crateStack",1.4,3.4,.4,.8,.6]], bag:[3.4,1.2], page:[-.9,2.9] },
  { props:[["tentB",-2.6,-2.4,.2,1.3,1.4],["tarpShelter",3.4,-1.4,-.6,1.3,1.5],["fireRing",.4,1.2,1,.4,.4],["waterButt",-3.6,1.6,0,.4,.4],["clothesline",.6,4.2,.1,0,0]], bag:[2.2,2.2], page:[-1.2,1.9] },
  { props:[["tarpShelter",-3,-1.4,.5,1.3,1.5],["cartOld",3.2,-.8,-.5,1.2,.9],["fireRing",0,1.4,2,.4,.4],["logSeat",1.9,2,1.7,.3,.8],["crateStack",-2.2,2.9,-.3,.8,.6]], bag:[-.6,-1.6], page:[1,3.4] },
];

// ---------- What is going on ----------

const guestOf=(m,i)=>({group:m.group,...m.people[i]});
function makeGuest(saved,group) {
  const maxHp=saved.role==="boss"?130:saved.role==="raider"?85:saved.role==="guard"?130:100;
  return {id:saved.id,group:saved.group||group,name:saved.name,model:saved.model,role:saved.role,weapon:saved.weapon||"",maxHp,hp:Number.isFinite(saved.hp)?Math.max(1,Math.min(maxHp,saved.hp)):maxHp,gone:saved.gone||0,met:saved.met||0,asked:saved.asked||0,fed:saved.fed||0,
    look:folkNumber(saved.id)%99991,spot:saved.spot,x:saved.x??saved.spot[0],z:saved.z??saved.spot[1],angle:0,act:"stand",awake:false,wait:0,mind:0,scan:0,path:[],bait:!!saved.bait,hiding:!!saved.hiding};
}
function packMeet(m) {
  if (!m) return null;
  return {...m,people:m.people.map(p=>({id:p.id,group:p.group,name:p.name,model:p.model,role:p.role,weapon:p.weapon,hp:Math.round(p.hp),gone:p.gone,met:p.met,asked:p.asked,fed:p.fed,spot:p.spot,x:p.x,z:p.z,...(p.bait?{bait:true}:{}),...(p.hiding?{hiding:true}:{})}))};
}
function readMeet(saved) {
  const known=["stand","camp","call","walk","trap","visit"];
  if (!saved || !known.includes(saved.kind) || ![saved.x,saved.z,saved.day].every(Number.isFinite) || !Array.isArray(saved.people)) return null;
  const people=saved.people.filter(p=>p && PEOPLES[p.group||saved.group] && Array.isArray(p.spot) && p.spot.slice(0,2).every(Number.isFinite));
  if (people.length!==saved.people.length || saved.kind==="camp" && !TALES[saved.tale]) return null;
  return {...saved,people:people.map(p=>makeGuest(p,saved.group))};
}
const everyone=()=>game.meet?[...game.folk.people,...game.meet.people]:game.folk.people;
// Their things stand in the way like everything else does.
const meetBlocks=()=>game?.meet?.kind==="camp"?game.meet.blocks||=LAYS[TALES[game.meet.tale].lay].props.filter(p=>p[4]).map(([,x,z,,w,d])=>[game.meet.x+x,game.meet.z+z,w,d]):NOTHING_THERE;
const NOTHING_THERE=[];

// ---------- Where and when ----------

// How much grows or lies within so many metres: trees, rocks and scrap stand on every second square.
function growthAt(x,z,reach) {
  let n=0;
  for (let i=Math.ceil((x-reach)/4)*2;i*2<=x+reach;i+=2) for (let j=Math.ceil((z-reach)/4)*2;j*2<=z+reach;j+=2)
    if (Math.hypot(i*2-x,j*2-z)<reach && !["","herbs","mushrooms","stones"].includes(wildAt(i,j))) n++;
  return n;
}
// A dry, open spot, away from home, towns, houses and camps. The emptiest of those it finds.
function meetSpot(x,z,near,far,ahead=null) {
  let best=null, least=5;
  for (let i=0;i<34;i++) {
    const a=ahead===null?random()*6.283:ahead+(random()-.5)*2.2, d=near+random()*(far-near), px=x+Math.sin(a)*d, pz=z+Math.cos(a)*d, edge=SETTINGS.gridHalf*2-30;
    if (Math.max(Math.abs(px),Math.abs(pz))>edge || fromBase(px,pz)<MEET.home || Math.hypot(px,pz)<MEET.home || placeAt(px,pz,MEET.place) || shore(px,pz)<14) continue;
    if (sitesAround(px,pz,26).length) continue;
    const r=roadNear(px,pz);
    if (r && r.d<ROAD_KINDS[r.line.kind].half+7 || Object.values(game.homes).some(h=>Math.hypot(h.x-px,h.z-pz)<60)) continue;
    if ([[0,0],[-3,-2],[3,-2],[0,3],[3,2],[-3,2]].some(([dx,dz])=>tooDeep(px+dx,pz+dz) || Math.abs(landHeight(px+dx,pz+dz)-landHeight(px,pz))>1.1)) continue;
    const grown=growthAt(px,pz,6.5);
    if (!grown) return {x:px,z:pz};
    if (grown<least) { least=grown; best={x:px,z:pz}; }
  }
  return best;
}
const closestCamp=(x,z)=>Object.keys(WANDERERS).sort((a,b)=>Math.hypot(PLACES[a].x-x,PLACES[a].z-z)-Math.hypot(PLACES[b].x-x,PLACES[b].z-z))[0];
function guests(kind,group,list,x,z,wide=1.8) {
  return list.map(([name,model,role,weapon],i)=>{ const a=i/list.length*6.283+.6; return makeGuest({id:"meet:"+kind+":"+name,group,name,model,role,weapon,spot:[x+Math.sin(a)*wide,z+Math.cos(a)*wide,x+Math.sin(a)*9,z+Math.cos(a)*9,FIGHTS.has(role)?"guard":"cower"]},group); });
}
const pickSome=(list,n)=>{ const from=[...list], out=[]; while (out.length<n && from.length) out.push(...from.splice(Math.floor(random()*from.length),1)); return out; };
function startMeet(kind,at,more={}) {
  const group=more.group||closestCamp(at.x,at.z), m={kind,x:at.x,z:at.z,day:game.day,group,stage:"wait",people:[],...more};
  if (kind==="stand") m.people=guests(kind,group,[...pickSome(WANDERERS[group].filter(w=>w[2]==="guard"),1+Math.floor(random()*2)),...pickSome(WANDERERS[group].filter(w=>w[2]!=="guard"),1)],m.x,m.z);
  if (kind==="call") m.people=guests(kind,group,pickSome(WANDERERS[group].filter(w=>w[2]!=="guard"),1),m.x,m.z,.1);
  if (kind==="walk") { m.people=guests(kind,group,pickSome(WANDERERS[group],2+Math.floor(random()*2)),m.x,m.z,1); m.way=m.angle; }
  if (kind==="trap") {
    m.group="nest"; m.people=guests(kind,"nest",[["Jay","raider3","raider","club"],["Starling","raider4","boss","bat"],["Magpie Two","raider3","raider","bow"]],m.x,m.z,11);
    for (const p of m.people) p.hiding=true;
    Object.assign(m.people[0],{bait:true,spot:[m.x,m.z,m.x,m.z+4,"cower"],x:m.x,z:m.z});
  }
  if (kind==="camp") { const fresh=TALES.map((_,i)=>i).filter(i=>!game.folk.tales.includes(i)); m.tale=(fresh.length?fresh:TALES.map((_,i)=>i))[Math.floor(random()*(fresh.length||TALES.length))]; }
  game.meet=m;
  return m;
}

// ---------- Every moment ----------

let meetScan=0;
function updateMeet(dt) {
  game.meetRest=Math.max(0,(game.meetRest??0)-dt);
  const m=game.meet, hero=game.hero;
  if (m?.kind==="walk" && m.stage==="on" && !m.talk) walkOn(m,dt);
  if ((meetScan-=dt)>0) return;
  meetScan=.5;
  const {x,z}=surfaceSpot(), under=isUnder(hero.x);
  if (!m) { if (!under && !hero.dead) lookForMeet(x,z); return; }
  const far=under?999:Math.hypot(m.x-x,m.z-z);
  if (m.kind==="visit") { if (nightNow() || game.day>m.day) { if (far<MEET.near) happened("visitleft",m.x,m.z,m.people[0].name); endMeet(); } return; }
  // It is over when you are gone, or when nobody came in time.
  if (m.kind==="call" && m.stage==="wait"?game.day+(nightNow()?.5:0)>m.day+MEET.call.left:far>(m.kind==="call" && m.stage==="wait"?1e9:MEET.end) || game.day>m.day+2) return endMeet();
  if (m.stage==="wait" && far<MEET.wake) wakeMeet(m);
  if (m.stage==="on") goOn(m,far);
}
function endMeet() {
  const m=game.meet;
  if (!m) return;
  game.drops=game.drops.filter(d=>!d.meet || Math.hypot(d.x-surfaceSpot().x,d.z-surfaceSpot().z)<MEET.end*.6);
  game.meet=null;
  game.meetRest=(dayLong()+nightLong())*MEET.rest;
}
// On the way, far from everything, something is just ahead of you.
let wentFrom=null;
function lookForMeet(x,z) {
  if (!wentFrom || wentFrom.game!==game || Math.hypot(wentFrom.x-x,wentFrom.z-z)>200) wentFrom={game,x,z,went:0};
  const went=Math.hypot(x-wentFrom.x,z-wentFrom.z);
  if (went<MEET.look) return;
  const ahead=Math.atan2(x-wentFrom.x,z-wentFrom.z);
  wentFrom={game,x,z,went:wentFrom.went+went};
  if (game.day<MEET.firstDay || game.meetRest>0 || wentFrom.went<MEET.look*2 || fromBase(x,z)<MEET.home*.6 || placeAt(x,z,10) || (hordeDay() && (nightNow() || secondsToHorde()<walkHome()*2+40))) return;
  if (random()>.34) return;
  const at=meetSpot(x,z,MEET.near,MEET.far,ahead);
  if (!at) return;
  const roll=random();
  if (nightNow()) startMeet(roll<.5?"stand":"camp",at);
  else startMeet(roll<.36?"camp":roll<.68?"stand":roll<.88 || game.day<MEET.trap?"walk":"trap",at,{angle:ahead+Math.PI});
}
// A place worth visiting: you have built something there, or patched up the cabin.
const worthVisit=()=>game.houseLevel>0 || !!game.base || game.pieces.size+game.edges.size>=12;
// A trader you have met before comes to your gate for the day, and brings something you are looking for.
function visitHome() {
  if (game.day<MEET.visit.day || hordeDay() || !worthVisit() || random()>MEET.visit.chance) return false;
  const home=baseSpot(), met=["yard","fold"].filter(g=>game.folk.groups[g].met), group=met[Math.floor(random()*met.length)];
  if (!group) return false;
  for (let i=0;i<60;i++) {
    const a=random()*6.283, d=10+i*.25, x=home.x+Math.sin(a)*d, z=home.z+Math.cos(a)*d, back=[x+Math.sin(a+1.2)*2,z+Math.cos(a+1.2)*2];
    if ([[x,z],back].some(([px,pz])=>walkBlocked(px,pz,.6) || tooDeep(px,pz) || siteInside(px,pz)) || landHeight(x,z)-landHeight(home.x,home.z)>2) continue;
    const m=startMeet("visit",{x,z},{group}), list=WANDERERS[group];
    m.people=guests("visit",group,[list.find(w=>w[2]==="trader"),list.find(w=>w[2]==="guard")],x,z,0);
    m.people.forEach((p,n)=>{ p.spot=[...(n?back:[x,z]),home.x,home.z,n?"guard":"stand"]; p.x=p.spot[0]; p.z=p.spot[1]; });
    m.stage="on"; m.since=game.played;
    const goods=stallOf(m.people[0]).goods, p=planNow();
    for (const n of p?planLacks(p):[]) if (worthOf(n.key) && !GATHER[n.key]) goods[n.key]=Math.max(goods[n.key]||0,Math.min(n.need-n.own,20));
    happened("visitor",x,z,[m.people[0].name,group]);
    return true;
  }
  return false;
}
// At dawn somebody may come by, or call on the radio.
function meetDawn() {
  if (!game.meet && visitHome()) return;
  if (game.meet || game.day<MEET.call.day || !game.radio.fixed || game.meetRest>0 || hordeDay() || random()>MEET.call.chance) return;
  const home=baseSpot(), at=meetSpot(home.x,home.z,MEET.call.near,MEET.call.far);
  if (at) { startMeet("call",at); happened("calls",home.x,home.z,game.meet.people[0].name); }
}
const foesAt=m=>game.zombies.filter(q=>q.hp>0 && !q.boss && Math.hypot(q.x-m.x,q.z-m.z)<17);
function crowdAt(m,n,near,far) {
  for (let i=0,left=n;i<n*6 && left;i++) {
    const a=random()*6.283, d=near+random()*(far-near), x=m.x+Math.sin(a)*d, z=m.z+Math.cos(a)*d;
    if (walkBlocked(x,z,.5) || Math.hypot(x-game.hero.x,z-game.hero.z)<14) continue;
    addZombie(random()<.2 && game.day>3?"runner":"walker",x,z,{roam:true,originX:m.x,originZ:m.z,idle:random()*2,rising:0}); left--;
  }
}
function wakeMeet(m) {
  m.stage="on"; m.since=game.played;
  if (m.kind==="stand") { crowdAt(m,Math.min(7,3+Math.floor(game.day/3)),8,13); happened("needhelp",m.x,m.z); }
  if (m.kind==="call") { crowdAt(m,Math.min(8,4+Math.floor(game.day/3)),5,11); happened("needhelp",m.x,m.z); }
  if (m.kind==="camp") {
    const t=TALES[m.tale], lay=LAYS[t.lay];
    // What grew here they cut down or carried away.
    for (const node of [...game.nodes.values()]) if (!node.returnDay && Math.hypot(node.x-m.x,node.z-m.z)<5.6) takeNode(node);
    crowdAt(m,t.risk,3,6);
    dropAt(m.x+lay.bag[0],m.z+lay.bag[1],t.goods.filter(([key])=>ITEMS[key]).map(([key,n])=>({...newStack(key),n:Math.max(1,Math.round(n*game.rules.loot))})));
    Object.assign(game.drops.at(-1),{bag:true,meet:true});
  }
  if (m.kind==="trap") happened("needhelp",m.x,m.z);
}
function goOn(m,far) {
  const hero=game.hero;
  if (m.kind==="stand" || m.kind==="call") {
    if (foesAt(m).length || game.played-m.since<1.5) return;
    const up=m.people.filter(p=>p.awake && !(p.down>0));
    if (!up.length || far>24) return;             // they wait until you are there, or until they are on their feet
    m.stage="over";
    const first=up.sort((a,b)=>gap(a,hero)-gap(b,hero))[0], call=m.kind==="call";
    for (const p of m.people) p.spot[4]="stand";
    first.greet=6; first.mind=0;
    sayAs(first,"saved",true);
    const gift=pickSome(MEET_GIFTS[m.group],call?3:2).map(([key,n])=>({...newStack(key),n:Math.max(1,Math.round(n*game.rules.loot))})), a=Math.atan2(hero.x-first.x,hero.z-first.z);
    dropAt(first.x+Math.sin(a)*.9,first.z+Math.cos(a)*.9,gift);
    Object.assign(game.drops.at(-1),{bag:true});
    earn(m.group,call?14:8,36);
    game.folk.saved+=m.people.length;
    happened("helped",first.x,first.z,[first.name,m.group]);
  }
  if (m.kind==="trap" && !m.sprung && m.people[0].awake && gap(m.people[0],hero)<6.5) {
    m.sprung=true; m.stage="over"; for (const p of m.people) p.hiding=p.bait=false; m.people[0].spot[4]="guard";
    sayAs(m.people[0],"trap",true);
    const u=game.folk.units.nest; u.truce=0; u.rest=0;
    if (followers()<FOLK.pack) { u.hail={left:FOLK.patience,...tollNow()}; if (!u.hail.key) u.hail=null; else happened("hail",m.x,m.z); }
    for (const p of m.people.slice(1)) p.spot=[m.x+(p.spot[0]-m.x)*.3,m.z+(p.spot[1]-m.z)*.3,hero.x,hero.z,"guard"];
  }
}
const MEET_GIFTS={
  landing:[["jerky",3],["rope",2],["arrow",14],["tube",2],["oil",1]],
  yard:[["bolts",10],["fuse",1],["cable",3],["glue",2],["motor",1]],
  fold:[["kit",1],["food",4],["seed",8],["ration",2],["cloth",4]],
};
// Travellers go the way you came from, and past you.
function walkOn(m,dt) {
  if (talkingTo && m.people.includes(talkingTo) || m.people.some(p=>p.plan && p.plan.what!=="home")) return;
  const step=FOLK.walk*dt, x=m.x+Math.sin(m.way)*step, z=m.z+Math.cos(m.way)*step;
  if (tooDeep(x,z,2) || siteWall(x,z,1.5)) { m.way+=.5; return; }
  m.x=x; m.z=z;
  m.people.forEach((p,i)=>{ const back=i*1.7, side=(i%2?1:-1)*(i?.7:0); p.spot=[x-Math.sin(m.way)*back+Math.cos(m.way)*side,z-Math.cos(m.way)*back-Math.sin(m.way)*side,x+Math.sin(m.way)*9,z+Math.cos(m.way)*9,"stand"]; });
}

// ---------- A page to read ----------

function pageInReach() {
  const m=game.meet;
  if (m?.kind!=="camp" || m.stage==="wait") return null;
  const [px,pz]=LAYS[TALES[m.tale].lay].page, x=m.x+px, z=m.z+pz;
  return Math.hypot(game.hero.x-x,game.hero.z-z)<1.7?{kind:"page",x,z,tale:m.tale}:null;
}
// Reading it tells you of another place, once.
function readPage() {
  const m=game.meet, f=game.folk;
  if (!f.tales.includes(m.tale)) f.tales.push(m.tale);
  if (m.read) return null;
  m.read=true;
  const r=rumorFor({x:m.x,z:m.z,id:"page:"+m.tale,group:""});
  if (r) f.rumors=[...f.rumors,{name:r.name,x:r.x,z:r.z,risk:r.risk}].slice(-12);
  return r;
}
const meetLeads=()=>{ const m=game.meet; return m?.kind==="call" && m.stage!=="over"?[{id:"call",name:"Call for help",x:m.x+7*Math.sin(m.day*3),z:m.z+7*Math.cos(m.day*3),size:16,main:true}]:[]; };
