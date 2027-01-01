// What a camp is made of: canvas, poles, market tables, scrap walls. Where things stand is in camps.js.

// A piece of cloth. f(u,v) says where it hangs, u and v from -1 to 1.
const clothOf=(f,nu,nv,c,{thick=.025,sharp=46,dirt=.5,hem=.5,seed=1,surface="cloth"}={})=>part(skin(repeat(nv+1,j=>{
  const row=repeat(nu+1,i=>f(i/nu*2-1,j/nv*2-1));
  return [...row,...row.map(([x,y,z])=>[x*.99,y-thick,z*.995]).reverse()];
}),{sharp,fine:1.4,grain:2,paint:p=>{
  const worn=noisy(p.x*1.1,p.y*1.3,p.z*1.1,seed), wet=step01(hem,0,p.y+.18*noisy(p.x*3,0,p.z*3,seed+3));
  return blend(shade(c,.78+.4*worn),shade(0x4b4232),Math.min(.85,wet*.75+step01(.62,.95,worn)*dirt));
}}),0xffffff,surface);
// Ropes from a tent to its pegs.
const guy=(x,y,z,a,b)=>[part(cord([[x,y,z],[(x+a)/2,y*.47,(z+b)/2],[a,.04,b]],.018,6),0x9a8f74,"cloth"),pipe(0x6d5a48,.045,.26,a,.06,b,0,0,20,"wood")];
const patchOn=(c,w,d,x,y,z,rx,ry,rz)=>canvas(c,w,.012,d,x,y,z,rx,ry,rz);
const campPost=(x,z,h,c=0x6d5a48,w=.08,lean=0)=>pipe(c,w,h,x,h/2,z,wobble(x+z,1.2)+lean,0,wobble(x*3+z,1.4),"wood");
const bedroll=(c,x,z,turn=0)=>[canvas(c,.72,.1,1.75,x,.09,z,0,turn),canvas(0x9a9280,.42,.13,.28,x-.1*Math.sin(turn/57.3),.17,z-.68,0,turn+6),canvas(0x6a5a48,.76,.05,.9,x+.03,.155,z+.36,0,turn+4)];
const campBag=(c,x,z,s=1,turn=0)=>[["ball",c,[.42*s,.56*s,.36*s],[x,.24*s,z],[0,turn,6],"cloth"],canvas(c-0x0a0a08,.3*s,.2*s,.1*s,x+.17*s*Math.sin(turn/57.3),.2*s,z+.17*s*Math.cos(turn/57.3),0,turn)];
const crateAt=(x,y,z,w=.62,h=.42,d=.46,turn=0,c=0x87755c)=>[plainBox(0x2c241b,w*.92,h*.9,d*.92,x,y+h/2,z,0,turn),...[-1,0,1].map(k=>timber([c,c-0x0d0c0a,c+0x080706][k+1],w,h*.27,d,x,y+h/2+k*h*.33,z,0,turn)),...sides.flatMap(a=>sides.map(b=>{ const t=turn/57.3, lx=a*w*.47, lz=b*d*.5; return timber(0x5f4f3d,.07,h*1.02,.05,x+lx*Math.cos(t)+lz*Math.sin(t),y+h/2,z-lx*Math.sin(t)+lz*Math.cos(t),0,turn); }))];
const sackAt=(c,x,y,z,s=1,turn=0)=>part("partSack",c,"cloth",[x,y,z],[0,turn,0],[3.1*s,2.4*s,3.1*s]);
SHAPES.partSack=SHAPES[SACK];
const tinCan=(c,x,y,z)=>["tube",c,[.1,.13,.1],[x,y+.065,z],[0,0,0],"metal"];
const jar=(c,x,y,z)=>[["tube",c,[.1,.14,.1],[x,y+.07,z],[0,0,0],"plain"],["tube",0x8a7a52,[.1,.025,.1],[x,y+.15,z],[0,0,0],"metal"]];
const mast=(h,c=0x6d5a48)=>pipe(c,.09,h,0,h/2,0,0,0,0,"wood");

MODELS.lootBag=[...campBag(0x5b4b38,0,0,1.25,15),...campBag(0x566044,.42,.18,.7,70),canvas(0x8a7c5a,.5,.03,.34,-.38,.05,.24,0,30)];

// ---------- Tents ----------

