// The 3D view. It looks at "game" and shows it; it never changes the rules.

let houseMesh, renderer, scene, camera, sun, sky, houseGlow, ghost, ghostRange;
let roofMesh, facade, entryDoor, outsideLight;
const lampPool=[];
let zoom = 1;                            // mouse wheel
let shake = 0;                           // a knock on the camera when the house is hit
let night = 0;                           // 0 is day, 1 is night, and it fades between them
const cameraSpot = { x: 0, z: 4 };

const geometries = {};                   // name -> shape, built once and used by everything
const paint = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
const glowPaint = new THREE.MeshBasicMaterial({ vertexColors: true });

function geometryOf(name) {
  return (geometries[name] ||= buildModel(MODELS[name]));
}

function makeMesh(name) {
  const glows = name === "bullet";
  const mesh = new THREE.Mesh(geometryOf(name), glows ? glowPaint : paint);
  mesh.castShadow = !glows;
  mesh.receiveShadow = !glows;
  return mesh;
}

// Returns false when this browser can't show 3D.
function setUpView(canvas) {
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  } catch (error) {
    console.error(error);
    return false;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  scene = new THREE.Scene();
  scene.background = new THREE.Color();
  scene.fog = new THREE.Fog(0xffffff, 45, 95);
  camera = new THREE.PerspectiveCamera(45, 1, 1, 160);

  sky = new THREE.HemisphereLight(0xffffff, 0x6a6a50, 1.6);
  sun = new THREE.DirectionalLight(0xffffff, 2.4);
  sun.position.set(-18, 30, 14);
  sun.castShadow = true;
  const resolution = options.shadows==="High" ? 2048 : 1024;
  sun.shadow.mapSize.set(resolution, resolution);
  sun.shadow.normalBias = 0.05;
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 80 });
  scene.add(sky, sun, sun.target);

  createTerrain();
  houseMesh=makeMesh("house");
  roofMesh=makeMesh("houseRoof");
  facade=makeMesh("facade");
  entryDoor=makeMesh("homeDoor");
  entryDoor.position.set(-.9,0,2.88);
  outsideLight=new THREE.Mesh(geometryOf("bulb"),glowPaint);
  outsideLight.position.set(0,2.61,3.33);
  scene.add(houseMesh,roofMesh,facade,entryDoor,outsideLight);
  for (let i=0;i<3;i++) {
    const lamp=new THREE.PointLight(0xffcc88,0,10,1.6);
    lampPool.push(lamp);
    scene.add(lamp);
  }
  houseGlow = new THREE.PointLight(0xffb545, 0, 26, 1.4);
  houseGlow.position.set(0,3.4,3.5);
  scene.add(houseGlow);

  // The see-through copy that shows where a piece will go, and a ring for how far a turret reaches.
  ghost = new THREE.Group();
  ghost.paint = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.5 });
  ghostRange = new THREE.Mesh(new THREE.RingGeometry(0.985, 1, 64).rotateX(-Math.PI / 2), ghost.paint);
  scene.add(ghost, ghostRange);

  addEventListener("resize", resizeView);
  resizeView();
  return true;
}

