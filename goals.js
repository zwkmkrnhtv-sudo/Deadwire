// The next thing to do, one line at a time, for whoever is new here. It only looks at the game.
const holds=(...keys)=>keys.some(k=>carried(k)>0);
const GOALS=[
  ["Take the axe from the table",()=>holds("axe") || game.day>1],
  ["Open the door and go outside",()=>!homeInterior(game.hero.x,game.hero.z)],
  ["Pick strawberries from a bush",()=>holds("berry") || game.day>2],
  ["Chop a tree with your axe",()=>have("wood")>=25 || game.pieces.size>2],
  ["Pick up loose stones",()=>have("stone")>=4 || game.pieces.size>2],
  ["Make a weapon: open Craft",()=>game.slots.some(s=>ITEMS[s?.key]?.kind==="Weapons")],
  ["Build 6 palisades or spikes around the house",()=>[...game.pieces.values()].filter(p=>JOINS.has(p.kind)||SETTINGS.pieces[p.kind].trap).length>=6],
  ["Hunt a rabbit or a deer for meat",()=>holds("meat","steak","stew")],
  ["Build a campfire and grill the meat",()=>holds("steak","stew") || game.day>4],
  ["Build a workbench",()=>[...game.pieces.values()].some(p=>p.kind==="bench")],
  ["Get through the first horde",()=>game.day>hordeEvery()],
  ["Learn something: open Tech",()=>game.learned.size>0],
  ["Make your house stronger: Build, then Upgrade",()=>game.houseLevel>0 || game.day>8],
  ["Search a ruin for circuit boards",()=>have("circuit")>0 || game.learned.has("Electronics")],
  ["Research turrets",()=>game.learned.has("Turrets")],
  ["Build a turret",()=>[...game.pieces.values()].some(p=>p.kind==="turret")],
];
const goalNow=()=>GOALS[game.goal]?.[0]||"";
function updateGoals(dt) {
  game.goalWait=(game.goalWait||0)-dt;
  if (game.goalWait>0) return;
  game.goalWait=.5;
  if (!GOALS[game.goal]?.[1]()) return;
  game.goal++;
  happened("goal",game.hero.x,game.hero.z);
}
