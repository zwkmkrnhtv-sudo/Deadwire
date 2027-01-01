// One more floor on top of a building that is yours. The new floor is as big as the one below it, one open room
// with walls all around, and a flight of stairs leads up. Where the stairs stand is found here.
// It is kept in game.homes["Blue house"].stories: a list of { i, j, side }, where each flight starts and which way it goes.

const STOREYS={ tech:"Storeys", top:2, tools:["mallet","saw"],
  kinds:new Set(["familyhouse","oldhouse","hillhouse","farmstead","cabin","grocer","diner","store","garage","workshop","clinic","police"]) };
function oneHigher(base,{i,j,side}) {
  const top=base.floors[base.floors.length-1], level=top.level, [a,b]=SIDE_WAY[side], step={level,i,j,a,b,side}, key=(x,y,s)=>s==="N"?x+","+(y-1)+",S":s==="W"?(x-1)+","+y+",E":x+","+y+","+s;
  const have=new Set(top.squares.map(s=>s[0]+","+s[1])), room=(x,y)=>have.has(x+","+y)?NEW_ROOM:"", squares=top.squares.map(([x,y])=>[x,y,NEW_ROOM]);
  if (![[0,0],[a,b],[2*a,2*b],[-a,-b]].every(([p,q])=>room(i+p,j+q))) return base;
  const lower={...top,edges:new Map(top.edges),plan:{...top.plan,stairs:i+","+j+","+side}}, upper={level:level+1,room,squares,edges:new Map(),plan:{rooms:[],doors:[],stuff:[],loot:[]},blocks:[],hole:step};
  for (const [x,y] of squares) for (const s of "NESW") if (!room(x+SIDE_WAY[s][0],y+SIDE_WAY[s][1])) upper.edges.set(key(x,y,s),{type:"wall",outer:true,face:s,fixed:true});
  const rail=(f,x,y,s)=>{ const k=key(x,y,s); if (f.edges.get(k)?.type!=="wall") f.edges.set(k,{type:"rail",outer:false,face:s}); };
  for (const f of [lower,upper]) for (const n of [0,1]) for (const s of a?["N","S"]:["E","W"]) rail(f,i+a*n,j+b*n,s);
  rail(lower,i+a,j+b,side); rail(upper,i,j,FLIP_TO[side]);
  return {...base,floors:[...base.floors.slice(0,-1),lower,upper],stairs:[...base.stairs,step],raised:(base.raised||0)+1};
}
const raisedPlan=(base,stories)=>(stories||[]).reduce(oneHigher,base);

// ---------- Finding a place for the stairs ----------

