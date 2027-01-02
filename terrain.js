// The ground around you, made while you walk: hills, what they are covered with, asphalt, water and bridges.
// The land is cut into tiles of 32 metres. Only those you could see are there. New ones are made one step at a
// time before they come into view, and the ones you leave behind are dropped.

const TILE=32, TILE_CUTS=30, terrain=new Map(), tileKey=(a,b)=>a+","+b;
let tileJob=null;                        // the tile being made right now

// ---------- One tile ----------

const WHITE_EDGE=[9,9,9,9], STONY=4;
// The picture of what covers it, a strip at a time.
function* maskTile(a,b) {
  const mask=shared.groundMask.value, data=mask.image.data, dots=TILE*MASK_DOTS/MASK_METRES, wrap=v=>((v%MASK_DOTS)+MASK_DOTS)%MASK_DOTS, step=MASK_METRES/MASK_DOTS;
  for(let j=0;j<dots;j++) {
    const row=wrap(b*dots+j), left=wrap(a*dots);
    for(let i=0;i<dots;i++) {
      const s=groundAt(a*TILE+(i+.5)*step,b*TILE+(j+.5)*step), k=(row*MASK_DOTS+left+i)*4;
      data[k]=s.dirt*255; data[k+1]=s.gravel*255; data[k+2]=s.litter*255; data[k+3]=s.tone*255;
    }
    if(j%12===11) yield;
  }
  if(!mask.needsFull) for(let j=0;j<dots;j++) mask.addUpdateRange((wrap(b*dots+j)*MASK_DOTS+wrap(a*dots))*4,dots*4);
  mask.needsUpdate=true;
}
function* makeTile(a,b) {
  yield* maskTile(a,b);
  // Then the hills. One row more on every side, so the slopes meet the next tile's.
  const n=TILE_CUTS+1, wide=n+2, cut=TILE/TILE_CUTS, high=new Float32Array(wide*wide);
  for(let j=0;j<wide;j++) { for(let i=0;i<wide;i++) high[j*wide+i]=landHeight(a*TILE+(i-1)*cut,b*TILE+(j-1)*cut); if(j%8===7) yield; }
  const at=(i,j)=>high[(j+1)*wide+i+1], position=new Float32Array(n*n*3), normal=new Float32Array(n*n*3);
  for(let j=0;j<n;j++) for(let i=0;i<n;i++) {
    const k=(j*n+i)*3; position[k]=a*TILE+i*cut; position[k+1]=at(i,j); position[k+2]=b*TILE+j*cut;
    slopeNormal.set(at(i-1,j)-at(i+1,j),cut*2,at(i,j-1)-at(i,j+1)).normalize(); normal[k]=slopeNormal.x; normal[k+1]=slopeNormal.y; normal[k+2]=slopeNormal.z;
  }
  const land=new Float32Array(n*n*3);
  for(let j=0;j<n;j++) { for(let i=0;i<n;i++) land.set(tintAt(a*TILE+i*cut,b*TILE+j*cut),(j*n+i)*3); if(j%16===15) yield; }
  const ground=sheetOf(position,normal,gridIndex(n),"ground");
  ground.geometry.setAttribute("land",new THREE.BufferAttribute(land,3));
  ground.receiveShadow=true;
  const tile={a,b,ground,parts:[ground]};
  const asphalt=asphaltOf(a,b); if(asphalt) tile.parts.push(asphalt);
  const water=waterOf(a,b,at,cut); if(water) tile.parts.push(water);
  return tile;
}
const grids={};
function gridIndex(n) {
  if(grids[n]) return grids[n];
  const list=[];
  for(let j=0;j<n-1;j++) for(let i=0;i<n-1;i++) { const k=j*n+i; list.push(k,k+n,k+1,k+1,k+n,k+n+1); }
  return grids[n]=new THREE.BufferAttribute(new Uint16Array(list),1);
}
function sheetOf(position,normal,index,paint) {
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.BufferAttribute(position,3)); g.setAttribute("normal",new THREE.BufferAttribute(normal,3));
  if(index) g.setIndex(index);
  g.computeBoundingSphere();
  const mesh=new THREE.Mesh(g,materialOf(paint));
  mesh.paintName=paint;
  return mesh;
}

// ---------- What is around you ----------