function ridgeTent(c,c2,seed) {                 // open in front (+z)
  const sag=v=>.13*(1-v*v), top=1.62;
  const fly=(u,v)=>{ const k=Math.abs(u), y=(top-sag(v))*Math.pow(1-k,.94)+.02; return [u*1.28+.02*Math.sin(v*7+u*3),y-.07*Math.sin(k*3.14)*(1-.4*v*v),v*1.5+(.05*Math.sin(u*5))]; };
  const wing=s=>clothOf((u,v)=>{ const k=(u+1)/2, y=(v+1)/2; return [s*(1.22*(1-y)*(1-k*.62)+.02),y*top*.96,1.47+.1*Math.sin(y*4)+k*.3*(1-y)]; },5,6,c2,{seed:seed+2});
  return [clothOf(fly,12,8,c,{seed}),clothOf((u,v)=>{ const y=(v+1)/2; return [u*1.2*(1-y),y*top*.97,-1.46-.05*Math.cos(u*2)]; },6,6,c2,{seed:seed+1}),wing(-1),wing(1),
    plainBox(0x14120e,1.5,.02,2.5,0,.03,0),...bedroll(0x59604a,-.45,-.1,4),...campBag(0x5b4b38,.6,.5,.9,20),campPost(0,1.55,1.66),campPost(0,-1.5,1.66),
    ...sides.flatMap(s=>[-1,0,1].flatMap(v=>guy(s*1.2,.34,v*1.3,s*1.75,v*1.65))),...guy(0,1.6,1.55,.25,2.5),...guy(0,1.6,-1.5,-.2,-2.4),
    patchOn(c2+0x141008,.42,.36,-.62,.86,.4,0,8,51),patchOn(0x6a4a3a,.3,.3,.74,.72,-.6,0,-6,-51)];
}
function houseTent(c,c2,w,d,h,seed,{door=true,cross=false}={}) {
  const walls=.58*h, line=[[-1,0],[-.985,.5],[-.97,1],[-.5,1.42],[0,1.78],[.5,1.42],[.97,1],[.985,.5],[1,0]].map(([x,y])=>[x*w,y<=1?y*walls:walls+(y-1)/.78*(h-walls)]);
  const at=u=>{ const t=(u+1)*4, i=Math.min(7,Math.floor(t)), f=t-i; return [line[i][0]+(line[i+1][0]-line[i][0])*f,line[i][1]+(line[i+1][1]-line[i][1])*f]; };
  const body=clothOf((u,v)=>{ const [x,y]=at(u), sag=.09*(1-Math.cos((v+1)*Math.PI*Math.max(2,Math.round(d)))/2*1)*(y>walls*.9?1:.3); return [x+(y<walls?.03*Math.sin(v*9+u*4):0),y-sag*.6,v*d]; },16,Math.round(d*7),c,{seed,sharp:34,hem:.35});
  const gable=(z,open)=>open?sides.map(s=>clothOf((u,v)=>{ const y=(v+1)/2, k=(u+1)/2, full=w*(y*h<walls?.99:.99*(1-(y*h-walls)/(h-walls))), inner=w*.3*(1-y*.9); return [s*(Math.min(inner,full)*(1-k)+full*k),y*h*.985,z+.05*Math.sin(k*9)*(1-y)+(1-k)*.14*(1-y)]; },6,8,c2,{seed:seed+4+s,hem:.35})):[clothOf((u,v)=>{ const y=(v+1)/2; return [u*w*(y*h<walls?.99:.99*(1-(y*h-walls)/(h-walls))),y*h*.985,z+.03*Math.sin(u*6)]; },8,8,c2,{seed:seed+4,hem:.35})];
  return [body,...gable(d*.985,door),...gable(-d*.985,false),plainBox(0x15130f,w*1.5,.02,d*1.7,0,.03,0),...sides.map(s=>campPost(0,s*d,h+.12)),pipe(0x6d5a48,.07,d*2+.2,0,h+.02,0,90,0,0,"wood"),
    ...sides.flatMap(s=>repeat(Math.round(d)+1,i=>guy(s*w*.97,walls,(i/Math.round(d)*2-1)*d*.96,s*(w+.62),(i/Math.round(d)*2-1)*d*1.02)).flat()),
    ...(door?[canvas(0x6f6248,w*.9,.1,.7,0,.1,d*.3),...campBag(0x4a4438,-w*.45,d*.45,.9,30)]:[]),
    ...(cross?[[-1,1]].flatMap(()=>sides.flatMap(s=>[canvas(0x2f7a4a,.62,.015,.2,s*w*.5,walls+(h-walls)*.53,0,0,90,s*-90*Math.atan2(h-walls,w*.97)/1.5708*1),canvas(0x2f7a4a,.2,.016,.62,s*w*.5,walls+(h-walls)*.53,0,0,90,s*-90*Math.atan2(h-walls,w*.97)/1.5708*1)])):[])];
}
function bellTent(c,c2,seed) {                  // round, around one pole
  const R=1.72, n=24, wall=.5, h=2.75;
  const rows=[[0,1],[wall*.5,.995],[wall,.98],[wall+.4,.78],[wall+.95,.5],[wall+1.5,.27],[h-.25,.1],[h,.035]];
  const shape=skin(rows.map(([y,r])=>repeat(n,i=>{ const a=i/n*6.2832, pleat=i%2?1:.955+.03*(y/h), bow=y>wall&&y<h-.3?-.03:0; return [Math.sin(a)*R*r*pleat,y+bow+(i%2?0:-.02),Math.cos(a)*R*r*pleat]; })),{sharp:26,fine:1.4,grain:1,paint:p=>{ const worn=noisy(p.x*1.2,p.y*.8,p.z*1.2,seed), low=step01(.5,0,p.y+.2*noisy(p.x*3,0,p.z*3,seed)); return blend(shade(c,.78+.4*worn),shade(0x4b4232),Math.min(.85,low*.75+step01(.66,.95,worn)*.5)); }});
  return [part(shape,0xffffff,"cloth"),mast(h+.25),["ball",0x6d5a48,[.16,.12,.16],[0,h+.27,0],[0,0,0],"wood"],
    clothOf((u,v)=>{ const y=(v+1)/2; return [u*.5*(1-y*.92),.02+y*1.75,R*(1.02-.0*y)*(y<.28?1:1-(y-.28)*.86)+.03]; },3,7,0x17140f,{dirt:0,hem:0,seed}),
    ...sides.map(s=>clothOf((u,v)=>{ const y=(v+1)/2, k=(u+1)/2; return [s*(.5*(1-y*.92)+k*.36*(1-y)),.02+y*1.75,R*(y<.28?1:1-(y-.28)*.86)+.06+.12*k*(1-y)]; },4,7,c2,{seed:seed+1})),
    ...repeat(8,i=>{ const a=(i+.5)/8*6.2832; return guy(Math.sin(a)*R*.97,wall,Math.cos(a)*R*.97,Math.sin(a)*(R+.75),Math.cos(a)*(R+.75)); }).flat(),canvas(0x7a6a4c,1,.03,.7,0,.03,R+.3,0,4)];
}
function tarp(c,seed) {                         // tied to two posts, open in front
  const f=(u,v)=>{ const k=(v+1)/2; return [u*(1.35-.1*Math.sin(k*3.1)),.12+1.62*Math.pow(k,.8)-.16*(1-u*u)*Math.sin(k*3.14)-.05*Math.sin(u*9)*k*(1-k),-1.35+k*2.55]; };
  return [clothOf(f,10,10,c,{seed,sharp:60}),...sides.flatMap(s=>[campPost(s*1.34,1.2,1.85),...guy(s*1.34,1.78,1.2,s*1.7,2.1),pipe(0x6d5a48,.05,.3,s*1.32,.08,-1.38,20,0,0,"wood")]),
    plainBox(0x1a1712,2.3,.02,1.9,0,.03,-.1),...bedroll(0x4f5a62,-.62,-.12,3),...bedroll(0x6a4a38,.28,-.2,-5),...campBag(0x566044,1.05,.35,1,40),...crateAt(1.02,.02,-.45,.5,.36,.4,12),tinCan(0x7d8684,.95,.38,-.45),tinCan(0x8a4a34,1.1,.38,-.4),patchOn(0x6a6a5a,.5,.4,.4,1.02,-.2,-30,0,2)];
}
Object.assign(MODELS,{
  tentA:ridgeTent(0x6c7052,0x5d6148,11), tentB:houseTent(0x857a5e,0x766b50,1.2,1.4,1.95,23), tentC:bellTent(0xa39a7e,0x8d8468,31), tentLong:houseTent(0x928a72,0x7f7760,1.75,3.45,2.5,47), tentDoctor:houseTent(0xb3ad9a,0xa09a86,1.45,1.35,2.3,59,{cross:true}), tarpShelter:tarp(0x4f6672,71),
});

