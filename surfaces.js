// Surfaces: small repeating pictures made here in code (wood grain, rust, stone, brick), and the
// materials that wear them. No picture files, so phones load quickly and all the art stays original.

const SURFACES=["plain","wood","metal","stone","concrete","cloth","sheet","brick"];
const TILE_METRES=[1.5,1.7,1.9,2.1,2.4,.7,1.6,1.15];   // how much of the world one picture covers

// ---------- Noise ----------

const smoother=t=>t*t*(3-2*t);
// Repeating noise: px and py are how many bumps fit across and down one tile.
function tileNoise(n,px,py,random,into=new Float32Array(n*n),weight=1) {
  const grid=Float32Array.from({length:px*py},random);
  for(let y=0;y<n;y++) {
    const gy=y*py/n,y0=Math.floor(gy),fy=smoother(gy-y0),y1=(y0+1)%py;
    for(let x=0;x<n;x++) {
      const gx=x*px/n,x0=Math.floor(gx),fx=smoother(gx-x0),x1=(x0+1)%px;
      const top=grid[y0*px+x0]*(1-fx)+grid[y0*px+x1]*fx, low=grid[y1*px+x0]*(1-fx)+grid[y1*px+x1]*fx;
      into[y*n+x]+=(top*(1-fy)+low*fy-.5)*weight;
    }
  }
  return into;
}
function cloudy(n,px,py,random,octaves=4,rough=.55) {
  const out=new Float32Array(n*n);
  for(let i=0,w=1;i<octaves;i++,w*=rough) tileNoise(n,px<<i,py<<i,random,out,w);
  return out;
}
// The same idea for the world, which never repeats.
function hash(a,b) {
  let h=Math.imul(a,374761393)+Math.imul(b,668265263);
  h=Math.imul(h^(h>>>13),1274126177);
  return ((h^(h>>>16))>>>0)/4294967295;
}
function worldNoise(x,z) {
  const a=Math.floor(x),b=Math.floor(z),u=smoother(x-a),v=smoother(z-b);
  return (hash(a,b)*(1-u)+hash(a+1,b)*u)*(1-v)+(hash(a,b+1)*(1-u)+hash(a+1,b+1)*u)*v;
}
// Fixed seeds for visual noise. Drawing never uses up the game's own random numbers.
function landscapeSeed(seed) {
  return ()=> (seed=seed*48271%2147483647)/2147483647;
}
const clamp01=v=>v<0?0:v>1?1:v;
const step01=(from,to,v)=>smoother(clamp01((v-from)/(to-from)));

// ---------- One picture for each surface ----------

