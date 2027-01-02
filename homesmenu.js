// The settlement menu: every place that is yours, how it is doing, and moving your headquarters.

let openHome="", askHome=null;           // the property you look at, and the one you are about to move to
// What stands on a property, worked out from the pieces themselves.
function homeFacts(id) {
  const mine=p=>ownLandAt(p.x,p.z)===id, pieces=[...game.pieces.values()].filter(mine), stores=pieces.filter(p=>p.slots), house=houseOf(id), land=landOf(id);
  const slots=stores.reduce((n,p)=>n+p.slots.length,0)+(id?0:game.chest.slots.length), used=stores.reduce((n,p)=>n+p.slots.filter(Boolean).length,0)+(id?0:game.chest.slots.filter(Boolean).length);
  const work={}; for (const p of pieces) if (isWorkplace(p.kind)) work[p.kind]=(work[p.kind]||0)+1;
  const post=pieces.find(p=>p.kind==="radioPost"), home=game.base?!!basePost() && ownLandAt(basePost().x,basePost().z)===id:id==="", at=house?{x:house.x,z:house.z}:id?game.homes[id]:{x:0,z:0};
  return {id,name:homeName(id),kind:kindOfHome(id),region:id?regionAt(at.x,at.z):{name:"Homestead"},land,at,home,post,slots,used,work,built:pieces.length+[...game.edges.values()].filter(mine).length,
    condition:house?conditionOf(house):id?null:Math.round(game.houseHp/houseMost()*100),crew:game.crew.filter(c=>!c.away && ownLandAt(c.x,c.z)===id)};
}
const isWorkplace=kind=>["Research","Manufacturing","Power"].includes(SETTINGS.pieces[kind].cat) || !!SETTINGS.pieces[kind].makes || Object.values(RECIPES).some(r=>r.at===kind);
const allHomes=()=>["",...Object.keys(game.homes)];
const settlementOpen=()=>knows("Settling") || Object.keys(game.homes).length>0;
// What is still missing before this can be your headquarters: [text, done].
function moveNeeds(f) {
  return [[f.id?"A radio station there":"The cabin's radio works",f.id?!!f.post:game.radio.fixed],...(f.id?[["Learned "+TECHS.Relocation.name.toLowerCase(),knows("Relocation")],["The cabin's radio works",game.radio.fixed]]:[]),["No horde outside",!(game.phase==="night" && hordeDay())]];
}
function settlementHTML() {
  const all=allHomes(); if (!all.includes(openHome)) openHome=all[0];
  const f=homeFacts(openHome), far=farTo(f.at.x,f.at.z), names=kinds=>Object.entries(kinds).map(([k,n])=>(n>1?n+" × ":"")+pieceName(k).toLowerCase()).join(", ");
  const rows=[["Type",f.kind],["Where",f.region.name+(f.region.type?", "+f.region.type.toLowerCase():"")],["Distance",far<20?"You are here":walkText(far)+" on foot "+arrowTo(f.at.x,f.at.z)],["Land",Math.round(f.land.x1-f.land.x0)+" by "+Math.round(f.land.z1-f.land.z0)+" m"],
    ...outpostRows(f.id),...shelterRows(f.id),
    ...(f.condition===null?[]:[["Condition",f.condition+"%"]]),["Storage",f.slots?f.used+" of "+f.slots+" slots used":"None yet"],["Workplaces",names(f.work)||"None yet"],["Built",f.built+(f.built===1?" piece":" pieces")],["Radio",f.id?f.post?"Radio station works":"None yet":game.radio.fixed?"Works":"Broken"],["Companions",f.crew.length?f.crew.map(c=>clean(c.name)).join(", "):"Nobody there now"]];
  const list=all.map(id=>{ const h=homeFacts(id); return `<button class="entry ${id===openHome?"picked":""}" data-home="open" data-id="${clean(id)}"><span><b>${clean(h.name)}</b><small>${h.kind}${h.home?" · Headquarters":""}</small></span></button>`; }).join("");
  const post=f.post, no=f.home?"":f.id && !post?"No radio station":whyNotMove(f.id?post:null);
  const move=f.home?`<p class="static">This is your headquarters. Hordes come here, and you wake up here.</p>`:askHome===openHome
    ?`<div class="signal"><b>Move to ${clean(f.name)}?</b><p>From now on the hordes come here, and you wake up here. The countdown goes on. Everything you built and stored at the old place stays there, but nothing protects it for you.</p><div class="row big"><button data-home="go">Yes, move here</button><button data-home="no">Not now</button></div></div>`
    :`<p class="needs">${moveNeeds(f).map(([text,done])=>`<span class="${done?"done":""}">${done?"✓":"○"} ${text}</span>`).join("")}</p><div class="row big"><button data-home="ask" ${no?"disabled":""}>Make this your headquarters</button></div>`;
  return `<div class="split"><div class="side"><h3>Your places · ${all.length}</h3><div class="list">${list}</div><p class="facts">Claim a building from inside it, in the build menu. A boundary post makes open land yours.</p></div>
    <div class="main"><div class="property ${f.home?"mine":""}"><h3>${clean(f.name)}<em>${f.home?"Headquarters":"Yours"}</em></h3>
    ${f.id?`<div class="row lab"><input id="homeTitle" maxlength="24" aria-label="Name of this place" value="${clean(f.name)}"><button data-home="name">Rename</button></div>`:""}
    <dl>${rows.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>${note?`<p class="note">${note}</p>`:""}
    <div class="row lab"><button data-home="track">Show me the way</button>${far<60?`<button data-home="land">Show its land</button>`:""}</div></div>
    <h3>Headquarters</h3>${move}${all.length>1?`<h3>Bring goods from here</h3>${roadHTML(all)}`:""}</div></div>`;
}
// Goods from this place to another: where to, what, and who goes. Below it everybody who is on the road now.
const roadPick={ to:"", goods:"", who:"", long:"once" };      // what you chose last, kept while the menu draws itself again
function roadHTML(all) {
  if (!knows("Logistics")) return `<p class="static">Learn ${TECHS.Logistics.name} to send companions with goods from one place to another.</p>`;
  const others=all.filter(id=>id!==openHome), goods=goodsAt(openHome), free=game.crew.map((c,i)=>[c,i]).filter(([c])=>canCarry(c)), out=roadCrew();
  const pick=(id,label,list,now)=>`<label class="pick"><small>${label}</small><select aria-label="${label}" id="road_${id}" data-road="${id}">${list.map(([v,text])=>`<option value="${clean(String(v))}" ${String(v)===now?"selected":""}>${clean(text)}</option>`).join("")}</select></label>`;
  const form=!goods.length?'<p class="static">The stores here are empty.</p>':!free.length?`<p class="static">Nobody is free. You need a companion with a ${RIGS.hauler.name.toLowerCase()}.</p>`
    :`<div class="row lab">${pick("to","Bring to",others.map(id=>[id,homeName(id)]),roadPick.to)}${pick("goods","What",[["","Everything"],...goods.map(([k,n])=>[k,ITEMS[k].name+" · "+n])],roadPick.goods)}${pick("who","Who goes",free.map(([c,i])=>[i,c.name+" · carries "+limitOf(c)]),roadPick.who)}${knows("Network")?pick("long","How long",[["once","Until nothing is left"],["steady","Until you call it back"]],roadPick.long):""}</div><div class="row big"><button data-home="send">Send</button></div>`;
  return form+(out.length?`<div class="list">${out.map(c=>`<div class="entry fitted"><span><b>${clean(c.name)}</b><small>${c.away.goods?ITEMS[c.away.goods].name:"Everything"}: ${clean(homeName(c.away.from))} to ${clean(homeName(c.away.to))} · ${c.away.moved} brought</small><small>${clean(roadWords(c))}, about ${Math.max(1,Math.ceil(c.away.left))} s</small></span><button data-home="stop" data-id="${game.crew.indexOf(c)}" ${c.away.after?"disabled":""}>Call back</button></div>`).join("")}</div>`:"");
}
function trackHome(f) {
  return markSpot(f.at.x,f.at.z,f.name);
}
function homePressed(button) {
  const what=button.dataset.home, f=what==="open"?null:homeFacts(openHome);
  note="";
  if (what==="open") { openHome=button.dataset.id; askHome=null; }
  if (what==="name") { const name=el("homeTitle").value.trim().slice(0,24); if (name) game.homes[openHome].name=name; note=name?"Renamed":"Give it a name first"; }
  if (what==="land") { shownLand={id:openHome,left:14}; closeMenu(); return say("Its land ends at the orange line"); }
  if (what==="track") { const pin=trackHome(f); note=pin?"Follow the arrow on the map":"You have "+MAP_PINS+" pins already. Remove one on the map"; }
  if (what==="send") {
    for (const id of ["to","goods","who","long"]) if (el("road_"+id)) roadPick[id]=el("road_"+id).value;
    const c=game.crew[+roadPick.who];
    note=sendGoods(c,openHome,roadPick.to,roadPick.goods,roadPick.long==="steady")?c.name+" is on the way":whyNotSend(c,openHome,roadPick.to);
  }
  if (what==="stop") { const c=game.crew[+button.dataset.id]; if (c?.away?.road) { issueOrder(c,"Hold"); note=c.name+" is coming back"; } }
  if (what==="ask") askHome=openHome;
  if (what==="no") askHome=null;
  if (what==="go") { askHome=null; if (!moveBase(f.id?f.post:null)) note=whyNotMove(f.id?f.post:null); }
  renderMenu();
}
