// Starts everything, runs the loop, and holds the buttons, the controls and the sounds.
// In this order: start, buttons and screens, building, the loop, keyboard mouse and touch, sound.

const el = (id) => document.getElementById(id);
const STEP = 1 / 60;                     // the rules always move in steps this long, on every computer
let redraw=true;
let playing = false;                     // false on the title, pause and end screens
let clock = 0, leftOver = 0, lastTime = 0, lastCell = "";
let frames = 0, frameTime = 0, slowSeconds = 0, messageTimer = 0;

function materials(cost) {
  return Object.entries(cost).map(([key,n]) => n + " " + key).join(" + ");
}

function useNearby() {
  wakeSound();
  if (!playing || panel || game.swing || game.hero.resting > 0) return;
  if (GEAR.healing[input.tool]) {
    if (!consume(input.tool)) say("Already healthy");
    if (!game.slots[game.selected]) equip(game.selected);
    return;
  }
  const item = localAction();
  if (item?.kind==="locker") { activeChest=item; return openMenu("Storage"); }
  if (item?.kind==="bed") {
    game.hero.stamina=100;
    return say("Rested · stamina full");
  }
  if (item?.kind==="plot" && !item.planted) return say(interact(item)?"Seeds planted":"Gather seeds");
  if (item?.kind === "bench") return openMenu("Workbench");
  if (item?.kind === "plot" && item.growth < 1) return say("Growing " + Math.floor(item.growth*100) + "%");
  const required = GEAR.tools[item?.kind];
  if (required && required !== input.tool) return say("Equip " + itemName(required));
  if (!interact(item)) say(!item?"Move closer":game.hero.stamina<SURVIVAL.swingCost?"Catch your breath":"Step clear");
  else if (item.kind==="pickup") say("+"+materials(item.goods));
}

function start() {
  newGame();
  if (!setUpView(el("view"))) {
    showCard("No 3D here", "This browser can't show 3D. Try the newest Chrome, Edge, Firefox or Safari.", "");
    return;
  }
  setUpInput(el("view"));
  setupMenus();
  setupCheckpoints();
  el("playButton").onclick = ()=>playPressed();
  el("run").onclick=()=>el("run").classList.toggle("active");
  el("rotate").onclick=()=>game.rotation=(game.rotation+Math.PI/2)%(2*Math.PI);
  el("action").onclick = useNearby;
  el("pause").onclick = pause;
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
  equip(0);
  requestAnimationFrame(frame);
}

// ---------- Buttons and keys ----------

function keyPressed(code) {              // called by the controls below
  wakeSound();
  const menu = {KeyB:"Building",KeyI:"Inventory",KeyT:"Technology"}[code];
  if (panel) {
    if (code === "Escape" || menu === panel) closeMenu();
    else if (menu) openMenu(menu);
    return;
  }
  if (menu) return openMenu(menu);
  if (code === "Escape" && building()) return equip(game.selected);
  if (code==="KeyR" && playing && building()) el("rotate").click();
  if (code === "KeyM") { soundOn = !soundOn; say(soundOn ? "Sound on" : "Sound off"); }
  if (code === "KeyF") el("fps").hidden = !el("fps").hidden;
  if (!playing && (code === "Enter" || code === "NumpadEnter")) playPressed();
  if (code === "KeyE") useNearby();
  if (code === "KeyP" || code === "Escape") playing ? pause() : playPressed();
  const number = /^(Digit|Numpad)(\d)$/.exec(code);
  if (playing && number && +number[2]>=1 && +number[2]<=6) equip(number[2]-1);
}

function playPressed(restoring=false) {
  if (loading) return;
  if (!restoring && !started && savedSlots.auto && !confirm("Start fresh? The next autosave will replace Continue. Manual saves are kept.")) return;
  started=true;
  el("preferences").hidden=true;
  el("settings").textContent="Settings";
  wakeSound();
  if (game.phase === "lost") { newGame(); equip(0); resetCamera(); }
  if (game.phase === "day" && !game.pieces.size) say("Axe for trees · Pickaxe for rocks");
  playing = true;
  el("screen").hidden = true;
  el("playButton").blur();
}

