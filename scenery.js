// What people left behind in the open: cars, fences, gardens, bins and graves. Added to the places in places.js.
// Each line: model, x, z, turn, and how far it blocks the way (half as wide, half as deep). Without the last two you can walk over it.

const SCENERY={
  town:[
    // They tried to drive out: cars stand in line in front of the barricades.
    ["policeCar",171,-64.3,1.42,2.3,1.1],["ambulance",160.4,-64.5,1.62,2.9,1.2],["van",219.4,-59.4,1.5,2.8,1.15],["carB",232,-60.2,1.6,2.3,1.1],["carC",180,-59.6,1.75,2.3,1.1],["carB",194.2,-99,.08,1.1,2.3],["carC",189.7,-92,3.2,1.1,2.3],["carB",194.4,-27,3.1,1.1,2.3],
    ["carC",147.2,-91,.1,1.1,2.3],["carB",237,-93,3.2,1.1,2.3],
    // Shops and corners
    ["dumpster",166.9,-80.6,0,1.1,.7],["dumpster",196.4,-79,1.57,.7,1.1],["dumpster",217,-81.4,.06,1.1,.7],["dumpster",199.2,-46.2,1.57,.7,1.1],["dumpster",185.6,-46.4,1.62,.7,1.1],
    ["binBags",168.6,-80.3,0],["binBags",196.5,-76.9,1],["binBags",218.8,-81.2,2],["binBags",185.8,-48.1,.4],["binBags",167.6,-55.6,2.4],["pallets",217.2,-76,.1,.7,.6],["pallets",199.3,-50.4,.3,.6,.7],["pallets",216.8,-52.4,1.4,.7,.7],["tyres",216.7,-48.6,0,.5,.5],["tyres",199.4,-53.2,1,.5,.5],
    ["cart",203.2,-66.6,.6],["cart",212.6,-63.2,2.2],["cart",198.9,-73.4,1.2],["cartDown",209.4,-65.4,.4],["newsBox",202.4,-68.2,0],["newsBox",220.6,-67.8,0],["mailBin",168.2,-67.9,0],["mailBin",198.2,-56.3,3.1],
    ["trafficLight",187.2,-66.9,.785],["trafficLight",196.9,-57.1,3.927],["stopSign",147.4,-66.6,1.57],["stopSign",236.4,-57.2,-1.57],
    ["planter",161.4,-67.6,0,.9,.35],["planter",180.6,-67.6,0,.9,.35],["planter",213,-67.6,0,.9,.35],["planter",166.8,-56.7,0,.9,.35],["planter",199.8,-56.7,0,.9,.35],
    ["cones",175.2,-62.4,0],["cones",222.6,-62.6,1],["luggage",153.6,-63,0],["luggage",229.2,-62.4,2],["luggage",184.6,-58.4,1],["luggage",191,-101,.6],["streetPapers",188,-64.4,0],["streetPapers",203,-60.4,1],["streetPapers",163,-64.4,2],["streetPapers",176.6,-65.2,3],["streetPapers",190.6,-80,2],["streetPapers",194,-46,1],["streetPapers",209.6,-60.8,2.5],
    // Trees along the street, and what grows out of the kerb.
    ...[[163.6,-67.4],[179.4,-57],[212.2,-57],[223.6,-67.2],[234,-67.4],[154,-57]].map(([x,z],i)=>["streetTree",x,z,i*1.3,.3,.3]),...[[187.3,-74],[196.8,-88],[187.2,-46],[196.8,-46]].map(([x,z],i)=>["streetTree",x,z,i*2,.3,.3]),
    ...[[156,-65.6],[168,-65.7],[177,-58.2],[186.6,-58.3],[199,-65.7],[206,-58.2],[215,-65.6],[224,-58.3],[231,-65.6],[188.4,-71],[195.7,-77],[188.3,-86],[195.6,-93],[188.4,-51],[195.7,-41],[188.4,-33],[164,-58.3],[147,-58.2]].map(([x,z],i)=>[i%3?"kerbWeed":"kerbGrass",x,z,i]),
    // Front gardens
    ...[[148,8.4,0],[168,8.4,0],[222,8.4,0]].flatMap(([x,w])=>[0,1,2,5,6].map(i=>[(i+x)%7===2?"picketDown":"picket",x+1+i*2,-84.6,0,(i+x)%7===2?0:1,.08])),
    ...[-86,-88,-90,-92,-94].flatMap((z,i)=>[["picket",167.4,z+.4,1.571,.08,1],["picket",221.4,z+.4,1.571,.08,1]].slice(i===2?1:0)),
    ["mailbox",155,-83.9,0],["mailbox",175,-83.9,0],["mailbox",229,-83.9,0],["mailbox",228.6,-57,3.1],["mailbox",161.2,-25,0],
    ...[-85.4,-87,-88.4].flatMap(z=>[["pathStone",156,z,0],["pathStone",176,z,0],["pathStone",230,z,0]]),
    ["swing",151.4,-86.6,.1,1.5,.5],["bike",178.6,-86.6,.7],["bikeDown",153.4,-84,2],["clothesline",171.2,-87.2,.08],["gardenBed",226,-87.4,0],["gardenBed",171.4,-101.6,0],["gardenBed",157,-41.4,0],["grill",163.4,-97.6,.4,.4,.4],["picnic",151.6,-101.8,.2,1.1,.8],["shedOld",177.4,-103.6,0,1.4,1.1],["shedOld",237.4,-103.6,0,1.4,1.1],["woodpile",168.4,-36.6,1.57,.5,1.2],["swing",152,-27.6,-.2,1.5,.5],
    // The churchyard
    ...[-92.4,-95,-97.6].flatMap((z,j)=>[215.4,217.4,219.4].map((x,i)=>[["grave","graveCross","graveOld"][(i+j*2)%3],x,z,0,.4,.2])),["bench2",214.4,-88.6,0],
  ],
  farm:[
    ["cartOld",-181,-13.6,.5,1.2,.8],["barrels",-184.6,-19.4,0,.6,.5],["barrels",-165,-20,1,.6,.5],["woodpile",-199,-20,0,1.2,.5],["pumpkins",-171,1.4,0],["pumpkins",-172.6,-1.6,1.4],["pumpkins",-169.4,-2,2.6],["clothesline",-199.6,-12,.2],["ploughOld",-190.4,-9.4,.9,.8,.8],["swing",-203,-14.6,.4,1.5,.5],
    ...[[-207,-30],[-207.6,-23],[-206.8,-16],[-156,-16],[-155.4,-9]].map(([x,z],i)=>["fruitTree",x,z,i*2,.35,.35]),["haystack",-163,2,.9,1.6,1.3],["bikeDown",-186.4,-14.6,1],
  ],
};
for (const [name,list] of Object.entries(SCENERY)) for (const [kind,x,z,turn,wide,deep] of list) {
  PLACES[name].props.push([kind,x,z,turn]);
  if (wide) PLACES[name].blocks.push([x,z,wide,deep]);
}
// Where people had lawns, the ground in the town is green. Middle, half as wide, half as deep.
const LAWNS=[[154,-93,7.5,9.5],[174,-93,7.5,9.5],[228,-94,7.5,10],[212,-96,10,9.5],[226,-46,7,6],[160,-33,8.5,9]];
const lawnAt=(x,z)=>{ let best=0; for (const [a,b,w,d] of LAWNS) best=Math.max(best,Math.min(1,Math.max(0,1-Math.max(Math.abs(x-a)-w,Math.abs(z-b)-d)/2.5))); return best; };
{ // The three old cars stood across the road, but blocked it lengthwise. Now they stand the way they block.
  const cars=PLACES.town.props; for (const p of cars) { if (p[0]==="car" && p[1]===226) p[3]=1.36; if (p[0]==="carBurnt" && p[1]===160) p[3]=1.84; if (p[0]==="car" && p[1]===190) p[3]=.16; }
  let k=0; for (const p of cars) if (p[0]==="street") p[0]=["street","streetB","streetC"][k++%3];
}
