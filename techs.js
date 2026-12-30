// What you can learn, what it costs and what it changes. needs: what you have to know first.
const BRANCHES = ["Survival","Construction","Agriculture","Processing","Manufacturing","Electricity","Automation","Signal","Transport","Advanced"];
const TECHS = {
  Survival:{ name:"Field training", branch:"Survival", about:"Harvest 30% faster.", cost:{scrap:5} },
  Construction:{ name:"Masonry", branch:"Construction", about:"New stone walls get 100 more health.", cost:{stone:10,scrap:5}, needs:["Survival"] },
  Agriculture:{ name:"Irrigation", branch:"Agriculture", about:"Crops grow twice as fast.", cost:{wood:10,scrap:5}, needs:["Survival"] },
};
const BONUS = { harvest:.7, masonry:100, crops:2, hoe:1.25 };
