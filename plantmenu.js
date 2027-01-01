// The production page: every grid with its power, its machines and its belts, what each one is doing, and what it waits for.
// The same controls stand under a machine when you open it. The rules are in industry.js and base.js.

const TONES={ good:"works", wait:"waits", bad:"stuck", off:"rests" };
const stateHTML=p=>{ const s=plantState(p); return `<small class="state ${TONES[s.tone]}"><b>${s.text}</b>${s.more?" · "+s.more:""}</small>`; };
const goodsHTML=goods=>Object.entries(goods).map(([key,n])=>`<span class="ware" title="${itemName(key)}">${itemIcon(key)}<b>${n}</b></span>`).join("");
const jobSeconds=(p,r)=>r.time/(p.motor?POWER.boost:1)/(landPace(p));
// One button for each thing it can make, with pictures: what goes in, and what comes out.
function recipesHTML(p) {
  const spec=SETTINGS.pieces[p.kind], all=spec.makes;
  const words=goods=>materials(goods)||"nothing", one=(r,i)=>{
    const on=p.recipe===i+1 || all.length===1, inside=`${goodsHTML(r.needs)||'<small>from the ground</small>'}<em>›</em>${goodsHTML(r.gives)}<small>${+jobSeconds(p,r).toFixed(1)} s</small>`;
    return all.length===1?`<span class="recipe on">${inside}</span>`:`<button class="recipe ${on?"on":""}" aria-pressed="${on}" aria-label="Make ${words(r.gives)} from ${words(r.needs)}" data-machine="${i+1}" data-at="${p.cx},${p.cz}">${inside}</button>`;
  };
  return `<div class="recipes">${all.length>1 && !spec.picks?`<button class="recipe ${p.recipe?"":"on"}" aria-pressed="${!p.recipe}" data-machine="0" data-at="${p.cx},${p.cz}">Whatever it has</button>`:""}${all.map(one).join("")}</div>`;
}
function plantControls(p) {
  const spec=SETTINGS.pieces[p.kind], at=`data-at="${p.cx},${p.cz}"`, control=(key,label,off=false)=>`<button data-machine="${key}" ${at} ${off?"disabled":""}>${label}</button>`;
  const order=spec.makes?`<label class="pick"><small>Stop at</small><select data-order="${p.cx},${p.cz}" aria-label="Stop when there is this much in store">${ORDERS.map(n=>`<option value="${n}" ${n===(p.until||0)?"selected":""}>${n||"Never"}</option>`).join("")}</select></label>`:"";
  const upgrade=spec.makes && knows("Lines") && !p.motor?control("upgrade","Faster motor · "+materials(POWER.upgrade),!affordable(POWER.upgrade)):"";
  return `<div class="row lab">${control("pause",p.paused?"Resume":"Pause")}${order}${upgrade}${panel==="Storage"?'<button data-go="Production">Production</button>':""}</div>`;
}
const progressHTML=p=>{ const job=p.job && SETTINGS.pieces[p.kind].makes?.[p.job-1]; return job?`<div class="progress"><s style="width:${percent(1-Math.max(0,p.left)/job.time)}"></s></div>`:""; };
const landHTML=p=>p.kind==="drill"?`<small>This ground gives ${landPace(p).toFixed(1)} times the usual amount.</small>`:"";

// Under a machine when you open it.
function machineHTML(box) {
  const spec=SETTINGS.pieces[box.kind];
  if (spec?.burns) return `<div class="detail">${stateHTML(box)}<p>One ${itemName(Object.keys(spec.burns)[0]).toLowerCase()} lasts ${Object.values(spec.burns)[0]} seconds, at up to ${spec.output} kW. It only runs when the sun and the batteries aren't enough.</p><div class="row"><button data-act="feed">Fill it from your pack</button></div>${plantControls(box)}</div>`;
  if (box.kind==="depot") return `<div class="detail">${stateHTML(box)}<p>${depotWords(box)}</p>${plantControls(box)}</div>`;
  if (!spec?.makes) return "";
  return `<div class="detail">${stateHTML(box)}${landHTML(box)}${progressHTML(box)}${recipesHTML(box)}
    <div class="row"><button data-act="feed">Fill it from your pack</button></div>${plantControls(box)}</div>`;
}
function depotWords(p) {
  const near=[...game.pieces.values()].filter(q=>depotReach(p,q)), works=near.filter(q=>!keepsGoods(q)).length, stores=near.length-works;
  return near.length?`Shares goods between ${stores===1?"1 store":stores+" stores"} and ${works===1?"1 machine":works+" machines"} within ${SETTINGS.pieces.depot.reach} m.`:"There is no store or machine within "+SETTINGS.pieces.depot.reach+" m yet.";
}

