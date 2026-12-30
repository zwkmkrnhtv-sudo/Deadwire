// What you can learn, what it costs and what it changes. needs: what you have to know first.
const BRANCHES = ["Survival","Construction","Agriculture","Processing","Manufacturing","Electricity","Automation","Signal","Transport","Advanced"];
const TECHS = {
  Survival:{ name:"Field training", branch:"Survival", about:"Harvest 30% faster.", cost:{scrap:5} },
  Construction:{ name:"Masonry", branch:"Construction", about:"New stone walls get 100 more health.", cost:{stone:10,scrap:5}, needs:["Survival"] },
  Traps:{ name:"Trap making", branch:"Construction", about:"Jaw traps, swinging logs and fire trenches.", cost:{wood:25,scrap:10}, needs:["Survival"] },
  Weapons:{ name:"Weapon making", branch:"Manufacturing", about:"Make a crossbow and a sledgehammer at a workbench.", cost:{wood:20,scrap:15}, needs:["Survival"] },
  Electronics:{ name:"Old electronics", branch:"Electricity", about:"Understand the circuit boards you find in the ruins.", cost:{circuit:2,scrap:25}, needs:["Weapons"] },
  Turrets:{ name:"Automatic turrets", branch:"Automation", about:"Build turrets that fire by themselves.", find:"board", cost:{circuit:4,scrap:50,ore:20}, needs:["Electronics","Construction"] },
  Agriculture:{ name:"Irrigation", branch:"Agriculture", about:"Crops grow twice as fast.", cost:{wood:10,scrap:5}, needs:["Survival"] },
};
const BONUS = { harvest:.7, masonry:100, crops:2, hoe:1.25, rain:1.3 };
