// What you can learn, what it costs and what it changes. needs: what you have to know first.
const BRANCHES = ["Survival","Construction","Agriculture","Processing","Manufacturing","Electricity","Automation","Signal","Transport","Advanced"];
const TECHS = {
  Survival:{ name:"Field training", branch:"Survival", about:"Harvest 30% faster.", cost:{scrap:5} },
  Construction:{ name:"Masonry", branch:"Construction", about:"New stone walls get 100 more health.", cost:{stone:10,scrap:5}, needs:["Survival"] },
  Carpentry:{ name:"Carpentry", branch:"Construction", about:"Storage sheds and watchtowers. You need it to build a bigger cabin.", cost:{plank:15,scrap:15}, needs:["Construction"] },
  Traps:{ name:"Trap making", branch:"Construction", about:"Jaw traps, swinging logs and fire trenches.", cost:{wood:25,scrap:10}, needs:["Survival"] },
  Machines:{ name:"First machines", branch:"Processing", about:"A sawmill and a smelter. They work while you're out.", cost:{wood:40,stone:20,scrap:20}, needs:["Construction"] },
  Weapons:{ name:"Weapon making", branch:"Manufacturing", about:"Make a crossbow and a sledgehammer at a workbench, and build an armory.", cost:{wood:20,scrap:15}, needs:["Survival"] },
  Electronics:{ name:"Old electronics", branch:"Electricity", about:"Understand the circuit boards you find in the ruins.", cost:{circuit:2,scrap:25}, needs:["Weapons"] },
  Turrets:{ name:"Automatic turrets", branch:"Automation", about:"Build turrets that fire by themselves.", find:"board", cost:{circuit:4,scrap:50,ore:20}, needs:["Electronics","Construction"] },
  Control:{ name:"Infected control", branch:"Signal", about:"Make control helmets and cage traps, for up to three friends.", find:"notes", cost:{scrap:30,circuit:3}, needs:["Survival"] },
  Ram:{ name:"The Ram's power", branch:"Signal", about:"Fit it to a friend: it runs through a whole group.", find:"ramcoil", cost:{scrap:40,ore:15,circuit:2}, needs:["Control"] },
  Agriculture:{ name:"Irrigation", branch:"Agriculture", about:"Crops grow twice as fast. Build rain tanks.", cost:{wood:10,scrap:5}, needs:["Survival"] },
  Greenhouses:{ name:"Greenhouses", branch:"Agriculture", about:"Grow a lot of food in a little space.", cost:{plank:10,scrap:20,seed:6}, needs:["Agriculture","Machines"] },
};
const BONUS = { harvest:.7, masonry:100, crops:2, hoe:1.25, rain:1.3, water:1.5, study:.75 };
