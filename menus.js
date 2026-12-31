// The menus over the game: backpack, crafting, building, technology and storage.
// They only read the game and call its rules. The game waits while one is open, but crafting goes on.

const TABS={
  Inventory:["Pack",'<rect x="5" y="5" width="14" height="16" rx="4"/><path d="M9 5V2H15V5 M5 13H19 M9 16H15"/>'],
  Crafting:["Craft",'<path d="M14 7 20 13 M11 4C14 1 19 3 20 6L16 7 17 11C13 12 11 9 11 8L3 17 7 21 13 14"/>'],
  Building:["Build",'<path d="M3 11 12 3 21 11 M5 10V21H19V10 M10 21V14H14V21"/>'],
  Technology:["Tech",'<path d="M8 3H16 M10 3V10L4 20H20L14 10V3 M8 14H16"/>'],
  Map:["Map",'<path d="M3 6 9 3 15 6 21 3V18L15 21 9 18 3 21Z M9 3V18 M15 6V21"/>'],
};
const itemName=key=>ITEMS[key]?.name||SETTINGS.pieces[key]?.name||({repair:"Repair",remove:"Remove",upgrade:"Upgrade"})[key]||key;
const materials=cost=>Object.entries(cost).map(([key,n])=>n+" "+itemName(key).toLowerCase()).join(" + ");
const needsHTML=cost=>Object.entries(cost).map(([key,n])=>`<span class="${have(key)>=n?"":"short"}">${itemName(key)} ${have(key)}/${n}</span>`).join(" ");
const toolsHTML=tools=>(tools||[]).map(key=>`<span class="${toolFor(key)?"":"short"}">${itemName(key)}</span>`).join(" ");
// What is short, and where to look for it.
const lookFor=cost=>{ const key=Object.keys(cost).find(k=>have(k)<cost[k] && whereIs(k)); return key?`<small class="where">${itemName(key)}: look in ${whereIs(key)}</small>`:""; };
const percent=v=>Math.round(v*100)+"%";

let panel="", category="Defense", chosen=null, openBox=null, note="", lastBelt="", craftGroup="All", drawnJobs="";

// ---------- Pictures ----------

const pictures={};
let pictureTaken=false;
function icon(key) {
  if (flat) return `<i class="letter">${itemName(key).slice(0,2)}</i>`;
  if (!pictures[key]) {
    pictures[key]=takePicture(modelsFor(key==="stone" && !ITEMS[key]?"rock":key));
    pictureTaken=true;
  }
  return '<img alt="" src="'+pictures[key]+'">';
}
const pieceIcon=kind=>icon(kind==="stone"?"stoneWall":kind);
const itemIcon=key=>icon(key==="stone"?"rock":key);

// ---------- Slots ----------

function slotHTML(stack,box,i,extra="") {
  const item=ITEMS[stack?.key], picked=chosen && chosen.box===box && chosen.i===String(i);
  return `<button class="slot r${item?.rare||0} ${picked?"chosen":""} ${extra}" data-box="${box}" data-i="${i}" aria-label="${item?item.name:"Empty"}" title="${item?item.name:""}">
    ${stack?itemIcon(stack.key):""}${stack && stackMax(stack.key)>1?`<b>${stack.n}</b>`:item?.gun?.ammo?`<b>${carried(item.gun.ammo)}</b>`:""}
    ${item?.life?`<u class="${lifeShare(stack)<.25?"low":""}"><s style="width:${percent(lifeShare(stack))}"></s></u>`:""}
    ${box==="pack" && i<SETTINGS.belt?`<small>${i+1}</small>`:""}${box==="gear" && !stack?`<em>${WEAR[i]}</em>`:""}</button>`;
}
const slotsOf=box=>box==="pack"?game.slots:box==="box"?openBox.slots:null;
const stackAt=at=>at && (at.box==="gear"?game.gear[at.i]:slotsOf(at.box)?.[at.i]);
const grid=(slots,box,from=0,to=slots.length)=>`<div class="cells">${slots.slice(from,to).map((s,k)=>slotHTML(s,box,k+from,box==="pack" && k+from===game.selected?"equipped":"")).join("")}</div>`;

