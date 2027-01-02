// What a fight leaves behind and what helps against it: bleeding, an infected wound, and food, water and medicine that do
// more than fill a bar. Nothing in here kills you: it slows you down until you look after yourself. No drawing.

// cut: how often a blow opens a wound, and sick: how often one of the infected passes it on, both for a walker's blow on bare
// skin. Armor lowers both. bleed: health a second, for `heals` seconds if you leave it. grows: infection a second, out of 100.
const WOUND={ cut:.15, sick:.085, bleed:.55, heals:40, least:12, start:8, grows:.085, weak:40, bad:70, low:35, night:.5 };
// What each effect does. seconds are on the thing that gives it.
const EFFECTS={
  refreshed:["Refreshed","Your stamina comes back half as fast again"],
  fed:["Well fed","You get hungry at half the pace"],
  numb:["Painkillers","Blows hurt a quarter less"],
  rush:["Stimulant","Running and swinging cost no stamina"],
};
const feels=what=>(game.hero.effects?.[what]||0)>0;
const sickness=()=>game.hero.sick||0;
const isWeak=()=>sickness()>=WOUND.weak, isBad=()=>sickness()>=WOUND.bad;
const hpMost=()=>isBad()?SETTINGS.hero.hp*.7:SETTINGS.hero.hp;
const infectedKind=by=>!!SETTINGS.zombies[by];

items({
  rawwater:["Raw water","From a lake, a river or a ditch. Boil it, or press it through a filter.","Supplies"],
  water:["Clean water","Good for a drink, a soup and a wound.","Food",{ drink:1, stack:20, effect:{refreshed:90} }],
  herb:["Healing herbs","Dried and ground they do more than most pills.","Supplies",{ find:[2,5] }],
  tea:["Herb tea","Hot, bitter and good for you. Helps a little against an infection.","Food",{ drink:1, heal:8, cures:15, stack:10, effect:{refreshed:240} }],
  soup:["Vegetable soup","Keeps you going for a long way.","Food",{ eat:55, heal:35, stack:10, effect:{fed:300} }],
  bar:["Berry bar","Berries and seeds, pressed hard.","Food",{ eat:18, heal:6, stack:20, effect:{refreshed:90} }],
  antiseptic:["Antiseptic","Clean a wound early and it never gets bad.","Medical",{ cures:45, find:[1,2] }],
  antibiotic:["Antibiotics","Ends an infection, however bad it is.","Medical",{ cures:100, rare:1 }],
  painkiller:["Painkillers","Blows hurt a quarter less for two minutes.","Medical",{ effect:{numb:120}, find:[1,2] }],
  stim:["Stimulant shot","Half a minute in which nothing tires you.","Medical",{ effect:{rush:30}, rare:2, stack:5 }],
  coat:["Leather coat","Stops 14%. A wound under it gets infected half as often.","Clothing",{ wear:"torso", armor:.14, hunger:.9, bites:.5, rare:1, life:420 }],
  cloak:["Camouflage cloak","They notice you a quarter later.","Clothing",{ wear:"torso", armor:.03, hides:.75, rare:1, life:260 }],
  respirator:["Respirator","Gas can't hurt you, and wounds get infected less often.","Clothing",{ wear:"extra", bites:.7, gas:0, rare:1 }],
  toolbelt:["Tool belt","You gather a quarter faster, and tools last longer.","Clothing",{ wear:"extra", hands:.75, spares:.7, rare:1 }],
});
Object.assign(ITEMS.stew,{effect:{fed:300}}); Object.assign(ITEMS.ration,{effect:{fed:180}});
Object.assign(ITEMS.bandage,{stops:1}); Object.assign(ITEMS.kit,{stops:1,cures:25});

// ---------- Getting hurt ----------

