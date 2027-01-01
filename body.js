// Bodies: smooth figures made of rings, bent by bones on the graphics chip.
// One draw shows everyone of a kind. Each figure has its own row of numbers in a small picture:
// where its bones are, its colors, and which clothes and parts it wears.

const BONES={hips:0,chest:1,head:2,armL:3,foreL:4,armR:5,foreR:6,thighL:7,shinL:8,footL:9,thighR:10,shinR:11,footR:12};
const BONE_COUNT=13, DYES=6, ROW=BONE_COUNT*3+DYES+1;
// Where each bone turns, standing straight with the arms hanging. [x, y, z] in metres, and its parent.
const JOINTS=[
  [0,.95,0,-1],[0,1.08,0,0],[0,1.53,0,1],
  [.186,1.425,-.008,1],[.224,1.142,-.016,3],[-.186,1.425,-.008,1],[-.224,1.142,-.016,5],
  [.095,.9,0,0],[.1,.49,.005,7],[.102,.1,-.01,8],[-.095,.9,0,0],[-.1,.49,.005,10],[-.102,.1,-.01,11],
];
const ARM={upper:.286, fore:.29}, LEG=.8;

// ---------- Making a figure ----------

class Figure {
  constructor(detail=1,grime=.12) { this.detail=detail; this.grime=grime; this.p=[]; this.c=[]; this.s=[]; this.b=[]; this.d=[]; this.f=[]; this.n=[]; }
  // A tube through rings: [y, half width, half depth, x, z, bone, second bone, share of the second]
  // axis "z" lays it down, for boots: then the first number runs forward.
  // square makes the ring boxier. dye: which of the figure's colors. part: which piece of clothing it belongs to.
  tube(rings,{sides=8,dye=0,color=0xffffff,part=0,surface="cloth",square=.0,axis="y",caps=true,flat=false,under}={}) {
    if (this.detail<1) { sides=Math.max(4,Math.round(sides*this.detail)); if (rings.length>6) rings=rings.filter((_,i)=>i===0||i===rings.length-1||i%2===0||rings[i][7]); }
    const first=this.p.length/3, kind=surface==="glow"?8:SURFACES.indexOf(surface), tile=(TILE_METRES[kind]||1)*(kind===5?.5:1), tint=new THREE.Color(color), belly=under && new THREE.Color(...under);
    let along=0, last=null;
    const put=(ring,angle,middle)=>{
      const [a,w,d,x=0,z=0,b0=0,b1=b0,share=0]=ring;
      let cx=Math.sin(angle), cz=Math.cos(angle);
      if (square) { const k=1-square+square/Math.max(Math.abs(cx),Math.abs(cz)); cx*=k; cz*=k; }
      // Cloth hangs unevenly.
      if (surface==="cloth" && along>0) { const loose=1+.075*worldNoise(cx*1.9+a*13,cz*1.9-a*9); cx*=loose; cz*=loose; }
      if (middle) cx=cz=0;
      this.p.push(...axis==="y"?[x+cx*w,a,z+cz*d]:[x+cx*w,z+cz*d,a]);
      // Dirt and wear, darker toward the ends.
      const worn=surface==="glow"?1:1-this.grime*(1.7*worldNoise(cx*2.3+a*7+this.p.length*.0001,cz*2.3+a*4)+.4*hash(Math.round(angle*9),Math.round(a*60)));
      const low=belly?clamp01((-cz-.2)*1.7):0;       // a pale belly and a darker back
      const top=worn*(belly?1-.3*clamp01((cz-.55)*2.4):1);
      this.c.push((tint.r+(belly?belly.r-tint.r:0)*low)*top,(tint.g+(belly?belly.g-tint.g:0)*low)*top,(tint.b+(belly?belly.b-tint.b:0)*low)*top);
      this.s.push(angle/6.283*Math.max(1,Math.round((w+d)*3.14/tile)),along/tile,kind);
      this.b.push(b0,b1,share,part);
      this.d.push(dye);
    };
    rings.forEach((ring,i)=>{
      if (last) along+=Math.hypot(ring[0]-last[0],ring[1]-last[1]);
      last=ring;
      for (let k=0;k<=sides;k++) put(ring,k/sides*Math.PI*2);
    });
    const up=(axis==="y"?1:-1)*(rings[rings.length-1][0]>rings[0][0]?1:-1), wide=sides+1;
    const face=(a,b,c)=>up>0?this.f.push(a,b,c):this.f.push(a,c,b);
    for (let i=0;i<rings.length-1;i++) for (let k=0;k<sides;k++) {
      const a=first+i*wide+k,b=a+1,c=a+wide,d=c+1;
      face(a,b,d); face(a,d,c);
    }
    if (caps) for (const end of [0,rings.length-1]) {
      const middle=this.p.length/3;
      put(rings[end],0,true);
      for (let k=0;k<sides;k++) { const a=first+end*wide+k; end?face(a,a+1,middle):face(a+1,a,middle); }
    }
    this.smooth(first,flat,sides);
    return this;
  }
  // A box with its own turn, for buckles, plates and pockets.
  box(w,h,d,x,y,z,{bone=0,dye=0,color=0xffffff,part=0,surface="cloth",turn=[0,0,0]}={}) {
    if (this.detail<1 && w*h*d<2e-4) return this;              // nobody sees a buckle from far away
    const kind=surface==="glow"?8:SURFACES.indexOf(surface), tile=(TILE_METRES[kind]||1)*(kind===5?.5:1), tint=new THREE.Color(color), at=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...turn.map(v=>v*Math.PI/180)));
    const shape=SHAPES.box, where=shape.attributes.position, facing=shape.attributes.normal, first=this.p.length/3, p=new THREE.Vector3(), n=new THREE.Vector3();
    for (let i=0;i<where.count;i++) {
      p.fromBufferAttribute(where,i).multiply(new THREE.Vector3(w,h,d)).applyMatrix4(at);
      n.fromBufferAttribute(facing,i).applyMatrix4(at);
      this.p.push(p.x+x,p.y+y,p.z+z); this.n.push(n.x,n.y,n.z);
      this.c.push(tint.r,tint.g,tint.b);
      this.s.push((where.getX(i)*w+where.getZ(i)*d)/tile,where.getY(i)*h/tile,kind);
      this.b.push(bone,bone,0,part); this.d.push(dye);
    }
    for (let i=0;i<shape.index.count;i++) this.f.push(first+shape.index.getX(i));
    return this;
  }
  // Rounded shading: every corner faces the average of the sides around it, also across the seam.
  smooth(first,flat,sides) {
    const count=this.p.length/3-first, normals=new Float32Array(count*3), a=new THREE.Vector3(), b=new THREE.Vector3(), c=new THREE.Vector3();
    let from=this.f.length;
    while (from>0 && this.f[from-1]>=first) from--;
    for (let i=from;i<this.f.length;i+=3) {
      const [x,y,z]=[this.f[i],this.f[i+1],this.f[i+2]];
      a.fromArray(this.p,x*3); b.fromArray(this.p,y*3).sub(a); c.fromArray(this.p,z*3).sub(a); b.cross(c);
      for (const v of [x,y,z]) { const o=(v-first)*3; normals[o]+=b.x; normals[o+1]+=b.y; normals[o+2]+=b.z; }
    }
    const seams=new Map();
    for (let i=0;i<count;i++) {
      const key=[0,1,2].map(k=>Math.round(this.p[(first+i)*3+k]*2e4)).join();
      if (!seams.has(key)) seams.set(key,[0,0,0]);
      const sum=seams.get(key);
      for (let k=0;k<3;k++) sum[k]+=normals[i*3+k];
    }
    for (let i=0;i<count;i++) {
      const sum=seams.get([0,1,2].map(k=>Math.round(this.p[(first+i)*3+k]*2e4)).join()), long=Math.hypot(...sum)||1;
      this.n.push(sum[0]/long,sum[1]/long,sum[2]/long);
    }
  }
  geometry() {
    const g=new THREE.BufferGeometry(), count=this.p.length/3;
    for (const [name,data,size] of [["position",this.p,3],["normal",this.n,3],["color",this.c,3],["surf",this.s,3],["bone",this.b,4],["dye",this.d,1]])
      g.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
    g.setAttribute("edge",new THREE.BufferAttribute(new Float32Array(count*4).fill(9),4));
    g.setIndex(this.f);
    return g;
  }
}
const B=BONES;
const both=make=>{ make(1,"L"); make(-1,"R"); };

