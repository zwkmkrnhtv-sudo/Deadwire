// Changing a building that is yours. Its floor plan stays the start of everything: what you change is written down
// next to it, by part, and the building's own plan is made from both. So walls, sight, paths and models all follow.
//
// Every part has a name that never changes, and stands under it in game.homes["Blue house"]:
//   walls["0:3,2,E"]  the east edge of square 3,2 on floor 0: { kind, style, window, leaf, fixed, hurt }
//   gone["0:s4"]      furniture number 4 of that floor (l for things to search)
//   floors["0:3,2"]   what lies on that square
//   added["0:5,2"]    a square you built onto the ground floor. Squares can be left of 0 or above it

const WALLS={
  wood:{ name:"Wooden wall", cost:{wood:6}, hp:130 },
  plank:{ name:"Plank wall", cost:{plank:3,nails:3}, hp:180 },
  brick:{ name:"Brick wall", cost:{block:4}, hp:300 },
  concrete:{ name:"Concrete wall", cost:{block:4,stone:8}, hp:420, tech:"Renovation" },
  metal:{ name:"Metal wall", cost:{sheet:3,bolts:3}, hp:520, tech:"Renovation" },
};
const PANES={
  standard:{ name:"Window", cost:{glass:1,plank:1} },
  wide:{ name:"Large window", cost:{glass:2,plank:1} },
  boarded:{ name:"Boarded window", cost:{plank:2,nails:3}, more:40 },
  barred:{ name:"Reinforced window", cost:{glass:1,sheet:1,bolts:2}, more:90, tech:"Renovation" },
};
const DOORS={
  wooden:{ name:"Wooden door", cost:{plank:3,nails:4}, blows:10 },
  metal:{ name:"Metal door", cost:{sheet:3,bolts:3}, blows:18, leaf:"metal", tech:"Renovation" },
  heavy:{ name:"Industrial door", cost:{steel:2,sheet:2,bolts:4}, blows:28, leaf:"lab", tech:"Renovation" },
  gate:{ name:"Garage door", cost:{sheet:5,bolts:4,motor:1}, blows:22, ground:true, tech:"Renovation" },
  way:{ name:"Opening without a door", cost:{plank:2}, blows:0 },
};
const FLOORING={
  wood:{ name:"Wood floor", cost:{plank:1} }, tile:{ name:"Tiles", cost:{block:1} },
  concrete:{ name:"Concrete floor", cost:{stone:2} }, metal:{ name:"Metal floor", cost:{sheet:1} },
};
// A square of a new room: a floor, plank walls on the open sides and a flat roof.
const ADDING={ cost:{plank:10,nails:10,stone:4}, reach:3, most:14 };
const RESTORE={plank:2,nails:2}, WALL_TOOLS=["mallet"];
// What you get out of old furniture. Everything else gives a little wood.
const TAKEN_APART={ sofa:{cloth:2,plank:1}, bed:{cloth:2,plank:2}, stove:{sheet:1,tube:1}, sink:{tube:1}, toilet:{tube:1}, bath:{tube:1,scrap:4}, tv:{glass:1,cable:1}, radios:{circuit:1,cable:2}, fridges:{sheet:2,motor:1}, shelves:{plank:2}, bookcase:{plank:2,papers:1},
  cabinet:{sheet:1}, lockers:{sheet:2}, counter:{plank:3}, aisle:{sheet:2}, checkout:{plank:2,circuit:1}, hospitalBed:{tube:2,cloth:1}, servers:{circuit:1,cable:2,fuse:1}, labTable:{sheet:1,glass:1}, workbench:{plank:2,nails:4}, toolRack:{plank:1,nails:3}, tyres:{scrap:4}, barrel:{sheet:1},
  carLift:{steel:2,oil:1}, rack:{tube:3,bolts:3}, booth:{cloth:1,plank:2}, trolley:{tube:1}, bars:{tube:3}, curtain:{cloth:1}, rug:{cloth:1}, plant:{fiber:2}, organ:{tube:4,plank:2}, safe:{steel:1}, locker:{sheet:1}, footlocker:{sheet:1}, wardrobe:{plank:2,cloth:1}, desk:{plank:2}, cupboard:{plank:2} };

// ---------- The building's own plan ----------