function syncBelt() {
  const signature=game.slots.slice(0,SETTINGS.belt).map(s=>s?s.key+s.n+":"+Math.ceil(lifeShare(s)*20):"").join()+game.selected+input.tool+(ITEMS[input.tool]?.gun?carried("arrow"):"");
  if (signature===lastBelt) return;
  lastBelt=signature;
  el("tools").innerHTML=game.slots.slice(0,SETTINGS.belt).map((s,i)=>slotHTML(s,"pack",i,i===game.selected?"equipped":"")).join("");
  const placing=building();
  document.body.classList.toggle("placing",placing);
  if (placing) {
    const spec=SETTINGS.pieces[input.tool];
    el("placeName").textContent=itemName(input.tool);
    el("placeCost").innerHTML=spec?needsHTML(priceOf(input.tool)):{repair:"Tap something damaged",remove:"Gives half back",upgrade:"Tap a wall or your house to improve it"}[input.tool];
    el("rotate").hidden=!spec;
  }
  if (pictureTaken) { pictureTaken=false; redraw=true; }
}
let placingPiece=false;                  // "stone" is both a thing and a wall, so remember which is meant
const building=()=>placingPiece;
function equip(i) {
  viewFinger=null;
  placingPiece=false;
  game.selected=i;
  input.tool=game.slots[i]?.key||"";
  input.using=false;
  game.swing=0;
  lastBelt="";
  syncBelt();
}
function startPlacing(kind) {
  closeMenu();
  placingPiece=true;
  input.tool=kind;
  input.using=false;
  game.swing=0;
  lastBelt="";
  syncBelt();
}

// ---------- Opening and closing ----------

function openMenu(name,box=null) {
  if (!playing) return;
  letGo();
  note="";
  openBox=box;
  chosen=null;
  if (!panel) playSound("open");
  panel=name;
  el("overlay").hidden=false;
  document.body.classList.add("menu");
  renderMenu();
  el("content").scrollTop=0;
}
function closeMenu() {
  if (!panel) return;
  panel="";
  chosen=openBox=null;
  el("overlay").hidden=true;
  document.body.classList.remove("menu");
  input.tool=placingPiece?input.tool:game.slots[game.selected]?.key||"";
  lastBelt="";
  redraw=true;
}
const MENUS={Production:productionHTML,Companions:labHTML,Inventory:inventoryHTML,Crafting:craftingHTML,Building:buildingHTML,Technology:techHTML,Storage:storageHTML,Map:mapHTML,Radio:radioHTML};
function renderMenu() {
  const names=Object.entries(TABS);
  el("tabs").innerHTML=names.map(([key,[label,path]])=>`<button data-go="${key}" aria-pressed="${panel===key}" title="${label} (${keyName(keyFor(key))})"><svg viewBox="0 0 24 24">${path}</svg><span>${label}</span></button>`).join("");
  const top=el("content").scrollTop;
  el("content").innerHTML=MENUS[panel]();
  el("content").dataset.menu=panel;
  el("content").scrollTop=top;
  drawnJobs=JSON.stringify(game.jobs.map(j=>[j.key,j.n]));
  // Taking pictures of models borrows the game's own canvas, so draw the waiting scene again.
  if (pictureTaken && !flat) { renderScene(); pictureTaken=false; }
}
// Crafting goes on while you look at a menu.
function menuTick(dt) {
  if (!game.jobs.length) return;
  updateJobs(dt);
  for (const event of game.events.splice(0)) tellPlayer(event);
  if (JSON.stringify(game.jobs.map(j=>[j.key,j.n]))!==drawnJobs) renderMenu();
  else for (const bar of document.querySelectorAll("#content [data-job]")) bar.style.width=percent(jobShare(game.jobs[0]));
}

// ---------- Backpack ----------

