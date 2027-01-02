// Surfaces: small repeating pictures made here in code (wood grain, rust, stone, brick), and the
// materials that wear them. No picture files, so all the art stays original.

const SURFACES=["plain","wood","metal","stone","concrete","cloth","sheet","brick"];
const TILE_METRES=[1.5,1.7,1.9,2.1,2.4,.7,1.6,1.15];   // how much of the world one picture covers

// ---------- Noise ----------

const smoother=t=>t*t*(3-2*t);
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

// Opens a packed picture (pictures.js) and hands over its pixels at the size asked for.
function readPicture(packed,w,h,then) {
  const image=new Image();
  image.onload=()=>{
    const canvas=document.createElement("canvas"), c=canvas.getContext("2d",{willReadFrequently:true});
    canvas.width=w; canvas.height=h;
    c.drawImage(image,0,0,w,h);
    then(c.getImageData(0,0,w,h).data);
  };
  image.src="data:image/webp;base64,"+packed;
}
// Every pixel holds: shade, two numbers for the small bumps, and how worn it is (rust, moss, old grey wood).
function surfacePixels(raw,n,range) {
  const data=new Uint8Array(n*n*4), rise=range*n/1024*.9/4;           // the height is the second third of the picture
  for(let y=0;y<n;y++) {
    const here=(n+y)*n, up=(n+(y+n-1)%n)*n, down=(n+(y+1)%n)*n;
    for(let x=0;x<n;x++) {
      const o=(y*n+x)*4;
      data[o]=raw[o];
      data[o+1]=Math.max(0,Math.min(255,127.5-(raw[(here+(x+1)%n)*4]-raw[(here+(x+n-1)%n)*4])*rise));
      data[o+2]=Math.max(0,Math.min(255,127.5-(raw[(down+x)*4]-raw[(up+x)*4])*rise));
      data[o+3]=raw[((2*n+y)*n+x)*4];
    }
  }
  return data;
}
// Reads all pictures of ground and surfaces: sharp ones for a computer, half the size for a phone.
let pictureSize=0;
function readPictures() {
  const n=HIGH.has(look.level)?1024:512;
  if(n===pictureSize) return;
  pictureSize=n;
  const load=(names,map,color,layer)=>{
    const layers=[]; let left=names.length;
    names.forEach((name,i)=>layer(name,data=>{
      layers[i]=data;
      if(--left || pictureSize!==n) return;
      const stack=pictureStack(layers,n);
      if(color) stack.colorSpace=THREE.SRGBColorSpace;
      map.value?.dispose();
      map.value=stack;
    }));
  };
  load(SURFACES,shared.surfaceMap,false,(name,done)=>readPicture(PICTURES[name][0],n,n*3,raw=>done(surfacePixels(raw,n,PICTURES[name][1]))));
  load(["grass","dirt","gravel","litter"],shared.groundMap,true,(name,done)=>readPicture(PICTURES[name][0],n,n,raw=>readPicture(PICTURES[name][1],n,n,high=>{
    const data=new Uint8Array(raw);
    for(let i=0;i<n*n;i++) data[i*4+3]=high[i*4];
    done(data);
  })));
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
  stack.anisotropy=n>512?8:4;
  stack.needsUpdate=true;
  return stack;
}

// ---------- Materials ----------

const HIGH=new Set(["High","Ultra"]);

// What the ground is made of around you, half a metre for each dot. terrain.js fills it while you walk: the picture
// repeats every MASK_METRES, so the far side is painted over with what comes next.
const MASK_METRES=256, MASK_DOTS=512;
function maskPicture() {
  const mask=new THREE.DataTexture(new Uint8Array(MASK_DOTS*MASK_DOTS*4),MASK_DOTS,MASK_DOTS);
  mask.magFilter=mask.minFilter=THREE.LinearFilter;
  mask.wrapS=mask.wrapT=THREE.RepeatWrapping;
  mask.needsUpdate=true; mask.needsFull=true;
  mask.onUpdate=()=>{ mask.needsFull=false; };      // from then on only what is new is sent
  return mask;
}

