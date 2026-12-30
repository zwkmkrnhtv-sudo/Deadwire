// The ground, and everything that grows or lies on it. None of this blocks anyone: it is only for the eye.

// ---------- What the ground is made of at one spot ----------

const WORLD_SIZE=SETTINGS.gridHalf*4+28;
const soil={dirt:0,gravel:0,litter:0,tone:0};
const beside=(x,z,a,b)=>Math.max(Math.abs(x)-a,Math.abs(z)-b);           // how far outside a rectangle
function groundAt(x,z) {
  // Turned and bent a little, or patches of noise come out square.
  const tx=x*.82-z*.57+2.6*Math.sin(z*.31+x*.11), tz=x*.57+z*.82+2.6*Math.sin(x*.27-z*.13);
  const n2=worldNoise(tx*1.3+9,tz*1.3+4), n1=worldNoise(tx*.33,tz*.33)*.7+n2*.12+worldNoise(tz*.71+30,tx*.71)*.18, n3=worldNoise(tx*.06+40,tz*.06+7);
  const path=road(x,z);
  // Two wheel ruts with grass coming back between them.
  const worn=step01(2.6,1.15,path+(n1-.5)*1.5)*(.42+.62*step01(.1,.75,path)+(n2-.5)*.55);
  const yard=step01(4.6,.2,Math.max(0,beside(x,z+2,3,5))+(n1-.5)*3.6+(n2-.5))*.9;
  let site=0;
  for(const [,,sx,sz] of sitesNear(x,z)) if(Math.abs(x-sx)<11 && Math.abs(z-sz)<11)
    site=Math.max(site,step01(4.6,.3,Math.max(0,beside(x-sx,z-sz,4,3))+(n1-.5)*4+(n2-.5)));
  // The big places: trodden yards on the farm, dust and rubble in the town.
  const farm=outside(PLACES.farm,x,z), town=outside(PLACES.town,x,z);
  if(farm<4) site=Math.max(site,step01(4,-3,farm)*(.34+.5*step01(.4,.66,n1)));
  if(town<6) site=Math.max(site,step01(6,-3,town)*(.5+.45*step01(.35,.6,n1)));
  const bald=step01(.62,.8,n1*.62+n3*.42)*.85;
  const wood=Math.max(step01(-10,-30,x),step01(.16,.45,Math.sin(x*.135)*Math.cos(z*.11)));
  soil.dirt=clamp01(Math.max(worn,yard,site*.75,bald));
  soil.gravel=clamp01(Math.max(site*.8*step01(.25,.6,n2+site*.2),step01(34,48,x)*step01(.42,.7,n1)*.9,step01(2.4,1,path)*step01(.62,.85,n2)*.7));
  soil.litter=clamp01(wood*step01(.28,.62,n1*.6+n2*.4)*1.05-worn);
  soil.tone=clamp01(n3*.62+n1*.26+n2*.16-.02);
  return soil;
}

