// Keeps games and settings in the browser (IndexedDB). state.js turns a game into text and back.
//
// Every game has its own place, 1 to 6. A place holds up to three records:
//   "1/auto"  the newest autosave      "1/prev"  an older autosave, in case the newest is bad
//   "1/manual" the one you saved yourself
// The records "auto" and "manual" from version 0.4 and 0.5 are copied into place 1 and then left alone.

const options={
  quality:"Medium", auto:true, shadows:"Medium", brightness:1, distance:44, sharpness:1, plants:1, frames:0,
  master:.75, effects:.8, ambience:.7, music:.5,
  sensitivity:7, zoom:1, tilt:51, touch:"Auto", keys:{}, shake:true, steer:"car", marks:false,
  text:1, plain:false, hues:"usual", calm:false, runTap:false,      // Comfort
};
const SLOTS=6, PREV_AFTER=240000;       // the older autosave is at least four minutes older
let db=null, saveClock=0, started=false, loading=true;
let place=1, records={};

function statusSave(text) {
  el("saveStatus").textContent=text;
  if (playing && !panel) say(text);
}
const newest=()=>Object.entries(records).filter(([key,r])=>r.state && !endOf(key[0])).sort((a,b)=>b[1].date-a[1].date)[0];
const inPlace=n=>["manual","auto","prev"].map(kind=>[kind,records[n+"/"+kind]]).filter(([,r])=>r);
// A Hardcore world that has ended: its last record. The others of that world can't be played any more.
const endOf=n=>inPlace(n).find(([,r])=>r.over);
const freePlace=()=>{ for (let n=1;n<=SLOTS;n++) if (!inPlace(n).length) return n; return 0; };

function initSaves(done) {
  const failed=()=>{
    db=null; loading=false;
    done("This browser can't keep saves right now. You can still play, and save to a file.");
  };
  try {
    const request=indexedDB.open("deadwire-survival",1);
    request.onupgradeneeded=()=>request.result.createObjectStore("slots");
    request.onerror=request.onblocked=failed;
    request.onsuccess=()=>{
      db=request.result;
      const tx=db.transaction("slots"), table=tx.objectStore("slots"), found={};
      const list=table.openCursor();
      list.onsuccess=()=>{ const at=list.result; if (at) { found[at.key]=at.value; at.continue(); } };
      tx.oncomplete=()=>{
        let note="";
        for (const [key,value] of Object.entries(found)) if (/^\d\/(auto|prev|manual)$/.test(key)) records[key]=value;
        if (found.options) Object.assign(options,found.options);
        if (!found.moved) note=moveOld(found);
        applyOptions();
        loading=false;
        navigator.storage?.persist?.().catch?.(()=>{});         // ask the browser not to clear them
        done(note);
      };
      tx.onabort=failed;
    };
  } catch { failed(); }
}
function moveOld(found) {
  const put={moved:true};
  let note="";
  for (const kind of ["auto","manual"]) {
    const old=found[kind];
    if (!old?.state) continue;
    try {
      const state=makeWhole(structuredClone(old.state));
      put["1/"+kind]=records["1/"+kind]=recordOf(state,old.date);
      note="Your game from the last version is here.";
    } catch (error) { console.error(error); note="An old save could not be read. It was left as it is."; }
    if (old.options) {
      const {quality,shadows,distance,master,effects,sensitivity,touch}=old.options;
      Object.assign(options,{quality,shadows,distance,master,effects,sensitivity,touch,auto:old.options.auto!==false},Number.isFinite(old.zoom)?{zoom:old.zoom}:{});
    }
  }
  store(put);
  return note;
}
function store(entries,then,fail) {
  if (!db) return fail?.();
  try {
    const tx=db.transaction("slots","readwrite"), table=tx.objectStore("slots");
    for (const [key,value] of Object.entries(entries)) value===null?table.delete(key):table.put(value,key);
    tx.oncomplete=()=>then?.();
    tx.onabort=tx.onerror=()=>fail?.(tx.error);
  } catch (error) { console.error(error); fail?.(error); }
}
function recordOf(state=game,date=Date.now(),picture="") {
  return { version:STATE_VERSION, date, picture, name:state.name||"", day:state.day, difficulty:state.difficulty, mode:state.mode, over:!!state.over,
    played:Math.round(state.played||0), state:packGame(state) };
}
function writeSave(kind="auto") {
  if (kind==="auto" && dropped===game) return;             // you deleted this world: only your own Save brings it back
  if (!started || game.phase==="lost" || game.over && endOf(place)) return;
  if (dropped===game) { const free=freePlace(); if (!free) return statusSave("All six places are full. Delete one first."); place=free; dropped=null; }
  saveClock=0;
  const key=place+"/"+kind, last=records[key], record=recordOf(game,Date.now(),kind==="manual"?snapshot():last?.picture||snapshot());
  const put={[key]:record}, older=records[place+"/prev"];
  if (kind==="auto" && last && (!older || last.date-older.date>PREV_AFTER)) put[place+"/prev"]=last;
  Object.assign(records,put);
  if (!db) { if (kind==="manual") statusSave("Saved for this session. Keep a file."); return; }
  store(put,()=>{ if (kind==="manual") statusSave("Saved"); },()=>statusSave("Save failed. The browser may be out of space."));
}
const saveOptions=()=>store({options:{...options}});

