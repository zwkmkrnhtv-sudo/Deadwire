// The 3D view. It looks at "game" and shows it; it never changes the rules.
// The camera has its own file, camera.js.

let renderer, scene, camera, sun, sky, houseGlow, ghost, ghostRange;
let home;                                // the meshes of your house
const lampPool=[];
let night = 0;                           // 0 is day, 1 is night, and it fades between them
let viewReady=false;                     // everything has been set up and its programs are built
let flat = false;                        // true when only the menus are being checked, without 3D

const geometries = {};                   // name -> shape, built once and used by everything
const soft = { contact:1, contactBox:1, halo:1, flash:1, flame:1, warmth:1, lightPool:1 };

function geometryOf(name) {
  if (soft[name]) return (geometries[name] ||= ["halo","flash","flame"].includes(name) ? new THREE.PlaneGeometry(2,2) : new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2));
  if (name.endsWith("~")) return (geometries[name] ||= leaner(geometryOf(name.slice(0,-1))));
  return (geometries[name] ||= FLORA[name] ? FLORA[name]() : buildModel(MODELS[name],FINE.has(name) || FINE_HOME.has(name) && options.quality!=="Low"));
}

function makeMesh(name) {
  const paintName = paintFor(name), glows = paintName === "glow";
  const mesh = new THREE.Mesh(geometryOf(name), materialOf(paintName));
  mesh.paintName = paintName;
  mesh.castShadow = !glows;
  mesh.receiveShadow = !glows;
  return mesh;
}

// Returns false when this browser can't show 3D.
function setUpView(canvas) {
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  } catch (error) {
    console.error(error);
    return false;
  }
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.CustomToneMapping;        // the film look, in atmosphere.js
  chooseLook();

  scene = new THREE.Scene();
  scene.background = new THREE.Color();
  scene.fog = new THREE.Fog(0xffffff, 45, 95);
  camera = new THREE.PerspectiveCamera(LENS, 1, 6, 190);

  sky = new THREE.HemisphereLight(0xffffff, 0x6a6a50, 1.2);
  sun = new THREE.DirectionalLight(0xffffff, 2.4);
  sun.castShadow = true;
  sun.shadow.normalBias = 0.06;
  sun.shadow.bias = -0.0004;
  scene.add(sky, sun, sun.target);

  readPictures();
  shared.labelMap.value=labelTexture();
  scene.add(oldWires());
  home={};
  for (const name of ["house","homeStuff","houseRoof","houseBack","houseLeft","houseRight","facade","homeDoor","bulb","homeGlow"]) scene.add(home[name]=makeMesh(name));
  home.homeDoor.position.set(-HALF_W,.28,2.88);
  home.bulb.position.set(0,2.66,3.1);
  for (let i=0;i<3;i++) {
    const lamp=new THREE.PointLight(0xffcc88,0,13,1.5);
    lampPool.push(lamp);
    scene.add(lamp);
  }
  houseGlow = new THREE.PointLight(0xffc078, 0, 21, 1.5);
  houseGlow.position.set(0,2.5,4.2);
  scene.add(houseGlow);
  setUpTorch();
  setUpTracks();
  setUpDrift();
  setUpDust();
  setUpEffects();

  // The see-through copy that shows where a piece will go, and a ring for how far a turret reaches.
  ghost = new THREE.Group();
  ghost.paint = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.5, fog: false, toneMapped: false });
  ghostRange = new THREE.Mesh(new THREE.RingGeometry(0.985, 1, 64).rotateX(-Math.PI / 2), ghost.paint);
  scene.add(ghost, ghostRange);

  addEventListener("resize", resizeView);
  applyLook();
  // Get the drawing programs ready now, or the game would hitch at the first dusk.
  for (const kind of Object.keys(FIGURES)) crowdOf(kind);
  crowdOf("survivor"); for (const kind of Object.keys(FIGURES)) crowdOf(kind); dressCrowds();
  for (const kind of ["halo","flash","arrow","lampGlow","contact","contactBox","crate","fir","pole","bulb","street","junction","flame","warmth","lightPool"]) batchFor(kind);
  samplesOfLand();
  viewReady=true;
  buildPrograms();
  return true;
}

function resizeView() {
  redraw=true;
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  resizeDepthPass();
}

// ---------- What an event looks like ----------

