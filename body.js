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
// An arm or a leg is the same on both sides.
const both=make=>{ make(1,"L"); make(-1,"R"); };
function limb(f,s,side,{upper,fore,joint,end,sleeve=0,hem=0,...look},leg) {
  const [top,low,out]=leg?[JOINTS[B["thigh"+side]],JOINTS[B["shin"+side]],JOINTS[B["foot"+side]]]:[JOINTS[B["arm"+side]],JOINTS[B["fore"+side]],[s*.254,.88,.01]];
  const a=leg?B["thigh"+side]:B["arm"+side], b=leg?B["shin"+side]:B["fore"+side], root=leg?B.hips:B.chest, g=sleeve;
  const at=(y,p,q)=>{ const t=(p[1]-y)/(p[1]-q[1]); return [p[0]+(q[0]-p[0])*t,p[2]+(q[2]-p[2])*t]; };
  const ring=(y,w,d,p,q,...bones)=>[y,w+g,d+g,...at(y,p,q),...bones];
  const high=top[1], mid=low[1], low2=end??out[1], span=high-mid, down=mid-low2;
  f.tube([
    ring(high+(leg?.05:.045),upper*(leg?1.02:.62),upper*(leg?1.15:.7),top,low,a,root,leg?.5:.35),
    ring(high-(leg?.02:.01),upper*(leg?1.1:1.04),upper*1.2,top,low,a,root,leg?.25:.1),
    ring(high-span*.42,upper*.98,upper*1.05,top,low,a),
    ring(mid+span*.16,joint*1.03,joint*1.06,top,low,a,b,.12),
    ring(mid,joint,joint*1.08,top,low,a,b,.5),
    ring(mid-down*.14,joint*1.02,joint*1.05,low,out,b,a,.12),
    ring(mid-down*.4,fore*(leg?1.12:1.08),fore*(leg?1.2:1.1),low,out,b),
    ring(low2,fore*(1+hem),fore*(1+hem),low,out,b),
  ],look);
}

// ---------- The people ----------

// Which clothes a figure can wear. A figure's number says which ones it has on.
const PARTS={ base:0, hair:1, longHair:2, cap:3, helmet:4, jacket:5, vest:6, pack:7, bigPack:8, lamp:9, guards:10, trail:11, scarf:12, hood:13, hiVis:14, bib:15,
  hardHat:16, bareArm:17, sleeve:18, plates:19, sacs:20, horn:21, mask:22, growth:23 };
const DYE={ skin:1, coat:2, legs:3, boots:4, hair:5, trim:6 };

