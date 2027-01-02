// Cars on the move: the body leans and dips, wheels turn and steer, lamps, dust, tyre marks, the engine you hear,
// and the gauges on the screen. The rules are in vehicles.js, the shapes in carmodels.js.

// Where things sit on each car. wheels: aside, front, back, size. lamp: aside, up, forward.
const CAR_LOOKS={
  truck:{ model:"runPickup", wheels:[.9,1.5,-1.5,1], lamp:[.66,.9,2.51], tail:[.82,.86,-2.59], bar:[0,0,2.62], rack:[0,1.84,.05], beams:[0,1.86,.42], front:[.79,2.57], pitch:1 },
  wagon:{ model:"runWagon", wheels:[.855,1.426,-1.38,.855], lamp:[.53,.57,2.32], tail:[.54,.63,-2.3], bar:[0,-.14,2.4], rack:[0,1.47,-.75], beams:[0,1.45,.25], front:[.66,2.38], pitch:1.2 },
  van:{ model:"runVan", wheels:[.965,1.62,-1.7,.855], lamp:[.58,.86,2.49], tail:[.86,1.05,-2.53], bar:[0,0,2.56], rack:[0,2.46,-.8], beams:[0,2.45,.5], front:[.78,2.56], pitch:.8 },
};
const RIDE_UP=.69;                       // how high the bed of the pickup is
const carPoses=new WeakMap(), carM=new THREE.Matrix4(), carPartM=new THREE.Matrix4(), carE=new THREE.Euler(0,0,0,"YXZ"), carQ=new THREE.Quaternion(), carV=new THREE.Vector3(), carS=new THREE.Vector3();
const carPose=car=>{ let p=carPoses.get(car); if (!p) carPoses.set(car,p={spin:0,tilt:0,roll:0,v:car.v,angle:car.angle,dip:0,sway:0,mark:0}); return p; };
const onCar=(kind,x,y,z,scale=1,rx=0,ry=0)=>addMatrix(kind,carPartM.compose(carV.set(x,y,z),carQ.setFromEuler(carE.set(rx,ry,0)),carS.setScalar(scale)).premultiply(carM));
function drawCars(dt) {
  if (!game.cars) return;
  const me=carNow();
  for (const car of game.cars) {
    if (Math.hypot(car.x-flatX(game.hero.x),car.z-game.hero.z)>options.distance+6 || !onScreen(car.x,landHeight(car.x,car.z)+1,car.z,6)) { carPoses.delete(car); continue; }
    drawCar(car,dt,car===me);
  }
}
function drawCar(car,dt,driven) {
  const p=carPose(car), l=CAR_LOOKS[car.kind], s=Math.sin(car.angle), c=Math.cos(car.angle), [wx,wf,wb,size]=l.wheels, lit=driven && car.works!==false && night>.22;
  const high=(a,b)=>elevation(car.x+s*a+c*b,car.z+c*a-s*b), hf=(high(wf,wx)+high(wf,-wx))/2, hb=(high(wb,wx)+high(wb,-wx))/2, hl=(high(wf,wx)+high(wb,wx))/2, hr=(high(wf,-wx)+high(wb,-wx))/2;
  if (dt) {
    // Weight: the nose dips when it brakes and rises when it pulls, and it leans out of a turn.
    const pull=Math.max(-14,Math.min(14,(car.v-p.v)/dt)), turn=Math.atan2(Math.sin(car.angle-p.angle),Math.cos(car.angle-p.angle))/dt, soft=1-Math.exp(-dt*6);
    p.dip+=(-pull*.0052*l.pitch-p.dip)*soft; p.sway+=(Math.max(-.085,Math.min(.085,car.v*turn*.0062*l.pitch))-p.sway)*soft;
    const even=1-Math.exp(-dt*12); p.tilt+=(-Math.atan2(hf-hb,wf-wb)-p.tilt)*even; p.roll+=(Math.atan2(hl-hr,wx*2)-p.roll)*even;
    p.spin+=car.v*dt/(.392*size); p.v=car.v; p.angle=car.angle;
  } else if (!p.seen) { p.tilt=-Math.atan2(hf-hb,wf-wb); p.roll=Math.atan2(hl-hr,wx*2); }
  p.seen=true;
  const shakes=driven && car.works?.0035*Math.sin(clock*71)*(1-.6*Math.min(1,Math.abs(car.v)/8)):0, y=(hf+hb)/2;
  // First the wheels, on the ground as it is. Then the body above them, with its lean.
  carM.compose(carV.set(car.x,y,car.z),carQ.setFromEuler(carE.set(p.tilt,car.angle,p.roll)),carS.setScalar(1));
  const missing=car.lacks.tyre||0;
  [[1,wf],[-1,wb],[-1,wf],[1,wb]].forEach(([side,z],i)=>{
    const turned=(z>0?car.steer||0:0)+(side<0?Math.PI:0), off=i<missing;
    onCar(off?"carHub":"carWheel",side*wx,.392*size,z,size,side*p.spin,turned);
    if (off) onCar("carBlocks",side*(wx-.3),0,z-Math.sign(z)*.52,size);
  });
  carM.compose(carV.set(car.x,y+shakes,car.z),carQ.setFromEuler(carE.set(p.tilt+p.dip,car.angle,p.roll+p.sway)),carS.setScalar(1));
  onCar(l.model,0,0,0);
  if (hasMod(car,"bullbar")) onCar("bullbar",...l.bar);
  if (hasMod(car,"plates")) { onCar("plates",0,car.kind==="van"?.2:car.kind==="wagon"?-.22:0,0,car.kind==="wagon"?.9:1); onCar("plateFront",0,l.lamp[1]+.02,l.front[1]-.02,l.front[0]); }
  if (hasMod(car,"cab")) onCar("cabArmor",0,0,0);
  if (hasMod(car,"rack")) { onCar("rack",...l.rack); if (car.slots.some(Boolean)) onCar("rackLoad",...l.rack); }
  if (hasMod(car,"beams")) { onCar("beams",...l.beams); if (lit) onCar("beamsLit",...l.beams); }
  if (hasMod(car,"thrower")) { onCar("throwerBase",0,RIDE_UP,THROWER.at); onCar("throwerTop",0,RIDE_UP+.83,THROWER.at,1,-.12*Math.max(0,(car.reload||0)-THROWER.reload+.16)/.16,(car.aim??car.angle)-car.angle); }
  if (lit) for (const k of sides) { onCar("lampLit",k*l.lamp[0],l.lamp[1],l.lamp[2]); onCar("tailLit",k*l.tail[0],l.tail[1],l.tail[2],1.02); }
  else if (driven && car.v>.5 && car.gas<0) for (const k of sides) onCar("tailLit",k*l.tail[0],l.tail[1],l.tail[2],1.02);
  addMatrix("contactBox",flatMatrix(car.x,car.z,car.angle,CARS[car.kind].wide*1.5,CARS[car.kind].long*1.35,.05));
  if (dt && Math.abs(car.v)>1.5) carTrail(car,p,dt);
  if (car.hp<CARS[car.kind].hp*.25 && Math.random()<dt*(car.hp>0?5:9)) { const at=besideCar(car,CARS[car.kind].long-.7,0); dustAt(at.x,1.05,at.z,0x8f9190,1,.4,.9,.45); }
}
// Dust behind it, and two lines in soft ground.
function carTrail(car,p,dt) {
  p.mark+=Math.abs(car.v)*dt;
  const l=CAR_LOOKS[car.kind], [wx,,wb]=l.wheels;
  if (p.mark<.95) return;
  p.mark=0;
  const on=ground(car.x,car.z), wet=typeof weather==="undefined"?0:weather.rain;
  for (const side of sides) {
    const at=besideCar(car,wb,side*wx);
    leavePrint(car,{x:at.x,z:at.z,y:elevation(at.x,at.z),yaw:car.angle},1.75,true);
    if (on!=="hard" && look.level!=="Low" && wet<.3 && Math.abs(car.v)>4) dustAt(at.x,.12,at.z,on==="grass"?0x8d8468:0xa2947a,1,.5,.5+Math.abs(car.v)*.05,.3);
    else if (on==="hard" && wet>.3 && Math.abs(car.v)>5) dustAt(at.x,.1,at.z,0xb9c2c4,1,.5,.55,.24);
  }
}
// The lamps of the car stand in for the headlamp while you drive.
function carLamps(car,on) {
  const far=hasMod(car,"beams")?30:17, l=CAR_LOOKS[car.kind], p=carPose(car), at=besideCar(car,l.lamp[2]+.1,0), to=besideCar(car,far,0), y=elevation(car.x,car.z);
  torch.angle=hasMod(car,"beams")?.56:.5; torch.distance=hasMod(car,"beams")?58:36; torch.shadow.camera.far=torch.distance;
  torch.intensity=on*(hasMod(car,"beams")?620:330);
  torch.position.set(at.x,y+l.lamp[1]+.25,at.z); torch.target.position.set(to.x,y-Math.sin(p.tilt)*far*.9+.1,to.z);
}