// Which clothes the survivor can wear. A figure's number says which ones it has on.
const PARTS={ base:0, hair:1, cap:3, helmet:4, jacket:5, vest:6, pack:7, bigPack:8, lamp:9, guards:10, trail:11, scarf:12, shirt:13, bag:15, handL:16, handR:17, mask:18, hood:19, armor:20, tool:21 };
const DYE={ skin:1, coat:2, legs:3, boots:4, hair:5, trim:6 };

// ---------- Drawing many of them ----------

// Everybody in people.js: the survivor, and the infected with a simpler shape for far away.
const FIGURES={ survivor:{build:()=>readFigure(PEOPLE.hero),pictures:"hero",room:12} };
function addFigures(more) {               // livingpeople.js comes a moment after everything else
  if (more!==PEOPLE) Object.assign(PEOPLE,more);
  for (const [name,who] of Object.entries(more)) if (who.far) {
    FIGURES[name]={build:()=>readFigure(who,!who.hung),pictures:name,room:40};
    FIGURES[name+"Far"]={build:()=>readFigure(who.far,!who.hung),pictures:name,room:70};
  }
}
addFigures(PEOPLE);
const crowds={};
const BONE_CODE=`
  attribute vec4 bone; attribute float dye;
  uniform highp sampler2D bones;
  vec4 cellAt(int x) { return texelFetch(bones,ivec2(x,gl_InstanceID),0); }
  vec4 boneRow(int row) { return mix(cellAt(int(bone.x)*3+row),cellAt(int(bone.y)*3+row),bone.z); }
  bool worn() { float on=cellAt(${ROW-1}).x; return bone.w<.5 || mod(floor(on/exp2(bone.w)),2.)>.5; }`;
