// Starts everything, runs the loop, and turns presses and events into something you see and hear.

const el=id=>document.getElementById(id);
const STEP=1/60;                         // the rules always move in steps this long, on every computer
let redraw=true;
let playing=false;                       // false on the title, pause and end screens
let clock=0, leftOver=0, lastTime=0, lastCell="";
let slowSeconds=0, messageTimer=0;

function start() {
  titleYard();
  if (!setUpView(el("view"))) {
    if (location.hash!=="#menus") {      // with #menus the page still opens, to check the menus without 3D
      el("screen").hidden=false;
      el("cardBody").innerHTML="<h2>No 3D here</h2><p>This browser can't show 3D. Try the newest Chrome, Edge, Firefox or Safari.</p>";
      return;
    }
    flat=true;
  }
  setUpInput(el("view"));
  setUpRenovate();
  setupMenus();
  setUpScreens();
  el("run").onclick=()=>{ el("run").classList.toggle("active"); setSneak(false); };
  el("sneak").onclick=()=>setSneak(!input.sneak);
  el("rotate").onclick=turnPiece;
  el("action").onclick=()=>useNearby();
  el("pause").onclick=pause;
  document.addEventListener("visibilitychange",()=>{ if (document.hidden) pause(); });
  equip(0);
  resetCamera();
  showScreen("title","Loading");
  initSaves(text=>showScreen("title",text));
  requestAnimationFrame(frame);
}
// A game was started, loaded or rebuilt: show it.
function enterGame() {
  started=true;
  letGo();
  closeMenu();
  resetCamera();
  equip(game.selected);
  saveClock=0;
  leftOver=0;
  wakeSound();
  hideScreen();
}
const turnPiece=()=>{ game.rotation=(game.rotation+Math.PI/2)%(2*Math.PI); };

// ---------- Buttons and keys ----------

function keyPressed(code) {              // called by input.js
  wakeSound();
  const action=actionFor(code);
  if (action==="callTeam" && playing && !panel) return void (orderAll(nextOrder()) || say("No companions yet"));
  if (panel) {
    if (code==="Escape" || action===panel) closeMenu();
    else if (TABS[action] || action==="Companions" || action==="Settlement" && settlementOpen()) openMenu(action);
    return;
  }
  if (!playing) {
    if (code==="Escape" && screenName==="pause") hideScreen();
    else if (action==="pause" && screenName==="pause") hideScreen();
    else if (code==="Escape" && screenName!=="title" && screenName!=="lost") DO.back();
    else if ((code==="Enter" || code==="NumpadEnter") && !/BUTTON|INPUT|SELECT|SUMMARY/.test(document.activeElement?.tagName)) el("cardBody").querySelector(".main")?.click();
    return;
  }
  if (code==="Escape") return building()?equip(game.selected):pause();
  if (TABS[action] || action==="Companions" || action==="Settlement" && settlementOpen()) return openMenu(action);
  if (action==="turnPiece") { if (building()) turnPiece(); else if (!game.hero.drives) startLoading(); }
  if (action==="sound") { soundOn=!soundOn; applyVolume(); say(soundOn?"Sound on":"Sound off"); }
  if (action==="speed") el("fps").hidden=!el("fps").hidden;
  if (action==="sneak") setSneak(!input.sneak);
  if (action==="use") useNearby();
  if (action==="pause") pause();
  if (action==="lookLeft") turnCamera(-Math.PI/4);
  if (action==="lookRight") turnCamera(Math.PI/4);
  const number=/^(Digit|Numpad)(\d)$/.exec(code);
  if (number && +number[2]>=1 && +number[2]<=SETTINGS.belt) equip(number[2]-1);
}
function pause() {
  if (!playing) return;
  closeMenu();
  el("run").classList.remove("active"); setSneak(false);
  letGo();
  writeSave();
  showScreen("pause","");
}
function say(text) {
  el("message").textContent=text;
  el("message").classList.add("on");
  messageTimer=Math.max(2.2,text.length*.07);
}