// Numbers every material shares, so one change reaches all of them.
const shared={
  moonlit:{value:0},
  surfaceMap:{value:pictureStack(SURFACES.map(()=>new Uint8Array([128,128,128,60])),1)}, clock:{value:0}, hero:{value:new THREE.Vector3()}, coverRadius:{value:22}, coverCentre:{value:new THREE.Vector2()},
  groundMask:{value:maskPicture()}, groundMap:{value:pictureStack([0,1,2,3].map(()=>new Uint8Array([84,74,52,128])),1)}, wet:{value:0},
  studio:{value:0}, labelMap:{value:null}, clouds:{value:new THREE.Vector3()}, hole:{value:0}, building:{value:0}, dark:{value:0}, aimCell:{value:new THREE.Vector3()}, wind:{value:1}, mist:{value:new THREE.Vector4(.5,.5,.5,0)}, hazeSpan:{value:new THREE.Vector2(40,80)},
  sightMap:{value:null}, sightBox:{value:new THREE.Vector4()}, sightSpan:{value:new THREE.Vector2(999,-999)},     // darkness.js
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
    vec3 beside=fromHero-toEye/eyeFar*near; float aside=length(beside);
    // Behind a house the window opens upward, around you. Below you it stays small, or you would look into black rooms.
    float under=-dot(beside,normalize(vec3(0.,1.,0.)-toEye*toEye.y/(eyeFar*eyeFar))); aside+=hole*max(0.,under-.5)*3.4;
    float grain=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
    if(smoothstep(.8+hole*3.5,1.8+hole*4.,aside)<grain*.98+.01) discard;
  }`;
// Years of rain: dark runs down the walls, and patches of dirt and moss. Only on things that never move.
// Corrugated sheet rusts where the water runs: long streaks down the slope, from sheet to sheet, and never the same twice.
const SHEET_RUST=`
      if(layer==6. && studio<.5) {
        vec3 sheetUp=cross(dFdx(vWorld),dFdy(vWorld)); sheetUp/=max(length(sheetUp),1e-9);
        vec2 down=length(sheetUp.xz)>.08?normalize(sheetUp.xz):vec2(0.,1.);
        float across=dot(vWorld.xz,vec2(-down.y,down.x)), along=abs(sheetUp.y)<.35?vWorld.y:dot(vWorld.xz,down);
        float run=texture(surfaceMap,vec3(across*.37+.13,along*.03+.4,3.)).r, thread=texture(surfaceMap,vec3(across*1.9,along*.085,3.)).r, patchy=texture(surfaceMap,vec3(vWorld.xz*.05+vWorld.y*.06,3.)).r;
        rubbed=clamp(smoothstep(RUST_FROM,RUST_FULL,run*.42+thread*.24+patchy*.34)*(.45+1.1*grain.r)+rubbed*.16,0.,1.);
      }`.replace("RUST_FROM",".43").replace("RUST_FULL",".6");
// Floors people worked on: big soft patches where water stood, tracks, and here and there oil that went into the concrete.
const WORN_FLOOR=`
        if(flatUp>.5 && (layer==4. || layer==1. || layer<.5 && vUp<.4)) {
          float stood=texture(surfaceMap,vec3(vWorld.xz*.043+.31,3.)).r*.62+texture(surfaceMap,vec3(vWorld.zx*.17+.12,3.)).r*.38, spot=texture(surfaceMap,vec3(vWorld.xz*.12+.71,3.)).r*.7+grain.r*.3, trod=texture(surfaceMap,vec3(vWorld.x*.6,vWorld.z*.05,4.)).r;
          float much=layer==4.?1.:layer<.5?.8:.5;
          base*=mix(vec3(1.),vec3(.6,.57,.52),much*smoothstep(.45,.58,stood));
          base*=1.-.16*much*smoothstep(.42,.6,trod);
          if(layer!=1.) base=mix(base,base*vec3(.34,.32,.3),.75*smoothstep(.535,.6,spot));
        }`;
const GRIME=`
      vec4 run=texture(surfaceMap,vec3((vWorld.x+vWorld.z*.83)*.37,vWorld.y*.06,4.));
      float dirty=clamp(smoothstep(.47,.68,run.r)*.75+smoothstep(.12,.75,broad.a)*.7,0.,1.);
      base*=mix(vec3(1.),vec3(.62,.59,.5),dirty*.6);
      base=mix(base,vec3(dot(base,vec3(.3,.55,.15))),.22);
      base*=mix(vec3(.60,.57,.50),vec3(1.),smoothstep(-.15,1.25,vUp+(broad.a-.5)*.7));      // splashed and damp near the ground`;
