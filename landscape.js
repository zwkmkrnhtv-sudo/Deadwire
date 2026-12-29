// Fixed seed for visual noise. Rendering never consumes the simulation's random stream.
function landscapeSeed(seed) {
  return ()=> (seed=seed*48271%2147483647)/2147483647;
}
const foliage=landscapeSeed(383);
function pine(n) {
  const parts=[["tube",0x5c4632,[.43,4,.43],[0,2,0]]];
  for(let i=0;i<13;i++) {
    const a=137.5*i, r=a*Math.PI/180, size=1-i*.045;
    parts.push(plank(0x644733,.12,.12,1.52*size,Math.sin(r)*size*.65,1.55+i*.24,Math.cos(r)*size*.65,-18,a));
    parts.push(["cone",[0x334935,0x354f38,0x486245,0x516f45][(i+n)%4],
      [1.84*size,2.4*size,1.74*size],[Math.sin(r)*size*.91,2.33+i*.26,Math.cos(r)*size*.91],[15,a,6]]);
  }
  parts.push(["cone",0x527348,[1.58,2.38,1.56],[0,5.48,0]]);
  return parts;
}
function hardwood(gold) {
  const parts=[["tube",0x503c2f,[.52,3.8,.52],[0,1.9,0]]];
  for(let i=0;i<6;i++) {
    const a=i*2.39,y=2.76+i*.41;
    const c=gold?[0x9b713a,0x957e3c,0x8e6234]:[0x5c6e36,0x748448,0x536436];
    parts.push(plank(0x574232,.21,2.68,.22,.71*Math.sin(a),y,.71*Math.cos(a),36,a*57.296));
    parts.push(lump(c[i%3],2.96,2.4,2.34,1.13*Math.sin(a),y+.95,1.13*Math.cos(a),16,i*60,14));
  }
  return parts;
}
MODELS.fir=pine(0);
MODELS.oak=hardwood(false);
MODELS.gold=hardwood(true);
MODELS.stump=[["tube",0x574335,[.68,.52,.68],[0,.24,0]],["tube",0xbe935b,[.57,.05,.57],[0,.51,0]]];
MODELS.herbs=repeat(8,i=>["cone",i%2?0xa9a047:0x50602c,[.22,.93,.22],[.36*Math.cos(i),.34,.36*Math.sin(i)],[26,i*57,10]]);
MODELS.ore=[...MODELS.rock,...repeat(6,i=>lump(0xbf7137,.43,.28,.32,.6*Math.cos(i),1.1+.2*Math.cos(i),.5*Math.sin(i)))];
MODELS.shale=repeat(5,i=>lump([0x696460,0x88816e,0x545757][i%3],1.45,.84,1.2,.65*Math.cos(i),.18+i*.19,.39*Math.sin(i),14,33*i,-13));
MODELS.rubble=MODELS.shale.slice(0,2);
MODELS.twig=[plank(0x57442d,.082,.08,1.76,0,.048,0),plank(0x634a33,.07,.07,.81,.19,.05,.25,0,38)];
MODELS.grit=repeat(3,i=>plank(i%2?0x8d856d:0x635c50,.14,.08,.2,.3*Math.cos(i*6.8),.025,.47*Math.sin(i)));
MODELS.tuft=repeat(6,i=>["blade",i%3?0x7d8544:0x989451,[.084,.18+foliage()*.31,.076],
  [foliage()*.77,.13,foliage()*.59],[12,i*73,26]]);