// Four pictures of real ground: grass, dirt, gravel and fallen leaves. How high each spot lies is in the fourth number.
function groundPictures() {
  const n=512,r=landscapeSeed(4242);
  const paint=(base,draw)=>{
    const canvas=document.createElement("canvas");
    canvas.width=canvas.height=n;
    const c=canvas.getContext("2d",{willReadFrequently:true});
    c.fillStyle=`rgb(${base})`; c.fillRect(0,0,n,n); c.lineCap="round";
    // Anything near an edge is painted again on the other side, so the picture repeats without a seam.
    const around=(x,y,reach,one)=>{ for(const dx of [0,x<reach?n:x>n-reach?-n:0]) for(const dy of [0,y<reach?n:y>n-reach?-n:0]) { one(x+dx,y+dy); if(!dy) if(!(y<reach||y>n-reach)) break; } };
    draw(c,around);
    return c.getImageData(0,0,n,n).data;
  };
  const rgb=(a,b,t,v=1)=>`rgb(${a.map((k,i)=>Math.round(Math.max(0,Math.min(255,(k+(b[i]-k)*t)*v)))).join()})`;
  const pebble=(c,x,y,s,color,turn)=>{
    c.fillStyle="rgba(22,17,11,.55)"; c.beginPath(); c.ellipse(x+s*.22,y+s*.3,s*1.05,s*.8,turn,0,7); c.fill();
    c.fillStyle=color; c.beginPath(); c.ellipse(x,y,s,s*.74,turn,0,7); c.fill();
    c.fillStyle="rgba(255,246,222,.2)"; c.beginPath(); c.ellipse(x-s*.2,y-s*.22,s*.55,s*.36,turn,0,7); c.fill();
  };
  const layers=[
    paint([50,50,29],(c,around)=>{
      for(let i=0;i<9500;i++) {
        const x=r()*n,y=r()*n,a=r()*6.283,l=6+r()*13,t=r(),dry=r()<.17,age=i/9500;
        c.strokeStyle=dry?rgb([110,96,58],[160,140,92],t,.6+age*.45):rgb([56,68,36],[102,112,62],t,.62+age*.5);
        c.lineWidth=1.1+r()*1.5;
        around(x,y,22,(u,v)=>{ c.beginPath(); c.moveTo(u,v); c.quadraticCurveTo(u+Math.cos(a)*l*.6,v+Math.sin(a)*l*.6,u+Math.cos(a+.4)*l,v+Math.sin(a+.4)*l); c.stroke(); });
      }
    }),
    paint([92,77,60],(c,around)=>{
      for(let i=0;i<2600;i++) { const x=r()*n,y=r()*n,s=3+r()*15,t=r(); c.fillStyle=t<.5?"rgba(56,42,28,.1)":"rgba(158,130,98,.09)"; around(x,y,20,(u,v)=>{ c.beginPath(); c.ellipse(u,v,s,s*.6,t*9,0,7); c.fill(); }); }
      for(let i=0;i<520;i++) { const x=r()*n,y=r()*n,s=1+r()*r()*5,color=rgb([112,98,80],[146,134,114],r()),t=r()*3; around(x,y,9,(u,v)=>pebble(c,u,v,s,color,t)); }
      for(let i=0;i<260;i++) { const x=r()*n,y=r()*n,a=r()*6.28,l=5+r()*12; c.strokeStyle=rgb([98,88,52],[140,126,84],r()); c.lineWidth=1.3; around(x,y,18,(u,v)=>{ c.beginPath(); c.moveTo(u,v); c.lineTo(u+Math.cos(a)*l,v+Math.sin(a)*l); c.stroke(); }); }
    }),
    paint([66,60,50],(c,around)=>{
      for(let i=0;i<3300;i++) { const x=r()*n,y=r()*n,s=2.5+r()*r()*9*(1-i/5200),warm=r(),color=rgb([102,98,90],[142,130,112],warm,.72+r()*.42),t=r()*3; around(x,y,13,(u,v)=>pebble(c,u,v,s,color,t)); }
    }),
    paint([52,41,29],(c,around)=>{
      for(let i=0;i<240;i++) { const x=r()*n,y=r()*n,a=r()*6.28,l=10+r()*26; c.strokeStyle=rgb([60,46,33],[104,84,62],r()); c.lineWidth=1.4+r()*2; around(x,y,37,(u,v)=>{ c.beginPath(); c.moveTo(u,v); c.lineTo(u+Math.cos(a)*l,v+Math.sin(a)*l); c.stroke(); }); }
      for(let i=0;i<2500;i++) {
        const x=r()*n,y=r()*n,s=4+r()*4.5,t=r()*6.28,color=r()<.72?rgb([74,57,40],[116,92,62],r(),.62+i/6200):rgb([84,80,48],[122,108,64],r(),.62+i/6200);
        around(x,y,11,(u,v)=>{ c.fillStyle="rgba(18,13,8,.4)"; c.beginPath(); c.ellipse(u+1,v+1.4,s,s*.52,t,0,7); c.fill(); c.fillStyle=color; c.beginPath(); c.ellipse(u,v,s,s*.5,t,0,7); c.fill(); });
      }
    }),
  ];
  for(const data of layers) for(let i=0;i<data.length;i+=4) data[i+3]=Math.min(255,(data[i]*.4+data[i+1]*.5+data[i+2]*.1)*1.55);
  const stack=pictureStack(layers,n);
  stack.colorSpace=THREE.SRGBColorSpace;
  return stack;
}
function groundMask() {
  const n=1024,data=new Uint8Array(n*n*4);
  for(let i=0;i<n;i++) for(let j=0;j<n;j++) {
    const s=groundAt(((j+.5)/n-.5)*WORLD_SIZE,((i+.5)/n-.5)*WORLD_SIZE),k=(i*n+j)*4;
    data[k]=s.dirt*255; data[k+1]=s.gravel*255; data[k+2]=s.litter*255; data[k+3]=s.tone*255;
  }
  const mask=new THREE.DataTexture(data,n,n);
  mask.magFilter=mask.minFilter=THREE.LinearFilter;
  mask.needsUpdate=true;
  return mask;
}

