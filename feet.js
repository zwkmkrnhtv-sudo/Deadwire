// Feet that stand where they stand. A foot is put down on one spot of the ground and stays there while the body moves
// over it; then it swings to where it will be needed next. Hips, knees and ankles are bent to fit. This is what keeps
// anybody from sliding, in any direction, on slopes and when they stop or turn.

const GAIT={upper:.41, lower:.39, ankle:.1, hip:.9, half:.1, straight:.788};
// How long a full cycle of two steps is, and for which share of it a foot is down. Running: long steps, feet hardly down.
const cycleLength=(v,k)=>k*Math.min(3.3,.72+.34*v), footDown=(v,k)=>Math.max(.33,Math.min(.66,.66-.045*v/k));
const footFloor=(actor,x,z)=>floorAt(x+actor.x-flatX(actor.x),z);
// Far away nobody can tell, and the old stride costs less.
const FEET_FAR={Low:13,Medium:20,High:34,Ultra:60};
const feetMatter=actor=>Math.abs(flatX(actor.x)-flatX(game.hero.x))+Math.abs(actor.z-game.hero.z)<(FEET_FAR[look.level]||20);
const turnOff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));

function newFeet(pose,actor,scale) {
  const at=s=>({x:flatX(actor.x)+Math.cos(pose.yaw)*s*GAIT.half*scale,z:actor.z-Math.sin(pose.yaw)*s*GAIT.half*scale,y:floorAt(actor.x,actor.z),yaw:pose.yaw,up:false,t:0,s:.4,fromX:0,fromZ:0,fromY:0,toY:0});
  return {go:false,cycle:Math.random(),vx:0,vz:0,hip:0,was:0,ease:1,L:at(1),R:at(-1)};
}
function liftFoot(foot) { foot.up=true; foot.t=0; foot.fromX=foot.x; foot.fromZ=foot.z; foot.fromY=foot.toY=foot.y; foot.fromYaw=foot.yaw; foot.aimed=false; }
// Somewhere between here and the spot it is meant for.
function swingFoot(foot,actor,x,z,yaw,w,high) {
  const e=w*w*(3-2*w);
  if (!foot.aimed || w>.6 && foot.aimed<2) { foot.toY=footFloor(actor,x,z); foot.aimed=w>.6?2:1; }
  foot.x=foot.fromX+(x-foot.fromX)*e; foot.z=foot.fromZ+(z-foot.fromZ)*e;
  foot.y=foot.fromY+(foot.toY-foot.fromY)*w+high*Math.sin(Math.PI*Math.pow(w,.85));
  foot.yaw=foot.fromYaw+turnOff(yaw,foot.fromYaw)*w;
  foot.t=w;
}
function setFoot(foot,actor,x,z,yaw) { foot.up=false; foot.x=x; foot.z=z; foot.y=footFloor(actor,x,z); foot.yaw=yaw; foot.s=0; foot.landed=foot.trod=true; }

// Once per picture, after the body has moved.
function stepFeet(pose,actor,dt,scale,dx,dz) {
  const f=pose.feet||=newFeet(pose,actor,scale), k=Math.sqrt(scale/FIGURE_SCALE), v=pose.speed, ax=flatX(actor.x), az=actor.z, soft=1-Math.exp(-dt*12);
  f.vx+=(dx/dt-f.vx)*soft; f.vz+=(dz/dt-f.vz)*soft; f.was=f.hip; f.ease=1-Math.exp(-dt*(v>5?30:18));
  const cos=Math.cos(pose.yaw), sin=Math.sin(pose.yaw), wide=(GAIT.half+(pose.wide||0))*scale, limp=pose.limp||0;
  const face=pose.yaw+Math.max(-.6,Math.min(.6,pose.way*.8));
  const going=f.go?v>.3:v>.55;
  if (going) {
    const S=cycleLength(v,k), down=footDown(v,k);
    if (!f.go) {                         // the foot that is behind goes first
      f.go=true;
      const ahead=foot=>foot.up?-9:foot.x*f.vx+foot.z*f.vz, left=ahead(f.L)<ahead(f.R), foot=left?f.L:f.R;
      f.cycle=down+.001+(foot.up?foot.t*(1-down):0)+(left?0:.5);
    }
    f.cycle=(f.cycle+Math.hypot(dx,dz)/S)%1;
    const whole=S/Math.max(.3,v);
    for (const s of sides) {
      const foot=s>0?f.L:f.R, u=(f.cycle+(s>0?0:.5))%1, lag=s>0?limp:0, rx=ax+cos*s*wide, rz=az-sin*s*wide;
      const lead=down*whole*(.5-.3*lag);
      if (u<down) { if (foot.up) setFoot(foot,actor,rx+f.vx*(lead-u*whole),rz+f.vz*(lead-u*whole),face); foot.s=u/down; continue; }
      const w=(u-down)/(1-down);
      if (!foot.up) liftFoot(foot);
      const ahead=(1-w)*(1-down)*whole+lead;
      swingFoot(foot,actor,rx+f.vx*ahead,rz+f.vz*ahead,face,w,Math.min(.26,.035+.03*v)*k*(1-.95*lag));
    }
    return;
  }
  f.go=false;
  // Standing: a foot only moves when it no longer fits under the body, one after the other.
  let worst=null, most=.135;
  for (const s of sides) {
    const foot=s>0?f.L:f.R, rx=ax+cos*s*wide+f.vx*.12, rz=az-sin*s*wide+f.vz*.12, yaw=pose.yaw+s*.1;
    if (foot.up) {
      const w=Math.min(1,foot.t+dt/(.26*k));
      if (w>=1) { setFoot(foot,actor,rx,rz,yaw); foot.s=.4; } else swingFoot(foot,actor,rx,rz,yaw,w,.06*k);
      worst=null; most=9; continue;
    }
    foot.s+=(.4-foot.s)*soft;
    const off=Math.max(Math.hypot(foot.x-rx,foot.z-rz)/scale,Math.abs(turnOff(yaw,foot.yaw))*.24);
    if (off>most) { most=off; worst=foot; }
  }
  if (worst && !f.L.up && !f.R.up) liftFoot(worst);
}

