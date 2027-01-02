// Palisades, house walls, traps and furniture: how they look and move.

// ---------- Palisades: half a square of pointed logs, laid from the middle outward ----------

// A log somebody felled, set in the ground and pointed with an axe: crooked, half of the bark gone, gray where the
// weather gets at it, wet and green at the foot. The point has flat cuts, and no two are alike.
const hewnLogs=new Map();
function hewn(tall,wide,i) {
  const key=[tall,wide,i].join(), made=hewnLogs.get(key);
  if (made) return made;
  const r=wide/2, cuts=4+(Math.abs(Math.round(i))%2), turn=i*1.7, off=[wobble(i*3+1,.28*r),wobble(i*5+2,.28*r)], slope=wobble(i*7,.05), tone=.95+wobble(i*11,.15);
  const facet=a=>{ const w=6.2832/cuts, t=(((a+turn)%w)+w)%w-w/2; return Math.cos(w/2)/Math.cos(t)*1.1; };
  const shape=lathe([[-.2,r*1.1],[.12,r*1.1],[tall*.33,r*1.0],[tall*.68,r*.97],[tall-.07,r*.93],[tall+.05,r*.8],[tall+.22,r*.44],[tall+.36,r*.15],[tall+.39,r*.02]],{n:10,sharp:30,
    lean:y=>{ const t=Math.max(0,(y-tall+.07)/.46), bow=Math.sin(y*1.1+i)*.035*wide; return [off[0]*t+bow,off[1]*t]; },
    bump:(a,y)=>y<tall-.02?1+.07*Math.sin(a*2+i*3+y*1.3)+.045*Math.sin(a*3-i+y*2.1):facet(a)+slope*Math.sin(a+i),
    paint:p=>{
      const grain=noisy(p.x*9+i,p.y*.8,p.z*9,5), patch=noisy(p.x*2.5+i*3,p.y*.9,p.z*2.5+i,7);
      if (p.y>tall-.03) return blend(shade(0x8d7858,(.72+.5*grain)*tone),shade(0x5b4c39),step01(tall+.2,tall+.39,p.y)*.75);
      const bare=shade(0x77695a,(.66+.55*grain)*tone), bark=shade(0x42362a,.7+.7*grain), moss=shade(0x4d552c,.75+.5*grain);
      let c=blend(bare,bark,step01(.42,.58,patch));
      c=blend(c,moss,step01(.55,.75,noisy(p.x*3,p.y*1.4,p.z*3+i,9))*step01(1.1,.2,p.y)*.75);
      return blend(c,shade(0x2c241a),step01(.42,-.02,p.y+(grain-.5)*.3)*.85);
    }});
  hewnLogs.set(key,shape);
  return shape;
}
let logsMade=0;
const logUp=(x,z,tall,wide,c,base=0,lean=0)=>[part(hewn(Math.round(tall*100)/100,wide,++logsMade),0xffffff,"wood",[x,base,z],[0,x*200,lean])];
const LOGS=[0x7a6248,0x6b543d,0x846b4e,0x725a42];
const rope=(x,y,wide)=>["tube",0x9c8c68,[wide,.13,wide],[x,y,0],[0,0,wobble(x*7+y,4)],"cloth"];
MODELS.palisadePost=[...logUp(0,0,2.02,.38,LOGS[1],0,wobble(3,1.5)),rope(0,1.5,.42),rope(0,.62,.42)];
MODELS.palisadeArm=[...[.29,.57,.86].flatMap((x,i)=>logUp(x,wobble(i,.02),1.84+[.1,-.06,.05][i],.3,LOGS[(i*2+1)%4],0,wobble(i+2,1.6))),
  pipe(0x64503a,.13,1.02,.52,1.5,-.2,0,0,90+1,"wood"),pipe(0x5b4734,.13,1.02,.52,.6,-.2,0,0,90-1.4,"wood"),...[.29,.57,.86].map((x,i)=>rope(x,i%2?1.5:.6,.33))];
