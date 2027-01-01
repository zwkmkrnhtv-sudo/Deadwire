// Short-lived things: chips, dust, flashes, falling trees, and the weather. Each kind is one draw, however many there are.

// ---------- Chips and dust ----------

const chips=[], dustBits=[], falling=[];
let chipMesh=null, dustCloud=null, rainLines=null;
const chipColor=new THREE.Color();
function setUpEffects() {
  chipMesh=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshLambertMaterial(),220);
  chipMesh.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(660).fill(1),3);
  chipMesh.frustumCulled=false; chipMesh.count=0;
  scene.add(chipMesh);
  const many=260, shape=new THREE.BufferGeometry();
  shape.setAttribute("position",new THREE.BufferAttribute(new Float32Array(many*3),3));
  shape.setAttribute("look",new THREE.BufferAttribute(new Float32Array(many*4),4));
  shape.setAttribute("size",new THREE.BufferAttribute(new Float32Array(many),1));
  dustCloud=new THREE.Points(shape,new THREE.ShaderMaterial({ transparent:true, depthWrite:false, uniforms:{light:{value:1},tall:{value:800}},
    vertexShader:"attribute vec4 look; attribute float size; uniform float tall; varying vec4 vLook; void main() { vLook=look; vec4 at=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*at; gl_PointSize=size*tall/-at.z; }",
    fragmentShader:"uniform float light; varying vec4 vLook; void main() { vec2 p=gl_PointCoord-.5; float d=length(p)*2.; float a=smoothstep(1.,.15,d)*vLook.a; gl_FragColor=vec4(vLook.rgb*light*(1.05-.35*gl_PointCoord.y),a); }" }));
  dustCloud.frustumCulled=false; dustCloud.renderOrder=3;
  scene.add(dustCloud);
  setUpRain();
}
function puff(x,y,z,color,count,speed,size=.11) {
  if (flat || !inView(x,z)) return;
  const level=elevation(x,z);
  x=flatX(x);
  for (let i=0;i<count;i++) {
    if (chips.length>=220) chips.shift();
    chips.push({x,y:y+level,z,color,life:.5+Math.random()*.6,vx:(Math.random()-.5)*speed,vy:Math.random()*speed*.8+1,vz:(Math.random()-.5)*speed,
      turn:Math.random()*6,spin:(Math.random()-.5)*18,w:size*(.5+Math.random()),h:size*(.25+Math.random()*.5),l:size*(.6+Math.random()*1.5)});
  }
}
function dustAt(x,y,z,color,count,wide,size,strength=.4) {
  if (flat || !inView(x,z)) return;
  const level=elevation(x,z);
  x=flatX(x);
  chipColor.set(color);
  for (let i=0;i<count;i++) {
    if (dustBits.length>=260) dustBits.shift();
    dustBits.push({x:x+(Math.random()-.5)*wide,y:y+level+Math.random()*.4,z:z+(Math.random()-.5)*wide,r:chipColor.r,g:chipColor.g,b:chipColor.b,t:0,life:.7+Math.random()*.7,
      size:size*(.6+Math.random()*.7),a:strength,vx:(Math.random()-.5)*wide*.7,vy:.3+Math.random()*.6,vz:(Math.random()-.5)*wide*.7});
  }
}
function updateEffects(dt,time) {
  let n=0;
  for (let i=chips.length-1;i>=0;i--) {
    const c=chips[i];
    c.life-=dt;
    if (c.life<=0) { chips.splice(i,1); continue; }
    c.vy-=18*dt;
    c.x+=c.vx*dt; c.z+=c.vz*dt;
    const ground=elevation(c.x,c.z)+.04;
    c.y+=c.vy*dt;
    if (c.y<ground) { c.y=ground; c.vy*=-.3; c.vx*=.5; c.vz*=.5; c.spin*=.4; }
    c.turn+=c.spin*dt;
    transform.position.set(c.x,c.y,c.z); transform.rotation.set(c.turn,c.turn*.7,c.turn*.3); transform.scale.set(c.w,c.h,c.l).multiplyScalar(Math.min(1,c.life*4));
    transform.updateMatrix();
    chipMesh.setMatrixAt(n,transform.matrix);
    chipMesh.setColorAt(n++,chipColor.set(c.color));
  }
  chipMesh.count=n; chipMesh.visible=n>0;
  if (n) chipMesh.instanceMatrix.needsUpdate=chipMesh.instanceColor.needsUpdate=true;
  const {position,look,size}=dustCloud.geometry.attributes;
  n=0;
  for (let i=dustBits.length-1;i>=0;i--) {
    const d=dustBits[i];
    d.t+=dt/d.life;
    if (d.t>=1) { dustBits.splice(i,1); continue; }
    d.x+=(d.vx+air.wind*.5)*dt; d.y+=d.vy*dt; d.z+=d.vz*dt;
    position.setXYZ(n,d.x,d.y,d.z);
    look.setXYZW(n,d.r,d.g,d.b,d.a*(1-d.t)*Math.min(1,d.t*8));
    size.setX(n++,d.size*(.5+d.t*1.3));
  }
  dustCloud.geometry.setDrawRange(0,n); dustCloud.visible=n>0;
  if (n) position.needsUpdate=look.needsUpdate=size.needsUpdate=true;
  dustCloud.material.uniforms.light.value=1-.72*night;
  dustCloud.material.uniforms.tall.value=renderer.domElement.height/(2*Math.tan(camera.fov*Math.PI/360));
  updateFalling(dt);
}

