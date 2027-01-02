// The sign for your companions, the bar of a boss, and what is said under the ground. The menu is in teammenu.js.

const crewLines=()=>innerWidth<=620?3:5;       // an upright phone has less room
function drawCrewChip() {
  const list=game.crew, chip=el("crew");
  chip.hidden=!list.length;
  if (list.length) setText("crewText",list.map(c=>`${c.name} · ${c.away?.road?roadWords(c):c.away?"Scouting":taskOf(c)}`).slice(0,crewLines()).join("\n")+(list.length>crewLines()?`\nand ${list.length-crewLines()} more`:""));
  const leader=bossNow()?null:droverNow(), boss=bossNow()||(leader?.does && gap(leader,game.hero)<45?leader:null), on=!!boss && boss.does!=="sleep";
  const turning=!on && game.callow.left>0;
  el("boss").hidden=!on && !turning;
  if (turning) { setText("bossName","The lock is turning · "+Math.ceil(game.callow.left)+" s · Stay close"); setBar("bossBar",1-game.callow.left/LOCK.hold); }
  if (on) { const hint=boss===leader?droverHint(boss):BOSSES[boss.kind].hint(boss); setText("bossName",SETTINGS.zombies[boss.kind].name+(hint?" · "+hint:"")); setBar("bossBar",boss.hp/boss.maxHp); }
}
const BUNKER_WORDS={
  digneeds:"A new room takes 10 planks, 8 blocks and 6 bolts", digpick:"You need a pickaxe to dig", digtired:"Catch your breath first", dug:"A new room. It is yours to furnish", dugstale:"A new room, but the air is getting stale. Set up a ventilator with power", hatchbroken:"The hatch is broken. Anything can come down here until you repair it",
  breakers3:"The desk is dead. Three breakers have to be on first", breakers2:"Two more breakers, then the lower door opens", breakers1:"One more breaker, then the lower door opens", nocurrent:"No current. Turn the power on first",
  breakerson2:"The breaker holds. Two to go", breakerson1:"The breaker holds. One to go", breakerson0:"All three are on. The floodlights have current", floodhot:"It's too hot. Use another one",
  nightlog:"The night log: it can't bear light. Use the floodlights",
  card:"A key card. One of the doors here needs it", nocard:"Locked. It needs a key card", carddoor:"The card works. The door is open", tape:"The tape: it can't shout through concrete. Cut its loudspeakers",
  notes:"The doctor's notes. The cage trap is under Tech now", lower:"The lower door is open. Get ready", nohelmet:"It watches you. It needs a control helmet", locked:"The door is shut. Beat it first",
  power:"The power is on. They heard that", nobait:"Needs food as bait", baited:"Baited. Now wait", nopod:"It rattles the bars. It needs a free containment module", moved:"It's in your lab now",
};
