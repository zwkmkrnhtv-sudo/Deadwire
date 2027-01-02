// The screens around the game: main menu, new game, saves, settings, credits, pause and the end.

const GAME_VERSION="0.78.0";
let screenName="title", screenBefore="title", newChoice={difficulty:"Survivor",rules:{},mode:"Normal",penalty:"keep"}, settingsTab="Graphics", waitingForKey="", sureOf="";

const timeText=s=>s<3600?Math.max(1,Math.round(s/60))+" min":(s/3600).toFixed(1)+" h";
const dateText=d=>new Date(d).toLocaleString([],{month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"});
const clean=text=>String(text).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);

function showScreen(name,note) {
  if (name!=="settings" && name!=="load") screenBefore=name;
  screenName=name;
  sureOf=""; waitingForKey="";
  playing=false;
  el("screen").hidden=false;
  el("screen").dataset.name=name;
  document.body.classList.add("away");
  if (note!==undefined) el("saveStatus").textContent=note;
  drawScreen();
}
function hideScreen() {
  el("screen").hidden=true;
  document.body.classList.remove("away");
  playing=true;
}
const SCREENS={
  title() {
    const last=newest();
    return logo()+`<div class="choices">
      ${last?`<button class="main" data-do="continue">Continue<small>${clean(last[1].name||"Survivor")} · Day ${last[1].day}${fromOldStart(last[1].state)?" · Older world, keeps its tools":""}</small></button>`:""}
      <button class="${last?"":"main"}" data-do="new">New game${last && fromOldStart(last[1].state)?"<small>One axe, a little food</small>":""}</button>
      ${last?`<button data-do="load">Load game</button>`:`<button data-do="load">Saves</button>`}
      <button data-do="settings">Settings</button><button data-do="credits">Credits</button></div>
      <p class="fine">Version ${GAME_VERSION}</p>`;
  },
  new() {
    const about={Relaxed:"Smaller hordes, cheap building, more loot.",Survivor:"The way it's meant to be played.",Hardened:"Bigger, stronger hordes and little loot."};
    const rules={...FRESH_RULES,...DIFFICULTIES[newChoice.difficulty],...newChoice.rules};
    return `<h2>New game</h2><p>You wake up in a small cabin. There's an axe on the table and a little food in the trunk. Everything else you find, make or learn.</p>
      <label class="line">Name of this game<input id="newName" maxlength="24" value="${clean(newChoice.name||"")}" placeholder="Homestead"></label>
      <h3>Difficulty</h3><div class="cards">${Object.keys(DIFFICULTIES).map(d=>`<button data-difficulty="${d}" aria-pressed="${newChoice.difficulty===d}"><b>${d}</b><small>${about[d]}</small></button>`).join("")}</div>
      ${modeCards(newChoice)}
      <details ${newChoice.open?"open":""}><summary>Change the rules</summary>${rulesHTML(rules)}</details>
      <div class="choices"><button class="main" data-do="begin">Start</button><button data-do="back">Back</button></div>`;
  },
  load() {
    let list="";
    for (let n=1;n<=SLOTS;n++) {
      const all=inPlace(n);
      if (!all.length) continue;
      const top=all.map(([,r])=>r).sort((a,b)=>b.date-a.date)[0], end=endOf(n);
      list+=`<article>${top.picture?`<img alt="" src="${top.picture}">`:`<img alt="" src="cover-192-v3.png">`}
        <div><b>${clean(top.name||"Survivor")}</b><small>${end?"<strong>Ended on day "+end[1].day+"</strong>":"Day "+top.day} · ${top.difficulty||"Survivor"}${top.mode==="Hardcore"?" · Hardcore":""} · ${timeText(top.played||0)}${fromOldStart(top.state)?" · Older world, keeps its tools":""}</small>
        ${end?`<button data-load="${n}/${end[0]}">See how it ended<small>${dateText(end[1].date)}</small></button>`:all.map(([kind,r])=>`<button data-load="${n}/${kind}">${{manual:"Your save",auto:"Autosave",prev:"Older autosave"}[kind]}<small>Day ${r.day} · ${dateText(r.date)}</small></button>`).join("")}
        <span class="tools"><button data-file="${n}/${end?end[0]:all.sort((a,b)=>b[1].date-a[1].date)[0][0]}">Save to a file</button>
        <button data-delete="${n}">${sureOf===String(n)?"Really delete?":"Delete"}</button></span></div></article>`;
    }
    return `<h2>Saves</h2><div class="saves">${list||"<p>No saves yet.</p>"}</div>
      <p class="fine">Saves stay in this browser. Keep a file of a game you care about.</p>
      <div class="choices"><label class="button">Open a save file<input type="file" id="saveFile" accept=".json,application/json"></label><button data-do="back">Back</button></div>`;
  },
  settings() {
    const tabs=["Graphics","Camera","Sound","Controls","Comfort",...(started?["Game"]:[])];
    if (!tabs.includes(settingsTab)) settingsTab="Graphics";
    return `<h2>Settings</h2><div class="tabs">${tabs.map(t=>`<button data-settings="${t}" aria-pressed="${t===settingsTab}">${t}</button>`).join("")}</div>
      <div class="options">${settingsHTML()}</div><div class="choices"><button class="main" data-do="back">Done</button></div>`;
  },
  credits:()=>`<h2>Credits</h2><p>DEADWIRE: HORDE PROTOCOL is an original game. Its owner decides what it becomes, and AI helpers write the code.</p>
    <p>Buildings, weapons, surfaces, sounds and music are made in the game's own code. The bodies and clothes start from MakeHuman's public domain figures.</p>
    <p>Lettering: Barlow Condensed by The Barlow Project Authors, SIL Open Font License.</p>
    <p>3D library: three.js, used under the MIT license. Copyright 2010 to 2026 three.js authors.</p>
    <div class="choices"><button data-do="back">Back</button></div>`,
  pause:()=>`<h2>Paused</h2><p>Day ${game.day} · ${hordeDay()?"horde night":daysToHorde()+(daysToHorde()===1?" day":" days")+" to the horde"}</p><p class="fine">${modeText()}</p>
    <div class="choices"><button class="main" data-do="resume">Carry on</button><button data-do="save">Save game</button><button data-do="load">Load game</button>
    <button data-do="settings">Settings</button><button data-do="quit">Main menu</button></div>${helpHTML()}`,
  lost:()=>`<h2>${game.base?"Your base fell":"The house fell"}</h2><p>You held out until day ${game.day}. The horde has moved on, and what you built and stored is still here.</p>
    <div class="choices"><button class="main" data-do="rebuild">Dig out and rebuild</button><button data-do="load">Load game</button><button data-do="quit">Main menu</button></div>`,
};
const logo=()=>`<h1>DEADWIRE<span>HORDE PROTOCOL</span></h1><p class="tag">Build. Survive. Adapt. Control.</p>`;
function helpHTML() {
  const k=action=>`<b>${keyName(keyFor(action))}</b>`;
  return `<ul id="help">
    <li class="keys">${k("up")} ${k("left")} ${k("down")} ${k("right")} move · ${k("sprint")} run · ${k("sneak")} sneak · <b>1 to 6</b> equip</li>
    <li class="keys"><b>Mouse</b> press a tree to chop it, hold to hit, shoot or build · ${k("attack")} attack the closest · ${k("use")} gather, open, use</li>
    <li class="keys"><b>Wheel</b> zoom · <b>right button</b> or ${k("lookLeft")} ${k("lookRight")} turn the camera</li>
    <li class="keys">${k("Building")} build · ${k("Inventory")} pack · ${k("Crafting")} craft · ${k("Technology")} tech · ${k("Map")} map</li>
    <li class="fingers"><b>Stick</b> move · <b>Attack</b> hits the closest one · <b>touch a tree</b> to chop it</li>
    <li class="fingers"><b>Two fingers</b> turn and zoom · the orange button gathers and opens</li></ul>`;
}
const FRESH_RULES=Object.fromEntries(Object.entries(RULES).filter(([,r])=>r.fresh).map(([key,r])=>[key,r.fresh]));
function rulesHTML(rules) {
  return Object.entries(RULES).map(([key,{name,values}])=>`<label class="line">${name}<select data-rule="${key}">${
    values.map(v=>`<option value="${v}" ${v===(rules[key]??1)?"selected":""}>${key==="hordeEvery"?v+" days":key==="dayLength"?+(SETTINGS.daySeconds*v/60).toFixed(1)+" min, night "+ +(SETTINGS.nightSeconds*v/60).toFixed(1):v===0?"Off":Math.round(v*100)+"%"}</option>`).join("")}</select></label>`).join("");
}
function settingsHTML() {
  const pick=(key,label,values,now=options[key])=>`<label class="line">${label}<select data-option="${key}">${values.map(v=>{
    const [value,text]=Array.isArray(v)?v:[v,v]; return `<option value="${value}" ${String(value)===String(now)?"selected":""}>${text}</option>`; }).join("")}</select></label>`;
  const slide=(key,label,from,to,step)=>`<label class="line">${label}<input type="range" data-option="${key}" min="${from}" max="${to}" step="${step}" value="${options[key]}"></label>`;
  if (settingsTab==="Graphics") return pick("quality","Quality",["Auto",...Object.keys(LOOKS)],options.auto?"Auto":options.quality)+pick("shadows","Shadows",["Off","Medium","High"])+
    slide("brightness","Brightness",.7,1.8,.05)+slide("sharpness","Sharpness",.5,1.5,.1)+slide("distance","View distance",26,80,2)+slide("plants","Plants",.2,1.6,.1)+pick("frames","Frame limit",[[0,"None"],[30,"30"],[60,"60"]]);
  if (settingsTab==="Camera") return slide("zoom","Distance",ZOOM.least,ZOOM.most,.05)+slide("tilt","Angle",TILT.least,TILT.most,1)+slide("sensitivity","Follow speed",3,14,1)+
    pick("shake","Shake when the house is hit",[[true,"On"],[false,"Off"]])+pick("marks","Marks on the floor for a boss's attacks",[[false,"Off"],[true,"On"]])+`<p class="fine">Turn the camera with ${keyName(keyFor("lookLeft"))} and ${keyName(keyFor("lookRight"))}, the right mouse button, or two fingers.</p>`;
  if (settingsTab==="Sound") return slide("master","Everything",0,1,.05)+slide("effects","Effects",0,1,.05)+slide("ambience","Wind and nature",0,1,.05)+slide("music","Music",0,1,.05);
  if (settingsTab==="Comfort") return pick("text","Size of the words",[[1,"Normal"],[1.15,"Large"],[1.3,"Very large"]])+pick("plain","Stronger contrast",[[false,"Off"],[true,"On"]])+
    pick("hues","Colors for good and bad",[["usual","Green and red"],["blue","Blue and yellow"]])+pick("calm","Less shaking and flashing",[[false,"Off"],[true,"On"]])+
    pick("runTap","Run",[[false,"Hold the key"],[true,"Press once"]])+`<p class="fine">Marks on the floor for a boss's attacks are under Camera.</p>`;
  if (settingsTab==="Game") return `<p class="rule"><b>${modeText()}</b> This was set when the world was made.</p>`+rulesHTML(game.rules)+`<p class="fine">These change this game only.</p>`;
  return pick("touch","Controls",[["Auto","Automatic"],["Touch","Touch"],["Keyboard","Keyboard and mouse"]])+pick("steer","Driving with the keyboard",[["car","Gas and steering"],["way","Press where you want to go"]])+
    `<div class="binds">${Object.entries(ACTIONS).map(([key,[name]])=>`<button data-bind="${key}"><span>${name}</span><b>${waitingForKey===key?"Press a key":keyName(keyFor(key))}</b></button>`).join("")}</div>
    <button data-do="keysBack">Back to the normal keys</button>`;
}
function drawScreen() {
  const card=el("card"), scroll=card.scrollTop;
  el("cardBody").innerHTML=SCREENS[screenName]();
  card.scrollTop=screenName==="settings"||screenName==="load"||screenName==="new"?scroll:0;
}
// Settings waits for the next key. True when it took this one.
function catchKey(e) {
  if (!waitingForKey) return false;
  e.preventDefault();
  if (e.code!=="Escape") {
    const other=Object.keys(ACTIONS).find(a=>a!==waitingForKey && keyFor(a)===e.code);
    options.keys={...options.keys,[waitingForKey]:e.code};
    if (other) options.keys[other]="";   // one key does one thing
    saveOptions();
  }
  waitingForKey="";
  drawScreen();
  return true;
}

const DO={
  continue() { if (newest()) loadRecord(newest()[0]); },
  new() { if (started) DO.quit(); newChoice={difficulty:"Survivor",rules:{},mode:"Normal",penalty:"keep"}; showScreen("new",""); },
  begin() {
    newChoice.name=(el("newName").value||"Homestead").trim();
    if (!freePlace()) return statusSave("All six places are full. Delete one first.");
    if (newChoice.mode==="Hardcore") showScreen("sure",""); else beginNew(newChoice);
  },
  load:()=>showScreen("load",""), settings:()=>showScreen("settings",""), credits:()=>showScreen("credits",""),
  back() { showScreen(screenName==="settings"||screenName==="load"?screenBefore:"title",""); },
  resume() { hideScreen(); },
  save() { writeSave("manual"); },
  quit() { writeSave(); started=false; newGame(20261230); game.elapsed=dayLong()*.8; resetCamera(); showScreen("title",""); },
  rebuild() { recover(); enterGame(); writeSave(); },
  keysBack() { options.keys={}; saveOptions(); drawScreen(); },
};
function setUpScreens() {
  el("cardBody").onclick=e=>{
    const button=e.target.closest("button");
    if (!button) return;
    wakeSound(); playSound("click");
    const {do:act,difficulty,load,file,delete:gone,settings,bind,mode,penalty}=button.dataset;
    if (mode||penalty) { newChoice={...newChoice,name:el("newName").value,...(mode?{mode}:{penalty})}; drawScreen(); }
    if (difficulty) { newChoice={...newChoice,name:el("newName").value,difficulty,rules:{}}; drawScreen(); }
    if (load) loadRecord(load);
    if (file) shareSave(file);
    if (gone) { if (sureOf===gone) { deletePlace(+gone); sureOf=""; } else sureOf=gone; drawScreen(); }
    if (settings) { settingsTab=settings; waitingForKey=""; drawScreen(); }
    if (bind) { waitingForKey=bind; drawScreen(); }
    if (act && !loading) DO[act]();
  };
  el("cardBody").addEventListener("toggle",e=>{ newChoice.open=e.target.open; },true);
  el("cardBody").onchange=e=>{
    const {option,rule}=e.target.dataset;
    if (e.target.id==="saveFile" && e.target.files[0]) return readSaveFile(e.target.files[0]);
    if (rule) {
      const value=Number(e.target.value);
      if (screenName==="settings") { game.rules[rule]=value; game.difficulty="Custom"; } else newChoice.rules[rule]=value;
      return;
    }
    if (!option) return;
    const value=e.target.value, number=e.target.type==="range"||option==="frames"||option==="text";
    if (option==="quality") {
      options.auto=value==="Auto";
      if (!options.auto) { options.quality=value; options.shadows=value==="Ultra"?"High":value==="Low"?"Medium":value; }
    } else {
      if (option==="shadows") options.auto=false;              // their own choice from now on
      options[option]=number?Number(value):value==="true"?true:value==="false"?false:value;
    }
    applyOptions();
    saveOptions();
    if (option==="quality") drawScreen();
  };
  addEventListener("pagehide",()=>writeSave());
}