function detailHTML(at) {
  const stack=stackAt(at), item=ITEMS[stack?.key];
  if (!item) return `<div class="detail"><p>${note||"Tap a thing to see what it is. Tap another slot to move it there."}</p></div>`;
  const facts=[], act=(what,label)=>`<button data-act="${what}">${label}</button>`, buttons=[];
  if (item.gun) facts.push("Damage "+item.gun.damage,item.gun.reload+" s to load","Range "+item.gun.range+" m",carried(item.gun.ammo)+" arrows");
  if (item.melee) facts.push("Damage "+item.melee.damage,(1/item.melee.time).toFixed(1)+" blows a second","Reach "+item.melee.reach+" m",item.melee.hits>1?"Hits "+item.melee.hits+" at once":"Hits one");
  if (item.throw) facts.push("Throws "+item.throw.range+" m");
  if (item.armor) facts.push("Stops "+percent(item.armor)+" of damage");
  if (item.hunger) facts.push(percent(1-item.hunger)+" less hunger");
  if (item.speed) facts.push((item.speed>1?"+":"")+percent(item.speed-1)+" speed");
  if (item.room) facts.push("+"+item.room+" slots");
  if (item.eat) facts.push("Food +"+item.eat);
  if (item.heal) facts.push("Health +"+item.heal);
  if (item.life) facts.push("Condition "+percent(lifeShare(stack)));
  if (at.box==="gear") buttons.push(act("off","Take off"));
  else {
    if (at.box==="pack" && (item.eat||item.heal)) buttons.push(act("eat",item.eat?"Eat":"Use"));
    if (at.box==="pack" && item.wear) buttons.push(act("wear","Wear"));
    if (at.box==="pack" && openBox) buttons.push(act("send","Store"));
    if (at.box==="box") buttons.push(act("send","Take"));
    if (stack.n>1) buttons.push(act("split","Split"));
    if (at.box==="pack") buttons.push(act("drop","Drop"));
  }
  if (item.life && stack.life<item.life) buttons.push(act("fix","Fix"+(have("patch")?"":" · needs a repair kit")));
  return `<div class="detail"><b class="r${item.rare}">${item.name}${stack.n>1?" ×"+stack.n:""}</b> <small>${item.kind} · ${RARITY[item.rare]}</small>
    <p>${item.about}</p><p class="facts">${facts.join(" · ")}</p>${usesHTML(stack.key)}${note?`<p class="note">${note}</p>`:""}<div class="row">${buttons.join("")}</div></div>`;
}
// What you can do with it now, and what comes later. And where there is more.
function usesHTML(key) {
  const all=usesOf(key), now=all.filter(u=>knows(u.tech)).map(u=>u.name), later=all.length-now.length, where=whereIs(key), tool=ITEMS[key].job;
  return (now.length?`<p class="uses"><b>${tool?"Needed for":"Good for"}</b> ${now.slice(0,6).join(", ")}${now.length>6?" and "+(now.length-6)+" more":""}${later?" · "+later+" more to learn":""}</p>`:later?`<p class="uses"><b>Good for</b> things you haven't learned yet</p>`:"")
    +(where?`<p class="uses"><b>Look in</b> ${where}</p>`:"");
}
function inventoryHTML() {
  const used=game.slots.slice(SETTINGS.belt).filter(Boolean).length;
  return `<div class="split"><div class="side"><h3>Wearing · ${percent(armor())} armor</h3>
    <div class="cells gear">${Object.keys(WEAR).map(w=>slotHTML(game.gear[w],"gear",w)).join("")}</div>${detailHTML(chosen)}</div>
    <div class="main"><h3>In your hands</h3>${grid(game.slots,"pack",0,SETTINGS.belt)}
    <h3>Backpack · ${used} of ${game.slots.length-SETTINGS.belt}<span class="row"><button data-act="sort">Sort</button></span></h3>${grid(game.slots,"pack",SETTINGS.belt)}</div></div>`;
}
// A machine says what it makes and how far it is.
function machineHTML(box) {
  const makes=SETTINGS.pieces[box.kind]?.makes, list=goods=>Object.entries(goods).map(([key,n])=>n+" "+itemName(key).toLowerCase()).join(" and ");
  if(box.kind==="dynamo") return `<div class="detail">Load wood here. One wood fuels 15 seconds of backup power. ${plantControls(box)}</div>`;
  if (!makes) return "";
  return `<div class="detail"><p>${makes.map(m=>"Turns "+list(m.needs)+" into "+list(m.gives)+".").join(" ")} It works while you're away.</p>
    <p class="facts">${plantStatus(box)}</p><div class="row"><button data-act="feed">Fill it from your pack</button></div>${plantControls(box)}</div>`;
}
function storageHTML() {
  return `<div class="split even"><div class="main"><h3>${openBox.kind?pieceName(openBox.kind):"House storage"} · ${openBox.slots.filter(Boolean).length} of ${openBox.slots.length}
      <span class="row"><button data-act="sortBox">Sort</button><button data-act="takeAll">Take all</button></span></h3>${grid(openBox.slots,"box")}${machineHTML(openBox)}</div>
    <div class="main"><h3>Your pack<span class="row"><button data-act="match">Store what's already here</button></span></h3>${grid(game.slots,"pack")}${detailHTML(chosen)}</div></div>`;
}

// ---------- Crafting ----------

