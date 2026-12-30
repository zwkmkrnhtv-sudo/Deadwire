// The 3D view. It looks at "game" and shows it; it never changes the rules.

let houseMesh, renderer, scene, camera, sun, sky, houseGlow, ghost, ghostRange;
let roofMesh, facade, entryDoor, outsideLight, homeGlow;
const lampPool=[];
let zoom = 1;                            // mouse wheel
let shake = 0;                           // a knock on the camera when the house is hit
let night = 0;                           // 0 is day, 1 is night, and it fades between them
const cameraSpot = { x: 0, z: 4 };

const geometries = {};                   // name -> shape, built once and used by everything
const soft = { contact:1, contactBox:1, halo:1 };

function geometryOf(name) {
  if (soft[name]) return (geometries[name] ||= name==="halo" ? new THREE.PlaneGeometry(2,2) : new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2));
  return (geometries[name] ||= FLORA[name] ? FLORA[name]() : buildModel(MODELS[name]));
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
  camera = new THREE.PerspectiveCamera(45, 1, 4, 170);

  sky = new THREE.HemisphereLight(0xffffff, 0x6a6a50, 1.2);
  sun = new THREE.DirectionalLight(0xffffff, 2.4);
  sun.castShadow = true;
  sun.shadow.normalBias = 0.06;
  sun.shadow.bias = -0.0004;
  scene.add(sky, sun, sun.target);

  createTerrain();
  houseMesh=makeMesh("house");
  roofMesh=makeMesh("houseRoof");
  facade=makeMesh("facade");
  entryDoor=makeMesh("homeDoor");
  entryDoor.position.set(-.9,0,2.88);
  outsideLight=makeMesh("bulb");
  outsideLight.position.set(0,2.66,3.1);
  homeGlow=makeMesh("homeGlow");
  scene.add(houseMesh,roofMesh,facade,entryDoor,outsideLight,homeGlow);
  for (let i=0;i<3;i++) {
    const lamp=new THREE.PointLight(0xffcc88,0,13,1.5);
    lampPool.push(lamp);
    scene.add(lamp);
  }
  houseGlow = new THREE.PointLight(0xffb545, 0, 24, 1.5);
  houseGlow.position.set(0,2.5,4.2);
  scene.add(houseGlow);
  setUpDust();

  // The see-through copy that shows where a piece will go, and a ring for how far a turret reaches.
  ghost = new THREE.Group();
  ghost.paint = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.5, fog: false, toneMapped: false });
  ghostRange = new THREE.Mesh(new THREE.RingGeometry(0.985, 1, 64).rotateX(-Math.PI / 2), ghost.paint);
  scene.add(ghost, ghostRange);

  addEventListener("resize", resizeView);
  applyLook();
  // Get the drawing programs ready now, or the game would hitch at the first dusk.
  for (const kind of ["halo","lampGlow","contact","contactBox","crate","fir","pole"]) batchFor(kind);
  renderer.compile(scene, camera);
  return true;
}

function resizeView() {
  redraw=true;
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  resizeDepthPass();
}

const shown = new Map();                 // a thing in the game -> its meshes
const spare = {};                        // meshes to use again, so nothing new is made mid-fight

function meshesFor(thing, names) {
  let entry = shown.get(thing);
  if (!entry) {
    const meshes = names.map((name) => {
      const mesh = spare[name]?.pop() || makeMesh(name);
      mesh.visible = true;
      if (!mesh.parent) scene.add(mesh);
      return mesh;
    });
    shown.set(thing, (entry = { names, meshes }));
  }
  entry.seen = true;
  return entry.meshes;
}

function hideTheRest() {
  for (const [thing, entry] of shown) {
    if (!entry.seen) {
      entry.meshes.forEach((mesh, i) => {
        mesh.visible = false;
        (spare[entry.names[i]] ||= []).push(mesh);
      });
      shown.delete(thing);
    }
    entry.seen = false;
  }
}