function pause() {
  if (!playing) return;
  if (panel) closeMenu();
  el("run").classList.remove("active");
  letGo();
  writeSave();
  showCard("Paused", "", "Carry on");
}

function showCard(title, text, button) {
  playing = false;
  el("cardTitle").textContent = title;
  el("cardText").textContent = text;
  el("help").hidden = title !== "Paused";
  el("playButton").textContent = button;
  el("playButton").hidden = !button;
  el("screen").hidden = false;
  showSaves();
}

function say(text) {
  el("message").textContent = text;
  el("message").classList.add("on");
  messageTimer = 2;
}

// ---------- Building with the mouse or a finger ----------

function toolStarted() {                 // called by the controls below
  lastCell = "";
}

function useTool() {                     // while it is held, so you can draw a row of walls
  if (!input.using || game.hero.resting > 0 || !building()) return;
  const cx = toCell(input.aimX), cz = toCell(input.aimZ), cell = cx + "," + cz;
  if (cell === lastCell) return;
  const first = lastCell === "";
  lastCell = cell;
  if (input.tool === "repair") {
    const cost = repairCost(cx, cz);
    if (!cost) { if (first) say("Choose damaged structure"); return; }
    const used=game.stock.patch?"Repair kit":materials(cost);
    if (repair(cx, cz)) say("Used " + used);
    else say("Need " + materials(cost));
    return;
  }
  const worked = input.tool === "remove" ? removePiece(cx, cz) : placePiece(input.tool, cx, cz);
  if (worked || !first) return;
  playSound("no");
  if (SETTINGS.pieces[input.tool] && !affordable(SETTINGS.pieces[input.tool].cost)) say("Need " + materials(SETTINGS.pieces[input.tool].cost));
}

// ---------- The loop ----------

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, Math.max(0, (now - lastTime) / 1000));   // after a long gap, don't jump
  lastTime = now;
  if (panel || (!playing && !redraw)) return;
  redraw=false;
  if (playing && (saveClock+=dt)>SURVIVAL.saveSeconds) { saveClock=0; writeSave(); }
  readInput();
  if (playing) {
    clock += dt;
    useTool();
    leftOver += dt;
    while (leftOver >= STEP) {
      leftOver -= STEP;
      updateGame(STEP, { ...input, shooting: input.using && input.tool === "blaster" });
    }
    checkSpeed(dt);
  }
  for (const event of game.events.splice(0)) tellPlayer(event);
  drawGame(playing ? dt : 0, clock, input);
  drawBars(dt);
}

function tellPlayer(event) {
  playSound(event.type);
  if (event.type==="night" && hordeDay()) playSound("warning");
  showEvent(event);
  if (SETTINGS.yields[event.type]) say("+" + materials(SETTINGS.yields[event.type]));
  if (event.type==="crafted") say("Crafting complete");
  if (event.type==="shot") recoil=.12;
  if (event.type === "food") say("+" + GEAR.cropYield + " food");
  if (event.type === "full") say("Inventory full");
  if (event.type === "warning") say("Horde in " + SETTINGS.warningSeconds + "s");
  if (event.type === "night") say(hordeDay() ? "Horde incoming" : "Nightfall");
  if (event.type === "dawn") say((game.day>1 && (game.day-1)%SETTINGS.hordeInterval===0?"Horde cleared · ":"")+"Day "+game.day);
  if (event.type === "down") say("Knocked out");
  if (event.type === "lost") {
    letGo();
    showCard("House destroyed", "You reached day " + game.day + ".", "Try again");
  }
}

