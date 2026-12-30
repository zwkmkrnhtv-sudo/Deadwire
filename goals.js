// The one thing to do next. It leads a new player through the first days, and then out into the world and back.
// It only looks at the game. Each step: what it says, when it is done, and where it is.
const holds=(...keys)=>keys.some(k=>carried(k)>0);
const built=(...kinds)=>[...game.pieces.values()].some(p=>kinds.includes(p.kind));
const HOME={x:0,z:3,name:"Home"};
const findSpot=key=>({x:FINDS[key].x,z:FINDS[key].z,name:FINDS[key].where});
const placeSpot=key=>({x:PLACES[key].x,z:PLACES[key].z,name:PLACES[key].name,place:key});
const GOALS=[
  ["Take the axe from the table",()=>holds("axe") || game.day>1],
  ["Open the door and go outside",()=>!homeInterior(game.hero.x,game.hero.z)],
  ["Pick strawberries from a bush",()=>holds("berry") || game.day>2],
  ["Chop a tree with your axe",()=>have("wood")>=25 || game.pieces.size>2],
  ["Pick up loose stones",()=>have("stone")>=4 || game.pieces.size>2],
  ["Make a weapon: open Craft",()=>game.slots.some(s=>ITEMS[s?.key]?.kind==="Weapons")],
  ["The radio needs a battery. Try West Garage",()=>found("battery"),()=>findSpot("battery")],
  ["The radio needs copper wire. Try Relay Camp",()=>found("wire"),()=>findSpot("wire")],
  ["Fix the radio in your cabin",()=>game.radio.fixed,()=>HOME],
  ["Listen to the radio",()=>heard("farm"),()=>HOME],
  ["Build 6 palisades or stakes around the house",()=>game.day>hordeEvery()*2 || [...game.pieces.values()].filter(p=>JOINS.has(p.kind)||SETTINGS.pieces[p.kind].trap).length>=6,()=>HOME],
  ["Follow the signal to Hollow Farm",()=>found("hens"),()=>placeSpot("farm")],
  ["Bring the hens home to their coop",()=>Math.hypot(flatX(game.hero.x),game.hero.z)<18,()=>HOME],
  ["Build a campfire and cook a meal",()=>holds("steak","stew","friedegg") || game.day>6,()=>HOME],
  ["Build a workbench",()=>built("bench"),()=>HOME],
  ["Learn something: open Tech",()=>game.learned.size>0],
  ["Get through the first horde",()=>game.day>hordeEvery(),()=>HOME],
  ["A new signal. Listen to the radio",()=>heard("town"),()=>HOME],
  ["Go to Millbrook. Find the amplifier",()=>found("amp"),()=>placeSpot("town")],
  ["Find the police drone's targeting board",()=>found("board"),()=>placeSpot("town")],
  ["Fit the amplifier to the radio",()=>game.radio.amp,()=>HOME],
  ["Someone is calling. Listen to the radio",()=>heard("twelve"),()=>HOME],
  ["Patch up your cabin: open Build",()=>game.houseLevel>0,()=>HOME],
  ["Research turrets",()=>game.learned.has("Turrets")],
  ["Build a turret",()=>built("turret"),()=>HOME],
  ["Build a sawmill. Learn First machines",()=>built("sawmill") || game.houseLevel>1,()=>HOME],
  ["Rebuild your cabin",()=>game.houseLevel>1,()=>HOME],
  ["Make steel in a smelter",()=>have("steel")>0 || game.houseLevel>2,()=>HOME],
  ["Make your cabin bigger",()=>game.houseLevel>2,()=>HOME],
];
function goalNow() {
  if (game.phase==="night" && hordeDay()) return {text:"Defend the cabin",at:HOME,hot:true};
  if (game.phase==="day" && hordeDay() && SETTINGS.daySeconds-game.elapsed<Math.max(50,walkHome()*1.5+30)) return {text:"The horde comes tonight. Be home in time",at:HOME,hot:true};
  if(heard("twelve") && !heard("echo12")) return {text:"The signal repeats. Listen again",at:HOME};
  if(heard("echo12") && !game.decoded) {
    if(found("neural")) return {text:"Decode the plans at your cabin radio",at:HOME};
    if(siteInside(game.hero.x,game.hero.z)?.kind==="relayVault")
      return {text:levelOf(game.hero.x)===0?"Look for stairs to isolation":game.wardenDown?"Search the southeast server room":"Silence the Warden"};
    return {text:"Trace the repeated signal",at:leads().find(l=>l.id==="echo12")};
  }
  const step=GOALS[game.goal];
  return step?{text:step[0],at:step[2]?.()}:{text:""};
}
function updateGoals(dt) {
  game.goalWait=(game.goalWait||0)-dt;
  if (game.goalWait>0) return;
  game.goalWait=.5;
  if (game.goalSkip) {                   // an older save: go past everything that is done already
    if (game.day>2) game.goal=Math.max(game.goal,GOALS.findIndex(step=>/radio needs/.test(step[0])));   // knows the first steps by now
    while (GOALS[game.goal]?.[1]()) game.goal++;
    game.goalSkip=false;
    return;
  }
  if (!GOALS[game.goal]?.[1]()) return;
  game.goal++;
  happened("goal",game.hero.x,game.hero.z);
}
