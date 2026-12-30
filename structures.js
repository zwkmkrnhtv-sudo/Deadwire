// Everything you can build, and the crates and scrap you search. All of it is weathered and patched up.

const maker=surface=>(c,w,h,d,x,y,z,rx=0,ry=0,rz=0)=>["box",c,[w,h,d],[x,y,z],[rx,ry,rz],surface];
const timber=maker("wood"), steel=maker("metal"), masonry=maker("stone"), cement=maker("concrete"), canvas=maker("cloth"),
  tin=maker("sheet"), bricks=maker("brick"), plainBox=maker("plain");
const pipe=(c,w,h,x,y,z,rx=0,ry=0,rz=0,surface="metal")=>["tube",c,[w,h,w],[x,y,z],[rx,ry,rz],surface];
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const sides=[-1,1];
// Without a surface, for clothes and small things: models.js guesses.
const plank=(c,w,h,d,x,y,z,rx=0,ry=0,rz=0)=>["box",c,[w,h,d],[x,y,z],[rx,ry,rz]];
const lump=(c,w,h,d,x,y,z,rx=0,ry=0,rz=0)=>["ball",c,[w,h,d],[x,y,z],[rx,ry,rz]];
// The palette: weathered brown, concrete, charcoal, army green, and orange only for tech and warnings.
const beam=0x54463a, old=0x7d6b57, pale=0x94836b, iron=0x4a4f4f, dark=0x2c3031, rust=0x7a4a30, army=0x565c41, cream=0xa9a28c, amber=0xd9782c;
const wobble=(i,size=1)=>Math.sin(i*12.9898+4.1)*size;   // the same little crookedness every time