// ---------- Trees that come down ----------

const fellAxis=new THREE.Vector3(), fellTurn=new THREE.Quaternion(), fellYaw=new THREE.Quaternion();
function fellTree(node) {
  const spot=placementOf(node), from=game.hero;
  let x=node.x-from.x, z=node.z-from.z; const far=Math.hypot(x,z)||1;
  falling.push({kind:spot.kind,x:node.x,y:spot.y,z:node.z,yaw:spot.yaw,scale:spot.scale,dx:x/far,dz:z/far,t:0,landed:false});
}
function updateFalling(dt) {
  for (let i=falling.length-1;i>=0;i--) {
    const f=falling[i];
    f.t+=dt;
    const lean=Math.min(1.5,.12*f.t+1.6*f.t*f.t), down=lean>=1.45;
    if (down && !f.landed) {
      f.landed=true;
      for (let k=1;k<5;k++) dustAt(f.x+f.dx*k*1.2,.2,f.z+f.dz*k*1.2,0x8a7a5c,3,1.6,1.5,.34);
      puff(f.x+f.dx*3.5,.8,f.z+f.dz*3.5,0x5f7038,12,5,.13);
    }
    if (f.t>2.3) { falling.splice(i,1); continue; }
    fellTurn.setFromAxisAngle(fellAxis.set(f.dz,0,-f.dx),lean);
    transform.position.set(f.x,f.y+.2-Math.max(0,f.t-1.5)*1.6,f.z);
    transform.quaternion.copy(fellTurn).multiply(fellYaw.setFromAxisAngle(UP,f.yaw));
    transform.scale.setScalar(f.scale);
    transform.updateMatrix();
    addMatrix(f.kind,transform.matrix);
  }
}

// ---------- Weather ----------

const weather={rain:0,cloud:0,fog:0,storm:0,wet:0,flash:0,next:9};
function updateWeather(dt) {
  const goal=weatherNow(), slow=1-Math.exp(-dt*.35);
  for (const key of ["rain","cloud","fog","storm"]) weather[key]+=(goal[key]-weather[key])*slow;
  weather.wet+=(Math.min(1,weather.rain*1.6)-weather.wet)*(1-Math.exp(-dt*(weather.rain>.15?.25:.05)));
  weather.flash=Math.max(0,weather.flash-dt*3.4);
  if (weather.storm>.5 && (weather.next-=dt)<=0) { weather.flash=1; weather.next=6+Math.random()*13; playSound("thunder"); }
  shared.wet.value=weather.wet;
}
function setUpRain() {
  const many=520, spots=new Float32Array(many*6), r=landscapeSeed(77);
  for (let i=0;i<many;i++) { const x=r(),y=r(),z=r(); spots.set([x,y,z,x,y+2,z],i*6); }          // y above 2 marks the upper end
  const shape=new THREE.BufferGeometry();
  shape.setAttribute("position",new THREE.BufferAttribute(spots,3));
  rainLines=new THREE.LineSegments(shape,new THREE.ShaderMaterial({ transparent:true, depthWrite:false, uniforms:{clock:shared.clock,hero:shared.hero,strength:{value:0},color:{value:new THREE.Color()}},
    vertexShader:`uniform float clock,strength; uniform vec3 hero; varying float vShow;
      void main() { float top=step(1.5,position.y); vec3 p=vec3(position.x,position.y-top*2.,position.z), room=vec3(34.,15.,30.);
        float fall=fract(p.y-clock*(1.5+p.x*.4)); vec3 at=vec3(p.x*room.x,fall*room.y,p.z*room.z);
        at.x-=at.y*.13; at.xz=mod(at.xz-hero.xz+room.xz*.5,room.xz)-room.xz*.5; at.y+=top*.55; at.x-=top*.07;
        vShow=step(fract(p.x*37.+p.z*11.),strength)*(.35+.65*top);
        gl_Position=projectionMatrix*viewMatrix*vec4(hero.x+at.x,hero.y-1.+at.y,hero.z+at.z,1.); }`,
    fragmentShader:"uniform vec3 color; varying float vShow; void main() { if(vShow<.01) discard; gl_FragColor=vec4(color,vShow*.42); }" }));
  rainLines.frustumCulled=false; rainLines.renderOrder=4;
  scene.add(rainLines);
}
function drawRain() {
  rainLines.visible=weather.rain>.03 && !isUnder(game.hero.x) && !homeInterior(game.hero.x,game.hero.z) && !siteInside(game.hero.x,game.hero.z);
  rainLines.material.uniforms.strength.value=Math.min(1,weather.rain*(look.level==="Low"?.6:1));
  rainLines.material.uniforms.color.value.setRGB(.72,.78,.84).multiplyScalar(1-.55*night);
}