function groundMaterial(level) {
  return patch(new THREE.MeshLambertMaterial(),"ground"+level,shader=>{
    shader.fragmentShader=shader.fragmentShader.replace("#include <common>",`#include <common>
      uniform sampler2DArray groundMap; uniform sampler2D groundMask; uniform float building,wet; uniform vec3 aimCell;
      float groundHeight;`)
    .replace("#include <color_fragment>",`
      vec2 g=vWorld.xz;
      vec4 mask=texture2D(groundMask,g/${WORLD_SIZE.toFixed(1)}+.5);
      vec4 grass=texture(groundMap,vec3(g/5.3,0.)), grassFar=texture(groundMap,vec3(g.yx/14.7+.37,0.));
      grass.rgb=mix(grass.rgb,grass.rgb*grassFar.rgb*7.5,.55);
      vec4 dirt=texture(groundMap,vec3(g/4.6,1.)), gravel=texture(groundMap,vec3(g/3.4,2.)), litter=texture(groundMap,vec3(g/3.9,3.));
      dirt.rgb*=.8+.5*texture(groundMap,vec3(g.yx/17.3,1.)).a;
      // Lush in one place, dry in the next.
      grass.rgb*=mix(vec3(.74,.84,.72),vec3(1.26,1.15,.94),smoothstep(.2,.8,mask.a));
      // The higher material wins at the border, so grass grows into the dirt instead of fading into it.
      float a=clamp((mask.b-.5+(litter.a-grass.a)*.7)*3.4+.5,0.,1.);
      vec4 mixed=mix(grass,litter,a*.92);
      a=clamp((mask.r-.5+(dirt.a-mixed.a)*.62)*3.2+.5,0.,1.);
      mixed=mix(mixed,dirt,a);
      a=clamp((mask.g-.55+(gravel.a-mixed.a)*.7)*3.+.5,0.,1.);
      mixed=mix(mixed,gravel,a);
      groundHeight=mixed.a;
      diffuseColor.rgb=mixed.rgb*(.8+.42*mask.a);
      diffuseColor.rgb*=1.-wet*(.3+.18*smoothstep(.62,.35,groundHeight));
      if(building>.01) {
        vec2 line=abs(fract((g+1.)*.5+.5)-.5)*2., wide=fwidth(g);
        vec2 on=1.-smoothstep(vec2(.012),vec2(.012)+wide*1.1,line);
        vec2 cell=abs(g-aimCell.xz);
        float shown=building*smoothstep(12.,5.,length(g-aimCell.xz));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.66,.34),max(on.x,on.y)*.5*shown);
        diffuseColor.rgb*=1.-.16*shown;
        if(max(cell.x,cell.y)<1.) diffuseColor.rgb+=vec3(.12,.085,.04)*building;
      }`);
    if(level!=="Low") shader.fragmentShader=shader.fragmentShader.replace("#include <normal_fragment_maps>",`
      vec2 rise=vec2(dFdx(groundHeight),dFdy(groundHeight))*${HIGH.has(level)?".075":".055"};
      vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
      vec3 rx=cross(sy,normal),ry=cross(normal,sx);
      float det=dot(sx,rx);
      normal=normalize(abs(det)*normal-sign(det)*(rise.x*rx+rise.y*ry));`);
  });
}