const jobShare=job=>job?1-job.left/RECIPES[job.key].time:0;
function craftingHTML() {
  const known=Object.entries(RECIPES).filter(([,r])=>knows(r.tech)), groups=["All",...new Set(known.map(([,r])=>r.group))];
  if (!groups.includes(craftGroup)) craftGroup="All";
  // What you can make right now comes first.
  const list=known.filter(([,r])=>craftGroup==="All"||r.group===craftGroup).sort(([a],[b])=>!!whyNotCraft(a)-!!whyNotCraft(b)).map(([key,r])=>{
    const no=whyNotCraft(key), item=ITEMS[madeBy(key)];
    let most=0;
    if (!no) for (most=1;most<10 && affordable(scaled(r.needs,most+1));) most++;
    return `<div class="entry ${no?"off":""}">${itemIcon(madeBy(key))}<span><b class="r${item.rare}">${item.name}${r.makes>1?" ×"+r.makes:""}</b><small>${needsHTML(r.needs)}${r.tools?" · With "+toolsHTML(r.tools):""}</small>
      <small>${item.about}${item.melee||item.gun?" Damage "+(item.melee||item.gun).damage+".":""} ${r.time}s${r.at?" · "+pieceName(r.at):""}</small>${no==="Need more"?lookFor(r.needs):""}</span>
      <span class="buy">${no?`<i>${no}</i>`:`<button data-craft="${key}" data-n="1">Make</button>${most>1?`<button data-craft="${key}" data-n="${most}">×${most}</button>`:""}`}</span></div>`;
  }).join("");
  const queue=game.jobs.map((job,i)=>`<button class="job" data-cancel="${i}" title="Tap to cancel">${itemIcon(madeBy(job.key))}<b>${job.n}</b>${i?"":`<s data-job style="width:${percent(jobShare(job))}"></s>`}</button>`).join("");
  return `<div class="queue">${queue||"<small>Nothing being made. Up to "+QUEUE+" jobs can wait here.</small>"}${queue?"<small>Tap a job to cancel it</small>":""}</div>
    <div class="tabs">${groups.map(g=>`<button data-group="${g}" aria-pressed="${g===craftGroup}">${g}</button>`).join("")}</div><div class="list">${list}</div>`;
}

// ---------- Building and technology ----------

function pieceFacts(kind) {
  const s=SETTINGS.pieces[kind], facts=["Health "+healthOf(kind)];
  if (s.reload) facts.push("Damage "+s.damage,"Range "+s.range+" m"); else if (s.damage) facts.push("Damage "+s.damage);
  if (s.trap && s.slow) facts.push("Slows to "+percent(s.slow));
  if (s.holds) facts.push("Holds "+s.holds+" s");
  if (s.next) facts.push("Upgrades to "+pieceName(s.next).toLowerCase());
  if (s.slots) facts.push(s.slots+" slots");
  if (s.size) facts.push(s.size.join(" by ")+" squares");
  return facts.join(" · ");
}
// Your cabin and its next step, on top of the list.
function cabinHTML() {
  const now=HOUSE_LEVELS[game.houseLevel||0], next=nextHouse();
  if (!next) return `<div class="entry done"><span><b>${now.name}</b><small>${now.about}</small></span><i>Finished</i></div>`;
  const step=game.houseLevel+1, no=whyNotHouse();
  if (step>1 && !flat) houseModels("cabin"+step);
  return `<button class="entry ${no?"off":""}" data-act="cabin">${pieceIcon("home"+step)}<span><b>Your cabin: ${next.name.toLowerCase()}</b><small>${needsHTML(houseCost())}${next.tools?" · With "+toolsHTML(next.tools):""}</small>${no==="Need more"?lookFor(houseCost()):""}
    <small>${next.about}</small><small>${next.gives} · Health ${next.hp}</small></span><i>${no==="Need more"?"":no||"Build it"}</i></button>${note?`<p class="note">${note}</p>`:""}`;
}
function buildingHTML() {
  const all=Object.entries(SETTINGS.pieces).filter(([,s])=>s.cat), tabs=CATEGORIES.filter(c=>all.some(([,s])=>s.cat===c));
  if (!tabs.includes(category)) category=tabs[0];
  const cards=all.filter(([,s])=>s.cat===category).map(([kind,s])=>{
    const lacks=s.find && !found(s.find), locked=!knows(s.tech) || lacks, ok=!locked && affordable(priceOf(kind)) && !missingTool(s.tools);
    return `<button class="entry ${ok?"":"off"}" data-place="${kind}" ${locked?"disabled":""}>${pieceIcon(kind)}<span><b>${s.name}</b><small>${needsHTML(priceOf(kind))}${s.tools?" · With "+toolsHTML(s.tools):""}</small>${locked?"":lookFor(priceOf(kind))}
      <small>${s.about}</small><small>${pieceFacts(kind)}</small></span>${locked?`<i>${lacks?"Find "+FINDS[s.find].name.toLowerCase():"Learn "+TECHS[s.tech].name}</i>`:""}</button>`;
  }).join("");
  return `<div class="tabs"><button data-place="repair">Repair</button><button data-place="upgrade">Upgrade</button><button data-place="remove">Remove</button></div>
    <div class="tabs">${tabs.map(k=>`<button data-tab="${k}" aria-pressed="${category===k}">${k}</button>`).join("")}</div><div class="list">${category==="Structures"?cabinHTML():""}${cards}</div>`;
}
function techHTML() {
  const banner=game.decoded?`<div class="row big"><button data-go="Companions">${game.crew.length?"Companions":"Laboratory"}</button></div>`:"";
  const industry=knows("Machines") || knows("Grid")?'<div class="row big"><button data-go="Production">Production</button></div>':"";
  return industry+banner+BRANCHES.map(branch=>{
    if(branch==="Zombie research" && !game.decoded) return "";
    const list=Object.entries(TECHS).filter(([,t])=>t.branch===branch);
    if (!list.length) return "";
    return `<h3>${branch}</h3><div class="list">`+list.map(([key,t])=>{
      const no=whyNotLearn(key), needs=(t.needs||[]).filter(n=>!game.learned.has(n)).map(n=>TECHS[n].name);
      return `<button class="entry ${no==="Learned"?"done":no?"off":""}" data-tech="${key}" ${no?"disabled":""}><span><b>${t.name}</b><small>${t.about}</small>
        <small>${no==="Learned"?"":needs.length?"First: "+needs.join(", "):t.find && !found(t.find)?"First find: "+FINDS[t.find].name.toLowerCase():needsHTML(techCost(key))}</small>${no==="Need more"?lookFor(techCost(key)):""}</span><i>${no==="Learned"?"Learned":no==="Locked"?"Locked":no||"Learn"}</i></button>`;
    }).join("")+"</div>";
  }).join("");
}