const BONE_MOVE=`#include <begin_vertex>
  { vec4 at=vec4(position,1.); transformed=worn()?vec3(dot(boneRow(0),at),dot(boneRow(1),at),dot(boneRow(2),at)):vec3(0.); }`;
// Figures made ahead of time (people.js): their shape is packed as small whole numbers, their colors in one picture.
function readFigure({corners,sides,shape},hats=false) {
  const  raw=Uint8Array.from(atob(shape),c=>c.charCodeAt(0)).buffer, g=new THREE.BufferGeometry();
  let at=0;
  const take=(Kind,many)=>{ const list=new Kind(raw,at,many); at+=list.byteLength; return list; };
  const put=(key,size,fill)=>{ const list=new Float32Array(corners*size); for (let i=0;i<corners;i++) fill(list,i*size,i); g.setAttribute(key,new THREE.BufferAttribute(list,size)); };
  const spots=take(Int16Array,corners*3), facing=take(Int8Array,corners*3);
  at+=at%2;
  const map=take(Uint16Array,corners*2), use=take(Uint8Array,corners*5), tint=take(Uint8Array,corners*3);
  at+=at%2;
  put("position",3,(l,o,i)=>{ for (let k=0;k<3;k++) l[o+k]=spots[i*3+k]/8000; });
  put("normal",3,(l,o,i)=>{ for (let k=0;k<3;k++) l[o+k]=facing[i*3+k]/127; });
  put("color",3,(l,o,i)=>{ for (let k=0;k<3;k++) l[o+k]=tint[i*3+k]/50; });
  put("surf",3,(l,o,i)=>{ l[o]=map[i*2]/65535; l[o+1]=map[i*2+1]/65535; l[o+2]=use[i*5+4]>7?10:9; });
  put("bone",4,(l,o,i)=>{ l[o]=use[i*5]; l[o+1]=use[i*5+1]; l[o+2]=use[i*5+2]/255; l[o+3]=use[i*5+3]; });
  put("dye",1,(l,o,i)=>{ l[o]=use[i*5+4]&7; });
  put("edge",4,(l,o)=>l.fill(9,o,o+4));
  g.setIndex(new THREE.BufferAttribute(take(Uint16Array,sides),1));
  if (hats) findHats(g);
  return g;
}
// Not every one of them kept a hat. Whatever sits on a head as a piece of its own and is neither skin nor hair gets
// the number of a hat, so each figure can go with or without it.
function findHats(g) {
  const {position:p,bone,dye}=g.attributes, index=g.index.array, home=new Map(), group=Int32Array.from({length:p.count},(_,i)=>i);
  const root=i=>{ while (group[i]!==i) i=group[i]=group[group[i]]; return i; };
  for (let i=0;i<p.count;i++) { const key=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*3000)).join()+":"+dye.getX(i); if (home.has(key)) group[root(i)]=root(home.get(key)); else home.set(key,i); }
  for (let i=0;i<index.length;i+=3) { group[root(index[i+1])]=root(index[i]); group[root(index[i+2])]=root(index[i]); }
  const pieces=new Map();
  for (let i=0;i<p.count;i++) {
    const r=root(i), x=p.getX(i), y=p.getY(i); let q=pieces.get(r);
    if (!q) pieces.set(r,q={on:[],left:9,right:-9,low:9,top:-9,head:true});
    q.on.push(i); q.left=Math.min(q.left,x); q.right=Math.max(q.right,x); q.low=Math.min(q.low,y); q.top=Math.max(q.top,y);
    if (bone.getX(i)!==B.head || dye.getX(i)===1 || dye.getX(i)===5) q.head=false;
  }
  for (const q of pieces.values()) if (q.head && q.right-q.left>.13 && q.top>1.65 && q.low>1.55) for (const i of q.on) bone.setW(i,PARTS.cap);
}
// Opens a packed picture. Until it is ready a plain one stands in. Phones get it at half size.
function openPicture(packed,color) {
  const t=new THREE.Texture(), image=new Image();
  t.flipY=false; t.anisotropy=4;
  if (color) t.colorSpace=THREE.SRGBColorSpace;
  image.onload=()=>{
    t.image=image;
    if (!HIGH.has(look.level)) { const c=document.createElement("canvas"); c.width=image.width/2; c.height=image.height/2; c.getContext("2d").drawImage(image,0,0,c.width,c.height); t.image=c; }
    t.needsUpdate=true;
  };
  image.src="data:image/webp;base64,"+packed;
  return t;
}
const pictureSets={};
const picturesOf=name=>pictureSets[name]||={photo:{value:openPicture(PEOPLE[name].color,true)},relief:{value:openPicture(PEOPLE[name].bumps,false)}};
// What months outside did to the infected: gray skin with dark eyes, mud up to the knees, old stains, faded cloth.
// It is laid over the body as it stands at rest, so it moves with them, and everybody has their own.
// Cloth is never smooth: it creases across elbows, knees and the waist, and hangs in folds in between. 1 on top of a fold.
const CREASES=`
  float creased(vec3 p) {
    float knee=exp(-pow((p.y-.50)/.10,2.))+exp(-pow((p.y-.17)/.08,2.))*1.1, limb=step(.17,abs(p.x));
    float elbow=exp(-pow((p.y-1.14)/.10,2.))*limb, waist=exp(-pow((p.y-.98)/.09,2.))*(1.-limb), tight=clamp(knee+elbow+waist,0.,1.);
    float bend=blot(vec3(p.x*7.,p.y*5.,p.z*7.))*2.2, across=1.-abs(sin((p.y*46.+bend*3.)+blot(p*11.)*4.)), hang=1.-abs(sin(atan(p.x-sign(p.x)*.1,p.z)*4.+blot(vec3(p.x*9.,p.y*3.5,p.z*9.))*7.));
    return mix(hang*.62,across,tight)*(.55+.45*blot(p*6.+3.));
  }`;
