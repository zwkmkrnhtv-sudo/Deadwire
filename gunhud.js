// What you see and hear of a gun while you play: rounds left, where the next shot can go, flash, smoke and noise.

// How each one sounds: [low thump from, to, seconds, volume], [crack pitch, seconds, volume], [echo seconds, volume].
const GUN_VOICE={
  pistol:[[190,62,.13,.34],[2300,.07,.42],[.42,.1]], revolver:[[150,44,.2,.44],[1900,.1,.5],[.6,.15]], coach:[[110,32,.28,.55],[1300,.16,.55],[.8,.2]],
  pump:[[118,34,.25,.52],[1450,.14,.55],[.75,.18]], rifle:[[140,38,.22,.48],[2900,.11,.6],[1.1,.2]], carbine:[[165,55,.11,.34],[2500,.06,.42],[.4,.09]], nailer:[[260,120,.05,.16],[3200,.03,.16],[0,0]],
};
Object.assign(SOUNDS,{
  ...Object.fromEntries(Object.entries(GUN_VOICE).map(([key,[low,crack,echo]])=>["fire_"+key,()=>{
    tone(low[0]*(.96+Math.random()*.08),low[1],low[2],low[3],"triangle"); tone(low[0]*.5,low[1]*.7,low[2]*1.5,low[3]*.6,"sine"); hiss(crack[0],crack[1],crack[2],.5,"highpass",0,crack[0]*.5); hiss(700,crack[1]*1.6,crack[2]*.9,.6,"lowpass",0,160);
    if (echo[1]) { hiss(520,echo[0],echo[1],.5,"lowpass",.07,110); hiss(900,echo[0]*.6,echo[1]*.4,.7,"bandpass",.19,240); } }])),
  fire_quiet:()=>{ hiss(1500,.07,.2,.8,"bandpass",0,500); tone(170,80,.07,.14,"triangle"); tone(1400,900,.02,.05,"square",.03); },
  gunclick:()=>{ tone(1700,1200,.025,.07,"square"); hiss(3600,.02,.1,3); },
  magout:()=>{ tone(900,520,.04,.05,"square"); hiss(2400,.05,.13,2.5); hiss(900,.07,.1,2,"bandpass",.09); },
  magin:()=>{ hiss(1300,.05,.18,2); tone(420,230,.05,.1,"triangle"); tone(1500,900,.03,.06,"square",.16); hiss(2900,.04,.15,3,"bandpass",.17); },
  shellin:()=>{ hiss(1700,.04,.15,2.5); tone(520,340,.04,.07,"triangle",.02); },
  pumpgun:()=>{ hiss(1500,.05,.17,2); tone(360,240,.05,.07,"square"); hiss(2100,.06,.17,2,"bandpass",.14); tone(480,300,.05,.07,"square",.14); },
  ricochet:()=>{ tone(2400+Math.random()*900,900,.16,.022,"sine"); hiss(3400,.05,.16,3); },
  mount:()=>{ hiss(2600,.03,.14,3); tone(640,420,.05,.06,"triangle",.05); hiss(3100,.03,.12,3,"bandpass",.12); },
});
const AFTER_SHOT={pump:["pumpgun",.28],rifle:["pumpgun",.42]};

