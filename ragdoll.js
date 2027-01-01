// Bodies that fall. Thirteen points held together by their bones, pulled down by their own weight, stopped by the
// ground and by walls. It only shows what the rules decided: nobody is hurt or moved by it. A body that has come to
// rest is not worked out any more, so a field full of them costs nothing but the drawing.

// pelvis left and right, shoulders, head, elbows, hands, knees, feet
const RAG_REST=[[.095,.9,0],[-.095,.9,0],[.186,1.425,-.008],[-.186,1.425,-.008],[0,1.69,.02],[.224,1.142,-.016],[-.224,1.142,-.016],[.24,.85,0],[-.24,.85,0],[.1,.49,.005],[-.1,.49,.005],[.102,.1,-.01],[-.102,.1,-.01]];
const RAG_THICK=[.115,.115,.105,.105,.105,.05,.05,.045,.045,.07,.07,.075,.075];
// Two points and how close and how far they may be, as a share of how far they are when somebody stands.
const RAG_LINKS=[[0,1,1,1],[2,3,1,1],[0,9,1,1],[1,10,1,1],[9,11,1,1],[10,12,1,1],[2,5,1,1],[3,6,1,1],[5,7,1,1],[6,8,1,1],
  [0,2,.9,1.01],[1,3,.9,1.01],[0,3,.91,1.02],[1,2,.91,1.02],[4,2,.93,1.02],[4,3,.93,1.02],[4,0,.87,1.03],[4,1,.87,1.03],
  [0,11,.5,9],[1,12,.5,9],[2,7,.45,9],[3,8,.45,9],[9,10,.7,4],[11,12,.8,6],[9,2,.62,9],[10,3,.62,9],[9,4,.5,9],[10,4,.5,9],[5,1,.55,9],[6,0,.55,9],[7,4,.35,9],[8,4,.35,9]]
  .map(([a,b,least,most])=>{ const d=Math.hypot(...[0,1,2].map(k=>RAG_REST[a][k]-RAG_REST[b][k])); return [a,b,d*least,d*most]; });
const RAG={step:1/60, pull:11.5, air:.992, tries:6, life:12, fade:1.5};
const RAG_MOST={Low:3,Medium:6,High:12,Ultra:18}, RAG_LYING={Low:10,Medium:18,High:30,Ultra:44};

const ragged=[];                         // the dead. Those who get up again are kept with their owner
const downBodies=new WeakMap();
let ragWorld=null;
// An older save knows nothing of who fell after it.
function tidyBodies() {
  if (ragWorld===game) return;
  ragWorld=game; ragged.length=0; fallen.length=0;
}
const ragLive=()=>ragged.reduce((n,b)=>n+!b.still,0);

// ---------- Making one ----------

const ragP=new THREE.Vector3();
// Where the thirteen points are in the pose that was just set (placeBones), in the world.
function posedPoints(root,out=new Float32Array(39)) {
  const at=(i,bone,[x,y,z])=>{ ragP.set(x,y,z).applyMatrix4(boneFrames[bone]).applyMatrix4(root); out[i*3]=ragP.x; out[i*3+1]=ragP.y; out[i*3+2]=ragP.z; };
  const R=RAG_REST;
  at(0,B.hips,R[0]); at(1,B.hips,R[1]); at(2,B.chest,R[2]); at(3,B.chest,R[3]); at(4,B.head,R[4]); at(5,B.armL,R[5]); at(6,B.armR,R[6]); at(7,B.foreL,R[7]); at(8,B.foreR,R[8]);
  at(9,B.thighL,R[9]); at(10,B.thighR,R[10]); at(11,B.shinL,R[11]); at(12,B.shinR,R[12]);
  return out;
}
function makeBody(actor,points,scale) {
  const shift=actor.x-flatX(actor.x), p=points.slice();
  const body={actor,p,q:p.slice(),scale,shift,t:0,left:0,still:0,quiet:0,landed:false,ask:0,near:true,ground:new Float32Array(13),turn:0};
  for (let i=0;i<13;i++) body.ground[i]=ragFloor(body,i);
  return body;
}
const ragFloor=(body,i)=>floorAt(body.p[i*3]+body.shift,body.p[i*3+2]);
// Sets it moving: as fast as it walked, and a push that is strongest where the blow met it.
function pushBody(body,{dx=0,dz=0,force=.4,how="blunt"}={},vx=0,vz=0) {
  const {p,q,actor}=body, size=body.scale/FIGURE_SCALE, hard=Math.min(3.5,(how==="arrow"||how==="bullet"?.8:1)+force*.85), h=RAG.step;
  const low=how==="stab"||how==="arrow"?1.05:how==="blunt"&&force>2?1.15:1.3, side=(actor.look||0)%2?1:-1, base=body.ground[11];
  for (let i=0;i<13;i++) {
    const high=Math.max(0,(p[i*3+1]-base)/size), near=high>low?1:Math.exp(-(((high-low)/.4)**2)), much=hard*(.12+.88*near), spin=(how==="cut"||how==="blunt"?.55:.2)*hard*side*(i===2||i===5||i===7?1:i===3||i===6||i===8?-1:0);
    q[i*3]=p[i*3]-(vx+dx*much+dz*spin*.4)*h; q[i*3+2]=p[i*3+2]-(vz+dz*much-dx*spin*.4)*h;
    q[i*3+1]=p[i*3+1]-(near*Math.min(1.3,force*.34)-.2)*h;
  }
  body.still=0; body.quiet=0; body.stiff=body.t+((actor.look||0)%4?.3:0);      // most keep their legs straight for a moment and topple, some fold up
}