function torso(f,grow,look) {
  const w=(y,a,b,z=0,...bones)=>[y,a+grow,b+grow,0,z,...bones];
  f.tube([w(.845,.15,.115,0,0),w(.92,.172,.128,0,0),w(1.0,.168,.123,0,0,1,.3),w(1.09,.16,.118,0,1,0,.4),w(1.2,.183,.13,.004,1),w(1.33,.218,.15,.008,1),w(1.42,.222,.138,0,1),w(1.482,.172,.108,-.006,1),w(1.53,.09,.08,0,1)],{sides:12,square:.12,...look});
}
function headShape(f,{skin=DYE.skin,jaw=1}={}) {
  const h=B.head, r=(y,w,d,z)=>[y,w,d,0,z,h];
  f.tube([[1.47,.066,.066,0,-.005,1],[1.56,.06,.064,0,.003,1,h,.5],r(1.585,.062*jaw,.075,.02),r(1.615,.078*jaw,.094,.022),r(1.67,.093,.112,.012),r(1.73,.1,.118,.004),r(1.79,.101,.117,-.002),r(1.845,.088,.1,-.006),r(1.88,.056,.064,-.008),r(1.892,.02,.024,-.008)],{sides:12,dye:skin,surface:"plain"});
  // Nose, brows, eyes under lids, ears, mouth and chin
  f.tube([[1.678,.019,.016,0,.128,h],[1.688,.021,.026,0,.124,h],[1.72,.012,.016,0,.116,h],[1.755,.011,.01,0,.112,h]],{sides:6,dye:skin,surface:"plain"});
  both(s=>{ f.box(.034,.017,.01,s*.041,1.727,.108,{bone:h,color:0xd8d2c4,surface:"plain",turn:[0,s*16,0]});
    f.box(.014,.017,.012,s*.039,1.727,.1095,{bone:h,color:0x2a1f16,surface:"plain",turn:[0,s*16,0]});
    f.box(.04,.008,.016,s*.041,1.738,.109,{bone:h,dye:skin,color:0xc2b0a6,surface:"plain",turn:[0,s*16,0]});
    f.box(.04,.006,.012,s*.041,1.717,.108,{bone:h,dye:skin,color:0xdccabe,surface:"plain",turn:[0,s*16,0]});
    f.box(.048,.012,.018,s*.042,1.755,.111,{bone:h,dye:DYE.hair,color:0x9a9a9a,surface:"plain",turn:[0,s*16,s*-5]});
    f.tube([[1.688,.01,.014,s*.1,-.004,h],[1.71,.013,.02,s*.103,-.006,h],[1.735,.014,.022,s*.105,-.008,h],[1.75,.008,.012,s*.103,-.006,h]],{sides:6,dye:skin,color:0xe6d8d0,surface:"plain"}); });
  f.box(.05,.008,.014,0,1.648,.1185,{bone:h,color:0x5a372d,surface:"plain"}); f.box(.04,.011,.014,0,1.638,.118,{bone:h,dye:skin,color:0xd8b0a4,surface:"plain",turn:[-14,0,0]});
}
// Stubble and a jaw line for the survivor.
const stubble=f=>f.tube([[1.584,.05,.072,0,.024,B.head],[1.614,.0795,.097,0,.022,B.head],[1.655,.0932,.1112,0,.013,B.head]],{sides:12,dye:DYE.hair,color:0xffffff,surface:"plain",caps:false});
function legsAndBoots(f,{shin=true}={}) {
  both((s,side)=>{
    limb(f,s,side,{upper:.09,joint:.066,fore:.056,end:.15,hem:.12,dye:DYE.legs,sides:9,square:.1},true);
    // Cargo pocket, and a boot that bends with the foot.
    f.box(.03,.13,.12,s*.193,.66,.0,{bone:B["thigh"+side],dye:DYE.legs,color:0xdadada});
    f.box(.034,.03,.124,s*.194,.725,.0,{bone:B["thigh"+side],dye:DYE.legs,color:0xb8b8b8});
    const foot=B["foot"+side], shinB=B["shin"+side], x=s*.102;
    f.tube([[.27,.07,.078,x,-.004,shinB],[.2,.069,.078,x,-.004,shinB],[.13,.062,.074,x,0,foot,shinB,.5],[.06,.06,.09,x,.012,foot]],{sides:9,dye:DYE.boots,surface:"plain",caps:false});
    f.tube([[-.098,.03,.03,x,.055,foot],[-.085,.054,.052,x,.055,foot],[.0,.06,.062,x,.062,foot],[.09,.066,.048,x,.048,foot],[.16,.058,.036,x,.036,foot],[.19,.026,.02,x,.03,foot]],{axis:"z",sides:9,square:.35,dye:DYE.boots,surface:"plain"});
    f.box(.125,.024,.27,x,.012,.045,{bone:foot,color:0x1c1a18,surface:"plain"});
  });
}
function hands(f,look) {
  both((s,side)=>{
    const b=B["fore"+side], x=s*.254;
    f.tube([[.9,.036,.036,x,.01,b],[.865,.038,.046,x,.014,b],[.82,.034,.052,x,.02,b],[.775,.028,.044,x,.028,b],[.752,.016,.028,x,.034,b]],{sides:7,surface:"plain",...look});
    f.tube([[.862,.014,.014,x-s*.012,.055,b],[.83,.014,.014,x-s*.018,.075,b],[.8,.01,.01,x-s*.02,.082,b]],{sides:5,surface:"plain",...look});
  });
}
function buildSurvivor() {
  const f=new Figure(), P=PARTS;
  headShape(f);
  stubble(f);
  legsAndBoots(f);
  // A shirt under everything, with rolled cuffs, and gloves.
  torso(f,0,{color:0x8c8676});
  both((s,side)=>limb(f,s,side,{upper:.058,joint:.047,fore:.041,end:.9,color:0x8c8676,sides:8}));
  hands(f,{color:0x3b372f});
  f.tube([[.905,.18,.137,0,0,0],[.945,.182,.139,0,0,0]],{sides:12,square:.12,color:0x2b2521,surface:"plain",caps:false});
  f.box(.06,.045,.02,0,.925,.142,{bone:0,color:0xa08a55,surface:"metal"});
  both(s=>f.box(.09,.09,.055,s*.15,.9,.115,{bone:0,color:0x5b5038,turn:[0,s*38,0]}));
  // Hair, cap, helmet
  const h=B.head;
  f.tube([[1.7,.103,.105,0,-.03,h],[1.77,.11,.122,0,-.012,h],[1.84,.1,.112,0,-.006,h],[1.895,.066,.075,0,-.008,h],[1.915,.02,.02,0,-.01,h]],{sides:11,dye:DYE.hair,part:P.hair,caps:false});
  f.box(.17,.04,.05,.01,1.838,.088,{bone:h,dye:DYE.hair,part:P.hair,turn:[24,0,6]});
  f.tube([[1.785,.109,.121,0,-.004,h],[1.84,.112,.122,0,-.004,h],[1.9,.088,.098,0,-.006,h],[1.925,.03,.034,0,-.008,h]],{sides:11,dye:DYE.trim,part:P.cap});
  f.box(.17,.014,.1,0,1.79,.15,{bone:h,dye:DYE.trim,color:0xc8c8c8,part:P.cap,turn:[12,0,0]});
  f.tube([[1.7,.118,.128,0,-.03,h],[1.76,.124,.136,0,-.012,h],[1.84,.12,.132,0,-.008,h],[1.905,.088,.097,0,-.008,h],[1.935,.03,.034,0,-.008,h]],{sides:12,color:0x4d5444,surface:"metal",part:P.helmet});
  f.box(.21,.02,.05,0,1.775,.125,{bone:h,color:0x3a3f35,surface:"metal",part:P.helmet}); both(s=>f.box(.012,.1,.02,s*.108,1.67,.03,{bone:h,color:0x2b2723,part:P.helmet}));
  f.box(.045,.04,.03,0,1.84,.135,{bone:h,color:0x22262a,surface:"metal",part:P.lamp}); f.box(.03,.026,.012,0,1.84,.155,{bone:h,color:0xfff0c8,surface:"glow",part:P.lamp}); f.tube([[1.815,.122,.134,0,-.006,h],[1.845,.122,.133,0,-.006,h]],{sides:11,color:0x2b2f31,part:P.lamp,caps:false});
  // Jacket with collar, zip and pockets
  torso(f,.021,{dye:DYE.coat,part:P.jacket});
  both((s,side)=>{ limb(f,s,side,{upper:.066,joint:.056,fore:.05,end:.915,hem:.06,dye:DYE.coat,sides:8,part:P.jacket});
    f.box(.095,.09,.024,s*.1,1.3,.158,{bone:1,dye:DYE.coat,color:0xd2d2d2,part:P.jacket}); f.box(.1,.026,.03,s*.1,1.342,.16,{bone:1,dye:DYE.coat,color:0xb4b4b4,part:P.jacket});
    f.box(.012,.07,.09,s*.308,1.385,.0,{bone:B["arm"+side],dye:DYE.trim,part:P.jacket}); });
  f.box(.016,.52,.012,0,1.18,.155,{bone:1,color:0x25272a,surface:"metal",part:P.jacket});
  // A field technician's webbing: straps, pouches and a coil of wire on the back.
  both(s=>{ f.box(.045,.44,.02,s*.115,1.28,.166,{bone:1,color:0x6b5c40,turn:[-3,0,s*5]}); f.box(.05,.02,.2,s*.13,1.5,.02,{bone:1,color:0x6b5c40,turn:[0,0,-s*16]}); f.box(.045,.46,.02,s*.1,1.27,-.158,{bone:1,color:0x6b5c40,turn:[3,0,s*-8]});
    f.box(.085,.1,.05,s*.105,1.115,.17,{bone:1,color:0x7a6847}); f.box(.09,.03,.056,s*.105,1.16,.172,{bone:1,color:0x5e4f35}); });
  f.tube([[1.04,.2,.152,0,0,1],[1.08,.201,.153,0,0,1]],{sides:12,square:.15,color:0x57492f,caps:false});
  f.box(.06,.11,.045,.2,1.4,.13,{bone:1,color:0x2c3234,surface:"plain",turn:[0,30,0]}); f.box(.01,.14,.01,.215,1.5,.12,{bone:1,color:0x1c2022,surface:"plain"});
  f.tube([[1.475,.112,.1,0,-.004,1],[1.55,.1,.094,0,-.006,1],[1.565,.088,.082,0,-.006,1]],{sides:11,dye:DYE.coat,color:0xc4c4c4,part:P.jacket,caps:false});
  f.tube([[1.5,.105,.098,0,.004,1],[1.55,.1,.1,0,.008,1],[1.585,.088,.092,0,.01,1]],{sides:11,dye:DYE.trim,part:P.scarf,caps:false}); f.box(.07,.17,.03,.05,1.41,.165,{bone:1,dye:DYE.trim,part:P.scarf,turn:[-4,0,8]});
  // Plate vest
  f.tube([[1.03,.2,.158,0,0,1],[1.12,.207,.168,0,.002,1],[1.32,.222,.178,0,.006,1],[1.42,.2,.166,0,.002,1]],{sides:12,square:.3,color:0x3f453f,part:P.vest});
  f.box(.25,.27,.035,0,1.24,.18,{bone:1,color:0x555b52,surface:"metal",part:P.vest}); both(s=>{ f.box(.075,.12,.045,s*.09,1.1,.19,{bone:1,color:0x6d6248,part:P.vest}); f.box(.06,.12,.3,s*.13,1.475,0,{bone:1,color:0x3f453f,part:P.vest,turn:[0,0,-s*14]}); });
  // Packs
  f.box(.31,.4,.17,0,1.26,-.235,{bone:1,color:0x6b5a40,part:P.pack}); f.box(.33,.12,.19,0,1.46,-.235,{bone:1,color:0x57502f,part:P.pack,turn:[-6,0,0]}); f.box(.22,.17,.07,0,1.17,-.345,{bone:1,color:0x7d6a4b,part:P.pack}); f.box(.05,.05,.02,0,1.24,-.385,{bone:1,color:0xd9782c,part:P.pack});
  f.box(.33,.48,.19,0,1.27,-.245,{bone:1,color:0x4e5640,part:P.bigPack}); f.box(.35,.12,.215,0,1.53,-.24,{bone:1,color:0x3f4634,part:P.bigPack,turn:[-7,0,0]}); both(s=>f.box(.075,.22,.13,s*.2,1.16,-.24,{bone:1,color:0x5c6449,part:P.bigPack})); f.box(.4,.11,.11,0,1.0,-.26,{bone:1,color:0x8a7c58,part:P.bigPack}); f.box(.04,.26,.02,.09,1.29,-.345,{bone:1,color:0xd9782c,part:P.bigPack});
  for (const part of [P.pack,P.bigPack]) both(s=>f.box(.038,.36,.02,s*.115,1.34,.165,{bone:1,color:0x3a352b,part,turn:[0,0,s*4]}));
  // Padded trousers, trail boots
  both((s,side)=>{ f.box(.13,.15,.05,s*.1,.5,.075,{bone:B["shin"+side],color:0x3b403d,surface:"metal",part:P.guards}); f.box(.12,.2,.035,s*.1,.33,.075,{bone:B["shin"+side],color:0x4a4f49,surface:"metal",part:P.guards}); f.box(.13,.2,.04,s*.103,.72,.095,{bone:B["thigh"+side],color:0x474c44,part:P.guards});
    f.tube([[.33,.078,.086,s*.102,-.004,B["shin"+side]],[.22,.078,.088,s*.102,-.004,B["shin"+side]],[.15,.075,.086,s*.102,-.002,B["shin"+side]]],{sides:9,color:0x5a4330,surface:"plain",part:P.trail,caps:false}); f.box(.135,.03,.29,s*.102,.016,.046,{bone:B["foot"+side],color:0x7a3d1d,surface:"plain",part:P.trail}); });
  return f.geometry();
}
function buildInfected(detail) {
  const f=new Figure(detail,.42), P=PARTS, h=B.head;
  headShape(f,{jaw:.92});
  both(s=>f.box(.03,.014,.012,s*.041,1.727,.12,{bone:h,color:0xd8cf9a,surface:"glow",turn:[0,s*14,0]}));       // pale eyes catch the light
  f.box(.06,.026,.02,0,1.636,.108,{bone:h,color:0x2a1d18,surface:"plain"});
  legsAndBoots(f);
  torso(f,.004,{dye:DYE.coat});
  f.tube([[.2,.06,.066,.102,-.004,B.shinL],[.3,.061,.067,.102,-.003,B.shinL],[.37,.058,.064,.101,0,B.shinL]],{sides:8,dye:DYE.skin,color:0xb8b8b8,surface:"plain",caps:false});
  f.tube([[.36,.074,.08,.101,0,B.shinL],[.42,.066,.072,.1,.002,B.shinL]],{sides:7,dye:DYE.legs,color:0x8a8a8a,caps:false});
  f.box(.085,.05,.07,0,1.605,.085,{bone:h,dye:DYE.skin,color:0xb0b0b0,surface:"plain",turn:[18,0,0]});
  f.box(.07,.14,.012,.09,1.02,.142,{bone:0,color:0x3a2f26,turn:[0,10,-14]});
  f.box(.09,.2,.012,-.05,1.2,.141,{bone:1,dye:DYE.coat,color:0x6a6a6a,turn:[0,0,24]});                          // a tear
  both((s,side)=>{ limb(f,s,side,{upper:.055,joint:.045,fore:.038,end:.9,dye:DYE.skin,surface:"plain",sides:7}); });
  hands(f,{dye:DYE.skin,color:0xd8d8d8});
  // Sleeves: long ones, or torn short ones
  both((s,side)=>{ limb(f,s,side,{upper:.063,joint:.054,fore:.047,end:.95,hem:.15,dye:DYE.coat,sides:7,part:P.sleeve});
    const a=JOINTS[B["arm"+side]]; f.tube([[1.49,.04,.05,a[0],0,B["arm"+side],1,.35],[1.43,.068,.075,a[0],0,B["arm"+side],1,.1],[1.33,.066,.07,a[0]+s*.006,0,B["arm"+side]],[1.27,.07,.072,a[0]+s*.01,0,B["arm"+side]]],{sides:7,dye:DYE.coat,part:P.bareArm,caps:false}); });
  f.tube([[1.72,.104,.105,0,-.026,h],[1.79,.109,.119,0,-.012,h],[1.85,.097,.108,0,-.008,h],[1.9,.06,.07,0,-.01,h],[1.912,.02,.02,0,-.01,h]],{sides:9,dye:DYE.hair,part:P.hair,caps:false});
  f.tube([[1.47,.1,.05,0,-.09,h],[1.6,.112,.075,0,-.06,h],[1.76,.113,.12,0,-.016,h],[1.85,.1,.11,0,-.008,h],[1.905,.05,.06,0,-.01,h]],{sides:9,dye:DYE.hair,part:P.longHair});
  f.tube([[1.785,.107,.119,0,-.004,h],[1.85,.108,.118,0,-.006,h],[1.905,.07,.08,0,-.008,h]],{sides:9,dye:DYE.trim,part:P.cap}); f.box(.16,.013,.09,0,1.79,.145,{bone:h,dye:DYE.trim,part:P.cap,turn:[14,0,0]});
  f.tube([[1.79,.142,.158,0,.004,h],[1.8,.12,.132,0,0,h],[1.86,.114,.126,0,-.004,h],[1.92,.07,.08,0,-.006,h]],{sides:10,color:0xc08a2e,surface:"plain",part:P.hardHat});
  f.tube([[1.46,.125,.115,0,-.03,1],[1.6,.118,.12,0,-.035,h],[1.76,.121,.128,0,-.028,h],[1.86,.106,.115,0,-.02,h],[1.91,.05,.06,0,-.02,h]],{sides:10,dye:DYE.coat,color:0xcfcfcf,part:P.hood,caps:false});
  torso(f,.02,{dye:DYE.trim,part:P.jacket}); f.box(.15,.56,.02,0,1.18,.153,{bone:1,dye:DYE.coat,part:P.jacket}); both((s,side)=>limb(f,s,side,{upper:.066,joint:.057,fore:.05,end:.93,hem:.1,dye:DYE.trim,sides:7,part:P.jacket}));
  f.tube([[1.0,.195,.148,0,0,1],[1.2,.206,.156,0,.004,1],[1.42,.214,.15,0,0,1]],{sides:10,color:0xb5602a,part:P.hiVis,caps:false}); for (const y of [1.08,1.24]) f.tube([[y,.21,.163,0,.003,1],[y+.04,.212,.165,0,.003,1]],{sides:10,color:0xb9b9a4,surface:"plain",part:P.hiVis,caps:false});
  f.box(.24,.27,.02,0,1.2,.15,{bone:1,dye:DYE.legs,part:P.bib}); both(s=>f.box(.035,.34,.02,s*.09,1.4,.135,{bone:1,dye:DYE.legs,part:P.bib,turn:[-12,0,s*3]})); f.tube([[.9,.19,.146,0,0,0],[1.06,.182,.14,0,0,1,0,.4]],{sides:10,dye:DYE.legs,part:P.bib,caps:false});
  // Warden: riot plates and a cracked visor
  f.tube([[1.0,.215,.17,0,0,1],[1.25,.24,.195,0,.01,1],[1.45,.235,.17,0,0,1]],{sides:10,square:.35,color:0x3a4145,surface:"metal",part:P.plates}); f.box(.3,.09,.02,0,1.36,.205,{bone:1,color:0x9a9f98,surface:"plain",part:P.plates});
  both((s,side)=>{ f.tube([[1.53,.05,.06,s*.24,0,B["arm"+side]],[1.47,.1,.11,s*.245,0,B["arm"+side]],[1.33,.1,.1,s*.25,0,B["arm"+side]]],{sides:8,color:0x42494d,surface:"metal",part:P.plates}); f.box(.14,.33,.05,s*.1,.33,.09,{bone:B["shin"+side],color:0x3a4145,surface:"metal",part:P.plates}); f.box(.09,.26,.11,s*.24,1.02,.02,{bone:B["fore"+side],color:0x42494d,surface:"metal",part:P.plates}); });
  f.tube([[1.62,.13,.14,0,-.01,h],[1.72,.135,.15,0,0,h],[1.84,.13,.142,0,-.004,h],[1.92,.08,.09,0,-.006,h]],{sides:10,color:0x343b3f,surface:"metal",part:P.plates}); f.box(.2,.09,.02,0,1.72,.15,{bone:h,color:0x86a0a6,surface:"plain",part:P.plates});
  // Surger: charged sacs. Howler: a swollen throat and torn horn speaker. Lab ones: visor and tubes. Growth for the big ones.
  for (const [x,y,z,r,b] of [[.09,1.36,-.15,.09,1],[-.1,1.24,-.15,.11,1],[.02,1.12,.14,.1,1],[-.13,1.4,.1,.07,1],[.23,1.36,.05,.06,3],[-.23,1.05,.03,.06,6]]) f.tube([[y-r,.01,.01,x,z,b],[y-r*.6,r*.8,r*.8,x,z,b],[y,r,r,x,z,b],[y+r*.6,r*.8,r*.8,x,z,b],[y+r,.01,.01,x,z,b]],{sides:7,color:0xffa23c,surface:"glow",part:P.sacs,caps:false});
  f.tube([[1.45,.09,.08,0,.05,1],[1.52,.115,.11,0,.075,1,h,.4],[1.59,.085,.08,0,.06,h]],{sides:9,dye:DYE.skin,color:0xffb9a0,surface:"plain",part:P.horn}); f.tube([[.0,.05,.05,.0,1.62,1],[.1,.07,.07,0,1.64,1],[.26,.17,.17,0,1.68,1]].map(([a,w,d,x,z,b])=>[a-.3,w,d,x+.16,z,b]),{axis:"z",sides:9,color:0x9d9b8d,surface:"metal",part:P.horn});
  f.box(.21,.07,.05,0,1.735,.1,{bone:h,color:0x22292c,surface:"metal",part:P.mask}); f.box(.17,.022,.014,0,1.737,.13,{bone:h,color:0x59d0e8,surface:"glow",part:P.mask}); both(s=>f.tube([[1.62,.018,.018,s*.07,.09,h],[1.52,.018,.018,s*.1,.13,1],[1.3,.018,.018,s*.12,.17,1]],{sides:5,color:0x35413f,surface:"plain",part:P.mask}));
  for (const [x,y,z,r,b] of [[.2,1.5,-.05,.12,1],[-.17,1.54,-.08,.15,1],[-.24,1.32,0,.1,5],[.05,1.38,-.18,.15,1]]) f.tube([[y-r,.02,.02,x,z,b],[y-r*.3,r,r*.9,x,z,b],[y+r*.5,r*.75,r*.7,x,z,b],[y+r,.02,.02,x,z,b]],{sides:6,dye:DYE.skin,color:0xb0a08a,surface:"stone",part:P.growth,caps:false});
  return f.geometry();
}

