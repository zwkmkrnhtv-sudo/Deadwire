// Site Thirty: how the Lurker, its dark hall with the floodlights, the breakers and the observatory above look, and what you hear.

const clawHand=s=>[...repeat(3,i=>part(sweep([[s*(.02+.022*i-.03),.0,0],[s*(.03+.026*i-.036),-.07,.03],[s*(.035+.028*i-.04),-.15,.045],[s*(.03+.026*i-.036),-.215,.015]],t=>circle(6,.013*(1-.82*t)),{steps:8,sharp:70,paint:p=>blend(shade(0x9c927c),shade(0x3a332a),step01(-.06,-.2,p.y))}),0xffffff,"metal",[s*.262,.79,.02]))];
Object.assign(MODELS,{
  // The night lenses: two tubes riveted to a steel band, straps over the skull, and the cables that feed them.
  lurkHead:[part(sweep([[-.112,1.735,-.02],[-.108,1.735,.07],[-.07,1.735,.142],[0,1.735,.165],[.07,1.735,.142],[.108,1.735,.07],[.112,1.735,-.02]],()=>[[-.03,-.007],[.03,-.007],[.03,.007],[-.03,.007]],{steps:18,side:[0,1,0],sharp:40,fine:1,paint:rusty(0x565d5b,.5)}),0xffffff,"metal"),
    ...sides.flatMap(s=>[part(lathe([[0,.038],[.02,.044],[.05,.043],[.056,.05],[.085,.05],[.09,.044],[.078,.036]],{n:18,sharp:40,paint:rusty(0x3f4646,.35)}),0xffffff,"metal",[s*.05,1.735,.15],[90,0,0]),["ball",0x8d9793,[.014,.014,.014],[s*.098,1.752,.1],[0,0,0],"metal"],["ball",0x8d9793,[.014,.014,.014],[s*.098,1.718,.1],[0,0,0],"metal"]]),
    strap([[0,1.765,.15],[0,1.845,.1],[0,1.882,.0],[0,1.84,-.1],[0,1.74,-.13]],.045,0x33291f),strap([[.112,1.735,-.02],[.07,1.73,-.1],[0,1.725,-.125],[-.07,1.73,-.1],[-.112,1.735,-.02]],.04,0x33291f),
    part(cord([[.1,1.73,.04],[.15,1.66,-.04],[.11,1.55,-.12],[.05,1.45,-.17]],.02,12),0x1e2324,"plain"),part(cord([[-.1,1.73,.04],[-.15,1.65,-.05],[-.1,1.54,-.13],[-.03,1.45,-.17]],.02,12),0x7a3226,"plain")],
  lurkEyes:[...sides.map(s=>["tube",0xc9f2b4,[.07,.012,.07],[s*.05,1.735,.226],[90,0,0]])],
  lurkEyesSlit:[...sides.map(s=>["box",0xc9f2b4,[.062,.016,.012],[s*.05,1.732,.228],[0,0,s*14]])],
  lurkEyesBurnt:[...sides.map(s=>["tube",0xfff3d2,[.08,.014,.08],[s*.05,1.735,.228],[90,0,0]])],
  // The pack that feeds them, a torn hospital shirt's collar and a strap that came loose.
  lurkBack:[steel(0x4b524f,.25,.3,.11,0,1.3,-.2,6),...repeat(3,i=>part(ROUND,0x2b3336,"metal",[i*.07-.07,1.4,-.27],[96,0,0],[.045,.03,.045])),...repeat(4,i=>steel(0x393f3d,.2,.014,.02,0,1.19+i*.035,-.262,6)),strap([[.11,1.44,-.13],[.13,1.52,-.02],[.13,1.44,.12],[.1,1.2,.15],[.11,1.1,.02],[.1,1.16,-.16]],.045,0x33291f),strap([[-.11,1.44,-.13],[-.13,1.52,-.02],[-.13,1.44,.12],[-.1,1.2,.15],[-.11,1.1,.02],[-.1,1.16,-.16]],.045,0x33291f),
    strap([[-.13,1.12,.13],[-.17,.95,.17],[-.15,.78,.16]],.035,0x3d3126)],
  lurkClawL:clawHand(1), lurkClawR:clawHand(-1),
  // ---------- In its hall ----------
  uFlood:[...repeat(3,i=>pipe(0x4b5255,.06,1.7,Math.sin(i*2.1+.5)*.36,.72,Math.cos(i*2.1+.5)*.36,Math.cos(i*2.1+.5)*-24,0,Math.sin(i*2.1+.5)*24)),pipe(0x59605f,.07,1.1,0,1.85,0),steel(0x59605f,1.5,.07,.07,0,2.35,0),...sides.flatMap(s=>[steel(0x363d3c,.62,.46,.2,s*.4,2.42,.08,18),steel(0x6a716f,.66,.5,.05,s*.4,2.39,.17,18),...repeat(3,i=>steel(0x2b3130,.03,.4,.08,s*.4+i*.16-.16,2.44,-.06,18))]),
    steel(0x9a7426,.3,.42,.18,0,1.25,.2),steel(0x23282a,.09,.2,.07,0,1.28,.31),part(cord([[0,1.1,.1],[.3,.3,-.2],[.9,.03,-.5],[1.6,.03,-.9]],.045,14),0x1e2324,"plain"),["tube",0x23282a,[.9,.06,.9],[0,.03,0],[0,0,0],"cloth"]],
  uFloodGlass:[...sides.map(s=>["box",0x59605d,[.54,.38,.02],[s*.4,2.385,.195],[18,0,0],"metal"])],
  uFloodOn:[...sides.map(s=>["box",0xfff0cc,[.56,.4,.022],[s*.4,2.383,.2],[18,0,0]])], uFloodHot:[...sides.map(s=>["box",0x8a2c12,[.5,.05,.022],[s*.4,2.383,.2],[18,0,0]])],
  uBreaker:[steel(0x59605f,.9,1.5,.34,0,1.15,0),steel(0x4b5250,.8,1.38,.05,0,1.15,.19),...repeat(3,i=>steel(0x23282a,.16,.3,.05,i*.24-.24,1.42,.22)),steel(0x9a7426,.5,.16,.02,0,1.76,.222),steel(0x3a4143,.3,.4,.06,0,.82,.22),...sides.map(s=>pipe(0x6a7276,.07,1.5,s*.3,2.4,-.05)),...repeat(4,i=>plainBox(0x6b4a34,.02+.02*(i%2),.3+.14*(i%3),.005,-.34+i*.2,.62,.218))],
  uBreakerOff:[steel(0xa0302a,.12,.34,.1,0,.74,.28,40),["box",0xff4a28,[.07,.07,.02],[.3,.9,.222]]], uBreakerOn:[steel(0xa0302a,.12,.34,.1,0,.94,.28,-40),["box",0x6fe48c,[.07,.07,.02],[.3,.9,.222]]],
  // The beds they slept in, with straps, and the screens between them.
  darkBed:[...sides.flatMap(a=>sides.map(b=>pipe(0x6a7276,.05,.9,a*.46,.45,b*1.0))),...sides.flatMap(b=>[pipe(0x6a7276,.05,.94,0,.95,b*1.0,0,0,90),pipe(0x6a7276,.04,.94,0,.72,b*1.0,0,0,90),...repeat(4,i=>pipe(0x6a7276,.022,.3,i*.2-.3,.82,b*1.0))]),steel(0x59605f,.9,.06,2.0,0,.48,0),canvas(0x9a9784,.86,.16,1.9,0,.59,0,0,1),canvas(0xa9a48c,.6,.12,.36,.03,.71,-.72,0,7),canvas(0x6b7468,.9,.06,.9,.05,.68,.42,0,-6,4),
    ...[-.25,.3].map(z=>strap([[-.5,.5,z],[-.4,.69,z],[0,.71,z],[.4,.69,z],[.5,.5,z]],.07,0x3d3126)),strap([[.46,.55,-.25],[.6,.3,-.2],[.62,.05,-.1]],.06,0x3d3126)],
  darkScreen:[...sides.map(s=>pipe(0x8a918c,.04,1.9,s*.95,.95,0)),pipe(0x8a918c,.04,1.9,0,1.88,0,0,0,90),...sides.map(s=>pipe(0x8a918c,.04,.6,s*.95,.04,0,90)),
    part(skin(repeat(9,i=>{ const x=-.9+i*.225, w=.05*Math.sin(i*1.9), cut=i>5?.5+.16*(i%2):.16; return [[x,1.84,w],[x+.01,1.3,w*1.5],[x-.01,.8,w*1.9],[x,cut,w*2.2]]; }),{sharp:60}),0x8b9284,"cloth"),
    part(skin(repeat(9,i=>{ const x=.9-i*.225, k=8-i, w=.05*Math.sin(k*1.9), cut=k>5?.5+.16*(k%2):.16; return [[x,1.84,w-.01],[x+.01,1.3,w*1.5-.01],[x-.01,.8,w*1.9-.01],[x,cut,w*2.2-.01]]; }),{sharp:60}),0x7f8679,"cloth")],
  darkCart:[...[.35,.85].map(y=>steel(0x8a918c,.9,.05,.55,0,y,0)),...sides.flatMap(a=>sides.map(b=>pipe(0x6a7276,.035,.9,a*.42,.5,b*.24))),...sides.flatMap(a=>sides.map(b=>["ball",0x23282a,[.09,.09,.05],[a*.42,.05,b*.24],[0,0,0],"cloth"])),["tube",0x6d7f78,[.1,.18,.1],[-.25,.97,.05],[0,0,0],"plain"],["tube",0x7a5a34,[.08,.13,.08],[-.08,.945,-.1],[0,0,0],"plain"],steel(0x9aa09c,.3,.04,.2,.22,.9,.05,0,14),canvas(0xa9a48c,.3,.08,.24,.1,.42,0,0,20)],
  darkLampDown:[pipe(0x59605f,.05,1.5,0,.08,0,90,20),["tube",0x454b49,[.4,.08,.4],[.3,.05,.7],[0,0,0],"metal"],part(lathe([[0,.07],[.14,.2],[.17,.21],[.15,.19],[.02,.06]],{n:16,sharp:35,paint:rusty(0x59605f,.4)}),0xffffff,"metal",[-.28,.17,-.74],[80,0,40]),...repeat(7,i=>plainBox(0x9fb4b0,.05,.01,.04,wobble(i,.4)-.3,.012,-.8+wobble(i+3,.3),0,i*40))],
  // ---------- Above the ground ----------
  observatory:[cement(0xa09f95,0,0,0,0,0,0),["tube",0x9a998e,[8.2,3.2,8.2],[0,1.6,0],[0,0,0],"stone"],["tube",0x6f716b,[8.6,.3,8.6],[0,3.2,0],[0,0,0],"stone"],["tube",0x5b5246,[8.24,.6,8.24],[0,.3,0],[0,0,0],"stone"],
    part(lathe([...repeat(13,i=>[3.3+4.0*Math.sin(i/12*1.571),4.05*Math.cos(i/12*1.571)])],{n:40,sharp:22,paint:p=>blend(blend(shade(0x8f958e),shade(0x777d76),step01(.35,.65,noisy(p.x*.35,p.y*.35,p.z*.35,2))),shade(0x6a5238),.7*step01(.56,.72,noisy(p.x*2.2,p.y*.22,p.z*2.2,1.6))*step01(4.05,1.2,p.y-3.2))}),0xffffff,"plain"),
    // The slit stands open, and the big telescope still looks out of it.
    part(sweep(repeat(9,i=>{ const a=.12+i/8*1.32; return [0,3.34+4.04*Math.sin(a),4.09*Math.cos(a)]; }),()=>[[-.62,-.03],[.62,-.03],[.62,.03],[-.62,.03]],{steps:16,side:[1,0,0],sharp:50}),0x0d1011,"plain"),...sides.map(s=>part(sweep(repeat(9,i=>{ const a=.1+i/8*1.36; return [s*.7,3.34+4.06*Math.sin(a),4.11*Math.cos(a)]; }),()=>[[-.08,-.08],[.08,-.08],[.08,.08],[-.08,.08]],{steps:16,side:[1,0,0],sharp:50,paint:rusty(0x6b726e,.5)}),0xffffff,"metal")),
    part(lathe([[0,.34],[.1,.38],[2.6,.42],[2.7,.48],[3.0,.48],[3.0,.4],[2.8,.38]],{n:20,sharp:35,paint:rusty(0x59605f,.3)}),0xffffff,"metal",[0,5.0,1.6],[48,0,0]),
    ...repeat(14,i=>steel(0x59605f,.07,.1,.5,Math.sin(i*.449)*4.15,3.42,Math.cos(i*.449)*4.15,0,i*25.7)),steel(0x4a5154,1.2,2.2,.16,0,1.1,4.06),plainBox(0x2b2e2c,1.0,2.0,.05,0,1.05,4.12),...[-1,1].map(s=>steel(0x6a716f,.06,2.1,.1,s*.56,1.08,4.14)),cement(0x85867f,1.9,.2,1.1,0,.1,4.5),
    ...[1.9,2.8,4.2,5].flatMap((a,i)=>[plainBox(0x14181a,1.1,.8,.1,Math.sin(a)*4.07,1.9,Math.cos(a)*4.07,0,a*57.3),...repeat(3,k=>steel(0x59605f,.04,.84,.05,Math.sin(a)*4.13+Math.cos(a)*(k*.3-.3),1.9,Math.cos(a)*4.13-Math.sin(a)*(k*.3-.3),0,a*57.3))]),
    ...repeat(11,i=>["ball",[0x4d5a34,0x5f6e3f,0x3f4a2c][i%3],[1.0,.6+.3*(i%3),.5],[Math.sin(i*.9+2)*4.1,.3+.35*(i%3),Math.cos(i*.9+2)*4.1],[0,i*51+114,0],"cloth"])],
  telescope:[...repeat(3,i=>pipe(0x59605f,.05,1.3,Math.sin(i*2.1)*.24,.6,Math.cos(i*2.1)*.24,Math.cos(i*2.1)*-20,0,Math.sin(i*2.1)*20)),part(lathe([[0,.05],[.1,.06],[.5,.07],[.55,.11],[1.25,.12],[1.3,.14],[1.42,.14],[1.42,.1]],{n:16,sharp:35,paint:rusty(0x8c918b,.35)}),0xffffff,"metal",[0,1.0,-.45],[58,0,0])],
  // ---------- Its power, on a companion ----------
  nightKit:[part(sweep([[-.112,1.775,-.02],[-.108,1.775,.07],[-.07,1.775,.136],[0,1.775,.156],[.07,1.775,.136],[.108,1.775,.07],[.112,1.775,-.02]],()=>[[-.016,-.006],[.016,-.006],[.016,.006],[-.016,.006]],{steps:16,side:[0,1,0],sharp:40}),0x33291f,"cloth"),...sides.map(s=>part(lathe([[0,.03],[.05,.034],[.055,.04],[.075,.04],[.078,.03]],{n:16,sharp:40,paint:rusty(0x4b524f,.3)}),0xffffff,"metal",[s*.045,1.74,.14],[90,0,0]))],
  nightKitLight:[...sides.map(s=>["tube",0xb8f0a0,[.07,.014,.07],[s*.046,1.745,.218],[90,0,0]])],
  lensProp:[part(sweep([[-.3,.12,-.1],[-.2,.16,.06],[0,.18,.12],[.2,.16,.06],[.3,.12,-.1]],()=>[[-.05,-.012],[.05,-.012],[.05,.012],[-.05,.012]],{steps:16,side:[0,1,0],sharp:40,fine:1,paint:rusty(0x565d5b,.5)}),0xffffff,"metal"),...sides.flatMap(s=>[part(lathe([[0,.09],[.05,.1],[.14,.1],[.16,.12],[.22,.12],[.22,.09]],{n:18,sharp:40,paint:rusty(0x3f4646,.35)}),0xffffff,"metal",[s*.13,.17,.1],[72,0,0]),["tube",0xc9f2b4,[.18,.02,.18],[s*.13,.235,.305],[72,0,0]]]),part(cord([[.3,.12,-.1],[.42,.03,-.2],[.2,.03,-.36],[-.1,.03,-.3]],.03,12),0x1e2324,"plain")],
});
MODELS.observatory.shift();
for (const kind of ["lurkEyes","lurkEyesSlit","lurkEyesBurnt","uFloodOn","uFloodHot","nightKitLight"]) for (const p of MODELS[kind]) { p[4]||=[0,0,0]; p[5]="glow"; }
for (const p of MODELS.lensProp) if (p[1]===0xc9f2b4) p[5]="glow";
for (const kind of ["uBreakerOff","uBreakerOn"]) { const p=MODELS[kind].at(-1); p[4]=[0,0,0]; p[5]="glow"; }
FINDS.lenses.model="lensProp"; FINDS.nightlog.model="doctorNotes";
Object.assign(PROP_SHADOW,{observatory:[4.6,4.6],telescope:[.5,.5]});

