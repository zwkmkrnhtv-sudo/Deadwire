// Closed buildings: four walls with windows, a door on the south side and a whole roof.
// From outside one mesh shows all of it. Once you are in, the roof and the walls toward the camera go away.

const CLOSED={};                         // kind -> what its walls and roof are made of
// Takes the place of an open shell: gives back the floor, and remembers the rest for buildWalls.
function rooms(kind,{ wall, c, high=3.2, floor=0x6e6c65, planks=false, trim=0x5c4a38, second=0, inner=0xa39a7c, roof=0x6b706b, top="flat", door=0x5a4632, boarded=1, front }) {
  CLOSED[kind]={wall,c,high,trim,second,inner,roof,top,door,boarded,front};
  siteLights[kind]=[1.42,2.62,3.42];
  return [cement(0x6e6c65,8.15,.18,6.2,0,0,0),...(planks?repeat(9,i=>timber([floor,floor+0x080604,floor-0x0a0806][i%3],7.6,.06,.62,0,.12,i*.64-2.56)):[cement(floor,7.55,.05,5.55,0,.11,0)]),
    // What stays of a wall while it is hidden.
    ...sides.flatMap(s=>[wall(c,.2,.34,6,s*3.9,.17,0),wall(c,2.85,.34,.2,s*2.45,.17,3)]),wall(c,7.8,.34,.2,0,.17,-3),cement(0x8a867a,2.2,.12,.8,0,.06,3.4)];
}
const doorHole={u:0,w:1.9,low:0,top:2.36}, hole=(u,floor=0,w=1.25)=>({u,w,low:floor+1.0,top:floor+2.25});
// One wall: solid between the holes, and above and below them. put places a flat box at u along the wall.
function wallWith(spec,long,high,holes,put,out) {
  const cuts=[...holes].sort((a,b)=>a.u-b.u), solid=(from,to,low,top)=>{
    if (to-from<.02 || top-low<.02) return;
    if (spec.wall===timber) for (let y=low,i=400+Math.round(low*5+from);y<top-.01;y+=.28,i++) put(timber,[spec.c,spec.c+0x080706,spec.c-0x0b0a09,spec.c+0x10100e][(i*3+(i>>2))%4],(from+to)/2,y+Math.min(.28,top-y)/2,to-from,Math.min(.285,top-y),.2+.02*(i%2));
    else put(spec.wall,spec.c,(from+to)/2,(low+top)/2,to-from,top-low,.24);
    out.inner.push([(from+to)/2,(low+top)/2,to-from,top-low]);
  };
  for (const level of [0,1]) {           // upstairs has its own windows
    const base=level?spec.high:0, tall=level?spec.second:spec.high;
    if (!tall) continue;
    let from=-long/2;
    for (const h of cuts.filter(h=>(h.low>=spec.high)===!!level)) {
      solid(from,h.u-h.w/2,base,base+tall); solid(h.u-h.w/2,h.u+h.w/2,base,h.low); solid(h.u-h.w/2,h.u+h.w/2,h.top,base+tall);
      from=h.u+h.w/2;
    }
    solid(from,long/2,base,base+tall);
  }
}
function buildWalls(kind) {
  const spec=CLOSED[kind], tall=spec.high+spec.second, t=spec.trim, made={}, up=spec.second?[hole(-2.2,spec.high),hole(2.2,spec.high)]:[];
  const wide=!!spec.front;               // a shop has one big window on each side of the door
  const plans={ S:[7.8,[doorHole,...(wide?[-2.42,2.42].map(u=>({u,w:2.1,low:.75,top:2.4})):[hole(-2.4),hole(2.4)]),...up]], N:[7.8,[hole(-2.1),hole(2.1),...up]], E:[6,[hole(.2),...(spec.second?[hole(0,spec.high)]:[])]], W:[6,[hole(-.4),...(spec.second?[hole(0,spec.high)]:[])]] };
  Object.entries(plans).forEach(([side,[long,holes]],n)=>{
    const flat=side==="S"||side==="N", at=side==="S"||side==="E"?1:-1, off=flat?3*at:3.9*at, parts=[], out={inner:[]};
    const box=(make,c,u,y,w,h,d,more=0,tilt=0)=>parts.push(flat?make(c,w,h,d,u,y,off+more*at,0,0,tilt):make(c,d,h,w,off+more*at,y,u,tilt,0,0));
    wallWith(spec,long,tall,holes,(make,c,u,y,w,h,d)=>box(make,c,u,y,w,h,d),out);
    for (const [u,y,w,h] of out.inner) if (y-h/2<spec.high) { const low=y-h/2, top=Math.min(spec.high,y+h/2); box(canvas,spec.inner,u,(low+top)/2,w,top-low,.03,-.135); }
    box(timber,0x6a5a48,0,.22,long-.4,.18,.05,-.15);
    holes.forEach((h,i)=>{
      const y=(h.low+h.top)/2, tallness=h.top-h.low, nailed=h!==doorHole && (i*5+n*3+kind.length)%4<spec.boarded;
      box(timber,t,h.u-h.w/2-.06,y,.13,tallness+.16,.34); box(timber,t,h.u+h.w/2+.06,y,.13,tallness+.16,.34); box(timber,t,h.u,h.top+.07,h.w+.32,.15,.36);
      if (h===doorHole) return;
      box(cement,0x8a867a,h.u,h.low-.05,h.w+.3,.1,.46);
      box(plainBox,0x222c2d,h.u,y,h.w,tallness,.05); box(plainBox,0x39494a,h.u-h.w*.2,y+.1,h.w*.32,tallness*.7,.06,.003);
      for (let k=1;k<(h.w>1.6?3:2);k++) box(timber,t,h.u-h.w/2+h.w*k/(h.w>1.6?3:2),y,.05,tallness,.12);
      box(timber,t,h.u,y+(h.w>1.6?.35:0),h.w,.05,.12);
      if (nailed) for (let k=0;k<3;k++) box(timber,[0x7d6b57,0x6d5a48,0x8a7a62][k],h.u+wobble(k+n,.05),h.low+.25+k*(tallness-.4)/2,h.w+.36,.2,.05,.2,wobble(k+i*2,8));
    });
    // The foot of the wall, and corners.
    if (side!=="S") box(masonry,0x77756a,0,.16,long+.3,.34,.36); else for (const s of sides) box(masonry,0x77756a,s*2.48,.16,3.0,.34,.36);
    if (flat) for (const s of sides) box(spec.wall===timber||spec.wall===tin?timber:masonry,spec.wall===timber||spec.wall===tin?t:0x8a867a,s*3.9,tall/2,.3,tall,.32);
    if (spec.second) box(timber,t,0,spec.high,long+.2,.16,.34);
    made[side]=parts;
  });
  // ---------- The roof ----------
  const roof=[], c=spec.roof;
  if (spec.top==="flat") {
    roof.push(cement(c,8.0,.2,6.2,0,tall+.02,0),...sides.map(s=>spec.wall(spec.c,.26,.6,6.3,s*3.95,tall+.3,0)),...sides.map(s=>spec.wall(spec.c,8.1,.6,.26,0,tall+.3,s*3.05)),...sides.map(s=>cement(0x8a867a,.36,.1,6.5,s*3.95,tall+.64,0)),...sides.map(s=>cement(0x8a867a,8.3,.1,.36,0,tall+.64,s*3.05)),
      steel(0x8a918c,1.3,.8,1.0,-1.8,tall+.5,-1.2),["tube",0x3a3f40,[.8,.06,.8],[-1.8,tall+.92,-1.2],[0,0,0],"metal"],pipe(0x6a706e,.2,1.1,1.6,tall+.6,-1.6),["cone",0x59605f,[.42,.2,.42],[1.6,tall+1.2,-1.6],[0,0,0],"metal"],steel(0x59605f,.4,.3,2.4,.9,tall+.3,.9),
      canvas(0x5f6a5e,1.8,.05,1.4,2.2,tall+.15,1.2,0,14),...repeat(7,i=>["rockS",[0x6f6d66,0x807d74][i%2],[.3,.14,.26],[wobble(i,3.2),tall+.16,wobble(i+4,2.4)],[0,i*50,0],"stone"]),...repeat(4,i=>["ball",[0x5f6e3f,0x717b46][i%2],[.7,.16,.4],[wobble(i+3,3.2),tall+.15,(i%2?1:-1)*2.6],[0,i*40,0],"cloth"]));
  } else {
    const tinny=spec.top==="tin", rise=tinny?1.15:2.0, deep=3.55, long=Math.hypot(rise,deep), lean=Math.atan2(rise,deep)*180/Math.PI;
    for (const s of sides) {
      if (tinny) repeat(8,i=>{ const short=(i*3+(s>0?1:0))%7===0; roof.push(tin([c,c+0x0a0908,0x7a5b46][(i*5+(s>0?1:2))%7===0?2:i%2],1.12,.05,short?long*.8:long,i*1.08-3.78,tall+rise/2+.06+(i%2)*.02-(short?.1:0),s*deep/2+(short?s*.3:0),s*lean,0,wobble(i,.8))); });
      else repeat(9,i=>repeat(5,k=>{ const f=(i+.5)/9; if ((i*7+k*3+(s>0?1:0))%29===0) return; roof.push(timber([c,c+0x090706,c-0x0a0908,c+0x060a06][(i*3+k*5)%4],1.76,.07,long/9+.12,k*1.72-3.44+(i%2)*.12,tall+rise*(1-f)+.1+.01*(k%2),s*deep*f,s*lean+3,0,wobble(i+k,.8))); }));
      roof.push(timber(t,8.7,.16,.12,0,tall-.02,s*(deep+.02)));
    }
    roof.push(plainBox(0x1d1a17,7.7,.04,6,0,tall+.02,0),...sides.map(s=>plainBox(0x1d1a17,7.6,.04,long-.2,0,tall+rise/2-.04,s*deep/2,s*lean)),tinny?steel(0x59605f,8.8,.1,.4,0,tall+rise+.1,0):timber(t,8.8,.14,.3,0,tall+rise+.14,0));
    // The gable ends.
    for (const s of sides) { const n=Math.round(rise/.28); for (let i=0;i<n;i++) roof.push(spec.wall(spec.wall===timber?[spec.c,spec.c+0x080706,spec.c-0x0b0a09][i%3]:spec.c,.22,.285,2*deep*(1-(i+.6)/n)*.95,s*3.9,tall+.14+i*.28,0)); if (!tinny) roof.push(plainBox(0x222c2d,.27,.7,.6,s*3.9,tall+.75,0),timber(t,.3,.1,.8,s*3.9,tall+1.14,0),timber(t,.3,.1,.8,s*3.9,tall+.38,0)); }
  }
  // ---------- Beside the door ----------
  const S=made.S;
  S.push(steel(0x3a3f40,.12,.3,.14,1.42,2.7,3.2),["cone",0x59605f,[.34,.2,.34],[1.42,2.76,3.42],[0,0,0],"metal"],steel(0xb9a06a,.2,.26,.03,-1.3,1.6,3.16),plainBox(0x5a4a3a,1.5,.03,.8,0,.13,3.5));
  if (spec.front) S.push(...repeat(9,i=>canvas(i%2?0xb7ae96:spec.front,.86,.05,1.25,i*.86-3.44,2.72+wobble(i,.015),3.62,20)),...repeat(9,i=>canvas(i%2?0xb7ae96:spec.front,.86,.24-.05*(i%3),.04,i*.86-3.44,2.42,4.2)),...sides.map(s=>pipe(0x59605f,.04,1.2,s*3.8,2.5,3.6,70)));
  // What was made for the open front or the roof moves along with it.
  const stay=[];
  for (const p of MODELS[kind]) { const [x,y,z]=p[3]; if (z>2.95 && y>2.5) p[3][2]+=.24; if (y>tall+.1) roof.push(p); else if (z>2.95 && y>1.4) S.push(p); else stay.push(p); }
  MODELS[kind]=stay;
  for (const side of "NESW") MODELS[kind+"Wall"+side]=made[side];
  MODELS[kind+"Roof"]=roof;
  MODELS[kind+"Shell"]=[...made.N,...made.E,...made.S,...made.W,...roof];
  // The leaf hangs on its left edge.
  const d=spec.door, steelDoor=spec.wall===tin||spec.wall===cement;
  MODELS[kind+"Leaf"]=steelDoor?[steel(d,1.84,2.3,.08,.93,1.17,0),steel(d-0x0a0a0a,1.5,.8,.1,.93,.65,0),steel(d-0x0a0a0a,1.5,.8,.1,.93,1.75,0),steel(0xc9b27a,.1,.1,.2,1.62,1.1,0),...repeat(3,i=>steel(0x3a3f40,.1,.16,.12,.05,.4+i*.8,0))]:
    [...repeat(5,i=>timber([d,d+0x0a0806,d-0x080604][i%3],.36,2.3,.07,.2+i*.365,1.17,0)),timber(d-0x101010,1.8,.2,.12,.93,.45,0),timber(d-0x101010,1.8,.2,.12,.93,1.9,0),timber(d-0x101010,.16,1.6,.11,.93,1.17,0,0,0,40),steel(0xb9a06a,.08,.08,.2,1.66,1.1,0),...repeat(2,i=>steel(0x3a3f40,.5,.08,.13,.28,.45+i*1.45,0))];
}

