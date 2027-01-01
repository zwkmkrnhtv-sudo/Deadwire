// Guns and what you can put on them. Made-up models for this world: how far, how loud, how steady, and what each part
// gives and takes. A gun in a slot is { key, n:1, life, load, on:{ sight:"dot", ... } }: load is what is in the magazine.
// Nothing in here draws anything. Pictures: gunart.js. The screen where you change parts: gunmenu.js.

KINDS.push("Gun parts");
STACK["Gun parts"]=5;

// mag: rounds in it. rate: seconds between shots. reload: seconds for a new magazine, or for one round with `single`.
// spread: degrees off when you shoot from the hip. aimed: what is left of that once you aim. ready: seconds until you are steady.
// kick: degrees each shot throws you off. loud: how far the infected hear it, in meters. mounts: what fits where.
const SIGHTS=["dot","scope","longscope"], ON_SIDE=["gunlamp","laser"], MAGS=["bigmag","quickmag"];
items({
  nailer:["Nail gun","A builder's tool with the safety filed off. Short reach, but almost silent.","Weapons",{ rare:1, life:260, fix:"gunkit",
    gun:{damage:13,rate:.2,mag:24,reload:1.7,ammo:"nails",range:9,spread:5,aimed:.55,ready:.25,kick:.5,loud:7,force:.16,auto:true,mounts:{mag:["bigmag"],side:ON_SIDE}} }],
  pistol:["Wren pistol","Light, quick to draw and easy to feed.","Weapons",{ rare:1, life:300, fix:"gunkit",
    gun:{damage:31,rate:.27,mag:10,reload:1.5,ammo:"rounds",range:17,spread:4,aimed:.35,ready:.25,kick:2.2,loud:26,force:.4,mounts:{sight:["dot"],muzzle:["quiet","brake"],mag:MAGS,side:ON_SIDE}} }],
  revolver:["Harrow revolver","Six heavy shots. The first one usually settles it.","Weapons",{ rare:2, life:340, fix:"gunkit",
    gun:{damage:66,rate:.6,mag:6,reload:2.7,ammo:"rounds",range:19,spread:3.4,aimed:.3,ready:.35,kick:5,loud:32,force:.9,pierce:1,mounts:{sight:["dot","scope"],side:ON_SIDE}} }],
  coach:["Coach gun","Two barrels, and then a long moment without any.","Weapons",{ rare:1, life:260, fix:"gunkit",
    gun:{damage:15,pellets:9,rate:.4,mag:2,reload:2.2,ammo:"shells",range:10,spread:8.5,aimed:.75,ready:.3,kick:6,loud:36,force:1.9,mounts:{muzzle:["choke"],side:ON_SIDE}} }],
  pump:["Marlow pump gun","Clears a doorway. Loads shell by shell, and you can stop any time.","Weapons",{ rare:2, life:300, fix:"gunkit",
    gun:{damage:13,pellets:9,rate:.85,mag:5,reload:.55,single:true,ammo:"shells",range:12,spread:7,aimed:.7,ready:.35,kick:5,loud:36,force:1.7,mounts:{sight:["dot"],muzzle:["choke"],mag:["bigmag"],under:["grip"],side:ON_SIDE}} }],
  rifle:["Ridgeway rifle","A hunter's rifle. One shot, far away, and nobody was ever there.","Weapons",{ rare:2, life:280, fix:"gunkit",
    gun:{damage:140,rate:1.3,mag:4,reload:2.5,ammo:"longs",range:32,spread:5,aimed:.1,ready:.7,kick:6,loud:42,force:1.5,pierce:2,mounts:{sight:SIGHTS,muzzle:["quiet","brake"],mag:MAGS,under:["bipod"],side:ON_SIDE}} }],
  carbine:["Kestrel carbine","From the last soldiers who held the line. Keeps firing while you hold on.","Weapons",{ rare:3, life:420, fix:"gunkit",
    gun:{damage:40,rate:.13,mag:20,reload:2.1,ammo:"longs",range:26,spread:4.5,aimed:.3,ready:.4,kick:1.5,loud:38,force:.45,auto:true,mounts:{sight:SIGHTS,muzzle:["quiet","brake"],mag:MAGS,under:["grip","bipod"],side:ON_SIDE}} }],
  // Ammunition
  rounds:["Pistol rounds","For the Wren pistol and the Harrow revolver.","Supplies",{ stack:120, find:[4,11] }],
  shells:["Shells","For the coach gun and the pump gun.","Supplies",{ stack:60, find:[2,6] }],
  longs:["Rifle rounds","For the Ridgeway rifle and the Kestrel carbine.","Supplies",{ stack:120, rare:1, find:[3,9] }],
  // What they are made of, and what keeps them going
  gunparts:["Gun parts","Springs, pins and barrels. Take a gun apart that you don't need.","Parts",{ rare:1, find:[1,2] }],
  primer:["Cartridge parts","Empty cases and caps. Half of what new ammunition needs.","Parts",{ find:[3,8] }],
  gunkit:["Gun care kit","Oil, brushes and small springs. Makes a worn gun like new.","Supplies",{ rare:1, stack:10 }],
  // Parts that go on. good and bad are what you read, the numbers are what it does.
  dot:["Reflex sight","A red dot in a small window.","Gun parts",{ rare:1, mount:{ at:"sight", aimed:.72, view:3, ready:1.1, good:"Steadier when you aim", bad:"Takes a moment longer to line up" } }],
  scope:["Hunting scope","Brings things closer.","Gun parts",{ rare:2, mount:{ at:"sight", aimed:.6, view:8, range:1.15, ready:1.45, good:"You see and shoot further when you aim", bad:"Slow to line up" } }],
  longscope:["Long scope","For the other end of the field.","Gun parts",{ rare:3, mount:{ at:"sight", aimed:.5, view:13, range:1.3, ready:1.9, spread:1.3, good:"The furthest view there is", bad:"Very slow, and clumsy from the hip" } }],
  quiet:["Suppressor","Takes the crack out of a shot.","Gun parts",{ rare:2, mount:{ at:"muzzle", loud:.34, damage:.88, range:.92, wears:1.5, good:"Only a third as loud", bad:"Less damage and reach, and the gun wears faster" } }],
  brake:["Muzzle brake","Sends the blast sideways.","Gun parts",{ rare:1, mount:{ at:"muzzle", kick:.5, loud:1.25, good:"Half the kick", bad:"Louder" } }],
  choke:["Choke","Keeps the shot together.","Gun parts",{ rare:1, mount:{ at:"muzzle", spread:.58, range:1.25, force:.85, good:"Reaches further, in a tight group", bad:"Hits fewer at once, and throws them back less" } }],
  bigmag:["Extended magazine","More in it, and more to push in.","Gun parts",{ rare:1, mount:{ at:"mag", mag:1.6, reload:1.25, speed:.97, good:"60% more rounds", bad:"Loads slower, and a little heavy" } }],
  quickmag:["Quick magazine","With a loop to pull it by.","Gun parts",{ rare:1, mount:{ at:"mag", mag:.8, reload:.6, good:"Loads much faster", bad:"Holds a fifth less" } }],
  grip:["Foregrip","A second handle.","Gun parts",{ rare:1, mount:{ at:"under", kick:.6, ready:.85, speed:.95, good:"Less kick, and steady sooner", bad:"You walk slower while you aim" } }],
  bipod:["Bipod","Two legs to rest it on.","Gun parts",{ rare:2, mount:{ at:"under", still:.3, kick:.6, spread:1.2, good:"Hardly moves while you stand still", bad:"Clumsy on the move" } }],
  gunlamp:["Weapon light","Shines where you point it.","Gun parts",{ rare:1, mount:{ at:"side", light:1, shows:1.3, good:"Lights your way at night", bad:"They notice you sooner in the dark" } }],
  laser:["Laser pointer","Shows where the shot goes.","Gun parts",{ rare:2, mount:{ at:"side", hip:.5, shows:1.12, good:"Twice as exact from the hip", bad:"They notice you a little sooner" } }],
});
const MOUNTS={sight:"Sight",muzzle:"Muzzle",mag:"Magazine",under:"Under the barrel",side:"Side"};
const GUNS=Object.keys(ITEMS).filter(key=>ITEMS[key].gun?.mag);
const isGun=stack=>!!ITEMS[stack?.key]?.gun?.mag;
const partsOn=stack=>Object.values(stack?.on||{}).filter(key=>ITEMS[key]?.mount);

