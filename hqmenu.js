// The headquarters in the menus: moving it at a radio, and claiming the building you are in.

let askMove=null;                        // the place you are about to move to: a station's key, or "" for the cabin
const placeName=key=>{ if (!key) return "your old cabin"; const p=game.pieces.get(key), h=p && siteInside(p.x,p.z); return h?h.name:"this radio station"; };
const stationHere=()=>nearPost(game.hero.x,game.hero.z);
function hqHTML() {
  const post=stationHere(), cabin=!post && homeInterior(game.hero.x,game.hero.z);
  if (!post && !(cabin && game.base)) return knows("Settling") || !game.decoded?"":`<h3>Headquarters</h3><p class="facts">You live here. Learn Settling to move somewhere else.</p>`;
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
// Shown at the top of the build menu and beside the map while you stand in an old building.
function claimHTML() {
  const house=buildingHere();
  if (!house || !knows("Settling")) return "";
  if (claimed(house)) return `<div class="entry done"><span><b>${clean(house.name)}</b><small>Yours. You can put storage, benches and furniture inside.</small></span><i>Claimed</i></div>`;
  const no=whyNotClaim(house);
  return `<button class="entry ${no?"off":""}" data-act="claim"><span><b>Claim this building: ${clean(house.name)}</b><small>${needsHTML(claimCost())} · With ${toolsHTML(CLAIM.tools)}</small>${no==="Need more"?lookFor(claimCost()):""}
    <small>Then you can furnish it, and nobody moves back in.</small></span><i>${no==="Need more"?"":no||"Claim it"}</i></button>`;
}
// What a finished room needs, and what it gives. Shown above the furniture in the build menu.
function roomsHTML() {
  return `<h3>Rooms</h3>`+Object.entries(ROOM_SETS).map(([key,set])=>{
    const done=finishedRooms()[key].length>0, parts=roomParts(key);
    return `<div class="entry ${done?"done":""}"><span><b>${set.name}</b><small>${set.gives}</small><small>${done?"":parts.map(([kind,has])=>(has?"✓ ":"")+pieceName(kind)).join(", ")+", close together"}</small></span><i>${done?"Finished":parts.filter(p=>p[1]).length+" of "+parts.length}</i></div>`;
  }).join("")+`<h3>Furniture</h3>`;
}