// ---------- The Lurker ----------

const lurkLook={ dyes:hue(0x8f8c7e,0x7d817a,0x4e5153,0x1a1817,0x23211e,0x62665f),
  sizes:{[B.chest]:[.98,1.06,1.0],[B.hips]:[.94,1,.94],[B.head]:[1,1,1],[B.armL]:[.95,1.14,.95],[B.armR]:[.95,1.14,.95],[B.foreL]:[1.02,1.26,1.02],[B.foreR]:[1.02,1.26,1.02],[B.thighL]:[1,1.04,1],[B.thighR]:[1,1.04,1],[B.shinL]:[.98,1.05,.98],[B.shinR]:[.98,1.05,.98]} };
function animateLurker(z,dt,time,falling=0) {
  const pose=poseOf(z), size=SETTINGS.zombies.lurker.size, does=falling?"dead":z.does, u=z.whole?clamp01(1-z.t/z.whole):0;
  follow(pose,z,dt,does==="dash"?30:11,falling||does==="dash"||does==="crouch"?0:FIGURE_SCALE*size);
  const go=(name,to,quick=10)=>pose[name]=(pose[name]??to)+(to-(pose[name]??to))*(1-Math.exp(-dt*quick));
  const breath=Math.sin(time*2.3), shake=Math.sin(time*39), sway=Math.sin(pose.phase), left=(z.run||0)%2===0, fast=does==="hunt";
  // stoop, arms at the shoulder, arms out, crouch, head, elbows. It nearly walks on its hands.
  const S={ sleep:[1.25,-.9,.1,.85,.5,-1.3],roar:[-.35,-.9,1.15,.1,-.45,-.7],walk:[1.02,-1.02,.22,.52,-.82,-.42],hunt:[1.14,-1.15,.2,.5,-.9,-.3],crouch:[1.3,-.55-.5*u,.5,.95,-1.02,-.7],dash:[1.28,-2.3,.35,.35,-1.0,-.15],
    rake:[.72,-1.5,.3,.3,-.5,-.35],smash:[u<.6?-.15:.95,u<.6?-2.7:-.7,.25,.2,-.1,-.3],rest:[.95,-.7,.25,.5,-.4,-.5],stunned:[.35,-2.0,.12,.45,.55,-2.05],climb:[-.25,-2.9,.3,.5-.5*u,-.4,-.2],above:[1.3,-1.6,.5,.5,-.3,-.4],drop:[.9,-2.2,.6,.5,-.6,-.4],dead:[.3,-.6,.9,.4,.4,-.4] }[does]||[1.02,-1.02,.22,.52,-.82,-.42];
  const quick=does==="rake"||does==="smash"&&u>.6?24:does==="crouch"?13:10;
  const stoop=go("stoop",S[0],quick), arm=go("armX",S[1],quick), out=go("armZ",S[2]), crouch=go("low",S[3]), nod=go("nod",S[4]), elbow=go("elbow",S[5],quick);
  const lift=stride(pose,{crouch,wide:.1,size}), rough=does==="roar"?.06*shake:does==="crouch"?.02*shake*u:does==="stunned"?.06*Math.sin(time*11):0, twitch=does==="walk"&&Math.sin(time*.83+2)>.93?.5*Math.sin(time*31):0;
  bend(B.hips,.1,.1*sway,.07*Math.cos(pose.phase));
  bend(B.chest,stoop+.05*breath+rough-(z.flinch||0)*.5,.16*sway+(does==="rake"?(left?1:-1)*(u<.55?.55:-.75):0),.07*Math.sin(pose.phase+1)+rough);
  bend(B.head,nod+rough,does==="stunned"?.8*Math.sin(time*6):.16*Math.sin(time*1.1)+twitch,twitch*.6+(does==="walk"?.25*Math.sin(time*.6):0));
  for (const s of sides) { const side=s>0?"L":"R", hit=does==="walk"||does==="hunt"?-.55*s*sway:0, mine=does==="rake" && (s>0)===left, blow=mine?(u<.55?-1.2:.9):0;
    bend(B["arm"+side],arm+hit+.05*breath+blow,0,s*(out+(mine?.5:0))); bend(B["fore"+side],elbow+(mine&&u<.55?-.7:0)+.06*Math.sin(time*2.9+s),0,does==="stunned"?-s*.75:0); }
  hipMove.set(0,lift,0);
  if (pose.feet) plantLegs(pose,lurkLook.sizes,hipMove);
  placeBones(bends,lurkLook.sizes,hipMove);
  const up=does==="climb"?u*u*4.2:does==="above"?4.2:does==="drop"?4.2*(1-u*u):0;
  const root=falling?rootAt(z,pose.yaw,FIGURE_SCALE*size,.2*Math.min(1,falling*2)*size,1.3*smoother(clamp01(falling*1.3))):rootAt(z,pose.yaw,FIGURE_SCALE*size,up), fade=falling?clamp01((falling-2.2)/1.4):0;
  if (fade>=1 || does==="above" && !falling) { if (does==="above") lurkerCues(z,does,u,dt,time,pose.yaw,size); return; }
  const weak=does==="stunned", b=falling?null:bunkerNow();
  drawFigure("dead7",root,{dyes:lurkLook.dyes,parts:0,flash:(z.flinch||0)*(weak?1.6:b&&lightOn(b,z,z.x,z.z)?1:.35),fade});
  strapOn("lurkHead",root,B.head); strapOn("lurkBack",root,B.chest); strapOn("lurkClawL",root,B.foreL); strapOn("lurkClawR",root,B.foreR);
  if (falling) return;
  const e=boneFrames[B.head], eye=eyeAt.set(0,1.735,.24).applyMatrix4(e).applyMatrix4(root);
  if (does!=="sleep") { strapOn(weak?(Math.sin(time*27)>-.3?"lurkEyesBurnt":"lurkEyesSlit"):does==="crouch"?"lurkEyesSlit":"lurkEyes",root,B.head); warmGlow(weak?"lurkBurnt":"lurkEyes",eye.x,eye.y,eye.z,weak?1.15:does==="crouch"?.45+.4*u:.62,weak?0xfff0c8:0xa8e88a,weak?.5:.4); }
  lurkerCues(z,does,u,dt,time,pose.yaw,size);
}
const eyeAt=new THREE.Vector3();
BOSS_LOOKS.lurker=animateLurker;

