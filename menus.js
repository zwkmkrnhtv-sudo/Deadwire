// Plain HTML controls shared by touch and mouse. All menus suspend the simulation.
const BUILD = {
  Structures: ["wall","stone","gate","repair","remove","Foundation","Floor"],
  Defense: ["spikes","turret"],
  Farming: ["plot","Irrigator"],
  Manufacturing: ["bench","Assembler"],
  Power: ["Generator","Battery"],
  Storage: ["Storage crate","Warehouse"],
  Research: ["Laboratory","Modification station"],
};
const pictures = {};
const itemName = key => ITEMS[key]?.[0] || SETTINGS.pieces[key]?.name || ({repair:"Repair",remove:"Remove"})[key] || key;
let panel = "", category = "Structures", source = null, lastBelt = "";

function icon(key) {
  if (!pictures[key]) {
    const model = key === "stone" ? "rock" : key;
    pictures[key] = takePicture(modelsFor(model));
  }
  return '<img alt="" src="' + pictures[key] + '">';
}

function slot(i) {
  const key = game.slots[i];
  const content = key ? icon(key) + ((GEAR.healing[key] || key in SETTINGS.start) ? '<b>'+game.stock[key]+'</b>' : '') : '';
  const label = key ? itemName(key) : "Empty";
  return `<button class="slot ${source === i ? "chosen" : i === game.selected ? "equipped" : ""}"
    data-slot="${i}" title="${label}" aria-label="${label} slot ${i+1}">${content}
    ${i<6 ? '<small>'+(i+1)+'</small>' : ''}</button>`;
}

function syncBelt() {
  const signature = game.slots.slice(0,6).map(k=>k+":"+game.stock[k]).join() + game.selected + input.tool;
  if (signature === lastBelt) return;
  lastBelt = signature;
  el("tools").innerHTML = GEAR.belt.map((_,i)=>slot(i)).join("");
  el("tools").classList.toggle("placing", building());
  el("cancel").hidden = !building();
  el("cancel").textContent = itemName(input.tool) + " · Cancel";
}

function building() {
  return !!SETTINGS.pieces[input.tool] || ["remove","repair"].includes(input.tool);
}

function equip(i) {
  viewFinger = null;
  game.selected = i;
  input.tool = game.slots[i] || "";
  input.using = false;
  game.swing = 0;
  syncBelt();
}

function openMenu(name) {
  if (!playing) return;
  letGo();
  panel = name;
  source = null;
  el("overlay").hidden = false;
  el("heading").textContent = name;
  renderMenu();
  el("content").scrollTop = 0;
}

function closeMenu() {
  panel = "";
  source = null;
  el("overlay").hidden = true;
  if (!building()) equip(game.selected);
  lastBelt = "";
}

function inventoryHTML() {
  const cells = game.slots.map((_,i)=>slot(i));
  const key = game.slots[source ?? game.selected];
  const description = key ? '<b>'+itemName(key)+'</b> · '+ITEMS[key][1] : 'Empty slot';
  return `<div class="detail">${description}<br>${source === null ? "Choose an item, then tap a destination." : "Tap a slot to swap or tap again to deselect."}</div>
    <div class="cells">${cells.slice(0,6).join("")}</div>
    <h3>Backpack · ${game.slots.slice(6).filter(Boolean).length} / ${GEAR.capacity}</h3>
    <div class="cells">${cells.slice(6).join("")}</div>`;
}

function buildingHTML() {
  const tabs = Object.keys(BUILD).map(k=>`<button data-tab="${k}" aria-pressed="${category===k}">${k}</button>`).join("");
  const cards = BUILD[category].map(key=>{
    const spec = SETTINGS.pieces[key];
    const available = spec || ["repair","remove"].includes(key);
    const ok = available && (!spec || affordable(spec.cost));
    const cost = spec ? materials(spec.cost) : key==="repair" ? "Costs materials" : "Half refund";
    return `<button class="entry" data-place="${key}" ${ok?"":"disabled"}>
      ${available ? icon(key === "stone" ? "stoneWall" : key) : '<span class="lock">—</span>'}
      <span>${key === "stone" ? "Stone wall" : itemName(key)}<small>${available ? cost : "Coming soon"}</small></span>
      <strong>${ok?"Ready":available?"Need more":"Locked"}</strong></button>`;
  }).join("");
  return '<div class="tabs">'+tabs+'</div>'+cards;
}

function techHTML() {
  return Object.entries(TECH).map(([key,[name,desc,cost,prior,locked]])=>{
    const done = game.learned.has(key);
    const ready = !done && !locked && (!prior || game.learned.has(prior)) && affordable(cost);
    return `<button class="entry" data-tech="${key}" ${ready?"":"disabled"}>
      <span><small>${key}</small>${name}<small>${desc}<br>Requires ${prior || "no prior research"} · ${materials(cost)}</small></span>
      <strong>${locked?"Coming soon":done?"Learned":ready?"Research":"Locked"}</strong></button>`;
  }).join("");
}

function renderMenu() {
  let html;
  if (panel === "Inventory") html = inventoryHTML();
  if (panel === "Building") html = buildingHTML();
  if (panel === "Technology") html = techHTML();
  if (panel === "Workbench") html = Object.entries(GEAR.recipes).map(([key,cost])=>
    `<button class="entry" data-craft="${key}" ${affordable(cost)?"":"disabled"}>${icon(key)}
    <span>${itemName(key)} · ${game.stock[key]||0} owned<small>${materials(cost)}</small></span>
    <strong>${affordable(cost)?"Craft":"Need more"}</strong></button>`).join("");
  el("content").innerHTML = html;
  // Thumbnail rendering temporarily uses the game canvas. Restore the paused scene.
  renderer.render(scene, camera);
  el("supplies").textContent = materials(Object.fromEntries(Object.keys(SETTINGS.start).map(k=>[k,game.stock[k]])));
}

function setupMenus() {
  el("tools").onclick = e=>{
    const button = e.target.closest("button");
    if (button) equip(+button.dataset.slot);
  };
  el("cancel").onclick = ()=>equip(game.selected);
  for (const button of document.querySelectorAll("[data-panel]")) button.onclick = ()=>openMenu(button.dataset.panel);
  el("close").onclick = closeMenu;
  el("overlay").onclick = e=>{
    if (e.target === el("overlay")) closeMenu();
  };
  el("content").onclick = e=>{
    const button = e.target.closest("button");
    if (!button || button.disabled) return;
    const {slot,tab,place,tech,craft:recipe} = button.dataset;
    if (slot !== undefined) {
      if (source === null) source = game.slots[+slot] ? +slot : null;
      else { moveStack(source,+slot); source = null; }
    }
    if (tab) category = tab;
    if (place) {
      closeMenu();
      input.tool = place;
      game.swing = 0;
      say(document.body.classList.contains("touch") ? "Drag to preview · Lift to place" :
        "Click ground to " + (SETTINGS.pieces[place] ? "build" : place));
      return;
    }
    if (tech) research(tech);
    if (recipe) craft(recipe);
    renderMenu();
  };
}
