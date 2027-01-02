// What you see and hear of health.js and guardworks.js: small signs under your bars, messages, sounds,
// and the page where you choose what to sow.

const goodToTake=item=>!!item && !!(item.eat || item.heal || item.cures || item.stops || item.effect);
const takeWord=item=>item.drink?"Drink":item.eat?"Eat":"Use";
function careFacts(item) {
  const list=[];
  if (item.stops) list.push("Stops bleeding");
  if (item.cures) list.push(item.cures>=100?"Ends any infection":item.cures<20?"Infection -"+item.cures+"%":"Cleans an infected wound");
  for (const [key,t] of Object.entries(item.effect||{})) list.push(EFFECTS[key][0]+" for "+(t<60?t+" s":Math.round(t/60*10)/10+" min")+": "+EFFECTS[key][1].toLowerCase());
  if (item.bites) list.push("Infections "+percent(1-item.bites)+" less likely");
  if (item.gas===0) list.push("Gas can't hurt you");
  if (item.hides) list.push("They notice you "+percent(1-item.hides)+" later");
  if (item.hands) list.push("Gather "+percent(1-item.hands)+" faster");
  if (item.spares) list.push("Tools wear out "+percent(1-item.spares)+" slower");
  return list;
}

// ---------- Signs under the bars ----------

let ailWait=0, ailShown="";
const leftOf=t=>t>=60?Math.ceil(t/60)+" min":Math.ceil(t)+" s";
function drawAils(dt) {
  if ((ailWait-=dt)>0) return;
  ailWait=.25;
  const h=game.hero, signs=[];
  if (h.cut>0) signs.push(["hurt","Bleeding",carried("bandage")?"use a bandage":"find a bandage"]);
  if (sickness()>0) signs.push([isWeak()?"hurt":"sick","Infected "+Math.round(sickness())+"%",h.healing>0?"healing":""]);
  for (const key in h.effects||{}) signs.push(["good",EFFECTS[key][0],leftOf(h.effects[key])]);
  const html=signs.map(([kind,name,more])=>`<span class="${kind}"><b>${name}</b>${more?" "+more:""}</span>`).join("");
  if (html!==ailShown) el("ails").innerHTML=ailShown=html;
}

// ---------- News ----------

Object.assign(SOUNDS,{
  splash:()=>{ hiss(900,.35,.2,.8,"bandpass",0,500); hiss(2600,.25,.1,1,"bandpass",.08,900); tone(300,520,.16,.04,"sine",.2); },
  drink:()=>[0,.17,.34].forEach(d=>{ tone(210,330,.08,.07,"sine",d); hiss(700,.06,.07,1.5,"bandpass",d); }),
  sown:()=>{ hiss(700,.16,.16,1.2); hiss(900,.14,.13,1.2,"bandpass",.16); },
  bleeding:()=>{ tone(240,150,.2,.08,"triangle"); hiss(500,.12,.08,1); },
  infected:()=>{ tone(196,185,.5,.06,"triangle"); tone(233,220,.6,.05,"triangle",.14); },
  worse:()=>SOUNDS.infected(),
  tended:()=>{ hiss(2400,.18,.09,1.2); tone(523,659,.2,.05,"sine",.12); },
  alarm:()=>[0,.32,.64].forEach(d=>{ tone(880,880,.15,.1,"square",d); tone(660,660,.15,.1,"square",d+.16); }),
  jolt:()=>{ hiss(5200,.09,.28,1.4); tone(120,90,.16,.2,"sawtooth"); [.05,.1,.16].forEach(d=>hiss(3600+d*9000,.03,.16,2,"bandpass",d)); },
});
// True when the message and the sound are done here.
function careEvent({type,x,z,more}) {
  if (type==="jolt") { playSound("jolt",x,z); showEvent({type:"jolt",x,z}); return true; }
  const words={ bleeding:()=>"You are bleeding. "+(carried("bandage") || carried("kit")?"Use a bandage":"A bandage stops it"), infected:()=>"The wound is infected. Clean it with antiseptic before it gets bad",
    worse:()=>more>=WOUND.bad?"The infection is bad. You need antibiotics, or a doctor":"The infection makes you weak. Use antiseptic", sown:()=>CROPS[game.sown||"food"].name+" planted", tended:()=>more+" looked after your wounds",
    alarm:()=>{ const h=game.hero, far=Math.hypot(x-h.x,z-h.z); return far>45?"Radio: the alarm at your base went off":"Alarm: something is coming "+arrowTo(more.x,more.z); } }[type];
  if (!words) return false;
  say(words()); if (type==="alarm" && Math.hypot(x-game.hero.x,z-game.hero.z)>45) playSound("alarm"); else playSound(type,x,z);
  return true;
}

// ---------- What to sow ----------

function cropsHTML() {
  const seeds=carried("seed"), bed=openBox && !openBox.planted?openBox:null, all=emptyPlots(), per=bed?cropOf(bed.kind).seeds:1, needed=all.reduce((n,p)=>n+cropOf(p.kind).seeds,0);
  if (!bed) return "<p>Something grows here already.</p>";
  const cards=Object.entries(CROPS).map(([key,c])=>{
    const [what,n]=Object.entries(harvestOf({crop:key},cropFood(bed.kind,bed)))[0], ok=seeds>=per;
    return `<div class="entry ${ok?"":"off"} ${key===(game.sown||"food")?"picked":""}">${itemIcon(c.gives)}<span><b>${c.name}</b><small>${n} ${itemName(what).toLowerCase()} each time · ${c.time===1?"normal speed":c.time<1?"fast":"slow"}</small><small>${c.about}</small></span>
      <span class="buy">${ok?`<button data-act="sow" data-crop="${key}">Sow</button>${all.length>1?`<button data-act="sowAll" data-crop="${key}">All ${all.length} plots</button>`:""}`:"<i>Need seeds</i>"}</span></div>`;
  }).join("");
  return `<h3>What do you want to grow?<span class="row"><small>${seeds} seeds${all.length>1?" · all plots take "+needed:""}</small></span></h3><div class="list">${cards}</div>${seeds<per?`<p class="note">Pick herb bushes to find seeds${whereIs("seed")?", or look in "+whereIs("seed"):""}.</p>`:""}`;
}
MENUS.Crops=cropsHTML;
function cropPressed(button) {
  const all=button.dataset.act==="sowAll";
  if (sow(all?emptyPlots():[openBox],button.dataset.crop)) closeMenu(); else note="You need seeds.";
  for (const event of game.events.splice(0)) tellPlayer(event);
}
