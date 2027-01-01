// Site Four: how the Howler, its loudspeakers, the guards and the big radio mast look.
// Bodies and floor marks are shared with companions.js.

Object.assign(MODELS,{
  // The operator: big headphones it never took off, a bandage over its eyes, a microphone, a loudspeaker strapped
  // to its chest and the transmitter on its back.
  howlHead:[part(sweep([[-.122,1.72,.025],[-.108,1.8,.03],[-.06,1.858,.035],[0,1.877,.035],[.06,1.858,.035],[.108,1.8,.03],[.122,1.72,.025]],()=>[[-.024,-.01],[.024,-.01],[.024,.01],[-.024,.01]],{steps:20,side:[0,0,1],sharp:30,fine:1,paint:rusty(0x4c5355,.4)}),0xffffff,"metal"),
    ...sides.flatMap(s=>[part(ROUND,0x2b2a26,"cloth",[s*.118,1.705,.025],[0,0,90],[.15,.05,.15]),part(ROUND,0x5f6a5c,"metal",[s*.15,1.705,.025],[0,0,90],[.125,.045,.125]),part(ROUND,0x23282a,"metal",[s*.175,1.705,.025],[0,0,90],[.07,.02,.07])]),
    part(sweep([[-.108,1.72,.03],[-.092,1.722,.132],[0,1.72,.199],[.092,1.722,.132],[.108,1.72,.03]],()=>[[-.032,-.008],[.032,-.008],[.032,.008],[-.032,.008]],{steps:18,side:[0,1,0],sharp:50,fine:1,paint:p=>blend(shade(0xb5ab90),shade(0x5e4a34),step01(.4,.75,noisy(p.x*2,p.y,p.z,14)))}),0xffffff,"cloth"),
    part(cord([[.16,1.66,.05],[.14,1.585,.13],[.06,1.575,.2]],.016,12),0x23282a,"metal"),["ball",0x1e2324,[.05,.045,.045],[.05,1.578,.205],[0,0,0],"cloth"],
    part(cord([[-.16,1.65,.02],[-.2,1.5,.02],[-.16,1.4,-.14]],.022,12),0x1e2324,"plain"),part(cord([[.16,1.65,.0],[.21,1.5,-.02],[.15,1.38,-.16]],.022,12),0x7a3226,"plain")],
  howlBack:[steel(0x5a6350,.46,.56,.2,0,1.27,-.3,4),steel(0x6b745f,.4,.2,.03,0,1.42,-.41,4),...repeat(4,i=>part(ROUND,0x2b3336,"metal",[i*.09-.135,1.42,-.43],[94,0,0],[.055,.03,.055])),...repeat(3,i=>steel(0x434b3c,.4,.035,.03,0,1.08+i*.08,-.405,4)),
    pipe(0x767d78,.014,1.0,-.2,2.0,-.32,-8,0,7),pipe(0x767d78,.014,.75,.2,1.86,-.32,-10,0,-9),
    ...repeat(3,i=>part(sweep(repeat(13,k=>[-.29+.02*i+Math.sin(k*.5236)*.02,1.42+Math.cos(k*.5236)*.1,-.04+Math.sin(k*.5236)*.1]),()=>circle(5,.014),{steps:16,sharp:80}),[0x23282a,0x7a3226,0x23282a][i],"plain")),
    part(cord([[-.16,1.0,-.34],[-.3,.75,-.38],[-.24,.45,-.34],[-.34,.12,-.46]],.036,16),0x1e2324,"plain"),part(cord([[.15,1.0,-.34],[.26,.73,-.4],[.2,.42,-.4],[.3,.1,-.54]],.036,16),0x7a3226,"plain"),
    ...sides.map(s=>strap([[s*.15,1.45,-.2],[s*.16,1.56,-.06],[s*.155,1.52,.1],[s*.15,1.42,.2]],.06,0x33291f)),strap([[-.2,1.12,.16],[-.24,1.12,.0],[-.18,1.12,-.2]],.05,0x33291f),strap([[.2,1.12,.16],[.24,1.12,.0],[.18,1.12,-.2]],.05,0x33291f)],
  howlBox:[timber(0x4a3b2e,.44,.42,.16,0,1.27,.22),...sides.flatMap(s=>[steel(0x59605d,.03,.44,.18,s*.215,1.27,.22),steel(0x59605d,.44,.03,.18,0,1.27+s*.205,.22)]),part(lathe([[0,.19],[.02,.2],[.035,.185],[.025,.165],[-.03,.07],[-.035,.0]],{n:22,sharp:45,paint:(p,n)=>Math.hypot(p.x,p.z)>.16?rusty(0x7b827d,.4)(p,n):shade(0x2c2926,.8+.5*noisy(p.x,p.y,p.z,20))}),0xffffff,"metal",[0,1.25,.3],[90,0,0]),
    ["ball",0x3a3632,[.09,.09,.05],[0,1.25,.285],[0,0,0],"cloth"],...repeat(8,i=>["ball",0x9aa09a,[.02,.02,.02],[Math.sin(i*.785)*.19,1.25+Math.cos(i*.785)*.19,.33],[0,0,0],"metal"]),...repeat(2,i=>steel(0x23282a,.06,.02,.02,-.15+.3*i,1.45,.305))],
  howlTubes:[...repeat(3,i=>["tube",0x7fe4f6,[.055,.14,.055],[i*.12-.12,1.61,-.3],[4,0,0]]),["box",0x59d0e8,[.28,.03,.01],[0,1.49,-.42],[4,0,0]],["ball",0x8ff0ff,[.03,.03,.02],[.15,1.45,.31]]],
  // ---------- In the studio ----------
  uSpeaker:[steel(0x3a4143,1.6,.2,1.2,0,.1,0),timber(0x4a3b2e,1.4,1.5,.9,0,.98,0),timber(0x54432f,1.2,.95,.8,0,2.25,-.03),...sides.flatMap(s=>[steel(0x59605d,.07,1.54,.94,s*.68,.98,0),steel(0x59605d,.07,1.0,.84,s*.58,2.25,-.03)]),steel(0x59605d,1.44,.07,.94,0,1.72,0),steel(0x59605d,1.24,.07,.84,0,2.72,-.03),
    ...[[0,.95,.46,.56],[-.28,2.25,.38,.24],[.28,2.25,.38,.24]].flatMap(([x,y,z,r])=>[part(lathe([[0,1],[.1,1.02],[.16,.95],[.1,.84],[-.14,.34],[-.17,0]].map(([h,q])=>[h*r,q*r]),{n:24,sharp:45,paint:(p,n)=>Math.hypot(p.x,p.z)>r*.8?rusty(0x7b827d,.45)(p,n):shade(0x2f2b28,.8+.5*noisy(p.x,p.y,p.z,9))}),0xffffff,"metal",[x,y,z],[90,0,0]),["ball",0x3a3632,[r*.5,r*.5,r*.3],[x,y,z-.05],[0,0,0],"cloth"]]),
    part(cord([[.4,2.7,-.4],[.7,2.0,-.6],[.6,.9,-.6],[.2,.08,-.6]],.06,14),0x23282a,"plain"),steel(0xa8812c,.12,.4,.34,.76,1.25,.1),steel(0x23282a,.1,.24,.06,.8,1.3,.1)],
  uSpeakerOn:[["box",0xff5a38,[.03,.06,.2],[.83,1.12,.1]],...repeat(3,i=>["ball",0xffb27a,[.06,.06,.04],[i*.12-.12,1.62,.46]])],
  uSpeakerOff:[part(cord([[.84,1.1,.1],[1.0,.7,.2],[.9,.2,.35],[1.1,.04,.65]],.05,12),0x23282a,"plain")],
  uFeed:[part(cord([[0,.035,-1.05],[.08,.04,-.4],[-.07,.04,.3],[0,.035,1.05]],.07,14),0x1e2324,"plain"),part(cord([[.12,.03,-1.05],[.02,.035,-.3],[.16,.035,.4],[.12,.03,1.05]],.045,14),0x7a3226,"plain")],
  uFoam:[...repeat(4,i=>repeat(3,j=>canvas([0x3d4043,0x34373a,0x45484a][(i+j)%3],.46,.74,.09,i*.48-.72,.62+j*.8,1.05,wobble(i*3+j,2)))).flat(),...repeat(4,i=>repeat(3,j=>canvas(0x2b2e31,.3,.56,.07,i*.48-.72,.62+j*.8,1.11))).flat()],
  uFloorStage:[plainBox(0x34383a,2,.1,2,0,-.075,0),...repeat(5,i=>timber([0x54483b,0x4a3f34,0x5e5143,0x50453a,0x463c32][i],.385,.12,1.98,i*.4-.8,-.06,0))],
  uRack:[steel(0x363d40,1.3,2.3,1.0,0,1.15,0),...repeat(6,i=>steel([0x59645f,0x4b5a57,0x626b66][i%3],1.16,.3,.04,0,.3+i*.35,.52)),...repeat(6,i=>repeat(4,j=>part(ROUND,0x23282a,"metal",[j*.2-.4+.1*(i%2),.3+i*.35,.56],[90,0,0],[.07,.04,.07]))).flat(),...repeat(3,i=>plainBox(0xd9d2b0,.24,.12,.01,.38,.3+i*.7,.55)),part(cord([[-.5,2.3,.3],[-.3,2.7,.0],[.2,2.75,-.2],[.4,3.0,-.7]],.06,12),0x23282a,"plain")],
  uRackOn:[...repeat(6,i=>["box",[0x7fe4a0,0xffb060,0x59d0e8][i%3],[.05,.03,.02],[.2+.09*(i%3),.4+i*.35,.55]])],
  uCardTable:[steel(0x7d8684,1.4,.07,.9,0,.82,0),...sides.flatMap(a=>sides.map(b=>steel(0x4c5355,.07,.8,.07,a*.6,.4,b*.36))),["tube",0x7a4438,[.12,.15,.12],[.4,.93,.1],[0,0,0],"plain"],canvas(0xc9c2ae,.4,.03,.3,.3,.87,-.2,0,20)],
  uCard:[plainBox(0xd9d2b0,.34,.03,.22,0,.89,0,0,18),plainBox(0xb03a2a,.34,.032,.07,.02,.89,-.05,0,18)],
  uReader:[steel(0x2b3336,.24,.36,.1,1.32,1.4,.66),plainBox(0xd9d2b0,.14,.05,.02,1.32,1.32,.72)],
  uReaderRed:[["box",0xff4a28,[.1,.05,.02],[1.32,1.49,.72]]], uReaderGreen:[["box",0x5fe08a,[.1,.05,.02],[1.32,1.49,.72]]],
  uOnAir:[steel(0x23282a,1.7,.5,.16,0,3.1,.62),...[[-.62,"O"],[-.38,"N"],[.02,"A"],[.3,"I"],[.54,"R"]].map(([x])=>plainBox(0x3a1a14,.2,.3,.02,x,3.1,.71))],
  uOnAirLight:[...[[-.62,"O"],[-.38,"N"],[.02,"A"],[.3,"I"],[.54,"R"]].flatMap(([x,c])=>[...LETTERS[c]].flatMap((v,row)=>[4,2,1].flatMap((bit,k)=>+v&bit?[["box",0xff4a28,[.06,.055,.02],[x+(k-1)*.07,3.22-row*.062,.725]]]:[])))],
  // ---------- Above the ground ----------
  radioMast:[cement(0x85867f,4.4,.6,4.4,0,.2,0),...sides.flatMap(a=>sides.map(b=>steel(0x8a4a38,.24,15,.24,a*1.0,7.9,b*1.0,-b*4.2,0,a*4.2))),
    ...repeat(9,i=>{ const y=1.4+i*1.55, w=1.5-(y-7.9)*.147-.0, c=i%2?0xa9a89c:0x9a4a36; return [...sides.flatMap(s=>[steel(c,w*1.36,.1,.1,0,y,s*w*.66),steel(c,.1,.1,w*1.36,s*w*.66,y,0),steel(0x767d78,w*1.9,.07,.07,0,y+.75,s*w*.6,0,0,(i%2?1:-1)*46),steel(0x767d78,.07,.07,w*1.9,s*w*.6,y+.75,0,(i%2?1:-1)*46)])]; }).flat(),
    ...repeat(3,i=>[["tube",0xc2c4ba,[1.5,.3,1.5],[[1.0,8.2,.3],[-.9,10.4,.5],[.2,12.6,.8]][i],[90,[70,-60,10][i],0],"metal"],["tube",0x6b7074,[1.2,.1,1.2],[[1.2,8.2,.36],[-1.1,10.4,.6],[.23,12.6,.98]][i],[90,[70,-60,10][i],0],"metal"]]).flat(),
    pipe(0x9a4a36,.16,5,0,17.6,0),...repeat(5,i=>steel(0x767d78,1.1-.12*i,.05,.05,0,16+i*.9,0,0,i*70)),...sides.flatMap(a=>sides.map(b=>pipe(0x59605f,.035,15.5,a*3.4,6.6,b*3.4,b*27,0,-a*27))),...repeat(12,i=>steel(0x59605f,.5,.05,.05,0,.9+i*1.0,1.42-.082*i)),steel(0x4b5a57,1.1,1.4,.7,1.4,1.2,-1.2)],
  radioHut:[cement(0x8b8c84,6.2,2.9,4.0,0,1.45,0),cement(0x6f716b,6.6,.24,4.4,0,3.0,0,0,0,1),plainBox(0x5b5246,6.24,.5,4.04,0,.25,0),steel(0x4a5154,1.1,2.1,.1,1.6,1.05,2.02),plainBox(0x161a1b,1.5,.8,.06,-1.2,1.7,2.0),...repeat(4,i=>steel(0x59605f,.05,.86,.05,-1.75+i*.36,1.7,2.05)),
    timber(0x6d5a48,1.7,.16,.06,-1.2,1.55,2.09,0,0,14),steel(0x59605f,1.1,.7,.9,-1.9,3.45,-.6),part(ROUND,0x23282a,"metal",[-1.9,3.45,-.13],[90,0,0],[.6,.05,.6]),pipe(0x3a3f40,.2,1.2,2.2,3.6,-1),pipe(0x767d78,.05,3.2,.6,4.6,-1.2),...repeat(3,i=>steel(0x767d78,.9-.2*i,.04,.04,.6,5+i*.45,-1.2)),
    ...repeat(8,i=>plainBox([0x5b5246,0x4f4a42,0x565650][i%3],.06+.05*(i%3),.6+.4*(i%3),.02,-2.8+i*.8,2.86-(.3+.2*(i%3)),2.005)),...repeat(9,i=>["ball",[0x5f6e3f,0x4d5a34][i%2],[.6,.4,.4],[wobble(i,3),.12,2.15+.1*(i%2)],[0,i*40,0],"cloth"])],
  mastLight:[["ball",0xff3a24,[.36,.36,.36],[0,20.2,0]],["ball",0xff3a24,[.22,.22,.22],[1.1,8.9,.3]]],
  // ---------- What the guards wear ----------
  guardHat:[part(plates([[1.72,.118,.146,.045],[1.735,.128,.156,.045],[1.765,.122,.15,.045],[1.81,.114,.14,.042],[1.85,.094,.116,.04],[1.88,.06,.074,.038],[1.892,.02,.025,.036]],18,{sharp:50,fine:1,paint:(p,n)=>blend(shade(0x4d5740),shade(0x33392c),step01(.4,.75,noisy(p.x,p.y,p.z,15)))}),0xffffff,"metal"),
    strap([[-.118,1.73,.04],[-.1,1.62,.07],[-.05,1.56,.11],[.05,1.56,.11],[.1,1.62,.07],[.118,1.73,.04]],.022,0x2c2a22),steel(0x23282a,.07,.05,.03,0,1.815,.185,-14)],
  guardVest:[part(plates([[1.03,.168,.142,.0],[1.08,.19,.162,.0],[1.24,.2,.176,.0],[1.38,.2,.168,.0],[1.46,.165,.14,.0],[1.475,.13,.11,.0]],18,{sharp:50,fine:1,paint:(p,n)=>blend(shade(0x4a5340),shade(0x2f3529),step01(.38,.72,noisy(p.x,p.y,p.z,12)))}),0xffffff,"cloth"),
    ...sides.map(s=>canvas(0x434b38,.08,.05,.3,s*.12,1.49,.0,0,0,-s*10)),...repeat(3,i=>canvas([0x3b4231,0x424a37,0x373e2e][i],.095,.15,.06,i*.11-.11,1.14,.185)),...repeat(3,i=>canvas(0x2f3528,.1,.05,.07,i*.11-.11,1.2,.187)),canvas(0x3b4231,.13,.12,.05,-.08,1.33,.185),steel(0x23282a,.05,.13,.04,.1,1.35,.19),pipe(0x23282a,.01,.16,.115,1.47,.19),canvas(0x343a2b,.3,.34,.1,0,1.26,-.2)],
  // ---------- Its power, on a companion ----------
  howlKit:[...sides.flatMap(s=>[part(ROUND,0x2b2a26,"cloth",[s*.125,1.7,.04],[0,0,90],[.12,.04,.12]),part(ROUND,0x5f6a5c,"metal",[s*.15,1.7,.04],[0,0,90],[.095,.035,.095])])],
  howlKitBack:[timber(0x4a3b2e,.24,.22,.08,0,1.3,.19),part(ROUND,0x7b827d,"metal",[0,1.3,.232],[90,0,0],[.19,.03,.19]),part(ROUND,0x23211f,"cloth",[0,1.3,.242],[90,0,0],[.15,.025,.15]),pipe(0x767d78,.012,.7,-.12,1.75,-.22,-8,0,8)],
  howlKitLight:[["tube",0x7fe4f6,[.04,.1,.04],[.09,1.5,-.19],[0,0,0]]],
  voiceProp:[part(lathe([[0,.34],[.06,.36],[.14,.3],[.16,0]],{n:16,sharp:35,paint:rusty(0x59605d,.4)}),0xffffff,"metal"),["ball",0x8ff0ff,[.22,.22,.22],[0,.34,0]],...repeat(5,i=>part(cord([[0,.2,0],[Math.sin(i*1.26)*.3,.42,Math.cos(i*1.26)*.3],[Math.sin(i*1.26)*.44,.06,Math.cos(i*1.26)*.44]],.035,10),[0x7a3226,0x1e2324][i%2],"plain")),part(ROUND,0x7b827d,"metal",[0,.2,.2],[60,0,0],[.3,.05,.3])],
});
for (const kind of ["howlTubes","uSpeakerOn","uRackOn","uReaderRed","uReaderGreen","uOnAirLight","mastLight","howlKitLight"]) for (const p of MODELS[kind]) { p[4]||=[0,0,0]; p[5]="glow"; }
MODELS.voiceProp[1][4]=[0,0,0]; MODELS.voiceProp[1][5]="glow";
FINDS.voicebox.model="voiceProp"; FINDS.tape.model="doctorNotes";
Object.assign(PROP_SHADOW,{radioMast:[2.4,2.4],radioHut:[3.4,2.4]});

