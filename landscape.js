// The ground, and everything that grows or lies on it. None of this blocks anyone: it is only for the eye.

// ---------- What the ground is made of at one spot ----------

const soil={dirt:0,gravel:0,litter:0,tone:0,wet:0};
// How the ground of a big place looks: trodden yards on a farm, dust and rubble in a town, packed earth at a base.
const PLACE_SOIL={ farm:[4,4,.34,.5,.4,.66], town:[6,6,.5,.45,.35,.6], base:[5,5,.42,.5,.35,.6], village:[6,6,.12,.42,.45,.72] };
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
  for(const {2:sx,3:sz,house,pad=4} of sitesNear(x,z)) if(Math.abs(x-sx)<pad+7 && Math.abs(z-sz)<pad+7)
    site=Math.max(site,step01(4.6,.3,Math.max(0,beside(x-sx,z-sz,house?house.wide:4,house?house.deep:3))+(n1-.5)*4+(n2-.5)));
  let tended=1, lived=0;
  for (const key of placesNear(x,z)) {
    const far=outside(PLACES[key],x,z), look=PLACES[key].ground||"town", [near,,least,more,low,high]=PLACE_SOIL[look];
    if (far>=near) continue;
    if (look==="farm") tended=.3;
    let much=step01(near,-3,far)*(least+more*step01(low,high,n1));
    if (PLACES[key].camp) { tended=Math.min(tended,.25); lived=trodden(PLACES[key],x,z,n1,n2); much=Math.max(much*.6,lived); }
    if (look==="town" && far<0) much*=1-.8*lawnAt(x,z);
    site=Math.max(site,much);
  }
  const bald=step01(.62,.8,n1*.62+n3*.42)*.85;
  soil.wet=0; soil.crop="";
  if (!inHeart(x,z)) { wildSoil(x,z,n1,n2,n3,site,path,tended); if (lived) { soil.gravel*=1-.72*Math.min(1,lived*1.4); soil.dirt=Math.max(soil.dirt,Math.min(1,lived*.95)); } return withBase(x,z,n1,n2); }
  const wood=Math.max(step01(-10,-30,x),step01(.16,.45,Math.sin(x*.135)*Math.cos(z*.11)));
  soil.dirt=clamp01(Math.max(worn,yard,site*.75,bald,bareSpot(x,z,.5,n2)));
  soil.gravel=clamp01(Math.max(site*.8*step01(.25,.6,n2+site*.2),step01(34,48,x)*step01(.42,.7,n1)*.9,step01(2.4,1,path)*step01(.62,.85,n2)*.7));
  soil.litter=clamp01(wood*step01(.28,.62,n1*.6+n2*.4)*1.05*tended-worn);
  soil.tone=clamp01(n3*.62+n1*.26+n2*.16-.02);
  return withBase(x,z,n1,n2);
}
// What your own base does to the ground, see basewear.js.
function withBase(x,z,n1,n2) {
  const w=baseWear(x,z,(n1-.5)*.7+(n2-.5)*.45);
  if (w) { const t=w*(.72+.5*n2); soil.dirt=Math.max(soil.dirt,Math.min(1,t)); soil.gravel*=1-.6*w; soil.litter*=1-.9*w; }
  return soil;
}

// Where people live, they wear the ground down: around the fire, in front of what they use, and from one to the other.
function trodden(camp,x,z,n1,n2) {
  const rough=(n1-.5)*2.6+(n2-.5)*1.1, fires=camp.fires, uses=camp.uses||=camp.props.filter(([kind])=>/^(tent|stall|tarp|bench|campVan|trader|well|picnic|lookout)/.test(kind));
  let worn=0;
  for (const [fx,fz] of fires) {
    worn=Math.max(worn,step01(6.2,2.2,Math.hypot(x-fx,z-fz)+rough));
    for (const [,ux,uz] of uses) {
      const dx=ux-fx, dz=uz-fz, t=clamp01(((x-fx)*dx+(z-fz)*dz)/(dx*dx+dz*dz)), off=Math.hypot(x-fx-dx*t,z-fz-dz*t);
      if (off<4) worn=Math.max(worn,step01(2.1,.5,off+rough*.55)*.85);
    }
  }
  for (const [,ux,uz] of uses) worn=Math.max(worn,step01(3.9,1.6,Math.hypot(x-ux,z-uz)+rough*.8)*.9);
  return worn*(.8+.35*n2);
}

// Where the grass is dead, the earth shows through in places.
const bareSpot=(x,z,dry,fine)=>deadGrass(x,z,dry)*step01(.52,.72,worldNoise(x/3.1+5,z/3.1)*.7+fine*.3)*.8;

