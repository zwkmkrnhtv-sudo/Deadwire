// What makes your cabin a home somebody left: an iron stove, an armchair, a patchwork quilt, a woven rug, things on the walls.
// The solid ones are in HOME_BLOCKS in world.js, at the same spots.

const LINEN=0xc2b696, IRON=0x2c3133, QUILT=[0x563530,0x3a494a,0x847151,0x4b5342,0x857e6f,0x3d3d47,0x684a3d];
Object.assign(MODELS,{
  // A cast iron stove with a kettle, a pipe out through the wall and logs beside it.
  ironStove:[
    masonry(0x6f6c63,1.02,.05,.98,0,.025,.02),
    ...sides.flatMap(a=>sides.map(b=>steel(IRON,.07,.2,.07,a*.26,.14,b*.22))),
    ["box",0x2b2f31,[.68,.56,.58],[0,.5,0],[0,0,0],"concrete"],["box",0x363b3d,[.76,.05,.66],[0,.8,0],[0,0,0],"concrete"],["box",0x1f2224,[.5,.36,.04],[0,.5,.3],[0,0,0],"concrete"],plainBox(0xe07a2c,.34,.14,.02,0,.53,.318),
    ...repeat(4,i=>steel(IRON,.02,.15,.03,-.12+i*.08,.53,.322)),steel(0x8f7a4a,.03,.09,.05,.2,.44,.33),steel(0x343a3c,.58,.04,.2,0,.24,.36),
    ["tube",IRON,[.24,.02,.24],[-.18,.83,.1],[0,0,0],"metal"],["tube",IRON,[.24,.02,.24],[.18,.83,.1],[0,0,0],"metal"],
    ["tube",0x7c8a86,[.25,.2,.25],[-.18,.93,.1],[0,0,0],"metal"],["tube",0x8f9c97,[.18,.05,.18],[-.18,1.05,.1],[0,0,0],"metal"],pipe(0x2a2a28,.05,.05,-.18,1.1,.1),pipe(0x7c8a86,.05,.18,-.03,.97,.1,0,0,-55),
    part(cord([[-.28,1.02,.1],[-.27,1.17,.1],[-.18,1.22,.1],[-.09,1.17,.1],[-.08,1.02,.1]],.014,12),0x2a2e30,"metal"),
    ["tube",IRON,[.27,.05,.27],[.18,.86,.1],[0,0,0],"metal"],["tube",0x8a6a44,[.23,.055,.23],[.18,.86,.1],[0,0,0],"cloth"],steel(IRON,.04,.025,.26,.3,.88,.3,0,35),
    ["tube",0x3b4143,[.19,1.5,.19],[.1,1.56,-.18],[0,0,0],"metal"],["tube",0x4a5153,[.22,.06,.22],[.1,1.4,-.18],[0,0,0],"metal"],["tube",0x3b4143,[.19,.34,.19],[.1,2.3,-.31],[90,0,0],"metal"],
  ],
  fireLogs:[
    ...sides.flatMap(a=>sides.map(b=>timber(0x4a3d30,.06,.62,.06,a*.36,.31,b*.16))),timber(0x4a3d30,.78,.05,.36,0,.08,0),
    ...repeat(11,i=>{ const row=i<4?0:i<7?1:i<9?2:3, col=i-[0,4,7,9][row], x=-.26+col*.175+row*.085; return [["tube",[0x6f5843,0x7f684c,0x5f4c3a][i%3],[.17,.42,.17],[x,.19+row*.145,0],[90,0,0],"wood"],["tube",0xb89a70,[.135,.43,.135],[x,.19+row*.145,0],[90,0,0],"wood"]]; }).flat(),
  ],
  washTub:[["tube",0x707a78,[.54,.3,.54],[0,.2,.12],[0,0,0],"metal"],["tube",0x8a9492,[.58,.04,.58],[0,.35,.12],[0,0,0],"metal"],["tube",0x5f7f86,[.48,.02,.48],[0,.34,.12],[0,0,0],"plain"],canvas(0xa39a80,.3,.08,.2,-.08,.36,.16,8,30,10),canvas(0x7a4438,.2,.07,.26,.12,.37,.06,0,-20,-8),timber(0x8a6a48,.34,.5,.05,.02,.46,-.1,-18),...repeat(6,i=>steel(0x9aa39f,.28,.02,.04,.02,.34+i*.05,-.06-i*.016,-18))],
});

