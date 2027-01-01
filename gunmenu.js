// The page where you look at a gun from all sides and change what is on it. It opens from your backpack,
// and from the rounds on your screen. The rules are in guns.js, the models in gunart.js.

let gunShown=null, gunSpot="", gunTry="", gunAsk=false, gunBefore="";       // the gun, which place on it, the part you are trying out, and whether it asks before taking it apart
const gunTurn={yaw:.35,tilt:.14,drag:null,due:0};
function openGun(stack,part="") {
  if (!isGun(stack)) return;
  gunShown=stack; gunTry=part; gunAsk=false;
  gunSpot=part?ITEMS[part].mount.at:Object.keys(ITEMS[stack.key].gun.mounts)[0]||"";
  gunTurn.yaw=.35; gunTurn.tilt=.14;
  const from=panel; openMenu("Gun"); gunBefore=from;
}
// The gun as it would be with the part you are trying.
const gunLooks=()=>({...gunShown,on:gunTry?{...gunShown.on,[gunSpot]:gunTry}:gunShown.on});

// ---------- The picture ----------

const gunStudio={scene:null};
function gunPicture(stack,w,h) {
  const g=gunStudio;
  if (!g.scene) {
    g.scene=new THREE.Scene(); g.eye=new THREE.PerspectiveCamera(20,1,.1,20); g.model=new THREE.Group();
    const lamp=new THREE.DirectionalLight(0xfff0da,4.4), back=new THREE.DirectionalLight(0xbfd4e6,2.6);
    lamp.position.set(-1.6,2.4,1.9); back.position.set(1.8,.9,-2);
    lamp.castShadow=true; lamp.shadow.mapSize.set(1024,1024); lamp.shadow.radius=3; lamp.shadow.normalBias=.004; Object.assign(lamp.shadow.camera,{left:-.8,right:.8,top:.8,bottom:-.8,near:.5,far:6});
    g.scene.add(new THREE.HemisphereLight(0xe4ebf0,0x4a4036,2),lamp,back,g.model);
    g.wall=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshLambertMaterial({color:0x5c625f,map:roundPicture(false),transparent:true,depthWrite:false})); g.wall.renderOrder=-1; g.wall.receiveShadow=true;
    g.scene.add(g.wall);
  }
  g.model.clear();
  const whole=new THREE.Box3();
  for (const [name,x,y,z,k] of gunPieces(stack)) {
    const mesh=new THREE.Mesh(geometryOf(name),materialOf(paintFor(name)));
    mesh.position.set(x,y,z); mesh.scale.setScalar(k); mesh.castShadow=mesh.receiveShadow=true; g.model.add(mesh);
  }
  g.model.rotation.set(0,0,0); g.model.position.set(0,0,0); g.model.updateMatrixWorld(); whole.setFromObject(g.model);
  const mid=whole.getCenter(new THREE.Vector3()), size=whole.getSize(new THREE.Vector3()), eye=new THREE.Vector3(0,0,1), turn=gunPose(eye,0,gunTurn.yaw,gunTurn.tilt);
  g.model.setRotationFromMatrix(turn); g.model.position.copy(mid.applyMatrix4(turn).negate());
  const far=Math.max(size.z*.56/(w/h),size.y*.8)/Math.tan(10/57.3);
  g.eye.aspect=w/h; g.eye.position.set(0,0,far); g.eye.lookAt(0,0,0); g.eye.updateProjectionMatrix();
  g.wall.position.set(0,0,-.32); g.wall.scale.set(size.z*2.6,size.z*1.5,1);
  return inStudio(w,h,.55,()=>renderer.render(g.scene,g.eye));
}
const gunPicSize=()=>innerWidth<700?[560,300]:[880,400];
function turnGun(x,y) {
  const d=gunTurn.drag;
  gunTurn.yaw=d.yaw+(x-d.x)*.011; gunTurn.tilt=Math.max(-.9,Math.min(1.1,d.tilt+(y-d.y)*.008));
  if (gunTurn.due) return;
  gunTurn.due=requestAnimationFrame(()=>{ gunTurn.due=0; const img=el("gunView"); if (panel==="Gun" && img) { img.src=gunPicture(gunLooks(),560,Math.round(560*gunPicSize()[1]/gunPicSize()[0])); pictureTaken=true; } });
}
function setUpGunPage() {
  const content=el("content");
  content.addEventListener("pointerdown",e=>{ if (!e.target.closest?.("#gunView")) return; e.preventDefault(); gunTurn.drag={x:e.clientX,y:e.clientY,yaw:gunTurn.yaw,tilt:gunTurn.tilt}; e.target.setPointerCapture?.(e.pointerId); });
  content.addEventListener("pointermove",e=>{ if (gunTurn.drag) turnGun(e.clientX,e.clientY); });
  for (const end of ["pointerup","pointercancel"]) content.addEventListener(end,()=>{ if (gunTurn.drag) { gunTurn.drag=null; if (panel==="Gun") renderMenu(); } });
}