function createTerrain() {
  const size=SETTINGS.gridHalf*4+28, half=size/2, noise=landscapeSeed(77);
  // Paint wheel ruts, bare soil, banks and leaf litter into one reusable ground texture.
  const canvas=document.createElement("canvas"), n=1024;
  canvas.width=canvas.height=n;
  const ctx=canvas.getContext("2d"), image=ctx.createImageData(n,n);
  const clamp=v=>Math.max(0,Math.min(1,v));
  for(let i=0;i<n;i++) for(let j=0;j<n;j++) {
    const x=(j/n-.5)*size,z=(i/n-.5)*size;
    const patch=Math.sin(.35*x+.62*Math.sin(z))*.21+Math.cos(.48*z+.17*x)*.18+Math.sin(z*.09-x*.12)*.26;
    const grit=noise()-.5, distance=road(x,z);
    const bare=clamp(2.75-distance*1.14+grit*.58+patch*.65);
    const mud=clamp(patch*3.2-.73+grit*.39);
    const trail=Math.max(bare,mud);
    const rut=bare*Math.max(0,1-Math.abs(distance-.93)*2.65);
    const v=patch*26+grit*20-rut*26+Math.sin(x*2+z)*3+(x>38?8:x< -22?-7:0);
    const idx=(i*n+j)*4;
    image.data[idx]=99+v+trail*57;
    image.data[idx+1]=111+v+trail*15;
    image.data[idx+2]=67+v*.63+trail*22;
    image.data[idx+3]=255;
  }
  ctx.putImageData(image,0,0);
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  // Tiles share one material and one continuous UV space. Offscreen hills are culled.
  const material=new THREE.MeshLambertMaterial({map});
  const tiles=10, span=size/tiles;
  for(let i=0;i<tiles;i++) for(let j=0;j<tiles;j++) {
    const surface=new THREE.PlaneGeometry(span,span,18,18).rotateX(-Math.PI/2);
    const pos=surface.attributes.position;
    for(let k=0;k<pos.count;k++) {
      const x=pos.getX(k)+(i+.5)*span-half,z=pos.getZ(k)+(j+.5)*span-half;
      pos.setXYZ(k,x,elevation(x,z),z);
      surface.attributes.uv.setXY(k,.5+x/size,.5-z/size);
    }
    surface.computeVertexNormals();
    const ground=new THREE.Mesh(surface,material);
    ground.receiveShadow=true;
    scene.add(ground);
  }
  // Scatter only once. Index by square so distant objects aren't visited each frame.
  for(let i=0;i<32000;i++) {
    const x=noise()*size-half,z=noise()*size-half;
    if (homeInterior(x,z) || SITES.some(([,,a,b])=>Math.abs(x-a)<4&&Math.abs(z-b)<3)) continue;
    const kind=road(x,z)<2?"grit":noise()<.045?"twig":"tuft";
    const k=Math.floor(x/16)+","+Math.floor(z/16);
    if(!clutter.has(k)) clutter.set(k,[]);
    clutter.get(k).push({x,z,kind,y:elevation(x,z),turn:noise()*6,size:.65+noise()*.9});
  }
}

