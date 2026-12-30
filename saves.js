const options={quality:"Medium",shadows:"Medium",distance:44,master:.75,effects:.8,music:0,sensitivity:7,touch:"Auto"};

// IndexedDB structured cloning preserves Maps, Sets and node references.
// Separate manual checkpoints from the rolling autosave.
let db=null, saveClock=0, started=false, loading=true, savedSlots={};
const VERSION=1;
function statusSave(text) {
  el("saveStatus").textContent=text;
  if (playing && !panel) say(text);
}
function showSaves() {
  for(const key of ["manual","auto"]) {
    const record=savedSlots[key],button=el(key);
    button.hidden=!record;
    button.disabled=record?.version!==VERSION;
    if (record) button.textContent=(key==="auto"?(started?"Load auto":"Continue"):"Load manual")+" · "+(button.disabled?"Other version":"Day "+record.state.day);
  }
  el("save").hidden=!started || game.phase==="lost";
  el("save").disabled=!db;
}
function initSaves() {
  const ready=()=>{
    loading=false;
    showSaves();
    el("playButton").disabled=false;
    el("playButton").textContent=savedSlots.auto?"New game":"Play";
  };
  const failed=()=>{
    db=null;
    statusSave("Storage unavailable · play without saving");
    ready();
  };
  try {
    const request=indexedDB.open("deadwire-survival",1);
    request.onupgradeneeded=()=>request.result.createObjectStore("slots");
    request.onerror=failed;
    request.onblocked=failed;
    request.onsuccess=()=>{
      db=request.result;
      const tx=db.transaction("slots");
      for(const key of ["auto","manual"]) {
        const read=tx.objectStore("slots").get(key);
        read.onsuccess=()=>{if(read.result) savedSlots[key]=read.result;};
      }
      tx.oncomplete=()=>{
        const latest=Object.values(savedSlots).filter(r=>r.version===VERSION).sort((a,b)=>b.date-a.date)[0];
        if(latest) restoreOptions(latest);
        ready();
      };
      tx.onabort=failed;
    };
  } catch { failed(); }
}
function writeSave(key="auto") {
  if (!db || !started || game.phase==="lost") return;
  if (savedSlots[key] && savedSlots[key].version!==VERSION) return statusSave("Different save version · kept intact");
  try {
    const tx=db.transaction("slots","readwrite");
    const table=tx.objectStore("slots");
    table.put({version:VERSION,date:Date.now(),state:game,options,zoom,soundOn},key);
    const copy=table.get(key);
    tx.oncomplete=()=>{
      savedSlots[key]=copy.result;
      showSaves();
      if(key==="manual") statusSave("Manual save complete");
    };
    tx.onabort=()=>statusSave("Save failed · check storage");
    saveClock=0;
  } catch { statusSave("Save failed · check storage"); }
}
function restoreOptions(record) {
  // A save from before the graphics settings changed hasn't chosen one: pick what suits this device.
  Object.assign(options,{auto:true},record.options);
  soundOn=record.soundOn;
  zoom=record.zoom;
  applyOptions();
}
function loadSlot(key) {
  const record=savedSlots[key];
  if(!record || record.version!==VERSION) return;
  game=structuredClone(record.state);
  game.events=[];
  restoreOptions(record);
  letGo();
  resetCamera();
  equip(game.selected);
  saveClock=0;
  playPressed(true);
  say("Day "+game.day+" restored");
}
function applyOptions() {
  setTouch(matchMedia("(pointer:coarse)").matches);
  applyLook();
}
function settingsControls() {
  const fields={
    quality:["Graphics","Auto","Low","Medium","High"], shadows:["Shadows","Off","Medium","High"],
    distance:["View distance",26,62,2], master:["Master volume",0,1,.05],
    effects:["Sound effects",0,1,.05], music:["Music · no soundtrack",0,1,.05],
    sensitivity:["Camera follow",3,14,1], touch:["Controls","Auto","Touch","Keyboard"],
    zoom:["Camera zoom",.6,1.7,.05],
  };
  el("preferences").innerHTML=Object.entries(fields).map(([key,[label,...values]])=>{
    const v=key==="zoom"?zoom:key==="quality" && options.auto?"Auto":options[key];
    const control=typeof values[0]==="number"?
      `<input type="range" min="${values[0]}" max="${values[1]}" step="${values[2]}" value="${v}" id="opt-${key}">`:
      `<select id="opt-${key}">${values.map(value=>`<option ${v===value?"selected":""}>${value}</option>`).join("")}</select>`;
    return `<label>${label}${control}</label>`;
  }).join("");
  el("preferences").onchange=e=>{
    const key=e.target.id.slice(4);
    if(key==="zoom") zoom=Number(e.target.value);
    else if(key==="quality") {
      options.auto=e.target.value==="Auto";
      if(!options.auto) options.quality=e.target.value;
    }
    else {
      if(key==="shadows") options.auto=false;            // their own choice from now on
      options[key]=e.target.type==="range"?Number(e.target.value):e.target.value;
    }
    applyOptions();
    if(started) writeSave();
  };
}
function setupCheckpoints() {
  el("manual").onclick=()=>loadSlot("manual");
  el("auto").onclick=()=>loadSlot("auto");
  el("save").onclick=()=>writeSave("manual");
  el("settings").onclick=()=>{
    const visible=el("preferences").hidden;
    if(visible) settingsControls();
    el("preferences").hidden=!visible;
    el("help").hidden=visible;
    el("settings").textContent=visible?"Done":"Settings";
  };
  addEventListener("pagehide",()=>writeSave());
  initSaves();
}