const FILTH=`
  varying vec4 vBody; varying float vDye;
  float dot3(vec3 p) { p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
  float blot(vec3 p) { vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(mix(dot3(i),dot3(i+vec3(1,0,0)),f.x),mix(dot3(i+vec3(0,1,0)),dot3(i+vec3(1,1,0)),f.x),f.y),mix(mix(dot3(i+vec3(0,0,1)),dot3(i+vec3(1,0,1)),f.x),mix(dot3(i+vec3(0,1,1)),dot3(i+vec3(1)),f.x),f.y),f.z); }
  vec3 unwashed(vec3 c) {
    vec3 p=vBody.xyz, q=p*9.+vBody.w*7.3; float big=blot(q), small=blot(q*3.1+5.), n=big*.65+small*.35, light=dot(c,vec3(.3,.59,.11));
    if(abs(vDye-1.)<.3) {
      // Skin: what was pink is gone. Veins and bruises show, the eyes lie in shadow, the hands are black with dirt.
      vec3 pale=mix(vec3(.40,.43,.27),vec3(.47,.41,.31),fract(vBody.w*.37));
      c=pale*(.14+min(light,.42)*1.7)*(.55+.72*n);
      c=mix(c,c*vec3(.60,.44,.46),smoothstep(.50,.70,blot(p*13.+vBody.w*2.))*.75);
      c=mix(c,vec3(.075,.055,.040),smoothstep(.56,.74,small)*.6);
      float eyes=(1.-smoothstep(.018,.046,length(vec2(abs(p.x)-.034,(p.y-1.665)*1.15))))*step(.03,p.z);
      c*=1.-.72*eyes;
      // Hollow cheeks, a dark mouth that runs down the chin, cracked lips, stubble and old dirt on the scalp.
      float front=smoothstep(.02,.07,p.z), jaw=(1.-smoothstep(.010,.050,length(vec2(p.x*.9,(p.y-1.588)*1.25))))*front;
      c=mix(c,vec3(.085,.040,.030)*(.6+.8*small),jaw*(.45+.5*n));
      c=mix(c,vec3(.070,.036,.028),smoothstep(.56,.66,blot(vec3(p.x*46.,p.y*9.,vBody.w*9.)))*smoothstep(1.60,1.57,p.y)*smoothstep(1.47,1.53,p.y)*front*smoothstep(.05,.02,abs(p.x))*.8);
      c*=1.-.42*(1.-smoothstep(.012,.034,length(vec2(abs(p.x)-.052,(p.y-1.612)*.7))))*front;
      c*=1.-.45*smoothstep(1.685,1.735,p.y)*(1.-smoothstep(.055,.085,p.z))*(.6+.6*blot(p*90.));
      // Skin that cracks: thin dark lines between dry plates.
      float plate=abs(blot(p*31.+vBody.w)-.5)+abs(blot(p*67.)-.5)*.35; c*=mix(.66,1.05,smoothstep(.0,.085,plate));
      c=mix(c,vec3(.050,.040,.031),smoothstep(.96,.80,p.y)*(.35+.5*n));
      return c;
    }
    if(abs(vDye-5.)<.3) {
      // Hair hangs in strands from the crown. Where it falls out it gets thin first, then single strands are left.
      float around=atan(p.x,p.z+.03), strand=blot(vec3(around*27.,p.y*13.+vBody.w*3.,vBody.w*5.)), fine2=blot(vec3(around*71.,p.y*19.,3.));
      float thin=smoothstep(.50,.72,blot(p*13.+vBody.w*3.)+max(0.,p.y-1.70)*.5);
      if(strand*.7+fine2*.3<thin*.72) discard;
      return c*(.34+.62*strand+.34*fine2)*mix(vec3(1.),vec3(.86,.78,.66),small);
    }
    c=mix(vec3(light),c,.78)*(.80+.36*n);
    float mud=smoothstep(.80,.06,p.y+(n-.5)*.55), chest=smoothstep(.20,.02,abs(p.y-1.26)-.06)*smoothstep(.0,.07,p.z);
    c=mix(c,vec3(.090,.067,.046)*(.7+.6*small),mud*.72);
    c=mix(c,vec3(.060,.036,.028),smoothstep(.50,.64,blot(p*vec3(11.,6.,11.)+vBody.w*3.1))*chest*.78);
    return mix(c,c*vec3(.52,.50,.46),smoothstep(.56,.74,blot(q*.62+11.))*.7);
  }`;
