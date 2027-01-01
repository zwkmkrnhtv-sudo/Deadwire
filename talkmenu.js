// Talking to people: what they say, what you can ask, the market table, and what bandits want from you.
// It only shows what folk.js and barter.js decide.

const ROLE_NAMES={ trader:"Trader", guard:"Guard", medic:"Doctor", elder:"Elder", cook:"Cook", hand:"Lives here", boss:"Bandit leader", raider:"Bandit" };
let talkLine="", trading=false, deal={get:{},give:{}}, dealNote="";

function openTalk(p) {
  talkingTo=p; trading=false; dealNote=""; deal={get:{},give:{}};
  const g=game.folk.groups[p.group];
  talkLine=isRaider(p.group)?lineFor(p,"toll"):followers()?lineFor(p,"beasts"):!g.met && !p.met?lineFor(p,PEOPLES[p.group].kind==="shy"?"shy":"first"):lineFor(p,"talk");
  p.met||=game.day; g.met||=game.day; p.says=""; p.saysLeft=0;
  openMenu("Talk");
  playSound("speech",p.x,p.z);
}
const many=(key,n)=>n+" "+itemName(key).toLowerCase();
function standingHTML(group) {
  const now=game.folk.groups[group].standing, rank=rankOf(group), next=STANDING[rank+1], from=STANDING[rank][0];
  return `<div class="standing"><span><b>${STANDING[rank][1]}</b><small>${next?`Next: ${next[1]}`:"They would do anything for you"}</small></span><div class="health"><i style="width:${percent(next?(now-from)/(next[0]-from):1)}"></i></div></div>`;
}
function talkHTML() {
  const p=talkingTo;
  if (!p || !p.awake) return `<div class="talk"><p class="static">They are gone.</p></div>`;
  const group=PEOPLES[p.group], head=`<div class="signal person"><small>${[ROLE_NAMES[p.role],p.band?BANDS[p.band].name:p.spot?"On the road":group.name].join(" · ")}</small><b>${p.name}</b><p>“${talkLine}”</p></div>`;
  const act=(what,label,off="")=>`<button data-talk="${what}" ${off?"disabled":""}>${label}</button>`;
  if (isRaider(p.group)) {
    const h=game.folk.units[unitOf(p)].hail;
    if (!h) return `<div class="talk">${head}</div>`;
    if (!h.key) return `<div class="talk">${head}<div class="row big">${act("refuse","Stand your ground")}</div><p class="soft">You have nothing they want, and they let that pass only once in a while. Close this and walk away fast: they don't follow far. Stay, and they attack.</p></div>`;
    return `<div class="talk">${head}<div class="toll">${icon(h.key)}<span><b>${many(h.key,h.n)}</b><small>You carry ${carried(h.key)}. Pay, and they leave you alone until tomorrow night.</small></span></div>
      <div class="row big">${act("pay","Pay the toll")}${act("refuse","Refuse")}</div><p class="soft">Refuse, and they attack. Or close this and walk away fast: they don't follow far.</p></div>`;
  }
  if (trading) return `<div class="talk">${tradeHTML(p)}</div>`;
  const gift=giftNow(), giveN=gift && (ITEMS[gift].eat<15?4:1);
  return `<div class="talk">${head}${standingHTML(p.group)}
    <div class="row asks">${isTrader(p)?act("trade","Trade"):""}${p.role==="medic"?act("heal",canHeal(p)?"Patch me up":game.hero.hp<SETTINGS.hero.hp-1?"Patch me up · tomorrow again":"Patch me up · you are fine",!canHeal(p)):""}
      ${act("ask",p.asked===game.day?"Heard of any places? · tomorrow again":"Heard of any places?",p.asked===game.day)}${act("story","Tell me something")}
      ${planWish()?act("where","Where to find: "+itemName(planWish().key).toLowerCase()+(p.asked===game.day?" · tomorrow again":""),p.asked===game.day):""}
      ${gift?act("food",p.fed===game.day?"Give food · had some today":"Give "+many(gift,giveN),p.fed===game.day):""}${act("bye","Goodbye")}</div>
    <p class="soft">${group.about}</p></div>`;
}

// ---------- A page somebody left ----------

let pageShown=null;
function openPage(tale) {
  const r=readPage();
  const same=pageShown?.game===game && pageShown.meet===game.meet && pageShown.tale===tale;      // another world has another way in its sketch
  pageShown={tale,game,meet:game.meet,lead:r?.name||same && pageShown.lead||""};
  openMenu("Page");
  playSound("rustle");
}
function pageHTML() {
  const t=TALES[pageShown?.tale];
  return t?`<div class="talk"><div class="signal"><small>Written by hand</small><b>${t.name}</b>${t.text.map(line=>`<p>${line}</p>`).join("")}</div>
    ${pageShown.lead?`<p class="soft">There is a sketch of the way to ${pageShown.lead}. It is on your map now.</p>`:""}<div class="row"><button data-go="Map">Open the map</button></div></div>`:"";
}

// ---------- The market table ----------