// Shingles, 31 by 17 centimetres, each a little different. Some are gone, and the felt under them shows.
const SHINGLES=`
      if(tiled) {
        float down=vSurf.y/.17, row=floor(down), step1=fract(down), across=vSurf.x/.31+fract(sin(row*12.99)*437.6), one=floor(across), aside=fract(across);
        vec2 wide=vec2(fwidth(vSurf.x/.31),fwidth(vSurf.y/.17)); float near1=1.-smoothstep(.22,.7,max(wide.x,wide.y));
        float luck=fract(sin(dot(vec2(one,row),vec2(41.3,289.1)))*4758.5), luck2=fract(luck*57.31), worn=texture(surfaceMap,vec3(vSurf.xy*.11+.3,3.)).r, old=texture(surfaceMap,vec3(vSurf.xy*.071,4.)).r;
        float gone=step(.985-.10*smoothstep(.5,.72,worn),luck2)*near1;
        float slot=(1.-smoothstep(.02,.02+wide.x*1.4,min(aside,1.-aside)))*near1, under=(1.-smoothstep(.06,.26,step1))*near1, lip=smoothstep(.86,.95,step1)*near1;
        base=diffuseColor.rgb*(.62+.72*grain.r)*mix(1.,.74+.5*luck,.35+.65*near1);
        base=mix(base,vec3(dot(base,vec3(.3,.55,.15)))*vec3(1.08,1.02,.92),.35*luck2);
        base*=(1.-.58*under)*(1.-.55*slot)*(1.+.30*lip);
        base*=mix(.72,1.12,smoothstep(.3,.68,old));      // streaks where the rain runs
        base=mix(base,mix(vec3(.030,.029,.027),vec3(.13,.09,.055),step(.55,luck))*(.6+.8*grain.r),gone);
        float moss=smoothstep(.50,.70,worn+.10*(1.-step1)*near1+(grain.r-.5)*.25);
        base=mix(base,vec3(.075,.088,.034)*(.5+grain.r),moss*.62);
        grain.gb+=vec2(luck-.5,.16)*.22*near1;
      }`;
