// The map: what you have seen of the country, drawn a little at a time. Drag it, pinch it or turn the wheel.
// Under everything lies a small picture, five metres to the dot. Roads, buildings, names and pins are drawn over it.

const DOT=5, MAP_CLOSE=90, MAP_FAR=MAP*2;
const mapView={x:0,z:0,wide:0,game:null};                       // the middle, and how many metres from side to side
const seenKey=(a,b)=>a+","+b, seenSpot=(x,z)=>game.seen.has(seenKey(Math.floor(x/SEEN),Math.floor(z/SEEN)));

// Remembers where you have been. From high ground or an open field you see a little further.
function lookAround() {
  if (isUnder(game.hero.x)) return;
  const a=Math.floor(flatX(game.hero.x)/SEEN), b=Math.floor(game.hero.z/SEEN);
  if (lookAround.at===seenKey(a,b) && lookAround.game===game) return;
  lookAround.at=seenKey(a,b); lookAround.game=game;
  for (let i=-3;i<=3;i++) for (let j=-3;j<=3;j++) if (Math.hypot(i,j)<3.3) game.seen.add(seenKey(a+i,b+j));
}

// ---------- The picture of the land ----------

const landPicture={game:null,done:new Set(),canvas:null,url:"",stale:false};
const MAP_SOIL={ farm:[93,95,66], town:[93,91,85], village:[88,92,76], base:[84,82,76] };
const hexRGB=hex=>[1,3,5].map(k=>parseInt(hex.slice(k,k+2),16));
function landColor(x,z) {
  const water=shore(x,z);
  if (heartEdge(x,z)>HEART && water<0) return water<-6?[44,76,92]:[58,94,108];
  const place=PLACES[placeAt(x,z)];
  let c;
  if (place) c=MAP_SOIL[place.ground||"town"];
  else if (inHeart(x,z)) c=x< -22 || Math.sin(x*.135)*Math.cos(z*.11)>.28?[51,65,47]:x>38?[84,83,74]:[74,82,55];
  else { const l=countryAt(x,z), h=l.here.rgb||=hexRGB(l.here.map), n=l.next.rgb||=hexRGB(l.next.map), t=.5+.5*l.deep, wood=thicket(x,z)>.06?-9:7; c=h.map((v,i)=>v*t+n[i]*(1-t)+wood*(i===1?.7:1)); }
  // Light from the northwest shows where it goes up and down.
  const light=Math.max(-9,Math.min(9,(relief(x-14,z-14)-relief(x+14,z+14))*-2.2));
  return c.map(v=>v+light);
}
function paintLand() {
  if (typeof document==="undefined") return "";
  const p=landPicture, size=MAP*2/DOT, per=SEEN/DOT;
  if (p.game!==game || p.seen!==game.seen) {
    p.canvas||=document.createElement("canvas"); p.canvas.width=p.canvas.height=size;
    Object.assign(p,{game,seen:game.seen,done:new Set(),count:-1});
  }
  if (p.count===game.seen.size) return p.url;
  p.count=game.seen.size;
  const pen=p.canvas.getContext("2d"), fresh=new Set();
  if (!pen) return "";
  for (const key of game.seen) if (!p.done.has(key)) { p.done.add(key); const [a,b]=key.split(",").map(Number); for (let i=-1;i<2;i++) for (let j=-1;j<2;j++) fresh.add(seenKey(a+i,b+j)); }
  const tile=pen.createImageData(per,per), known=(a,b)=>game.seen.has(seenKey(a,b))?1:0;
  for (const key of fresh) {
    const [a,b]=key.split(",").map(Number), left=a*SEEN, top=b*SEEN;
    if (Math.max(Math.abs(left+10),Math.abs(top+10))>=MAP) continue;
    for (let j=0;j<per;j++) for (let i=0;i<per;i++) {
      // The edge of what you know fades out softly.
      const u=(i+.5)/per-.5, v=(j+.5)/per-.5, s=u<0?-1:1, t=v<0?-1:1, fu=Math.abs(u), fv=Math.abs(v);
      const clear=(known(a,b)*(1-fu)+known(a+s,b)*fu)*(1-fv)+(known(a,b+t)*(1-fu)+known(a+s,b+t)*fu)*fv, c=landColor(left+(i+.5)*DOT,top+(j+.5)*DOT), k=(j*per+i)*4;
      tile.data[k]=c[0]; tile.data[k+1]=c[1]; tile.data[k+2]=c[2]; tile.data[k+3]=255*Math.min(1,Math.max(0,clear*1.5-.25));
    }
    pen.putImageData(tile,(left+MAP)/DOT,(top+MAP)/DOT);
  }
  return p.url=p.canvas.toDataURL();
}