let nextPull=0;                          // pulling somebody out takes a moment
// What the action button and E do with the thing in reach.
function useNearby(target) {
  wakeSound();
  const hero=game.hero;
  if (!playing || panel || game.swing || hero.resting>0) return;
  if (guideNow()) return endGuide();
  const item=target?.kind?target:localAction(), inHand=ITEMS[input.tool];
  if (item?.kind==="car") return useCar(item);
  if (goodToTake(inHand) && (!item || item.kind==="shore" && helpOf(inHand))) {
    if (!consume()) say(inHand.eat && hero.hunger>=100?"Not hungry":"You don't need that now");
    if (!held()) equip(game.selected);
    return;
  }
  if (!item) return say("Nothing in reach");
  if (item.kind==="folk") return openTalk(item.who);
  if (item.kind==="page") return openPage(item.tale);
  if (item.slots && item.kind!=="pickup") return openMenu("Storage",item);
  if (SETTINGS.pieces[item.kind]?.grid) return openMenu("Production");
  if (item.kind==="bed") return say(restInBed()?"Well rested. Running takes less out of you for 5 minutes":"Rested");
  if (item.kind==="radio" || item.kind==="radioPost") { askMove=null; return openRadio(); }
  if (item.kind==="find") {
    if(item.key==="neural" && !heard("echo12")) return say("Locked. Listen to your cabin radio first");
    if(item.key==="neural" && !game.wardenDown) return say("Warden lock · Defeat the Warden first");
    interact(item); return;
  }
  if (["hatch","shelter","dig","stairs","generator","console","cell","card","cardDoor","speaker","flood","breaker"].includes(item.kind)) { const what=useBunker(item); return BUNKER_WORDS[what] && say(BUNKER_WORDS[what]); }
  if (CALLOW_ACTS[item.kind]) return say(CALLOW_WORDS[useCallow(item)]);
  if (item.kind==="yardBell") { const left=ringYard(item); return left && say("It still hums. Ready in "+left+" s"); }
  if (item.kind==="cage") { const what=useCage(item); return BUNKER_WORDS[what] && say(BUNKER_WORDS[what]); }
  if (item.kind==="coop" && !item.eggs && carried("feed") && found("hens") && !item.fed) return interact(item) && say("Fed. Twice as many eggs in the morning");
  if (item.kind==="coop" && !item.eggs) return say(found("hens")?"The hens lay their eggs at night":"Empty. There might be hens on a farm");
  if (["scopeDesk","cell12","rigBench"].includes(item.kind)) return openMenu("Technology");
  if (item.kind==="bench") return openMenu("Crafting");
  if (item.kind==="campfire" || item.kind==="fireplace") { craftGroup="Food"; return openMenu("Crafting"); }
  if (item.kind==="tower") { const up=hero.tower; return say(interact(item)?up?"Down again":"Up on the watchtower. Use your bow":"Step clear"); }
  if (item.kind==="shore") return interact(item) ? gained({rawwater:SCOOP}) : say("Pack full");
  if (item.kind==="tank") return tankFull(item) ? interact(item) ? gained({water:TANK_GIVES}) : say("Pack full") : say("Empty until tomorrow. It waters every plot within "+SETTINGS.pieces.tank.reach+" m");
  if (SETTINGS.pieces[item.kind]?.crop) {
    const seeds=cropOf(item.kind).seeds;
    if (!item.planted && canChoose()) return openMenu("Crops",item);
    if (!item.planted) return say(interact(item)?"Seeds planted":seeds>1?"You need "+seeds+" seeds":"You need seeds. Herbs have them.");
    if (item.growth<1 && !item.fed && carried("fertilizer")) return interact(item) && say("Fertilized. "+Math.floor(item.growth*100)+"% grown");
    if (item.growth<1) return say("Growing "+Math.floor(item.growth*100)+"%");
  }
  if (item.kind==="pickup") {
    const got=item.slots.map(s=>s.n+" "+itemName(s.key).toLowerCase()).join(", ");
    return say(interact(item)?"+"+got:"Pack full");
  }
  if (item.kind==="pit" && trapNeeds(item)) {
    if (clock<nextPull) return;
    nextPull=clock+.55;
    if (interact(item) && !item.caught.length) say("Empty. New leaves on top");
    return;
  }
  if (trapNeeds(item)) return say(interact(item)?(item.kind==="fire"?"New wood laid":"Trap set"):"Need "+materials(SETTINGS.pieces.fire.refuel));
  const tool=SETTINGS.tools[item.kind];
  if (tool && held()?.key!==tool) {      // the right tool is on the belt: take it, and go on
    let at=game.slots.findIndex(s=>s?.key===tool);
    if (at<0) return say("You need: "+itemName(tool).toLowerCase()+(RECIPES[tool]?". Make one under Craft.":""));
    if (at>=SETTINGS.belt) {             // out of the backpack: into an empty hand slot, or swap
      const free=game.slots.slice(0,SETTINGS.belt).indexOf(null), to=free<0?game.selected:free;
      moveStack(at,to);
      at=to;
    }
    equip(at);
  }
  if (tool && held().life===0) return say("Worn out. Fix it with a repair kit.");
  if (!interact(item)) say(tool!==undefined && hero.stamina<SURVIVAL.swingCost?"Catch your breath":"Step clear");
}

