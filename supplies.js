// Everyday supplies and tools: what makes an old building worth searching. Each one is needed for something.
// Where they lie is in loot.js. What they are needed for: the recipes here, `cost` and `tools` in pieces.js, `cost` in techs.js.

KINDS.push("Research");
STACK.Research=20;

// find: how many lie together.
items({
  // For building
  nails:["Nails","Hold planks together.","Parts",{ find:[4,12] }],
  bolts:["Bolts and brackets","For frames and machines that must not shake apart.","Parts",{ find:[2,6] }],
  sheet:["Metal sheet","Thin, light and hard to find in one piece.","Materials",{ find:[1,3] }],
  tube:["Metal tubing","Frames, pipes and handles.","Materials",{ find:[1,4] }],
  glass:["Glass","Whole panes. Rare in a dead town.","Materials",{ find:[1,3] }],
  rope:["Rope","Holds a log, a tower or a pack.","Materials",{ find:[1,2] }],
  tape:["Duct tape","Fixes most things for a while.","Supplies",{ find:[1,2] }],
  glue:["Glue","Holds what nails can't.","Supplies",{ find:[1,2] }],
  // Electric
  lightbulb:["Light bulb","Still in its box.","Parts",{ find:[1,2] }],
  cell:["Batteries","A little power that you can carry.","Parts",{ find:[1,4] }],
  cable:["Cable","Copper inside, plastic outside.","Parts",{ find:[1,4] }],
  fuse:["Fuses and switches","So a short doesn't burn the house down.","Parts",{ find:[1,2] }],
  motor:["Small motor","From a washing machine or a mower.","Parts",{ rare:1 }],
  // Industry
  bearing:["Bearings","Whatever turns needs them.","Parts",{ rare:1, find:[1,3] }],
  oil:["Machine oil","Keeps a machine from seizing up.","Supplies",{ rare:1 }],
  filter:["Filter","Keeps dirt out of water and air.","Parts",{ rare:1 }],
  // From homes
  cloth:["Cloth","Sheets, curtains and shirts.","Materials",{ find:[1,4] }],
  plastic:["Plastic","Tubs, bottles and covers.","Materials",{ find:[1,4] }],
  cleaner:["Cleaning supplies","Soap and spirit. A clean wound heals.","Supplies",{ find:[1,2] }],
  // From farms
  fertilizer:["Fertilizer","Use it on a growing plot. The crop jumps ahead.","Supplies",{ find:[1,3] }],
  feed:["Animal feed","Give it to your hens. They lay twice as much that night.","Supplies",{ find:[1,3] }],
  // First aid
  bandage:["Bandage","Clean cloth. Heals 30.","Medical",{ heal:30, find:[1,2] }],
  // What people knew
  papers:["Research papers","Notes and test results. Some technologies need them.","Research",{ find:[1,2] }],
  manual:["Machine manual","Drawings and part lists. You need one for each step into machines.","Research",{ rare:1 }],
  drive:["Data drive","Somebody's work, saved in time.","Research",{ rare:2 }],
  // Tools. You keep them. life: how many jobs one lasts before it needs a repair kit.
  mallet:["Hammer","For building with nails.","Tools",{ life:140, job:1 }],
  saw:["Hand saw","Three wood make two planks instead of one.","Tools",{ life:140, job:1 }],
  driver:["Screwdriver","For lamps and anything electric.","Tools",{ life:140, job:1 }],
  wrench:["Wrench","For machines, pipes and bolts.","Tools",{ life:140, job:1 }],
  pliers:["Pliers","Cut and bend wire.","Tools",{ life:140, job:1 }],
  shovel:["Shovel","Digs trenches and pits.","Tools",{ life:140, job:1 }],
  sewing:["Sewing kit","Needles and strong thread. For clothes and packs.","Tools",{ life:140, job:1 }],
  pot:["Cooking pot","For a real stew.","Tools",{ job:1 }],
  toolbox:["Toolbox","Hammer, saw, screwdriver, wrench and pliers in one slot. Lasts far longer.","Tools",{ rare:2, life:700, job:1 }],
  sprinkler:["Watering can","Keep it in your pack: crops grow 15% faster.","Tools"],
});
const IN_TOOLBOX=["mallet","saw","driver","wrench","pliers"];