const clampShare=v=>v<0?0:v>1?1:v;

// ---------- What a gun does with everything that is on it ----------

const gunSpecs=new Map();
function gunOf(stack) {
  const base=ITEMS[stack?.key]?.gun;
  if (!base || !base.mag) return base;
  const parts=partsOn(stack), key=stack.key+":"+parts.join();
  if (gunSpecs.has(key)) return gunSpecs.get(key);
  const spec={hip:1,still:1,view:2,wears:1,shows:1,speed:1,light:0,pierce:0,pellets:1,...base};
  for (const k of parts) for (const [what,v] of Object.entries(ITEMS[k].mount)) {
    if (what==="view") spec.view=v; else if (what==="light") spec.light=v; else if (typeof v==="number") spec[what]*=v;
  }
  spec.mag=Math.max(1,Math.round(spec.mag));
  gunSpecs.set(key,spec);
  return spec;
}
const fitsOn=(stack,part)=>isGun(stack) && !!ITEMS[stack.key].gun.mounts[ITEMS[part]?.mount?.at]?.includes(part);
const gunsFor=part=>GUNS.filter(key=>fitsOn({key},part));
// Every number that is not right is put right: after loading, and for worlds from before there were guns.
function soundGun(stack) {
  if (!isGun(stack)) return stack;
  const on={};
  for (const [at,key] of Object.entries(stack.on||{})) if (fitsOn(stack,key) && ITEMS[key].mount.at===at) on[at]=key;
  const sound={...stack,n:1,on}; sound.load=Math.max(0,Math.min(gunOf(sound).mag,Math.floor(stack.load)||0));
  return sound;
}

