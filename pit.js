// The leaf trap: a real hole in the ground, hidden under leaves. What it does is in traps.js.

const PIT_DEEP=2.75, pitEdge=a=>1.1+.05*Math.sin(a*3+1)+.035*Math.sin(a*5+.4)+.02*Math.sin(a*11);
// The ground is one unbroken sheet. The mouth wipes away what the ground drew there, and then the
// walls and whoever is in the pit are drawn as usual. For that the ground has to be drawn first.
FLORA.pitMouth=()=>{
  const n=30, at=[0,0,0], faces=[];
  for (let i=0;i<=n;i++) { const a=i/n*6.2832; at.push(Math.sin(a)*pitEdge(a),0,Math.cos(a)*pitEdge(a)); if (i<n) faces.push(0,i+1,i+2); }
  const shape=new THREE.BufferGeometry();
  shape.setAttribute("position",new THREE.Float32BufferAttribute(at,3)); shape.setIndex(faces);
  return shape;
};
MATERIALS.pitMouth=()=>{
  const m=new THREE.MeshBasicMaterial({color:0x0a0806,fog:false,depthFunc:THREE.AlwaysDepth,side:THREE.DoubleSide});
  m.onBeforeCompile=shader=>{ shader.vertexShader=shader.vertexShader.replace("#include <project_vertex>","#include <project_vertex>\ngl_Position.z=gl_Position.w*.9999;"); };
  return m;
};
MODELS.pitWalls=[part(skin([.02,-.14,-.4,-.8,-1.25,-1.75,-2.3,-PIT_DEEP].map((y,k)=>repeat(30,i=>{ const a=i/30*6.2832, r=pitEdge(a)*(1.0-.1*(k/7))+(k&&k<7?.035*Math.sin(a*7+k*2.1)+.03*wobble(i*3+k):0); return [Math.sin(a)*r,y,Math.cos(a)*r]; })),
  {inside:true,sharp:60,fine:1,paint:p=>{ const d=clamp01(-p.y/PIT_DEEP); return blend(shade(d<.09?0x5b4a30:noisy(0,p.y*7,0,1)>.5?0x8a6a46:0x6f5336,.65+.7*noisy(p.x*2,p.y*3,p.z*2,7)),shade(0x1c140d),d**.9*.7); }}),0xffffff,"plain")];
// Fallen leaves: picture cards, a few on top of each other, with single leaves that stand up a little.
const LEAF_COLORS=[0xb98a45,0x9a6a34,0xc09a4e,0x8a5a2e,0xa87b3c];
const leafCards=(spots,seed)=>{
  const plant=new Plant(seed), r=plant.random;
  spots.forEach(([x,z,size,y],i)=>{
    const a=r()*6.283, c=Math.cos(a)*size, s=Math.sin(a)*size, at=(u,v)=>V(x+u*c+v*s,y+.02*(r()-.5),z-u*s+v*c);
    plant.card([at(-1,1),at(1,1),at(1,-1),at(-1,-1)],[UP,UP,UP,UP],tint(LEAF_COLORS[i%5]).multiplyScalar(.5),[1,1,1,1],LEAF.litter);
  });
  return plant.geometry();
};
FLORA.pitCover=()=>leafCards(repeat(15,i=>{ const a=i*2.4, far=i<4?.12*i:.3+.45*((i*7)%11)/11; return [Math.sin(a)*far,Math.cos(a)*far,.62+.16*wobble(i),.035+i*.0065]; }),5);
FLORA.pitRim=()=>leafCards(repeat(13,i=>{ const a=i/13*6.283; return [Math.sin(a)*1.44,Math.cos(a)*1.44,.3+.05*wobble(i),.03+.005*(i%4)]; }),9);
const looseLeaf=(x,y,z,i)=>part(slab([[-.06,-.002,.002,.001],[-.03,-.024,.024,.0015],[.01,-.03,.03,.0015],[.05,-.012,.012,.001],[.07,-.001,.001,.0005]],{sharp:20}),LEAF_COLORS[i%5],"plain",[x,y,z],[70+wobble(i,34),i*77,wobble(i+4,30)],[1.25,1.25,1.25]);
MODELS.pitTop=[...repeat(5,i=>pipe([0x5b4734,0x6b543d][i%2],.035,1.9-.12*Math.abs(i-2),i*.34-.68,.045,wobble(i,.06),90,wobble(i,9),0,"wood")),...repeat(4,i=>pipe(0x64503a,.028,1.7,wobble(i,.08),.07,i*.42-.63,0,wobble(i+4,8),90,"wood")),
  ...repeat(26,i=>{ const a=i*2.4, r=.95*Math.sqrt((i+.5)/26); return looseLeaf(Math.sin(a)*r,.13+.03*wobble(i),Math.cos(a)*r,i); })];
