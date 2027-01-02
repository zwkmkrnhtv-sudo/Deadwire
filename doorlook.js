// Doors of the old buildings: a design for each kind of room, and how they swing on their hinges.
// Every leaf hangs from x 0, its handle side is at DOOR_WIDE.

const DOOR_WIDE=1.08, DOOR_TALL=2.04;
const HALF_W=DOOR_WIDE/2;
const leafPart=(make,c,w,h,d,x,y,z=0)=>make(c,w,h,d,x,y,z);
const planksAcross=(c,n)=>repeat(n,i=>timber([c,c+0x0a0806,c-0x080604][i%3],DOOR_WIDE/n-.008,DOOR_TALL,.06,DOOR_WIDE/n*(i+.5),DOOR_TALL/2,0));
const frameOf=(make,c,rail=.13,d=.07)=>[...[rail/2,DOOR_WIDE-rail/2].map(x=>make(c,rail,DOOR_TALL,d,x,DOOR_TALL/2,0)),...[rail/2,DOOR_TALL-rail/2].map(y=>make(c,DOOR_WIDE-.02,rail,d,HALF_W,y,0))];
const knob=(c=0xcdb274,y=1.0)=>[steel(c,.05,.16,.1,DOOR_WIDE-.09,y,0),["ball",c,[.075,.075,.26],[DOOR_WIDE-.09,y+.02,0],[0,0,0],"metal"]];
const lever=(c=0x9a9e96)=>[steel(c,.05,.2,.1,DOOR_WIDE-.09,1.0,0),steel(c,.15,.03,.2,DOOR_WIDE-.15,1.03,0)];
const hinges=(c=0x4a4a44)=>[.25,1.75].map(y=>steel(c,.05,.14,.12,.02,y,0));
const DOOR_STYLES={
  // Inside
  plain:()=>[...frameOf(timber,0x7d6c54),leafPart(timber,0x8a785e,DOOR_WIDE-.2,DOOR_TALL-.2,.04,HALF_W,DOOR_TALL/2),timber(0x7d6c54,DOOR_WIDE-.1,.12,.07,HALF_W,1.02,0),...knob(0x8f7a4a),...hinges()],
  panel:()=>[leafPart(timber,0x6b4a33,DOOR_WIDE,DOOR_TALL,.05,HALF_W,DOOR_TALL/2),...[[.3,.42],[1.03,.62],[1.7,.38]].flatMap(([y,h])=>sides.map(s=>timber(0x7d5a40,.34,h,.075,HALF_W+s*.23,y,0))),...knob(),...hinges(0x8f7a4a)],
  bath:()=>[leafPart(timber,0xb4b8ac,DOOR_WIDE,DOOR_TALL,.05,HALF_W,DOOR_TALL/2),...frameOf(timber,0xc3c6ba),leafPart(plainBox,0x8fa6a4,.42,.5,.065,HALF_W,1.55),...frameLines(0xc3c6ba,.42,.5,1.55),...repeat(5,i=>timber(0x9ba095,.6,.035,.085,HALF_W,.22+i*.075,0,25)),...lever(0xb9bdb2),...hinges()],
  swing:()=>[leafPart(steel,0x9aa29c,DOOR_WIDE,DOOR_TALL,.05,HALF_W,DOOR_TALL/2),steel(0xb4bab2,DOOR_WIDE-.08,.42,.065,HALF_W,.26,0),["tube",0x59605f,[.44,.07,.44],[HALF_W,1.52,0],[90,0,0],"metal"],["tube",0x31403e,[.34,.085,.34],[HALF_W,1.52,0],[90,0,0],"plain"],steel(0xb4bab2,.16,.34,.065,DOOR_WIDE-.13,1.05,0),...hinges()],
  glazed:()=>[...frameOf(timber,0x6f5d46,.15),leafPart(timber,0x7b684f,DOOR_WIDE-.24,.66,.045,HALF_W,.45),leafPart(plainBox,0x4d5f5c,DOOR_WIDE-.28,1.08,.03,HALF_W,1.36),timber(0x6f5d46,DOOR_WIDE-.1,.1,.07,HALF_W,.82,0),timber(0x6f5d46,.05,1.1,.06,HALF_W,1.36,0),...[1.18,1.54].map(y=>timber(0x6f5d46,DOOR_WIDE-.24,.045,.06,HALF_W,y,0)),...knob(),...hinges()],
  office:()=>[...frameOf(timber,0x574434,.14),leafPart(timber,0x63503d,DOOR_WIDE-.24,.76,.045,HALF_W,.5),leafPart(plainBox,0x9aa8a0,DOOR_WIDE-.28,.96,.03,HALF_W,1.42),timber(0x574434,DOOR_WIDE-.1,.11,.07,HALF_W,.92,0),plainBox(0x2a2f2e,.5,.06,.04,HALF_W,1.5,0),plainBox(0x2a2f2e,.34,.04,.04,HALF_W,1.4,0),...lever(0xcdb274),...hinges(0x8f7a4a)],
  plank:()=>[...planksAcross(0x70604a,5),...[.35,1.7].map(y=>timber(0x5b4c39,DOOR_WIDE-.06,.15,.1,HALF_W,y,0)),timber(0x5b4c39,.13,1.5,.09,HALF_W,1.02,0,0,0,-34),steel(0x3a3632,.05,.3,.16,DOOR_WIDE-.12,1.02,0),...[.35,1.7].map(y=>steel(0x3a3632,.5,.05,.115,.26,y,0))],
  ward:()=>[leafPart(steel,0xa3b0a6,DOOR_WIDE,DOOR_TALL,.05,HALF_W,DOOR_TALL/2),steel(0x8d938c,DOOR_WIDE-.04,.3,.065,HALF_W,.2,0),leafPart(plainBox,0x31403e,.2,.7,.065,DOOR_WIDE-.3,1.5),steel(0x6f8a7c,DOOR_WIDE-.02,.1,.06,HALF_W,1.02,0),...lever(),...hinges()],
  metal:()=>[leafPart(steel,0x5f6a66,DOOR_WIDE,DOOR_TALL,.06,HALF_W,DOOR_TALL/2),...[.5,1.45].map(y=>steel(0x6d7873,DOOR_WIDE-.24,.7,.075,HALF_W,y,0)),plainBox(0x31403e,.3,.16,.09,HALF_W,1.62,0),steel(0x8a3a2c,DOOR_WIDE-.3,.06,.12,HALF_W,1.0,0),...hinges()],
  lab:()=>[leafPart(steel,0x7f8784,DOOR_WIDE,DOOR_TALL,.08,HALF_W,DOOR_TALL/2),leafPart(plainBox,0x2a3836,.52,.36,.095,HALF_W,1.6),...frameLines(0x3a3f40,.52,.36,1.6),...repeat(6,i=>steel(i%2?0x26282a:0xb9912c,.18,.12,.09,.09+i*.18,.98,0)),steel(0x3a3f40,.12,.26,.13,DOOR_WIDE-.13,1.22,0),plainBox(0xa8392a,.04,.04,.14,DOOR_WIDE-.13,1.3,0),...hinges()],
  bars:()=>[...repeat(8,i=>pipe(0x4b5250,.045,DOOR_TALL,.05+i*.14,DOOR_TALL/2,0)),...[.08,1.02,DOOR_TALL-.08].map(y=>steel(0x4b5250,DOOR_WIDE,.08,.06,HALF_W,y,0)),steel(0x3a3f40,.24,.3,.1,DOOR_WIDE-.14,1.02,0),...hinges()],
};
function frameLines(c,w,h,y) { return [...sides.map(s=>timber(c,.05,h+.08,.08,HALF_W+s*w/2,y,0)),...sides.map(s=>timber(c,w+.1,.05,.08,HALF_W,y+s*h/2,0))]; }
for (const [name,make] of Object.entries(DOOR_STYLES)) MODELS["door_"+name]=make();
// Front doors are painted, a color for each building, so you find them from across the street.
const LEAVES={
  wood:c=>[...planksAcross(c,4),...frameOf(timber,c+0x141210,.12,.085),timber(c+0x141210,DOOR_WIDE-.1,.13,.09,HALF_W,.95,0),plainBox(0x26302f,.46,.36,.075,HALF_W,1.52,0),...frameLines(c+0x141210,.46,.36,1.52),steel(0x8f7a4a,.3,.06,.1,HALF_W,.8,0),...knob(),...hinges()],
  steel:c=>[steel(c,DOOR_WIDE,DOOR_TALL,.07,HALF_W,DOOR_TALL/2,0),...[.5,1.52].map(y=>steel(c+0x101010,DOOR_WIDE-.24,.74,.085,HALF_W,y,0)),steel(0xb9a13c,DOOR_WIDE-.2,.07,.13,HALF_W,1.0,0),...hinges()],
  glass:c=>[...frameOf(steel,c,.13,.08),steel(c,DOOR_WIDE-.1,.36,.08,HALF_W,.26,0),steel(c,DOOR_WIDE-.1,.07,.08,HALF_W,1.08,0),plainBox(0x31403e,DOOR_WIDE-.22,DOOR_TALL-.2,.03,HALF_W,DOOR_TALL/2,0),plainBox(0x6d807f,.2,.8,.035,.36,1.5,0,0,0,8),steel(0xc9ccc4,.05,.5,.2,DOOR_WIDE-.18,1.12,0),timber(0x7d6b57,DOOR_WIDE-.16,.14,.05,HALF_W,1.6,.06,0,0,7),...hinges()],
};
MODELS.leafHome=[...planksAcross(0x3f5548,4),...frameOf(timber,0x4a6353,.12,.09),timber(0x4a6353,DOOR_WIDE-.1,.12,.09,HALF_W,.95,0),plainBox(0x26302f,.6,.56,.075,HALF_W,1.5,0),timber(0x4a6353,.05,.56,.09,HALF_W,1.5,0),timber(0x4a6353,.6,.05,.09,HALF_W,1.5,0),...knob(0xb39a5a),...hinges()];
MODELS.homeDoor1=MODELS.leafHome;
MODELS.homeDoor=[...planksAcross(0x4a5b4e,4),...[.35,1.0,1.72].map(y=>steel(0x33393a,DOOR_WIDE-.04,.08,.1,HALF_W,y,0)),steel(0x7a4428,.42,.32,.085,.4,.68,0,0,0,3),plainBox(0x1d2626,.46,.3,.075,HALF_W,1.42,0),...knob(0x8f7a4a),...hinges()];
Object.assign(MODELS,{
  leafGate:[...repeat(9,i=>steel([0x6b6f68,0x62665f][i%2],1.9,.25,.06,.93,.14+i*.255,0)),steel(0x7a3428,1.9,.2,.07,.93,1.16,0),...sides.map(s=>steel(0x3a3f40,.08,2.32,.12,.93+s*.92,1.17,0))],
});
function leafOf(look) {
  if (look.home) return "leafHome";
  const c=look.door||0x7a3f30, name="leaf"+look.leaf+c;
  MODELS[name]||=LEAVES[look.leaf](c);
  return name;
}