const topFloor=house=>house.plan.floors[house.plan.floors.length-1];
// Furniture that stands on these squares: what goes when the stairs come.
function thingsOn(house,f,squares) {
  const list=[...f.plan.stuff.map((item,n)=>({item,id:item.id||partId(f.level,"s"+n)})),...f.plan.loot.map((item,n)=>({item,id:item.id||partId(f.level,"l"+n)}))];
  return list.filter(t=>{ const s=standAt(...t.item), w=Math.max(.25,s.wide), d=Math.max(.25,s.deep); Object.assign(t,{x:house.ox+s.x+f.level*PAGE,z:house.oz+s.z}); return squares.some(([x,y,r=1])=>Math.abs(s.x-x*2)<w+r-.05 && Math.abs(s.z-y*2)<d+r-.05); });
}
// The best place: two squares in a row in one room, with a free square before and behind them, no door at their sides,
// and as little furniture as possible. { i, j, side, things } or null.
function stairSpot(house) {
  const {plan}=house, f=topFloor(house), L=f.level, found=[], yours=(x,y)=>game.pieces.has((house.ox/2+x+L*PAGE/2)+","+(house.oz/2+y)), free=(x,y)=>f.room(x,y) && f.room(x,y)!==(L?"":NEW_ROOM) && !yours(x,y);
  for (const [i,j] of f.squares) for (const side of "NESW") {
    const [a,b]=SIDE_WAY[side], two=[[i,j],[i+a,j+b]];
    if (![[i-a,j-b],...two,[i+2*a,j+2*b]].every(s=>free(...s)) || [[i-a,j-b],...two].some(s=>touchesStairs(house,L,...s))) continue;
    if (plan.edgeAt(L,i,j,FLIP_TO[side]) || plan.edgeAt(L,i,j,side)) continue;
    if (two.some(s=>[...a?["N","S"]:["E","W"]].some(q=>["door","way"].includes(plan.edgeAt(L,...s,q)?.type))) || ["door","way"].includes(plan.edgeAt(L,i+a,j+b,side)?.type)) continue;
    const things=thingsOn(house,f,[...two,[i-a,j-b,.45]]);
    if (things.some(t=>isLoot(t) && !lootTaken(t))) continue;
    found.push({i,j,side,things});
  }
  const now=walkedSquares(house,plan,L);
  found.sort((p,q)=>p.things.length-q.things.length);
  return found.slice(0,10).find(({i,j,side,things})=>{      // you get to the stairs, and nobody is walled in by them
    const [a,b]=SIDE_WAY[side], then=walkedSquares(house,ownPlan(house,withStory(house,{i,j,side,things})),L), mine=[cellOf(i,j),cellOf(i+a,j+b)];
    return then.has(cellOf(i-a,j-b)) && [...now].filter(s=>!then.has(s) && !mine.includes(s)).length<2;      // one corner may be lost
  })||null;
}
// The squares of a floor you can really walk to, between the furniture, with every door open.
function walkedSquares(house,plan,level) {
  const trial={...house,plan,trial:true}, seen=new Set(), squares=new Set(), up=level && plan.stairs.find(s=>s.level===level-1), page=level*PAGE, grid=.4;
  const todo=up?[[(up.i+up.a*2)*2,(up.j+up.b*2)*2]]:plan.doors.filter(d=>d.outer && d.level===level).map(d=>[d.x,d.z]);
  while (todo.length) {
    const [x,z]=todo.pop(), key=Math.round(x/grid)+","+Math.round(z/grid), i=Math.round(x/2), j=Math.round(z/2);
    if (seen.has(key)) continue;
    seen.add(key);
    if (!plan.floors[level-plan.low].room(i,j) && !plan.doors.some(d=>d.x===x && d.z===z) || houseWall(trial,house.ox+x+page,house.oz+z,.42)) continue;
    squares.add(cellOf(i,j));
    for (const [a,b] of SIDE_CELLS) todo.push([x+a*grid,z+b*grid]);
  }
  return squares;
}
function withStory(house,{i,j,side,things}) {
  const home=changesOf(house);
  return {...home,stories:[...(home.stories||[]),{i,j,side}],gone:{...home.gone,...Object.fromEntries(things.map(t=>[t.id,1]))}};
}
const storyCost=house=>{ const n=topFloor(house).squares.length; return scaled({plank:2*n,nails:3*n,steel:Math.ceil(n/4)},game.rules.buildCost); };
const canGrowUp=house=>STOREYS.kinds.has(house.plan.kind.replace("North","")) && topFloor(house).level<STOREYS.top;
function whyNotRaise(house) {
  if (!knows(STOREYS.tech)) return "Learn "+TECHS[STOREYS.tech].name.toLowerCase()+" first";
  if (!canGrowUp(house)) return "It can't carry another floor";
  if (infectedIn(house)) return "Not while infected are inside";
  if (!stairSpot(house)) return "No room for stairs on the top floor. Take out furniture or a wall";
  return !affordable(storyCost(house))?"Need more":missingTool(STOREYS.tools)?needTool(STOREYS.tools):"";
}
function raiseHouse(house) {
  const spot=!whyNotRaise(house) && stairSpot(house);
  if (!spot || !pay(storyCost(house))) return false;
  useTools(STOREYS.tools);
  for (const t of spot.things) if (isLoot(t)) dropNode(lootNode(t));
  game.homes[house.name]=withStory(house,spot);
  planHouse(house);
  game.builds++;
  stepClear(game.hero);
  for (const c of game.crew) if (!c.away && siteInside(c.x,c.z)===house) stepClear(c,.32);
  happened("build",house.x,house.z);
  return true;
}
