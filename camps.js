// Where people still live: four camps that are glad of a visitor, two hideouts that are not, and who is on the roads.
// Only where things stand and who belongs where. What people do is in folk.js, what they say in folktalk.js.

// ---------- The groups ----------

// kind: "friend" trades and helps, "shy" wants to be left alone first, "raider" wants what you carry.
const PEOPLES={
  landing:{ name:"Sill Landing", kind:"friend", people:"River people", about:"Fishers and ferrymen who came over the Sill. They know the water and everyone who crosses it." },
  yard:{ name:"The Wagon Yard", kind:"friend", people:"Tinkers", about:"Traders who stopped when the fuel ran out. They can mend nearly anything, and sell the rest." },
  fold:{ name:"Highfold", kind:"friend", people:"Growers", about:"Farmers and one doctor. Nobody has gone hungry up here since spring." },
  quiet:{ name:"The Quiet Shore", kind:"shy", people:"Shore people", about:"They left the towns before anyone else did, and they would like to stay forgotten." },
  toll:{ name:"The Tollhouse", kind:"raider", people:"Toll takers", about:"They say the road is theirs. It isn't." },
  nest:{ name:"Crow's Nest", kind:"raider", people:"Crows", about:"They take what they see, and they see a lot." },
};
const isRaider=group=>PEOPLES[group]?.kind==="raider";

// ---------- The camps ----------