// Called for every blow that landed, after armor. share: what of it came through.
function openWound(damage,share,by) {
  const hero=game.hero, hard=Math.min(1.6,damage/12)*share*(game.rules.needs||1);
  if (!(hard>0) || by==="gas" || by==="fall") return;
  if (!(hero.cut>0) && random()<WOUND.cut*hard*(by==="raider"?1.5:1)) { hero.cut=WOUND.heals; happened("bleeding",hero.x,hero.z); }
  if (infectedKind(by) && random()<WOUND.sick*hard*gearFactor("bites")) {
    const first=!sickness(); hero.sick=Math.min(100,sickness()+WOUND.start); if (first) happened("infected",hero.x,hero.z);
  }
}
const eased=()=>feels("numb")?.75:1;
function updateHealth(dt) {
  const hero=game.hero, all=hero.effects||(hero.effects={});
  for (const key in all) if ((all[key]-=dt)<=0) delete all[key];
  if (hero.cut>0) { hero.cut=Math.max(0,hero.cut-dt); if (hero.hp>WOUND.least) hero.hp=Math.max(WOUND.least,hero.hp-WOUND.bleed*dt); }
  if (hero.healing>0) { const n=Math.min(hero.healing,dt*3); hero.healing-=n; hero.sick=Math.max(0,sickness()-n); if (!hero.sick) hero.healing=0; }
  else if (hero.sick>0) {
    const before=hero.sick, rate=nursed()?-.35:hero.resting>0?0:WOUND.grows;
    hero.sick=Math.max(0,Math.min(100,hero.sick+rate*dt));
    for (const step of [WOUND.weak,WOUND.bad]) if (before<step && hero.sick>=step) happened("worse",hero.x,hero.z,step);
    if (hero.sick>=100 && hero.hp>WOUND.low) hero.hp=Math.max(WOUND.low,hero.hp-.4*dt);
  }
  hero.hp=Math.min(hero.hp,Math.max(WOUND.low,hpMost()));
}
// How fast stamina comes back, and how fast a wound heals by itself.
const breathing=()=>(feels("refreshed")?1.5:1)*(isBad()?.45:isWeak()?.7:1);
const healsNow=()=>game.hero.cut>0?0:isBad()?.15:isWeak()?.5:1;

// ---------- Looking after yourself ----------

// What it would do for you right now, in a word. Empty: nothing.
function helpOf(item) {
  const hero=game.hero;
  if (item.eat && hero.hunger<100) return "eat";
  if (item.heal && hero.hp<hpMost()-.5) return "heal";
  if (item.stops && hero.cut>0) return "stop";
  if (item.cures && sickness()>0 && !(hero.healing>0)) return "cure";
  if (item.effect && Object.entries(item.effect).some(([key,t])=>(hero.effects?.[key]||0)<t*.5)) return item.drink?"drink":"take";
  return "";
}
function feelIt(item) {
  const hero=game.hero;
  if (item.stops) hero.cut=0;
  if (item.cures && sickness()>0) hero.healing=Math.min(sickness(),(hero.healing||0)+(item.cures>=100 || sickness()<WOUND.weak && item.cures>=45?100:item.cures));
  for (const [key,t] of Object.entries(item.effect||{})) (hero.effects||={})[key]=Math.max(hero.effects[key]||0,t);
}
// From a save: only numbers that make sense.
function soundHealth(hero) {
  const num=(v,most)=>Number.isFinite(v)?Math.max(0,Math.min(most,v)):0;
  hero.cut=num(hero.cut,WOUND.heals); hero.sick=num(hero.sick,100); hero.healing=num(hero.healing,100);
  hero.effects=Object.fromEntries(Object.entries(hero.effects||{}).filter(([key,t])=>EFFECTS[key] && t>0 && Number.isFinite(t)).map(([key,t])=>[key,Math.min(600,t)]));
  return hero;
}
const wellAgain=hero=>Object.assign(hero,{cut:0,sick:0,healing:0,effects:{}});

// ---------- Water ----------

const SHORE=1.7, SCOOP=4;
// Standing at the edge of a lake or a river you can fill up. The thing you can press E on, like a tree.
function shoreHere() {
  const h=game.hero;
  return !isUnder(h.x) && !h.tower && shore(h.x,h.z)<SHORE && !bridgeAt(h.x,h.z,1)?{kind:"shore",x:h.x,z:h.z}:null;
}
function scoopWater() {
  if (!shoreHere() || !receive({rawwater:SCOOP})) return false;
  happened("splash",game.hero.x,game.hero.z);
  return true;
}
// A rain tank fills up again every day. It has a filter in it, so what comes out is clean.
const TANK_GIVES=6;
const tankFull=piece=>piece.drawn!==game.day;
function drawTank(piece) {
  if (!tankFull(piece) || !receive({water:TANK_GIVES})) return false;
  piece.drawn=game.day; happened("splash",piece.x,piece.z);
  return true;
}

// ---------- What grows ----------

