// The street and everything along it: asphalt with cracks and patches, sidewalks, cars, bins, fences, gardens and graves.

SHAPES.flat=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
SHAPES.disc=new THREE.CircleGeometry(.5,9).rotateX(-Math.PI/2);
const lying=(c,w,d,x,y,z,turn=0,surface="concrete")=>["flat",c,[w,1,d],[x,y,z],[0,turn,0],surface];
const rolled=(i,k)=>{ const v=Math.sin(i*127.1+k*311.7)*43758.5; return v-Math.floor(v); };
// A crack runs in short bent pieces and sometimes splits.
function crackLine(x,z,turn,long,seed,wide=.045,split=true) {
  const out=[]; let a=turn;
  for (let far=0,k=0;far<long;k++) {
    const step=.28+.3*rolled(seed,k), w=wide*(1-.6*far/long)*(.7+.6*rolled(seed,k+40));
    const nx=x+Math.sin(a)*step, nz=z+Math.cos(a)*step;
    out.push(lying(0x2f2f2c,w,step*1.08,(x+nx)/2,.0445,(z+nz)/2,a*57.3));
    if (split && k%4===2) out.push(...crackLine(nx,nz,a+(rolled(seed,k+9)>.5?.9:-.9),long*.3,seed*3+k,wide*.65,false));
    x=nx; z=nz; far+=step; a+=(rolled(seed,k+20)-.5)*1.15;
  }
  return out;
}
const stain=(c,x,z,size,seed,y=.043)=>repeat(5,i=>["disc",...lying(c,size*(.55+.5*rolled(seed,i)),size*(.4+.4*rolled(seed,i+7)),x+(rolled(seed,i+3)-.5)*size*.5,y+i*.0004,z+(rolled(seed,i+5)-.5)*size*.5,rolled(seed,i+1)*180).slice(1)]);
// Paint that has come off in places.
const paintChips=(x,z,w,d,seed)=>{ const along=w>d, n=Math.round((along?w:d)/.3), out=[]; for (let i=0;i<n;i++) { if (rolled(seed,i)<.2) continue; const t=(i+.5)/n-.5, k=.94+.06*rolled(seed,i+30); out.push(lying(rolled(seed,i+60)>.5?0x97907a:0x8a8470,along?w/n*k:w*k,along?d*k:d/n*k,x+(along?t*w:0),.0435,z+(along?0:t*d))); } return out; };
const drain=(x,z)=>[lying(0x2a2b29,.7,.4,x,.045,z,0,"metal"),...repeat(5,i=>steel(0x4b504d,.05,.03,.4,x-.26+i*.13,.045,z))];
const manhole=(x,z)=>[["tube",0x4b4f4c,[.78,.03,.78],[x,.04,z],[0,0,0],"metal"],...repeat(3,i=>steel(0x393c3a,.5-.12*(i%2),.03,.05,x,.047,z-.16+i*.16))];
const pave=(s,seed)=>[cement(0x6d6b63,8.02,.2,.24,0,.05,s*3.82),...repeat(4,i=>{ const bad=rolled(seed,i+s*9)>.78; return cement([0x75736a,0x6d6b63,0x7b786f,0x716d63][Math.floor(rolled(seed,i+2)*4)],1.96,.15,1.7,i*2-3,.045-(bad?.035:0),s*4.82,bad?2.4:0,bad?1.6:0,wobble(i+s+seed,.5)); }),
  ...repeat(2,i=>{ const k=Math.floor(rolled(seed,i+70+s)*4); return crackLine(k*2-3.8,s*(4.1+.3*i),s>0?1.2:.6,1.5,seed*7+i,.03,false).map(([a,c,w,[x,,z],r,m])=>[a,0x3c3a35,w,[x,.124,z],r,m]); }).flat()];
