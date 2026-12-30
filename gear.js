// Weapons, tools in your hands, food and small finds. Everything here is made to be seen up close.
// Weapons are real size, in metres. The handle runs up from 0, and the business end faces +z.

const wrap=(c,from,to,wide,n,surface="cloth")=>repeat(n,i=>["tube",i%2?c:0x2f2620,[wide,(to-from)/n*1.08,wide],[0,from+(i+.5)*(to-from)/n,0],[wobble(i,4),i*50,wobble(i+3,5)],surface]);
const shaft=(c,wide,from,to,surface="wood")=>["tube",c,[wide,to-from,wide],[0,(from+to)/2,0],[0,0,0],surface];
const spikesAround=(n,y,step,r,c=0xa9aeac)=>repeat(n,i=>{ const a=i*2.4; return ["cone",c,[.022,.13,.022],[Math.sin(a)*r,y+i*step,Math.cos(a)*r],[90,a*57.3,0],"metal"]; });
Object.assign(MODELS,{
  // A knotty branch, thick at the end, with a rag for a grip.
  hold_club:[shaft(0x6f5338,.062,0,.42),shaft(0x6a4e34,.082,.38,.62),shaft(0x74573b,.112,.58,.82),shaft(0x6a4e34,.142,.78,1.02),shaft(0xa98a5e,.118,1.0,1.045),
    ["ball",0x5b432d,[.09,.12,.09],[.058,.86,.03],[0,0,20],"wood"],["ball",0x5b432d,[.08,.1,.08],[-.05,.7,-.04],[0,0,-20],"wood"],["ball",0x5b432d,[.09,.09,.08],[.01,.95,.066],[20,0,0],"wood"],
    ...wrap(0x8a6a44,.05,.3,.078,7),canvas(0x8a6a44,.03,.13,.012,.045,.0,.0,0,0,24)],
  // Napped stone on a long shaft, bound with fiber, with two feathers.
  hold_spear:[shaft(0x8a6b48,.042,0,2.02),shaft(0x6d5238,.046,.72,.78),shaft(0x6d5238,.046,1.32,1.36),
    ["cone",0x8f948f,[.17,.36,.05],[0,2.24,0],[0,0,0],"stone"],["cone",0x7b807c,[.17,.14,.05],[0,1.99,0],[180,0,0],"stone"],
    ...wrap(0xb59a64,1.86,2.04,.066,6),...wrap(0x8a6a44,.5,.72,.056,5),...wrap(0x8a6a44,1.1,1.28,.056,4),
    plainBox(0xd9782c,.055,.26,.008,.04,1.72,.02,12,20,-16),plainBox(0xcfc7b2,.05,.24,.008,-.035,1.7,-.02,-10,-20,14)],
  // An old bat full of nails, held together with wire.
  hold_bat:[shaft(0x3a2f28,.075,0,.03),shaft(0xa5814f,.042,.02,.32),shaft(0xa9854f,.055,.3,.46),shaft(0xad8a54,.072,.44,.6),shaft(0xa9854f,.086,.58,.92),shaft(0x9a7747,.076,.9,.945),
    ...wrap(0x4d5a49,.05,.27,.054,7),...spikesAround(13,.54,.03,.075),...repeat(3,i=>["tube",0x6d7472,[.096,.012,.096],[0,.6+i*.13,0],[8-i*8,0,6],"metal"]),
    plainBox(0x7a2e22,.05,.1,.004,0,.75,.0431,0,0,4)],
  // A blade cut from a car door, with a taped grip.
  hold_blade:[shaft(0x3b3530,.04,0,.2),...wrap(0xb8642c,.01,.2,.048,6),steel(0x4c5355,.05,.03,.1,0,.215,.01),steel(0x8d9492,.014,.5,.1,0,.47,.02),steel(0x9ba2a0,.013,.16,.075,0,.77,.008,-10),["cone",0x9ba2a0,[.013,.12,.08],[0,.88,.0],[-10,0,0],"metal"],
    steel(0xd3d8d5,.007,.62,.018,0,.52,.074,-1),steel(0x6b4a34,.017,.13,.05,0,.36,-.01),steel(0x6b4a34,.017,.08,.06,0,.62,.0),...repeat(3,i=>steel(0x23282a,.018,.02,.02,0,.34+i*.13,-.015))],
  // Two kilos of steel on a pick handle.
  hold_hammer:[shaft(0x7d5f3f,.05,0,1.16),...wrap(0x4a3a2c,.06,.36,.06,8),steel(0x4c5355,.15,.17,.4,0,1.18,0),steel(0x7f8684,.17,.19,.07,0,1.18,.2),steel(0x7f8684,.17,.19,.07,0,1.18,-.2),
    steel(0x363c3e,.165,.185,.05,0,1.18,.07),steel(0x363c3e,.165,.185,.05,0,1.18,-.07),steel(0x5c6466,.07,.24,.09,0,1.12,0),steel(0xb8642c,.156,.05,.06,0,1.23,0),plainBox(0xb39a72,.04,.02,.05,0,1.275,0)],
  hold_can:[["tube",0x9a6a35,[.1,.13,.1],[0,.03,0],[0,0,0],"metal"],["tube",0xb9beb8,[.106,.014,.106],[0,.095,0],[0,0,0],"metal"],["tube",0xb9beb8,[.106,.014,.106],[0,-.035,0],[0,0,0],"metal"],["tube",0x7a2e22,[.103,.05,.103],[0,.03,0],[0,0,0],"plain"],
    ...repeat(4,i=>steel(0x6d7472,.018,.05,.018,.055*Math.sin(i*1.6),.12-.03*(i%2),.055*Math.cos(i*1.6),20*i,0,30))],
});
// A bow: limbs that bend back toward you, and a string. The grip is at 0.
MODELS.hold_bow=[["tube",0x4a3a2c,[.045,.2,.05],[0,0,0],[0,0,0],"cloth"],
  ...sides.flatMap(s=>repeat(5,i=>{ const a=i*.19+.06, y=s*(.12+i*.125), z=-.02-.035*i*i*.55; return ["box",[0x8a6238,0x7d5733][i%2],[.034-.003*i,.155,.028-.002*i],[0,y+s*.02,z],[-s*(a*42),0,0],"wood"]; })),
  ...sides.map(s=>canvas(0xb59a64,.04,.03,.036,0,s*.13,-.005)),...sides.map(s=>canvas(0xd9782c,.03,.035,.03,0,s*.42,-.14))];
