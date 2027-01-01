// Every kind of shop has its own goods. The floor plans only know "aisle", "gondola" and "fridges". What really stands
// there depends on what the shop sold: tools, books, bandages or fishing gear. Same size, same spot, so nothing else changes.

{
const row=(list,i,x,y,z,turn=0,size=1)=>{ const [kind,l,c]=list[((i%list.length)+list.length)%list.length], t=turn/57.2958; return GOODS[kind](l,c).map(([shape,color,surface,up=0,out=0])=>[shape,color,[size,size,size],[x+Math.sin(t)*out*size,y+up*size,z+Math.cos(t)*out*size],[0,turn,0],surface]); };
const TOOL_GOODS=[["carton","nails",0xb08f5c],["carton","nails",0xb08f5c],["jug","oil",0x3a4a40],["flask","glue",0xc9bd98],["carton","cell",0x3a3d3c],["can","glue",0xffffff],["sack","fertilizer",0xb7a982],["jug","oil",0x6b3a2a]];
const CARE_GOODS=[["carton","gauze",0xd6d3c4],["flask","cleaner",0x7a4a2a],["carton","firstaid",0xd5d1c2],["jar","cleaner",0xc9d2c9],["carton","soap",0x3f6a7a],["flask","cleaner",0x4a5a3a],["carton","gauze",0xc4cdc4],["jug","cleaner",0xb9c2bc]];
const SEA_GOODS=[["jug","oil",0x3a4a40],["can","coffee",0xffffff],["sack","feed",0xa98c5a],["carton","cell",0x3a3d3c],["jar","soup",0x8a5a30]];
// Loose things: a paint tin with a run down its side, a coil of rope, a hammer and a saw on their hooks.
const PAINT=[0x9c3f2c,0x3f5f78,0xc9a548,0x5d7a5c,0xd6d0bd,0x6b4a6a];
const paintTin=(i,x,y,z,s=1)=>[tube(0xa4a7a2,.15*s,.16*s,.15*s,x,y+.08*s,z,"metal"),tube(PAINT[i%6],.154*s,.085*s,.154*s,x,y+.075*s,z,"plain"),tube(0x8b8e88,.158*s,.012*s,.158*s,x,y+.163*s,z,"metal"),steel(PAINT[i%6],.03*s,.05*s,.01,x+.02,y+.13*s,z+.076*s)];
const ropeCoil=(c,x,y,z,r=.13,flat=90)=>repeat(2,k=>part(sweep(repeat(11,i=>{ const a=i/10*6.2832; return [Math.sin(a)*(r-k*.016),k*.034,Math.cos(a)*(r-k*.016)]; }),()=>circle(5,.019),{steps:12,side:[0,1,0]}),c,"cloth",[x,y+.014,z],[flat===90?0:90,0,0]));
const hammer=(x,y,z,turn=0)=>[pipe(0xa5824f,.03,.34,x,y-.15,z,0,0,turn,"wood"),steel(0x5f6664,.13,.045,.04,x,y+.02,z,0,0,turn)];
const handsaw=(x,y,z,turn=0)=>[steel(0x9aa09c,.42,.11,.008,x,y,z,0,0,turn),timber(0x8a5630,.11,.13,.03,x-.25,y,z,0,0,turn)];
const spade=(x,y,z,turn=0)=>[pipe(0xa5824f,.035,1.0,x,y+.1,z,4,0,turn,"wood"),steel(0x6b7370,.2,.28,.02,x,y-.5,z+.03,8,0,turn),timber(0x8a5630,.13,.035,.035,x,y+.61,z-.03,0,0,turn)];
const wrenchOn=(x,y,z)=>[steel(0x9aa09c,.035,.26,.012,x,y,z),tube(0x9aa09c,.075,.014,.075,x,y+.14,z,"metal",[90,0,0])];
const novel=(i,x,y,z,turn=0)=>canvas([0x7a3a2c,0x3f5a4c,0x8c7a4a,0x3f4a68,0x6b4a38,0x9a937f,0x5a3a52][(i*5)%7],.035+.018*(i%3),.2+.035*((i*3)%4),.15,x,y+(.2+.035*((i*3)%4))/2,z,0,turn,(i*7)%11===0?13:0);
const rod=(x,z,lean,c)=>[pipe(0x2f3334,.014,1.9,x,1.0,z,0,0,lean,"plain"),tube(c,.05,.05,.03,x+.01,.5,z+.03,"metal",[90,0,0]),pipe(0x6d5a48,.028,.3,x-Math.sin(lean/57)*-.78,.16,z,0,0,lean,"wood")];
const buoy=(c,x,y,z,s=1)=>[ball(c,.24*s,.3*s,.24*s,x,y,z,"plain"),ball(0xd6d0bd,.245*s,.09*s,.245*s,x,y,z,"plain"),pipe(0x4f4a3c,.03*s,.1*s,x,y+.18*s,z,0,0,0,"plain")];

// A double shelf down the middle, 3.3 metres long. on(side, shelf, place along it) puts one thing there.
const aisleOf=(on,head)=>[steel(0x7f8684,.7,.12,3.3,0,.08,0),steel(0x6a706e,.05,1.5,3.3,0,.8,0),...sides.flatMap(s=>repeat(3,k=>[steel(0x6b7370,.32,.025,3.3,s*.18,.35+k*.45,0),steel(0xb9b4a2,.01,.045,3.3,s*.342,.35+k*.45,0),...on(s,k,.364+k*.45)]).flat()),...head];
const inRow=(n,least,put)=>repeat(n,i=>luckOf(i*13+n*7)>least?put(i,(i+.5)/n*3.16-1.58):[]).flat();
const headSign=(c,w=.66)=>steel(c,w,.34,.02,0,1.62,1.64);
// A shelf against the wall, 1.7 metres wide.
const wallOf=(on,top,back=0x757b76)=>[steel(0x8a8f88,1.7,.1,.5,0,.06,0),steel(back,1.7,1.45,.04,0,.76,-.2),...repeat(3,k=>[steel(0x6b7370,1.7,.025,.4,0,.3+k*.44,.02),steel(0xb9b4a2,1.7,.045,.01,0,.3+k*.44,.222),...on(k,.314+k*.44)]).flat(),plainBox(top,1.7,.06,.01,0,1.5,-.17)];
const over=(n,least,put)=>repeat(n,i=>luckOf(i*17+n*5)>least?put(i,(i+.5)/n*1.6-.8):[]).flat();

Object.assign(MODELS,{
  // ---------- Tools ----------
  aisleTools:aisleOf((s,k,y)=>k===0?inRow(12,.15,(i,z)=>paintTin(i+(s>0?2:0),s*.2,y,z,1.15)):k===1?inRow(13,.2,(i,z)=>row(TOOL_GOODS,i+(s>0?3:0),s*.21,y,z,s*90+wobble(i,14),1.5)):inRow(12,.16,(i,z)=>(i+(s>0?1:0))%4===1?ropeCoil(i%3?0xa98c5a:0x3f5f78,s*.19,y,z,.12):(i+(s>0?2:0))%4===2?row(TOOL_GOODS,i,s*.2,y,z,s*90+wobble(i,14),1.6):paintTin(i*2+(s>0?3:0),s*.2,y,z,1.25)),[sticker("nails",.5,.31,[0,1.62,1.655]),headSign(0x8a5630)]),
  gondolaTools:[steel(0x8a8f88,1.7,.1,.5,0,.06,0),timber(0x8a7350,1.7,1.5,.04,0,.8,-.2),...repeat(5,i=>hammer(-.7+i*.17,1.36,-.16,wobble(i,7))).flat(),...repeat(4,i=>wrenchOn(.2+i*.15,1.3,-.16)).flat(),handsaw(-.36,.98,-.16,wobble(2,8)),handsaw(.4,.96,-.16,wobble(5,8)),
    steel(0x6b7370,1.7,.025,.4,0,.62,.02),...over(9,.2,(i,x)=>row(TOOL_GOODS,i,x,.634,.06+wobble(i,.04),wobble(i,16),1.4)),steel(0x6b7370,1.7,.025,.4,0,.24,.02),...over(6,.15,(i,x)=>paintTin(i+1,x,.254,.04,1.35)),plainBox(0x8a5630,1.7,.07,.01,0,1.53,-.17)],
  wallTools:[timber(0x6d5a48,1.8,1.9,.05,0,1.05,-.24),...repeat(4,i=>spade(-.72+i*.3,.95,-.14,wobble(i,4))).flat(),...repeat(3,i=>hammer(.5+i*.15,1.72,-.18,wobble(i,8))).flat(),handsaw(.62,1.38,-.18,-6),...ropeCoil(0xa98c5a,.5,1.05,-.16,.13,0),...ropeCoil(0x3f5f78,.78,.98,-.16,.11,0),
    timber(0x8a7350,1.8,.5,.5,0,.27,.04),...repeat(6,i=>timber(0x6d5a48,.27,.16,.02,-.74+i*.3,.38,.3)),...repeat(6,i=>tube(0xc9b27a,.035,.03,.035,-.74+i*.3,.38,.32,"metal",[90,0,0])),...repeat(4,i=>paintTin(i*2,-.6+i*.24,.52,.05,1.1)).flat(),...row(TOOL_GOODS,0,.5,.52,.08,10,1.4),...row(TOOL_GOODS,1,.72,.52,.06,-14,1.4)],
  // ---------- Books ----------
  aisleBooks:aisleOf((s,k,y)=>inRow(42,.14,(i,z)=>[novel(i+k*3+(s>0?5:0),s*.2,y,z,90)]),[sticker("manual",.3,.36,[0,1.62,1.655]),headSign(0x3f4a68)]),
  gondolaBooks:wallOf((k,y)=>over(24,.12,(i,x)=>[novel(i+k*5,x,y,.06)]),0x3f4a68,0x5b4734),
  wallBooks:[timber(0x5b4734,1.8,2.0,.04,0,1.0,-.26),...[-.88,0,.88].map(x=>timber(0x6d5743,.05,2.0,.5,x,1.0,-.02)),...repeat(5,k=>[timber(0x6d5743,1.76,.04,.48,0,.08+k*.42,-.02),...over(25,.13,(i,x)=>Math.abs(x)<.05?[]:[novel(i+k*4,x*1.06,.1+k*.42,.06)])]).flat(),timber(0x4f3d2d,1.86,.08,.56,0,2.02,-.02)],
  // ---------- Pharmacy ----------
  aisleCare:aisleOf((s,k,y)=>inRow(15,k===1?.35:.18,(i,z)=>row(CARE_GOODS,i+k*3+(s>0?4:0),s*.21,y,z,s*90+wobble(i,12),1.45)),[sticker("firstaid",.5,.31,[0,1.62,1.655]),headSign(0x2f6a4a)]),
  gondolaCare:wallOf((k,y)=>over(10,.18,(i,x)=>row(CARE_GOODS,i+k*3,x,y,.06+wobble(i,.03),wobble(i,12),1.45)),0x2f6a4a,0xa4aaa2),
  wallCare:[timber(0xa9ab9e,1.8,2.0,.5,0,1.0,-.05),...repeat(3,i=>repeat(6,j=>[timber(0xbdbfb1,.27,.15,.02,-.74+j*.296,.2+i*.18,.21),tube(0x8f9490,.03,.03,.03,-.74+j*.296,.2+i*.18,.23,"metal",[90,0,0])])).flat(2),plainBox(0x23282a,1.7,1.1,.02,0,1.35,.2),...repeat(3,k=>[steel(0xa4aaa2,1.7,.025,.3,0,.84+k*.36,.08),...over(13,.2,(i,x)=>row(CARE_GOODS,i+k*2,x,.853+k*.36,.16,wobble(i,14),1.05))]).flat()],
  // ---------- Fishing ----------
  aisleSea:aisleOf((s,k,y)=>k===0?inRow(8,.12,(i,z)=>i%2?ropeCoil(0xa98c5a,s*.19,y,z,.14):buoy([0xa8482a,0xc9a548,0x3f5f78][i%3],s*.2,y+.15,z)):k===1?inRow(11,.25,(i,z)=>row(SEA_GOODS,i,s*.21,y,z,s*90+wobble(i,14),1.5)):inRow(11,.14,(i,z)=>(i+(s>0?1:0))%3===0?ropeCoil(i%2?0x3f6a5c:0xb9a77c,s*.19,y,z,.12):(i+(s>0?1:0))%3===1?row(SEA_GOODS,i+(s>0?2:0),s*.2,y,z,s*90+wobble(i,14),1.55):buoy([0xa8482a,0xc9a548,0x3f5f78,0xd6d0bd][i%4],s*.2,y+.11,z,.72)),[steel(0xb9b4a2,.4,.05,.01,-.04,1.62,1.655),headSign(0x2f4f5c)]),
  gondolaSea:[steel(0x8a8f88,1.7,.1,.5,0,.06,0),timber(0x6d6a58,1.7,1.5,.04,0,.8,-.2),...repeat(6,i=>rod(-.7+i*.13,-.13+.0*i,2+wobble(i,2),[0x9c4f3c,0x59605f,0xc9a548][i%3])).flat(),...buoy(0xa8482a,.3,1.25,-.08),...buoy(0xc9a548,.62,1.12,-.08,.9),...ropeCoil(0xa98c5a,.45,.72,-.14,.15,0),steel(0x6b7370,.9,.025,.4,.38,.34,.02),...repeat(5,i=>row(SEA_GOODS,i,.04+i*.17,.354,.06,wobble(i,14),1.4)).flat()],
  wallSea:[timber(0x6d6a58,1.8,1.9,.04,0,1.0,-.27),...sides.map(k=>pipe(0x6d5a48,.06,1.95,k*.86,.98,-.16,0,0,0,"wood")),pipe(0x6d5a48,.055,1.84,0,1.86,-.16,0,0,90,"wood"),
    ...repeat(11,i=>part(cord([[i*.16-.8,1.86,-.15],[i*.16-.78+wobble(i,.03),1.2,-.08],[i*.16-.8+wobble(i+2,.05),.62+.16*Math.abs(Math.sin(i*.8)),-.1]],.013,7),0x8b9680,"cloth")),...repeat(6,j=>part(cord(repeat(6,k=>[k*.32-.8,1.72-j*.19-.05*(k%2),-.08]),.012,12),0x8b9680,"cloth")),...repeat(5,i=>ball([0xb5622c,0xd6d0bd][i%2],.08,.07,.08,i*.34-.68,1.86,-.1,"plain")),...buoy(0xa8482a,-.5,.2,.1),...buoy(0xd6d0bd,-.2,.18,.16,.9),...ropeCoil(0xa98c5a,.3,.02,.1,.18),...buoy(0xc9a548,.66,.2,.06)],
  // ---------- Radio parts ----------
  gondolaRadio:wallOf((k,y)=>k===1?over(9,.3,(i,x)=>row([["carton","cell",0x3a3d3c],["carton","board",0x1d4a34],["carton","cell",0x6b4a2c]],i,x,y,.06,wobble(i,12),1.35)):over(5,.12,(i,x)=>[steel([0x59605f,0x6d5a48,0x3a3f40][(i+k)%3],.26,.19,.18,x,y+.1,.05,0,wobble(i,10)),plainBox(0x14191b,.12,.07,.01,x-.05,y+.12,.145),tube(0xb9b4a2,.035,.02,.035,x+.07,y+.12,.15,"metal",[90,0,0]),pipe(0xa9aeac,.01,.26,x+.1,y+.3,-.02,0,0,wobble(i,30))]),0x6b4a2c),
});
// The second thing in a part is its color. Everything else is a list of parts.
const flatParts=list=>list.flatMap(p=>typeof p[1]==="number"?[p]:flatParts(p));
for (const name of Object.keys(MODELS)) if (/^(aisle|gondola|wall)(Tools|Books|Care|Sea|Radio)$/.test(name)) { MODELS[name]=flatParts(MODELS[name]); if (!/^aisle|Books$/.test(name)) FINE_HOME.add(name); }   // no beveled edges on two hundred books
}
// What a shop sold: by the list its boxes are filled from.
const SHOP_STOCK={
  hardware:{ aisle:"aisleTools", gondola:"gondolaTools", fridges:"wallTools" }, books:{ aisle:"aisleBooks", gondola:"gondolaBooks", fridges:"wallBooks" },
  clinic:{ aisle:"aisleCare", gondola:"gondolaCare", fridges:"wallCare" }, boats:{ aisle:"aisleSea", gondola:"gondolaSea", fridges:"wallSea" }, electric:{ gondola:"gondolaRadio" },
};
const stocked=(house,model)=>SHOP_STOCK[house.sells??=listOf(house)]?.[model]||model;
