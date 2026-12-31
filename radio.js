// The radio and the map: two menus that tell you where to go.

const ARROWS=["↑","↗","→","↘","↓","↙","←","↖"];
// Which way something lies on the screen, as it is turned now.
function arrowTo(x,z) {
  const me=surfaceSpot(isUnder(x)?{x:flatX(game.hero.x),z:game.hero.z}:game.hero), dx=flatX(x)-me.x, dz=z-me.z, across=dx*lens.toEyeZ-dz*lens.toEyeX;
  return ARROWS[(Math.round(Math.atan2(across,-towardEye(dx,dz))*4/Math.PI)+8)%8];
}
const farTo=(x,z)=>{ const me=surfaceSpot(isUnder(x)?{x:flatX(game.hero.x),z:game.hero.z}:game.hero); return Math.hypot(flatX(x)-me.x,z-me.z); };
const roughly=m=>m<40?Math.round(m/5)*5:Math.round(m/10)*10;
const walkText=m=>{ const s=Math.round(m/STANCE.travel); return s<60?s+" s":Math.floor(s/60)+":"+String(s%60).padStart(2,"0"); };

// The line under the goal: which way, and how far.
function goalWay(at) {
  if (!at) return "";
  const far=farTo(at.x,at.z);
  if (bunkerNow() && !isUnder(at.x)) return at===HOME?"Take the stairs up":"";
  if(at===trackedPin()) return far<PIN_DISTANCE?"Map · stop tracking or choose another pin":arrowTo(at.x,at.z)+" "+Math.round(far)+" m · "+walkText(far)+" on foot";
  if (at.place && outside(PLACES[at.place],flatX(game.hero.x),game.hero.z)<0) return "You're there. Look around";
  if (at===HOME ? homeInterior(game.hero.x,game.hero.z) || far<9 : far<9) return at===HOME?"":"Close by. Look around";
  return `${arrowTo(at.x,at.z)} ${at.name} · ${roughly(far)} m`;
}

// ---------- The radio ----------

let shownSignal="";
function radioHTML() {
  const {fixed,amp}=game.radio, picture=key=>flat?`<i class="letter">${FINDS[key].name.slice(0,2)}</i>`:`<img alt="" src="${pictures["find:"+key]||=(pictureTaken=true,takePicture([FINDS[key].model]))}">`;
  const partHTML=(key,where)=>`<div class="entry ${found(key)?"done":"off"}">${picture(key)}<span><b>${FINDS[key].name}</b><small>${found(key)?FINDS[key].about:where}</small></span><i>${found(key)?"Here":"Missing"}</i></div>`;
  if (!fixed && stationHere()) return `<div class="radio"><p class="static">It hisses. It needs the frequency from the radio in your cabin. Fix that one first.</p></div>`;
  if (!fixed) {
    const ready=RADIO_PARTS.every(found);
    return `<div class="radio"><p class="static">Nothing. The battery is flat and the antenna wire is gone.</p><h3>What it needs</h3><div class="list">${RADIO_PARTS.map(key=>partHTML(key,`Try ${FINDS[key].where}, ${arrowTo(FINDS[key].x,FINDS[key].z)} ${roughly(farTo(FINDS[key].x,FINDS[key].z))} m from here`)).join("")}</div>
      <div class="row big"><button data-radio="mend" ${ready?"":"disabled"}>Fix the radio</button></div></div>`;
  }
  const signal=SIGNALS.find(s=>s.id===shownSignal) || SIGNALS.find(s=>s.id===game.radio.heard.at(-1)), old=game.radio.heard.map(id=>SIGNALS.find(s=>s.id===id)).filter(s=>s && s!==signal).reverse();
  const lines=leads().filter(l=>l.id!=="battery" && l.id!=="wire");
  return `<div class="radio">${signal?`<div class="signal"><small>Signal from</small><b>${signal.from}</b>${signal.text.map(t=>`<p>${t}</p>`).join("")}</div>`:`<p class="static">Only static right now.</p>`}
    ${["log12","memo12","neural","tape"].filter(found).map(key=>`<div class="signal"><b>${FINDS[key].name}</b><p>${FINDS[key].about}</p></div>`).join("")}
    ${game.decoded?'<div class="row"><button data-go="Technology">Zombie research</button></div>':""}
    ${hqHTML()}
    ${found("amp") && !amp?`<div class="row big"><button data-radio="mend">Fit the amplifier</button></div>`:""}
    ${lines.length?`<h3>Leads<span class="row"><button data-go="Map">Open the map</button></span></h3><div class="list">${lines.map(leadHTML).join("")}</div>`:""}
    ${old.length?`<h3>Heard before</h3><div class="row">${old.map(s=>`<button data-radio="${s.id}">${s.from}</button>`).join("")}</div>`:""}</div>`;
}
function leadHTML(l) {
  const far=farTo(l.x,l.z), inside=far<l.size, what={four:"Look under the big mast",nine:"Something is under the ground there",echo12:"Find Site Twelve and search below ground",decode:"Return the blueprint to your cabin radio",farm:"Bring the hens home",town:[!found("amp")&&"an amplifier",!found("board")&&"a targeting board"].filter(Boolean).join(" and "),supply:"It won't be there for long",battery:"A battery for the radio",wire:"Copper wire for the radio"}[l.id];
  return `<div class="entry lead ${l.main?"main":""}"><em>${inside?"•":arrowTo(l.x,l.z)}</em><span><b>${l.name}</b><small>${what[0].toUpperCase()+what.slice(1)}</small><small>${inside?"Somewhere right here":`About ${roughly(far)} m · ${walkText(far)} on foot`}</small></span></div>`;
}
// What the radio's own buttons do.
function radioPressed(what) {
  if (what.startsWith("hq:")) return hqPressed(what);
  if (what==="mend") {
    const done=mendRadio();
    if (done==="stronger") say("The radio hears much further now");
    const next=waitingSignal();
    if (next) { listen(); shownSignal=next.id; }
  } else { shownSignal=what; playSound("signal"); }
}
function openRadio() {
  if(decodePlans()) say("Blueprint decoded · Technology unlocked");
  const next=waitingSignal();
  if (next) { listen(); shownSignal=next.id; }
  openMenu("Radio");
}

