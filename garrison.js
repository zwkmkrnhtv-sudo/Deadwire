// Fort Callow: the last garrison in the east, behind a wall of concrete in the Broadwood. Only what stands where.
// What happens there, the lock on the armory and the supply flights, is in lockdown.js.

Object.assign(FURNITURE,{ gunRack:[.95,.28], ammoCrates:[.8,.5], briefMap:[1.0,.1], vaultPanel:[.34,.16], flightDesk:[1.0,.4] });
Object.assign(BLUEPRINTS,{
  command:{ look:"command", floors:[
    { rooms:["LLLSSMMM","LLLSSMMM","HHHHHHHH","CCCRRRDD","CCCRRRDD"], stairs:"5,2,W", tiles:"HRC",
      doors:["4,4,S main","3,3,N way","6,3,N","5,3,E","6,2,N","1,2,N","3,1,S","0,3,N"],
      loot:[["cache",3,0,"W"],["desk",0,0,"N"],["medbox",0,3,"W"],["footlocker",7,4,"E"],["desk",7,0,"E"],["crate",4,0,"N"]],
      stuff:[["briefMap",1,0,"N"],["mapTable",1.5,1,"n"],["servers",6,0,"N"],["hospitalBed",1,4,"S"],["reception",4,3.2,"n"],["chairs",3,4,"W"],["lockers",6,4,"S"]] },
    { rooms:["OOOAABBB","OOOAABBB","HHHHHHHH","PPPPQQQQ","PPPPQQQQ"], tiles:"H",
      doors:["1,2,N","3,2,N","4,1,E","2,3,N","3,3,E","6,2,N"],
      loot:[["safe",0,0,"W"],["desk",2,0,"N"],["cache",7,1,"E"],["footlocker",7,4,"E"],["wardrobe",0,4,"W"],["footlocker",0,3,"W"]],
      stuff:[["bookcase",1,0,"N"],["flightDesk",6,0,"N"],["radios",5,0,"N"],["servers",7,0,"E"],["bunk",1,4,"S"],["bunk",2,4,"S"],["bed",5,4,"S"],["cabinet",4,4,"S"]] } ] },
  // One way in. Behind the guard room is a door that no shoulder opens.
  armory:{ look:"armory", floors:[
    { rooms:["VVVVBB","VVVVBB","VVVVBB","GGGGGG","GGGGGG"], doors:["1,4,S main","2,3,N","3,1,E"], tiles:"VBG",
      loot:[["crate",0,0,"N"],["footlocker",3,0,"N"],["cache",0,2,"W"],["safe",5,0,"E"],["crate",4,2,"S"],["desk",0,3,"W"],["footlocker",5,4,"E"]],
      stuff:[["gunRack",1,0,"N"],["gunRack",2,0,"N"],["gunRack",0,1,"W"],["workbench",1,2,"S"],["ammoCrates",4,0,"N"],["ammoCrates",5,2,"S"],["vaultPanel",3,3,"N"],["crates",5,1,"E"],["lockers",5,3,"N"],["chairs",3,4,"S"],["cabinet",4,3,"N"]] } ] },
  barracks:{ look:"barracks", floors:[
    { rooms:["BBBBBBTT","BBBBBBTT","BBBBBBLL","BBBBBBLL"], doors:["2,3,S main","7,3,S main","6,1,W","6,2,W"], tiles:"T",
      loot:[["footlocker",0,3,"S"],["footlocker",4,3,"S"],["wardrobe",5,0,"N"],["medbox",7,0,"E"],["footlocker",6,3,"S"],["footlocker",3,0,"N"]],
      stuff:[["bunk",0,0,"W"],["bunk",0,1,"W"],["bunk",0,2,"W"],["bunk",1,0,"N"],["bunk",2,0,"N"],["bunk",4,0,"N"],["tableSet",3,1.8,"n"],["bath",6,0,"N"],["toilet",7,1,"E"],["lockers",7,2,"E"]] } ] },
});
BLUEPRINTS.messhall=likeIt("diner","messhall"); MADE_FROM.messhall="diner";
BLUEPRINTS.motorpool=likeIt("warehouse","motorpool"); MADE_FROM.motorpool="warehouse";