// ---------- How a door moves ----------

// A push gets it going, it swings through and settles against its stop. Closing is a little quicker and ends flush.
const DOOR_OPENS=.62, DOOR_CLOSES=.5, DOOR_ANGLE=1.66;
const swings=new Map();                  // by door: how far, which way, and how hard someone beats on it
function swingOf(key,open,way,dt) {
  let s=swings.get(key);
  if (!s) { if (swings.size>400) swings.clear(); swings.set(key,s={t:open?1:0,open,way:way(),beat:0}); }
  if (open!==s.open) { s.open=open; if (open && s.t<.05) s.way=way(); }
  s.t=Math.max(0,Math.min(1,s.t+(open?dt/DOOR_OPENS:-dt/DOOR_CLOSES)));
  s.beat=Math.max(0,s.beat-dt*2.4);
  const t=s.t, eased=open?t*t*(3-2*t)*(1-.3*t)+.3*t*t:t*t*(3-2*t), settle=open && t>.8?Math.sin((t-.8)*15.7)*.035:0;
  return s.way*(eased*DOOR_ANGLE+settle)+(s.beat && t<.1?Math.sin(s.beat*46)*.05*s.beat:0);
}
// Which side a door swings to: away from whoever stands closest.
function pushWay(x,z,a,b) {
  let best=null, near=9;
  for (const who of [game.hero,...game.zombies]) { const far=Math.hypot(flatX(who.x)-x,who.z-z); if (far<near) { near=far; best=who; } }
  return best && (flatX(best.x)-x)*a+(best.z-z)*b<0?-1:1;
}
const LEAF_YAW={ S:0, N:Math.PI, E:Math.PI/2, W:-Math.PI/2 };
const gateUp=new Map();
function drawDoor(house,door,y,dt) {
  const key=doorKey(house,door.n), open=doorOpenAt(house,door.n), yaw=LEAF_YAW[door.side], [a,b]=SIDE_WAY[door.side], cx=house.ox+door.x, cz=house.oz+door.z;
  if (door.type==="gate") {              // rolls up under the ceiling
    const to=open?1:0, now=gateUp.get(key)??to, next=now+Math.max(-dt/.9,Math.min(dt/.9,to-now)); gateUp.set(key,next);
    return instance("leafGate",cx-Math.cos(yaw)*.93,y+2.1*smoother(next),cz+Math.sin(yaw)*.93,yaw,1,0,0,1-.9*smoother(next));
  }
  const turn=swingOf(key,open,()=>pushWay(cx,cz,a,b),dt), name=isVault(house,door)?"door_vault":door.leaf?"door_"+door.leaf:door.own && door.outer?"door_plank":door.outer?leafOf(HOUSE_LOOKS[house.plan.plan.look]):"door_"+doorStyle(house,door);
  instance(name,cx-Math.cos(yaw)*HALF_W,y+.01,cz+Math.sin(yaw)*HALF_W,yaw+turn);
}
// Somebody beats on it from the other side: it jumps in its frame.
function beatenDoor(x,z) {
  const d=doorsNear(x,z,.6)[0];
  if (d) { const s=swings.get(doorKey(d.house,d.door.n)); if (s) s.beat=1; }
}