// ---------- The Howler ----------

const howlLook={ dyes:hue(0x7e8478,0x4a5038,0x35382c,0x1d1b19,0x1c1a18,0x3a4a50),
  sizes:{[B.chest]:[1.22,1.04,1.18],[B.hips]:[1.12,1,1.12],[B.head]:[1,1,1],[B.armL]:[1.25,1.05,1.25],[B.armR]:[1.25,1.05,1.25],[B.foreL]:[1.35,1.06,1.35],[B.foreR]:[1.35,1.06,1.35],[B.thighL]:[1.15,1,1.15],[B.thighR]:[1.15,1,1.15]} };
function animateHowler(z,dt,time,falling=0) {
  const pose=poseOf(z), size=SETTINGS.zombies.howler.size, does=falling?"dead":z.does, u=z.whole?clamp01(1-z.t/z.whole):0, b=falling?null:bunkerNow(), fed=b?speakersLeft(b)>0:false;
  follow(pose,z,dt,does==="fly"?26:10,falling||does==="fly"||does==="leap"?0:FIGURE_SCALE*size);
  const go=(name,to,quick=9)=>pose[name]=(pose[name]??to)+(to-(pose[name]??to))*(1-Math.exp(-dt*quick));
  const breath=Math.sin(time*1.9), shake=Math.sin(time*37), sway=Math.sin(pose.phase), just=does==="rest" && z.t>z.whole-.4;
  // stoop, arms at the shoulder, arms out, crouch, head, elbows
  const S={ sleep:[.75,-.2,.1,.35,.6,-.3],roar:[-.3,-.7,1.1,.05,-.4,-.6],walk:fed?[.12,-.25,.45,.1,.0,-.5]:[.62,-.95,.3,.3,-.45,-.75],shout:[-.42+.75*Math.max(0,u-.86)*7,-.3-.5*u,.6+.55*u,.12,-.45,-.8],
    swipe:[u<.6?-.1:.85,u<.6?-2.3:-.5,.7,.2,-.1,-.5],leap:[1.0,.6,.5,.75,-.7,-.6],fly:[.55,-2.6,.4,.05,-.2,-.25],rest:[.8,-.4,.25,.35,.1,-.5],stunned:[1.0,-1.9,.35,.6,.5,-1.7],dead:[.3,-.6,.9,.4,.4,-.4] }[does]||[.5,-.4,.3,.2,0,-.5];
  const quick=does==="swipe"&&u>.6||just?28:9;
  const stoop=go("stoop",just&&z.shouts?S[0]:S[0],quick), arm=go("armX",S[1],quick), out=go("armZ",S[2]), crouch=go("low",S[3]), nod=go("nod",S[4]), elbow=go("elbow",S[5],quick);
  const lift=stride(pose,{crouch,wide:.06,size});
  const rough=does==="shout"?.035*shake*u:does==="roar"?.06*shake:does==="stunned"?.07*Math.sin(time*9):0;
  bend(B.hips,.04,.1*sway,.06*Math.cos(pose.phase));
  bend(B.chest,stoop+.05*breath+rough-(z.flinch||0)*.6,.14*sway,.06*Math.sin(pose.phase+1)+rough);
  bend(B.head,nod+rough,(does==="stunned"?.6*Math.sin(time*5):.22*Math.sin(time*.9)),.16*Math.sin(time*1.3)+rough);
  for (const s of sides) { const side=s>0?"L":"R", hit=does==="walk"?-.45*s*sway:0;
    bend(B["arm"+side],arm+hit+.06*breath,0,s*out); bend(B["fore"+side],elbow+.08*Math.sin(time*2.3+s),0,does==="stunned"?-s*.5:0); }
  const hop=does==="fly"?Math.sin(u*Math.PI)*1.5:0;
  hipMove.set(0,lift,0);
  if (pose.feet) plantLegs(pose,howlLook.sizes,hipMove);
  placeBones(bends,howlLook.sizes,hipMove);
  const root=falling?rootAt(z,pose.yaw,FIGURE_SCALE*size,.24*Math.min(1,falling*2)*size,-1.4*smoother(clamp01(falling*1.2))):rootAt(z,pose.yaw,FIGURE_SCALE*size,hop), fade=falling?clamp01((falling-2.2)/1.4):0;
  if (fade>=1) return;
  drawFigure("dead1",root,{dyes:howlLook.dyes,parts:0,flash:(z.flinch||0)*(fed?.4:1.6),fade});
  strapOn("howlHead",root,B.head); strapOn("howlBack",root,B.chest); strapOn("howlBox",root,B.chest);
  if (falling) return;
  const lit=does==="sleep"?0:does==="stunned"?(Math.sin(time*21)>-.2?1:0):1;
  if (lit) { strapOn("howlTubes",root,B.chest); glowAt(z.x-Math.sin(pose.yaw)*.4,1.6*size,z.z-Math.cos(pose.yaw)*.4,fed?1.5:.9); }
  if (does==="shout" && b) { warnShout(b,z,u); glowAt(z.x+Math.sin(pose.yaw)*.8,1.62*size,z.z+Math.cos(pose.yaw)*.8,.6+2.2*u); }
  if (does==="swipe") warnFan(z,u);
  if (does==="leap" || does==="fly") warnDisc(z.toX??z.x,z.toZ??z.z,HOWL.land,does==="fly"?1:u);
  if (does==="stunned") for (let i=0;i<3;i++) { const a=time*3+i*2.09; instance("glint",z.x+Math.sin(a)*.8,1.75*size,z.z+Math.cos(a)*.8,time*3,.9); }
}