// Painted walls nobody looked after: the paint lifts in flakes, water ran down from above, hands and boots left marks.
const PLASTER=`
      if(painted) {
        vec2 at=vSurf.xy; float high=at.y;
        vec4 blot=texture(surfaceMap,vec3(at*.13+.37,3.)), fine=texture(surfaceMap,vec3(at*.41,3.)), run=texture(surfaceMap,vec3(at.x*.55,at.y*.045+.2,4.));
        float loose=blot.r*.62+fine.r*.38+.07*smoothstep(.5,.0,high)+.05*smoothstep(2.3,3.,high);
        float edge=max(.012,fwidth(loose)*1.5), off=smoothstep(PEEL-edge*.35,PEEL+edge,loose)*(1.-.35*smoothstep(.02,.07,edge)), lip=smoothstep(PEEL-.035,PEEL,loose)*(1.-off)*(1.-smoothstep(.015,.05,edge));   // never sharper than a pixel
        base=diffuseColor.rgb*(.80+.40*grain.r);
        base*=mix(1.08,.74,smoothstep(.44,.66,run.r)*smoothstep(.2,2.6,high));                  // where water came down
        base=mix(base,base*vec3(.78,.66,.47),smoothstep(.50,.70,run.r+.10*(high-1.6))*.75);
        base=mix(base,base*1.16+.012,lip);
        vec3 bare1=mix(vec3(.31,.275,.22),vec3(.20,.17,.135),smoothstep(PEEL+.05,PEEL+.11,loose))*(.55+.9*fine.r);
        base=mix(base,bare1,off);
        base*=1.-.35*smoothstep(PEEL+.03,PEEL,loose)*off;                                       // the paint left standing throws a little shadow
        base=mix(base,base*vec3(.46,.41,.34),(1.-smoothstep(.0,.55,high+(fine.r-.5)*.9))*.75);
        grain.gb=mix(grain.gb,fine.gb,off)+vec2(0.,lip*.12);
      }
      if(tarred) {
        vec2 at=vSurf.xy; vec4 wide=texture(surfaceMap,vec3(at*.061,3.)), mid=texture(surfaceMap,vec3(at*.19+.4,4.)), grit=texture(surfaceMap,vec3(at*1.3,3.));
        base=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.55,.15))),diffuseColor.rgb,.45)*(.22+.55*grit.r+.28*mid.r);
        base=mix(base,vec3(.15,.135,.11)*(.25+1.3*grit.r),smoothstep(.38,.66,mid.r*.35+wide.r*.65)*.8);      // gravel that the wind pushed together
        float pool=smoothstep(.56,.68,wide.r+(mid.r-.5)*.3);
        base=mix(base,base*vec3(.62,.63,.62),pool);
        base=mix(base,vec3(.07,.082,.032)*(.5+grit.r),smoothstep(.02,.12,pool*(1.-pool))*.55);
        grain.gb=mix(grit.gb,vec2(.5),pool*.8);
      }`.replaceAll("PEEL",".612");
// A road nobody sweeps: silt along the curb, leaves that gathered there, moss in the seams, and no two metres alike.
const roadDirt=street=>`
      vec2 g=vWorld.xz;
      float big=texture(groundMap,vec3(g/37.+.13,1.),2.).a, mid=texture(groundMap,vec3(g.yx/13.1+.41,1.),1.).a, leafy=texture(groundMap,vec3(g/19.+.77,3.),2.).a;
      float gutter=${street?"smoothstep(2.1,3.62,vAcross)*(1.-smoothstep(3.69,3.72,vAcross))":"0."}, walk=${street?"step(3.72,vAcross)":"0."};
      vec4 earth=texture(groundMap,vec3(g/4.6,1.)), leaves=texture(groundMap,vec3(g/3.9,3.)), turf=texture(groundMap,vec3(g/5.3,0.));
      base*=mix(.70,1.16,smoothstep(.25,.7,big*.6+mid*.4));
      float silt=gutter*.62+smoothstep(.42,.72,mid*.55+big*.45)*.5+walk*.12;
      base=mix(base,earth.rgb*vec3(.50,.50,.52),clamp((silt-.55+(earth.a-grain.r)*.75)*3.+.5,0.,1.)*.82);
      base=mix(base,leaves.rgb*vec3(.55,.50,.46),clamp((smoothstep(.38,.62,leafy)*.34+gutter*.30+walk*.06-.52+(leaves.a-.5)*.9)*5.,0.,1.)*.85);
      float moss=(1.-smoothstep(.0,.10+.05*mid,rim))*walk+gutter*smoothstep(.5,.62,turf.a)*.7;
      base=mix(base,turf.rgb*vec3(.72,.86,.62),clamp(moss*smoothstep(.34,.6,big*.5+mid*.5)*1.5,0.,1.)*.85);`;