const changesOf=house=>house.home?game.cabin:game.homes[house.name];
const NEW_ROOM="+";                      // the letter of squares you added
// A building you claimed has its own plan from the start: you see what is damaged. Your cabin once you changed something.
const isChanged=(house,home)=>!!home && (!house.home || ["walls","floors","gone"].some(k=>home[k] && Object.keys(home[k]).length>0));
let planCount=0;
function ownPlan(house,home) {
  const base=raisedPlan(house.basePlan||house.plan,home.stories), edgeKey=(i,j,side)=>side==="N"?i+","+(j-1)+",S":side==="W"?(i-1)+","+j+",E":i+","+j+","+side;
  const doors=base.doors.map(d=>({...d})), plan={...base,doors,changed:true,front:base.doors.find(d=>d.type!=="door")};
  plan.floors=base.floors.map(f=>({...f,edges:new Map([...f.edges].map(([k,e])=>[k,{...e}])),clutter:undefined,gaps:undefined,shut:undefined,covers:new Map(),plan:{...f.plan,
    stuff:f.plan.stuff.map((s,n)=>Object.assign([...s],{id:partId(f.level,"s"+n),auto:s.auto})).filter(s=>!home.gone?.[s.id] && (!s.auto || home.dressed)),loot:f.plan.loot.map((s,n)=>Object.assign([...s],{id:partId(f.level,"l"+n)})).filter(s=>!home.gone?.[s.id])}}));
  const more=Object.keys(home.added||{}).map(id=>id.slice(id.indexOf(":")+1).split(",").map(Number));
  if (more.length) {
    const f=plan.floors[-plan.low], old=f.room, extra=new Set(more.map(String));
    f.squares=[...f.squares,...more.map(([i,j])=>[i,j,NEW_ROOM])];
    f.room=(i,j)=>old(i,j)||(extra.has(i+","+j)?NEW_ROOM:"");
    plan.i0=Math.min(0,...more.map(s=>s[0])); plan.j0=Math.min(0,...more.map(s=>s[1]));
    plan.w=Math.max(base.w,...more.map(s=>s[0]+1)); plan.d=Math.max(base.d,...more.map(s=>s[1]+1));
    for (const [i,j] of more) for (const side of "NESW") {
      const [a,b]=SIDE_WAY[side], key=edgeKey(i,j,side), there=f.room(i+a,j+b), now=f.edges.get(key);
      if (there===NEW_ROOM) f.edges.delete(key);
      else if (there) { if (now) { now.outer=false; const d=now.door!==undefined && doors.find(d=>d.n===now.door); if (d) { d.outer=false; if (d.type==="main") d.type="door"; } } }
      else f.edges.set(key,{type:"wall",outer:true,face:side,style:"plank",window:"none",fixed:true});
    }
  }
  plan.edgeAt=(level,i,j,side)=>plan.floors[level-plan.low]?.edges.get(edgeKey(i,j,side));
  for (const [id,c] of Object.entries(home.walls||{})) {
    const at=id.indexOf(":"), level=+id.slice(0,at), key=id.slice(at+1), f=plan.floors[level-plan.low], [i,j,side]=key.split(","), old=f?.edges.get(key);
    if (!f || old?.type==="rail" || !f.room(+i,+j) && !f.room(+i+SIDE_WAY[side][0],+j+SIDE_WAY[side][1])) continue;
    if (house.home && (touchesStairs({plan:base},level,+i,+j) || touchesStairs({plan:base},level,+i+SIDE_WAY[side][0],+j+SIDE_WAY[side][1]))) continue;      // the big cabin's stairs came later
    const [a,b]=SIDE_WAY[side], edge={...(old||{outer:false,face:side}),style:c.style||old?.style,window:c.window,fixed:!!c.fixed,hurt:c.hurt||0};
    if (["none","wall","door","gate","way","hole"].includes(c.kind) && old?.door!==undefined) { doors.splice(doors.findIndex(d=>d.n===old.door),1); delete edge.door; }
    if (c.kind==="none" && !edge.outer) { f.edges.delete(key); continue; }
    if (c.kind==="none" || c.kind==="way") Object.assign(edge,{type:"way",half:WIDE_HALF,bare:c.kind==="none"});
    if (c.kind==="hole") Object.assign(edge,{type:"way",half:DOOR_HALF,hole:true});
    if (c.kind==="wall") edge.type="wall";
    if (c.kind==="door" || c.kind==="gate") {
      Object.assign(edge,{type:"door",half:c.kind==="gate"?WIDE_HALF:DOOR_HALF,door:id});
      doors.push({n:id,own:true,level,x:+i*2+a,z:+j*2+b,side:edge.outer?edge.face:side,flat:b!==0,type:c.kind==="gate"?"gate":edge.outer?"main":"door",outer:edge.outer,leaf:DOORS[c.leaf]?.leaf,blows:DOORS[c.kind==="gate"?"gate":c.leaf]?.blows});
      if (edge.outer) { const d=doors[doors.length-1], [p,q]=SIDE_WAY[d.side]; d.x=+i*2+a; d.z=+j*2+b; if (p*a+q*b===0) d.side=side; }
    }
    f.edges.set(key,edge);
  }
  for (const f of plan.floors) for (const [key,e] of f.edges) e.worn=e.type==="wall" && !e.fixed && isWorn(house,f.level,key);
  plan.open=[...plan.floors[-plan.low].edges.values()].some(e=>e.outer && e.type==="way");
  for (const [id,style] of Object.entries(home.floors||{})) { const at=id.indexOf(":"); plan.floors[+id.slice(0,at)-plan.low]?.covers.set(id.slice(at+1),style); }
  for (const f of plan.floors) {
    f.blocks=[...(f.fixedBlocks||[])];
    for (const [model,i,j,side] of [...f.plan.stuff,...f.plan.loot.filter(([kind])=>STANDS.has(kind))]) { const s=standAt(model,i,j,side); if (s.wide) f.blocks.push([s.x,s.z,s.wide,s.deep]); }
  }
  return plan;
}
// Gives a building the plan that belongs to this game: its own when you changed it, the usual one otherwise.
function planHouse(house) {
  house.basePlan||=house.plan; house.baseKind||=house.kind;
  const home=changesOf(house);
  house.plan=isChanged(house,home)?ownPlan(house,home):house.basePlan;
  const before=house.kind;
  house.kind=isChanged(house,home)?house.baseKind+"@"+(++planCount):house.baseKind;
  if (house.kind!==house.baseKind) layouts[house.kind]=house.plan;
  if (before!==house.baseKind && before!==house.kind) delete layouts[before];
  if (before!==house.kind) house.oldKind||=before;
  measure(house);
  house.ways=new Map(); house.ivy=null; house.wild=null; house.marks=null;
}
let plannedFor=null;
function planHouses() {                  // another world was opened
  if (plannedFor===game) return;
  plannedFor=game;
  for (const house of [...HOUSES,...HOMES]) if (house.basePlan && house.plan!==house.basePlan || isChanged(house,changesOf(house))) planHouse(house);
}