// ---------- Fire, light and sitting ----------

Object.assign(MODELS,{
  fireRing:[...repeat(10,i=>["rockS",[0x77746a,0x5c5a53,0x6b675d][i%3],[.27,.22,.24],[Math.sin(i*.628)*.48,.07,Math.cos(i*.628)*.48],[0,i*47,0],"stone"]),["tube",0x1d1a18,[.86,.04,.86],[0,.025,0],[0,0,0],"plain"],...repeat(5,i=>pipe(0x2b2420,.1,.66,Math.sin(i*1.26)*.13,.13,Math.cos(i*1.26)*.13,62*Math.cos(i*1.26),0,-62*Math.sin(i*1.26),"wood")),...repeat(8,i=>["ball",[0x8a857a,0x3a3632][i%2],[.2,.03,.16],[wobble(i,.34),.045,wobble(i+4,.34)],[0,i*40,0],"plain"])],
  cookPot:[...repeat(3,i=>{ const a=i*2.094+.5; return part(cord([[Math.sin(a)*.72,.02,Math.cos(a)*.72],[0,1.5,0]],.05,2),0x5b4734,"wood"); }),pipe(0x3a3f40,.018,.62,0,1.18,0),part(lathe([[0,.12],[.03,.19],[.16,.215],[.27,.2],[.29,.215],[.3,.2]],{n:16,sharp:40,paint:rusty(0x33383a,.4)}),0xffffff,"metal",[0,.58,0]),["tube",0x6a5238,[.36,.02,.36],[0,.855,0],[0,0,0],"plain"],pipe(0x6d5a48,.03,.5,.1,.98,.04,0,0,-28,"wood")],
  logSeat:[part(skin(repeat(7,i=>circle(10,.21+.012*Math.sin(i*2),.19).map(([a,b],k)=>[a+.01*Math.sin(k*5+i),b+.2,i*.27-.81])),{sharp:50,grain:2,paint:p=>blend(shade(0x6f5843,.7+.6*noisy(p.x*4,p.y*4,p.z,3)),shade(0x4f5638),step01(.3,.05,p.y)*.6)}),0xffffff),...sides.map(s=>["tube",0xa08762,[.34,.02,.32],[0,.2,s*.815],[90,0,0],"wood"]),canvas(0x6a4a3c,.44,.035,.5,0,.4,.25,0,0,0)],
  lanternPost:[campPost(0,0,2.1),timber(0x5b4734,.05,.05,.42,0,2.02,.18),pipe(0x3a3f40,.014,.16,0,1.92,.34),["tube",0x3a3f40,[.17,.05,.17],[0,1.84,.34],[0,0,0],"metal"],["tube",0xffc98a,[.12,.18,.12],[0,1.73,.34],[0,0,0],"plain"],["tube",0x3a3f40,[.18,.05,.18],[0,1.63,.34],[0,0,0],"metal"],...repeat(4,i=>pipe(0x3a3f40,.012,.2,.07*Math.sin(i*1.571),1.73,.34+.07*Math.cos(i*1.571)))],
});