// Haze in the distance, and thin mist that lies in the low ground at dawn and at night.
const HAZE=`#include <opaque_fragment>
  // The shadows of clouds drift over the land.
  if(clouds.z>.01) {
    vec2 sail=vWorld.xz*.021+clouds.xy;
    float shade=sin(sail.x+1.7*sin(sail.y*.7))*sin(sail.y*1.1+1.3*sin(sail.x*.8))+.42*sin(sail.x*2.7+sail.y*1.9+1.6*sin(sail.y*1.3));
    shade=smoothstep(.05,.62,shade)*clouds.z;
    gl_FragColor.rgb*=1.-shade*vec3(1.,.93,.80);
  }
  // Inside a building: dark where you have no line of sight.
  if(vWorld.y>sightSpan.x && vWorld.y<sightSpan.y) {
    vec2 plan=(vWorld.xz-sightBox.xy)*sightBox.zw;
    if(plan.x>0. && plan.y>0. && plan.x<1. && plan.y<1.) {
      float clear=smoothstep(.06,.94,texture2D(sightMap,plan).r);
      vec3 dim=mix(vec3(dot(gl_FragColor.rgb,vec3(.3,.55,.15))),gl_FragColor.rgb,.45)*vec3(.3,.33,.38);      // still a room, but cold and dim
      gl_FragColor.rgb=mix(dim,gl_FragColor.rgb,clear);
    }
  }
  // By moonlight eyes see little color; near a lamp it comes back.
  float lit=dot(gl_FragColor.rgb,vec3(.3,.55,.15));
  gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(lit)*vec3(.76,.97,1.34),dark*.6*(1.-smoothstep(.06,.5,lit)));
  float hazeDepth=smoothstep(hazeSpan.x,hazeSpan.y,length(vViewPosition));
  // Mist lies on the ground in banks that drift, about as high as a man. Roofs and treetops look out of it.
  vec2 bank=vWorld.xz*.062+clouds.xy*2.6;
  float banks=.5+.5*sin(bank.x+1.9*sin(bank.y*.8))*sin(bank.y*1.2+1.5*sin(bank.x*.9))+.22*sin(bank.x*3.1+bank.y*2.3+1.8*sin(bank.y*1.7));
  float low=min(.93,mist.a*1.25)*exp(-max(0.,vWorld.y-hero.y+.7)*.5)*smoothstep(1.5,19.,length(vWorld.xz-hero.xz))*(.34+.8*clamp(banks,0.,1.));
  gl_FragColor.rgb=mix(gl_FragColor.rgb,mist.rgb,1.-(1.-low)*(1.-hazeDepth*hazeDepth*.94));`;

function patch(material,key,change) {
  material.fog=false;                    // it has its own haze
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,shared);
    shader.vertexShader=shader.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vWorld;");
    shader.fragmentShader=shader.fragmentShader.replace("#include <common>",
      "#include <common>\nvarying vec3 vWorld;\nuniform vec3 hero;\nuniform vec4 mist;\nuniform vec2 hazeSpan;\nuniform sampler2D sightMap;\nuniform vec4 sightBox;\nuniform vec2 sightSpan;\nuniform vec3 clouds;\nuniform float dark,studio,hole;");
    change(shader);
    shader.vertexShader=shader.vertexShader.replace("#include <project_vertex>","#include <project_vertex>"+WORLD_VERTEX);
    shader.fragmentShader=shader.fragmentShader.replace("#include <opaque_fragment>",HAZE);
  };
  material.customProgramCacheKey=()=>key;
  return material;
}

