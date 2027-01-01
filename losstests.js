// Nothing vanishes and nothing doubles: thousands of random moves with everything that can hold, make or carry things.
// Every item gets a weight. What is made weighs as much as what went into it, so the sum may never change. tests.js runs this.

function testLoss({test,expect,freshGame}) {
  const made={ nails:["press",4], gears:["press",2], sheet:["press",5], steel:["press",1], plank:["sawmill",1], block:["sawmill",2] };
  const scene=seed=>{
    let s=seed; const roll=n=>{ s=(s*1103515245+12345)%2147483648; return Math.floor(s/65536)%n; }, pick=list=>list[roll(list.length)];
    freshGame(); game.drops=[]; game.jobs=[]; game.zombies=[]; game.toSpawn=[]; game.spawnWait=1e9; game.nodes=new Map(); game.pieces=new Map(); game.builds++; game.phase="day"; game.elapsed=30; game.crew=[];
    Object.assign(game.hero,{x:4,z:40,hp:100,hunger:100}); for (const t of ["Lines","Stocknet","Grid","Gunsmithing","Precision","Tailoring","Medicine"]) if (TECHS[t]) game.learned.add(t);
    const build=(kind,x,z,turn=0,more={})=>{ const spec=SETTINGS.pieces[kind], rotation=turn*Math.PI/2, [mx,mz]=middleOf(kind,x,z,rotation), p={kind,cx:x,cz:z,x:mx,z:mz,hp:spec.hp,maxHp:spec.hp,rotation,...more}; if (spec.slots) p.slots=emptySlots(spec.slots); game.pieces.set(x+","+z,p); game.builds++; return p; };
    for (let i=0;i<4;i++) build("solarRack",-i,17); build("bigbank",1,17).charge=1500; build("bench",3,21); build("locker",1,20); build("crate" in SETTINGS.pieces?"crate":"locker",4,20); build("press",-1,20); build("sawmill",-3,20); build("conveyor",0,20,3); build("conveyor",-1,21,0); build("conveyor",-1,22,1); build("partsBin",0,22); build("depot",-4,22);
    game.slots=emptySlots(pocketsNow()); game.chest.slots=emptySlots(18); game.gear={head:null,torso:null,legs:null,feet:null,back:null,extra:null};
    for (const [k,n] of Object.entries({wood:60,scrap:70,stone:20,fiber:20,hide:10,cloth:12,nails:30,glue:3,rope:2,herb:9,cleaner:4,rounds:30,bolts:12})) putIn(game.slots,newStack(k,n),SETTINGS.belt);
    const gun={...newStack("pistol"),load:4,life:77}; putIn(game.slots,gun,SETTINGS.belt); for (const k of ["dot","bag","club","hammer","wool","helmet","smallmag","gunlamp"]) if (ITEMS[k]) putIn(game.slots,newStack(k),SETTINGS.belt);
    return { roll, pick };
  };
  // Hand recipes that only take things from the list above, and give one kind of thing.
  const hand=["bandage","rope","cloth","stake","antiseptic","arrow","torch","patch"].filter(key=>RECIPES[key] && madeBy(key)===key);
  const weights={};
  const base={ wood:2, scrap:3, stone:5, fiber:7, hide:11, herb:13, cleaner:17, glue:19, bolts:23, rounds:29, ore:31 };
  const weigh=key=>{
    if (weights[key]!==undefined) return weights[key];
    const m=made[key]; let job=null; if (m) job=SETTINGS.pieces[m[0]].makes.find(j=>j.gives[key]);
    if (job) return weights[key]=Object.entries(job.needs).reduce((n,[k,v])=>n+weigh(k)*v,0)/job.gives[key];
    return weights[key]=base[key]??(100+Object.keys(ITEMS).indexOf(key)*.37);
  };
  const stackWeight=s=>s?weigh(s.key)*s.n+(s.load?weigh(ITEMS[s.key].gun.ammo)*s.load:0)+Object.values(s.on||{}).reduce((n,k)=>n+(k?weigh(k):0),0):0;
  const total=()=>{
    const boxes=[game.slots,Object.values(game.gear),game.chest.slots,...[...game.pieces.values()].filter(p=>p.slots).map(p=>p.slots),...game.drops.map(d=>d.slots)];
    let n=boxes.flat().reduce((sum,s)=>sum+stackWeight(s),0);
    for (const job of game.jobs) n+=Object.entries(RECIPES[job.key].needs).reduce((sum,[k,v])=>sum+weigh(k)*v,0)*job.n;
    for (const p of game.pieces.values()) if (p.job && SETTINGS.pieces[p.kind].makes && p.spent) n+=Object.entries(SETTINGS.pieces[p.kind].makes[p.job-1].needs).reduce((sum,[k,v])=>sum+weigh(k)*v,0);
    return n;
  };
  const lives=()=>[game.slots,Object.values(game.gear),game.chest.slots,...[...game.pieces.values()].filter(p=>p.slots).map(p=>p.slots),...game.drops.map(d=>d.slots)].flat().filter(s=>s?.life!==undefined).map(s=>s.key+s.life).sort().join();

  test("Eight thousand random moves lose and double nothing",()=>{
    for (let seed=1;seed<=8;seed++) {
      const { roll, pick }=scene(seed*7919); let lastWeight=total(), lastLives=lives(); const log=[];
      const boxes=()=>[game.slots,game.chest.slots,...[...game.pieces.values()].filter(p=>p.slots).map(p=>p.slots)];
      const ops={
        move:()=>{ const a=pick(boxes()), b=pick(boxes()); moveStack(roll(a.length),roll(b.length),a,b); },
        split:()=>{ const a=pick(boxes()); splitStack(roll(a.length),a); },
        sort:()=>{ const a=pick(boxes()); sortSlots(a,a===game.slots?SETTINGS.belt:0); },
        send:()=>{ const a=pick(boxes()), b=pick(boxes()); if (a!==b) sendStack(roll(a.length),a,b); },
        stash:()=>stashMatching(pick(boxes().slice(1))),
        drop:()=>dropStack(roll(game.slots.length)),
        take:()=>{ if (game.drops.length) takeDrop(pick(game.drops)); },
        wear:()=>wear(roll(game.slots.length)),
        off:()=>takeOff(pick(Object.keys(game.gear))),
        mount:()=>{ const g=game.slots.find(isGun); if (g) mountPart(g,roll(game.slots.length)); },
        unmount:()=>{ const g=game.slots.find(isGun); if (g) unmount(g,pick(["sight","muzzle","under","side","mag"])); },
        unload:()=>{ const g=game.slots.find(isGun); if (g) unloadGun(g); },
        machine:()=>{ const p=pick([...game.pieces.values()].filter(p=>SETTINGS.pieces[p.kind].makes)); if (p.kind==="press") setMachine(p,String(pick([1,2,4,5]))); setMachine(p,"pause"); if (roll(3)) setMachine(p,"pause"); setOrder(p,pick(ORDERS)); },
        belt:()=>pickForBelt(pick([...game.pieces.values()].filter(p=>p.kind==="conveyor")),pick(["","scrap","steel","nails"])),
        time:()=>{ for (let i=0,n=1+roll(30);i<n;i++) { game.played=(game.played||0)+.1; updateStructures(.1); } },
        save:()=>{ const nodes=game.nodes; game=unpackGame(packGame()); game.nodes=new Map(); game.zombies=[]; },
      };
      const names=Object.keys(ops);
      for (let i=0;i<1000;i++) {
        const name=pick(names); log.push(name); ops[name]();
        const now=total(), life=lives();
        expect(Math.abs(now-lastWeight)<1e-6,"seed "+seed+", move "+i+" ("+name+"): "+lastWeight+" became "+now+" after "+log.slice(-4));
        expect(life===lastLives,"seed "+seed+", move "+i+" ("+name+") changed how worn things are: "+lastLives+" > "+life);
      }
    }
  });
  test("Making things, changing your mind and loading in between lose and double nothing",()=>{
    for (let seed=1;seed<=6;seed++) {
      const { roll, pick }=scene(seed*104729); const list=Object.keys(RECIPES).filter(key=>!RECIPES[key].tools && knows(RECIPES[key].tech)), out={};
      // Here every job is followed by itself: what is paid, what comes back, and what comes out.
      const count=()=>{ const all={}; const add=s=>{ if (s) all[s.key]=(all[s.key]||0)+s.n; }; [game.slots,game.chest.slots,...[...game.pieces.values()].filter(p=>p.slots).map(p=>p.slots),...game.drops.map(d=>d.slots)].flat().forEach(add); return all; };
      const plus=(a,b,f=1)=>{ for (const k in b) a[k]=(a[k]||0)+b[k]*f; return a; }, same=(a,b)=>[...new Set([...Object.keys(a),...Object.keys(b)])].every(k=>(a[k]||0)===(b[k]||0));
      for (const p of game.pieces.values()) p.paused=true;
      let want=count();
      for (let i=0;i<500;i++) {
        const what=roll(5);
        if (what<2) { const key=pick(list), n=1+roll(3); if (beginRecipe(key,n)) plus(want,scaled(RECIPES[key].needs,n),-1); }
        else if (what===2 && game.jobs.length) { const at=roll(game.jobs.length), job={...game.jobs[at]}; if (cancelJob(at)) plus(want,scaled(RECIPES[job.key].needs,job.n)); }
        else if (what===3) { const before=game.jobs.map(j=>[j.key,j.n]), first=game.jobs[0]; updateJobs(1+roll(4)); if (first && (game.jobs[0]!==first || first.n<before[0][1])) plus(want,{[madeBy(before[0][0])]:RECIPES[before[0][0]].makes||1}); }
        else if (what===4) { const nodes=game.nodes; game=unpackGame(packGame()); game.nodes=new Map(); }
        const now=count(); expect(same(now,want),"seed "+seed+", step "+i+" kind "+what+": "+JSON.stringify(Object.keys({...now,...want}).filter(k=>(now[k]||0)!==(want[k]||0)).map(k=>[k,want[k],now[k]])));
      }
    }
  });
  test("What is in a store or a machine lies on the ground when they break it",()=>{
    for (const kind of ["locker","press","depot","oilgen"]) { scene(3); const p=[...game.pieces.values()].find(p=>p.kind===kind) || (()=>{ const [x,z]=middleOf(kind,8,20), q={kind,cx:8,cz:20,x,z,hp:5,maxHp:5,rotation:0,slots:emptySlots(3)}; game.pieces.set("8,20",q); game.builds++; return q; })(); putIn(p.slots,newStack("oil",3)); putIn(p.slots,newStack("steel",2)); hurtPiece(p,9999); updateStructures?.(.1); const ground=game.drops.flatMap(d=>d.slots).reduce((n,s)=>n+(s.key==="oil"||s.key==="steel"?s.n:0),0); expect(![...game.pieces.values()].includes(p),kind+" stands"); expect(ground===5,kind+" left "+ground); }
  });
  test("A horde night goes on where it was after loading, as often as you like",()=>{
    scene(5); game.day=3; for (const p of game.pieces.values()) p.paused=true; game.phase="day"; game.elapsed=dayLong()-.5; game.hero.hp=1e6; game.zombies=[]; game.spawnWait=0;
    const still={moveX:0,moveZ:0,aimX:0,aimZ:5,shooting:false}, hordes=game.stats.hordes, all=()=>game.zombies.filter(z=>z.hp>0).length+game.toSpawn.length; for (let t=0;t<2;t+=.1) updateGame(.1,still);
    expect(game.phase==="night" && hordeDay() && all()>5,"no horde: "+game.phase+" "+all());
    for (let k=0;k<5;k++) {
      const before=[all(),game.day,game.phase,Math.round(game.elapsed*10),game.zombies.map(z=>z.kind+Math.round(z.hp)).sort().join(),JSON.stringify([...game.toSpawn].sort())].join("|");
      game=unpackGame(packGame()); const after=[all(),game.day,game.phase,Math.round(game.elapsed*10),game.zombies.map(z=>z.kind+Math.round(z.hp)).sort().join(),JSON.stringify([...game.toSpawn].sort())].join("|");
      expect(before===after,before+" > "+after); for (let t=0;t<4;t+=.1) { game.hero.hp=1e6; updateGame(.1,still); }
    }
    game.zombies=[]; game.toSpawn=[]; game.elapsed=nightLong()-.2; for (let t=0;t<1;t+=.1) { game.hero.hp=1e6; updateGame(.1,still); }
    expect(game.phase==="day" && game.day===4 && game.stats.hordes===hordes+1,"morning: day "+game.day+", hordes "+(game.stats.hordes-hordes)); expect(daysToHorde()===2 || daysToHorde()===3,"the next one in "+daysToHorde());
  });
  test("Companions go on with their work after loading, with what they carry",()=>{
    const count=()=>{ const all={}; const add=(k,n)=>{ all[k]=(all[k]||0)+n; }; for (const p of game.pieces.values()) for (const s of p.slots||[]) if (s) add(s.key,s.n); for (const c of game.crew) for (const k in c.cargo) add(k,c.cargo[k]); return all; };
    scene(9); for (const p of game.pieces.values()) p.paused=!["solarRack","bigbank"].includes(p.kind); const bin=[...game.pieces.entries()].find(([,p])=>p.kind==="partsBin"), press=[...game.pieces.entries()].find(([,p])=>p.kind==="press"); for (const p of game.pieces.values()) if (p.slots) p.slots.fill(null);
    setMachine(press[1],"1"); press[1].paused=false; putIn(bin[1].slots,newStack("scrap",60)); const base={kind:"walker",look:3,condition:100,cargo:{},role:"Escort",order:"Follow",xp:0,z:43,angle:0,wait:0,delay:0,scan:0,path:[]};
    game.crew=[{...base,name:"Echo",modules:["link","hauler"],x:2},{...base,name:"Rust",modules:["link","tender"],x:-1,cargo:{}}]; expect(issueOrder(game.crew[0],"Haul",press[0],bin[0]) && issueOrder(game.crew[1],"Tend",press[0]),"orders");
    let carriedOnce=false;
    for (let k=0;k<40;k++) { for (let t=0;t<2;t+=.1) { game.played=(game.played||0)+.1; updateCrew(.1); updateStructures(.1); carriedOnce||=game.crew.some(c=>loadOf(c)); } const a=count(), jobs=game.crew.map(c=>c.order+JSON.stringify(c.job)+c.modules).join(); expect((a.scrap||0)+(a.steel||0)*6===60,"round "+k+": "+JSON.stringify(a)); game=unpackGame(packGame()); game.nodes=new Map(); game.zombies=[]; const b=count(); expect(JSON.stringify(a)===JSON.stringify(b),"loading: "+JSON.stringify(a)+" > "+JSON.stringify(b)); expect(jobs===game.crew.map(c=>c.order+JSON.stringify(c.job)+c.modules).join(),"jobs changed"); }
    expect(carriedOnce && count().steel>=4,"they did nothing: "+JSON.stringify(count()));
  });
}
