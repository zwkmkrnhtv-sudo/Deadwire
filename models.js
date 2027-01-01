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
  // Tools as they are held: slimmer than their pictures. The handle runs up from 0.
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
  bead: new THREE.IcosahedronGeometry(0.5, 0),          // a ball too small to look round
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
const FINE=new Set(), FINE_HOME=new Set();      // what people look at from close by: itemart.js and homeart.js fill these
// fine: for what you hold, search and look at from close by. Nothing real has a perfectly sharp edge, and a light
// that runs along a rounded one is what makes a thing look solid. So boxes, tubes and balls get real edges.
const fineShapes=new Map();
function finer(shape,size) {
  const [w,h,d]=size, least=Math.min(w,h,d), most=Math.max(w,h,d), once=(key,make)=>{ if(!fineShapes.has(key)) fineShapes.set(key,make()); return fineShapes.get(key); }, cm=v=>v.toFixed(3);
  if(shape==="box" && least>.018 && most/least<60) {
    const r=Math.min(.035*most,.24*least), longest=h>=w&&h>=d?1:w>=d?0:2;
    const ring=(y,cut)=>{ const a=w/2-cut,b=d/2-cut,c=r*.9; return [[a-c,b],[a-c*.29,b-c*.29],[a,b-c],[a,c-b],[a-c*.29,c*.29-b],[a-c,-b],[c-a,-b],[c*.29-a,c*.29-b],[-a,c-b],[-a,b-c],[c*.29-a,b-c*.29],[c-a,b]].map(([x,z])=>[x,y,z]); };
    return [once("box"+[w,h,d].map(cm),()=>skin([ring(-h/2,r),ring(r*.29-h/2,r*.29),ring(r-h/2,0),ring(h/2-r,0),ring(h/2-r*.29,r*.29),ring(h/2,r)],{sharp:80,fine:1,grain:longest})),[1,1,1]];
  }
  if(shape==="tube" && least>.012) {
    const R=w/2, c=Math.min(.16*R,.2*h,.05);
    return [once("tube"+[w,h].map(cm),()=>lathe([[-h/2,.001],[-h/2,R-c],[c*.3-h/2,R-c*.3],[c-h/2,R],[h/2-c,R],[h/2-c*.3,R-c*.3],[h/2,R-c],[h/2,.001]],{n:most>.25?30:16,sharp:50,fine:1})),[1,1,d/w]];
  }
  if(shape==="cone") return [once("cone",()=>lathe([[-.5,.001],[-.5,.48],[-.48,.5],[.47,.02],[.5,.001]],{n:22,sharp:50,fine:1})),size];
  if(shape==="ball" && most>.05) return [once("ball",()=>lathe(repeat(13,i=>{ const a=i/12*Math.PI; return [-Math.cos(a)*.5,Math.max(.001,Math.sin(a)*.5)]; }),{n:20,sharp:80,fine:1})),size];
  return [shape,size];
}
function buildModel(parts,fine=false) {
  let total=0;
  const list=parts.map(([shape,hex,size,at,turn=[0,0,0],surface,joined,fate])=>{
    if(fine && !joined) [shape,size]=finer(shape,size);
    const source=SHAPES[shape].index?SHAPES[shape].toNonIndexed():SHAPES[shape];
    total+=source.attributes.position.count;
    return {shape,hex,size,at,turn,source,joined,fate,made:SHAPES[shape].made,kind:surface==="print"?11:surface==="shingle"?12:surface==="plaster"?13:surface==="tar"?14:surface==="steel"?15:surface==="poly"?16:surface==="glow"?8:SURFACES.indexOf(surface||guessSurface(hex))};
  });
  const positions=new Float32Array(total*3),normals=new Float32Array(total*3),colors=new Float32Array(total*3);
  const surf=new Float32Array(total*3),edge=new Float32Array(total*4).fill(9);
  const color=new THREE.Color(),moss=new THREE.Color(0x5d6a38),p=new THREE.Vector3(),n=new THREE.Vector3(),place=new THREE.Matrix4(),turned=new THREE.Quaternion();
  let o=0;
  list.forEach(({shape,hex,size,at,turn,source,kind,made,joined,fate},index)=>{
    const where=source.attributes.position,facing=source.attributes.normal,flat=shape!=="tube" && !made,rock=shape.startsWith("rock");
    turned.setFromEuler(new THREE.Euler(...turn.map(d=>d*Math.PI/180)));
    place.compose(new THREE.Vector3(...at),turned,new THREE.Vector3(...size));
    // No two planks are quite the same shade.
    const luck=(fate??(index*7919+hex)%97)/97, tile=TILE_METRES[kind]||1, shiftU=luck*7.3, shiftV=((index*31)%17)/17;
    color.set(hex).multiplyScalar(["wood","stone","sheet"].includes(SURFACES[kind])?.84+.32*luck:1);
    const longest=made?made.grain:size[1]>=size[0]&&size[1]>=size[2]?1:size[0]>=size[2]?0:2;
    for(let i=0;i<where.count;i++,o++) {
      p.fromBufferAttribute(where,i); n.fromBufferAttribute(facing,i);
      if(flat && shape!=="box") {        // balls and cones: one facing for each face
        const k=i-i%3,a=new THREE.Vector3().fromBufferAttribute(where,k),b=new THREE.Vector3().fromBufferAttribute(where,k+1),c=new THREE.Vector3().fromBufferAttribute(where,k+2);
        n.copy(b).sub(a).cross(c.sub(a)).normalize();
      }
      const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z);
      const face=ax>ay&&ax>az?0:ay>az?1:2;
      const fine=made?made.fine:1, spot=[p.x*size[0]*fine,p.y*size[1]*fine,p.z*size[2]*fine];
      let u=face===longest?(face+1)%3:longest, v=3-face-u;           // the grain runs along the plank
      if(kind===6 || kind===7) { v=face!==1?1:size[0]>size[2]?0:2; u=3-face-v; }   // ridges and bricks stay upright
      if(shape==="tube" && ay<.5) {
        const around=Math.atan2(p.x,p.z)/6.2832;
        const closed=i%3 && Math.abs(around-Math.atan2(where.getX(i-i%3),where.getZ(i-i%3))/6.2832)>.5?(around<0?1:-1):0;
        surf[o*3]=spot[1]/tile+shiftU; surf[o*3+1]=(around+closed)*Math.max(1,Math.round(size[0]*3.14/tile))+shiftV;
        if(kind===6) { const t=surf[o*3]; surf[o*3]=surf[o*3+1]; surf[o*3+1]=t; }
      } else { surf[o*3]=spot[u]/tile+shiftU; surf[o*3+1]=spot[v]/tile+(kind===7?0:shiftV); }
      if(kind===12) { const side=turn[2]!==0, way=side?-Math.sign(turn[2]):Math.sign(turn[0]); surf[o*3]=(side?spot[2]:spot[0])+shiftU; surf[o*3+1]=(side?spot[0]:spot[2])*way+20; }
      if(made?.label) { surf[o*3]=source.attributes.uv.getX(i); surf[o*3+1]=source.attributes.uv.getY(i); }
      surf[o*3+2]=kind;
      if(shape==="box" && joined==="ends") {        // a board that goes on in the next square
        edge[o*4+1]=(p.getComponent(v)+.5)*size[v]; edge[o*4+3]=(.5-p.getComponent(v))*size[v];
      } else if(shape==="box" && !joined) {     // joined: part of a longer wall, so no worn edge where two meet
        edge[o*4]=(p.getComponent(u)+.5)*size[u]; edge[o*4+1]=(p.getComponent(v)+.5)*size[v];
        edge[o*4+2]=(.5-p.getComponent(u))*size[u]; edge[o*4+3]=(.5-p.getComponent(v))*size[v];
      }
      const own=made?.paint?.(p,n);          // a weapon knows where it is worn
      if(own) color.setRGB(own[0],own[1],own[2]);
      p.applyMatrix4(place);
      n.set(n.x/size[0],n.y/size[1],n.z/size[2]).normalize().applyQuaternion(turned);
      if(joined==='flat') { const up=Math.abs(n.y)>.7; surf[o*3]=(up?p.x:p.x+p.z)/tile; surf[o*3+1]=(up?p.z:p.y)/tile; }       // one picture across all squares
      positions.set([p.x,p.y,p.z],o*3); normals.set([n.x,n.y,n.z],o*3);
      let shade=n.y< -.5?.6:1, green=0;
      if(rock && kind===3) green=clamp01((n.y-.45)*1.9)*step01(.35,.65,worldNoise(p.x*1.7+hex%13,p.z*1.7+index*3))*(shape==="rockS"?.25:.9);
      if(rock && kind===3) shade*=shape==="rockS"?.72:.7*(.5+.5*step01(-.05,.75,p.y+.25*worldNoise(p.x*2.3,p.z*2.3+index)));      // darker where it comes out of the wet ground
      colors.set([(color.r+(moss.r-color.r)*green)*shade,(color.g+(moss.g-color.g)*green)*shade,(color.b+(moss.b-color.b)*green)*shade],o*3);
    }
  });
  const geometry=new THREE.BufferGeometry();
  for(const [name,data,size] of [["position",positions,3],["normal",normals,3],["color",colors,3],["surf",surf,3],["edge",edge,4]])
    geometry.setAttribute(name,new THREE.BufferAttribute(data,size));
  return geometry;
}

