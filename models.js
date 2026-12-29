// Every 3D model is a list of simple parts, so all the art is made right here in code.
//   [shape, color, [width, height, depth], [x, y, z], [turnX, turnY, turnZ]]
// Shapes: "box", "ball", "cone", "tube". y is up, and models face toward +z. Turns are in degrees.

const MODELS = {
  axe: [
    ["box",0x9b643a,[.15,1.8,.16],[0,.91,0]],
    ["box",0xf48028,[.18,.52,.19],[0,.31,0]],
    ["box",0x505b5d,[.94,.37,.31],[.2,1.65,0]],
    ["box",0xc6ceca,[.25,.68,.33],[.64,1.55,0],[0,0,-12]],
  ],
  pick: [
    ["box",0xa96836,[.16,1.85,.16],[0,.95,0]],
    ["box",0xff932d,[.19,.47,.19],[0,.33,0]],
    ["box",0x838d92,[.75,.28,.32],[0,1.68,0]],
    ...[-1,1].map(s=>["box",0xcbd0cc,[.77,.16,.17],[s*.65,1.53,0],[0,0,-s*27]]),
  ],
  pry: [
    ["tube",0xb44224,[.23,1.7,.23],[0,1,0]],
    ["box",0xaeb8b6,[.65,.23,.25],[.18,1.82,0]],
    ["box",0xaeb8b6,[.2,.37,.23],[.42,1.7,0]],
    ["box",0x686f76,[.24,.5,.25],[-.12,.21,0],[0,0,-30]],
  ],
  wood: [[0,.5],[-.45,0],[.45,0]].flatMap(([x,y])=>[
    ["tube",0x925935,[.8,1.9,.8],[x,.52+y,0],[90,0,0]],
    ["tube",0xe2af69,[.62,1.93,.62],[x,.52+y,0],[90,0,0]],
  ]),
  food: [
    ["tube",0xd68838,[1.22,1.6,1.22],[0,.91,0]],
    ...[.14,1.7].map(y=>["tube",0xbec5bd,[1.28,.15,1.28],[0,y,0]]),
    ["tube",0x617445,[1.24,.55,1.24],[0,1,0]],
  ],
  ration: [
    ["box",0x716833,[1.34,1.56,.87],[0,.85,0]],
    ["box",0xe7a244,[1.42,.37,.93],[0,.85,0]],
    ["box",0x363e32,[1.42,.21,.9],[0,1.65,0]],
  ],
  kit: [
    ["box",0x97392a,[1.85,1.4,1],[0,.86,0]],
    ["box",0xf4eee2,[.32,1,.1],[0,.86,.51]],
    ["box",0xf4eee2,[1,.32,.1],[0,.86,.51]],
  ],
  plot: [
    ["box",0x503724,[1.9,.22,1.9],[0,.11,0]],
    ...[-.9,.9].flatMap(a=>[
      ["box",0x976438,[1.95,.36,.15],[0,.18,a]],
      ["box",0xac825b,[.15,.36,1.7],[a,.18,0]],
    ]),
  ],
  sprouts: [-.5,0,.5].flatMap(x=>[-.55,0,.55].flatMap(z=>[
    ["cone",0x769439,[.42,1,.42],[x,.5,z],[0,0,18]],
    ["cone",0x95ab42,[.38,.8,.38],[x,.43,z],[0,0,-24]],
  ])),
  bench: [
    ...[-.73,.73].flatMap(x=>[-.42,.42].map(z=>["box",0x50392c,[.24,1.15,.24],[x,.57,z]])),
    ["box",0xa37646,[1.96,.21,1.32],[0,1.18,0]],
    ["box",0x505452,[1.93,.66,.15],[0,1.6,-.56]],
    ["box",0xcc6029,[.75,.42,.49],[-.52,1.47,0]],
    ["box",0xb4bbb7,[.3,.22,.52],[.58,1.37,.1]],
  ],
  weapon: [
    ["box",0x434847,[.22,.28,.85],[0,0,.22]],
    ["box",0xe4732b,[.24,.1,.4],[0,.1,.21]],
    ["tube",0x242729,[.14,.36,.14],[0,0,.76],[90,0,0]],
  ],
  rock: [
    ["ball",0x737466,[.95,.95,.8],[-.72,.35,-.3]],
    ["ball",0x666e52,[.94,.28,.7],[-.28,1.34,.04]],
    ["ball",0xa39a84,[.44,.36,.5],[-.85,.12,.6]],
    ["ball",0x85888b,[2.1,1.9,1.6],[0,.55,0],[0,20,20]],
    ["ball",0x616568,[1,.9,.9],[.7,.3,.5]],
  ],
  ruin: [
    ["box",0x88867b,[3.6,.1,3.6],[0,.05,0]],
    ["box",0x9d8b73,[3.5,2.6,.3],[0,1.3,-1.6]],
    ["box",0x686258,[.3,2,3],[-1.6,1.05,0]],
    ["box",0x4c4940,[1.2,1,.32],[.55,1.7,-1.6]],
    ["box",0x844633,[2,.2,3.5],[-.9,2.6,0],[0,0,12]],
  ],
  crate: [
    ["box",0xab7346,[1.55,1.4,1.55],[0,.7,0]],
    ...[-.5,.5].map(x=>["box",0x44484a,[.18,1.45,1.6],[x,.72,0]]),
    ["box",0xffbe47,[.64,.06,.64],[0,1.43,0]],
  ],
  debris: [
    ["box",0x814631,[1.8,.45,.6],[0,.25,0],[0,35,0]],
    ["tube",0x636b70,[.5,1.8,.5],[0,.55,0],[0,10,75]],
  ],
  salvage: [
    ["box",0x52595d,[1.9,.7,1.4],[0,.35,0]],
    ["tube",0xb36537,[1,1.55,1],[0,.96,0],[0,0,90]],
    ["tube",0x343b40,[1.1,.2,1.1],[0,.96,0],[0,0,90]],
  ],
  stone: Array.from({length:6},(_,i)=>["box",i%3 ? 0x858788 : 0x707476,
    [.97,.61,1.94],[i%2-.5,.31+Math.floor(i/2)*.64,0]]),
  gate: [
    ...[-.88,.88].map(x=>["box",0x493728,[.23,2,.3],[x,1,0]]),
    ...[.4,1.35].map(y=>["box",0xb88245,[1.8,.28,.2],[0,y,0]]),
    ["box",0xd79a36,[.18,2,.16],[0,.88,.13],[0,0,55]],
  ],
  repair: [
    ["box",0x855634,[.22,1.8,.22],[0,.94,0]],
    ["box",0xb6b8b4,[1.45,.45,.48],[0,1.75,0]],
  ],
  wall: [
    ...[-.78,.78].map(x=>["box",0x4c4940,[.18,2,.19],[x,1,.94]]),
    ["box",0x705038,[.19,2.15,.13],[0,1,1],[0,0,42]],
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
const PIECE_MODELS = { stoneWall:["stone"], scrap:["salvage"], plot:["plot","sprouts"], turret: ["turretBase", "turretTop"] };

// Which models each tool button shows.
const modelsFor = (kind) => PIECE_MODELS[kind] || [kind];

const SHAPES = {
  blade: new THREE.ConeGeometry(.5,1,3,1,true),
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