// ---------- Changing parts ----------

// Puts the part in slot i of your pack on the gun. What was there before comes off into your pack. All of it or nothing.
function mountPart(gun,i) {
  const part=game.slots[i], at=ITEMS[part?.key]?.mount?.at;
  if (!part || !fitsOn(gun,part.key)) return "Doesn't fit";
  if (gun.on?.[at]===part.key) return "Already on it";
  return rebuild(gun,{...gun.on,[at]:part.key},()=>{ if (!--game.slots[i].n) game.slots[i]=null; },gun.on?.[at]);
}
const unmount=(gun,at)=>gun.on?.[at]?rebuild(gun,Object.fromEntries(Object.entries(gun.on).filter(([k])=>k!==at)),()=>{},gun.on[at]):"Nothing there";
function rebuild(gun,on,take,off) {
  const before=copySlots(game.slots), mine=game.slots.indexOf(gun), smaller=gunOf({...gun,on}).mag, over=Math.max(0,(gun.load||0)-smaller);
  take();
  if (!receive({...(off?{[off]:1}:{}),...(over?{[gunOf(gun).ammo]:over}:{})})) {
    game.slots.splice(0,game.slots.length,...before);
    if (mine>=0) game.slots[mine]=gun;
    return "No room in your pack";
  }
  gun.on=on; gun.load=(gun.load||0)-over;
  if (game.hero.loading?.stack===gun) game.hero.loading=null;
  happened("mount",game.hero.x,game.hero.z);
  return "";
}
function unloadGun(gun) {
  if (!gun?.load) return "It is empty";
  if (!receive({[gunOf(gun).ammo]:gun.load})) return "No room in your pack";
  gun.load=0; if (game.hero.loading?.stack===gun) game.hero.loading=null;
  happened("mount",game.hero.x,game.hero.z);
  return "";
}
// Takes it apart for good: its parts and rounds come back, and some springs and pins.
const PARTS_FROM={nailer:1,pistol:2,revolver:3,coach:2,pump:3,rifle:3,carbine:5};
function stripGun(i) {
  const gun=game.slots[i];
  if (!isGun(gun)) return "That is no gun";
  if (!toolFor("driver")) return needTool(["driver"]);
  const goods={gunparts:Math.max(1,Math.round(PARTS_FROM[gun.key]*(.5+.5*lifeShare(gun)))),...(gun.load?{[gunOf(gun).ammo]:gun.load}:{})};
  for (const key of partsOn(gun)) goods[key]=(goods[key]||0)+1;
  game.slots[i]=null;
  if (!receive(goods)) { game.slots[i]=gun; return "No room in your pack"; }
  useTools(["driver"]); game.hero.loading=null;
  happened("mount",game.hero.x,game.hero.z);
  return "";
}