// ---------- Picking a part ----------

const edgeName=(house,level,key)=>partId(level,key);
const yourHouse=()=>{                    // the one you are in, or stand next to
  const {x,z}=game.hero, h=buildingHere() || !levelOf(x) && houseAround(x,z,7);
  if (h && !h.home) return claimed(h)?h:null;
  return Math.abs(flatX(x))<6 && Math.abs(z+2)<8 && levelOf(x)>=0?homeNow():null;
};
function touchesStairs(house,level,i,j) {
  const f=floorOf(house,level), on=s=>s && [0,1].some(k=>i===s.i+s.a*k && j===s.j+s.b*k);
  return on(f?.hole) || !!f?.plan.stairs && on(house.plan.stairs.find(s=>s.level===level));
}
// The part closest to where you point: furniture, then a wall or the line between two squares, then the floor.
// What lies flat or hangs on the wall has no size of its own to walk around, but you can still point at it: where each one is
// really drawn, seen from its own spot. left, right, back, front.
const LIES={ curtain:[-.09,.04,-.9,.9], bars:[-.95,.95,-.08,.08], stools:[-1.39,1.39,-.25,.25], rug:[-1.25,1.25,-.88,.88], braidedRug:[-1.1,1.1,-1.1,1.1], cartDown:[-.44,.55,-.54,.5], radiator:[-.53,.71,-.58,-.37],
  shoePile:[-.55,.59,-.58,-.22], bagsLeft:[-.51,.55,-.58,-.12], paperDrift:[-.69,.7,-.73,.02], wallPipes:[-.45,.42,-.6,-.36], runner:[-.48,.48,-1.29,1.32], plasterFall:[-.59,.8,-.47,.52] };