// Mended ones: a board nailed across, and a sheet of old tin over the gaps.
MODELS.palisadeArmB=[...[.28,.58,.85].flatMap((x,i)=>logUp(x,wobble(i+4,.025),1.8+[-.12,.1,-.02][i],[.31,.27,.3][i],LOGS[i],0,wobble(i+5,2.2))),
  ...sides.map(s=>timber(0x6a5c4a,.98,.17,.04,.54,1.28,s*.17,0,0,s*4)),pipe(0x5b4734,.13,1.02,.52,.55,-.2,0,0,90-1.4,"wood"),rope(.28,.62,.34),rope(.85,1.42,.33)];
MODELS.palisadeArmC=[...MODELS.palisadeArm.slice(0,3),...sides.map(s=>tin(0x74604f,.66,1.04,.03,.56,.72,s*.185,0,0,s*3)),pipe(0x64503a,.13,1.02,.52,1.5,-.2,0,0,91,"wood"),...[.29,.57,.86].map((x,i)=>rope(x,1.5,.33)),...repeat(4,i=>steel(dark,.03,.03,.42,.3+(i%2)*.52,.3+(i>>1)*.84,0))];
const footing=(from,to,n)=>repeat(n,i=>{ const w=(to-from)/n, x=from+w*(i+.5); return repeat(3,j=>masonry([0x77746b,0x66655f,0x7f7a6e,0x6d6b62][(i*2+j*3)%4],w*(1.02+wobble(i+j,.05)),.36,.62+wobble(i*3+j,.05),x+(j%2?w*.22:0),.17+j*.34,0,wobble(i+j,2),wobble(i*2+j,3),0)); }).flat();
MODELS.fortPost=[masonry(0x66655f,.72,1.14,.74,0,.56,0),masonry(0x7f7a6e,.8,.14,.82,0,1.16,0),...logUp(0,0,1.2,.38,LOGS[1],1.1,wobble(3,1.2)),steel(iron,.42,.09,.42,0,1.95,0,0,45)];
MODELS.fortArm=[...footing(.3,1.02,2),...[.29,.57,.86].flatMap((x,i)=>logUp(x,0,1.02+[.1,-.05,.05][i],.3,LOGS[(i*2+1)%4],1.0,wobble(i+2,1.4))),steel(iron,.98,.09,.05,.53,1.72,.17),steel(iron,.98,.09,.05,.53,1.72,-.17),...repeat(3,i=>steel(dark,.06,.06,.05,.29+i*.285,1.72,.2)),
  ["rockS",0x77746a,[.5,.3,.42],[.8,.08,.38],[0,40,0],"stone"]];
// The gate: two strong posts, and two leaves that swing.
MODELS.gatePosts=[...sides.flatMap(s=>[...logUp(s*.86,0,2.3,.36,LOGS[1],0,s*.6),steel(iron,.4,.1,.4,s*.86,.6,0),steel(iron,.4,.1,.4,s*.86,1.62,0)]),pipe(0x6b543d,.2,2.1,0,2.24,0,0,0,90,"wood"),steel(amber,.3,.22,.03,0,2.24,.12)];
MODELS.gateLeaf=[...[.1,.3,.5,.68].flatMap((x,i)=>logUp(x,0,1.55+wobble(i,.05),.21,LOGS[(i+2)%4],.06)),timber(beam,.7,.13,.1,.38,.45,.12),timber(beam,.7,.13,.1,.38,1.35,.12),timber(beam,.12,1.05,.08,.38,.9,.13,0,0,38),steel(iron,.3,.08,.05,.12,.45,.17),steel(iron,.3,.08,.05,.12,1.35,.17),steel(dark,.06,.22,.08,.68,.95,.16)];

// ---------- House walls: two metres wide, on the edge of a square ----------

