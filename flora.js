// Trees, bushes, grass and rocks. Leaves are cards with a painted picture; the painting is done here too.

// ---------- The leaf pictures: twelve little paintings on one sheet ----------

const LEAF={branch:0,broad:1,small:2,fern:3,reeds:4,weed:5,twigs:6,bark:7,litter:8,ivy:9,needles:10,sprig:11};
let leafSheet=null;
function leafPictures() {
  if(leafSheet) return leafSheet;
  const n=256,sharp=HIGH.has(look.level)?2:1,canvas=document.createElement("canvas"),r=landscapeSeed(911);
  canvas.width=n*4*sharp; canvas.height=n*3*sharp;
  const c=canvas.getContext("2d",{willReadFrequently:true});
  c.scale(sharp,sharp);
  const grey=(v,warm=0)=>`rgb(${Math.round(v*(1+warm*.12))},${Math.round(v)},${Math.round(v*(.8-warm*.12))})`;
  const line=(x,y,x2,y2,w,color)=>{ c.strokeStyle=color; c.lineWidth=w; c.beginPath(); c.moveTo(x,y); c.lineTo(x2,y2); c.stroke(); };
  const leaf=(x,y,long,wide,turn,color)=>{ c.fillStyle=color; c.beginPath(); c.ellipse(x,y,long,wide,turn,0,7); c.fill(); };
  const cell=(i,paint)=>{ c.save(); c.translate(i%4*n,Math.floor(i/4)*n); c.beginPath(); c.rect(1,1,n-2,n-2); c.clip(); c.lineCap="round"; paint(); c.restore(); };
  // A fir branch from above: base at the bottom, tip at the top, with gaps between the side twigs.
  const branch=(wide,twigs)=>()=>{
    const needles=(x,y,x2,y2,long,v)=>{
      const far=Math.hypot(x2-x,y2-y),a=Math.atan2(y2-y,x2-x);
      line(x,y,x2,y2,2.4,grey(74,2));
      for(let k=0;k<far;k+=2.1) for(const s of [-1,1]) {
        const t=k/far,l=long*(1-t*.55)*(.7+.5*r()),b=a+s*(.62+.3*r()),px=x+(x2-x)*t,py=y+(y2-y)*t;
        line(px,py,px+Math.cos(b)*l,py+Math.sin(b)*l,1.9,grey(v*(.62+.62*r())*(.8+.35*t)));
      }
    };
    line(128,255,128,14,5,grey(66,2));
    for(let i=0;i<twigs;i++) for(const s of [-1,1]) {
      const t=(i+.3*r())/twigs,y=246-t*214,reach=wide*Math.pow(1-t,.75)*(.78+.34*r())+9;
      needles(128,y,128+s*reach,y-reach*(.42+.25*r()),13,150+40*r());
    }
    needles(128,120,128,6,14,190);
  };
  cell(0,branch(112,11));
  cell(10,branch(80,14));
  // A pointed leaf, one half lighter than the other, as the light catches it.
  const blade=(x,y,long,wide,turn,v,warm)=>{
    const u=Math.cos(turn),w=Math.sin(turn),tip=[x+u*long,y+w*long],at=(s,t)=>[x+u*long*t-w*wide*s,y+w*long*t+u*wide*s];
    for(const s of [-1,1]) {
      c.fillStyle=grey(v*(s>0?1.12:.86),warm);
      c.beginPath(); c.moveTo(x-u*long*.7,y-w*long*.7); c.quadraticCurveTo(...at(s*1.5,-.1),...tip); c.closePath(); c.fill();
    }
  };
  // Twigs that fork outward from the middle, with leaves on both sides of each.
  const cluster=(twigs,big,spread,stem,loose=.5,plump=.46)=>()=>{
    const list=[];
    for(let i=0;i<twigs;i++) {
      const a=i/twigs*6.283+r()*.5,from=r()*spread*.4,long=spread*(.3+.75*r()),bend=(r()-.5)*1.1,age=i%5/5;
      let x=128+Math.cos(a+r()-.5)*from,y=128+Math.sin(a+r()-.5)*from,turn=a+(r()-.5)*.9;
      for(let k=0;k<long;k+=big*.75) {
        const x2=x+Math.cos(turn)*big*.75,y2=y+Math.sin(turn)*big*.75;
        if(Math.hypot(x2-128,y2-128)>118) break;
        list.push([age+r()*.5,x,y,x2,y2,turn]); x=x2; y=y2; turn+=bend*.1+(r()-.5)*.16;
      }
    }
    list.sort((p,q)=>p[0]-q[0]);
    for(const [age,x,y,x2,y2,turn] of list) {
      line(x,y,x2,y2,stem*.4,grey(64,2));
      const v=70+age*118+26*r(),warm=(r()-.35)*.7;
      for(const s of [-1,1]) if(r()<.94) { const t=turn+s*(.6+loose*r()),l=big*(.65+.55*r()); blade(x+Math.cos(t)*l,y+Math.sin(t)*l,l,l*plump,t,v*(.88+.24*r()),warm); }
    }
  };
  cell(1,cluster(64,8.6,112,3.4,1.9,.66));
  cell(2,cluster(48,10,112,4));
  cell(3,()=>{                                              // a fern frond
    line(128,255,128,8,4,grey(120));
    for(let i=0;i<17;i++) for(const s of [-1,1]) {
      const y=240-i*13.4,reach=Math.sin(Math.min(1,(i+3)/8)*1.57)*(1-i/18.5)*104+8,v=125+60*r();
      for(let k=0;k<11;k++) for(const e of [-1,1]) { const t=(k+.6)/11; leaf(128+s*reach*t,y-reach*t*.4+e*3.4*(1-t*.6),reach/20+2.2,2.5,-s*.38+e*.5,grey(v+k*5)); }
    }
  });
  const stalks=(count,heads)=>()=>{
    for(let i=0;i<count;i++) {
      const x=128+(r()-.5)*96,lean=(r()-.5)*120,tall=120+120*r(),v=95+115*r();
      c.strokeStyle=grey(v,.1); c.lineWidth=heads?1.8:1.5+1.2*r();
      c.beginPath(); c.moveTo(x,255); c.quadraticCurveTo(x+lean*.2,255-tall*.6,x+lean,255-tall); c.stroke();
      if(heads) for(let k=0;k<11;k++) leaf(x+lean+(r()-.5)*9,255-tall+k*3.6-12,3.6,2,r()*3,grey(150+80*r(),1.1));
      if(heads && i%2) leaf(x+lean*.3,255-tall*.45,20,5,lean>0?-.7:.7,grey(v*.9));
    }
  };
  cell(4,stalks(46,false));
  cell(5,stalks(22,true));
  cell(6,()=>{                                              // bare twigs
    const grow=(x,y,a,long,w)=>{
      const x2=x+Math.cos(a)*long,y2=y+Math.sin(a)*long;
      line(x,y,x2,y2,w,grey(110+50*r(),1));
      if(long>12) for(const s of [-1,1,0]) grow(x+(x2-x)*(s?.45+r()*.5:1),y+(y2-y)*(s?.45+r()*.5:1),a+s*(.4+r()*.5)+(r()-.5)*.2,long*(s?.62:.7),Math.max(1.8,w*.68));
    };
    grow(128,254,-1.57,72,8);
  });
  cell(7,()=>{                                              // bark: rough on the left, birch on the right
    c.fillStyle=grey(122,.3); c.fillRect(0,0,128,256);
    for(let i=0;i<900;i++) { const x=r()*128,y=r()*256,deep=i%3===0; line(x,y,x+(r()-.5)*6,y+8+r()*(deep?26:14),deep?1+1.6*r():1+r(),grey(deep?84+20*r():112+46*r(),.2+.3*r())); }
    c.fillStyle="rgb(214,210,198)"; c.fillRect(128,0,128,256);
    for(let i=0;i<90;i++) { const x=130+r()*126,y=r()*256; line(x,y,x+5+r()*22,y+(r()-.5)*3,1+r()*2.6,grey(55+100*r())); }
  });
  cell(8,()=>{                                              // fallen leaves
    for(let i=0;i<330;i++) {
      const a=r()*6.283,far=Math.pow(r(),.7)*122;
      leaf(128+Math.cos(a)*far,128+Math.sin(a)*far,3.4+2.4*r(),2+1.1*r(),r()*3,grey(84+118*r()*(.6+.4*r()),r()*1.3-.5));
    }
  });
  cell(9,()=>{                                              // ivy hanging from the top edge
    for(let i=0;i<15;i++) {
      let x=10+i*17,y=0; const end=70+r()*180;
      while(y<end) { const x2=x+(r()-.5)*15,y2=y+9; line(x,y,x2,y2,2.5,grey(80,1)); for(let k=0;k<3;k++) leaf(x+(r()-.5)*22,y+(r()-.5)*11,7.5,5.5,r()*3,grey(85+130*r())); x=x2; y=y2; }
    }
  });
  cell(11,cluster(26,8.5,108,4));
  const pixels=c.getImageData(0,0,canvas.width,canvas.height).data, data=new Uint8Array(pixels.length);
  // Give the empty parts a leaf color too, or a bright rim shows around every leaf from far away.
  for(let i=0;i<pixels.length;i+=4) {
    const a=pixels[i+3]/255;
    for(let k=0;k<3;k++) data[i+k]=pixels[i+k]*a+[128,125,98][k]*(1-a);
    data[i+3]=pixels[i+3];
  }
  leafSheet=new THREE.DataTexture(data,canvas.width,canvas.height);
  leafSheet.colorSpace=THREE.SRGBColorSpace;
  leafSheet.magFilter=THREE.LinearFilter;
  leafSheet.minFilter=THREE.LinearMipmapLinearFilter;
  leafSheet.generateMipmaps=true;
  leafSheet.anisotropy=4;
  leafSheet.needsUpdate=true;
  return leafSheet;
}

