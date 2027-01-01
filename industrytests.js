// Tests for machines that work to order, belts with corners, the depot, and companions at machines. tests.js runs them.

function testIndustry({test,expect,freshGame,oneZombie}) {
  const ready=()=>{ freshGame(); game.chest.slots=emptySlots(18); game.nodes=new Map(); game.animals=[]; game.zombies=[]; game.toSpawn=[]; game.spawnWait=1e9; game.elapsed=60; game.pieces=new Map(); game.builds++; Object.assign(game.hero,{x:0,z:40,hp:100,hunger:100}); game.slots=emptySlots(36); };
  const build=(kind,x,z,turn=0)=>{ const spec=SETTINGS.pieces[kind], rotation=turn*Math.PI/2, [mx,mz]=middleOf(kind,x,z,rotation), p={kind,cx:x,cz:z,x:mx,z:mz,hp:spec.hp,maxHp:spec.hp,rotation}; if (spec.slots) p.slots=emptySlots(spec.slots); game.pieces.set(x+","+z,p); game.builds++; return p; };
  const works=s=>{ for (let t=0;t<s;t+=.1) { game.played=(game.played||0)+.1; updateStructures(.1); } };
  const power=(kw=18,x=-2)=>{ for (let i=0;i<Math.ceil(kw/6);i++) build("solarRack",x-i%3,17-Math.floor(i/3)); const b=build("bigbank",-1,17); b.charge=1800; return b; };
  const put=(p,goods)=>{ for (const [k,n] of Object.entries(goods)) expect(!putIn(p.slots,newStack(k,n)),"no room for "+k); };
  const all=key=>[...game.pieces.values()].reduce((n,p)=>n+(p.slots?countBox(p.slots,key):0),0);

  test("Every new machine makes everything it promises, exactly once for what it takes",()=>{
    for (const kind of ["loom","vat","ammoPress","drill","furnace"]) SETTINGS.pieces[kind].makes.forEach((job,n)=>{
      ready(); power(); const m=build(kind,2,20); setMachine(m,String(n+1)); expect(m.recipe===n+1,kind+" recipe"); for (const key in {...job.needs,...job.gives}) expect(ITEMS[key],key); put(m,job.needs); works(job.time/(landPace(m)||1)+1.5);
      for (const [key,x] of Object.entries(job.gives)) expect(countBox(m.slots,key)>=x && (countBox(m.slots,key)===x || !Object.keys(job.needs).length),kind+" "+key+" "+countBox(m.slots,key)); for (const key in job.needs) expect(countBox(m.slots,key)===0,kind+" kept "+key); });
  });
  test("Belts turn corners, sort, and never lose or double a thing",()=>{
    ready(); power(); const a=build("locker",0,20), b=build("locker",3,23); put(a,{steel:10,bolts:12}); build("conveyor",0,21,0); build("conveyor",0,22,0); build("conveyor",0,23,1); build("conveyor",1,23,1); const last=build("conveyor",2,23,1), first=pieceAt(0,21);
    const route=conveyorRoute(first); expect(route && route.to===b && route.line.length===5,"line "+(route?.line.length)); expect(!conveyorRoute(last),"a tile in the middle starts a line"); pickForBelt(first,"bolts"); works(8); expect(countBox(b.slots,"bolts")>4 && countBox(b.slots,"steel")===0,"sorting"); expect(all("bolts")===12 && all("steel")===10,"lost"); pickForBelt(first,""); works(30); expect(countBox(b.slots,"bolts")===12 && countBox(b.slots,"steel")===10,"not everything arrived "+countBox(b.slots,"steel"));
    ready(); power(); build("locker",0,20); build("conveyor",0,21,0); build("conveyor",0,22,2); expect(!conveyorRoute(pieceAt(0,21)),"head to head"); ready(); build("locker",0,20); build("conveyor",0,21,0); build("conveyor",0,22,1); build("conveyor",1,22,2); build("conveyor",1,21,3); expect(!conveyorRoute(pieceAt(0,21)),"a ring");
  });
  test("A machine stops at what you ordered and goes on when some of it is used",()=>{
    ready(); power(); const m=build("press",2,20), box=build("locker",5,20); setMachine(m,"4"); m.until=25; put(m,{scrap:60}); put(box,{nails:10}); works(40); const made=all("nails"); expect(made===30,"stopped at "+made); expect(!nextJob(m),"still wants to work"); takeFrom(box.slots,"nails",10); works(8); expect(all("nails")>=25,"doesn't go on");
  });
  test("The depot fills machines, puts finished goods away, and nothing is lost or doubled",()=>{
    ready(); power(24); const d=build("depot",0,21), m=build("press",3,21), s=build("sawmill",5,21), store=build("locker",-1,24), far=build("locker",30,21); setMachine(m,"1"); put(store,{scrap:60,wood:20}); put(far,{scrap:30}); works(110);
    expect(all("steel")*6+all("scrap")===90 && all("steel")>=9,"steel "+all("steel")+" scrap "+all("scrap")); expect(all("plank")*2+all("wood")===20 && all("plank")===10,"planks "+all("plank")); expect(countBox(m.slots,"steel")<=1 && countBox(far.slots,"scrap")===30,"put away, and only what is near");
    for (const p of game.pieces.values()) if (["solarRack","bigbank"].includes(p.kind)) p.paused=true; works(3); put(store,{scrap:12}); const before=countBox(m.slots,"scrap"); works(10); expect(countBox(m.slots,"scrap")===before,"works without power");
  });
  test("The drill depends on the land, and the oil generator on oil",()=>{
    ready(); expect(richLand(0,40)>=.5 && richLand(0,40)<=2.5,"land"); let best=0, least=9; for (let x=-950;x<950;x+=60) for (let z=-950;z<950;z+=60) { const r=richLand(x,z); best=Math.max(best,r); least=Math.min(least,r); } expect(best>=1.8 && least<=1,"all land is alike: "+least+" to "+best);
    const g=build("oilgen",0,20), f=build("furnace",3,20); setMachine(f,"1"); put(f,{ore:9}); works(4); expect(!f.powered,"power from nothing"); put(g,{oil:2}); works(12); expect(f.powered || countBox(f.slots,"steel")===3,"steel "+countBox(f.slots,"steel")); expect(countBox(g.slots,"oil")===1 && g.fuel>60,"burned "+g.fuel);
  });
  test("A companion at a machine makes it faster, mends it, and needs its kit",()=>{
    const run=who=>{ ready(); power(); const m=build("press",2,20); setMachine(m,"1"); put(m,{scrap:60}); m.hp=100; if (who) { const c={name:"Echo",kind:"walker",look:3,condition:100,modules:["link","tender"],cargo:{},role:"Escort",order:"Follow",xp:0,x:4,z:42.4,angle:0,wait:0,delay:0,scan:0,path:[]}; game.crew=[c]; expect(issueOrder(c,"Tend","2,20") && c.role==="Machinist","order"); c.modules.pop(); expect(!issueOrder(c,"Tend","2,20"),"without the kit"); c.modules.push("tender"); }
      for (let t=0;t<30;t+=.1) { if (who) { game.crew[0].delay=Math.max(0,game.crew[0].delay-.1); tendStep(game.crew[0],.1); } game.played+=.1; updateStructures(.1); } return [countBox(m.slots,"steel"),m.hp]; };
    const alone=run(false), helped=run(true); expect(helped[0]>=alone[0]*1.3 && helped[1]>alone[1],"alone "+alone+" helped "+helped);
  });
  test("What a factory was doing goes on after a save, to the last piece",()=>{
    const setup=()=>{ ready(); power(24); const m=build("press",3,21); setMachine(m,"1"); m.until=50; build("depot",0,21); const s=build("locker",-1,24); put(s,{scrap:90}); build("conveyor",3,22,0); pieceAt(3,22).only="steel"; build("locker",3,23); return m; };
    setup(); works(20.05); const text=packGame(); works(30); const a=JSON.stringify(["steel","scrap"].map(all)); game=unpackGame(text); game.nodes=new Map(); expect(pieceAt(3,21).until===50 && pieceAt(3,22).only==="steel","orders are lost"); works(30); const b=JSON.stringify(["steel","scrap"].map(all)); expect(a===b,a+" and after loading "+b); expect(all("steel")*6+all("scrap")===90,"lost");
  });
}