const endPosts=(c=beam)=>[...sides.map(s=>timber(c,.17,2.62,.22,s*.96,1.31,0)),timber(c,2.09,.15,.24,0,2.6,0)];
const lapped=(w,x,from,to)=>repeat(Math.round((to-from)/.25),i=>timber([0x8a7862,0x7c6c59,0x94826a,0x857562][(i*3+(x>0?1:0)+(from>1?2:0))%4],w,.265,.13,x,from+.125+i*.25,0,-3));
MODELS.plankWall=[...endPosts(),...lapped(1.86,0,.02,2.52),timber(0x6d5c4a,1.9,.1,.17,0,.07,0),timber(pale,.5,.24,.17,-.45,1.4,.02,0,0,3)];
MODELS.windowWall=[...endPosts(),...lapped(1.86,0,.02,.9),...lapped(.42,-.72,.9,2.05),...lapped(.42,.72,.9,2.05),...lapped(1.86,0,2.05,2.52),
  ...sides.map(s=>timber(pale,.1,1.24,.22,s*.5,1.48,0)),timber(pale,1.12,.1,.22,0,2.08,0),timber(pale,1.2,.1,.32,0,.9,0),timber(pale,.05,1.14,.08,0,1.48,0),timber(pale,.98,.05,.08,0,1.5,0),...sides.map(s=>timber(0x4e5a4c,.32,1.16,.05,s*.76,1.48,.12,0,0,s*1))];
MODELS.houseDoorFrame=[...endPosts(),...sides.map(s=>timber(beam,.14,2.2,.22,s*.6,1.1,0)),...sides.flatMap(s=>lapped(.28,s*.77,.02,2.52)),...lapped(1.3,0,2.2,2.52),timber(beam,1.34,.14,.24,0,2.2,0),timber(0x6d5c4a,1.3,.07,.34,0,.03,0)];
MODELS.houseDoorLeaf=[...repeat(4,i=>timber([0x4a5b4e,0x435346,0x51614f][i%3],.275,2.06,.08,.14+i*.272,1.1,0)),timber(0x3b4a40,1.02,.13,.11,.55,.5,0),timber(0x3b4a40,1.02,.13,.11,.55,1.65,0),steel(iron,.4,.07,.13,.2,.5,0),steel(iron,.4,.07,.13,.2,1.65,0),steel(0x8f7a4a,.07,.16,.2,.98,1.05,0)];
const brickEnds=()=>[...sides.map(s=>masonry(0x84806f,.2,2.6,.26,s*.96,1.3,0)),masonry(0x7f7a6e,2.06,.24,.3,0,.12,0),timber(beam,2.09,.13,.26,0,2.6,0)];
MODELS.brickWall=[...brickEnds(),bricks(0x87553f,1.8,2.36,.2,0,1.36,0),bricks(0x744634,.6,.4,.215,-.4,1.8,0)];
MODELS.brickWindow=[...brickEnds(),bricks(0x87553f,1.8,.72,.2,0,.56,0),bricks(0x87553f,1.8,.45,.2,0,2.31,0),...sides.map(s=>bricks(0x7d4d39,.4,1.2,.2,s*.7,1.5,0)),masonry(0x84806f,1.2,.12,.32,0,.93,0),masonry(0x84806f,1.24,.14,.26,0,2.1,0),
  timber(pale,.05,1.14,.08,0,1.5,0),timber(pale,.98,.05,.08,0,1.5,0),...sides.map(s=>timber(pale,.07,1.14,.12,s*.48,1.5,0))];

// ---------- Traps ----------

