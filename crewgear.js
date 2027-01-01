// What companions wear: salvaged steel, webbing, leather and a small light, strapped on so that it bends with the body.
// The kit is a figure of its own in livingpeople.js, made in tools/people. Each module shows its part of it.
const KIT={ drive:1, frame:3, grip:4, worker:5, sensor:6, scout:7, hauler:8, cargo:9, guard:10, team:11, medic:12 };
const KIT_TEAMS=hue(0x808080,0xb0532f,0x4f7f8a,0xb7a55e), KIT_LIGHT=[new THREE.Color(.75,1.5,.42),new THREE.Color(1.9,.42,.12)];      // green: fine. red: worn out
function kitParts(f) {
  let on=0;
  for (const m of f.modules||[]) if (KIT[m] && !(m==="hauler" && f.modules.includes("cargo")) && !(m==="scout" && f.modules.some(k=>k==="hauler"||k==="cargo"))) on+=2**KIT[m];
  if (f.modules?.includes("tender") && !f.modules.includes("worker")) on+=2**KIT.worker;        // the same tool belt and apron
  if (f.role==="Guard" && !f.modules?.includes("sensor")) on+=2**KIT.guard;
  if (f.team) on+=2**KIT.team;
  return on;
}
function wearKit(f,root) {
  const near=Math.hypot(f.x-game.hero.x,f.z-game.hero.z)<look.fullBody, kind=near?"crewkit":"crewkitFar";
  if (!FIGURES[kind]) return;            // still on its way
  const team=KIT_TEAMS[f.team||0];
  drawFigure(kind,root,{dyes:[team,team,team,team,team,KIT_LIGHT[f.condition>0?0:1]],parts:kitParts(f)});
}

// ---------- A photo for the menu ----------

const portraits=new Map();
const portraitKey=c=>c.name+c.look+c.modules.join()+(c.team||0);
// Taken of the real one, where it stands. Kept until it wears something else.
function portraitOf(c) {
  const day=portraitKey(c), key=day+(game.phase==="day"?"":" night"), old=portraits.get(day) || portraits.get(key);   // by daylight it gets a better one
  if (old || flat || c.away || gap(c,game.hero)>16 || !sameRoom(c,game.hero) || !inView(c.x,c.z)) return old||"";
  const eye=camera.position.clone(), turn=camera.quaternion.clone(), fov=camera.fov, near=camera.near, yaw=poseOf(c).yaw, y=floorAt(c.x,c.z), x=flatX(c.x);
  const who=shared.hero.value.clone();
  camera.position.set(x+Math.sin(yaw+.35)*2.6,y+1.6,c.z+Math.cos(yaw+.35)*2.6);
  camera.lookAt(x,y+1.45,c.z); camera.fov=27; camera.near=1.75; camera.updateProjectionMatrix();
  shared.hero.value.set(900,0,900);
  renderScene();
  const from=renderer.domElement, small=document.createElement("canvas"), side=Math.min(from.width,from.height);
  small.width=small.height=160;
  small.getContext("2d")?.drawImage(from,(from.width-side)/2,(from.height-side)/2,side,side,0,0,160,160);
  camera.position.copy(eye); camera.quaternion.copy(turn); camera.fov=fov; camera.near=near; camera.updateProjectionMatrix();
  shared.hero.value.copy(who);
  pictureTaken=true;                     // so the menu draws the waiting scene again
  const picture=small.toDataURL("image/jpeg",.8);
  if (portraits.size>60) portraits.clear();
  portraits.set(key,picture);
  return picture;
}
