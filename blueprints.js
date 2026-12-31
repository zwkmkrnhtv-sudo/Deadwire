// Buildings you can go into, drawn as text. Change a letter here and the walls move with it.
//
// rooms: each letter is a square of 2 by 2 metres. Different letters get a wall between them, a space is no floor.
//   The first line is the far side (north). A floor above can be smaller than the one below.
// doors: "3,4,S" is the south edge of the square 3 to the right and 4 down (both count from 0).
//   After it: main (a door to the street), way (an opening without a door), or nothing for a door inside.
// stairs: "2,1,W" starts at that square and goes up two squares long to the west. You step on it from the east.
// look for: things to search: kind, square, the wall it stands against. A small letter: free in the room.
// stuff: furniture, the same way. Models and sizes are in furniture.js.
// low: -1 means the first floor in the list is a cellar.

const BLUEPRINTS = {
  clinic:{ look:"clinic", floors:[
    { rooms:["WWWTTEEE","WWWTTEEE","HHHHHEEE","RRRR    ","RRRR    "],
      doors:["1,4,S main","2,4,S main","0,3,N way","3,3,N way","0,2,N","3,2,N","4,2,E","7,2,S main"], stairs:"1,2,E", tiles:"WTEHR",
      loot:[["medbox",2,0,"N"],["medbox",7,0,"N"],["cupboard",4,0,"N"],["desk",3,4,"E"]],
      stuff:[["hospitalBed",0,0,"W"],["hospitalBed",2,1,"E"],["curtain",1,.5,"n"],["counter",1.5,3.4,"s"],["chairs",0,4,"W"],["plant",0,3.4,"W"],["hospitalBed",6,1,"E"],["sink",5,0,"N"],["trolley",5,1.6,"n"],["toilet",3,0,"W"]] },
    { rooms:["AAABBCCC","AAABBCCC","AHHHHCCC","OOOO    ","OOOO    "],
      doors:["3,2,N","4,2,E","3,2,S","3,0,W"], tiles:"ABCHO", loot:[["medbox",0,0,"N"],["safe",0,4,"W"],["medbox",7,2,"E"],["desk",2,3.3,"n"],["cupboard",4,0,"N"]],
      stuff:[["hospitalBed",1,0,"N"],["shelves",0,1,"W"],["hospitalBed",7,0,"E"],["hospitalBed",7,1,"E"],["curtain",6,.5,"e"],["trolley",5,0,"N"],["shelves",4,1,"E"],["cabinet",3,4,"S"],["cabinet",1,4,"S"],["plant",3,3,"E"]] } ] },

  police:{ look:"police", low:-1, floors:[
    { rooms:["CCDDD  ","CCDDD  "," GGGGG "," EEGG  "], doors:["2,1,W","3,2,N way","3,3,W"], stairs:"2,2,W", tiles:"CDGE",
      loot:[["footlocker",1,3,"W"],["safe",2,3,"S"],["footlocker",4,0,"E"]],
      stuff:[["bunk",0,0,"W"],["bars",1,1.0,"n"],["shelves",3,0,"N"],["shelves",2,0,"N"],["barrel",5,2,"E"],["crates",4,3,"E"]] },
    { rooms:["OOOLLSS","OOOLLSS","HHHHHHH","RRRRRII","RRRRRII"], stairs:"4,2,E",
      doors:["2,4,S main","3,3,N way","0,3,N way","0,2,N","3,2,N","6,3,N","5,3,W","6,2,N","5,0,W"], tiles:"HRI",
      loot:[["footlocker",4,0,"N"],["desk",0,0,"n"],["cupboard",6,0,"E"],["desk",2,1,"n"]],
      stuff:[["counter",1.5,3.2,"s"],["chairs",0,4,"W"],["chairs",4,4,"E"],["lockers",3,0,"N"],["lockers",4,1,"E"],["cabinet",2,0,"N"],["tableSet",5.6,3.8,"n"],["shelves",5,0,"N"],["plant",4,3,"N"]] },
    { rooms:["AAABBCC","AAABBCC","AAHHHHH","DDDDDFF","DDDDDFF"],
      doors:["6,2,N","6,2,S","5,3,W","3,2,N","3,3,N","0,3,N","2,2,W"], loot:[["safe",0,0,"N"],["desk",1,1,"n"],["footlocker",6,0,"E"],["footlocker",5,4,"S"],["desk",3,4,"n"]],
      stuff:[["shelves",2,0,"N"],["sofa",0,2,"W"],["cabinet",3,0,"N"],["cabinet",4,0,"N"],["lockers",5,0,"N"],["tableSet",1.5,3.6,"n"],["cabinet",0,4,"W"],["plant",4,4,"E"],["bunk",6,4,"E"]] } ] },

  grocer:{ look:"grocer", floors:[
    { rooms:["KKKKKOOO","KKKKKOOO","SSSSSSSS","SSSSSSSS","SSSSSSSS","SSSSSSSS"],
      doors:["3,5,S main","4,5,S main","1,2,N","4,0,E","2,0,N main"], tiles:"SO",
      loot:[["cupboard",0,3,"W"],["cupboard",0,4,"W"],["cupboard",7,3,"E"],["crate",0,0,"N"],["footlocker",3,0,"N"],["cache",2,1,"S"],["desk",6,0,"N"],["safe",7,0,"E"]],
      stuff:[["aisle",2,3,"n"],["aisle",3.6,3,"n"],["aisle",5.2,3,"n"],["checkout",6.3,4.7,"n"],["fridges",5,2,"N"],["fridges",3,2,"N"],["trolley",1,5,"W"],["pallets",1,0,"N"],["shelves",0,1,"W"],["cabinet",5,0,"N"],["sofa",7,1,"E"]] } ] },

  diner:{ look:"diner", floors:[
    { rooms:["KKKKTT  ","KKKKTT  ","DDDDDDDD","DDDDDDDD","DDDD    "],
      doors:["5,3,S main","0,0,W main","1,2,N","4,2,N","1,4,S main"], tiles:"KTD",
      loot:[["cupboard",0,1,"W"],["cupboard",3,0,"N"],["cupboard",2,0,"N"],["medbox",5,0,"E"]],
      stuff:[["stove",1,0,"N"],["sink",3,1,"E"],["counter",2.4,2.3,"s"],["stools",2.4,2.75,"n"],["booth",6,2,"N"],["booth",7,3.2,"E"],["booth",0,3.4,"W"],["booth",3,4,"E"],["toilet",4,0,"N"],["plant",7,2,"N"]] } ] },

  apartments:{ look:"apartments", floors:[
    { rooms:["AAASBB","AAASBB","AAASBB","HHHHHH","CCHDDD"], stairs:"3,2,N",
      doors:["2,4,S main","3,3,N way","2,0,E","1,3,N","5,3,N","1,4,E","3,4,W","5,3,E main"], tiles:"HS",
      loot:[["cupboard",0,0,"N"],["cupboard",5,0,"N"],["wardrobe",0,2,"S"],["cupboard",5,4,"E"],["desk",0,4,"W"]],
      stuff:[["stove",1,0,"N"],["tableSet",1.2,1.2,"n"],["sofa",0,1,"W"],["bed",4,1,"W"],["rug",4.5,1.6,"n"],["shelves",4,0,"N"],["bed",0,4,"S"],["mail",0,3,"N"],["bicycle",4,3,"S"],["sofa",4,4,"S"],["tv",3,4,"S"]] },
    { rooms:["AASSBB","AASSBB","AASSBB","HHHHHH","CCCDDD"], stairs:"2,1,S",
      doors:["3,0,E","5,2,S","4,3,S","1,3,S","0,3,N","2,0,W"], tiles:"HS",
      loot:[["wardrobe",0,0,"N"],["cupboard",5,0,"E"],["wardrobe",4,4,"S"],["medbox",0,4,"W"],["desk",5,4,"E"]],
      stuff:[["bed",0,1,"W"],["shelves",1,0,"N"],["tableSet",4.5,1.3,"n"],["stove",4,0,"N"],["sofa",5,2,"E"],["bath",1,4,"S"],["sink",2,4,"S"],["bed",3,4,"S"],["plant",0,3,"W"],["crates",5,3,"E"]] },
    { rooms:["AAAABB","AAAABB","AAAABB","HHHHHH","CCDDDD"],
      doors:["2,2,S way","1,3,N","4,3,N","1,3,S","3,3,S"], tiles:"HC",
      loot:[["safe",0,0,"N"],["wardrobe",5,0,"N"],["cupboard",3,0,"N"],["footlocker",5,4,"E"],["desk",5,2,"E"]],
      stuff:[["sofa",0,1,"W"],["tv",1,0,"N"],["bookcase",3,2,"E"],["bed",4,0,"N"],["bath",0,4,"W"],["bed",2,4,"S"],["shelves",4,4,"S"],["plant",5,3,"E"]] } ] },

  radioshop:{ look:"radioshop", floors:[
    { rooms:["WWSSS","FFFSS","FFFFF","FFFFF"], stairs:"3,0,W",
      doors:["2,3,S main","3,3,S main","4,1,S way","0,1,N"], loot:[["footlocker",0,0,"N"],["desk",1,0,"N"],["cupboard",4,0,"E"]],
      stuff:[["radios",0,1,"W"],["radios",0,2,"W"],["counter",2.4,1.3,"s"],["radios",4,3,"E"],["tv",0,3,"W"]] },
    { rooms:["LLLLL","BLLLL","BAAAA","BAAAA"], doors:["1,1,W","2,1,S"], loot:[["wardrobe",0,2,"W"],["cupboard",4,0,"E"],["desk",3,3,"S"]],
      stuff:[["bed",0,3,"S"],["radios",4,2,"E"],["radios",1,3,"S"],["bookcase",4,1,"E"],["workbench",1.5,2,"N"],["plant",0,0,"N"]] } ] },

  workshop:{ look:"workshop", floors:[
    { rooms:["TTOOPPP","GGGGPPP","GGGGPPP","GGGG   ","GGGG   "],
      doors:["1,4,S gate","2,4,S gate","2,1,N","0,1,N","3,1,E","6,2,S main"], loot:[["crate",0,4,"W"],["cache",0,3,"W"],["desk",2,0,"N"],["salvage",3,4,"E"],["crate",6,0,"E"],["safe",3,0,"E"],["debris",4,2,"W"]],
      stuff:[["workbench",0,2,"W"],["tyres",3,3,"E"],["carLift",1.5,2.4,"n"],["toolRack",1,1,"N"],["toilet",0,0,"N"],["sink",1,0,"N"],["shelves",4,0,"N"],["shelves",5,0,"N"],["pallets",6,1,"E"],["barrel",3,2,"E"],["cabinet",2,0,"W"]] } ] },

  church:{ look:"church", floors:[
    { rooms:["SAAAV","SAAAV","NNNNN","NNNNN","NNNNN","NNNNN","NNNNN","  T  "],
      doors:["2,7,S main","2,7,N way","1,2,N way","2,2,N way","3,2,N way","1,1,W","3,1,E","4,0,E main"], boards:"NA",
      loot:[["safe",.4,0,"N"],["cupboard",4,1,"S"],["wardrobe",0,0,"W"],["footlocker",4,2,"E"]],
      stuff:[["altar",2,0,"N"],["pews",1,3,"n"],["pews",3,3,"n"],["pews",1,4,"n"],["pews",3,4,"n"],["pews",1,5,"n"],["pews",3,5,"n"],["organ",1,0,"N"],["bookcase",4,0,"N"],["candles",3,0,"N"]] } ] },

  familyhouse:{ look:"familyhouse", floors:[
    { rooms:["BBHHH","KKHHH","KKLLL","LLLLL","LLL  "], stairs:"3,0,W",
      doors:["3,3,S main","4,1,E main","1,1,N","2,1,W","3,2,N way","1,2,E"], tiles:"KB",
      loot:[["cupboard",0,1,"W"],["cupboard",0,2,"W"],["medbox",1,0,"N"],["desk",4,3,"E"]],
      stuff:[["bath",0,0,"W"],["stove",1,2,"S"],["tableSet",1,1.4,"n"],["sofa",0,4,"S"],["tv",2,4,"E"],["rug",1,3.4,"n"],["bookcase",4,2,"E"],["plant",2,4,"S"]] },
    { rooms:["THHHC","THHHC","AAACC","AAACC","AAA  "], doors:["1,1,W","1,1,S","3,1,E"], tiles:"T",
      loot:[["wardrobe",0,2,"W"],["footlocker",2,4,"S"],["wardrobe",4,3,"E"],["medbox",0,0,"N"]],
      stuff:[["bed",1,4,"S"],["rug",1,3,"n"],["bed",3,3,"S"],["bookcase",4,0,"N"],["bath",0,1,"W"],["shelves",2,3,"E"],["plant",0,4,"W"]] } ] },

  // ---------- Out in the wild ----------

  cabin:{ look:"cabin", floors:[
    { rooms:["BLLL","BLLL","KKLL"], doors:["3,2,S main","1,1,W","2,2,W"], loot:[["cache",0,0,"N"],["cupboard",0,2,"W"],["wardrobe",0,1,"S"]],
      stuff:[["fireplaceOld",2,0,"N"],["sofa",3,1,"E"],["stove",1,2,"S"],["rug",2.4,.9,"n"]] } ] },
  barnhall:{ look:"barnhall", floors:[
    { rooms:["WWWTT","WWWTT","WWWWW","WWWWW","WWWWW"], doors:["2,4,S gate","3,1,S","0,2,W main"],
      loot:[["crate",0,0,"N"],["footlocker",4,0,"E"],["cache",4,4,"E"],["wardrobe",3,0,"N"]],
      stuff:[["hayBales",1,0,"N"],["hayBales",0,3.2,"W"],["feedBin",4,2,"E"]] } ] },
  store:{ look:"store", floors:[
    { rooms:["KKKOO","SSSSS","SSSSS","SSSSS"], doors:["2,3,S main","1,1,N","2,0,E","0,0,W main"],
      loot:[["cache",0,3,"S"],["crate",0,0,"N"],["cupboard",0,2,"W"],["safe",4,0,"E"]],
      stuff:[["aisle",1.5,2.1,"n"],["counter",3.6,1.2,"s"],["fridges",2,1,"N"],["shelves",1,0,"N"],["pallets",4,3,"E"]] } ] },
  garage:{ look:"garage", floors:[
    { rooms:["GGGOO","GGGOO","GGGOO"], doors:["1,2,S gate","2,1,E","4,2,S main"], loot:[["cache",3,0,"N"],["crate",0,1,"W"],["desk",4,0,"E"]],
      stuff:[["workbench",1,0,"N"],["tyres",0,0,"N"],["toolRack",2,0,"N"],["barrel",2,2,"E"],["shelves",4,1,"E"]] } ] },
  warehouse:{ look:"warehouse", floors:[
    { rooms:["OOOOWWWW","OOOOWWWW","WWWWWWWW","WWWWWWWW","WWWWWWWW","WWWWWWWW"], stairs:"2,0,W",
      doors:["3,5,S gate","4,5,S gate","0,2,N","7,2,E main"], loot:[["cache",7,0,"N"],["cache",0,5,"W"],["crate",0,3,"W"],["crate",7,4,"E"],["desk",0,1,"W"]],
      stuff:[["pallets",5,0,"N"],["pallets",6,0,"N"],["rack",1.5,3.5,"n"],["rack",5.8,3.5,"n"],["barrel",7,5,"E"],["crates",4,1,"W"],["cabinet",2,1,"S"],["shelves",3,1,"E"]] },
    { rooms:["AAAA    ","AAAA    "], doors:[], loot:[["safe",3,0,"E"],["footlocker",3,1,"S"]], stuff:[["cabinet",2,1,"S"],["plant",0,1,"S"]] } ] },
  relayVault:{ look:"relayVault", low:-1, floors:[
    { rooms:["AAABBBB","AAABBBB","HHHHHHH","CCCDDDD","CCCDDDD"], stairs:"2,2,W",
      doors:["2,1,E","3,3,W","0,2,N","4,2,N","0,2,S","5,2,S"], tiles:"ABHCD",
      loot:[["safe",6,0,"E"],["medbox",0,4,"S"],["footlocker",6,4,"S"]],
      stuff:[["servers",0,0,"N"],["servers",1,0,"N"],["labTable",4,0,"N"],["bars",3,0,"W"],["hospitalBed",1,4,"S"],["cabinet",2,3,"N"],["servers",3,4,"W"],["labTable",5,4,"S"]] },
    { rooms:["RRRLLLL","RRRLLLL","HHHHHHH","SSSWWWW","SSSWWWW"],
      doors:["3,4,S main","3,3,N way","2,1,E","3,3,W","0,2,N","4,2,N","0,2,S","6,2,E"], tiles:"RLHSW",
      loot:[["desk",0,0,"N"],["cache",0,4,"W"],["crate",6,4,"S"]],
      stuff:[["servers",1,0,"N"],["chairs",2,0,"N"],["labTable",4,0,"N"],["servers",6,1,"E"],["sink",6,0,"N"],["barrel",2,4,"S"],["shelves",1,4,"S"],["lockers",5,4,"S"]] } ] },
  lab:{ look:"lab", floors:[
    { rooms:["AAASSBB","AAASSBB","HHHHHHH","CCLLLDD","CCLLLDD"],
      doors:["3,4,S main","3,3,N way","1,2,N","5,2,N","3,2,N","0,2,S","6,2,S"], tiles:"ASBHCLD",
      loot:[["cache",4,0,"N"],["crate",2,0,"N"],["cache",3,0,"N"],["medbox",6,0,"E"],["desk",0,4,"S"],["footlocker",6,4,"E"],["safe",0,0,"N"]],
      stuff:[["labTable",1,0,"N"],["servers",4,1,"E"],["servers",3,1,"W"],["labTable",5.6,1,"n"],["sink",5,0,"N"],["counter",3,3.3,"s"],["cabinet",1,4,"S"],["hospitalBed",5,4,"W"],["chairs",2,4,"W"]] } ] },
};

