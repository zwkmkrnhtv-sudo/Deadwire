// Living people on the screen: their bodies, the camps' fires and lamps, and the words over their heads.

let folkReady=false;
// Their shapes come in a file of their own, after the title is up. Then everything to draw them is made ready.
function readyFolk() {
  if (folkReady || !PEOPLE.folk1) return folkReady;
  folkReady=true;
  // The headscarf came in the orange of your own cap. Now everybody has one of their own color.
  for (const kind of ["folk2","folk2Far"]) {
    const {build}=FIGURES[kind];
    FIGURES[kind].build=()=>{ const g=build(), {bone,dye}=g.attributes; for (let i=0;i<dye.count;i++) if (bone.getX(i)===B.head && !dye.getX(i)) dye.setX(i,DYE.trim); return g; };
  }
  for (const kind of Object.keys(FIGURES)) crowdOf(kind);
  dressCrowds(); buildPrograms();
  return true;
}
function drawFolk(here,far,below,dt,time) {
  if (!readyFolk() || below) return;
  for (const p of folkNear) {
    if (!p.awake || Math.hypot(flatX(p.x)-here.x,p.z-here.z)>far || !inView(p.x,p.z) || !onScreen(flatX(p.x),elevation(p.x,p.z),p.z,5)) continue;
    animateFolk(p,dt,time);
    printsOf(p,1);
    const wide=p.act==="down"?.85:.62;
    addMatrix("contact",flatMatrix(p.x,p.z,0,wide,wide,.05));
  }
}

// ---------- Fires and lamps ----------

const campsBy=Object.values(PLACES).filter(p=>p.camp);
function drawCampLights(here,far,dt,time,lights) {
  const shine=(x,y,z,color,strong)=>{ if (lights>=lampPool.length || Math.hypot(x-here.x,z-here.z)>24) return; const lamp=lampPool[lights++]; lamp.position.set(x,y,z); lamp.color.setHex(color); lamp.intensity=strong; };
  const burn=(x,z,size,cook=1)=>{
    const y=elevation(x,z);
    drawFire(x,y+.08,z,CAMP_FIRE,size*(night>.1?1:.62)*cook,dt,time);
    if (night>.1) { glowAt(x,y+.7,z,1.5*size); shine(x,y+2.3,z,0xffb880,night*(20+2*Math.sin(time*9)+1.5*Math.sin(time*23))*size); }
  };
  for (const camp of campsBy) {
    if (Math.hypot(camp.x-here.x,camp.z-here.z)>far+20) continue;
    for (const [x,z,size] of camp.fires) burn(x,z,size);
    if (night<.1) continue;
    const near=camp.lamps.map(([x,z])=>[x,z,Math.hypot(x-here.x,z-here.z)]).sort((a,b)=>a[2]-b[2]);
    for (const [x,z] of near) { const y=elevation(x,z); glowAt(x,y+1.84,z+.3,.95); poolAt(x,z+.3,4.6); shine(x,y+2.1,z+.5,0xffcf9a,night*14); }
  }
  // Whoever is on the road at night sits around a fire next to it.
  if (night>.5) for (const key in BANDS) {
    const s=game.folk.bands[key], a=alongWay(BANDS[key],s.at), x=a.x+a.dz*3, z=a.z-a.dx*3;
    if (Math.hypot(x-here.x,z-here.z)>far || !folkNear.some(p=>p.band===key)) continue;
    instance("fireRing",x,elevation(x,z),z,1);
    burn(x,z,.9);
  }
  // People who wait for help have a lantern with them, and travellers carry one.
  const m=game.meet;
  if (night>.1 && m && !["camp","visit"].includes(m.kind) && m.stage!=="wait" && Math.hypot(m.x-here.x,m.z-here.z)<far+6) {
    const walk=m.kind==="walk", first=m.people[0], x=walk?first.x+.3:m.x+.9, z=walk?first.z+.2:m.z+.7, y=elevation(x,z);
    if (!walk) instance("lanternPost",x,y,z-.3,0);
    glowAt(x,y+(walk?1.1:1.84),z,.95); poolAt(x,z,4.6); shine(x,y+2.1,z+.2,0xffcf9a,night*15);
  }
  return lights;
}

// A camp nobody came back to: what stands there, and a page under a stone.
function drawMeet(here,far) {
  const m=game.meet;
  if (m?.kind!=="camp" || Math.hypot(m.x-here.x,m.z-here.z)>far+6) return;
  const lay=LAYS[TALES[m.tale].lay];
  for (const [kind,x,z,turn,w,d] of lay.props) {
    instance(kind,m.x+x,elevation(m.x+x,m.z+z),m.z+z,turn);
    if (w) addMatrix("contactBox",flatMatrix(m.x+x,m.z+z,turn,w*1.3,d*1.3,.09));
  }
  const [px,pz]=lay.page, x=m.x+px, z=m.z+pz, y=elevation(x,z);
  instance("letter",x,y,z,.5,1.7);
  if (!m.read) { addMatrix("warmth",flatMatrix(x,z,0,.9,.9,.2)); instance("glint",x,y+.9+.1*Math.sin(clockNow()*2.2),z,clockNow()*1.4,.7); }
}
const clockNow=()=>performance.now()/1000;

// ---------- Words and names ----------

const overHead=[];
const headSpot=typeof THREE==="undefined"?null:new THREE.Vector3();
// A few labels, used again and again, that follow whoever speaks.
function drawWords() {
  const box=el("words");
  let used=0;
  const label=(p,text,kind,up)=>{
    headSpot.set(flatX(p.x),elevation(p.x,p.z)+up,p.z).project(camera);
    if (headSpot.z>1 || Math.abs(headSpot.x)>1.05 || Math.abs(headSpot.y)>1.05) return;
    const s=overHead[used]||={box:box.appendChild(document.createElement("div")),text:"",kind:""};
    used++;
    if (s.text!==text) s.box.textContent=s.text=text;
    if (s.kind!==kind) s.box.className=s.kind=kind;
    const wide=Math.min(125,innerWidth*.3), x=Math.max(wide+6,Math.min(innerWidth-wide-6,(headSpot.x+1)/2*innerWidth)), y=Math.max(96,(1-headSpot.y)/2*innerHeight);
    s.box.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;
    s.box.hidden=false;
  };
  if (playing && !panel && !isUnder(game.hero.x)) {
    const talk=folkNear.filter(p=>p.awake && p.says && inView(p.x,p.z)).sort((a,b)=>gap(a,game.hero)-gap(b,game.hero)).slice(0,3);
    for (const p of talk) label(p,p.says,isRaider(p.group) && !p.bait?"says foe":"says",p.act==="sit"?1.6:2.15);
    const near=folkInReach()?.who;
    if (near && !talk.includes(near)) label(near,near.name+" · "+ROLE_NAMES[near.role],isRaider(near.group)?"name foe":"name",near.act==="sit"?1.55:2.1);
  }
  for (let i=used;i<overHead.length;i++) overHead[i].box.hidden=true;
}