// The walls inside: old whitewash above, painted boards below, curtains, shelves and a map somebody drew on.
const HOME_WALLS=[
  ...repeat(14,i=>timber([0x56685c,0x4f6156,0x5d6f62][i%3],.4,1.02,.05,-2.66+i*.409,.82,-6.77)),timber(0x6d5a45,5.7,.08,.1,0,1.36,-6.75),timber(0x5b4a38,5.7,.14,.06,0,.37,-6.74),
  ...repeat(6,i=>timber([0xa79d84,0x9c927a,0xb0a68d][(i*2)%3],5.7,.275,.04,0,1.54+i*.28,-6.775)),
  ...sides.flatMap(s=>[...repeat(13,i=>timber([0x56685c,0x4f6156,0x5d6f62][i%3],.05,1.02,.74,s*2.79,.82,-6.4+i*.747)),...repeat(6,i=>timber([0xa79d84,0x9c927a,0xb0a68d][(i*2+1)%3],.04,.275,9.6,s*2.795,1.54+i*.28,-2)),timber(0x6d5a45,.09,.07,9.6,s*2.76,1.36,-2)]),
  // Curtains on a pole
  ...sides.flatMap(s=>[pipe(0x6b5a3c,.035,1.9,s*1.48,2.84,-6.5,0,0,90),...sides.flatMap(e=>repeat(4,i=>canvas([0x65443d,0x5a3c37][i%2],.11,1.72,.07,s*1.48+e*(.56+i*.095),1.98,-6.5+(i%2)*.03,0,0,e*(3-i)))),plainBox(0x8ea3a4,1.18,1.3,.02,s*1.48,1.93,-6.585),timber(0xb5a88c,.06,1.34,.03,s*1.48,1.93,-6.57),timber(0xb5a88c,1.2,.06,.03,s*1.48,1.93,-6.57)]),
  // Between the windows: a map with pins and string, and a shelf of jars under it
  canvas(0xb9ab82,.92,.7,.012,0,2.25,-6.735,0,0,-1.5),canvas(0x7f8f74,.34,.26,.006,-.2,2.35,-6.727,0,0,14),canvas(0x7d97a0,.1,.62,.006,.16,2.24,-6.727,0,0,-16),...[[-.3,2.42],[.25,2.1],[-.08,2.06],[.3,2.45]].map(([x,y])=>["ball",0xa82e22,[.05,.05,.05],[x,y,-6.71],[0,0,0],"plain"]),
  plainBox(0xa82e22,.64,.012,.006,-.02,2.26,-6.718,0,0,-30),plainBox(0xa82e22,.34,.012,.006,.08,2.08,-6.718,0,0,7),canvas(0xd0c6a8,.16,.2,.008,.58,2.5,-6.735,0,0,8),canvas(0xd0c6a8,.15,.12,.008,-.6,2.1,-6.735,0,0,-6),
  timber(0x7a5f44,1.0,.05,.3,0,1.66,-6.6),...sides.map(s=>timber(0x5b4734,.05,.2,.22,s*.4,1.54,-6.64)),
  ...repeat(7,i=>["tube",[0x8a5a30,0x6c7a4a,0xa8452f,0xb9a25c][i%4],[.11,.17,.11],[-.42+i*.125,1.77,-6.6+wobble(i,.03)],[0,0,0],"plain"]),...repeat(7,i=>["tube",0x8f9693,[.115,.03,.115],[-.42+i*.125,1.86,-6.6+wobble(i,.03)],[0,0,0],"metal"]),
  // Shelf and pans over the kitchen counter
  timber(0x7a5f44,.26,.05,1.7,2.63,2.1,-5.6),...repeat(8,i=>["tube",[0xb0743a,0x7a4438,0x5c6649,0x9a8a5a][i%4],[.14,.19,.14],[2.63,2.22,-6.3+i*.19],[0,i*40,0],"metal"]),
  ...repeat(3,i=>["tube",IRON,[.3-i*.04,.05,.3-i*.04],[2.72,1.72,-6.2+i*.42],[0,0,90],"metal"]),...repeat(3,i=>steel(IRON,.03,.2,.04,2.73,1.94,-6.2+i*.42)),
];
const HOME_COUNTER=[
  timber(0x8c6d4e,1.52,.06,.8,1.78,1.22,-6.18),...repeat(3,i=>timber([0x5f7064,0x566759][i%2],.45,.66,.03,1.3+i*.48,.72,-5.81)),...repeat(3,i=>steel(0x8f7a4a,.12,.03,.03,1.3+i*.48,.98,-5.785)),
  ["tube",0xb9b6a6,[.46,.13,.46],[1.4,1.3,-6.14],[0,0,0],"plain"],["tube",0x6f8c92,[.4,.02,.4],[1.4,1.362,-6.14],[0,0,0],"plain"],["tube",0xc8c4b2,[.14,.3,.14],[1.18,1.4,-6.42],[0,0,0],"plain"],
  timber(0xb08c5c,.5,.035,.32,2.02,1.27,-6.05,0,8),...repeat(3,i=>["ball",[0xb06a35,0xa85a30,0xbc7b42][i],[.11,.09,.11],[1.92+i*.1,1.33,-6.07+wobble(i,.07)],[0,i*50,0],"cloth"]),steel(0xa4aaa6,.24,.012,.04,2.1,1.295,-5.95,0,25),timber(0x4a3626,.11,.03,.035,2.26,1.297,-6.03,0,25),
  ["tube",0xcfc9b6,[.1,.11,.1],[2.36,1.3,-6.36],[0,0,0],"plain"],["tube",0x8a5a40,[.1,.1,.1],[2.24,1.3,-6.42],[0,0,0],"plain"],["tube",0x4d5a54,[.2,.24,.2],[1.74,1.37,-6.42],[0,0,0],"metal"],canvas(0x9c9274,.3,.34,.03,1.16,1.04,-5.77,0,0,2),canvas(0x7d3a30,.3,.05,.034,1.16,.95,-5.768,0,0,2),
  // On the trunk: a folded blanket, a lantern
  canvas(0x5a6a5e,.56,.09,.4,1.62,1.34,-4.4,0,6),canvas(0xa8503a,.54,.03,.1,1.62,1.395,-4.4,0,6),["tube",0x3a4143,[.2,.05,.2],[2.16,1.33,-4.2],[0,0,0],"metal"],["tube",0xe0b060,[.14,.2,.14],[2.16,1.45,-4.2],[0,0,0],"plain"],["tube",0x3a4143,[.18,.07,.18],[2.16,1.58,-4.2],[0,0,0],"metal"],
];
const HOME_RUG=[
  canvas(0x362522,2.3,.03,4.1,0,.3,-1,0,1),canvas(0x7f7662,2.1,.034,3.9,0,.3,-1,0,1),canvas(0x53342e,1.98,.038,3.78,0,.3,-1,0,1),
  ...repeat(5,i=>canvas([0x827257,0x374244][i%2],.78,.042+i*.0004,.78,0,.3,-2.5+i*.75,0,46)),...repeat(5,i=>canvas([0x374244,0x827257][i%2],.42,.046,.42,0,.3,-2.5+i*.75,0,46)),
  ...sides.flatMap(s=>repeat(6,i=>canvas(0x7f7662,.2,.042,.2,s*.78,.3,-2.5+i*.6,0,46))),...sides.flatMap(e=>repeat(12,i=>canvas(0x7f7662,.05,.02,.16,-1.05+i*.19,.295,-1+e*2.1,0,wobble(i,6)))),
];
// A quilt somebody made from old shirts, pulled half off the bed
const HOME_BED=[
  ...repeat(20,i=>canvas(QUILT[(i*3+(i>>2)*2)%7],.415,.05,.42,-2.31+(i%4)*.413,1.075+wobble(i,.012),-5.16+Math.floor(i/4)*.418,wobble(i,2),wobble(i+5,1.5),wobble(i+2,2))),
  ...repeat(5,i=>canvas(QUILT[(i*2+3)%7],.05,.5,.42,-.84,.86,-5.16+i*.418,0,0,wobble(i,2)+4)),...repeat(4,i=>canvas(QUILT[(i+1)%7],.415,.4,.05,-2.31+i*.413,.86,-3.42,wobble(i,2)-3)),
  canvas(0xc9bfa4,1.6,.07,.3,-1.69,1.1,-5.5,0,1),canvas(LINEN,.68,.2,.46,-2.07,1.13,-6.02,-8,4),canvas(0xb5a684,.66,.2,.44,-1.3,1.13,-6.0,-8,-7),timber(0x5b4734,1.74,1.0,.1,-1.69,1.0,-6.48),timber(0x6d5a45,1.8,.09,.14,-1.69,1.52,-6.48),
];
// Against the left wall: coats, and on the floor what was dropped on the way out
const HOME_LEFT=[
  timber(0x6d5a45,.06,.14,1.2,-2.74,2.0,-2.0),...repeat(4,i=>pipe(0x8f7a4a,.03,.12,-2.68,1.98,-2.45+i*.3,0,0,80)),canvas(0x5a5038,.18,.95,.46,-2.6,1.5,-2.42,0,0,2),canvas(0x7a4438,.16,.8,.42,-2.61,1.56,-1.9,0,0,3),canvas(0x46505a,.14,.66,.34,-2.62,1.62,-1.5,0,0,3),
  part(cord([[-2.64,1.9,-.95],[-2.6,1.5,-1.07],[-2.58,1.2,-.95],[-2.6,1.5,-.83],[-2.64,1.9,-.93]],.045,16),0x94845a,"cloth"),
];
const HOME_FLOOR_THINGS=[
  canvas(0x6a5a44,1.0,.03,.6,0,.31,2.4,0,2),...repeat(4,i=>canvas(0x574935,.94,.034,.05,0,.31,2.2+i*.13,0,2)),
  ...[-.95,-.76].flatMap((x,i)=>[canvas(0x3a2e25,.13,.12,.32,x,.36,2.3+i*.07,0,i*18-6),canvas(0x46382c,.13,.24,.15,x-.01,.47,2.2+i*.07,0,i*18-6)]),
  ...repeat(6,i=>canvas([0xb5ac90,0x9f967c][i%2],.19,.006,.26,[-1.5,1.55,1.5,-1.35,1.1,-.9][i],.312+.001*i,[-2.9,.6,-3.0,-.9,1.6,2.0][i],0,i*61)),...repeat(14,i=>canvas([0x8a6a38,0x94602e,0x6d5a35][i%3],.1,.006,.07,wobble(i,1.3),.318,1.6+wobble(i+4,.9),0,i*47)),
  // A bucket under the hole in the roof
  ["tube",0x6f7a78,[.34,.3,.34],[1.45,.45,-1.95],[0,0,0],"metal"],["tube",0x3f5054,[.3,.02,.3],[1.45,.58,-1.95],[0,0,0],"plain"],["tube",0x8a9492,[.36,.03,.36],[1.45,.6,-1.95],[0,0,0],"metal"],
  // A backpack and a rolled sleeping mat by the bed
  canvas(0x4c5a3e,.34,.46,.24,-.55,.53,-3.5,0,-30),canvas(0x5d6c4b,.26,.2,.1,-.48,.46,-3.36,0,-30),canvas(0x3c4832,.36,.1,.26,-.55,.78,-3.5,0,-30),["tube",0x6a7a86,[.17,.44,.17],[-.55,.91,-3.5],[0,60,90],"cloth"],
];
// On the side table, and the lamp by the armchair
const HOME_SIDE_TABLE=[
  ["tube",0xcfc9b6,[.24,.02,.24],[-2.1,1.07,.45],[0,0,0],"plain"],["tube",0x6c4a2c,[.15,.03,.15],[-2.1,1.085,.45],[0,0,0],"plain"],steel(0xa4aaa6,.03,.012,.2,-1.92,1.065,.45,0,12),["tube",0xa8603f,[.1,.11,.1],[-2.4,1.11,.42],[0,0,0],"plain"],
  steel(0x59605f,.26,.18,.34,-2.4,1.15,.78),
];
const HOME_LIFE=[...HOME_WALLS,...HOME_COUNTER,...HOME_RUG,...HOME_BED,...HOME_LEFT,...HOME_FLOOR_THINGS];
// Name, place, turn, and which of HOME_BLOCKS it is. Nothing is drawn that isn't there.
const HOME_THINGS=[["ironStove",2.26,1.98,-90,4],["armchair",-2.22,2.02,120,5],["washTub",-2.44,-2,90,6],["fireLogs",2.5,-2.2,-90,7],["lampStand",-2.52,1.52,0,5]];
function drawHomeThings() {
  for (const [name,x,z,turn,block] of HOME_THINGS) if (homeBlockStands(block)) instance(name,x,HOME_FLOOR+.02,z,turn*Math.PI/180);
}