const insideHTML=p=>{ const list=p.slots?.filter(Boolean)||[]; return list.length?`<div class="inside"><small>Inside</small>${list.slice(0,10).map(s=>`<span class="ware" title="${itemName(s.key)}">${itemIcon(s.key)}<b>${s.n}</b></span>`).join("")}${list.length>10?"<small>and more</small>":""}</div>`:""; };
function plantCard(p) {
  const spec=SETTINGS.pieces[p.kind], helper=game.crew.find(c=>c.order==="Tend" && c.job?.target===p.cx+","+p.cz);
  return `<div class="entry plant">${pieceIcon(p.kind)}<span><b>${spec.name}</b>${stateHTML(p)}<small>${whereFrom(p)}${spec.kw?" · "+spec.kw+" kW":""}${p.motor?" · faster motor":""}${helper?" · "+clean(helper.name)+" runs it":""}</small>
    ${landHTML(p)}${progressHTML(p)}${spec.makes?recipesHTML(p):""}${p.kind==="depot"?`<small>${depotWords(p)}</small>`:""}${insideHTML(p)}${plantControls(p)}</span></div>`;
}
function beltCard(p) {
  const route=conveyorRoute(p), goods=route?[...new Set([...route.from.slots,...route.to.slots].filter(Boolean).map(s=>s.key).concat(Object.keys(wantsOf(route.to)),p.only||[]))]:[];
  const pick=route?`<label class="pick"><small>Carries</small><select data-belt="${p.cx},${p.cz}" aria-label="What this belt carries"><option value="">Everything that fits</option>${goods.sort((a,b)=>itemName(a)<itemName(b)?-1:1).map(key=>`<option value="${key}" ${p.only===key?"selected":""}>Only ${itemName(key).toLowerCase()}</option>`).join("")}</select></label>`:"";
  return `<div class="entry plant">${pieceIcon("conveyor")}<span><b>${route?pieceName(route.from.kind)+" › "+pieceName(route.to.kind):"Belt"}</b>${stateHTML(p)}<small>${whereFrom(p)}${route?" · "+route.line.length+(route.line.length===1?" tile":" tiles"):""}</small>
    <div class="row lab"><button data-machine="pause" data-at="${p.cx},${p.cz}">${p.paused?"Resume":"Pause"}</button>${pick}</div></span></div>`;
}
const PLAIN=["powerPole","gridLight","alarm","shockwire"];
function gridHTML(group,number,many) {
  const is=fn=>group.filter(p=>fn(p,SETTINGS.pieces[p.kind])), power=gridPower(group), machines=is((p,s)=>s.makes||p.kind==="depot"||p.kind==="controlMast"), works=machines.filter(p=>plantState(p).tone==="good").length;
  const starts=is(p=>p.kind==="conveyor").filter((p,i,all)=>{ const [dx,dz]=beltWay(p), back=pieceAt(p.cx-dx,p.cz-dz); return back?.slots || !all.some(q=>q!==p && (w=>pieceAt(q.cx+w[0],q.cz+w[1])===p)(beltWay(q))); });
  const sources=is((p,s)=>s.burns||p.kind==="solarRack"||s.holds), plain=PLAIN.map(kind=>[kind,is(p=>p.kind===kind).length]).filter(([,n])=>n), sun=sources.filter(p=>p.kind==="solarRack"), others=sources.filter(p=>p.kind!=="solarRack");
  return `<section class="grid"><div class="power"><b>${many?"Grid "+number:"Your grid"}</b><div class="gauge" role="img" aria-label="${power.uses} of ${power.makes} kilowatts used"><s style="width:${percent(Math.min(1,power.makes?power.uses/power.makes:power.uses?1:0))}" class="${power.uses>power.makes?"over":""}"></s></div>
      <span>${power.uses} of ${power.makes} kW${power.room?" · "+Math.floor(power.stored)+" of "+power.room+" kJ stored":""}</span></div>
    ${machines.length?`<h3>Machines · ${works} of ${machines.length} running</h3><div class="list">${machines.map(plantCard).join("")}</div>`:""}
    ${starts.length?`<h3>Belts</h3><div class="list">${starts.map(beltCard).join("")}</div>`:""}
    ${sources.length?`<h3>Power</h3><div class="list">${sun.length?`<div class="entry plant">${pieceIcon("solarRack")}<span><b>Solar rack${sun.length>1?"s ×"+sun.length:""}</b>${stateHTML(sun[0])}</span></div>`:""}${others.map(p=>`<div class="entry plant">${pieceIcon(p.kind)}<span><b>${pieceName(p.kind)}</b>${stateHTML(p)}${p.slots?insideHTML(p):""}<div class="row lab"><button data-machine="pause" data-at="${p.cx},${p.cz}">${p.paused?"Resume":"Pause"}</button></div></span></div>`).join("")}</div>`:""}
    ${plain.length?`<p class="facts">Also on it: ${plain.map(([kind,n])=>n+" × "+pieceName(kind).toLowerCase()).join(", ")}.</p>`:""}</section>`;
}
function productionHTML() {
  const grids=powerIslands().filter(g=>g.some(p=>!PLAIN.includes(p.kind))), manual=[...game.pieces.values()].filter(p=>SETTINGS.pieces[p.kind].makes && !SETTINGS.pieces[p.kind].grid);
  const jobs=game.crew.filter(c=>["Gather","Haul","Tend","Transport"].includes(c.order));
  return `${grids.map((g,i)=>gridHTML(g,i+1,grids.length>1)).join("") || '<p class="static">Nothing here runs on power yet. Learn Settlement power, then build a solar rack or a wood generator. What stands within 10 m links up by itself.</p>'}
    ${manual.length?`<h3>Without power</h3><div class="list">${manual.map(plantCard).join("")}</div>`:""}
    ${jobs.length?`<h3>Who is at work</h3><div class="list">${jobs.map(c=>`<div class="entry"><span><b>${clean(c.name)}</b><small>${clean(c.task||c.role)}</small></span><button data-go="Companions">Change</button></div>`).join("")}</div>`:""}
    <details class="facts"><summary>How a line works</summary>Put belts between a store and a machine. Each belt moves things where its arrow points, around corners too. Turn it before you place it. Solar racks work by day, batteries help at night, and generators start when neither is enough. A goods depot does without belts.</details>`;
}
function plantChosen(e) {
  const { order, belt }=e.target.dataset||{}, p=game.pieces?.get(order??belt);
  if (!p) return;
  if (order!==undefined) setOrder(p,e.target.value); else pickForBelt(p,e.target.value);
  renderMenu();
}