// Called by app.js for every event. True when it was one of ours and nothing else has to make a sound.
const shotFrom=new THREE.Vector3(), casings=[];
function gunEvent({type,x,z,more}) {
  if (type==="gunshot") {
    const quiet=gunOf(held())?.loud<16, voice=more.key==="nailer"?"fire_nailer":quiet?"fire_quiet":"fire_"+more.key;
    playSound(voice,x,z); const after=AFTER_SHOT[more.key]; if (after) setTimeout(()=>{ if (playing) playSound(after[0]); },after[1]*1000);
    recoil=Math.min(.2,.07+more.force*.05); gunKick.up=Math.min(1.5,gunKick.up+.35+more.force*.35);
    kickCamera(-Math.sin(more.angle),-Math.cos(more.angle),.02+.035*more.force);
    const tip=muzzleSpot(); flashAt(tip,quiet || more.key==="nailer"?.14:.34+more.force*.16);
    if (!quiet && more.key!=="nailer") dustAt(tip.x,tip.y-elevation(tip.x,tip.z),tip.z,0xb9b4a8,2,.5,.8,.26);
    if (!["nailer","coach","revolver"].includes(more.key)) throwCasing(more);
    return true;
  }
  // Somebody else shoots: the flash is at their gun, and it only shakes you when it is close.
  if (type==="raidshot") {
    const a=more.angle, y=elevation(x,z)+1.42, tx=flatX(x)+Math.sin(a)*.85, tz=z+Math.cos(a)*.85;
    playSound("fire_"+more.weapon,x,z); flashAt({x:tx,y,z:tz},.5); dustAt(tx,1.42,tz,0xb9b4a8,3,.5,.8,.26);
    return true;
  }
  if (type==="raidaim") { playSound(RAID_ARMS[more]?.loud?"gunclick":"stretch",x,z); return true; }
  if (type==="loading") { playSound(gunOf(held())?.single?"shellin":"magout"); return true; }
  if (type==="loaded") { playSound(gunOf(held())?.single?"shellin":"magin"); return true; }
  if (type==="jam") { playSound("gunclick"); say("Jammed. It needs a gun care kit"); return true; }
  if (type==="mount") { playSound("mount"); return true; }
  if (type==="empty") { playSound("gunclick"); say(more==="arrow"?"No arrows. Make some under Craft.":"No "+itemName(more).toLowerCase()+" left"); return true; }
  if (type==="stick" && more.kind==="round") { sparkAt(x,1.15,z,.35); dustAt(x,1.1,z,0xa79f90,2,.7,.5,.2); playSound("ricochet",x,z); return true; }
  return false;
}
const gunKick={up:0};
function muzzleSpot() {
  if (clock-gunDrawn.at<.2) return shotFrom.copy(gunTip);  const h=game.hero, a=poseOf(h).yaw, far=h.aiming?1.05:.8;
  return shotFrom.set(flatX(h.x)+Math.sin(a)*far-Math.cos(a)*.14,floorAt(h.x,h.z)+(towerOf(h)?TOWER_UP:0)+1.42,h.z+Math.cos(a)*far+Math.sin(a)*.14);
}
function flashAt(at,size) { if (sparks.length<24) sparks.push({x:at.x,y:at.y,z:at.z,size,t:.055}); }
// Empty cases fly off to the right, bounce once and lie there for a while.
function throwCasing({key,angle}) {
  const at=muzzleSpot(), side=angle-1.57, v=1.3+Math.random()*.9;
  if (casings.length>40) casings.shift();
  casings.push({x:at.x-Math.sin(angle)*.6,y:at.y,z:at.z-Math.cos(angle)*.6,vx:Math.sin(side)*v,vz:Math.cos(side)*v,vy:1.7+Math.random(),turn:Math.random()*6,t:0,big:key==="pump"});
}
const offLine=new WeakMap();
function drawGunThings(dt) {
  gunKick.up=Math.max(0,gunKick.up-dt*7);
  for (let i=casings.length-1;i>=0;i--) {
    const c=casings[i], ground=floorAt(c.x+game.hero.x-flatX(game.hero.x),c.z)+.02; c.t+=dt;
    if (c.t>14) { casings.splice(i,1); continue; }
    if (!c.lies) { c.vy-=9.8*dt; c.x+=c.vx*dt; c.y+=c.vy*dt; c.z+=c.vz*dt; c.turn+=dt*17; if (c.y<ground) { c.y=ground; if (c.bounced) c.lies=true; c.bounced=true; c.vy=Math.abs(c.vy)*.3; c.vx*=.4; c.vz*=.4; } }
    instance("casing",c.x,c.y,c.z,c.turn,c.big?1.7:1,c.lies?1.57:c.turn*1.7);
  }
  drawLaser();
  for (const b of game.bullets) if (b.kind==="round") {       // it leaves the muzzle you see, and comes onto its real line within a few meters
    if (!offLine.has(b)) { const tip=muzzleSpot(); offLine.set(b,(tip.x-flatX(game.hero.x))*b.dz-(tip.z-game.hero.z)*b.dx); }
    const aside=offLine.get(b)*Math.max(0,1-(b.gone||0)/7);
    instance("tracer",flatX(b.x)+b.dz*aside,elevation(b.x,b.z)+1.38+(b.up?b.up*Math.max(0,b.left)/b.whole:0),b.z-b.dx*aside,b.angle);
  }
}

