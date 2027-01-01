// How many companions you can lead, the teams they are in, and two of their jobs: carrying and scouting.
// Following, guarding, gathering and farming are in rules.js and friends.js.

// ---------- How many ----------

// It grows with what you learn. The first one is alone for a while.
const LEAD={ Control:1, Command:1, Augment:1, Teams:2, Resonance:3 };
const MAST={ each:3, most:8 };           // masts with power carry your orders further
const mastsUp=()=>{ let n=0; for (const p of game.pieces.values()) if (p.kind==="controlMast" && p.powered) n++; return Math.min(MAST.most,n); };
const crewLimit=()=>Object.entries(LEAD).reduce((n,[tech,more])=>n+(knows(tech)?more:0),0)+mastsUp()*MAST.each;
const LEAD_ALWAYS=LEAD.Control+LEAD.Command+LEAD.Augment+LEAD.Teams;      // these need no mast
// Whoever is over the limit, because a mast has no power, stands still until the signal is back (updateCrew).
const crewCount=()=>game.crew.filter(c=>!c.special).length;         // Seven is extra
const crewFull=()=>crewCount()>=crewLimit();
const nextLead=()=>Object.keys(LEAD).find(tech=>!knows(tech) && (!TECHS[tech].find || found(TECHS[tech].find)));

const TEAMS=[1,2,3];
const inTeam=n=>game.crew.filter(c=>!n || (c.team||0)===n);

// ---------- Carrying ----------

const HAUL={ load:20, stock:5 };         // how much at a time, and for how many jobs a machine is kept filled
const haulTargets=store=>[...game.pieces].filter(([key,p])=>p.slots && key!==store && p.kind!=="partsBin" || p.kind==="partsBin" && key!==store);
// What a building wants from the store, and what is ready to be taken out of it.
function wantsOf(piece) {
  const burns=SETTINGS.pieces[piece.kind].burns;
  if (burns) return Object.fromEntries(Object.keys(burns).map(key=>[key,HAUL.stock*2]));
  const list=activeRecipes(piece), wants={};
  for (const job of list||[]) for (const [key,n] of Object.entries(job.needs)) wants[key]=Math.max(wants[key]||0,n*HAUL.stock);
  return wants;
}
// What is finished in there. A tool or a gun that you left in a machine stays: on the way it would turn into a new one.
const readyIn=piece=>activeRecipes(piece) && piece.slots.find(s=>s && !ITEMS[s.key].life && !(s.key in wantsOf(piece)));
function haulStep(c,dt) {
  const j=c.job, box=game.pieces.get(j.store), goal=game.pieces.get(j.target);
  if (!box?.slots || !goal?.slots) { c.task="Needs a new place"; return; }
  const reach=(piece,what)=>{ c.task=what; if (farFrom(piece,c.x,c.z)<=1.15 && sameRoom(c,piece)) { c.path=[]; return true; } crewWalk(c,piece,dt,1); return false; };
  if (loadOf(c)) {
    const to=j.out?box:goal;
    if (!reach(to,"Bringing "+Object.keys(c.cargo).map(k=>ITEMS[k].name.toLowerCase()).join(", "))) return;
    const trial=copySlots(to.slots), left={};
    for (const [key,n] of Object.entries(c.cargo)) { const rest=putIn(trial,newStack(key,n)); if (rest) left[key]=rest; }
    to.slots=trial; c.cargo=left;
    if (loadOf(c)) { c.task="No room there"; c.delay=1.5; } else { c.xp++; if (++j.trips%8===0) c.condition=Math.max(0,c.condition-1); }
    return;
  }
  const room=Math.min(HAUL.load,limitOf(c));
  const ready=readyIn(goal);
  if (ready) {                           // finished goods first
    if (!reach(goal,"Collecting "+ITEMS[ready.key].name.toLowerCase())) return;
    const n=Math.min(room,ready.n); takeFrom(goal.slots,ready.key,n); c.cargo={ [ready.key]:n }; j.out=true;
    return;
  }
  const machine=!!activeRecipes(goal) || !!SETTINGS.pieces[goal.kind].burns, wants=wantsOf(goal);
  const key=machine?Object.keys(wants).find(k=>countBox(goal.slots,k)<wants[k] && countBox(box.slots,k)):box.slots.find(s=>s && !ITEMS[s.key].life && putIn(copySlots(goal.slots),{key:s.key,n:1})===0)?.key;
  if (!key) { if (reach(box,"Waiting for goods")) c.delay=1.5; return; }
  if (!reach(box,"Fetching "+ITEMS[key].name.toLowerCase())) return;
  const n=Math.min(room,countBox(box.slots,key),machine?wants[key]*2:room);
  takeFrom(box.slots,key,n); c.cargo={ [key]:n }; j.out=false;
}