// Every pixel holds: shade, two numbers for the small bumps, and how worn it is (rust, moss, old grey wood).
function surfacePixels(name,n,random) {
  const height=new Float32Array(n*n), shade=new Float32Array(n*n), worn=new Float32Array(n*n);
  const fine=cloudy(n,48,48,random,2), broad=cloudy(n,3,3,random,5), patches=cloudy(n,4,4,random,5,.6);
  let bump=1;
  if(name==="wood") {
    const grain=cloudy(n,2,28,random,3,.7), rings=tileNoise(n,3,9,random), cracks=cloudy(n,2,13,random,2), old=cloudy(n,3,9,random,4);
    for(let i=0;i<n*n;i++) {
      const line=Math.sin((rings[i]*3.4+Math.floor(i/n)/n*9)*6.283)*.5+.5;
      const crack=step01(.045,0,Math.abs(cracks[i]));
      height[i]=grain[i]*.8+line*.18-crack*.9;
      shade[i]=.5+grain[i]*.3+(line-.5)*.1-crack*.26+broad[i]*.16;
      worn[i]=clamp01(.35+old[i]*1.5);
    }
    bump=2.1;
  } else if(name==="metal" || name==="sheet") {
    const scratch=cloudy(n,2,60,random,2), streak=cloudy(n,22,2,random,3);
    for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
      const i=y*n+x, ridge=name==="sheet"?Math.sin(x/n*6.283*8)*.5+.5:0;
      const rust=clamp01((patches[i]+(name==="sheet"?streak[i]*.7:0)+fine[i]*.18-.02)*3.6);
      height[i]=ridge*2.4+broad[i]*.35+rust*(.25+fine[i]*.7);
      shade[i]=.5+(ridge-.5)*.13+broad[i]*.15+scratch[i]*.1+fine[i]*.05;
      worn[i]=rust;
    }
    bump=name==="sheet"?1.5:1.1;
  } else if(name==="stone") {
    const seams=cloudy(n,4,4,random,4,.6), chips=cloudy(n,13,13,random,3,.6);
    for(let i=0;i<n*n;i++) {
      const crack=step01(.035,0,Math.abs(seams[i]));
      height[i]=chips[i]*1.6+broad[i]-crack*.8+fine[i]*.35;
      shade[i]=.5+chips[i]*.3+broad[i]*.22-crack*.2+fine[i]*.16;
      worn[i]=clamp01(patches[i]*2.4+.1);
    }
    bump=2;
  } else if(name==="concrete") {
    const seams=cloudy(n,3,3,random,5,.62);
    for(let i=0;i<n*n;i++) {
      const crack=step01(.013,0,Math.abs(seams[i])), pit=step01(.3,.44,fine[i]);
      height[i]=fine[i]*.6+broad[i]*.4-crack-pit*.8;
      shade[i]=.5+broad[i]*.26+fine[i]*.13-crack*.26-pit*.12;
      worn[i]=clamp01(patches[i]*2.2+.08);
    }
    bump=1.2;
  } else if(name==="brick") {
    const tint=Float32Array.from({length:64},random);
    for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
      const i=y*n+x, row=Math.floor(y/n*8), along=(x/n*4+(row%2)*.5)%4, b=Math.floor(along);
      const gap=Math.min(Math.min(along-b,1-along+b)*2, Math.min(y/n*8-row,1-y/n*8+row))+fine[i]*.09;
      const face=step01(.05,.15,gap);
      height[i]=face*1.8+fine[i]*.6;
      shade[i]=(face?.43+tint[row*4+b]*.17:.5)+fine[i]*.18+broad[i]*.14;
      worn[i]=clamp01(1-face+patches[i]*1.3);
    }
    bump=1.8;
  } else for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
    const i=y*n+x, weave=name==="cloth"?Math.sin(x*6.283/n*42)*Math.sin(y*6.283/n*42):0;
    const fold=name==="cloth"?1-Math.abs(Math.sin(broad[i]*3.4+y*6.283/n)):0;       // soft creases
    height[i]=weave*.1+broad[i]*.6+fold*fold*.5;
    shade[i]=.5+weave*.02+broad[i]*.2+fine[i]*.07+(fold*fold-.35)*.09;
    worn[i]=clamp01(patches[i]*1.5);
  }
  const data=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
    const i=y*n+x;
    const dx=height[y*n+(x+1)%n]-height[y*n+(x+n-1)%n], dy=height[((y+1)%n)*n+x]-height[((y+n-1)%n)*n+x];
    data[i*4]=255*clamp01(shade[i]);
    data[i*4+1]=255*clamp01(.5-dx*bump*.5);
    data[i*4+2]=255*clamp01(.5-dy*bump*.5);
    data[i*4+3]=255*worn[i];
  }
  return data;
}

// Several pictures in one stack: the graphics chip can switch between them without a new draw.
function pictureStack(layers,n) {
  const data=new Uint8Array(n*n*4*layers.length);
  layers.forEach((layer,i)=>data.set(layer,i*n*n*4));
  const stack=new THREE.DataArrayTexture(data,n,n,layers.length);
  stack.wrapS=stack.wrapT=THREE.RepeatWrapping;
  stack.magFilter=THREE.LinearFilter;
  stack.minFilter=THREE.LinearMipmapLinearFilter;
  stack.generateMipmaps=true;
  stack.anisotropy=4;
  stack.needsUpdate=true;
  return stack;
}

