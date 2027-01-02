// How a bunker looks: walls, floors, doors, machines and light, and what stands above it on the land.

const CONCRETE=0x7d7f7a, HAZARD=0xc8952f, COLD=0xbfe4e6;
const hazard=(w,h,x,y,z,n=5,d=.03)=>repeat(n,i=>plainBox(i%2?0x1c1c1a:HAZARD,w/n,h,d,x-w/2+w*(i+.5)/n,y,z));
Object.assign(MODELS,{
  // Each part of a bunker has its own paint along the wall: green for the corridors, blue for the laboratory, red around the big hall.
  ...Object.fromEntries([["",0x5d7a66],["Lab",0x53788a],["Hall",0x84493a],["Live",0x8f7a4c]].flatMap(([part,band])=>[
    ["uWall"+part,[cement(CONCRETE,2.0,3.1,2.0,0,1.55,0),cement(band,2.02,.95,2.02,0,.48,0),plainBox(0xa8a48f,2.03,.07,2.03,0,.98,0),cement(0x2b2f2f,2.0,.06,2.0,0,3.12,0),plainBox(0x2a2e2e,2.04,.12,2.04,0,.06,0)]],
    ["uWallLow"+part,[cement(CONCRETE,2.0,.62,2.0,0,.31,0),cement(band,2.02,.5,2.02,0,.27,0),cement(0x2b2f2f,1.98,.05,1.98,0,.64,0),plainBox(0x2a2e2e,2.04,.12,2.04,0,.06,0)]]])),
  uFloor:[cement(0x5f625e,1.98,.12,1.98,0,-.06,0),plainBox(0x34383a,2,.1,2,0,-.075,0)],
  uFloorB:[cement(0x676a65,1.98,.12,1.98,0,-.06,0),plainBox(0x34383a,2,.1,2,0,-.075,0),...repeat(5,i=>plainBox(0x45463f,.03+.02*(i%2),.012,.5+.3*(i%3),wobble(i,.8),.004,wobble(i+4,.6),0,i*41))],
  uFloorLab:[...sides.flatMap(a=>sides.map(b=>cement((a*b>0)?0x8d9591:0x838b88,.97,.12,.97,a*.495,-.06,b*.495))),plainBox(0x34383a,2,.1,2,0,-.075,0)],
  uGrate:[plainBox(0x14181a,2,.1,2,0,-.1,0),...repeat(9,i=>steel(0x596064,.07,.07,1.96,i*.24-.96,-.02,0)),...repeat(3,i=>steel(0x596064,1.96,.05,.07,0,-.03,i*.9-.9)),steel(0x6a706e,1.98,.06,.09,0,-.01,.95),steel(0x6a706e,1.98,.06,.09,0,-.01,-.95)],
  uHazard:[cement(0x5f625e,1.98,.12,1.98,0,-.06,0),...repeat(7,i=>plainBox(i%2?0x24241f:HAZARD,.3,.012,.5,i*.29-.87,.004,0,0,28))],
  uFrame:[steel(0x4a5154,.22,2.7,1.5,-1.0,1.35,0),steel(0x4a5154,.22,2.7,1.5,1.0,1.35,0),steel(0x4a5154,2.2,.32,1.2,0,2.75,0),...hazard(1.8,.16,0,2.75,.62,9),...sides.map(s=>steel(0x767d78,.1,2.5,.12,s*.86,1.3,.7))],
  uLeaf:[steel(0x687076,.98,2.5,.34,0,1.27,0),steel(0x565e63,.86,.9,.4,0,.62,0),steel(0x565e63,.86,.9,.4,0,1.9,0),...hazard(.94,.2,0,1.27,.19,5),...hazard(.94,.2,0,1.27,-.19,5),...repeat(4,i=>["tube",0x9aa09c,[.08,.44,.08],[(i%2?1:-1)*.36,i<2?.3:2.24,0],[90,0,0],"metal"])],
  uPillar:[cement(0x85867f,1.3,3.1,1.3,0,1.55,0),plainBox(0x4c5a55,1.33,.8,1.33,0,.42,0),...sides.flatMap(a=>sides.map(b=>steel(0x59605f,.12,3.0,.12,a*.66,1.5,b*.66))),...hazard(1.3,.22,0,1.05,.67,6),...hazard(1.3,.22,0,1.05,-.67,6),plainBox(0x1a1d1e,1.36,.06,1.36,0,3.12,0)],
  uPillarCracked:[cement(0x85867f,1.3,1.1,1.3,0,.55,0),cement(0x7b7c75,1.15,1.0,1.2,.07,1.55,.03,2,6,2),cement(0x85867f,1.28,1.05,1.26,0,2.55,0),...sides.flatMap(a=>sides.map(b=>steel(0x6b4a34,.09,3.0,.09,a*.6+wobble(a+b*2,.06),1.5,b*.6,a*2,0,b*3))),...repeat(9,i=>["rockS",[0x807d74,0x6f6d66][i%2],[.34,.24,.3],[wobble(i,1.1),.1,wobble(i+5,1.1)],[0,i*50,0],"stone"]),...repeat(6,i=>plainBox(0x201f1c,.04,.5+.2*(i%2),.03,wobble(i,.5),1.0+i*.25,.655,0,0,wobble(i,50)))],
  uPillarGone:[cement(0x7b7c75,1.3,.5,1.3,0,.25,0,0,8),...sides.flatMap(a=>sides.map(b=>pipe(0x6b4a34,.05,1.0+.3*a,a*.5,.9,b*.5,wobble(a*3+b,24),0,a*18))),...repeat(14,i=>["rockS",[0x807d74,0x6f6d66,0x8f8c84][i%3],[.5+.2*(i%3),.34,.44],[wobble(i,1.7),.14,wobble(i+7,1.7)],[0,i*47,0],"stone"])],
  uPipes:[...[.0,.24,.5].map((x,i)=>pipe([0x7a4438,0x5f6e6a,0x8a7a4a][i],.12+.04*(i%2),2.0,0,2.35+x,1.1+.03*i,0,0,90)),...[-.7,.7].map(x=>steel(0x3a3f40,.08,.85,.16,x,2.55,1.06)),["tube",0xa0302a,[.34,.05,.34],[.3,2.45,1.24],[90,0,0],"metal"]],
  uPanel:[steel(0x59605f,.8,1.0,.16,0,1.55,1.08),steel(0x4c5355,.7,.9,.03,0,1.55,1.17),...repeat(3,i=>plainBox([0xc9a24a,0x7fa396,0xa0302a][i],.09,.09,.03,i*.2-.2,1.85,1.2)),...repeat(4,i=>steel(0x23282a,.05,.2,.05,i*.16-.24,1.45,1.21)),pipe(0x3a3f40,.07,1.2,.2,2.6,1.08)],
  uVent:[steel(0x3a3f40,1.3,1.0,.14,0,1.5,1.05),plainBox(0x0c0e0f,1.12,.82,.05,0,1.5,1.11),...repeat(3,i=>steel(0x6a706e,1.2,.06,.05,0+wobble(i,.1),1.24+i*.26,1.16,0,0,wobble(i,14)))],
  uSign:[steel(0x2f3a36,1.5,.6,.05,0,2.0,1.04),plainBox(0xd9d2b0,.5,.34,.02,-.38,2.0,1.08),...repeat(3,i=>plainBox(0xd9d2b0,.55,.05,.02,.28,2.12-i*.12,1.08))],
  uLamp:[steel(0x3a3f40,.9,.16,.2,0,2.72,1.08),steel(0x23282a,.1,.1,.24,0,2.86,1.06)],
  uLampCold:[["box",0xcfeef0,[.78,.07,.08],[0,2.67,1.2]]], uLampRed:[["box",0xff4a28,[.3,.07,.08],[0,2.67,1.2]]],
  uStairs:[...repeat(7,i=>cement([0x7d7f7a,0x747671][i%2],1.96,.34,.34,0,.17+i*.33,-.75+i*.3)),...sides.map(s=>pipe(0xc8952f,.07,3.2,s*.92,1.75,.2,-42)),...repeat(3,i=>plainBox(0xd9d2b0,.12,.02,.5-.12*i,0,.01,-1.3-.2*i)),["box",0xd6ecd9,[1.3,.06,.06],[0,2.95,1.0]]],
  uGenerator:[steel(0x5a6a4e,1.7,1.0,1.1,0,.75,0),steel(0x3a3f40,1.9,.24,1.3,0,.14,0),...repeat(6,i=>steel(0x2b3336,.05,.7,.05,i*.17-.7,.78,.57)),["tube",0x4c5355,[.9,.5,.9],[.55,.8,.35],[90,0,0],"metal"],["tube",0x767d78,[.4,.56,.4],[.55,.8,.35],[90,0,0],"metal"],pipe(0x3a3f40,.16,1.3,-.6,1.8,-.3),pipe(0x3a3f40,.18,.4,-.6,2.4,-.2,60),steel(0x59605f,.5,.6,.2,-.45,1.5,.3),plainBox(0xd9d2b0,.16,.16,.02,-.52,1.6,.42),plainBox(0xa0302a,.1,.24,.12,-.3,1.5,.46,-30),...hazard(1.7,.14,0,.34,.57,9)],
  uDesk:[steel(0x7d8684,3.4,.08,.9,0,.86,0),steel(0x59605f,.8,.8,.8,-1.2,.42,0),steel(0x59605f,.8,.8,.8,1.2,.42,0),...[-1.1,0,1.1].flatMap((x,i)=>[steel(0x23282a,.8,.56,.1,x,1.35,-.2,-6,i*-9+9),steel(0x23282a,.1,.2,.1,x,.98,-.2)]),plainBox(0x2b3336,.7,.04,.24,0,.92,.2),canvas(0xd9d2c0,.34,.05,.44,-.75,.93,.15,0,14),canvas(0xc9b27a,.36,.03,.46,-.72,.9,.17,0,8),["tube",0x7a4438,[.12,.15,.12],[.7,.98,.2],[0,0,0],"plain"]],
  uScreens:[...[-1.1,0,1.1].map((x,i)=>["box",[0x4fb6a0,0x59d0e8,0x4fb6a0][i],[.7,.46,.02],[x,1.35,-.14],[-6,i*-9+9,0]])],
  uTank:[["tube",0x59605f,[1.7,.36,1.7],[0,.18,0],[0,0,0],"metal"],["tube",0x4c5355,[1.6,.3,1.6],[0,2.7,0],[0,0,0],"metal"],...repeat(6,i=>pipe(0x767d78,.07,2.3,Math.sin(i*1.047)*.74,1.45,Math.cos(i*1.047)*.74)),["tube",0x1d3a36,[1.2,2.2,1.2],[0,1.45,0],[0,0,0],"plain"],pipe(0x3a3f40,.14,.9,.3,3.1,0),pipe(0x7a4438,.1,.8,-.3,3.1,.1),...hazard(.9,.1,0,.18,.86,5)],
  uTankGlow:[["tube",0x3f9a84,[1.26,.05,1.26],[0,.42,0]],["tube",0x3f9a84,[1.26,.05,1.26],[0,2.5,0]],...repeat(5,i=>["ball",0x9ff0d8,[.06,.06,.06],[Math.sin(i*2.1)*.5,.8+i*.3,.62]])],
  uTankBroken:[["tube",0x59605f,[1.7,.36,1.7],[0,.18,0],[0,0,0],"metal"],...repeat(6,i=>pipe(0x767d78,.07,.5+.5*(i%3),Math.sin(i*1.047)*.74,.6+.24*(i%3),Math.cos(i*1.047)*.74,wobble(i,16),0,wobble(i+2,16))),["tube",0x4c5355,[1.6,.3,1.6],[1.0,.4,.8],[64,20,0],"metal"],...repeat(9,i=>plainBox(0x86a69e,.2,.02,.14,wobble(i,1.4),.02,wobble(i+4,1.4),wobble(i,20),i*40))],
  uGlass:[steel(0x59605f,.16,2.6,.16,0,1.3,-.95),steel(0x59605f,.16,2.6,.16,0,1.3,.95),steel(0x59605f,.2,.2,2.0,0,2.6,0),steel(0x59605f,.24,.3,2.0,0,.15,0),...repeat(5,i=>pipe(0x8fb4b8,.035,2.2,0,1.4,i*.36-.72)),steel(0x3a4a4e,.14,.5,.3,.12,1.2,.72)],
  uGlassLight:[["box",0x59d0e8,[.08,.05,1.7],[.1,2.46,0]],["box",0x59d0e8,[.05,.1,.12],[.21,1.3,.72]]],
  uBunk:[...sides.flatMap(a=>sides.map(b=>steel(0x4c5355,.08,1.9,.08,a*.82,.95,b*.72))),...[.45,1.45].flatMap((y,i)=>[steel(0x59605f,1.7,.08,1.5,0,y,0),canvas(0x6f7a5e,1.6,.18,1.4,0,y+.13,0),canvas(0xb7b29c,.36,.14,1.1,-.6,y+.27,0),canvas(0x4f5b46,.9,.08,1.44,.35,y+.24,0,0,i*4)])],
  uTable:[steel(0x7d8684,1.6,.07,1.2,0,.82,0),...sides.flatMap(a=>sides.map(b=>steel(0x4c5355,.07,.8,.07,a*.7,.4,b*.5))),["tube",0x7a4438,[.12,.15,.12],[.3,.93,.1],[0,0,0],"plain"],canvas(0xc9c2ae,.4,.03,.3,-.2,.87,.1,0,20),...repeat(3,i=>["tube",[0xb0743a,0x7a8a5a][i%2],[.16,.2,.16],[-.5+i*.2,.96,-.35],[0,0,0],"metal"])],
  uChain:[...repeat(9,i=>["tube",0x59605f,[.15,.05,.2],[.12*Math.sin(i),.05,i*.2-.8],[90*(i%2),i*8,90*(i%2)],"metal"])],
  uScratch:[...repeat(4,i=>plainBox(0x474a47,.035,.012,1.2-.25*(i%2),i*.15-.24,.006,.1*i,0,8+wobble(i,5)))],
  // What years without anybody leave behind: rubble, papers, rust that ran down, water that stands.
  uRubble:[...repeat(13,i=>["rockS",[0x6f6d66,0x5b5a54,0x807d74][i%3],[.16+.09*(i%3),.12+.05*(i%2),.17+.05*(i%4)],[wobble(i,.72),.05,wobble(i+7,.62)],[i*31,i*50,0],"stone"]),...repeat(3,i=>pipe(0x6b4a34,.022,.7,wobble(i,.4),.12,wobble(i+2,.3),80,i*66)),plainBox(0x4a4842,1.2,.02,1.0,0,.012,0,0,24)],
  uPapers:[...repeat(9,i=>canvas([0xa39a7c,0x958c72,0xafa88e][i%3],.2,.006,.28,Math.sin(i*2.4)*.3*Math.sqrt(i),.008+.002*i,Math.cos(i*2.4)*.28*Math.sqrt(i),0,i*i*37)),canvas(0x7a6a44,.3,.02,.24,.35,.02,-.3,0,33),["tube",0x7d8280,[.09,.2,.09],[-.5,.045,.4],[90,40,0],"metal"]],
  uMoss:[...repeat(9,i=>["ball",[0x2f3a26,0x38432b,0x263020][i%3],[.34+.1*(i%3),.05,.22+.06*(i%2)],[wobble(i,.8),.005,.72+.2*Math.abs(wobble(i+2,1))],[0,i*30,0],"cloth"])],
  uStreaks:[...repeat(7,i=>plainBox([0x5b5246,0x4f4a42,0x565650][i%3],.02+.03*(i%3),.5+.45*(i%3),.006,wobble(i,.82),2.95-(.25+.225*(i%3)),1.012,0,0,0)),...repeat(5,i=>plainBox(0x2a3022,.16+.1*(i%2),.1+.07*(i%3),.014,wobble(i+4,.8),1.04+.05*(i%3),1.013))],
  uCable:[part(cord([[-1,.03,-.6],[-.4,.04,-.1],[.1,.04,-.35],[.5,.04,.3],[1,.03,.2]],.035,12),0x23282a,"plain"),part(cord([[-1,.03,-.4],[-.3,.04,.2],[.2,.04,.0],[1,.03,.5]],.03,12),0x7a3226,"plain")],
  // ---------- Above the ground ----------
  hatch:[cement(0x85867f,6.2,.5,4.4,0,.2,0),cement(0x7d7f7a,5.2,2.9,.6,0,1.6,-1.5),
    ...sides.flatMap(s=>[cement(0x7d7f7a,.6,2.8,1.2,s*2.3,1.6,-1.0),cement(0x7d7f7a,.6,2.1,1.2,s*2.3,1.25,.1),cement(0x7d7f7a,.6,1.4,1.1,s*2.3,.9,1.2)]),cement(0x85867f,5.4,.3,2.4,0,3.1,-.7,7),
    steel(0x4a5154,3.6,2.4,.3,0,1.5,-1.1),steel(0x687076,1.6,2.2,.24,-.85,1.45,-.95),steel(0x687076,1.6,2.2,.24,.85,1.45,-.95),...hazard(3.4,.24,0,1.5,-.8,11),["tube",0x9aa09c,[.6,.1,.6],[.5,1.45,-.76],[90,0,0],"metal"],plainBox(0xd9d2b0,.24,.66,.02,-1.1,2.2,-.8),plainBox(0xd9d2b0,.1,.5,.02,-.7,2.2,-.8),...sides.map(s=>steel(0x3a3f40,.3,.24,.3,s*1.9,2.86,.5)),
    ...repeat(8,i=>["rockS",[0x807d74,0x6f6d66][i%2],[.5,.3,.44],[wobble(i,3.4),.12,(i%2?2.4:-2.6)+wobble(i+2,.4)],[0,i*50,0],"stone"])],
  watchTower:[...sides.flatMap(a=>sides.map(b=>timber(0x5b4a38,.22,6.2,.22,a*1.2,3.1,b*1.2,-b*3,0,a*3))),...[1.4,3.2].flatMap(y=>[timber(0x6d5a48,2.8,.12,.1,0,y,1.24,0,0,24),timber(0x6d5a48,.1,.12,2.8,1.24,y,0,24),timber(0x6d5a48,2.8,.12,.1,0,y,-1.24,0,0,-24),timber(0x6d5a48,.1,.12,2.8,-1.24,y,0,-24)]),...repeat(7,i=>timber([0x7d6b57,0x6d5a48][i%2],.42,.1,3.1,i*.44-1.32,5.2,0)),
    ...sides.flatMap(s=>[timber(0x6d5a48,.08,.8,3.0,s*1.5,5.7,0),timber(0x6d5a48,3.0,.8,.08,0,5.7,s*1.5)]),...sides.flatMap(a=>sides.map(b=>timber(0x5b4a38,.12,2.4,.12,a*1.4,6.4,b*1.4))),...repeat(4,i=>tin([0x59665a,0x6b5a45][i%2],.95,.05,3.8,i*.92-1.38,7.65+.06*(i%2),0,8,0,wobble(i,2))),...repeat(10,i=>timber(0x6d5a48,.6,.07,.09,1.9,.4+i*.5,1.5-.1*i)),...sides.map(s=>timber(0x5b4a38,.08,5.4,.08,1.9+s*.33,2.7,1.0,11)),steel(0x3a3f40,.5,.4,.4,.9,6.5,1.5,20)],
  armyTruck:[steel(0x3a3f40,1.5,.24,5.8,0,.75,0),steel(0x55603f,2.1,1.0,1.4,0,1.4,2.0),steel(0x55603f,2.1,.9,1.2,0,2.2,1.6),plainBox(0x1f2a2c,1.8,.6,.05,0,2.25,2.23,-8),steel(0x4b5538,1.7,.8,.9,0,1.3,3.0),...repeat(5,i=>steel(0x23282a,.12,.5,.04,i*.26-.52,1.3,3.47)),timber(0x6d5a48,2.2,.12,3.6,0,1.05,-1.2),...sides.map(s=>timber(0x5a6344,.08,.8,3.6,s*1.08,1.5,-1.2)),timber(0x5a6344,2.2,.8,.08,0,1.5,-3.0,16),...repeat(3,i=>part(cord(repeat(9,k=>{const a=Math.PI*k/8;return [Math.cos(a)*1.08,1.9+Math.sin(a)*1.1,-2.7+i*1.4]}),.03,16),0x3a3f40,"metal")),canvas(0x5f6a49,2.3,.06,1.6,0,3.02,-.6,4),canvas(0x5f6a49,.06,1.2,1.6,1.12,2.4,-.6),canvas(0x55603f,.06,.9,1.1,-1.14,2.5,-.2,0,0,12),...sides.flatMap(s=>[2.5,-.6,-2.1].map(z=>["tube",0x1e1d1b,[1.05,.34,1.05],[s*.95,.52-(s>0&&z>0?.1:0),z],[0,0,90],"plain"])),...sides.flatMap(s=>[2.5,-.6,-2.1].map(z=>["tube",0x59665a,[.46,.37,.46],[s*.95,.52,z],[0,0,90],"metal"])),plainBox(0xd9d2b0,.4,.4,.02,1.07,1.5,2.0,0,90)],
  armyTent:[...repeat(2,i=>part(skin([-2.1,-.7,.7,2.1].map((z,k)=>[[ (i?1:-1)*2.3,0,z],[(i?1:-1)*2.2,.9,z],[0,2.5-.12*(k%2?1:0),z],[(i?1:-1)*.05,2.42-.12*(k%2?1:0),z],[(i?1:-1)*2.1,.85,z],[(i?1:-1)*2.2,0,z]]),{sharp:30,fine:1,grain:1}),0x5f6a49,"cloth")),...[-2.1,2.1].map(z=>timber(0x5b4a38,.1,2.6,.1,0,1.3,z)),...sides.flatMap(a=>[-2.0,2.0].map(z=>pipe(0xb7ad8c,.025,1.9,a*2.7,.6,z,0,0,a*52,"plain"))),canvas(0x55603f,1.4,.3,.7,-1,.35,-.6),canvas(0x55603f,1.4,.3,.7,.9,.35,.5,0,14),steel(0x4b5538,.8,.5,.5,1.1,.28,-1.2)],
  helipad:[cement(0x6a6b66,9,.1,9,0,-.0,0),["tube",0xc9a24a,[7.6,.02,7.6],[0,.055,0],[0,0,0],"plain"],["tube",0x6a6b66,[7.0,.03,7.0],[0,.056,0],[0,0,0],"stone"],...sides.map(s=>plainBox(0xd9d2c0,.55,.02,3.6,s*1.2,.08,0)),plainBox(0xd9d2c0,2.2,.02,.55,0,.08,0),...repeat(6,i=>["ball",[0x5f6e3f,0x717b46][i%2],[.5,.12,.34],[wobble(i,4),.06,wobble(i+3,4)],[0,i*50,0],"cloth"])],
  sandbags:[...repeat(3,j=>repeat(6-j,i=>canvas([0xa39468,0x96875c,0xaa9c72][(i+j)%3],.72,.28,.42,(i-(5-j)/2)*.7,.14+j*.26,wobble(i+j,.06),0,wobble(i,8)))).flat()],
  radarDish:[steel(0x4c5355,1.6,.3,1.6,0,.15,0),pipe(0x59605f,.4,2.6,0,1.5,0),part(lathe([[0,.0],[.8,.14],[1.5,.5],[1.56,.52],[1.5,.44],[.8,.08],[0,-.05]],{n:20,sharp:30,paint:rusty(0xa9afa8,.35)}),0xffffff,"metal",[0,3.0,.2],[58,0,0]),pipe(0x3a3f40,.06,1.5,0,3.5,.9,58)],
  wireFence:[...[-1.95].map(x=>pipe(0x767d78,.09,2.4,x,1.2,0)),pipe(0x767d78,.05,3.9,0,2.3,0,0,0,90),pipe(0x767d78,.04,3.9,0,.15,0,0,0,90),...repeat(12,i=>pipe(0x8a908a,.016,3.0,i*.36-2.0,1.2,0,0,0,44)),...repeat(12,i=>pipe(0x8a908a,.016,3.0,i*.36-2.0,1.2,.01,0,0,-44)),part(cord(repeat(40,k=>[-1.95+k*.1,2.55+.17*Math.sin(k*1.25),.17*Math.cos(k*1.25)]),.012,80),0x59605f,"metal")],
  coil:[["tube",0x3a3f40,[.5,.9,.5],[0,.5,0],[0,0,0],"metal"],...repeat(6,i=>["tube",[0xb8682c,0xd07a38][i%2],[.66,.07,.66],[0,.2+i*.13,0],[0,0,0],"metal"]),...sides.map(s=>steel(0x59605f,.12,1.05,.2,s*.36,.52,0)),["ball",0xff9a3a,[.24,.24,.24],[0,1.05,0]]],
  doctorNotes:[canvas(0xc9b27a,.5,.05,.66,0,.1,0),canvas(0xe6dfca,.44,.03,.58,.03,.14,.02,0,7)],
});
for (const kind of ["uLampCold","uLampRed","uScreens","uTankGlow","uGlassLight"]) for (const p of MODELS[kind]) { p[4]||=[0,0,0]; p[5]="glow"; }
MODELS.coil.at(-1)[4]=[0,0,0]; MODELS.coil.at(-1)[5]="glow";
MODELS.uStairs.at(-1)[4]=[0,0,0]; MODELS.uStairs.at(-1)[5]="glow";
FINDS.ramcoil.model="coil"; FINDS.helmet.model="helmetProp"; FINDS.notes.model="doctorNotes";
Object.assign(PROP_SHADOW,{hatch:[3.4,2.5],watchTower:[1.7,1.7],armyTruck:[1.3,3.4],armyTent:[2.6,2.5],sandbags:[2.3,.5],radarDish:[1.1,1.1]});