// Beyond the heartland each country has its own soil, and water and wide roads leave their mark.
function wildSoil(x,z,n1,n2,n3,site,path,tended) {
  const l=countryAt(x,z), get=k=>blendOf(l,c=>c.soil[k]), water=shore(x,z), r=roadNear(x,z), wide=r && r.line.kind!=="track"?r.d-ROAD_KINDS[r.line.kind].half:99;
  const wood=step01(-.05,.3,thicket(x,z)+(n1-.5)*.3)*(.35+.65*blendOf(l,c=>c.woods[0])), earth=get("dirt"), rocky=get("gravel");
  // A track has two ruts, a gravel road is open all the way, asphalt has a rough edge.
  const rut=step01(2.6,1.15,path+(n1-.5)*1.5)*(.42+.62*step01(.1,.75,path)+(n2-.5)*.55), open=step01(.9,-.5,wide+(n1-.5)*1.6)*(r?.line.kind==="main"?1:.72+.3*n2+.22*step01(.35,.05,Math.abs(Math.abs(wide+2.7)-1.15)));
  const worn=wide<9?open:rut, sand=step01(7,.5,water+(n1-.5)*4);
  const bald=step01(.62-.3*earth,.8-.25*earth,n1*.62+n3*.42)*(.5+.5*earth);
  soil.dirt=clamp01(Math.max(worn,site*.75,bald,sand*.9,bareSpot(x,z,get("dry"),n2)*tended));
  soil.gravel=clamp01(Math.max(site*.8*step01(.25,.6,n2+site*.2),rocky*step01(.62-.35*rocky,.85-.2*rocky,n1*.8+n2*.25),wide<9?open*(r.line.kind==="main"?.95:.35+.5*n2):step01(2.4,1,path)*step01(.62,.85,n2)*.6,sand*step01(.45,.75,n2+.15)));
  soil.litter=clamp01((wood*step01(.3,.6,n1*.6+n2*.4)*1.1*get("litter")+.25*get("litter")*n1)*tended-worn-sand);
  soil.tone=clamp01((n3*.62+n1*.26+n2*.16-.02)*.72+.34*get("dry"));
  soil.wet=step01(16,1.5,water);
  const field=site<.1 && wide>7 && path>3 && water>8?parcelAt(x,z,l):null;
  soil.crop="";
  if(field && field.edge>1.6 && field.kind!=="pasture") {
    soil.crop=field.kind; soil.row=field.row;
    const furrow=.5+.5*Math.sin(field.row*(field.kind==="plowed"?5.2:7));
    soil.litter=0;
    if(field.kind==="plowed") { soil.dirt=.72+.28*furrow; soil.gravel=0; soil.tone=.15+.35*furrow; }
    else { soil.dirt=clamp01(.34+.3*furrow+(n2-.5)*.3); soil.gravel=0; soil.tone=1; }
  }
  return soil;
}

