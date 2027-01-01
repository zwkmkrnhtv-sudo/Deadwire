// The radio, and the words that tell you where to go and how far it is. The map is in worldmap.js.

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
    ${["neural"].filter(found).map(key=>`<div class="signal"><b>${FINDS[key].name}</b><p>${FINDS[key].about}</p></div>`).join("")}
    ${game.decoded?'<div class="row"><button data-go="Technology">Zombie research</button></div>':""}
    ${hqHTML()}
    ${found("amp") && !amp?`<div class="row big"><button data-radio="mend">Fit the amplifier</button></div>`:""}
    ${lines.length?`<h3>Leads<span class="row"><button data-go="Map">Open the map</button></span></h3><div class="list">${lines.map(leadHTML).join("")}</div>`:""}
    ${letters().length?`<div class="row"><button data-go="Papers">Papers you found · ${letters().length}</button></div>`:""}
    ${old.length?`<h3>Heard before</h3><div class="row">${old.map(s=>`<button data-radio="${s.id}">${s.from}</button>`).join("")}</div>`:""}</div>`;
}
// Letters, logs and notes. The one you just picked up is on top.
function papersHTML() {
  const list=[...game.found].filter(key=>letters().includes(key)).reverse();
  return `<div class="radio">${list.map(key=>`<div class="signal"><small>${FINDS[key].where}</small><b>${FINDS[key].name}</b><p>${FINDS[key].about}</p></div>`).join("")||'<p class="static">Nothing written down yet. People left letters behind.</p>'}
    ${list.some(isLetter)?'<div class="row"><button data-go="Map">Open the map</button></div>':""}</div>`;
}
function leadHTML(l) {
  const far=farTo(l.x,l.z), inside=far<l.size, what={four:"Look under the big mast",nine:"Something is under the ground there",echo12:"Find Site Twelve and search below ground",decode:"Return the blueprint to your cabin radio",farm:"Bring the hens home",town:[!found("amp")&&"an amplifier",!found("board")&&"a targeting board"].filter(Boolean).join(" and "),supply:"It won't be there for long",battery:"A battery for the radio",wire:"Copper wire for the radio"}[l.id]||l.what;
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