// at: the spot you see. In a cellar the land is not drawn, but it stays ready.
function updateTerrain(at,below) {
  const sight=options.distance*.9+10, ahead=Math.min(MASK_METRES/2-TILE-2,sight+22);
  let next=null, least=Infinity;
  const gapTo=(a,b)=>Math.hypot(Math.max(0,Math.abs((a+.5)*TILE-at.x)-TILE/2),Math.max(0,Math.abs((b+.5)*TILE-at.z)-TILE/2));
  for(const [key,tile] of terrain) {
    if(gapTo(tile.a,tile.b)>ahead+TILE*.6) { dropTile(tile); terrain.delete(key); continue; }
    for(const part of tile.parts) part.visible=!below;
  }
  if(tileJob && gapTo(tileJob.a,tileJob.b)>ahead) tileJob=null;
  const close=[];
  for(let a=Math.floor((at.x-ahead)/TILE);a<=Math.floor((at.x+ahead)/TILE);a++) for(let b=Math.floor((at.z-ahead)/TILE);b<=Math.floor((at.z+ahead)/TILE);b++) {
    if(terrain.has(tileKey(a,b))) continue;
    const far=gapTo(a,b);
    if(far>ahead) continue;
    if(far<sight) close.push([far,a,b]);
    if(far<least) { least=far; next=[a,b]; }
  }
  if(below) return;
  const finish=job=>{ let s=job.steps.next(); while(!s.done) s=job.steps.next(); addTile(s.value); };
  // Nothing there yet, after a jump or at the start: everything you can see at once.
  if(close.length>3) {
    shared.groundMask.value.needsFull=true;
    if(tileJob) { finish(tileJob); tileJob=null; }
    for(const [,a,b] of close.sort((p,q)=>p[0]-q[0])) if(!terrain.has(tileKey(a,b))) finish({steps:makeTile(a,b)});
    const mask=shared.groundMask.value; mask.clearUpdateRanges(); mask.needsUpdate=true;
    return;
  }
  if(!next && !tileJob) return;
  tileJob||={a:next[0],b:next[1],steps:makeTile(...next)};
  // The closer it gets, the more of it is done in this frame.
  for(let k=least<sight?6:1;k>0 && tileJob;k--) { const s=tileJob.steps.next(); if(s.done) { addTile(s.value); tileJob=null; } }
}
function addTile(tile) { terrain.set(tileKey(tile.a,tile.b),tile); for(const part of tile.parts) scene.add(part); }
function dropTile(tile) { for(const part of tile.parts) { scene.remove(part); part.geometry.dispose(); } }
function forgetTerrain() { for(const tile of terrain.values()) dropTile(tile); terrain.clear(); tileJob=null; }

// ---------- Asphalt ----------

