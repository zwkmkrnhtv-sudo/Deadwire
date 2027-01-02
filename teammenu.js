// The menu of your companions: a list with photos on one side, and the one you pick on the other.
// Those in a containment module come first in the list. What a button does is in labPressed. The world waits while it is open.

let shownMember=null, scrollToMember=false;      // the companion that is open in the menu, and whether a phone has to scroll to it
const HEADINGS=["south","southeast","east","northeast","north","northwest","west","southwest"];
const whereFrom=(c,h=game.hero)=>gap(c,h)<4?"beside you":Math.round(gap(c,h))+" m "+HEADINGS[(Math.round(Math.atan2(c.x-h.x,c.z-h.z)/(Math.PI/4))+8)%8];
const ORDER_WORDS={ Follow:"Follow", Hold:"Wait here", Home:"Return home", Guard:"Guard here", Scout:"Scout", Cancel:"Cancel task" };
const KIND_WORDS={ walker:"Walker", runner:"Runner", brute:"Brute" };
const TASK_WORDS={ Hold:"Waiting", Follow:"Following you", Guard:"On guard", Home:"Going home" };
const taskOf=c=>c.away?.road?roadWords(c):c.away?"Scouting, back in about "+Math.ceil(c.away.left)+" s":c.condition<=0?"Needs service":TASK_WORDS[c.task]||c.task;