const NODE_CHIPS={tree:0x8a6a45,rock:0x8f8d86,ore:0x9a7a5c,crate:0x7d6b57,cache:0x7d6b57,debris:0x7a6a58,salvage:0x8a5630,herbs:0x6f8040,berries:0x7a9446,mushrooms:0xa87a50,stones:0x8f8d86,hay:0xb59a54,cupboard:0x87755c,wreck:0x8a5630,medbox:0xc9c9c0,footlocker:0x566772,wardrobe:0x87755c,desk:0x7d6b57,safe:0x59605f};
const SOFT_NODES=new Set(["herbs","berries","mushrooms","hay"]);
function showEvent({ type, x, z, more }) {
  if (flat) return;
  if (type==="pop") { showBlow(more,x,z,true); if (!dropBody(more)) { dropSimply(more); dustAt(x,.4,z,0x9a937a,4,1.1,.9,.2); } }
  if (type==="jolt") { puff(x,.8,z,0xbfe0ff,9,5,.05); puff(x,1.1,z,0xffe2a0,5,4,.04); dustAt(x,.1,z,0x9a8a6c,3,1,.8,.25); }
  if (type==="splash") { puff(x+Math.sin(game.hero.angle)*.7,.2,z+Math.cos(game.hero.angle)*.7,0xa9c4c8,10,3,.05); poseOf(game.hero).tap=1; }
  if (type==="fall") { dustAt(x,.2,z,0x9a8a6c,9,1.6,1.4,.4); for (const c of LEAF_COLORS) puff(x,.3,z,c,6,5,.1); }
  if (type==="pulled") { pullOut(more); dustAt(x,.1,z,0x9a8a6c,4,1.4,1,.3); poseOf(game.hero).tap=1; }
  if (type==="found") { for (let i=0;i<3;i++) puff(x,.8,z,[0xffc069,0xffe0a0,0xd9782c][i],7,4,.06); poseOf(game.hero).tap=1; }
  if (type==="bossdown" || type==="droverdown") { ramFalls={z:{...more,does:"dead",flinch:0},t:0}; poses.set(ramFalls.z,poseOf(more)); if (options.shake) lens.shake=.5; for (let i=0;i<4;i++) dustAt(x+Math.sin(i*1.6)*1.4,.2,z+Math.cos(i*1.6)*1.4,0x9a958a,4,2,1.4,.5); }
  if (type==="droverslam") { for (let i=0;i<10;i++) dustAt(x+Math.sin(i*.63)*DROVER.slamReach*.7,.15,z+Math.cos(i*.63)*DROVER.slamReach*.7,0x9a8a6c,3,1.8,1.4,.5); if (options.shake) lens.shake=Math.max(lens.shake,.5*Math.max(0,1-Math.hypot(x-game.hero.x,z-game.hero.z)/18)); }
  if (type==="rushhit") { dustAt(x,.3,z,0x9a8a6c,6,1.4,1,.45); if (options.shake) lens.shake=Math.max(lens.shake,.25); }
  if (type==="shieldhit") { puff(x,1.5,z,0xffd9a0,6,5,.04); }
  if (type==="shieldbreak") { puff(x,1.6,z,0xc79a2c,14,7,.12); puff(x,1.4,z,0x8f9a92,12,6,.12); dustAt(x,.3,z,0x9a8a6c,6,1.4,1,.4); if (options.shake) lens.shake=.3; }
  if (type==="digging") { dustAt(x,.9,z,0x8a7355,5+more,1.3,1,.35); puff(x,1,z,0x6b4c2c,8,4,.09); if (options.shake) lens.shake=Math.max(lens.shake,.12); poseOf(game.hero).tap=1; }
  if (type==="dug") { dustAt(x,.8,z,0x8a7355,16,2.6,2.2,.6); puff(x,1.2,z,0x6b4c2c,22,6,.14); if (options.shake) lens.shake=.35; }
  if (type==="crash") { dustAt(x,1,z,0xa8a59b,12,2.4,1.8,.5); puff(x,1.4,z,0x85867f,16,7,.16); if (options.shake) lens.shake=.45; }
  if (type==="pillar") { dustAt(x,1,z,0xa8a59b,16,3,2.4,.7); puff(x,1.8,z,0x85867f,26,8,.2); }
  if (type==="slam") { for (let i=0;i<10;i++) dustAt(x+Math.sin(i*.63)*2.6,.1,z+Math.cos(i*.63)*2.6,0xa8a59b,1,1.6,1.2,.45); if (options.shake) lens.shake=.4; }
  if (type==="roar" && options.shake) lens.shake=.5;
  if (type==="rockfall") { for (let i=0;i<9;i++) dustAt(x+Math.sin(i*.7)*1.2,.1,z+Math.cos(i*.7)*1.2,0xa8a59b,1,1.2,1.3,.5); puff(x,.4,z,0x85867f,20,7,.17); nearShake({x,z},.5); }
  if (type==="howl") { waves.push({x,z,reach:more,t:0},{x,z,reach:more*.8,t:-.12}); if (options.shake) lens.shake=Math.max(lens.shake,more>10?.5:.15); }
  if (type==="burst") startBlast(x,z,more);
  if (type==="climbing") dustAt(x,.4,z,0x94866e,4,1.2,1,.28);
  if (type==="speaker") { for (let i=0;i<4;i++) sparkAt(x+wobble(i,.6),.8+.4*i,z+wobble(i+3,.6),1.2); puff(x,1.2,z,0xffc069,14,7,.07); }
  if (type==="dazzled") { puff(x,2.3,z,0xfff0c8,16,6,.08); if (options.shake) lens.shake=Math.max(lens.shake,.25); }
  if (type==="floodout") { for (let i=0;i<5;i++) sparkAt(x+wobble(i,.5),2.1+.1*i,z+wobble(i+3,.5),1.2); if (more==="broken") puff(x,2.3,z,0xcfd6d0,16,6,.06); }
  if (type==="breaker") for (let i=0;i<4;i++) sparkAt(x+wobble(i,.3),.9+.2*i,z+wobble(i+2,.3),.9);
  if (type==="prowl") puff(x,1.5,z,0xb8f0a0,6,4,.05);
  if (type==="choked") puff(x,2.2,z,0x8ff0ff,18,7,.09);
  if (type==="friend") for (let i=0;i<3;i++) puff(x,1.6,z,[0x59d0e8,0xbfeef6,0x2f9ab4][i],8,4,.07);
  if (type==="worndown") dustAt(x,.3,z,0x9a937a,5,1.1,1.1,.3);
  if (type==="ramming") dustAt(x,.2,z,0x9a8a6c,5,1.4,1.1,.35);
  if (type==="caged") { dustAt(x,.2,z,0x9a8a6c,8,2,1.3,.4); if (options.shake) lens.shake=Math.max(lens.shake,.15); }
  if (type==="stairs") { resetCamera(); stepAt={x:game.hero.x,z:game.hero.z}; }
  if (type==="hunted") { layDown(more); dustAt(x,.2,z,0xa8977a,5,1.2,1,.3); }
  if (type==="hit") showBlow(more,x,z);
  if (type==="knock") showKnock(x,z,more);
  if (type==="stick" && more.kind==="arrow") plantArrow(x,z,more);
  if (type==="stick" && more.kind!=="arrow") puff(x,1,z,0xb0a894,2,3,.05);
  if (type==="slammed") { dustAt(x,.9,z,0x9a907c,4,.9,.8,.3); burstAlong(x,1.1,z,-(more.pushX||0),-(more.pushZ||0),0x8a7a62,5,2,.06); }
  if (type==="build") { dustAt(x,.1,z,0xa8977a,7,2.2,1.3,.38); puff(x,.4,z,0xb39a72,7,4,.09); poseOf(game.hero).tap=1; }
  if (type==="cabin") for (const [a,b] of [[-3.4,3],[3.4,3],[-3.4,-2],[3.4,-2],[-3.4,-7],[3.4,-7],[0,4]]) dustAt(a,.4,b,0x94866e,6,2.4,2,.5);
  if (type==="remove" || type==="break") { dustAt(x,.4,z,0x94866e,9,2.2,1.5,.42); puff(x,.9,z,0x7d6348,18,7,.17); }
  if (type==="pound" || type==="doorbreak") puff(x,1.2,z,0x9a8f7c,type==="pound"?3:14,4,.07);
  if (type==="thump") puff(x,.9,z,0xa58a62,4,5,.08);
  if (type==="ouch") { const b=game.hero.blow; poseOf(game.hero).hit=.16; if (b) kickCamera(b.dx,b.dz,.06+.06*b.force); dustAt(x,1,z,0x8c806c,2,.5,.5,.25); }
  if (type==="eat") poseOf(game.hero).eat=.5;
  if ((type==="door" || type==="homedoor") && Math.hypot(x-game.hero.x,z-game.hero.z)<2.6) poseOf(game.hero).open=.75;
  if (type==="strike" && more) { puff(x,SOFT_NODES.has(more)||more==="stones"?.35:1.1,z,NODE_CHIPS[more],SOFT_NODES.has(more)?4:8,5,.09); if (more==="rock"||more==="ore") sparkAt(x,1,z,.5); }
  if (SETTINGS.yields[type]) {
    puff(x,SOFT_NODES.has(type)?.5:.8,z,NODE_CHIPS[type],SOFT_NODES.has(type)?7:14,SOFT_NODES.has(type)?3.5:6,SOFT_NODES.has(type)?.08:.14);
    if (type==="tree") fellTree(game.nodes.get(toCell(x)+","+toCell(z)) || {kind:"tree",x,z,cx:toCell(x),cz:toCell(z)});
    else if (!SOFT_NODES.has(type)) dustAt(x,.3,z,type==="rock"||type==="ore"?0xa8a59b:0x9a8a6c,6,1.4,1.2,.36);
  }
  if (type==="house") { puff(x||0,1.5,z||3,0xa58a62,8,6,.12); dustAt(x||0,1,z||3,0x94866e,5,2,1.3,.35); if (options.shake) lens.shake=.35; }
  if (type==="shot") recoil=.12;
  if (type==="clatter") { puff(x,.3,z,0xb9beb8,7,6,.08); dustAt(x,.1,z,0xa8977a,4,1.2,1,.3); }
  if (type==="turret") { const q=pieceAt(toCell(x),toCell(z)); if (q) sparkAt(x+Math.sin(q.angle)*1.4,1.55,z+Math.cos(q.angle)*1.4,.9); }
}
const sparks=[];                         // bright flashes that last a blink
function sparkAt(x,y,z,size) { if (sparks.length<24) sparks.push({x,y:y+elevation(x,z),z,size,t:.07}); }

