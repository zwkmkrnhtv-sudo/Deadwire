// Draws what sight.js knows: inside a building everything without a straight line to your eyes is dark.
// It is one small picture of the floor plan, laid over the building from above. Every surface looks up
// its own spot in it, so walls, floors and furniture darken together, with a soft edge.

const DARK={ size:128, step:.25, goal:new Uint8Array(128*128), now:new Float32Array(128*128), key:"", busy:false };
DARK.data=new Uint8Array(128*128).fill(255);
shared.sightMap.value=DARK.map=new THREE.DataTexture(DARK.data,DARK.size,DARK.size,THREE.RedFormat);
DARK.map.magFilter=DARK.map.minFilter=THREE.LinearFilter; DARK.map.unpackAlignment=1; DARK.map.needsUpdate=true;
let darkHouse=null;                      // the building it belongs to this frame

function darkenHouse(house,level,base) {
  const eye=eyeIn(house);
  if (!eye || eye.level!==level) return;
  darkHouse={house,eye};
  const {size}=DARK, step=DARK.step=house.under?.5:.25;      // a bunker is bigger, so its picture is coarser
  shared.sightBox.value.set(house.box.x0-2,house.box.z0-2,1/(size*step),1/(size*step));
  shared.sightSpan.value.set(base-(house.under?.7:.12),base+STOREY-.1+(house.under?2:0));
}
// Once a frame, after the buildings: what changed fades in or out within a quarter of a second.
function updateDarkness(dt) {
  if (!darkHouse) { shared.sightSpan.value.set(999,-999); DARK.key=""; return; }
  const {house,eye}=darkHouse, {size,step,goal,now,data}=DARK, floor=house.under?null:floorOf(house,eye.level);
  darkHouse=null;
  const place=house.name+house.kind+eye.level+eye.mine, key=place+Math.round(eye.x*7)+","+Math.round(eye.z*7)+doorsKey(house);
  if (key!==DARK.key) {
    const far=lookAroundIn(house,eye), {box}=house, left=box.x0-2-house.ox, top=box.z0-2-house.oz, w=Math.min(size,(box.x1-box.x0+4)/step), d=Math.min(size,(box.z1-box.z0+4)/step), under=house.under, room=(x,z)=>under?!shutsView(under,Math.round(x/2),Math.round(z/2)):floor.room(Math.round(x/2),Math.round(z/2));
    for (let j=0;j<size;j++) for (let i=0;i<size;i++) {
      const x=(i+.5)*step+left, z=(j+.5)*step+top;
      let seen=1;
      if (i<w && j<d && (under || room(x,z) || eye.mine && (room(x+.4,z) || room(x-.4,z) || room(x,z+.4) || room(x,z-.4)))) {
        const dx=x-eye.x, dz=z-eye.z;
        let turn=Math.atan2(dz,dx)*RAYS/(Math.PI*2); if (turn<0) turn+=RAYS;
        // Five looks side by side, a hand's width apart: that makes the edge soft.
        const off=Math.hypot(dx,dz)-(under && !room(x,z)?2.3:.2), by=Math.min(20,.16/(off+.3)*RAYS/6.283); seen=0;
        for (let k=-2;k<=2;k++) if (off<far[(Math.round(turn+k*by)+RAYS)%RAYS]) seen+=.2;
      }
      goal[j*size+i]=seen;
    }
    if (!DARK.key.startsWith(place)) now.set(goal);
    DARK.key=key; DARK.busy=true;
  }
  if (!DARK.busy) return;
  const by=dt*5; let busy=false;
  for (let k=0;k<now.length;k++) { const off=goal[k]-now[k]; if (off) { now[k]=Math.abs(off)<=by?goal[k]:now[k]+Math.sign(off)*by; busy=true; } data[k]=now[k]*255; }
  DARK.busy=busy; DARK.map.needsUpdate=true;
}
