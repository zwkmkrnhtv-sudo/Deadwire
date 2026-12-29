// The 3D view. It looks at "game" and shows it; it never changes the rules.

let houseMesh, renderer, scene, camera, sun, sky, houseGlow, ghost, ghostRange;
const heldModels = {};
let stride = 0;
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
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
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
  const resolution = matchMedia("(pointer:coarse)").matches ? 1024 : 2048;
  sun.shadow.mapSize.set(resolution, resolution);
  sun.shadow.normalBias = 0.05;
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 80 });
  scene.add(sky, sun, sun.target);

  scene.add(new THREE.Mesh(yardGeometry(), paint), makeMeshFrom(sceneryParts()));
  scene.children.at(-2).receiveShadow = true;
  houseMesh = makeMesh("house");
  houseMesh.material = paint.clone();
  houseMesh.material.transparent = true;
  scene.add(houseMesh);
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
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}

// Vertex-painted ground and batched grass, independent of the survival random seed.
function yardGeometry() {
  const size = SETTINGS.gridHalf * SETTINGS.cell * 3;
  const ground = new THREE.PlaneGeometry(size, size, 190, 190).rotateX(-Math.PI/2);
  const position = ground.attributes.position, colors = [];
  let seed = 391;
  const randomUnit = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const path = (x,z) => Math.min(Math.abs(x - 2*Math.sin(z*.25)), Math.abs(z-7-3*Math.sin(x*.13)));
  const dirt = new THREE.Color(0x9c805a), meadow = new THREE.Color(0x829153);
  for (let i=0; i<position.count; i++) {
    const x = position.getX(i), z = position.getZ(i);
    const patch = .48 + .22*Math.cos(x*.47) + .21*Math.sin(z*.38+x*.18);
    const color = new THREE.Color(0x495e36).lerp(meadow, patch);
    const trail = Math.max(0, Math.min(1, 1.6 - path(x,z)*.72 + randomUnit()*.32));
    color.lerp(dirt,trail).multiplyScalar(.86+randomUnit()*.24);
    colors.push(color.r,color.g,color.b);
  }
  ground.setAttribute("color", new THREE.Float32BufferAttribute(colors,3));
  const blades = [], shades = [];
  for (let i=0; i<5000; i++) {
    const x = (randomUnit()-.5)*size*.7, z = (randomUnit()-.5)*size*.7;
    if (path(x,z)<2) continue;
    const c = new THREE.Color(randomUnit()<.2 ? 0xb9a367 : 0x7d9445);
    for (let j=-2;j<=2;j++) {
      const a = x+j*.095, b = z+randomUnit()*.24;
      blades.push(a,0,b, a+.1,0,b, a+j*.13,.17+randomUnit()*.32,b-.12);
      shades.push(.055,.085,.025,.055,.085,.025,c.r,c.g,c.b);
    }
  }
  const grass = new THREE.BufferGeometry();
  grass.setAttribute("position",new THREE.Float32BufferAttribute(blades,3));
  grass.setAttribute("color",new THREE.Float32BufferAttribute(shades,3));
  scene.add(new THREE.Mesh(grass,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})));
  return ground;
}

// Trees, rocks and old fence posts around the yard: a hundred things, but one shape to draw.
function sceneryParts() {
  const parts = [], edge = (SETTINGS.gridHalf + 0.5) * SETTINGS.cell;
  let seed = 7;                          // the same trees every time
  const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < 120; i++) {
    const angle = rnd() * Math.PI * 2, far = edge * 1.5 + rnd() * 26, big = 0.8 + rnd() * 0.8;
    const x = Math.sin(angle) * far, z = Math.cos(angle) * far;
    if (rnd() < 0.25) {
      parts.push(["ball", 0x8a8f8c, [2 * big, 1.3 * big, 1.7 * big], [x, 0.3, z], [0, rnd() * 360, 0]]);
      continue;
    }
    parts.push(["tube", 0x6d4b30, [0.5 * big, 2 * big, 0.5 * big], [x, big, z]]);
    parts.push(["cone", 0x3d6b43, [3.2 * big, 3 * big, 3.2 * big], [x, 3 * big, z]]);
    parts.push(["cone", 0x4a7d4e, [2.3 * big, 2.4 * big, 2.3 * big], [x, 4.6 * big, z]]);
  }
  for (let i = -5; i <= 5; i++) for (const [x, z] of [[i * 4.6, -edge - 2], [i * 4.6, edge + 2], [-edge - 2, i * 4.6], [edge + 2, i * 4.6]])
    parts.push(["box", 0x7a6248, [0.25, 1.2, 0.25], [x, 0.5, z], [rnd() * 16 - 8, 0, rnd() * 16 - 8]]);
  return parts;
}

