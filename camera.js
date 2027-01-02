// The camera. It looks down at an angle, follows the player, turns, tilts and zooms.
// Everything about how the game is framed is in this file, so another camera can take its place later.

const lens={
  x:0, z:4,                              // the spot it follows, a little behind the player
  up:0,                                  // how high above the land: stairs and floors
  yaw:0, yawGoal:0,                      // which way it looks, in radians. 0 looks north.
  shake:0,                               // a knock when the house is hit
  toEyeX:0, toEyeZ:1,                    // from the player to the camera, on the ground
  tilt:.88,
  leadX:0, leadZ:0,                      // it looks a little ahead of where you go
  drive:0,                               // the faster the car, the further back
  sightX:0, sightZ:0, sight:0,           // and further out the way you aim. A scope takes it further still
  bossX:0, bossZ:0, boss:0,               // in a boss fight it keeps the boss in the picture too
  zoom:0, close:.93,                     // eased, so nothing jumps. close: nearer in small rooms
};
const LENS=29;                           // a long lens from far away: buildings stand straight, and the world reads like a map
const ZOOM={least:.5, most:2.15}, TILT={least:38, most:72};
const setZoom=v=>{ options.zoom=Math.max(ZOOM.least,Math.min(ZOOM.most,v)); };
const setTilt=v=>{ options.tilt=Math.max(TILT.least,Math.min(TILT.most,v)); };
const turnCamera=by=>{ lens.yawGoal+=by; };