// The pointer: a thin line from the gun to the first thing in the way.
const laserWay=new THREE.Matrix4(), laserAt=new THREE.Vector3(), laserTurn=new THREE.Quaternion(), laserSize=new THREE.Vector3(1,1,1), laserTilt=new THREE.Euler(0,0,0,"YXZ");
function drawLaser() {
  const h=game.hero, stack=held();
  if (building() || stack?.on?.side!=="laser" || h.resting>0 || h.dead || h.loading) return;
  const a=h.angle, sin=Math.sin(a), cos=Math.cos(a), range=gunOf(stack).range, up=towerOf(h)?TOWER_UP:0;
  let far=stuckAt(h.x,h.z,h.x+sin*range,h.z+cos*range,up)?.far ?? range;
  for (const list of [game.zombies,raidersNear]) for (const foe of list) {
    const x=foe.x-h.x, z=foe.z-h.z, along=x*sin+z*cos;
    if (foe.hp>0 && along>.5 && along<far && Math.abs(x*cos-z*sin)<.34*Math.max(.7,sizeOf(foe))) far=along-.2;
  }
  const from=clock-gunDrawn.at<.2?gunRail:muzzleSpot(), x1=h.x+sin*far, z1=h.z+cos*far, y1=elevation(x1,z1)+1.2, dx=flatX(x1)-from.x, dy=y1-from.y, dz=z1-from.z, long=Math.hypot(dx,dy,dz);
  if (long<.4) return;
  laserTurn.setFromEuler(laserTilt.set(-Math.asin(dy/long),Math.atan2(dx,dz),0));
  addMatrix("laserLine",laserWay.compose(from,laserTurn,laserSize.set(1,1,long)));
  addMatrix("laserSpot",laserWay.compose(laserAt.set(flatX(x1),y1,z1),laserTurn,laserSize.set(1,1,1)));
}

// ---------- On the screen ----------

const crossAt=new THREE.Vector3(), LOW_LOAD=.34;
function drawGunHud() {
  const h=game.hero, stack=held(), gun=!building() && !h.drives && isGun(stack) && !(h.resting>0) && !h.dead, box=el("ammo"), cross=el("cross");
  box.hidden=!gun; el("guns").hidden=!gun;
  if (!gun) { cross.hidden=true; return; }
  if (!game.armed.told) { game.armed.told=1; say(document.body.classList.contains("touch")?"Tap Aim to aim, Load to load. Tap the number of rounds to change parts":"Hold the right mouse button to aim. "+keyName(keyFor("turnPiece"))+" loads"); }
  const spec=gunOf(stack), l=h.loading, share=(stack.load||0)/spec.mag;
  setText("ammoIn",stack.load||0); setText("ammoLeft"," / "+carried(spec.ammo)); setText("ammoName",l?"Loading":itemName(spec.ammo));
  setBar("ammoBar",l?l.t/l.whole:share); box.classList.toggle("low",!l && share<LOW_LOAD); box.classList.toggle("busy",!!l);
  el("aim").classList.toggle("active",!!input.aiming); el("load").disabled=!!l || share===1 || !carried(spec.ammo);
  // The ring is as wide as the next shot can miss, where the shot goes.
  const show=(h.aiming || input.using || input.attack) && !flat; cross.hidden=!show;
  if (!show) return;
  const far=Math.max(2.5,Math.min(spec.range,Math.hypot(input.aimX-h.x,input.aimZ-h.z))), x=h.x+Math.sin(h.angle)*far, z=h.z+Math.cos(h.angle)*far;
  const on=(px,pz)=>{ crossAt.set(flatX(px),elevation(px,pz)+1,pz).project(camera); return [(crossAt.x+1)/2*innerWidth,(1-crossAt.y)/2*innerHeight]; };
  const [cx,cy]=on(x,z), off=Math.tan(Math.min(.5,(spreadNow(stack,spec)+(spec.pellets>1?spec.spread*(h.aiming?spec.aimed:1):0))/57.3))*far, [ex,ey]=on(x+Math.cos(h.angle)*off,z-Math.sin(h.angle)*off);
  const r=Math.max(9,Math.min(innerWidth*.3,Math.hypot(ex-cx,ey-cy)));
  cross.style.transform=`translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px)`; cross.style.setProperty("--r",r.toFixed(1)+"px"); cross.classList.toggle("steady",h.aiming && h.steady>=1);
}