// ---------- Matching the 3D models to the game ----------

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
    p.mesh.position.set(x, y, z);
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
    p.mesh.position.y = Math.max(0.1, p.mesh.position.y + p.vy * dt);
    p.mesh.position.z += p.vz * dt;
    p.mesh.scale.setScalar(Math.min(1, p.life * 3));
  }
}

function showEvent({ type, x, z }) {
  if (type === "pop") puff(x, 1, z, 0x9fd06a, 12, 9);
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
  // Let the player see the strip directly behind the roof.
  houseMesh.material.opacity = hero.z < -3 && hero.z > -9 && Math.abs(hero.x) < 3.8 ? .28 : 1;
  const heroMesh = meshesFor(hero, ["hero"])[0];
  const walking = Math.min(1, Math.hypot(input.moveX,input.moveZ));
  stride += (walking - stride) * Math.min(1,dt*12);
  const bob = (1-Math.cos(time*18))*.055*stride;
  const swing = Math.sin(Math.PI * game.swing / (SETTINGS.harvestTime * (game.learned.has("Survival") ? GEAR.harvestMultiplier : 1)));
  heroMesh.position.set(hero.x, hero.resting <= 0 ? bob : 0, hero.z);
  heroMesh.rotation.set(hero.resting > 0 ? -1.4 : swing*.23, hero.angle, Math.sin(time*9)*stride*.048, "YXZ");

  for (const item of [ ...game.nodes.values(), ...game.ruins ]) {
    const distance = Math.hypot(item.x - hero.x, item.z - hero.z);
    if (item.returnDay || distance > 46) continue;
    const mesh = meshesFor(item, [item.kind || "ruin"])[0];
    mesh.position.set(item.x, 0, item.z);
    mesh.castShadow = distance < 23;
    if (item.kind === "tree" || item.kind === "rock") {
      mesh.rotation.y = item.x + item.z;
      mesh.scale.setScalar(.91 + .16*Math.sin(item.x*5+item.z));
    }
    mesh.rotation.z = game.target === item ? Math.sin(game.swing * 25) * .1 : 0;
  }
  for (const mesh of Object.values(heldModels)) mesh.visible = false;
  const held = input.tool === "blaster" ? "weapon" : input.tool;
  if (["weapon","axe","pick","pry","repair"].includes(held) && hero.resting <= 0) {
    if (!heldModels[held]) scene.add(heldModels[held] = makeMesh(held));
    const tool = heldModels[held], angle = hero.angle;
    tool.visible = true;
    const forward = held === "weapon" ? .51 : .34;
    tool.position.set(hero.x+.29*Math.cos(angle)+forward*Math.sin(angle), 1.07+bob-swing*.3,
      hero.z-.29*Math.sin(angle)+forward*Math.cos(angle));
    tool.rotation.set(held === "weapon" ? 0 : .35+swing*1.78,angle,0,"YXZ");
  }
  for (const piece of game.pieces.values()) {
    const health = piece.hp / piece.maxHp;
    meshesFor(piece, modelsFor(piece.kind)).forEach((mesh, i) => {
      mesh.position.set(piece.x, 0, piece.z);
      if (piece.kind === "plot" && i) {
        mesh.position.y = .2;
        mesh.scale.y = .15 + piece.growth;
        return;
      }
      mesh.rotation.y = i ? piece.angle : 0;             // only the top part of a turret turns
      mesh.scale.y = piece.open ? .06 : 0.5 + 0.5 * health;                 // a damaged piece is a shorter piece
    });
  }
  for (const zombie of game.zombies) {
    const mesh = meshesFor(zombie, [zombie.kind])[0];
    const size = SETTINGS.zombies[zombie.kind].size, step = time * 7 + zombie.x + zombie.z;
    mesh.position.set(zombie.x, -2 * size * Math.max(0, zombie.rising), zombie.z);
    mesh.rotation.set(zombie.wait > 0.7 ? 0.35 : 0, zombie.angle, Math.sin(step) * 0.13, "YXZ");
    mesh.scale.setScalar(size);
  }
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
  const good = spec ? canPlace(input.tool, cx, cz) : Boolean(pieceAt(cx, cz));
  ghost.paint.color.set(good ? 0x8dff9a : 0xff5a4a);
  ghost.position.set(cx * SETTINGS.cell, 0.03, cz * SETTINGS.cell);
  ghostRange.position.set(ghost.position.x, 0.08, ghost.position.z);
  if (spec?.range) ghostRange.scale.setScalar(spec.range);
}

