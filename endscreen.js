// The screens around dying: you lie there and come back, or a Hardcore world ends. Also the choice of both
// on the New game screen. What dying does is in death.js.

const WHAT_GOT_YOU={walker:"A walker got you",runner:"A runner got you",big:"A brute got you",guard:"A guard in armor got you",climber:"A climber got you",
  gas:"A gas carrier got you",ram:"The Ram got you",howler:"The Howler got you",lurker:"The Lurker got you",boar:"A boar got you",fall:"You fell from the watchtower"};
const causeText=by=>WHAT_GOT_YOU[by]||"You didn't make it";

// Two rows on the New game screen. In Hardcore there is no second one: nothing comes back with you.
const modeCards=({mode,penalty})=>`<h3>Game mode</h3><div class="cards two">${Object.entries(MODES).map(([key,about])=>`<button data-mode="${key}" aria-pressed="${mode===key}"><b>${key}</b><small>${about}</small></button>`).join("")}</div>
  ${mode==="Hardcore"?"":`<h3>When you die</h3><div class="cards">${Object.entries(PENALTIES).map(([key,{name,about}])=>`<button data-penalty="${key}" aria-pressed="${penalty===key}"><b>${name}</b><small>${about}</small></button>`).join("")}</div>
  <p class="fine">What you built, stored, learned and claimed always stays, and so do your companions.</p>`}`;
const modeText=(one=game)=>isHardcore(one)?"Hardcore · one life":"Normal · "+PENALTIES[one.penalty].name.toLowerCase()+" when you die";

function statsHTML() {
  const s=worldStats(), rows=[[s.days,"Days survived"],[s.hordes,"Major hordes survived"],[s.places,"Places discovered"],[s.friends,"Companions recruited"],[s.down,"Infected put down"],isOver()?[timeText(s.played),"Time played"]:[s.deaths,s.deaths===1?"Death":"Deaths"]];
  return `<div class="stats">${rows.map(([n,name])=>`<span><b>${n}</b><small>${name}</small></span>`).join("")}</div>`;
}
const pileHTML=(title,list,mark)=>list.length?`<h3>${title}</h3><div class="pile ${mark}">${list.map(([key,n])=>`<span title="${clean(itemName(key))}">${itemIcon(key)}${n>1?`<em>${n}</em>`:""}<small>${clean(itemName(key))}</small></span>`).join("")}</div>`:"";

SCREENS.dead=()=>{
  const {by,place,kept,lost}=game.hero.dead;
  return `<h2>You died</h2><p>${causeText(by)}${place?" · "+clean(place):""}. The world goes on: the clock, the horde and everything you built stay as they are.</p>
    ${statsHTML()}<p class="rule"><b>${PENALTIES[game.penalty].name}</b> ${PENALTIES[game.penalty].about}</p>
    ${pileHTML("Lost",lost,"gone")}${pileHTML(lost.length?"Kept":"You keep",kept,"")}
    <div class="choices"><button class="main" data-do="respawn">Respawn<small>At ${game.base?clean(game.homes[game.base]?.name||"your headquarters"):"your cabin"}</small></button><button data-do="quit">Main menu</button></div>`;
};
SCREENS.over=()=>{
  const {by,place}=game.hero.dead||{};
  return `<h2>${clean(game.name||"Your world")} is over</h2><p>${causeText(by)}${place?" · "+clean(place):""}. This was your one life. The world stays under Saves, so you can look back at it.</p>
    ${statsHTML()}<div class="choices"><button class="main" data-do="new">New world</button><button data-do="quit">Main menu</button><button data-do="load">Saves</button></div>`;
};
// Hardcore asks once more before it starts.
SCREENS.sure=()=>`<h2>One life</h2><p>In Hardcore nobody comes back. When you die, <b>${clean(newChoice.name||"Homestead")}</b> is over for good: you can look at it under Saves, but never play on.</p>
  <p>Older saves of that world end with it.</p><div class="choices"><button class="main" data-do="hardcore">Start Hardcore</button><button data-do="rethink">Go back</button></div>`;

Object.assign(DO,{
  respawn() { if (respawn()) { enterGame(); say("Day "+game.day+" · Back on your feet"); writeSave(); } },
  hardcore() { beginNew(newChoice); },
  rethink() { showScreen("new",""); },
});
// Called when a game is loaded too: whoever saved while lying there finds the same screen again.
function showDeath() {
  letGo(); closeMenu();
  showScreen(isOver()?"over":"dead","");
}
