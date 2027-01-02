// What happens at Fort Callow: the lock on its armory, and the flights that still bring it supplies. No drawing.
//
// The lock takes its time, and while it turns the alarm calls everything that still walks in there. You stay close until
// it is done, or it stops. What it opens stays open. The beacon upstairs in the command building calls a plane that flies
// without a pilot: after every major horde it drops a load on the helipad. Saved as game.callow.

const ARMORY="Callow Armory", HELIPAD=[746,306];
// hold: seconds it takes. near: how far you may walk away. every: seconds between groups, from least to most of them, never more than `alive`.
const LOCK={ hold:70, near:30, first:3, every:8, group:[2,4], alive:12, from:15, to:25, last:8 };
const BEACON_COST={ circuit:2, cell:4, fuse:1 };
const FLIGHT={ kinds:6, load:[["longs",30],["rounds",40],["shells",18],["ration",4],["kit",2],["antibiotic",1],["stim",1],["steel",8],["circuit",3],["gunparts",3],["gunkit",2],["petrol",3],["filter",4],["motor",2]] };
const freshCallow=()=>({open:false,left:0,wave:0,beacon:false,flight:0});
function readCallow(saved) {
  const s=saved && typeof saved==="object"?saved:{};
  return {open:!!s.open,left:0,wave:0,beacon:!!s.beacon,flight:Number.isFinite(s.flight)?Math.max(0,s.flight):0};      // a lock that was turning starts again
}

PROPERTY_KINDS.command="Command building"; PROPERTY_KINDS.barracks="Barracks"; PROPERTY_KINDS.armory="Armory";
PROTECTED.add("armory");
Object.assign(LOOT_PLACE,{ command:"army", barracks:"army", armory:"arsenal", "Callow Mess":"diner", "Motor Pool":"garage" });
PLACE_LOOT.arsenal={ longs:12, shells:8, rounds:10, primer:6, gunparts:7, gunkit:4, arrow:4, scope:1, longscope:.7, quiet:.8, brake:1, grip:1, bigmag:1.2, quickmag:1, laser:.8, bipod:.8, dot:1, helmet:1, vest:.6, pump:.25, rifle:.25, carbine:.3 };
PLACE_WORDS.arsenal="the armory at Fort Callow";

items({
  armorvest:["Ballistic vest","Stops 42% of the damage. You feel every one of its plates.","Clothing",{ wear:"torso", armor:.42, speed:.96, rare:3, life:520 }],
  nightgoggles:["Night goggles","You see in the dark without a light, so they notice you later.","Clothing",{ wear:"extra", night:1, rare:2 }],
});
Object.assign(TECHS,{
  Ballistics:{ name:"Ballistic armor", branch:"Manufacturing", about:"A vest that stops bullets and teeth, and an armored cab for the pickup.", find:"armordrawings", needs:["Machines"], cost:{steel:6,sheet:4,papers:2} },
  Nightsight:{ name:"Night vision", branch:"Manufacturing", about:"Goggles that see in the dark without giving you away.", find:"nightdrawings", needs:["Machines"], cost:{circuit:3,glass:3,papers:2} },
});
Object.assign(RECIPES,{
  armorvest:{ needs:{steel:4,sheet:4,cloth:6,sewing:1}, time:8, tech:"Ballistics", at:"bench", group:"Clothing" },
  nightgoggles:{ needs:{circuit:3,glass:2,cell:4,plastic:2}, tools:["driver"], time:8, tech:"Nightsight", at:"bench", group:"Clothing" },
});
CAR_MODS.cab={ name:"Armored cab", only:"truck", tech:"Ballistics", about:"Bars on every window. The car takes a third less, and a crash can't hurt you.", cost:{steel:10,tube:6,bolts:12} };

const CALLOW_ORDER="letter:callow";
Object.assign(FINDS,{
  armorycard:{ name:"Armory key card", model:"card", about:"Captain Morrow's. It starts the lock on the armory at Fort Callow. The lock takes its time, and it isn't quiet.", where:"Fort Callow", ...spotIn("Callow Command",1,1.5,1) },
  [CALLOW_ORDER]:{ name:"The last order", model:"letter", about:"To whoever holds the armory: the lock needs seventy seconds and the siren can't be turned off. Shut the street door, stay close to the panel, and don't open for anybody. Not even for us. Morrow.", where:"Fort Callow", ...spotIn(ARMORY,0,.7,3) },
  armordrawings:{ name:"Armor drawings", model:"planRoll", about:"Plates, straps, and where the gaps must never be. With them you can learn to make a vest that holds.", where:"Fort Callow", ...spotIn(ARMORY,0,1.4,1.2) },
  nightdrawings:{ name:"Night vision drawings", model:"planRoll", about:"Two lenses, a battery, and the whole night turns green.", where:"Fort Callow", ...spotIn(ARMORY,0,4.3,1.1) },
});
SIGNALS.push({ id:"callow", from:"Fort Callow", when:()=>game.radio.amp && found("gunbook") && game.day>hordeEvery()*2, place:"callow",
  text:["This is Fort Callow, in the Broadwood, far to the east. Automatic message. All personnel return to base.","(The same voice, tired.) There is nobody left to return. The armory is full and the lock still holds. The captain kept the card in the office over the briefing room.","If you start that lock, stay with it. It takes seventy seconds and it wakes all of them."] });

// ---------- The lock ----------