const DAY_SKY = new THREE.Color(0xa9d3e8), NIGHT_SKY = new THREE.Color(0x18243f);
const DAY_LIGHT = new THREE.Color(0xffffff);
const DAY_SUN = new THREE.Color(0xffe6c6), NIGHT_SUN = new THREE.Color(0x89a6d9);

function drawLight(dt, time) {
  const dusk = Math.max(0, (game.elapsed / SETTINGS.daySeconds - .9) * 10);
  const goal = game.phase === "day" ? dusk : 1;
  night += Math.max(-dt, Math.min(dt, goal - night));    // about a second from one to the other
  scene.background.lerpColors(DAY_SKY, NIGHT_SKY, night);
  scene.fog.color.copy(scene.background);
  scene.fog.near = 36 - night*16;
  scene.fog.far = 85 - night*24;
  sun.color.lerpColors(DAY_SUN, NIGHT_SUN, night);
  sun.intensity = 2.6 - 1.7 * night;
  sky.color.lerpColors(DAY_LIGHT, NIGHT_SUN, night);
  sky.intensity = 1.7 - 0.9 * night;
  houseGlow.intensity = night * (90 + Math.sin(time * 9) * 8) * (game.houseHp > 0 ? 1 : 0);
}

function resetCamera() {
  cameraSpot.x = game.hero.x;
  cameraSpot.z = game.hero.z;
  night = shake = 0;
}

function moveCamera(dt) {
  const follow = Math.min(1, dt * 6);
  cameraSpot.x += (game.hero.x - cameraSpot.x) * follow;
  cameraSpot.z += (game.hero.z - cameraSpot.z) * follow;
  shake = Math.max(0, shake - dt);
  const far = zoom * (camera.aspect < 1 ? 1.35 : 1);     // stand back on a tall phone screen
  const jolt = shake * Math.sin(shake * 90) * 0.8;
  camera.position.set(cameraSpot.x + jolt, 19 * far, cameraSpot.z + 15 * far);
  sun.target.position.set(cameraSpot.x, 0, cameraSpot.z);
  sun.position.set(cameraSpot.x - 18, 30, cameraSpot.z + 14);
  camera.lookAt(cameraSpot.x + jolt, 0, cameraSpot.z - 0.5);
}

// Where on the ground (or at a height above it) is this spot on the screen?
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), spot = new THREE.Vector3();
function groundUnder(screenX, screenY, height) {
  ray.setFromCamera(new THREE.Vector2((screenX / innerWidth) * 2 - 1, 1 - (screenY / innerHeight) * 2), camera);
  plane.constant = -height;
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