const CAMP=(name,x,z,a,b,group,ground)=>({name,x,z,a,b,risk:0,infected:{},camp:group,ground,nodes:[],blocks:[],props:[],lamps:[],fires:[]});
Object.assign(PLACES,{
  landing:CAMP("Sill Landing",-300,2,17,14,"landing","village"),
  yard:CAMP("The Wagon Yard",404,222,16,15,"yard","village"),
  fold:CAMP("Highfold",-44,360,19,15,"fold","farm"),
  quiet:CAMP("The Quiet Shore",660,196,13,10,"quiet","village"),
  toll:CAMP("The Tollhouse",290,-330,13,11,"toll","village"),
  nest:CAMP("Crow's Nest",810,-262,13,11,"nest","village"),
});
// Writes a camp down with its own middle as 0, 0.
function pitch(key,fill) {
  const t=new Settlement(key), p=PLACES[key], on=(name,x,z,turn=0,w=0,d=0)=>{ t.put(name,p.x+x,p.z+z,turn,w,d); return on; };
  on.fire=(x,z,size=1)=>{ p.fires.push([p.x+x,p.z+z,size]); return on("fireRing",x,z,x,.45,.45); };
  on.lamp=(x,z,turn=0)=>{ p.lamps.push([p.x+x,p.z+z]); return on("lanternPost",x,z,turn,.12,.12); };
  on.node=(kind,x,z)=>{ t.node(kind,p.x+x,p.z+z); return on; };
  // A row of wall pieces, two metres each, from one corner to the next. Gaps are left out by the caller.
  on.wall=(name,x0,z0,x1,z1)=>{ const long=Math.hypot(x1-x0,z1-z0), n=Math.round(long/2), flat=Math.abs(x1-x0)>Math.abs(z1-z0); for (let i=0;i<n;i++) { const f=(i+.5)/n; on(name+(townLuck(x0+i*7,z0,i)>.6?"B":""),x0+(x1-x0)*f,z0+(z1-z0)*f,(flat?0:1.571)+(townLuck(z0,x0+i,2)-.5)*.06,flat?1:.16,flat?.16:1); } return on; };
  fill(on);
}
// Sill Landing: tents in the lee of a stake fence, a market table by the gate, nets and boats toward the river.
pitch("landing",on=>{
  on.fire(0,1)("cookPot",0,1,.4)("logSeat",-2,1.1,1.571,.25,.8)("logSeat",2.05,.8,1.5,.25,.8)("logSeat",.1,3.1,.05,.8,.25);
  on("tentA",-10.5,-6,.35,1.3,1.5)("tentB",-11.4,1.2,1.5,1.5,1.3)("tentA",-8.6,8.2,2.3,1.4,1.4)("tentC",9.6,7.6,-2.5,1.7,1.5);
  on("stallFish",6.4,-5.2,0,1.5,.5)("tarpShelter",11.6,-4,-1.571,1.1,1.7)("netRack",-3.4,10,.1,1.5,.25)("netRack",3.4,10.8,-.15,1.5,.25)("rowboatOut",-13.4,8.4,.5,.9,1.6)("rowboatOut",13.2,11.2,2.1,1,1.4);
  on("woodpile",11.8,.8,1.571,.5,1.2)("barrels",9,-8.6,.4,.6,.5)("clothesline",-4.6,-8,.2)("crateStack",3.2,-8.2,.2,.8,.6)("waterButt",-5.8,-3.4,0,.4,.4);
  on.lamp(-2.4,-12.4).lamp(2.4,-12.4,3.14).lamp(8.4,-3.6,1).lamp(-7.6,3.2,2);
  on.wall("campStakes",-16,-13,-3.2,-13).wall("campStakes",3.2,-13,16,-13).wall("campStakes",16,-12,16,8).wall("campStakes",-16,-12,-16,2)("signLanding",4.6,-14.2,0,.5,.1);
});
// The Wagon Yard: three vehicles that will never drive again, an awning between them, and a workshop under it.
pitch("yard",on=>{
  on.fire(.4,5.4)("logSeat",-1.5,5.6,1.571,.25,.8)("logSeat",2.2,5.2,1.6,.25,.8)("tyres",.6,7.5,0,.5,.5);
  on("campVan",-8.4,-4.6,.25,1.4,2.8)("traderWagon",-9.4,5.4,-.5,1.2,2)("containerC",4.4,-10.6,1.571,3.1,1.25)("awningBig",-3.2,-5.8,.1);
  on("stallTools",2.8,-3.6,0,1.5,.5)("benchOut",-4.2,-7.4,0,1.2,.5)("toolRack",-1.2,-8,0,.9,.25)("carC",10.6,5.6,.9,1.5,1.8)("drums",-12,.6,.6,.7,.6)("gasBottles",-1.6,-11.2,0,.5,.4)("pallets",9.6,-5.6,.3,.7,.6)("crateStack",8,-8,.1,.8,.6);
  on("tentC",-6.6,11,2.9,1.7,1.5)("tentB",6.8,10.8,-2.8,1.3,1.5)("scrapHeap",12.2,-2,.4,1.1,.9)("waterButt",-11.6,9.4,0,.4,.4);
  on.lamp(.4,-1.9).lamp(-5.4,-2.4,1).lamp(13.6,-5,2).lamp(-4.4,8.6,.5);
  on.wall("campSheet",-15,-14,9,-14).wall("campSheet",-15,-13,-15,13).wall("campSheet",-14,14,14,14).wall("campSheet",15,-1,15,13)("signYard",15.4,-6.4,1.571,.1,.5);
});
// Highfold: beds of vegetables in rows, one long tent everybody eats in, and a doctor who sees people by the well.
pitch("fold",on=>{
  on.fire(-3,2.6)("cookPot",-3,2.6,1)("picnic",-6.4,4,.1,1.1,.8)("picnic",.6,4.2,-.12,1.1,.8);
  on("tentLong",-9.6,-5.6,1.571,3.6,1.9)("tentC",10.4,-9.4,-.5,1.5,1.7)("tentA",14.6,-6.6,-.9,1.4,1.4)("tentDoctor",3.8,-9.6,.1,1.6,1.5)("wellOld",-.4,-3.4,0,.9,.9);
  on("stallGreens",6.2,.4,0,1.5,.5)("cartOld",10.8,1.4,.5,1.2,.8)("crateStack",8.8,-2.2,.2,.8,.6)("hayBalesOut",-15.4,2.4,1.2,.9,1.4)("waterButt",1.6,-5.4,0,.4,.4)("clothesline",13,-2.4,1.2);
  for (const x of [-14.6,-11.4,-8.2,-5,-1.8,1.4]) on("bedGreens",x,10.4,0,.6,2);
  for (const x of [6,8.2,10.4,12.6]) on("cornRow",x,10,0);
  on("scarecrow",4,10.6,.3).lamp(-16.2,5,1).lamp(2.8,-1.2).lamp(-3.6,-8.4,2).lamp(12,-5);
  for (let x=-17;x<18;x+=4) on("farmFence",x,14.6,0,2,.12); for (let z=-9;z<14;z+=4) on("farmFence",18.6,z,1.571,.12,2);
  on("farmFence",-18.6,8,1.571,.12,2)("farmFence",-18.6,12,1.571,.12,2)("signFold",-18.4,-6.4,-1.571,.1,.5);
});
// The Quiet Shore: almost nothing, so that nobody looks twice.
pitch("quiet",on=>{
  on.fire(1,1,.8)("logSeat",-.8,1.4,1.4,.25,.8)("logSeat",2.8,.6,1.7,.25,.8)("tarpShelter",-7.6,-3.6,.5,1.3,1.6)("tarpShelter",6.8,-5,-.7,1.3,1.6)("tentA",-5.6,5.2,2.2,1.4,1.4);
  on("rowboatOut",4.8,-9,1.3,1.6,.9)("rowboatOut",-1.2,-9.4,1.8,1.6,.9)("netRack",8.8,2.4,1.4,.25,1.5)("driftPost",-10.6,-7.6,.3,.25,.25)("driftPost",11,-7,1,.25,.25)("driftPost",11.2,7.4,2,.25,.25)("driftPost",-11,7,0,.25,.25);
});
// The Tollhouse: a caravan, a fence made of car doors, and everything they took.
pitch("toll",on=>{
  on.fire(-1,2,.9)("sofa",-3.4,2.2,1.5,.45,1)("armchair",.8,4.2,-2.6,.5,.5)("campVan",5.6,-4.2,-1.2,2.8,1.4)("tarpShelter",-7,-5.4,.6,1.3,1.6)("tentB",7.6,5.2,-2.2,1.5,1.4)("lootPile",1.6,-7.6,.2,1.4,1)("lootPile",-9,3.8,1.5,1,1.4)("carBurnt",-10.6,9.2,.9,1.6,1.9)("tyres",9.8,.6,0,.5,.5)("raiderFlag",-4.6,-9.6,.4,.15,.15)("raiderFlag",10.8,-8.6,-.5,.15,.15);
  on.wall("campSheet",-1,-10.4,11,-10.4).wall("campSheet",12.4,-9,12.4,9).wall("campSheet",-4,10.4,12,10.4)("spikeWall",-12,-4,1.571,.3,1.5)("spikeWall",-11.6,1.2,1.5,.3,1.5)("barricade",-16.5,-3.4,1.2,1,1.9);
  on.lamp(-5,-2).lamp(4,7,1).node("cache",4,-8).node("crate",-8,6).node("crate",8,-8).node("cache",10,4);
});
// Crow's Nest: up in the wood, with a platform to look from.
pitch("nest",on=>{
  on.fire(0,1)("logSeat",-1.9,1,1.571,.25,.8)("logSeat",1.9,1.3,1.4,.25,.8)("lookout",-7.4,-5.6,.3,1.2,1.2)("tarpShelter",5.6,-5.4,-.5,1.3,1.6)("tarpShelter",8.4,2.6,-1.5,1.6,1.3)("tentC",-6.4,6.4,2.4,1.6,1.6)("lootPile",1.2,-7.4,0,1.4,1)("raiderFlag",-3.6,-8.6,.2,.15,.15)("raiderFlag",10.4,-3,-.4,.15,.15)("crateStack",-9.8,1.8,.3,.8,.6);
  on("spikeWall",11.6,-6.4,1.4,.3,1.5)("spikeWall",11.8,5.6,1.7,.3,1.5)("spikeWall",4.4,9.4,.1,1.5,.3)("spikeWall",-3.4,9.8,-.1,1.5,.3);
  on.lamp(3.6,-3).node("cache",4,-8).node("footlocker",-10,4).node("crate",8,6);
});
sortPlaces();

