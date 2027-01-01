// How a hit looks: whoever gets it bends away from it and swings back, arrows stay in them, and the camera gives a little.
// What a hit does is in impact.js.

const RECOIL={pull:150, calm:13.5, most:1.05};
// Springs that hold somebody upright. A blow kicks them, and they swing back.
function reel(actor,pose,dt) {
  const b=actor.blow;
  if (b && b!==pose.blow) {
    pose.blow=b;
    const k=Math.min(3.4,1+b.force)*4.4, side=b.how==="cut"||b.how==="blunt"?1:.25;
    pose.rvx=(pose.rvx||0)+b.dx*k; pose.rvz=(pose.rvz||0)+b.dz*k; pose.rvs=(pose.rvs||0)+k*.75*side*(actor===game.hero?-1:1);
    if (b.how==="arrow" && dt && SETTINGS.zombies[actor.kind]) stickIn(actor,pose);
  }
  if (!pose.rvx && !pose.rx && !pose.rvz && !pose.rz) return;
  for (let left=dt;left>0;left-=.012) {
    const h=Math.min(left,.012);
    for (const [at,v] of [["rx","rvx"],["rz","rvz"],["rs","rvs"]]) {
      pose[v]=(pose[v]||0)+(-RECOIL.pull*(pose[at]||0)-RECOIL.calm*(pose[v]||0))*h;
      pose[at]=Math.max(-RECOIL.most,Math.min(RECOIL.most,(pose[at]||0)+pose[v]*h));
    }
  }
  if (Math.abs(pose.rx)+Math.abs(pose.rz)+(Math.abs(pose.rvx)+Math.abs(pose.rvz))*.05<.002) pose.rx=pose.rz=pose.rs=pose.rvx=pose.rvz=pose.rvs=0;
}
// The bend, seen from the body: forward, to its left, around, and how much of it in all.
const bent={f:0,l:0,s:0,much:0,vf:0,vl:0};
function bentBy(pose) {
  const s=Math.sin(pose.yaw), c=Math.cos(pose.yaw), x=pose.rx||0, z=pose.rz||0, vx=pose.rvx||0, vz=pose.rvz||0;
  bent.f=x*s+z*c; bent.l=x*c-z*s; bent.s=pose.rs||0; bent.much=Math.min(1,Math.hypot(x,z)*1.6); bent.vf=(vx*s+vz*c)*.045; bent.vl=(vx*c-vz*s)*.045;
  return bent;
}

// ---------- Arrows that stay where they hit ----------

const stuckIn=new WeakMap(), stuckM=new THREE.Matrix4(), stuckTurn=new THREE.Euler();
function stickIn(actor,pose) {
  const list=stuckIn.get(actor)||[], b=actor.blow, turn=Math.atan2(b.dx,b.dz)-pose.yaw, n=(actor.look||0)+list.length*7;
  if (list.length>3) list.shift();
  const back=.2+.05*(n%3);
  list.push(new THREE.Matrix4().compose(new THREE.Vector3(-Math.sin(turn)*back+.05*((n%5)-2)*.6,1.2+.055*(n%5),-Math.cos(turn)*back),new THREE.Quaternion().setFromEuler(stuckTurn.set(.1*((n%3)-1),turn,0,"YXZ")),new THREE.Vector3(.72,.72,.72)));
  stuckIn.set(actor,list);
}
function drawStuck(actor,root) {
  const list=stuckIn.get(actor);
  if (list) for (const m of list) addMatrix("arrow",stuckM.multiplyMatrices(root,boneFrames[B.chest]).multiply(m));
}
const planted=[];                        // in walls and trees
function plantArrow(x,z,bullet) { if (planted.length>14) planted.shift(); planted.push({x:x+Math.sin(bullet.angle)*.12,z:z+Math.cos(bullet.angle)*.12,y:1.05+(bullet.up?bullet.up*bullet.left/bullet.whole:0),angle:bullet.angle,t:0}); }
function drawPlanted(dt) {
  for (let i=planted.length-1;i>=0;i--) { const a=planted[i]; if ((a.t+=dt)>25) { planted.splice(i,1); continue; } instance("arrow",a.x,elevation(a.x,a.z)+a.y-1.05,a.z,a.angle+.16*Math.exp(-a.t*9)*Math.sin(a.t*70)); }
}

// ---------- What flies off, and what you feel ----------

const CLOTH_BITS=[0x6a6255,0x54584c,0x5e4c3e];
function showBlow(foe,x,z,ending=false) {
  const b=foe?.blow;
  if (!b) return;
  const heavy=Math.min(3,b.force), high=b.how==="stab"?1.15:1.3, dust=b.how==="arrow"||b.how==="bullet"?2:3+Math.round(heavy*2);
  burstAlong(x-b.dx*.1,high,z-b.dz*.1,b.dx,b.dz,b.hard?0x8b9290:CLOTH_BITS[(foe.look||0)%3],dust,2.2+heavy*1.1,.05);
  dustAt(x+b.dx*.15,high-.35,z+b.dz*.15,0x8c806c,1+(heavy>1.5),.4,.4+.1*heavy,.15);
  if (b.hard) sparkAt(x-b.dx*.25,high,z-b.dz*.25,.5+.2*heavy);
  if (b.by==="hero" && b.how!=="arrow") kickCamera(b.dx,b.dz,(.05+.05*heavy)*(ending?1.3:1));
}
// Small bits that fly the way the blow went.
function burstAlong(x,y,z,dx,dz,color,count,speed,size) {
  const first=chips.length;
  puff(x,y,z,color,count,1.6,size);
  for (let i=Math.min(first,chips.length);i<chips.length;i++) { const c=chips[i], k=speed*(.35+.8*Math.random()); c.vx+=dx*k; c.vz+=dz*k; c.vy*=.7; c.life*=.8; }
}
const KNOCK_LOOK={wood:[0x8a6a45,6],stone:[0x9a978d,6],metal:[0x8d9294,3]};
function showKnock(x,z,what) {
  const a=game.hero.angle, [color,n]=KNOCK_LOOK[what]||KNOCK_LOOK.wood;
  burstAlong(x-Math.sin(a)*.15,1.1,z-Math.cos(a)*.15,-Math.sin(a),-Math.cos(a),color,n,2.4,.05);
  if (what!=="wood") sparkAt(x-Math.sin(a)*.2,1.1,z-Math.cos(a)*.2,.45);
  kickCamera(-Math.sin(a),-Math.cos(a),.05);
}
// The camera is pushed a few centimetres and comes back by itself. Off when screen shake is off.
const kick={x:0,z:0,vx:0,vz:0};
function kickCamera(dx,dz,far) { if (!options.shake) return; kick.vx+=dx*far*26; kick.vz+=dz*far*26; }
function settleCamera(dt) {
  for (let left=dt;left>0;left-=.012) { const h=Math.min(left,.012); kick.vx+=(-420*kick.x-30*kick.vx)*h; kick.vz+=(-420*kick.z-30*kick.vz)*h; kick.x+=kick.vx*h; kick.z+=kick.vz*h; }
  kick.x=Math.max(-.22,Math.min(.22,kick.x)); kick.z=Math.max(-.22,Math.min(.22,kick.z));
}