const clutter=new Map(), batches=new Map(), transform=new THREE.Object3D();
function instance(kind,x,y,z,yaw,scale=1,tilt=0,roll=0) {
  let batch=batches.get(kind);
  if (!batch) {
    const detail=["tuft","twig","grit"].includes(kind);
    batch=new THREE.InstancedMesh(geometryOf(kind),paint,detail?2400:512);
    batch.castShadow=!detail;
    batch.receiveShadow=true;
    batch.frustumCulled=false;
    batch.count=0;
    batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    batches.set(kind,batch);
    scene.add(batch);
  }
  if (batch.count>=batch.instanceMatrix.count) return;
  transform.position.set(x,y,z);
  transform.rotation.set(tilt,yaw,roll,"YXZ");
  transform.scale.setScalar(scale);
  transform.updateMatrix();
  batch.setMatrixAt(batch.count++,transform.matrix);
}
function scatter(hero) {
  for(const batch of batches.values()) batch.count=0;
  roadside(hero);
  const radius=options.quality==="Low"?12:options.quality==="High"?31:22;
  const a=Math.floor(hero.x/16),b=Math.floor(hero.z/16);
  for(let i=a-2;i<=a+2;i++) for(let j=b-2;j<=b+2;j++) {
    const cluster=clutter.get(i+","+j);
    if (!cluster) continue;
    for(const t of cluster) {
      if ((t.x-hero.x)**2+(t.z-hero.z)**2>radius*radius) continue;
      if (game.layers.has("base:"+toCell(t.x)+","+toCell(t.z))) continue;
      instance(t.kind,t.x,t.y,t.z,t.turn,t.size);
      if (t.kind==="tuft" && t.turn<.26 && options.quality!=="Low")
        instance("flowers",t.x,t.y,t.z,t.turn,t.size);
    }
  }
  for(const item of game.nodes.values()) {
    const x=item.x,z=item.z;
    if ((x-hero.x)**2+(z-hero.z)**2>options.distance**2) continue;
    const noise=Math.sin(x*.71+z*2.8);
    let kind=item.kind;
    if (item.returnDay) {
      if (topPiece(item.cx,item.cz)) continue;
      if(kind==="tree") kind="stump";
      else if(kind==="rock" || kind==="ore") kind="rubble";
      else continue;
    }
    const tree=kind==="tree";
    if(options.quality==="Low" && !tree && (x-hero.x)**2+(z-hero.z)**2>32*32) continue;
    if(tree) kind=noise>.83?"gold":noise>.15?"oak":"fir";
    if(tree && (x-hero.x)**2+(z-hero.z)**2>25*25) kind="farTree";
    if(kind==="rock" && noise>.2) kind="shale";
    const obscures=tree && Math.abs(x-hero.x)<2.1 && z-hero.z>-.7 && z-hero.z<6;
    const scale=obscures?.18:tree?1+noise*.24:1+noise*.09;
    instance(kind,x,elevation(x,z),z,noise*3.14,scale,0,item===game.target?Math.sin(game.swing*21)*.12:0);
  }
  for(const site of game.ruins) if(Math.hypot(site.x-hero.x,site.z-hero.z)<options.distance+5)
    instance(site.kind,site.x,elevation(site.x,site.z),site.z,0);
  for(const d of game.drops) instance("crate",d.x,elevation(d.x,d.z)+.1,d.z,.4,.39);
}
function flushInstances() {
  for(const batch of batches.values()) {
    batch.visible=batch.count>0;
    if(batch.visible) batch.instanceMatrix.needsUpdate=true;
  }
}
MODELS.tree=MODELS.fir;
MODELS.farTree=[plank(beam,.42,3,.42,0,1.5,0),["cone",0x435939,[3.87,5,3.8],[0,3.83,0]]];
MODELS.cache=[...MODELS.crate,plank(0xf6a23e,.44,1.42,1.62,0,.7,0),plank(iron,.57,.45,.12,0,.8,.83)];
MODELS.jacket=[plank(0x68714d,1.44,1.62,.75,0,1,0),...sides.map(s=>plank(0x525b3d,.44,1.35,.67,s*.89,1.06,0,0,0,s*13)),plank(amber,.1,1.53,.1,0,1,.39)];
MODELS.vest=[plank(iron,1.65,1.45,.81,0,.92,0),...sides.map(s=>plank(0x716950,.39,.45,.8,s*.55,1.83,0))];
MODELS.pack=[plank(0x826749,1.47,1.77,.97,0,.92,0),plank(0x514b30,1.29,.83,.4,0,.62,.56),plank(amber,.23,1,.2,0,1.29,.51)];

// A few traces of the old roadside infrastructure. Broken fences remain passable.
MODELS.pole=[
  plank(0x584332,.21,5.75,.22,0,2.83,0),
  plank(0x544334,2.06,.14,.15,0,5.26,0),
  ...sides.map(s=>plank(0x667975,.14,.3,.14,.86*s,5.46,0)),
  plank(amber,.24,.31,.25,0,1.66,0),plank(iron,.25,.13,.26,0,1.47,0),
];
MODELS.fence=[
  ...sides.map(s=>plank(0x65533b,.15,1.17,.16,s*.93,.53,0,0,0,s*5)),
  plank(0x817156,2.24,.17,.1,0,.76,0,0,0,-6),
  plank(0x766044,1.62,.17,.11,.21,.32,0,0,0,16),
];
MODELS.flowers=repeat(4,i=>lump(0xdac389,.09,.08,.105,i*.11,.28+.06*Math.sin(i),i*.08));

function roadside(hero) {
  for(let i=-9;i<=9;i++) {
    const x=i*15+7,z=3+2.5*Math.sin(x*.09);
    if(Math.hypot(x-hero.x,z-hero.z)>options.distance) continue;
    if(Math.abs(x-hero.x)>1.1 && Math.abs(x)>8)
      instance("pole",x,elevation(x,z),z,0,1,0,.04*Math.sin(i));
    if(i%3!==0 && Math.abs(x)>10) for(let j=0;j<3;j++)
      instance("fence",x+j*2,elevation(x+j*2,z+9),z+9,.07);
  }
}
