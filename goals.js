// The one thing to do next. It leads a new player through the first days, and then out into the world and back.
// It only looks at the game. Each step: what it says, when it is done, and where it is.
const holds=(...keys)=>keys.some(k=>carried(k)>0);
const built=(...kinds)=>[...game.pieces.values()].some(p=>kinds.includes(p.kind));
const findSpot=key=>({x:FINDS[key].x,z:FINDS[key].z,name:FINDS[key].where});
const placeSpot=key=>({x:PLACES[key].x,z:PLACES[key].z,name:PLACES[key].name,place:key});
const below=(key="nine")=>bunkerState(key);
// Down there it points at the spot; from outside at the place.
const underSpot=(letter,key="nine")=>{ const b=BUNKERS[key]; if (bunkerNow()!==b) return placeSpot(b.place); const [x,z]=b.spots[letter][0]; return {x,z,name:{k:"Generator",n:"The lab",b:"The lower hall",g:"The glass cell",c:"The key card"}[letter]}; };
function breakerSpot() {                 // the closest one that is still off
  const b=BUNKERS.thirty, s=bunkerState("thirty"), h=game.hero;
  if (bunkerNow()!==b) return placeSpot("thirty");
  const at=b.spots.x.filter(([,,i,j])=>!s.on?.includes(i+","+j)).sort((p,q)=>Math.hypot(p[0]-h.x,p[1]-h.z)-Math.hypot(q[0]-h.x,q[1]-h.z))[0];
  return at && {x:at[0],z:at[1],name:"A breaker"};
}
const GOALS=[
  ["Take the axe from the table",()=>holds("axe") || game.day>1],
  ["Open the door and go outside",()=>!homeInterior(game.hero.x,game.hero.z)],
  ["Pick berries from a bush",()=>holds("berry") || game.day>2],
  ["Chop a tree with your axe",()=>have("wood")>=25 || game.pieces.size>2],
  ["Pick up loose stones",()=>have("stone")>=4 || game.pieces.size>2],
  ["Make a weapon: open Craft",()=>game.slots.some(s=>ITEMS[s?.key]?.kind==="Weapons")],
  ["Search old buildings. Cupboards, desks and crates hold useful things",()=>(game.searched||0)>=3 || game.day>3],
  ["The radio needs a battery. Try West Garage",()=>found("battery"),()=>findSpot("battery")],
  ["The radio needs copper wire. Try Relay Camp",()=>found("wire"),()=>findSpot("wire")],
  ["Fix the radio in your cabin",()=>game.radio.fixed,()=>CABIN],
  ["Listen to the radio",()=>heard("farm"),()=>HOME],
  ["Build a workbench",()=>built("bench"),()=>HOME],
  ["Build 6 palisades or stakes around the house",()=>game.day>hordeEvery()*2 || [...game.pieces.values()].filter(p=>JOINS.has(p.kind)||SETTINGS.pieces[p.kind].trap).length>=6,()=>HOME],
  ["Follow the signal to Hollow Farm",()=>found("hens") || game.day>hordeEvery(),()=>placeSpot("farm")],
  ["Bring the hens home to their coop",()=>Math.hypot(flatX(game.hero.x),game.hero.z)<18 || game.day>hordeEvery(),()=>CABIN],
  ["Get a hammer, nails and glass, and patch up your cabin",()=>game.houseLevel>0 || game.day>hordeEvery(),()=>CABIN],
  ["Learn something: open Tech",()=>game.learned.size>0],
  ["Get through the first horde",()=>game.day>hordeEvery(),()=>HOME],
  ["Something new on the radio. Listen",()=>heard("echo12") || game.decoded,()=>HOME],
  ["Find out how they made them listen",()=>game.decoded],
  ["Learn Infection Analysis: open Tech",()=>game.learned.has("Analysis")],
  ["Build the workstation, a containment module and the modification station",()=>anyBuilt("scopeDesk") && anyBuilt("cell12") && anyBuilt("rigBench"),()=>HOME],
  ["Make your first companion at the modification station",()=>game.crew.length>0,()=>HOME],
  ["Patch up your cabin: open Build",()=>game.houseLevel>0,()=>CABIN],
  ["Build a campfire and cook a meal",()=>holds("steak","stew","friedegg") || game.day>6,()=>HOME],
  ["Learn Basic Companion Management. Then lead a second one",()=>game.crew.filter(c=>!c.special).length>1,()=>HOME],
  ["A new signal. Listen to the radio",()=>heard("town"),()=>HOME],
  ["Go to Millbrook. Find the amplifier",()=>found("amp"),()=>placeSpot("town")],
  ["Find the police drone's targeting board",()=>found("board"),()=>placeSpot("town")],
  ["Fit the amplifier to the radio",()=>game.radio.amp,()=>HOME],
  ["A new signal. Listen to the radio",()=>heard("nine"),()=>HOME],
  ["Find Site Nine, far in the north",()=>!!game.visited["Site Nine below"],()=>placeSpot("nine")],
  ["Turn the power on",()=>below().power,()=>underSpot("k")],
  ["Read the notes on the desk in the lab",()=>found("notes"),()=>underSpot("n")],
  ["Something is behind the lower door. Get ready, then open it",()=>below().lower,()=>underSpot("n")],
  ["Beat the Ram. Get it to run into a pillar",()=>below().boss==="dead",()=>underSpot("b")],
  ["Take the helmet and the coil",()=>found("helmet") && found("ramcoil"),()=>underSpot("b")],
  ["Put the helmet on the one in the glass cell",()=>below().cell==="open",()=>underSpot("g")],
  ["Bring Seven home",()=>game.crew.some(c=>c.special && Math.min(Math.hypot(c.x,c.z),fromBase(c.x,c.z))<25),()=>HOME],
  ["Give a companion the Ram's power",()=>game.crew.some(c=>c.modules.includes("ram")),()=>HOME],
  ["Learn the cage trap, bait it and catch one",()=>game.trapped>0,()=>HOME],
  ["Research turrets",()=>game.learned.has("Turrets")],
  ["Build a turret",()=>built("turret"),()=>HOME],
  ["Build a sawmill. Learn First machines",()=>built("sawmill") || game.houseLevel>1,()=>HOME],
  ["Rebuild your cabin",()=>game.houseLevel>1,()=>CABIN],
  ["Make steel in a smelter",()=>have("steel")>0 || game.houseLevel>2,()=>HOME],
  ["Make your cabin bigger",()=>game.houseLevel>2,()=>CABIN],
  ["A new signal. Listen to the radio",()=>heard("four"),()=>HOME],
  ["Find Site Four, far in the southeast",()=>!!game.visited["Site Four below"],()=>placeSpot("four")],
  ["Find the key card",()=>!!below("four").card,()=>underSpot("c","four")],
  ["Open the generator room and turn the power on",()=>below("four").power,()=>underSpot("k","four")],
  ["Listen to the tape on the desk, then open the lower door",()=>below("four").lower,()=>underSpot("n","four")],
  ["Beat the Howler. Cut the loudspeakers, hide behind pillars",()=>below("four").boss==="dead",()=>underSpot("b","four")],
  ["Take its voice",()=>found("voicebox"),()=>underSpot("b","four")],
  ["Give a companion the Howler's voice",()=>game.crew.some(c=>c.modules.includes("howl")),()=>HOME],
  ["Learn Property management. Then claim a building you like, or mark land of your own",()=>!!game.visitedBases || Object.keys(game.homes).length>0 || [...game.pieces.values()].some(p=>p.kind==="radioPost")],
  ["Build a radio station there and move your headquarters",()=>!!game.visitedBases],
  ["A new signal. Listen to the radio",()=>heard("thirty"),()=>HOME],
  ["Find Site Thirty, under the observatory far in the south. Take a lamp",()=>!!game.visited["Site Thirty below"],()=>placeSpot("thirty")],
  ["Find the key card",()=>!!below("thirty").card,()=>underSpot("c","thirty")],
  ["Turn the power on",()=>below("thirty").power,()=>underSpot("k","thirty")],
  ["Switch on the three breakers. One is by the stairs, two are in the laboratory",()=>!breakersLeft(BUNKERS.thirty),()=>breakerSpot()],
  ["Read the night log on the desk, then open the lower door",()=>below("thirty").lower,()=>underSpot("n","thirty")],
  ["Beat the Lurker. Turn on a floodlight and let it come to you",()=>below("thirty").boss==="dead",()=>underSpot("b","thirty")],
  ["Take its lenses",()=>found("lenses"),()=>underSpot("b","thirty")],
  ["Give a companion the Lurker's lenses",()=>game.crew.some(c=>c.modules.includes("night")),()=>HOME],
];
function goalNow() {
  if (game.phase==="night" && hordeDay()) return {text:"Defend the "+baseName(),at:HOME,hot:true};
  if (game.phase==="day" && hordeDay() && dayLong()-game.elapsed<Math.max(50,walkHome()*1.5+30)) return {text:"The horde comes tonight. Be home in time",at:HOME,hot:true};
  if(heard("echo12") && !game.decoded) {
    if(found("neural")) return {text:"Decode the plans at your radio",at:HOME};
    if(siteInside(game.hero.x,game.hero.z)?.kind==="relayVault")
      return {text:levelOf(game.hero.x)===0?"Look for stairs to isolation":game.wardenDown?"Search the southeast server room":"Silence the Warden"};
    return {text:"Follow the signal to the southwest",at:leads().find(l=>l.id==="echo12")};
  }
  const step=GOALS[game.goal];
  return step?{text:step[0],at:step[2]?.()}:{text:""};
}
function updateGoals(dt) {
  game.goalWait=(game.goalWait||0)-dt;
  if (game.goalWait>0) return;
  game.goalWait=.5;
  if (game.goalSkip) {                   // an older save: go past everything that is done already
    if (game.day>2) game.goal=Math.max(game.goal,GOALS.findIndex(step=>/needs a battery/.test(step[0])));   // knows the first steps by now
    while (GOALS[game.goal]?.[1]()) game.goal++;
    game.goalSkip=false;
    return;
  }
  if (!GOALS[game.goal]?.[1]()) return;
  game.goal++;
  happened("goal",game.hero.x,game.hero.z);
}