// ---------- Drawing one frame ----------

function drawGame(dt, time, input) {
  const hero = game.hero;
  if (flat) return;
  moveCamera(dt);
  const inside=homeInterior(flatX(hero.x),hero.z), here={x:flatX(hero.x),z:hero.z}, below=levelOf(hero.x)<0;      // here: where you see yourself
  houseGlow.position.z=inside?-1:7.4; houseGlow.position.y=inside?2.9:5.2;
  recoil=Math.max(0,recoil-dt);
  clearCrowds();
  countCloseUp();
  clearMarks();
  updateWear();
  updateTerrain(here,below);
  scatter(here,dt);
  if (!below) addMatrix("contactBox",homeShadow());
  drawHome(inside,dt);
  updateDarkness(dt);
  drawLand(dt);
  drawCables({x:flatX(game.hero.x),z:game.hero.z},options.distance+12);
  if (!hero.drives) { animateHero(dt,time,input); printsOf(hero,1); } else Object.assign(poseOf(hero),{x:hero.x,z:hero.z,yaw:hero.angle,speed:0,feet:null});
  if (!below) drawCars(dt);
  if (!below) { drawCallow(time); drawDeposits(here,options.distance); }
  if (!inside && !hero.drives) addMatrix("contact",flatMatrix(hero.x,hero.z,0,.62,.62,.05));
  for (const z of game.zombies) if(Math.hypot(flatX(z.x)-here.x,z.z-hero.z)<options.distance && inView(z.x,z.z) && onScreen(flatX(z.x),elevation(z.x,z.z),z.z,5)) {
    if (z.boss) { BOSS_LOOKS[z.kind](z,dt,time); addMatrix("contact",flatMatrix(z.x,z.z,0,1.7,1.7,.05)); continue; }
    if (z.kind==="drover") { animateDrover(z,dt,time); addMatrix("contact",flatMatrix(z.x,z.z,0,1.3,1.3,.05)); continue; }
    animateInfected(z,dt,time);
    printsOf(z,lookOf(z).scale/FIGURE_SCALE,lookOf(z).limp);
    if (!(z.down>0)) drawKindGear(z,time);
    if(z.warden && z.rising<=0) {
      const y=floorAt(z.x,z.z);
      strapOn("linkRig",rootM,B.chest);
      if(z.cycle>WARDEN.warn) glowAt(z.x,y+2.55,z.z,z.cycle>WARDEN.rush?.65:2);
    }
    const wide=.62*SETTINGS.zombies[z.kind].size;
    if (!(z.rising>.4) && !(z.down>0)) addMatrix("contact",flatMatrix(z.x,z.z,0,wide,wide,.05));
  }
  for (const a of game.animals) if (!below && Math.hypot(a.x-here.x,a.z-hero.z)<options.distance && onScreen(flatX(a.x),elevation(a.x,a.z),a.z,5)) {
    animateAnimal(a,dt,time);
    const wide=.95*ANIMAL_SCALE[a.kind]*PLANS[a.kind].long+.12;
    addMatrix("contact",flatMatrix(a.x,a.z,0,wide,wide,.05));
  }
  drawCrew(hero,options.distance,dt,time);
  drawFolk(here,options.distance,below,dt,time);
  if (!below) drawMeet(here,options.distance);
  drawWaves(dt);
  drawBlasts(dt);
  if (ramFalls) { ramFalls.t+=dt; (BOSS_LOOKS[ramFalls.z.kind]||animateDrover)(ramFalls.z,dt,time,ramFalls.t); if (ramFalls.t>3.8) ramFalls=null; }
  animateResting(dt,time);
  updateCrows(dt,time);
  animateFallen(dt);
  tidyBodies(); tidyTracks(); animateBodies(dt);
  drawPlanted(dt);
  updateEffects(dt,time);
  for (let i=sparks.length-1;i>=0;i--) { const f=sparks[i]; instance("flash",f.x,f.y,f.z,lens.yaw,f.size*(.6+f.t*9),-lens.tilt); if ((f.t-=dt)<=0) sparks.splice(i,1); }
  drawGunThings(dt);
  for (const b of game.bullets) {
    if (b.kind==="round") continue;
    if (b.kind==="can") { const t=1-b.left/b.whole; instance("hold_can",b.x,elevation(b.x,b.z)+1.4*(1-t)+4*2.1*t*(1-t),b.z,time*9,1.5,time*13); }
    else instance(b.kind==="arrow"?"arrow":"bullet",b.x,elevation(b.x,b.z)+(b.up?b.up*b.left/b.whole:0),b.z,b.angle);
  }
  for (const l of game.lures) instance("hold_can",l.x,elevation(l.x,l.z)+.12+.12*Math.abs(Math.sin(time*17)),l.z,time*5,1.5,.8*Math.sin(time*23),.5*Math.cos(time*19));
  let lights=0;
  if (droverLight && Math.hypot(droverLight.x-here.x,droverLight.z-here.z)<32) { const lamp=lampPool[lights++]; lamp.position.copy(droverLight); lamp.color.setHex(0xff9d4a); lamp.intensity=30; }
  droverLight=null;
  for (const piece of game.layers.values()) {
    if (below) break;
    if (piece.kind==="roof" && Math.hypot(piece.x-hero.x-lens.toEyeX*1.5,piece.z-hero.z-lens.toEyeZ*1.5)<3.4) continue;
    instance(piece.kind,piece.x,elevation(piece.x,piece.z),piece.z,piece.rotation);
  }
  const far=options.distance+8, floorNow=levelOf(hero.x), hiddenIn=p=> !!siteInside(p.x,p.z) && !inView(p.x,p.z), onView=p=>below?floorNow===SHELTER_PAGE && levelOf(p.x)===floorNow:levelOf(p.x)===floorNow || floorNow>0 && !levelOf(p.x) && !homeInterior(p.x,p.z);
  for (const piece of game.pieces.values()) {
    if (Math.abs(flatX(piece.x)-here.x)>far || Math.abs(piece.z-hero.z)>far || !onView(piece) || hiddenIn(piece)) continue;
    const health = piece.hp / piece.maxHp;
    const ground=elevation(piece.x,piece.z), indoors=homeInterior(flatX(piece.x),piece.z), base=ground+(indoors && !levelOf(piece.x)?HOME_FLOOR:0), spread=SETTINGS.pieces[piece.kind].size && footprint(piece.kind,piece.rotation);
    const thin=JOINS.has(piece.kind);
    if (health<.75 && !thin && SETTINGS.pieces[piece.kind].solid) for (const [a,b] of spread?cellsOf(piece.kind,piece.cx,piece.cz,piece.rotation):[[piece.cx,piece.cz]]) instance("damage",a*2,base,b*2,piece.rotation+a*2+b);
    if (piece.kind==="plot" && piece.growth>=1 && !sproutOf(piece)) instance("ripe",piece.x,base,piece.z,0);
    if (!indoors && piece.kind!=="pit") addMatrix("contactBox",flatMatrix(piece.x,piece.z,0,...(spread?[spread[0]*1.22,spread[1]*1.24]:thin?armsOf(piece)===5?[1.45,.7]:armsOf(piece)===10?[.7,1.45]:[1.2,1.2]:[1.5,1.5]),.045));
    if (piece.kind==="campfire" || piece.kind==="fireplace") {
      const hearth=piece.kind==="fireplace";
      const back=hearth?-.4:0, turn=piece.rotation;
      drawFire(piece.x+Math.sin(turn)*back,base+(hearth?.24:.12),piece.z+Math.cos(turn)*back,hearth?HEARTH_FIRE:CAMP_FIRE,1,dt,time,hearth?0:1);
    }
    if (piece.kind==="floorlamp") {
      const turn=piece.rotation, back=SETTINGS.pieces.floorlamp.foot[2], lx=piece.x-Math.sin(turn)*back, lz=piece.z-Math.cos(turn)*back;
      glowAt(lx,base+1.5,lz,.55);
      if (lights<lampPool.length && Math.hypot(piece.x-hero.x,piece.z-hero.z)<16) { const lamp=lampPool[lights++]; lamp.position.set(flatX(lx)+Math.sin(turn)*.4,base+1.7,lz+Math.cos(turn)*.4); lamp.color.setHex(0xffb870); lamp.intensity=5+night*24; }
    }
    if (piece.kind==="gridLight" && piece.powered) {
      const turn=piece.rotation, lx=piece.x+Math.sin(turn)*.3, lz=piece.z+Math.cos(turn)*.3;
      glowAt(lx,base+2.25,lz,.7); if (!indoors) poolAt(lx,lz,5.5);
      if (lights<lampPool.length && Math.hypot(piece.x-hero.x,piece.z-hero.z)<18) { const lamp=lampPool[lights++]; lamp.position.set(flatX(lx)+Math.sin(turn)*.6,base+2.5,lz+Math.cos(turn)*.6); lamp.color.setHex(0xffe0b0); lamp.intensity=4+night*16; }
    }
    if (piece.kind==="lamp") {
      if (night>.1) { instance("lampGlow",piece.x,base,piece.z,piece.rotation); glowAt(piece.x,base+3,piece.z,1.1); poolAt(piece.x+Math.sin(piece.rotation)*1.1,piece.z+Math.cos(piece.rotation)*1.1,6); }
      if (lights<lampPool.length && Math.hypot(piece.x-hero.x,piece.z-hero.z)<18) {
        const lamp=lampPool[lights++];
        lamp.position.set(piece.x+Math.sin(piece.rotation)*1.2,base+3,piece.z+Math.cos(piece.rotation)*1.2);
        lamp.color.setHex(0xffd9a6);
        lamp.intensity=night*22;
      }
    }
    if (piece.kind==="outpostMast") { drawMast(piece,base,time); continue; }
    if (drawShelterPiece(piece,base,time)) continue;
    if (piece.kind==="yardBell") { drawYardBell(piece,base,time); continue; }
    if (piece.kind==="cage") { drawCage(piece,base,dt,time); continue; }
    if (piece.subject) drawCaught(piece,piece.subject,dt,time);
    if (drawFort(piece,base,health,dt,time) || drawYard(piece,base,dt,time)) continue;
    modelsFor(piece.kind).forEach((name, i) => {
      if (piece.kind === "plot" && i) {
        if (piece.planted) instance(sproutOf(piece)||name,piece.x,base+.2,piece.z,0,1,0,0,.24+piece.growth);
        return;
      }
      // Only the top part of a turret turns, and a damaged piece is a shorter piece.
      instance(name,piece.x,base,piece.z,i?piece.angle:piece.rotation,1,0,0,piece.open?.06:.5+.5*health);
    });
  }
  for (const wall of game.edges.values()) {
    if (below || Math.abs(wall.x-here.x)>far || Math.abs(wall.z-hero.z)>far) continue;
    const base=elevation(wall.x,wall.z), health=wall.hp/wall.maxHp;
    if (!drawFort(wall,base,health,dt,time)) instance(wall.kind,wall.x,base,wall.z,wall.rotation,1,0,0,.6+.4*health);
    if (night>.12 && wall.kind.endsWith("indow") && [...game.layers.keys()].length) glowAt(wall.x,base+1.5,wall.z,.7);
  }
  for (const {ground} of terrain.values()) ground.renderOrder=openPits?-2:0;
  openPits=0;
  drawPulled(dt);
  drawPlaces(here,options.distance,dt,time);
  if (Math.hypot(hero.x,hero.z)<30) drawRadio(time);
  for (const old of night<.1 || below?NOTHING:sitesAround(here.x,here.z,30)) {              // one old lamp still burns in each abandoned place
    const level=landHeight(old[2],old[3]), [lx,ly,lz]=siteLights[old[1]]||[], [x,y,z]=old.house?houseLamp(old.house):[old[2]+lx,level+ly,old[3]+lz], flicker=.82+.18*Math.sin(time*7+x)*Math.sin(time*2.3+z);
    glowAt(x,y,z,1.1*flicker);
    if (lights<lampPool.length) {
      const lamp=lampPool[lights++];
      lamp.position.set(x,y+.1,z+.4);
      lamp.color.setHex(0xffbe6c);
      lamp.intensity=night*38*flicker;
    }
  }
  if (!below) lights=drawCampLights(here,options.distance,dt,time,lights);
  if (isUnder(hero.x)) lights=drawUnder(hero,dt,time,lights);
  if (!inside && night>.12) glowAt(0,2.7,3.2,1.6);
  drawTorch(hero,below,dt);
  drawDrift(hero,below,dt,time);
  if ((night>.2||below) && lights<lampPool.length && !inside) {          // you always see a little around you; the lamp on your cap is in torch.js
    const lamp=lampPool[lights++], ahead=.4;
    lamp.position.set(here.x+Math.sin(hero.angle)*ahead,elevation(hero.x,hero.z)+(siteInside(hero.x,hero.z)?2.6:3.4),hero.z+Math.cos(hero.angle)*ahead);
    lamp.color.setHex(0xc8d0e0);
    lamp.intensity=(below?1:night)*(below?20:11);
  }
  if(below && siteInside(hero.x,hero.z)?.kind==="relayVault") {
    for(const i of [0,5]) {
      const {x,z}=spotIn("Site Twelve",-1,i,2), y=elevation(x,z)+2.35;
      glowAt(x,y,z,1.4);
      if(lights<lampPool.length) {
        const lamp=lampPool[lights++];
        lamp.position.set(flatX(x),y,z);
        lamp.color.setHex(0xff5020);
        lamp.intensity=19+6*Math.sin(time*3+i);
      }
    }
  }
  for (;lights<lampPool.length;lights++) lampPool[lights].intensity=0;
  flushInstances();
  sendCrowds();
  drawGhost(input);
  drawLight(dt, time);
  renderScene();
  drawWords();
}