function partBox(item) {                 // the middle and half the size of a thing, inside its building
  const s=standAt(...item), lies=LIES[item[0]];
  if (!lies) return {x:s.x,z:s.z,w:Math.max(.35,s.wide),d:Math.max(.35,s.deep)};
  const [a,b,c,e]=lies, mx=(a+b)/2, mz=(c+e)/2, cos=Math.round(Math.cos(s.yaw)), sin=Math.round(Math.sin(s.yaw));
  return {x:s.x+mx*cos+mz*sin,z:s.z-mx*sin+mz*cos,w:cos?(b-a)/2:(e-c)/2,d:cos?(e-c)/2:(b-a)/2,flat:true};
}
function partAt(house,x,z) {
  const level=levelOf(x), f=floorOf(house,level), lx=flatX(x)-house.ox, lz=z-house.oz, i=Math.round(lx/2), j=Math.round(lz/2);
  if (!f) return null;
  const things=[...f.plan.stuff.map((s,n)=>[s,"s"+n]),...f.plan.loot.map((s,n)=>[s,"l"+n])];
  const dx=lx-i*2, dz=lz-j*2, side=Math.abs(dx)>Math.abs(dz)?dx>0?"E":"W":dz>0?"S":"N", off=Math.max(Math.abs(dx),Math.abs(dz));
  const edgeHere=()=>{
    const [a,b]=SIDE_WAY[side], key=side==="N"?i+","+(j-1)+",S":side==="W"?(i-1)+","+j+",E":i+","+j+","+side, edge=f.edges.get(key);
    if ((f.room(i,j) || f.room(i+a,j+b)) && edge?.type!=="rail" && (edge || f.room(i,j) && f.room(i+a,j+b))) return {type:"edge",house,level,id:partId(level,key),key,edge,i,j,side,x:house.ox+i*2+a+level*PAGE,z:house.oz+j*2+b};
    return null;
  };
  // The smallest thing under the finger counts, so the table comes before the rug it stands on.
  const thingHere=(room,only)=>{
    let best=null, size=1e9;
    for (const [item,n] of things) {
      const b=partBox(item), big=b.w*b.d;
      if (only && !b.flat || Math.abs(lx-b.x)>=b.w+room || Math.abs(lz-b.z)>=b.d+room || big>=size) continue;
      size=big; best={type:"stuff",house,level,id:item.id||partId(level,n),item,x:house.ox+b.x+level*PAGE,z:house.oz+b.z,w:b.w,d:b.d};
    }
    return best;
  };
  // Right on the line it's the wall, even with a cupboard in front of it. Only what hangs on the wall itself comes first.
  const wall=off>.72 && (thingHere(.03,true) || edgeHere());
  if (wall) return wall;
  const thing=thingHere(.1);
  if (thing) return thing;
  const line=off>.52 && edgeHere();
  if (line) return line;
  if (!level && !house.home && !f.room(i,j) && Object.values(SIDE_WAY).some(([a,b])=>f.room(i+a,j+b))) return {type:"lot",house,level,id:partId(0,i+","+j),i,j,x:house.ox+i*2,z:house.oz+j*2};
  return f.room(i,j)?{type:"floor",house,level,id:partId(level,i+","+j),i,j,x:house.ox+i*2+level*PAGE,z:house.oz+j*2}:null;
}

// ---------- What you can do with it ----------