// What you can sow. gives: for one seed's worth of soil. time: how much longer than vegetables it takes.
const CROPS={
  food:{name:"Vegetables",gives:"food",each:1,time:1,about:"For your plate, and for soup"},
  herb:{name:"Healing herbs",gives:"herb",each:2,time:.8,about:"For tea and medicine"},
  flax:{name:"Flax",gives:"cloth",each:1,time:1.1,about:"Gives cloth, for clothes and bandages"},
  sunflower:{name:"Sunflowers",gives:"oil",each:.5,time:1.5,about:"Gives oil, for machines and guns"},
};
const sownIn=piece=>CROPS[piece.crop]?piece.crop:"food";
const harvestOf=(piece,base)=>{ const c=CROPS[sownIn(piece)]; return {[c.gives]:Math.max(1,Math.round(base*c.each))}; };
const canChoose=()=>knows("Agriculture");
const emptyPlots=()=>[...game.pieces.values()].filter(p=>cropOf(p.kind) && !p.planted && Math.hypot(p.x-game.hero.x,p.z-game.hero.z)<14 && (!isUnder(p.x) || inShelter(p)));
// Sows as many of these plots as you have seeds for. Gives back how many.
function sow(list,crop) {
  let n=0;
  for (const p of list) { if (p.planted || !pay({seed:cropOf(p.kind).seeds})) continue; p.planted=true; p.crop=crop==="food"?undefined:crop; n++; }
  if (n) { game.sown=crop; happened("sown",game.hero.x,game.hero.z); }
  return n;
}

Object.assign(WILD,{ wood:"trees", stone:"rocks", fiber:"herb bushes and hay", hide:"animals you hunt", rawwater:"lakes and rivers", herb:"herb bushes, and plots you sow yourself" });

// ---------- Recipes ----------

Object.assign(RECIPES,{
  water:{ needs:{rawwater:2}, time:3, makes:2, at:"campfire", group:"Food" },
  water2:{ out:"water", needs:{rawwater:10,filter:1}, time:3, makes:10, group:"Food" },
  tea:{ needs:{herb:1,water:1}, time:2, at:"campfire", group:"Food" },
  soup:{ needs:{food:2,mushroom:2,water:2}, tools:["pot"], time:4, makes:2, at:"campfire", group:"Food" },
  bar:{ needs:{berry:6,seed:2}, time:2, makes:2, group:"Food" },
  antiseptic:{ needs:{cleaner:1,herb:2}, time:2, makes:2, group:"Medicine" },
  antibiotic:{ needs:{mushroom:6,antiseptic:1,water:2}, time:8, at:"medbench", tech:"Medicine", group:"Medicine" },
  painkiller:{ needs:{herb:4,water:1}, time:4, makes:2, at:"medbench", tech:"Medicine", group:"Medicine" },
  stim:{ needs:{herb:8,antiseptic:2,plastic:1}, time:8, at:"medbench", tech:"Surgery", group:"Medicine" },
  coat:{ needs:{hide:8,cloth:2,glue:1}, tools:["sewing"], time:6, at:"bench", tech:"Tailoring", group:"Clothing" },
  cloak:{ needs:{cloth:4,fiber:20,rope:1}, tools:["sewing"], time:5, at:"bench", tech:"Tailoring", group:"Clothing" },
  respirator:{ needs:{filter:2,plastic:2,hide:1}, tools:["sewing"], time:5, at:"bench", tech:"Tailoring", group:"Clothing" },
  toolbelt:{ needs:{hide:3,bolts:2,cloth:1}, tools:["sewing"], time:4, at:"bench", tech:"Tailoring", group:"Clothing" },
});
RECIPES.bandage.group="Medicine"; RECIPES.kit.group="Medicine";
SETTINGS.yields.herbs={seed:3,fiber:6,herb:2};
for (const [place,more] of Object.entries({ clinic:{antiseptic:3,antibiotic:.8,painkiller:2.5,stim:.3}, medical:{antiseptic:3,antibiotic:1,painkiller:2,stim:.5}, bathroom:{antiseptic:.8,painkiller:.7}, army:{stim:.6,antiseptic:1,respirator:.3}, science:{antibiotic:.6,stim:.4,respirator:.4} }))
  if (PLACE_LOOT[place]) Object.assign(PLACE_LOOT[place],more);
BOXES.medbox.only.push("antiseptic","antibiotic","painkiller","stim");