// ---------- One step ----------

const ragShut=(x,z)=>{ if (siteWall(x,z,.03) || solidNode(x,z,.03)) return true; const s=solidAt(x,z,.05); return s==="house"?homeWall(x,z,.03):!!s; };
const ragHit={down:0};                   // how hard something heavy met the ground in this step
function stepBody(body) {
  const {p,q,scale,ground,shift}=body, fall=RAG.pull*RAG.step*RAG.step;
  let moved=0;
  // Is there anything to bump into at all? Asked a few times a second, so a body in an open field costs next to nothing.
  if (body.ask--<=0) { body.ask=7; const mx=(p[0]+p[6])/2+shift, mz=(p[2]+p[8])/2; body.near=[[0,0],[.9,0],[-.9,0],[0,.9],[0,-.9],[.65,.65],[-.65,.65],[.65,-.65],[-.65,-.65]].some(([a,b])=>walkBlocked(mx+a*scale,mz+b*scale,.5) || Math.abs(floorAt(mx+a,mz+b)-ground[0])>.25); }
  for (let i=0;i<13;i++) {
    const a=i*3, x=p[a], y=p[a+1], z=p[a+2], thick=RAG_THICK[i]*scale, lies=y-ground[i]<thick+.012, keep=lies?.6:RAG.air;
    let vx=(x-q[a])*keep, vz=(z-q[a+2])*keep, vy=Math.max(-.15,Math.min(.07,(y-q[a+1])*RAG.air))-fall;
    const fast=Math.hypot(vx,vz); if (fast>.075) { vx*=.075/fast; vz*=.075/fast; }       // nobody flies
    let nx=x+vx, nz=z+vz, g=ground[i];
    if (fast>.001) {
      g=floorAt(nx+shift,nz);
      const shut=(u,v,level)=>body.near && (level>y+.3 || ragShut(u+shift,v));
      if (shut(nx,nz,g) && !ragShut(x+shift,z)) {              // along the wall, or not at all
        if (!shut(nx,z,floorAt(nx+shift,z))) nz=z; else if (!shut(x,nz,floorAt(x+shift,nz))) nx=x; else { nx=x; nz=z; }
        g=floorAt(nx+shift,nz);
      }
      ground[i]=g;
    }
    let ny=y+vy;
    q[a]=x; q[a+1]=y; q[a+2]=z;
    if (ny<g+thick) { if (i<5) ragHit.down=Math.max(ragHit.down,-vy); ny=g+thick; q[a+1]=ny; }
    p[a]=nx; p[a+1]=ny; p[a+2]=nz;
  }
  holdTogether(body,RAG.tries);
  for (let i=0;i<13;i++) {
    const a=i*3, least=ground[i]+RAG_THICK[i]*scale;
    for (const k of [a,a+1,a+2]) p[k]=Math.max(q[k]-.15,Math.min(q[k]+.15,p[k]));
    // The bones must not pull anybody into a wall either.
    if (body.near && ragShut(p[a]+shift,p[a+2]) && !ragShut(q[a]+shift,q[a+2])) { if (!ragShut(p[a]+shift,q[a+2])) p[a+2]=q[a+2]; else if (!ragShut(q[a]+shift,p[a+2])) p[a]=q[a]; else { p[a]=q[a]; p[a+2]=q[a+2]; } }
    if (p[a+1]<least) { p[a+1]=least; q[a+1]=Math.max(q[a+1],least-.002); }
    moved=Math.max(moved,Math.abs(p[a]-q[a])+Math.abs(p[a+1]-q[a+1])*.5+Math.abs(p[a+2]-q[a+2]));
  }
  body.quiet=moved<.0045?body.quiet+1:0;
}
function holdTogether({p,scale,t,stiff},tries) {
  const legs=t<stiff?.72:0;
  for (let k=0;k<tries;k++) for (let [a,b,least,most] of RAG_LINKS) {
    if (legs && b===a+11) least=legs;
    const i=a*3, j=b*3, dx=p[j]-p[i], dy=p[j+1]-p[i+1], dz=p[j+2]-p[i+2], far=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-4, want=far<least*scale?least*scale:far>most*scale?most*scale:0;
    if (!want) continue;
    const fix=(far-want)/far*.5;
    p[i]+=dx*fix; p[i+1]+=dy*fix; p[i+2]+=dz*fix; p[j]-=dx*fix; p[j+1]-=dy*fix; p[j+2]-=dz*fix;
  }
  // Knees bend forward and elbows backward, seen from the chest.
  ragAxes(p);
  for (const [top,mid,end,way] of [[0,9,11,1],[1,10,12,1],[2,5,7,-1],[3,6,8,-1]]) {
    const t=top*3, m=mid*3, e=end*3, off=((p[m]-(p[t]+p[e])/2)*ragF.x+(p[m+1]-(p[t+1]+p[e+1])/2)*ragF.y+(p[m+2]-(p[t+2]+p[e+2])/2)*ragF.z)*way;
    if (off>=0) continue;
    const fix=-off*.35*way;
    p[m]+=ragF.x*fix; p[m+1]+=ragF.y*fix; p[m+2]+=ragF.z*fix; p[t]-=ragF.x*fix*.5; p[t+1]-=ragF.y*fix*.5; p[t+2]-=ragF.z*fix*.5; p[e]-=ragF.x*fix*.5; p[e+1]-=ragF.y*fix*.5; p[e+2]-=ragF.z*fix*.5;
  }
}
// Which way the chest looks: to its left, up along the back, and forward.
const ragX=new THREE.Vector3(), ragU=new THREE.Vector3(), ragF=new THREE.Vector3();
function ragAxes(p) {
  ragX.set(p[6]-p[9]+(p[0]-p[3])*.6,p[7]-p[10]+(p[1]-p[4])*.6,p[8]-p[11]+(p[2]-p[5])*.6);
  ragU.set(p[6]+p[9]-p[0]-p[3],p[7]+p[10]-p[1]-p[4],p[8]+p[11]-p[2]-p[5]).normalize();
  ragF.crossVectors(ragX,ragU).normalize();
}
// Lets time pass. Returns how hard it landed, if it did.
function runBody(body,dt) {
  if (body.still) return 0;
  ragHit.down=0;
  body.left=Math.min(.07,body.left+dt);
  while (body.left>=RAG.step) { body.left-=RAG.step; stepBody(body); }
  if (body.quiet>14 || body.t>4.5) { body.still=1; body.frames=null; }
  return ragHit.down;
}

