// Keyboard, mouse and touch. They only fill in "input"; app.js decides what it means.

const input={
  moveX:0, moveZ:0,                      // -1 to 1, on the map
  aimX:0, aimZ:0,                        // where on the ground the mouse or finger points
  using:false,                           // mouse button or finger is down
  pointing:false,                        // the mouse is over the yard
  sprint:false, sneak:false,
  attack:false,                          // the attack button or the space bar is down
  aiming:false, aimHeld:false, aimOn:false,      // right mouse button held, or the Aim button on a phone
  tool:"",                              // what is in your hand, or the piece you are placing
};
const keys=new Set(), mouse={x:0,y:0}, stick={id:null,x:0,z:0}, fingers=new Map();
let viewFinger=null, turning=null, pinch=null;

// What each key does. A player can change these in Settings.
// e.code is the place of the key, so W A S D also sits right on a French or German keyboard.
const ACTIONS={
  up:["Move up","KeyW"], left:["Move left","KeyA"], down:["Move down","KeyS"], right:["Move right","KeyD"],
  sprint:["Run","ShiftLeft"], sneak:["Sneak","KeyZ"], use:["Use, gather, open","KeyE"], attack:["Attack","Space"], turnPiece:["Rotate a piece, load a gun","KeyR"],
  Building:["Build menu","KeyB"], Inventory:["Backpack","KeyI"], Crafting:["Crafting","KeyC"], Technology:["Technology","KeyT"], Map:["Map","KeyM"], Companions:["Companions","KeyG"], Settlement:["Your places","KeyH"], callTeam:["Team: follow me or stay here","KeyV"],
  lookLeft:["Turn camera left","KeyQ"], lookRight:["Turn camera right","KeyX"],
  pause:["Pause","KeyP"], sound:["Sound on or off","KeyN"], speed:["Show speed","KeyF"],
};
const ALSO={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right",ShiftRight:"sprint",Tab:"Inventory"};
const keyFor=action=>options.keys?.[action]??ACTIONS[action][1];
const keyName=code=>({ShiftLeft:"Shift",ShiftRight:"Right Shift",ControlLeft:"Ctrl",Space:"Space"})[code]||(code?code.replace(/^(Key|Digit|Arrow)/,"").replace("Numpad","Num "):"Unbound");
function actionFor(code) {
  for (const action in ACTIONS) if (keyFor(action)===code) return action;
  return ALSO[code];
}
const isDown=action=>[...keys].some(code=>actionFor(code)===action);

function setUpInput(canvas) {
  addEventListener("keydown",e=>{
    if (catchKey(e)) return;
    if ((e.ctrlKey || e.metaKey || e.altKey) && !/^(Control|Alt|Meta)/.test(e.code)) return;      // shortcuts of the browser, but not Ctrl by itself
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && e.target.type!=="range") return;
    if (/^(Arrow|Space|Tab)/.test(e.code) && (playing || panel)) e.preventDefault();
    if (!e.repeat) keyPressed(e.code);
    if (!panel) keys.add(e.code);
  });
  addEventListener("keyup",e=>keys.delete(e.code));
  addEventListener("blur",letGo);        // or else a key stays "down" after you switch windows

  canvas.addEventListener("pointerdown",e=>{
    wakeSound();
    const isMouse=e.pointerType==="mouse";
    setTouch(!isMouse);
    if (isMouse && e.button===2 && canAim()) { input.aimHeld=true; canvas.setPointerCapture?.(e.pointerId); pointAt(e); return; }      // with a gun or a bow the right button aims
    if (isMouse && e.button!==0) {       // right or middle button: look around
      turning={x:e.clientX,y:e.clientY};
      canvas.setPointerCapture?.(e.pointerId);
      return;
    }
    if (!isMouse) {
      fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if (fingers.size===2) {            // two fingers: turn and zoom instead
        input.using=false; viewFinger=null;
        pinch=pinchNow();
        return;
      }
      if (fingers.size>2) return;
    }
    viewFinger=e.pointerId;
    canvas.setPointerCapture?.(e.pointerId);
    pointAt(e);
    // Mouse paints a row. Touch previews while dragging and commits on release.
    input.using=!(!isMouse && building());
    toolStarted();
    if (playing) { readInput(); useTool(); }
  });
  canvas.addEventListener("pointermove",e=>{
    if (turning) {
      turnCamera(-(e.clientX-turning.x)*.006);
      setTilt(options.tilt+(e.clientY-turning.y)*.12);
      turning={x:e.clientX,y:e.clientY};
      return;
    }
    if (fingers.has(e.pointerId)) fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if (pinch && fingers.size===2) {
      const now=pinchNow(), by=Math.atan2(Math.sin(now.angle-pinch.angle),Math.cos(now.angle-pinch.angle));
      setZoom(options.zoom*pinch.far/Math.max(20,now.far));
      turnCamera(by);
      pinch=now;
      return;
    }
    if (e.pointerType==="mouse" || e.pointerId===viewFinger) pointAt(e);
  });
  const up=e=>{
    turning=null;
    if (e.pointerType==="mouse" && input.aimHeld && !(e.buttons&2)) input.aimHeld=false;
    fingers.delete(e.pointerId);
    if (fingers.size<2 && pinch) { pinch=null; return; }
    if (e.pointerId!==viewFinger) return;
    if (e.type==="pointerup" && e.pointerType!=="mouse" && building() && playing && !panel) {
      pointAt(e);
      readInput();
      input.using=true;
      useTool();
    }
    viewFinger=null;
    input.using=false;
    if (e.pointerType!=="mouse") input.pointing=false;
  };
  canvas.addEventListener("pointerup",up);
  canvas.addEventListener("pointercancel",up);
  canvas.addEventListener("lostpointercapture",up);
  canvas.addEventListener("pointerleave",()=>{ if (!input.using) input.pointing=false; });
  canvas.addEventListener("contextmenu",e=>e.preventDefault());
  canvas.addEventListener("wheel",e=>{
    e.preventDefault();
    setZoom(options.zoom*(e.deltaY>0?1.08:.93));
  },{passive:false});

  // The on-screen stick, for touch
  const pad=document.getElementById("stick"), knob=pad.firstElementChild;
  const slide=e=>{
    if (e.pointerId!==stick.id) return;
    const box=pad.getBoundingClientRect(), half=box.width/2;
    const x=(e.clientX-box.left-half)/half, z=(e.clientY-box.top-half)/half, far=Math.max(1,Math.hypot(x,z));
    stick.x=x/far;
    stick.z=z/far;
    knob.style.transform=`translate(${stick.x*34}px, ${stick.z*34}px)`;
  };
  pad.addEventListener("pointerdown",e=>{ stick.id=e.pointerId; pad.setPointerCapture?.(e.pointerId); slide(e); });
  pad.addEventListener("pointermove",slide);
  for (const end of ["pointerup","pointercancel","lostpointercapture"]) pad.addEventListener(end,e=>{
    if (e.pointerId!==stick.id) return;
    stick.id=null;
    stick.x=stick.z=0;
    knob.style.transform="";
  });
  const fist=el("attack");
  fist.addEventListener("pointerdown",e=>{ e.preventDefault(); wakeSound(); input.attack=true; fist.classList.add("active"); fist.setPointerCapture?.(e.pointerId); });
  for (const end of ["pointerup","pointercancel","lostpointercapture"]) fist.addEventListener(end,()=>{ input.attack=false; fist.classList.remove("active"); });
  // On a phone: tap Aim to aim until you tap it again, and Load to fill the magazine.
  el("aim").addEventListener("click",()=>{ input.aimOn=!input.aimOn; });
  el("load").addEventListener("click",()=>{ if (playing && !panel) startLoading(); });
  setTouch(matchMedia("(pointer: coarse)").matches);
}
const canAim=()=>!guideNow() && !building() && !game.hero.drives && !!ITEMS[held()?.key]?.gun;
function pinchNow() {
  const [a,b]=[...fingers.values()];
  return {far:Math.hypot(b.x-a.x,b.y-a.y),angle:Math.atan2(b.y-a.y,b.x-a.x)};
}
function setTouch(on) {
  document.body.classList.toggle("touch",options.touch==="Auto"?on:options.touch==="Touch");
}
function pointAt(e) {
  mouse.x=e.clientX;
  mouse.y=e.clientY;
  input.pointing=true;
}
function letGo() {
  keys.clear(); fingers.clear();
  stick.id=viewFinger=turning=pinch=null;
  stick.x=stick.z=0;
  document.getElementById("stick").firstElementChild.style.transform="";
  input.pointing=false;
  input.using=input.attack=input.aimHeld=false;
  el("attack").classList.remove("active");
}

