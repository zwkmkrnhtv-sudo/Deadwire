// Original low-poly timber, masonry and salvage. Each static assembly becomes one mesh.
const plank = (c,w,h,d,x,y,z,rx=0,ry=0,rz=0)=>["box",c,[w,h,d],[x,y,z],[rx,ry,rz]];
const lump = (c,w,h,d,x,y,z,rx=0,ry=0,rz=0)=>["ball",c,[w,h,d],[x,y,z],[rx,ry,rz]];
const beam = 0x443832, iron=0x42494a, amber=0xe88432, trim=0xb6ab8e;
const repeat = (n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const sides = [-1,1];

function windowFrame(x,y,z) {
  return [
    plank(beam,1.42,1.59,.18,x,y,z), plank(0x688380,1.25,1.4,.2,x,y,z),
    plank(trim,.065,1.4,.25,x,y,z),plank(trim,1.26,.07,.25,x,y,z),
    plank(0x574639,1.62,.12,.48,x,y-.8,z),
    ...sides.map(s=>plank(0x3f584f,.26,1.57,.14,x+s*.86,y,z)),
  ];
}
MODELS.house = [
  plank(0x605e58,6.12,.34,10.12,0,.03,-2),
  ...repeat(24,i=>plank([0x946d48,0x846045,0x75563c][i%3],5.94,.09,.405,0,.23,2.77-i*.415)),
  plank(0x766450,6,3,.23,0,1.72,-6.85),
  ...sides.flatMap(s=>[
    ...repeat(12,i=>plank([0x796044,0x8c704e,0x967753][i%3],.24,.245,9.96,s*2.86,.42+i*.246,-2)),
    ...repeat(6,i=>plank(beam,.29,3.2,.22,s*2.85,1.74,2.8-i*1.93)),
    ...windowFrame(s*1.48,1.93,-6.7),
  ]),
  // Cot, quilt, pillow, radio table, storage trunk and a woven runner.
  plank(beam,1.64,.42,2.96,-1.69,.55,-4.94),
  plank(0xc8c3a9,1.57,.22,2.86,-1.69,.86,-4.94),
  plank(0x54675b,1.61,.12,2,-1.69,1,-4.59),
  plank(0xdacdb1,1.19,.25,.57,-1.69,1.04,-6),
  plank(0xa18562,1.65,.035,.15,-1.69,1.08,-5.27),
  plank(0x824c36,2.25,.04,4,0,.295,-1),
  ...sides.map(s=>plank(0xd5ad73,.09,.047,4,s*.92,.3,-1)),
  plank(beam,1.46,.92,.72,1.78,.74,-6.18),
  plank(iron,.74,.46,.39,1.72,1.42,-6.14),
  plank(amber,.24,.14,.05,1.81,1.46,-5.93),
  plank(iron,.03,.77,.03,1.49,1.87,-6.1,0,0,12),
  ...MODELS.crate.map(([sh,c,sz,[x,y,z],r])=>[sh,c,sz,[1.78+x,.27+y,-4.35+z],r]),
];
MODELS.facade = [
  ...sides.flatMap(s=>[
    ...repeat(12,i=>plank([0x77583d,0x896447,0x936f50][i%3],2,.24,.25,s*1.95,.41+i*.25,2.84)),
    ...repeat(4,i=>plank(i%2?0x696963:0x848078,.51,.42,.4,s*(1.17+i*.53),.18,2.85)),
    ...windowFrame(s*1.93,1.88,3.01),
    plank(beam,.18,3.14,.29,s*.98,1.77,2.9),
    plank(beam,.24,3.12,.3,s*2.86,1.76,2.89),
    plank(beam,.16,2.91,.16,s*1.19,1.53,4.24),
    plank(beam,.14,1.18,.13,s*1.19,2.52,3.89,-43),
  ]),
  plank(beam,2,.56,.26,0,3.04,2.84),
  plank(0x495959,2.89,.18,1.84,0,3.09,3.61,10),
  ...repeat(7,i=>plank(iron,.05,.06,1.84,i*.43-1.29,3.21,3.61,10)),
  ...repeat(3,i=>plank(0x867159,2.67,.09,.34,0,.22-i*.08,3.14+i*.35)),
];
MODELS.homeDoor=[
  plank(0x30473f,1.8,2.54,.15,.9,1.51,0),
  ...repeat(5,i=>plank(0x415c50,.33,2.44,.18,.19+i*.355,1.51,0)),
  plank(0x202c2e,1.17,.78,.22,.9,2,0),plank(0x789794,1.01,.63,.24,.9,2,0),
  plank(amber,.19,.12,.36,1.56,1.27,0),
];
MODELS.houseRoof=[
  ...sides.flatMap(s=>[
    plank(0x393e3d,4,.21,10.85,s*1.73,4.11,-2,0,0,-s*29),
    ...repeat(18,i=>plank([0x444f50,0x505b59,0x4b5352,0x494e4c][i%4],4,.095,.59,s*1.79,4.25,i*.6-7.1,0,0,-s*29)),
    ...repeat(18,i=>plank(0x343b3c,4,.1,.047,s*1.82,4.3,i*.6-7.39,0,0,-s*29)),
    plank(beam,.18,.22,10.88,s*3.48,3.2,-2),
    plank(0x252f32,.15,.17,10.91,s*3.56,3.23,-2),
    ...repeat(9,i=>plank(i%2?0x815b3b:0x755335,5.95-i*.67,.192,.28,0,3.32+i*.19,-2+s*4.86)),
    plank(0x49382e,4,.21,.17,s*1.75,4.16,3.42,0,0,-s*29),
  ]),
  plank(iron,.32,.22,10.98,0,5.2,-2),
  ...repeat(9,i=>plank(i%2?0x8c513d:0x714537,.68,.28,.81,2,3.93+i*.29,-3.3)),
  plank(0x433f38,.87,.23,1.02,2,6.48,-3.3),
  plank(0x232629,.46,.04,.48,2,6.62,-3.3),
  plank(iron,.08,2.6,.08,-1.65,5.62,-1),
  ...repeat(4,i=>plank(iron,1.54-i*.21,.055,.06,-1.65,6.8-i*.29,-1,0,20)),
  plank(beam,1.12,.62,.18,0,3.94,3.05),
  ...repeat(4,i=>plank(iron,1,.065,.19,0,3.73+i*.14,3.08)),
];
MODELS.bulb=[lump(0xffcc76,.37,.45,.37,0,0,0)];
MODELS.boards=repeat(6,i=>plank(i%2?0x886141:0x977150,2,.13,.32,0,.05,i*.33-.83));
MODELS.foundation=[plank(0x74736b,2,.28,2,0,.05,0),plank(0x959084,1.94,.05,1.94,0,.2,0)];
MODELS.paving=repeat(4,i=>plank(i%2?0x787777:0x858681,.98,.14,.98,i%2-.5,.05,Math.floor(i/2)-.5));
MODELS.roof=[plank(iron,2,.14,2,0,2.72,0),...repeat(6,i=>plank(0x535e5f,.07,.1,2,i*.34-.85,2.81,0))];
MODELS.door=MODELS.homeDoor.map(([sh,c,size,[x,y,z]])=>[sh,c,size,[x-.9,y-.24,z]]);
MODELS.lamp=[plank(iron,.22,3,.22,0,1.5,0),plank(amber,.28,.5,.28,0,1,0),plank(iron,.88,.56,.42,0,3,0),plank(0xffdb94,.77,.43,.45,0,3,.06)];
MODELS.crate.push(...sides.map(s=>plank(0x775038,.13,1.8,.12,0,.68,s*.78,0,0,48)),plank(iron,.31,.29,.12,0,1.23,.82));
MODELS.bench.push(...repeat(4,i=>plank(i%2?amber:0xadb9b3,.09,.35,.15,i*.28-.48,1.6,-.46)),plank(iron,1.7,.1,.87,0,.33,0));
MODELS.stone=repeat(4,j=>repeat(3,i=>plank([0x7d7a71,0x696968,0x88857a,0x656663][(i+j)%4],.64,.47,1.91+.06*Math.sin(i+j),i*.66-.66,.24+j*.48,0,0,0,(i+j)%4-2))).flat();
MODELS.wall.push(...repeat(6,i=>plank(beam,.1,.1,.13,(i%3-1)*.76,i<3?.46:1.2,1.05)));
MODELS.damage=[plank(0x241d19,.14,1.08,.12,.1,1,1,0,0,19),plank(amber,.71,.12,.13,0,1.42,1)];
MODELS.ripe=repeat(6,i=>lump(0xe88d31,.31,.32,.31,(i%3-1)*.54,.84,Math.floor(i/3)-.47));
Object.assign(PIECE_MODELS,{locker:["crate"],box:["crate"],plank:["boards"],block:["stone"],patch:["repair"],hoe:["pick"],seed:["sprouts"],fiber:["herbs"],pickup:["crate"],cache:["crate"]});

// Landmarks use the same open-front footprint as siteWall in world.js.
function landmark(kind) {
  const camp=kind==="camp", metal=["garage","warehouse","lab"].includes(kind);
  const c=metal?0x69716f:0x896c50;
  const parts=[plank(0x68675e,8,.12,6,0,.02,0)];
  if (camp) return [
    ...sides.map(s=>plank(0x566044,2.27,.13,3.7,-1.8+s*.67,1,-.82,0,0,-s*54)),
    ...repeat(9,i=>lump(0x69665d,.53,.38,.42,1.7+Math.sin(i*.7),.12,1+Math.cos(i*.7))),
    plank(beam,.34,.33,1.6,1.7,.3,1,0,32),
  ];
  parts.push(plank(c,8,3.4,.29,0,1.7,-3),plank(iron,8.35,.2,1.6,0,3.46,-2.36));
  for (const s of sides) parts.push(
    plank(c,.25,2.6,6,s*3.9,1.3,0),plank(c,2.46,1.26,.3,s*2.77,.63,3),
    plank(iron,.28,3.8,.31,s*3.85,1.9,-2.92),
    ...windowFrame(2*s,1.9,-2.79));
  if (kind==="lab") parts.push(plank(0xc7ccc1,1.5,1.5,.3,0,2,-2.7),plank(amber,1,.24,.32,0,2,-2.67),plank(amber,.24,1,.32,0,2,-2.67),["tube",iron,[.19,7,.19],[-3,3.5,-2]],lump(0xbd6630,2,.6,2,-3,6.4,-2,25));
  if (kind==="store") parts.push(...repeat(11,i=>plank(i%2?0xb7aa86:0x924431,.7,.15,1.62,i*.7-3.5,3.16,-2,16)));
  if (kind==="garage") parts.push(...repeat(4,i=>["tube",0x292a27,[1.48,.41,1.48],[-2,.29+i*.42,-1.89]]));
  if (kind==="warehouse") parts.push(...repeat(4,i=>plank(0x9a6f42,6,.16,.9,0,.53+i*.73,-2.48)));
  if (kind==="cabin") parts.push(plank(0x733e34,.88,4,.71,-2.6,2,-2.55),plank(beam,2.4,.23,1.18,0,.96,-2));
  return parts;
}
for (const [,kind] of SITES) MODELS[kind]=landmark(kind);