// ---------- What lies on it ----------

const MAP_LINES={ main:["#1d2224",7.5,"#a59a80",4.6], rural:["#2a2b24",5,"#9a8763",3], track:["",0,"#8b7a5c",1.8] };
// Only the parts you have seen. With a road map from a shop you know the big roads before you walk them.
function seenLine(path,all) {
  let d="", on=false;
  for (const [x,z] of path) { const ok=all || seenSpot(x,z); if (ok) d+=(on?"L":"M")+x.toFixed(0)+" "+z.toFixed(0); on=ok; }
  return d;
}
const oldPaths=[t=>[3*Math.sin(t*.12),t],t=>[t,7+2.5*Math.sin(t*.09)],t=>[-55-6*Math.cos(t*.065),t],t=>[t,-46-5*Math.sin(t*.08)]].map(fn=>Array.from({length:82},(_,i)=>fn((i-40.5)*6)));
let linesDrawn={key:"",svg:""};
function roadLines(k) {
  const knows=found("roadmap"), key=game.world+":"+game.seen.size+":"+knows+":"+k.toFixed(2);
  if (linesDrawn.key===key && linesDrawn.seen===game.seen) return linesDrawn.svg;
  const draw=(d,kind,faint)=>{ const [edge,wide,ink,core]=MAP_LINES[kind], w=v=>Math.max(v,v*.36*k).toFixed(1); return !d?"":(edge && !faint?`<path d="${d}" stroke="${edge}" stroke-width="${w(wide)}"/>`:"")+`<path d="${d}" stroke="${ink}" stroke-width="${w(core)}" ${faint?'opacity=".34" stroke-dasharray="'+(7*k)+" "+(5*k)+'"':""}/>`; };
  let svg=knows?ROADS.filter(r=>r.kind!=="track").map(r=>draw(seenLine(r.path,true),r.kind,true)).join(""):"";
  for (const path of oldPaths) svg+=draw(seenLine(path),"track");
  for (const kind of ["track","rural","main"]) for (const r of ROADS) if (r.kind===kind) svg+=draw(seenLine(r.path),kind);
  for (const key in PLACES) for (const [x,z,w,d] of PLACES[key].streets||NOTHING) if (seenSpot(x,z)) svg+=draw(w>d?`M${x-w} ${z}H${x+w}`:`M${x} ${z-d}V${z+d}`,"main");
  linesDrawn={key,svg:`<g fill="none" stroke-linejoin="round" stroke-linecap="round">${svg}</g>`,seen:game.seen};
  return linesDrawn.svg;
}
// Towns have one name, though some are made of several places.
const TOWNS=Object.values(Object.entries(PLACES).reduce((all,[key,p])=>{ const t=all[p.town||p.level||key]||={name:p.town||(PLACES[p.level]||p).name,parts:[]}; t.parts.push(p); return all; },{}))
  .map(t=>({...t,x:t.parts.reduce((s,p)=>s+p.x,0)/t.parts.length,top:Math.min(...t.parts.map(p=>p.z-p.b)),z:t.parts.reduce((s,p)=>s+p.z,0)/t.parts.length,big:t.parts.some(p=>(p.ground||"town")!=="farm" && p.a*p.b>1600)}));