function streetTile(seed) {
  return [["box",0x4e4e4a,[8.02,.07,7.4],[0,0,0],[0,0,0],"concrete","flat"],...repeat(2,i=>paintChips(i*4-2,0,1.8,.13,seed+i)).flat(),...sides.flatMap(s=>[...pave(s,seed),...paintChips(0,s*3.45,7.9,.09,seed+s*3+9)]),
    ...sides.map(s=>lying(0x595852,8.02,.7,0,.0365,s*1.15)),...stain(0x434340,seed%3*2-2.4,1.7,1.5,seed),...stain(0x3b3a36,1.9-seed%2,-1.9,.8,seed+4),...(seed%3===0?repeat(1,()=>lying(0x3d3e3b,2.3,1.5,1.8,.041,.9,3)):[]),
    ...crackLine(-3.8,-2.6+seed%3,1.3,6.5,seed+11),...crackLine(1.4,-3.5,.15,3.6,seed+17),...(seed%2?crackLine(-1.6,3.4,2.8,2.6,seed+23):manhole(-1.9,-1.1)),...(seed%3===1?drain(2.6,3.4):[]),
    ...repeat(9,i=>lying([0x6d5433,0x7a5a34,0x5f5a3a,0x86683a][i%4],.12+.07*(i%3),.09,(rolled(seed,i+80)-.5)*7.8,.046,(i%2?1:-1)*(3.25+.35*rolled(seed,i+90)),i*47,"cloth"))];
}
const zebra=(a,b)=>repeat(6,i=>paintChips(a?a*4.7:i-2.5,b?b*4.7:i-2.5,a?1.5:.45,b?1.5:.45,i*3+a*5+b*7+60)).flat();
Object.assign(MODELS,{
  street:streetTile(3), streetB:streetTile(4), streetC:streetTile(8),
  junction:[["box",0x4e4e4a,[11.8,.07,11.8],[0,0,0],[0,0,0],"concrete","flat"],...sides.flatMap(a=>sides.map(b=>cement(0x716f66,1.9,.2,1.9,a*4.95,.05,b*4.95))),...sides.flatMap(s=>[...zebra(s,0),...zebra(0,s)]),
    ...stain(0x434340,1.2,-1.4,2.2,5),...stain(0x33322f,-2,1.6,1.1,6),lying(0x3d3e3b,2.8,2,-1.8,.041,-1.6,8),...crackLine(-5.2,-1.5,1.4,8.5,31),...crackLine(1,-5.4,.1,6,37),...crackLine(2.8,4.8,2.7,4.2,41),...manhole(1.7,1.9)],
});

// ---------- Cars ----------

const bodyBox=(c,w,h,d,x,y,z)=>part(skin([[z-d/2,.94],[z-d/2+.08,1],[z+d/2-.08,1],[z+d/2,.94]].map(([at,k])=>softBox(w*k,h*k,.09).map(([a,b])=>[a+x,b+y,at])),{sharp:30,fine:1,grain:2,paint:rusty(c,.34)}),0xffffff,"metal");
const wheels=(x,z0,z1)=>[z0,z1].flatMap((z,i)=>sides.flatMap(s=>wheel(s*x,z,i&&s>0?1:0)));
const vanParts=(c,cab=c)=>[bodyBox(c,.98,1.0,3.3,0,1.45,-.85),part(skin([[.72,.96,.98,1.42],[1.1,.95,.93,1.38],[1.75,.92,.55,1.05],[2.35,.88,.42,.95],[2.5,.8,.34,.92]].map(([z,w,h,y])=>softBox(w,h,.1).map(([a,b])=>[a,b+y,z])),{sharp:30,fine:1,grain:2,paint:p=>p.y>1.52&&p.z>1.05&&p.z<1.8?shade(0x222c2c):rusty(cab,.34)(p,{x:0,y:1,z:0})}),0xffffff,"metal"),
  ...sides.flatMap(s=>[plainBox(0x222c2c,.03,.5,.7,s*.955,1.78,1.0),steel(0x59605f,.05,.05,2.9,s*.99,1.0,-.85),plainBox(0xb9b090,.24,.13,.05,s*.62,.98,2.5),plainBox(0x6f1f1a,.1,.3,.04,s*.86,1.1,-2.52),plainBox(0x2b3336,.72,1.3,.03,s*.4,1.5,-2.52)]),steel(0x59605f,1.85,.16,.14,0,.55,2.5),steel(0x59605f,1.85,.14,.14,0,.55,-2.54),...wheels(.84,-1.7,1.55)];