function boneMaterial(level,bones,pictures) {
  const material=surfaceMaterial(level,false), before=material.onBeforeCompile;
  material.onBeforeCompile=shader=>{
    before(shader);
    shader.uniforms.bones=bones;
    if (pictures) {
      Object.assign(shader.uniforms,picturesOf(pictures));
      shader.fragmentShader=shader.fragmentShader.replace("#include <common>","#include <common>\nuniform sampler2D photo,relief; vec4 fine;"+FILTH+CREASES)
        .replace("vec3 base=diffuseColor.rgb","vec4 shown=texture2D(photo,vSurf.xy); fine=texture2D(relief,vSurf.xy);\n      if(shown.a<.4) discard;\n      diffuseColor.rgb*=shown.rgb;\n      if(vBody.w>.5) diffuseColor.rgb=unwashed(diffuseColor.rgb);\n      bool woven="+(PEOPLE[pictures].hung?"false":"vDye>1.5 && vDye<3.5")+"; float fold=woven?creased(vBody.xyz):0.;\n      if(woven) diffuseColor.rgb*=.70+.52*fold;\n      vec3 base=diffuseColor.rgb")
        .replace("float roughnessFactor=","float roughnessFactor=layer>8.5?fine.b:")
        .replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\n      if(layer>9.5) totalEmissiveRadiance+=diffuseColor.rgb*1.3;")
        .replace("vec2 bump=(grain.gb*2.-1.)","if(layer>8.5) grain.gb=vec2(fine.r,1.-fine.g);\n      vec2 bump=(grain.gb*2.-1.)");
    }
    shader.vertexShader=shader.vertexShader.replace("#include <common>","#include <common>"+BONE_CODE+"\nvarying vec2 vFate; varying vec4 vBody; varying float vDye;")
      .replace("#include <beginnormal_vertex>","vec3 objectNormal=normalize(vec3(dot(boneRow(0).xyz,normal),dot(boneRow(1).xyz,normal),dot(boneRow(2).xyz,normal)));")
      .replace("#include <begin_vertex>",BONE_MOVE+"\nvFate=cellAt("+(ROW-1)+").yz; vBody=vec4(position,cellAt("+(ROW-1)+").w); vDye=dye;")
      .replace("#include <color_vertex>","#include <color_vertex>\nif(dye>.5) vColor.rgb*=cellAt("+(BONE_COUNT*3-1)+"+int(dye+.5)).rgb;");
    // A flash when hit, and falling apart into dust at the end.
    shader.fragmentShader=shader.fragmentShader.replace("#include <common>","#include <common>\nvarying vec2 vFate;")
      .replace("#include <color_fragment>",`#include <color_fragment>
        if(vFate.y>.001 && fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<vFate.y) discard;`)
      .replace("#include <opaque_fragment>","outgoingLight+=vec3(1.,.72,.42)*vFate.x;\n      // At night people stand out a little from the ground, and the moon leaves their clothes their color.\n      { float lit=dot(outgoingLight,vec3(.3,.6,.1)), dim=dark*(1.-smoothstep(.06,.30,lit)); outgoingLight=max(vec3(0.),mix(vec3(lit),outgoingLight,1.+dim*.65-(dark-dim)*.25)*(1.+dim*.35)); }\n      outgoingLight+=diffuseColor.rgb*dark*.10+(mist.rgb*.035+dark*(vec3(.05,.06,.08)+diffuseColor.rgb*.5))*pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.6)*.5;       // a pale edge, so nobody gets lost against the ground\n#include <opaque_fragment>");
  };
  material.customProgramCacheKey=()=>"bones"+level+!!pictures+!!PEOPLE[pictures]?.hung;
  return material;
}
function crowdOf(kind) {
  if (crowds[kind]) return crowds[kind];
  const {build,room,pictures}=FIGURES[kind], data=new Float32Array(ROW*room*4), picture=new THREE.DataTexture(data,ROW,room,THREE.RGBAFormat,THREE.FloatType);
  picture.minFilter=picture.magFilter=THREE.NearestFilter;
  const bones={value:picture}, mesh=new THREE.InstancedMesh(build(),null,room), looks={};
  const shadow=new THREE.MeshDepthMaterial();
  shadow.onBeforeCompile=shader=>{ shader.uniforms.bones=bones; shader.vertexShader=shader.vertexShader.replace("#include <common>","#include <common>"+BONE_CODE).replace("#include <begin_vertex>",BONE_MOVE); };
  mesh.customDepthMaterial=shadow;
  mesh.receiveShadow=true;
  mesh.castShadow=!FIGURES[kind+"Far"];            // somebody close up throws the shadow of the light shape: nobody can see the difference
  mesh.frustumCulled=false;
  mesh.count=0;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(mesh);
  const crowd={ mesh, data, picture, room, extra:0, dress() { mesh.material=looks[look.level]||=boneMaterial(look.level,bones,pictures); } };
  // Behind those you see stand those who only throw a shadow.
  mesh.onBeforeShadow=()=>{ mesh.count=crowd.shown+crowd.extra; };
  mesh.onAfterShadow=()=>{ mesh.count=crowd.shown; };
  return crowds[kind]=crowd;
}
const dressCrowds=()=>Object.values(crowds).forEach(c=>c.dress());
const onlyShadows=[];                     // who, and a copy of their row
function clearCrowds() { for (const c of Object.values(crowds)) c.mesh.count=c.extra=0; onlyShadows.length=0; }
function sendCrowds() {
  for (const c of Object.values(crowds)) c.shown=c.mesh.count;
  for (const {crowd,matrix,row} of onlyShadows) {
    const at=crowd.shown+crowd.extra;
    if (at>=crowd.room) continue;
    crowd.extra++; crowd.mesh.instanceMatrix.array.set(matrix,at*16); crowd.data.set(row,at*ROW*4);
  }
  for (const c of Object.values(crowds)) {
    if (!(c.mesh.visible=c.shown+c.extra>0)) continue;
    if (!c.mesh.material) c.dress();
    c.mesh.instanceMatrix.needsUpdate=c.picture.needsUpdate=true;
  }
}