// ---------- Drawing it ----------

const doorsSlid={};                      // how far each door is open now, for the eye
function drawUnder(hero,dt,time,lights) {
  const b=bunkerNow(), s=bunkerState(b.key), [hi,hj]=cellIn(b,hero.x,hero.z), far=12, lamps=[];
  // The wall between you and the camera is cut down, so you always see the floor behind it.
  const ex=Math.round(lens.toEyeX), ez=Math.round(lens.toEyeZ), open=(i,j)=>{ const c=letterAt(b,i,j); return c!=="#"; };
  for (let j=Math.max(0,hj-far);j<=Math.min(b.deep-1,hj+far);j++) for (let i=Math.max(0,hi-far);i<=Math.min(b.wide-1,hi+far);i++) {
    const c=letterAt(b,i,j), [x,z]=spotOf(b,i,j), n=hash(i+3,j+11);
    if (c==="#") {
      let edge=false;
      for (let a=-1;a<2 && !edge;a++) for (let d=-1;d<2;d++) if (open(i+a,j+d)) edge=true;
      if (!edge) continue;
      const low=open(i-ex,j-ez) || open(i-ex,j) && ex || open(i,j-ez) && ez;
      const part=b.own?"Own":j<=b.arena?"Hall":j<=b.lab?"Lab":[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]].some(([a,d])=>"Bt".includes(letterAt(b,i+a,j+d)))?"Live":"";
      instance((low?"uWallLow":"uWall")+part,x,0,z,0);
      if (b.own) { for (const [a,d,yaw] of [[0,1,0],[1,0,1.571],[0,-1,3.142],[-1,0,-1.571]]) if (open(i+a,j+d)) drawOwnWall(b,i,j,x,z,low,a,d,yaw,lamps); continue; }
      if (low) continue;
      for (const [a,d,yaw] of [[0,1,0],[1,0,1.571],[0,-1,3.142],[-1,0,-1.571]]) {
        if (!open(i+a,j+d)) continue;
        const pick=hash(i*3+a+9,j*5+d+4), lamp=(i*7+j*3+a+d*2+70)%4===0 && !(b.dark && j<b.arena);
        if (b.studio && j<b.arena && !lamp) { instance("uFoam",x,0,z,yaw); continue; }
        if (lamp) { instance("uLamp",x,0,z,yaw); instance(s.power && !b.dark?"uLampCold":"uLampRed",x,0,z,yaw); lamps.push([x+a*1.5,z+d*1.5,x+a*1.15,z+d*1.15]); }
        else if (b.dark && lamp===false && pick>.9) instance("uSign",x,0,z,yaw);
        else if (pick<.24) instance("uPipes",x,0,z,yaw);
        else if (pick<.36) instance("uPanel",x,0,z,yaw);
        else if (pick<.42) instance("uSign",x,0,z,yaw);
        if (hash(i*7+a*3,j*11+d*5)<.55) instance("uStreaks",x,0,z,yaw);
        const rough=hash(i*13+a*5,j*3+d*7); if (rough<.2) instance("uMoss",x+a*2,0,z+d*2,yaw+3.142);
      }
      continue;
    }
    const lab=j>b.arena && j<b.lab, arena=j<b.arena, nearDoor="DLC".includes(c) || "DLC".includes(letterAt(b,i,j+1)) || "DLC".includes(letterAt(b,i,j-1));
    instance(b.own?n<.34?"uFloorOwnB":"uFloorOwn":nearDoor?"uHazard":arena && b.studio?"uFloorStage":lab?"uFloorLab":n<.1?"uGrate":n<.26?"uFloorB":"uFloor",x,0,z,b.own?0:Math.floor(n*40)%4*1.571);
    if (arena && n>.9) instance("uScratch",x+wobble(i,.4),0,z+wobble(j,.4),n*30);
    if (c==="." && !b.own) {
      const m=hash(i*5+1,j*9+2), next=open(i-1,j)&&open(i+1,j)&&open(i,j-1)&&open(i,j+1), dx=(m*97%1-.5)*.8, dz=(m*53%1-.5)*.8;
      if (m<.05 && !arena) instance("uPapers",x+dx,0,z+dz,m*90);
      else if (m<.12) for (const [q,w,o] of [[0,1.5,1.1],[.7,.9,.8],[-.6,.8,1]]) addMatrix("contact",flatMatrix(x+dx+q,z+dz+q*(m>.09?.6:-.5),m*70,w,o,.014));
      else if (m<.24 && !next) instance("uRubble",x+dx*.5,0,z+dz*.5,m*50,.75);
    }
    for (const [a,d] of [[0,-1],[1,0],[-1,0],[0,1]]) if (!open(i+a,j+d)) addMatrix("contactBox",flatMatrix(x+a*.75,z+d*.75,0,a?.9:1.7,d?.9:1.7,.012));
    if (!arena && !b.own && n>.93) instance("uCable",x,0,z,Math.floor(n*90)%2*1.571);
    if ("DLC".includes(c)) drawBlastDoor(b,i,j,x,z,!closedAt(b,c),dt);
    if (c==="m") drawMachine(arena,s,x,z,n,time);
    if (c==="p") { const k=i+","+j; instance(s.broken?.includes(k)?"uPillarGone":s.cracks?.[k]?"uPillarCracked":"uPillar",x,0,z,0); }
    if (c==="v") instance("uVent",x,0,z-2,0);
    if (c==="E") instance("uStairs",x,0,z+.4,0);
    if (c==="k") { instance("uGenerator",x+(s.power?.015*Math.sin(time*50):0),0,z,0); if (s.power) glowAt(x+.4,1.6,z+.6,.5); }
    if (c==="n") { instance("uDesk",x,0,z,0); if (s.power) instance("uScreens",x,0,z,0); if (!found(b.note)) { instance("doctorNotes",x-.7,.86,z+.15,.2); instance("glint",x-.7,1.7+.1*Math.sin(time*2.2),z+.15,time*1.4,.8); } }
    if (c==="T") { const whole=n>.45; instance(whole?"uTank":"uTankBroken",x,0,z,n*6); if (whole && s.power) { instance("uTankGlow",x,0,z,n*6); if (b.dark) warmGlow("tank"+i+"_"+j,x,1.4,z,2.9,0x4fc4a0,.34); else glowAt(x,1.5,z,1.3); } }
    if (c==="g") { const up=doorsSlid.g=(doorsSlid.g||0)+((s.cell==="open"?1:0)-(doorsSlid.g||0))*Math.min(1,dt*3); if (up<.97) { instance("uGlass",x,-2.5*up,z,0); instance("uGlassLight",x,-2.5*up,z,0); } }
    if (c==="s" && s.cell!=="open") drawSeven(b,x,z,dt,time);
    if (c==="x") { const way=[[0,1,0],[1,0,1.571],[0,-1,3.142],[-1,0,-1.571]].find(([a,d])=>open(i+a,j+d)); drawBreaker(s,i,j,x,z,way?way[2]:0); }
    if (c==="S") drawSpeaker(s,b,i,j,x,z,time);
    if (c==="R") { instance("uRack",x,0,z,0); if (s.power) instance("uRackOn",x,0,z,0); }
    if (c==="c") { instance("uCardTable",x,0,z,0); if (!s.card) { instance("uCard",x-.2,0,z+.1,0); instance("glint",x-.2,1.7+.1*Math.sin(time*2.2),z+.1,time*1.4,.8); } }
    if (c==="C") for (const [q,yaw] of [[1,1.571],[-1,-1.571]]) { instance("uReader",x,0,z,yaw); instance(s.open?"uReaderGreen":"uReaderRed",x,0,z,yaw); }
    if (c==="L" && b.studio) { instance("uOnAir",x,0,z,0); if (s.boss==="awake" || s.power && s.boss!=="dead" && Math.sin(time*3)>-.4) instance("uOnAirLight",x,0,z,0); }
    if (c==="B") instance("uBunk",x,0,z,i<3?0:3.14);
    if (c==="t") instance("uTable",x,0,z,.2);
    if (c==="b") for (let q=0;q<4;q++) instance("uChain",x+Math.sin(q*1.57+.6)*1.9,0,z+Math.cos(q*1.57+.6)*1.9,q*1.57+.6);
  }
  if (b.own) drawShelterFrames(b);
  if (b.key==="nine") drawHallOfNine(b,s,time);
  if (b.props) drawProps(b,s);
  if (b.spots.F) lights=drawFloods(b,s,time,lights);
  const lit=s.power && !b.dark;
  darkenHouse(underHouse(b),levelOf(hero.x),0);
  // The two lamps closest to you really shine.
  lamps.sort((a,c)=>(a[0]-hero.x)**2+(a[1]-hero.z)**2-(c[0]-hero.x)**2-(c[1]-hero.z)**2);
  lamps.forEach(([x,z,gx,gz],i)=>{
    const flick=b.own?(lit?1:.72)+.05*Math.sin(time*9+x):lit?(hash(Math.round(x),Math.round(z))>.8 && Math.sin(time*23+x)>.6?.35:1):.55+.45*Math.sin(time*2.4);
    glowAt(gx,2.65,gz,(lit?.75:.8)*flick);
    for (const size of [5.5,4,2.4]) addMatrix("lightPool",flatMatrix(x+(x-gx)*1.6,z+(z-gz)*1.6,0,size*flick,size*flick,.05));
    if (i>1 || lights>=lampPool.length-1) return;
    const lamp=lampPool[lights++];
    lamp.position.set(x,2.6,z); lamp.color.setHex(b.own?0xffc98a:lit?0xd6eef0:0xff4a30); lamp.intensity=(lit?46:26)*flick;
  });
  return lights;
}
function drawBlastDoor(b,i,j,x,z,isOpen,dt) {
  const key=b.key+i+","+j, now=doorsSlid[key]=(doorsSlid[key]??(isOpen?1:0))+((isOpen?1:0)-(doorsSlid[key]??0))*Math.min(1,dt*3.2);
  const across=letterAt(b,i-1,j)==="#", yaw=across?0:1.571;
  instance("uFrame",x,0,z,yaw);
  for (const s of sides) { const off=s*(.49+.8*now); instance("uLeaf",x+(across?off:0),0,z+(across?0:off),yaw,1); }
}
let sevenActor=null;
function drawSeven(b,x,z,dt,time) {      // it stands quietly behind the glass and turns to you
  const hero=game.hero;
  sevenActor||={kind:"walker",look:17647,special:true,friendly:true,x,z,angle:0};
  Object.assign(sevenActor,{x,z,angle:Math.hypot(hero.x-x,hero.z-z)<11?Math.atan2(hero.x-x,hero.z-z):1.571,wait:0,flinch:0});
  animateFriend(sevenActor,dt,time,false);
}
const hallLit=b=>bunkerState(b.key).boss==="dead" && cellIn(b,game.hero.x,game.hero.z)[1]<b.arena;
// Light under the ground: no sun, dark haze, and a little from above so shapes stay readable.
function underLight() {
  const b=bunkerNow(), s={power:bunkerState(b.key).power && !b.dark}, dim=!b.dark?1:hallLit(b)?.62:bunkerState(b.key).power?.5:.38;      // in the dark laboratory the power brings back very little
  sunWay.set(.3,1.2,.42).normalize();
  sun.color.setHex(b.own?0xffdcb4:b.dark?0x9fb4c8:s.power?0xcfe2e6:0xffb09a); sun.intensity=(s.power?2.5:1.25)*dim;
  sun.position.copy(spotAt).addScaledVector(sunWay,62);
  sky.color.setHex(b.own?s.power?0xb8a892:0x94826e:b.dark?0x74869a:s.power?0xa9c3c8:0x7d6f78); sky.groundColor.setHex(0x4a4642); sky.intensity=(s.power?2.3:1.6)*(b.dark?.75*dim+.12:1);
  air.air.setHex(0x0a0d0f);
  shared.mist.value.set(air.air.r,air.air.g,air.air.b,.1);
  scene.background.copy(air.air); scene.fog.color.copy(air.air);
  materialOf("lightPool").color.setHex(b.own?0xffce92:s.power?0xdff0ec:0xff8a6a); materialOf("lightPool").opacity=.8;
  materialOf("halo").opacity=.4; materialOf("halo").color.setHex(b.own?0xffc078:s.power?0xa8dfe6:0xff5a38);
}