function drawGhost(input) {
  const spec = SETTINGS.pieces[input.tool];
  const placing = building();
  shared.building.value += ((placing?1:0)-shared.building.value)*.2;
  shared.aimCell.value.set(2*toCell(input.pointing?input.aimX:game.hero.x),0,2*toCell(input.pointing?input.aimZ:game.hero.z));
  ghost.visible = placing && input.pointing;
  ghostRange.visible = ghost.visible && Boolean(spec?.range);
  if (input.tool==="renovate" && placing) {
    if (ghost.kind!=="renovate") { ghost.kind="renovate"; ghost.clear(); ghost.add(new THREE.Mesh(geometryOf("partBox"),ghost.paint)); }
    ghost.rotation.y=0; ghost.paint.color.set(pickedPart?0xffb25e:hueOf(true));
    ghost.visible=lightPart(ghost);
    return;
  }
  ghost.scale.set(1,1,1);
  if (!ghost.visible) return;
  const { cx, cz, side } = aimTarget(), [gx, gz] = side ? edgeMiddle(cx, cz, side) : middleOf(input.tool, cx, cz, game.rotation);
  if (ghost.kind !== input.tool) {
    ghost.kind = input.tool;
    ghost.clear();
    for (const name of ["repair","upgrade"].includes(input.tool)?["marker"]:modelsFor(input.tool)) ghost.add(new THREE.Mesh(geometryOf(name), ghost.paint));
  }
  const good = spec ? canPlace(input.tool, cx, cz, side) : input.tool==="repair" ? !!repairCost(cx, cz, side) : input.tool==="upgrade" ? !!(upgradeCost(cx, cz, side) || (!side && atHome(cx, cz) && houseCost())) : Boolean(topPiece(cx, cz, side));
  ghost.paint.color.set(hueOf(good));
  const [near]=SIDES.flatMap(([a,b],i)=>JOINS.has(pieceAt(cx+a,cz+b)?.kind)?[i]:[]);     // a palisade turns by itself to meet the last one
  ghost.rotation.y=side?(side==="x"?Math.PI/2:0):JOINS.has(input.tool) && near!==undefined?(near%2?Math.PI/2:0):game.rotation;
  ghost.position.set(flatX(gx), elevation(gx,gz)+(homeInterior(gx,gz)?HOME_FLOOR:0)+.03, gz);
  ghostRange.position.set(ghost.position.x, 0.08, ghost.position.z);
  if (spec?.range) ghostRange.scale.setScalar(spec.range);
}

