// What a room looks like inside: paint or tiles on its walls, its floor, and what hangs on the walls.
// buildings.js asks here for every wall and every square, with the kind of room it belongs to (rooms.js).

// high, low: colors above and below the band (at "band" metres). tiles: the lower part is tiled. floor: see FLOORS.
// Several colors: every room of that kind picks one.
const ROOM_LOOKS={
  kitchen:{ high:[0xc9c09a,0xb9c0a4,0xcbb898], low:0xc6cabd, band:1.25, tiles:true, floor:"lino", tones:[[0xb5b09a,0x8f9a8c],[0xb8ab8c,0x9a7f66],[0xb4b8ad,0x7f8f96]] },
  bath:{ high:[0xb7c6bf,0xc4c6b4,0xb5c0c9], low:0xd0d3c8, band:1.5, tiles:true, floor:"small", tones:[[0xbcc4bd,0xa3b2ae],[0xc4c2b4,0x8b9794]] },
  bedroom:{ high:[0x9fb0b4,0xc0a89a,0xa9b196,0xb3a2ab], floor:"boards", carpet:[0x7a6f63,0x66747a,0x7d6257] },
  living:{ high:[0xc4ae84,0xa9b094,0xb99c84,0xbdb59c], low:0x8a7355, band:.95, wood:true, floor:"boards" },
  hall:{ high:[0xc7bc9e,0xb9b8a2,0xbfae96], low:0x9c8f76, band:.95, floor:"boards" },
  stairs:{ high:[0xc7bc9e,0xb9b8a2,0xbfae96], floor:"boards" },
  office:{ high:[0xb4b8a4,0xbab29a,0xa8b2b0], floor:"carpet", tones:[[0x6f7a70,0x687268],[0x6a7078,0x62686f],[0x7d7462,0x746b5a]] },
  shop:{ high:[0xc9bf9e,0xbfc2ae], low:0x9aa08a, band:1.0, floor:"tiles", tones:[[0xb2ac98,0xa39e8b],[0xa9ada2,0x9a9e94]] },
  dining:{ high:[0xcdbf98,0xc4b49a], low:0x9c5a42, band:1.0, floor:"checker", tones:[[0xb8b19c,0x4a4a46]] },
  store:{ high:[0xa9a694,0xa3a79c], floor:"slab", tones:[[0x8f8c80]] },
  ward:{ high:[0xcdd0c2,0xc6cdc4], low:0x9db5a4, band:1.3, floor:"tiles", tones:[[0xb4bcb0,0xa9b2a8]] },
  waiting:{ high:[0xcdc8b0,0xc3c8b8], low:0x9aa894, band:1.0, floor:"tiles", tones:[[0xb4b5a6,0xa6a99c]] },
  cell:{ high:[0x9a9c92], low:0x75857e, band:1.2, floor:"slab", tones:[[0x84837a]] },
  lockers:{ high:[0xb0b3a6], low:0x6f8a90, band:1.3, floor:"tiles", tones:[[0x9da39b,0x90968f]] },
  garage:{ high:[0xa8a598,0xa0a39c], low:0x7c6a52, band:1.1, floor:"slab", tones:[[0x8a887e]], line:0xb99a3c },
  works:{ high:[0x9fa39b,0xa39e8f], low:0x6a7f7c, band:1.3, floor:"slab", tones:[[0x87867d]], line:0xc0a03c },
  lab:{ high:[0xc3c8c2], low:0x8fa3a0, band:1.1, floor:"tiles", tones:[[0xb9bfb9,0xaeb5b0]] },
  barn:{ high:[0x6d5540], low:0x64503c, band:1.2, wood:true, planks:true, floor:"boards" },
  chapel:{ high:[0xc9c2ab], low:0x7a624a, band:1.0, wood:true, floor:"boards" },
  vestry:{ high:[0xc2b79c], floor:"boards" },
  armory:{ high:[0x8f948c], low:0x4e564a, band:1.2, floor:"slab", tones:[[0x7c7d76]], line:0xb99a3c },
  guard:{ high:[0xa6ab9e], low:0x5d6a58, band:1.3, floor:"slab", tones:[[0x8a8b82]] },
  bunks:{ high:[0xb2b5a4], low:0x6b7a66, band:1.2, floor:"tiles", tones:[[0x8f9488,0x868b7f]] },
  briefing:{ high:[0xb4b8a4], low:0x6b7a66, band:1.1, floor:"tiles", tones:[[0x9da08f,0x93968a]] },
  signals:{ high:[0x9fa79f], low:0x55615a, band:1.1, floor:"tiles", tones:[[0x848b85,0x7b827c]] },
  added:{ high:[0xb39a74], floor:"boards" },
};
const PLAIN_ROOM={ high:[0xb5b29e], floor:"boards" };
const painted=(c,w,h,d,x,y,z,rx=0,ry=0,rz=0)=>["box",c,[w,h,d],[x,y,z],[rx,ry,rz],"plaster"];
const pickOf=(list,n)=>list[Math.floor(n*list.length)%list.length];