// ---------- Aiming, loading, shooting ----------

const GUN={ jams:.35, jam:.36, bloom:7, walk:1.5, run:1.6, sneak:.8, aimPace:.6, light:.35 };    // below jams of its condition a gun starts to jam
const aimingNow=()=>!!game.hero.aiming;
const aimPace=()=>aimingNow()?GUN.aimPace*(gunOf(held())?.speed||1):1;
// How many degrees off the next shot can go.
function spreadNow(stack=held(),spec=gunOf(stack)) {
  const hero=game.hero, moves=!!hero.moves, steady=hero.steady||0;
  const at=hero.aiming?1-(1-spec.aimed)*steady:spec.hip;
  return spec.spread*at*(moves?GUN.walk:spec.still)*(hero.running?GUN.run:1)*(hero.sneaking?GUN.sneak:1)+(hero.bloom||0);
}
function updateGun(dt,controls) {
  const hero=game.hero, stack=held(), spec=gunOf(stack), gun=isGun(stack);
  hero.moves=!!(controls.moveX || controls.moveZ);
  hero.bloom=Math.max(0,(hero.bloom||0)-GUN.bloom*dt);
  hero.steady=hero.aiming && gun?Math.min(1,(hero.steady||0)+dt/spec.ready):0;
  hero.shows=gun?spec.shows===1 || !spec.light || game.phase!=="day"?spec.shows:1:1;
  if (!controls.shooting) hero.pulled=false;
  const l=hero.loading;
  if (!l) return;
  if (l.stack!==stack) { hero.loading=null; return; }
  if ((l.t+=dt)<l.whole) return;
  const want=l.single?1:spec.mag-(stack.load||0), missing=takeFrom(game.slots,spec.ammo,want);
  stack.load=(stack.load||0)+want-missing;
  hero.loading=null;
  happened("loaded",hero.x,hero.z,stack.key);
  if (l.single && stack.load<spec.mag && carried(spec.ammo) && !controls.shooting) startLoading();
}
function startLoading() {
  const hero=game.hero, stack=held(), spec=gunOf(stack);
  if (!isGun(stack) || hero.loading || hero.resting>0 || hero.dead || (stack.load||0)>=spec.mag) return false;
  if (!carried(spec.ammo)) { happened("empty",hero.x,hero.z,spec.ammo); return false; }
  hero.loading={stack,t:0,whole:spec.reload,single:!!spec.single};
  happened("loading",hero.x,hero.z,stack.key);
  return true;
}
function fireGun(stack) {
  const hero=game.hero, spec=gunOf(stack);
  if (hero.pulled && !spec.auto) return;                // one pull, one shot
  if (hero.loading) { if (!hero.loading.single || !stack.load) return; hero.loading=null; }
  if (!stack.load) { hero.pulled=true; hero.wait=.35; if (!startLoading()) hero.wait=.6; return; }
  hero.pulled=true;
  const share=lifeShare(stack);
  if (share<GUN.jams && random()<(GUN.jams-share)*GUN.jam) { hero.wait=.95; happened("jam",hero.x,hero.z); return; }
  stack.load--; hero.wait=spec.rate;
  const off=spreadNow(stack,spec)/57.3, high=!!towerOf(hero), one=(random()+random()-1)*off*(spec.pellets>1?.25:1);
  for (let i=0;i<spec.pellets;i++) {
    const a=hero.angle+one+(spec.pellets>1?((i+.5)/spec.pellets*2-1)*spec.spread*(hero.aiming?spec.aimed:1)/57.3+(random()-.5)*.03:0);
    game.bullets.push({kind:"round",x:hero.x,z:hero.z,dx:Math.sin(a),dz:Math.cos(a),angle:a,damage:spec.damage*dull(stack),left:spec.range*heroReach(),whole:spec.range,pierce:spec.pierce||0,force:spec.force,fades:spec.pellets>1?.7:.35,...(high?{up:TOWER_UP}:{})});
  }
  hero.bloom=Math.min(9,(hero.bloom||0)+spec.kick*(hero.aiming?.7:1)*(hero.moves?1:spec.still<1?.6:1));
  wearDown(stack,spec.wears);
  happened("gunshot",hero.x,hero.z,{key:stack.key,quiet:spec.loud<16,angle:hero.angle,force:spec.force});
  makeNoise(hero.x,hero.z,spec.loud);
}
// Who hears it comes to look. Close by they know at once where you are.
function makeNoise(x,z,far) {
  for (const foe of game.zombies) {
    const gapTo=Math.hypot(foe.x-x,foe.z-z);
    if (gapTo>far || foe.boss || foe.hp<=0) continue;
    if (foe.place==="under") { foe.heard=Math.max(foe.heard||0,7); continue; }
    if (isUnder(foe.x)!==isUnder(x) || !foe.roam) continue;
    if (gapTo<far*.35 && gapTo<SURVIVAL.wanderRange*2) foe.after=Math.max(foe.after||0,SURVIVAL.chase);
    foe.originX=x+(foe.x-x)/(gapTo||1)*2; foe.originZ=z+(foe.z-z)/(gapTo||1)*2; foe.idle=0; foe.drawn=Math.max(foe.drawn||0,gapTo*.6);
  }
}
// One blast strikes each of them once, however many pellets found them.
function roundsLand(struck) {
  for (const {foe,damage,n,bullet} of struck.values()) if (foe.hp>0)
    strikeFoe(foe,damage,bullet.dx,bullet.dz,SURVIVAL.knockback*Math.min(1.6,.5+bullet.force*.55),bullet.force>1?.35:0,{force:Math.min(3.4,bullet.force*(n>1?Math.min(1.5,.35+n*.16):1)+.2),how:"bullet",by:"hero"});
}