const stepOf=(key,left)=>Math.min(left,stackMax(key)>1 && worthOf(key)<1?5:1);
const money=v=>v>=10?Math.round(v):Math.round(v*10)/10;
function wareHTML(key,n,picked,price,what,at,extra="") {
  return `<button class="slot r${ITEMS[key].rare||0} ${picked?"chosen":""} ${extra}" data-talk="${what}" data-at="${at}" aria-label="${itemName(key)}" title="${itemName(key)} · worth ${money(price)}">${itemIcon(key)}<b>${picked?picked+"/":""}${n}</b><small>${money(price)}</small></button>`;
}
function tradeHTML(p) {
  const lacking=new Set(planNow()?planLacks(planNow()).map(n=>n.key):[]), wares=waresOf(p), hidden=hiddenWares(p), get=sumGet(p,deal.get), give=sumGive(p,deal.give), why=whyNoDeal(p,deal.get,deal.give), list=(all,name)=>all.length?all.map(([key,n,at])=>`<button data-talk="${name}" data-at="${at}" title="Take it off">${many(key,n)} ×</button>`).join(""):"<small>Nothing yet</small>";
  const gets=Object.entries(deal.get).map(([key,n])=>[key,n,key]), gives=Object.entries(deal.give).map(([i,n])=>[game.slots[i].key,n,i]);
  return `<h3>${p.name}'s table<span class="row"><button data-talk="back">Back</button></span></h3>
    <div class="market"><div><div class="cells">${wares.map(({key,n})=>wareHTML(key,n,deal.get[key],askFor(p,key),"get",key,lacking.has(key)?"wanted":"")).join("")||'<small class="soft">Sold out. New goods come every few days.</small>'}</div>
      <p class="soft">${hidden?`There is more under the table, for people ${PEOPLES[p.group].name} knows better. `:""}They are short of ${WARES[p.group].wants.map(k=>itemName(k).toLowerCase()).join(", ")}, and pay more for it.</p></div>
    <div><div class="cells">${game.slots.map((s,i)=>s && worthOf(s.key)?wareHTML(s.key,s.n,deal.give[i],paysFor(p,s),"give",i,WARES[p.group].wants.includes(s.key)?"wanted":""):"").join("")||'<small class="soft">You have nothing they want.</small>'}</div></div></div>
    <div class="offer"><div><b>You get · ${money(get)}</b><span class="row">${list(gets,"unget")}</span></div><div><b>You give · ${money(give)}</b><span class="row">${list(gives,"ungive")}</span></div>
      <div class="balance"><i class="${give>=get-.01 && get?"fair":""}" style="width:${percent(get?Math.min(1,give/get):0)}"></i></div>
      <div class="row big"><button data-talk="fair" ${get>give+.01?"":"disabled"}>What would you take for it?</button><button data-talk="deal" ${why?"disabled":""}>${why||"Shake on it"}</button></div>${dealNote?`<p class="note">${dealNote}</p>`:""}</div>`;
}

// ---------- Pressing something ----------

function talkPressed(what,at) {
  const p=talkingTo;
  if (!p) return closeMenu();
  const reply=(text,sound="speech")=>{ talkLine=text; playSound(sound); };
  dealNote="";
  if (what==="bye") return closeMenu();
  if (what==="pay") { const ok=payToll(unitOf(p)); closeMenu(); return say(ok?"Paid. They leave you alone until tomorrow night":"You don't have that any more"); }
  if (what==="refuse") { closeMenu(); return enrage(unitOf(p)); }
  if (what==="trade") { trading=true; playSound("click"); el("content").scrollTop=0; }
  if (what==="back") { trading=false; talkLine=lineFor(p,"talk"); playSound("click"); }
  if (what==="heal" && healAt(p)) reply(lineFor(p,"healed"));
  if (what==="story") reply(storyOf(p)||lineFor(p,"nothing"));
  if (what==="ask") { const r=askAbout(p); reply(r?rumorText(p,r):lineFor(p,"nothing")); if (r) dealNote=""; if (r) say(r.name+" is on your map"); }
  if (what==="where") { const r=askWhere(p); reply(r?whereText(p,r):lineFor(p,"nothing")); if (r) say(r.name+" is on your map"); }
  if (what==="food") { const good=giveFood(p); reply(lineFor(p,good?"thanks":"full")); }
  if (what==="get") { const left=(stallOf(p).goods[at]||0)-(deal.get[at]||0), n=stepOf(at,left); if (n>0) deal.get[at]=(deal.get[at]||0)+n; playSound("click"); }
  if (what==="give") { const s=game.slots[at], n=stepOf(s.key,s.n-(deal.give[at]||0)); if (n>0) deal.give[at]=(deal.give[at]||0)+n; playSound("click"); }
  if (what==="unget") { delete deal.get[at]; playSound("click"); }
  if (what==="ungive") { delete deal.give[at]; playSound("click"); }
  if (what==="fair") { const offer=fairGive(p,deal.get,deal.give); if (offer) deal.give=offer; else dealNote="You don't carry enough they want. What is in your hands, they leave to you to offer."; playSound("click"); }
  if (what==="deal") {
    const done=strikeDeal(p,deal.get,deal.give);
    if (done===true) { deal={get:{},give:{}}; dealNote=lineFor(p,"deal"); } else if (done==="full") dealNote="No room in your pack for that.";
  }
}
