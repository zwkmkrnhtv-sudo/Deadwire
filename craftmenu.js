// The crafting page: what you can make as pictures, and beside it the chosen thing with everything it takes, what is missing,
// and where that comes from. Also the page with all your goods, and the filter over your pack.

let craftShown="", craftCount=1, wanted="";
const UNKNOWN="Not learned yet", CRAFT_MOST=20;

// As many as you have the things for, and as the queue takes at once.
const mostOf=key=>Math.min(CRAFT_MOST,...Object.entries(RECIPES[key].needs).filter(([,n])=>n>0).map(([k,n])=>Math.floor(have(k)/n)));
const findHTML=hint=>`<input id="find" type="search" placeholder="${hint}" value="${clean(wanted)}" autocomplete="off" aria-label="${hint}">`;
// Hides what doesn't match the word you typed. Without drawing the page again, so you can go on typing.
function showFound() {
  const word=wanted.trim().toLowerCase(), page=el("content");
  if (!page.querySelector?.("#find")) return;
  let any=false;
  for (const one of page.querySelectorAll("[data-words]")) { one.hidden=!!word && !one.dataset.words.includes(word); any||=!one.hidden; }
  const none=page.querySelector("#nothing"); if (none) none.hidden=any;
}
const wordsFor=(key,needs={})=>clean([itemName(key),ITEMS[key].kind,...Object.keys(needs).map(itemName)].join(" ").toLowerCase());

function craftingHTML() {
  const all=Object.entries(RECIPES), known=all.filter(([,r])=>knows(r.tech)), later=all.filter(([,r])=>!knows(r.tech));
  const groups=["All",...new Set(known.map(([,r])=>r.group)),...(later.length?[UNKNOWN]:[])];
  if (!groups.includes(craftGroup)) craftGroup="All";
  // What you can make right now comes first.
  const list=craftGroup===UNKNOWN?later:known.filter(([,r])=>craftGroup==="All"||r.group===craftGroup).sort(([a],[b])=>!!whyNotCraft(a)-!!whyNotCraft(b));
  if (!list.some(([key])=>key===craftShown)) { craftShown=list[0]?.[0]||""; craftCount=1; }
  const tiles=list.map(([key,r])=>{
    const no=whyNotCraft(key), item=madeBy(key);
    return `<button class="tile ${no?"off":""}" data-recipe="${key}" data-words="${wordsFor(item,r.needs)}" aria-pressed="${key===craftShown}">${itemIcon(item)}<b class="r${ITEMS[item].rare}">${itemName(item)}</b>${r.makes>1?`<i>×${r.makes}</i>`:""}${planned("recipe",key)?'<u title="On your plans"></u>':""}</button>`;
  }).join("");
  const queue=game.jobs.map((job,i)=>`<button class="job" data-cancel="${i}" title="Tap to cancel">${itemIcon(madeBy(job.key))}<b>${job.n}</b>${i?"":`<s data-job style="width:${percent(jobShare(job))}"></s>`}</button>`).join("");
  return `${queue?`<div class="queue">${queue}<small>Tap a job to cancel it. You get everything back.</small></div>`:""}
    <div class="tabs">${groups.map(g=>`<button data-group="${g}" aria-pressed="${g===craftGroup}">${g}</button>`).join("")}${findHTML("Search")}</div>
    <div class="craft"><div class="tiles">${tiles}<p id="nothing" class="static" hidden>Nothing by that name here.</p></div>${craftShown?recipeHTML(craftShown):""}</div>`;
}