const groundTiles=[];
function createTerrain() {
  shared.surfaceMap.value=pictureStack(SURFACES.map((name,i)=>surfacePixels(name,256,landscapeSeed(100+i*17))),256);
  shared.groundMap.value=groundPictures();
  shared.groundMask.value=groundMask();
  // Tiles share one material. Hills out of sight are left out.
  const tiles=14, span=WORLD_SIZE/tiles, half=WORLD_SIZE/2;
  for(let i=0;i<tiles;i++) for(let j=0;j<tiles;j++) {
    const surface=new THREE.PlaneGeometry(span,span,34,34).rotateX(-Math.PI/2);
    const pos=surface.attributes.position,nor=surface.attributes.normal;
    for(let k=0;k<pos.count;k++) {
      const x=pos.getX(k)+(i+.5)*span-half,z=pos.getZ(k)+(j+.5)*span-half;
      pos.setXYZ(k,x,elevation(x,z),z);
      const n=slope(x,z);
      nor.setXYZ(k,n.x,n.y,n.z);
    }
    surface.computeBoundingSphere();
    const ground=new THREE.Mesh(surface,materialOf("ground"));
    ground.receiveShadow=true;
    ground.paintName="ground";
    groundTiles.push(ground);
    scene.add(ground);
  }
  scene.add(oldWires());
}
const slopeNormal=new THREE.Vector3();
function slope(x,z) {
  return slopeNormal.set(elevation(x-.4,z)-elevation(x+.4,z),.8,elevation(x,z-.4)-elevation(x,z+.4)).normalize();
}

// ---------- Drawing many of one thing at once ----------

const batches=new Map(), transform=new THREE.Object3D();
const NO_SHADOW=new Set(["contact","contactBox","halo","flash","flame","warmth","bullet","litter","fallen","pebbles","brickbits","twig","grass","grassLow","ivy","windowGlow","lampGlow","ripe","pitMouth","pitWalls","pitCover","pitRim"]);
function batchFor(kind,room=128) {
  let batch=batches.get(kind);
  if(!batch) {
    batch=new THREE.InstancedMesh(geometryOf(kind),materialOf(paintFor(kind)),room);
    batch.paintName=paintFor(kind);
    batch.castShadow=!NO_SHADOW.has(kind);
    batch.receiveShadow=!["halo","flash","flame","warmth","bullet","contact","contactBox","lampGlow"].includes(kind);
    batch.frustumCulled=false;
    batch.count=0;
    batch.renderOrder=kind==="pitMouth"?-1:kind.startsWith("contact")?1:kind==="warmth"?2:kind==="halo"||kind==="flash"||kind==="flame"?3:0;
    batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    batches.set(kind,batch);
    scene.add(batch);
  }
  return batch;
}
function addMatrix(kind,matrix) {
  const batch=batchFor(kind);
  if(batch.count>=batch.instanceMatrix.count) {            // full: make room for twice as many
    const bigger=new THREE.InstancedBufferAttribute(new Float32Array(batch.instanceMatrix.array.length*2),16);
    bigger.array.set(batch.instanceMatrix.array);
    bigger.setUsage(THREE.DynamicDrawUsage);
    batch.dispose();
    batch.instanceMatrix=bigger;
  }
  batch.instanceMatrix.array.set(matrix.elements,batch.count++*16);
}
function instance(kind,x,y,z,yaw,scale=1,tilt=0,roll=0,tall=1) {
  transform.position.set(x,y,z);
  transform.rotation.set(tilt,yaw,roll,"YXZ");
  transform.scale.set(scale,scale*tall,scale);
  transform.updateMatrix();
  addMatrix(kind,transform.matrix);
}
// A soft dark spot where something touches the ground. It leans with the hill.
const lean=new THREE.Quaternion(), turnAbout=new THREE.Quaternion();
function flatMatrix(x,z,yaw,wide,deep,lift=.035) {
  transform.position.set(x,elevation(x,z)+lift,z);
  lean.setFromUnitVectors(UP,slope(x,z));
  transform.quaternion.copy(lean).multiply(turnAbout.setFromAxisAngle(UP,yaw));
  transform.scale.set(wide,1,deep);
  transform.updateMatrix();
  return transform.matrix;
}
function flushInstances() {
  for(const [kind,batch] of batches) {
    if(coverKinds.has(kind)) continue;
    batch.visible=batch.count>0;
    if(!batch.visible) continue;
    batch.instanceMatrix.clearUpdateRanges();
    batch.instanceMatrix.addUpdateRange(0,batch.count*16);
    batch.instanceMatrix.needsUpdate=true;
  }
}