// ---------- The map ----------

function lookAround() {                  // remembers where you have been
  if (isUnder(game.hero.x)) return;
  const a=Math.floor(flatX(game.hero.x)/SEEN), b=Math.floor(game.hero.z/SEEN);
  if (lookAround.at===a+","+b && lookAround.game===game) return;
  lookAround.at=a+","+b; lookAround.game=game;
  for (let i=-2;i<=2;i++) for (let j=-2;j<=2;j++) if (Math.abs(i)+Math.abs(j)<4) game.seen.add((a+i)+","+(b+j));
}
let landDrawn={key:"",svg:""};
function landSVG() {
  const key=game.world+":"+game.seen.size;
  if (landDrawn.seen===game.seen && landDrawn.key===key) return landDrawn.svg;
  const step=10, paths={}, colors={wood:"#33412f",field:"#4a5237",quarry:"#54534a",town:"#5d5b55",dark:"#20282a"};
  for (let z=-MAP;z<MAP;z+=step) {
    let run=null;
    const flush=end=>{ if (run) (paths[run.kind]||=[]).push(`M${run.x} ${z}H${end}V${z+step}H${run.x}Z`); run=null; };
    for (let x=-MAP;x<MAP;x+=step) {
      const cx=x+5, cz=z+5, kind=!game.seen.has(Math.floor(cx/SEEN)+","+Math.floor(cz/SEEN))?"dark":placeAt(cx,cz)==="town"?"town":cx< -22 || Math.sin(cx*.135)*Math.cos(cz*.11)>.28?"wood":cx>38?"quarry":"field";
      if (run?.kind!==kind) { flush(x); run={kind,x}; }
    }
    flush(MAP);
  }
  const line=fn=>{ let d="", on=false; for (let t=-MAP;t<=MAP;t+=6) { const [x,z]=fn(t), ok=game.seen.has(Math.floor(x/SEEN)+","+Math.floor(z/SEEN)); d+=ok?`${on?"L":"M"}${x.toFixed(1)} ${z.toFixed(1)}`:""; on=ok; } return d; };
  const roads=[t=>[3*Math.sin(t*.12),t],t=>[t,7+2.5*Math.sin(t*.09)],t=>[-55-6*Math.cos(t*.065),t],t=>[t,-46-5*Math.sin(t*.08)]].map(line).filter(Boolean);
  const svg=Object.entries(paths).map(([kind,d])=>`<path fill="${colors[kind]}" d="${d.join("")}"/>`).join("")+roads.map(d=>`<path d="${d}" fill="none" stroke="#8b7a5c" stroke-width="4" stroke-linejoin="round"/>`).join("");
  landDrawn={key,svg,seen:game.seen};
  return svg;
}
// Your properties on the map: the land, and what you call it.
function yourLand(label) {
  return ["",...Object.keys(game.homes)].map(id=>{ const l=landOf(id); return l.x1-l.x0>400?"":`<rect x="${l.x0}" y="${l.z0}" width="${l.x1-l.x0}" height="${l.z1-l.z0}" fill="#e0954a22" stroke="#e0954a" stroke-width="1.6" stroke-dasharray="6 3"/>${id && !houseOf(id)?label(game.homes[id].x,game.homes[id].z,clean(homeName(id)),"#ffc48a"):""}`; }).join("");
}
function mapHTML() {
  lookAround();
  const h={...game.hero,...surfaceSpot()}, crew=game.crew.map(c=>({...c,...surfaceSpot(c)})), seen=(x,z)=>game.seen.has(Math.floor(x/SEEN)+","+Math.floor(z/SEEN)), list=leads(), around=[[0,0,45],[HOME.x,HOME.z,30],[h.x,h.z,45],...list.map(l=>[l.x,l.z,l.size+22]),...game.pins.map(p=>[p.x,p.z,10]),...crew.map(c=>[c.x,c.z,12]),...[...game.seen].map(k=>k.split(",").map(n=>(+n+.5)*SEEN)).map(([x,z])=>[x,z,10])];
  // Only as much land as there is something to see on, in a square.
  const west=Math.min(...around.map(a=>a[0]-a[2])), east=Math.max(...around.map(a=>a[0]+a[2])), north=Math.min(...around.map(a=>a[1]-a[2])), south=Math.max(...around.map(a=>a[1]+a[2]));
  const wide=Math.min(MAP*2,Math.max(180,east-west,south-north)), left=Math.max(-MAP,Math.min(MAP-wide,(west+east-wide)/2)), top=Math.max(-MAP,Math.min(MAP-wide,(north+south-wide)/2)), k=wide/400;
  const limit=(v,text)=>{ const half=text.length*4.1*k; return Math.max(left+half,Math.min(left+wide-half,v)); };
  const label=(x,z,text,color="#e8eae2",up=-9)=>`<text x="${limit(x,text).toFixed(1)}" y="${(z+up*k).toFixed(1)}" fill="${color}" text-anchor="middle">${text}</text>`;
  // Buildings show their true shape once you have been near.
  const shape=h=>`<path d="${h.plan.floors.find(f=>f.level===0).squares.map(([i,j])=>`M${h.ox+i*2-1.1} ${h.oz+j*2-1.1}h2.2v2.2h-2.2Z`).join("")}" fill="#c9bfa6"/>`;
  const spots=HOUSES.filter(h=>seen(h.x,h.z)).map(shape).join("")+SITES.filter(s=>!s[5] && seen(s[2],s[3]) && !list.some(lead=>lead.name===s[0])).map(({0:name,2:x,3:z,house})=>house?label(x,z,name,"#c9cfc4",-13):`<rect x="${x-3.5*k}" y="${z-3.5*k}" width="${7*k}" height="${7*k}" fill="#c9bfa6" stroke="#15191a" stroke-width="1.5"/>${label(x,z,name,"#c9cfc4")}`).join("");
  const big=Object.entries(PLACES).filter(([,p])=>game.visited[p.name]).map(([,p])=>`<rect x="${p.x-p.a}" y="${p.z-p.b}" width="${p.a*2}" height="${p.b*2}" fill="none" stroke="#c9bfa6" stroke-width="2"/>${list.some(l=>l.name===p.name)?"":label(p.x,p.z-p.b,p.name)}`).join("");
  const rings=list.map(l=>`<circle cx="${l.x}" cy="${l.z}" r="${l.size}" fill="${l.main?"#ff963e33":"#7fc4d833"}" stroke="${l.main?"#ff963e":"#7fc4d8"}" stroke-width="2.5" stroke-dasharray="7 5"/>${label(l.x,l.z-l.size,l.name,l.main?"#ffc48a":"#a9dcea",-7)}`).join("");
  const seconds=Math.ceil(secondsToHorde()), time=seconds>=100?Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0"):seconds+" s";
  return `<div class="split map"><div class="main"><svg id="map" viewBox="${left} ${top} ${wide} ${wide}" style="font-size:${(15*k).toFixed(1)}px" role="img" aria-label="Map">${landSVG()}${yourLand(label)}${spots}${big}${rings}${crew.map(c=>`<circle cx="${flatX(c.x)}" cy="${c.z}" r="${4*k}" fill="#9ad7c8"/>${label(flatX(c.x),c.z,clean(c.name),"#9ad7c8",17)}`).join("")}
      ${pinSymbols(h,k)}
      ${game.base?`<path transform="scale(${k*.8})" d="M0 -14 11 -4V9H-11V-4Z" fill="#8a8d86" stroke="#15191a" stroke-width="2"/>`:""}<path transform="translate(${game.base?HOME.x:0} ${game.base?HOME.z:0}) scale(${k})" d="M0 -14 11 -4V9H-11V-4Z" fill="#ff963e" stroke="#15191a" stroke-width="2"/>
      <path d="M0 -11 8 9 0 4 -8 9Z" transform="translate(${h.x.toFixed(1)} ${h.z.toFixed(1)}) rotate(${(180-h.angle*57.3).toFixed(0)}) scale(${k})" fill="#fff" stroke="#15191a" stroke-width="2"/></svg></div>
    <div class="side">${pinPanel()}${game.crew.length || settlementOpen()?`<div class="row">${settlementOpen()?'<button data-go="Settlement">Your places</button>':""}${game.crew.length?'<button data-go="Companions">Companions</button>':""}</div>`:""}<h3>Where to go</h3><div class="list">${list.map(leadHTML).join("")||`<p class="static">${game.radio.fixed?"No leads right now. The radio will call.":"The radio in your cabin could tell you about places. It's broken."}</p>`}</div>
      ${claimHTML()}<h3>Home${game.base?" · "+clean(baseHouse()?.name||"Radio station"):""}</h3><div class="entry"><em>${farTo(HOME.x,HOME.z)<12?"•":arrowTo(HOME.x,HOME.z)}</em><span><b>${farTo(HOME.x,HOME.z)<12?"You're home":walkText(farTo(HOME.x,HOME.z))+" on foot"}</b><small>${game.phase==="night" && hordeDay()?"The horde is there now":"The next horde comes in "+time}</small></span></div></div></div>`;
}