// ---------- Materials ----------

const HIGH=new Set(["High","Ultra"]);

// Numbers every material shares, so one change reaches all of them.
const shared={
  surfaceMap:{value:null}, clock:{value:0}, hero:{value:new THREE.Vector3()}, coverRadius:{value:22}, coverCentre:{value:new THREE.Vector2()},
  groundMask:{value:null}, groundMap:{value:null}, wet:{value:0},
  building:{value:0}, aimCell:{value:new THREE.Vector3()}, wind:{value:1}, mist:{value:new THREE.Vector4(.5,.5,.5,0)}, hazeSpan:{value:new THREE.Vector2(40,80)},
};

const WORLD_VERTEX=`
  vec4 worldSpot=vec4(transformed,1.);
  #ifdef USE_INSTANCING
    worldSpot=instanceMatrix*worldSpot;
  #endif
  vWorld=(modelMatrix*worldSpot).xyz;`;
// Trees, poles and ruins open a soft window when they stand between you and the camera.
const SEE_THROUGH=`
  vec3 toEye=cameraPosition-hero, fromHero=vWorld-hero;
  float eyeFar=length(toEye), near=dot(fromHero,toEye)/eyeFar;
  if(near>.9 && fromHero.y>-.5) {
    float aside=length(fromHero-toEye/eyeFar*near);
    float grain=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
    if(smoothstep(1.,2.5,aside)<grain*.98+.01) discard;
  }`;
// Haze in the distance, and thin mist that lies in the low ground at dawn and at night.
const HAZE=`#include <opaque_fragment>
  float hazeDepth=smoothstep(hazeSpan.x,hazeSpan.y,length(vViewPosition));
  float low=mist.a*exp(-max(0.,vWorld.y+1.6)*.42)*smoothstep(7.,34.,length(vWorld.xz-hero.xz));
  gl_FragColor.rgb=mix(gl_FragColor.rgb,mist.rgb,1.-(1.-low)*(1.-hazeDepth*hazeDepth*.94));`;

function patch(material,key,change) {
  material.fog=false;                    // it has its own haze
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,shared);
    shader.vertexShader=shader.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vWorld;");
    shader.fragmentShader=shader.fragmentShader.replace("#include <common>",
      "#include <common>\nvarying vec3 vWorld;\nuniform vec3 hero;\nuniform vec4 mist;\nuniform vec2 hazeSpan;");
    change(shader);
    shader.vertexShader=shader.vertexShader.replace("#include <project_vertex>","#include <project_vertex>"+WORLD_VERTEX);
    shader.fragmentShader=shader.fragmentShader.replace("#include <opaque_fragment>",HAZE);
  };
  material.customProgramCacheKey=()=>key;
  return material;
}