// ---------- The marks on the floor ----------

function warnDisc(x,z,reach,share,name="ring") {
  const edge=markMesh(name,flatRing(.95,1),0xff3a1c,.8), fill=markMesh(name+"Fill",flatRing(0,1),0xff3a1c,.3);
  edge.position.set(flatX(x),.06,z); edge.scale.setScalar(reach);
  fill.position.set(flatX(x),.05,z); fill.scale.setScalar(Math.max(.01,reach*share));
}
function warnFan(z,share) {
  const m=markMesh("fan",()=>new THREE.RingGeometry(0,1,24,1,Math.PI/2-HOWL.swipeArc,HOWL.swipeArc*2).rotateX(-Math.PI/2).rotateY(Math.PI),0xff3a1c,.35);
  m.position.set(flatX(z.x),.055,z.z); m.rotation.y=z.angle; m.scale.setScalar(HOWL.swipeReach*(.5+.5*share));
}
// Red where the shout will reach, up to the walls. Behind concrete it stays dark, with a blue line around it: go there.
const SPOKES=180, shoutPlan={at:"",spots:null};
const shoutShape=()=>{ const g=new THREE.BufferGeometry(), index=[]; g.setAttribute("position",new THREE.Float32BufferAttribute(new Float32Array((SPOKES*2+2)*3),3)); for (let i=0;i<SPOKES;i++) index.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2); g.setIndex(index); return g; };
function shoutReach(b,z,angle) {
  const sx=Math.sin(angle), sz=Math.cos(angle);
  let far=.8; while (far<HOWL.reach && !bunkerWall(b,z.x+sx*far,z.z+sz*far,.1)) far+=.25;
  return far;
}
function warnShout(b,z,share) {
  const fill=markMesh("shout",shoutShape,0xd8381c,.14), hot=markMesh("shoutHot",shoutShape,0xe8431f,.2), key=z.x.toFixed(1)+z.z.toFixed(1);
  if (shoutPlan.at!==key) { shoutPlan.at=key; shoutPlan.spots=Array.from({length:SPOKES+1},(_,i)=>shoutReach(b,z,i/SPOKES*6.2832)); }
  for (const [mesh,part,y] of [[fill,1,.05],[hot,share,.06]]) {
    const at=mesh.geometry.attributes.position;
    shoutPlan.spots.forEach((far,i)=>{ const a=i/SPOKES*6.2832, r=Math.min(far,HOWL.reach*part); at.setXYZ(i*2,0,0,0); at.setXYZ(i*2+1,Math.sin(a)*r,0,Math.cos(a)*r); });
    at.needsUpdate=true; mesh.position.set(flatX(z.x),y,z.z); mesh.material.side=THREE.DoubleSide;
  }
  b.spots.p.forEach(([x,pz],i)=>{       // the safe place behind each pillar
    const dx=x-z.x, dz=pz-z.z, far=Math.hypot(dx,dz)||1;
    if (far>HOWL.reach-1) return;
    const m=markMesh("safe"+i,flatRing(.8,1),0x59d0e8,.75), pulse=.62+.06*Math.sin(performance.now()/130);
    m.position.set(flatX(x+dx/far*1.75),.07,pz+dz/far*1.75); m.scale.setScalar(pulse);
  });
}
// The shout itself: rings that run outward.
const waves=[];
function drawWaves(dt) {
  for (let i=waves.length-1;i>=0;i--) {
    const w=waves[i]; w.t+=dt;
    if (w.t>.55) { waves.splice(i,1); continue; }
    if (i>2) continue;
    const m=markMesh("wave"+i,flatRing(.9,1),0xbfeef6,.7), u=w.t/.55;
    m.material.opacity=.75*(1-u); m.position.set(flatX(w.x),elevation(w.x,w.z)+.5,w.z); m.scale.setScalar(.5+w.reach*u);
  }
}
const BOSS_LOOKS={ram:animateRam,howler:animateHowler};

// ---------- The studio ----------

function drawSpeaker(s,b,i,j,x,z,time) {
  const [bx,bz]=b.spots.b[0], yaw=Math.atan2(bx-x,bz-z), on=!cutAt(s,i,j) && s.boss!=="dead", hum=on && s.boss==="awake"?1+.012*Math.sin(time*60):1;
  instance("uSpeaker",x,0,z,yaw,hum);
  if (on) { instance("uSpeakerOn",x,0,z,yaw); glowAt(x+Math.sin(yaw)*.5,1.9,z+Math.cos(yaw)*.5,s.boss==="awake"?1.3:.6); }
  else { instance("uSpeakerOff",x,0,z,yaw); if (s.boss==="awake" && Math.random()<.04) sparkAt(x+Math.cos(yaw)*.7,1.0,z-Math.sin(yaw)*.7,.7); }
  const far=Math.hypot(bx-x,bz-z), n=Math.floor((far-2.6)/2);
  for (let k=0;k<n;k++) instance("uFeed",x+(bx-x)/far*(1.9+k*2.04),0,z+(bz-z)/far*(1.9+k*2.04),yaw);
}
function drawGuardGear(root) { strapOn("guardHat",root,B.head); strapOn("guardVest",root,B.chest); }