// Pictures for the tool buttons, taken of the real models. A new piece gets its picture for free.
let TABLE = null;
const STUDIO_EYE = new THREE.Vector3(3.4, 2.5, 4.2).normalize();
// A gun seen from its right side by somebody who looks from `eye`: rise is how far the muzzle points up, turn and tilt how far it turns away.
function gunPose(eye, rise, turn, tilt) {
  const right = new THREE.Vector3(0, 1, 0).cross(eye).normalize(), up = eye.clone().cross(right), flatWays = new THREE.Matrix4().makeBasis(eye.clone().negate(), up, right);
  return new THREE.Matrix4().makeRotationAxis(eye, rise).multiply(flatWays).multiply(new THREE.Matrix4().makeRotationZ(tilt)).multiply(new THREE.Matrix4().makeRotationY(turn));
}
const LONG_TOOLS = new Set(["pry","driver","wrench","shovel","mallet","pliers","hoe"]);
function takePicture(names) {
  if (flat) return "";
  const size = 256;
  const gun = names[0].endsWith("Gun"), studio = new THREE.Scene(), eye = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  studio.add(new THREE.HemisphereLight(0xe4ebf0, 0x4a4036, 1.9));
  const lamp = new THREE.DirectionalLight(0xfff0da, 4.6), back = new THREE.DirectionalLight(0xbfd4e6, 2.2);
  studio.add(lamp, lamp.target, back, back.target);
  const size3 = new THREE.Box3();
  for (const name of names) {
    const model = new THREE.Mesh(geometryOf(name), materialOf(paintFor(name)));
    if (name.endsWith("Gun")) { model.setRotationFromMatrix(gunPose(STUDIO_EYE,.66,.42,.16)); model.updateMatrixWorld(); }
    else if (name.startsWith("hold_") && !name.endsWith("can")) { model.rotation.set(.1,name.includes("bow")?-1.1:1.1,-.72,"ZXY"); model.updateMatrixWorld(); }      // long things lie across the picture
    else if (LONG_TOOLS.has(name)) { model.rotation.set(-.43,.68,-.66,"YXZ"); if (name==="mallet" || name==="pry") model.rotateY(-1.35); model.updateMatrixWorld(); }
    else if (names.length===1 && FINE.has(name)) { model.rotation.y=.34; model.updateMatrixWorld(); }              // its front to you
    model.castShadow = model.receiveShadow = true;
    size3.expandByObject(model);
    studio.add(model);
  }
  // Stand far enough back that tall things fit in the picture too.
  const ball = size3.getBoundingSphere(new THREE.Sphere()), hung = (names[0].startsWith("hold_") && names[0]!=="hold_can") || LONG_TOOLS.has(names[0]);
  eye.position.set(3.4, 2.5, 4.2).normalize().multiplyScalar(.94 * (names[0]==="hold_can" ? ball.radius * 3.9 : hung ? ball.radius * (gun ? 3.2 : LONG_TOOLS.has(names[0]) ? 3.1 : 2.85) : Math.max(1.05, ball.radius) * 3.75)).add(ball.center);
  eye.lookAt(ball.center);
  // A lamp from the left that throws real shadows, a cool one from behind for the outline, and a table to stand on.
  lamp.target.position.copy(ball.center); lamp.position.copy(ball.center).addScaledVector(new THREE.Vector3(-.62, .78, .5), ball.radius * 4);
  back.target.position.copy(ball.center); back.position.copy(ball.center).add(new THREE.Vector3(1.5, .9, -1.8));
  lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.radius = 4; lamp.shadow.normalBias = ball.radius * .012;
  Object.assign(lamp.shadow.camera, { left: -ball.radius * 1.5, right: ball.radius * 1.5, top: ball.radius * 1.5, bottom: -ball.radius * 1.5, near: ball.radius, far: ball.radius * 8 });
  const wide = ball.radius * (hung ? 1.75 : 2.1), table = new THREE.Mesh(new THREE.PlaneGeometry(wide * 2, wide * 2), TABLE ||= new THREE.MeshLambertMaterial({ color: 0x5c625f, map: roundPicture(false), transparent: true, depthWrite: false }));
  if (hung) { table.position.copy(ball.center).addScaledVector(eye.position.clone().sub(ball.center).normalize(), -ball.radius * .45); table.lookAt(eye.position); }      // long things hang on a board
  else { table.rotation.x = -Math.PI / 2; table.position.set(ball.center.x, size3.min.y - .005, ball.center.z); }
  table.receiveShadow = true; table.renderOrder = -1;
  studio.add(table);
  const picture = inStudio(size, size, hung ? .55 : 1, () => renderer.render(studio, eye));
  lamp.shadow.map?.dispose();
  return picture;
}
// Borrows the game's own canvas for one picture, without haze or mist, and gives everything back.
function inStudio(w, h, light, paint) {
  const ratio = renderer.getPixelRatio(), keep = shared.hazeSpan.value.clone(), mist = shared.mist.value.w, who = shared.hero.value.clone();
  shared.hazeSpan.value.set(900,999);
  shared.hero.value.set(0,900,0);        // or it cuts a hole, to look through to you
  shared.mist.value.w = 0;
  shared.studio.value = light;
  renderer.setPixelRatio(1);
  renderer.setSize(w, h, false);
  renderer.setClearColor(0x1f2425, 1);        // the same as --tile in style.css
  paint();
  const picture = renderer.domElement.toDataURL();
  shared.studio.value = 0;
  shared.hero.value.copy(who);
  shared.hazeSpan.value.copy(keep);
  shared.mist.value.w = mist;
  renderer.setPixelRatio(ratio);
  resizeView();
  return picture;
}
