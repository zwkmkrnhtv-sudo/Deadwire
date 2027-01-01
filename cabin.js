// Your cabin. It starts as a wreck and gets better in three steps, and each step gives you something.
//
// The first two looks are one open room, with their own models in architecture.js. From the third on it is a
// building like those in town, with its plan below. The walls stand on the same spots at every step, so
// whatever you built inside or against it stays where it is.

const HOUSE_LEVELS=[
  { name:"Old cabin", hp:500, slots:18, about:"Holes in the roof and boards on the windows." },
  { name:"Patched cabin", hp:850, slots:24, cost:{wood:50,plank:8,nails:20,glass:2}, tools:["mallet"], about:"A new roof, real windows and a clean yard.", gives:"6 more slots in the trunk" },
  { name:"Rebuilt cabin", hp:1400, slots:32, cost:{plank:40,block:24,nails:40,glass:4,lightbulb:2,cable:2}, tools:["mallet","saw"], tech:"Construction", about:"Solid walls on stone, a porch, a real door and lights.", gives:"8 more slots, and light in the yard" },
  { name:"Big cabin", hp:2200, slots:48, cost:{plank:70,block:30,steel:14,nails:60,glass:6,cloth:8,lightbulb:4,cable:4}, tools:["mallet","saw","driver"], tech:"Carpentry", about:"A second floor with a bedroom, a workroom and a balcony.", gives:"16 more slots, and five squares upstairs for your own things" },
];
const houseMost=()=>HOUSE_LEVELS[game.houseLevel||0].hp;
const nextHouse=()=>HOUSE_LEVELS[(game.houseLevel||0)+1];
const houseCost=()=>nextHouse()?scaled(nextHouse().cost,game.rules.buildCost):null;
function whyNotHouse() {                 // why the next step can't be built yet. Empty when it can.
  const next=nextHouse();
  if (!next) return "It can't get better";
  if (!knows(next.tech)) return "Learn "+TECHS[next.tech].name.toLowerCase()+" first";
  if (game.zombies.some(z=>!z.roam && Math.hypot(z.x,z.z+2)<14)) return "Not while they're at the walls";
  return !affordable(houseCost())?"Need more":missingTool(next.tools)?needTool(next.tools):"";
}
function upgradeHouse() {
  const tools=nextHouse()?.tools;
  if (whyNotHouse() || !pay(houseCost())) return false;
  useTools(tools);
  planDone("cabin","cabin");
  const before=houseMost();
  game.houseLevel=(game.houseLevel||0)+1;
  game.houseHp+=houseMost()-before;
  roomyTrunk();
  HOMES.forEach(planHouse);
  if (!fitsHome(game.hero)) Object.assign(game.hero,{x:0,z:-.4});        // the new stairs stand where you stood
  for (const d of game.drops) if (homeInterior(d.x,d.z) && !fitsHome(d)) Object.assign(d,{x:.1,z:-.4});
  happened("build",0,3);
  happened("cabin",0,-2);
  return true;
}
// The trunk grows with the cabin. What is in it stays in its place.
function roomyTrunk() {
  const slots=game.chest.slots, more=HOUSE_LEVELS[game.houseLevel||0].slots-slots.length;
  if (more>0) slots.push(...emptySlots(more));
}

// ---------- The rebuilt cabin is a real building ----------

// The first two have a plan as well, for the walls and floors you put in yourself.
Object.assign(BLUEPRINTS,{
  cabin0:{ look:"cabin0", floors:[{ rooms:["LLL","LLL","LLL","LLL","LLL"], doors:["1,4,S main"], loot:[], stuff:[] }] },
  cabin2:{ look:"cabin2", floors:[{ rooms:["LLL","LLL","LLL","LLL","LLL"], doors:["1,4,S main"], loot:[], stuff:[] }] },
  cabin3:{ look:"cabin3", floors:[
    { rooms:["LLL","LLL","LLL","LLL","LLL"], doors:["1,4,S main"], stairs:"0,4,N", loot:[], stuff:[] },
    { rooms:["BBB","BBB","HWW","HWW","HWW"], doors:["0,2,N","0,2,E"], loot:[],
      stuff:[["doubleBed",1,0,"N"],["nightstand",.2,0,"N"],["wardrobe",2,1,"E"],["dresser",0,.6,"W"],["braidedRug",1,.9,"n"]] } ] },
});
const HOMES=["cabin0","cabin0","cabin2","cabin3"].map(kind=>{
  const plan=readPlan(kind);
  // You step on the stairs from the side, on a small landing by the door.
  for (const step of plan.stairs) {
    step.landing=.2;
    plan.floors[0].edges.delete("0,4,E");
    plan.floors[0].blocks.push(...plan.floors[0].fixedBlocks=[[1,6.75,.05,.85]]);
  }
  const house={name:"Cabin",kind,home:true,plan,ox:-2,oz:-6,x:0,z:-2,wide:3,deep:5,ways:new Map()};
  measure(house);
  return house;
});
const homeNow=()=>HOMES[game?.houseLevel||0];
const homeHouse=()=>game && (game.houseLevel>1 || isChanged(HOMES[0],game.cabin))?homeNow():null;
const nearHome=(x,z)=>Math.abs(x)<9 && Math.abs(z+2)<11;
// Every building with rooms around a spot, your own included.
function housesNear(x,z) {
  if (game && nearHome(x,z)) { const mine=homeHouse(); if (mine) return mine.alone||=[mine]; }
  const list=sitesNear(x,z);             // asked for thousands of times a frame, so the answer is kept with the list
  return list.houses||=list.flatMap(site=>site.house||[]);
}
const homeUpstairs=(x,z)=>levelOf(x)===1 && nearHome(flatX(x),z) && !!siteInside(x,z);
// Squares upstairs where you can put your own things: the workroom, except right behind its door.
const LOFT=[[0,0],[0,1],[1,-1],[1,0],[1,1]];
const loftSpot=(cx,cz)=>game.houseLevel===3 && LOFT.some(([a,b])=>cx===PAGE/2+a && cz===b);
const fitsHome=who=>!homeInterior(who.x,who.z) || !siteWall(who.x,who.z,.45) && !homeFurniture(who.x,who.z,.3) && !(game.houseLevel===3 && who.x< -.6 && who.z> -1.4);