// ---------- Drawing many of them ----------

const FIGURES={ survivor:{build:()=>readFigure("hero"),pictures:"hero",room:12}, infected:{build:()=>buildInfected(1),room:90}, infectedFar:{build:()=>buildInfected(.55),room:200} };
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
function readFigure(name) {
  const {corners,sides,shape}=PEOPLE[name], raw=Uint8Array.from(atob(shape),c=>c.charCodeAt(0)).buffer, g=new THREE.BufferGeometry();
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
  put("surf",3,(l,o,i)=>{ l[o]=map[i*2]/65535; l[o+1]=map[i*2+1]/65535; l[o+2]=9; });
  put("bone",4,(l,o,i)=>{ l[o]=use[i*5]; l[o+1]=use[i*5+1]; l[o+2]=use[i*5+2]/255; l[o+3]=use[i*5+3]; });
  put("dye",1,(l,o,i)=>{ l[o]=use[i*5+4]; });
  put("edge",4,(l,o)=>l.fill(9,o,o+4));
  g.setIndex(new THREE.BufferAttribute(take(Uint16Array,sides),1));
  return g;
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
function boneMaterial(level,bones,pictures) {
  const material=surfaceMaterial(level,false), before=material.onBeforeCompile;
  material.onBeforeCompile=shader=>{
    before(shader);
    shader.uniforms.bones=bones;
    if (pictures) {
      Object.assign(shader.uniforms,picturesOf(pictures));
      shader.fragmentShader=shader.fragmentShader.replace("#include <common>","#include <common>\nuniform sampler2D photo,relief; vec4 fine;")
        .replace("vec3 base=diffuseColor.rgb","vec4 shown=texture2D(photo,vSurf.xy); fine=texture2D(relief,vSurf.xy);\n      if(shown.a<.4) discard;\n      diffuseColor.rgb*=shown.rgb;\n      vec3 base=diffuseColor.rgb")
        .replace("float roughnessFactor=","float roughnessFactor=layer>8.5?fine.b:")
        .replace("vec2 bump=(grain.gb*2.-1.)","if(layer>8.5) grain.gb=vec2(fine.r,1.-fine.g);\n      vec2 bump=(grain.gb*2.-1.)");
    }
    shader.vertexShader=shader.vertexShader.replace("#include <common>","#include <common>"+BONE_CODE+"\nvarying vec2 vFate;")
      .replace("#include <beginnormal_vertex>","vec3 objectNormal=normalize(vec3(dot(boneRow(0).xyz,normal),dot(boneRow(1).xyz,normal),dot(boneRow(2).xyz,normal)));")
      .replace("#include <begin_vertex>",BONE_MOVE+"\nvFate=cellAt("+(ROW-1)+").yz;")
      .replace("#include <color_vertex>","#include <color_vertex>\nif(dye>.5) vColor.rgb*=cellAt("+(BONE_COUNT*3-1)+"+int(dye+.5)).rgb;");
    // A flash when hit, and falling apart into dust at the end.
    shader.fragmentShader=shader.fragmentShader.replace("#include <common>","#include <common>\nvarying vec2 vFate;")
      .replace("#include <color_fragment>",`#include <color_fragment>
        if(vFate.y>.001 && fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<vFate.y) discard;`)
      .replace("#include <opaque_fragment>","outgoingLight+=vec3(1.,.72,.42)*vFate.x;\n#include <opaque_fragment>");
  };
  material.customProgramCacheKey=()=>"bones"+level+!!pictures;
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
  mesh.castShadow=mesh.receiveShadow=true;
  mesh.frustumCulled=false;
  mesh.count=0;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(mesh);
  return crowds[kind]={ mesh, data, picture, room, dress() { mesh.material=looks[look.level]||=boneMaterial(look.level,bones,pictures); } };
}
const dressCrowds=()=>Object.values(crowds).forEach(c=>c.dress());
function clearCrowds() { for (const c of Object.values(crowds)) c.mesh.count=0; }
function sendCrowds() {
  for (const c of Object.values(crowds)) {
    if (!(c.mesh.visible=c.mesh.count>0)) continue;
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
function drawFigure(kind,matrix,{dyes,parts,flash=0,fade=0}) {
  const crowd=crowdOf(kind), row=crowd.mesh.count;
  if (row>=crowd.room) return;
  crowd.mesh.count++;
  crowd.mesh.instanceMatrix.array.set(matrix.elements,row*16);
  const out=crowd.data;
  let o=row*ROW*4;
  for (let i=0;i<BONE_COUNT;i++) {
    const e=boneM[i].elements;
    for (let r=0;r<3;r++) { out[o++]=e[r]; out[o++]=e[4+r]; out[o++]=e[8+r]; out[o++]=e[12+r]; }
  }
  for (let i=0;i<DYES;i++) { const c=dyes[i]||dyes[0]; out[o++]=c.r; out[o++]=c.g; out[o++]=c.b; out[o++]=1; }
  out[o++]=parts; out[o++]=flash; out[o++]=fade; out[o++]=0;
}