MODELS.pitBroken=[...repeat(9,i=>{ const a=i*.698+.2; return pipe([0x5b4734,0x6b543d][i%2],.034,.55+.12*wobble(i),Math.sin(a)*1.08,.03,Math.cos(a)*1.08,90+18,a*57.3+wobble(i,16),0,"wood"); }),
  ...repeat(11,i=>{ const a=i*.571; return ["ball",[0x5f4b34,0x6a543a,0x574430][i%3],[.3,.13,.24],[Math.sin(a)*1.2,.02,Math.cos(a)*1.2],[0,i*50,0],"plain"]; }),...repeat(18,i=>{ const a=i*2.4, r=1.18+.4*((i*5)%9)/9; return looseLeaf(Math.sin(a)*r,.06,Math.cos(a)*r,i); })];

// They lie where they fell, one on top of the other. The higher the pile, the sooner it's full.
const pitPeople=new WeakMap();           // piece -> who is in it
const PIT_SPOTS=[[.1,-.35,1.7],[-.1,-.1,4.3],[.05,-.4,1.2],[.0,-.15,5.4],[-.05,-.3,2.0]];
const restAt=i=>-PIT_DEEP+.2+.37*i;
function inPit(body,piece,i,settled) {
  const [a,b,yaw]=PIT_SPOTS[i%5], x=piece.x+a, z=piece.z+b;
  return {kind:body.kind,look:body.look,t:settled?9:0,fromX:body.x??x,fromZ:body.z??z,toX:x,toZ:z,x,z,yaw:yaw+(body.look%7)*.12,rest:restAt(i)};
}
function drawPit(piece,base,dt) {
  const {x,z}=piece, caught=piece.caught||[];
  let people=pitPeople.get(piece);
  if (!people) pitPeople.set(piece,people=caught.map((c,i)=>inPit(c,piece,i,true)));
  if (people.length>caught.length) people.length=caught.length;
  while (people.length<caught.length) people.push(inPit(caught[people.length],piece,people.length));
  if (!caught.length) { instance("pitCover",x,base,z,piece.rotation); instance("pitTop",x,base,z,piece.rotation); return false; }
  addMatrix("pitMouth",flatMatrix(x,z,0,1,1,.02));
  instance("pitWalls",x,base,z,0); instance("pitRim",x,base,z,0); instance("pitBroken",x,base,z,0);
  for (const p of people) {
    p.t+=dt;
    const long=Math.sqrt(-2*p.rest/12), t=Math.min(1,p.t/long);         // how long the fall takes
    p.x=p.fromX+(p.toX-p.fromX)*Math.min(1,t*1.5); p.z=p.fromZ+(p.toZ-p.fromZ)*Math.min(1,t*1.5);
    if (t>=1 && !p.down && p.t<3) dustAt(x,-1.4,z,0x8a7a5e,4,1,1,.3);
    p.down=t>=1;
    drawLying(p,p,p.yaw,p.rest*t*t,smoother(Math.min(1,t*1.15)),p.kind==="big"?1.5:1.15);
  }
  return true;
}
// Pulled up over the rim and laid down beside it. Then they turn to dust like the others.
const pulled=[];
function pullOut({piece,body,at}) {
  const h=game.hero, dx=h.x-piece.x, dz=h.z-piece.z, l=Math.hypot(dx,dz)||1, [a,b,yaw]=PIT_SPOTS[at%5];
  pulled.push({kind:body.kind,look:body.look,t:0,fromX:piece.x+a,fromZ:piece.z+b,toX:h.x+dx/l*.5-dz/l*1.1,toZ:h.z+dz/l*.5+dx/l*1.1,x:0,z:0,yaw:yaw+(body.look%7)*.12,yawTo:Math.atan2(dx,dz)+Math.PI,rest:restAt(at)});
}
function drawPulled(dt) {
  for (let i=pulled.length-1;i>=0;i--) {
    const p=pulled[i];
    p.t+=dt;
    if (p.t>2.2) { pulled.splice(i,1); continue; }
    const up=smoother(Math.min(1,p.t/.42)), out=smoother(Math.max(0,Math.min(1,(p.t-.2)/.4)));
    p.x=p.fromX+(p.toX-p.fromX)*out; p.z=p.fromZ+(p.toZ-p.fromZ)*out;
    drawLying(p,p,p.yaw+(p.yawTo-p.yaw)*out,p.rest*(1-up)+.45*Math.sin(up*Math.PI)*(1-out),1,1-.6*out,clamp01((p.t-1.2)/1));
  }
}
PIECE_MODELS.pit=["pitPicture"];
MODELS.pitPicture=[["tube",0x17110c,[1.75,.03,1.75],[0,.02,0],[0,0,0],"plain"],...MODELS.pitBroken,...MODELS.pitTop.slice(0,3),...repeat(34,i=>{ const a=i*2.4, r=i%2?.98+.3*((i*5)%9)/9:.45+.4*((i*7)%9)/9; return looseLeaf(Math.sin(a)*r,.1,Math.cos(a)*r,i); })];