// ---------- Growing a plant out of cards and tubes ----------

const V=(x,y,z)=>new THREE.Vector3(x,y,z), UP=V(0,1,0);
class Plant {
  constructor(seed) { this.p=[]; this.n=[]; this.c=[]; this.u=[]; this.random=landscapeSeed(seed); }
  corner(at,normal,color,shade,cell,u,v) {
    this.p.push(at.x,at.y,at.z); this.n.push(normal.x,normal.y,normal.z);
    this.c.push(color.r*shade,color.g*shade,color.b*shade);
    this.u.push((cell%4+.012+u*.976)/4,(Math.floor(cell/4)+.012+v*.976)/3);
  }
  // Four corners in a circle: 0 and 1 are the far end, 2 and 3 the near end.
  card(spots,normals,color,shades,cell,v0=0,v1=1) {
    const uv=[[0,v0],[1,v0],[1,v1],[0,v1]];
    for(const i of [0,2,1,0,3,2]) this.corner(spots[i],normals[i],color,shades[i],cell,...uv[i]);
  }
  tube(from,to,r0,r1,color,sides=6,birch=false) {
    const along=to.clone().sub(from), tall=along.length();
    along.normalize();
    const a=Math.abs(along.y)>.9?V(1,0,0):UP.clone(), side=a.cross(along).normalize(), other=along.clone().cross(side);
    const ring=i=>{ const t=i/sides*Math.PI*2; return side.clone().multiplyScalar(Math.cos(t)).addScaledVector(other,Math.sin(t)); };
    for(let i=0;i<sides;i++) {
      const d=ring(i),e=ring(i+1),half=birch?.5:0,ua=half+i/sides*.48,ub=half+(i+1)/sides*.48,v=Math.min(1,tall*.42);
      const A=from.clone().addScaledVector(d,r0),B=from.clone().addScaledVector(e,r0),C=to.clone().addScaledVector(e,r1),D=to.clone().addScaledVector(d,r1);
      for(const [at,normal,u,w] of [[A,d,ua,v],[C,e,ub,0],[B,e,ub,v],[A,d,ua,v],[D,d,ua,0],[C,e,ub,0]]) this.corner(at,normal,color,.78+.22*Math.min(1,at.y),LEAF.bark,u,w);
    }
  }
  // A ball of leaves: a dark heart with cards standing around it. Light falls on it as on one soft shape.
  tuft(middle,size,color,cell,cards,heart=true,flat=.8,crown=null) {
    const r=this.random;
    if(heart) {
      const core=new THREE[crown?"OctahedronGeometry":"IcosahedronGeometry"](size*.5,0).attributes.position;
      for(let i=0;i<core.count;i++) {
        const d=V(core.getX(i),core.getY(i)*flat,core.getZ(i)), normal=d.clone().normalize();
        this.corner(d.add(middle),normal,color,.4,LEAF.broad,.44+.1*(i%3),.44+.1*(i%2));
      }
    }
    for(let i=0;i<cards;i++) {
      const y=1-(i+.5)/cards*1.3, around=i*2.4+r()*.6, w=Math.sqrt(Math.max(0,1-y*y));
      const out=V(Math.cos(around)*w,y*flat,Math.sin(around)*w);
      const face=out.clone().multiplyScalar(.8).add(V((r()-.5)*.5,.75+r()*.35,(r()-.5)*.5)).normalize();      // leaves turn to the light, and to you
      const right=UP.clone().cross(face).normalize().applyAxisAngle(face,r()*6.28), up=face.clone().cross(right);
      const half=size*(.62+.24*r()), at=middle.clone().addScaledVector(out,size*.55);
      const spots=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>at.clone().addScaledVector(right,a*half).addScaledVector(up,b*half));
      // In a tree each ball also takes light as a part of the whole crown.
      const normals=spots.map(s=>{ const n=s.clone().sub(middle).normalize(); if(crown) n.multiplyScalar(.6).add(s.clone().sub(crown.at).normalize().multiplyScalar(.8)); return n.add(V(0,.45,0)).normalize(); });
      const shade=(.78+.3*r())*(crown?.5+.66*clamp01((at.y-crown.low)/crown.high):1);
      this.card(spots,normals,color,spots.map(s=>shade*(.5+.62*clamp01((s.y-middle.y)/size*.62+.46))),cell);
    }
    // Loose sprigs that stick out break up the outline.
    if(heart) for(let i=0;i<Math.ceil(cards*.45);i++) {
      const a=r()*6.283,y=r()*1.3-.45,w=Math.sqrt(1-Math.min(.95,y*y)),out=V(Math.cos(a)*w,y*flat,Math.sin(a)*w).normalize(),side=out.clone().cross(V(r()-.5,r()+.2,r()-.5)).normalize();
      const from=middle.clone().addScaledVector(out,size*.62),to=middle.clone().addScaledVector(out,size*(1.18+.5*r())).add(V(0,-.12*size*r(),0)),half=size*(.24+.14*r()),n=out.clone().add(V(0,.5,0)).normalize(),s=.72+.36*r();
      const e=(at,k)=>at.clone().addScaledVector(side,k*half);
      this.card([e(to,-1),e(to,1),e(from,1),e(from,-1)],[n,n,n,n],color,[s,s,s*.72,s*.72],cell,.02,.6);
    }
  }
  geometry() {
    const g=new THREE.BufferGeometry();
    g.setAttribute("position",new THREE.Float32BufferAttribute(this.p,3));
    g.setAttribute("normal",new THREE.Float32BufferAttribute(this.n,3));
    g.setAttribute("color",new THREE.Float32BufferAttribute(this.c,3));
    g.setAttribute("uv",new THREE.Float32BufferAttribute(this.u,2));
    return g;
  }
}
const tint=hex=>new THREE.Color(hex);

