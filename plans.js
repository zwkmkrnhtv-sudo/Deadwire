// Plans: what you want to build, make or learn next. A plan knows what is still missing and where it can be found,
// so a walk into town is for something. Only rules. What you see of it is in plansmenu.js.
// A plan is {kind,key}: a piece, a recipe, a technology, or the next step of your cabin.

const PLAN={ most:3, kinds:["piece","recipe","tech","cabin"] };
const planSame=(a,b)=>a.kind===b.kind && a.key===b.key;
const planned=(kind,key)=>game.plans.some(p=>planSame(p,{kind,key}));
function planKnown(p) {
  return p && (p.kind==="piece"?!!SETTINGS.pieces[p.key]?.cat:p.kind==="recipe"?!!RECIPES[p.key]:p.kind==="tech"?!!TECHS[p.key] && !game.learned.has(p.key):p.kind==="cabin" && !!nextHouse());
}
const readPlans=list=>(Array.isArray(list)?list:[]).filter(p=>p && PLAN.kinds.includes(p.kind) && typeof p.key==="string").slice(0,PLAN.most).map(({kind,key})=>({kind,key}));
// Puts something on the list, or takes it off. The newest stands first, and a fourth pushes the oldest out.
function togglePlan(kind,key) {
  const p={kind,key};
  if (planned(kind,key)) game.plans=game.plans.filter(q=>!planSame(p,q));
  else if (planKnown(p)) game.plans=[p,...game.plans].slice(0,PLAN.most);
  return planned(kind,key);
}
// Built, made or learned: off the list.
function planDone(kind,key) {
  if (!game.plans?.length || !planned(kind,key)) return;
  togglePlan(kind,key);
  happened("plandone",game.hero.x,game.hero.z,{kind,key});
}
const thingName=key=>ITEMS[key]?.name||key;
const planName=p=>p.kind==="piece"?pieceName(p.key):p.kind==="recipe"?thingName(madeBy(p.key)):p.kind==="tech"?TECHS[p.key].name:"Your cabin: "+(nextHouse()?.name||"").toLowerCase();
const planCost=p=>p.kind==="piece"?priceOf(p.key):p.kind==="recipe"?RECIPES[p.key].needs:p.kind==="tech"?techCost(p.key):houseCost()||{};
const planTools=p=>(p.kind==="piece"?SETTINGS.pieces[p.key].tools:p.kind==="recipe"?RECIPES[p.key].tools:p.kind==="cabin"?nextHouse()?.tools:null)||[];

// ---------- What is missing ----------

// What you carry, and what lies in the stores of your headquarters, wherever you are.
const inStores=(boxes,key)=>boxes.reduce((sum,slots)=>sum+countIn(slots,key),0);
function planNeeds(p) {
  const boxes=[game.slots,...storesAt(game.base||"")];
  const list=Object.entries(planCost(p)).map(([key,need])=>({key,need,own:inStores(boxes,key)}));
  for (const key of planTools(p)) if (!list.some(n=>n.key===key)) list.push({key,need:1,own:toolFor(key) || inStores(boxes,key) || IN_TOOLBOX.includes(key) && inStores(boxes,"toolbox")?1:0,tool:true});
  return list;
}
const planLacks=p=>planNeeds(p).filter(n=>n.own<n.need);
// What you have to learn or find before you can even start.
function planFirst(p) {
  const s=p.kind==="piece"?SETTINGS.pieces[p.key]:p.kind==="recipe"?RECIPES[p.key]:p.kind==="cabin"?nextHouse():TECHS[p.key], need=p.kind==="tech"?s.needs?.find(t=>!game.learned.has(t)):knows(s.tech)?"":s.tech;
  return need?"Learn "+TECHS[need].name:s.find && !found(s.find)?"Find "+FINDS[s.find].name.toLowerCase():"";
}
// The steps of the first days that are about building something show what they need, even without a plan of your own.
const GOAL_PLANS={ "Build a workbench":{kind:"piece",key:"bench"}, "Get a hammer, nails and glass, and patch up your cabin":{kind:"cabin",key:"cabin"}, "Patch up your cabin: open Build":{kind:"cabin",key:"cabin"}, "Build a sawmill. Learn First machines":{kind:"piece",key:"sawmill"}, "Rebuild your cabin":{kind:"cabin",key:"cabin"}, "Build a turret":{kind:"piece",key:"turret"}, "Make your cabin bigger":{kind:"cabin",key:"cabin"} };
function planNow() {
  const own=game.plans.find(planKnown);
  if (own) return own;
  const p=GOAL_PLANS[GOALS[game.goal]?.[0]];
  return p && planKnown(p) && (p.kind!=="piece" || knows(SETTINGS.pieces[p.key].tech))?p:null;
}