Object.assign(MODELS,{
  carB:carParts(0x8a8a80,{rust:.35}), carC:carParts(0x6a2f28,{rust:.5}),
  policeCar:[...carParts(0x2c3338,{rust:.25}),...sides.map(s=>plainBox(0xa9aba2,.02,.34,1.4,s*.872,.88,-.3)),steel(0x3a3f40,1.05,.07,.26,0,1.43,-.25),plainBox(0x7a2520,.42,.12,.22,-.28,1.51,-.25),plainBox(0x27466f,.42,.12,.22,.28,1.51,-.25)],
  ambulance:[...vanParts(0xa9aaa0),...sides.flatMap(s=>[plainBox(0xa35a2c,.02,.17,3.2,s*.992,1.24,-.85),plainBox(0x2f6a4a,.02,.62,.18,s*.994,1.82,-1.1),plainBox(0x2f6a4a,.02,.18,.62,s*.994,1.82,-1.1)]),plainBox(0x27466f,.4,.15,.24,-.55,2.5,.55),plainBox(0x27466f,.4,.15,.24,.55,2.5,.55),steel(0xa9aaa0,.05,1.3,.75,.95,1.5,-2.85,0,-22)],
  van:vanParts(0x6f6a50,0x5c5a48),
});

// ---------- Along the sidewalk ----------