// ---------- What the buttons do ----------

const ACT={
  eat:at=>consume(+at.i)||(note="You don't need that now."),
  wear:at=>{ if (!wear(+at.i)) note="Your pack is too full to swap that."; else chosen=null; },
  off:at=>{ if (!takeOff(at.i)) note="Your pack is too full. Make room first."; else chosen=null; },
  fix:at=>fixStack(stackAt(at))||(note="You need a repair kit. Make one under Craft."),
  split:at=>splitStack(+at.i,slotsOf(at.box))||(note="No empty slot."),
  drop:at=>{ dropStack(+at.i); chosen=null; },
  send:at=>{ const [a,b]=at.box==="pack"?[game.slots,openBox.slots]:[openBox.slots,game.slots]; if (!sendStack(+at.i,a,b)) note="No room there."; else chosen=null; },
  sort:()=>{ sortSlots(game.slots,SETTINGS.belt); chosen=null; },
  sortBox:()=>{ sortSlots(openBox.slots); chosen=null; },
  takeAll:()=>{ openBox.slots.forEach((_,i)=>sendStack(i,openBox.slots,game.slots)); chosen=null; },
  feed:()=>{ const wants=SETTINGS.pieces[openBox.kind].makes.flatMap(m=>Object.keys(m.needs)); let any=false; game.slots.forEach((s,i)=>{ if (s && wants.includes(s.key)) any=sendStack(i,game.slots,openBox.slots)||any; }); if (!any) note="You have nothing it can use."; chosen=null; },
  cabin:()=>{ const no=whyNotHouse(); if (no) note=no; else if (upgradeHouse()) { closeMenu(); say(HOUSE_LEVELS[game.houseLevel].name+". "+HOUSE_LEVELS[game.houseLevel].gives); } },
  match:()=>{ stashMatching(openBox.slots); chosen=null; },
};
// Moves between any two places, clothes included. True when something happened.
function moveBetween(from,to) {
  if (from.box==="gear" && to.box==="gear") return false;
  if (to.box==="gear") {
    if (from.box!=="pack" || ITEMS[stackAt(from)?.key]?.wear!==to.i) { note="That doesn't go there."; return false; }
    return wear(+from.i);
  }
  if (from.box==="gear") return takeOff(from.i);
  return moveStack(+from.i,+to.i,slotsOf(from.box),slotsOf(to.box));
}
function tapSlot(at,quick) {
  note="";
  if (quick && openBox && stackAt(at)) { ACT.send(at); chosen=null; }
  else if (!chosen) chosen=stackAt(at)?at:null;
  else if (chosen.box===at.box && chosen.i===at.i) chosen=null;
  else { if (moveBetween(chosen,at)) playSound("click"); chosen=null; }
  renderMenu();
}

