// Every 3D model is a list of simple parts, so all the art is made right here in code.
//   [shape, color, [width, height, depth], [x, y, z], [turnX, turnY, turnZ]]
// Shapes: "box", "ball", "cone", "tube". y is up, and models face toward +z. Turns are in degrees.

const MODELS = {
  hero: [
    ["box", 0x292d30, [0.28, 0.6, 0.32], [-0.2, 0.3, 0]],
    ["box", 0x292d30, [0.28, 0.6, 0.32], [0.2, 0.3, 0]],
    ["box", 0x515b3b, [0.8, 0.72, 0.5], [0, 0.95, 0]],
    ["box", 0x80634b, [0.56, 0.5, 0.24], [0, 1, -0.36]],
    // Radio pack, antenna and amber cap stripe visible from above.
    ["box", 0x529fae, [0.42, 0.1, 0.26], [0, 1.26, -0.36]],
    ["box", 0x292d30, [0.05, 0.65, 0.05], [-0.25, 1.55, -0.4]],
    ["box", 0xd79a36, [0.16, 0.04, 0.54], [0, 1.92, 0]],
    ...[-1, 1].flatMap(side => [
      ["box", 0x191c1e, [0.33, 0.22, 0.45], [side * 0.2, 0.11, 0.05]],
      ["box", 0x80634b, [0.1, 0.2, 0.26], [side * 0.36, 0.46, 0]],
    ]),
    ["box", 0x292d30, [0.23, 0.22, 0.22], [0.4, 1.1, 0.57]],
    ["box", 0x292d30, [0.24, 0.22, 0.22], [-0.07, 1.05, 0.64]],
    ["box", 0xf0c39a, [0.52, 0.46, 0.48], [0, 1.55, 0]],
    ["box", 0x515b3b, [0.58, 0.18, 0.54], [0, 1.82, 0]],
    ["box", 0x515b3b, [0.5, 0.07, 0.3], [0, 1.76, 0.38]],
    ["box", 0x222222, [0.08, 0.1, 0.04], [-0.12, 1.57, 0.25]],
    ["box", 0x222222, [0.08, 0.1, 0.04], [0.12, 1.57, 0.25]],
    ["box", 0x515b3b, [0.2, 0.2, 0.6], [0.42, 1.1, 0.25]],
    ["box", 0x515b3b, [0.2, 0.2, 0.55], [-0.3, 1.05, 0.35], [0, 35, 0]],
    ["box", 0x777d7e, [0.2, 0.24, 0.8], [0.3, 1.12, 0.72]],
    ["box", 0x3a4652, [0.12, 0.12, 0.25], [0.3, 1.14, 1.2]],
  ],
  walker: zombieParts(0x86b85a, 0x5a6fa0, 0x4a4038),
  runner: zombieParts(0xb7c94f, 0xa8483e, 0x33405a),
  big: zombieParts(0x5f9a72, 0x6b4a7d, 0x3a332e),

  beacon: [
    ["tube", 0x737d86, [2, 0.4, 2], [0, 0.2, 0]],
    ["tube", 0x8d979f, [1.5, 0.35, 1.5], [0, 0.55, 0]],
    ["box", 0x4b5661, [0.5, 1.9, 0.5], [0, 1.6, 0]],
    ["tube", 0x4b5661, [1.2, 0.15, 1.2], [0, 2.6, 0]],
    ["box", 0x4b5661, [0.1, 0.9, 0.1], [0.48, 3.05, 0]],
    ["box", 0x4b5661, [0.1, 0.9, 0.1], [-0.48, 3.05, 0]],
    ["box", 0x4b5661, [0.1, 0.9, 0.1], [0, 3.05, 0.48]],
    ["box", 0x4b5661, [0.1, 0.9, 0.1], [0, 3.05, -0.48]],
    ["cone", 0xc9442f, [1.6, 0.7, 1.6], [0, 3.85, 0]],
  ],
  beaconLight: [["ball", 0xffc94a, [0.75, 0.75, 0.75], [0, 3.05, 0]]],

  wall: [
    ["box", 0x8f6239, [1.96, 1.5, 1.96], [0, 0.75, 0]],
    ...[-0.72, -0.24, 0.24, 0.72].flatMap((at, i) => {         // four planks on each side
      const wood = i % 2 ? 0xab7a4a : 0x9a6b3f, tall = i % 2 ? 1.85 : 1.7;
      return [-0.9, 0.9].flatMap((side) => [
        ["box", wood, [0.44, tall, 0.22], [at, tall / 2, side]],
        ["box", wood, [0.22, tall, 0.44], [side, tall / 2, at]]]);
    }),
    ["box", 0x6f7b85, [2.06, 0.2, 2.06], [0, 1.2, 0]],
    ["box", 0x6f7b85, [2.06, 0.2, 2.06], [0, 0.45, 0]],
  ],
  spikes: [
    ["box", 0x6b4c30, [1.8, 0.14, 1.8], [0, 0.07, 0]],
    ...[[-0.55, -0.55], [0.55, -0.55], [0, 0], [-0.55, 0.55], [0.55, 0.55]].map(([x, z]) =>
      ["cone", 0xc3cdd5, [0.36, 0.7, 0.36], [x, 0.48, z]]),
  ],
  turretBase: [
    ["box", 0x59646e, [1.7, 0.4, 1.7], [0, 0.2, 0]],
    ["tube", 0x7b8791, [1, 0.8, 1], [0, 0.8, 0]],
  ],
  turretTop: [
    ["box", 0x3f86b0, [1, 0.6, 1], [0, 1.5, 0]],
    ["box", 0x3a4652, [0.2, 0.2, 1.1], [-0.22, 1.55, 0.9]],
    ["box", 0x3a4652, [0.2, 0.2, 1.1], [0.22, 1.55, 0.9]],
    ["box", 0xf4d03c, [0.5, 0.14, 0.5], [0, 1.87, -0.1]],
  ],

  bullet: [["ball", 0xffe36b, [0.3, 0.3, 0.6], [0, 1.15, 0]]],
  puff: [["box", 0xffffff, [0.3, 0.3, 0.3], [0, 0, 0]]],

  // Only for the buttons
  remove: [
    ["box", 0xd8452f, [0.4, 2.2, 0.4], [0, 1, 0], [0, 0, 45]],
    ["box", 0xd8452f, [0.4, 2.2, 0.4], [0, 1, 0], [0, 0, -45]],
  ],
  blaster: [
    ["box", 0xf4d03c, [0.6, 0.7, 1.8], [0, 1.1, 0]],
    ["box", 0x3a4652, [0.35, 0.35, 0.8], [0, 1.2, 1.2]],
    ["box", 0x3a4652, [0.4, 0.8, 0.45], [0, 0.5, -0.5], [15, 0, 0]],
    ["box", 0xe8762c, [0.3, 0.25, 0.9], [0, 1.55, -0.1]],
  ],
};

