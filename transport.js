// Goods between your places. A companion with a carrier harness walks from the stores of one place to those of
// another and back, until there is nothing left or you call it off. On the road it can't be seen, like a scout.
// Everything about a trip stands in c.away: { road:true, from, to, goods, leg, load, moved, left, fromX, fromZ }.
// steady: it goes on until you call it back, and waits when there is nothing to bring.
// from and to are ids of places ("" is your cabin). goods is the key of an item, or "" for everything.

const ROAD={ pack:8, perMetre:.13, wear:1, tired:10, turn:6, again:20 };   // seconds to load, seconds a metre, wear for each round
const isStore=p=>!!p.slots && (p.kind==="partsBin" || ["Storage","Furniture"].includes(SETTINGS.pieces[p.kind].cat));      // not the machines: those keep what they need
function storesAt(id) {
  const list=[...game.pieces.values()].filter(p=>isStore(p) && ownLandAt(p.x,p.z)===id).map(p=>p.slots);
  return id?list:[game.chest.slots,...list];
}
const spotOfHome=id=>{ const house=id && houseOf(id); return house?{x:house.x,z:house.z}:id?game.homes[id]:{x:0,z:0}; };
const isPlace=id=>id==="" || id in game.homes;
const roadTime=(a,b)=>ROAD.pack+gap(spotOfHome(a),spotOfHome(b))*ROAD.perMetre;
// What lies in the stores of a place: [key, how many], the most first.
function goodsAt(id) {
  const sum={};
  for (const slots of storesAt(id)) for (const s of slots) if (s) sum[s.key]=(sum[s.key]||0)+s.n;
  return Object.entries(sum).sort((a,b)=>b[1]-a[1]);
}
const roadCrew=()=>game.crew.filter(c=>c.away?.road);
const canCarry=c=>!c.away && c.modules.includes("hauler") && c.condition>ROAD.tired && !levelOf(c.x) && !isUnder(c.x);
function whyNotSend(c,from,to) {
  return !knows("Logistics")?"Learn "+TECHS.Logistics.name+" first":!isPlace(from) || !isPlace(to) || from===to?"Pick another place":!c?"You need a companion with a carrier harness":!canCarry(c)?c.away?"It is already on the way":c.modules.includes("hauler")?"It is too worn. Service it first":"It needs a carrier harness":!storesAt(to).length?"There is no storage at "+homeName(to):"";
}
function sendGoods(c,from,to,goods="",steady=false) {
  if (whyNotSend(c,from,to)) return false;
  const start=spotOfHome(from);
  Object.assign(c,{ away:{ road:true, from, to, goods, ...(steady && knows("Network")?{steady:true}:{}), leg:"fetch", load:[], moved:0, x:start.x, z:start.z, fromX:c.x, fromZ:c.z, left:ROAD.pack+gap(c,start)*ROAD.perMetre }, order:"Transport", role:"Carrier", task:"On the road", path:[] });
  delete c.job;
  return true;
}
const units=list=>list.reduce((n,s)=>n+s.n,0);
// Takes up to so many things out of the stores of a place.
function packAt(id,goods,room) {
  const load=[];
  for (const slots of storesAt(id)) for (let i=0;i<slots.length && room>0;i++) {
    const s=slots[i];
    if (!s || goods && s.key!==goods) continue;
    const n=Math.min(room,s.n);
    load.push({...s,n}); room-=n;
    if (n===s.n) slots[i]=null; else s.n-=n;
  }
  return load;
}
// Puts a load into the stores of a place. What doesn't fit comes back.
function unpackAt(id,load) {
  const left=[];
  for (const s of load) { let n=s.n; for (const slots of storesAt(id)) if (n) n=putIn(slots,{...s,n}); if (n) left.push({...s,n}); }
  return left;
}
// The trip is over: it stands at the place where it ended, or back where you sent it off.
function endRoad(c,why) {
  const t=c.away, back=t.load.length?unpackAt(t.from,t.load):[];
  if (back.length) { const at=spotOfHome(t.from)||t; dropAt(at.x+2,at.z+4,back); }       // never lost
  delete c.away;
  Object.assign(c,{ order:"Hold", task:"Hold", x:t.fromX, z:t.fromZ });
  if (!crewClear(c.x,c.z)) clearNode(c);
  c.xp+=Math.ceil(t.moved/40);
  c.news=(why?why+". ":"")+"It brought "+t.moved+(t.moved===1?" thing":" things")+" to "+homeName(t.to)+".";
  if (why) happened("scouted",c.x,c.z,c.name+" is back. "+c.news);
}
function roadStep(c,dt) {
  const t=c.away;
  t.left-=dt;
  if (t.left>0) return;
  if (t.after) { endRoad(c,""); return; }
  if (!isPlace(t.from) || !isPlace(t.to)) { endRoad(c,"One of the places isn't yours any more"); return; }
  if (t.leg==="bring") {
    const left=unpackAt(t.to,t.load);
    t.moved+=units(t.load)-units(left); t.load=left;
    c.condition=Math.max(0,c.condition-ROAD.wear);
    if (left.length && t.steady && c.condition>ROAD.tired) { t.left=ROAD.again; t.waits="full"; return; }       // it waits at the door until there is room
    if (left.length) { endRoad(c,"The stores at "+homeName(t.to)+" are full"); return; }
    if (c.condition<=ROAD.tired) { endRoad(c,"It needs service"); return; }
    delete t.waits; t.leg="fetch"; t.left=roadTime(t.from,t.to);
    return;
  }
  t.load=packAt(t.from,t.goods,limitOf(c));
  if (!t.load.length && t.steady) { t.left=ROAD.again; t.waits="empty"; return; }
  delete t.waits;
  if (!t.load.length) { endRoad(c,"Nothing is left to bring"); return; }
  t.leg="bring"; t.left=roadTime(t.from,t.to);
}
const roadWords=c=>{ const t=c.away; return t.after?"Coming back":t.waits?t.waits==="full"?"Waiting: the stores at "+homeName(t.to)+" are full":"Waiting for goods at "+homeName(t.from):t.leg==="bring"?"Bringing "+units(t.load)+" to "+homeName(t.to):"On the way to "+homeName(t.from); };