function setupMenus() {
  el("tools").onclick=e=>{ const b=e.target.closest("button"); if (b) equip(+b.dataset.i); };
  el("cancel").onclick=()=>equip(game.selected);
  el("done").onclick=closeMenu;
  for (const button of document.querySelectorAll("[data-panel]")) button.onclick=()=>openMenu(button.dataset.panel);
  el("overlay").onclick=e=>{ if (e.target===el("overlay")) closeMenu(); };
  el("tabs").onclick=e=>{ const b=e.target.closest("button"); if (b) openMenu(b.dataset.go); };
  const content=el("content");
  // With a mouse, drag a thing to where it should go.
  let drag=null;
  const slotUnder=(x,y)=>document.elementFromPoint(x,y)?.closest?.("#content .slot");
  content.addEventListener("pointerdown",e=>{
    const s=e.target.closest(".slot");
    if (s && e.pointerType==="mouse" && e.button===0 && stackAt(s.dataset)) drag={at:{...s.dataset},x:e.clientX,y:e.clientY,ghost:null,html:s.querySelector("img,.letter")?.outerHTML||""};
  });
  addEventListener("pointermove",e=>{
    if (!drag) return;
    if (!drag.ghost && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6) { drag.ghost=document.createElement("div"); drag.ghost.id="ghost"; drag.ghost.innerHTML=drag.html; document.body.append(drag.ghost); }
    if (drag.ghost) drag.ghost.style.transform=`translate(${e.clientX-24}px,${e.clientY-24}px)`;
  });
  let dragged=false;
  addEventListener("pointerup",e=>{
    if (!drag) return;
    const {at,ghost}=drag;
    drag=null;
    if (!ghost) return;
    ghost.remove();
    dragged=true; setTimeout(()=>dragged=false,0);
    const to=slotUnder(e.clientX,e.clientY);
    note="";
    if (to && panel) { moveBetween(at,{...to.dataset}); playSound("click"); }
    chosen=null;
    if (panel) renderMenu();
  });
  content.onclick=e=>{
    if(panel==="Map" && handleMapClick(e)) return;
    const button=e.target.closest("button");
    if (!button || button.disabled || dragged) return;
    const {box,i,act,go,tab,group,place,tech,craft,n,cancel,radio}=button.dataset;
    if(button.dataset.machine) {
      const p=game.pieces.get(button.dataset.at);
      if(p) setMachine(p,button.dataset.machine);
      renderMenu();
      return;
    }
    if(button.dataset.lab) {
      labPressed(button.dataset.lab,+button.dataset.member);
      renderMenu();
      return;
    }
    if (box) return tapSlot({box,i},e.shiftKey);
    note="";
    playSound("click");
    if (go) return openMenu(go);
    if (act) { ACT[act](chosen); if (!panel) return; }
    if (tab) { category=tab; el("content").scrollTop=0; }
    if (group) { craftGroup=group; el("content").scrollTop=0; }
    if (place) return startPlacing(place);
    if (radio) { radioPressed(radio); for (const event of game.events.splice(0)) tellPlayer(event); }
    if (tech) research(tech);
    if (craft) beginRecipe(craft,+n);
    if (cancel) cancelJob(+cancel);
    renderMenu();
  };
}