// ---------- Building with the mouse or a finger ----------

let clicked=null;                        // a tree or rock you pressed on: work on it, don't swing at the air
function toolStarted() {                 // called by input.js
  lastCell="";
  clicked=null;
  if (!playing || building() || game.hero.drives || guideNow()) return;
  readInput();
  const cx=toCell(input.aimX), cz=toCell(input.aimZ), hero=game.hero;
  if (nearestFoe(4.5)) return;
  // A click on a door opens it, when you stand close.
  const door=doorsNear(input.aimX,input.aimZ,1.3)[0];
  if (door && Math.hypot(door.x-hero.x,door.z-hero.z)<3.2) { clicked={kind:"siteDoor"}; return useNearby(door); }
  if (Math.abs(input.aimX)<1 && Math.abs(input.aimZ-3)<1.3 && Math.hypot(hero.x,hero.z-3)<3.2) { clicked={kind:"entry"}; return useNearby({kind:"entry",open:game.doorOpen}); }
  for (const [a,b] of [[0,0],[0,1],[1,0],[-1,0],[0,-1]]) {
    const item=pieceAt(cx+a,cz+b) || game.nodes.get((cx+a)+","+(cz+b));
    if (!item || item.returnDay || !usable(item.kind) || Math.hypot(item.x-input.aimX,item.z-input.aimZ)>1.7 || Math.hypot(item.x-hero.x,item.z-hero.z)>SETTINGS.reach) continue;
    clicked=item;
    return useNearby(item);
  }
}
// The square or the edge you point at. Repair, upgrade and remove find a house wall when you point right at it.
function aimTarget() {
  const x=input.aimX, z=input.aimZ, spec=SETTINGS.pieces[input.tool], edge=edgeNear(x,z);
  if (spec?.edge) return edge;
  const wall=!spec && edgeAt(edge.cx,edge.cz,edge.side);
  return wall && Math.abs(edge.side==="x"?x-wall.x:z-wall.z)<.45?edge:{cx:toCell(x),cz:toCell(z)};
}
function useTool() {                     // while it is held, so you can draw a row of walls
  if (!input.using || game.hero.resting>0 || !building() || guideNow()) return;
  if (game.hero.drives) { if (lastCell!=="car") { lastCell="car"; say("Get out of the car first"); } return; }
  if (input.tool==="renovate") { if (lastCell!=="picked") { lastCell="picked"; pickPart(); } return; }
  const {cx,cz,side}=aimTarget(), cell=cx+","+cz+(side||"");
  if (cell===lastCell) return;
  const first=lastCell==="";
  lastCell=cell;
  const tool=input.tool, no=text=>{ if (first) { say(text); playSound("no"); } };
  if (tool==="repair") {
    const cost=repairCost(cx,cz,side), kit=have("patch");
    if (!cost) return no("Nothing damaged here");
    return repair(cx,cz,side)?say("Used "+(kit?"a repair kit":materials(cost))):no("Need "+materials(cost));
  }
  if (tool==="upgrade") {
    if (!side && atHome(cx,cz) && !topPiece(cx,cz)) {
      const why=whyNotHouse();
      if (why) return no(why==="Need more"?"Need "+materials(houseCost()):why);
      return upgradeHouse() && say(HOUSE_LEVELS[game.houseLevel].name+". "+HOUSE_LEVELS[game.houseLevel].gives);
    }
    const cost=upgradeCost(cx,cz,side);
    if (!cost) return no("Can't be improved");
    return upgradePiece(cx,cz,side)?say("Upgraded"):no("Need "+materials(cost));
  }
  if (tool==="remove") {
    if (!removePiece(cx,cz,side)) no(topPiece(cx,cz,side)?.subject || topPiece(cx,cz,side)?.slots?.some(Boolean) || topPiece(cx,cz,side)?.caught?.length?"Empty it first":topPiece(cx,cz,side) && topPiece(cx,cz,side)===basePost()?"You live here":"Nothing here");
  } else {
    const why=whyNot(tool,cx,cz,side);
    if (why) return no(why==="Need more"?"Need "+materials(priceOf(tool)):why);
    placePiece(tool,cx,cz,side);
  }
  lastBelt="";
}