// Sharpened logs, dug in at a slant. They point away from what you defend.
const stake=(x,z,long,slant,side,i)=>{
  const wide=.078+wobble(i,.012), tip=long-.34;
  return part(lathe([[-.36,wide],[0,wide*1.04],[tip*.5,wide*.97],[tip-.03,wide*.92],[tip,wide*.86],[tip+.14,wide*.52],[long-.02,wide*.1],[long,.004]],{n:9,sharp:28,bump:(a,y)=>y<tip-.01?1+.07*Math.sin(a*2+i+y*3)+.04*Math.sin(a*5-y*9):1,
    paint:p=>p.y>long-.09?shade(0x5a4632,.9):p.y>tip-.005?shade(0xc9a877,.85+.3*noisy(p.x*5,p.y,p.z*5,21)):blend(shade(0x6b5139,.75+.5*noisy(p.x*4,p.y*.5,p.z*4,11)),shade(0x352a20),step01(.12,-.02,p.y)*.8)}),0xffffff,"wood",[x,0,z],[slant,wobble(i,14),side]);
};
MODELS.spikes=[
  ...repeat(5,i=>stake(-.78+i*.39+wobble(i,.05),.12+wobble(i+2,.07),1.22+wobble(i+4,.12),47+wobble(i+1,5),wobble(i+6,7),i)),
  ...repeat(4,i=>stake(-.58+i*.39+wobble(i+7,.05),-.42+wobble(i+5,.07),1.36+wobble(i+3,.12),36+wobble(i+8,5),wobble(i+9,7),i+5)),
  // The earth that was dug out holds them down.
  ...repeat(9,i=>["ball",[0x5f4b34,0x6a543a,0x574430][i%3],[.46,.26,.44],[i<5?-.78+i*.39:-.58+(i-5)*.39,.0,i<5?.1:-.44],[0,i*50,0],"plain"]),
  ...repeat(7,i=>["rockS",[0x77746a,0x66645c][i%2],[.16,.11,.14],[wobble(i,.85),.03,wobble(i+3,.4)-.15],[0,i*60,0],"stone"])];

// Loose coils of thin dark wire with small barbs, on crossed stakes.
const coil=(turns,r0,y0,phase)=>{
  const spot=t=>{ const a=t*turns*6.2832+phase, r=r0*(1+.1*Math.sin(t*23+phase)+.07*Math.sin(t*51)); return [-.9+1.8*t+.05*Math.sin(a*1.5+phase),y0+Math.cos(a)*r+.03*Math.sin(t*17),Math.sin(a)*r*1.05,a]; };
  const line=Math.round(turns*13), dull=rusty(0x2c3335,.3);
  return [part(skin(repeat(line+1,i=>{ const [x,y,z,a]=spot(i/line); return circle(4,.0115).map(([p,q])=>[x+q,y+Math.cos(a)*p,z+Math.sin(a)*p]); }),{sharp:80,paint:dull}),0xffffff,"metal"),
    ...repeat(Math.round(turns*6),i=>{ const [x,y,z,a]=spot((i+.5+wobble(i,.25))/(turns*6)); return sides.map(s=>part("cone",0x6f7776,"metal",[x,y,z],[a*57.3+s*48+wobble(i,30),i*70,s*62],[.014,.085,.014])); }).flat()];
};
MODELS.wire=[...sides.flatMap(s=>sides.map(t=>pipe(0x6b543d,.075,1.2,s*.92,.44,0,t*40,0,0,"wood"))),pipe(0x5b4734,.06,1.92,0,.46,0,0,0,90,"wood"),...sides.map(s=>part(winding(-.035,.035,.055,.012),0x9c8c68,"cloth",[s*.92,.46,0],[0,0,90])),
  ...coil(6.5,.4,.46,.4),...coil(4.6,.27,.38,2.2),canvas(0x7a3a2a,.012,.13,.07,.34,.8,.12,8,20,6)];