// ---------- Trade and work ----------

const counter=(c,seed)=>[...repeat(5,i=>timber([0x87755c,0x7b6a52,0x927f66][(i+seed)%3],3,.05,.19,wobble(i+seed,.03),.86,i*.2-.4,0,0,wobble(i,.5))),...sides.flatMap(s=>sides.map(b=>timber(0x5f4f3d,.09,.84,.09,s*1.32,.42,b*.36))),timber(0x5f4f3d,2.7,.07,.06,0,.3,.36),clothOf((u,v)=>[u*1.48,.84-.56*(v+1)/2+.02*Math.sin(u*14),.52+.035*Math.sin(u*17)*(v+1)],20,3,c,{hem:0,seed})];
const stallPosts=sides.flatMap(s=>[campPost(s*1.45,-.62,2.15),campPost(s*1.45,.66,2.45)]);
// Roofs are models of their own: they lift off when you come close, or you would never see who stands under them.
const roofed=(c,seed)=>[clothOf((u,v)=>[u*1.62,2.14+.16*(v+1)-.1*(1-u*u)*(1-v*v)-(Math.abs(v)>.98?.0:0),v*.86],10,8,c,{seed,hem:0}),clothOf((u,v)=>[u*1.62,2.44-.24*(v+1)/2*(Math.round((u+1)*6)%2?1:.72),.87+.02*Math.sin(u*11)],24,2,c-0x101008,{seed:seed+1,hem:0})];
Object.assign(MODELS,{
  stallFish:[...counter(0x59686c,3),...stallPosts,...repeat(5,i=>part(skin([[-.2,.012,.05],[-.15,.018,.022],[-.05,.032,.055],[.06,.034,.06],[.14,.02,.035],[.17,.008,.012]].map(([z,a,b])=>circle(8,a,b).map(([x,y])=>[x,y*.5,z])),{sharp:60,paint:p=>shade(p.y>0?0x59686a:0xa9aca2)}),0xffffff,"metal",[-1.05+i*.19,.92,.1],[0,8+wobble(i,9),0])),
    ...repeat(4,i=>{ const x=.95-i*.02; return part(skin([[-.2,.01,.03],[-.05,.02,.05],[.1,.02,.04],[.17,.006,.01]].map(([z,a,b])=>circle(6,a,b).map(([x,y])=>[x,z,y])),{sharp:60}),0x7a5a3c,"cloth",[-.9+i*.55,1.95,.5],[0,i*40,180]); }),...crateAt(.55,.89,-.05,.5,.2,.4,6),...repeat(7,i=>["ball",[0x6a5a3a,0x8a7a4c][i%2],[.1,.09,.1],[.4+(i%4)*.1,1.1,-.14+.16*Math.floor(i/4)],[0,0,0],"cloth"]),...jar(0x9a7a3a,1.15,.89,.2),...jar(0x7a4030,1.3,.89,.05),["tube",0x8d9294,[.34,.04,.34],[.1,.9,.12],[0,0,0],"metal"],pipe(0x8d9294,.02,.3,.1,1.05,.12)],
  stallTools:[...counter(0x6a4f38,7),...stallPosts,timber(0x6d5a48,2.8,.9,.05,0,1.62,-.58),...repeat(3,i=>[pipe(0x7d6b57,.035,.52,-1+i*.36,1.66,-.53,0,0,wobble(i,8),"wood"),steel(0x767d7c,.2,.07,.06,-1+i*.36,1.92,-.53)]).flat(),...repeat(4,i=>steel([0x8d9294,0x6a706e][i%2],.045,.34+.06*i,.02,.3+i*.2,1.7,-.53,0,0,wobble(i,5))),["tube",0x23211f,[.38,.07,.38],[1.15,1.66,-.5],[90,0,0],"plain"],
    steel(0x7a3a2c,.5,.22,.26,-1.05,1.0,.02,0,8),...repeat(6,i=>["tube",[0xa8402a,0xc9a24a,0x2f5a7a,0x3f6b4a][i%4],[.16,.05,.16],[-.4+i*.17,.92,.24-.3*(i%2)],[0,0,0],"plain"]),...crateAt(.85,.89,-.02,.54,.16,.4,-5),...repeat(9,i=>steel([0x8d9294,0x6b5a42][i%2],.1,.05,.07,.66+(i%4)*.12,1.06,-.14+.14*Math.floor(i/4),0,i*40)),["ball",0xffe0b0,[.1,.13,.1],[.2,1.0,.25],[0,0,0],"plain"]],
  stallGreens:[...counter(0x5c6a42,2),...stallPosts,...[[-1,0x6f8a3c,[.17,.15,.17]],[-.32,0xa8622c,[.07,.22,.07]],[.36,0x8a3a28,[.13,.12,.13]],[1.04,0xa8843c,[.15,.12,.15]]].flatMap(([x,c,s],k)=>[...crateAt(x,.89,.02,.6,.17,.62),...repeat(10,i=>["ball",c-(i%3)*0x080604,s,[x-.2+(i%4)*.135,1.09,-.17+.17*Math.floor(i/4)],[k===1?78:0,i*50,0],"cloth"])]),...repeat(4,i=>["cone",0x8a7a42,[.16,.34,.16],[-1+i*.66,1.98,.5],[180,0,0],"cloth"]),sackAt(0x9a8a66,-1.1,0,.95,.95,20),sackAt(0x8a7c5a,-.72,0,1.0,.8,-14)],
  benchOut:[...tableAt(0,0,2.3,.85,.8,0x6d5a48),steel(0x3a4548,.3,.2,.16,-.75,1.02,.1,0,14),steel(0x59605f,.36,.07,.13,-.72,1.16,.12,0,14),...repeat(5,i=>steel([0x7a5238,0x6a706e][i%2],.22-.02*i,.07,.1,.1+i*.2,.96,.14-.2*(i%2),0,i*37)),["tube",0x59463a,[.3,.14,.3],[.15,1.0,-.2],[0,0,0],"metal"],canvas(0x6a5a48,.5,.02,.4,.8,.94,.1,0,18),...crateAt(.6,.02,0,.6,.36,.5,8)],
  toolRack:[...sides.map(s=>campPost(s*.85,0,1.75)),timber(0x6d5a48,1.9,.09,.05,0,1.6,.02),timber(0x6d5a48,1.9,.09,.05,0,.95,.02),...repeat(6,i=>[pipe(0x87755c,.04,1.15,-.66+i*.26,1.0,.1,6,0,wobble(i,4),"wood"),i%2?steel(0x767d7c,.2,.24,.03,-.66+i*.26,.42,.15,8):steel(0x6b4a34,.24,.07,.05,-.66+i*.26,1.52,.1)]).flat()],
  netRack:[...sides.map(s=>campPost(s*1.5,0,1.85)),pipe(0x6d5a48,.07,3.1,0,1.78,0,0,0,90,"wood"),...repeat(15,i=>part(cord([[i*.2-1.4,1.78,.02],[i*.2-1.37+wobble(i,.04),1.0,.05],[i*.2-1.4+wobble(i+2,.07),.3+.22*Math.abs(Math.sin(i*.7)),.02]],.013,7),0x7d8a78,"cloth")),...repeat(6,j=>part(cord(repeat(6,k=>[k*.56-1.4,1.6-j*.22-.07*(k%2),.05]),.012,12),0x7d8a78,"cloth")),...repeat(6,i=>["ball",[0xb5622c,0xa9a591][i%2],[.1,.1,.1],[i*.52-1.3,1.66,.06],[0,0,0],"plain"])],
  awningBig:[...[[-2.6,-1.9,2.5],[2.6,-1.9,2.5],[-2.6,2.1,2.9],[2.6,2.1,2.9]].map(([x,z,h])=>campPost(x,z,h,0x59605f,.07)),...[[-2.6,-1.9],[2.6,-1.9],[-2.6,2.1],[2.6,2.1]].flatMap(([x,z])=>guy(x,2.45,z,x*1.4,z*1.5))],
  awningBigRoof:[clothOf((u,v)=>[u*2.8,2.48+.22*(v+1)-.2*(1-u*u)*(1-v*v)-.03*Math.sin(u*8),v*2.15+.1],14,12,0x8a7a58,{hem:0,seed:81,dirt:.7}),patchOn(0x4f6672,1.1,.8,.9,2.56,.3,-6,10,2)],
  stallFishRoof:roofed(0x7f8a86,5), stallToolsRoof:roofed(0x8a5f3a,9), stallGreensRoof:roofed(0x6f7a50,4),
});