// ---------- What you hear ----------

Object.assign(SOUNDS,{
  carstart:()=>{ for (let i=0;i<5;i++) { hiss(420,.07,.16,1.5,"bandpass",i*.13); tone(74+i*3,58,.1,.12,"sawtooth",i*.13); } tone(46,92,.45,.24,"sawtooth",.68); hiss(260,.5,.22,.7,"lowpass",.68); },
  carstop:()=>{ tone(62,30,.5,.16,"sawtooth"); hiss(200,.4,.14,.7,"lowpass"); tone(210,120,.05,.1,"square",.62); hiss(900,.06,.2,1.6,"bandpass",.62); },
  carcrash:()=>{ tone(92,30,.34,.5,"triangle"); hiss(520,.3,.5,.6,"lowpass",0,90); hiss(2600,.16,.26,.9,"bandpass",.02); for (let i=0;i<5;i++) tone(900+Math.random()*1700,500,.05,.03,"square",.08+i*.05+Math.random()*.03); },
  carscrape:()=>{ hiss(2100,.34,.16,3,"bandpass",0,1300); hiss(3300,.26,.08,5,"bandpass",.04); },
  carhit:()=>{ tone(112,42,.16,.42,"triangle"); hiss(420,.14,.34,.8,"lowpass"); hiss(1700,.05,.12,1.5); },
  carshot:()=>{ tone(310,92,.09,.2,"triangle"); tone(1250,480,.05,.05,"square"); hiss(2400,.07,.16,2); hiss(900,.16,.1,1.4,"bandpass",.12); },
  horn:()=>{ for (const f of [392,494]) tone(f,f*.995,.55,.085,"sawtooth"); },
  cardead:()=>{ tone(80,22,1.1,.26,"sawtooth"); hiss(3000,1.5,.14,.8,"highpass",.15); },
  carpart:()=>{ for (let i=0;i<4;i++) hiss(2500+i*120,.03,.15,4,"bandpass",i*.11); tone(620,380,.05,.07,"triangle",.48); },
  carfuel:()=>{ for (let i=0;i<7;i++) { tone(260+i*26,190+i*20,.11,.06,"sine",i*.16); hiss(700,.1,.05,1.2,"bandpass",i*.16+.05); } },
});
// Called by app.js for every event. True when it was one of ours and nothing else has to happen.
function carEvent({type,x,z,more}) {
  if (type==="carstart" || type==="carstop" || type==="carpart" || type==="carfuel" || type==="horn") { playSound(type,x,z); return true; }
  if (type==="scrape") { playSound("carscrape",x,z); sparkAt(x,.7,z,.5); return true; }
  if (type==="carcrash") {
    playSound("carcrash",x,z); kickCamera(Math.sin(game.hero.angle),Math.cos(game.hero.angle),Math.min(.3,.03+more*.02));
    dustAt(x,.5,z,0x9a9184,Math.min(14,3+more),1.2,.9,.4); if (more>5) for (let i=0;i<3;i++) sparkAt(x+(Math.random()-.5),.7,z+(Math.random()-.5),.5);
    return true;
  }
  if (type==="carhit") { playSound("carhit",x,z); kickCamera(Math.sin(game.hero.angle),Math.cos(game.hero.angle),Math.min(.1,.02+more*.006)); dustAt(x,.6,z,0x8d8474,4,.8,.7,.35); return true; }
  if (type==="cardead") { playSound("cardead",x,z); dustAt(x,1.1,z,0xb6b8b6,12,1,1,.5); say("The engine gives up. It needs a repair"); return true; }
  if (type==="carshot") { playSound("carshot",x,z); const s=Math.sin(more), c=Math.cos(more); dustAt(x+s*.9,1.5,z+c*.9,0xb0aa9c,1,.2,.35,.25); return true; }
  if (type==="nobolts") { say(more+" is out of bolts. Put some in the back of the car"); return true; }
  if (type==="carempty") { playSound("carstop",x,z); say("Out of fuel. A petrol can fills it up"); return true; }
  return false;
}
// The engine: two rough notes through a filter, with gears, and the tyres on the ground. All of it is made here.
const motor={gear:0,turns:0,on:0};
function setUpMotor() {
  const loud=audio.createGain(), soft=audio.createBiquadFilter(), tyres=audio.createGain(), wash=audio.createBiquadFilter(), hum=audio.createBufferSource();
  soft.type="lowpass"; soft.frequency.value=300; loud.gain.value=0; tyres.gain.value=0; wash.type="bandpass"; wash.frequency.value=420; wash.Q.value=.5;
  motor.notes=[[1,"sawtooth",.5],[.5,"square",.26],[1.503,"sawtooth",.14]].map(([k,kind,v])=>{ const note=audio.createOscillator(), g=audio.createGain(); note.type=kind; note.frequency.value=40*k; g.gain.value=v; note.connect(g).connect(soft); note.start(); return [note,k]; });
  hum.buffer=hissBuffer; hum.loop=true; hum.connect(wash).connect(tyres).connect(bus.effects||bus.ambience); hum.start();
  soft.connect(loud).connect(bus.effects||bus.ambience);
  Object.assign(motor,{loud,soft,tyres,wash});
}
const GEARS=[0,4.2,8,12.2,30];
function hearMotor(dt) {
  const car=playing && !panel && carNow(), runs=car && car.works;
  if (!audio || typeof hissBuffer==="undefined" || !hissBuffer || !motor.loud && !runs) return;
  if (!motor.loud) setUpMotor();
  const now=audio.currentTime, v=car?Math.abs(car.v):0;
  if (v>GEARS[motor.gear+1]+.3 && motor.gear<3) motor.gear++; else if (motor.gear && v<GEARS[motor.gear]-.9) motor.gear--;
  const low=GEARS[motor.gear], top=GEARS[motor.gear+1], share=Math.min(1,(v-low*.55)/(Math.min(top,19)-low*.55)), want=runs?.14+.86*Math.max(0,share)+(v<1?.25*Math.abs(car.gas||0):0):0;
  motor.turns+=(want-motor.turns)*(1-Math.exp(-dt*7));
  const pitch=(car?.kind==="wagon"?31:car?.kind==="van"?22:25)*(1+2.3*motor.turns);
  for (const [note,k] of motor.notes) note.frequency.setTargetAtTime(pitch*k*2,now,.03);
  motor.soft.frequency.setTargetAtTime(170+520*motor.turns+260*Math.abs(car?.gas||0),now,.05);
  motor.loud.gain.setTargetAtTime(runs?.05+.05*motor.turns+.035*Math.abs(car.gas||0):0,now,.07);
  motor.tyres.gain.setTargetAtTime(car?Math.min(.11,v*.0068):0,now,.1); motor.wash.frequency.setTargetAtTime(car && ground(car.x,car.z)==="hard"?620:300,now,.15);
}

// ---------- On the screen ----------

function drawCarHud() {
  const car=carNow(), box=el("drive"), on=!!car && !game.hero.dead;
  if (box.hidden===on) { box.hidden=!on; document.body.classList.toggle("driving",on); }
  if (!on) return;
  const spec=CARS[car.kind];
  setText("driveSpeed",Math.round(Math.abs(car.v)*3.6)); setText("driveName",spec.name);
  setBar("driveFuel",car.fuel/spec.tank); setBar("driveHp",car.hp/spec.hp);
  setText("driveLeft",Math.round(car.fuel)+" L"); box.classList.toggle("dry",car.fuel<spec.tank*.12); box.classList.toggle("hurt",car.hp<spec.hp*.25);
}