// The main roads, sorted by tile: each has its own short pieces with a faded line, edges and cracks.
const asphaltBy=new Map();
for(const line of ROADS) if(line.kind==="main") line.path.forEach((spot,k)=>{
  if(k===line.path.length-1) return;
  const next=line.path[k+1], key=tileKey(Math.floor((spot[0]+next[0])/2/TILE),Math.floor((spot[1]+next[1])/2/TILE));
  if(!asphaltBy.has(key)) asphaltBy.set(key,[]); asphaltBy.get(key).push([line,k]);
});
// Half as wide as the black part. A street in a town is made of its own pieces, see streets.js.
const ASPHALT=3.5;
const sideOf=(line,k)=>{ const p=line.path, a=p[Math.max(0,k-1)], b=p[Math.min(p.length-1,k+1)], dx=b[0]-a[0], dz=b[1]-a[1], l=Math.hypot(dx,dz)||1; return [-dz/l,dx/l]; };
const inStreet=(x,z)=>placesNear(x,z).some(key=>PLACES[key].streets?.some(([a,b,w,d])=>Math.abs(x-a)<w && Math.abs(z-b)<d));
function asphaltOf(a,b) {
  const list=asphaltBy.get(tileKey(a,b));
  if(!list) return null;
  const pos=[], nor=[], col=[], surf=[], edge=[];
  const corner=(x,z,lift,c)=>{ const n=slope(x,z); pos.push(x,landHeight(x,z)+lift,z); nor.push(n.x,n.y,n.z); col.push(c[0],c[1],c[2]); surf.push(x/2.4,z/2.4,STONY); edge.push(...WHITE_EDGE); };
  const quad=(p,q,r,s,lift,c)=>{ for(const [x,z] of [p,q,r,r,q,s]) corner(x,z,lift,c); };
  // Color runs from one long side to the other, so that dirt lies along the edge of the road and not in a stripe.
  const fade=(p,q,r,s,lift,c,e)=>{ corner(...p,lift,c); corner(...q,lift,e); corner(...r,lift,c); corner(...r,lift,c); corner(...q,lift,e); corner(...s,lift,e); };
  for(const [line,k] of list) {
    const p=line.path[k], q=line.path[k+1];
    if(inStreet(p[0],p[1]) && inStreet(q[0],q[1])) continue;      // the town's own street lies there
    const sp=sideOf(line,k), sq=sideOf(line,k+1), cuts=3, across=4;
    const spot=(t,u)=>{ const x=p[0]+(q[0]-p[0])*t, z=p[1]+(q[1]-p[1])*t, sx=sp[0]+(sq[0]-sp[0])*t, sz=sp[1]+(sq[1]-sp[1])*t; return [x+sx*u,z+sz*u]; };
    for(let i=0;i<cuts;i++) for(let j=0;j<across;j++) {
      const t=i/cuts, t2=(i+1)/cuts, ragged=(tt,side)=>side*(ASPHALT-.08+.5*(hash(k*cuts+Math.round(tt*cuts),side+7)-.5)), u=j?j/across*2*ASPHALT-ASPHALT:0, u2=j===across-1?0:(j+1)/across*2*ASPHALT-ASPHALT;
      const A=j?u:ragged(t,-1), B=j===across-1?ragged(t,1):u2, C=j?u:ragged(t2,-1), D=j===across-1?ragged(t2,1):u2, dull=.056+.008*hash(k>>2,9), mid=[dull,dull*.98,dull*.91], rim=[.060,.050,.036];
      fade(spot(t,A),spot(t,B),spot(t2,C),spot(t2,D),.06,j?mid:rim,j===across-1?rim:mid);
    }
    const paint=.16+.06*hash(k,3), white=[paint,paint*.97,paint*.82];
    if(k%3===1 && hash(k,11)>.15) quad(spot(.0,-.07),spot(.0,.07),spot(.9,-.07),spot(.9,.07),.072,white);
    for(const s of [-1,1]) if(hash(k,s+20)>.25) quad(spot(0,s*(ASPHALT-.38)-.05),spot(0,s*(ASPHALT-.38)+.05),spot(1,s*(ASPHALT-.38)-.05),spot(1,s*(ASPHALT-.38)+.05),.072,white.map(v=>v*.8));
    const dark=[.022,.022,.02];
    for(let c=0;c<2;c++) {                // cracks wander across, and old patches of tar
      let t=hash(k,c+30), u=(hash(k,c+31)*2-1)*ASPHALT*.8, turn=hash(k,c+32)*6.28;
      for(let m=0;m<4;m++) { const t2=clamp01(t+Math.sin(turn)*.24), u2=Math.max(-3.2,Math.min(3.2,u+Math.cos(turn)*.8)); if(hash(k*7+c,m)>.15) quad(spot(t,u-.025),spot(t,u+.025),spot(t2,u2-.02),spot(t2,u2+.02),.069,dark); t=t2; u=u2; turn+=(hash(k+m,c+33)-.5)*1.8; }
    }
    if(hash(k,40)>.66) { const t=.15+.4*hash(k,41), u=(hash(k,42)*2-1)*2, w=.5+.9*hash(k,43); quad(spot(t,u-w),spot(t,u+w),spot(t+.3,u-w*.9),spot(t+.3,u+w),.066,[.042,.042,.041]); }
  }
  const g=new THREE.BufferGeometry();
  for(const [name,list,size] of [["position",pos,3],["normal",nor,3],["color",col,3],["surf",surf,3],["edge",edge,4]]) g.setAttribute(name,new THREE.Float32BufferAttribute(list,size));
  g.computeBoundingSphere();
  const mesh=new THREE.Mesh(g,materialOf("asphalt"));
  mesh.paintName="asphalt"; mesh.receiveShadow=true;
  return mesh;
}
// Is there asphalt under this spot? Nothing grows through it.
function onAsphalt(x,z,more=0) {
  for(const key of placesNear(x,z)) for(const [a,b,w,d] of PLACES[key].streets||NOTHING) if(Math.abs(x-a)<w+more && Math.abs(z-b)<d+more) return true;
  const r=roadNear(x,z);
  return !!r && r.line.kind==="main" && r.d<ASPHALT+more;
}

// ---------- Water ----------