function growFir(seed,{tall=7.4,wide=2.1,tiers=12,color=0x5f6650,bare=0,arms=8}={}) {
  const plant=new Plant(seed),r=plant.random,bark=tint(0x7d6a57),leaf=tint(color),brown=tint(0x8a6d4a);
  plant.tube(V(0,-.2,0),V(.05,tall*.55,.03),.25,.14,bark,7);
  plant.tube(V(.05,tall*.55,.03),V(0,tall*.97,0),.14,.03,bark,5);
  for(let i=0;i<tiers;i++) {
    const t=i/(tiers-1), y=.95+t*(tall-1.35), reach=(wide*Math.pow(1-t,.82)+.3)*(.86+.24*r());
    const count=Math.max(4,Math.round(arms-t*2.4));
    for(let k=0;k<count;k++) {
      if(r()<bare) continue;
      const a=k/count*6.283+i*.9+r()*.35, out=V(Math.cos(a),0,Math.sin(a)), side=V(-out.z,0,out.x);
      const long=reach*(.8+.35*r()), w=long*(.4+.1*r())+.12, lift=.16-.5*(1-t)+(r()-.5)*.14, wood=r()<bare*.7;
      const base=V(0,y,0).addScaledVector(out,.05), mid=base.clone().addScaledVector(out,long*.55).add(V(0,long*(lift*.4+.09),0));
      const tip=base.clone().addScaledVector(out,long).add(V(0,long*(lift-.12),0));
      const n1=out.clone().multiplyScalar(.35).add(UP).normalize(),n2=out.clone().multiplyScalar(.9).add(UP).normalize();
      const c=wood?brown:leaf, dark=.5+.14*r(), lit=.82+.34*r();
      const cell=wood?LEAF.twigs:k%2?LEAF.branch:LEAF.needles, m=.5;
      const e=(at,s,drop)=>at.clone().addScaledVector(side,s*w).add(V(0,-drop*w,0));
      plant.card([e(mid,-1,.22),e(mid,1,.22),e(base,1,.1),e(base,-1,.1)],[n1,n1,n1,n1],c,[lit*.86,lit*.86,dark,dark],cell,m,1);
      plant.card([e(tip,-1,.3),e(tip,1,.3),e(mid,1,.22),e(mid,-1,.22)],[n2,n2,n1,n1],c,[lit,lit,lit*.86,lit*.86],cell,0,m);
    }
  }
  if(bare<.5) for(let k=0;k<3;k++) {
    const a=k*1.05,s=V(Math.cos(a)*.34,0,Math.sin(a)*.34),top=V(0,tall+.25,0),low=V(0,tall-1,0),n=UP;
    plant.card([top.clone().sub(s),top.clone().add(s),low.clone().add(s),low.clone().sub(s)],[n,n,n,n],leaf,[1.1,1.1,.8,.8],LEAF.needles);
  }
  return plant.geometry();
}
function growBroad(seed,{tall=5.6,wide=1.9,color=0x576242,second=0x48543a,cell=LEAF.broad,birch=false,balls=21,cards=8,ball=.84,stout=1}={}) {
  const plant=new Plant(seed),r=plant.random,bark=tint(birch?0xc9c4b4:0x8d877c),leaves=[tint(color),tint(second)];
  const thick=(birch?.17:.27)*stout, fork=V((r()-.5)*.3,tall*.42,(r()-.5)*.3);
  plant.tube(V(0,-.2,0),fork,thick*1.25,thick*.8,bark,7,birch);
  for(let k=0;k<4;k++) { const a=k*1.57+r(); plant.tube(V(Math.cos(a)*thick*2.1,-.12,Math.sin(a)*thick*2.1),V(0,.5,0),thick*.42,thick*.5,bark,4,birch); }
  const crown={at:V(fork.x,tall*.62,fork.z),low:tall*.42,high:tall*.56};
  for(let i=0;i<balls;i++) {
    // Around and up in a spiral, so no side stays bare, with some reaching out further than the rest
    const top=i===0, a=i*2.4+r()*.9, high=top?1:clamp01((i%5)/5+r()*.22), far=top?.2:wide*Math.sqrt(1.05-high*high*.85)*(i%4===1?1.02:.6+.36*r()), y=top?tall*.95:tall*(.5+.42*high)+(r()-.5)*.3;
    const at=V(fork.x+Math.cos(a)*far,y,fork.z+Math.sin(a)*far);
    if(i<8) plant.tube(fork,fork.clone().lerp(at,.86),thick*.55,.04,bark,5,birch);
    plant.tuft(at,ball*(top?.9:.6+.46*r()*r()+.1*(i%3)),leaves[i%2].clone().multiplyScalar(.9+.22*r()),cell,cards,true,.8,crown);
  }
  return plant.geometry();
}
function growDead(seed,tall=5.4) {
  const plant=new Plant(seed),r=plant.random,bark=tint(0x8b7f70),grey=tint(0x9a8d7c);
  const grow=(from,dir,long,w,level)=>{
    const to=from.clone().addScaledVector(dir,long);
    plant.tube(from,to,w,w*.62,bark,level?4:7);
    if(level===2 || long<.6) {
      const side=dir.clone().cross(V(r()-.5,1,r()-.5)).normalize().multiplyScalar(long*.62),tip=to.clone().addScaledVector(dir,long*1.1),n=dir.clone().add(UP).normalize();
      plant.card([tip.clone().sub(side),tip.clone().add(side),from.clone().add(side),from.clone().sub(side)],[n,n,n,n],grey,[1,1,.7,.7],LEAF.twigs);
      return;
    }
    const count=level?3:5;
    for(let k=0;k<count;k++) {
      const a=k/count*6.283+r(), next=dir.clone().multiplyScalar(level?.7:.55).add(V(Math.cos(a)*.75,.25+.25*r(),Math.sin(a)*.75)).normalize();
      grow(from.clone().lerp(to,.55+.45*(k+1)/count),next,long*(.46+.16*r()),w*.55,level+1);
    }
  };
  grow(V(0,-.2,0),V((r()-.5)*.14,1,(r()-.5)*.14).normalize(),tall*.6,.27,0);
  return plant.geometry();
}
function growBush(seed,color,second,cell,size=.62,balls=5,cards=7) {
  const plant=new Plant(seed),r=plant.random;
  for(let i=0;i<balls;i++) {
    // Some shoots stand high and some lie low, so no bush is a ball.
    const a=i*2.4+r()*.9,far=i?size*(.45+.95*r()):0,big=i?.42+.5*r():.8;
    plant.tuft(V(Math.cos(a)*far,size*(i?.34+.75*r()*(1.2-far/size*.6):.72),Math.sin(a)*far),size*big,tint(i%2?second:color),cell,i?Math.max(4,Math.round(cards*(.5+big*.6))):cards,true,.8+.35*r());
  }
  return plant.geometry();
}
// Fronds or grass standing in a ring.
function growRing(seed,{cell,count=6,long=.9,wide=.3,rise=.75,color=0x6e7c48,bend=.35,from=0}) {
  const plant=new Plant(seed),r=plant.random,c=tint(color);
  for(let k=0;k<count;k++) {
    const a=k/count*6.283+r()*.5,out=V(Math.cos(a),0,Math.sin(a)),side=V(-out.z,0,out.x),l=long*(.75+.4*r()),w=wide*(.8+.4*r());
    const mid=out.clone().multiplyScalar(l*(1-rise)*.6).add(V(0,l*rise*.75,0)),tip=out.clone().multiplyScalar(l*(1-rise)*.6+l*bend).add(V(0,l*(rise*.75+.18-bend*.3),0));
    const start=out.clone().multiplyScalar(from), e=(at,s)=>at.clone().add(start).addScaledVector(side,s*w),n=out.clone().multiplyScalar(.4).add(UP).normalize(),zero=V(0,-.03,0);
    plant.card([e(mid,-1),e(mid,1),e(zero,1),e(zero,-1)],[n,n,n,n],c,[.9,.9,.45,.45],cell,.5,1);
    plant.card([e(tip,-1),e(tip,1),e(mid,1),e(mid,-1)],[n,n,n,n],c,[1.15,1.15,.9,.9],cell,0,.5);
  }
  return plant.geometry();
}
// Grass: thin bent blades of different heights, dark at the root and paler toward the tip.
function growTuft(seed,blades,tall,wide,bent=true) {
  const r=landscapeSeed(seed),p=[],n=[],c=[],f=[];
  for(let i=0;i<blades;i++) {
    const a=r()*6.283,far=.02+.27*Math.sqrt(r()),x=Math.cos(a)*far,z=Math.sin(a)*far,h=tall*(.45+.75*r()*r()+.1*r()),turn=r()*6.283,way=a+(r()-.5)*2,lean=h*(.25+.7*r());
    const w=wide*(.7+.6*r()),dx=Math.cos(turn)*w,dz=Math.sin(turn)*w,v=.8+.42*r(),dry=r()<.2?.16:0,first=p.length/3;
    const put=(x,y,z,s)=>{ p.push(x,y,z); n.push(Math.cos(way)*.22,1,Math.sin(way)*.22); c.push(s*(1+dry),s*(1+dry*.4),s*(1-dry)); };
    put(x-dx,-.03,z-dz,.42*v); put(x+dx,-.03,z+dz,.42*v);
    if(bent) { const mx=x+Math.cos(way)*lean*.3,mz=z+Math.sin(way)*lean*.3; put(mx-dx*.8,h*.6,mz-dz*.8,.86*v); put(mx+dx*.8,h*.6,mz+dz*.8,.86*v); f.push(first,first+1,first+3,first,first+3,first+2,first+2,first+3,first+4); }
    else f.push(first,first+1,first+2);
    put(x+Math.cos(way)*lean,h*(bent?.94:.9),z+Math.sin(way)*lean,1.22*v);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(p,3));
  g.setAttribute("normal",new THREE.Float32BufferAttribute(n,3));
  g.setAttribute("color",new THREE.Float32BufferAttribute(c,3));
  g.setIndex(f);
  return g;
}
// Wheat that nobody brought in: stalks close together, heavy heads that hang to one side.
function growWheat(seed,count=9) {
  const r=landscapeSeed(seed),p=[],n=[],c=[],f=[], put=(x,y,z,s,g=s,b=s)=>{ p.push(x,y,z); n.push(0,1,.1); c.push(s,g,b); };
  for(let i=0;i<count;i++) {
    const a=r()*6.283,far=.05+.27*Math.sqrt(r()),x=Math.cos(a)*far,z=Math.sin(a)*far,h=.62+.3*r(),turn=r()*6.283,dx=Math.cos(turn),dz=Math.sin(turn),way=.6+r()*1.5,wx=Math.cos(way)*.11,wz=Math.sin(way)*.11,v=.8+.35*r(),o=p.length/3;
    put(x-dx*.011,0,z-dz*.011,.34*v); put(x+dx*.011,0,z+dz*.011,.34*v); put(x+wx*.5,h,z+wz*.5,.8*v); f.push(o,o+1,o+2);
    put(x+wx*.45-dx*.006,h-.03,z+wz*.45-dz*.006,.9*v,.86*v,.7*v); put(x+wx*1.2+dx*.030,h+.06,z+wz*1.2+dz*.030,.94*v,.82*v,.62*v); put(x+wx*1.2-dx*.030,h+.06,z+wz*1.2-dz*.030,.84*v,.74*v,.56*v); put(x+wx*2.1,h+.02,z+wz*2.1,.98*v,.86*v,.66*v);
    f.push(o+3,o+4,o+5,o+5,o+4,o+6);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(p,3)); g.setAttribute("normal",new THREE.Float32BufferAttribute(n,3)); g.setAttribute("color",new THREE.Float32BufferAttribute(c,3)); g.setIndex(f);
  return g;
}
// Flowers: thin dark stems with a pale head, which takes its color from where it grows.
function growBloom(seed,count=7) {
  const r=landscapeSeed(seed),p=[],n=[],c=[],f=[], put=(x,y,z,s,g=s,b=s)=>{ p.push(x,y,z); n.push(0,1,0); c.push(s,g,b); };
  for(let i=0;i<count;i++) {
    const a=r()*6.283,far=.06+.42*Math.sqrt(r()),x=Math.cos(a)*far,z=Math.sin(a)*far,h=.13+.3*r()*r()+.05*r(),turn=r()*6.283,dx=Math.cos(turn)*.006,dz=Math.sin(turn)*.006,w=.015+.02*r(),lean=(r()-.5)*1.3,old=.55+.45*r();
    let o=p.length/3;
    put(x-dx,0,z-dz,.10,.16,.07); put(x+dx,0,z+dz,.10,.16,.07); put(x,h,z,.2,.3,.14); f.push(o,o+1,o+2);
    o+=3; put(x,h+.008,z,.36,.30,.18);
    for(let k=0;k<5;k++) { const b=turn+k*1.2566; put(x+Math.cos(b)*w,h+w*(Math.cos(b)*lean+.5*(r()-.3)),z+Math.sin(b)*w,old); }
    for(let k=0;k<5;k++) f.push(o,o+1+(k+1)%5,o+1+k);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(p,3)); g.setAttribute("normal",new THREE.Float32BufferAttribute(n,3)); g.setAttribute("color",new THREE.Float32BufferAttribute(c,3)); g.setIndex(f);
  return g;
}
function flatCard(color=0xffffff) {                         // lies on the ground
  const plant=new Plant(1),s=[V(-1,0,-1),V(1,0,-1),V(1,0,1),V(-1,0,1)];
  plant.card([s[3],s[2],s[1],s[0]],[UP,UP,UP,UP],tint(color),[1,1,1,1],LEAF.litter);
  return plant.geometry();
}
function growIvy() {
  const plant=new Plant(5),n=V(0,.5,.85);
  plant.card([V(-1,0,.05),V(1,0,.05),V(1,-2,.02),V(-1,-2,.02)],[n,n,n,n],tint(0x55653c),[1,1,.8,.8],LEAF.ivy);
  return plant.geometry();
}