// ---------- The loop ----------

let nextFrame=0;
function frame(now) {
  requestAnimationFrame(frame);
  if (options.frames && now<nextFrame-2) return;
  nextFrame=Math.max(now,nextFrame+1000/(options.frames||1000));
  const beganAt=performance.now();
  meterFrame(now);
  const dt=Math.min(.1,Math.max(0,(now-lastTime)/1000));       // after a long gap, don't jump
  lastTime=now;
  updateMusic();
  if (panel) { meterReset(); return menuTick(dt); }
  const behind=!playing && !started;     // the yard moves a little behind the title
  if (!playing && !redraw && !behind) return meterReset();
  redraw=false;
  if (playing && (saveClock+=dt)>SURVIVAL.saveSeconds) writeSave();
  readInput(dt);
  clock+=dt;
  titleCamera(behind);
  if (behind) wanderTitle(dt);
  if (playing) {
    useTool();
    leftOver+=dt;
    while (leftOver>=STEP) {
      leftOver-=STEP;
      updateGame(STEP,{...input,shooting:guideNow()?input.striking || input.using:game.hero.drives?input.striking:!building() && (input.striking || (input.using && !clicked))});
      // Keep going on the tree you hold the button on.
      if (clicked && input.using && !guideNow() && !game.swing && clicked.kind in SETTINGS.tools && !clicked.returnDay && game.hero.stamina>=SURVIVAL.swingCost) interact(clicked);
    }
    footsteps(dt);
  }
  for (const event of game.events.splice(0)) tellPlayer(event);
  drawGame(playing||behind?dt:0,clock,input);
  updateSound(clock);
  fadeGains(dt);
  fadeReport(dt);
  drawBars(dt);
  checkSpeed(beganAt);
}
let goalFlash=0, radioCall=3;
// One sound for every foot that really comes down. The bodies know when (feet.js).
function footsteps() {
  const h=game.hero, feet=poseOf(h).feet;
  if (!feet) return;
  for (const foot of [feet.L,feet.R]) if (foot.landed) {
    foot.landed=false;
    if (feet.go) playSound("step",foot.x+h.x-flatX(h.x),foot.z);
  }
}

