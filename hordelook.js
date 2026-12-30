// How the climbers and the gas carriers look, and what a gas bottle does when it goes off.

const ROPE_RING=(i,x,y,z,r)=>part(sweep(repeat(15,k=>[x+Math.sin(k*.4488)*r+.012*i,y+Math.cos(k*.4488)*r*1.25,z+.018*i]),()=>circle(5,.014),{steps:18,sharp:80}),[0xa8946a,0x8f7d58,0xb5a277][i%3],"cloth");
const bigHook=s=>[part(sweep([[s*.275,.86,.02],[s*.275,.7,.03],[s*.275,.58,.06],[s*.275,.52,.15],[s*.275,.58,.23],[s*.275,.66,.245]],t=>circle(7,.02*(1-.75*Math.max(0,t-.55)/.45)),{steps:22,sharp:60,fine:1,paint:rusty(0x8a918e,.45)}),0xffffff,"metal"),part(ROUND,0x5a4a34,"cloth",[s*.275,.83,.02],[0,0,0],[.125,.14,.125]),part(ROUND,0x3d3227,"cloth",[s*.275,.79,.02],[0,0,0],[.132,.03,.132])];
const bottle=(x,c)=>[part(lathe([[-.3,.0],[-.3,.075],[-.27,.1],[.2,.1],[.26,.085],[.3,.045],[.31,.03],[.34,.03],[.34,0]],{n:16,sharp:40,paint:rusty(c,.35)}),0xffffff,"metal",[x,1.24,-.27]),steel(0x2b3336,.07,.05,.07,x,1.6,-.27),pipe(0x767d78,.02,.09,x,1.6,-.23,90)];
Object.assign(MODELS,{
  climberL:bigHook(1), climberR:bigHook(-1),
  climberRope:[...repeat(4,i=>ROPE_RING(i,.02,1.24,-.19,.15)),strap([[.13,1.47,-.1],[.1,1.42,.1],[-.02,1.24,.17],[-.15,1.08,.1],[-.17,1.05,-.08]],.05,0x4a3d2c),],
  climberBand:[part(sweep(repeat(13,k=>[Math.sin(k*.5236)*.092,1.745,.045+Math.cos(k*.5236)*.118]),()=>[[-.006,-.022],[.006,-.022],[.006,.022],[-.006,.022]],{steps:18,side:[1,0,0],sharp:40}),0x7a3f2a,"cloth")],
  gasPack:[...bottle(-.105,0xc4622a),...bottle(.105,0xb8551f),steel(0x3a4143,.44,.05,.05,0,1.1,-.2),steel(0x3a4143,.44,.05,.05,0,1.38,-.2),...hazard(.2,.1,-.105,1.3,-.375,4,.02),...hazard(.2,.1,.105,1.3,-.375,4,.02),
    part(cord([[-.105,1.6,-.2],[-.02,1.72,-.18],[.08,1.7,-.2],[.105,1.6,-.2]],.024,12),0x23282a,"plain"),part(cord([[.105,1.6,-.2],[.2,1.52,-.08],[.16,1.4,.13],[.06,1.3,.19]],.024,14),0x23282a,"plain"),...PACK_STRAPS,steel(0x4c5355,.1,.12,.05,.05,1.27,.185)],
  gasLight:[["ball",0xff4a28,[.05,.05,.05],[0,1.72,-.2]],["box",0xff4a28,[.03,.03,.01],[.05,1.3,.215]]],
});
for (const p of MODELS.gasLight) { p[4]||=[0,0,0]; p[5]="glow"; }

// What a kind wears on top of its body. Call it right after the body was drawn.
function drawKindGear(z,time) {
  if (z.kind==="guard") return drawGuardGear(rootM);
  if (z.kind==="climber") { strapOn("climberL",rootM,B.foreL); strapOn("climberR",rootM,B.foreR); strapOn("climberRope",rootM,B.chest); strapOn("climberBand",rootM,B.head); return; }
  if (z.kind!=="gas") return;
  strapOn("gasPack",rootM,B.chest);
  const quick=z.fuse===undefined?2.2:9+10*(1-z.fuse/SETTINGS.zombies.gas.burst.fuse);
  if (Math.sin(time*quick*2.4+(z.look||0))<.2) return;
  strapOn("gasLight",rootM,B.chest);
  glowAt(z.x-Math.sin(z.angle)*.3,elevation(z.x,z.z)+1.8,z.z-Math.cos(z.angle)*.3,z.fuse===undefined?.55:1.3);
}

// Fire, then dust. Bigger than anything else in the yard, so you see it at night too.
const blasts=[];
function startBlast(x,z,reach) {
  blasts.push({x,z,reach,t:0});
  const y=elevation(x,z)>1?1:.6;
  for (let i=0;i<9;i++) dustAt(x+Math.sin(i*.7)*reach*.4,y,z+Math.cos(i*.7)*reach*.4,[0x5a534a,0x7a7064,0x3f3b36][i%3],2,2.6,2.6,.75);
  puff(x,1,z,0xff9a3a,26,11,.14); puff(x,1,z,0x4a4640,18,9,.17);
  if (options.shake) lens.shake=Math.max(lens.shake,.5*Math.max(.2,1-Math.hypot(game.hero.x-x,game.hero.z-z)/26));
}
function drawBlasts(dt) {
  for (let i=blasts.length-1;i>=0;i--) {
    const b=blasts[i]; b.t+=dt;
    if (b.t>.5) { blasts.splice(i,1); continue; }
    const u=b.t/.5, y=elevation(b.x,b.z);
    glowAt(b.x,y+1.2+u,b.z,7*(1-u)); sparkAt(b.x+wobble(i+u*9,.8),1.2+u,b.z+wobble(i+u*7,.8),3.4*(1-u));
    if (i>2) continue;
    const m=markMesh("blast"+i,flatRing(.86,1),0xffb060,.7);
    m.material.opacity=.7*(1-u); m.position.set(flatX(b.x),y+.15,b.z); m.scale.setScalar(.5+b.reach*Math.sqrt(u));
  }
}