const FLORA={
  fir:()=>growFir(3), fir2:()=>growFir(19,{tall:8.6,wide:1.8,tiers:13,color:0x5a6254}),
  fir3:()=>growFir(41,{tall:5.4,wide:1.75,tiers:9,color:0x6a6f50}), firOld:()=>growFir(77,{tall:7.6,wide:1.7,tiers:10,color:0x74734a,bare:.45,arms:6}),
  oak:()=>growBroad(5), oak2:()=>growBroad(23,{tall:6.4,wide:2,color:0x535f42,second:0x5f6649,balls:24}),
  gold:()=>growBroad(61,{color:0x7a7046,second:0x676a42,balls:22,tall:5.9}),
  birch:()=>growBroad(9,{tall:6.6,wide:1.15,color:0x7d7d54,second:0x6b734d,cell:LEAF.broad,birch:true,balls:18,cards:8,ball:.66}),
  deadTree:()=>growDead(8), deadTree2:()=>growDead(31,6.4),
  firFar:()=>growFir(3,{tiers:6,arms:5,wide:2.3}), oakFar:()=>growBroad(5,{balls:4,cards:6,ball:1.7}),
  berries:()=>growBush(31,0x4c563c,0x626547,LEAF.small,.62,7),
  bush:()=>growBush(4,0x535a40,0x6c6b4b,LEAF.small,.62,7), bushDry:()=>growBush(12,0x746c4f,0x635f45,LEAF.sprig,.5,6),
  fern:()=>growRing(2,{cell:LEAF.fern,count:7,long:.95,wide:.27,rise:.42,color:0x77724c,bend:.45}),
  reeds:()=>growRing(6,{cell:LEAF.reeds,count:4,long:1,wide:.5,rise:.88,color:0x8f8d66,bend:.2}),
  weed:()=>growRing(7,{cell:LEAF.weed,count:3,long:1.1,wide:.36,rise:.95,color:0x78785f,bend:.1}),
  herbs:()=>growRing(13,{cell:LEAF.weed,count:7,long:1.25,wide:.36,rise:.85,color:0x8c8260,bend:.2}),
  rockWeeds:()=>growRing(21,{cell:LEAF.weed,count:11,long:.8,wide:.3,rise:.95,color:0x6f7450,bend:.25,from:1.2}),
  wheat:()=>growWheat(57), bloom:()=>growBloom(63),
  litter:()=>flatCard(), fallen:()=>flatCard(0x7d6647), ivy:growIvy,
  grass:()=>growTuft(3,13,.36,.0085), grassMid:()=>growTuft(3,11,.36,.013,false), grassLow:()=>growTuft(3,6,.38,.03,false),
};
const BLADES=new Set(["grass","grassMid","grassLow","wheat","bloom"]);
const TREES=["fir","fir2","fir3","firOld","oak","oak2","gold","birch","deadTree","deadTree2"];