const bagOf=(c,x,z,s,i)=>["ball",c,[.62*s,.52*s,.56*s],[x,.24*s,z],[i*13,i*47,i*9],"cloth"];
Object.assign(MODELS,{
  dumpster:[bodyBox(0x3f5648,.98,.52,1.15,0,.66,0),...[-.5,.5].map((x,i)=>plainBox(0x23282a,.96,.05,1.16,x,1.24+(i?.2:0),i?-.12:.02,i?-34:-3)),...sides.map(s=>steel(0x33443a,.08,.14,.7,s*1.02,.85,0)),...sides.flatMap(a=>sides.map(b=>["tube",0x1e1d1b,[.2,.09,.2],[a*.78,.1,b*.42],[0,0,90],"plain"])),bagOf(0x24272a,.45,.05,.9,2),bagOf(0x34363a,.75,-.05,.8,5)].map((p,i,all)=>i>=all.length-2?[p[0],p[1],p[2],[p[3][0],1.12,p[3][2]],p[4],p[5]]:p),
  binBags:[bagOf(0x24272a,0,0,1.1,1),bagOf(0x2d3032,.5,.2,.9,3),bagOf(0x3d3a34,-.35,.42,.8,6),bagOf(0x24272a,.2,-.45,.85,8),canvas(0x8a7a58,.4,.3,.3,-.7,.15,-.2,0,24),...repeat(6,i=>lying([0x9a9684,0x7a6a4e,0x6a7a78][i%3],.18,.13,wobble(i,1.1),.04+.002*i,wobble(i+5,.9),i*50,"cloth"))],
  pallets:[...repeat(4,j=>[...repeat(5,i=>timber([0x7d6b57,0x8a7a62,0x6d5a48][(i+j)%3],.17,.03,1.1,i*.24-.48+wobble(j,.03),.14+j*.15,wobble(j+2,.04))),...[-.45,0,.45].map(z=>timber(0x5b4734,1.12,.09,.09,wobble(j,.03),.07+j*.15,z))]).flat()],
  tyres:[...repeat(3,i=>["tube",0x201f1d,[.72,.22,.72],[wobble(i,.05),.12+i*.22,wobble(i+3,.05)],[0,i*30,0],"plain"]),["tube",0x201f1d,[.72,.22,.72],[.62,.34,.1],[0,0,72],"plain"],["tube",0x0e0e0d,[.38,.02,.38],[wobble(2,.05),.68,wobble(5,.05)],[0,0,0],"plain"]],
  cart:cartParts(), cartDown:cartParts().map(([a,c,s,[x,y,z],[rx,ry,rz]=[0,0,0],m])=>[a,c,s,[y-.45,.3-x,z],[rx,ry,rz-90],m]),
  newsBox:[steel(0x7a3a2c,.5,.75,.45,0,.72,0),plainBox(0x23282a,.38,.34,.02,0,.82,.23),steel(0x4c5355,.1,.36,.1,0,.18,0),steel(0x4c5355,.42,.04,.36,0,.02,0),canvas(0xa9a591,.3,.2,.01,0,.8,.245)],
  mailBin:[bodyBox(0x2f4660,.3,.5,.6,0,.82,0),["tube",0x2f4660,[.6,.6,.6],[0,1.28,0],[0,0,90],"metal"],...sides.flatMap(a=>sides.map(b=>steel(0x26323c,.06,.34,.06,a*.24,.17,b*.22))),plainBox(0x1b2229,.36,.06,.02,0,1.3,.3)],
  trafficLight:[pipe(0x3f4748,.16,5,0,2.5,0),["tube",0x3f4748,[.4,.4,.4],[0,.2,0],[0,0,0],"metal"],pipe(0x3f4748,.1,4.2,0,4.85,2.0,90),...[3.9,2.4].flatMap(z=>[steel(0x33393a,.36,1.05,.26,0,4.3,z,0,0,z>3?7:0),...repeat(3,i=>["tube",[0x5a201a,0x6a5320,0x1f4a30][i],[.22,.06,.22],[-.19,4.62-i*.32,z],[0,0,90],"plain"])])],
  stopSign:[pipe(0x6a706e,.07,2.6,0,1.3,0,3,0,2),["tube",0x8a2f24,[.8,.04,.8],[.03,2.45,.06],[93,0,0],"metal"],["tube",0xa9a591,[.7,.045,.7],[.03,2.45,.063],[93,0,0],"metal"],["tube",0x8a2f24,[.64,.05,.64],[.03,2.45,.066],[93,0,0],"metal"],plainBox(0xa9a591,.42,.13,.01,.03,2.45,.1,3)],
  planter:[cement(0x7b786f,1.8,.45,.62,0,.24,0),cement(0x6d6b63,1.86,.08,.68,0,.47,0),plainBox(0x3d3024,1.62,.04,.46,0,.5,0),...repeat(12,i=>["cone",[0x5a6340,0x7a744c,0x6a5b3a][i%3],[.16,.5+.3*rolled(i,3),.16],[i*.14-.78,.7,wobble(i,.14)],[wobble(i,20),0,wobble(i+4,22)],"cloth"])],
  cones:[[0,0,0],[1.1,.3,0],[2.0,-.4,84]].flatMap(([x,z,lie])=>lie?[["cone",0xa8552e,[.36,.62,.36],[x,.19,z],[0,30,lie],"plain"],plainBox(0x9a4d2a,.05,.4,.4,x+.3,.2,z,0,30)]:[["cone",0xa8552e,[.36,.62,.36],[x,.34,z],[0,0,0],"plain"],["tube",0xb9b4a2,[.24,.1,.24],[x,.34,z],[0,0,0],"plain"],plainBox(0x9a4d2a,.42,.05,.42,x,.04,z)]),
  luggage:[canvas(0x5a3f33,.7,.5,.24,0,.26,0,0,14),steel(0x9a8a5a,.1,.05,.02,0,.42,.14,0,14),canvas(0x3f5058,.52,.36,.2,.65,.1,.35,88,40),canvas(0x6f6a50,.6,.02,.4,.5,.05,-.35,0,30),canvas(0x7a4438,.36,.03,.3,.1,.06,.55,0,70),canvas(0x9a9684,.3,.03,.4,-.5,.06,.35,0,110),["ball",0x8a6a48,[.18,.2,.16],[-.4,.12,-.3],[0,0,60],"cloth"],["ball",0x8a6a48,[.14,.14,.14],[-.26,.1,-.36],[0,0,0],"cloth"]],
  streetPapers:repeat(14,i=>lying([0xa9a591,0x9a9684,0x8a8a80,0x7f8a8c][i%4],.2+.05*(i%2),.28,wobble(i,1.7),.05+.0015*i,wobble(i+6,1.3),i*53,"cloth")),
  mailbox:[timber(0x6d5a48,.1,1.05,.1,0,.52,0),steel(0x59605f,.24,.2,.46,0,1.14,.06),["tube",0x59605f,[.24,.46,.24],[0,1.24,.06],[90,0,0],"metal"],plainBox(0x8a2f24,.02,.2,.05,.14,1.3,-.02)],
});
function cartParts() {
  const c=0x7d8684, wire=(w,h,d,x,y,z,rx=0,ry=0,rz=0)=>steel(c,w,h,d,x,y,z,rx,ry,rz);
  return [...repeat(5,i=>[...sides.map(s=>wire(.02,.02,.86-.0*i,s*(.24+.012*i),.52+i*.09,.02)),wire(.5,.02,.02,0,.52+i*.09,.45),wire(.48,.02,.02,0,.52+i*.09,-.4)]).flat(),...repeat(7,i=>[...sides.map(s=>wire(.015,.38,.015,s*.265,.7,i*.14-.4))]).flat(),...repeat(4,i=>wire(.015,.02,.86,i*.13-.2,.51,.02)),
    ...sides.flatMap(s=>[wire(.03,.03,.95,s*.23,.2,.02),wire(.03,.36,.03,s*.23,.36,-.38,14),pipe(0x7a3a2c,.035,.02,s*.27,.98,-.5)]),pipe(0x7a3a2c,.04,.56,0,.98,-.52,0,0,90,"plain"),...sides.flatMap(a=>sides.map(b=>["tube",0x23282a,[.13,.05,.13],[a*.22,.07,b*.38],[0,0,90],"plain"]))];
}