// ---------- Scouting ----------

// A scout leaves the settlement and comes back with news. While it is away it stands for nothing here.
const SCOUT={ least:35, perMetre:.22, sees:34, wear:12, back:6 };
const seenAt=(x,z)=>game.seen.has(Math.floor(x/SEEN)+","+Math.floor(z/SEEN));
const seeAround=(x,z,far)=>{ for (let a=x-far;a<=x+far;a+=SEEN) for (let b=z-far;b<=z+far;b+=SEEN) if (Math.hypot(a-x,b-z)<=far) game.seen.add(Math.floor(a/SEEN)+","+Math.floor(b/SEEN)); };
function scoutGoal() {                   // the closest place that nobody has seen, or else a dark part of the map
  const {x,z}=surfaceSpot(), taken=game.crew.filter(c=>c.away).map(c=>c.away);
  const free=(a,b)=>!seenAt(a,b) && !taken.some(t=>Math.hypot(t.x-a,t.z-b)<40);
  const sites=sitesAround(x,z,420).filter(s=>free(s[2],s[3])).sort((a,b)=>Math.hypot(a[2]-x,a[3]-z)-Math.hypot(b[2]-x,b[3]-z));
  if (sites.length) return { x:sites[0][2], z:sites[0][3] };
  for (let i=0;i<60;i++) { const far=120+i*6, way=random()*6.283, a=x+Math.sin(way)*far, b=z+Math.cos(way)*far; if (Math.max(Math.abs(a),Math.abs(b))<MAP-10 && free(a,b)) return { x:a, z:b }; }
  return null;
}
function sendScout(c) {
  if (!c.modules.includes("scout") || levelOf(c.x) || isUnder(c.x) || c.condition<=SCOUT.wear) return false;
  const goal=scoutGoal();
  if (!goal) return false;
  const far=Math.hypot(goal.x-c.x,goal.z-c.z);
  Object.assign(c,{ away:{ ...goal, fromX:c.x, fromZ:c.z, left:SCOUT.least+far*SCOUT.perMetre }, anchor:crewPoint(c), order:"Scout", role:"Scout", task:"Scouting", path:[] });
  delete c.job;
  return true;
}
const DANGER=["Quiet","A few infected","Infected around","Many infected","Very dangerous"];
function scoutBack(c,empty=false) {
  const {x,z,fromX,fromZ}=c.away;
  delete c.away;
  c.order="Hold"; c.task="Hold"; c.x=fromX; c.z=fromZ;
  if (!crewClear(c.x,c.z)) clearNode(c);
  if (empty) return;
  seeAround(x,z,SCOUT.sees);
  for (let k=.15;k<1;k+=.12) seeAround(fromX+(x-fromX)*k,fromZ+(z-fromZ)*k,12);
  const found=sitesAround(x,z,SCOUT.sees).filter(s=>Math.hypot(s[2]-x,s[3]-z)<SCOUT.sees), main=found[0], place=main && Object.entries(PLACES).find(([,p])=>outside(p,main[2],main[3])<0);
  const danger=main?DANGER[Math.min(4,Math.max(0,place?4:main[4]))]:DANGER[0], goods=main?PLACE_WORDS[lootPlace({x:main[2],z:main[3]})]:"";
  c.condition=Math.max(1,c.condition-SCOUT.wear); c.xp+=3;
  c.news=main?`${place?place[1].name:main[0]}. ${danger}.${goods && !place?" Like other "+goods+".":""}`:"Only woods and fields out there.";
  if (main && random()<.6) { const [key]=Object.entries(PLACE_LOOT.street)[Math.floor(random()*5)]; c.cargo[key]=(c.cargo[key]||0)+1; }
  happened("scouted",c.x,c.z,c.name+" is back: "+c.news);
}
function scoutStep(c,dt) {
  c.away.left-=dt;
  if (c.away.left<=0) scoutBack(c);
}