// ---------- Rocks: a ball with slices taken off, so it has flat broken faces ----------

function boulder(seed,squash,cuts,detail=5) {
  const r=landscapeSeed(seed),shape=new THREE.IcosahedronGeometry(.5,detail),p=shape.attributes.position,at=V(0,0,0);
  const planes=Array.from({length:cuts},()=>[V(r()-.5,(r()-.35)*.9,r()-.5).normalize(),.17+.17*r()]), lean=V(r()-.5,1.6,r()-.5).normalize();
  for(let i=0;i<p.count;i++) {
    at.fromBufferAttribute(p,i);
    at.multiplyScalar(1+(detail>1?.55:.16)*(worldNoise(at.x*2.6+seed,at.y*2.4+at.z*2.3)-.5));
    for(const [n,d] of planes) { const over=at.dot(n)-d; if(over>0) at.addScaledVector(n,-over*.96); }
    if(detail>1) {                                           // ledges, where one layer of stone broke off before the next
      const layer=at.dot(lean)*8.5+.9*worldNoise(at.x*3+seed*2,at.z*3), step=layer-Math.floor(layer);
      const k=1+.085*(step<.72?step/.72:(1-step)/.28)-.04; at.x*=k; at.z*=k;
    }
    if(detail>1) at.multiplyScalar(1+.07*(worldNoise(at.x*9+seed,at.y*9+at.z*7)-.5)+.035*(worldNoise(at.x*23+at.y*11,at.z*23-at.y*15+seed)-.5));       // broken edges and small dents
    p.setXYZ(i,at.x,at.y*squash,at.z);
  }
  shape.computeVertexNormals();
  if(detail>1) {                                             // round off the light between neighbours, but keep the breaks
    const n=shape.attributes.normal, around=new Map(), keys=[], own=V(0,0,0);
    for(let i=0;i<p.count;i++) {
      const key=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*2000)).join();
      if(!around.has(key)) around.set(key,[]);
      around.get(key).push(V(n.getX(i),n.getY(i),n.getZ(i))); keys.push(key);
    }
    keys.forEach((key,i)=>{
      own.fromBufferAttribute(n,i); at.set(0,0,0);
      for(const other of around.get(key)) if(other.dot(own)>.86) at.add(other);
      at.normalize(); n.setXYZ(i,at.x,at.y,at.z);
    });
  }
  return shape;
}
Object.assign(SHAPES,{ rockA:boulder(7,.92,9), rockB:boulder(15,.72,8), rockC:boulder(33,1.1,10), rockD:boulder(52,.5,7), rockS:boulder(24,.8,3,0) });
const rockPart=(shape,c,w,h,d,x,y,z,rx=0,ry=0,rz=0)=>[shape,c,[w,h,d],[x,y,z],[rx,ry,rz],"stone"];
Object.assign(MODELS,{
  rock:[rockPart("rockA",0x74736a,2.5,2.1,2.2,0,.62,0),rockPart("rockB",0x68675f,1.15,1,1.1,1.05,.2,.55,0,60),rockPart("rockD",0x716f66,.85,.7,.8,-1.05,.12,.6,0,130)],
  rock2:[rockPart("rockC",0x6b6b65,1.9,2.2,1.8,-.25,.72,-.1,6,40,8),rockPart("rockA",0x75736a,1.4,1.2,1.3,.75,.3,.45,0,200),rockPart("rockB",0x65635b,.7,.6,.7,-1,.12,.75)],
  shale:[rockPart("rockD",0x7d776b,2.6,1.7,2.1,0,.2,0,4,10,-6),rockPart("rockD",0x8a8475,2.1,1.5,1.7,.25,.62,-.1,-5,75,7),rockPart("rockD",0x6f6c66,1.4,1.2,1.2,-.1,1,.1,3,140,-8),rockPart("rockB",0x807b6f,.8,.6,.7,1.15,.1,.6)],
  rubble:[rockPart("rockB",0x7d7b72,1,.7,.9,.35,.14,.1),rockPart("rockA",0x88857a,.6,.45,.55,-.45,.1,.35),rockPart("rockD",0x74716a,.8,.5,.7,-.2,.08,-.45),rockPart("rockS",0x8b887d,.35,.3,.35,.2,.08,.75)],
  ore:[rockPart("rockC",0x5f5852,2,1.9,1.9,0,.6,0,0,20),rockPart("rockA",0x6a5a4c,1.1,1,1,.95,.25,.5),
    ...Array.from({length:9},(_,i)=>["rockD",[0x5e3a24,0x6d452a,0x4d3527][i%3],[.34+.3*(i%3),.5,.16+.1*(i%2)],[.56*Math.cos(i*.72+.4),.5+.34*Math.sin(i*2.1),.54*Math.sin(i*.72+.4)],[20*i,-i*41+90,35],"stone"])],      // veins of rusty ore
  pebbles:Array.from({length:6},(_,i)=>rockPart("rockS",[0x8d897c,0x76746c,0x9a917f][i%3],.13+.07*(i%4),.1+.03*(i%3),.13+.05*(i%2),.42*Math.cos(i*2.1),.02,.4*Math.sin(i*2.7),0,i*50)),
});
