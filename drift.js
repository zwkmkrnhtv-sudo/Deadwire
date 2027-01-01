// Leaves and scraps of paper that the wind carries along. They lie still, a gust lifts them, they tumble and settle again.
// Running through them stirs them up. One mesh for all of them, and it stands still when nobody could see it.

const DRIFT={most:{Low:0,Medium:16,High:30,Ultra:44}, box:13}, driftLeaves=[];
let driftMesh=null;
const DRIFT_COLORS=[0x8a5524,0xa06a28,0x6e4a22,0x94431f,0x7d6a30], PAPER=0xb9b09a;
function setUpDrift() {
  // A leaf: pointed, and folded a little along the middle.
  const shape=new THREE.BufferGeometry(), p=[0,0,-1, .42,.14,-.1, 0,0,1, 0,0,-1, 0,0,1, -.42,.14,-.1];
  shape.setAttribute("position",new THREE.BufferAttribute(new Float32Array(p),3));
  shape.computeVertexNormals();
  driftMesh=new THREE.InstancedMesh(shape,new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),DRIFT.most.Ultra);
  driftMesh.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(DRIFT.most.Ultra*3).fill(1),3);
  driftMesh.frustumCulled=false; driftMesh.count=0;
  scene.add(driftMesh);
}
const gustNow=time=>Math.max(0,Math.sin(time*.43)+.7*Math.sin(time*.97+2)+.3*Math.sin(time*2.3)-.35);      // 0: calm. about 1.5: a strong gust
function newDrift(leaf,x,z,edge) {
  const box=DRIFT.box, a=Math.random()*6.283, far=edge?box*(.85+.15*Math.random()):box*Math.sqrt(Math.random());
  leaf.x=x+Math.sin(a)*far; leaf.z=z+Math.cos(a)*far;
  leaf.ok=!siteInside(leaf.x,leaf.z) && !homeInterior(leaf.x,leaf.z) && ground(leaf.x,leaf.z)!=="puddle";
  const on=leaf.ok?ground(leaf.x,leaf.z):"";
  Object.assign(leaf,{y:0,vx:0,vy:0,vz:0,turn:a,roll:0,spin:0,size:.05+.045*Math.random(),color:DRIFT_COLORS[Math.floor(Math.random()*DRIFT_COLORS.length)]});
  if (on==="hard" && Math.random()<.4) { leaf.color=PAPER; leaf.size*=1.5; }
  return leaf;
}
function drawDrift(hero,below,dt,time) {
  const most=flat || below || levelOf(hero.x)?0:DRIFT.most[look.level]??16;
  driftMesh.visible=most>0;
  if (!most) return;
  while (driftLeaves.length<most) driftLeaves.push(newDrift({},hero.x,hero.z,false));
  driftLeaves.length=most;
  const blow=gustNow(time)*(1+1.2*(weather.storm||0))*(1-.7*weather.rain), speed=poseOf(hero).speed||0;
  for (let i=0;i<most;i++) {
    const leaf=driftLeaves[i];
    if (!leaf.ok || Math.abs(leaf.x-hero.x)>DRIFT.box || Math.abs(leaf.z-hero.z)>DRIFT.box) newDrift(leaf,hero.x,hero.z,true);
    if (!leaf.ok) { driftMesh.setMatrixAt(i,transform.matrix.makeScale(0,0,0)); continue; }
    const own=Math.max(0,blow-.25-.5*((i*.37)%1)), near=Math.hypot(leaf.x-hero.x,leaf.z-hero.z);
    if (near<.7 && speed>2.6 && leaf.y<.1) { leaf.vy=.8+Math.random()*1.2; leaf.vx+=Math.sin(hero.angle)*1.4+Math.random()-.5; leaf.vz+=Math.cos(hero.angle)*1.4+Math.random()-.5; leaf.spin=6; }
    if (own>.35 && leaf.y<.02 && Math.random()<dt*2.2*own) { leaf.vy=.7+Math.random()*1.5*own; leaf.spin=4+Math.random()*6; }
    const air=leaf.y>.015, pull=Math.min(1,dt*(air?1.8:3));
    leaf.vx+=((air?2.1:.35)*own*shared.wind.value-leaf.vx)*pull; leaf.vz+=((air?1.0:.17)*own*shared.wind.value-leaf.vz)*pull;
    if (air) leaf.vy+=(-.75+Math.sin(time*3+i)*.5-leaf.vy)*Math.min(1,dt*2.4);
    leaf.x+=leaf.vx*dt; leaf.z+=leaf.vz*dt; leaf.y=Math.max(0,leaf.y+leaf.vy*dt);
    if (!air) { leaf.vy=Math.max(0,leaf.vy); leaf.spin*=Math.exp(-dt*5); leaf.roll*=Math.exp(-dt*6); } else leaf.roll+=leaf.spin*dt;
    leaf.turn+=leaf.spin*.3*dt;
    if (!(i+Math.floor(time*6)&7) && siteInside(leaf.x,leaf.z)) leaf.ok=false;            // blown against a house
    transform.position.set(leaf.x,elevation(leaf.x,leaf.z)+leaf.y+.035,leaf.z); transform.rotation.set(leaf.roll,leaf.turn,leaf.roll*.6); transform.scale.setScalar(leaf.size*(1.4));
    transform.updateMatrix(); driftMesh.setMatrixAt(i,transform.matrix); driftMesh.setColorAt(i,chipColor.set(leaf.color));
  }
  driftMesh.count=most; driftMesh.instanceMatrix.needsUpdate=driftMesh.instanceColor.needsUpdate=true;
}
// Feet that land hard throw up dust from dry ground, and water from a puddle.
function stirUp(who,foot,speed) {
  const on=ground(foot.x,foot.z);
  if (on==="puddle") { puff(foot.x,.05,foot.z,0x9fb0b4,3,1.5,.03); return; }
  if (speed<3.4 || weather.rain>.15 || on!=="grass" && on!=="gravel") return;
  const s=groundAt(foot.x,foot.z);
  if (s.dirt>.35) dustAt(foot.x,.02,foot.z,0x9a8868,2,.35,.42,.17);
}
