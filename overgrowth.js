// Months without anybody who cuts the grass: weeds along the kerbs and at the foot of the walls, creepers that climb up the
// houses, tufts in the cracks of the road. Nothing here has a rule: you walk through all of it, and nothing is saved.

// The same blades as in the meadow, with their color already in them.
const inColor=(g,hex)=>{ const c=tint(hex), a=g.attributes.color.array; for (let i=0;i<a.length;i+=3) { a[i]*=c.r; a[i+1]*=c.g; a[i+2]*=c.b; } return g; };
for (const k of ["edgeGreen","edgeDry","edgeMat"]) BLADES.add(k);
Object.assign(FLORA,{
  // Ivy that starts at the ground and climbs: three layers, so it stands out from the wall, and a thick foot.
  creeper:()=>{ const p=new Plant(83), r=p.random, n=V(0,.45,.9), dark=tint(0x3f4d2e), mid=tint(0x54633a), dry=tint(0x6d6238);
    [[0,1,2.35,.03,dark],[-.28,.72,2.9,.07,mid],[.42,.6,1.75,.1,mid],[.1,.5,3.3,.05,dry]].forEach(([x,w,h,z,c])=>p.card([V(x-w,-.05,z),V(x+w,-.05,z),V(x+w*.8,h,z),V(x-w*.8,h,z)],[n,n,n,n],c,[.6,.6,1.05,1.05],LEAF.ivy));
    for (let k=0;k<9;k++) { const h=k<5?.12+.2*r():.5+1.3*r(); p.tuft(V((r()-.5)*(k<5?1.7:1.2),h,.1+.07*r()),.2+.14*r(),k%3?mid:dark,LEAF.small,2,false,.7); }
    return p.geometry(); },
  gutterLeaves:()=>flatCard(0x6f5330),
  wallWeed:()=>growRing(31,{cell:LEAF.weed,count:5,long:1.05,wide:.24,rise:.95,color:0x8a8858,bend:.12}),
  edgeGreen:()=>inColor(growTuft(41,30,.44,.0095),0x616d36), edgeDry:()=>inColor(growTuft(43,26,.5,.009),0x8a7c4c), edgeMat:()=>inColor(growTuft(47,40,.16,.011),0x56632f),
});