function surfaceMaterial(level,tall) {
  const simple=level==="Low";
  const material=simple?new THREE.MeshLambertMaterial({vertexColors:true}):
    new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,metalness:0});
  return patch(material,"surface"+level+tall,shader=>{
    shader.vertexShader=shader.vertexShader.replace("#include <common>",
      "#include <common>\nattribute vec3 surf;\nattribute vec4 edge;\nvarying vec3 vSurf;\nvarying vec4 vEdge;\nvarying float vUp;")
      .replace("#include <begin_vertex>","#include <begin_vertex>\nvSurf=surf; vEdge=edge; vUp=position.y;");
    shader.fragmentShader=shader.fragmentShader.replace("#include <common>",`#include <common>
      uniform sampler2DArray surfaceMap;
      varying vec3 vSurf; varying vec4 vEdge; varying float vUp;
      vec4 grain; float layer;`)
    .replace("#include <color_fragment>",`#include <color_fragment>
      ${tall?SEE_THROUGH:""}
      layer=floor(vSurf.z+.5);
      grain=layer>7.5?vec4(.5,.5,.5,0.):texture(surfaceMap,vec3(vSurf.xy,layer));      // 8 is something that glows
      vec3 base=diffuseColor.rgb*(.36+1.28*grain.r);
      float grey=dot(base,vec3(.3,.55,.15)), rubbed=grain.a;
      // What age does to each surface: grey wood, rust, moss on stone, stains on concrete.
      vec3 aged=layer==1.?vec3(grey)*vec3(1.12,1.04,.93):
        layer==2.||layer==6.?mix(base,vec3(.19,.07,.028)*(.45+grain.r*1.3),.85):
        layer==3.?mix(base,vec3(.075,.095,.035)*(.5+grain.r),.7):
        layer==4.?base*vec3(.62,.6,.52):layer==7.?vec3(grey)*vec3(.8,.72,.62):base*.82;
      if(layer<7.5) base=mix(base,aged,rubbed*(layer==1.?.62:layer==3.?.55:.8));
      // Seams between planks and blocks are dark. The rims of metal are rubbed bright.
      float rim=min(min(vEdge.x,vEdge.y),min(vEdge.z,vEdge.w));
      float seam=smoothstep(0.,.05,rim+(grain.r-.5)*.05);
      base*=layer==2.?mix(1.35,1.,seam):mix(.5,1.,seam);
      // Mud splashed up from the ground.
      base=mix(base,base*vec3(.6,.5,.38),(1.-smoothstep(.02,.75,vUp+(grain.r-.5)*.7))*.62);
      diffuseColor.rgb=base;`)
    .replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\n      if(layer>7.5) totalEmissiveRadiance+=vColor.rgb*1.1;");
    if(!simple) shader.fragmentShader=shader.fragmentShader
    .replace("#include <roughnessmap_fragment>",`
      float roughnessFactor=layer==2.?mix(.42,.95,grain.a):layer==6.?mix(.5,.95,grain.a):layer==1.?.86:.94;`)
    .replace("#include <normal_fragment_maps>",`
      vec2 bump=(grain.gb*2.-1.)*${HIGH.has(level)?"1.15":".9"};
      vec3 p1=dFdx(vViewPosition),p2=dFdy(vViewPosition);
      vec2 u1=dFdx(vSurf.xy),u2=dFdy(vSurf.xy);
      vec3 q1=cross(normal,p1),q2=cross(p2,normal);
      vec3 along=q2*u1.x+q1*u2.x, across=q2*u1.y+q1*u2.y;
      float size=inversesqrt(max(dot(along,along),dot(across,across))+1e-12);
      normal=normalize(normal-(along*bump.x+across*bump.y)*size);`);
  });
}

// Leaves and branches: flat cards cut out by their picture, moving a little in the wind.
function leafMaterial(level) {
  const material=new THREE.MeshLambertMaterial({map:leafPictures(),vertexColors:true,side:THREE.DoubleSide,alphaTest:.42});
  material.alphaToCoverage=level!=="Low";
  return patch(material,"leaves"+level,shader=>{
    shader.vertexShader=shader.vertexShader.replace("#include <common>","#include <common>\nuniform float clock;\nuniform float wind;")
      .replace("#include <begin_vertex>",`#include <begin_vertex>
        #ifdef USE_INSTANCING
          float turn=clock*1.3+instanceMatrix[3].x*.31+instanceMatrix[3].z*.23;
          float give=position.y*position.y*.0032*wind;
          transformed.x+=(sin(turn)+.5*sin(turn*2.7+position.z*1.7))*give;
          transformed.z+=cos(turn*.83+position.x*1.3)*give;
          transformed.y+=sin(turn*2.1+position.x*2.+position.z*3.)*.028*wind*min(1.,length(position.xz));
        #endif`);
    shader.fragmentShader=shader.fragmentShader.replace("#include <map_fragment>","#include <map_fragment>\n"+SEE_THROUGH)
      .replace("#include <normal_fragment_begin>","#include <normal_fragment_begin>\nnormal=normalize(vNormal);");
  });
}