// Both screens use the same subject list. The game is paused during selection.
function labHTML() {
  const cells=pods(), free=cells.filter(p=>!p.subject).length, target=linkTarget();
  const stores=[...game.pieces].filter(([,p])=>p.kind==="partsBin");
  const button=(action,label,i,ok=true)=>`<button data-lab="${action}" data-member="${i}" ${ok?"":"disabled"}>${label}</button>`;
  return `<h3>${game.crew.length?"Companions":"Laboratory"} · ${game.crew.filter(c=>!c.special).length}/${CREW.limit}${game.crew.some(c=>c.special)?" and Seven":""}</h3>
    <div class="entry"><span><b>Containment · ${cells.length-free}/${cells.length}</b>
    <small>Within ${CREW.reach} m of a walker or runner, link it to a free containment module. Fit modules beside a modification station with a workstation built.</small></span></div>
    <div class="row big">${button("capture",target?"Link "+target.kind:"No target",0,!!target && !!free && knows("Containment"))}
    <button data-go="Technology">Research</button><button data-go="Map">Map</button></div>
    ${game.crew.length>1?`<h3>Everyone</h3><div class="row lab">${["Follow","Hold",...(knows("Command")?["Home","Guard"]:[])].map(key=>button("all:"+key,key==="Home"?"Return home":key==="Hold"?"Hold here":key,0)).join("")}</div>`:""}
    ${note?`<p class="static">${clean(note)}</p>`:""}`+subjects().map((c,i)=>{
    const active=game.crew.includes(c), near=gap(c,game.hero)<=CREW.reach;
    const ready=labReady() && (!active || near);
    const command=key=>button(key,key==="Home"?"Return home":key==="Hold"?"Hold here":key,i);
    return `<h3>${clean(c.name)} · ${clean(c.kind)}</h3>
      <div class="entry"><span><b>${clean(c.task)} · ${c.condition}% · ${c.xp} XP</b>
      <small>${active?clean(c.role)+" · "+Math.round(gap(c,game.hero))+" m away":"Contained"} · ${paceOf(c)} m/s · Cargo ${loadOf(c)}/${limitOf(c)} ${clean(materials(c.cargo))}</small>
      <small>${c.modules.map(m=>RIGS[m].name).join(" · ")} · ${CREW.slots-c.modules.length} slots free</small></span></div>
      ${active?`<div class="row lab"><input aria-label="Companion name" maxlength="18" id="name${i}" value="${clean(c.name)}">${button("rename","Rename",i)}</div>
       <div class="row lab">${["Follow","Hold","Cancel",...(knows("Command")?["Home","Guard"]:[])].map(command).join("")}</div>
       <div class="row lab">${["wood","stone","scrap"].map(k=>button("load:"+k,"Give 5 "+k,i,near&&carried(k)>=5&&loadOf(c)+5<=limitOf(c))).join("")}
       ${button("unload","Take cargo",i,near&&!!loadOf(c))}</div>
       ${c.modules.includes("worker")?`<p>Gather within ${CREW.workRadius} m of your position. Deliver to a component store. For crops, research Irrigation and stock the store with seeds.</p>
         ${stores.length?`<div class="row lab"><select aria-label="Delivery store" id="box${i}">${stores.map(([key,p])=>`<option value="${key}" ${key===c.job?.store?"selected":""}>Store ${p.x}, ${p.z}</option>`).join("")}</select>
         ${button("tree","Gather wood",i)}${button("rock","Gather stone",i)}${button("farm","Tend crops",i,knows("Agriculture"))}</div>`:"Build component storage first."}`:""}`:""}
      <h3>Modification · ${ready?"Connected":"Visit station"}</h3>
      ${ready && c.modules.length>1?`<small>Removal frees a slot. Materials are spent.</small><div class="row lab">${c.modules.filter(m=>m!=="link").map(m=>button("detach:"+m,"Remove "+RIGS[m].name,i)).join("")}</div>`:""}
      <div class="list">${Object.entries(RIGS).filter(([k,m])=>!c.modules.includes(k) && (active || k==="link") && (!TECHS[m.need].find || found(TECHS[m.need].find))).map(([k,m])=>
        `<button class="entry" data-member="${i}" data-lab="fit:${k}" ${ready && knows(m.need) && affordable(m.cost) && c.modules.length<CREW.slots && (active || !crewFull())?"":"disabled"}>
        <span><b>${m.name}</b><small>${m.about} · ${TECHS[m.need].name}</small><small>${needsHTML(m.cost)}</small></span><i>Install</i></button>`).join("")}</div>
      <div class="row lab">${button("repair","Service · "+materials(CREW.service),i,ready&&c.condition<100&&affordable(CREW.service))}</div>`;
  }).join("");
}
function labPressed(action,i) {
  note="";
  if(action==="capture") { contain(); return; }
  if(action.startsWith("all:")) { orderAll(action.slice(4)); return; }
  const c=subjects()[i];
  if(!c) return;
  const [op,key]=action.split(":");
  if(op==="detach") { if(!detachRig(c,key)) note="Unload cargo first"; return; }
  if(op==="fit") { fitRig(c,key); return; }
  if(op==="repair" && labReady() && pay(CREW.service)) { c.condition=100; return; }
  if(op==="rename") { c.name=el("name"+i).value.trim().slice(0,18)||c.name; return; }
  if(op==="load") {
    if(carried(key)>=5 && loadOf(c)+5<=limitOf(c)) {
      takeFrom(game.slots,key,5); c.cargo[key]=(c.cargo[key]||0)+5;
    }
    return;
  }
  if(op==="unload") {
    if(receive(c.cargo)) c.cargo={}; else note="Backpack full";
    return;
  }
  if(op==="tree" || op==="rock" || op==="farm") {
    if(!issueOrder(c,"Gather",op,el("box"+i).value)) note="Choose an outdoor gathering area";
  } else issueOrder(c,op);
}