let knockedAt=-1e9;                       // when you were last told about somebody at the door
function tellPlayer(event) {
  const {type,x,z,more}=event;
  if (gunEvent(event) || careEvent(event) || carEvent(event)) return;
  const heard=blowSound(event);
  if (heard) playSound(...heard); else playSound(type==="door" && !more?"doorshut":type==="pound" && more.metal?"poundmetal":type,x,z);
  if (type==="pound") { beatenDoor(x,z); if (Math.random()<.4) playSound("groan",x,z); if (more.inside && more.first && performance.now()-knockedAt>15000) { knockedAt=performance.now(); say("Something is beating on the door"); } }
  if (type==="doorbreak" && more.inside) say("They broke the door open");
  if (type==="strike") playSound({tree:"chop",rock:"mine",ore:"mine",herbs:"rustle",hay:"rustle",berries:"rustle",mushrooms:"rustle",stones:"mine"}[more]||"clank");
  if (type==="night" && hordeDay()) playSound("warning");
  showEvent(event);
  countHorde(type);
  if (SETTINGS.yields[type]) gained(more);
  if (more && typeof more==="object" && (BOXES[type] || SETTINGS.yields[type])) { const news=planNews(more); if (news) say(news); }
  if (type==="plandone") { planLook={}; }
  if (type==="visitor") say(more[0]+" from "+PEOPLES[more[1]].name.replace(/^The/,"the")+" is at your gate, with things to trade");
  if (type==="visitleft") say(more+" went on before the night");
  if (type==="goal") goalFlash=2.5;
  if (type==="crafted") gained({[madeBy(more)]:RECIPES[more].makes||1},"Made");
  if (type==="guide") { equip(game.selected); say("You see through "+more.name+" now. Your own body stands still"); }
  if (type==="guideend") say(more?more+": you are back":"You are back");
  if (type==="guidefar") say("The signal ends here");
  if (type==="learned") say("Learned: "+TECHS[more].name);
  if (type==="pulled") gained({scrap:roomOf(more.body.kind)*2});
  if (type==="food") gained(more||{food:2});
  if (type==="found") {
    say("Found: "+FINDS[more].name);
    const teaches=Object.values(TECHS).find(t=>t.find===more);
    if (teaches && TRAILS[more]) say("Found: "+FINDS[more].name+" · "+teaches.name+" is under Technology");
    if (more==="neural") openMenu("Radio");
    else if (isLetter(more) || more==="log12" || more==="memo12") openMenu("Papers");
  }
  if(type==="warden") say("Warden online · Site Twelve");
  if (type==="arrived") say(PLACES[more].name);
  if (type==="supply") say("Radio: a supply crate came down. See the map");
  if (type==="drover") say("A bell, far away. Somebody leads them tonight");
  if (type==="droverdown") say("The Drover is down. The others have lost their way");
  if (type==="shieldbreak") say("Its shield breaks");
  if (type==="yardbell") say(more?more+(more===1?" companion hears":" companions hear")+" the bell":"Nobody is close enough to hear it");
  if (type==="hatchbreak") say("They broke the hatch of your shelter open");
  if (type==="breach") say(more>1?"Another one comes down the stairs":"They are in your shelter");
  if (type==="outpost") say(more+" is yours now. The place has more to give than any other");
  if (type==="outpostraid") say(more.held?more.name+" was attacked in the night and held":more.name+" was attacked in the night. "+(more.lost?more.lost+" things are gone, and the":"The")+" mast is "+(more.broken?"broken":"damaged"));
  if (CALLOW_NEWS[type]) say(CALLOW_NEWS[type]);
  if (type==="headhome") say("Radio: the horde is moving. Head home now");
  if (type==="friend") say(more+" listens to you now");
  if (type==="worndown") say(more+" needs service at your modification station");
  if (type==="caged") say("The cage trap caught one");
  if (type==="bossdown") say(SETTINGS.zombies[more.kind].name+" is down");
  if (type==="speaker") say(more?"Cable cut. "+more+" to go":"All cut. Now it feels your blows");
  if (type==="choked") say("You broke its shout. Hit it now");
  if (type==="scouted") say(more);
  if (type==="moved") say("Your headquarters is now "+(more==="cabin"?"your cabin":more==="base"?"here":"the "+more));
  if (type==="needhelp") say("Somebody is calling for help "+arrowTo(x,z));
  if (type==="calls") say("Radio: "+more+" needs help. See the map");
  if (type==="helped") say("You helped "+more[0]+". They left you something");
  if (type==="hail") say("They want a toll. Talk to them, or walk away fast");
  if (type==="raid") say("They attack you");
  if (type==="standing") say(PEOPLES[more[0]].name+": "+more[1]);
  if (type==="folkdown") say(more+" is down");
  if (type==="claimed") say(more+" is yours");
  if (type==="ambush") say("It never saw you");
  if (type==="orders") say((more[0]?"Team "+more[0]:"Everyone")+": "+({Home:"return home",Hold:"wait here"}[more[1]]||more[1].toLowerCase()));
  if (type==="roar" && more==="call") say("It calls for help");
  if (type==="full") say(more==="spill"?"Pack full. The rest lies at your feet":"Pack full");
  if (type==="worn") say("Something wore out. Check your gear.");
  if (type==="broken") say("Worn out. Fix it with a repair kit.");
  if (type==="warning") say("Horde in "+SETTINGS.warningSeconds+" seconds"+(newTonight().length?" · New: "+newTonight().map(k=>KIND_NAMES[k]).join(", "):""));
  if (type==="night") say(hordeDay()?"The horde is here":"Nightfall");
  if (type==="dawn") { if (!hordeReport()) say("Day "+game.day); writeSave(); }
  if (type==="down") { letGo(); closeMenu(); writeSave(); }
  if (type==="dead") showDeath();
  if (type==="lost") { letGo(); closeMenu(); showScreen("lost",""); }
}