Object.assign(MODELS,{
  // A barricade: split logs around packed earth, tied together with steel straps.
  wall:[
    plainBox(0x5a4b39,1.62,1.42,1.62,0,.71,0),
    ...sides.flatMap(s=>repeat(6,i=>timber([old,0x6d5c4a,pale][(i+(s>0))%3],.33,1.72+wobble(i+s*3,.16),.2,i*.335-.84,.84,s*.87,wobble(i,1.6),0,wobble(i+5,1.8)))),
    ...sides.flatMap(s=>repeat(4,i=>timber([0x6d5c4a,old,pale][(i+(s>0))%3],.2,1.7+wobble(i+s*7,.16),.34,s*.87,.84,i*.35-.53,wobble(i+2,1.8),0,wobble(i+1,1.6)))),
    ...sides.flatMap(s=>[steel(iron,2.04,.09,.05,0,1.24,s*.99),steel(iron,.05,.09,2.04,s*.99,1.24,0)]),
    timber(beam,2.02,.17,.13,0,.5,1.02,0,0,wobble(3,2)),timber(beam,2.02,.17,.13,0,.5,-1.02),
    timber(beam,.16,2.2,.11,.05,.95,1.05,0,0,48),
    timber(pale,1.5,.09,.3,-.05,1.45,.25,0,14),timber(old,1.45,.09,.27,.1,1.46,-.35,0,-9),
    ...repeat(5,i=>["rockS",0x7b776c,[.34,.24,.32],[wobble(i,.6),1.43,wobble(i+9,.62)],[0,i*60,0],"stone"]),
    ...repeat(5,i=>steel(dark,.07,.07,.05,i*.4-.8,1.24,1.02)),
  ],
  // Dry stone: every other row lies the other way, so the corners lock.
  stone:[
    masonry(0x5d5b54,1.78,1.8,1.78,0,.9,0),
    ...repeat(5,j=>repeat(3,i=>{
      const wide=[.72,.58,.64][(i+j)%3],at=[-.64,.03,.66][i]+wobble(i+j*3,.03),long=1.93+wobble(i*2+j,.06),c=[0x77746b,0x66655f,0x7f7a6e,0x5d5d59][(i*2+j)%4];
      return j%2?masonry(c,wide,.355,long,at,.2+j*.375,0,0,wobble(i+j,1.6),0):masonry(c,long,.355,wide,0,.2+j*.375,at,0,wobble(i+j,1.6),0);
    })).flat(),
    ...repeat(6,i=>["rockS",[0x77746a,0x64625b][i%2],[.72,.34,.62],[(i%3-1)*.62,1.95,(i<3?-.42:.42)+wobble(i,.08)],[0,i*47,0],"stone"]),
  ],
  gate:[
    ...sides.flatMap(s=>[timber(beam,.24,2.15,.3,s*.88,1.07,0,0,0,wobble(s,1)),steel(iron,.28,.12,.34,s*.88,.5,0),steel(iron,.28,.12,.34,s*.88,1.6,0)]),
    ...repeat(5,i=>timber([old,pale,0x6d5c4a][i%3],.3,1.62+wobble(i,.1),.1,i*.32-.64,.95,0,0,0,wobble(i,1.3))),
    ...[.42,1.42].map(y=>timber(beam,1.62,.17,.12,0,y,.1)),
    timber(beam,.15,1.75,.1,0,.92,.12,0,0,55),steel(amber,.26,.2,.05,.45,1.42,.18),steel(dark,.09,.34,.12,.62,.95,.12),
  ],
  spikes:[
    ...sides.flatMap(s=>[timber(beam,1.9,.15,.17,0,.09,s*.62),timber(0x6d5c4a,.16,.14,1.86,s*.62,.2,0)]),
    ...repeat(9,i=>{ const x=(i%3-1)*.6,z=(Math.floor(i/3)-1)*.6; return [
      ["cone",pale,[.19,1.05,.19],[x+wobble(i,.06),.6,z+.16],[22+wobble(i,9),0,wobble(i+3,13)],"wood"],
      ["cone",0x8d9290,[.1,.24,.1],[x+wobble(i,.06)-Math.sin(wobble(i+3,.22))*.42,1.0,z+.33],[22+wobble(i,9),0,wobble(i+3,13)],"metal"]]; }).flat(),
    ...sides.map(s=>canvas(0x9c8c68,.2,.19,.2,s*.62,.17,.62)),
  ],
  turretBase:[
    cement(0x7e7d76,1.78,.26,1.78,0,.13,0),steel(iron,1.3,.12,1.3,0,.32,0),
    ...repeat(4,i=>pipe(dark,.13,.12,(i%2-.5)*1.08,.42,(i>1?.5:-.5)*1.08)),
    ...repeat(3,i=>steel(0x565c5b,.13,1.05,.16,.36*Math.sin(i*2.094),.8,.36*Math.cos(i*2.094),-20*Math.cos(i*2.094),0,20*Math.sin(i*2.094))),
    pipe(0x5c6261,.34,.8,0,.86,0),pipe(dark,.52,.14,0,1.2,0),
    steel(army,.44,.34,.3,-.6,.55,-.55,0,24),pipe(dark,.07,.9,-.35,.52,-.4,70,30),
  ],
  turretTop:[
    steel(0x5a6250,.74,.44,.95,0,1.52,-.05),steel(0x4c5344,.86,.3,.5,0,1.52,-.18),steel(dark,.5,.2,.4,0,1.5,.5),
    ...sides.map(s=>pipe(dark,.13,.95,s*.17,1.55,.92,90)),...sides.map(s=>pipe(iron,.2,.3,s*.17,1.55,.62,90)),
    steel(army,.3,.4,.5,.56,1.5,-.05),canvas(0xa58a4c,.18,.08,.34,.36,1.72,.05,0,0,-25),
    steel(amber,.76,.07,.12,0,1.75,-.2),steel(0x3c4243,.24,.18,.26,-.12,1.83,.12),plainBox(0xff8b32,.12,.08,.03,-.12,1.84,.26),
  ],
  bench:[
    ...sides.flatMap(x=>sides.map(z=>timber(beam,.15,1.05,.15,x*.8,.52,z*.45))),
    ...repeat(4,i=>timber([pale,old,0x87755c][i%3],1.96,.11,.31,wobble(i,.02),1.1,i*.32-.48)),
    timber(old,1.7,.07,.8,0,.32,0),...sides.map(z=>timber(beam,1.72,.13,.07,0,.92,z*.5)),
    timber(0x6d5c4a,1.9,.72,.07,0,1.62,-.6),...sides.map(x=>timber(beam,.09,.95,.09,x*.9,1.55,-.6)),
    steel(0x59605f,.34,.26,.42,-.66,1.28,.28),steel(0x7c8280,.1,.13,.56,-.66,1.42,.28),            // vice
    steel(rust,.5,.26,.28,.52,1.28,-.28),steel(0x9aa09c,.09,.05,.52,.35,1.18,.25,0,34),steel(0x9aa09c,.36,.05,.08,.68,1.18,.34,0,-18),
    ...repeat(4,i=>steel(i%2?0x9aa09c:0x6a706e,.06,.36+.06*(i%3),.05,i*.3-.5,1.68,-.53,0,0,wobble(i,6))),steel(amber,.1,.18,.07,-.2,1.52,-.52),
    ["tube",army,[.3,.42,.3],[.45,.57,.05],[0,0,0],"metal"],timber(0x6d5c4a,.5,.34,.44,-.4,.53,0,0,8),
  ],
  crate:[
    timber(0x5b4a39,1.36,1.24,1.36,0,.68,0),
    ...sides.flatMap(s=>[...repeat(4,i=>timber([old,pale,0x87755c][(i+(s>0))%3],1.46,.28,.08,0,.24+i*.3,s*.7)),...repeat(4,i=>timber([pale,0x87755c,old][(i+(s>0))%3],.08,.28,1.46,s*.7,.24+i*.3,0))]),
    ...repeat(5,i=>timber([old,0x87755c,pale][i%3],.285,.09,1.5,i*.3-.6,1.33,0)),
    ...sides.flatMap(x=>sides.map(z=>timber(beam,.17,1.32,.17,x*.7,.68,z*.7))),
    ...sides.map(s=>timber(beam,.13,1.62,.06,0,.68,s*.76,0,0,s*47)),
    ...sides.map(x=>steel(iron,.09,.05,1.6,x*.45,1.39,0)),steel(iron,.24,.26,.06,0,1.16,.78),steel(amber,.34,.02,.34,0,1.385,.3),
  ],
  debris:[
    timber(old,1.7,.09,.27,-.1,.1,.1,0,28,3),timber(pale,1.45,.08,.24,.2,.2,-.1,4,-35,-6),timber(0x6d5c4a,1.2,.1,.2,-.25,.31,-.15,0,70,9),
    tin(0x7d7f79,1.15,.04,.85,.35,.16,.4,7,15,-10),pipe(rust,.16,1.6,.1,.4,.1,0,35,78),
    ...repeat(5,i=>["rockS",i%2?0x84543d:0x807d74,[.32,.2,.26],[wobble(i,.75),.08,wobble(i+4,.7)],[0,i*50,0],"stone"]),
    steel(iron,.5,.34,.4,-.55,.2,.5,0,20,12),
  ],
  salvage:[
    ["tube",0x8a5630,[.88,1.25,.88],[-.15,.46,-.1],[0,20,90],"metal"],...[-.42,0,.42].map(x=>["tube",0x6d4226,[.93,.07,.93],[-.15+x*.94,.46,-.1-x*.34],[0,20,90],"metal"]),
    steel(0x5a605f,.95,.52,.7,.55,.27,.45,0,-22),steel(dark,.5,.16,.5,.55,.58,.45,0,-22),pipe(0x6d7371,.14,1.1,.25,.75,.5,60,30),
    tin(0x81807a,1.2,.04,.8,-.45,.12,.68,4,30,-7),["tube",0x2a2a28,[.78,.24,.78],[.55,.14,-.6],[0,0,4],"plain"],["tube",0x55595a,[.4,.26,.4],[.55,.14,-.6],[0,0,4],"metal"],
    ...repeat(3,i=>steel(rust,.07,.07,1.1,-.6+i*.2,.2+i*.09,.35,6,40+i*25)),steel(amber,.16,.12,.02,.42,.38,.8,0,-22),
  ],
  plot:[
    plainBox(0x3d3024,1.8,.24,1.8,0,.12,0),...repeat(4,i=>plainBox(0x4b3b2b,1.72,.12,.24,0,.25,i*.45-.68,0,wobble(i,1))),
    ...sides.flatMap(a=>[timber(old,1.98,.36,.11,0,.18,a*.93),timber(pale,.11,.36,1.8,a*.93,.18,0),...sides.map(b=>timber(beam,.15,.46,.15,a*.92,.22,b*.92))]),
  ],
  lamp:[
    cement(0x7e7d76,.62,.2,.62,0,.1,0),pipe(0x5a605f,.15,2.9,0,1.5,0),steel(amber,.18,.3,.18,0,1.05,0),steel(0x59605f,.34,.42,.2,0,1.4,.12),
    steel(iron,.95,.1,.1,0,2.9,0),...sides.flatMap(s=>[steel(dark,.42,.32,.26,s*.27,3.03,.02,18),steel(iron,.48,.05,.32,s*.27,3.2,.04,18)]),
    pipe(dark,.05,1.7,.12,2.2,-.03,0,0,3),
  ],
  lampGlow:sides.map(s=>plainBox(0xffd9a0,.34,.24,.03,s*.27,3.0,.17,18)),
  boards:repeat(6,i=>timber([old,pale,0x87755c][(i*2)%3],1.99,.12,.315,wobble(i,.012),.05,i*.333-.833)),
  foundation:[cement(0x7b7a72,2,.28,2,0,.05,0),...sides.flatMap(a=>sides.map(b=>cement(0x8d8b81,.97,.06,.97,a*.5,.2,b*.5)))],
  paving:[masonry(0x5d5b54,1.98,.08,1.98,0,.02,0),...repeat(5,i=>{ const [x,z,w,d]=[[-.5,-.6,.95,.74],[.5,-.52,.97,.9],[-.62,.38,.7,1.16],[.24,.22,.92,.5],[.24,.74,.92,.44]][i]; return masonry([0x85837a,0x797770,0x8f8b7f][i%3],w,.12,d,x,.06,z,0,wobble(i,1)); })],
  roof:[...repeat(3,i=>timber(beam,.12,.14,2,i*.9-.9,2.66,0)),...repeat(2,i=>tin([0x6f746f,0x7e7a70][i],1.02,.05,2.06,i-.5,2.76+i*.02,0,0,0,wobble(i,.8))),timber(beam,2,.1,.12,0,2.57,.9),timber(beam,2,.1,.12,0,2.57,-.9)],
  damage:[plainBox(0x1c1714,.1,1,.12,.1,.95,1.06,0,0,19),plainBox(0x1c1714,.07,.6,.12,.26,1.2,1.06,0,0,-38),timber(pale,.8,.13,.06,0,1.4,1.09,0,0,8)],
  marker:[...sides.flatMap(a=>[plainBox(0xffffff,2,.12,.16,0,.1,a*.92),plainBox(0xffffff,.16,.12,2,a*.92,.1,0)])],
  ripe:repeat(6,i=>["ball",0xc8702c,[.31,.29,.31],[(i%3-1)*.54,.84,Math.floor(i/3)-.47],[0,i*40,0],"plain"]),
  stump:[["tube",0x6b5a49,[.66,.55,.62],[0,.22,0],[0,0,0],"wood"],["tube",0xb39a72,[.55,.05,.52],[0,.5,0],[0,0,0],"wood"],...repeat(4,i=>timber(0x64533f,.2,.2,.55,.34*Math.sin(i*1.7),.06,.34*Math.cos(i*1.7),12,i*97)),timber(0xb39a72,.2,.22,.08,.12,.58,-.14,-20,0,10)],
  twig:[pipe(0x6b5a48,.075,1.5,0,.06,0,90,0,0,"wood"),pipe(0x75634f,.05,.7,.2,.08,.2,84,42,0,"wood"),pipe(0x6b5a48,.04,.55,-.17,.09,-.15,82,-38,0,"wood")],
  log:[["tube",0x6b5b4b,[.42,2.3,.4],[0,.17,0],[90,0,0],"wood"],["tube",0xa38c69,[.34,2.32,.33],[0,.17,0],[90,0,0],"wood"],pipe(0x64533f,.1,.6,.2,.36,.4,-30,0,-50,"wood")],
  tyre:[["tube",0x262725,[.92,.26,.92],[0,.13,0],[0,0,0],"plain"],["tube",0x4b4238,[.5,.27,.5],[0,.13,0],[0,0,0],"plain"]],
  brickbits:repeat(6,i=>bricks(i%2?0x82503a:0x6f4a3a,.24,.09,.12,wobble(i,.5),.04,wobble(i+7,.5),wobble(i,14),i*55)),
  // Old roadside poles, fences and signs.
  pole:[
    pipe(0x6a5949,.25,6.1,0,2.95,0,0,0,0,"wood"),timber(0x62513f,2.1,.14,.13,0,5.35,.1),timber(0x62513f,1.3,.12,.12,0,4.85,.1),
    ...sides.flatMap(s=>[["tube",0x788581,[.12,.18,.12],[.92*s,5.51,.1],[0,0,0],"plain"],["tube",0x788581,[.12,.18,.12],[.5*s,5.0,.1],[0,0,0],"plain"],steel(iron,.05,.8,.05,s*.42,5.02,.1,0,0,s*52)]),
    steel(0x565c5b,.32,.5,.26,0,3.7,.2),steel(amber,.2,.24,.03,0,1.75,.14),
  ],
  fence:[
    ...sides.map(s=>timber(0x64533f,.14,1.2,.15,s*.95,.52,0,wobble(s,3),0,s*4)),
    timber(old,2.25,.16,.07,0,.82,.08,0,0,-4),timber(pale,1.55,.15,.07,.25,.44,.08,0,0,11),timber(0x6d5c4a,.9,.14,.07,-.65,.07,.3,0,24),
  ],
  sign:[pipe(0x646966,.08,2.1,0,1,0,0,0,4),steel(0x9a7a34,.72,.72,.04,.05,1.85,.05,0,0,49),plainBox(0x2a2a27,.09,.34,.03,.05,1.92,.09,0,0,4),plainBox(0x2a2a27,.09,.09,.03,.07,1.64,.09,0,0,4)],
});
MODELS.cache=[...MODELS.crate,canvas(army,1.7,.06,1.05,0,1.43,-.3,0,3),canvas(army,1.72,.62,.05,0,1.12,-.83,-3,3),steel(amber,.36,.42,1.6,.0,.75,.03),pipe(0xa58f63,.05,1.75,.45,1.47,0,90,0,0,"cloth")];
// Clothes and packs, for the buttons.
MODELS.jacket=[canvas(0x5f6748,1.44,1.62,.75,0,1,0),...sides.map(s=>canvas(0x4e5639,.44,1.35,.67,s*.89,1.06,0,0,0,s*13)),canvas(amber,.1,1.53,.1,0,1,.39)];
MODELS.vest=[steel(iron,1.65,1.45,.81,0,.92,0),...sides.map(s=>canvas(0x716950,.39,.45,.8,s*.55,1.83,0))];
MODELS.helmet=[["ball",0x4d5444,[1.7,1.5,1.9],[0,.8,0],[0,0,0],"metal"],steel(0x3a3f35,1.8,.14,2.05,0,.55,.05),canvas(0x2b2723,.12,.6,.12,.7,.15,.1,0,0,10)];
MODELS.guards=[...sides.flatMap(s=>[canvas(0x4b4a3a,.62,1.7,.6,s*.42,.85,0),steel(0x3b403d,.6,.5,.2,s*.42,.85,.32),steel(0x4a4f49,.52,.4,.16,s*.42,.4,.32)]),canvas(0x3a352b,1.46,.22,.66,0,1.68,0)];
MODELS.boots=sides.flatMap(s=>[plainBox(0x5a4330,.55,1,.62,s*.42,.75,-.2),plainBox(0x5a4330,.55,.42,1.25,s*.42,.3,.12),plainBox(0x7a3d1d,.6,.14,1.35,s*.42,.08,.12),canvas(amber,.57,.1,.64,s*.42,1.12,-.2)]);
MODELS.lampcap=[["tube",0x2b2f31,[1.5,.3,1.5],[0,.7,0],[0,0,0],"cloth"],steel(0x3a4043,.6,.5,.4,0,.75,.8),["tube",0xfff0c8,[.36,.12,.36],[0,.75,1.04],[90,0,0],"glow"]];
MODELS.bigpack=[canvas(0x4e5640,1.5,2.2,1.05,0,1.1,0),canvas(0x3f4634,1.6,.5,1.15,0,2.15,0,-6),canvas(0x5c6449,.4,1.1,.7,.9,.75,0),canvas(0x5c6449,.4,1.1,.7,-.9,.75,0),["tube",0x8a7c58,[.5,1.8,.5],[0,.1,.5],[0,0,90],"cloth"],canvas(amber,.2,1.2,.1,.3,1.2,.56)];
MODELS.pack=[canvas(0x7b6549,1.47,1.77,.97,0,.92,0),canvas(0x514b30,1.29,.83,.4,0,.62,.56),canvas(amber,.23,1,.2,0,1.29,.51)];
Object.assign(PIECE_MODELS,{locker:["crate"],box:["crate"],plank:["boards"],block:["stone"],patch:["repair"],hoe:["pick"],seed:["sprouts"],fiber:["sprouts"],pickup:["crate"],cache:["crate"]});