function surfaceMaterial(level,tall,road="") {
  const simple=level==="Low";
  const material=simple?new THREE.MeshLambertMaterial({vertexColors:true}):
    new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,metalness:0});
  return patch(material,"surface"+level+tall+road,shader=>{
    shader.vertexShader=shader.vertexShader.replace("#include <common>",
      "#include <common>\nattribute vec3 surf;\nattribute vec4 edge;\nvarying vec3 vSurf;\nvarying vec4 vEdge;\nvarying float vUp,vAcross;")
      .replace("#include <begin_vertex>","#include <begin_vertex>\nvSurf=surf; vEdge=edge; vUp=position.y; vAcross=abs(position.z);");
    shader.fragmentShader=shader.fragmentShader.replace("#include <common>",`#include <common>
      uniform sampler2DArray surfaceMap; uniform sampler2D labelMap;
      ${road?"uniform sampler2DArray groundMap;":""}
      varying vec3 vSurf; varying vec4 vEdge; varying float vUp,vAcross;
      vec4 grain; float layer;`)
    .replace("#include <color_fragment>",`#include <color_fragment>
      ${tall?SEE_THROUGH:""}
      layer=floor(vSurf.z+.5);
      bool oiled=layer>14.5; if(oiled) layer=layer>15.5?0.:2.;      // a gun is steel that somebody looked after: fine scratches and hardly any rust
      bool tiled=layer==12., painted=layer==13., tarred=layer==14.;      // shingles, painted plaster and a flat tar roof are drawn in metres
      grain=tiled||painted||tarred?texture(surfaceMap,vec3(vSurf.xy*.9,4.)):layer>7.5?vec4(.5,.5,.5,0.):texture(surfaceMap,vec3(vSurf.xy,layer));      // 8 glows, 9 has its own picture, 10 has one and glows
      if(oiled) { grain.r=mix(.5,grain.r,.4); grain.a*=.22; }
      vec3 base=diffuseColor.rgb*(.36+1.28*grain.r);
      ${road?"":"vec4 broad=texture(surfaceMap,vec3(vWorld.xz*.09+vWorld.y*.11,3.));      // big soft patches: rust, dust and damp all follow them"}
      float grey=dot(base,vec3(.3,.55,.15)), rubbed=grain.a;
      ${tall?"rubbed*=.15+1.25*smoothstep(.25,.62,broad.r);":""}      // one roof plate rusts, the next does not
      ${tall?SHEET_RUST:""}
      if(layer==2. && !oiled && studio<.5) {      // rust stains the metal around it, and what stands outside is never clean
        float keep=1.;
        ${road?"":`// Paint goes chalky in the sun. It rusts from below and in a few big patches, not in spots all over.
        float most=max(vColor.r,max(vColor.g,vColor.b)), coat=max(smoothstep(.25,.5,(most-min(vColor.r,min(vColor.g,vColor.b)))/(most+.01)),smoothstep(.16,.32,most));
        float chalk=dot(base,vec3(.3,.55,.15));
        base=mix(base,mix(vec3(chalk)*vec3(1.02,1.,.95),base,.74)*(.60+.42*broad.g),coat);
        keep=mix(1.,clamp(.06+.95*(1.-smoothstep(.15,.85,vUp+(broad.r-.45)*1.2))+1.2*smoothstep(.58,.76,broad.r),0.,1.),coat); rubbed*=keep;`}
        float halo=textureLod(surfaceMap,vec3(vSurf.xy,2.),4.).a*keep;
        base*=mix(vec3(.86,.84,.80),vec3(.66,.50,.38),smoothstep(.03,.26,halo));
        rubbed=mix(rubbed,smoothstep(.1,.9,rubbed+(grain.r-.5)*.5)*.85,.6);
      }
      // What age does to each surface: grey wood, rust, moss on stone, stains on concrete.
      vec3 aged=layer==1.?vec3(grey)*vec3(1.12,1.04,.93):
        layer==2.||layer==6.?mix(base*.6,mix(vec3(.150,.066,.034),vec3(.048,.027,.021),smoothstep(.45,.95,rubbed+(grain.r-.5)*.7))*(.5+grain.r*1.1),smoothstep(.12,.5,rubbed)):      // a dull halo where the paint lifts, brown rust, and nearly black in the middle
        layer==3.?mix(base,vec3(.075,.095,.035)*(.5+grain.r),.7):
        layer==4.?base*vec3(.62,.6,.52):layer==7.?vec3(grey)*vec3(.8,.72,.62):base*.82;
      if(layer>10.5 && layer<11.5) { vec4 ink=texture2D(labelMap,vSurf.xy); if(ink.a<.3) discard; base=ink.rgb*diffuseColor.rgb; }
      rubbed*=1.-studio*(layer==2.?.6:.3);      // the backpack shows a thing at its best
      if(layer<7.5) base=mix(base,aged,rubbed*(layer==1.?.62:layer==3.?.55:.8));
      // Seams between planks and blocks are dark. The rims of metal are rubbed bright.
      float rim=min(min(vEdge.x,vEdge.y),min(vEdge.z,vEdge.w));
      float seam=smoothstep(0.,.05,rim+(grain.r-.5)*.05);
      base*=layer==2.?mix(1.35,1.,seam):mix(.5,1.,seam);
      ${road?"":PLASTER}
      ${tall?SHINGLES:""}
      // Mud splashed up from the ground.
      if(!tiled && !painted && !tarred) base=mix(base,base*vec3(.44,.37,.29),(1.-smoothstep(.0,1.05,vUp+(grain.r-.5)*1.1))*.8);
      // Dust and rain marks on whatever faces the sky.
      ${road?"":`if(layer<7.5 && studio<.5) {
        vec3 facet=cross(dFdx(vWorld),dFdy(vWorld)); float flatUp=smoothstep(.55,.95,abs(facet.y)/max(length(facet),1e-9));
        float film=broad.a;
        base=mix(base,vec3(.125,.108,.082)*(.7+.6*grain.r),flatUp*(.10+.42*smoothstep(.15,.75,film))*(layer==2.||layer==6.?1.:.45));
        ${WORN_FLOOR}
      }`}
      ${tall?GRIME:road?roadDirt(road==="street"):""}
      diffuseColor.rgb=base;`)
    .replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\n      if(layer>7.5 && layer<8.5) totalEmissiveRadiance+=vColor.rgb*1.1;");
    if(!simple) shader.fragmentShader=shader.fragmentShader
    .replace("#include <roughnessmap_fragment>",`
      float roughnessFactor=layer==2.?mix(.66+.24*grain.r-.4*studio,.95,grain.a):layer==6.?mix(.42,.95,grain.a):layer==1.?.60+.28*grain.r:layer<.5?.48+.34*grain.r:.94;`)
    // Dark steel still mirrors: its color is what it throws back.
    .replace("#include <lights_physical_fragment>","diffuseColor.rgb=mix(diffuseColor.rgb,pow(max(diffuseColor.rgb,vec3(.0001)),vec3(.82-.16*studio))*.84,metalnessFactor);\n#include <lights_physical_fragment>")
    // Bare metal is metal; painted metal and rust are not.
    .replace("#include <metalnessmap_fragment>",`
      float most=max(vColor.r,max(vColor.g,vColor.b)), bare=1.-smoothstep(.2,.45,(most-min(vColor.r,min(vColor.g,vColor.b)))/(most+.01));
      float metalnessFactor=layer==2.?(.58+.2*studio)*bare*(1.-min(1.,rubbed*1.7)):layer==6.?.22*bare*(1.-rubbed):0.;`)
    // What shiny things mirror: the sky above, the ground below, and a broken horizon between them.
    .replace("#include <lights_fragment_maps>",`#include <lights_fragment_maps>
      #if defined(RE_IndirectSpecular) && NUM_HEMI_LIGHTS>0
        vec3 seen=inverseTransformDirection(reflect(-geometryViewDir,geometryNormal),viewMatrix);
        float soft=.10+.7*material.roughness, horizon=.07*sin(atan(seen.x+.00001,seen.z+.00002)*9.)+.05*sin(atan(seen.x+.00001,seen.z+.00002)*23.);
        vec3 mirrored=mix(hemisphereLights[0].groundColor*.6,hemisphereLights[0].skyColor*1.15,smoothstep(-soft,soft,seen.y-horizon*(1.-material.roughness)));
        mirrored+=hemisphereLights[0].skyColor*studio*(1.9*smoothstep(.70-.3*soft,.78+.2*soft,dot(seen,vec3(-.53,.62,.58)))+1.1*smoothstep(.80-.3*soft,.9,dot(seen,vec3(.88,.25,-.40))));
        if(vWorld.y>sightSpan.x && vWorld.y<sightSpan.y) { vec2 plan=abs((vWorld.xz-sightBox.xy)*sightBox.zw-.5); if(max(plan.x,plan.y)<.5) mirrored*=.38; }      // under a roof there is little sky to mirror
        radiance+=mirrored*RECIPROCAL_PI;
      #endif`)
    .replace("#include <normal_fragment_maps>",`
      vec2 bump=(grain.gb*2.-1.)*${HIGH.has(level)?"1.15":".9"}*(layer==3.?1.9:oiled?.3:1.);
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
  street:level=>surfaceMaterial(level,false,"street"), asphalt:level=>surfaceMaterial(level,false,"asphalt"),
  paint:level=>surfaceMaterial(level,false), tall:level=>surfaceMaterial(level,true),
  leaves:leafMaterial, blades:bladeMaterial, ground:level=>groundMaterial(level),
  contact:()=>new THREE.MeshBasicMaterial({color:0x0b0a07,map:roundPicture(false),opacity:.72,...onTheGround}),
  contactBox:()=>new THREE.MeshBasicMaterial({color:0x0b0a07,map:roundPicture(true),opacity:.5,...onTheGround}),
  halo:()=>new THREE.MeshBasicMaterial({toneMapped:false,color:0xffb669,map:roundPicture(false),opacity:0,transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}),
  flash:()=>new THREE.MeshBasicMaterial({toneMapped:false,color:0xffc27a,map:roundPicture(false),transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}),
  glow:()=>new THREE.MeshBasicMaterial({vertexColors:true,fog:false}),
  water:level=>waterMaterial(level),
  pane:()=>new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.34,depthWrite:false}),
};
const made={};
function materialOf(name) {
  const own=["contact","contactBox","halo","flash","glow","flame","warmth","lightPool","pitMouth"].includes(name)?name:name+look.level;
  return made[own] ||= MATERIALS[name](look.level);
}
const TALL=new Set(["uWall","uWallLab","uWallHall","uWallLive","uPillar","uPillarCracked","uFrame","uTank","hatch","watchTower","armyTent","armyTruck","radarDish","wireFence","cage","sawmill","smelter","smokehouse","greenhouse","tank","station","infirmary","shed","armory","tower","towerRoof","towerLadder","pole","sign","lamp","roof","houseRoof","houseBack","houseLeft","houseRight","facade","homeDoor","houseRoof1","houseBack1","houseLeft1","houseRight1","facade1","silo","waterTower","windpump","bus","streetLamp","phoneBox","coop","plankWall","windowWall","brickWall","brickWindow","houseDoorFrame","houseDoorLeaf","fireplace","shelf","camp","farmhouse","barn"]);
const ROADWAY={ street:"street", streetB:"street", streetC:"street", junction:"asphalt" };
function paintFor(kind) {
  if(ROADWAY[kind]) return ROADWAY[kind];
  if(MATERIALS[kind]) return kind;
  if(kind==="greenhouseGlass") return "pane";
  if(["bulb","homeGlow","lampGlow","bullet","tracer","laserLine","laserSpot"].includes(kind) || kind.endsWith(":lit")) return "glow";
  return BLADES.has(kind)?"blades":FLORA[kind]?"leaves":TALL.has(kind)||/:(shell|[NESW])$/.test(kind)?"tall":"paint";
}