// ---------- Stores ----------

Object.assign(MODELS,{
  crateStack:[...crateAt(-.35,0,0,.7,.5,.6,6),...crateAt(.45,0,.05,.66,.46,.58,-8,0x7b6a52),...crateAt(-.1,.5,.02,.64,.42,.52,14,0x927f66),sackAt(0x8a7c5a,.52,.46,.02,.8,30),canvas(0x6a6a5a,.3,.02,.24,-.1,.935,.02,0,30)],
  waterButt:[part(lathe([[0,.3],[.05,.33],[.35,.385],[.7,.385],[1.0,.33],[1.05,.32]],{n:16,sharp:30,paint:p=>shade(0x6d5743,.75+.5*noisy(p.x*6,p.y,p.z*6,5))}),0xffffff),...[.18,.52,.88].map(y=>["tube",0x3f4645,[y===.52?.79:.72,.05,y===.52?.79:.72],[0,y,0],[0,0,0],"metal"]),["tube",0x35505a,[.6,.02,.6],[0,1.05,0],[0,0,0],"plain"],["tube",0x8d9294,[.16,.16,.16],[.42,.72,.1],[0,0,12],"metal"]],
  scrapHeap:[...repeat(26,i=>{ const r=.95*Math.sqrt(((i*7)%26)/26), a=i*2.4, y=.08+.62*(1-r); return i%4===0?["tube",[0x6a4030,0x59605f][i%3?1:0],[.26,.5,.26],[Math.sin(a)*r,y,Math.cos(a)*r],[wobble(i,80),i*40,wobble(i+3,60)],"metal"]:steel([0x6a4030,0x767d7c,0x59463a,0x4c5a5c,0x7a5238][i%5],.3+.3*((i*5)%7)/7,.06+.12*(i%3)/3,.24+.2*(i%2),Math.sin(a)*r,y,Math.cos(a)*r,wobble(i,46),i*53,wobble(i+2,40)); }),["tube",0x23211f,[.62,.18,.62],[.5,.5,.3],[28,0,20],"plain"]],
  lootPile:[...crateAt(-.8,0,-.3,.7,.5,.6,12),...crateAt(.7,0,-.4,.8,.45,.56,-16,0x6b7a5a),...crateAt(-.6,.5,-.25,.6,.36,.5,-10),steel(0x5a6a74,.62,.74,.5,.05,.37,-.5,0,8),canvas(0x5a3f33,.66,.44,.24,.2,.24,.35,0,24),canvas(0x3f5058,.52,.36,.2,-.45,.19,.4,80,-20),...campBag(0x6a5a3a,1.15,.3,1.1,60),...campBag(0x4a5444,-1.15,.3,.95,-30),...repeat(6,i=>tinCan([0x7d8684,0x8a4a34,0xa08a42][i%3],.55+(i%3)*.13,.46,-.5+.14*Math.floor(i/3))),canvas(0x7a4438,.5,.05,.4,.75,.03,.75,0,40)],
  bedGreens:[part(skin(repeat(9,i=>[[-.6,0],[-.5,.15],[-.2,.24],[.2,.24],[.5,.15],[.6,0]].map(([x,y],k)=>[x+.03*Math.sin(i*3+k),y*(i===0||i===8?.2:1)+.02*Math.sin(i*5+k*2),i*.5-2])),{sharp:60,paint:p=>shade(0x4a3a2a,.7+.6*noisy(p.x*4,p.y*4,p.z*4,7))}),0xffffff,"plain"),...repeat(14,i=>{ const x=i%2?.27:-.27, z=Math.floor(i/2)*.56-1.7; return [["ball",[0x6f8a48,0x7d9450,0x647f44][i%3],[.27,.2,.27],[x,.33,z],[0,i*40,0],"cloth"],...repeat(6,k=>canvas([0x56703a,0x62793f][k%2],.2,.02,.26,x+Math.sin(k*1.05)*.18,.3,z+Math.cos(k*1.05)*.18,-28,k*60,0))]; }).flat()],
  driftPost:[part(sweep([[0,-.1,0],[.05,.5,.03],[-.04,1.0,.05],[.1,1.5,0],[.05,1.85,-.08]],t=>circle(8,.085*(1-t*.55)),{steps:14,sharp:60,paint:p=>shade(0x9a9484,.75+.45*noisy(p.x*9,p.y*2,p.z*9,4))}),0xffffff),part(sweep([[0,.95,.04],[-.2,1.2,.1],[-.34,1.5,.08]],t=>circle(6,.04*(1-t*.6)),{steps:8,sharp:60}),0x8f8878),...repeat(5,i=>part(cord([[.06-.0*i,1.3-i*.03,.05],[.1+wobble(i,.05),1.1-i*.05,.12],[.08+wobble(i+2,.08),.86-i*.06,.14]],.012,6),0x8a8674,"cloth")),...repeat(3,i=>["ball",[0xd2ccba,0xa79f8c][i%2],[.08,.06,.05],[.1+wobble(i,.06),.82-i*.06,.15],[0,i*50,0],"stone"])],
});