for (const [,kind,,,,place] of SITES) if (!place || kind==="garage" || kind==="store") MODELS[kind] ||= landmark(kind);      // the rest is in settlements.js

// ---------- Drawing ----------

const doorTurn=new Map();
let indoors=0;                           // 0 outside, 1 inside a building: the camera comes a little closer
function drawHouse(site,y,hero,dt) {
  const [name,kind,x,z]=site, here=siteInside(hero.x,hero.z)===site, open=doorOpenAt(site), near=Math.hypot(hero.x-x,hero.z-z-2)<16;
  const turn=doorTurn.get(name)??(open?1:0), now=turn+((open?1:0)-turn)*Math.min(1,dt*9);
  doorTurn.set(name,now);
  if (here) {
    instance(kind,x,y,z,0);
    const facing=(a,b)=>towardEye(a,b)>.35;
    for (const [side,a,b] of [["N",0,-1],["E",1,0],["S",0,1],["W",-1,0]]) if (!facing(a,b)) instance(kind+"Wall"+side,x,y,z,0);
    if (facing(0,1)) return;
  } else {
    if (near && now>.03) instance(kind,x,y,z,0);
    instance(kind+"Shell",x,y,z,0);
  }
  instance(kind+"Leaf",x-.93,y+.1,z+3.0,-1.75*smoother(now));
}