// ---------- Little cubes that fly around when something happens ----------

const puffs = [], puffShape = new THREE.BoxGeometry(.24,.24,.24);
const puffPaints = {};

function puff(x, y, z, color, count, speed) {
  for (let i = 0; i < count; i++) {
    let p = puffs.find((one) => one.life <= 0);
    if (!p) {
      if (puffs.length >= 120) return;
      p = { mesh: new THREE.Mesh(puffShape) };
      puffs.push(p);
      scene.add(p.mesh);
    }
    p.mesh.material = puffPaints[color] ||= new THREE.MeshLambertMaterial({ color });
    p.mesh.position.set(x, y+elevation(x,z), z);
    p.life = 0.4 + Math.random() * 0.4;
    p.vx = (Math.random() - 0.5) * speed;
    p.vy = Math.random() * speed;
    p.vz = (Math.random() - 0.5) * speed;
  }
}

function updatePuffs(dt) {
  for (const p of puffs) {
    p.life -= dt;
    p.mesh.visible = p.life > 0;
    if (p.life <= 0) continue;
    p.vy -= 18 * dt;
    p.mesh.position.x += p.vx * dt;
    p.mesh.position.y = Math.max(elevation(p.mesh.position.x,p.mesh.position.z)+0.1, p.mesh.position.y + p.vy * dt);
    p.mesh.position.z += p.vz * dt;
    p.mesh.scale.setScalar(Math.min(1, p.life * 3));
  }
}

function showEvent({ type, x, z }) {
  if (type === "pop") puff(x, 1, z, 0x839263, 12, 9);
  if (type === "hit") puff(x, 1.2, z, 0xd7f0a8, 2, 6);
  if (type === "build") puff(x, 0.3, z, 0xd9c39a, 8, 6);
  if (type === "remove" || type === "break") puff(x, 0.8, z, 0x9a6b3f, 14, 9);
  if (type === "thump") puff(x, 0.9, z, 0xc99a63, 3, 6);
  if (type === "ouch") puff(x, 1.2, z, 0xe8762c, 5, 6);
  if (SETTINGS.yields[type]) puff(x, 1, z, type === "tree" ? 0xbb8642 : 0xcacccd, 14, 6);
  if (type === "house") { puff(0, 1.5, 0, 0xffc94a, 8, 9); shake = 0.35; }
}

// ---------- Drawing one frame ----------

