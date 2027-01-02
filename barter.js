// What things are worth to people who have no money. 1 is about a handful of scrap wood.

const WORTH={
  wood:.4, stone:.3, fiber:.4, scrap:.6, ore:1, plank:1.2, block:1, steel:6, hide:2, circuit:8, brain:24, gears:12, seed:.6, arrow:.4, box:4, patch:3, can:2,
  berry:.5, mushroom:.6, meat:1.5, steak:4, jerky:4.5, stew:8, egg:1, friedegg:3, food:3, ration:6.5, kit:9, bandage:4,
  nails:.4, bolts:.8, sheet:3, tube:2, glass:3, rope:3.5, tape:3, glue:3, lightbulb:3, cell:2.5, cable:2.5, fuse:4, motor:10, bearing:5, oil:5, filter:5, cloth:2, plastic:1.5, cleaner:3, fertilizer:3, feed:2, papers:6, manual:16, drive:14,
  mallet:8, saw:9, driver:7, wrench:9, pliers:8, shovel:9, sewing:10, pot:10, toolbox:36, sprinkler:10, axe:6, pick:7, pry:6, club:6, spear:9, bat:16, blade:18, hammer:34, bow:14, crossbow:40, hoe:10,
  rounds:.9, shells:1.3, longs:1.5, primer:.5, gunparts:6, gunkit:7, nailer:22, pistol:30, revolver:46, coach:34, pump:58, rifle:64, carbine:110,
  dot:20, scope:30, longscope:48, quiet:40, brake:12, choke:12, bigmag:16, quickmag:16, grip:10, bipod:16, gunlamp:14, laser:24,
  water:.5, herb:.8, tea:1.8, soup:5, bar:2.2, antiseptic:5, antibiotic:14, painkiller:5, stim:20,
  coat:26, cloak:22, respirator:20, toolbelt:18, armorvest:60, nightgoggles:42,
  jacket:8, vest:26, helmet:20, guards:16, boots:16, lampcap:16, pack:20, bigpack:45,
};
const worthOf=key=>WORTH[key]??0;        // what isn't in the list, nobody wants

// ---------- What each of them has ----------

// From when on they show it (0 a stranger sees it, 20 and 55 as in STANDING), the thing, and how many at least and at most.
const WARES={
  landing:{ wants:["rope","cloth","nails","oil"], has:[[0,"jerky",3,7],[0,"arrow",14,30],[0,"cell",1,3],[0,"fiber",10,24],[0,"hide",3,7],[20,"filter",1,2],[20,"tape",1,3],[20,"tube",1,3],[20,"spear",1,1],[20,"shells",4,10],[20,"longs",4,10],[20,"cloak",1,1],[55,"scope",1,1],[55,"crossbow",1,1],[55,"pack",1,1]] },
  yard:{ wants:["scrap","sheet","cell","plastic"], has:[[0,"bolts",8,20],[0,"nails",12,30],[0,"glue",1,3],[0,"patch",2,4],[0,"driver",1,1],[20,"cable",2,5],[20,"fuse",1,2],[20,"wrench",1,1],[20,"lightbulb",1,3],[20,"rounds",8,20],[20,"gunkit",1,2],[55,"pistol",1,1],[55,"dot",1,1],[55,"motor",1,2],[55,"gears",1,2],[55,"toolbox",1,1]] },
  fold:{ wants:["fertilizer","shovel","glass","hoe"], has:[[0,"food",5,12],[0,"seed",6,14],[0,"bandage",1,3],[0,"egg",3,6],[0,"stew",1,2],[0,"herb",4,9],[0,"antiseptic",1,3],[20,"antibiotic",1,2],[20,"painkiller",1,3],[20,"kit",1,2],[20,"ration",1,3],[20,"cloth",3,6],[20,"jacket",1,1],[55,"sprinkler",1,1],[55,"bigpack",1,1]] },
  quiet:{ wants:["jerky","lightbulb","cell","food"], has:[[0,"mushroom",6,14],[0,"ore",5,12],[0,"stone",15,30],[20,"hide",4,9],[20,"glass",1,4],[20,"lampcap",1,1],[20,"respirator",1,1],[55,"circuit",1,2],[55,"steel",2,4]] },
};
const TRADE={ days:3, road:.5, buys:.72, wanted:1.1, asks:[1.3,1.18,1.08,1] };
const isTrader=p=>p.role==="trader" && !!WARES[p.group];
const rankOf=group=>STANDING.filter(([from])=>(game.folk.groups[group]?.standing||0)>=from).length-1;
// Fresh goods come every three days, for each of them on another day.
function stallOf(p) {
  const all=game.folk.stalls, round=Math.floor((game.day+p.look%TRADE.days)/TRADE.days);
  if (!all[p.id] || all[p.id].round!==round) {
    const roll=key=>(folkNumber(p.id+key+round+":"+game.world)%1000)/1000, goods={};
    for (const [,key,least,most] of WARES[p.group].has) if (!p.band || roll(key+"?")<TRADE.road) goods[key]=Math.round(least+(most-least)*roll(key));
    all[p.id]={round,goods};
  }
  return all[p.id];
}
const standsFor=(group,key)=>WARES[group].has.find(w=>w[1]===key)?.[0]||0;
// What you may see today, and what comes out only for people they know better.
const waresOf=p=>Object.entries(stallOf(p).goods).filter(([key,n])=>n>0 && standsFor(p.group,key)<=game.folk.groups[p.group].standing).map(([key,n])=>({key,n}));
const hiddenWares=p=>Object.keys(stallOf(p).goods).filter(key=>standsFor(p.group,key)>game.folk.groups[p.group].standing).length;
const askFor=(p,key)=>worthOf(key)*TRADE.asks[rankOf(p.group)];
const paysFor=(p,stack)=>worthOf(stack.key)*(WARES[p.group].wants.includes(stack.key)?TRADE.wanted:TRADE.buys)*(ITEMS[stack.key].life?.25+.75*lifeShare(stack):1)
  +(isGun(stack)?TRADE.buys*(partsOn(stack).reduce((sum,key)=>sum+worthOf(key),0)+(stack.load||0)*worthOf(gunOf(stack).ammo)):0);      // what is on a gun and in it counts too

