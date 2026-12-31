// How your cabin looks at each step. The first two are in architecture.js; the rebuilt and the big cabin are
// made from the plans in cabin.js, the same way as the buildings in town, with a porch and a chimney of their own.

const PINE=0x6f5b45, CREAM=0xa89f88, SLATE=0x434b48;
HOUSE_LOOKS.cabin2={ home:true, wall:timber, c:0x957a58, trim:CREAM, inner:0x9a8a70, roof:SLATE, leaf:"home", planks:0x86705a, boarded:0, tops:[{level:0,i:0,j:0,w:3,d:5,along:"z",rise:1.9}] };
HOUSE_LOOKS.cabin0={ ...HOUSE_LOOKS.cabin2, inner:0x7d6c54, planks:0x6d5a48, own:true };      // own: only what you put in. The cabin itself is in architecture.js
HOUSE_LOOKS.cabin3={ ...HOUSE_LOOKS.cabin2, c:0x66806c, balcony:true, tops:[{level:1,i:0,j:0,w:3,d:5,along:"z",rise:1.9}] };

function dressHome(layout,look,high,shellOf) {
  const out=shellOf(0), top=shellOf(layout.floors.length-1), x=2, z=9, roofY=high*layout.floors.length, big=look.balcony;
  // A stone base all around
  for (const s of sides) out.push(...repeat(11,i=>masonry([0x7d7a70,0x6d6b64,0x8a8679][(i*2+(s>0?1:0))%3],.34,.62+wobble(i,.05),.94,x+s*3.08,-.02,-.55+i*.95,0,wobble(i,2))));
  out.push(...repeat(6,i=>masonry([0x8a8679,0x7d7a70,0x6d6b64][i%3],1.0,.62+wobble(i,.05),.34,x-2.5+i,-.02,-1.08,0,wobble(i,2))),...[-2.5,-1.5,1.5,2.5].map((u,i)=>masonry([0x7d7a70,0x8a8679,0x6d6b64][i%3],1.0,.6,.34,x+u,-.02,z+.1,0,wobble(i,2))));
  // The porch: boards, posts, a rail on both sides of the steps, and its own roof
  out.push(...repeat(5,i=>timber([0x7a664f,0x826e56,0x725f49][i%3],6.3,.08,.37,x,-.15,z+.36+i*.38)),timber(PINE,6.3,.2,.1,x,-.2,z+2.08),timber(0x725f49,2.1,.1,.4,x,-.25,z+2.3));
  for (const s of sides) {
    out.push(timber(CREAM,.17,2.65,.17,x+s*3.0,1.2,z+1.95),timber(CREAM,.17,2.65,.17,x+s*1.12,1.2,z+1.95),timber(CREAM,.1,.7,.1,x+s*2.72,2.25,z+1.95,0,0,s*45),timber(CREAM,.1,.7,.1,x+s*1.4,2.25,z+1.95,0,0,-s*45));
    out.push(...[.2,.78].map(y=>timber(CREAM,1.8,.08,.08,x+s*2.06,y,z+1.95)),...repeat(6,i=>timber(CREAM,.06,.56,.05,x+s*(1.32+i*.3),.49,z+1.95)),...[.2,.78].map(y=>timber(CREAM,.08,.08,1.75,x+s*3.0,y,z+1.05)),...repeat(5,i=>timber(CREAM,.05,.56,.06,x+s*3.0,.49,z+.4+i*.33)));
  }
  out.push(timber(CREAM,6.4,.2,.2,x,2.6,z+1.95));
  if (big) {
    // A balcony on top of the porch, with a glass door behind it
    const up=shellOf(1);
    out.push(...repeat(6,i=>timber([0x7a664f,0x826e56,0x725f49][i%3],6.4,.1,.36,x,2.78,z+.3+i*.36)),timber(CREAM,6.5,.22,.1,x,2.74,z+2.2));
    const rail=y=>y-high+2.83;
    for (const s of sides) up.push(timber(CREAM,.13,1.05,.13,x+s*3.1,rail(.52),z+2.05),timber(CREAM,.08,.08,2.0,x+s*3.1,rail(1.0),z+1.1),timber(CREAM,.06,.06,2.0,x+s*3.1,rail(.2),z+1.1),...repeat(6,i=>timber(CREAM,.05,.8,.05,x+s*3.1,rail(.6),z+.35+i*.32)));
    up.push(timber(CREAM,6.3,.08,.1,x,rail(1.0),z+2.05),timber(CREAM,6.3,.06,.08,x,rail(.2),z+2.05),...repeat(19,i=>timber(CREAM,.05,.8,.05,x-2.85+i*.316,rail(.6),z+2.05)),timber(CREAM,.13,1.05,.13,x,rail(.52),z+2.05));
    up.push(timber(CREAM,1.7,2.3,.1,x,.86,z+.16),...sides.map(s=>plainBox(0x24302f,.66,1.95,.14,x+s*.37,.84,z+.16)),timber(CREAM,1.5,.06,.18,x,.9,z+.16),canvas(0x8a5a40,.34,.3,.34,x-2.6,rail(.2),z+1.7),["ball",0x5a6b3c,[.55,.5,.55],[x-2.6,rail(.55),z+1.7],[0,0,0],"cloth"]);
  } else out.push(...repeat(6,i=>timber(SLATE+[0,0x080706,-0x060504][i%3],6.8,.06,.46,x,3.13-i*.075,z+.18+i*.4,11,0,wobble(i,.4))),timber(CREAM,6.8,.12,.08,x,2.68,z+2.34));
  // The chimney, a gutter with a barrel, a wind vane
  const cx=x+3.35, cz=2.4, tall=roofY+2.7;
  out.push(masonry(0x716c61,.95,1.7,1.5,cx,.5,cz));
  for (let l=0;l<layout.floors.length;l++) shellOf(l).push(masonry(0x78736a,.72,high+.05,1.0,cx-.02,high/2,cz));
  top.push(masonry(0x78736a,.72,tall-roofY,1.0,cx-.02,high+(tall-roofY)/2-.05,cz),masonry(0x8a8679,.92,.16,1.2,cx-.02,high+tall-roofY,cz),...sides.map(s=>["tube",0x6b4538,[.26,.4,.26],[cx,high+tall-roofY+.25,cz+s*.25],[0,0,0],"brick"]));
  // The radio's antenna moves to the new roof
  top.push(steel(iron,.07,2.9,.07,x-1.4,high+1.8,2.5),...repeat(5,i=>steel(0x6a706e,1.5-i*.21,.045,.05,x-1.4,high+3.1-i*.26,2.5,0,20)),steel(0x6a706e,.05,.05,1.1,x-1.4,high+2.5,2.5,0,20),steel(amber,.12,.12,.12,x-1.4,high+3.25,2.5));
  out.push(["tube",0x5c5140,[.7,.95,.7],[x-3.6,.3,z-.5],[0,0,0],"wood"],...[.05,.6].map(y=>pipe(iron,.74,.06,x-3.6,y,z-.5)),pipe(0x2f3b38,.62,.03,x-3.6,.77,z-.5,0,0,0,"plain"));
  shellOf(0).push(pipe(0x5b6160,.1,layout.floors.length*high-1.0,x-3.32,(layout.floors.length*high+1.0)/2-.1,z-.35));
  // Lanterns beside the door, a bench and a mat
  for (const s of sides) out.push(steel(dark,.12,.3,.14,x+s*1.12,1.75,z+.24),plainBox(0xb8864a,.09,.18,.1,x+s*1.12,1.74,z+.27),steel(dark,.18,.05,.2,x+s*1.12,1.93,z+.25));
  out.push(canvas(0x5a4a36,1.0,.03,.55,x,-.09,z+.6),timber(PINE,1.3,.07,.42,x+2.1,.32,z+.42),timber(PINE,1.3,.4,.06,x+2.1,.62,z+.24,-8),...sides.map(s=>timber(PINE,.07,.45,.4,x+2.1+s*.55,.1,z+.42)));
}
// What stands in it from the second step on: a made bed, lamps, shelves and curtains.
const MADE_BED=[canvas(0x3f5a5f,1.64,.1,1.5,-1.69,1.08,-4.3),canvas(0xb9b09a,1.0,.2,.42,-1.69,1.16,-6.0)];
const BOOK_SHELF=[timber(PINE,.34,.06,1.6,-2.6,1.95,-1.0),timber(PINE,.34,.06,1.6,-2.6,1.5,-1.0),...repeat(5,i=>canvas([0x7a3f34,0x4c5f54,0x8a7a4c][i%3],.2,.26+.05*(i%2),.1,-2.6,2.12,-1.55+i*.16)),pipe(0x8f7a4a,.18,.24,-2.6,1.66,-.6)];
const HANGING_LAMP=[pipe(0x33393a,.04,.9,0,2.72,-3),["cone",0x7a6236,[.6,.3,.6],[0,2.25,-3],[0,0,0],"metal"],
  canvas(0x5e3a30,2.6,.02,1.7,.4,.31,-4.2,0,3),canvas(0x8a7a5c,2.1,.022,1.25,.4,.312,-4.2,0,3),
  timber(PINE,.9,.05,.3,1.8,1.95,-6.62),...repeat(4,i=>["tube",[0x8a5a40,0x5c6649,0xb0743a][i%3],[.16,.22,.16],[1.5+i*.2,2.09,-6.62],[0,0,0],"metal"])];