const townKnown=t=>t.parts.some(p=>game.visited[p.name])?2:found("roadmap") && t.big && !t.parts.some(p=>["nine","four","thirty"].some(k=>PLACES[k]===p))?1:0;
// The name of a country stands in the middle of what you have seen of it.
let namesDrawn={size:-1};
function countryNames() {
  if (namesDrawn.size===game.seen.size && namesDrawn.seen===game.seen) return namesDrawn.list;
  const all=new Map();
  for (const key of game.seen) {
    const [a,b]=key.split(",").map(n=>(+n+.5)*SEEN); if (heartEdge(a,b)>MAP) continue;
    const name=inHeart(a,b)?(Math.hypot(a,b)<60?"":b< -40?"North Ridge":a< -22?"Pinewood":a>38?"Quarry Hills":"Low Fields"):countryAt(a,b).here.name;
    if (!name) continue;
    const one=all.get(name)||all.set(name,[0,0,0]).get(name); one[0]+=a; one[1]+=b; one[2]++;
  }
  namesDrawn={size:game.seen.size,seen:game.seen,list:[...all].filter(([,[,,n]])=>n>11).map(([name,[a,b,n]])=>({name,x:a/n,z:b/n,near:inHeart(a/n,b/n)}))};
  return namesDrawn.list;
}
// Your properties on the map: the land, and what you call it.
function yourLand(label) {
  return ["",...Object.keys(game.homes)].map(id=>{ const l=landOf(id); return l.x1-l.x0>400?"":`<rect x="${l.x0}" y="${l.z0}" width="${l.x1-l.x0}" height="${l.z1-l.z0}" fill="#e0954a22" stroke="#e0954a" stroke-width="1.6" stroke-dasharray="6 3"/>${id && !houseOf(id)?label(game.homes[id].x,game.homes[id].z,clean(homeName(id)),"#ffc48a"):""}`; }).join("");
}

// ---------- All together ----------