// ---------- From points to bones ----------

const ragA=new THREE.Vector3(), ragB=new THREE.Vector3(), ragC=new THREE.Vector3(), ragM=new THREE.Matrix4(), ragR=new THREE.Matrix4(), ragV=new THREE.Vector3();
// A bone whose far end was at "end" when it stood straight now runs from one point to another.
const ragRest=(joint,end)=>{ const y=new THREE.Vector3(...joint).sub(new THREE.Vector3(...end)).normalize(), z=new THREE.Vector3(0,0,1).addScaledVector(y,-y.z).normalize(); return new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(y,z),y,z).transpose(); };
const RAG_BONES=[[B.armL,2,5],[B.foreL,5,7],[B.armR,3,6],[B.foreR,6,8],[B.thighL,0,9],[B.shinL,9,11],[B.thighR,1,10],[B.shinR,10,12]].map(([bone,a,b])=>({bone,a,b,rest:ragRest(RAG_REST[a],RAG_REST[b]),from:RAG_REST[a]}));
function setBone(bone,at,turn,from,size) {
  ragM.copy(turn).setPosition(at);
  boneFrames[bone].multiplyMatrices(ragM,boneBack.makeTranslation(-from[0],-from[1],-from[2]));
  if (size) boneM[bone].multiplyMatrices(ragM,boneBack.makeScale(...size)).multiply(ragR.makeTranslation(-from[0],-from[1],-from[2])); else boneM[bone].copy(boneFrames[bone]);
}
const ragTurn=new THREE.Matrix4();
function bonesFromPoints(body,sizes) {
  const {p,scale}=body, ox=p[0], oy=p[1], oz=p[2], put=(v,i)=>v.set((p[i*3]-ox)/scale,(p[i*3+1]-oy)/scale,(p[i*3+2]-oz)/scale);
  rootM.makeScale(scale,scale,scale).setPosition(ox,oy,oz);
  ragAxes(p);
  const fx=ragF.x, fy=ragF.y, fz=ragF.z;
  // Hips and chest share the back; each looks where its own two points do.
  for (const [bone,l,r,from] of [[B.hips,0,1,[0,.9,0]],[B.chest,2,3,[0,1.425,-.008]]]) {
    put(ragA,l); put(ragB,r); ragC.addVectors(ragA,ragB).multiplyScalar(.5);
    ragX.subVectors(ragA,ragB).addScaledVector(ragU,-ragV.subVectors(ragA,ragB).dot(ragU)).normalize(); ragF.crossVectors(ragX,ragU);
    setBone(bone,ragC,ragTurn.makeBasis(ragX,ragU,ragF),from,sizes?.[bone]);
  }
  ragB.copy(ragC).addScaledVector(ragU,.105);              // the neck
  put(ragA,4); ragA.sub(ragB).normalize(); ragX.addScaledVector(ragA,-ragX.dot(ragA)).normalize(); ragF.crossVectors(ragX,ragA);
  setBone(B.head,ragB,ragTurn.makeBasis(ragX,ragA,ragF),JOINTS[B.head],sizes?.[B.head]);
  for (const {bone,a,b,rest,from} of RAG_BONES) {
    put(ragA,a); put(ragB,b); ragU.subVectors(ragA,ragB).normalize();
    ragF.set(fx,fy,fz); const along=ragF.dot(ragU);
    if (Math.abs(along)>.94) ragF.set(0,1,0);              // it points where the chest looks: take up instead
    ragF.addScaledVector(ragU,-ragF.dot(ragU)).normalize(); ragX.crossVectors(ragU,ragF);
    ragTurn.makeBasis(ragX,ragU,ragF).multiply(rest);
    setBone(bone,ragA,ragTurn,from,sizes?.[bone]);
    if (bone!==B.shinL && bone!==B.shinR) continue;
    // Toes don't dig into the ground: the foot stretches when it points down.
    const foot=bone+1, flat=Math.max(0,Math.min(1.25,-ragF.y*1.6+.25));
    put(ragB,b); ragTurn.multiply(ragR.makeRotationX(flat));
    setBone(foot,ragB,ragTurn,JOINTS[foot],sizes?.[foot]);
  }
}
// ---------- The dead ----------