const styleOf=(house,edge)=>edge?.style||OLD_WALLS[baseKind(house.baseKind||house.kind)]||"wood";
const OLD_WALLS={ clinic:"concrete", lab:"concrete", police:"brick", grocer:"brick", apartments:"brick", radioshop:"brick", store:"brick", diner:"metal", workshop:"metal", garage:"metal", warehouse:"metal" };
const wallHp=(house,level,key,edge)=>(WALLS[styleOf(house,edge)].hp+(PANES[edge.window]?.more||0))*(isWorn(house,level,key) && !edge.fixed?.55:1);
const wornPart=p=>p.type==="edge" && p.edge?.type==="wall" && isWorn(p.house,p.level,p.key) && !p.edge.fixed;
function partInfo(p) {                   // its name, and how it is
  if (p.type==="stuff") return {name:THING_NAMES[p.item[0]]||p.item[0].replace(/([A-Z])/g," $1").toLowerCase().replace(/^./,c=>c.toUpperCase()),state:"Old furniture"};
  if (p.type==="lot") return {name:"Free ground",state:"Next to your building"};
  if (p.type==="floor") return {name:FLOORING[floorOf(p.house,p.level).covers?.get(p.i+","+p.j)]?.name||"Old floor",state:roomAt(p.house,p.level,p.i,p.j)?.name||""};
  const e=p.edge;
  if (!e) return {name:"Nothing here yet",state:"A wall or a door fits between these squares"};
  if (e.hole) return {name:"Broken wall",state:"Anyone can walk in"};
  if (e.type==="way") return {name:e.bare?"Open side":"Opening",state:"No door"};
  if (e.type==="door") { const d=p.house.plan.doors.find(d=>d.n===e.door); return {name:d?.type==="gate"?"Garage door":DOORS[Object.keys(DOORS).find(k=>DOORS[k].leaf===d?.leaf && d?.leaf)||"wooden"].name,state:`Holds ${d?.blows||DOOR_BLOWS[d?.outer?"outer":"inner"]} blows`}; }
  const hp=wallHp(p.house,p.level,p.key,e), left=Math.max(0,hp-(e.hurt||0));
  return {name:WALLS[styleOf(p.house,e)].name+(e.window && e.window!=="none"?" with a "+PANES[e.window].name.toLowerCase():""),state:(wornPart(p)?"Damaged":e.fixed?"As good as new":"In good shape")+` · Strength ${Math.round(left)} of ${Math.round(hp)}`};
}
const THING_NAMES={ s:"", hospitalBed:"Hospital bed", palletLoad:"Loaded pallet", palletStack:"Pallets", bayMarks:"Floor marks", cart:"Shopping cart", cartDown:"Shopping cart", fruitStand:"Fruit stand", tableSet:"Table and chairs", tv:"Television", fridges:"Fridges", bath:"Bathtub", radios:"Radios", mail:"Letter boxes", bars:"Bars", crates:"Boxes", rack:"Pallet rack", medbox:"Medicine cabinet", cache:"Parts crate", labTable:"Lab table", carLift:"Car lift", toolRack:"Tool rack", booth:"Booth", fireplaceOld:"Old fireplace", pews:"Pews" };
// Everything that is possible: [{id, name, cost, tools, no}]. no says why it can't be done right now.
function partOptions(p) {
  const list=[], add=(id,name,cost={},more={})=>list.push({id,name,cost:scaled(cost,game.rules.buildCost),tools:WALL_TOOLS,...more});
  if (p.type==="stuff") {
    const full=p.item && isLoot(p) && !lootTaken(p);
    if (p.item[0]==="doubleBed") return [{id:"",name:"You sleep here",cost:{},tools:[],no:"Yours"}];
    add("remove","Take it apart",{},{gives:TAKEN_APART[p.item[0]]||{wood:3},no:full?"Search it first":""});
  } else if (p.type==="lot") {
    add("room","Add to the building",ADDING.cost,{about:"A floor, walls and a flat roof. Then open the wall between with a door"});
  } else if (p.type==="floor") {
    if (changesOf(p.house).added?.[p.id]) add("remove","Take this part down",{},{gives:scaled(ADDING.cost,.5)});
    for (const [k,f] of Object.entries(FLOORING)) {
    const squares=roomSquares(p), covers=floorOf(p.house,p.level).covers, left=squares.filter(([i,j])=>covers?.get(i+","+j)!==k).length;
    add("floor:"+k,f.name+" in this room",scaled(f.cost,left/2),{no:left?"":"Is there already"});
    }
  } else {
    const e=p.edge, outer=!!e?.outer, up=p.level>0, cellar=p.level<0, stairs=touchesStairs(p.house,p.level,p.i,p.j) || touchesStairs(p.house,p.level,p.i+SIDE_WAY[p.side][0],p.j+SIDE_WAY[p.side][1]);
    if (p.house.home && outer && (game.houseLevel||0)<2) return [{id:"",name:"The outer walls get better with the next steps of your cabin, in the build menu",cost:{},tools:[],no:"Later"}];
    if (p.house.home && outer && e.type==="door") return [{id:"",name:"Your front door stays where it is",cost:{},tools:[],no:"Stays"}];
    if (stairs) return [{id:"",name:"The stairs need this side as it is",cost:{},tools:[],no:"Stairs"}];
    if (wornPart(p) || e?.hurt>0 || e?.hole) add("fix",e.hole?"Close the hole":"Restore",e.hole?{plank:4,nails:4}:RESTORE);
    for (const [k,w] of Object.entries(WALLS)) if (e?.type!=="wall" || styleOf(p.house,e)!==k) add("wall:"+k,w.name,w.cost,{about:p.house.home && outer?"":"Strength "+w.hp,no:knows(w.tech)?"":"Learn "+TECHS[w.tech].name.toLowerCase()});
    if (outer && e.type==="wall" && !cellar) { for (const [k,w] of Object.entries(PANES)) if (e.window!==k) add("window:"+k,w.name,w.cost,{no:knows(w.tech)?"":"Learn "+TECHS[w.tech].name.toLowerCase()}); if (e.window!=="none" && (e.window || e.seenWindow!==false)) add("window:none","Close the window",{plank:2,nails:2}); }
    if (!(outer && (up || cellar || p.house.home))) for (const [k,d] of Object.entries(DOORS)) if (!d.ground || p.level===0 && !p.house.home) add((k==="gate"?"gate:":k==="way"?"way:":"door:")+k,d.name,d.cost,{about:d.blows?"Holds "+d.blows+" blows":"",no:knows(d.tech)?"":"Learn "+TECHS[d.tech].name.toLowerCase()});
    if (e && !(outer && (up || cellar || p.house.home)) && !e.bare) add("remove",e.type==="door"?"Remove the door and its wall":"Remove",{},{gives:e.style?scaled(WALLS[e.style].cost,.5):{wood:2}});
  }
  for (const o of list) o.no||=whyNotChange(p,o.id) || (!affordable(o.cost)?"Need more":missingTool(o.tools)?needTool(o.tools):"");
  return list;
}
const isLoot=p=>p.id.split(":")[1][0]==="l";
const lootNode=p=>[...game.nodes.values()].find(n=>n.kind===p.item[0] && Math.hypot(n.x-p.x,n.z-p.z)<.4);
const lootTaken=p=>{ const n=lootNode(p); return !n || !!n.returnDay; };
// The squares of the room around a square: as far as you can walk without a wall or a door.
function roomSquares(p) {
  const f=floorOf(p.house,p.level), seen=new Set(), list=[], todo=[[p.i,p.j]];
  while (todo.length) {
    const [i,j]=todo.pop(), key=i+","+j;
    if (seen.has(key) || !f.room(i,j)) continue;
    seen.add(key); list.push([i,j]);
    for (const side in SIDE_WAY) { const e=p.house.plan.edgeAt(p.level,i,j,side); if (!e || e.type==="rail") todo.push([i+SIDE_WAY[side][0],j+SIDE_WAY[side][1]]); }
  }
  return list;
}