function drawGame(dt, time, input) {
  const hero = game.hero;
  const inside=homeInterior(hero.x,hero.z);
  houseGlow.position.z=inside?-2:3.5;
  const behind=Math.abs(hero.x)<4 && hero.z< -6.5 && hero.z> -13;
  roofMesh.visible=!inside && !behind;
  facade.visible=entryDoor.visible=outsideLight.visible=roofMesh.visible;
  homeGlow.visible=roofMesh.visible && night>.12;
  houseMesh.visible=!behind;
  entryDoor.rotation.y+=(Number(game.doorOpen)*1.57-entryDoor.rotation.y)*Math.min(1,dt*11);
  recoil=Math.max(0,recoil-dt);
  scatter(hero);
  addMatrix("contactBox",homeShadow());
  animateActor(hero,dt,time,input);
  if (!inside) addMatrix("contact",flatMatrix(hero.x,hero.z,0,.62,.62,.05));
  for (const z of game.zombies) if(Math.hypot(z.x-hero.x,z.z-hero.z)<options.distance) {
    animateActor(z,dt,time,input);
    const wide=.62*SETTINGS.zombies[z.kind].size;
    if (!(z.rising>.4)) addMatrix("contact",flatMatrix(z.x,z.z,0,wide,wide,.05));
  }
  let lights=0;
  for (const piece of game.layers.values()) {
    if (piece.kind==="roof" && Math.abs(hero.x-piece.x)<2.2 && hero.z-piece.z<1.6 && hero.z-piece.z> -4) continue;
    instance(piece.kind,piece.x,elevation(piece.x,piece.z),piece.z,piece.rotation);
  }
  const far=options.distance+8;
  for (const piece of game.pieces.values()) {
    if (Math.abs(piece.x-hero.x)>far || Math.abs(piece.z-hero.z)>far) continue;
    const health = piece.hp / piece.maxHp;
    const ground=elevation(piece.x,piece.z), indoors=homeInterior(piece.x,piece.z), base=ground+(indoors?.27:0);
    if (health<.75) instance("damage",piece.x,base,piece.z,piece.rotation);
    if (piece.kind==="plot" && piece.growth>=1) instance("ripe",piece.x,base,piece.z,0);
    if (!indoors) addMatrix("contactBox",flatMatrix(piece.x,piece.z,0,1.5,1.5,.045));
    if (piece.kind==="lamp") {
      if (night>.1) { instance("lampGlow",piece.x,base,piece.z,piece.rotation); glowAt(piece.x,base+3,piece.z,1.5); }
      if (lights<lampPool.length && Math.hypot(piece.x-hero.x,piece.z-hero.z)<18) {
        const lamp=lampPool[lights++];
        lamp.position.set(piece.x+Math.sin(piece.rotation)*1.2,base+3,piece.z+Math.cos(piece.rotation)*1.2);
        lamp.color.setHex(0xffd9a6);
        lamp.intensity=night*22;
      }
    }
    modelsFor(piece.kind).forEach((name, i) => {
      if (piece.kind === "plot" && i) {
        if (piece.planted) instance(name,piece.x,base+.2,piece.z,0,1,0,0,.24+piece.growth);
        return;
      }
      // Only the top part of a turret turns, and a damaged piece is a shorter piece.
      instance(name,piece.x,base,piece.z,i?piece.angle:piece.rotation,1,0,0,piece.open?.06:.5+.5*health);
    });
  }
  for (const site of game.ruins) {               // one old lamp still burns in each abandoned place
    if (night<.1 || Math.hypot(site.x-hero.x,site.z-hero.z)>34) continue;
    const [x,y,z]=siteLights[site.kind], flicker=.82+.18*Math.sin(time*7+site.x)*Math.sin(time*2.3+site.z), level=elevation(site.x,site.z);
    glowAt(site.x+x,level+y,site.z+z,1.1*flicker);
    if (lights<lampPool.length) {
      const lamp=lampPool[lights++];
      lamp.position.set(site.x+x,level+y+.1,site.z+z+.4);
      lamp.color.setHex(0xff9a4a);
      lamp.intensity=night*22*flicker;
    }
  }
  if (homeGlow.visible) glowAt(0,2.7,3.2,1.6);
  for (;lights<lampPool.length;lights++) lampPool[lights].intensity=0;
  flushInstances();
  for (const bullet of game.bullets) {
    const mesh = meshesFor(bullet, ["bullet"])[0];
    mesh.position.set(bullet.x, 0, bullet.z);
    mesh.rotation.y = bullet.angle;
  }
  hideTheRest();
  updatePuffs(dt);
  drawGhost(input);
  moveCamera(dt);
  drawLight(dt, time);
  renderScene();
}