function lurkerCues(z,does,u,dt,time,yaw,size) {
  const sx=Math.sin(yaw), sz=Math.cos(yaw), c=poseOf(z);
  if (does==="walk" || does==="hunt") {            // you hear it before you see it
    c.clicks=(c.clicks??1)-dt; if (c.clicks<=0) { c.clicks=.9+Math.random()*1.3; bossSound("clicks",z); }
  }
  if (does==="crouch") {
    if (cue(z,"claws",u,.05)) { bossSound("claws",z); dustAt(z.x,.1,z.z,0x9a958a,6,1.5,1.1,.4); }
    if (cue(z,"growl",u,.3)) bossSound("growl",z);
    if (cue(z,"snarl",u,.66)) { bossSound("snarl",z); nearShake(z,.14); }
  }
  if (does==="dash" && Math.random()<.7) dustAt(z.x,.15,z.z,0x9a958a,2,1.2,1.1,.35);
  if (does==="rake" && cue(z,"back"+(z.run||0),u,.04)) bossSound("swish",z);
  if (does==="smash" && cue(z,"up",u,.05)) bossSound("snarl",z);
  if (does==="climb" && cue(z,"up",u,.1)) { bossSound("claws",z); dustAt(z.x,.2,z.z,0x9a958a,6,1.4,1.2,.4); }
  if (does==="above") {
    c.scrape=(c.scrape??0)-dt; if (c.scrape<=0) { c.scrape=.26; bossSound("scrape",z); }
    for (let n=dt*34;n>0;n--) if (Math.random()<n) ceilingGrit(z.x,z.z,.7);
    floorSpot("lurkShade",z.x,z.z,2.6,2.6,0,0x000000,.3);
  }
  if (does==="drop") { if (cue(z,"fall",u,.02)) { bossSound("snarl",z); for (let i=0;i<8;i++) ceilingGrit(z.toX,z.toZ,1.4); } floorSpot("lurkShade",z.toX??z.x,z.toZ??z.z,LURK.land*(1.2+1.2*u),LURK.land*(1.2+1.2*u),0,0x000000,.35+.35*u); }
  if (does==="stunned" && Math.random()<dt*9) sparkAt(z.x+sx*.5,1.5*size,z.z+sz*.5,.8);
  if (options.marks && does==="crouch") { const m=markMesh("strip",flatStrip,0xff3a1c,.3), b=bunkerNow(); let long=1; while (long<LURK.dashLong && !bunkerWall(b,z.x+sx*long,z.z+sz*long,.6)) long+=.5; m.position.set(flatX(z.x),.05,z.z); m.rotation.y=z.angle; m.scale.set(LURK.dashWide*2,1,long); }
  if (options.marks && (does==="above" || does==="drop")) warnDisc(does==="drop"?z.toX:z.x,does==="drop"?z.toZ:z.z,LURK.land,does==="drop"?u:.05);
}