function labHTML() {
  const list=subjects(), cells=pods(), free=cells.filter(p=>!p.subject).length, target=linkTarget();
  if (!list.includes(shownMember)) shownMember=list.find(c=>!game.crew.includes(c)) || list[0] || null;
  const button=(action,label,i,ok=true,on=false)=>`<button data-lab="${action}" data-member="${i}" ${on?'class="on"':""} ${ok?"":"disabled"}>${label}</button>`;
  const more=nextLead(), all=["Follow","Hold",...(knows("Command")?["Home","Guard"]:[])];
  const groups=[0,...(knows("Teams")?TEAMS.filter(n=>inTeam(n).length):[])];
  const side=`<h3>Companions · ${crewCount()}/${crewLimit()}${game.crew.some(c=>c.special)?" and Seven":""}</h3>
    <div class="list crewlist">${list.map((c,i)=>{ const photo=portraitOf(c), out=!game.crew.includes(c);
      return `<button class="entry" data-lab="show" data-member="${i}" aria-pressed="${c===shownMember}">${photo?`<img src="${photo}" alt="">`:`<span class="noface">${clean(c.name[0]||"?")}</span>`}<span><b>${clean(c.name)}${c.team?` <i class="team t${c.team}">${c.team}</i>`:""}</b>
      <small>${out?"In containment":clean(c.role)+" · "+clean(taskOf(c))}</small><span class="health"><i style="width:${c.condition}%"></i></span></span></button>`; }).join("")||'<p class="static">Nobody yet. Your first one needs a containment module, a modification station and a control helmet.</p>'}</div>
    ${game.crew.length>1?groups.map(n=>`<h3>${n?"Team "+n:"Everyone"}</h3><div class="row lab">${all.map(key=>button("all:"+key+(n?":"+n:""),ORDER_WORDS[key],0)).join("")}</div>`).join(""):""}
    <h3>Containment · ${cells.length-free}/${cells.length} full</h3>
    <div class="row big">${button("capture",target?"Take the "+target.kind:"Nobody close enough",0,!!target && !!free && knows("Containment"))}</div>
    <p class="facts">${cells.length?`Stand within ${CREW.reach} m of a walker or runner, with a free module.`:"Build a containment module first."}</p>
    <p class="facts">${more?`To lead ${crewLimit()?"more":"one"}, learn ${TECHS[more].name}.`:"You know all there is about leading, for now."}</p>
    <div class="row"><button data-go="Technology">Research</button><button data-go="Map">Map</button></div>`;
  return `<div class="split crewsplit"><div class="side">${side}</div><div class="main">${note?`<p class="static">${clean(note)}</p>`:""}${shownMember?memberHTML(shownMember,list.indexOf(shownMember),button):""}</div></div>`;
}
function memberHTML(c,i,button) {
  const active=game.crew.includes(c), near=active && !c.away && gap(c,game.hero)<=CREW.reach, ready=labReady() && (!active || near), photo=portraitOf(c), has=k=>c.modules.includes(k);
  const orders=["Follow","Hold",...(knows("Command")?["Home","Guard"]:[]),...(has("scout")?["Scout"]:[]),"Cancel"];
  const facts=[["Speed",paceOf(c)+" m/s"],["Carries",loadOf(c)+" of "+limitOf(c)],["Sees",(has("sensor")?16:10)+" m"],["Done",c.xp+(c.xp===1?" job":" jobs")]];
  const spare=Object.entries(RIGS).filter(([k,m])=>!has(k) && (active || k==="link") && (!TECHS[m.need].find || found(TECHS[m.need].find)));
  const why=m=>!knows(m.need)?"Learn "+TECHS[m.need].name:!labReady()?"Go to your modification station":active && !near?"It has to stand beside you":c.modules.length>=CREW.slots?"No free slot":!active && crewFull()?"You can't lead more yet":!affordable(m.cost)?"":"";
  return `<div class="who">${photo?`<img src="${photo}" alt="">`:`<span class="noface">${clean(c.name[0]||"?")}</span>`}<div><b>${clean(c.name)}</b><small>${KIND_WORDS[c.kind]||clean(c.kind)}${active?" · "+clean(c.role)+" · "+(c.away?.road?"on the road":c.away?"out scouting":whereFrom(c)):" · in containment"}</small>
      <small>${clean(active?taskOf(c):"Fit a control helmet, and it will follow you")}</small><span class="health"><i style="width:${c.condition}%"></i></span><small>Condition ${c.condition}%</small></div></div>
    ${c.news?`<p class="static">Last scouting: ${clean(c.news)}</p>`:""}
    ${active?`<h3>Orders</h3><div class="row lab orders">${orders.map(key=>button(key,ORDER_WORDS[key],i,key!=="Cancel" || c.order!=="Hold",c.order===key)).join("")}</div>
    ${knows("Command")?`<div class="row lab">${button("lead","Lead it yourself",i,!whyNotGuide(c))}</div>${whyNotGuide(c)?`<small class="where">${whyNotGuide(c)}</small>`:""}`:""}
    ${knows("Teams")?`<div class="row lab orders">${[0,...TEAMS].map(n=>button("team:"+n,n?"Team "+n:"No team",i,true,(c.team||0)===n)).join("")}</div>`:""}
    ${jobsHTML(c,i,button)}
    <h3>Its load · ${loadOf(c)}/${limitOf(c)}</h3><p class="facts">${loadOf(c)?clean(materials(c.cargo)):"Nothing"}</p>
    <div class="row lab">${button("unload","Take it",i,near && !!loadOf(c))}${["wood","stone","scrap"].map(k=>button("load:"+k,"Give 5 "+k,i,near && carried(k)>=5 && loadOf(c)+5<=limitOf(c))).join("")}</div>
    <h3>Name</h3><div class="row lab"><input aria-label="Companion name" maxlength="18" id="name${i}" value="${clean(c.name)}">${button("rename","Rename",i)}</div>`:""}
    <div class="factrow">${facts.map(([k,v])=>`<span><b>${v}</b><small>${k}</small></span>`).join("")}</div>
    <h3>Modules · ${c.modules.length}/${CREW.slots}</h3>
    <div class="list">${c.modules.map(m=>`<div class="entry fitted"><span><b>${RIGS[m].name}</b><small>${RIGS[m].about}</small></span>${m==="link"?"":button("detach:"+m,"Take off",i,ready)}</div>`).join("")}</div>
    ${ready?"":'<p class="facts">Bring it to your modification station, with a workstation built, to change its modules.</p>'}
    <div class="list">${spare.map(([k,m])=>`<button class="entry" data-member="${i}" data-lab="fit:${k}" ${ready && knows(m.need) && affordable(m.cost) && c.modules.length<CREW.slots && (active || !crewFull())?"":"disabled"}>
      <span><b>${m.name}</b><small>${m.about}</small><small>${needsHTML(m.cost)}</small>${why(m)?`<small class="where">${why(m)}</small>`:""}</span><i>Fit</i></button>`).join("")}</div>
    <div class="row lab">${button("repair","Service · "+materials(CREW.service),i,ready && c.condition<100 && affordable(CREW.service))}</div>`;
}
// Jobs with a place: where to bring things, and for a carrier which building it looks after.
function jobsHTML(c,i,button) {
  const spot=p=>clean(pieceName(p.kind))+" · "+whereFrom(p), pick=(id,label,list,now)=>`<label class="pick"><small>${label}</small><select aria-label="${label}" id="${id}${i}">${list.map(([key,p])=>`<option value="${key}" ${key===now?"selected":""}>${spot(p)}</option>`).join("")}</select></label>`;
  const bins=[...game.pieces].filter(([,p])=>p.kind==="partsBin"), store=c.job?.store || bins[0]?.[0], targets=haulTargets(store).filter(([,p])=>p.slots);
  const plants=c.modules.includes("tender")?tendTargets():[], tend=c.modules.includes("tender")?`<p class="facts">It stands at a machine, runs it half as fast again and mends what wears out.</p>
    <div class="row lab">${plants.length?pick("plant","Its machine",plants,c.order==="Tend"?c.job?.target:undefined)+button("tend","Run it",i,true,c.order==="Tend"):"There is no machine here yet."}</div>`:"";
  if (!c.modules.includes("worker") && !c.modules.includes("hauler")) return tend && "<h3>Work</h3>"+tend;
  if (!bins.length && tend) return "<h3>Work</h3>"+tend+'<p class="static">For other work, build component storage first, so it has a place to bring things.</p>';
  if (!bins.length) return '<h3>Work</h3><p class="static">Build component storage first, so it has a place to bring things.</p>';
  return `<h3>Work</h3><div class="row lab">${pick("box","Its store",bins,store)}</div>
    ${c.modules.includes("worker")?`<p class="facts">It works within ${CREW.workRadius} m of where you stand now. For crops, learn Irrigation and put seeds in the store. Repairs reach ${MEND.reach} m and take their materials from the store.</p>
      <div class="row lab orders">${[["tree","Gather wood"],["rock","Gather stone"],["farm","Tend crops"],["mend","Repair things"]].map(([k,t])=>button(k,t,i,k!=="farm" || knows("Agriculture"),c.job?.resource===k)).join("")}</div>`:""}
    ${c.modules.includes("hauler")?`<p class="facts">It fills a machine from its store and brings back what is finished. With another store, it moves everything there.${allHomes().length>1?" To bring goods to another place, open Your places.":""}</p>
      <div class="row lab">${targets.length?pick("to","Carry to",targets,c.job?.target)+button("haul","Start carrying",i,true,c.order==="Haul"):"There is no machine or other store yet."}</div>`:""}${tend}`;
}
function labPressed(action,i) {
  note="";
  const c=subjects()[i], [op,key,team]=action.split(":");
  if (op==="capture") { if (contain()) shownMember=pods().map(p=>p.subject).filter(Boolean).at(-1); return; }
  if (op==="all") { orderAll(key,+team||0); return; }
  if (!c) return;
  if (op==="show") { shownMember=c; scrollToMember=innerWidth<=620; return; }
  if (op==="lead") { if (!startGuide(c)) closeMenu(); return; }
  if (op==="detach") { if (!detachRig(c,key)) note="Take its load first"; return; }
  if (op==="fit") { if (fitRig(c,key)) shownMember=c; return; }
  if (op==="repair") { if (labReady() && pay(CREW.service)) c.condition=100; return; }
  if (op==="rename") { c.name=el("name"+i).value.trim().slice(0,18)||c.name; return; }
  if (op==="team") { c.team=+key; return; }
  if (op==="load") { if (carried(key)>=5 && loadOf(c)+5<=limitOf(c)) { takeFrom(game.slots,key,5); c.cargo[key]=(c.cargo[key]||0)+5; } return; }
  if (op==="unload") { if (receive(c.cargo)) c.cargo={}; else note="Your backpack is full"; return; }
  if (op==="haul") { if (!issueOrder(c,"Haul",el("to"+i).value,el("box"+i).value)) note="Pick a machine or another store"; return; }
  if (op==="tend") { if (!issueOrder(c,"Tend",el("plant"+i).value)) note="Pick a machine"; return; }
  if (["tree","rock","farm","mend"].includes(op)) { if (!issueOrder(c,"Gather",op,el("box"+i).value)) note="Stand outside, near the trees, rocks or crops"; return; }
  if (!issueOrder(c,op)) note=op==="Scout"?c.condition<=SCOUT.wear?"It is too worn. Service it first":"It can't leave from here":"It can't do that now";
}
