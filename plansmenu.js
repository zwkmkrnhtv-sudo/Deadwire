// Plans on the screen: the small pin beside everything you can build, make or learn, the line under your goal, and the page with what is missing.

const PIN_PATH='<svg viewBox="0 0 24 24"><path d="M6 3h12v18l-6-5-6 5Z"/></svg>';
// The entry of a list, with the pin beside it.
function withPin(entry,kind,key,off=false) {
  const on=planned(kind,key);
  return off?entry:`<div class="plannable">${entry}<button class="planpin" data-plan="${kind}" data-key="${key}" aria-pressed="${on}" title="${on?"Take it off your plans":"Plan this: shows what is missing and where to look"}" aria-label="Plan">${PIN_PATH}</button></div>`;
}
function planPressed(kind,key) {
  if (kind==="way") { const at=planWays.get(key); if (at && markSpot(at.x,at.z)) { trackedPin().name=at.name.slice(0,20); say("Marked on your map: "+at.name); } else say("Remove a pin first. You can have "+MAP_PINS); playSound("click"); return; }
  togglePlan(kind,key);
  planLook={};
  playSound("click");
}
// The line under the goal: what the plan needs next, and where.
function planText() {
  const line=planLine();
  if (!line || game.phase==="night" && hordeDay() || bunkerNow()) return "";
  const first=planFirst(line.plan);
  if (!line.next) return line.name+": "+(first?first.replace(/^L/,"l").replace(/^F/,"f"):"you have everything");
  const {next,way}=line, far=way.at?Math.round(farTo(way.at.x,way.at.z)):0;
  const lead=way.at?(far>12?arrowTo(way.at.x,way.at.z)+" "+far+" m, ":"")+way.text.replace("Try the ",""):way.text;
  return `${line.plan.kind==="cabin"?"Cabin":line.name}: ${itemName(next.key).toLowerCase()}${next.tool?"":" "+next.own+"/"+next.need} · ${lead}`;
}
const planWays=new Map();
function plansHTML() {
  planWays.clear();
  const own=game.plans.filter(planKnown), now=planNow(), list=own.length?own:now?[now]:[];
  const one=p=>{
    const needs=planNeeds(p), lacks=needs.filter(n=>n.own<n.need), what={piece:"Build",recipe:"Make",tech:"Learn",cabin:"Your cabin"}[p.kind], go={piece:"Building",recipe:"Crafting",tech:"Technology",cabin:"Building"}[p.kind];
    return `<section class="plan"><h3>${clean(planName(p))}<em>${what}</em></h3>${planFirst(p)?`<p class="soft">First: ${planFirst(p)}.</p>`:""}${needs.map(n=>{
      const way=n.own<n.need?planWay(n):null, far=way?.at?Math.round(farTo(way.at.x,way.at.z)):0, id=p.kind+":"+p.key+":"+n.key;
      if (way?.at) planWays.set(id,way.at);
      return `<div class="entry ${way?"":"done"}">${itemIcon(n.key)}<span><b>${itemName(n.key)} ${n.tool?"":n.own+"/"+n.need}</b><small>${way?way.text+(way.at?", "+arrowTo(way.at.x,way.at.z)+" "+far+" m":""):"You have it"}</small></span>${way?.at?`<button data-plan="way" data-key="${id}">Show me</button>`:way?"":"<i>✓</i>"}</div>`; }).join("")}
      <div class="row"><button data-go="${go}">${lacks.length?"Open "+go.toLowerCase():"Everything is there. Open "+go.toLowerCase()}</button>${planned(p.kind,p.key)?`<button data-plan="${p.kind}" data-key="${p.key}">Take it off</button>`:""}</div></section>`;
  };
  return `<p class="soft">${list.length?"It counts what you carry and what lies in the stores of your headquarters. People you meet may know where to look.":"Nothing planned. Press the small flag beside anything you can build, make or learn, and you see here what is missing and where to look."}</p><div class="plans">${list.map(one).join("")}</div>`;
}
