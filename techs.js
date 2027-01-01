// What you can learn, what it costs and what it changes. needs: what you have to know first.
const BRANCHES = ["Zombie research","Survival","Construction","Settlement","Agriculture","Processing","Manufacturing","Electricity","Automation","Signal","Transport","Advanced"];
const TECHS = {
  Analysis:{name:"Infection Analysis",branch:"Zombie research",about:"Build a research workstation and component storage.",cost:{phaseCore:1,scrap:8,papers:2}},
  Interface:{name:"Neural Interface",branch:"Zombie research",about:"Build a modification station. Requires a research workstation.",needs:["Analysis"],cost:{circuit:1,scrap:8,cable:2}},
  Containment:{name:"Infected Containment",branch:"Zombie research",about:"Build containment modules and link nearby walkers or runners.",needs:["Analysis"],cost:{scrap:10,wood:10}},
  Control:{name:"Control Module",branch:"Zombie research",about:"Fit a controller at the modification station. You can lead your first companion.",needs:["Interface","Containment"],cost:{circuit:1,scrap:12,drive:1}},
  Command:{name:"Basic Companion Management",branch:"Zombie research",about:"Lead a second companion. Return home, guard, scout, and sensors.",needs:["Control"],cost:{scrap:12}},
  Augment:{name:"Mechanical Augmentation",branch:"Zombie research",about:"Lead a third companion. Leg braces, frames and cargo racks.",needs:["Control"],cost:{scrap:15,ore:3}},
  Worker:{name:"Worker Specialization",branch:"Zombie research",about:"Companions that gather, farm, repair, carry goods and feed your machines.",needs:["Command","Augment"],cost:{scrap:12,circuit:1,papers:1}},
  Teams:{name:"Team control",branch:"Zombie research",about:"Lead two more companions, and give orders to teams.",needs:["Worker"],cost:{circuit:2,drive:1,cable:4}},
  Cage:{name:"Cage trap",branch:"Zombie research",about:"Build a trap that catches one alive for your lab, day or night.",find:"notes",needs:["Containment"],cost:{scrap:20,ore:6}},
  Ram:{name:"The Ram's power",branch:"Zombie research",about:"A companion with this runs right through a group.",find:"ramcoil",needs:["Control"],cost:{scrap:30,ore:10,circuit:1}},
  Howl:{name:"The Howler's voice",branch:"Zombie research",about:"A companion with this shouts, and every zombie near it stands still for a moment.",find:"voicebox",needs:["Control"],cost:{scrap:30,steel:4,circuit:2}},
  Survival:{ name:"Field training", branch:"Survival", about:"Harvest 30% faster.", cost:{scrap:5} },
  Construction:{ name:"Masonry", branch:"Construction", about:"New stone walls get 100 more health.", cost:{stone:10,scrap:5}, needs:["Survival"] },
  Carpentry:{ name:"Carpentry", branch:"Construction", about:"Storage sheds and watchtowers. You need it to build a bigger cabin.", cost:{plank:15,scrap:15}, needs:["Construction"] },
  Settling:{ name:"Property management", branch:"Settlement", about:"Claim old buildings and open land, and change them any way you like.", cost:{plank:20,rope:2,papers:1}, needs:["Carpentry"] },
  Expansion:{ name:"Property expansion", branch:"Settlement", about:"Build new rooms onto a building, and make its land bigger.", cost:{plank:25,nails:30,papers:1}, needs:["Settling"] },
  Renovation:{ name:"Advanced renovation", branch:"Settlement", about:"Concrete and metal walls, metal and industrial doors, garage doors and reinforced windows.", cost:{block:12,sheet:6,bolts:12,manual:1}, needs:["Settling","Machines"] },
  Portable:{ name:"Portable communications", branch:"Settlement", about:"Build a radio station on your own land. It works like the radio in your cabin.", cost:{cable:4,circuit:1,papers:1}, needs:["Settling"] },
  Relocation:{ name:"Settlement relocation", branch:"Settlement", about:"Make another property your headquarters. The hordes follow you there.", cost:{plank:20,cable:2,papers:2}, needs:["Portable","Control"] },
  Traps:{ name:"Trap making", branch:"Construction", about:"Jaw traps, swinging logs and fire trenches.", cost:{wood:25,scrap:10}, needs:["Survival"] },
  Storeys:{ name:"Advanced construction", branch:"Settlement", about:"Put another floor on top of a building that is yours, with stairs up to it.", cost:{plank:30,nails:40,steel:8,manual:1}, needs:["Expansion","Renovation"] },
  Logistics:{ name:"Settlement logistics", branch:"Settlement", about:"Companions with a carrier harness bring goods from one of your places to another.", cost:{plank:20,rope:4,papers:2}, needs:["Settling","Worker"] },
  Grid:{name:"Settlement power",branch:"Electricity",about:"Solar racks, wood generators and battery banks. Power links automatically within ten metres.",cost:{scrap:18,circuit:1,manual:1},needs:["Machines"]},
  Recycling:{name:"Stone and scrap works",branch:"Manufacturing",about:"A stone crusher and a recycling machine.",cost:{steel:4,bearing:2,manual:1},needs:["Grid"]},
  Fabrication:{name:"Fabrication",branch:"Manufacturing",about:"A component fabricator and an assembly station. What you had to search for, you can make.",cost:{steel:8,circuit:3,manual:2,drive:1},needs:["Lines","Recycling"]},
  Network:{name:"Control network",branch:"Zombie research",about:"Control masts. Each one lets you lead three more companions while it has power.",cost:{circuit:4,drive:2,papers:3},needs:["Teams","Grid"]},
  Lines:{name:"Production lines",branch:"Automation",about:"Conveyors, powered fabrication and machine upgrades.",cost:{steel:2,circuit:1,manual:1,drive:1},needs:["Grid"]},
  Machines:{ name:"First machines", branch:"Processing", about:"A sawmill and a smelter. They work while you're out.", cost:{wood:40,scrap:20,manual:1}, needs:["Construction"] },
  Weapons:{ name:"Weapon making", branch:"Manufacturing", about:"Make a crossbow and a sledgehammer at a workbench, and build an armory.", cost:{wood:20,scrap:15}, needs:["Survival"] },
  Electronics:{ name:"Old electronics", branch:"Electricity", about:"Understand the circuit boards you find in the ruins.", cost:{circuit:2,scrap:15,papers:1}, needs:["Weapons"] },
  Turrets:{ name:"Automatic turrets", branch:"Automation", about:"Build turrets that fire by themselves.", find:"board", cost:{circuit:4,scrap:40,ore:20,papers:2}, needs:["Electronics","Construction"] },
  Agriculture:{ name:"Irrigation", branch:"Agriculture", about:"Crops grow twice as fast. Build rain tanks and assign workers to crops.", cost:{wood:10,scrap:5}, needs:["Survival"] },
  Greenhouses:{ name:"Greenhouses", branch:"Agriculture", about:"Grow a lot of food in a little space.", cost:{plank:10,scrap:10,seed:6,papers:1}, needs:["Agriculture","Machines"] },
};
const BONUS = { harvest:.7, masonry:100, crops:2, sprinkler:1.15, fertilizer:.35, feed:2, hoe:1.25, rain:1.3, water:1.5, study:.75 };