// "Sneaking, unseen": looked up a few times a second.
let stanceWait=0;
function drawStance(dt) {
  if ((stanceWait-=dt)>0) return;
  stanceWait=.2;
  const sign=el("stance"), seen=sneaking() && hunted();
  sign.hidden=!sneaking();
  if (sneaking()) { setText("stance",seen?"They see you":"Sneaking · unseen"); sign.classList.toggle("alert",seen); }
}
const pad=n=>String(n).padStart(2,"0");
function drawBars(dt) {
  const hero=game.hero, day=game.phase==="day";
  setBar("houseBar",baseHp());
  setBar("heroBar",hero.hp/SETTINGS.hero.hp);
  setBar("hungerBar",hero.hunger/100);
  setBar("staminaBar",hero.stamina/100);
  drawStance(dt);
  drawAils(dt);
  const minutes=Math.floor((day?360:1080)+game.elapsed*720/phaseLength())%1440;
  setText("phase",`Day ${game.day} · ${pad(Math.floor(minutes/60))}:${pad(minutes%60)}`);
  setText("region",district(hero.x,hero.z));
  const left=game.zombies.filter(z=>!z.roam).length+game.toSpawn.length, seconds=Math.ceil(secondsToHorde());
  const active=!day && hordeDay();
  setText("horde",active?left+" left":seconds>=100?Math.floor(seconds/60)+":"+pad(seconds%60):seconds+" s");
  setText("hordeLabel",active?"Horde":"Next horde");
  el("hordeBox").classList.toggle("alert",active||seconds<=SETTINGS.warningSeconds);
  el("hordeBox").classList.toggle("near",hordeDay());
  const home=baseSpot(), far=farTo(home.x,home.z);
  drawCrewChip();
  const leads=guideNow();
  if (leads) setText("way","You lead "+leads.name+" · your body is "+arrowTo(game.hero.x-leads.x+game.hero.x,game.hero.z-leads.z+game.hero.z)+" "+Math.round(gap(leads,game.hero))+" m");
  else setText("way",exitText()||far>14?exitText()||`Home ${arrowTo(home.x,home.z)} ${Math.round(far)} m · ${walkText(far)}`:"");
  const item=localAction(), inHand=ITEMS[input.tool];
  setText("task",game.swing?"":game.jobs[0]?itemName(game.jobs[0].key)+" · "+Math.ceil(game.jobs[0].left)+" s":item?.planted?"Crop "+Math.floor(item.growth*100)+"%":"");
  setBar("swingBar",game.swing?1-game.swing/swingTime():0);
  el("swing").hidden=!game.swing;
  const eats=goodToTake(inHand) && (!item || item.kind==="shore" && helpOf(inHand));
  const led=guideNow(), action=led?"Come back":CALLOW_ACTS[item?.kind]?callowAct(item):item?.kind==="car"?CAR_WORDS[item.part]:eats?takeWord(inHand):item?.kind==="shore"?"Fill up":item?.kind==="tank" && tankFull(item)?"Take water":["gate","door","houseDoor","entry","siteDoor"].includes(item?.kind)?(item.open?"Close":"Open"):
    item?.kind==="page"?"Read":item?.kind==="folk"?isTrader(item.who)?"Trade":"Talk":item?.slots && item.kind!=="pickup"?"Open":({shelter:"Go down",dig:"Dig",yardBell:"Ring",bank:"Power",solarRack:"Power",conveyor:"Inspect",scopeDesk:"Research",cell12:"Inspect",rigBench:"Modify",tree:"Chop",rock:"Mine",ore:"Mine",herbs:"Pick",berries:"Pick",mushrooms:"Pick",stones:"Pick up",crate:"Search",debris:"Search",campfire:"Cook",fireplace:"Cook",pickup:"Take",bed:"Rest",plot:item?.planted?(item.growth<1?(!item.fed && carried("fertilizer")?"Fertilize":"Growing"):"Harvest"):"Plant",greenhouse:item?.planted?(item.growth<1?(!item.fed && carried("fertilizer")?"Fertilize":"Growing"):"Harvest"):"Plant",tower:hero.tower?"Climb down":"Climb up",bench:"Craft",find:"Take",hatch:"Go down",stairs:"Go up",generator:"Switch on",console:found(bunkerNow()?.note)?"Open door":"Read",card:"Take",cardDoor:bunkerNow() && bunkerState(bunkerNow().key).card?"Open":"Look",speaker:"Cut cable",flood:"Light",breaker:"Switch on",cell:found("helmet")?"Fit helmet":"Look",cage:item?cageNeeds(item)||"Baited":"",hay:"Gather",cupboard:"Search",wreck:"Search",medbox:"Search",footlocker:"Search",wardrobe:"Search",desk:"Search",safe:"Search",coop:item?.eggs?"Take eggs":found("hens")?"Hens":"Look",
      radioPost:waitingSignal() && game.radio.fixed?"Listen":"Radio",
      radio:!game.radio.fixed?(RADIO_PARTS.every(found)?"Fix":"Look"):waitingSignal()?"Listen":"Radio"})[item?.kind]||(item?trapNeeds(item)||"Salvage":"");
  el("action").hidden=!action;
  setText("actionKey",keyName(keyFor("use")));
  setText("actionName",action);
  syncBelt();
  goalFlash=Math.max(0,goalFlash-dt);
  const goal=fieldGoal(options.hints!==false);
  setText("goalText",goal.text);
  setText("goalWay",goalWay(goal.at));
  const plan=options.hints!==false || game.plans.length?planText():"";
  setText("goalPlan",plan);
  el("goal").hidden=!goal.text && !plan;
  el("goal").classList.toggle("fresh",goalFlash>0);
  el("goal").classList.toggle("hot",!!goal.hot);
  lookAround();
  // The radio calls until you listen.
  if ((radioCall-=dt)<=0) { radioCall=5; if (waitingSignal() && far<30) playSound("call",...(game.base?[home.x,home.z]:RADIO)); }
  const weapon=inHand && (inHand.gun||inHand.throw||inHand.melee);
  setText("attack",hero.drives?"Horn":inHand?.gun?"Shoot":inHand?.throw?"Throw":weapon?"Attack":"Punch");
  drawGunHud();
  drawCarHud();
  messageTimer-=dt;
  if (messageTimer<=0) el("message").classList.remove("on");
}
const barAt={};
function setBar(id,share) {
  share=Math.round(Math.max(0,Math.min(1,share))*200)/200;
  if (barAt[id]!==share) el(id).style.transform=`scaleX(${barAt[id]=share})`;
}
const textAt={};
function setText(id,text) {              // only touch the page when something changed
  text=String(text);
  if (textAt[id]!==text) el(id).textContent=textAt[id]=text;
}

// Once a second: the numbers for F, and when it was slow for 3 seconds, draw a little less.
function checkSpeed(started) {
  if (!meterEnd(started)) return;
  if (!el("fps").hidden) setText("fps",meterText());
  if (!playing) { slowSeconds=0; return; }
  slowSeconds=meter.fps<(options.frames===30?24:40)?slowSeconds+1:0;
  if (slowSeconds>=3 && !flat) { drawLess(); slowSeconds=0; }
}

start();