// ---------- Its hall ----------

const floodCones=[];
function floodCone(n) {
  if (!floodCones[n]) { const m=floodCones[n]=new THREE.Mesh(torchBeam.geometry,torchBeam.material.clone()); m.material.uniforms.clock=shared.clock; m.frustumCulled=false; m.renderOrder=3; scene.add(m); marks["floodCone"+n]=m; }
  floodCones[n].visible=true; return floodCones[n];
}
function drawFloods(b,s,time,lights) {
  const boss=bossNow(), hero=game.hero;
  floodsOf(b).forEach((f,n)=>{
    if (Math.hypot(f.x-hero.x,f.z-hero.z)>26) return;
    const now=s.boss==="dead"?9:floodNow(boss,f), sx=Math.sin(f.turn), sz=Math.cos(f.turn);
    instance("uFlood",f.x,0,f.z,f.turn); addMatrix("contact",flatMatrix(f.x,f.z,0,.9,.9,.014));
    if (now<=0) { instance("uFloodGlass",f.x,0,f.z,f.turn); if (now<0) { instance("uFloodHot",f.x,0,f.z,f.turn); if (Math.random()<.05) puff(f.x+sx*.2,2.6,f.z+sz*.2,0x6b6a66,1,.6,.07); } return; }
    const flick=now<1.6?(Math.sin(time*41)>-.2?1:.35):now>FLOOD.on-.35 && s.boss!=="dead"?(Math.sin(time*60)>0?1:.3):1;
    instance("uFloodOn",f.x,0,f.z,f.turn);
    for (const q of sides) warmGlow("flood"+n+q,f.x+sx*.3+sz*q*.4,2.38,f.z+sz*.3-sx*q*.4,2.1,0xffe6b8,.7*flick);
    floorSpot("floodA"+n,f.lx,f.lz,FLOOD.wide*2.35,FLOOD.wide*2.35,0,0xffe9c4,.42*flick,true); floorSpot("floodB"+n,f.lx,f.lz,FLOOD.wide*1.5,FLOOD.wide*1.5,0,0xfff2dc,.22*flick,true);
    const cone=floodCone(n); cone.position.set(flatX(f.x)+sx*.2,2.4,f.z+sz*.2); cone.lookAt(flatX(f.lx)+sx*1.5,.2,f.lz+sz*1.5); cone.scale.set(1.5,1.5,.85); cone.material.uniforms.strength.value=.16*flick;
    if (lights<lampPool.length) { const lamp=lampPool[lights++]; lamp.position.set(flatX(f.lx)-sx*1.6,2.9,f.lz-sz*1.6); lamp.color.setHex(0xfff0d4); lamp.intensity=85*flick; }
  });
  return lights;
}
function drawBreaker(s,i,j,x,z,wall) { const on=s.on?.includes(i+","+j); instance("uBreaker",x,0,z,wall); instance(on?"uBreakerOn":"uBreakerOff",x,0,z,wall); warmGlow("breaker"+i+(on?"on":"off"),x+Math.sin(wall)*.3+Math.cos(wall)*.3,.9,z+Math.cos(wall)*.3-Math.sin(wall)*.3,.6,on?0x6fe48c:0xff4a28,.6); }