const vaultHouse=()=>houseNamed.get(ARMORY);
// The door between the guard room and the vault.
const vaultDoor=()=>vaultHouse().plan.doors.find(d=>{ const [a,b]=SIDE_WAY[d.side], room=s=>floorOf(vaultHouse(),0).room((d.x+s*a)/2,(d.z+s*b)/2); return [room(-1),room(1)].sort().join("")==="GV"; });
let vaultNumber=null;
const isVault=(house,door)=>house.name===ARMORY && door.n===(vaultNumber??=vaultDoor().n);
const isBarred=(house,door)=>!game.callow.open && isVault(house,door);
const panelSpot=()=>{ const f=floorOf(vaultHouse(),0).plan.stuff.find(s=>s[0]==="vaultPanel"), s=standAt(...f); return {x:vaultHouse().ox+s.x,z:vaultHouse().oz+s.z}; };
const beaconSpot=()=>{ const h=houseNamed.get("Callow Command"), s=standAt(...floorOf(h,1).plan.stuff.find(s=>s[0]==="flightDesk")); return {x:h.ox+s.x+PAGE,z:h.oz+s.z}; };
// The panel and the beacon, when you stand at one.
function callowAction() {
  const {x,z}=game.hero, c=game.callow;
  if (Math.abs(flatX(x)-PLACES.callow.x)>PLACES.callow.a || Math.abs(z-PLACES.callow.z)>PLACES.callow.b) return null;
  const at=(kind,spot)=>Math.hypot(x-spot.x,z-spot.z)<1.7 && sameRoom(game.hero,spot)?{kind,...spot}:null;
  return !c.open && at("vaultPanel",panelSpot()) || !c.beacon && at("beacon",beaconSpot());
}
function useCallow(item) {
  const c=game.callow;
  if (item.kind==="beacon") {
    if (!pay(BEACON_COST)) return "needparts";
    c.beacon=true; happened("beacon",item.x,item.z);
    return "beacon";
  }
  if (!found("armorycard")) return "needcard";
  if (c.left>0) return "turning";
  c.left=LOCK.hold; c.wave=LOCK.first;
  happened("lockstart",item.x,item.z);
  return "turning0";
}
function updateCallow(dt) {
  const c=game.callow;
  if (!(c.left>0)) return;
  const at=panelSpot(), {x,z}=surfaceSpot(), far=Math.hypot(x-at.x,z-at.z);
  if (game.hero.dead || far>LOCK.near) { c.left=0; happened("lockstop",at.x,at.z); return; }
  c.left=Math.max(0,c.left-dt); c.wave-=dt;
  if (c.wave<=0 && c.left>LOCK.last) { c.wave=LOCK.every; alarmGroup(at); happened("lockwave",at.x,at.z); }
  if (c.left>0) return;
  c.open=true;
  game.openDoors.add(doorKey(vaultHouse(),vaultDoor().n));
  happened("lockopen",at.x,at.z);
}
// They dig themselves out of the ground all over the yard and come straight for you.
function alarmGroup(at) {
  const alive=game.zombies.filter(z=>z.alarm && z.hp>0).length, [least,most]=LOCK.group;
  let n=Math.min(LOCK.alive-alive,Math.round((least+random()*(most-least))*Math.min(1.5,game.rules.hordeSize)));
  for (let i=0;i<60 && n>0;i++) {
    const a=random()*6.283, d=LOCK.from+random()*(LOCK.to-LOCK.from), x=at.x+Math.sin(a)*d, z=at.z+Math.cos(a)*d;
    if (outside(PLACES.callow,x,z)>-3 || walkBlocked(x,z,.6) || siteInside(x,z) || Math.hypot(x-flatX(game.hero.x),z-game.hero.z)<9) continue;
    const roll=random();
    addZombie(roll<.25?"guard":roll<.5?"runner":"walker",x,z,{roam:true,alarm:true,originX:at.x,originZ:at.z,idle:0,after:40}); n--;
  }
}

// ---------- The flights ----------

// Called at dawn. The first one comes after the next major horde.
function flightDawn() {
  const c=game.callow;
  if (!c.beacon || !hordeDay(game.day-1)) return;
  game.drops=game.drops.filter(d=>!d.flight);
  const load=[...FLIGHT.load], slots=[];
  for (let i=0;i<FLIGHT.kinds;i++) { const [key,n]=load.splice(Math.floor(random()*load.length),1)[0]; slots.push({...newStack(key),n:Math.max(1,Math.min(stackMax(key),Math.round(n*game.rules.loot)))}); }
  c.flight++;
  game.drops.push({kind:"pickup",flight:true,x:HELIPAD[0],z:HELIPAD[1],slots});
  happened("flight",...HELIPAD);
}
const callowLeads=()=>[
  ...(heard("callow") && !(found("armordrawings") && found("nightdrawings"))?[{id:"callow",name:"Fort Callow",x:PLACES.callow.x-6,z:PLACES.callow.z+8,size:60,main:true}]:[]),
  ...(game.drops.some(d=>d.flight)?[{id:"flight",name:"Supply flight",x:HELIPAD[0]-4,z:HELIPAD[1]+4,size:16}]:[])];

// ---------- Goggles ----------

const goggled=()=>!!ITEMS[game.gear.extra?.key]?.night;
const inTheDark=()=>nightNow() || isUnder(game.hero.x) || levelOf(game.hero.x)<0;
const unseenNow=()=>goggled() && inTheDark()?.75:1;
