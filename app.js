// Starts everything, runs the loop, and holds the buttons, the controls and the sounds.
// In this order: start, buttons and screens, building, the loop, keyboard mouse and touch, sound.

const el = (id) => document.getElementById(id);
const TOOLS = ["blaster", "wall", "spikes", "turret", "remove", "stone", "gate", "repair"];
const STEP = 1 / 60;                     // the rules always move in steps this long, on every computer
let playing = false;                     // false on the title, pause and end screens
let clock = 0, leftOver = 0, lastTime = 0, lastCell = "";
let frames = 0, frameTime = 0, slowSeconds = 0, messageTimer = 0;

function materials(cost) {
  return Object.entries(cost).map(([key,n]) => n + " " + key).join(" + ");
}

function useNearby() {
  wakeSound();
  if (playing && !game.swing && !interact()) say(nearby() ? "Step clear" : "Move closer");
}

function start() {
  newGame();
  if (!setUpView(el("view"))) {
    showCard("No 3D here", "This browser can't show 3D. Try the newest Chrome, Edge, Firefox or Safari.", "");
    return;
  }
  setUpInput(el("view"));
  TOOLS.forEach((tool, i) => {
    const button = document.createElement("button"), spec = SETTINGS.pieces[tool];
    const name = spec ? spec.name : tool[0].toUpperCase() + tool.slice(1);
    button.id = "tool-" + tool;
    button.innerHTML = `<em>${i + 1}</em>${spec ? `<u>${Object.entries(spec.cost).map(([k,n]) => n + k[0] + (k === "scrap" ? "c" : "")).join(" ")}</u>` : ""}<img alt="" src="${takePicture(modelsFor(tool))}">${name}`;
    button.onclick = () => { wakeSound(); pickTool(tool); button.blur(); };
    el("tools").append(button);
  });
  el("playButton").onclick = playPressed;
  el("action").onclick = useNearby;
  el("pause").onclick = pause;
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
  pickTool("blaster");
  requestAnimationFrame(frame);
}

// ---------- Buttons and keys ----------

function pickTool(tool) {
  input.tool = tool;
  if (playing && SETTINGS.pieces[tool]) say(materials(SETTINGS.pieces[tool].cost));
  if (playing && tool === "repair") say("Tap damaged wall or house");
  for (const one of TOOLS) el("tool-" + one).classList.toggle("on", one === tool);
}

function keyPressed(code) {              // called by the controls below
  wakeSound();
  if (code === "KeyM") { soundOn = !soundOn; say(soundOn ? "Sound on" : "Sound off"); }
  if (code === "KeyF") el("fps").hidden = !el("fps").hidden;
  if (!playing && (code === "Enter" || code === "NumpadEnter")) playPressed();
  if (code === "KeyE") useNearby();
  if (code === "KeyP" || code === "Escape") playing ? pause() : playPressed();
  const number = /^(Digit|Numpad)(\d)$/.exec(code);
  if (number && TOOLS[number[2] - 1]) pickTool(TOOLS[number[2] - 1]);
}

function playPressed() {
  wakeSound();
  if (game.phase === "lost") { newGame(); pickTool("blaster"); resetCamera(); }
  if (game.phase === "day" && !game.pieces.size) say("Approach a tree or rock");
  playing = true;
  el("screen").hidden = true;
  el("playButton").blur();
}

function pause() {
  if (!playing) return;
  letGo();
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
  if (!input.using || game.hero.resting > 0 || input.tool === "blaster") return;
  const cx = toCell(input.aimX), cz = toCell(input.aimZ), cell = cx + "," + cz;
  if (cell === lastCell) return;
  const first = lastCell === "";
  lastCell = cell;
  if (input.tool === "repair") {
    const cost = repairCost(cx, cz);
    if (!cost) { if (first) say("Choose damaged structure"); return; }
    if (repair(cx, cz)) say("Used " + materials(cost));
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
  showEvent(event);
  if (SETTINGS.yields[event.type]) say("+" + materials(SETTINGS.yields[event.type]));
  if (event.type === "warning") say("Horde in " + SETTINGS.warningSeconds + "s");
  if (event.type === "night") say(hordeDay() ? "Horde incoming" : "Nightfall");
  if (event.type === "dawn") say("Day " + game.day);
  if (event.type === "down") say("Knocked out");
  if (event.type === "lost") {
    letGo();
    showCard("House destroyed", "You reached day " + game.day + ".", "Try again");
  }
}

function drawBars(dt) {
  el("houseBar").style.transform = `scaleX(${game.houseHp / SETTINGS.houseHp})`;
  el("heroBar").style.transform = `scaleX(${game.hero.hp / SETTINGS.hero.hp})`;
  for (const key in game.stock) setText(key + "Count", game.stock[key]);
  const day = game.phase === "day";
  const length = day ? SETTINGS.daySeconds : SETTINGS.nightSeconds;
  const minutes = Math.floor((day ? 360 : 1080) + game.elapsed * 720 / length) % 1440;
  const pad = n => String(n).padStart(2, "0");
  setText("phase", `Day ${game.day} · ${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`);
  const left = game.zombies.length + game.toSpawn.length;
  const home = Math.hypot(game.hero.x, game.hero.z);
  const direction = Math.round(Math.atan2(-game.hero.x, game.hero.z) * 4 / Math.PI);
  const guide = home > 10 ? "Home " + ["N","NE","E","SE","S","SW","W","NW"][(direction + 8) % 8] + " " + Math.round(home) : "";
  const notice = day && hordeDay() ? "Horde in " + Math.ceil(length - game.elapsed) + "s" :
    left ? left + " infected" : "Horde day " + (game.day + SETTINGS.hordeInterval - game.day % SETTINGS.hordeInterval);
  setText("status", [guide, notice].filter(Boolean).join(" · "));
  const item = nearby();
  const action = item?.kind === "gate" ? (item.open ? "Close" : "Open") :
    item?.kind === "tree" ? "Chop" : item?.kind === "rock" ? "Mine" : item ? "Salvage" : "Gather";
  setText("action", (document.body.classList.contains("touch") ? "" : "E · ") + action);
  el("action").classList.toggle("ready", !!item);
  for (const kind in SETTINGS.pieces)
    el("tool-" + kind).classList.toggle("poor", !affordable(SETTINGS.pieces[kind].cost));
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
    if (!e.repeat) keyPressed(e.code);
    keys.add(e.code);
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
    input.using = true;
    toolStarted();
    if (playing) { readInput(); useTool(); }
  });
  canvas.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse" || e.pointerId === viewFinger) pointAt(e);
  });
  const up = (e) => {
    if (e.pointerId !== viewFinger) return;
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
  document.body.classList.toggle("touch", on);
}

function pointAt(e) {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  input.pointing = true;
}

function letGo() {
  keys.clear();
  input.using = false;
}

// Once a frame: turn keys, stick and mouse into numbers for the game.
function readInput() {
  const down = (...codes) => (codes.some((code) => keys.has(code)) ? 1 : 0);
  input.moveX = down("KeyD", "ArrowRight") - down("KeyA", "ArrowLeft") + stick.x;
  input.moveZ = down("KeyS", "ArrowDown") - down("KeyW", "ArrowUp") + stick.z;
  // The blaster aims at chest height, building tools at the ground.
  const at = groundUnder(mouse.x, mouse.y, input.tool === "blaster" ? 1 : 0);
  if (at) { input.aimX = at.x; input.aimZ = at.z; }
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