// How far the hips come down, so that the legs reach.
function hipsOver(pose,crouch,run) {
  const f=pose.feet, scale=pose.scale, cos=Math.cos(pose.yaw), sin=Math.sin(pose.yaw);
  let low=-(.8-(.41*Math.cos(.9*crouch)+.39*Math.cos(.85*crouch)))-.012;
  for (const s of sides) {
    const foot=s>0?f.L:f.R;
    if (foot.up && foot.t>.12 && foot.t<.9) continue;
    const dx=(foot.x-pose.x0)/scale, dz=(foot.z-pose.z)/scale, far=Math.hypot(dx*cos-dz*sin-s*.095,dx*sin+dz*cos);
    low=Math.min(low,(foot.y-pose.ground)/scale+GAIT.ankle+heelUp(foot,pose).up+Math.sqrt(Math.max(.1,GAIT.straight**2-far*far))-GAIT.hip);
  }
  f.hip=f.was+(Math.max(-.5,low)-f.was)*f.ease;
  return f.hip+run*.035*Math.abs(Math.sin(pose.phase));
}
// At the end of a step the heel comes up and the foot rolls over the toes.
const heel={turn:0,up:0,on:0};
function heelUp(foot,pose) {
  const quick=Math.min(1,pose.speed/2.4);
  if (foot.up) { const w=foot.t; heel.turn=quick*(.75*(1-Math.min(1,w*1.7))-.28*Math.max(0,w*2-1)); heel.up=.1*Math.sin(Math.max(0,heel.turn))*(1-w); heel.on=0; return heel; }
  const e=Math.max(0,(foot.s-.55)/.45), toes=Math.max(0,1-foot.s*6);
  heel.turn=quick*(.75*e*e-.28*toes);
  heel.up=Math.max(0,.13*Math.sin(heel.turn)); heel.on=heel.turn>0?.13*(1-Math.cos(heel.turn))+.02*e:0;
  return heel;
}

// Thigh, shin and foot of both legs. The hips must be bent already, move is where they go.
const ikHips=new THREE.Quaternion(), ikD=new THREE.Vector3(), ikDown=new THREE.Vector3(0,-1,0), ikX=new THREE.Vector3(1,0,0), ikY=new THREE.Vector3(0,1,0), ikQ=new THREE.Quaternion(), ikR=new THREE.Quaternion();
function plantLegs(pose,sizes,move) {
  const f=pose.feet, scale=pose.scale, cos=Math.cos(pose.yaw), sin=Math.sin(pose.yaw), [hx,hy]=JOINTS[B.hips], hips=sizes?.[B.hips];
  ikHips.copy(bends[B.hips]).invert();
  for (const s of sides) {
    const side=s>0?"L":"R", foot=s>0?f.L:f.R, thigh=B["thigh"+side], shin=B["shin"+side], jx=JOINTS[thigh][0]*(hips?hips[0]:1), jy=hy+(JOINTS[thigh][1]-hy)*(hips?hips[1]:1);
    const up=GAIT.upper*(sizes?.[thigh]?.[1]??1), low=GAIT.lower*(sizes?.[shin]?.[1]??1), h=heelUp(foot,pose);
    const dx=(foot.x-pose.x0)/scale, dz=(foot.z-pose.z)/scale, turn=turnOff(foot.yaw,pose.yaw);
    // From the hip to the ankle, in the frame of the turned hips.
    ikD.set(dx*cos-dz*sin+Math.sin(turn)*h.on-hx-move.x,(foot.y-pose.ground)/scale+GAIT.ankle+h.up-hy-move.y,dx*sin+dz*cos+Math.cos(turn)*h.on-move.z).applyQuaternion(ikHips);
    ikD.x-=jx-hx; ikD.y-=jy-hy;
    const far=Math.max(.3,Math.min(up+low-.004,ikD.length()));
    ikD.normalize();
    const knee=Math.PI-Math.acos(Math.max(-1,Math.min(1,(up*up+low*low-far*far)/(2*up*low)))), open=Math.acos(Math.max(-1,Math.min(1,(up*up+far*far-low*low)/(2*up*far))));
    bends[thigh].setFromUnitVectors(ikDown,ikD).multiply(ikQ.setFromAxisAngle(ikX,-open));
    bends[shin].setFromAxisAngle(ikX,knee);
    // The foot lies flat, whatever the leg does.
    ikR.copy(bends[B.hips]).multiply(bends[thigh]).multiply(bends[shin]).invert();
    bends[B["foot"+side]].copy(ikR).multiply(ikQ.setFromAxisAngle(ikY,Math.max(-.8,Math.min(.8,turn)))).multiply(ikQ.setFromAxisAngle(ikX,h.turn));
  }
}