// ---------- Where they are, and how you make more ----------

// The first container of its kind in such a place holds one for sure. After that it is luck.
const FIRST_GUNS={ police:{footlocker:["pistol",{rounds:16}],safe:["pump",{shells:8}]}, ranger:{footlocker:["rifle",{longs:8}],cache:["rifle",{longs:8}],cupboard:["rifle",{longs:8}]}, farm:{footlocker:["coach",{shells:8}],cupboard:["coach",{shells:8}],cache:["coach",{shells:8}]},
  hardware:{cache:["nailer",{nails:40}],crate:["nailer",{nails:40}]}, army:{safe:["carbine",{longs:30}],cache:["carbine",{longs:30}]} };
function firstGun(place,kind) {
  const [key,more]=FIRST_GUNS[place]?.[kind]||[];
  if (!key || game.armed[key]) return null;
  game.armed[key]=1;
  return {[key]:1,...more};
}
const ADD_LOOT={
  police:{ rounds:8, shells:4, primer:3, gunparts:2, gunkit:1.5, dot:.7, gunlamp:1, laser:.5, quickmag:.8, bigmag:.5, quiet:.25, pistol:.35, revolver:.25, pump:.15 },
  lockerroom:{ rounds:2.5, gunlamp:.3, grip:.25 },
  ranger:{ longs:4, shells:3, primer:3, gunkit:1.2, scope:.7, bipod:.5, rifle:.25, choke:.5 },
  army:{ longs:7, rounds:4, primer:4, gunparts:3, gunkit:2, dot:.8, longscope:.35, quiet:.45, brake:.9, grip:1, bigmag:.9, laser:.7, bipod:.6, carbine:.2 },
  farm:{ shells:2, primer:1, coach:.15, choke:.25 },
  bedroom:{ rounds:.6, shells:.4, pistol:.06, revolver:.03 }, garage:{ gunparts:.4, nailer:.15 }, hardware:{ nailer:.3, primer:.6 },
  camp:{ longs:1.5, rounds:2, shells:1.5, gunkit:.6, scope:.15 }, boats:{ shells:.8 }, science:{ laser:.5 }, heavy:{ gunparts:1.2, brake:.3 },
};
for (const [place,more] of Object.entries(ADD_LOOT)) Object.assign(PLACE_LOOT[place],more);
BOXES.footlocker.fits.push("Gun parts");