// ---------- Furniture: half as wide, half as deep. No numbers: you walk over it ----------

const FURNITURE = {
  hospitalBed:[.45,.95], curtain:[], counter:[1.3,.3], chairs:[.75,.28], plant:[.22,.22], sink:[.35,.27], trolley:[.35,.25], toilet:[.24,.34], shelves:[.65,.24], cabinet:[.5,.28],
  bunk:[.45,.95], bars:[], barrel:[.3,.3], crates:[.55,.5], lockers:[.65,.26], tableSet:[.55,.4], sofa:[.85,.4], aisle:[.38,1.7], checkout:[.45,.9], fridges:[.9,.34], pallets:[.6,.5],
  stove:[.36,.34], stools:[], booth:[.55,.8], bed:[.6,.95], rug:[], mail:[.6,.1], bicycle:[.8,.15], tv:[.55,.26], bath:[.75,.36], bookcase:[.6,.2], radios:[.85,.28], workbench:[.95,.35],
  tyres:[.45,.42], carLift:[1.0,2.0], toolRack:[.8,.12], altar:[.9,.4], pews:[.8,.25], organ:[.8,.4], candles:[.3,.2], fireplaceOld:[.75,.38], rack:[1.9,.45], servers:[.5,.4], labTable:[.8,.4],
  // Things to search. You walk around those named in STANDS in floors.js.
  cupboard:[.8,.33], medbox:[.45,.25], footlocker:[.67,.37], wardrobe:[.6,.32], desk:[.7,.35], safe:[.38,.36], crate:[.7,.7], cache:[.7,.7], debris:[.7,.6], salvage:[.7,.6],
};