// ---------- Fences, signs and flags ----------

const stakesRow=seed=>[...repeat(11,i=>{ const h=1.55+.28*rolled(seed,i), x=i*.185-.925; return [pipe([0x6d5a48,0x5f4f3d,0x7a6550][(i+seed)%3],.15+.03*rolled(seed,i+20),h,x,h/2,wobble(i+seed,.035),wobble(i,2),0,wobble(i+seed,2.4),"wood"),["cone",0x9a8363,[.15,.24,.15],[x+wobble(i+seed,2.4)*-.026,h+.1,wobble(i+seed,.035)],[0,0,wobble(i+seed,2.4)],"wood"]]; }).flat(),...[.5,1.15].map(y=>timber(0x57452f,2.04,.09,.06,0,y,.11,0,0,wobble(seed+y*3,2)))];
const sheetRow=seed=>[...sides.map(s=>campPost(s*.96,-.07,2,0x57452f,.1)),...repeat(3,i=>{ const k=Math.floor(rolled(seed,i)*4), h=1.45+.4*rolled(seed,i+5), x=i*.66-.66; return k===0&&i===1?steel([0x5f6f78,0x7a5f3a][seed%2],.8,1.05,.06,x,.75,.05,0,0,3):tin([0x7a7f7c,0x6f5444,0x5f6a66,0x7d6a54][k],.72,h,.035,x,h/2,wobble(i+seed,.03),0,0,wobble(i+seed*3,2.5)); }),timber(0x6d5a48,2.04,.1,.05,0,1.18,.08,0,0,wobble(seed,3)),...(seed%2?[timber(0x7d6b57,1.5,.13,.04,.1,.62,.09,0,0,-14)]:[])];
const board=(...text)=>[...sides.map(s=>campPost(s*.62,0,1.9)),...repeat(3,i=>timber([0x87755c,0x7b6a52,0x927f66][i],1.55+wobble(i,.06),.25,.05,wobble(i,.03),1.28+i*.26,.06,0,0,wobble(i,1.2))),...text];
const rag=(c,seed)=>[mast(3.1,0x5b4734),clothOf((u,v)=>{ const k=(u+1)/2, tear=k>.9?.1*Math.sin(v*13+seed):0; return [.05+k*1.15-tear,2.5+v*.42*(1-.15*k)-.2*k*k,.1*Math.sin(k*7+v)*k]; },12,8,c,{hem:0,seed,dirt:.9})];
Object.assign(MODELS,{
  campStakes:stakesRow(3), campStakesB:stakesRow(8), campSheet:sheetRow(4), campSheetB:sheetRow(9),
  signLanding:board(part(skin([[-.2,.006,.045],[-.14,.008,.018],[-.02,.01,.055],[.1,.01,.05],[.17,.006,.01]].map(([z,a,b])=>circle(8,a,b).map(([x,y])=>[z*1.9,y*1.9,x])),{sharp:60}),0x3f5a66,"plain",[0,1.55,.1])),
  signYard:[...board(["tube",0x3a3f40,[.5,.03,.5],[0,1.54,.1],[90,0,0],"metal"],["tube",0xa98a4a,[.3,.04,.3],[0,1.54,.1],[90,0,0],"metal"],...repeat(8,i=>steel(0x3a3f40,.1,.1,.03,Math.sin(i*.785)*.27,1.54+Math.cos(i*.785)*.27,.1,0,0,-i*45)))].map(turnQuarter),
  signFold:[...board(pipe(0x4f5f32,.035,.52,0,1.55,.1,0,0,0,"plain"),...repeat(6,i=>["ball",0x5f7438,[.17,.07,.03],[(i%2?1:-1)*.1,1.44+Math.floor(i/2)*.13,.1],[0,0,(i%2?1:-1)*28],"plain"]))].map(turnQuarter),
  raiderFlag:[...rag(0x23201d,5),...sides.map(s=>canvas(0x8a2f24,.52,.07,.012,.55,2.42,.07,0,-6,s*40))],
  spikeWall:[timber(0x57452f,.16,.16,3.1,0,.55,0),...repeat(9,i=>["cone",[0x8a7455,0x6d5a48][i%2],[.14,1.5,.14],[.42,.62,i*.36-1.44],[wobble(i,7),0,-62+wobble(i,6)],"wood"]),...[-1.1,0,1.1].flatMap(z=>[timber(0x5b4734,.1,1.15,.1,-.18,.42,z,0,0,32),timber(0x5b4734,.1,1.15,.1,.1,.42,z,0,0,-32)]),...repeat(4,i=>part(cord([[.05,.64,i*.8-1.3],[.2,.55,i*.8-1.1],[.05,.45,i*.8-.9]],.014,5),0x6a5548,"metal"))],
  lookout:[...sides.flatMap(a=>sides.map(b=>pipe(0x5f4f3d,.16,3.5,a*.95,1.72,b*.95,b*-3,0,a*3,"wood"))),...repeat(7,i=>timber([0x7d6b57,0x6d5a48,0x87755c][i%3],2.1,.06,.28,0,2.55,i*.3-.9)),...sides.flatMap(s=>[timber(0x6d5a48,2.1,.08,.05,0,3.2,s*1.0),timber(0x6d5a48,.05,.08,2.1,s*1.0,3.2,0),timber(0x5b4734,2.6,.09,.06,0,1.3,s*1.04,0,0,s*38)]),...repeat(7,i=>timber(0x6d5a48,.6,.06,.06,0,.35+i*.34,1.2,-4)),...sides.map(s=>timber(0x5b4734,.07,2.9,.07,s*.32,1.35,1.2,-4)),clothOf((u,v)=>[u*1.2,4.3-.1*(1-u*u)+.18*v,v*1.15],8,6,0x565c41,{hem:0,seed:91}),...sides.flatMap(a=>sides.map(b=>campPost(a*.95,b*.95,4.25,0x57452f,.06)))],
});
function turnQuarter([a,c,s,[x,y,z],[rx,ry,rz]=[0,0,0],...rest]) { return [a,c,s,[z,y,-x],[rx,ry+90,rz],...rest]; }