// ---------- Bones ----------

const boneM=JOINTS.map(()=>new THREE.Matrix4()), boneLocal=new THREE.Matrix4(), boneTurn=new THREE.Quaternion(), boneAt=new THREE.Vector3(), boneSize=new THREE.Vector3(), boneBack=new THREE.Matrix4();
// One figure: bends[bone] = a turn (quaternion), sizes[bone] = [x,y,z] or nothing, move = [x,y,z] for the hips.
function placeBones(bends,sizes,move,joints=JOINTS) {
  for (let i=0;i<BONE_COUNT;i++) {
    const [x,y,z,parent]=joints[i], size=sizes?.[i];
    boneAt.set(x,y,z);
    if (!i) boneAt.add(move);
    boneSize.set(...(size||[1,1,1]));
    boneLocal.compose(boneAt,bends[i],boneSize).multiply(boneBack.makeTranslation(-x,-y,-z));
    if (parent<0) boneM[i].copy(boneLocal);
    else {
      // A wide chest shouldn't stretch the arms and the head.
      const wide=sizes?.[parent];
      if (wide) boneLocal.premultiply(boneBack.makeTranslation(x*(wide[0]-1),(y-joints[parent][1])*(wide[1]-1),0));
      boneM[i].multiplyMatrices(wide?boneFrames[parent]:boneM[parent],boneLocal);
    }
    if (size) {
      boneLocal.compose(boneAt,bends[i],boneSize.set(1,1,1)).multiply(boneBack.makeTranslation(-x,-y,-z));
      if (parent<0) boneFrames[i].copy(boneLocal);
      else boneFrames[i].multiplyMatrices(sizes[parent]?boneFrames[parent]:boneM[parent],boneLocal);
    } else boneFrames[i].copy(boneM[i]);
  }
}
const boneFrames=JOINTS.map(()=>new THREE.Matrix4());
// The survivor owns a lot of clothes. Only what is worn gets drawn; two people dressed differently need it all.
function wearOnly(crowd,parts,row) {
  if (crowd.worn===parts || crowd.worn===-1) return;
  const g=crowd.mesh.geometry, bone=g.attributes.bone;
  crowd.closet||=g.index.array;
  crowd.worn=row?-1:parts;
  const list=row?crowd.closet:crowd.closet.filter((_,i)=>{ const p=bone.getW(crowd.closet[i-i%3]); return p<.5 || Math.floor(parts/2**p)%2; });
  g.setIndex(new THREE.BufferAttribute(list,1));
}
function drawFigure(kind,matrix,{dyes,parts,flash=0,fade=0,filth=0}) {
  const crowd=crowdOf(kind), row=crowd.mesh.count;
  if (row>=crowd.room) return;
  if (kind==="survivor") wearOnly(crowd,parts,row);
  crowd.mesh.count++;
  crowd.mesh.instanceMatrix.array.set(matrix.elements,row*16);
  const out=crowd.data;
  let o=row*ROW*4;
  for (let i=0;i<BONE_COUNT;i++) {
    const e=boneM[i].elements;
    for (let r=0;r<3;r++) { out[o++]=e[r]; out[o++]=e[4+r]; out[o++]=e[8+r]; out[o++]=e[12+r]; }
  }
  for (let i=0;i<DYES;i++) { const c=dyes[i]||dyes[0]; out[o++]=c.r; out[o++]=c.g; out[o++]=c.b; out[o++]=1; }
  out[o++]=parts; out[o++]=flash; out[o++]=fade; out[o++]=filth;
  if (!crowd.mesh.castShadow && sun.castShadow) onlyShadows.push({crowd:crowdOf(kind+"Far"),matrix:matrix.elements.slice(),row:out.slice(row*ROW*4,(row+1)*ROW*4)});
}