function dropBody(actor) {
  const most=RAG_MOST[look.level]||6;
  let body=downBodies.get(actor);
  if (!body && ragLive()>=most) return false;
  if (!body) { const root=poseInfected(actor,0,clock); body=makeBody(actor,posedPoints(root),lookOf(actor).scale); }
  downBodies.delete(actor);
  body.t=0;
  pushBody(body,actor.blow,(actor.vx||0)*.1,(actor.vz||0)*.1);
  body.landed=false; body.fade=0;
  ragged.push(body);
  const over=ragged.length-(RAG_LYING[look.level]||18);
  for (let i=0;i<over;i++) ragged[i].fade||=.001;
  return true;
}
function drawBody(body,dt,flash=0,fade=0) {
  const {actor}=body, l=lookOf(actor), hard=runBody(body,dt);
  const x=(body.p[0]+body.p[6])/2+body.shift, z=(body.p[2]+body.p[8])/2;
  if (hard>.035 && !body.landed) { body.landed=true; playSound("bodyfall",x,z,Math.min(1.5,hard*9*l.scale)); dustAt(x,.05,z,0x8f8672,l.scale>1.5?7:3,.9,.7,.17); if (l.scale>1.5 && options.shake) lens.shake=Math.max(lens.shake,.1); }
  if (!inView(x,z) || !onScreen(flatX(x),body.p[1],z,4)) return;
  bonesFromPoints(body,l.sizes);
  drawFigure(infectedModel({x,z},l),rootM,{dyes:l.dyes,parts:l.parts,flash,fade,filth:l.filth});
  if (!fade && (actor.kind==="guard" || actor.kind==="climber")) drawKindGear(actor,0);
  drawStuck(actor,rootM);
  if (!fade) addMatrix("contact",flatMatrix(x,z,0,.72*l.scale,.72*l.scale,.04));
}
function animateBodies(dt) {
  for (let i=ragged.length-1;i>=0;i--) {
    const b=ragged[i];
    b.t+=dt;
    if (b.t>RAG.life) b.fade||=.001;
    if (b.fade) { b.fade+=dt/RAG.fade; if (b.fade>=1) { ragged.splice(i,1); continue; } }
    if (Math.hypot(b.p[0]-flatX(game.hero.x),b.p[2]-game.hero.z)>options.distance+20) { ragged.splice(i,1); continue; }
    drawBody(b,dt,Math.max(0,.07-b.t)*.7,b.fade||0);
  }
}

