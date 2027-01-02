// The page under the hood: what a car lacks, its tank, its dents, and what you can put on it. It opens in front of a car.

let carShown=null;
const openCar=car=>{ openMenu("Car"); carShown=car; renderMenu(); };
const carStudio={scene:null};
function carPicture(car,w,h) {
  const g=carStudio;
  if (!g.scene) {
    g.scene=new THREE.Scene(); g.eye=new THREE.PerspectiveCamera(22,1,.5,60); g.model=new THREE.Group();
    const lamp=new THREE.DirectionalLight(0xfff0da,4.2), back=new THREE.DirectionalLight(0xbfd4e6,2.2);
    lamp.position.set(-5,8,6); back.position.set(6,3,-7); lamp.castShadow=true; lamp.shadow.mapSize.set(1024,1024); lamp.shadow.normalBias=.03; Object.assign(lamp.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:1,far:20});
    const floor=new THREE.Mesh(new THREE.CircleGeometry(5,40),new THREE.MeshLambertMaterial({color:0x4a4f4c})); floor.rotation.x=-Math.PI/2; floor.receiveShadow=true;
    g.scene.add(new THREE.HemisphereLight(0xe4ebf0,0x4a4036,1.9),lamp,back,floor,g.model);
  }
  g.model.clear();
  const add=(name,x,y,z,k=1,ry=0)=>{ const mesh=new THREE.Mesh(geometryOf(name),materialOf(paintFor(name))); mesh.position.set(x,y,z); mesh.rotation.set(0,ry,0); mesh.scale.setScalar(k); mesh.castShadow=mesh.receiveShadow=true; g.model.add(mesh); };
  const l=CAR_LOOKS[car.kind], [wx,wf,wb,size]=l.wheels, missing=car.lacks.tyre||0;
  add(l.model,0,0,0);
  [[1,wf],[-1,wb],[-1,wf],[1,wb]].forEach(([s,z],i)=>{ add(i<missing?"carHub":"carWheel",s*wx,.392*size,z,size,s<0?Math.PI:0); if (i<missing) add("carBlocks",s*(wx-.3),0,z-Math.sign(z)*.52,size); });
  if (hasMod(car,"bullbar")) add("bullbar",...l.bar);
  if (hasMod(car,"plates")) { add("plates",0,car.kind==="van"?.2:car.kind==="wagon"?-.22:0,0,car.kind==="wagon"?.9:1); add("plateFront",0,l.lamp[1]+.02,l.front[1]-.02,l.front[0]); }
  if (hasMod(car,"cab")) add("cabArmor",0,0,0);
  if (hasMod(car,"rack")) { add("rack",...l.rack); if (car.slots.some(Boolean)) add("rackLoad",...l.rack); }
  if (hasMod(car,"beams")) add("beams",...l.beams);
  if (hasMod(car,"thrower")) { add("throwerBase",0,.69,THROWER.at); add("throwerTop",0,1.52,THROWER.at); }
  g.model.rotation.y=.72;
  g.eye.aspect=w/h; const far=Math.max(5.1/(w/h),2.5)/Math.tan(11/57.3)*.6; g.eye.position.set(0,far*.3+1,far); g.eye.lookAt(0,car.kind==="van"?1.15:.85,0); g.eye.updateProjectionMatrix();
  return inStudio(w,h,.5,()=>renderer.render(g.scene,g.eye));
}
function carHTML() {
  const car=carShown && game.cars.includes(carShown)?carShown:null;
  if (!car) return "<p>There is no car here.</p>";
  const spec=CARS[car.kind], know=knows("Motors"), share=car.hp/spec.hp, runs=carRuns(car), lacks=Object.entries(car.lacks), cans=have("petrol"), wrench=!missingTool(CAR_MENDS.tools);
  const size=innerWidth<700?[560,300]:[820,400], view=flat?"":`<img class="carview" alt="${spec.name}" draggable="false" src="${(pictureTaken=true,carPicture(car,...size))}">`;
  const row=(key,name,small,button,off="")=>`<div class="entry ${off}">${key?itemIcon(key):""}<span><b>${name}</b><small>${small}</small></span>${button?`<span class="row">${button}</span>`:""}</div>`;
  const part=([key,n])=>row(key,(n>1?n+" × ":"")+itemName(key),have(key)?"You have "+have(key):"Look in "+(whereIs(key)||"garages"),`<button data-car="fit" data-key="${key}" ${know && have(key) && wrench?"":"disabled"}>Put in</button>`,have(key)?"":"off");
  const mod=([key,m])=>{ const on=hasMod(car,key); return row("",m.name+(on?" · on it":""),m.about+(on?"":"<br>"+needsHTML(m.cost)),on?"":`<button data-car="mod" data-key="${key}" ${knows(m.tech||"Outfit") && affordable(m.cost) && wrench?"":"disabled"}>Fit</button>`,on || affordable(m.cost)?"":"off"); };
  const step=!know?"You don't know how yet. Look for the garage manual in Millbrook's workshop, then learn Car repair.":lacks.length?"Put the missing parts in first.":car.hp<=0?"The engine is broken. Repair it.":car.fuel<=0?"The tank is empty.":"It runs. Get in beside the doors.";
  return `<h3>${spec.name}</h3><div class="gunpage"><div class="gunside">${view}<p>${spec.about}</p><p class="${runs?"uses":"note"}">${step}</p>${note?`<p class="note">${note}</p>`:""}
      <div class="gunfact"><span>Tank</span><b>${Math.floor(car.fuel)} of ${spec.tank} L</b><i class="${car.fuel<spec.tank*.12?"low":""}"><s style="width:${percent(car.fuel/spec.tank)}"></s></i></div>
      <div class="gunfact"><span>Condition</span><b>${percent(share)}</b><i class="${share<.25?"low":""}"><s style="width:${percent(share)}"></s></i></div>
      <div class="row"><button data-car="fuel" ${cans && car.fuel<spec.tank-1?"":"disabled"}>${cans?`Fill up · ${LITERS} L (${cans} ${cans>1?"cans":"can"})`:"Fill up: needs a petrol can"}</button><button data-car="mend" ${know && share<1 && affordable(CAR_MENDS.cost) && wrench?"":"disabled"}>${share<1?"Repair a quarter":"Nothing damaged"}</button></div>
      ${share<1?`<p class="fine">A repair takes ${needsHTML(CAR_MENDS.cost)}${wrench?"":" and a wrench"}</p>`:""}</div>
    <div class="gunstats">${lacks.length?`<h3>Missing</h3><div class="carlist">${lacks.map(part).join("")}</div>${wrench?"":'<p class="note">You need a wrench for this.</p>'}`:""}
      <h3>What you can put on</h3><div class="carlist">${Object.entries(CAR_MODS).filter(([,m])=>!m.only || m.only===car.kind).map(mod).join("")}</div>${knows("Outfit")?"":'<p class="fine">Learn Car outfitting first.</p>'}${car.kind==="truck" && knows("Outfit") && !knows("Mounted")?'<p class="fine">The bolt thrower needs Mounted gear.</p>':""}
      <p class="fine">Top speed ${Math.round(spec.top*3.6)} km/h on a road · ${car.slots.length} slots · ${spec.seats} seats for companions who follow you</p></div></div>`;
}
MENUS.Car=carHTML;
function carPressed(e) {
  const button=e.target.closest("[data-car]");
  if (!button || !carShown) return false;
  if (button.disabled) return true;
  const what=button.dataset.car, key=button.dataset.key;
  note=what==="fit"?fitPart(carShown,key):what==="fuel"?fillTank(carShown):what==="mend"?mendCar(carShown):outfitCar(carShown,key);
  for (const event of game.events.splice(0)) tellPlayer(event);
  renderMenu();
  return true;
}
// E, or a tap on the button, beside a car or in it.
function useCar({car,part}) {
  if (part==="hood") return openCar(car);
  if (part==="back") return openMenu("Storage",car);
  const words=part==="out"?leaveCar():enterCar(car);
  if (words) say(words);
  letGo(); setSneak(false); el("run").classList.remove("active"); input.aimOn=false;
  if (part==="in" && game.hero.drives && !game.armed.drove) { game.armed.drove=1; say(document.body.classList.contains("touch")?"Push the stick where you want to go. Pull it straight back to reverse":`${keyName(keyFor("up"))} and ${keyName(keyFor("down"))} to drive and brake, ${keyName(keyFor("left"))} and ${keyName(keyFor("right"))} to steer. ${keyName(keyFor("use"))} to get out`); }
}
const CAR_WORDS={in:"Drive",out:"Get out",hood:"Look under the hood",back:"Open the back"};