// Snapshot of the settlement while menus pause the world.
function plantStatus(p) {
  if(p.paused) return "Paused";
  if(p.kind==="bank") return Math.floor(p.charge||0)+" / "+POWER.capacity+" kJ";
  if(p.kind==="solarRack") return game.phase==="day"?"Generating · "+POWER.solar+" kW":"Night · no sunlight";
  if(p.kind==="dynamo") return (p.powered?"Running":"Backup")+" · "+countBox(p.slots,"wood")+" wood · "+(p.fuel||0)+" s in burner";
  if(p.kind==="conveyor") {
    const route=conveyorRoute(p);
    if(!route) return p.powered?"Moving":"Check alignment or upstream belt";
    if(route.line.some(b=>b.paused)) return "Line paused";
    if(!p.powered && !shipment(route)) return "Check input or free space";
    return (p.powered?"Moving":"Needs power")+" · "+pieceName(route.from.kind)+" → "+pieceName(route.to.kind);
  }
  const spec=SETTINGS.pieces[p.kind], job=p.job && spec.makes[p.job-1];
  if(!job && !nextJob(p)) {
    const missing=Object.entries(activeRecipes(p)[0].needs).filter(([k,n])=>countBox(p.slots,k)<n);
    return missing.length?"Needs "+missing.map(([k])=>itemName(k)).join(", "):"Output full";
  }
  if(spec.kw && !p.powered) return "Waiting for "+spec.kw+" kW";
  return job?"Working · "+percent(1-Math.max(0,p.left)/job.time):"Starting";
}
function plantControls(p) {
  const spec=SETTINGS.pieces[p.kind], recipes=spec.makes||[];
  const control=(key,label,off=false)=>`<button data-machine="${key}" data-at="${p.cx},${p.cz}" ${off?"disabled":""}>${label}</button>`;
  const modes=recipes.length>1?control(0,"Auto",!p.recipe)+recipes.map((r,i)=>control(i+1,itemName(Object.keys(r.gives)[0]),p.recipe===i+1)).join(""):"";
  const upgrade=recipes.length && knows("Lines") && !p.motor?control("upgrade","Upgrade · "+materials(POWER.upgrade),!affordable(POWER.upgrade)):"";
  return `<div class="row lab">${control("pause",p.paused?"Resume":"Pause")}${modes}${upgrade}${panel==="Storage"?'<button data-go="Production">Production</button>':""}</div>`;
}
function productionHTML() {
  const card=p=>{
    const spec=SETTINGS.pieces[p.kind];
    const rates=spec.makes?activeRecipes(p).map(r=>materials(r.gives)+" / "+(r.time/(p.motor?POWER.boost:1)).toFixed(1)+" s").join(" · "):"";
    const cargo=p.slots?.filter(Boolean).map(s=>s.n+" "+itemName(s.key)).join(", ");
    return `<div class="entry"><span><b>${spec.name} · ${p.x}, ${p.z}</b>
      <small>${plantStatus(p)}</small><small>${rates}</small><small>${cargo||""}</small>${plantControls(p)}</span></div>`;
  };
  const networks=powerIslands().map((group,i)=>{
    const total=fn=>group.reduce((sum,p)=>sum+(p.paused?0:fn(p)),0);
    const capacity=total(p=>p.kind==="dynamo" && (p.fuel || countBox(p.slots,"wood"))?POWER.generator:p.kind==="solarRack" && game.phase==="day"?POWER.solar:0);
    const use=total(p=>p.powered?SETTINGS.pieces[p.kind].kw||0:0);
    return `<h3>Grid ${i+1} · ${use} kW used · ${capacity} kW available · ${Math.floor(total(p=>p.charge||0))} kJ stored</h3><div class="list">${group.map(card).join("")}</div>`;
  });
  const manual=[...game.pieces.values()].filter(p=>SETTINGS.pieces[p.kind].makes && !SETTINGS.pieces[p.kind].grid);
  return `<h3>Settlement production</h3><p class="facts">Power links across 10 m. Solar runs by day. Batteries supply shortages before generators burn wood. Use straight rows of arrows between storage and machines. Rotate before placement. Switching recipes restarts the batch.</p>
    ${networks.join("") || '<p>Research Settlement power and build a solar rack or wood generator.</p>'}
    ${manual.length?`<h3>Independent machines</h3><div class="list">${manual.map(card).join("")}</div>`:""}
    ${game.crew.filter(c=>c.job).map(c=>`<p>${clean(c.name)} · ${clean(c.task)} → store ${clean(c.job.store)}</p>`).join("")}`;
}