function waterOf(a,b,high,cut) {
  const every=2, n=TILE_CUTS/every+1;
  let low=false;
  for(let j=0;j<=TILE_CUTS && !low;j++) for(let i=0;i<=TILE_CUTS;i++) if(high(i,j)<WATER) { low=true; break; }
  if(!low || shore((a+.5)*TILE,(b+.5)*TILE)>30) return null;
  const position=new Float32Array(n*n*3), normal=new Float32Array(n*n*3), deep=new Float32Array(n*n);
  for(let j=0;j<n;j++) for(let i=0;i<n;i++) { const k=j*n+i; position.set([a*TILE+i*cut*every,WATER,b*TILE+j*cut*every],k*3); normal[k*3+1]=1; deep[k]=WATER-high(i*every,j*every); }
  const mesh=sheetOf(position,normal,gridIndex(n),"water");
  mesh.geometry.setAttribute("deep",new THREE.BufferAttribute(deep,1));
  mesh.renderOrder=1;
  return mesh;
}
// Roads and water come up only once you walk there. One tiny piece of each, never shown, so that their drawing programs
// are ready in the menu with all the others.
function samplesOfLand() {
  const size={position:3,normal:3,color:3,surf:3,edge:4,deep:1};
  for(const [paint,names] of [["asphalt",["position","normal","color","surf","edge"]],["water",["position","normal","deep"]]]) {
    const g=new THREE.BufferGeometry();
    for(const name of names) g.setAttribute(name,new THREE.BufferAttribute(new Float32Array(3*size[name]),size[name]));
    const mesh=new THREE.Mesh(g,materialOf(paint));
    mesh.paintName=paint; mesh.receiveShadow=paint==="asphalt"; mesh.visible=false;
    scene.add(mesh);
  }
}
// Slow water: brown and clear at the edge, dark green further out. Small waves carry the sky and a broken streak of sun,
// gusts draw lighter and darker fields across it, and a little foam gathers where it meets the land.
function waterMaterial(level) {
  return patch(new THREE.MeshLambertMaterial({color:0xffffff,transparent:true,depthWrite:false}),"water"+level,shader=>{
    shader.vertexShader=shader.vertexShader.replace("#include <common>","#include <common>\nattribute float deep;\nvarying float vDeep;").replace("#include <begin_vertex>","#include <begin_vertex>\nvDeep=deep;");
    shader.fragmentShader=shader.fragmentShader.replace("#include <common>",`#include <common>
      varying float vDeep;
      uniform float clock,wet,wind;
      uniform sampler2DArray surfaceMap;
      vec2 swell; float gust;
      // Hills of noise that drift: how steep the water stands here. Two of them against each other look like ripples.
      float dice(vec2 p) { p=fract(p*vec2(.1031,.1107)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
      vec2 slope(vec2 p) {
        vec2 i=floor(p),f=p-i,u=f*f*(3.-2.*f),du=6.*f*(1.-f);
        float a=dice(i),b=dice(i+vec2(1.,0.)),c=dice(i+vec2(0.,1.)),d=dice(i+1.);
        return du*vec2(mix(b-a,d-c,u.y),mix(c-a,d-b,u.x));
      }`)
      .replace("#include <color_fragment>",`
        vec2 w=vWorld.xz;
        vec4 r1=texture(surfaceMap,vec3(w*.031+vec2(clock*.004,clock*.006),3.)), r2=texture(surfaceMap,vec3(w.yx*.19-vec2(clock*.021,clock*.008),3.)), r3=texture(surfaceMap,vec3(w*.0061+vec2(clock*.0012,-clock*.0008),3.));
        gust=smoothstep(.30,.70,r3.r*.65+r1.r*.35);
        vec2 p=mat2(.8,.6,-.6,.8)*w*vec2(.62,1.); p*=vec2(1.25,1.9);
        swell=slope(p*1.1+vec2(clock*.16,clock*.10))*.55+slope(p*2.3+vec2(-clock*.20,clock*.24)+7.)*.5+slope(p*4.9+vec2(clock*.35,-clock*.3)+19.)*.42;
        swell*=(.09+.24*gust)*(.6+.4*wind)*smoothstep(.0,.5,vDeep);
        float deepness=smoothstep(.0,1.7,vDeep+(r1.r-.5)*.5);
        diffuseColor.rgb=mix(vec3(.085,.075,.042),mix(vec3(.022,.036,.030),vec3(.008,.018,.021),smoothstep(.8,2.4,vDeep)),deepness)*(.85+.3*r1.r);
        float foam=smoothstep(.14,.02,abs(vDeep-.07-.05*sin(clock*.7+w.x*.6+w.y*.4)))*smoothstep(.45,.75,r2.r+r1.r*.35);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.22,.22,.19),foam*.45);
        diffuseColor.a=smoothstep(-.03,.55,vDeep)*.95;`)
      .replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
        vec3 look=normalize(cameraPosition-vWorld), up=normalize(vec3(swell.x,1.,swell.y)), back=reflect(-look,up);
        float skyward=.03+.97*pow(1.-clamp(dot(look,up),0.,1.),4.);
        vec3 sky=mist.rgb*mix(1.25,.55,clamp(back.y,0.,1.));
        float facing=dot(swell,normalize(vec2(-look.x,-look.z)+vec2(.3,0.)));
        totalEmissiveRadiance+=sky*skyward*1.2+mist.rgb*(.012+.022*gust)+mist.rgb*smoothstep(.04,.26,facing)*.15;
        #if NUM_DIR_LIGHTS > 0
          vec3 sunWay=normalize((vec4(directionalLights[0].direction,0.)*viewMatrix).xyz);
          float glint=pow(max(dot(back,sunWay),0.),90.)*.22+pow(max(dot(back,sunWay),0.),700.)*1.6;
          totalEmissiveRadiance+=directionalLights[0].color*glint*smoothstep(.1,.6,vDeep);
        #endif`);
  });
}

