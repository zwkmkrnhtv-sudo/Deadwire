// The sign for your companions, the bar of a boss, and what is said under the ground. The menu is labHTML in menus.js.

function drawCrewChip() {
  const list=game.crew, chip=el("crew");
  chip.hidden=!list.length;
  if (list.length) setText("crewText",list.map(c=>`${c.name} · ${c.condition>0?c.task:"Needs service"}`).join("\n"));
  const boss=bossNow(), on=!!boss && boss.does!=="sleep";
  el("boss").hidden=!on;
  if (on) { setText("bossName",SETTINGS.zombies[boss.kind].name+(boss.does==="stunned"?" · Hit it now":"")); setBar("bossBar",boss.hp/boss.maxHp); }
}
const BUNKER_WORDS={
  notes:"The doctor's notes. The cage trap is under Tech now", lower:"The lower door is open. Get ready", nohelmet:"It watches you. It needs a control helmet", locked:"The door is shut. Beat it first",
  power:"The power is on. They heard that", nobait:"Needs food as bait", baited:"Baited. Now wait", nopod:"It rattles the bars. It needs a free containment module", moved:"It's in your lab now",
};