// Everything about one recipe.
function recipeHTML(key) {
  const r=RECIPES[key], made=madeBy(key), item=ITEMS[made], no=whyNotCraft(key), learn=!knows(r.tech), most=Math.max(1,mostOf(key));
  craftCount=Math.max(1,Math.min(craftCount,most));
  const facts=[], n=craftCount, pack=have(made);
  if (item.melee || item.gun) facts.push("Damage "+(item.melee||item.gun).damage);
  if (item.armor) facts.push("Stops "+percent(item.armor)+" of damage");
  if (item.room) facts.push("+"+item.room+" slots");
  if (item.eat) facts.push("Food +"+item.eat);
  if (item.heal) facts.push("Health +"+item.heal);
  if (item.mount) facts.push(item.mount.good,item.mount.bad);
  facts.push(...careFacts(item)); if (pack) facts.push("You have "+pack);
  const needs=Object.entries(r.needs).filter(([,x])=>x>0).map(([k,x])=>needHTML(k,x*n)).join("");
  const tools=toolRows(r.tools);
  const place=r.at?`<li class="${nearby(r.at)?"":"short"}">${pieceIcon(r.at)}<span><b>${pieceName(r.at)}</b><small>${nearby(r.at)?"Right beside you":anyBuilt(r.at)?"Stand beside yours":"Build one first"}</small></span><em>${nearby(r.at)?"✓":"–"}</em></li>`:"";
  return `<div class="recipe-card"><div class="who">${itemIcon(made)}<div><b class="r${item.rare}">${item.name}${r.makes>1?" ×"+r.makes:""}</b><small>${item.kind} · ${RARITY[item.rare]}</small><p>${item.about}</p>${facts.length?`<p class="facts">${facts.join(" · ")}</p>`:""}</div></div>
    <ul class="needlist">${needs}${tools}${place}</ul>
    ${learn?`<div class="make"><span><b>First learn ${TECHS[r.tech].name}</b></span><button data-go="Technology">Technology</button></div>`
      :`<div class="make">${most>1?`<button data-count="-1" aria-label="One less" ${n<2?"disabled":""}>−</button><output>${n}</output><button data-count="1" aria-label="One more" ${n>=most?"disabled":""}>+</button><button data-count="most" ${n>=most?"disabled":""}>Most</button>`:""}
      ${no && no!=="Queue full"?`<span class="why">${no==="Need more"?"Something is missing":no}</span>`:no?`<span class="why">${QUEUE} jobs are waiting already</span>`:`<button class="go" data-craft="${key}" data-n="${n}">Make${n>1?" "+n:""} · ${+(r.time*n).toFixed(1)} s</button>`}
      <button class="plan" data-plan="recipe" data-key="${key}" aria-pressed="${planned("recipe",key)}">${planned("recipe",key)?"On your plans":"Plan it"}</button></div>`}
    ${usesHTML(made,true)}</div>`;
}
const toolRows=list=>(list||[]).map(k=>{ const ok=toolFor(k); return `<li class="${ok?"":"short"}">${itemIcon(k)}<span><b>${itemName(k)}</b><small>${ok?"You have it. It isn't used up":whereIs(k)?"Look in "+whereIs(k):"You need this tool"}</small></span><em>${ok?"✓":"–"}</em></li>`; }).join("");
// One ingredient: how many you have, where they are, and how to get more.
function needHTML(key,n) {
  const mine=carried(key), all=have(key), ok=all>=n, from=Object.keys(RECIPES).find(k=>madeBy(k)===key && knows(RECIPES[k].tech)), short=n-all;
  const where=all>mine?mine?mine+" in your pack, "+(all-mine)+" in storage":"In storage close by":mine?"In your pack":"";
  const batch=from?Math.ceil(short/(RECIPES[from].makes||1)):0, can=from && !ok && !whyNotCraft(from,batch);
  return `<li class="${ok?"":"short"}">${itemIcon(key)}<span><b>${itemName(key)}</b><small>${ok?where:can?"You can make "+(short===1?"it":"them"):from?"Made by hand, but something for it is missing":whereIs(key)?"Look in "+whereIs(key):where||"You have none"}</small><s class="bar"><i style="width:${percent(Math.min(1,all/n))}"></i></s></span>
    ${!ok && can?`<button data-craft="${from}" data-n="${batch}">Make ${batch*(RECIPES[from].makes||1)}</button>`:!ok && from?`<button data-recipe="${from}">Show</button>`:""}<em>${all}/${n}</em></li>`;
}
// ---------- Building: the same kind of page ----------

let pieceShown="";
function piecesHTML(list) {
  const state=([kind,s])=>{ const lacks=s.find && !found(s.find); return !knows(s.tech)||lacks?2:affordable(priceOf(kind)) && !missingTool(s.tools)?0:1; };
  const all=list.map(one=>[...one,state(one)]).sort((a,b)=>(a[2]===2)-(b[2]===2));
  if (!all.some(([kind])=>kind===pieceShown)) pieceShown=all[0]?.[0]||"";
  return `<div class="craft"><div class="tiles">${all.map(([kind,s,at])=>`<button class="tile ${at?"off":""} ${at===2?"unknown":""}" data-piece="${kind}" data-words="${clean((s.name+" "+s.cat+" "+s.about).toLowerCase())}" aria-pressed="${kind===pieceShown}">${pieceIcon(kind)}<b>${s.name}</b>${planned("piece",kind)?'<u title="On your plans"></u>':""}</button>`).join("")}<p id="nothing" class="static" hidden>Nothing by that name here.</p></div>${pieceShown?pieceHTML(pieceShown):""}</div>`;
}
function pieceHTML(kind) {
  const s=SETTINGS.pieces[kind], lacks=s.find && !found(s.find), locked=!knows(s.tech)||lacks, price=priceOf(kind), ok=!locked && affordable(price) && !missingTool(s.tools);
  const facts=pieceFacts(kind)+(s.kw?" · Uses "+s.kw+" kW":"")+(s.output?" · Gives up to "+s.output+" kW":"");
  const makes=s.makes?`<div class="recipes">${s.makes.map(r=>`<span class="recipe">${goodsHTML(r.needs)||"<small>from the ground</small>"}<em>›</em>${goodsHTML(r.gives)}<small>${r.time} s</small></span>`).join("")}</div>`:"";
  return `<div class="recipe-card"><div class="who">${pieceIcon(kind)}<div><b>${s.name}</b><small>${s.cat}</small><p>${s.about}</p><p class="facts">${facts}</p></div></div>
    <ul class="needlist">${Object.entries(price).filter(([,n])=>n>0).map(([k,n])=>needHTML(k,n)).join("")}${toolRows(s.tools)}</ul>${makes}
    <div class="make">${locked?`<span class="why">${lacks?"First find: "+FINDS[s.find].name.toLowerCase():"First learn "+TECHS[s.tech].name}</span><button data-go="Technology">Technology</button>`:`<button class="go" data-place="${kind}">Place it${ok?"":" · something is missing"}</button>`}
      <button class="plan" data-plan="piece" data-key="${kind}" aria-pressed="${planned("piece",kind)}">${planned("piece",kind)?"On your plans":"Plan it"}</button></div></div>`;
}

