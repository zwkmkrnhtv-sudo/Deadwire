// Every 3D model is a list of simple parts, so all the art is made right here in code.
//   [shape, color, [width, height, depth], [x, y, z], [turnX, turnY, turnZ], surface]
// Shapes: "box", "ball", "cone", "tube". y is up, and models face toward +z. Turns are in degrees.
// Surface is what it's made of, from the list in surfaces.js. Left out: guessed from the color.

const MODELS = {
  axe: [
    ["box",0x7d6146,[.15,1.8,.16],[0,.91,0]],
    ["box",0xb8662e,[.18,.52,.19],[0,.31,0]],
    ["box",0x4c5355,[.94,.37,.31],[.2,1.65,0]],
    ["box",0x9fa6a3,[.25,.68,.33],[.64,1.55,0],[0,0,-12]],
  ],
  pick: [
    ["box",0x80624a,[.16,1.85,.16],[0,.95,0]],
    ["box",0xbb6a30,[.19,.47,.19],[0,.33,0]],
    ["box",0x6b7274,[.75,.28,.32],[0,1.68,0]],
    ...[-1,1].map(s=>["box",0xa0a6a2,[.77,.16,.17],[s*.65,1.53,0],[0,0,-s*27]]),
  ],
  pry: [
    ["tube",0x8a4029,[.23,1.7,.23],[0,1,0]],
    ["box",0x949b98,[.65,.23,.25],[.18,1.82,0]],
    ["box",0x949b98,[.2,.37,.23],[.42,1.7,0]],
    ["box",0x686f76,[.24,.5,.25],[-.12,.21,0],[0,0,-30]],
  ],
  wood: [[0,.5],[-.45,0],[.45,0]].flatMap(([x,y])=>[
    ["tube",0x6f5843,[.8,1.9,.8],[x,.52+y,0],[90,0,0]],
    ["tube",0xb0946c,[.62,1.93,.62],[x,.52+y,0],[90,0,0]],
  ]),
  food: [
    ["tube",0xb0743a,[1.22,1.6,1.22],[0,.91,0]],
    ...[.14,1.7].map(y=>["tube",0xbec5bd,[1.28,.15,1.28],[0,y,0]]),
    ["tube",0x617445,[1.24,.55,1.24],[0,1,0]],
  ],
  ration: [
    ["box",0x716833,[1.34,1.56,.87],[0,.85,0]],
    ["box",0xb98342,[1.42,.37,.93],[0,.85,0]],
    ["box",0x363e32,[1.42,.21,.9],[0,1.65,0]],
  ],
  kit: [
    ["box",0x97392a,[1.85,1.4,1],[0,.86,0]],
    ["box",0xd8d2c4,[.32,1,.1],[0,.86,.51]],
    ["box",0xd8d2c4,[1,.32,.1],[0,.86,.51]],
  ],
  sprouts: [-.5,0,.5].flatMap(x=>[-.55,0,.55].flatMap(z=>[
    ["cone",0x66783c,[.42,1,.42],[x,.5,z],[0,0,18]],
    ["cone",0x7d8b46,[.38,.8,.38],[x,.43,z],[0,0,-24]],
  ])),
  // Tools as they are held: slimmer than their pictures. The handle runs up from 0.
  hold_axe:[["box",0x7d6146,[.065,1.62,.09],[0,.81,0]],["box",0x9a5a2c,[.075,.4,.1],[0,.25,0]],["box",0x4c5355,[.1,.24,.34],[0,1.5,.1]],["box",0xaab0ac,[.05,.34,.16],[0,1.49,.32]],["box",0x4c5355,[.09,.16,.12],[0,1.5,-.13]]],
  hold_pick:[["box",0x80624a,[.065,1.66,.09],[0,.83,0]],["box",0x9a5a2c,[.075,.36,.1],[0,.25,0]],["box",0x5c6466,[.11,.16,.3],[0,1.56,0]],["box",0x9aa09c,[.07,.1,.42],[0,1.5,.32],[14,0,0]],["box",0x9aa09c,[.07,.1,.42],[0,1.5,-.32],[-14,0,0]]],
  hold_pry:[["tube",0x8a4029,[.075,1.5,.075],[0,.8,0]],["box",0x949b98,[.08,.09,.24],[0,1.54,.08]],["box",0x949b98,[.09,.05,.14],[0,1.5,.22],[30,0,0]],["box",0x686f76,[.09,.22,.06],[0,.06,.02],[-16,0,0]]],
  hold_repair:[["box",0x745b45,[.07,.95,.085],[0,.47,0]],["box",0x8d9390,[.14,.18,.5],[0,.95,.03]],["box",0x5c6466,[.16,.2,.12],[0,.95,.3]]],
  hold_hoe:[["box",0x80624a,[.06,1.8,.07],[0,.9,0]],["box",0x5c6466,[.34,.05,.22],[0,1.76,.12],[24,0,0]]],
  repair: [
    ["box",0x745b45,[.22,1.8,.22],[0,.94,0]],
    ["box",0x8d9390,[1.45,.45,.48],[0,1.75,0]],
  ],

  bullet: [["ball", 0xffd27a, [0.1, 0.1, 1.5], [0, 1.3, 0]],["ball", 0xfff4d0, [0.16, 0.16, 0.5], [0, 1.3, .4]]],

  // Only for the buttons
  remove: [
    ["box", 0xd8452f, [0.4, 2.2, 0.4], [0, 1, 0], [0, 0, 45]],
    ["box", 0xd8452f, [0.4, 2.2, 0.4], [0, 1, 0], [0, 0, -45]],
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

// Brown is wood, grey is metal, and the rest is cloth or paint.
const guesses={};
function guessSurface(hex) {
  return guesses[hex] ||= (()=>{
    const {h,s,l}=new THREE.Color(hex).getHSL({});
    return s<.13?"metal":h>.03 && h<.13 && l<.55 && s<.62?"wood":"plain";
  })();
}

// Joins a list of parts into ONE shape with the colors painted on. The graphics chip then has one
// thing to draw instead of ten, and that keeps a big crowd of zombies fast.
// Each corner also knows its surface picture, and how far it is from the edges of its part.
function buildModel(parts) {
  let total=0;
  const list=parts.map(([shape,hex,size,at,turn=[0,0,0],surface])=>{
    const source=SHAPES[shape].index?SHAPES[shape].toNonIndexed():SHAPES[shape];
    total+=source.attributes.position.count;
    return {shape,hex,size,at,turn,source,kind:surface==="glow"?8:SURFACES.indexOf(surface||guessSurface(hex))};
  });
  const positions=new Float32Array(total*3),normals=new Float32Array(total*3),colors=new Float32Array(total*3);
  const surf=new Float32Array(total*3),edge=new Float32Array(total*4).fill(9);
  const color=new THREE.Color(),moss=new THREE.Color(0x4f5a33),p=new THREE.Vector3(),n=new THREE.Vector3(),place=new THREE.Matrix4(),turned=new THREE.Quaternion();
  let o=0;
  list.forEach(({shape,hex,size,at,turn,source,kind},index)=>{
    const where=source.attributes.position,facing=source.attributes.normal,flat=shape!=="tube",rock=shape.startsWith("rock");
    turned.setFromEuler(new THREE.Euler(...turn.map(d=>d*Math.PI/180)));
    place.compose(new THREE.Vector3(...at),turned,new THREE.Vector3(...size));
    // No two planks are quite the same shade.
    const luck=((index*7919+hex)%97)/97, tile=TILE_METRES[kind]||1, shiftU=luck*7.3, shiftV=((index*31)%17)/17;
    color.set(hex).multiplyScalar(["wood","stone","sheet"].includes(SURFACES[kind])?.84+.32*luck:1);
    const longest=size[1]>=size[0]&&size[1]>=size[2]?1:size[0]>=size[2]?0:2;
    for(let i=0;i<where.count;i++,o++) {
      p.fromBufferAttribute(where,i); n.fromBufferAttribute(facing,i);
      if(flat && shape!=="box") {        // balls and cones: one facing for each face
        const k=i-i%3,a=new THREE.Vector3().fromBufferAttribute(where,k),b=new THREE.Vector3().fromBufferAttribute(where,k+1),c=new THREE.Vector3().fromBufferAttribute(where,k+2);
        n.copy(b).sub(a).cross(c.sub(a)).normalize();
      }
      const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z);
      const face=ax>ay&&ax>az?0:ay>az?1:2;
      const spot=[p.x*size[0],p.y*size[1],p.z*size[2]];
      let u=face===longest?(face+1)%3:longest, v=3-face-u;           // the grain runs along the plank
      if(kind===6 || kind===7) { v=face!==1?1:size[0]>size[2]?0:2; u=3-face-v; }   // ridges and bricks stay upright
      if(shape==="tube" && ay<.5) {
        const around=Math.atan2(p.x,p.z)/6.2832;
        const closed=i%3 && Math.abs(around-Math.atan2(where.getX(i-i%3),where.getZ(i-i%3))/6.2832)>.5?(around<0?1:-1):0;
        surf[o*3]=spot[1]/tile+shiftU; surf[o*3+1]=(around+closed)*Math.max(1,Math.round(size[0]*3.14/tile))+shiftV;
        if(kind===6) { const t=surf[o*3]; surf[o*3]=surf[o*3+1]; surf[o*3+1]=t; }
      } else { surf[o*3]=spot[u]/tile+shiftU; surf[o*3+1]=spot[v]/tile+(kind===7?0:shiftV); }
      surf[o*3+2]=kind;
      if(shape==="box") {
        edge[o*4]=(p.getComponent(u)+.5)*size[u]; edge[o*4+1]=(p.getComponent(v)+.5)*size[v];
        edge[o*4+2]=(.5-p.getComponent(u))*size[u]; edge[o*4+3]=(.5-p.getComponent(v))*size[v];
      }
      p.applyMatrix4(place);
      n.set(n.x/size[0],n.y/size[1],n.z/size[2]).normalize().applyQuaternion(turned);
      positions.set([p.x,p.y,p.z],o*3); normals.set([n.x,n.y,n.z],o*3);
      let shade=n.y< -.5?.6:1, green=0;
      if(rock && kind===3) green=clamp01((n.y-.45)*1.9)*step01(.35,.65,worldNoise(p.x*1.7+hex%13,p.z*1.7+index*3))*(shape==="rockS"?.25:.7);
      colors.set([(color.r+(moss.r-color.r)*green)*shade,(color.g+(moss.g-color.g)*green)*shade,(color.b+(moss.b-color.b)*green)*shade],o*3);
    }
  });
  const geometry=new THREE.BufferGeometry();
  for(const [name,data,size] of [["position",positions,3],["normal",normals,3],["color",colors,3],["surf",surf,3],["edge",edge,4]])
    geometry.setAttribute(name,new THREE.BufferAttribute(data,size));
  return geometry;
}