PLACES.callow=AREA("Fort Callow",700,340,69,53,5,{walker:10,runner:7,guard:13,big:2},{indoors:.5,ground:"base",walled:true});
{
  const t=new Settlement("callow"), p=PLACES.callow, wall=(x0,z0,x1,z1,gaps=[])=>{
    const flat=z0===z1, long=flat?x1-x0:z1-z0, n=Math.round(long/4);
    for (let i=0;i<n;i++) { const v=(flat?x0:z0)+i*4+2, x=flat?v:x0, z=flat?z0:v; if (!gaps.some(([a,b])=>v>a && v<b)) t.put(i%5===3?"blastWallB":"blastWall",x,z,(flat?z0<340?0:3.142:x0<700?1.571:-1.571)); }
    let from=flat?x0:z0; for (const [a,b] of [...gaps,[flat?x1:z1,0]]) { const m=(from+a)/2, h=(a-from)/2; if (h>0) p.blocks.push(flat?[m,z0,h,.42]:[x0,m,.42,h]); from=b; }
  };
  t.street("Gate Road",700,326,700,392).street("Parade Way",648,326,752,326).pave();
  wall(636,292,764,292,[[648,660]]); wall(636,388,764,388,[[692,708]]); wall(636,292,636,388); wall(764,292,764,388);
  t.house("Callow Command","command",676,312.6); t.house("Callow Armory","armory",722,312.6);
  t.house("Barracks One",northOf("barracks"),664,338.4); t.house("Barracks Two",northOf("barracks"),664,364);
  t.house("Callow Mess",northOf("messhall"),732,339.8); t.house("Motor Pool",northOf("motorpool"),738,367);
  // Somebody left through the north wall, with a truck.
  t.put("wallDown",651.5,291,.3).put("wallDown",657.4,294.4,2.6).put("armyTruck",654,300.5,.22,1.4,3.1);
  t.used.push([746,306,5.2,5.2]); p.kept=[[746,306,4.7,4.7],[725,299.4,3.6,1.5]]; t.put("helipad",746,306,0).put("helicopter",725,299.4,1.38,4,1.5);
  for (const [x,z] of [[641,297],[759,297],[641,383],[759,383],[686,383]]) t.put("watchTower",x,z,0,1.5,1.5);
  t.put("radioMast",696,300,0,2.1,2.1).put("flagpole",690,318.6).put("townSignCallow",716,394,.1);
  t.put("gateArm",700,385.4,0).put("guardBox",709.4,383.6,-1.571,.8,.8).put("sandbags",692.6,379,.3,1.9,.4).put("sandbags",707.6,378,-.25,1.9,.4);
  t.soft("armyTent",645,312,1.571,2.3,2.4).soft("armyTent",645,319,1.571,2.3,2.4).soft("fuelTank",757,345,0,1.3,2.6).soft("drums",752,349,.4,.7,.6).soft("drums",754,352,1.4,.7,.6);
  t.soft("containerB",690,347,0,1.25,3.1).soft("containerC",690,356,.05,1.25,3.1).soft("armyTruck",716,352,1.45,3.1,1.4).soft("armyTruck",722,383,1.6,3.1,1.4).soft("forklift",720,366,.5,.7,1.1);
  t.soft("sandbags",708.5,312,1.571,.4,1.9).soft("sandbags",713,325,.1,1.9,.4).soft("sandbags",686,332,.2,1.9,.4).soft("crateStack",733,313,.3,.8,.6).soft("crateStack",716,336,.9,.8,.6).soft("pallets",712,371,.2,.7,.6);
  for (const [k,x,z] of [["footlocker",646,330],["footlocker",648,350],["cache",752,330],["crate",734,298],["salvage",682,374],["wreck",676,380],["debris",690,340],["crate",742,352],["salvage",756,374],["cache",656,378],["debris",706,300],["footlocker",648,304]]) t.node(k,x,z);
  for (const [x,z,turn] of [[660,331.2,3.14],[690,320.8,0],[714,331.2,3.14],[742,320.8,0],[705.2,352,-1.57],[694.8,366,1.57]]) t.soft("streetLamp",x,z,turn);
  t.fill(150,WORKS_LOTS.filter(([kind])=>!["dumpster","streetPapers","logStack","pipeStack"].includes(kind)));
}
sortPlaces();