const wildRoll=(x,z,k)=>{ const v=Math.sin(x*12.9898+z*78.233+k*37.719)*43758.5453; return v-Math.floor(v); };
// Where it is wild and where it is not comes in stretches of a few metres.
const wildness=(x,z)=>.5+.32*Math.sin(x*.21+z*.13+1.3)+.28*Math.sin(x*.083-z*.19+4.1);
const wildSpots=new Map();
function wildStreets(key) {
  if (wildSpots.has(key)) return wildSpots.get(key);
  const all=PLACES[key].streets||NOTHING, spots=[];
  all.forEach(([x,z,w,d],n)=>{
    const flat=w>d, half=flat?w:d, wide=flat?d:w, put=(along,side,kind,scale,tall=1)=>{
      const sx=flat?x+along:x+side, sz=flat?z+side:z+along;
      if (all.some(([a,b,c,e],m)=>m!==n && Math.abs(sx-a)<c+.3 && Math.abs(sz-b)<e+.3)) return;      // a crossing stays clear
      spots.push([kind,sx,sz,wildRoll(sx,sz,1)*6.28,scale,tall]);
    };
    for (let v=-half+.6,i=0;v<half-.4;v+=.62,i++) for (const s of [-1,1]) {
      const a=v+(wildRoll(i,n*7+s,2)-.5)*.6, [qx,qz]=flat?[x+a,z+s*wide]:[x+s*wide,z+a], wild=wildness(qx,qz), roll=wildRoll(qx,qz,3);
      // Over the outer edge of the pavement, in some places far onto it.
      for (let k=0;k<3;k++) if (wildRoll(qx,qz,3+k)<wild*1.05) put(a+(k-1)*.21,s*(wide+.12-(.25+.75*wild*wild)*wildRoll(i*3+k,s,14)),wildRoll(i,s+k,17)<.34?"edgeDry":k===1?"edgeMat":"edgeGreen",.7+.6*wildRoll(i,s+k,5),.7+.5*wild);
      if (roll<wild*.07) put(a,s*(wide-.1),"wallWeed",.6+.4*wildRoll(i,s,19),.9);
      if (wildRoll(qz,qx,6)<wild*.8) put(a,s*(wide-1.56+.1*wildRoll(i,s,7)),wildRoll(i,s,8)<.3?"edgeDry":"edgeMat",.45+.5*wildRoll(i,s,9),.9);      // in the joint at the kerb
      if (wildRoll(qx,qz,13)<.2+.3*wild) put(a,s*(wide-1.78-.22*wildRoll(i,s,15)),"gutterLeaves",.34+.3*wildRoll(i,s,16));      // leaves the rain washed into the gutter
      if (wildRoll(qx,qz,10)<wild*.1) put(a,s*(wide-1.56)*wildRoll(i,s,11),"edgeMat",.35+.4*wildRoll(i,s,12),.8);      // and in the cracks of the road
    }
  });
  // Where a street just stops, its edge has broken off, and grass comes in over it.
  all.forEach(([x,z,w,d],n)=>{
    const flat=w>d, half=flat?w:d, wide=flat?d:w;
    for (const s of [-1,1]) {
      const spot=(along,side)=>flat?[x+s*(half+along),z+side]:[x+side,z+s*(half+along)], [ex,ez]=spot(1.5,0), r=roadNear(ex,ez);
      if (all.some(([a,b,c,e],m)=>m!==n && Math.abs(ex-a)<c && Math.abs(ez-b)<e) || (r && r.d<ROAD_KINDS[r.line.kind].half+1.5) || siteInside(ex,ez)) continue;
      spots.push(["streetEnd",...spot(0,0),flat?s*Math.PI/2:s>0?0:Math.PI,1,1]);
      for (let i=0;i<46;i++) { const u=(wildRoll(i,n+s,60)*2-1)*(wide+.3), deep=.9-2.6*Math.pow(wildRoll(i,n+s,61),1.5)*(.5+wildness(ex+u,ez)*.5), [px,pz]=spot(deep,u); spots.push([["edgeMat","edgeDry","edgeGreen"][i%3],px,pz,i*2.4,.6+.7*wildRoll(i,n+s,62),.8]); }
    }
  });
  wildSpots.set(key,spots); return spots;
}
// Along the outer walls of a building, but never in front of its doors.
function wildWalls(house) {
  if (house.wild) return house.wild;
  const ground=house.plan.floors.find(f=>f.level===0), edges=[...ground.edges].filter(([,e])=>e.outer), at=([key,e])=>{ const [i,j,side]=key.split(","); return [+i*2+(side==="E"?1:0),+j*2+(side==="S"?1:0),SIDE_WAY[e.face],e]; };
  const all=edges.map(at), doors=all.filter(q=>q[3].type==="door" || q[3].type==="gate"), out=[];
  for (const [x,z,[a,b],e] of all) {
    const wx=house.ox+x, wz=house.oz+z, wild=wildness(wx,wz), near=doors.some(d=>Math.hypot(d[0]-x,d[1]-z)<1.7), yaw=LEAF_YAW[e.face];
    if (near) continue;
    if (e.type==="wall" && wildRoll(wx,wz,20)<wild*.42) out.push(["creeper",wx+a*.13,wz+b*.13,yaw,.8+.45*wildRoll(wx,wz,21),.75+.45*wildRoll(wx,wz,22)]);
    for (let k=0;k<5;k++) { const s=(k-2)*.4+(wildRoll(wx,wz,23+k)-.5)*.3, roll=wildRoll(wx,wz,46+k);
      if (roll<wild) out.push([roll<wild*.14?"wallWeed":roll<wild*.45?"edgeDry":"edgeGreen",wx+a*(.3+.3*wildRoll(wx,wz,30+k))+b*s,wz+b*(.3+.3*wildRoll(wx,wz,30+k))+a*s,roll*40,.75+.6*wildRoll(wx,wz,33+k)*wild,.8+.6*wild]); }
  }
  return house.wild=out;
}
// Ten metres by ten metres at a time, with everything worked out once: then a town full of weeds costs next to nothing.
function patched(spots) {
  const by=new Map();
  for (const [kind,x,z,yaw,scale,tall=1] of spots) {
    const key=Math.floor(x/10)+","+Math.floor(z/10), y=landHeight(x,z)+(kind==="gutterLeaves"?.07:.02);
    if (!by.has(key)) by.set(key,{x:(Math.floor(x/10)+.5)*10,z:(Math.floor(z/10)+.5)*10,y,list:[]});
    transform.position.set(x,y,z); transform.rotation.set(0,yaw,0,"YXZ"); transform.scale.set(scale,scale*tall,scale); transform.updateMatrix();
    by.get(key).list.push({kind,x,z,rare:kind==="creeper"?0:wildRoll(x,z,40),matrix:transform.matrix.clone()});
  }
  return [...by.values()];
}
function drawOvergrowth(hero,far) {
  if (levelOf(game.hero.x)<0 || look.level==="Low") return;
  const reach=Math.min(far,look.level==="High"?46:32), back=14*Math.max(1,options.zoom), rare=look.level==="High"?1:.6;
  const draw=spots=>{
    const patches=spots.patches||=patched(spots);
    for (const patch of patches) {
      const px=patch.x-hero.x, pz=patch.z-hero.z;
      if (px*px+pz*pz>(reach+8)*(reach+8) || towardEye(px,pz)>back+8 || !onScreen(patch.x,patch.y,patch.z,9)) continue;
      for (const q of patch.list) { const dx=q.x-hero.x, dz=q.z-hero.z; if (q.rare<=rare && dx*dx+dz*dz<reach*reach && towardEye(dx,dz)<back) addMatrix(q.kind,q.matrix); }
    }
  };
  for (const key of placesNear(hero.x,hero.z)) draw(wildStreets(key));
  const inside=siteInside(game.hero.x,game.hero.z);
  for (const {house} of sitesAround(hero.x,hero.z,reach)) if (house && house!==inside && !game.homes[house.name]) draw(wildWalls(house));      // where you live somebody weeds
}