function drawBars(dt) {
  el("houseBar").style.transform = `scaleX(${game.houseHp / SETTINGS.houseHp})`;
  el("heroBar").style.transform = `scaleX(${game.hero.hp / SETTINGS.hero.hp})`;
  for (const key in SETTINGS.start) setText(key + "Count", game.stock[key]);
  const day = game.phase === "day";
  const length = day ? SETTINGS.daySeconds : SETTINGS.nightSeconds;
  const minutes = Math.floor((day ? 360 : 1080) + game.elapsed * 720 / length) % 1440;
  const pad = n => String(n).padStart(2, "0");
  setText("phase", `Day ${game.day} · ${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`);
  const left = game.zombies.filter(z=>!z.roam).length + game.toSpawn.length;
  const home = Math.hypot(game.hero.x, game.hero.z);
  const direction = Math.round(Math.atan2(-game.hero.x, game.hero.z) * 4 / Math.PI);
  const guide = home > 10 ? "Home " + ["N","NE","E","SE","S","SW","W","NW"][(direction + 8) % 8] + " " + Math.round(home) : "";
  const days = SETTINGS.hordeInterval - game.day % SETTINGS.hordeInterval;
  const notice = day && hordeDay() ? "Horde in " + Math.ceil(length-game.elapsed) + "s" :
    !day && hordeDay() && left ? "Horde active" : "Horde in " + days + (days===1?" day":" days");
  setText("status", [guide, notice, left ? left+" infected":""].filter(Boolean).join(" · "));
  const item = localAction();
  setText("region",district(game.hero.x,game.hero.z));
  el("status").classList.toggle("alert",hordeDay());
  el("hungerBar").style.transform="scaleX("+game.hero.hunger/100+")";
  el("staminaBar").style.transform="scaleX("+game.hero.stamina/100+")";
  const progress=100*(1-game.swing/(SETTINGS.harvestTime*(game.learned.has("Survival")?GEAR.harvestMultiplier:1)));
  setText("task",game.swing?"Gather "+Math.round(progress)+"%": game.job?
    (game.job.left<=0?"Pack full":itemName(game.job.key)+" · "+Math.ceil(game.job.left)+"s"):
    item?.kind==="plot" && item.planted?"Crop "+Math.floor(item.growth*100)+"%":"");
  const action = GEAR.healing[input.tool] ? "Use" : ["gate","door","entry"].includes(item?.kind) ? (item.open ? "Close" : "Open") :
    ({tree:"Chop",rock:"Mine",ore:"Mine",herbs:"Gather",pickup:"Pick up",bed:"Rest",locker:"Storage",plot:item?.planted?"Harvest":"Plant",bench:"Craft"})[item?.kind] || (item?"Salvage":"Gather");
  setText("action", (document.body.classList.contains("touch") ? "" : "E · ") + action);
  el("action").classList.toggle("ready", !!item || !!GEAR.healing[input.tool]);
  syncBelt();
  messageTimer -= dt;
  if (messageTimer <= 0) el("message").classList.remove("on");
}

function setText(id, text) {             // only touch the page when something changed
  if (el(id).textContent !== String(text)) el(id).textContent = text;
}

// Counts frames each second (F shows it). Slow for 3 seconds: draw a little less.
function checkSpeed(dt) {
  frames++;
  frameTime += dt;
  if (frameTime < 1) return;
  const fps = Math.round(frames / frameTime);
  setText("fps", `${fps} fps, ${renderer.info.render.calls} draws`);
  slowSeconds = fps < 40 ? slowSeconds + 1 : 0;
  if (slowSeconds >= 3) { drawLess(); slowSeconds = 0; }
  frames = frameTime = 0;
}


// ==================== Keyboard, mouse and touch ====================

// They only fill in "input"; the code above decides what it means.

const input = {
  moveX: 0, moveZ: 0,                    // -1 to 1
  aimX: 0, aimZ: 0,                      // where on the ground the mouse or finger points
  using: false,                          // mouse button or finger is down
  pointing: false,                       // the mouse is over the yard
  tool: "blaster",
};
const keys = new Set();
const mouse = { x: 0, y: 0 };
const stick = { id: null, x: 0, z: 0 };
let viewFinger = null;