// Same plan, other people: each has a furniture list of its own.
const likeIt = (kind, look) => ({ ...BLUEPRINTS[kind], look, floors:BLUEPRINTS[kind].floors.map(f => ({ ...f, stuff:f.stuff.map(s => [...s]), loot:f.loot.map(s => [...s]) })) });
BLUEPRINTS.oldhouse = likeIt("familyhouse", "oldhouse");
BLUEPRINTS.hillhouse = likeIt("familyhouse", "hillhouse");
BLUEPRINTS.farmstead = likeIt("familyhouse", "farmstead");

// ---------- The same building, turned to the other side of the street ----------

const FLIP_SIDE = { N:"S", S:"N", E:"E", W:"W", n:"s", s:"n", e:"e", w:"w" };
function facingNorth(plan) {
  const deep = plan.floors[0].rooms.length > 1 ? Math.max(...plan.floors.map(f => f.rooms.length)) : 1, at = j => deep - 1 - j;
  const turn = text => text.replace(/^(\d+),(\d+),(\w)/, (_, i, j, s) => `${i},${at(+j)},${FLIP_SIDE[s]}`);
  return { ...plan, north:true, floors:plan.floors.map(f => ({ ...f,
    rooms:[...f.rooms, ...Array(deep - f.rooms.length).fill(" ".repeat(f.rooms[0].length))].reverse(),
    doors:f.doors.map(turn), stairs:f.stairs && turn(f.stairs),
    loot:f.loot.map(([k, i, j, s]) => [k, i, at(j), FLIP_SIDE[s]]), stuff:f.stuff.map(([k, i, j, s]) => [k, i, at(j), FLIP_SIDE[s]]) })) };
}
for (const kind of ["apartments", "radioshop", "workshop", "familyhouse"]) BLUEPRINTS[kind + "North"] = facingNorth(BLUEPRINTS[kind]);