const mapBox=()=>{ const {x,z,wide}=mapView; return {left:x-wide/2,top:z-wide/2,wide,k:wide/400}; };
function aimMap(x,z,wide) {
  wide=Math.max(MAP_CLOSE,Math.min(MAP_FAR,wide));
  const end=Math.max(0,MAP+60-wide/2);
  Object.assign(mapView,{x:Math.max(-end,Math.min(end,x)),z:Math.max(-end,Math.min(end,z)),wide,game});
}
// The first look: you, and the closest thing worth a walk.
function firstLook() {
  const me=surfaceSpot(), near=leads().filter(l=>l.main).sort((a,b)=>Math.hypot(a.x-me.x,a.z-me.z)-Math.hypot(b.x-me.x,b.z-me.z))[0], far=near?Math.hypot(near.x-me.x,near.z-me.z):0;
  aimMap(near && far<500?(me.x+near.x)/2:me.x,near && far<500?(me.z+near.z)/2:me.z,Math.max(240,far<500?far+120:0));
}
function mapInner() {
  const {left,top,wide,k}=mapBox(), h={...game.hero,...surfaceSpot()}, crew=game.crew.map(c=>({...c,...surfaceSpot(c)})), list=leads(), within=(x,z,more=0)=>x>left-more && x<left+wide+more && z>top-more && z<top+wide+more;
  const limit=(v,text,size=1)=>{ const half=text.length*4.1*k*size; return wide<half*2?v:Math.max(left+half,Math.min(left+wide-half,v)); };
  const label=(x,z,text,color="#e8eae2",up=-9,more="")=>within(x,z,30)?`<text x="${limit(x,text).toFixed(1)}" y="${(z+up*k).toFixed(1)}" fill="${color}" text-anchor="middle"${more}>${text}</text>`:"";
  const close=wide<620, shape=h=>`<path d="${h.plan.floors.find(f=>f.level===0).squares.map(([i,j])=>`M${h.ox+i*2-1.1} ${h.oz+j*2-1.1}h2.2v2.2h-2.2Z`).join("")}" fill="#c9bfa6"/>`;
  // Buildings show their true shape once you have been near. From far away a town is one grey patch.
  const houses=HOUSES.filter(h=>within(h.x,h.z,20) && seenSpot(h.x,h.z)).map(h=>close?shape(h):`<rect x="${h.x-h.wide}" y="${h.z-h.deep}" width="${h.wide*2}" height="${h.deep*2}" fill="#b3aa94"/>`).join("");
  const spots=wide>1100?"":SITES.filter(s=>!s[5] && within(s[2],s[3]) && seenSpot(s[2],s[3]) && !list.some(lead=>lead.name===s[0])).map(({0:name,2:x,3:z,house})=>house?label(x,z,name,"#c9cfc4",-13):`<rect x="${x-3.5*k}" y="${z-3.5*k}" width="${7*k}" height="${7*k}" fill="#c9bfa6" stroke="#15191a" stroke-width="${1.5*k}"/>${label(x,z,name,"#c9cfc4")}`).join("");
  const rich=wide>1400?"":DEPOSITS.filter(d=>within(d.x,d.z) && seenSpot(d.x,d.z)).map(d=>`<path transform="translate(${d.x} ${d.z}) scale(${k})" d="M0 -7L7 0L0 7L-7 0Z" fill="${DEPOSIT_KINDS[d.kind].mark}" stroke="#15191a" stroke-width="2"/>${list.some(l=>l.name===d.name) || outpostIds().some(id=>game.homes[id].outpost===d.id)?"":label(d.x,d.z,d.name,"#e6d9a8",-11)}`).join("");
  const own=wide>360?"":HOUSES.filter(h=>h.site[5] && game.homes[h.name] && within(h.x,h.z)).map(h=>label(h.x,h.z,clean(homeName(h.name)),"#ffc48a",4)).join("");
  const towns=TOWNS.map(t=>{ const know=townKnown(t); return !know || !t.big && wide>1100 || list.some(l=>l.name===t.name)?"":label(t.x,wide>700?t.z:t.top,wide>1100?t.name.replace(/ (Works|Station|Services)$/,""):t.name,know===2?"#f1ecda":"#a9a894",wide>700?4:-6,` font-weight="700" font-size="${(t.big?17:14)*k}"`); }).join("");
  // Names of countries stand where no other name is. Where there is no room for one, it waits until you come closer.
  const taken=TOWNS.filter(t=>townKnown(t) && (t.big || wide<1100)).map(t=>[t.x,wide>700?t.z:t.top,(t.name.length*5+8)*k]);
  const room=n=>{ const half=n.name.length*6.1*k, x=limit(n.x,n.name,1.55); for (const step of [0,-22,22,-44,44,-66,66]) { const z=n.z+step*k; if (taken.some(([a,b,w])=>Math.abs(a-x)<half+w && Math.abs(b-z)<19*k)) continue; taken.push([x,z,half]); return [x,z]; } return null; };
  const names=wide<330?"":countryNames().filter(n=>!n.near || wide<900).map(n=>{ const spot=room(n); return spot?`<text x="${spot[0].toFixed(0)}" y="${spot[1].toFixed(0)}" text-anchor="middle" fill="#e8eae27a" letter-spacing="${2.4*k}" font-size="${14*k}" class="country">${n.name.toUpperCase()}</text>`:""; }).join("");
  const rings=list.map(l=>`<circle cx="${l.x}" cy="${l.z}" r="${Math.max(l.size,9*k)}" fill="${l.main?"#ff963e33":"#7fc4d833"}" stroke="${l.main?"#ff963e":"#7fc4d8"}" stroke-width="${2.2*k}" stroke-dasharray="${6*k} ${4*k}"/>${label(l.x,l.z-Math.max(l.size,9*k),l.name,l.main?"#ffc48a":"#a9dcea",-7)}`).join("");
  // A scale, so a long way looks like one.
  const unit=[20,50,100,200,500].find(v=>v/k>58)||500, sx=left+14*k, sz=top+wide-14*k, at=(x,z)=>`translate(${x.toFixed(1)} ${z.toFixed(1)})`, house="M0 -14 11 -4V9H-11V-4Z";
  return `${landPicture.url?`<image href="${landPicture.url}" x="${-MAP}" y="${-MAP}" width="${MAP*2}" height="${MAP*2}" preserveAspectRatio="none"/>`:""}<rect x="${-MAP}" y="${-MAP}" width="${MAP*2}" height="${MAP*2}" fill="none" stroke="#39443f" stroke-width="${2*k}"/>${roadLines(k)}${yourLand(label)}${houses}${names}${spots}${towns}${own}${rich}${rings}
    ${crew.map(c=>`<circle cx="${flatX(c.x)}" cy="${c.z}" r="${4*k}" fill="#9ad7c8" stroke="#15191a" stroke-width="${k}"/>${wide<700?label(flatX(c.x),c.z,clean(c.name),"#9ad7c8",17):""}`).join("")}${pinSymbols(h,k)}
    ${game.base?`<path transform="scale(${k*.8})" d="${house}" fill="#8a8d86" stroke="#15191a" stroke-width="2"/>`:""}<path transform="${at(game.base?HOME.x:0,game.base?HOME.z:0)} scale(${k})" d="${house}" fill="#ff963e" stroke="#15191a" stroke-width="2"/>
    ${wide>1400?"":carsKnown().filter(c=>c.id!==game.hero.drives).map(c=>`<g transform="${at(c.x,c.z)} scale(${k*.9})"><path d="M-9 3V-1L-6 -2L-4 -7H4L6 -2L9 -1V3Z" fill="${carRuns(c)?"#ffcb71":"#9aa19c"}" stroke="#15191a" stroke-width="1.6"/><circle cx="-5" cy="4" r="2.4" fill="#15191a"/><circle cx="5" cy="4" r="2.4" fill="#15191a"/></g>`).join("")}
    <path d="M0 -11 8 9 0 4 -8 9Z" transform="${at(h.x,h.z)} rotate(${(180-h.angle*57.3).toFixed(0)}) scale(${k})" fill="#fff" stroke="#15191a" stroke-width="2"/>
    <path d="M${sx} ${sz-4*k}v${4*k}h${unit}v${-4*k}" fill="none" stroke="#e8eae2" stroke-width="${1.6*k}"/><text x="${sx+unit/2}" y="${sz-5*k}" fill="#e8eae2" text-anchor="middle" font-size="${11*k}">${unit} m</text>`;
}
const mapHead=()=>{ const {left,top,wide,k}=mapBox(); return {viewBox:[left,top,wide,wide].map(v=>v.toFixed(1)).join(" "),size:(13*k).toFixed(2)}; };
function mapHTML() {
  lookAround();
  if (mapView.game!==game) firstLook();
  paintLand();
  const list=leads(), head=mapHead(), seconds=Math.ceil(secondsToHorde()), time=seconds>=100?Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0"):seconds+" s", away=farTo(HOME.x,HOME.z)>=12;
  const known=[...TOWNS.filter(t=>townKnown(t) && !list.some(l=>l.name===t.name)).map(t=>({name:t.name,x:t.x,z:t.z,about:townKnown(t)===2?"":"From the road map"})),...DEPOSITS.filter(d=>seenSpot(d.x,d.z) && !outpostIds().some(id=>game.homes[id].outpost===d.id)).map(d=>({name:d.name,x:d.x,z:d.z,about:DEPOSIT_KINDS[d.kind].name})),...Object.keys(game.homes).filter(id=>id!==game.base).map(id=>{ const f=homeFacts(id); return {name:clean(homeName(id)),x:f.at.x,z:f.at.z,about:"Yours"}; })].sort((a,b)=>farTo(a.x,a.z)-farTo(b.x,b.z));
  return `<div class="split map"><div class="main"><div class="mapframe"><svg id="map" viewBox="${head.viewBox}" style="font-size:${head.size}px" role="img" aria-label="Map">${mapInner()}</svg>
      <div class="maptools"><button data-map="in" title="Closer">+</button><button data-map="out" title="Further">−</button><button data-map="me" title="Where you are">◎</button><button data-map="all" title="The whole country">⛶</button></div></div></div>
    <div class="side">${game.plans.length || planNow()?`<div class="row"><button data-go="Plans">Your plans</button></div>`:""}${pinPanel()}${game.crew.length || settlementOpen()?`<div class="row">${settlementOpen()?'<button data-go="Settlement">Your places</button>':""}${game.crew.length?'<button data-go="Companions">Companions</button>':""}</div>`:""}${letters().length?`<div class="row"><button data-go="Papers">Papers you found · ${letters().length}</button></div>`:""}<h3>Where to go</h3><div class="list">${list.map(leadHTML).join("")||`<p class="static">${game.radio.fixed?"No leads right now. The radio will call.":"The radio in your cabin could tell you about places. It's broken."}</p>`}</div>
      ${claimHTML()}<h3>Home${game.base?" · "+clean(baseHouse()?.name||"Radio station"):""}</h3><div class="entry"><em>${away?arrowTo(HOME.x,HOME.z):"•"}</em><span><b>${away?walkText(farTo(HOME.x,HOME.z))+" on foot":"You're home"}</b><small>${game.phase==="night" && hordeDay()?"The horde is there now":"The next horde comes in "+time}</small></span></div>
      ${known.length?`<h3>Places you know</h3><div class="list">${known.map(p=>`<button class="entry" data-map="go" data-x="${Math.round(p.x)}" data-z="${Math.round(p.z)}"><em>${arrowTo(p.x,p.z)}</em><span><b>${p.name}</b><small>${roughly(farTo(p.x,p.z))} m · ${walkText(farTo(p.x,p.z))} on foot${p.about?" · "+p.about:""}</small></span></button>`).join("")}</div>`:""}</div></div>`;
}
function pinSymbols(me,k) {
  const pin=trackedPin();
  const heading=pin?`<path d="M${me.x} ${me.z}L${pin.x} ${pin.z}" stroke="#ffcb71" stroke-width="${2*k}" stroke-dasharray="${5*k} ${4*k}"/>`:"";
  return heading+game.pins.map(p=>`<g transform="translate(${p.x} ${p.z}) scale(${k})" data-pin="${p.id}">
    <path d="M0 0L-10 -12A12 12 0 1 1 10 -12Z" fill="${pin===p?"#ff992d":"#70bec6"}" stroke="#15191a" stroke-width="2"/>
    <text y="-14" font-size="14" text-anchor="middle" fill="white">${p.id}</text></g>`).join("");
}
function pinPanel() {
  const extent=Math.ceil(MAP/SEEN), share=100*game.seen.size/(4*extent*extent);
  return `<h3>Mapped ${share<10?share.toFixed(1):Math.floor(Math.min(100,share))}% · Pins ${game.pins.length}/${MAP_PINS}</h3>
    <p class="facts">Drag the map to move it. Tap it to pin a destination; the dashed line shows the direction.</p>
    <div class="row lab"><button data-marker="here">Mark here</button><button data-marker="home">Track home</button></div>
    ${note?`<small>${clean(note)}</small>`:""}
    ${game.pins.map(p=>`<div class="entry"><span><b>${p.id} · ${clean(p.name)}</b> · ${arrowTo(p.x,p.z)} ${Math.round(farTo(p.x,p.z))} m
      <div class="row lab">${p===trackedPin()?`<input id="pinName" maxlength="20" aria-label="Waypoint name" value="${clean(p.name)}"><button data-marker="name" data-id="${p.id}">Rename</button>`:""}
      <button data-marker="track" data-id="${p.id}">${p===trackedPin()?"Stop tracking":"Track"}</button>
      <button data-marker="remove" data-id="${p.id}">Remove</button></div></span></div>`).join("")}`;
}

// ---------- Hands on the map ----------

let mapWaits=false;
// Draws only the map again, not the whole menu. At most once for each picture on the screen.
function redrawMap() {
  if (mapWaits) return;
  mapWaits=true;
  requestAnimationFrame(()=>{ mapWaits=false; const svg=el("map"); if (!svg) return; const head=mapHead(); svg.setAttribute("viewBox",head.viewBox); svg.style.fontSize=head.size+"px"; svg.innerHTML=mapInner(); });
}
const mapSpot=(e,svg)=>{ const b=svg.getBoundingClientRect(), {left,top,wide}=mapBox(), size=Math.min(b.width,b.height); return {x:left+(e.clientX-b.left-(b.width-size)/2)/size*wide,z:top+(e.clientY-b.top-(b.height-size)/2)/size*wide,perDot:wide/size}; };
// Closer or further, around one spot that stays where it is.
function zoomMap(by,at={x:mapView.x,z:mapView.z}) {
  const wide=Math.max(MAP_CLOSE,Math.min(MAP_FAR,mapView.wide*by)), t=wide/mapView.wide;
  aimMap(at.x+(mapView.x-at.x)*t,at.z+(mapView.z-at.z)*t,wide); redrawMap();
}
const mapTouches=new Map();
let mapMoved=0;                          // how far the finger went: a short touch is a tap, a long one moves the map
if (typeof document!=="undefined" && document.addEventListener) {
  document.addEventListener("pointerdown",e=>{ const svg=e.target.closest?.("#map"); if (!svg) return; if (!mapTouches.size) mapMoved=0; mapTouches.set(e.pointerId,{x:e.clientX,y:e.clientY}); });
  document.addEventListener("pointermove",e=>{
    const last=mapTouches.get(e.pointerId), svg=el("map"); if (!last || !svg) return;
    const {perDot}=mapSpot(e,svg), dx=e.clientX-last.x, dy=e.clientY-last.y;
    mapMoved+=Math.hypot(dx,dy);
    if (mapTouches.size===2) {
      const other=[...mapTouches].find(([id])=>id!==e.pointerId)[1], was=Math.hypot(last.x-other.x,last.y-other.y)||1, now=Math.hypot(e.clientX-other.x,e.clientY-other.y)||1, mid=mapSpot({clientX:(e.clientX+other.x)/2,clientY:(e.clientY+other.y)/2},svg);
      last.x=e.clientX; last.y=e.clientY;
      aimMap(mapView.x-dx*perDot/2,mapView.z-dy*perDot/2,mapView.wide); zoomMap(was/now,mid); mapMoved=99;
      return;
    }
    last.x=e.clientX; last.y=e.clientY;
    if (mapMoved<7) return;
    aimMap(mapView.x-dx*perDot,mapView.z-dy*perDot,mapView.wide); redrawMap();
  });
  for (const name of ["pointerup","pointercancel"]) document.addEventListener(name,e=>mapTouches.delete(e.pointerId));
  document.addEventListener("wheel",e=>{ const svg=e.target.closest?.("#map"); if (!svg) return; e.preventDefault(); zoomMap(Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.004),mapSpot(e,svg)); },{passive:false});
}
function handleMapClick(e) {
  const svg=e.target.closest("#map"), button=e.target.closest("[data-marker]"), tool=e.target.closest("[data-map]");
  if (!svg && !button && !tool) return false;
  note="";
  if (tool) {
    const {map,x,z}=tool.dataset, me=surfaceSpot();
    if (map==="in" || map==="out") { zoomMap(map==="in"?.6:1/.6); return true; }
    if (map==="me") aimMap(me.x,me.z,Math.min(mapView.wide,300)); else if (map==="all") aimMap(0,0,MAP_FAR); else { aimMap(+x,+z,Math.min(mapView.wide,420)); if (!markSpot(+x,+z)) note="Remove a pin to add another."; else trackedPin().name=tool.querySelector("b")?.textContent.slice(0,20)||trackedPin().name; }
    renderMenu();
    return true;
  }
  if (svg) {
    if (mapMoved>=7) return true;
    const pin=e.target.closest("[data-pin]");
    if (pin) game.tracking=+pin.dataset.pin;
    else { const at=mapSpot(e,svg); if (Math.max(Math.abs(at.x),Math.abs(at.z))>MAP) return true; if (!markSpot(at.x,at.z)) note="Remove a pin to add another."; }
  } else {
    const {marker,id}=button.dataset;
    if (marker==="here" || marker==="home") {
      const at=marker==="home"?HOME:surfaceSpot();
      if (!markSpot(at.x,at.z)) note="Remove a pin to add another.";
      else if (marker==="home") trackedPin().name="Home";
    } else changePin(+id,marker,el("pinName")?.value);
  }
  renderMenu();
  return true;
}