const jaw=(open,s)=>repeat(9,i=>{ const a=(i/8-.5)*2.9, x=Math.sin(a)*.62, out=Math.cos(a)*.62; const up=open?.1:out*.92, z=open?s*out:s*.07; return [steel(0x5f6866,.24,.055,.07,x,.08+up,z,0,open?a*57.3*s:0,open?0:-a*57.3),["cone",0xa9b0ad,[.08,.2,.08],[x,.18+up+(open?0:.02),z-(open?0:s*.05)],[open?-s*16:-s*70,0,0],"metal"]]; }).flat();
const trapPlate=[steel(0x4c5355,1.24,.05,.18,0,.06,0),["tube",0x6b4a34,[.42,.05,.42],[0,.13,0],[0,0,0],"metal"],...sides.map(s=>steel(iron,.16,.13,.34,s*.66,.09,0)),...repeat(6,i=>["tube",0x59605f,[.1,.035,.1],[.75+i*.05,.04,.2+i*.12],[i%2?90:0,i*30,0],"metal"])];
MODELS.jaws=[...trapPlate,...jaw(true,1),...jaw(true,-1)];
MODELS.jawsShut=[...trapPlate,...jaw(false,1),...jaw(false,-1)];
MODELS.log=[...sides.flatMap(s=>sides.map(t=>pipe(LOGS[1],.2,2.95,s*.9,1.36,t*.42,t*-17,0,0,"wood"))),pipe(LOGS[0],.2,2.1,0,2.7,0,0,0,90,"wood"),...sides.map(s=>["tube",0x9c8c68,[.27,.2,.27],[s*.9,2.66,0],[0,0,90],"cloth"]),...sides.map(s=>pipe(0x5b4734,.1,.95,s*.9,.8,0,90,0,0,"wood"))];
// The log hangs from 0: the beam is above it.
MODELS.logBob=[...sides.map(s=>["tube",0x9c8c68,[.035,1.55,.035],[s*.42,-.78,0],[0,0,0],"cloth"]),["tube",0x6b543d,[.44,1.75,.44],[0,-1.62,0],[90,0,0],"wood"],["tube",0xb39a72,[.4,1.77,.4],[0,-1.62,0],[90,0,0],"wood"],...sides.map(s=>["tube",iron,[.47,.1,.47],[0,-1.62,s*.6],[90,0,0],"metal"]),
  ...sides.flatMap(s=>repeat(5,i=>["cone",0x8d9290,[.08,.26,.08],[Math.sin(i*1.257)*.13,-1.62+Math.cos(i*1.257)*.13,s*.98],[s*90,0,0],"metal"]))];
MODELS.fire=[plainBox(0x1d1713,1.7,.07,1.5,0,.035,0),...repeat(5,i=>timber([0x3a2b20,0x4a3626,0x2c211a][i%3],1.66,.14,.15,wobble(i,.03),.13,i*.28-.56,0,wobble(i,5),wobble(i+3,2))),...repeat(3,i=>timber([0x4a3626,0x33261d][i%2],.14,.12,1.4,i*.5-.5,.25,0,0,wobble(i+5,6),0)),
  ...repeat(14,i=>{ const side=i%4,t=(Math.floor(i/4)+.5)/3.5*1.9-.95; return ["rockS",[0x77746a,0x66645c,0x8a887f][i%3],[.36,.3,.32],[side<2?t:side===2?.96:-.96,.09,side<2?(side?.88:-.88):t*.8],[0,i*50,0],"stone"]; })];
MODELS.fireSpent=MODELS.fire.filter(p=>p[5]!=="wood").concat(repeat(5,i=>["ball",0x4a4643,[.4,.08,.34],[wobble(i,.55),.08,wobble(i+4,.45)],[0,0,0],"plain"]));

// ---------- Furniture ----------

