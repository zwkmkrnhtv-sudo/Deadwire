// Where your land ends: a line on the ground, only while you build or look at a property.

MODELS.landLine=[plainBox(0xe0954a,1.5,.05,.09,0,.16,0)];
MODELS.landPost=[timber(0x6d5743,.09,.95,.09,0,.45,0),plainBox(0xe0954a,.11,.14,.11,0,.86,0)];
MODELS.claimPost=[timber(0x5c4a38,.2,2.5,.2,0,1.25,0),timber(0x6d5743,1.1,.5,.07,.42,1.95,.08,0,0,-3),plainBox(0xe0954a,.8,.07,.02,.42,2.05,.125,0,0,-3),plainBox(0xe0954a,.55,.07,.02,.36,1.88,.125,0,0,-3),canvas(0x8a3a2c,.7,.4,.03,.45,2.45,0,0,0,-4),
  ...repeat(6,i=>["rockS",[0x807d74,0x6d6b62][i%2],[.3,.22,.28],[Math.sin(i)*.3,.08,Math.cos(i)*.3],[0,i*50,0],"stone"]),["tube",0x9c8c68,[.26,.1,.26],[0,1.1,0],[0,0,0],"cloth"]];
function drawBorder(id) {
  const land=landOf(id), {x0,x1,z0,z1}=land, h=game.hero, hx=flatX(h.x), near=(x,z)=>Math.hypot(x-hx,z-h.z)<options.distance*.8;
  const line=(x,z,turn,k)=>{ if (!near(x,z) || siteInside(x,z)) return; const y=elevation(x,z); instance("landLine",x,y,z,turn); if (k%4===0) instance("landPost",x,y,z,0); };
  for (let k=0,x=x0;x<=x1;x+=2,k++) for (const z of [z0,z1]) line(x,z,0,k);
  for (let k=0,z=z0;z<=z1;z+=2,k++) for (const x of [x0,x1]) line(x,z,Math.PI/2,k);
}
function drawLand(dt) {
  if (levelOf(game.hero.x)<0) return;
  if (shownLand && (shownLand.left-=dt)<=0) shownLand=null;
  if (shownLand) drawBorder(shownLand.id);
  else if (building()) { const id=landNear(flatX(game.hero.x),game.hero.z); if (id!==null) drawBorder(id); }
}