// On until you press it again, or run.
function setSneak(on) {
  input.sneak=on;
  el("sneak").classList.toggle("active",on);
  if (on) el("run").classList.remove("active");
}
const goingAnywhere=()=>["up","down","left","right"].some(isDown) || Math.hypot(stick.x,stick.z)>=.15;
// Once a frame: turn keys, stick and mouse into numbers for the game.
function readInput(dt=0) {
  const on=action=>isDown(action)?1:0;
  const push=Math.hypot(stick.x,stick.z);
  // "Run with one press": the key switches it on, and standing still or a second press ends it.
  const held=!!on("sprint");
  if (options.runTap && held && !input.sprintWas) input.runs=!input.runs;
  input.sprintWas=held;
  if (!options.runTap || (!goingAnywhere() && !held)) input.runs=false;
  input.sprint=(options.runTap?input.runs:held) || el("run").classList.contains("active");
  if (input.sprint && (input.moveX || input.moveZ)) setSneak(false);      // running ends it
  const [goX,goZ]=screenToWorld(on("right")-on("left")+stick.x*(push<.15?0:1),on("down")-on("up")+stick.z*(push<.15?0:1));
  // You have weight: it takes a tenth of a second to get going, and a little less to stop.
  // In a car the keys are the pedals and the wheel. The stick, and the keys if you like it better, say where to go.
  const pedals=game.hero.drives && push<.15 && options.steer!=="way";
  input.gas=pedals?on("up")-on("down"):undefined; input.wheel=pedals?on("left")-on("right"):undefined;
  const ease=1-Math.exp(-dt*(goX||goZ?17:24));
  input.moveX+=(goX-input.moveX)*ease; input.moveZ+=(goZ-input.moveZ)*ease;
  if (!goX && !goZ && Math.hypot(input.moveX,input.moveZ)<.08) input.moveX=input.moveZ=0;
  input.striking=input.attack || !!on("attack");
  if (!canAim()) input.aimHeld=input.aimOn=false;
  input.aiming=input.aimHeld || input.aimOn;
  // Weapons aim at chest height, building tools at the ground.
  const at=groundUnder(mouse.x,mouse.y,building()?homeInterior(game.hero.x,game.hero.z)?HOME_FLOOR:0:1);
  // The button and the space bar turn you to whoever is closest. On a phone a tap does too.
  const led=guideNow(), who=led||game.hero;
  const foe=led?input.striking && guideNear(led):(input.striking || (input.using && !input.pointing)) && !building() && (nearestFoe(reachNow()+1.2) || (input.attack && nearestFoe(7)));
  if (foe) { input.aimX=foe.x; input.aimZ=foe.z; return; }
  // Running, you look where you run. Otherwise you look where the mouse is, and walk any way you like.
  if ((!input.pointing || game.hero.running) && !input.using) {
    const moving=input.moveX || input.moveZ;
    input.aimX=who.x+(moving?input.moveX:Math.sin(who.angle));
    input.aimZ=who.z+(moving?input.moveZ:Math.cos(who.angle));
  } else if (at) { input.aimX=at.x; input.aimZ=at.z; }
}