// ---------- On wheels ----------

Object.assign(MODELS,{
  campVan:[...vanParts(0x9a8a6a,0x6f7a72),clothOf((u,v)=>[1.18+(u+1)*.95,2.2-.32*(u+1)-.08*(1-v*v)*(u+1),v*1.35-.2],8,8,0x7a4a38,{hem:0,seed:95}),...sides.flatMap(s=>[campPost(3.0,s*1.3-.2,1.56)]),canvas(0x6a5f48,1.5,.16,1.3,0,2.52,-.5),...repeat(3,i=>canvas([0x5a3f33,0x4f5a44,0x6a6a5a][i],.7,.3,.44,wobble(i,.2),2.7,-1.1+i*.62,0,i*25))],
  traderWagon:[...sides.flatMap(s=>sides.map(b=>[["tube",0x1e1d1b,[.72,.22,.72],[s*1.05,.36,b*1.15],[0,0,90],"plain"],["tube",0x8a8f8c,[.36,.24,.36],[s*1.05,.36,b*1.15],[0,0,90],"metal"]]).flat()),timber(0x6d5a48,1.9,.14,3.6,0,.72,0),...sides.flatMap(s=>repeat(4,i=>timber([0x4f6a5c,0x58735f,0x48624f][i%3],.06,.24,3.5,s*.94,.9+i*.25,0))),...repeat(4,i=>timber([0x58735f,0x48624f][i%2],1.86,.24,.06,0,.9+i*.25,-1.74)),
    ...repeat(5,i=>part(cord(repeat(7,k=>{ const a=k/6*Math.PI; return [Math.cos(a)*.95,1.86+Math.sin(a)*.85,i*.86-1.72]; }),.035,14),0x6d5a48,"wood")),clothOf((u,v)=>{ const a=(u+1)/2*Math.PI, w=1-.035*Math.sin((v+1)*6.28*2)**2; return [Math.cos(a)*.98*w,1.84+Math.sin(a)*.89*w,v*1.76]; },14,20,0xa3987a,{hem:0,seed:97,sharp:60}),timber(0x6d5a48,.12,.1,1.7,0,.6,2.5,-8),timber(0x87755c,.9,.05,.5,0,.5,1.95),canvas(0x17140f,1.5,1.2,.02,0,1.75,1.6)],
});
Object.assign(PROP_SHADOW,{ tentA:[1.5,1.7],tentB:[1.4,1.6],tentC:[1.9,1.9],tentLong:[2,3.7],tentDoctor:[1.7,1.6],tarpShelter:[1.5,1.5],campVan:[1.2,2.8],traderWagon:[1.2,2],lookout:[1.2,1.2],stallFish:[1.7,.9],stallTools:[1.7,.9],stallGreens:[1.7,.9],crateStack:[.9,.6],waterButt:[.5,.5],lootPile:[1.4,.8],scrapHeap:[1.1,1],logSeat:[.3,.9],benchOut:[1.2,.5] });