const plate=(x,y,z)=>["tube",0xb9beb8,[.24,.025,.24],[x,y,z],[0,0,0],"metal"];
Object.assign(MODELS,{
  shelf:[...sides.map(s=>timber(beam,.08,1.9,.5,s*.86,.95,-.62)),...repeat(4,i=>timber([old,pale][i%2],1.72,.06,.5,0,.18+i*.52,-.62)),timber(0x6d5c4a,1.72,1.86,.05,0,.95,-.87),
    ...repeat(5,i=>["tube",[0xb0743a,0x7a4438,0x5c6649][i%3],[.17,.22,.17],[-.62+i*.2,.32,-.56],[0,0,0],"metal"]),timber(0x87755c,.4,.28,.32,.52,.36,-.6,0,6),canvas(0x8c7857,.5,.26,.36,-.45,.86,-.6,0,-8),["tube",0x59605f,[.2,.3,.2],[.2,.88,-.58],[0,0,0],"metal"],plainBox(0x97392a,.34,.24,.24,.58,.86,-.6),["tube",0xa9a28c,[.14,.2,.14],[-.6,1.36,-.6],[0,0,0],"plain"],timber(pale,.6,.12,.3,.3,1.32,-.62,0,10),["ball",0x6f7c48,[.3,.3,.3],[-.2,1.42,-.6],[0,0,0],"plain"]],
  fireplace:[masonry(0x6d6b64,1.76,.16,1.1,0,.08,-.4),...sides.map(s=>masonry(0x7f7a6e,.42,1.15,.8,s*.66,.7,-.5)),masonry(0x77746a,1.78,.3,.86,0,1.38,-.5),timber(beam,1.94,.12,.98,0,1.58,-.46),masonry(0x84806f,1.1,1.5,.62,0,2.36,-.6),plainBox(0x171412,.92,1.0,.5,0,.68,-.62),
    ...repeat(3,i=>timber(0x33261d,.1,.1,.7,wobble(i,.2),.24+i*.07,-.4,0,60+i*40)),steel(iron,.94,.05,.05,0,.94,-.12),["tube",0x3a3f40,[.3,.24,.3],[0,.66,-.2],[0,0,0],"metal"],["tube",0x8f7a4a,[.12,.24,.12],[.6,1.76,-.4],[0,0,0],"metal"],plainBox(0xa58a4c,.2,.26,.05,-.5,1.77,-.4,-8)],
  table:[...repeat(4,i=>timber([pale,old,0x87755c][i%3],1.76,.07,.27,wobble(i,.02),.86,i*.275-.41)),...sides.flatMap(a=>sides.map(b=>timber(beam,.11,.84,.11,a*.76,.42,b*.4))),timber(0x6d5c4a,1.56,.09,.06,0,.76,.42),timber(0x6d5c4a,1.56,.09,.06,0,.76,-.42),
    plate(-.45,.91,.1),plate(.4,.91,-.12),["tube",0x7a4438,[.11,.13,.11],[-.1,.96,-.2],[0,0,0],"metal"],["tube",0xe6dcc0,[.05,.16,.05],[.02,.98,.12],[0,0,0],"plain"]],
  chair:[timber(pale,.62,.07,.6,0,.52,0),...sides.flatMap(a=>sides.map(b=>timber(beam,.08,.52,.08,a*.25,.26,b*.24))),...sides.map(a=>timber(beam,.08,.82,.07,a*.26,.92,-.27,-7)),...repeat(3,i=>timber(old,.56,.11,.05,0,.82+i*.2,-.28-i*.02,-7)),canvas(0x7a4438,.5,.06,.46,0,.58,.02)],
  bed:[timber(beam,1.24,.36,1.94,0,.34,0),canvas(0xaaa58e,1.16,.2,1.86,0,.6,0),canvas(0x54614f,1.22,.12,1.26,0,.7,.3),canvas(0x6b7a60,1.24,.05,.2,0,.75,-.28),canvas(0xbdb298,.9,.2,.42,0,.76,-.66),timber(0x6d5c4a,1.3,.9,.1,0,.6,-.98),timber(0x6d5c4a,1.3,.5,.1,0,.4,.98)],
  rug:[canvas(0x6e4534,1.8,.03,1.5,0,.03,0),...sides.map(s=>canvas(0xa88b61,.1,.04,1.5,s*.66,.03,0)),canvas(0x4e5a4c,.7,.042,.5,0,.03,0,0,45),...repeat(9,i=>canvas(0xbdb298,.04,.02,.12,i*.21-.84,.02,.8)),...repeat(9,i=>canvas(0xbdb298,.04,.02,.12,i*.21-.84,.02,-.8))],
});
// ---------- Drawing them ----------

