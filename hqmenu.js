// The headquarters in the menus: moving it at a radio, and claiming the building you are in.

let askMove=null;                        // the place you are about to move to: a station's key, or "" for the cabin
const placeName=key=>{ if (!key) return "your old cabin"; const p=game.pieces.get(key), h=p && siteInside(p.x,p.z); return h?h.name:"this radio station"; };
const stationHere=()=>nearPost(game.hero.x,game.hero.z);
function hqHTML() {
  const post=stationHere(), cabin=!post && homeInterior(game.hero.x,game.hero.z);
  if (!post && !(cabin && game.base)) return knows("Relocation") || !game.decoded?"":`<h3>Headquarters</h3><p class="facts">You live here. With the settlement technologies you can move somewhere else.</p>`;
  const key=post?post.cx+","+post.cz:"", no=whyNotMove(post);
  if (no==="You live here") return `<h3>Headquarters</h3><p class="static">This is your headquarters. Hordes come here, and you wake up here.</p>`;
  if (askMove===key) return `<h3>Headquarters</h3><div class="signal"><b>Move to ${clean(placeName(key))}?</b><p>From now on the hordes come here, and you wake up here. Everything you built and stored at the old place stays, but nothing protects it for you.</p>
    <div class="row big"><button data-radio="hq:go:${key}">Yes, move here</button><button data-radio="hq:no">Not now</button></div></div>`;
  return `<h3>Headquarters</h3><p class="facts">Your headquarters is ${game.base?"at "+clean(placeName(game.base)):"your cabin"}.</p><div class="row big"><button data-radio="hq:ask:${key}" ${no?"disabled":""}>Make this your headquarters</button></div>${no?`<p class="facts">${no}</p>`:""}`;
}
function hqPressed(what) {
  const [,op,key=""]=what.split(":");
  if (op==="ask") { askMove=key; return; }
  askMove=null;
  if (op==="go") moveBase(key?game.pieces.get(key):null);
}
// The building you stand in: what it is, what it needs before it can be yours, and where its land ends.
// Shown at the top of the build menu and beside the map.
let shownLand=null;                      // {id, left}: a boundary you asked to see
function claimHTML() {
  const house=buildingHere();
  if (!house) return openLandHTML();
  if (PROTECTED.has(house.plan.kind)) return `<div class="entry off"><span><b>${clean(house.name)}</b><small>Nobody can live here. Too much happened in it.</small></span><i></i></div>`;
  const a=aboutHouse(house), mine=claimed(house), no=whyNotClaim(house), {land}=a;
  const facts=[["Type",a.kind],["Where",a.region.name+", "+a.region.type.toLowerCase()],["Floors",a.floors-(a.cellar?1:0)+(a.cellar?" and a cellar":"")],["Rooms",a.rooms.map(([n,k])=>k>1?k+" × "+n.toLowerCase():n.toLowerCase()).join(", ")],["Condition",a.condition+"%"],["Land",`${Math.round(land.x1-land.x0)} by ${Math.round(land.z1-land.z0)} m`]];
  return `<div class="property ${mine?"mine":""}"><h3>${clean(a.name)}<em>${mine?"Yours":"Nobody's"}</em></h3><dl>${facts.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl><p class="facts">${a.region.good}</p>
    ${mine?"":`<p class="needs">${a.needs.map(([text,done])=>`<span class="${done?"done":""}">${done?"✓":"○"} ${text}</span>`).join("")}</p><small>${needsHTML(claimCost())} · With ${toolsHTML(CLAIM.tools)}</small>${no==="Need more"?lookFor(claimCost()):""}`}
    ${mine?moreLandHTML(house.name)+storyHTML(house):""}
    <div class="row big">${mine?"":`<button data-act="claim" ${no?"disabled":""}>${no && no!=="Need more"?no:"Claim it"}</button>`}<button data-act="land">Show its land</button></div></div>`;
}
// Open land you marked with a post.
function openLandHTML() {
  const id=levelOf(game.hero.x)?null:ownLandAt(game.hero.x,game.hero.z);
  if (!id) return "";
  const l=landOf(id), region=regionAt((l.x0+l.x1)/2,(l.z0+l.z1)/2);
  return `<div class="property mine"><h3>${clean(homeName(id))}<em>Yours</em></h3><dl><dt>Type</dt><dd>${kindOfHome(id)}</dd><dt>Where</dt><dd>${region.name}${region.type?", "+region.type.toLowerCase():""}</dd><dt>Land</dt><dd>${Math.round(l.x1-l.x0)} by ${Math.round(l.z1-l.z0)} m</dd></dl><p class="facts">${region.good||""}</p>
    ${moreLandHTML(id)}<div class="row big"><button data-act="land">Show its land</button></div></div>`;
}
function moreLandHTML(id) {
  const cost=moreLandCost(id), no=whyNotMoreLand(id);
  if (!cost) return `<p class="facts">Its land is as big as it gets.</p>`;
  const l=landOf(id,game.homes[id].reach+1);
  return `<button class="entry" data-act="moreLand" ${no?"disabled":""}><span><b>More land: ${Math.round(l.x1-l.x0)} by ${Math.round(l.z1-l.z0)} m</b><small>${no && no!=="Need more"?no:needsHTML(cost)}</small></span></button>`;
}
// Another floor on top.
function storyHTML(house) {
  if (house.home || !canGrowUp(house)) return "";
  const no=whyNotRaise(house), things=no && no!=="Need more"?[]:stairSpot(house).things, names=things.map(t=>partInfo({type:"stuff",item:t.item}).name.toLowerCase());
  return `<button class="entry" data-act="raise" ${no?"disabled":""}><span><b>Another floor on top</b><small>${no && no!=="Need more"?no:needsHTML(storyCost(house))}</small>${names.length?`<small>Makes way for the stairs: ${names.join(", ")}</small>`:""}</span></button>`;
}
// What a finished room needs, and what it gives. Shown above the furniture in the build menu.
function roomsHTML() {
  return `<h3>Rooms</h3>`+Object.entries(ROOM_SETS).map(([key,set])=>{
    const done=finishedRooms()[key].length>0, parts=roomParts(key);
    return `<div class="entry ${done?"done":""}"><span><b>${set.name}</b><small>${set.gives}</small><small>${done?"":parts.map(([kind,has])=>(has?"✓ ":"")+pieceName(kind)).join(", ")+", close together"}</small></span><i>${done?"Finished":parts.filter(p=>p[1]).length+" of "+parts.length}</i></div>`;
  }).join("")+`<h3>Furniture</h3>`;
}