// A lighter shape of the same thing: corners that lie close together become one, and triangles that vanish are left out.
const cornersOf=shape=>shape.index?shape.index.count:shape.attributes.position.count;
const longestSide=shape=>{ if (!shape.boundingBox) shape.computeBoundingBox(); const s=shape.boundingBox.getSize(new THREE.Vector3()); return Math.max(s.x,s.y,s.z); };
function leaner(shape,keep=.38) {
  const full=shape.index?shape.toNonIndexed():shape, at=full.attributes.position.array, count=at.length/3;
  full.computeBoundingBox();
  const size=full.boundingBox.getSize(new THREE.Vector3()), long=Math.max(size.x,size.y,size.z), low=full.boundingBox.min;
  for (const parts of [34,26,20,15]) {
    const cell=long/parts, spots=new Int32Array(64*64*64), where=new Int32Array(count), sum=[];      // spots: which corner got this cell, counted from 1
    for (let i=0;i<count;i++) {
      const key=(Math.floor((at[i*3]-low.x)/cell)*64+Math.floor((at[i*3+1]-low.y)/cell))*64+Math.floor((at[i*3+2]-low.z)/cell);
      if (!spots[key]) spots[key]=sum.push(0,0,0,0)/4;
      const s=spots[key]-1;
      where[i]=s; sum[s*4]+=at[i*3]; sum[s*4+1]+=at[i*3+1]; sum[s*4+2]+=at[i*3+2]; sum[s*4+3]++;
    }
    const stay=[];
    for (let i=0;i<count;i+=3) { const a=where[i], b=where[i+1], c=where[i+2]; if (a!==b && b!==c && a!==c) stay.push(i,i+1,i+2); }
    if (stay.length>count*keep && parts!==15) continue;
    const out=new THREE.BufferGeometry();
    for (const [name,from] of Object.entries(full.attributes)) {
      const n=from.itemSize, to=new from.array.constructor(stay.length*n);
      stay.forEach((i,k)=>{ for (let j=0;j<n;j++) to[k*n+j]=name==="position"?sum[where[i]*4+j]/sum[where[i]*4+3]:from.array[i*n+j]; });
      out.setAttribute(name,new THREE.BufferAttribute(to,n,from.normalized));
    }
    return out;
  }
}