// ---------- Gardens, the farm and the churchyard ----------

const PICKET=0x9a9684;
const pickets=(lean=0)=>[...repeat(9,i=>timber([PICKET,0x8a8674,0xa39f8c][i%3],.13,i%7===4?.55:.92,.03,i*.22-.88,i%7===4?.28:.46,0,lean,0,wobble(i,3))),...[.25,.68].map(y=>timber(0x8a8674,2.02,.07,.04,0,y,-.03,lean)),timber(0x7f7b6a,.1,1.05,.1,-1,.5,-.04,lean)];
const stoneOf=(c,w,h,top)=>[cement(c,w,h,.16,0,h/2,0,0,0,0),top?["tube",c,[w,.16,w],[0,h,0],[90,0,0],"concrete"]:null].filter(Boolean);
const mound=[["ball",0x4f4030,[.8,.24,1.7],[0,.02,1.0],[0,0,0],"plain"],...repeat(5,i=>["rockS",0x6d6b62,[.14,.1,.13],[wobble(i,.4),.05,.4+i*.3],[0,i*50,0],"stone"])];
Object.assign(MODELS,{
  picket:pickets(), picketDown:pickets().map(([a,c,s,[x,y,z],r,m])=>[a,c,s,[x,.06+.02*(Math.abs(x)%2),y-.2],[(r?.[0]||0)-86,r?.[1]||0,r?.[2]||0],m]),
  stump:[["tube",0x5f4c3a,[.62,.42,.62],[0,.18,0],[3,0,4],"wood"],["tube",0x9a7f5c,[.52,.02,.52],[.0,.395,0],[3,0,4],"wood"],...repeat(5,i=>["cone",0x57452f,[.24,.6,.24],[Math.sin(i*1.26)*.34,.06,Math.cos(i*1.26)*.34],[Math.cos(i*1.26)*72,0,-Math.sin(i*1.26)*72],"wood"]),...repeat(5,i=>["ball",[0x5b6040,0x4f5638][i%2],[.22,.1,.18],[Math.sin(i*1.9)*.27,.3-.05*i,Math.cos(i*1.9)*.27],[0,i*50,0],"cloth"])],
  pathStone:[cement(0x75736a,1.1,.1,.62,0,.01,0,0,4),cement(0x6d6b63,1.0,.1,.5,.1,.01,.72,0,-6)],
  swing:[...sides.flatMap(s=>sides.map(b=>pipe(0x7a3a2c,.08,2.5,s*1.35,1.15,b*.42,b*-19))),pipe(0x7a3a2c,.08,2.8,0,2.3,0,0,0,90),...[-.6].flatMap(x=>[...sides.map(s=>pipe(0x59605f,.02,1.75,x+s*.2,1.42,0)),timber(0x6d5a48,.5,.05,.2,x,.55,0)]),pipe(0x59605f,.02,1.75,.45,1.42,0),pipe(0x59605f,.02,1.2,.86,1.7,.05,4),timber(0x6d5a48,.5,.05,.2,.6,.24,.1,0,20,40)],
  bike:bikeParts(), bikeDown:bikeParts().map(([a,c,s,[x,y,z],[rx,ry,rz]=[0,0,0],m])=>[a,c,s,[y-.4,.1-x,z],[rx,ry,rz-88],m]),
  laundry:[...sides.flatMap(s=>[pipe(0x59605f,.07,2.1,s*2,1.05,0),pipe(0x59605f,.05,.9,s*2,2.0,0,90)]),...[-.35,.35].map(z=>pipe(0x9a9684,.012,4,0,1.98,z,0,0,90)),canvas(0xa39f8c,.9,1.1,.015,-1.1,1.42,-.35,2),canvas(0x5f6f78,.55,.65,.015,.1,1.65,-.35,-2),canvas(0x7a4a3c,.5,.62,.015,1.0,1.67,.35,3),canvas(0x8a8674,.4,.95,.015,-.2,1.5,.35)],
  gardenBed:[...sides.flatMap(s=>[timber(0x6d5a48,2.6,.24,.07,0,.12,s*.6),timber(0x6d5a48,.07,.24,1.2,s*1.28,.12,0)]),plainBox(0x3d3024,2.5,.2,1.14,0,.1,0),...repeat(14,i=>["cone",[0x5a6340,0x6f6a44,0x4f5a3a][i%3],[.2,.32+.3*rolled(i,8),.2],[(i%7)*.34-1.02,.36,i<7?-.28:.28],[wobble(i,18),0,wobble(i+3,18)],"cloth"]),...repeat(3,i=>pipe(0x8a7a62,.03,1.1,i*.8-.8,.7,0,wobble(i,6),0,wobble(i+2,8),"wood"))],
  grill:[["ball",0x23282a,[.62,.5,.62],[0,.82,0],[0,0,0],"metal"],...repeat(3,i=>pipe(0x4b504d,.03,.8,Math.sin(i*2.09)*.2,.38,Math.cos(i*2.09)*.2,Math.cos(i*2.09)*-12,0,Math.sin(i*2.09)*12)),timber(0x6d5a48,.2,.03,.03,0,1.1,.1)],
  picnic:[...repeat(4,i=>timber([0x7d6b57,0x6d5a48][i%2],1.9,.05,.19,0,.76,i*.21-.31)),...sides.flatMap(s=>[timber(0x7d6b57,1.9,.05,.26,0,.45,s*.74),...sides.map(b=>timber(0x5b4734,.08,.95,.08,s*.7,.38,b*.42,b*-28)),timber(0x5b4734,.08,.08,1.6,s*.7,.4,0)])],
  shedOld:[...repeat(9,i=>timber([0x5f5a4c,0x6b6555,0x555145][i%3],.3,2+.0*i,.06,i*.3-1.2,1,-1)),...sides.flatMap(s=>repeat(7,i=>timber([0x5f5a4c,0x6b6555,0x555145][(i+1)%3],.06,1.95,.3,s*1.32,.98,i*.3-.9))),...sides.map(s=>timber(0x5f5a4c,.7,1.95,.06,s*.95,.98,1)),timber(0x6d4a38,.9,1.75,.05,.3,.88,1.3,0,-38),...sides.map(s=>tin([0x6b706b,0x7a5b46][s>0?1:0],1.6,.05,2.4,s*.73,2.2,0,0,0,-s*18)),plainBox(0x14110e,1.15,1.8,.02,0,.9,.98)],
  woodpile:[...repeat(18,i=>{ const row=i<7?0:i<13?1:2, k=row===0?i:row===1?i-7+.5:i-13+1; return ["tube",[0x6f5843,0x7a6249,0x5f4c3a][i%3],[.32,.9,.32],[k*.34-1.05,.17+row*.28,wobble(i,.05)],[90,0,0],"wood"]; }),...repeat(18,i=>{ const row=i<7?0:i<13?1:2, k=row===0?i:row===1?i-7+.5:i-13+1; return ["tube",0x9a7f5c,[.24,.92,.24],[k*.34-1.05,.17+row*.28,wobble(i,.05)],[90,0,0],"wood"]; }),canvas(0x4f5a4e,1.5,.03,1.1,-.1,1.0,0,3,0,-5)],
  grave:[...stoneOf(0x7b7a72,.62,.7,true),cement(0x6d6b63,.9,.14,.36,0,.05,0),...mound], graveOld:[cement(0x75746b,.6,.95,.15,0,.42,0,7,0,9),cement(0x65635b,.86,.14,.34,0,.05,0),...mound],
  graveCross:[cement(0x7f7d74,.16,1.15,.14,0,.6,0,0,0,-3),cement(0x7f7d74,.66,.15,.13,.02,.84,0,0,0,-3),cement(0x6d6b63,.6,.2,.36,0,.08,0),...mound],
  cartOld:[...repeat(5,i=>timber([0x7d6b57,0x6d5a48][i%2],2,.05,.22,0,.72,i*.23-.46,0,0,-9)),...sides.map(s=>timber(0x6d5a48,2,.3,.05,0,.88,s*.58,0,0,-9)),...sides.map(s=>part(sweep(circle(16,.5).map(([a,b])=>[a,b+.5,s*.74]).concat([[0,1,s*.74]]),()=>circle(5,.05),{steps:20,sharp:80}),0x5b4734,"wood")),...sides.flatMap(s=>repeat(4,i=>timber(0x5b4734,.04,.96,.04,0,.5,s*.74,0,0,i*45))),...sides.map(s=>timber(0x5b4734,1.7,.07,.07,1.6,.42,s*.3,0,0,-14))],
  barrels:[...[[-.3,0],[.36,.12],[.02,-.52]].flatMap(([x,z],i)=>[["tube",[0x4f6058,0x7a4a34,0x4f6058][i],[.58,.88,.58],[x,.45,z],[0,i*30,0],"metal"],...[.18,.72].map(y=>["tube",0x3f4a45,[.61,.05,.61],[x,y,z],[0,0,0],"metal"])])],
  pumpkins:[...repeat(5,i=>[["ball",[0x9a5f2a,0xa86b30,0x8a5528][i%3],[.42+.1*(i%2),.32,.42+.1*(i%2)],[wobble(i,1),.14,wobble(i+4,.9)],[0,i*60,0],"cloth"],pipe(0x5a5a38,.05,.14,wobble(i,1),.34,wobble(i+4,.9),15,0,10,"wood")]).flat(),...repeat(8,i=>lying([0x4f5a3a,0x6a6a44][i%2],.34,.26,wobble(i+2,1.2),.07,wobble(i+7,1.1),i*44,"cloth"))],
  ploughOld:[steel(0x6f4026,2.0,.1,.1,0,.6,0,0,0,-8),...repeat(3,i=>steel(0x7a5238,.5,.4,.06,i*.6-.7,.26,.1*i-.1,0,38,20)),...sides.map(s=>pipe(0x6f4026,.05,1.1,-1.3,.9,s*.2,0,s*10,58)),["tube",0x59463a,[.6,.08,.6],[.9,.32,.3],[90,0,0],"metal"]],
});
function bikeParts() {
  const c=0x3f5a66, tyre=z=>part(sweep(circle(16,.33).map(([a,b])=>[0,a+.34,b+z]).concat([[0,.34,.33+z]]),()=>circle(5,.022),{steps:18,side:[1,0,0],sharp:80}),0x23211f,"plain");
  return [tyre(.55),tyre(-.55),...repeat(4,i=>steel(0x8d9294,.008,.62,.008,0,.34,.55,i*45)),...repeat(4,i=>steel(0x8d9294,.008,.62,.008,0,.34,-.55,i*45)),part(cord([[0,.34,.55],[0,.85,.42]],.035,3),c,"metal"),part(cord([[0,.8,.42],[0,.76,-.12]],.035,3),c,"metal"),part(cord([[0,.75,.42],[0,.32,0]],.035,3),c,"metal"),part(cord([[0,.86,-.15],[0,.32,0]],.035,3),c,"metal"),part(cord([[0,.34,-.55],[0,.76,-.12]],.025,3),c,"metal"),part(cord([[0,.34,-.55],[0,.32,0]],.025,3),c,"metal"),canvas(0x2b2723,.13,.06,.25,0,.9,-.17),pipe(0x59605f,.025,.5,0,.92,.4,0,0,90)];
}
// Living things for the gardens.
Object.assign(FLORA,{
  sapling:()=>growFir(57,{tall:1.9,wide:.62,tiers:7,arms:6,color:0x61704b}),
  // Long arching canes in all directions, with leaves all along them
  bramble:()=>{ const p=new Plant(63), r=p.random, greens=[tint(0x565d3a),tint(0x676440)], wood=tint(0x7a5f4c); for (let k=0;k<11;k++) { const a=k*2.4+r()*.6, out=V(Math.cos(a),0,Math.sin(a)), l=.6+.6*r(), mid=out.clone().multiplyScalar(l*.5).add(V(0,.38+.34*r(),0)), tip=out.clone().multiplyScalar(l).add(V(0,.06+.12*r(),0)); p.tube(V(0,0,0),mid,.018,.013,wood,3); p.tube(mid,tip,.013,.006,wood,3); for (const t of [.35,.75,1.15,1.6]) { const at=t<1?mid.clone().multiplyScalar(t):mid.clone().lerp(tip,t-1); p.tuft(at.add(V((r()-.5)*.12,.03,(r()-.5)*.12)),.17+.09*r(),greens[k%2],k%3?LEAF.sprig:LEAF.small,2,false); } } return p.geometry(); },
  heath:()=>{ const p=new Plant(67), r=p.random; for (let k=0;k<9;k++) { const a=k*2.4, d=.08+.32*Math.sqrt(k/9), at=V(Math.cos(a)*d,.26+.12*r(),Math.sin(a)*d); p.tube(V(at.x*.7,0,at.z*.7),at,.008,.006,tint(0x6a7048),3); p.tuft(at,.075,tint([0xa39f8c,0x94874f,0x8a7690][k%3]),LEAF.small,2,false); } return p.geometry(); },
  streetTree:()=>growBroad(83,{tall:4.9,wide:1.3,color:0x5d6b47,second:0x6a7049,balls:13,ball:.86,cards:9,stout:.62}),
  fruitTree:()=>growBroad(97,{tall:3.6,wide:1.45,color:0x5f6a42,second:0x6c7049,balls:12,ball:.84,cards:9,stout:.65}),
  kerbWeed:()=>growRing(19,{cell:LEAF.weed,count:4,long:.8,wide:.26,rise:.9,color:0x767455,bend:.15}),
  kerbGrass:()=>growRing(21,{cell:LEAF.reeds,count:5,long:.55,wide:.3,rise:.8,color:0x6a7048,bend:.3}),
});
Object.assign(PROP_SHADOW,{carB:[1.1,2.3],carC:[1.1,2.3],policeCar:[1.1,2.3],van:[1.2,2.8],ambulance:[1.2,2.8],dumpster:[1.1,.7],shedOld:[1.5,1.2],woodpile:[1.3,.6],picnic:[1.1,.9],barrels:[.7,.6],planter:[1,.4],pallets:[.65,.65]});
