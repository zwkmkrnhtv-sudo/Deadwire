// Tests of plans, of the people who know where things are, and of the trader at your gate.

function testPlans({test,expect,freshGame}) {
  const seeAll=()=>{ for (const h of HOUSES) game.seen.add(Math.floor(h.x/SEEN)+","+Math.floor(h.z/SEEN)); };
  test("A plan counts your pack and your stores, from anywhere",()=>{
    freshGame(); expect(togglePlan("piece","bench") && planned("piece","bench"),"not on the list");
    const need=priceOf("bench"), key=Object.keys(need)[0], own=()=>planNeeds({kind:"piece",key:"bench"}).find(n=>n.key===key).own;
    game.slots=emptySlots(game.slots.length); game.chest.slots=emptySlots(game.chest.slots.length); expect(own()===0,"out of nothing");
    receive({[key]:3}); game.chest.slots[0]={key,n:4}; expect(own()===7,"at home: "+own());
    Object.assign(game.hero,{x:600,z:-300}); expect(own()===7 && have(key)===3,"far away: "+own());
  });
  test("At most three plans, the newest first, and the same press takes one off",()=>{
    freshGame(); for (const kind of ["bench","fire","wall","gate"]) if (SETTINGS.pieces[kind]?.cat) togglePlan("piece",kind);
    expect(game.plans.length===PLAN.most && game.plans[0].key==="gate" && !planned("piece","bench"),JSON.stringify(game.plans));
    togglePlan("piece","gate"); expect(!planned("piece","gate"),"stays"); expect(!togglePlan("piece","nonsense") && !togglePlan("tech","nonsense"),"plans nonsense");
  });
  test("What is built, made or learned goes off the list by itself",()=>{
    freshGame(); receive({wood:400,stone:200,scrap:200,nails:90}); Object.assign(game.hero,{x:0,z:9});
    togglePlan("piece","wall"); let done=false; for (let x=3;x<9 && !done;x++) done=placePiece("wall",x,7); expect(done && !planned("piece","wall"),"still planned after building");
    const key=Object.keys(RECIPES).find(k=>!RECIPES[k].tech && !RECIPES[k].at && !RECIPES[k].tools); togglePlan("recipe",key); game.jobs=[{key,n:1,left:.01}]; updateJobs(1); expect(!planned("recipe",key),"still planned after making "+key);
    const tech=Object.keys(TECHS).find(k=>!TECHS[k].needs && !TECHS[k].find && TECHS[k].branch!=="Zombie research"); togglePlan("tech",tech); receive(techCost(tech)); expect(research(tech) && !planned("tech",tech),"still planned after learning "+tech);
  });
  test("Everything you could plan can be found, made, gathered or traded",()=>{
    freshGame(); seeAll(); for (const t of Object.keys(TECHS)) game.learned.add(t);
    const keys=new Set(); for (const [kind,s] of Object.entries(SETTINGS.pieces)) if (s.cat) planNeeds({kind:"piece",key:kind}).forEach(n=>keys.add(n.key)); for (const key in RECIPES) planNeeds({kind:"recipe",key}).forEach(n=>keys.add(n.key)); game.learned.clear(); for (const key in TECHS) planNeeds({kind:"tech",key}).forEach(n=>keys.add(n.key));
    for (const t of Object.keys(TECHS)) game.learned.add(t);
    const lost=[...keys].filter(key=>planWay({key,need:5,own:0}).text==="Explore further"); expect(!lost.length,"no way to "+lost.join(", "));
  });
  test("It leads to a building that has the thing, never to one you have emptied or not seen",()=>{
    freshGame(); Object.assign(game.hero,{x:0,z:9});
    expect(!planWay({key:"nails",need:12,own:0}).at,"knows a house nobody has seen");
    seeAll(); const way=planWay({key:"nails",need:12,own:0}); expect(way.at,"no house with nails"); const h=HOUSES.find(h=>h.name===way.at.name); expect(leftIn(h,"nails")>.1,"no nails in there");
    for (const [,at] of boxesOf(h)) game.taken.set(at,99); expect(leftIn(h,"nails")===0 && planWay({key:"nails",need:12,own:0}).at?.name!==h.name,"sends you back to an empty house");
  });
  test("Every box in every building is where the game puts it",()=>{
    freshGame(); let n=0;
    for (const h of HOUSES.slice(0,60)) for (const [kind,at] of boxesOf(h)) { const [cx,cz]=at.split(",").map(Number); growBlock(Math.floor(cx/BLOCK),Math.floor(cz/BLOCK)); const node=game.nodes.get(at); n++; expect(node?.kind===kind,h.name+" "+at+": "+kind+" is "+node?.kind); }
    expect(n>200,"only "+n);
  });
  test("Picking up something for a plan says so, and only then",()=>{
    freshGame(); game.slots=emptySlots(game.slots.length); togglePlan("piece","bench"); const cost=priceOf("bench"), [key,need]=Object.entries(cost)[0];
    receive({[key]:1}); expect(planNews({[key]:1}).includes("1 of "+need),planNews({[key]:1})); expect(planNews({berry:3})==="","talks about berries");
    receive(cost); for (const t of planTools(game.plans[0])) receive({[t]:1}); expect(/everything/.test(planNews({[key]:need})),planNews({[key]:need}));
  });
  test("People know a building you have not seen that has what you need",()=>{
    freshGame(); game.day=3; togglePlan("piece","bench"); game.plans=[]; const kind=Object.keys(SETTINGS.pieces).find(k=>SETTINGS.pieces[k].cat && SETTINGS.pieces[k].cost.nails); togglePlan("piece",kind); game.slots=emptySlots(game.slots.length);
    const p=game.folk.people.find(p=>p.group==="landing"), at=belongs(p); Object.assign(p,{x:at.x,z:at.z});
    expect(planWish(),"wishes for nothing"); const r=askWhere(p); expect(r && leftIn(HOUSES.find(h=>h.name===r.name),r.key)>.1,"no answer"); expect(!seenHouse(HOUSES.find(h=>h.name===r.name)),"you know it already");
    const text=whereText(p,r); expect(!/THING|WORD|NAME|WAY|FAR/.test(text),text); expect(leads().some(l=>l.name===r.name),"not on the map"); expect(askWhere(p)===null && askAbout(p)===null,"twice a day");
  });
  test("A trader you know comes to your gate, brings what you need, and goes before the night",()=>{
    freshGame(); game.day=5; game.elapsed=1; expect(!visitHome(),"comes to a stranger"); game.folk.groups.yard.met=2; game.houseLevel=1; game.slots=emptySlots(game.slots.length);
    const kind=Object.keys(SETTINGS.pieces).find(k=>SETTINGS.pieces[k].cat && SETTINGS.pieces[k].cost.nails); togglePlan("piece",kind);
    let came=false; for (let i=0;i<60 && !came;i++) came=visitHome(); expect(came && game.meet.kind==="visit","nobody ever comes");
    const m=game.meet, p=m.people[0], d=Math.hypot(m.x,m.z); expect(isTrader(p) && d>6 && d<30 && !siteInside(m.x,m.z),"stands at "+m.x+", "+m.z); expect(waresOf(p).some(w=>w.key==="nails"),"has no nails");
    Object.assign(game.hero,{x:0,z:0}); for (let i=0;i<8;i++) { game.played+=.5; updateMeet(.5); } expect(game.meet===m,"gone at once"); Object.assign(game.hero,{x:700,z:0}); updateMeet(.6); expect(game.meet===m,"gone because you left");
    const back=unpackGame(packGame(game)); expect(back.meet?.kind==="visit" && back.plans.length===1,"not saved");
    game.phase="night"; updateMeet(.6); expect(!game.meet,"stays for the night");
  });
  test("The first days show what the next step needs, and an old world has no plans",()=>{
    freshGame(); game.goal=GOALS.findIndex(g=>g[0]==="Build a workbench"); expect(planNow()?.key==="bench","no help with the workbench"); for (const text in GOAL_PLANS) expect(GOALS.some(g=>g[0]===text),"no such goal: "+text);
    const old=JSON.parse(packGame(game)); delete old.plans; expect(unpackGame(JSON.stringify(old)).plans.length===0,"old world");
    for (const bad of [5,[5,null,{kind:"piece"}],[{kind:"x",key:"y"}]]) expect(readPlans(bad).length===0,"reads "+JSON.stringify(bad));
  });
}