function setUpInput(canvas) {
  // e.code is the place of the key, so W A S D also sits right on a French or German keyboard.
  addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^(Arrow|Space|Enter)/.test(e.code)) e.preventDefault();
    if (e.target.closest?.("#preferences")) return;
    if (!e.repeat) keyPressed(e.code);
    if (!panel) keys.add(e.code);
  });
  addEventListener("keyup", (e) => keys.delete(e.code));
  addEventListener("blur", letGo);       // or else a key stays "down" after you switch windows

  canvas.addEventListener("pointerdown", (e) => {
    wakeSound();
    if (e.pointerType === "mouse" && e.button !== 0) return;
    setTouch(e.pointerType !== "mouse");
    viewFinger = e.pointerId;
    canvas.setPointerCapture?.(e.pointerId);
    pointAt(e);
    // Mouse paints a row. Touch previews while dragging and commits on release.
    input.using = !(e.pointerType !== "mouse" && building());
    toolStarted();
    if (playing) { readInput(); useTool(); }
  });
  canvas.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse" || e.pointerId === viewFinger) pointAt(e);
  });
  const up = (e) => {
    if (e.pointerId !== viewFinger) return;
    if (e.type === "pointerup" && e.pointerType !== "mouse" && building() && playing && !panel) {
      pointAt(e);
      readInput();
      input.using = true;
      useTool();
    }
    viewFinger = null;
    input.using = false;
    if (e.pointerType !== "mouse") input.pointing = false;
  };
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("pointerleave", () => { if (!input.using) input.pointing = false; });
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    zoom = Math.max(0.6, Math.min(1.7, zoom * (e.deltaY > 0 ? 1.1 : 0.9)));
  }, { passive: false });

  // The on-screen stick, for touch
  const pad = document.getElementById("stick"), knob = pad.firstElementChild;
  const slide = (e) => {
    if (e.pointerId !== stick.id) return;
    const box = pad.getBoundingClientRect(), half = box.width / 2;
    let x = (e.clientX - box.left - half) / half, z = (e.clientY - box.top - half) / half;
    const far = Math.max(1, Math.hypot(x, z));
    stick.x = x / far;
    stick.z = z / far;
    knob.style.transform = `translate(${stick.x * 34}px, ${stick.z * 34}px)`;
  };
  pad.addEventListener("pointerdown", (e) => { stick.id = e.pointerId; pad.setPointerCapture?.(e.pointerId); slide(e); });
  pad.addEventListener("pointermove", slide);
  for (const end of ["pointerup", "pointercancel"]) pad.addEventListener(end, (e) => {
    if (e.pointerId !== stick.id) return;
    stick.id = null;
    stick.x = stick.z = 0;
    knob.style.transform = "";
  });
  setTouch(matchMedia("(pointer: coarse)").matches);
}

function setTouch(on) {
  document.body.classList.toggle("touch", options.touch==="Auto"?on:options.touch==="Touch");
}

function pointAt(e) {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  input.pointing = true;
}

function letGo() {
  keys.clear();
  stick.id = viewFinger = null;
  stick.x = stick.z = 0;
  el("stick").firstElementChild.style.transform = "";
  input.pointing = false;
  input.using = false;
}

// Once a frame: turn keys, stick and mouse into numbers for the game.
function readInput() {
  const down = (...codes) => (codes.some((code) => keys.has(code)) ? 1 : 0);
  input.sprint=!!down("ShiftLeft","ShiftRight") || el("run").classList.contains("active");
  input.moveX = down("KeyD", "ArrowRight") - down("KeyA", "ArrowLeft") + stick.x;
  input.moveZ = down("KeyS", "ArrowDown") - down("KeyW", "ArrowUp") + stick.z;
  // The blaster aims at chest height, building tools at the ground.
  const at = groundUnder(mouse.x, mouse.y, input.tool === "blaster" ? 1 : 0);
  if (!input.pointing && !input.using) {
    const moving=input.moveX || input.moveZ;
    input.aimX=game.hero.x+(moving ? input.moveX : Math.sin(game.hero.angle));
    input.aimZ=game.hero.z+(moving ? input.moveZ : Math.cos(game.hero.angle));
  } else if (at) { input.aimX = at.x; input.aimZ = at.z; }
}