// ---------- Doing it ----------

// The changes with this one added, not yet done.
function withChange(p,id) {
  const home=changesOf(p.house), [what,how]=id.split(":"), old=home.walls?.[p.id]||{}, walls={...home.walls}, next={...home,walls};
  const e=p.edge;
  if (what==="room") return {...home,added:{...home.added,[p.id]:1}};
  if (p.type==="floor" && what==="remove") { const added={...home.added}; delete added[p.id]; return {...home,added}; }
  if (p.type==="stuff") return {...home,gone:{...home.gone,[p.id]:1}};
  if (what==="floor") return {...home,floors:{...home.floors,...Object.fromEntries(roomSquares(p).map(([i,j])=>[partId(p.level,i+","+j),how]))}};
  if (what==="fix") walls[p.id]=e.hole?{kind:"wall",style:old.style,window:"none",fixed:true}:{...old,fixed:true,hurt:0};
  if (what==="wall") walls[p.id]={kind:"wall",style:how,window:e?.type==="wall"?old.window:"none",fixed:true};
  if (what==="window") walls[p.id]={...old,window:how,fixed:true,hurt:0};
  if (what==="door") walls[p.id]={kind:"door",style:e?.style||old.style,leaf:how};
  if (what==="gate") walls[p.id]={kind:"gate",style:e?.style||old.style,leaf:"gate"};
  if (what==="way") walls[p.id]={kind:"way",style:e?.style||old.style};
  if (what==="remove") walls[p.id]={kind:"none"};
  return next;
}
// How many squares somebody from the street can reach through doors and openings.
function squaresReached(house,plan) {
  const field=wayField({...house,plan,ways:new Map(),trial:true},0,-1,-1);
  let n=0;
  for (const f of plan.floors) for (const [i,j] of f.squares) if (field.has(wayKey({plan},f.level,i,j))) n++;
  return n;
}
function whyNotChange(p,id) {
  if (id==="room") return whyNotRoomHere(p);
  if (p.type==="floor" && id==="remove") {
    const cx=p.house.ox/2+p.i, cz=p.house.oz/2+p.j, on=who=>!levelOf(who.x) && Math.abs(who.x-p.x)<1.4 && Math.abs(who.z-p.z)<1.4;
    if (game.pieces.has(cx+","+cz)) return "Something stands on it";
    if (on(game.hero) || game.zombies.some(on) || game.crew.some(c=>!c.away && on(c))) return "Someone is there";
    return squaresReached(p.house,ownPlan(p.house,withChange(p,id)))<squaresReached(p.house,p.house.plan)-1?"The rest would be cut off":"";
  }
  if (!id || p.type!=="edge") return "";
  const what=id.split(":")[0];
  if (!["wall","door","gate","fix"].includes(what) && !(what==="way" && !p.edge)) return "";
  if (p.edge?.type==="wall" && what!=="door" && what!=="gate") return "";
  const [a,b]=SIDE_WAY[p.side], on=who=>levelOf(who.x)===p.level && Math.abs(who.x-p.x)<(a?.55:1.1) && Math.abs(who.z-p.z)<(b?.55:1.1);
  if (p.house.home && !p.edge?.outer && !p.level && HOME_BLOCKS.some(([x,z,w,d],n)=>homeBlockStands(n) && Math.abs(x-p.x)<w+(a?.12:.95) && Math.abs(z-p.z)<d+(a?.95:.12))) return "Furniture in the way";
  if ((what!=="fix" || p.edge?.hole) && (on(game.hero) || game.zombies.some(on) || game.crew.some(c=>!c.away && on(c)))) return "Someone is there";
  if (what==="door" || what==="gate" || what==="way") {
    const lx=flatX(p.x)-p.house.ox, lz=p.z-p.house.oz;
    if (floorOf(p.house,p.level).blocks.some(([x,z,w,d])=>Math.abs(x-lx)<w+(a?.9:.35) && Math.abs(z-lz)<d+(a?.35:.9))) return "Furniture in the way";
    if ([[0,0],[a,b]].some(([s,t])=>game.pieces.has(((p.house.ox/2+p.i+s)+p.level*PAGE/2)+","+(p.house.oz/2+p.j+t)))) return "Something you built is in the way";
    return "";
  }
  return squaresReached(p.house,ownPlan(p.house,withChange(p,id)))<squaresReached(p.house,p.house.plan)?"That closes off a room. Use a door":"";
}
// Can the building grow onto this square?
function whyNotRoomHere(p) {
  const {house,i,j,x,z}=p, {plan}=house, cx=x/2, cz=z/2, [w,d]=[Math.max(plan.w,i+1)-Math.min(plan.i0,i),Math.max(plan.d,j+1)-Math.min(plan.j0,j)];
  if (!inLand(landOf(house.name),x-.9,z-.9) || !inLand(landOf(house.name),x+.9,z+.9)) return "Beyond your land";
  if (!knows("Expansion")) return "Learn "+TECHS.Expansion.name.toLowerCase();
  if (i< -ADDING.reach || j< -ADDING.reach || i>=plan.baseW+ADDING.reach || j>=plan.baseD+ADDING.reach || Math.max(w,d)>ADDING.most) return "Too far from the building";
  const front=(house.basePlan||house.plan).doors.find(d=>d.type!=="door"), [a,b]=SIDE_WAY[front.side];
  if (Math.abs(front.x+a-i*2)<(b?3:1) && Math.abs(front.z+b-j*2)<(a?3:1)) return "Keep the front door free";
  if (game.pieces.has(cx+","+cz) || ["base","roof"].some(l=>game.layers.has(l+":"+cx+","+cz)) || [[cx,cz,"x"],[cx,cz,"z"],[cx-1,cz,"x"],[cx,cz-1,"z"]].some(([a,b,s])=>game.edges.has(a+","+b+","+s))) return "Something you built is in the way";
  const node=game.nodes.get(cx+","+cz);
  if (node && !node.returnDay && NODE_RADIUS[node.kind]) return "Clear it first";
  const flat=landHeight(house.x,house.z);
  if ([[1,1],[1,-1],[-1,1],[-1,-1]].some(([a,b])=>Math.abs(landHeight(x+a,z+b)-flat)>.14)) return "The ground is too steep";
  if (solidAt(x,z,.9) || placeWall(x,z)) return "Something is in the way";
  const on=who=>!levelOf(who.x) && Math.abs(who.x-x)<1.4 && Math.abs(who.z-z)<1.4;
  return on(game.hero) || game.zombies.some(on) || game.crew.some(c=>!c.away && on(c))?"Someone is there":"";
}
// Wrecks, silos and other things of the big places.
const placeWall=(x,z)=>!!PLACES[placeAt(x,z)]?.blocks.some(([bx,bz,w,d])=>Math.abs(x-bx)<w+1 && Math.abs(z-bz)<d+1);
function changePart(p,id) {
  const option=partOptions(p).find(o=>o.id===id);
  if (!option || option.no) return false;
  if (option.gives && !receive(option.gives)) return false;
  pay(option.cost); useTools(option.tools);
  if (p.type==="stuff" && isLoot(p)) dropNode(lootNode(p));
  if (id==="room") dropNode(game.nodes.get(p.x/2+","+p.z/2));
  if (p.type==="edge" && /^(remove$|wall:|door:|gate:|way:)/.test(id)) {
    if (p.edge?.door!==undefined) game.openDoors.delete(doorKey(p.house,p.edge.door));
    game.openDoors.delete(doorKey(p.house,p.id)); // a newly fitted door starts shut
  }
  const home=withChange(p,id);
  if (p.house.home) { game.cabin=home; HOMES.forEach(planHouse); } else { game.homes[p.house.name]=home; planHouse(p.house); }
  game.builds++;
  stepClear(game.hero);
  happened(id==="remove"?"remove":"build",p.x,p.z);
  return true;
}
function dropNode(node) {                // a thing to search that you took apart
  if (!node) return;
  for (const [key,n] of game.nodes) if (n===node) game.nodes.delete(key);
  for (const list of land.blocks.values()) { const at=list.findIndex(n=>n===node || n.kind===node.kind && n.x===node.x && n.z===node.z); if (at>=0) { list.splice(at,1); return; } }
}