// ---------- Grass and small plants ----------

// how many for each square metre, and what decides where they grow
const COVER={
  grass:{many:4.6,grow:(s,n)=>(1.08-s.dirt*1.3-s.gravel*.6)*(1-s.litter*.62)*(.22+1.1*step01(.26,.62,n)),size:[.72,.75]},
  reeds:{many:.34,grow:(s,n,m)=>(1-s.dirt*1.5)*step01(.6,.74,m),size:[.55,.6]},
  weed:{many:.1,grow:(s,n,m)=>(1-s.dirt)*step01(.42,.6,n),size:[.5,.5]},
  fern:{many:.2,grow:s=>s.litter*(1-s.dirt),size:[.7,.6]},
  bush:{many:.034,grow:(s,n)=>(1-s.dirt*2)*step01(.4,.55,n),size:[.75,.7]},
  bushDry:{many:.02,grow:(s,n,m)=>(1-s.dirt*1.6)*step01(.4,.6,m),size:[.8,.7]},
  litter:{many:.05,grow:s=>s.litter*1.2,size:[.8,1],flat:true},
  pebbles:{many:.24,grow:s=>s.dirt*.55+s.gravel*.7,size:[.7,.9]},
  twig:{many:.036,grow:s=>.25+s.litter,size:[.6,.6]},
  log:{many:.0045,grow:s=>s.litter*(1-s.dirt*2),size:[.8,.35]},
  brickbits:{many:.09,grow:(s,n,m,near)=>near,size:[.8,.6]},
  tyre:{many:.012,grow:(s,n,m,near)=>near*(1-s.gravel*.3),size:[.8,.2]},
};
const coverKinds=new Set(Object.keys(COVER)), CELL=16, coverCells=new Map();
const ripeTint=new THREE.Color(), dryTint=new THREE.Color(0x9c8d5c), greenTint=new THREE.Color(0x64743f), darkTint=new THREE.Color(0x4a5c33);
function coverCell(a,b) {
  const key=a+","+b;
  if(coverCells.has(key)) return coverCells.get(key);
  const cell={}, r=landscapeSeed(1+Math.floor(hash(a*31+7,b*17+3)*2147483000));
  for(const [kind,{many,grow,size,flat}] of Object.entries(COVER)) {
    const tries=Math.floor(many*CELL*CELL*(many<.1?1:1.25)+r()), matrices=[],colors=[];
    for(let i=0;i<tries;i++) {
      const x=(a+r())*CELL,z=(b+r())*CELL,luck=r(),turn=r()*6.283,grown=size[0]+size[1]*r(),shade=r();
      if(Math.max(Math.abs(x),Math.abs(z))>WORLD_SIZE/2-3) continue;
      if(beside(x,z+2,3.25,5.3)<0 || (Math.abs(x)<1.5 && z>2.5 && z<5)) continue;
      let near=0,inside=false;
      for(const [,,sx,sz] of sitesNear(x,z)) { const d=beside(x-sx,z-sz,4.2,3.3); if(d<0) inside=true; else if(d<5) near=1-d/5; }
      const near2=outside(PLACES.town,x,z);
      if(near2<0 && (Math.abs(z+66)<5.8 || Math.abs(z+47)<5.8)) continue;       // not through the asphalt
      if(near2<0) near=Math.max(near,.5);
      if(inside) continue;
      const s=groundAt(x,z);
      if(grow(s,worldNoise(x*.42+3,z*.42),worldNoise(x*.17+60,z*.17+20),near)<luck) continue;
      if(flat) flatMatrix(x,z,turn,grown,grown,.03);
      else {
        transform.position.set(x,elevation(x,z),z);
        transform.rotation.set(0,turn,0);
        transform.scale.setScalar(grown*(kind==="grass"?.8+.5*s.tone:1));
        transform.updateMatrix();
      }
      matrices.push(...transform.matrix.elements);
      if(kind==="grass") ripeTint.copy(darkTint).lerp(greenTint,.25+.75*shade).lerp(dryTint,clamp01(s.tone*1.25-.42+shade*.24));
      else if(flat) ripeTint.setHex(0x86643f).lerp(dryTint,shade*.7);
      else ripeTint.setScalar(.78+.42*shade);
      colors.push(ripeTint.r,ripeTint.g,ripeTint.b);
    }
    cell[kind]={matrices:new Float32Array(matrices),colors:new Float32Array(colors)};
  }
  coverCells.set(key,cell);
  return cell;
}
const cover={x:1e9,z:0,game:null,built:-1};
function updateCover(hero) {
  const built=game.builds, moved=Math.hypot(hero.x-cover.x,hero.z-cover.z);
  if(moved<2.5 && cover.game===game && cover.built===built && Math.abs(cover.yaw-lens.yaw)<.5 && !cover.dirty) return;
  Object.assign(cover,{x:hero.x,z:hero.z,game,built,yaw:lens.yaw,dirty:false});
  const radius=look.cover, reach=radius+2.5, cx=hero.x-lens.toEyeX*2, cz=hero.z-lens.toEyeZ*2;
  shared.coverCentre.value.set(cx,cz);
  shared.coverRadius.value=radius;
  const covered=new Set();                                       // nothing grows through a floor or a wall
  for(const p of game.pieces.values()) covered.add(p.cx*4096+p.cz);
  for(const p of game.layers.values()) if(p.kind!=="roof") covered.add(p.cx*4096+p.cz);
  for(const kind of coverKinds) {
    const share=kind==="grass"?look.grass:look.plants, shape=kind==="grass" && look.level==="Low"?"grassLow":kind;
    const batch=batchFor(kind,kind==="grass"?look.grassRoom:700);
    if(batch.shape!==shape) { batch.shape=shape; batch.geometry=geometryOf(shape); }
    if(!batch.instanceColor) batch.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(batch.instanceMatrix.count*3),3);
    let count=0;
    const room=batch.instanceMatrix.count,to=batch.instanceMatrix.array,paint=batch.instanceColor.array;
    for(let a=Math.floor((cx-reach)/CELL);a<=Math.floor((cx+reach)/CELL);a++) for(let b=Math.floor((cz-reach)/CELL);b<=Math.floor((cz+reach)/CELL);b++) {
      const {matrices,colors}=coverCell(a,b)[kind], total=Math.floor(matrices.length/16*share);
      for(let i=0;i<total && count<room;i++) {
        const x=matrices[i*16+12],z=matrices[i*16+14];
        if((x-cx)**2+(z-cz)**2>reach*reach) continue;
        if(covered.size && covered.has(toCell(x)*4096+toCell(z))) continue;
        to.set(matrices.subarray(i*16,i*16+16),count*16);
        paint.set(colors.subarray(i*3,i*3+3),count*3);
        count++;
      }
    }
    batch.count=count;
    batch.visible=count>0;
    batch.instanceMatrix.needsUpdate=batch.instanceColor.needsUpdate=true;
  }
}