// ---------- Where it can be found ----------

const GATHER={ wood:"Chop trees", stone:"Break rocks", ore:"Break ore", fiber:"Cut herbs and hay", berry:"Pick berries", mushroom:"Pick mushrooms", seed:"Pick herbs and berries", scrap:"Take wrecks and scrap piles apart", meat:"Hunt animals", hide:"Hunt animals", egg:"Your hens lay them, and growers trade them", phaseCore:"Site Twelve and the bunkers have one" };
// How many of something a box holds on average, in one kind of place.
const shareOf={};
function oftenIn(key,place,kind) {
  const list=shareOf[place+":"+kind]||=(()=>{
    const all=lootTable(place,kind), sum=all.reduce((n,[,w])=>n+w,0), box=BOXES[kind], rolls=(box.rolls[0]+box.rolls[1])/2, out={};
    for (const [k,w] of all) { const [a,b]=ITEMS[k].find||[1,1]; out[k]=w/sum*rolls*(a+b)/2; }
    for (const [k,n] of Object.entries(SETTINGS.yields[kind]||{})) out[k]=(out[k]||0)+n;
    for (const [k,n] of Object.entries(SETTINGS.finds[kind]||{})) out[k]=(out[k]||0)+n;
    return out;
  })();
  return list[key]||0;
}
// Every box in every building: what it is, which square it stands on, and what kind of room that is. Worked out once.
let boxesIn=null;
function boxesOf(house) {
  boxesIn||=new Map();
  if (boxesIn.has(house)) return boxesIn.get(house);
  const list=[], taken=new Set();
  for (const floor of house.plan.floors) for (const [kind,i,j,,wasI=i,wasJ=j] of floor.plan.loot) {
    const x0=house.ox+floor.level*PAGE, at=Math.floor(x0/2+wasI)+","+Math.floor(house.oz/2+wasJ);
    if (!BOXES[kind] || taken.has(at)) continue;                // one box on a square, the first one
    taken.add(at);
    list.push([kind,at,lootPlace({x:x0+i*2,z:house.oz+j*2})]);
  }
  boxesIn.set(house,list);
  return list;
}
// What you could still get out of a building, without the boxes you have been through.
const leftIn=(house,key)=>boxesOf(house).reduce((sum,[kind,at,place])=>sum+(game.taken.has(at)?0:oftenIn(key,place,kind)),0);
const seenHouse=h=>game.seen.has(Math.floor(h.x/SEEN)+","+Math.floor(h.z/SEEN)) || !!game.visited[h.name];
const houseWord=h=>PLACE_WORDS_ONE[listOf(h)]||"building";
const PLACE_WORDS_ONE={ house:"house", garage:"garage", hardware:"hardware store", grocer:"grocer", diner:"diner", clinic:"clinic", farm:"barn", factory:"workshop", heavy:"factory", electric:"radio shop", police:"police station", church:"church", lab:"lab", science:"laboratory", school:"school", books:"bookshop", ranger:"ranger station", boats:"boathouse", army:"military building" };
// The best building for it: much of it, and not far. near: where from. known: only those you have seen, or only those you have not.
function bestHouse(key,need,near,known=true,far=1e9) {
  let best=null, top=0;
  for (const h of HOUSES) {
    const d=Math.hypot(h.x-near.x,h.z-near.z);
    if (d>far || seenHouse(h)!==known || h.name in game.homes || h.name.includes("Site Twelve")) continue;
    const worth=Math.min(need,leftIn(h,key));
    if (worth<.12 || worth/(d+70)<=top) continue;
    top=worth/(d+70); best=h;
  }
  return best;
}
// One way to get a thing: {text, at}. at is a spot to walk to, when there is one.
function planWay(n) {
  const {key}=n, missing=n.need-n.own, recipe=Object.entries(RECIPES).find(([k,r])=>madeBy(k)===key && knows(r.tech)), mill=Object.entries(SETTINGS.pieces).find(([,s])=>s.makes?.some?.(m=>m.gives?.[key]));
  if (GATHER[key]) return {text:GATHER[key]};
  if (recipe && (n.tool || Object.keys(recipe[1].needs).every(k=>have(k)>=recipe[1].needs[k]))) return {text:"You can make it"};
  const me=surfaceSpot(), h=bestHouse(key,missing,me), d=h?Math.hypot(h.x-me.x,h.z-me.z):1e9;
  const stall=Object.keys(WARES).find(g=>game.folk.groups[g].met && PLACES[g]?.camp && WARES[g].has.some(([from,k])=>k===key && from<=game.folk.groups[g].standing));
  if (h && (!stall || d<Math.hypot(PLACES[stall].x-me.x,PLACES[stall].z-me.z)+60)) return {text:"Try the "+houseWord(h),at:{x:h.x,z:h.z,name:h.name}};
  if (stall) return {text:"They trade it at "+PLACES[stall].name,at:{x:PLACES[stall].x,z:PLACES[stall].z,name:PLACES[stall].name}};
  if (recipe) return {text:"Made under Craft"};
  if (mill) return {text:"A "+pieceName(mill[0]).toLowerCase()+" makes it"};
  const where=whereIs(key);
  return {text:where?"Look in "+where:"Explore further"};
}
// The one thing to look for next, looked up again now and then and not at every picture.
let planLook={};
function planLine() {
  if (planLook.game===game && Math.abs(game.played-planLook.at)<.4 && planLook.size===game.plans.length+game.goal*9) return planLook.line;
  const p=planNow(), at=game.played, size=game.plans.length+game.goal*9;
  if (!p) { planLook={game,at,size,line:null}; return null; }
  const lacks=planLacks(p), mark=p.kind+p.key+lacks.map(n=>n.key+n.own).join()+game.taken.size+":"+Math.floor(game.played/6);
  if (planLook.game===game && planLook.mark===mark) { planLook.at=at; return planLook.line; }
  const n=[...lacks].sort((a,b)=>!!GATHER[a.key]-!!GATHER[b.key] || (b.need-b.own)/b.need-(a.need-a.own)/a.need)[0];
  const line={plan:p,name:planName(p),lacks,next:n||null,way:n?planWay(n):null};
  planLook={game,at,size,mark,line};
  return line;
}
// You picked something up. Is it for a plan? Says which one, and how far you are.
function planNews(goods) {
  const p=planNow();
  if (!p) return "";
  const needs=planNeeds(p), hit=needs.find(n=>goods[n.key]>0 && n.own-goods[n.key]<n.need);
  if (!hit) return "";
  return needs.every(n=>n.own>=n.need)?"You have everything for it: "+planName(p):planName(p)+": "+thingName(hit.key).toLowerCase()+" "+Math.min(hit.own,hit.need)+" of "+hit.need;
}

// ---------- Somebody who knows ----------

// What you would ask people for: the first missing thing that lies in houses.
function planWish() {
  const p=planNow();
  return p?planLacks(p).find(n=>!GATHER[n.key] && whereIs(n.key))||null:null;
}
// They know a building you have not seen yet where there is some. Like any other question, one a day each.
function askWhere(p) {
  const n=planWish();
  if (!n || p.asked===game.day) return null;
  const h=bestHouse(n.key,n.need-n.own,p,false,700);
  if (!h) return null;
  p.asked=game.day;
  const r={name:h.name,x:h.x,z:h.z,risk:"house"};
  game.folk.rumors=[...game.folk.rumors.filter(q=>q.name!==r.name),r].slice(-12);
  return {...r,key:n.key,word:houseWord(h)};
}