// Gives true when the button was one of these.
function craftPressed({ recipe, count, piece }) {
  if (piece) { if (piece===pieceShown && !matchMedia("(max-width:760px)").matches) startPlacing(piece); pieceShown=piece; return true; }
  if (recipe) { craftShown=recipe; craftCount=1; if (!knows(RECIPES[recipe].tech)) craftGroup=UNKNOWN; else if (craftGroup!=="All" && RECIPES[recipe].group!==craftGroup) craftGroup="All"; return true; }
  if (count) { craftCount=count==="most"?mostOf(craftShown):craftCount+ +count; return true; }
  return false;
}

// ---------- The filter over your pack ----------

const SHELVES={ care:["Food and medicine",["Food","Medical"]], fight:["Weapons",["Weapons","Gun parts","Ammunition"]], wear:["Clothes",["Clothing"]], tool:["Tools",["Tools"]], build:["Materials",["Materials","Parts","Supplies"]] };
let shelf="";
const shelfOf=key=>Object.keys(SHELVES).find(k=>SHELVES[k][1].includes(ITEMS[key].kind))||"build";
const kindsHTML=()=>`<div class="kinds" data-shelf="${shelf}"><button data-shelf="" aria-pressed="${!shelf}">All</button>${Object.entries(SHELVES).map(([k,[name]])=>`<button data-shelf="${k}" aria-pressed="${shelf===k}">${name}</button>`).join("")}</div>`;

// ---------- All your goods ----------

// Every kind of thing in your pack and in every store and machine, how many there are, and where.
function allGoods() {
  const goods=new Map(), add=(slots,name,box,near)=>{ for (const s of slots) if (s) { const g=goods.get(s.key)||goods.set(s.key,{ key:s.key, n:0, at:new Map() }).get(s.key), a=g.at.get(box)||g.at.set(box,{ name, n:0, near, box }).get(box); g.n+=s.n; a.n+=s.n; } };
  add(game.slots,"Your pack",game,false);
  const close=new Set(linked());
  add(game.chest.slots,"House storage",game.chest,close.has(game.chest));
  for (const p of game.pieces.values()) if (p.slots) add(p.slots,pieceName(p.kind)+", "+whereFrom(p),p,close.has(p));
  const order=Object.keys(ITEMS);
  return [...goods.values()].sort((a,b)=>KINDS.indexOf(ITEMS[a.key].kind)-KINDS.indexOf(ITEMS[b.key].kind) || order.indexOf(a.key)-order.indexOf(b.key));
}
function stockHTML() {
  const list=allGoods().filter(g=>!shelf || shelfOf(g.key)===shelf);
  return `<h3>All your goods · ${list.length} kinds<span class="row"><button data-go="Inventory">Your pack</button></span></h3>
    <div class="tabs">${findHTML("Search your goods")}</div>${kindsHTML()}
    <div class="list">${list.map(g=>{ const at=[...g.at.values()].sort((a,b)=>b.n-a.n), close=at.some(a=>a.near); return `<div class="entry" data-words="${wordsFor(g.key)}">${itemIcon(g.key)}<span><b class="r${ITEMS[g.key].rare}">${itemName(g.key)} ×${g.n}</b>${at.slice(0,3).map(a=>`<small>${a.n} · ${a.name}</small>`).join("")}${at.length>3?`<small>and ${at.length-3} more places</small>`:""}</span>${close?`<button data-fetch="${g.key}">Take</button>`:""}</div>`; }).join("")||'<p class="static">Nothing yet.</p>'}<p id="nothing" class="static" hidden>You have nothing like that.</p></div>`;
}
// Takes one stack out of the closest store into your pack.
function fetchGoods(key) {
  for (const box of linked()) { const i=box.slots.findIndex(s=>s?.key===key); if (i>=0) return sendStack(i,box.slots,game.slots); }
  return false;
}