// ---------- Trees, rocks and things to search ----------

const placements=new WeakMap();
function placementOf(item) {
  let spot=placements.get(item);
  if(spot) return spot;
  const {x,z,cx,cz}=item, luck=hash(cx,cz), size=hash(cz+99,cx-41), turn=hash(cx+7,cz*3)*6.283;
  let kind=item.kind, scale=.88+.26*size, wide=1.5;
  if(kind==="tree") {
    const pine=x< -22||z< -40;
    kind=pine?(luck<.3?"fir":luck<.55?"fir2":luck<.74?"fir3":luck<.82?"firOld":luck<.88?"birch":luck<.94?"oak":luck<.97?"deadTree":"deadTree2"):
      (luck<.2?"oak":luck<.38?"oak2":luck<.52?"birch":luck<.62?"gold":luck<.72?"fir":luck<.84?"fir3":luck<.9?"firOld":luck<.95?"deadTree":"deadTree2");
    scale=.8+.42*size; wide=kind.startsWith("fir")?2.1:2.3;
  } else if(kind==="rock") { kind=["rock","rock2","shale"][Math.floor(luck*3)]; wide=1.75; }
  else if(kind==="herbs") { scale=.85+.3*size; wide=.8; }
  else if(kind==="berries") { scale=.82+.2*size; wide=1.25; }
  else if(kind==="mushrooms"||kind==="stones") { scale=.95+.25*size; wide=.7; }
  else if(kind==="ore") wide=1.6;
  else if(kind==="crate"||kind==="cache") { scale=1; wide=1.35; }
  else if(kind in SETTINGS.yields && !["ore","debris","salvage"].includes(kind)) { scale=1; wide=kind==="wreck"?2.3:1.2; }
  const y=elevation(x,z), yaw=["crate","cache","cupboard","medbox","footlocker","hay"].includes(item.kind)?turn*.08:item.kind==="wreck"?1.57+turn*.08:turn;
  spot={kind,scale,yaw,y,shadow:flatMatrix(x,z,0,wide*scale,wide*scale).clone(),litter:flatMatrix(x,z,turn,wide*scale*.95,wide*scale*.95,.05).clone()};
  transform.position.set(x,y,z);
  transform.rotation.set(0,yaw,0);
  transform.scale.setScalar(scale);
  transform.updateMatrix();
  spot.matrix=transform.matrix.clone();
  placements.set(item,spot);
  return spot;
}
let drawStep=0;
function scatter(hero,dt=0) {
  drawStep=dt;
  for(const [kind,batch] of batches) if(!coverKinds.has(kind)) batch.count=0;
  updateCover(hero);
  roadside(hero);
  const far=options.distance, back=(far>30?20:16)*Math.max(1,options.zoom), size=BLOCK*2;
  for(const [key,list] of land.blocks) {
    const [a,b]=key.split(",");
    if(Math.max(Math.abs((+a+.5)*size-hero.x),Math.abs((+b+.5)*size-hero.z))<far+size/2) scatterBlock(list,hero,far,back);
  }
  scatterRuins(hero,far);
}
function scatterBlock(list,hero,far,back) {
  for(const item of list) {
    const x=item.x,z=item.z,dx=x-hero.x,dz=z-hero.z,d=dx*dx+dz*dz;
    if(d>far*far || towardEye(dx,dz)>back) continue;
    const spot=placementOf(item);
    if(spot.site===undefined) spot.site=siteInside(x,z);
    if(spot.site && !doorOpenAt(spot.site) && siteInside(hero.x,hero.z)!==spot.site) continue;
    if(item.returnDay) {
      if(topPiece(item.cx,item.cz)) continue;
      if(item.kind==="berries") addMatrix("berries",spot.matrix);           // the bush stays, the berries grow back
      else if(item.kind==="tree") instance("stump",x,spot.y,z,spot.yaw);
      else if(item.kind==="rock"||item.kind==="ore") instance("rubble",x,spot.y,z,spot.yaw);
      continue;
    }
    const tree=item.kind==="tree", away=d>look.farTrees**2;
    const kind=tree&&away&&!spot.kind.startsWith("dead")?(spot.kind.startsWith("fir")?"firFar":"oakFar"):spot.kind;
    if(item===game.target && game.swing) instance(kind,x,spot.y,z,spot.yaw,spot.scale,0,Math.sin(game.swing*21)*(tree?.05:.09));
    else addMatrix(kind,spot.matrix);
    if(kind==="berries") addMatrix("redBerries",spot.matrix);
    if(d<34*34) addMatrix("contact",spot.shadow);
    if(tree && d<look.cover*look.cover && !spot.kind.startsWith("fir")) addMatrix("fallen",spot.litter);
  }
}
function scatterRuins(hero,far) {
  for(const house of SITES) if(Math.hypot(house[2]-hero.x,house[3]-hero.z)<far+5) {
    const [,kind,sx,sz]=house;
    const site={kind,x:sx,z:sz}, y=elevation(sx,sz);
    const closed=isClosed(house);
    if(closed) drawHouse(house,y,hero,drawStep); else instance(site.kind,site.x,y,site.z,0);
    if(site.kind!=="camp") {
      transform.position.set(site.x,y+.05,site.z); transform.rotation.set(0,0,0); transform.scale.set(5.6,1,4.6); transform.updateMatrix();
      addMatrix("contactBox",transform.matrix);
      if(closed && siteInside(hero.x,hero.z)===house) continue;
      if(closed) { for(let i=0;i<4;i++) instance("ivy",site.x+[-3.3,4.12,-4.12,3.4][i],y+[2.9,2.6,2.7,2.8][i],site.z+[3.16,-1.6,1.8,-3.16][i],[0,1.57,-1.57,3.14][i],[.85,.8,.95,.8][i]); continue; }
      for(let i=0;i<3;i++) instance("ivy",site.x+[-3.2,3.9+.17,-4.05][i],y+[3.45,2.5,2.6][i],site.z+[-2.72,-1.6,-1.2][i],[0,1.57,-1.57][i],[.8,.75,.9][i]);
    }
  }
  for(const d of game.drops) {
    const only=d.slots.length===1 && MODELS["hold_"+d.slots[0].key], hunted=d.slots.some(s=>s.key==="meat"), [tx,tz]=SETTINGS.table;
    if(d.x===tx && d.z===tz) instance("hold_"+d.slots[0].key,d.x+.05,1.09,d.z-.42,1.5,1,0,1.57);
    else if(only) instance("hold_"+d.slots[0].key,d.x,elevation(d.x,d.z)+(homeInterior(d.x,d.z)?.32:.08),d.z-.3,2.2,1,0,1.53);
    else {
      instance(hunted?"bundle":"crate",d.x,elevation(d.x,d.z)+(homeInterior(d.x,d.z)?.31:.04),d.z,.4,hunted?1.2:.42);
      addMatrix("contact",flatMatrix(d.x,d.z,0,.7,.7));
    }
  }
}