MODELS.bowString=[["box",0xd8cfb4,[.007,1,.007],[0,0,0],[0,0,0],"plain"]];
MODELS.arrow=[["tube",0xb08a58,[.018,.78,.018],[0,1.3,0],[90,0,0],"wood"],["cone",0x8f948f,[.045,.1,.016],[0,1.3,.42],[90,0,0],"stone"],
  ...[0,120,240].map(a=>plainBox(a?0xcfc7b2:0xd9782c,.004,.045,.14,.022*Math.sin(a/57.3),1.3+.022*Math.cos(a/57.3),-.32,0,0,-a))];
MODELS.nocked=MODELS.arrow.map(([sh,c,size,[x,y,z],r,k])=>[sh,c,size,[x,y-1.3,z+.36],r,k]);
// The crossbow is held like a rifle: the grip is at 0 and it points along +z.
MODELS.hold_crossbow=[timber(0x6f5338,.06,.08,.62,0,.06,.1),timber(0x5f462f,.065,.13,.2,0,.03,-.27,-8),steel(0x363c3e,.045,.12,.05,0,-.03,-.01,14),steel(0x4c5355,.075,.03,.5,0,.108,.18),
  ...sides.flatMap(s=>[steel(0x5c6466,.19,.035,.035,s*.1,.1,.4,0,s*10),steel(0x5c6466,.2,.03,.03,s*.27,.1,.35,0,s*24),steel(0xd9782c,.03,.045,.045,s*.36,.1,.31),["tube",0xd8cfb4,[.007,.42,.007],[s*.18,.108,.2],[0,s*32,90],"plain"]]),
  steel(0x4c5355,.02,.09,.1,.04,.05,.5),steel(0x4c5355,.02,.09,.1,-.04,.05,.5),steel(0x4c5355,.1,.02,.1,0,.0,.5),canvas(0x8a6a44,.07,.09,.14,0,.055,.28),
  ["tube",0xb08a58,[.016,.46,.016],[0,.135,.24],[90,0,0],"wood"],["cone",0x8f948f,[.04,.08,.014],[0,.135,.5],[90,0,0],"metal"]];