let openPits=0;
const leafTurn=new WeakMap();            // doors swing, they don't jump
function leafAngle(piece,dt) {
  const now=leafTurn.get(piece)??(piece.open?1:0), next=Math.max(0,Math.min(1,now+(piece.open?dt/DOOR_OPENS:-dt/DOOR_CLOSES)));
  leafTurn.set(piece,next);
  return next*next*(3-2*next)*1.75;
}
const ARM_YAW=[0,-Math.PI/2,Math.PI,Math.PI/2];
// True when this file has drawn the whole piece.
function drawFort(piece,base,health,dt,time) {
  const {kind,x,z}=piece, tall=.55+.45*health;
  if (kind==="wall" || kind==="stone") {
    const [post,arm]=kind==="wall"?["palisadePost","palisadeArm"]:["fortPost","fortArm"], bits=armsOf(piece);
    instance(post,x,base,z,0,1,0,0,tall);
    ARM_YAW.forEach((yaw,i)=>{ if (bits>>i&1) { const pick=hash(piece.cx*3+i,piece.cz*5-i); instance(arm==="fortArm" || pick<.5?arm:pick<.83?"palisadeArmB":"palisadeArmC",x,base,z,yaw,1,0,0,tall); } });
    return true;
  }
  if (kind==="gate") {
    const yaw=armsOf(piece)===10?Math.PI/2:0, turn=leafAngle(piece,dt), c=Math.cos(yaw), s=Math.sin(yaw);
    instance("gatePosts",x,base,z,yaw,1,0,0,tall);
    instance("gateLeaf",x-.74*c,base,z+.74*s,yaw-turn,1,0,0,tall);
    instance("gateLeaf",x+.74*c,base,z-.74*s,yaw+Math.PI+turn,1,0,0,tall);
    return true;
  }
  if (kind==="houseDoor") {
    const yaw=piece.rotation, c=Math.cos(yaw), s=Math.sin(yaw);
    instance("houseDoorFrame",x,base,z,yaw,1,0,0,tall);
    instance("houseDoorLeaf",x-.53*c,base+.03,z+.53*s,yaw-leafAngle(piece,dt)*.95,1,0,0,tall);
    return true;
  }
  if (kind==="pit") { if (drawPit(piece,base,dt)) openPits++; return true; }
  if (kind==="coop") { drawCoop(piece,base,dt,time); return true; }
  if (kind==="jaws") { instance(piece.shut?"jawsShut":"jaws",x,base,z,piece.rotation+.4); return true; }
  if (kind==="log") {
    instance("log",x,base,z,piece.rotation);
    const t=piece.swing>0?1-piece.swing/.8:Math.min(1,1+(5-piece.wait)*.3), since=piece.wait>0?SETTINGS.pieces.log.reload-piece.wait:9;
    const swing=since<.35?-1.0*since/.35:1.15*Math.cos((since-.35)*3.6)*Math.exp(-Math.max(0,since-.35)*.75)*-1;
    instance("logBob",x,base+2.7,z,piece.rotation,1,since<8?swing:.03*Math.sin(time*1.3+x));
    return true;
  }
  if (kind==="fire") {
    instance(piece.fuel>.03?"fire":"fireSpent",x,base,z,piece.rotation);
    if (piece.burning>0) {
      const strong=Math.min(1,piece.burning);
      drawFire(x,base+.12,z,TRENCH_FIRE,strong,dt,time,1.8);
      glowAt(x,base+.8,z,2.2+.3*Math.sin(time*11));
    }
    return true;
  }
  return false;
}
Object.assign(PIECE_MODELS,{ wall:["fencePicture"], stoneWall:["fortPicture"], gate:["gatePicture"], houseDoor:["doorPicture"], log:["log","logPicture"] });
const along=(parts,yaw,dx=0)=>parts.map(([a,c,size,[x,y,z],[rx,ry,rz]=[0,0,0],k])=>yaw?[a,c,size,[dx-x,y,-z],[rx,ry+180,rz],k]:[a,c,size,[x+dx,y,z],[rx,ry,rz],k]);
MODELS.fencePicture=[...MODELS.palisadePost,...MODELS.palisadeArm,...along(MODELS.palisadeArm,true)];
MODELS.fortPicture=[...MODELS.fortPost,...MODELS.fortArm,...along(MODELS.fortArm,true)];
MODELS.gatePicture=[...MODELS.gatePosts,...along(MODELS.gateLeaf,false,-.74),...along(MODELS.gateLeaf,true,.74)];
MODELS.doorPicture=[...MODELS.houseDoorFrame,...along(MODELS.houseDoorLeaf,false,-.53)];
MODELS.logPicture=MODELS.logBob.map(([a,c,size,[x,y,z],t,k])=>[a,c,size,[x,y+2.7,z],t,k]);