function drawGhost(input) {
  const spec = SETTINGS.pieces[input.tool];
  const placing = spec || ["remove","repair"].includes(input.tool);
  shared.building.value += ((placing?1:0)-shared.building.value)*.2;
  shared.aimCell.value.set(2*toCell(input.pointing?input.aimX:game.hero.x),0,2*toCell(input.pointing?input.aimZ:game.hero.z));
  ghost.visible = Boolean(spec || input.tool === "remove") && input.pointing;
  ghostRange.visible = ghost.visible && Boolean(spec?.range);
  if (!ghost.visible) return;
  const cx = toCell(input.aimX), cz = toCell(input.aimZ);
  if (ghost.kind !== input.tool) {
    ghost.kind = input.tool;
    ghost.clear();
    for (const name of modelsFor(input.tool)) ghost.add(new THREE.Mesh(geometryOf(name), ghost.paint));
  }
  const good = spec ? canPlace(input.tool, cx, cz) : Boolean(topPiece(cx, cz));
  ghost.paint.color.set(good ? 0x8dff9a : 0xff5a4a);
  ghost.rotation.y=game.rotation;
  ghost.position.set(cx*2, elevation(cx*2,cz*2)+.03, cz*2);
  ghostRange.position.set(ghost.position.x, 0.08, ghost.position.z);
  if (spec?.range) ghostRange.scale.setScalar(spec.range);
}

function resetCamera() {
  cameraSpot.x = game.hero.x;
  cameraSpot.z = game.hero.z;
  night = shake = 0;
}

function moveCamera(dt) {
  const follow = 1-Math.exp(-dt*options.sensitivity);
  cameraSpot.x += (game.hero.x - cameraSpot.x) * follow;
  cameraSpot.z += (game.hero.z - cameraSpot.z) * follow;
  shake = Math.max(0, shake - dt);
  const far = zoom * (camera.aspect < 1 ? 1.35 : 1);     // stand back on a tall phone screen
  const jolt = shake * Math.sin(shake * 90) * 0.8;
  const level=elevation(cameraSpot.x,cameraSpot.z);
  camera.position.set(cameraSpot.x + jolt, level+19 * far, cameraSpot.z + 15 * far);
  shared.hero.value.set(game.hero.x, elevation(game.hero.x,game.hero.z)+1.1, game.hero.z);
  camera.lookAt(cameraSpot.x + jolt, level, cameraSpot.z - 0.5);
}

// Where on the ground (or at a height above it) is this spot on the screen?
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), spot = new THREE.Vector3();
function groundUnder(screenX, screenY, height) {
  ray.setFromCamera(new THREE.Vector2((screenX / innerWidth) * 2 - 1, 1 - (screenY / innerHeight) * 2), camera);
  plane.constant = -height;
  for(let i=0;i<3;i++) {
    if(!ray.ray.intersectPlane(plane,spot)) return null;
    plane.constant = -height-elevation(spot.x,spot.z);
  }
  return ray.ray.intersectPlane(plane, spot);
}

// Pictures for the tool buttons, taken of the real models. A new piece gets its picture for free.
function takePicture(names) {
  const size = 128, ratio = renderer.getPixelRatio();
  const studio = new THREE.Scene(), eye = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  studio.add(new THREE.HemisphereLight(0xffffff, 0x8a8478, 3.2));
  const lamp = new THREE.DirectionalLight(0xfff2dd, 3.6);
  lamp.position.set(-2, 5, 4);
  studio.add(lamp);
  const size3 = new THREE.Box3();
  for (const name of names) {
    const model = new THREE.Mesh(geometryOf(name), materialOf(paintFor(name)));
    size3.expandByObject(model);
    studio.add(model);
  }
  const keep = shared.hazeSpan.value.clone(), mist = shared.mist.value.w;
  shared.hazeSpan.value.set(900,999);
  shared.mist.value.w = 0;
  // Stand far enough back that tall things fit in the picture too.
  const ball = size3.getBoundingSphere(new THREE.Sphere());
  eye.position.set(3.4, 2.5, 4.2).normalize().multiplyScalar(Math.max(1.05, ball.radius) * 3.75).add(ball.center);
  eye.lookAt(ball.center);
  renderer.setPixelRatio(1);
  renderer.setSize(size, size, false);
  renderer.setClearColor(0x000000, 0);
  renderer.render(studio, eye);
  const picture = renderer.domElement.toDataURL();
  shared.hazeSpan.value.copy(keep);
  shared.mist.value.w = mist;
  renderer.setPixelRatio(ratio);
  resizeView();
  return picture;
}