MODELS.archive12=[steel(dark,.7,.1,.54,0,.1,0),...repeat(3,i=>plainBox(0xcabda0,.46,.02,.5,.08,.17+.022*i,0,0,8*i)),steel(amber,.1,.03,.45,0,.24,0)];
MODELS.decoder12=[steel(dark,.82,.34,.62,0,.21,0),steel(iron,.86,.06,.65,0,.4,0),...sides.map(s=>steel(amber,.08,.43,.67,s*.28,.23,0)),plainBox(0x9dccbe,.24,.05,.22,0,.44,0)];
MODELS.phaseCore=MODELS.decoder12;
MODELS.linkRig=[...sides.map(s=>canvas(dark,.1,.69,.52,s*.22,1.18,0)),steel(iron,.59,.55,.3,0,1.22,-.31),steel(dark,.38,.32,.16,0,1.22,-.49),plainBox(amber,.25,.08,.03,0,1.28,-.58),pipe(dark,.47,.12,0,1.63,.11),plainBox(amber,.19,.075,.09,0,1.63,.33)];

MODELS.scopeDesk=[steel(iron,1.8,.14,1.2,0,1,0),...sides.map(s=>tin(army,.37,1,1,s*.63,.5,0)),
  steel(dark,1.27,.85,.25,0,1.52,-.35),plainBox(0x5d8077,1.1,.69,.04,0,1.52,-.21),
  ...repeat(6,i=>plainBox(0xa6c2a8,.45+.25*Math.sin(i),.03,.04,-.1,1.3+i*.08,-.18)),
  steel(dark,1,.08,.37,0,1.11,.28),...repeat(8,i=>steel(i?iron:amber,.085,.03,.29,i*.116-.4,1.16,.28))];