// Grass: thousands of tufts in one draw. It shrinks away at the edge of its circle, so nothing pops up.
function bladeMaterial(level) {
  return patch(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),"blades"+level,shader=>{
    shader.vertexShader=shader.vertexShader.replace("#include <common>",
      "#include <common>\nuniform float clock,wind,coverRadius,building;\nuniform vec3 hero,aimCell;\nuniform vec2 coverCentre;")
      .replace("#include <begin_vertex>",`#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec2 root=instanceMatrix[3].xz;
          float gust=sin(clock*1.7+root.x*.35+root.y*.21)+.6*sin(clock*3.1+root.x*1.1);
          transformed.xz+=vec2(.11,.05)*gust*wind*position.y;
          vec2 away=root-hero.xz;
          float press=smoothstep(1.,.25,length(away));
          transformed.y*=1.-press*.6;
          float shown=1.-smoothstep(coverRadius*.72,coverRadius,length(root-coverCentre));
          transformed*=shown*(1.-.72*building*smoothstep(13.,9.,length(root-aimCell.xz)));
        #endif`);
    shader.fragmentShader=shader.fragmentShader.replace("#include <normal_fragment_begin>","#include <normal_fragment_begin>\nnormal=normalize(vNormal);");
  });
}

// Soft dark spots under things, and the glow around lamps: one small round picture for both.
function roundPicture(square) {
  const n=64,data=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
    const a=Math.abs(x+.5-n/2)/(n/2),b=Math.abs(y+.5-n/2)/(n/2);
    const v=square?step01(1,.72,a)*step01(1,.66,b):Math.max(0,1-Math.hypot(a,b))**1.5;
    data.set([255,255,255,255*v],(y*n+x)*4);
  }
  const t=new THREE.DataTexture(data,n,n);
  t.magFilter=t.minFilter=THREE.LinearFilter;
  t.needsUpdate=true;
  return t;
}
const onTheGround={transparent:true,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2};
const MATERIALS={
  paint:level=>surfaceMaterial(level,false), tall:level=>surfaceMaterial(level,true),
  leaves:leafMaterial, blades:bladeMaterial, ground:level=>groundMaterial(level),
  contact:()=>new THREE.MeshBasicMaterial({color:0x0b0a07,map:roundPicture(false),opacity:.72,...onTheGround}),
  contactBox:()=>new THREE.MeshBasicMaterial({color:0x0b0a07,map:roundPicture(true),opacity:.5,...onTheGround}),
  halo:()=>new THREE.MeshBasicMaterial({color:0xffa551,map:roundPicture(false),opacity:0,transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}),
  flash:()=>new THREE.MeshBasicMaterial({color:0xffc27a,map:roundPicture(false),transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}),
  glow:()=>new THREE.MeshBasicMaterial({vertexColors:true,fog:false}),
};
const made={};
function materialOf(name) {
  const own=["contact","contactBox","halo","flash","glow","flame","warmth","pitMouth"].includes(name)?name:name+look.level;
  return made[own] ||= MATERIALS[name](look.level);
}
const TALL=new Set(["pole","uWall","uPillar","uPillarCracked","uFrame","uTank","hatch","watchTower","armyTent","armyTruck","radarDish","wireFence","cage","sign","lamp","roof","houseRoof","houseBack","houseLeft","houseRight","facade","homeDoor","braces","bulwark","silo","waterTower","windpump","bus","streetLamp","phoneBox","coop","plankWall","windowWall","brickWall","brickWindow","houseDoorFrame","houseDoorLeaf","fireplace","shelf",...SITES.map(s=>s[1])]);
function paintFor(kind) {
  if(MATERIALS[kind]) return kind;
  if(["bulb","homeGlow","lampGlow","bullet"].includes(kind)) return "glow";
  return BLADES.has(kind)?"blades":FLORA[kind]?"leaves":TALL.has(kind)?"tall":"paint";
}
