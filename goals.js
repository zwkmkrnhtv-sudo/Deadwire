// The one thing to do next. It leads a new player through the first days, and then out into the world and back.
// It only looks at the game. Each step: what it says, when it is done, and where it is.
const holds=(...keys)=>keys.some(k=>carried(k)>0);
const built=(...kinds)=>[...game.pieces.values()].some(p=>kinds.includes(p.kind));
const HOME={x:0,z:3,name:"Home"};
const findSpot=key=>({x:FINDS[key].x,z:FINDS[key].z,name:FINDS[key].where});
const placeSpot=key=>({x:PLACES[key].x,z:PLACES[key].z,name:PLACES[key].name,place:key});
const below=()=>bunkerState("twelve");
// Down there it points at the spot; from outside at the place.
const underSpot=letter=>{ const b=BUNKERS.twelve; if (bunkerNow()!==b) return placeSpot(b.place); const [x,z]=b.spots[letter][0]; return {x,z,name:{k:"Generator",n:"The lab",b:"The lower hall",g:"The glass cell"}[letter]}; };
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
  ["Find Site Twelve, far in the north",()=>!!game.visited["Site Twelve below"],()=>placeSpot("twelve")],
  ["Turn the power on",()=>below().power,()=>underSpot("k")],
  ["Read the notes on the desk in the lab",()=>found("notes"),()=>underSpot("n")],
  ["Something is behind the lower door. Get ready, then open it",()=>below().lower,()=>underSpot("n")],
  ["Beat the Ram. Get it to run into a pillar",()=>below().boss==="dead",()=>underSpot("b")],
  ["Take the helmet and the coil",()=>found("helmet") && found("ramcoil"),()=>underSpot("b")],
  ["Put the helmet on the one in the glass cell",()=>game.friends.length>0,()=>underSpot("g")],
  ["Bring Seven home",()=>game.friends.some(f=>Math.hypot(f.x,f.z)<25),()=>HOME],
  ["Learn infected control: open Tech",()=>game.learned.has("Control")],
  ["Give your friend the Ram's power",()=>game.friends.some(f=>f.power)],
  ["Build a cage trap and catch one more",()=>game.friends.length>1,()=>HOME],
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
