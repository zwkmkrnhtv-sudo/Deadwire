// What you can learn, what it costs and what it changes. needs: what you have to know first.
const BRANCHES = ["Zombie research","Survival","Construction","Agriculture","Processing","Manufacturing","Electricity","Automation","Signal","Transport","Advanced"];
const TECHS = {
  Analysis:{name:"Infection Analysis",branch:"Zombie research",about:"Build a research workstation and component storage.",cost:{phaseCore:1,scrap:8,papers:2}},
  Interface:{name:"Neural Interface",branch:"Zombie research",about:"Build a modification station. Requires a research workstation.",needs:["Analysis"],cost:{circuit:1,scrap:8,cable:2}},
  Containment:{name:"Infected Containment",branch:"Zombie research",about:"Build containment modules and link nearby walkers or runners.",needs:["Analysis"],cost:{scrap:10,wood:10}},
  Control:{name:"Control Module",branch:"Zombie research",about:"Install a neural controller at the modification station.",needs:["Interface","Containment"],cost:{circuit:1,scrap:12,drive:1}},
  Command:{name:"Basic Companion Management",branch:"Zombie research",about:"Return home, guard an area and fit sensors.",needs:["Control"],cost:{scrap:12}},
  Augment:{name:"Mechanical Augmentation",branch:"Zombie research",about:"Unlock mobility, reinforcement and cargo racks.",needs:["Control"],cost:{scrap:15,ore:3}},
  Worker:{name:"Worker Specialization",branch:"Zombie research",about:"Fit a worker interface to gather wood or stone.",needs:["Command","Augment"],cost:{scrap:15,circuit:1}},
  Cage:{name:"Cage trap",branch:"Zombie research",about:"Build a trap that catches one alive for your lab, day or night.",find:"notes",needs:["Containment"],cost:{scrap:20,ore:6}},
  Ram:{name:"The Ram's power",branch:"Zombie research",about:"A companion with this runs right through a group.",find:"ramcoil",needs:["Control"],cost:{scrap:30,ore:10,circuit:1}},
  Howl:{name:"The Howler's voice",branch:"Zombie research",about:"A companion with this shouts, and every zombie near it stands still for a moment.",find:"voicebox",needs:["Control"],cost:{scrap:30,steel:4,circuit:2}},
  Survival:{ name:"Field training", branch:"Survival", about:"Harvest 30% faster.", cost:{scrap:5} },
  Construction:{ name:"Masonry", branch:"Construction", about:"New stone walls get 100 more health.", cost:{stone:10,scrap:5}, needs:["Survival"] },
  Carpentry:{ name:"Carpentry", branch:"Construction", about:"Storage sheds and watchtowers. You need it to build a bigger cabin.", cost:{plank:15,scrap:15}, needs:["Construction"] },
  Traps:{ name:"Trap making", branch:"Construction", about:"Jaw traps, swinging logs and fire trenches.", cost:{wood:25,scrap:10}, needs:["Survival"] },
  Grid:{name:"Settlement power",branch:"Electricity",about:"Solar racks, wood generators and battery banks. Power links automatically within ten metres.",cost:{scrap:18,circuit:1,manual:1},needs:["Machines"]},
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
  link:{name:"Neural control",need:"Control",cost:{scrap:8,circuit:1},about:"Activate Follow and Hold"},
  drive:{name:"Mobility enhancement",need:"Augment",cost:{scrap:8},about:"Faster movement"},
  frame:{name:"Reinforced frame",need:"Augment",cost:{ore:5},about:"Less wear in combat"},
  cargo:{name:"Cargo attachment",need:"Augment",cost:{wood:8,scrap:4},about:"Carry 100 units"},
  worker:{name:"Worker interface",need:"Worker",cost:{scrap:8},about:"Gather and return to a component store"},
  sensor:{name:"Sensor module",need:"Command",cost:{circuit:1},about:"Longer guard range"},
  ram:{name:"The Ram's power",need:"Ram",cost:{scrap:15,circuit:2},about:"Runs through a whole group"},
  howl:{name:"The Howler's voice",need:"Howl",cost:{scrap:15,circuit:2},about:"Its shout makes a group stand still"}
};
const CREW={limit:3,slots:5,reach:5,pace:4,fast:6,capacity:40,expanded:100,
  workRadius:12,workTime:2,damage:18,service:{scrap:3},scan:.4};