// ---------- Who lives there ----------

// name, model, role, weapon, where by day (two spots in turn), where by night. A spot: x, z, what to look at (x, z), what they do there.
// Roles: trader, guard, medic, elder, cook, hand, boss, raider.
const FIRE={ landing:[0,1], yard:[.4,5.4], fold:[-3,2.6], quiet:[1,1], toll:[-1,2], nest:[0,1] };
const LIVES={
  landing:[
    ["Marrow","folk3","trader","",[[6.4,-6.5,6.4,0,"stand"]],[1.9,.2,0,1,"sit"]],
    ["Osha","folk2","guard","bow",[[-2,-11.2,-2,-20,"guard"],[13.6,-8,24,-12,"guard"]],[2.2,-10.8,2,-20,"guard"]],
    ["Pim","folk1","hand","",[[-3.4,8.8,-3.4,11,"tend"],[3.2,9.6,3.4,12,"tend"]],[.5,2.5,0,1,"sit"]],
    ["Edda","folk4","cook","",[[.3,-.5,0,1,"tend"],[4.2,-7,3,-8,"tend"]],[-1.7,1.5,0,1,"sit"]],
    ["Brant","folk1","hand","axe",[[10.4,1,12,1,"work"],[-12,6.6,-13.4,8.4,"work"]],[-.5,2.6,0,1,"sit"]],
    ["Old Tove","folk4","elder","",[[-1.7,.7,0,1,"sit"],[-1.7,.7,0,1,"sit"]],[-1.7,.5,0,1,"sit"]] ],
  yard:[
    ["Quill","folk3","trader","",[[2.8,-4.9,2.8,0,"stand"]],[2,4.7,.4,5.4,"sit"]],
    ["Hesper","folk2","hand","",[[-4.2,-6.3,-4.2,-9,"work"],[8.4,4.6,10.6,5.6,"work"]],[-1.3,5.1,.4,5.4,"sit"]],
    ["Gant","folk1","guard","bow",[[13.4,-7,24,-8,"guard"],[13.2,-3.4,24,-4,"guard"]],[13.4,-5.6,24,-6,"guard"]],
    ["Lark","folk5","hand","",[[-1.2,-7,-1.2,-9,"tend"],[-7.2,7.4,-9.4,5.4,"tend"]],[2,5.9,.4,5.4,"sit"]],
    ["Dray","folk1","guard","bat",[[-10,9.4,-12,0,"stand"],[6,0,20,-6,"guard"]],[-4,12,-4,20,"guard"]],
    ["Nan Ives","folk4","elder","",[[-1.3,6.3,.4,5.4,"sit"]],[-1.3,6.3,.4,5.4,"sit"]] ],
  fold:[
    ["Sorrel","folk4","trader","",[[6.2,-.9,6.2,6,"stand"]],[-2,3.9,-3,2.6,"stand"]],
    ["Dr. Amari","folk5","medic","",[[3.8,-7.4,2,-3,"stand"],[1.2,-3.6,-.4,-3.4,"tend"]],[3.8,-7.2,0,0,"stand"]],
    ["Wick","folk1","hand","hoe",[[-13,9.4,-14.6,10.4,"tend"],[-6.6,11,-5,10.4,"tend"]],[-4.6,2.2,-3,2.6,"warm"]],
    ["Benna","folk4","hand","",[[-9.8,10.6,-11.4,10.4,"tend"],[-.2,9.6,1.4,10.4,"tend"]],[-3.4,4.4,-3,2.6,"warm"]],
    ["Harrow","folk3","guard","bow",[[-16,-3,-28,-4,"guard"],[-16,.2,-28,4,"guard"]],[-16.4,-.6,-28,0,"guard"]],
    ["Cob","folk3","cook","",[[-3.2,1,-3,2.6,"tend"],[-6.4,2.4,-6.4,4,"tend"]],[-1.4,1.8,-3,2.6,"warm"]],
    ["Juno","folk2","guard","spear",[[16,6,30,6,"guard"],[12,-12,12,-24,"guard"]],[14,2,30,2,"guard"]] ],
  quiet:[
    ["Wren","folk5","elder","",[[-.5,1,1,1,"sit"],[7.6,2,8.8,2.4,"tend"]],[-.5,1,1,1,"sit"]],
    ["Aldous","folk3","trader","",[[3.6,-7,4.8,-9,"work"],[2.5,1,1,1,"sit"]],[2.5,1,1,1,"sit"]],
    ["Fenn","folk2","guard","bow",[[-9,1,-24,8,"guard"],[9.4,5,24,12,"guard"]],[1,3.4,0,20,"guard"]] ],
  toll:[
    ["Rusk","raider2","boss","bat",[[-2.6,2.2,-1,2,"sit"],[-10,-1.4,-20,0,"guard"]],[-2.6,2.2,-1,2,"sit"]],
    ["Spade","raider1","raider","bow",[[-10.2,-6.4,-24,-4,"guard"],[-8.4,7.6,-24,8,"guard"]],[-10,0,-24,0,"guard"]],
    ["Lint","raider1","raider","club",[[-9.4,.6,-24,0,"guard"],[2.4,-6,1.6,-8,"tend"]],[.5,1.5,-1,2,"warm"]],
    ["Moss","raider2","raider","blade",[[3.4,1,-1,2,"stand"],[-12.6,-7.4,-24,-10,"guard"]],[-1.4,.4,-1,2,"warm"]] ],
  nest:[
    ["Corvin","raider4","boss","blade",[[1.7,1.3,0,1,"sit"],[8.6,-1.6,20,-4,"guard"]],[1.7,1.3,0,1,"sit"]],
    ["Jack Daw","raider3","raider","bow",[[9.8,-1,24,-4,"guard"],[-5,-3.4,-12,-16,"guard"]],[9.8,0,24,0,"guard"]],
    ["Pica","raider3","raider","spear",[[-1.7,.8,0,1,"sit"],[7,7.6,20,12,"guard"]],[-1.7,.8,0,1,"sit"]],
    ["Rook","raider3","raider","bat",[[1.2,-6,1.2,-8,"tend"],[-9,7.6,-20,10,"guard"]],[0,2.8,0,1,"warm"]] ],
};

