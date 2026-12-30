// The menu for your friends: how they are, what they should do and what they can carry.

const ORDER_TEXT={ follow:"Following", guard:"Guarding", stay:"Waiting" };
function crewHTML() {
  if (!game.friends.length) return `<div class="radio"><p class="static">Nobody listens to you yet. ${found("helmet")?"You have a control helmet. The one in the glass cell at Site Twelve is waiting.":"The army tried it at Site Twelve."}</p></div>`;
  return `<div class="radio crew">${game.friends.map((f,i)=>`<section><div class="who"><b>${f.name}</b><small>${f.special?"From Site Twelve. Stronger than the others.":"Caught in the wild."}${f.down?" Knocked out. Back at the cabin in the morning.":""}</small>
      <div class="health"><i style="width:${percent(f.hp/f.maxHp)}"></i></div></div>
    ${f.down?"":`<div class="row orders">${Object.entries(ORDERS).map(([key,text])=>`<button data-crew="${i}:order:${key}" class="${f.order===key?"on":""}">${text}</button>`).join("")}</div>`}
    ${Object.entries(POWERS).filter(([,p])=>found(p.research.toLowerCase()+"coil")).map(([key,p])=>{ const why=whyNotPower(f,key); return `<div class="entry ${why==="Fitted"?"done":why?"off":""}"><span><b>${p.name}</b><small>${p.about}</small><small>${why==="Fitted"?"":materials(p.cost)}</small></span>${why==="Fitted"?"<i>Fitted</i>":`<button data-crew="${i}:fit:${key}" ${why?"disabled":""}>${why||"Fit"}</button>`}</div>`; }).join("")}</section>`).join("")}
    <p class="static">${game.friends.length} of ${FRIENDS_MOST} friends. ${knows("Control")?"Build a cage trap, bait it with food, then fit a control helmet to the one inside.":"Learn infected control under Tech to catch more."}</p></div>`;
}
function crewPressed(what) {
  const [i,act,key]=what.split(":"), f=game.friends[i];
  if (act==="order") orderFriend(f,key); else fitPower(f,key);
}
// The small sign on the screen. Tap it for the menu.
function drawCrewChip() {
  const list=game.friends, chip=el("crew");
  chip.hidden=!list.length;
  if (list.length) setText("crewText",list.map(f=>`${f.name} · ${f.down?"Knocked out":f.hp<f.maxHp*.35?"Hurt":ORDER_TEXT[f.order]}`).join("\n"));
  const boss=bossNow(), on=!!boss && !["sleep"].includes(boss.does);
  el("boss").hidden=!on;
  if (on) { setText("bossName",SETTINGS.zombies[boss.kind].name+(boss.does==="stunned"?" · Hit it now":"")); setBar("bossBar",boss.hp/boss.maxHp); }
}
const BUNKER_WORDS={
  notes:"The doctor's notes. Infected control is under Tech now", lower:"The lower door is open. Get ready", nohelmet:"It watches you. It needs a control helmet", toomany:"Three friends is the most", locked:"The door is shut. Beat it first",
  power:"The power is on. They heard that", nobait:"Needs food as bait", baited:"Baited. Now wait", friend:"",
};