// A piece is one model, or several when a part of it turns on its own.
const PIECE_MODELS = { turret: ["turretBase", "turretTop"] };

// Which models each tool button shows.
const modelsFor = (kind) => PIECE_MODELS[kind] || [kind];

function zombieParts(skin, shirt, trousers) {
  return [
    ["box", trousers, [0.3, 0.6, 0.32], [-0.2, 0.3, 0.06]],
    ["box", trousers, [0.3, 0.6, 0.32], [0.2, 0.3, -0.06]],
    ["box", shirt, [0.82, 0.76, 0.48], [0, 0.96, 0], [8, 0, 0]],
    ["box", skin, [0.6, 0.54, 0.54], [0, 1.6, 0.1], [0, 0, 8]],
    ["ball", 0xffffff, [0.2, 0.2, 0.1], [-0.14, 1.66, 0.38]],
    ["ball", 0xffffff, [0.15, 0.15, 0.1], [0.16, 1.68, 0.38]],
    ["box", 0x222222, [0.07, 0.07, 0.05], [-0.13, 1.65, 0.43]],
    ["box", 0x222222, [0.06, 0.06, 0.05], [0.16, 1.67, 0.43]],
    ["box", 0x33402a, [0.3, 0.07, 0.05], [0.02, 1.44, 0.38], [0, 0, 8]],
    ["box", skin, [0.18, 0.18, 0.85], [-0.42, 1.2, 0.45], [6, 0, 0]],
    ["box", skin, [0.18, 0.18, 0.8], [0.42, 1.12, 0.42], [-8, 0, 0]],
  ];
}

const SHAPES = {
  box: new THREE.BoxGeometry(1, 1, 1),
  ball: new THREE.IcosahedronGeometry(0.5, 1),
  cone: new THREE.ConeGeometry(0.5, 1, 7),
  tube: new THREE.CylinderGeometry(0.5, 0.5, 1, 12),
};

// Joins a list of parts into ONE shape with the colors painted on. The graphics chip then has one
// thing to draw instead of ten, and that keeps a big crowd of zombies fast.
function buildModel(parts) {
  const positions = [], normals = [], colors = [], color = new THREE.Color();
  for (const [shape, hex, size, at, turn = [0, 0, 0]] of parts) {
    const part = SHAPES[shape].index ? SHAPES[shape].toNonIndexed() : SHAPES[shape].clone();
    const place = new THREE.Matrix4().compose(
      new THREE.Vector3(...at),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn.map((d) => (d * Math.PI) / 180))),
      new THREE.Vector3(...size));
    part.applyMatrix4(place);
    positions.push(...part.attributes.position.array);
    normals.push(...part.attributes.normal.array);
    color.set(hex);
    for (let i = 0; i < part.attributes.position.count; i++) colors.push(color.r, color.g, color.b);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return geometry;
}