// The look of one room of a building: always the same one.
function roomLook(kind,n,letter) {
  const types=roomTypes(kind.split("@")[0],n), type=letter==="+"?"added":types[letter]||types["*"], look=ROOM_LOOKS[type]||PLAIN_ROOM;
  let seed=n*7+letter.charCodeAt(0); for (const c of kind.split("@")[0]) seed=(seed*31+c.charCodeAt(0))%9973;
  return { type:type||"hall", seed, look, high:pickOf(look.high,luckOf(seed)), tones:look.tones && pickOf(look.tones,luckOf(seed+5)), carpet:look.carpet && luckOf(seed+9)>.35?pickOf(look.carpet,luckOf(seed+11)):0 };
}

// ---------- Walls ----------

// Paints a piece of wall between two heights. put(make,color,u,y,w,h,d,out) places a part against it.
function paintWall(put,room,u,w,y0,y1) {
  if (w<.03 || y1-y0<.03) return;
  const {look,high}=room, band=look.band||0, face=(make,c,a,b)=>{ if (b-a>.02) put(make,c,u,(a+b)/2,w,b-a,.02,0,0,"flat"); };
  if (!band) return face(painted,high,y0,y1);
  face(look.wood?timber:look.tiles?plainBox:painted,look.low,y0,Math.min(y1,band));
  face(look.planks?timber:painted,high,Math.max(y0,band),y1);
  if (look.tiles) {                      // thin joints between the tiles
    for (let y=.25;y<band;y+=.25) if (y>y0+.02 && y<y1-.02) put(plainBox,0x9a9d92,u,y,w,.012,.022);
    for (let a=Math.ceil((u-w/2)/.25+.01)*.25;a<u+w/2-.02;a+=.25) { const b=Math.min(y1,band); if (b-y0>.05) put(plainBox,0x9a9d92,a,(y0+b)/2,.012,b-y0,.022); }
  }
  if (band>y0 && band<y1) put(look.wood?timber:plainBox,look.wood?0x6b563e:0x7f7b6c,u,band,w,look.wood?.07:.04,.035);
}

// ---------- Floors ----------