function groundMaterial(level) {
  return patch(new THREE.MeshLambertMaterial(),"ground"+level,shader=>{
    shader.fragmentShader=shader.fragmentShader.replace("#include <common>",`#include <common>
      uniform sampler2DArray groundMap; uniform sampler2D groundMask; uniform float building,wet; uniform vec3 aimCell;
      float groundHeight,pool; varying vec3 vLand;`)
    .replace("#include <color_fragment>",`
      vec2 g=vWorld.xz;
      vec4 mask=texture2D(groundMask,g/${MASK_METRES.toFixed(1)});
      vec4 grass=texture(groundMap,vec3(g/5.3,0.)), grassFar=texture(groundMap,vec3(g.yx/31.+.37,0.),3.2);
      grass.rgb*=1.9/(1.+dot(grass.rgb,vec3(4.6)));                      // pale blades must not shine
      grass.rgb*=vec3(.92,.89,.77)*mix(vec3(1.),grassFar.rgb/vec3(.0825,.0803,.0284),.7);
      vec4 dirt=texture(groundMap,vec3(g/4.6,1.)), gravel=texture(groundMap,vec3(g/3.4,2.)), litter=texture(groundMap,vec3(g/3.9,3.));
      dirt.rgb*=vec3(.69,.69,.69)*(.75+.5*texture(groundMap,vec3(g.yx/17.3,1.)).a); litter.rgb*=vec3(.78,.76,.74); gravel.rgb=mix(vec3(.083,.078,.066),gravel.rgb*.8,.5);      // small stones, seen as one ground
      // Lush in one place, dry in the next.
      grass.rgb*=mix(vec3(.74,.84,.72),vec3(1.26,1.15,.94),smoothstep(.2,.8,mask.a));
      if(vLand.g>.1) grass.rgb*=vLand;
      // The higher material wins at the border, so grass grows into the dirt instead of fading into it.
      float a=clamp((mask.b-.5+(litter.a-grass.a)*.7)*3.4+.5,0.,1.);
      vec4 mixed=mix(grass,litter,a*.92);
      a=clamp((mask.r-.5+(dirt.a-mixed.a)*.62)*3.2+.5,0.,1.);
      mixed=mix(mixed,dirt,a);
      a=clamp((mask.g-.55+(gravel.a-mixed.a)*.7)*3.+.5,0.,1.);
      mixed=mix(mixed,gravel,a);
      groundHeight=mixed.a;
      diffuseColor.rgb=mixed.rgb*(.8+.42*mask.a);
      // The ground never quite dries: mud in the low spots, and puddles on bare earth that grow when it rains.
      float soak=max(wet,.4), deepest=texture(groundMap,vec3(g/27.+.19,1.),2.5).a+texture(groundMap,vec3(g.yx/9.3+.61,1.),2.).a*.6;
      diffuseColor.rgb*=1.-soak*(.3+.18*smoothstep(.62,.35,groundHeight));
      pool=smoothstep(.0,.05,.150+.17*(soak-.4)-deepest-(groundHeight-.2)*.05)*smoothstep(.55,.8,max(mask.r,mask.g));
      diffuseColor.rgb*=1.-.58*pool;
      if(building>.01) {
        vec2 line=abs(fract((g+1.)*.5+.5)-.5)*2., wide=fwidth(g);
        vec2 on=1.-smoothstep(vec2(.012),vec2(.012)+wide*1.1,line);
        vec2 cell=abs(g-aimCell.xz);
        float shown=building*smoothstep(12.,5.,length(g-aimCell.xz));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.66,.34),max(on.x,on.y)*.5*shown);
        diffuseColor.rgb*=1.-.16*shown;
        if(max(cell.x,cell.y)<1.) diffuseColor.rgb+=vec3(.12,.085,.04)*building;
      }`);
    shader.vertexShader=shader.vertexShader.replace("#include <common>","#include <common>\nattribute vec3 land; varying vec3 vLand;").replace("#include <begin_vertex>","#include <begin_vertex>\nvLand=land;");
    // Puddles give back the color of the sky, more when you look along them.
    shader.fragmentShader=shader.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
      totalEmissiveRadiance+=mist.rgb*pool*(.10+.75*pow(1.-clamp(normalize(cameraPosition-vWorld).y,0.,1.),2.5));`);
    if(level!=="Low") shader.fragmentShader=shader.fragmentShader.replace("#include <normal_fragment_maps>",`
      vec2 rise=vec2(dFdx(groundHeight),dFdy(groundHeight))*${HIGH.has(level)?".026":".022"}*(1.-pool);
      vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
      vec3 rx=cross(sy,normal),ry=cross(normal,sx);
      float det=dot(sx,rx);
      normal=normalize(abs(det)*normal-sign(det)*(rise.x*rx+rise.y*ry));`);
  });
}

const slopeNormal=new THREE.Vector3();
function slope(x,z) {
  return slopeNormal.set(landHeight(x-.4,z)-landHeight(x+.4,z),.8,landHeight(x,z-.4)-landHeight(x,z+.4)).normalize();
}

// ---------- Drawing many of one thing at once ----------

const batches=new Map(), transform=new THREE.Object3D();
const NO_SHADOW=new Set(["doorArrow","streetEnd","creeper","gutterLeaves","wallWeed","edgeGreen","edgeDry","edgeMat","redBerries","mushrooms","rig","frameRig","rockWeeds","streetPapers","pathStone","kerbWeed","kerbGrass","cones","gardenBed","pumpkins","heath","bikeDown","cartDown","luggage","picketDown","tyres","contact","contactBox","lightPool","halo","flash","flame","warmth","bullet","litter","fallen","pebbles","brickbits","twig","grass","grassMid","grassLow","bloom","ivy","windowGlow","lampGlow","ripe","pitMouth","pitWalls","pitCover","pitRim"]);
function batchFor(kind,room=128) {
  let batch=batches.get(kind);
  if(!batch) {
    const base=kind.replace("~","");
    batch=new THREE.InstancedMesh(geometryOf(kind),materialOf(paintFor(base)),room);
    batch.paintName=paintFor(base);
    batch.castShadow=!NO_SHADOW.has(base);
    batch.receiveShadow=!["halo","flash","flame","warmth","lightPool","bullet","contact","contactBox","lampGlow"].includes(kind);
    batch.frustumCulled=false;
    batch.count=0;
    batch.heavy=!kind.endsWith("~") && batch.paintName==="paint" && cornersOf(batch.geometry)>2100 && longestSide(batch.geometry)<3.2;      // never a house: its windows would melt
    batch.renderOrder=kind==="pitMouth"?-1:kind.startsWith("contact")?1:kind==="warmth"||kind==="lightPool"?2:kind==="halo"||kind==="flash"||kind==="flame"?3:0;
    batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    batches.set(kind,batch);
    scene.add(batch);
  }
  return batch;
}
// Things with very many corners have a light shape for when they stand further away.
let leanMade=-1;
const leanFrom={Low:5,Medium:9,High:16,Ultra:30};
function addMatrix(kind,matrix) {
  let batch=batchFor(kind);
  if (batch.heavy) {
    const e=matrix.elements, far=leanFrom[look.level];
    if ((e[12]-shared.hero.value.x)**2+(e[14]-shared.hero.value.z)**2>far*far) {
      const light=batches.get(kind+"~");
      if (light) batch=light;
      else if (leanMade!==shared.clock.value) { leanMade=shared.clock.value; batch=batchFor(kind+"~"); }      // one new shape in a picture, the others wait
    }
  }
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
  if(onScreen(flatX(x),y,z)) setDown(kind,x,y,z,yaw,scale,tilt,roll,tall);
}
function setDown(kind,x,y,z,yaw,scale=1,tilt=0,roll=0,tall=1) {       // the same for something big, that looked for itself whether you see it
  transform.position.set(flatX(x),y,z);
  transform.rotation.set(tilt,yaw,roll,"YXZ");
  transform.scale.set(scale,scale*tall,scale);
  transform.updateMatrix();
  addMatrix(kind,transform.matrix);
}
// A soft dark spot where something touches the ground. It leans with the hill.
const lean=new THREE.Quaternion(), turnAbout=new THREE.Quaternion();
function flatMatrix(x,z,yaw,wide,deep,lift=.035) {
  transform.position.set(flatX(x),elevation(x,z)+lift,z);
  lean.setFromUnitVectors(UP,siteInside(x,z)||isUnder(x)?UP:slope(flatX(x),z));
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
  grass:{many:7.5,grow:(s,n)=>s.crop==="plowed"?.02:s.crop?.22:(1.08-s.dirt*1.3-s.gravel*.6)*(1-s.litter*.62)*(.05+1.15*step01(.36,.6,n)),size:[.72,.75]},
  wheat:{many:4.2,grow:s=>s.crop==="wheat"?step01(-.75,-.1,Math.sin(s.row*7)):0,size:[.8,.45]},
  bloom:{many:.34,grow:(s,n,m)=>s.crop?0:(1-s.dirt*1.4)*(1-s.litter*.5)*step01(.58,.8,m),size:[.6,.8]},
  reeds:{many:.5,grow:(s,n,m)=>Math.max((1-s.dirt*1.5)*step01(.6,.74,m)*.68,s.wet*step01(.35,.55,n)*1.3),size:[.55,.6]},
  weed:{many:.2,grow:(s,n,m)=>(1-s.dirt)*step01(.42,.6,n),size:[.5,.5]},
  fern:{many:.2,grow:s=>s.litter*(1-s.dirt),size:[.7,.6]},
  bush:{many:.026,grow:(s,n)=>(1-s.dirt*2)*step01(.4,.55,n),size:[.75,.7]},
  bushDry:{many:.018,grow:(s,n,m)=>(1-s.dirt*1.6)*step01(.4,.6,m),size:[.8,.7]},
  litter:{many:.09,grow:s=>s.litter*1.2,size:[.8,1],flat:true},
  pebbles:{many:.1,grow:s=>s.dirt*.55+s.gravel*.7,size:[.7,.9]},
  twig:{many:.036,grow:s=>.25+s.litter,size:[.6,.6]},
  sapling:{many:.016,grow:(s,n)=>s.litter*(1-s.dirt*2)*step01(.3,.6,n),size:[.6,.9]},
  bramble:{many:.03,grow:(s,n,m)=>(.25+s.litter)*(1-s.dirt*2)*step01(.45,.62,m),size:[.7,.7]},
  heath:{many:.09,grow:(s,n,m)=>(1-s.dirt*1.4)*(1-s.litter*.7)*step01(.56,.7,n),size:[.6,.5]},
  stump:{many:.006,grow:s=>(.2+s.litter)*(1-s.dirt*2),size:[.8,.5]},
  log:{many:.0045,grow:s=>s.litter*(1-s.dirt*2),size:[.8,.35]},
  brickbits:{many:.05,grow:(s,n,m,near)=>near,size:[.8,.6]},
  tyre:{many:.012,grow:(s,n,m,near)=>near*(1-s.gravel*.3),size:[.8,.2]},
};
const BUSHY=new Set(["bush","bushDry","bramble","heath","sapling","log","stump","fern"]);      // wide enough to reach into the next square
const coverKinds=new Set(Object.keys(COVER)), CELL=16, coverCells=new Map();
const ripeTint=new THREE.Color(), dryTint=new THREE.Color(0x756d4c), greenTint=new THREE.Color(0x5d6442), darkTint=new THREE.Color(0x454d33);
// A patch of sixteen by sixteen metres takes a while to grow, so it grows kind by kind: a little in each frame
// while you are still on your way, and all at once only when you are already there.
function coverCell(a,b) {
  const key=a+","+b, ready=coverCells.get(key);
  if(ready) return ready;
  const grower=coverGrowers.get(key)||growCover(a,b);
  let step=grower.next();
  while(!step.done) step=grower.next();
  coverGrowers.delete(key);
  coverCells.set(key,step.value);
  return step.value;
}
const coverGrowers=new Map();
// Plants of one kind, sorted into blocks of four by four metres, so whole blocks can be copied at once.
// starts says where each of the sixteen blocks begins.
function inBlocks(matrices,colors,left,top) {
  const n=matrices.length/16, block=new Uint8Array(n), starts=new Uint32Array(17), sorted=new Float32Array(n*16), paint=new Float32Array(n*3);
  for(let i=0;i<n;i++) { block[i]=Math.min(3,Math.floor((matrices[i*16+12]-left)/4))+4*Math.min(3,Math.floor((matrices[i*16+14]-top)/4)); starts[block[i]+1]++; }
  for(let k=0;k<16;k++) starts[k+1]+=starts[k];
  const next=starts.slice();
  for(let i=0;i<n;i++) {
    const at=next[block[i]]++;
    for(let k=0;k<16;k++) sorted[at*16+k]=matrices[i*16+k];
    for(let k=0;k<3;k++) paint[at*3+k]=colors[i*3+k];
  }
  return {matrices:sorted,colors:paint,starts};
}
function growAhead(hero) {
  const reach=look.cover+2.5+CELL*.75, from=v=>Math.floor((v-reach)/CELL), to=v=>Math.floor((v+reach)/CELL);
  for(let a=from(hero.x);a<=to(hero.x);a++) for(let b=from(hero.z);b<=to(hero.z);b++) {
    const key=a+","+b;
    if(coverCells.has(key)) continue;
    if(!coverGrowers.has(key)) coverGrowers.set(key,growCover(a,b));
    let step=coverGrowers.get(key).next();
    if(!step.done) step=coverGrowers.get(key).next();
    if(step.done) { coverGrowers.delete(key); coverCells.set(key,step.value); }
    return;
  }
}
// Plants far behind you are forgotten. They grow back the same way when you return.
function forgetPlants(at) {
  for(const list of [coverCells,coverGrowers]) for(const key of list.keys()) { const [a,b]=key.split(","); if(Math.hypot((+a+.5)*CELL-at.x,(+b+.5)*CELL-at.z)>look.cover+110) list.delete(key); }
}
// The green of each country, and the colors of its flowers.
const HEART_GRASS=[.95,1.01,.88], landTint=[1,1,1];
function tintAt(x,z) {
  let dry=.5;
  if(inHeart(x,z)) for(let i=0;i<3;i++) landTint[i]=HEART_GRASS[i];
  else {
    const l=countryAt(x,z), t=.5+.5*l.deep;
    for(let i=0;i<3;i++) landTint[i]=l.here.grass[i]*t+l.next.grass[i]*(1-t);
    dry=blendOf(l,c=>c.soil.dry);
  }
  // It is late in the year: whole patches have gone brown, and even the green ones are dull.
  const dead=deadGrass(x,z,dry);
  for(let i=0;i<3;i++) landTint[i]*=LATE[i]+(WITHERED[i]-LATE[i])*dead;
  return landTint;
}
const LATE=[1.02,.90,.92], WITHERED=[1.33,1.0,1.03];
function deadGrass(x,z,dry) {
  const n=worldNoise(x/41+9,z/41+3)*.46+worldNoise(z/15+30,x/15)*.32+worldNoise(x/5.5,z/5.5+40)*.22;
  return step01(.66-.26*dry,.84-.26*dry,n);
}
function grassTint(x,z,color) { const t=tintAt(x,z); color.r*=t[0]; color.g*=t[1]; color.b*=t[2]; }
const HEART_FLOWERS=[["#b9b39c",.4],["#a88f3c",.5]], flowerHues={};
// Flowers of one color stand together.
function flowerTint(x,z,shade,color) {
  const list=inHeart(x,z)?HEART_FLOWERS:countryAt(x,z).here.flowers, sum=list.reduce((n,f)=>n+f[1],0);
  let left=clamp01(worldNoise(x*.11+70,z*.11+15)*1.6-.3)*sum*.999, pick=list[0][0];
  for(const [hue,many] of list) { pick=hue; if((left-=many)<0) break; }
  color.copy(flowerHues[pick]||=new THREE.Color(pick)).multiplyScalar(.62+.3*shade);
}
function* growCover(a,b) {
  const cell={}, r=landscapeSeed(1+Math.floor(hash(a*31+7,b*17+3)*2147483000));
  for(const [kind,{many,grow,size,flat}] of Object.entries(COVER)) {
    const tries=Math.floor(many*CELL*CELL*(many<.1?1:1.25)+r()), matrices=[],colors=[];
    for(let i=0;i<tries;i++) {
      if(i%220===219) yield;
      const x=(a+r())*CELL,z=(b+r())*CELL,luck=r(),turn=r()*6.283,grown=size[0]+size[1]*r(),shade=r();
      if(Math.max(Math.abs(x),Math.abs(z))>SETTINGS.gridHalf*2+9) continue;
      if(beside(x,z+2,3.25,5.3)<0 || (Math.abs(x)<1.5 && z>2.5 && z<5)) continue;
      let near=0,inside=false;
      for(const {2:sx,3:sz,house} of sitesNear(x,z)) { const d=beside(x-sx,z-sz,house?house.wide+.3:4.2,house?house.deep+.3:3.3); if(d<0?!house||nearFloor(house,x,z):false) inside=true; else if(d<5) near=Math.max(near,1-Math.max(0,d)/5); }
      if(inside || onAsphalt(x,z,.5) || shore(x,z)<.5) continue;
      const town=placeAt(x,z); if(town && (PLACES[town].ground||"town")==="town") near=Math.max(near,.5);
      if(town && PLACES[town].camp && BUSHY.has(kind) && outside(PLACES[town],x,z)<-1) continue;      // they cleared it
      if(!flat && depositNear(x,z,DEPOSIT_BARE[depositNear(x,z,5)?.kind]||0)) continue;
      if(!flat && PLACES[town]?.kept?.some(([kx,kz,w,d])=>Math.abs(x-kx)<w && Math.abs(z-kz)<d)) continue;          // concrete that is still whole
      const s=groundAt(x,z);
      if(grow(s,worldNoise(x*.42+3,z*.42),worldNoise(x*.17+60,z*.17+20),near)<luck) continue;
      if(flat) flatMatrix(x,z,turn,grown,grown,.03);
      else {
        transform.position.set(x,landHeight(x,z),z);
        transform.rotation.set(0,turn,0);
        transform.scale.setScalar(grown*(kind==="grass"?.8+.5*s.tone:1));
        transform.updateMatrix();
      }
      matrices.push(...transform.matrix.elements);
      if(kind==="grass") { ripeTint.copy(darkTint).lerp(greenTint,.25+.75*shade).lerp(dryTint,clamp01(s.tone*1.25-.2+shade*.34)); grassTint(x,z,ripeTint); }
      else if(kind==="wheat") ripeTint.setRGB(.50,.37,.17).multiplyScalar(.78+.4*shade);
      else if(kind==="bloom") flowerTint(x,z,shade,ripeTint);
      else if(flat) ripeTint.setHex(0x86643f).lerp(dryTint,shade*.7);
      else ripeTint.setScalar((.78+.42*shade)*(kind==="pebbles"?.68:1));
      colors.push(ripeTint.r,ripeTint.g,ripeTint.b);
    }
    cell[kind]=inBlocks(matrices,colors,a*CELL,b*CELL);
  }
  return cell;
}
const changedNear=at=>new Set(sitesAround(at.x,at.z,60).flatMap(s=>s.house||[]).concat(homeHouse()?[homeHouse()]:[]));
const cover={x:1e9,z:0,game:null,built:-1};
function updateCover(hero) {
  const built=game.builds, moved=Math.hypot(hero.x-cover.x,hero.z-cover.z);
  if(!isUnder(game.hero.x)) growAhead(hero);
  if(moved<2.5 && cover.game===game && cover.built===built && cover.meet===game.meet && Math.abs(cover.yaw-lens.yaw)<.5 && !cover.dirty) return;
  Object.assign(cover,{x:hero.x,z:hero.z,game,built,meet:game.meet,yaw:lens.yaw,dirty:false});
  const radius=look.cover, reach=radius+2.5, cx=hero.x-lens.toEyeX*2, cz=hero.z-lens.toEyeZ*2;
  shared.coverCentre.value.set(cx,cz);
  shared.coverRadius.value=radius;
  const covered=new Set();                                       // nothing grows through a floor or a wall
  for(const p of game.pieces.values()) for(const [a,b] of SETTINGS.pieces[p.kind].size?cellsOf(p.kind,p.cx,p.cz,p.rotation):[[p.cx,p.cz]]) covered.add(a*4096+b);
  for(const h of changedNear(hero)) if(h.plan.changed) for(const [i,j,c] of h.plan.floors[-h.plan.low].squares) if(c===NEW_ROOM) covered.add((h.ox/2+i)*4096+h.oz/2+j);
  for(const p of game.layers.values()) if(p.kind!=="roof") covered.add(p.cx*4096+p.cz);
  const old=game.meet?.kind==="camp" && game.meet;           // and not where people slept until lately
  if(old) for(let a=toCell(old.x-5);a<=toCell(old.x+5);a++) for(let b=toCell(old.z-5);b<=toCell(old.z+5);b++) if(Math.hypot(a*2-old.x,b*2-old.z)<5+hash(a,b)) covered.add(a*4096+b);
  const coveredBlocks=new Set();
  for(const key of covered) { const b=(key%4096+6144)%4096-2048, a=Math.round((key-b)/4096); for(const x of [a*2-1.8,a*2+1.8]) for(const z of [b*2-1.8,b*2+1.8]) coveredBlocks.add(Math.floor(x/4)*4096+Math.floor(z/4)); }
  for(const kind of coverKinds) {
    const share=kind==="grass"||kind==="wheat"?look.grass:look.plants, shape=kind!=="grass"?kind:look.level==="Low"?"grassLow":look.level==="Medium"?"grassMid":kind;
    const batch=batchFor(kind,kind==="grass"?look.grassRoom:kind==="wheat"?look.grassRoom*.6|0:700);
    if(batch.shape!==shape) { batch.shape=shape; batch.geometry=geometryOf(shape); }
    if(!batch.instanceColor) batch.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(batch.instanceMatrix.count*3),3);
    let count=0;
    const room=batch.instanceMatrix.count,to=batch.instanceMatrix.array,paint=batch.instanceColor.array;
    for(let a=Math.floor((cx-reach)/CELL);a<=Math.floor((cx+reach)/CELL);a++) for(let b=Math.floor((cz-reach)/CELL);b<=Math.floor((cz+reach)/CELL);b++) {
      const {matrices,colors,starts}=coverCell(a,b)[kind];
      for(let k=0;k<16;k++) {
        const left=a*4+k%4, top=b*4+(k>>2), from=starts[k], n=Math.min(room-count,Math.floor((starts[k+1]-from)*share+(share<1?hash(left,top):0)));
        if(n<=0 || (left*4+2-cx)**2+(top*4+2-cz)**2>(reach+1.5)**2) continue;
        if(!coveredBlocks.has(left*4096+top)) {
          to.set(matrices.subarray(from*16,(from+n)*16),count*16);
          paint.set(colors.subarray(from*3,(from+n)*3),count*3);
          count+=n;
          continue;
        }
        for(let i=from;i<from+n;i++) {
          const x=matrices[i*16+12], z=matrices[i*16+14], on=(a,b)=>covered.has(toCell(x+a)*4096+toCell(z+b));
          if(on(0,0) || BUSHY.has(kind) && (on(.8,0) || on(-.8,0) || on(0,.8) || on(0,-.8))) continue;
          for(let q=0;q<16;q++) to[count*16+q]=matrices[i*16+q];
          for(let q=0;q<3;q++) paint[count*3+q]=colors[i*3+q];
          count++;
        }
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
    kind=!inHeart(x,z)?wildTree(x,z,luck):pine?(luck<.3?"fir":luck<.55?"fir2":luck<.74?"fir3":luck<.82?"firOld":luck<.88?"birch":luck<.94?"oak":luck<.97?"deadTree":"deadTree2"):
      (luck<.17?"oak":luck<.32?"oak2":luck<.44?"birch":luck<.55?"gold":luck<.64?"fir":luck<.74?"fir3":luck<.82?"firOld":luck<.91?"deadTree":"deadTree2");
    scale=.8+.42*size; wide=kind.startsWith("fir")?2.1:2.3;
  } else if(kind==="rock") { kind=["rock","rock2","shale"][Math.floor(luck*3)]; wide=1.75; }
  else if(kind==="herbs") { scale=.85+.3*size; wide=.8; }
  else if(kind==="berries") { scale=.82+.2*size; wide=1.25; }
  else if(kind==="mushrooms"||kind==="stones") { scale=.95+.25*size; wide=.7; }
  else if(kind==="ore") wide=1.6;
  else if(kind==="crate"||kind==="cache") { scale=item.turn===undefined?1:.62; wide=1.35; }
  else if(kind in SETTINGS.yields && !["ore","debris","salvage"].includes(kind)) { scale=1; wide=kind==="wreck"?2.3:1.2; }
  const y=elevation(x,z), yaw=item.turn!==undefined?item.turn:["crate","cache","cupboard","medbox","footlocker","hay"].includes(item.kind)?turn*.08:item.kind==="wreck"?1.57+turn*.08:turn;
  spot={kind,scale,yaw,y,shadow:flatMatrix(x,z,0,wide*scale,wide*scale).clone(),litter:flatMatrix(x,z,turn,wide*scale*.95,wide*scale*.95,.05).clone()};
  transform.position.set(flatX(x),y,z);
  transform.rotation.set(0,yaw,0);
  transform.scale.setScalar(scale);
  transform.updateMatrix();
  spot.matrix=transform.matrix.clone();
  placements.set(item,spot);
  return spot;
}
// Which tree grows here: by the country's own list, by the water always something that likes it wet.
function wildTree(x,z,luck) {
  const l=countryAt(x,z), {trees}=hash(x+3,z-9)<.5+.5*l.deep?l.here:l.next;
  if(shore(x,z)<12 && luck<.5) return luck<.3?"birch":"gold";
  let left=luck*trees.reduce((n,t)=>n+t[1],0);
  for(const [kind,many] of trees) if((left-=many)<0) return kind;
  return trees[0][0];
}
let drawStep=0, tidyTurn=0;
function scatter(hero,dt=0) {
  drawStep=dt;
  for(const [kind,batch] of batches) if(!coverKinds.has(kind)) batch.count=0;
  const below=levelOf(game.hero.x)<0;
  updateCover(hero);
  for(const kind of coverKinds) { const batch=batches.get(kind); if(batch) batch.visible=!below && batch.count>0; }
  if(!below) { roadside(hero); drawBridges(hero,options.distance); }
  const far=options.distance, back=(far>30?20:16)*Math.max(1,options.zoom), size=BLOCK*2;
  for(const [key,list] of land.blocks) {
    const [a,b]=key.split(",");
    if(Math.max(Math.abs(flatX((+a+.5)*size)-hero.x),Math.abs((+b+.5)*size-hero.z))<far+size/2) scatterBlock(list,hero,far,back);
  }
  scatterRuins(hero,far);
  drawOvergrowth(hero,far);
}
function scatterBlock(list,hero,far,back) {
  const below=levelOf(game.hero.x)<0;
  for(const item of list) {
    const x=flatX(item.x),z=item.z,dx=x-hero.x,dz=z-hero.z,d=dx*dx+dz*dz;
    if(d>far*far || towardEye(dx,dz)>back) continue;
    const spot=placementOf(item);
    if(spot.site===undefined) spot.site=siteInside(item.x,z);
    if((spot.site||levelOf(item.x)||below) && !inView(item.x,z)) continue;
    if(item.returnDay) {
      if(topPiece(item.cx,item.cz)) continue;
      if(spot.site && STANDS.has(item.kind)) { addMatrix(spot.kind,spot.matrix); if(MODELS["open_"+spot.kind]) addMatrix("open_"+spot.kind,spot.matrix); }      // empty now
      else if(item.kind==="berries") addMatrix("berries",spot.matrix);           // the bush stays, the berries grow back
      else if(item.kind==="tree") instance("stump",x,spot.y,z,spot.yaw);
      else if(item.kind==="rock"||item.kind==="ore") instance("rubble",x,spot.y,z,spot.yaw);
      continue;
    }
    const tree=item.kind==="tree", away=d>look.farTrees**2;
    const kind=tree&&away&&!spot.kind.startsWith("dead")?(spot.kind.startsWith("fir")?"firFar":"oakFar"):spot.kind;
    if(item===game.target && game.swing) instance(kind,x,spot.y,z,spot.yaw,spot.scale,0,Math.sin(game.swing*21)*(tree?.05:.09));
    else addMatrix(kind,spot.matrix);
    if(kind==="berries") addMatrix("redBerries",spot.matrix);
    if((item.kind==="rock"||item.kind==="ore") && d<look.cover*look.cover && look.level!=="Low") addMatrix("rockWeeds",spot.matrix);
    if(d<30) glintOver(item,spot,x,z,d);
    if(d<34*34) addMatrix("contact",spot.shadow);
    if(tree && d<look.cover*look.cover && !spot.kind.startsWith("fir")) addMatrix("fallen",spot.litter);
  }
}
function scatterRuins(hero,far) {
  const below=levelOf(game.hero.x)<0, back=16*Math.max(1,options.zoom);      // what is far behind the camera needs no drawing
  prepareHouses(hero);
  if(++tidyTurn%150===0) { forgetPlants(hero); forgetHouses(hero); }
  for(const site of sitesAround(hero.x,hero.z,far)) {
    const {1:kind,2:sx,3:sz,house}=site, y=landHeight(sx,sz);
    if(below && siteInside(game.hero.x,game.hero.z)!==house || towardEye(sx-hero.x,sz-hero.z)>back+(site.pad||5)) continue;
    if(house) drawHouse(house,game.hero,drawStep); else instance(kind,sx,y,sz,0);
    if(kind==="camp" || below) continue;
    transform.position.set(sx,y+.05,sz); transform.rotation.set(0,0,0); transform.scale.set(house?house.wide*1.32:5.6,1,house?house.deep*1.36:4.6); transform.updateMatrix();
    addMatrix("contactBox",transform.matrix);
    if(house) { if(siteInside(game.hero.x,game.hero.z)!==house) houseIvy(house,y); continue; }
    for(let i=0;i<3;i++) instance("ivy",sx+[-3.2,3.9+.17,-4.05][i],y+[3.45,2.5,2.6][i],sz+[-2.72,-1.6,-1.2][i],[0,1.57,-1.57][i],[.8,.75,.9][i]);
  }
  for(const d of game.drops) {
    if((levelOf(d.x) || below || siteInside(d.x,d.z)) && !inView(d.x,d.z)) continue;
    const only=d.slots.length===1 && MODELS["hold_"+d.slots[0].key], hunted=d.slots.some(s=>s.key==="meat"), [tx,tz]=SETTINGS.table;
    if(d.x===tx && d.z===tz) instance("hold_"+d.slots[0].key,d.x+.05,1.09,d.z-.42,1.5,1,0,1.57);
    else if(only) instance("hold_"+d.slots[0].key,d.x,elevation(d.x,d.z)+(homeInterior(d.x,d.z)?.32:.08),d.z-.3,2.2,1,0,1.53);
    else {
      instance(d.flight?"flightLoad":d.bag?"lootBag":hunted?"bundle":"crate",d.x,elevation(d.x,d.z)+(homeInterior(d.x,d.z)?.31:.04),d.z,d.bag?d.x*7%6:.4,d.flight?1:d.bag?1.15:hunted?1.2:.42);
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
  const elevation=landHeight, points=[],tall=5.55,thin=.018;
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