// ---------- Knocked over, and up again ----------

const ragGoal=new Float32Array(39);
// Draws somebody who is off their feet. They lie as they fell, and then work their way back into the pose they stand in.
function drawDown(actor,dt,time) {
  const l=lookOf(actor), rise=1-Math.min(1,actor.down/IMPACT.rise);
  let body=downBodies.get(actor);
  const root=poseInfected(actor,dt,time);
  if (!body) { body=makeBody(actor,posedPoints(root),l.scale); pushBody(body,actor.blow,(actor.vx||0)*.1,(actor.vz||0)*.1); downBodies.set(actor,body); body.seen=actor.blow; }
  if (body.seen!==actor.blow) { body.seen=actor.blow; pushBody(body,{...actor.blow,force:actor.blow.force*.6},0,0); }
  body.t+=dt;
  if (rise>0) {
    // Hands and knees first, then the back.
    posedPoints(root,ragGoal);
    const near=1-Math.pow(1-smoother(rise),dt*14), {p,q,scale}=body, low=.42*Math.sin(Math.min(1,rise*1.15)*Math.PI)*scale;
    for (let i=0;i<13;i++) { const a=i*3, first=i>8?1.5:i>6?1.2:1; for (let k=0;k<3;k++) p[a+k]+=(ragGoal[a+k]-(k===1 && i<5?low*(i===4?1.25:1):0)-p[a+k])*Math.min(1,near*first); }
    holdTogether(body,4); q.set(p); body.still=1;
    drawBody(body,0,Math.max(0,(actor.flinch||0)-.08)*.6);
    return;
  }
  // The rules say where they are; the body follows along the ground.
  const dx=flatX(actor.x)-(body.p[0]+body.p[6])/2, dz=actor.z-(body.p[2]+body.p[8])/2, pull=Math.min(1,dt*2.4);
  if (!body.still || Math.hypot(dx,dz)>.5) for (let i=0;i<39;i+=3) { body.p[i]+=dx*pull; body.q[i]+=dx*pull; body.p[i+2]+=dz*pull; body.q[i+2]+=dz*pull; }
  drawBody(body,dt,Math.max(0,(actor.flinch||0)-.08)*.6);
}