function makeMeshFrom(parts) {
  const mesh = new THREE.Mesh(buildModel(parts), paint);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

function resizeView() {
  redraw=true;
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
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

const puffs = [];
const puffPaints = {};

function puff(x, y, z, color, count, speed) {
  for (let i = 0; i < count; i++) {
    let p = puffs.find((one) => one.life <= 0);
    if (!p) {
      if (puffs.length >= 120) return;
      p = { mesh: new THREE.Mesh(geometryOf("puff")) };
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
  houseMesh.visible=!behind;
  entryDoor.rotation.y+=(Number(game.doorOpen)*1.57-entryDoor.rotation.y)*Math.min(1,dt*11);
  recoil=Math.max(0,recoil-dt);
  scatter(hero);
  animateActor(hero,dt,time,input);
  for (const z of game.zombies) if(Math.hypot(z.x-hero.x,z.z-hero.z)<options.distance) animateActor(z,dt,time,input);
  let lights=0;
  for (const piece of game.layers.values()) {
    if (piece.kind==="roof" && Math.abs(hero.x-piece.x)<2.2 && hero.z-piece.z<1.6 && hero.z-piece.z> -4) continue;
    instance(piece.kind,piece.x,elevation(piece.x,piece.z),piece.z,piece.rotation);
  }
  for (const piece of game.pieces.values()) {
    const health = piece.hp / piece.maxHp;
    const base=elevation(piece.x,piece.z)+(homeInterior(piece.x,piece.z)?.27:0);
    if (health<.75) instance("damage",piece.x,base,piece.z,piece.rotation);
    if (piece.kind==="plot" && piece.growth>=1) instance("ripe",piece.x,base,piece.z,0);
    if (piece.kind==="lamp" && Math.hypot(piece.x-hero.x,piece.z-hero.z)<18 && lights<lampPool.length) {
      const lamp=lampPool[lights++];
      lamp.position.set(piece.x,base+3.1,piece.z);
      lamp.intensity=night*28;
    }
    meshesFor(piece, modelsFor(piece.kind)).forEach((mesh, i) => {
      mesh.position.set(piece.x, base, piece.z);
      if (piece.kind === "plot" && i) {
        mesh.position.y = base+.2;
        mesh.scale.y = piece.planted?.24+piece.growth:0;
        return;
      }
      mesh.rotation.y = i ? piece.angle : piece.rotation;             // only the top part of a turret turns
      mesh.scale.y = piece.open ? .06 : 0.5 + 0.5 * health;                 // a damaged piece is a shorter piece
    });
  }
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
  drawLight(dt, time);
  moveCamera(dt);
  renderer.render(scene, camera);
}

function drawGhost(input) {
  const spec = SETTINGS.pieces[input.tool];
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

const sunset=new THREE.Color(0xff8844);
const DAY_SKY = new THREE.Color(0xa9d3e8), NIGHT_SKY = new THREE.Color(0x18243f);
const DAY_LIGHT = new THREE.Color(0xffffff);
const DAY_SUN = new THREE.Color(0xffe6c6), NIGHT_SUN = new THREE.Color(0x89a6d9);

function drawLight(dt, time) {
  const day=game.phase==="day";
  const fraction=game.elapsed/(day?SETTINGS.daySeconds:SETTINGS.nightSeconds);
  const dawn=day?Math.max(0,1-fraction*7):0;
  const dusk=day?Math.max(0,(fraction-.84)/.16):0;
  const goal=day?dusk*.82+dawn*.43:1-Math.max(0,fraction-.84)*3.5;
  night+=(goal-night)*(1-Math.exp(-dt*3));
  const alert=!day && hordeDay();
  scene.background.lerpColors(DAY_SKY,NIGHT_SKY,night).lerp(sunset,(dawn+dusk)*.6);
  scene.fog.color.copy(scene.background);
  scene.fog.near=31-night*14;
  scene.fog.far=options.distance+20-night*9;
  sun.color.lerpColors(DAY_SUN,NIGHT_SUN,night).lerp(sunset,Math.max(dawn,dusk)*.86);
  sun.intensity=2.55-1.42*night;
  sky.color.lerpColors(DAY_LIGHT,NIGHT_SUN,night);
  sky.intensity=1.53-.47*night;
  houseGlow.color.set(alert?0xff5421:0xffb545);
  houseGlow.intensity = night * (90 + Math.sin(time * 9) * 8) * (game.houseHp > 0 ? 1 : 0);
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
  sun.target.position.set(cameraSpot.x, 0, cameraSpot.z);
  sun.position.set(cameraSpot.x - 18, 30, cameraSpot.z + 14);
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

// A slow computer or phone: draw a little less, so the game stays smooth.
function drawLess() {
  if (renderer.getPixelRatio() > 1) renderer.setPixelRatio(1);
  else if (sun.castShadow) sun.castShadow = false;
  resizeView();
}

// Pictures for the tool buttons, taken of the real models. A new piece gets its picture for free.
function takePicture(names) {
  const size = 128, ratio = renderer.getPixelRatio();
  const studio = new THREE.Scene(), eye = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  studio.add(new THREE.HemisphereLight(0xffffff, 0x777777, 2.2));
  const lamp = new THREE.DirectionalLight(0xffffff, 2);
  lamp.position.set(-2, 5, 4);
  studio.add(lamp);
  for (const name of names) studio.add(new THREE.Mesh(geometryOf(name), paint));
  eye.position.set(3.4, 3.4, 4.2);
  eye.lookAt(0, 0.95, 0);
  renderer.setPixelRatio(1);
  renderer.setSize(size, size, false);
  renderer.setClearColor(0x000000, 0);
  renderer.render(studio, eye);
  const picture = renderer.domElement.toDataURL();
  renderer.setPixelRatio(ratio);
  resizeView();
  return picture;
}