const FLOORS={
  // Boards run through the whole building, a hand wide, each as long as a board is.
  boards:(x,z,room,look)=>{
    const out=[], base=look.planks||0x7a6248;
    for (let k=0;k<8;k++) {
      const row=Math.round((z-1)*4)+k, at=z-.875+k*.25, off=luckOf(row*7+3)*2.8;
      for (let n=Math.floor((x-1-off)/2.8);n*2.8+off<x+1;n++) {
        const a=Math.max(x-1,n*2.8+off), b=Math.min(x+1,(n+1)*2.8+off), luck=luckOf(row*131+n*17);
        if (b-a>.02) out.push(["box",mixColor(base,[0xffe2b4,0x3a2a1c][luck>.5?0:1],Math.abs(luck-.5)*.34),[b-a-(b<x+1?.012:0),.06,.238],[(a+b)/2,-.03,at],[0,0,0],"wood","ends",Math.floor(luck*96)]);
      }
    }
    return out;
  },
  lino:(x,z,room)=>gridFloor(x,z,2,room.tones,.004), small:(x,z,room)=>gridFloor(x,z,4,room.tones,.014), tiles:(x,z,room)=>gridFloor(x,z,2,room.tones,.006), checker:(x,z,room)=>gridFloor(x,z,2,room.tones,.004),
  carpet:(x,z,room)=>gridFloor(x,z,2,room.tones,0,canvas),
  slab:(x,z,room)=>{
    const out=[["box",room.tones[0],[2,.06,2],[x,-.03,z],[0,0,0],"concrete","flat"]];
    if (Math.round(x/2)%2===0) out.push(plainBox(0x55534b,.025,.004,2,x+1,.001,z));
    if (Math.round(z/2)%2===0) out.push(plainBox(0x55534b,2,.004,.025,x,.001,z+1));
    return out;
  },
};
function gridFloor(x,z,n,tones,joint,make=plainBox) {
  const s=2/n, out=[];
  if (joint) out.push(plainBox(0x6f6d62,2,.05,2,x,-.036,z));
  for (let a=0;a<n;a++) for (let b=0;b<n;b++) {
    const i=Math.round(x)+a, j=Math.round(z)+b, luck=luckOf(i*977+j*331), c=mixColor(tones[(a+b)%tones.length],luck>.5?0xffffff:0x2c2820,Math.abs(luck-.5)*.12), part=make(c,s-joint,.06,s-joint,x-1+(a+.5)*s,-.03,z-1+(b+.5)*s);
    part[6]="flat"; out.push(part);
  }
  return out;
}
const mixing=[new THREE.Color(),new THREE.Color()];
function mixColor(a,b,t) { return mixing[0].setHex(a).lerp(mixing[1].setHex(b),t).getHex(); }
// Bits on the floor: nobody has swept here for a long time.
function litterOn(x,z,room,i,j) {
  const out=room.type==="barn"?repeat(16,k=>canvas([0x8a7a4e,0x7a6a42,0x978658][k%3],.32,.008,.03,x+wobble(i*7+j*3+k,.95),.004+k*.0004,z+wobble(i*5+j*11+k*3,.95),0,k*47)):[], r=k=>luckOf(room.seed*13+i*101+j*37+k*7), many=["garage","works","store"].includes(room.type)?3:4;
  for (let k=0;k<many;k++) {
    const a=x+(r(k)-.5)*1.7, b=z+(r(k+20)-.5)*1.7, pick=r(k+40), turn=r(k+60)*180;
    if (pick<.24) out.push(canvas([0xd2ccb8,0xc2b99f][k%2],.2,.008,.27,a,.004+k*.002,b,0,turn));
    else if (pick<.36) out.push(...repeat(3,n=>plainBox([0xb8b4a4,0x9f9a8b][n%2],.07+.04*(n%2),.03,.06,a+wobble(k+n,.14),.012,b+wobble(k*3+n,.14),0,turn+n*50)));
    else if (pick<.44) out.push(...repeat(3,n=>canvas([0x7a6238,0x8a5a30][n%2],.09,.008,.06,a+wobble(k+n*2,.2),.006,b+wobble(k*5+n,.2),0,turn+n*70)));
    else if (pick<.5) out.push(["tube",pickOf([0x9c4f3c,0x8a8f88,0x5d7a66],r(k+80)),[.07,.12,.07],[a,.035,b],[90,0,turn],"metal"]);
    else if (pick<.55 && ["bedroom","living","hall","bath","lockers"].includes(room.type)) out.push(canvas(pickOf([0x7f96a0,0x8a4a44,0xb8b09a,0x5d6a58],r(k+90)),.36,.04,.26,a,.02,b,0,turn),canvas(0x6d7a80,.16,.05,.24,a+.12,.025,b+.1,0,turn+40));
  }
  return out;
}