// Somebody lived here before you: coats, boots, firewood, a map with notes on it. All against the walls, so nothing is in the way.
const CABIN_LIFE=[
  timber(PINE,.06,.12,1.1,-2.74,1.95,-2.9),...repeat(4,i=>pipe(0x4b504d,.03,.12,-2.68,1.93,-3.3+i*.27,0,0,80)),canvas(0x5a5038,.16,.95,.46,-2.62,1.42,-3.28,0,0,2),canvas(0x46505a,.14,.8,.4,-2.63,1.5,-2.76,0,0,3),part(cord([[-2.64,1.9,-2.5],[-2.6,1.5,-2.62],[-2.58,1.2,-2.5],[-2.6,1.5,-2.38],[-2.64,1.9,-2.48]],.045,16),0x94845a,"cloth"),
  ...[-2.42,-2.2].map((x,i)=>canvas(0x3a2e25,.12,.2,.3,x,.41,2.3+i*.05,0,i*14)),...[-2.42,-2.2].map((x,i)=>canvas(0x3a2e25,.12,.26,.13,x-.0,.52,2.2+i*.05,0,i*14)),canvas(0x6a5a44,.9,.02,.55,-.1,.315,2.42,0,2),
  ...repeat(9,i=>["tube",[0x6f5843,0x7a6249,0x5f4c3a][i%3],[.17,.62,.17],[2.42,.4+Math.floor(i/3)*.16,1.55+(i%3)*.18+Math.floor(i/3)*.05],[0,0,90],"wood"]),...repeat(9,i=>["tube",0x9a7f5c,[.13,.63,.13],[2.42,.4+Math.floor(i/3)*.16,1.55+(i%3)*.18+Math.floor(i/3)*.05],[0,0,90],"wood"]),
  canvas(0xa39a7c,.012,.62,.86,2.76,1.62,1.75,0,0,1),...repeat(6,i=>plainBox([0x7a3a2c,0x4f6058,0x6d5a48][i%3],.014,.05+.1*(i%2),.12+.05*(i%3),2.752,1.42+.075*i,1.5+wobble(i,.24),0)),plainBox(0x7a2520,.016,.04,.04,2.748,1.72,1.86),plainBox(0x7a2520,.016,.04,.04,2.748,1.5,1.62),
  canvas(0x9a937e,.012,.34,.26,2.76,1.6,-2.5),plainBox(0x7a3a2c,.014,.1,.26,2.753,1.72,-2.5),...repeat(3,i=>plainBox(0x6d6b63,.014,.012,.2,2.752,1.62-i*.06,-2.5)),
  pipe(0x59605f,.32,.3,-.35,.45,-6.35,0,0,0),pipe(0x3d5550,.28,.02,-.35,.55,-6.35),part(cord([[-.5,.6,-6.35],[-.45,.78,-6.35],[-.35,.83,-6.35],[-.25,.78,-6.35],[-.2,.6,-6.35]],.014,12),0x3a3f40,"metal"),
  ...repeat(7,i=>canvas([0x9a9684,0x8a8674][i%2],.19,.006,.26,[-.6,.9,1.6,.2,-1.5,1.4,-.9][i],.309+.001*i,[1.3,.4,-2.6,-2.2,-2.7,2.2,-3.0][i],0,i*61)),...repeat(16,i=>canvas([0x6d5433,0x7a5a34,0x5f5a3a][i%3],.09,.006,.06,wobble(i,1.1),.308,2.0+wobble(i+4,.62),0,i*47)),
  ...[[-1.1,-6.42,0x7a4438],[-.95,-6.5,0x59605f],[1.05,-3.55,0x5c6649]].map(([x,z,c],i)=>["tube",c,[.11,.15,.11],[x,i===2?.36:.385,z],[i===2?90:0,i*40,0],"metal"]),
  pipe(0x33393a,.014,.34,-2.62,2.12,1.6),["tube",0x4b504d,[.17,.05,.17],[-2.62,1.95,1.6],[0,0,0],"metal"],["tube",0xb8864a,[.12,.16,.12],[-2.62,1.84,1.6],[0,0,0],"plain"],["tube",0x4b504d,[.18,.06,.18],[-2.62,1.73,1.6],[0,0,0],"metal"],
];
const HOME_STUFF=["homeStuff0","homeStuff1","homeStuff2","homeStuff3"];       // the stairs of the big cabin stand where the table was
[[...MODELS.homeTable,...CABIN_LIFE],[...MODELS.homeTable,...CABIN_LIFE,...MADE_BED,...BOOK_SHELF],[...MODELS.homeTable,...MADE_BED,...BOOK_SHELF,...HANGING_LAMP],[...MADE_BED,...HANGING_LAMP]].forEach((more,i)=>{ MODELS[HOME_STUFF[i]]=[...MODELS.homeStuff,...more]; });
Object.assign(FURNITURE,{ doubleBed:[.85,.98], nightstand:[.24,.22], dresser:[.5,.24], braidedRug:[] });
Object.assign(MODELS,{
  doubleBed:[timber(PINE,1.75,.34,2.0,0,.25,0),timber(PINE,1.8,1.0,.09,0,.6,-.97),timber(PINE,1.8,.5,.08,0,.4,.98),canvas(0xaaa58e,1.62,.22,1.86,0,.5,.02),canvas(0x3f5a5f,1.72,.14,1.3,0,.6,.28),canvas(0x9a8f76,1.74,.05,.24,0,.66,-.32),...sides.map(s=>canvas(0xb9b09a,.66,.17,.4,s*.4,.67,-.66,-8,s*4))],
  nightstand:[timber(PINE,.46,.5,.42,0,.25,0),timber(0x5b4734,.4,.02,.03,0,.32,.215),steel(0x8f7a4a,.05,.05,.05,0,.38,.23),pipe(0x8f7a4a,.05,.26,0,.63,0),["cone",0xb8a878,[.28,.22,.28],[0,.82,0],[0,0,0],"cloth"]],
  dresser:[timber(PINE,1.0,.85,.46,0,.43,0),...repeat(3,i=>timber(0x7a664f,.9,.22,.03,0,.18+i*.26,.235)),...repeat(6,i=>steel(0x8f7a4a,.05,.05,.05,(i%2-.5)*.4,.18+Math.floor(i/2)*.26,.26)),plainBox(0x53625f,.6,.75,.03,0,1.35,-.18),timber(0x5b4734,.7,.85,.03,0,1.35,-.2)],
  braidedRug:[["tube",0x5e3a30,[2.2,.02,2.2],[0,.012,0],[0,0,0],"cloth"],["tube",0x8a7a5c,[1.7,.022,1.7],[0,.013,0],[0,0,0],"cloth"],["tube",0x4c5f54,[1.1,.024,1.1],[0,.014,0],[0,0,0],"cloth"]],
});