// ---------- The page ----------

// name, how to read it from the gun, its full bar, how it is written, and whether less is better.
const r1=v=>String(Math.round(v*10)/10);
const GUN_FACTS=[
  ["Damage",s=>s.damage*s.pellets,150,v=>Math.round(v)], ["Shots a second",s=>1/s.rate,8,r1], ["Magazine",s=>s.mag,32,v=>v],
  ["Loading",s=>s.reload*(s.single?s.mag:1),4,v=>r1(v)+" s",true], ["Range",s=>s.range,45,v=>Math.round(v)+" m"], ["View when aiming",s=>s.view,13,v=>"+"+r1(v)+" m"],
  ["Spread from the hip",s=>s.spread*s.hip,10,v=>r1(v)+"°",true], ["Spread when aiming",s=>s.spread*s.aimed,7,v=>r1(v)+"°",true], ["Time to steady",s=>s.ready,1.4,v=>r1(v)+" s",true],
  ["Kick",s=>s.kick,6,r1,true], ["Heard from",s=>s.loud,46,v=>Math.round(v)+" m",true],
];
function gunFactsHTML(now,then) {
  return GUN_FACTS.map(([name,read,full,write,less])=>{
    const a=read(now), b=read(then), changed=write(a)!==write(b), better=less?b<a:b>a, lo=Math.min(a,b), hi=Math.max(a,b);
    return `<div class="gunfact"><span>${name}</span><b>${changed?`<small>${write(a)}</small> `:""}<em class="${changed?better?"up":"down":""}">${write(b)}</em></b><i><s style="width:${percent(Math.min(1,lo/full))}"></s>${changed?`<u class="${better?"up":"down"}" style="width:${percent(Math.min(1,hi/full)-Math.min(1,lo/full))}"></u>`:""}</i></div>`;
  }).join("");
}
function partRowHTML(key) {
  const at=game.slots.findIndex(s=>s?.key===key), mine=game.slots.reduce((n,s)=>n+(s?.key===key?s.n:0),0), on=gunShown.on?.[gunSpot]===key, m=ITEMS[key].mount, shown=gunTry===key || on && !gunTry, recipe=RECIPES[key], where=whereIs(key);
  const button=on?`<button data-gun="off">Take it off</button>`:at>=0?`<button data-gun="put" data-key="${key}">Put it on</button>`:"";
  return `<div class="entry part ${shown?"picked":""} ${on||mine?"":"off"}" data-try="${key}">${itemIcon(key)}<span><b>${itemName(key)}</b><small class="good">${m.good}</small><small class="bad">${m.bad}</small>
    ${on||mine?"":`<small>${recipe && knows(recipe.tech)?"You can make it at the gunsmith's bench":where?"Look in "+where:"You don't have one"}</small>`}</span><i>${on?"On it":mine>1?"×"+mine:""}</i><span class="row">${button}</span></div>`;
}
function gunHTML() {
  if (!gunShown || !game.slots.includes(gunShown)) return "<p>That gun isn't in your pack any more.</p>";
  const item=ITEMS[gunShown.key], mounts=item.gun.mounts, now=gunOf(gunShown), then=gunOf(gunLooks()), [w,h]=gunPicSize(), share=lifeShare(gunShown), ammo=carried(now.ammo);
  const view=flat?"":`<img id="gunView" alt="${item.name}" draggable="false" src="${(pictureTaken=true,gunPicture(gunLooks(),w,h))}">`;
  const spots=Object.keys(mounts).map(at=>{ const key=gunTry && at===gunSpot?gunTry:gunShown.on?.[at]; return `<button class="spot ${at===gunSpot?"chosen":""}" data-spot="${at}"><em>${key?itemIcon(key):"+"}</em><span><small>${MOUNTS[at]}</small><b>${key?itemName(key):"Nothing"}</b></span></button>`; }).join("");
  return `<h3>${item.name}<span class="row"><button data-gun="back">${gunBefore==="Inventory"?"Backpack":"Back to the game"}</button></span></h3>
    <div class="gunpage"><div class="gunside"><div class="gunshow">${view}<small>Drag it to turn it around</small></div><div class="spots">${spots}</div>
      <div class="list parts">${(mounts[gunSpot]||[]).map(partRowHTML).join("")}</div></div>
    <div class="gunstats"><p>${item.about}</p>${gunFactsHTML(now,then)}
      <div class="gunfact"><span>Condition</span><b class="${share<GUN.jams?"down":""}">${percent(share)}</b><i class="${share<GUN.jams?"low":""}"><s style="width:${percent(share)}"></s></i></div>
      <p>${share<GUN.jams?"So worn that it jams now and then. ":""}In it: ${gunShown.load||0} of ${now.mag}. In your pack: ${ammo} ${itemName(now.ammo).toLowerCase()}.</p>${note?`<p class="note">${note}</p>`:""}
      <div class="row">${share<1?`<button data-gun="fix" ${have(item.fix)?"":"disabled"}>${have(item.fix)?"Clean and repair":"Repair: needs a "+itemName(item.fix).toLowerCase()}</button>`:""}${gunShown.load?'<button data-gun="empty">Unload</button>':""}
        ${gunAsk?'<button data-gun="strip" class="danger">Yes, take it apart</button><button data-gun="keep">Keep it</button>':'<button data-gun="ask">Take it apart</button>'}</div>
      ${gunAsk?'<p class="note">The gun is gone for good then. You get back gun parts, and everything that is on it and in it.</p>':""}</div></div>`;
}
MENUS.Gun=gunHTML;
function gunPressed(e) {
  const button=e.target.closest("[data-gun]"), spot=e.target.closest("[data-spot]"), row=e.target.closest("[data-try]"), what=button?.dataset.gun;
  if (!button && !spot && !row) return false;
  if (button?.disabled) return true;
  note=""; if (what!=="ask") gunAsk=false;
  playSound("click");
  if (what==="back") { if (gunBefore) openMenu(gunBefore); else closeMenu(); return true; }
  if (what==="put") { note=mountPart(gunShown,game.slots.findIndex(s=>s?.key===button.dataset.key)); if (!note) gunTry=""; }
  else if (what==="off") { note=unmount(gunShown,gunSpot); if (!note) gunTry=""; }
  else if (what==="fix") { if (!fixStack(gunShown)) note="You need a gun care kit"; else playSound("mount"); }
  else if (what==="empty") note=unloadGun(gunShown);
  else if (what==="ask") gunAsk=true;
  else if (what==="strip") { note=stripGun(game.slots.indexOf(gunShown)); if (!note) { for (const event of game.events.splice(0)) tellPlayer(event); openMenu("Inventory"); return true; } }
  else if (spot) { gunSpot=spot.dataset.spot; gunTry=""; }
  else if (row) { const key=row.dataset.try; gunTry=gunTry===key || gunShown.on?.[gunSpot]===key?"":key; }
  for (const event of game.events.splice(0)) tellPlayer(event);
  renderMenu();
  return true;
}