// ==================== Sound ====================

// Made here with the browser's own sound maker, so there are no sound files.

let audio = null, soundOn = true;
const lastPlayed = {};

// Browsers only allow sound after a click or a key, so this is called then.
function wakeSound() {
  const Maker = window.AudioContext || window.webkitAudioContext;
  if (!audio && Maker) audio = new Maker();
  if (audio && audio.state !== "running") audio.resume();
}

// A note that slides from one pitch to another.
function tone(from, to, seconds, volume, type = "square", delay = 0) {
  volume*=options.master*options.effects;
  if (!volume) return;
  const start = audio.currentTime + delay, note = audio.createOscillator(), loud = audio.createGain();
  note.type = type;
  note.frequency.setValueAtTime(from, start);
  note.frequency.exponentialRampToValueAtTime(to, start + seconds);
  loud.gain.setValueAtTime(volume, start);
  loud.gain.exponentialRampToValueAtTime(0.001, start + seconds);
  note.connect(loud).connect(audio.destination);
  note.start(start);
  note.stop(start + seconds);
}

const SOUNDS = {
  shot: () => tone(620, 180, 0.09, 0.06),
  turret: () => tone(420, 140, 0.08, 0.035),
  hit: () => tone(240, 160, 0.05, 0.04, "triangle"),
  pop: () => { tone(300, 60, 0.18, 0.12, "sawtooth"); tone(700, 1100, 0.07, 0.04, "sine", 0.05); },
  build: () => { tone(180, 120, 0.08, 0.16, "triangle"); tone(330, 330, 0.07, 0.08, "triangle", 0.07); },
  remove: () => tone(260, 120, 0.14, 0.1, "triangle"),
  no: () => tone(130, 110, 0.14, 0.07),
  thump: () => tone(110, 60, 0.1, 0.12, "triangle"),
  break: () => tone(160, 40, 0.3, 0.14, "sawtooth"),
  ouch: () => tone(340, 150, 0.16, 0.12, "sawtooth"),
  down: () => tone(300, 50, 0.7, 0.14, "sawtooth"),
  herbs:()=>tone(330,170,.13,.06,"triangle"),
  ore:()=>tone(1290,430,.19,.09,"sine"),
  cache:()=>tone(530,210,.16,.07),
  tree: () => tone(195, 55, .18, .18, "triangle"),
  rock: () => tone(1240, 620, .19, .09, "sine"),
  crate: () => tone(260, 100, .16, .12),
  debris: () => tone(480, 210, .16, .08),
  salvage: () => tone(570, 190, .16, .09),
  warning: () => tone(330, 660, .7, .09),
  house: () => { tone(200, 90, 0.25, 0.16); tone(880, 660, 0.2, 0.06, "sine"); },
  night: () => { tone(220, 208, 0.6, 0.12, "sawtooth"); tone(165, 156, 0.9, 0.12, "sawtooth", 0.35); },
  dawn: () => [392, 494, 587, 784].forEach((n, i) => tone(n, n, 0.22, 0.1, "triangle", i * 0.12)),
  lost: () => [330, 277, 233, 165].forEach((n, i) => tone(n, n * 0.97, 0.45, 0.12, "sawtooth", i * 0.25)),
};

function playSound(type) {
  if (!audio || !soundOn || !SOUNDS[type]) return;
  if (audio.currentTime - (lastPlayed[type] ?? -1) < 0.05) return;   // forty at once is only noise
  lastPlayed[type] = audio.currentTime;
  SOUNDS[type]();
}

start();