// ---------- On the walls ----------

const FRAME=0x5f4633;
// Each: put(make,color,u,y,w,h,d,out,tilt). u along the wall, out from its face. Everything stays under a metre and a half wide.
const HANGINGS={
  picture:(p,r)=>{ const w=.42+r*.26, h=.5-r*.12, y=1.68; p(timber,FRAME,0,y,w+.08,h+.08,.03,.01,0); p(plainBox,pickOf([0x7d8f88,0xa08a62,0x8a9aa4,0x9c7a66],r*3%1),0,y,w,h,.012,.03); p(plainBox,pickOf([0x5d6a4a,0x6a5440,0x4f626c],r*7%1),0,y-h*.22,w,h*.5,.012,.032); p(plainBox,0xc9bd98,w*.2,y+h*.16,.08,.08,.012,.033); },
  photos:(p,r)=>{ for (const [u,y,w,h] of [[-.3,1.75,.24,.3],[.02,1.62,.2,.26],[.3,1.78,.26,.2]]) { p(timber,FRAME,u,y,w+.05,h+.05,.025,.01); p(plainBox,pickOf([0xb0a68c,0x8d9a90,0xa58f78],(r+u+1)%1),u,y,w,h,.01,.025); p(plainBox,0x6a5a4a,u,y-.02,w*.4,h*.6,.01,.028); } },
  clock:p=>{ p(steel,0x3a3f40,0,2.0,.34,.34,.05,.02,45); p(steel,0x3a3f40,0,2.0,.34,.34,.05,.02); p(plainBox,0xd9d4c2,0,2.0,.28,.28,.02,.045); p(plainBox,0x2c2820,.03,2.03,.12,.02,.01,.058,0); p(plainBox,0x2c2820,0,2.05,.02,.13,.01,.058); },
  calendar:(p,r)=>{ p(canvas,0xd6d0bb,0,1.55,.3,.42,.01,.01,2); p(plainBox,pickOf([0x9c4f3c,0x4f6f7a],r),0,1.68,.3,.16,.012,.012,2); for (let k=0;k<3;k++) p(plainBox,0x8a8674,0,1.52-k*.07,.24,.012,.012,.012,2); },
  poster:(p,r)=>{ const c=pickOf([0xa8533c,0x4f6f7a,0xb0924a,0x5d7a58],r); p(canvas,c,0,1.6,.55,.78,.01,.01,3); p(plainBox,0xd6cba8,0,1.78,.42,.12,.012,.012,3); p(plainBox,0x2f3334,0,1.52,.3,.34,.012,.012,3); p(plainBox,0xd6cba8,0,1.28,.4,.05,.012,.012,3); },
  mirror:p=>{ p(timber,0x8f8a78,0,1.62,.56,.72,.03,.01); p(plainBox,0x9db3b4,0,1.62,.48,.64,.012,.03); p(plainBox,0xc3d2d0,-.1,1.7,.1,.4,.013,.031,14); },
  cabinets:(p,r)=>{ p(timber,0x8d9484,0,1.86,1.5,.66,.32,.16); for (let k=0;k<4;k++) { p(timber,0x9aa190,k*.37-.555,1.86,.34,.58,.02,.33); p(steel,0xb9a06a,k*.37-.555+(k%2?-.12:.12),1.66,.03,.1,.03,.35); } if (r>.5) p(plainBox,0x3a342c,-.185,1.86,.33,.57,.022,.334); },
  shelf:(p,r)=>{ p(timber,0x8a6a48,0,1.55,1.0,.035,.22,.11); for (const s of sides) p(steel,0x3a3f40,s*.38,1.47,.03,.14,.16,.09); for (let k=0;k<6;k++) p(canvas,BOOKS_OF[(k*5+Math.floor(r*9))%6],k*.14-.36,1.67+(k%3)*.015,.06+.03*(k%2),.2+.03*(k%3),.15,.1,k===5?12:0); p(plainBox,0xa8603f,.4,1.64,.1,.14,.1,.1); },
  utensils:p=>{ p(timber,0x8a6a48,0,1.6,.8,.05,.03,.01); for (let k=0;k<5;k++) { p(steel,0x3a3f40,k*.16-.32,1.46,.025,.24,.02,.03); p(steel,[0x9aa09c,0x3a3f40][k%2],k*.16-.32,1.32,.1,.1,.025,.03); } },
  towel:(p,r)=>{ p(steel,0x9aa09c,0,1.35,.6,.025,.03,.06); p(canvas,pickOf([0xa8b9b4,0xb58f7a,0xc0b894],r),-.06,1.1,.36,.5,.03,.07); },
  toiletries:p=>{ p(timber,0xc9c7ba,0,1.55,.5,.5,.14,.07); p(plainBox,0x9db3b4,0,1.55,.44,.44,.012,.145); },
  radiator:p=>{ for (let k=0;k<9;k++) p(steel,0xbdb9a8,k*.09-.36,.42,.07,.56,.09,.06); p(steel,0xa8a493,0,.2,.76,.04,.05,.06); },
  board:(p,r)=>{ p(timber,0x8a6a48,0,1.6,1.2,.8,.03,.01); p(canvas,0xa98a5c,0,1.6,1.12,.72,.012,.03); for (let k=0;k<7;k++) p(plainBox,[0xd9d4c2,0xc9b45a,0xb8c4b8,0xc98a6a][k%4],(k%4)*.26-.4+r*.05,1.76-Math.floor(k/4)*.34,.17,.2,.012,.036,wobble(k,7)); },
  whiteboard:p=>{ p(steel,0x9aa09c,0,1.6,1.3,.84,.03,.01); p(plainBox,0xd6d8d0,0,1.6,1.22,.76,.012,.03); for (let k=0;k<5;k++) p(plainBox,[0x4f6f8a,0x9c4f3c][k%2],-.3+.1*(k%3),1.84-k*.12,.4+.2*(k%2),.018,.012,.036); },
  fuses:p=>{ p(steel,0x7d857e,0,1.5,.46,.62,.14,.07); p(steel,0x8b938b,0,1.5,.4,.56,.02,.15); p(plainBox,0xb9912c,0,1.6,.14,.13,.012,.162); p(steel,0x59605f,-.1,2.35,.05,1.1,.05,.04); p(steel,0x59605f,.1,2.35,.05,1.1,.05,.04); },
  pipes:p=>{ p(steel,0x7a5a48,0,2.62,2,.11,.11,.1); p(steel,0x6a726c,0,2.4,2,.07,.07,.08); p(steel,0x3a3f40,-.6,2.54,.05,.4,.05,.05); p(steel,0x9c4f3c,.4,2.62,.16,.16,.16,.1); },
  extinguisher:p=>{ p(steel,0xa83a2a,0,1.05,.17,.46,.16,.1); p(steel,0x2f3334,0,1.33,.08,.1,.1,.1); p(plainBox,0xd9d4c2,0,1.08,.12,.12,.012,.185); p(plainBox,0xa83a2a,0,1.85,.24,.24,.01,.01); p(plainBox,0xd9d4c2,0,1.85,.1,.14,.012,.014); },
  sign:(p,r)=>{ p(plainBox,pickOf([0xb9912c,0x3f6a58,0x44546a],r),0,1.75,.5,.32,.012,.01); p(plainBox,0x2c2820,0,1.8,.36,.05,.013,.012); p(plainBox,0x2c2820,0,1.69,.28,.03,.013,.012); },
  toolboard:p=>{ p(timber,0x9a7f58,0,1.62,1.3,.8,.03,.01); for (let k=0;k<8;k++) { p(steel,[0x9aa09c,0x6a726c,0xa8533c][k%3],k*.155-.54,1.62+wobble(k,.05),.04,.36+.12*(k%3),.025,.04,wobble(k,5)); p(steel,0x6a726c,k*.155-.54,1.8+wobble(k,.05),.1,.07,.03,.042); } },
  posterOld:(p,r)=>{ p(canvas,0xc2b38c,0,1.62,.62,.44,.01,.01,-2); p(plainBox,0x7a8a80,-.08,1.62,.34,.3,.012,.012,-2); p(plainBox,0x5d6a4a,.12,1.56,.2,.16,.013,.013,-2); },
  iv:p=>{ p(steel,0xb4b3a6,0,1.55,1.0,.12,.06,.04); for (let k=0;k<4;k++) p(steel,[0x4a7a62,0x44546a,0xb9912c,0x9aa09c][k],k*.22-.33,1.55,.07,.07,.05,.07); p(plainBox,0x31403e,0,1.95,.4,.28,.06,.05); p(plainBox,0x4a7a62,-.05,1.95,.24,.02,.012,.085); },
  cross:p=>{ p(timber,FRAME,0,1.95,.08,.5,.04,.02); p(timber,FRAME,0,2.04,.32,.08,.04,.02); },
};
const BOOKS_OF=[0x8a4434,0x4d6458,0xa28a50,0x44546a,0x7a5a48,0xaaa28c];
const ON_WALLS={
  armory:["fuses","pipes","sign","extinguisher"], guard:["board","clock","sign","fuses"], bunks:["calendar","photos","posterOld","photos"], briefing:["board","whiteboard","clock"], signals:["fuses","board","clock","pipes"],
  kitchen:["cabinets","cabinets","utensils","calendar","shelf","clock"], bath:["mirror","towel","toiletries","towel"], bedroom:["picture","photos","poster","shelf","mirror"],
  living:["picture","photos","shelf","clock","picture","posterOld"], hall:["picture","photos","mirror","fuses","calendar"], stairs:["picture","photos","picture"], office:["board","clock","whiteboard","picture","posterOld","calendar"],
  shop:["poster","sign","poster","clock"], dining:["poster","picture","clock","sign","poster"], store:["shelf","fuses","pipes","extinguisher"], ward:["iv","iv","clock","sign","towel"], waiting:["poster","board","clock","sign"],
  cell:["posterOld"], lockers:["mirror","sign","board"], garage:["toolboard","poster","fuses","pipes","extinguisher","toolboard","calendar"], works:["pipes","pipes","fuses","extinguisher","sign","pipes"], lab:["whiteboard","iv","sign","pipes","extinguisher","clock"],
  barn:["toolboard","shelf","toolboard"], chapel:["cross"], vestry:["cross","picture","shelf"], added:[],
};
// Hangs something on a free metre of wall. low: only what is under a metre high shows, for walls that are cut down.
function hangOn(put,room,roll,only) {
  const list=ON_WALLS[room.type]||[];
  if (!list.length || roll<.24) return;
  const name=only||list[Math.floor((roll*31+room.seed*.137)%1*list.length)], r=(roll*57)%1;
  HANGINGS[name]((make,c,u,y,w,h,d,out=0,tilt=0)=>put(make,c,u,y,w,h,d,out,tilt),r);
}
const CURTAINS=[0xa4785e,0x7f8f86,0xb7a478,0x8a6f76,0x8f9aa2];
function curtainsAt(put,room,win) {
  if (!["bedroom","living","dining","kitchen","waiting","office"].includes(room.type) || luckOf(room.seed+21)<.2) return;
  const c=pickOf(CURTAINS,luckOf(room.seed+23)), h=win.top-win.low+.4, y=(win.top+win.low)/2-.05, w=win.w/2+.22;
  put(steel,0x8f7a4a,0,win.top+.17,win.w+.62,.03,.03,.09);
  if (room.type==="office") { for (let k=0;k<8;k++) put(plainBox,k%2?0xb9b5a2:0xc6c2b0,0,win.top-.02-k*.075,win.w+.06,.055,.02,.05,0); return; }
  for (const s of sides) for (let k=0;k<3;k++) put(canvas,k%2?c:mixColor(c,0x2c2820,.16),s*(w-.05-k*.085),y,.09,h,.05+.02*(k%2),.08);
}