// ---------- Bridges ----------

// One piece is three metres long. Main roads get concrete and steel, country roads get heavy timber.
const spanOf=(half,parts)=>parts.concat([-1,1].flatMap(s=>half>4?[cement(0x75736a,.34,.5,3.02,s*half,.12,0),...[-.9,.6].map(z=>steel(0x59605f,.09,.95,.09,s*half,.8,z)),steel(0x6a706e,.07,.1,3.02,s*half,1.22,0),steel(0x6a706e,.06,.07,3.02,s*half,.8,0)]:
  [timber(0x5b4734,.16,1.25,.16,s*half,.5,-.75),timber(0x6d5a48,.1,.16,3.02,s*half,1.05,0),timber(0x6d5a48,.08,.13,3.02,s*half,.6,0)]));
Object.assign(MODELS,{
  spanMain:spanOf(4.2,[["box",0x4e4e4a,[8.4,.3,3.02],[0,-.15,0],[0,0,0],"concrete","flat"],...[-2.6,0,2.6].map(x=>steel(0x4b504d,.3,.6,3.02,x,-.6,0)),plainBox(0x97907a,.13,.01,1.7,0,.006,0)]),
  spanRural:spanOf(3.2,[...Array.from({length:12},(_,i)=>timber([0x6d5a48,0x7d6b57,0x625140][i%3],6.5,.12,.24,(i%3-1)*.05,-.06,i*.25-1.38,0,(i%4-1.5)*.5)),...[-2,2].map(x=>timber(0x4f3f30,.3,.4,3.02,x,-.34,0))]),
  spanTrack:spanOf(1.8,[...Array.from({length:12},(_,i)=>timber([0x6d5a48,0x7d6b57,0x625140][(i*2)%3],3.7,.1,.23,(i%3-1)*.06,-.05,i*.25-1.38,0,(i%5-2)*.7)),...[-1.1,1.1].map(x=>["tube",0x5b4734,[.34,3.05,.34],[x,-.28,0],[90,0,0],"wood"])]),
  pierMain:[cement(0x6d6b63,7.4,.5,.9,0,-.85,0),...[-2.4,2.4].map(x=>["tube",0x75736a,[.9,3.4,.9],[x,-2.5,0],[0,0,0],"concrete"])],
  pierRural:[timber(0x4f3f30,6,.3,.3,0,-.66,0),...[-2.3,0,2.3].map(x=>["tube",0x4a3b2d,[.36,3.2,.36],[x,-2.1,0],[0,0,x*-2],"wood"])],
  pierTrack:[timber(0x4f3f30,3.4,.24,.24,0,-.55,0),...[-1.2,1.2].map(x=>["tube",0x4a3b2d,[.3,3,.3],[x,-1.9,0],[0,0,x*-3],"wood"])],
});
function drawBridges(at,far) {
  for(const b of BRIDGES) {
    if(Math.hypot(b.x-at.x,b.z-at.z)>far+b.long) continue;
    const n=Math.ceil(b.long*2/3), step=b.long*2/n, yaw=Math.atan2(b.ux,b.uz), kind=b.kind[0].toUpperCase()+b.kind.slice(1);
    for(let i=0;i<n;i++) {
      const t=(i+.5)*step-b.long, x=b.x+b.ux*t, z=b.z+b.uz*t, before=deckAt(b,x-b.ux*step/2,z-b.uz*step/2), after=deckAt(b,x+b.ux*step/2,z+b.uz*step/2);
      instance("span"+kind,x,(before+after)/2,z,yaw,1,-Math.atan2(after-before,step));
      if(i && i%(b.long>10?3:4)===0) instance("pier"+kind,x-b.ux*step/2,before,z-b.uz*step/2,yaw);
    }
  }
}
