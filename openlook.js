// What a cupboard, chest or desk looks like once you have been through it: doors and drawers stand open, with little left inside.
// Each of these is drawn on top of the closed one, in the same spot.

const HOLLOW=0x14120d;
const doorPair=(c,wide,tall,y,front,maker=timber)=>sides.flatMap(s=>[maker(c,.045,tall,wide,s*(wide+.03),y,front+wide*.47,0,s*14)]);
const openCrate=[plainBox(HOLLOW,1.36,.02,1.36,0,1.475,0),...sides.flatMap(s=>[timber(0x8a7759,1.62,.1,.12,0,1.5,s*.74),timber(0x8a7759,.12,.1,1.4,s*.75,1.5,0)]),timber(0x9a8767,1.6,.1,1.55,.1,.72,-1.08,-74,5),timber(0x6f5d45,.14,.04,1.4,.1,.78,-1.14,-74,5),canvas(0x8d8468,.8,.06,.55,.15,1.5,.12,4,30,6)];
Object.assign(MODELS,{
  open_cupboard:[plainBox(HOLLOW,1.36,.76,.05,0,.5,.355),timber(0x5d4c3a,1.34,.03,.05,0,.52,.37),...doorPair(0x9a8a6c,.64,.76,.5,.33),plainBox(HOLLOW,1.36,.74,.02,0,1.95,.125),timber(0x5d4c3a,1.34,.03,.05,0,1.96,.14),...doorPair(0x9a8a6c,.64,.74,1.95,.12),["tube",0x8a5a44,[.16,.24,.16],[-.35,.1,.95],[90,0,40],"metal"],canvas(0x9c957f,.42,.008,.3,.4,.02,1.0,0,25)],
  open_medbox:[plainBox(HOLLOW,.78,1.34,.02,0,.8,.285),...repeat(2,i=>steel(0x8f9490,.76,.03,.05,0,.62+i*.42,.3)),...doorPair(0xb9bbb0,.4,1.34,.8,.27,steel),canvas(0xb9b5a6,.34,.008,.2,.1,.02,.75,0,30)],
  open_wardrobe:[plainBox(HOLLOW,1.08,1.76,.04,0,1.05,.345),pipe(0x8d8a7e,.035,1.05,0,1.78,.36,0,0,90),...doorPair(0x7a6248,.53,1.75,1.05,.32),canvas(0x4f5a60,.34,.85,.05,-.24,1.3,.37,0,0,2),canvas(0x5f5043,.62,.02,.4,.1,.02,.95,0,20)],
  open_desk:[...repeat(3,i=>[timber(0x87755c,.34,.19,.03,.46,.6-.22*i,.32+[.34,.12,.24][i]),plainBox(HOLLOW,.29,.02,[.32,.1,.22][i],.46,.66-.22*i,.32+[.17,.06,.12][i]),...sides.map(s=>timber(0x6d5a48,.025,.14,[.32,.1,.22][i],.46+s*.155,.6-.22*i,.32+[.17,.06,.12][i]))]).flat(),...repeat(4,i=>plainBox([0xb9b096,0xa89f86][i%2],.2,.004,.28,wobble(i,.6),.02+i*.003,.7+wobble(i+4,.22),0,i*50))],
  open_safe:[plainBox(HOLLOW,.6,.78,.02,0,.51,.44),steel(0x737c7a,.58,.025,.06,0,.5,.45),steel(0x59605f,.07,.84,.64,-.36,.51,.72,0,-12),tube(0xb9beb8,.2,.05,.2,-.41,.56,.78,"metal",[0,0,90])],
  open_footlocker:[plainBox(HOLLOW,1.18,.02,.58,0,.775,0),steel(0x4d5d68,1.34,.1,.74,0,1.08,-.4,-78),canvas(0x6b6a50,.5,.05,.3,.2,.79,.05,3,20)],
  open_crate:openCrate, open_cache:openCrate,
  // A small light over what you haven't searched yet
  glint:[["cone",0xffbf6e,[.1,.13,.1],[0,.065,0],[0,0,0],"glow"],["cone",0xffbf6e,[.1,.13,.1],[0,-.065,0],[180,0,0],"glow"]],
});
const GLINT_HEIGHT={cupboard:2.72,medbox:1.95,wardrobe:2.4,desk:1.45,safe:1.3,footlocker:1.05,crate:1.75,cache:1.8,salvage:1.0,debris:.9,wreck:1.7};
function glintOver(item,spot,x,z,d) {
  const high=GLINT_HEIGHT[item.kind];
  if (!high || d>30 || item===game.target) return;
  const t=shared.clock.value, near=1-step01(16,30,d);
  instance("glint",x,spot.y+high*(spot.scale||1)+.04*Math.sin(t*2.4+x),z,t*1.3,(1.5+.2*Math.sin(t*3.1+z))*near);
}