// A few traces of the old road. Broken fences and poles don't block the way.
const POLES=15;
const poleSpot=i=>{ const x=i*15+7; return [x,3+2.5*Math.sin(x*.09)]; };
const hasPole=i=>i>=-POLES && i<=POLES && Math.abs(i*15+7)>8;
function roadside(hero) {
  for(let i=-POLES;i<=POLES;i++) {
    const [x,z]=poleSpot(i);
    if(Math.hypot(x-hero.x,z-hero.z)>options.distance) continue;
    if(hasPole(i)) { instance("pole",x,elevation(x,z),z,1.57,1,0,.04*Math.sin(i)); addMatrix("contact",flatMatrix(x,z,0,.6,.6)); }
    if(i%4===1 && Math.abs(x)>10) instance("sign",x+3,elevation(x+3,z+1.4),z+1.4,.3,1,.06*Math.sin(i*3),.1*Math.sin(i*5));
    if(i%3!==0 && Math.abs(x)>10) for(let j=0;j<3;j++)
      instance("fence",x+j*2,elevation(x+j*2,z+9),z+9,.07,1,0,.05*Math.sin(i*3+j*2));
  }
}
// Dead wires sag from pole to pole. Some have snapped and hang down.
function oldWires() {
  const points=[],tall=5.55,thin=.018;
  for(let i=-POLES;i<POLES;i++) for(const side of [-1,1]) {
    if(!hasPole(i)) continue;
    const [x1,z1]=poleSpot(i),y1=elevation(x1,z1)+tall, whole=hasPole(i+1) && (i*3+side+30)%5>0;
    const [x2,z2]=whole?poleSpot(i+1):[x1+2.6,z1+side*.9], y2=whole?elevation(x2,z2)+tall:elevation(x2,z2)+.1;
    let last=null;
    for(let k=0;k<=10;k++) {
      const t=k/10,at=[x1+(x2-x1)*t,y1+(y2-y1)*(whole?t:t**.6)-(whole?1.1*4*t*(1-t):0),z1+(z2-z1)*t+side*.9];
      if(last) for(const [ox,oy,oz] of [[0,thin,0],[0,0,thin]]) {
        const [a,b]=[last,at], q=[[a[0]-ox,a[1]-oy,a[2]-oz],[b[0]-ox,b[1]-oy,b[2]-oz],[b[0]+ox,b[1]+oy,b[2]+oz],[a[0]+ox,a[1]+oy,a[2]+oz]];
        for(const n of [0,1,2,0,2,3]) points.push(...q[n]);
      }
      last=at;
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(points,3));
  return new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x1a1c1c,side:THREE.DoubleSide}));
}