// tools: what you need to have, not what is used up. out: when the recipe makes something with another name.
Object.assign(RECIPES,{
  plank2:{ out:"plank", needs:{wood:3}, tools:["saw"], time:1, makes:2, group:"Building" },
  nails:{ needs:{scrap:3}, tools:["mallet"], time:2, makes:6, at:"bench", group:"Building" },
  bolts:{ needs:{ore:3}, tools:["wrench"], time:2, makes:4, at:"bench", group:"Building" },
  sheet:{ needs:{ore:4,scrap:2}, tools:["mallet"], time:3, at:"bench", group:"Building" },
  tube:{ needs:{sheet:1}, tools:["mallet"], time:2, makes:2, at:"bench", group:"Building" },
  rope:{ needs:{fiber:6}, time:2, group:"Building" },
  cloth:{ needs:{fiber:4}, time:2, group:"Supplies" },
  bandage:{ needs:{cloth:1}, time:1, makes:2, group:"Supplies" },
  kit:{ needs:{bandage:2,cleaner:1}, time:2, group:"Supplies" },
  patch2:{ out:"patch", needs:{tape:1,nails:4}, time:2, makes:3, group:"Supplies" },
  glue:{ needs:{hide:1}, time:3, makes:2, at:"campfire", group:"Supplies" },
  fertilizer:{ needs:{fiber:6,mushroom:3}, time:3, makes:2, group:"Supplies" },
  feed:{ needs:{seed:2,berry:4}, time:2, makes:2, group:"Supplies" },
  cable:{ needs:{scrap:5,plastic:1}, tools:["pliers"], time:2, makes:2, at:"bench", group:"Building" },
  motor:{ needs:{scrap:8,cable:2,bearing:1}, tools:["driver","pliers"], time:5, at:"bench", tech:"Electronics", group:"Building" },
  mallet:{ needs:{wood:3,ore:3}, time:3, group:"Tools" },
  saw:{ needs:{wood:3,sheet:1}, time:3, at:"bench", group:"Tools" },
  driver:{ needs:{wood:2,ore:3}, time:3, at:"bench", group:"Tools" },
  wrench:{ needs:{ore:8}, time:3, at:"bench", group:"Tools" },
  pliers:{ needs:{ore:6}, time:3, at:"bench", group:"Tools" },
  shovel:{ needs:{wood:5,scrap:5}, time:3, group:"Tools" },
  sewing:{ needs:{scrap:2,fiber:4}, time:2, group:"Tools" },
  pot:{ needs:{sheet:2}, tools:["mallet"], time:3, at:"bench", group:"Tools" },
  toolbox:{ needs:{mallet:1,saw:1,driver:1,wrench:1,pliers:1,sheet:2}, time:4, at:"bench", group:"Tools" },
  sprinkler:{ needs:{sheet:1,plastic:2}, tools:["mallet"], time:3, at:"bench", group:"Tools" },
  bat:{ needs:{club:1,nails:10}, tools:["mallet"], time:3, at:"bench", group:"Weapons" },
  blade:{ needs:{wood:3,sheet:2,tape:1}, time:4, at:"bench", group:"Weapons" },
  crossbow:{ needs:{wood:12,ore:6,bolts:4,rope:2,glue:1}, tools:["saw","wrench"], time:6, at:"bench", tech:"Weapons", group:"Weapons" },
  stew:{ needs:{meat:2,mushroom:2,berry:3}, tools:["pot"], time:4, at:"campfire", group:"Food" },
  jacket:{ needs:{cloth:3,hide:2}, time:2, group:"Clothing" },
  vest:{ needs:{cloth:3,sheet:2,ore:3}, tools:["sewing"], time:5, at:"bench", group:"Clothing" },
  helmet:{ needs:{sheet:1,ore:5,cloth:1}, tools:["mallet"], time:4, at:"bench", group:"Clothing" },
  guards:{ needs:{hide:3,ore:4,cloth:1}, tools:["sewing"], time:4, at:"bench", group:"Clothing" },
  boots:{ needs:{hide:3,glue:1}, tools:["sewing"], time:3, at:"bench", group:"Clothing" },
  lampcap:{ needs:{lightbulb:1,cell:2,tape:1}, time:3, at:"bench", group:"Clothing" },
  pack:{ needs:{cloth:4,hide:2,rope:1}, tools:["sewing"], time:4, at:"bench", group:"Clothing" },
  bigpack:{ needs:{pack:1,hide:6,cloth:6,rope:2}, tools:["sewing"], time:6, at:"bench", group:"Clothing" },
});
const madeBy=key=>RECIPES[key]?.out||key;

// ---------- Tools that you need for a job ----------

// The least worn one you carry or that lies in storage close by. The toolbox stands in for what is in it.
function toolFor(key) {
  let best=null;
  for (const box of [game,...linked()]) for (const s of box.slots)
    if (s && (s.key===key || s.key==="toolbox" && IN_TOOLBOX.includes(key)) && s.life!==0 && (!best || s.key===key && best.key!==key || s.key===best.key && s.life>best.life)) best=s;
  return best;
}
const missingTool=tools=>(tools||[]).find(key=>!toolFor(key))||"";
const needTool=tools=>"Needs a "+ITEMS[missingTool(tools)].name.toLowerCase();
const useTools=tools=>{ for (const key of tools||[]) wearDown(toolFor(key),hasRoom("workshop")?.5:1); };

// ---------- What a thing is good for, and where it lies ----------

const goodFor={};
function usesOf(key) {
  if (goodFor[key]) return goodFor[key];
  const list=[], add=(name,tech)=>{ if (!list.some(u=>u.name===name)) list.push({name,tech}); };
  for (const [k,r] of Object.entries(RECIPES)) if (key in r.needs || r.tools?.includes(key) || key==="toolbox" && r.tools?.some(t=>IN_TOOLBOX.includes(t))) add(ITEMS[madeBy(k)].name,r.tech);
  for (const s of Object.values(SETTINGS.pieces)) if (s.cat && (key in s.cost || s.tools?.includes(key) || key==="toolbox" && s.tools?.some(t=>IN_TOOLBOX.includes(t)))) add(s.name,s.tech);
  for (const s of Object.values(SETTINGS.pieces)) for (const m of s.makes||[]) if (key in m.needs) add(s.name,s.tech);
  for (const level of HOUSE_LEVELS) if (level.cost && (key in level.cost || level.tools?.includes(key))) add(level.name,level.tech);
  for (const t of Object.values(TECHS)) if (key in t.cost) add(t.name+" (technology)",t.branch==="Zombie research" && !t.needs?"Zombie":t.needs?.at(-1));
  for (const r of Object.values(RIGS)) if (key in (r.cost||{})) add(r.name,r.need);
  for (const k of GUNS) if (ITEMS[k].gun.ammo===key || ITEMS[k].fix===key || fitsOn({key:k},key)) add(ITEMS[k].name);
  if (forCars(key)) add("Cars","Motors");
  if (key in POWER.upgrade) add("Faster machines","Lines");
  return goodFor[key]=list;
}