// A small picture of the moment, for the list of saves.
function snapshot() {
  if (flat) return "";
  try {
    renderScene();
    const small=document.createElement("canvas"), from=renderer.domElement;
    small.width=192; small.height=108;
    const wide=Math.min(from.width,from.height*16/9), tall=wide*9/16;
    small.getContext("2d").drawImage(from,(from.width-wide)/2,(from.height-tall)/2,wide,tall,0,0,192,108);
    return small.toDataURL("image/jpeg",.6);
  } catch { return ""; }
}

function loadRecord(key) {
  const end=endOf(key[0]);
  if (end) key=key[0]+"/"+end[0];
  const record=records[key];
  if (!record) return false;
  let state;
  try { state=unpackGame(record.state); }
  catch (error) {
    console.error(error);
    const older=key.replace(/auto$/,"prev");
    if (older!==key && records[older]) { statusSave("The newest autosave was damaged. This is the one before it."); return loadRecord(older); }
    statusSave(error.message);
    return false;
  }
  place=+key[0];
  game=state;
  growLand();
  enterGame();
  if (game.hero.dead) showDeath(); else say("Day "+game.day);
  return true;
}
function beginNew(settings) {
  const free=freePlace();
  if (!free) { statusSave("All six places are full. Delete one first."); return false; }
  place=free;
  newGame(Date.now(),{...settings,rules:{...FRESH_RULES,...settings.rules}});
  enterGame();
  say("The first horde comes on day "+hordeEvery()+".");
  writeSave();
  return true;
}
let dropped=null;                        // the world that is still open although its save was deleted
function deletePlace(n) {
  const gone={};
  if (started && n===place) dropped=game;
  for (const [kind] of inPlace(n)) { gone[n+"/"+kind]=null; delete records[n+"/"+kind]; }
  store(gone);
}

// ---------- Save files ----------

async function shareSave(key) {
  const record=records[key];
  const name="deadwire-"+(record.name||"game").toLowerCase().replace(/[^a-z0-9]+/g,"-")+"-day-"+record.day+".json";
  const {picture,...plain}=record;
  const file=new File([wrapSave(plain)],name,{type:"application/json"});
  if (document.body.classList.contains("touch") && navigator.canShare?.({files:[file]})) {
    try { await navigator.share({files:[file]}); return; } catch (error) { if (error.name==="AbortError") return; }
  }
  const link=document.createElement("a");
  link.href=URL.createObjectURL(file);
  link.download=name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
async function readSaveFile(file) {
  const free=freePlace();
  if (!free) return statusSave("All six places are full. Delete one first.");
  try {
    const record=unwrapSave(await file.text());
    const state=unpackGame(record.state), clean=recordOf(state,Date.now());
    records[free+"/manual"]=clean;
    store({[free+"/manual"]:clean});
    statusSave("Added to your saves");
  } catch (error) { statusSave(error.message); }
  showScreen("load");
}

// Comfort: bigger words, stronger contrast, other colors for good and bad. style.css does the rest.
const HUES={ usual:{good:0x8dff9a,bad:0xff5a4a}, blue:{good:0x59b4ff,bad:0xffc531} };
const hueOf=good=>(HUES[options.hues]||HUES.usual)[good?"good":"bad"];
function applyComfort() {
  if (typeof document==="undefined") return;
  const root=document.documentElement, size=Math.max(1,Math.min(1.4,+options.text||1));
  root.style?.setProperty?.("--words",String(size));
  root.dataset.plain=options.plain?"on":"off"; root.dataset.hues=options.hues; root.dataset.words=size>1?"big":"usual";
}
function applyOptions() {
  applyComfort();
  if (!flat) renderer.toneMappingExposure=options.brightness;
  setTouch(matchMedia("(pointer:coarse)").matches);
  applyVolume();
  if (!flat) applyLook();
}