// Pictures for the building menu
PIECE_MODELS.home1=["house","houseBack1","houseLeft1","houseRight1","facade1","houseRoof1"];
PIECE_MODELS.home2=["cabin2:0:shell","cabin2:0:floor"];
PIECE_MODELS.home3=["cabin3:0:shell","cabin3:1:shell"];

// ---------- Drawing it ----------

let homeShown=-1;
function drawHome(inside,dt) {
  const step=game.houseLevel||0, own=["house","houseRoof","houseBack","houseLeft","houseRight","facade","homeDoor"], up=levelOf(game.hero.x);
  if (step!==homeShown) {                // it was built, or another game was loaded
    homeShown=step;
    for (const name of ["houseRoof","houseBack","houseLeft","houseRight","facade","homeDoor"]) home[name].geometry=geometryOf(step===1?name+"1":name);
    home.homeStuff.geometry=geometryOf(HOME_STUFF[step]);
  }
  const built=step>1 && homeHouse(), near=Math.hypot(flatX(game.hero.x),game.hero.z+2)<options.distance+14;
  home.bulb.visible=!inside; home.homeGlow.visible=!inside && night>.12 && !built;
  home.homeStuff.visible=near && (inside || !built || game.doorOpen);
  for (const name of own) home[name].visible=!built;
  if (built) { if (near && up>=0) drawHouse(built,game.hero,dt); return; }
  if (homeHouse() && near && up>=0) drawHouse(homeHouse(),game.hero,dt);
  // Step inside and the roof goes away, with the walls that face the camera.
  const facing=(x,z)=>inside && towardEye(x,z)>.35;
  home.houseRoof.visible=!inside;
  home.facade.visible=home.homeDoor.visible=!facing(0,1);
  home.houseBack.visible=!facing(0,-1);
  home.houseLeft.visible=!facing(-1,0);
  home.houseRight.visible=!facing(1,0);
  home.homeDoor.rotation.y=swingOf("home",game.doorOpen,pushWay(0,2.88,0,1),dt);
}