Object.assign(RECIPES,{
  gunkit:{ needs:{oil:1,cloth:2,scrap:3}, tools:["driver"], time:3, makes:2, at:"bench", group:"Supplies" },
  nailer:{ needs:{motor:1,cell:2,sheet:1,tape:1}, tools:["driver"], time:5, at:"bench", tech:"Weapons", group:"Weapons" },
  rounds:{ needs:{primer:4,ore:2}, time:2, makes:10, at:"gunbench", tech:"Gunsmith", group:"Ammunition" },
  shells:{ needs:{primer:3,scrap:3,plastic:1}, time:2, makes:6, at:"gunbench", tech:"Gunsmith", group:"Ammunition" },
  longs:{ needs:{primer:5,ore:3}, time:2, makes:8, at:"gunbench", tech:"Gunsmith", group:"Ammunition" },
  primer:{ needs:{sheet:1,cleaner:1}, time:3, makes:10, at:"gunbench", tech:"Gunsmith", group:"Ammunition" },
  pistol:{ needs:{gunparts:3,steel:2,plastic:2}, tools:["driver"], time:8, at:"gunbench", tech:"Gunsmith", group:"Weapons" },
  coach:{ needs:{gunparts:3,tube:2,plank:3}, tools:["driver","saw"], time:8, at:"gunbench", tech:"Gunsmith", group:"Weapons" },
  revolver:{ needs:{gunparts:5,steel:4,plank:1}, tools:["driver"], time:9, at:"gunbench", tech:"Precision", group:"Weapons" },
  pump:{ needs:{gunparts:5,steel:4,tube:2,plank:2}, tools:["driver"], time:10, at:"gunbench", tech:"Precision", group:"Weapons" },
  rifle:{ needs:{gunparts:5,steel:5,plank:4,bolts:4}, tools:["driver","saw"], time:12, at:"gunbench", tech:"Precision", group:"Weapons" },
  carbine:{ needs:{gunparts:9,steel:8,plastic:4,gears:1}, tools:["driver"], time:16, at:"gunbench", tech:"Precision", group:"Weapons" },
  choke:{ needs:{tube:1,ore:2}, time:4, at:"gunbench", tech:"Gunsmith", group:"Gun parts" },
  brake:{ needs:{steel:1,gunparts:1}, time:4, at:"gunbench", tech:"Gunsmith", group:"Gun parts" },
  quickmag:{ needs:{sheet:1,tape:1,gunparts:1}, time:4, at:"gunbench", tech:"Gunsmith", group:"Gun parts" },
  bigmag:{ needs:{sheet:2,gunparts:1}, time:4, at:"gunbench", tech:"Gunsmith", group:"Gun parts" },
  grip:{ needs:{plastic:2,bolts:2}, time:3, at:"gunbench", tech:"Gunsmith", group:"Gun parts" },
  gunlamp:{ needs:{lightbulb:1,cell:2,tape:1}, time:3, at:"gunbench", tech:"Gunsmith", group:"Gun parts" },
  dot:{ needs:{glass:1,cell:1,gunparts:1}, tools:["driver"], time:5, at:"gunbench", tech:"Gunsmith", group:"Gun parts" },
  bipod:{ needs:{tube:2,bolts:4}, tools:["wrench"], time:4, at:"gunbench", tech:"Precision", group:"Gun parts" },
  quiet:{ needs:{tube:1,filter:2,steel:1}, tools:["wrench"], time:6, at:"gunbench", tech:"Precision", group:"Gun parts" },
  laser:{ needs:{circuit:1,cell:2,glass:1}, tools:["driver"], time:6, at:"gunbench", tech:"Precision", group:"Gun parts" },
  scope:{ needs:{glass:3,tube:1,bolts:2}, tools:["driver"], time:7, at:"gunbench", tech:"Precision", group:"Gun parts" },
  longscope:{ needs:{scope:1,glass:3,gears:1}, tools:["driver"], time:9, at:"gunbench", tech:"Precision", group:"Gun parts" },
});