function pinSymbols(me,k) {
  const pin=trackedPin();
  const heading=pin?`<path d="M${me.x} ${me.z}L${pin.x} ${pin.z}" stroke="#ffcb71" stroke-width="${2*k}" stroke-dasharray="${5*k} ${4*k}"/>`:"";
  return heading+game.pins.map(p=>`<g transform="translate(${p.x} ${p.z}) scale(${k})" data-pin="${p.id}">
    <path d="M0 0L-10 -12A12 12 0 1 1 10 -12Z" fill="${pin===p?"#ff992d":"#70bec6"}" stroke="#15191a" stroke-width="2"/>
    <text y="-14" font-size="14" text-anchor="middle" fill="white">${p.id}</text></g>`).join("");
}
function pinPanel() {
  const extent=Math.ceil(MAP/SEEN);
  const known=[...game.seen].filter(s=>s.split(",").every(n=>+n>=-extent && +n<extent)).length;
  return `<h3>Mapped ${Math.floor(100*known/(4*extent*extent))}% · Pins ${game.pins.length}/${MAP_PINS}</h3>
    <p class="facts">Tap the map to pin a destination. The dashed line shows direction.</p>
    <div class="row lab"><button data-marker="here">Mark here</button><button data-marker="home">Track home</button></div>
    ${note?`<small>${clean(note)}</small>`:""}
    ${game.pins.map(p=>`<div class="entry"><span><b>${p.id} · ${clean(p.name)}</b> · ${arrowTo(p.x,p.z)} ${Math.round(farTo(p.x,p.z))} m
      <div class="row lab">${p===trackedPin()?`<input id="pinName" maxlength="20" aria-label="Waypoint name" value="${clean(p.name)}"><button data-marker="name" data-id="${p.id}">Rename</button>`:""}
      <button data-marker="track" data-id="${p.id}">${p===trackedPin()?"Stop tracking":"Track"}</button>
      <button data-marker="remove" data-id="${p.id}">Remove</button></div></span></div>`).join("")}`;
}
function handleMapClick(e) {
  const svg=e.target.closest("#map"), button=e.target.closest("[data-marker]");
  if(!svg && !button) return false;
  note="";
  if(svg) {
    const pin=e.target.closest("[data-pin]");
    if(pin) game.tracking=+pin.dataset.pin;
    else {
      const pt=svg.createSVGPoint();
      pt.x=e.clientX; pt.y=e.clientY;
      const {x,y}=pt.matrixTransform(svg.getScreenCTM().inverse());
      const box=svg.viewBox.baseVal;
      if(x<box.x || x>box.x+box.width || y<box.y || y>box.y+box.height) return true;
      if(!markSpot(x,y)) note="Remove a pin to add another.";
    }
  } else {
    const {marker,id}=button.dataset;
    if(marker==="here" || marker==="home") {
      const at=marker==="home"?HOME:surfaceSpot();
      if(!markSpot(at.x,at.z)) note="Remove a pin to add another.";
      else if(marker==="home") trackedPin().name="Home";
    } else changePin(+id,marker,el("pinName")?.value);
  }
  renderMenu();
  return true;
}