// ---------- A deal ----------

// get: {thing: how many} from the stall. give: {number of your slot: how many}.
const sumGet=(p,get)=>Object.entries(get).reduce((sum,[key,n])=>sum+n*askFor(p,key),0);
const sumGive=(p,give)=>Object.entries(give).reduce((sum,[i,n])=>sum+(game.slots[i]?n*paysFor(p,game.slots[i]):0),0);
function whyNoDeal(p,get,give) {
  const stall=stallOf(p).goods, wants=Object.entries(get).filter(([,n])=>n>0), gives=Object.entries(give).filter(([,n])=>n>0);
  if (!wants.length) return gives.length?"Pick what you want for it":"Pick what you want";
  if (wants.some(([key,n])=>!(stall[key]>=n) || standsFor(p.group,key)>game.folk.groups[p.group].standing)) return "Not there any more";
  if (gives.some(([i,n])=>!(game.slots[i]?.n>=n) || !worthOf(game.slots[i].key))) return "You don't have that any more";
  if (sumGive(p,give)<sumGet(p,get)-.01) return "Not enough for that";
  return "";
}
function strikeDeal(p,get,give) {
  if (whyNoDeal(p,get,give)) return false;
  const before=copySlots(game.slots), paid=sumGive(p,give), stall=stallOf(p).goods, came=Object.entries(give).map(([i,n])=>[game.slots[i].key,n]);
  for (const [i,n] of Object.entries(give)) if (n>0 && (game.slots[i].n-=n)<=0) game.slots[i]=null;
  if (!receive(get)) { game.slots.splice(0,game.slots.length,...before); return "full"; }
  for (const [key,n] of Object.entries(get)) stall[key]-=n;
  // What you brought lies on the table next, if it is something they deal in.
  for (const [key,n] of came) if (WARES[p.group].has.some(w=>w[1]===key)) stall[key]=Math.min(99,(stall[key]||0)+n);
  earn(p.group,Math.min(6,1+paid/12));
  game.folk.deals++;
  happened("deal",p.x,p.z,p.group);
  return true;
}
const AMMO=new Set(["arrow",...GUNS.map(key=>ITEMS[key].gun.ammo)].filter(key=>key!=="nails"));
// What they would take for it: first what they are short of, then whatever you have most of. Never what is in your hands.
function fairGive(p,get,give={}) {
  const offer={...give}, wants=WARES[p.group].wants;
  let missing=sumGet(p,get)-sumGive(p,offer);
  const keep=new Set(["Gun parts","Weapons","Tools","Clothing","Parts","Research"]);
  const mine=game.slots.map((s,i)=>({s,i})).filter(({s,i})=>s && i>=SETTINGS.belt && worthOf(s.key) && !keep.has(ITEMS[s.key].kind) && !ITEMS[s.key].life && !AMMO.has(s.key) && !(s.key in get))
    .sort((a,b)=>wants.includes(b.s.key)-wants.includes(a.s.key) || b.s.n*worthOf(b.s.key)-a.s.n*worthOf(a.s.key));
  for (const {s,i} of mine) {
    if (missing<=.001) break;
    const n=Math.min(s.n-(offer[i]||0),Math.ceil(missing/paysFor(p,s)-1e-6));
    if (n>0) { offer[i]=(offer[i]||0)+n; missing-=n*paysFor(p,s); }
  }
  return missing<=.001?offer:null;
}