function resetCamera() {
  const who=guideNow()||game.hero;
  lens.x=flatX(who.x); lens.z=who.z; lens.up=stepUp(who.x,who.z)+(towerOf(who)?TOWER_UP:0);
  lens.shake=lens.leadX=lens.leadZ=lens.bossX=lens.bossZ=lens.boss=0;
}
// The boss that is up and fighting you in this room, if there is one.
const BOSS_VIEW={ share:.42, most:5, back:.2 };      // how far the picture moves toward it, and how far it steps back
function bossInPicture(who) {
  if (!levelOf(who.x)) { const d=droverNow(); return d?.does && Math.hypot(d.x-who.x,d.z-who.z)<15?d:null; }
  const b=isUnder(who.x)?bunkerNow():null, z=b && bossNow();
  return z && z.does!=="sleep" && bunkerState(b.key).boss==="awake" && Math.hypot(z.x-who.x,z.z-who.z)<24 ? z : null;
}
function moveCamera(dt) {
  const who=guideNow()||game.hero, follow=1-Math.exp(-dt*options.sensitivity);
  const at=flatX(who.x);
  if (Math.hypot(at-lens.x,who.z-lens.z)>60) resetCamera();
  const high=towerOf(who)?TOWER_UP:0;
  lens.high=(lens.high||0)+((high?1:0)-(lens.high||0))*(1-Math.exp(-dt*3));       // on the watchtower you see further
  lens.up+=(stepUp(who.x,who.z)+high-lens.up)*(1-Math.exp(-dt*8));
  const housed=siteInside(who.x,who.z)||(homeInterior(who.x,who.z)?homeHouse():null), feet=poseOf(who).feet, early=1-Math.exp(-dt*2.2), ahead=(housed?.1:.27), car=carNow(), pace=car?Math.max(-7,Math.min(17,car.v)):0, lead=car?Math.max(-.5,pace*(.36+1/options.sensitivity)):0;
  const wantX=car?Math.sin(car.angle)*lead:feet?.go?feet.vx*ahead:0, wantZ=car?Math.cos(car.angle)*lead:feet?.go?feet.vz*ahead:0;
  lens.leadX+=(wantX-lens.leadX)*early; lens.leadZ+=(wantZ-lens.leadZ)*early; lens.drive+=((car?.18+Math.abs(pace)*.028:0)-lens.drive)*(1-Math.exp(-dt*1.6));
  // Aiming: from your eyes to where the shot goes. In rooms and bunkers only a little, or you would look through walls.
  let out=who.aiming?(gunOf(held())?.view||2)*(housed||isUnder(who.x)?.35:1)*(.45+.55*(who.steady||0)):0; const calmly=1-Math.exp(-dt*(out?4.5:7));
  if (out) {                             // never so far that you leave the picture yourself: most of its half width to the side, less up and down
    const half=Math.tan(LENS/2*Math.PI/180)*29.5*(1+.02*lens.sight)*lens.zoom*(camera.aspect<1?1.26:1), side=Math.abs(Math.sin(who.angle)*lens.toEyeZ-Math.cos(who.angle)*lens.toEyeX), deep=Math.sin(who.angle)*lens.toEyeX+Math.cos(who.angle)*lens.toEyeZ;
    out=Math.min(out,.8*half*camera.aspect/Math.max(.01,side),(deep>0?.72:.56)*half/Math.sin(lens.tilt)/Math.max(.01,Math.abs(deep)));
  }
  lens.sightX+=(Math.sin(who.angle)*out-lens.sightX)*calmly; lens.sightZ+=(Math.cos(who.angle)*out-lens.sightZ)*calmly; lens.sight+=(out-lens.sight)*calmly;
  const foe=bossInPicture(who), toX=foe?foe.x-who.x:0, toZ=foe?foe.z-who.z:0, apart=Math.hypot(toX,toZ), shift=foe?Math.min(BOSS_VIEW.most*(camera.aspect<1?.7:1),apart*BOSS_VIEW.share)/Math.max(.01,apart):0, slowly=1-Math.exp(-dt*2.4);
  lens.bossX+=(toX*shift-lens.bossX)*slowly; lens.bossZ+=(toZ*shift-lens.bossZ)*slowly; lens.boss+=((foe?Math.min(1,apart/12):0)-lens.boss)*slowly;
  lens.x+=(at+lens.leadX+lens.sightX+lens.bossX-lens.x)*follow;
  lens.z+=(who.z+lens.leadZ+lens.sightZ+lens.bossZ-lens.z)*follow;
  lens.yaw+=(lens.yawGoal-lens.yaw)*(1-Math.exp(-dt*9));
  if (Math.abs(lens.yawGoal-lens.yaw)<1e-4) lens.yaw=lens.yawGoal;
  lens.shake=Math.max(0,lens.shake-dt);
  lens.tilt=options.tilt*Math.PI/180;
  lens.toEyeX=Math.sin(lens.yaw); lens.toEyeZ=Math.cos(lens.yaw);
  indoors+=((housed?1:0)-indoors)*(1-Math.exp(-dt*5));
  // A cottage is seen from closer than a factory hall.
  if (housed) { const b=housed.box, big=b?Math.max(b.x1-b.x0,b.z1-b.z0):10; lens.close+=(.8+.13*Math.max(0,Math.min(1,(big-9)/13))-lens.close)*(1-Math.exp(-dt*4)); }
  lens.zoom=lens.zoom && dt?lens.zoom+(options.zoom-lens.zoom)*(1-Math.exp(-dt*12)):options.zoom;
  const far=29.5*(1-(1-lens.close)*indoors)*(1+.3*lens.high+.02*lens.sight+BOSS_VIEW.back*lens.boss+lens.drive)*lens.zoom*(camera.aspect<1?1.26:1);        // stand back on a tall phone screen
  const flat=far*Math.cos(lens.tilt), up=far*Math.sin(lens.tilt);
  const jolt=(options.calm?0:lens.shake)*Math.sin(lens.shake*90)*.8, level=isUnder(who.x)?0:landHeight(lens.x,lens.z)+lens.up;
  const low=camera.aspect<1?1.9:0;        // on an upright phone your thumbs cover the lower part, so you stand a little higher
  const covered=!housed && !isUnder(who.x) && behindHouse(who);
  shared.hole.value+=((covered?1:0)-shared.hole.value)*(1-Math.exp(-dt*5));
  settleCamera(dt);
  const jx=jolt*lens.toEyeZ+lens.toEyeX*low+kick.x, jz=-jolt*lens.toEyeX+lens.toEyeZ*low+kick.z;
  camera.position.set(lens.x+jx+lens.toEyeX*(flat-.5),level+up,lens.z+jz+lens.toEyeZ*(flat-.5));
  camera.lookAt(lens.x+jx-lens.toEyeX*.5,level,lens.z+jz-lens.toEyeZ*.5);
  shared.hero.value.set(at,elevation(who.x,who.z)+1.1+high,who.z);
  readView();
}
// Is there a building between you and the camera? Then the hole you see yourself through gets wide enough to fight in.
function behindHouse(who) {
  const x=flatX(who.x), z=who.z, rise=Math.tan(lens.tilt);
  for (let d=1;d<9;d+=1) {
    const a=x+lens.toEyeX*d, b=z+lens.toEyeZ*d, house=siteInside(a,b);
    if (house && 1.1+d*rise<3.1*house.plan.floors.filter((f,i)=>i+house.plan.low>=0).length+2.4) return true;
  }
  return false;
}
// What the camera can see, to leave out the rest. spare is in metres: how far something may reach in from outside,
// with its size and its shadow.
const view={on:false, across:new THREE.Vector3(), above:new THREE.Vector3(), ahead:new THREE.Vector3(), wide:1, high:1};
function readView() {
  camera.updateMatrixWorld();
  camera.matrixWorld.extractBasis(view.across,view.above,view.ahead);
  view.high=Math.tan(camera.fov*Math.PI/360)*1.02; view.wide=view.high*camera.aspect; view.on=true;
}
function onScreen(x,y,z,spare=9) {
  const e=camera.position, a=x-e.x, b=y-e.y, c=z-e.z, {across,above,ahead}=view, deep=-(a*ahead.x+b*ahead.y+c*ahead.z);
  return !view.on || Math.abs(a*across.x+b*across.y+c*across.z)<deep*view.wide+spare && Math.abs(a*above.x+b*above.y+c*above.z)<deep*view.high+spare;
}
// Turns "up on the screen" into a direction on the map.
function screenToWorld(x,z) {
  const s=Math.sin(lens.yaw), c=Math.cos(lens.yaw);
  return [x*c+z*s, z*c-x*s];
}
// How far a spot lies toward the camera, seen from the player. Behind the camera is a big number.
const towardEye=(dx,dz)=>dx*lens.toEyeX+dz*lens.toEyeZ;

// Where on the ground (or at a height above it) is this spot on the screen?
const ray=new THREE.Raycaster(), plane=new THREE.Plane(new THREE.Vector3(0,1,0),0), spot=new THREE.Vector3();
function groundUnder(screenX,screenY,height) {
  const page=PAGE*levelOf(game.hero.x), floor=siteInside(game.hero.x,game.hero.z)||isUnder(game.hero.x)?elevation(game.hero.x,game.hero.z):null;
  if (flat) return { x:game.hero.x+(screenX/innerWidth-.5)*20, z:game.hero.z+(screenY/innerHeight-.5)*20 };
  ray.setFromCamera(new THREE.Vector2((screenX/innerWidth)*2-1,1-(screenY/innerHeight)*2),camera);
  plane.constant=-height;
  for (let i=0;i<3;i++) {
    if (!ray.ray.intersectPlane(plane,spot)) return null;
    plane.constant=-height-(floor===null?landHeight(spot.x,spot.z):floor);
  }
  if (!ray.ray.intersectPlane(plane,spot)) return null;
  spot.x+=page;
  return spot;
}