const RIGS={
  link:{name:"Control helmet",need:"Control",cost:{scrap:8,circuit:1,cable:1},about:"It listens to you: follow and hold"},
  drive:{name:"Leg braces",need:"Augment",cost:{tube:2,bearing:1},about:"Faster movement"},
  frame:{name:"Reinforced frame",need:"Augment",cost:{tube:3,bolts:4},about:"Less wear in combat"},
  cargo:{name:"Cargo rack",need:"Augment",cost:{wood:6,bolts:2,rope:1},about:"Carry 100 units"},
  worker:{name:"Worker interface",need:"Worker",cost:{scrap:8},about:"Gathers, farms or repairs, with a component store as its base"},
  sensor:{name:"Sensor module",need:"Command",cost:{circuit:1},about:"Longer guard range"},
  scout:{name:"Scout set",need:"Command",cost:{cell:2,cable:1,tape:1},about:"Goes out alone, fills in the map and tells you what it found"},
  hauler:{name:"Carrier harness",need:"Worker",cost:{rope:1,bolts:4,cloth:2},about:"Brings goods to machines and stores, and takes finished goods back"},
  grip:{name:"Tool arm",need:"Worker",cost:{motor:1,bolts:4,sheet:1},about:"Gathers and farms almost twice as fast"},
  ram:{name:"The Ram's power",need:"Ram",cost:{scrap:15,circuit:2},about:"Runs through a whole group"},
  howl:{name:"The Howler's voice",need:"Howl",cost:{scrap:15,circuit:2},about:"Its shout makes a group stand still"}
};
const CREW={hurry:1.6, lost:38, joins:25, aside:3.4, slots:5,reach:5,pace:4,fast:6,capacity:40,expanded:100,
  workRadius:12,workTime:2,damage:18,service:{scrap:3},scan:.4};
