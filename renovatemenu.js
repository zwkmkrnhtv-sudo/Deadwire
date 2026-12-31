// Renovating: point at a part of your building, and a small panel says what it is and what you can do with it.

let pickedPart=null, partSure="";          // the part you chose, and what you were asked about once more
const renovating=()=>building() && input.tool==="renovate";
const REACH_PART=9;
function pointedPart() {
  const house=yourHouse();
  return house && input.pointing?partAt(house,input.aimX,input.aimZ):null;
}
function pickPart() {                    // a click or a tap while renovating
  const house=yourHouse(), h=game.hero, part=house && partAt(house,input.aimX,input.aimZ);
  partSure="";
  if (!house) { say("Stand in a building that is yours"); playSound("no"); return; }
  if (!part) { pickedPart=null; return showRenovate(); }
  if (Math.hypot(part.x-h.x,part.z-h.z)>REACH_PART) { say("Too far away"); playSound("no"); return; }
  pickedPart=part;
  showRenovate();
}
const GROUPS=[["Mend",/^(fix)$/],["Build on",/^room$/],["Windows",/^window/],["Doors and openings",/^(door|gate|way)/],["Walls",/^wall/],["Floor",/^floor/],["Take away",/^remove$/]];
function showRenovate() {
  const box=el("renovate"), p=pickedPart;
  box.hidden=!renovating() || !p;
  document.body.classList.toggle("partOpen",!box.hidden);
  if (box.hidden) return;
  const top=box.querySelector(".list")?.scrollTop||0, info=partInfo(p), options=partOptions(p);
  const row=o=>{
    const sure=partSure===o.id, gives=o.gives?"Gives "+materials(o.gives):"";
    return `<button data-part="${o.id}" ${o.no?"disabled":""} class="${o.id==="remove"?"danger":""}"><b>${sure?"Sure? Tap again":o.name}</b><small>${o.no && o.no!=="Need more"?o.no:[Object.keys(o.cost).length?needsHTML(o.cost):"",gives,o.about].filter(Boolean).join(" · ")}</small></button>`;
  };
  box.innerHTML=`<div class="head"><span><b>${info.name}</b><small>${info.state}</small></span><button data-part="close" aria-label="Close">✕</button></div>
    <div class="list">${GROUPS.map(([title,which])=>{ const list=options.filter(o=>which.test(o.id)); const same=list.length>1 && list[0]?.no!=="Need more" && list.every(o=>o.no===list[0].no) && list[0].no; list.sort((a,b)=>!!a.no-!!b.no); return !list.length?"":`<h4>${title}</h4>`+(same?`<p class="facts">${same}</p>`:list.map(row).join("")); }).join("") || `<p class="facts">${options[0]?.name||"Nothing to do here"}</p>`}</div>`;
  box.querySelector(".list").scrollTop=top;
}
function renovateTap(id) {
  if (id==="close") { pickedPart=null; partSure=""; return showRenovate(); }
  const p=pickedPart, option=partOptions(p).find(o=>o.id===id);
  if (!option || option.no) return;
  if (id==="remove" && partSure!==id) { partSure=id; return showRenovate(); }
  if (!changePart(p,id)) { say(option.gives?"Your pack is full":"That didn't work"); playSound("no"); }
  partSure="";
  // The same spot again, as it is now.
  const next=partAt(p.house,p.x,p.z);
  pickedPart=p.type==="stuff" || !next?null:next.type===p.type?next:null;
  lastBelt="";
  showRenovate();
}
function setUpRenovate() {
  el("renovate").addEventListener("click",e=>{ const b=e.target.closest("[data-part]"); if (b && !b.disabled) renovateTap(b.dataset.part); });
}
// The part you point at or chose, lit up in the world.
MODELS.partBox=[["box",0xffffff,[1,1,1],[0,.5,0],[0,0,0],"plain"]];
function lightPart(box) {
  const p=pickedPart||pointedPart();
  if (!p) return false;
  const floor=floorHeight(p.house,p.level), side=p.side==="E"||p.side==="W";
  if (p.type==="edge") { box.scale.set(side?.34:2.04,1.5,side?2.04:.34); box.position.set(flatX(p.x),floor+.02,p.z); }
  else if (p.type==="stuff") { box.scale.set(Math.max(.7,p.w*2+.1),1.1,Math.max(.7,p.d*2+.1)); box.position.set(flatX(p.x),floor+.02,p.z); }
  else { box.scale.set(1.94,.05,1.94); box.position.set(flatX(p.x),floor+.03,p.z); }
  return true;
}
const floorHeight=(house,level)=>(house.home?HOME_FLOOR:landHeight(house.x,house.z)+SILL)+level*STOREY;