Object.assign(SOUNDS,{
  clicks:()=>{ for (let i=0;i<5;i++) hiss(2400+180*(i%2),.018,.16,5,"bandpass",i*(.05+.012*i)); },
  growl:()=>{ tone(62,54,.6,.16,"sawtooth"); tone(66,57,.6,.1,"square"); hiss(300,.6,.1,1.2,"bandpass"); },
  scrape:()=>{ hiss(1900,.1,.1,2.4,"bandpass",0,1100); hiss(500,.07,.08,1,"bandpass",.05); },
  flood:()=>{ tone(1600,500,.05,.14,"square"); hiss(200,.18,.3,.8,"lowpass",.02); tone(100,100,1.2,.07,"sawtooth",.06); tone(200,201,1.2,.04,"square",.06); },
  floodout:()=>{ hiss(5200,.14,.26,2,"bandpass"); tone(900,60,.35,.12,"square"); for (let i=0;i<4;i++) hiss(4200+600*i,.05,.1,4,"bandpass",.08+.06*i); },
  breaker:()=>{ hiss(600,.08,.34,1,"bandpass"); tone(180,90,.12,.24,"square"); tone(50,60,1.4,.1,"sawtooth",.1); },
  dazzled:()=>{ tone(1500,2300,.25,.09,"sawtooth"); tone(1750,700,1.1,.12,"sawtooth",.22); hiss(2600,.9,.2,1.4,"bandpass",.05,900); tone(210,90,1.0,.14,"square",.25); },
  climb:()=>{ hiss(700,.4,.2,1,"bandpass",0,1700); for (let i=0;i<4;i++) hiss(2100,.06,.12,2.4,"bandpass",.1+i*.11); },
  prowl:()=>{ hiss(1300,.12,.16,1.4,"bandpass",0,500); tone(90,60,.16,.14,"triangle"); },
});