// ---------- Food and finds ----------

const strawberry=(x,y,z,size=1,turn=0)=>[["ball",0xb3261e,[.2*size,.19*size,.2*size],[x,y+.03*size,z],[0,turn,0],"plain"],["cone",0xb3261e,[.185*size,.2*size,.185*size],[x,y-.09*size,z],[180,turn,0],"plain"],["cone",0x4f7a34,[.19*size,.07*size,.19*size],[x,y+.13*size,z],[0,turn,0],"plain"]];
const mushroomAt=(x,z,tall,c=0x9a6238)=>[["tube",0xd9cdb2,[tall*.32,tall,tall*.32],[x,tall/2,z],[0,0,wobble(x*9,6)],"plain"],["ball",c,[tall*1.25,tall*.72,tall*1.25],[x,tall*1.02,z],[wobble(z*7,10),0,wobble(x*5,8)],"plain"],["tube",0xc9b893,[tall*1.05,tall*.08,tall*1.05],[x,tall*.86,z],[0,0,0],"plain"]];
Object.assign(MODELS,{
  // The berries sit on the outside of the bush, so you see them from above.
  redBerries:repeat(19,i=>{ const a=i*2.4, up=.28+.66*((i*7)%19)/19, r=.74*Math.sqrt(Math.max(.1,1-(up-.35)**2*1.5)); return strawberry(Math.sin(a)*r,up,Math.cos(a)*r,.92+wobble(i,.14),i*40); }).flat(),
  mushrooms:[...mushroomAt(0,0,.34),...mushroomAt(.3,.12,.24,0xa87042),...mushroomAt(-.24,.2,.27,0x8f5a34),...mushroomAt(.08,-.3,.2,0xa87042),...mushroomAt(-.2,-.2,.16),...mushroomAt(.34,-.2,.15,0x8f5a34)],
  stones:[["rockS",0x8a887f,[.62,.4,.5],[0,.14,0],[0,20,0],"stone"],["rockS",0x7b7a72,[.4,.3,.36],[.42,.1,.2],[0,80,0],"stone"],["rockS",0x949187,[.34,.26,.32],[-.36,.09,.28],[0,140,0],"stone"],["rockS",0x7f7d74,[.28,.2,.26],[.1,.07,-.4],[0,200,0],"stone"],["rockS",0x8a887f,[.2,.15,.2],[-.32,.05,-.24],[0,250,0],"stone"]],
  berry:[...strawberry(-.55,.62,.2,4.2),...strawberry(.6,.55,.35,3.8,50),...strawberry(.05,.75,-.45,4.4,90)],
  mushroom:[...mushroomAt(0,0,1.25),...mushroomAt(.85,.4,.75,0xa87042),...mushroomAt(-.75,.45,.62,0x8f5a34)],
  meat:[["ball",0x9c4238,[1.7,1.1,1.25],[.1,.7,0],[0,0,-14],"plain"],["ball",0xc98a78,[1.3,.95,.6],[.15,.72,.42],[0,0,-14],"plain"],["tube",0xe0d8c4,[.24,1.1,.24],[-.95,.42,0],[0,0,66],"plain"],["ball",0xe0d8c4,[.4,.34,.4],[-1.42,.2,.12],[0,0,0],"plain"],["ball",0xe0d8c4,[.4,.34,.4],[-1.4,.26,-.14],[0,0,0],"plain"]],
  steak:[["ball",0x6b3a22,[1.7,1.1,1.25],[.1,.7,0],[0,0,-14],"plain"],...repeat(4,i=>plainBox(0x33190f,.09,.7,.09,-.28+i*.28,.95-i*.05,.42,-28,0,-14)),["tube",0xd8ccb0,[.24,1.1,.24],[-.95,.42,0],[0,0,66],"plain"],["ball",0xd8ccb0,[.4,.34,.4],[-1.42,.2,.12],[0,0,0],"plain"],["ball",0xd8ccb0,[.4,.34,.4],[-1.4,.26,-.14],[0,0,0],"plain"],plainBox(0x5f7a3a,.3,.06,.2,.5,1.2,.2,10,30,-10)],
  stew:[["tube",0x3a3f40,[1.9,.95,1.9],[0,.5,0],[0,0,0],"metal"],["tube",0x4c5355,[2.02,.12,2.02],[0,.98,0],[0,0,0],"metal"],["tube",0x7a4422,[1.76,.08,1.76],[0,1.01,0],[0,0,0],"plain"],["ball",0x5a2f1c,[.5,.3,.42],[-.35,1.07,.25],[0,20,0],"plain"],["ball",0xb3261e,[.3,.24,.3],[.4,1.08,.3],[0,0,0],"plain"],["ball",0xd9cdb2,[.4,.22,.4],[.1,1.08,-.4],[0,0,0],"plain"],["ball",0x5f7a3a,[.26,.14,.2],[.45,1.08,-.15],[0,0,0],"plain"],timber(0x8a6b48,.12,1.3,.1,-.75,1.4,-.35,0,0,24)],
  hide:[canvas(0x8a6440,1.7,.1,1.35,0,.3,0,14),canvas(0x9a7450,1.5,.1,1.15,.05,.44,.02,14,8),...sides.flatMap(s=>[canvas(0x8a6440,.5,.09,.32,s*.95,.22,.45,14,s*28),canvas(0x8a6440,.5,.09,.32,s*.92,.42,-.5,14,-s*28)]),canvas(0xb8946a,.5,.105,.9,0,.45,0,14,8)],
  circuit:[plainBox(0x2f5a3a,1.8,.1,1.4,0,.8,0,58),...repeat(4,i=>steel(0x1d2224,.34,.12,.34,(i%2)*.7-.35,.86+(i>1?-.22:.22),.06+(i>1?.36:-.0),58)),...repeat(7,i=>steel(0xc9a03c,.1,.05,.18,i*.22-.66,.34,.84,58)),plainBox(0xd9782c,.2,.16,.2,.62,1.24,-.24,58),plainBox(0xb9beb8,.24,.14,.14,-.62,1.28,-.28,58)],
  // What a hunt leaves: a bundle in a hide, tied with cord.
  bundle:[["ball",0x7d5a3a,[.72,.42,.5],[0,.19,0],[0,10,0],"cloth"],["ball",0x8c6844,[.4,.3,.52],[.16,.24,0],[0,-10,0],"cloth"],canvas(0xc9b27c,.05,.45,.54,-.12,.2,0,0,6,4),canvas(0xc9b27c,.76,.05,.05,0,.41,0),["ball",0xc9b27c,[.12,.08,.12],[-.1,.43,0],[0,0,0],"cloth"]],
  campfire:[...repeat(9,i=>["rockS",[0x77746a,0x66645c,0x8a887f][i%3],[.42,.36,.36],[Math.sin(i*.698)*.72,.1,Math.cos(i*.698)*.72],[0,i*40,0],"stone"]),["tube",0x1d1a18,[1.2,.06,1.2],[0,.05,0],[0,0,0],"plain"],
    ...repeat(5,i=>timber(i%2?0x4a3527:0x33261d,.13,.95,.13,Math.sin(i*1.256)*.2,.34,Math.cos(i*1.256)*.2,-34*Math.cos(i*1.256),0,34*Math.sin(i*1.256))),
    ...sides.map(s=>timber(0x6b5641,.09,1.35,.09,s*.82,.68,0,0,0,s*5)),...sides.map(s=>timber(0x6b5641,.07,.26,.07,s*.8,1.36,0,0,0,-s*30)),timber(0x7d6146,1.9,.07,.07,0,1.33,0),steel(0x2f3435,.03,.5,.03,.2,1.08,0),["tube",0x3a3f40,[.42,.3,.42],[.2,.72,0],[0,0,0],"metal"],["tube",0x4c5355,[.46,.05,.46],[.2,.87,0],[0,0,0],"metal"]],
  flame:[["cone",0xff8a2a,[.5,.85,.5],[0,.5,0]],["cone",0xffd06a,[.3,.6,.3],[.03,.42,.03]],["cone",0xff7a1a,[.3,.55,.3],[-.2,.36,.1],[0,0,12]],["cone",0xff7a1a,[.28,.5,.28],[.2,.34,-.08],[0,0,-12]]],
  crow:[["ball",0x1c1e22,[.17,.17,.36],[0,.17,0],[-14,0,0],"plain"],["ball",0x202329,[.13,.13,.15],[0,.28,.17],[0,0,0],"plain"],["cone",0x3a3a38,[.04,.12,.04],[0,.27,.28],[94,0,0],"plain"],plainBox(0x17191d,.1,.02,.2,0,.14,-.24,-12),...sides.map(s=>pipe(0x3a3a38,.014,.12,s*.035,.05,.02))],
  crowWing:[plainBox(0x1a1c20,.26,.014,.17,.15,0,0),plainBox(0x15171b,.2,.012,.13,.35,0,-.02,0,14)],
});
// Pictures for the menus: the business end of long things, and a handful of arrows.
MODELS.hold_spearEnd=MODELS.hold_spear.filter(([,,,at])=>at[1]>1.25).map(([a,c,[w,h,d],at,t,k])=>a==="tube"&&h>1?[a,c,[w,.95,d],[0,1.55,0],t,k]:[a,c,[w,h,d],at,t,k]);
MODELS.hold_spearEnd.unshift(shaft(0x8a6b48,.05,1.05,2.02));
MODELS.arrows=repeat(5,i=>MODELS.arrow.map(([a,c,size,[x,y,z],t,k])=>[a,c,size.map(v=>v*2.4),[x*2.4+(i-2)*.2,(y-1.3)*2.4+.12*(i%2),z*2.4+.1*(i%3)],t,k])).flat();
MODELS.hold_bowPicture=[...MODELS.hold_bow.map(([a,c,[w,h,d],[x,y,z],t,k])=>[a,c,[w*1.5,h,d*1.5],[x,y,z],t,k]),["box",0xd8cfb4,[.014,1.26,.014],[0,0,-.33],[0,0,0],"plain"]];
// The clothes on your back and the things you carry use the same pictures in the menus.
Object.assign(PIECE_MODELS,Object.fromEntries(["club","spear","bat","blade","hammer","bow","crossbow","can"].map(k=>[k,["hold_"+k]])),{berries:["berry"],spear:["hold_spearEnd"],bow:["hold_bowPicture"],arrow:["arrows"]});
MODELS.house.push(                       // a side table by the window, where the axe lies
  timber(0x7d6b57,.95,.07,1.5,-2.2,1.02,.55),...sides.flatMap(a=>sides.map(b=>timber(beam,.09,.76,.09,-2.2+a*.38,.62,.55+b*.64))),timber(beam,.8,.07,1.3,-2.2,.55,.55),
  ["tube",0x59605f,[.16,.2,.16],[-2.45,1.15,1.05],[0,0,0],"metal"],canvas(0x7a4438,.4,.06,.3,-2.3,1.08,-.02,0,14),canvas(0xbdb298,.3,.05,.24,-2.28,1.12,-.02,0,8));