// ---------- Walls that give way ----------

// The infected break walls of a building that is yours when no door is on their way.
function beatWall(zombie) {
  const house=houseAround(zombie.x,zombie.z,1);
  if (!house || house.home || !claimed(house)) return false;
  const level=levelOf(zombie.x), f=floorOf(house,level), [i,j]=houseCell(house,zombie.x,zombie.z), dx=Math.sin(zombie.angle), dz=Math.cos(zombie.angle), side=Math.abs(dx)>Math.abs(dz)?dx>0?"E":"W":dz>0?"S":"N";
  const key=side==="N"?i+","+(j-1)+",S":side==="W"?(i-1)+","+j+",E":i+","+j+","+side, edge=f?.edges.get(key), [a,b]=SIDE_WAY[side];
  if (edge?.type!=="wall" || edge.outer && level) return false;
  if (zombie.wait>0) return true;
  zombie.wait=1;
  const home=changesOf(house), id=partId(level,key), old=home.walls?.[id]||{}, hurt=(old.hurt||0)+SETTINGS.zombies[zombie.kind].breaks*game.rules.enemies, x=house.ox+i*2+a+level*PAGE, z=house.oz+j*2+b;
  home.walls||={};
  if (hurt>=wallHp(house,level,key,edge)) {
    home.walls[id]={kind:"hole",style:edge.style};
    planHouse(house); game.builds++;
    happened("doorbreak",x,z,{inside:siteInside(game.hero.x,game.hero.z)===house,wall:true});
  } else {
    home.walls[id]={...old,hurt}; edge.hurt=hurt;
    happened("pound",x,z,{inside:siteInside(game.hero.x,game.hero.z)===house,first:hurt<20,metal:styleOf(house,edge)==="metal"});
  }
  return true;
}