// ---------- On the road ----------

// A band walks its way to the end and back, by day. At night it makes a fire where it is.
const BANDS={
  ferry:{ group:"landing", name:"Ferry traders", way:[[-294,-26],[-262,-40],[-240,-44],[-150,-46],[-70,-47],[-62,-20],[-64,0],[-64,16],[-55,90],[-53,240],[-70,300],[-88,338],[-64,354]], people:[["Joss","folk3","trader",""],["Ketta","folk2","guard","bow"],["Bram","folk3","guard","axe"]] },
  tinkers:{ group:"yard", name:"Tinkers on Route 7", way:[[422,212],[430,210],[468,290],[520,370],[556,430],[560,466]], people:[["Sable","folk5","trader",""],["Ogden","folk3","guard","bat"],["Tam","folk1","guard","bow"]] },
  growers:{ group:"fold", name:"Highfold patrol", way:[[-20,372],[-8,392],[-2,420],[6,452],[30,490],[56,537]], people:[["Maud","folk4","guard","spear"],["Ellis","folk1","guard","bow"]] },
  walkers:{ group:"quiet", name:"Walkers", way:[[-570,-718],[-504,-702],[-400,-692],[-290,-690],[-160,-662],[-60,-646],[4,-640]], people:[["Ash","folk3","elder",""],["Vesper","folk2","hand","spear"]] },
  tollmen:{ group:"toll", name:"Toll takers", way:[[262,-264],[320,-330],[430,-410],[540,-462]], people:[["Grubb","raider2","boss","club"],["Nettle","raider1","raider","bow"],["Flint","raider1","raider","bat"]] },
  crows:{ group:"nest", name:"Crows", way:[[640,-250],[700,-274],[760,-300],[850,-280]], people:[["Shrike","raider4","boss","blade"],["Tatter","raider3","raider","club"]] },
  poachers:{ group:"nest", name:"Crows in the Broadwood", way:[[700,262],[820,250],[900,290],[930,480],[880,600]], people:[["Magpie","raider3","raider","bow"],["Dunn","raider4","boss","bat"],["Sloe","raider3","raider","spear"]] },
  heights:{ group:"toll", name:"Toll takers on Heights Road", way:[[-668,-200],[-716,-290],[-690,-400],[-738,-520],[-724,-610]], people:[["Kern","raider2","boss","bat"],["Ivy","raider1","raider","bow"]] },
};
for (const key in BANDS) { const b=BANDS[key]; b.path=bendPath(b.way,4); b.long=[0]; b.path.forEach((p,i)=>{ if (i) b.long.push(b.long[i-1]+Math.hypot(p[0]-b.path[i-1][0],p[1]-b.path[i-1][1])); }); b.end=b.long.at(-1); }
// A spot so many metres along a band's way, and which way it goes on.
function alongWay(b,at) {
  at=Math.max(0,Math.min(b.end-.01,at));
  let i=1; while (b.long[i]<at) i++;
  const [ax,az]=b.path[i-1], [bx,bz]=b.path[i], t=(at-b.long[i-1])/(b.long[i]-b.long[i-1]||1);
  return {x:ax+(bx-ax)*t,z:az+(bz-az)*t,dx:(bx-ax)/(b.long[i]-b.long[i-1]||1),dz:(bz-az)/(b.long[i]-b.long[i-1]||1)};
}