MODELS.cell12=[...repeat(2,i=>tin(dark,1.75,.26,1.75,0,.16+2.25*i,0)),
  ...sides.flatMap(s=>repeat(6,i=>[pipe(iron,.088,2.25,.78*s,1.29,i*.31-.78),pipe(iron,.088,2.25,i*.31-.78,1.29,.78*s)]).flat()),
  steel(army,.58,.6,.18,.5,1.35,.86),plainBox(amber,.39,.1,.07,.5,1.48,.97)];
MODELS.rigBench=[tin(iron,1.82,.38,1.82,0,.2,0),...sides.flatMap(s=>[
  steel(dark,.2,2.2,.23,.76*s,1.42,-.53),pipe(rust,.15,.86,s*.57,1.6,.01,90),
  steel(iron,.54,.15,.19,.49*s,1.61,.39),steel(amber,.15,.25,.23,s*.28,1.61,.39)]),
  tin(dark,1.78,.27,.39,0,2.44,-.53),plainBox(0xffc475,1.34,.08,.17,0,2.31,-.42)];
MODELS.partsBin=[tin(army,1.78,1.47,1.35,0,.76,0),...repeat(4,i=>[
  steel(iron,1.67,.31,.09,0,.23+i*.353,.7),steel(dark,.63,.1,.17,0,.25+i*.353,.75),
  steel(amber,.13,.09,.11,.61,.25+i*.353,.76)]).flat()];
MODELS.cargoRig=[tin(army,.81,.65,.36,0,1.12,-.57),...sides.map(s=>canvas(dark,.1,.71,.42,.26*s,1.12,-.57))];
