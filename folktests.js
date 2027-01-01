// Tests for the people: camps, bandits, patrols and talking. tests.js runs them.

function testFolk({test,expect,run,still,freshGame}) {
  const at=(camp,x=0,z=0)=>{ freshGame(); const p=PLACES[camp]; Object.assign(game.hero,{x:p.x+x,z:p.z+z,hp:100,hunger:100}); game.elapsed=5; growLand(); };
  const named=name=>game.folk.people.find(p=>p.name===name), unit=key=>game.folk.units[key];
  const live=(seconds,controls=still,each)=>run(seconds,controls,each);
  const inCamp=key=>game.folk.people.filter(p=>p.camp===key);

  test("Every camp is dry, reached by a track, and everybody's place in it is free",()=>{
    for (const key in LIVES) {
      const p=PLACES[key];
      at(key);
      expect(roadNear(p.x+p.a*(key==="nest"||key==="yard"?1:0),p.z)||roadNear(p.x,p.z-p.b)||roadNear(p.x,p.z+p.b),key+" has no road");
      for (const who of inCamp(key)) for (const s of [...who.days,who.night]) {
        const x=p.x+s[0], z=p.z+s[1];
        expect(!tooDeep(x,z),who.name+" stands in the water");
        if (s[4]!=="sit") expect(crewClear(x,z),`${who.name} can't stand at ${s[0]}, ${s[1]} in ${key}`);
      }
    }
  });
  test("People in a camp are home, walk between their places and sit by the fire at night",()=>{
    at("landing",0,-4);
    live(3);
    const all=inCamp("landing");
    expect(all.every(p=>p.awake),"somebody is missing");
    expect(!inCamp("fold").some(p=>p.awake),"people far away are awake");
    let moved=0; const was=all.map(p=>[p.x,p.z]);
    live(dayLong()/5+6,still,()=>{ game.hero.hunger=100; });
    all.forEach((p,i)=>{ if (Math.hypot(p.x-was[i][0],p.z-was[i][1])>2) moved++; });
    expect(moved>=2,"nobody goes anywhere: "+moved);
    game.phase="night"; game.elapsed=3; game.day=2; game.toSpawn=[]; game.spawnWait=1e9;
    live(25);
    const fire={x:PLACES.landing.x,z:PLACES.landing.z+1}, near=all.filter(p=>gap(p,fire)<3.5).length;
    expect(near>=4,"only "+near+" at the fire");
    Object.assign(game.hero,{x:-120,z:0}); live(1.5);
    expect(!all.some(p=>p.awake),"they stay awake when you are gone");
  });
  test("Nobody in a camp gets stuck on the way to where they belong",()=>{
    for (const key in LIVES) {
      at(key,0,-5); game.hero.safe=1e9; unit(key).truce=99;
      for (const part of [.1,.35,.6,.85]) {
        game.elapsed=dayLong()*part; game.hero.hunger=100;
        live(34,still,()=>{ game.elapsed=dayLong()*part; });
        for (const p of inCamp(key)) { const to=belongs(p); expect(Math.hypot(p.x-to.x,p.z-to.z)<1.6,`${p.name} (${key}) is ${Math.hypot(p.x-to.x,p.z-to.z).toFixed(1)} m from their place at ${part}`); }
      }
    }
  });
  test("Patrols and traders walk the roads, rest at night, and go on when nobody looks",()=>{
    freshGame(); const s=game.folk.bands.ferry, before=s.at=380;
    live(20);
    expect(Math.abs(s.at-before)>20,"they don't move");
    const a=alongWay(BANDS.ferry,s.at); Object.assign(game.hero,{x:a.x+8,z:a.z+8}); growLand();
    live(6);
    const all=game.folk.people.filter(p=>p.band==="ferry");
    expect(all.every(p=>p.awake),"you don't meet them");
    const was=s.at; live(8); expect(Math.abs(s.at-was)>6,"they stop because you are there");
    expect(all.every(p=>gap(p,belongs(p))<5),"somebody fell behind");
    game.phase="night"; game.elapsed=1; game.toSpawn=[]; game.spawnWait=1e9; const night=s.at;
    live(6); expect(s.at===night,"they walk at night");
    for (const key in BANDS) for (let m=0;m<BANDS[key].end;m+=6) { const q=alongWay(BANDS[key],m); expect(!tooDeep(q.x,q.z) && !siteWall(q.x,q.z,.3),`${key} can't pass ${q.x.toFixed(0)}, ${q.z.toFixed(0)}`); }
  });
  test("You can talk, give food, hear of a place and be treated, once a day",()=>{
    at("fold",3.8,-6); live(1);
    const doc=named("Dr. Amari"), g=game.folk.groups.fold;
    expect(folkInReach()?.who===doc,"the doctor is not in reach");
    expect(localAction()?.kind==="folk","E does something else");
    game.hero.hp=40; expect(healAt(doc) && game.hero.hp===100,"not treated"); game.hero.hp=40; expect(!healAt(doc),"treated twice in a day");
    const food=carried("food"); expect(giveFood(doc)>0 && carried("food")===food-1 && g.standing>0,"the gift changed nothing");
    expect(!giveFood(doc),"two gifts to one person in a day");
    const r=askAbout(doc); expect(r && Math.hypot(r.x-doc.x,r.z-doc.z)>70,"no rumor");
    expect(rumorText(doc,r).includes(r.name) && !/NAME|WAY|FAR/.test(rumorText(doc,r)),"the rumor has holes: "+rumorText(doc,r));
    expect(leads().some(l=>l.name===r.name),"the map doesn't show it");
    expect(!askAbout(doc),"asked twice in a day");
    game.visited[r.name]=1; for (const p of Object.values(PLACES)) if (p.town===r.name) game.visited[p.name]=1;
    expect(!leads().some(l=>l.name===r.name),"still on the map after the visit");
    let n=0; for (let day=2;day<40;day++) { game.day=day; n+=earn("fold",99); }
    expect(g.standing===100 && standingName(g.standing)==="One of us","standing ends at "+g.standing);
  });
  test("Bandits stop you, take a toll and leave you alone; who walks away is let go",()=>{
    at("toll",-15,-4); unit("toll").grudge=0;
    live(1.5);
    const u=unit("toll");
    expect(u.hail && !u.angry,"they don't stop you");
    expect(u.hail.key && carried(u.hail.key)>=u.hail.n && !["axe","bow"].includes(u.hail.key),"a strange toll: "+u.hail.key);
    const {key,n}=u.hail, had=carried(key);
    live(3); expect(folkInReach() && isRaider(folkInReach().who.group),"nobody to talk to");
    expect(payToll("toll") && carried(key)===had-n,"the toll was not taken");
    live(20); expect(!u.angry && game.hero.hp===100,"they attack after you paid");
    at("toll",-15,-4); live(1.5); expect(unit("toll").hail,"no second hail"); Object.assign(game.hero,{x:game.hero.x-32}); live(1);
    expect(!unit("toll").hail && !unit("toll").angry,"they follow for ever");
    at("toll",-15,-4); game.slots.fill(null); live(1.5); expect(!unit("toll").angry && unit("toll").truce>=game.day,"someone with nothing is robbed");
  });
  test("If you refuse they fight; beaten ones drop what they carried, stay away some days and come back",()=>{
    at("toll",-15,-4); live(1.5); enrage("toll");
    const hp=game.hero.hp; live(12); expect(game.hero.hp<hp,"they do no harm");
    game.hero.hp=100; game.hero.safe=1e9;
    const lint=named("Lint"), drops=game.drops.length, standing=game.folk.groups.yard.standing;
    hurtFolk(lint,500,"hero");
    expect(lint.down>0 && lint.hp>0 && !raidersNear.includes(lint)===false || lint.down>0,"not down");
    expect(game.drops.length>drops,"nothing dropped"); expect(game.folk.groups.yard.standing>standing,"word doesn't get around");
    live(30); expect(lint.gone===game.day && !lint.awake,"still lying there");
    game.day+=FOLK.away; game.folk.units.toll.truce=game.day; live(1); expect(!lint.gone && lint.awake,"never comes back");
  });
  test("A beaten bandit pays once: not again after saving, walking away or a new day",()=>{
    const beat=()=>{ at("toll",-15,-4); live(1.5); enrage("toll"); game.hero.safe=1e9; const lint=named("Lint"); hurtFolk(lint,500,"hero"); return lint; };
    const bags=()=>game.drops.filter(d=>d.bag).length, fame=()=>game.folk.beaten;
    // Saved while it lies there: after loading it isn't there, and its bag is there once.
    beat(); let had=bags(), known=fame();
    game=unpackGame(packGame()); growLand(); live(1);
    let lint=named("Lint"); expect(!lint.awake && lint.gone===game.day,"stands there again after loading");
    hurtFolk(lint,500,"hero"); expect(bags()===had && fame()===known,"paid twice after loading");
    // Out of sight and back, as often as you like.
    beat(); had=bags(); known=fame(); const {x,z}=game.hero;
    for (let i=0;i<3;i++) { Object.assign(game.hero,{x:x-FOLK.far-60,z}); live(.8); Object.assign(game.hero,{x,z}); live(.8); hurtFolk(named("Lint"),500,"hero"); }
    expect(!named("Lint").awake && fame()===known,"paid twice after walking away");
    // While it lies there it can still be seen, then it crawls off.
    lint=beat(); live(5); expect(lint.awake && lint.down>0,"vanishes at once"); live(25); expect(!lint.awake,"never leaves");
  });
  test("With three of your own behind you nobody asks for a toll",()=>{
    at("toll",-15,-4);
    for (let i=0;i<3;i++) game.crew.push({name:"T"+i,kind:"walker",look:i,x:game.hero.x-1-i,z:game.hero.z,angle:0,condition:100,xp:0,wait:0,scan:0,modules:[],cargo:{},order:"Follow",special:true});
    live(3); expect(!unit("toll").hail && !unit("toll").angry && inCamp("toll").some(p=>p.runs>0),"they are not impressed");
    live(4); expect(game.hero.hp===100,"they hurt you");
  });
  test("Guards fight the infected, the others run, and whoever goes down gets up again",()=>{
    at("landing",0,-8); game.hero.safe=1e9; live(1);
    const z=addZombie("walker",PLACES.landing.x-2,PLACES.landing.z-19,{roam:true,originX:-300,originZ:-16,idle:9,rising:0});
    live(20); expect(z.hp<=0,"the guards let it live: "+z.hp);
    const pim=named("Pim"); hurtFolk(pim,999); expect(pim.down>0,"not down"); live(FOLK.down+2); expect(!(pim.down>0) && pim.hp>50 && !pim.gone,"stays down");
  });
  test("The infected out there go for the living too",()=>{
    at("quiet",0,8); game.hero.safe=1e9; live(1); game.hero.sneaking=true;
    const wren=named("Wren"), z=addZombie("walker",wren.x+5,wren.z+3,{roam:true,originX:wren.x,originZ:wren.z,idle:0,rising:0});
    let after=false; live(5,still,()=>{ after||=gap(z,wren)<2.5 || z.hp<=0 || wren.plan?.what==="flee"; });
    expect(after,"it ignores them");
  });
  test("Your blows and arrows pass your friends by, and hit bandits who attack you",()=>{
    at("landing",-3.4,7.2); live(1);
    const pim=named("Pim"); Object.assign(game.hero,{x:pim.x,z:pim.z-1.4,angle:0}); equipNone();
    strikeNear(); expect(pim.hp===pim.maxHp,"you can hit a friend");
    at("toll",-15,-4); live(1); enrage("toll"); live(.5);
    const foe=raidersNear[0]; expect(foe,"nobody angry"); Object.assign(game.hero,{x:foe.x,z:foe.z-1.3,angle:0}); const hp=foe.hp;
    expect(nearestFoe(4)===foe || nearestFoe(4)?.model,"you don't turn to them"); landBlow(); expect(raidersNear.some(p=>p.hp<p.maxHp),"your blow does nothing");
  });
  test("A save keeps everyone, small, and an old save finds them all at home",()=>{
    at("toll",-15,-4); live(1.5); payToll("toll"); hurtFolk(named("Spade"),999,"hero"); named("Spade").gone=game.day; game.folk.groups.fold.standing=33; game.folk.bands.ferry.at=123; askAbout(named("Quill"));
    const text=packGame(), back=unpackGame(text), size=JSON.stringify(packFolk(game.folk)).length;
    expect(size<4000,"people take "+size+" letters in a save");
    expect(back.folk.people.length===game.folk.people.length && back.folk.people.find(p=>p.name==="Spade").gone===game.day,"Spade is back");
    expect(back.folk.groups.fold.standing===33 && Math.round(back.folk.bands.ferry.at)===123 && back.folk.units.toll.grudge===game.day+FOLK.grudge && back.folk.rumors.length===1,"something is lost");
    const old=JSON.parse(text,unpackValue); delete old.folk; const made=makeWhole(old);
    expect(made.folk.people.length>40 && made.folk.people.every(p=>p.hp===p.maxHp),"an old save has nobody in it");
  });
  test("Nobody can settle where people live already",()=>{
    freshGame(); delete game.homes.yard; for (const key in LIVES) { const p=PLACES[key]; expect(whyNotLand("claimPost",Math.round(p.x/2),Math.round(p.z/2)),key+" can be claimed"); }
  });

  // ---------- Trade ----------
  test("A trader gives nothing away, takes only what is worth something, and has new goods after some days",()=>{
    at("landing",3,-4); live(1);
    const p=named("Marrow"), wares=waresOf(p);
    expect(isTrader(p) && wares.length>=4,"nothing on the table");
    expect(wares.every(w=>worthOf(w.key)>0 && standsFor("landing",w.key)===0),"a stranger sees too much");
    const {key,n}=wares[0]; receive({wood:80,rope:0});
    expect(whyNoDeal(p,{[key]:1},{}) && !strikeDeal(p,{[key]:1},{}),"for free");
    expect(whyNoDeal(p,{[key]:n+1},{}) && whyNoDeal(p,{crossbow:1},{}),"more than there is");
    const give=fairGive(p,{[key]:1}), wood=carried("wood"), had=carried(key);
    expect(give && Object.keys(give).every(i=>+i>=SETTINGS.belt),"no offer, or one out of your hands");
    expect(strikeDeal(p,{[key]:1},give)===true && carried(key)===had+1 && carried("wood")<wood && stallOf(p).goods[key]===n-1,"the goods didn't change hands");
    expect(game.folk.groups.landing.standing>0 && game.folk.deals===1,"nobody remembers it");
    const again=unpackGame(packGame(game));
    expect(again.folk.stalls[p.id].goods[key]===n-1,"the stall forgets");
    const round=stallOf(p).round; game.day+=TRADE.days; expect(stallOf(p).round===round+1,"never any new goods");
  });
  test("You can't get richer by trading back and forth, and things they need are worth more",()=>{
    at("landing",3,-4); live(1);
    for (const name of ["Marrow","Quill","Sorrel","Aldous"]) {
      const p=named(name), g=game.folk.groups[p.group]; if (!isTrader(p)) continue;
      for (const s of [0,20,55,100]) { g.standing=s; for (const key in WORTH) { const fresh=paysFor(p,newStack(key)); expect(fresh<=askFor(p,key)*(WARES[p.group].wants.includes(key) && !WARES[p.group].has.some(w=>w[1]===key)?1.2:1)+.001,key+" pays at "+name); } }
      expect(paysFor(p,newStack(WARES[p.group].wants[0]))>worthOf(WARES[p.group].wants[0])*TRADE.buys,"no better price");
    }
    for (const a in WARES) for (const [,key] of WARES[a].has) expect(ITEMS[key] && worthOf(key)>0,key+" has no price");
    for (const a in WARES) expect(!WARES[a].wants.some(key=>WARES[a].has.some(w=>w[1]===key)),a+" sells what it is short of");
  });
  test("A full pack loses nothing in a deal",()=>{
    at("yard",3,-1); live(1);
    const p=named("Quill"); game.slots.forEach((s,i)=>{ game.slots[i]={...newStack("stone"),n:stackMax("stone")}; }); game.slots[game.slots.length-1]={...newStack("gears"),n:2};
    const before=JSON.stringify(game.slots), key=waresOf(p).find(w=>stackMax(w.key)>1).key, last=game.slots.length-1;
    expect(strikeDeal(p,{[key]:1},{[last]:1})==="full" && JSON.stringify(game.slots)===before,"something is gone");
  });


  // ---------- On the way ----------
  const wild=(x=500,z=-120)=>{ freshGame(); game.day=7; game.elapsed=5; Object.assign(game.hero,{x,z,hp:100,hunger:100,safe:1e9}); game.zombies=[]; game.animals=[]; const at=meetSpot(x,z,30,90); expect(at,"no spot"); return at; };
  const goTo=(m,d=5)=>{ const x=game.meet.x, z=game.meet.z; for (let a=0;a<6.28;a+=.4) if (!walkBlocked(x+Math.sin(a)*d,z+Math.cos(a)*d,.5)) { Object.assign(game.hero,{x:x+Math.sin(a)*d,z:z+Math.cos(a)*d}); break; } growLand(); };
  test("Nothing happens near home, in a town, in the water or on a road",()=>{
    freshGame(); game.day=7; let found=0;
    for (let i=0;i<60;i++) { const x=(random()-.5)*1700, z=(random()-.5)*1700, at=meetSpot(x,z,60,100); if (!at) continue; found++; expect(Math.hypot(at.x,at.z)>=MEET.home && !placeAt(at.x,at.z,MEET.place) && !tooDeep(at.x,at.z,2) && !siteInside(at.x,at.z),"at "+Math.round(at.x)+", "+Math.round(at.z)); const r=roadNear(at.x,at.z); expect(!r || r.d>ROAD_KINDS[r.line.kind].half+6,"on the road"); }
    expect(found>30,"hardly ever a spot: "+found);
    freshGame(); Object.assign(game.hero,{x:3,z:9}); live(30); expect(!game.meet,"in the yard");
  });
  test("A long walk meets something now and then, not all the time",()=>{
    let met=0, walks=0;
    for (let n=0;n<10;n++) {
      freshGame(); game.day=5+n%2*3; game.elapsed=5; walks++;
      for (let i=0;i<900;i++) { const t=i/900; Object.assign(game.hero,{x:-700+1400*t,z:520-60*Math.sin(t*9),hp:100}); meetScan=0; updateMeet(.5); if (game.meet) { met++; endMeet(); } }
    }
    expect(met>=6 && met<=walks*2.5,met+" in "+walks+" walks");
  });
  test("People in trouble: help them, and they thank you and remember it",()=>{
    for (const kind of ["stand","call"]) {
      const m=startMeet(kind,wild()); goTo(m,30); live(2);
      expect(game.meet.stage==="on" && foesAt(game.meet).length>=3,kind+": nobody attacks");
      const group=game.meet.group, before=game.folk.groups[group].standing, drops=game.drops.length;
      goTo(m,7); live(1.5); game.zombies=[]; game.meet.people.forEach(p=>{ p.down=Math.min(p.down||0,.1); }); live(3);
      expect(game.meet.stage==="over" && game.folk.groups[group].standing>before && game.drops.length>drops && game.folk.saved>0,kind+": no thanks "+game.meet.stage);
      const standing=game.folk.groups[group].standing; live(4); expect(game.folk.groups[group].standing===standing && game.drops.length===drops+1,kind+": thanks twice");
      Object.assign(game.hero,{x:game.meet.x+400,z:game.meet.z}); live(1.5); expect(!game.meet && game.meetRest>100,kind+": never over");
    }
  });
  test("A camp nobody came back to has a bag and a page, and the page leads you on",()=>{
    for (let tale=0;tale<TALES.length;tale++) {
      const at=wild(); startMeet("camp",at); game.meet.tale=tale; goTo(0,20); live(2); game.zombies=[];
      const t=TALES[tale], lay=LAYS[t.lay];
      expect(t.goods.every(([key])=>ITEMS[key]),t.name+" has something that doesn't exist");
      expect(game.drops.some(d=>d.meet && d.slots.length===t.goods.length),t.name+" has no bag");
      for (const [x,z] of [lay.bag,lay.page]) expect(!walkBlocked(at.x+x,at.z+z,.2),t.name+": something stands on it at "+x+", "+z);
      expect(lay.props.some(p=>p[4] && walkBlocked(at.x+p[1],at.z+p[2],.3)),"you walk through the tent");
      Object.assign(game.hero,{x:at.x+lay.page[0],z:at.z+lay.page[1]+.8}); expect(pageInReach()?.tale===tale,"out of reach");
      const n=game.folk.rumors.length; const r=readPage(); expect(!r || game.folk.rumors.length===n+1,"not on the map"); expect(readPage()===null && game.folk.tales.includes(tale),"twice");
    }
  });
  test("The trick by the road: they only want your things, and walking on costs nothing",()=>{
    const at=wild(); game.hero.safe=0; receive({wood:60}); startMeet("trap",at); goTo(0,30); live(2);
    expect(!game.folk.units.nest.hail && !game.folk.units.nest.angry,"they show themselves too early");
    goTo(0,4.5); live(1.2); expect(game.meet.sprung && game.folk.units.nest.hail,"nothing happens");
    Object.assign(game.hero,{x:at.x+60,z:at.z}); live(2); expect(!game.folk.units.nest.hail && !game.folk.units.nest.angry,"they never let go");
  });
  test("What you meet is still there after loading",()=>{
    for (const kind of ["stand","camp","walk","trap","call"]) {
      startMeet(kind,wild(),{angle:1}); goTo(0,28); live(1);
      const back=unpackGame(packGame(game)).meet, m=game.meet;
      expect(back && back.kind===kind && back.stage===m.stage && back.people.length===m.people.length && back.people.every((p,i)=>p.name===m.people[i].name && p.group===m.people[i].group && !!p.bait===!!m.people[i].bait),kind+" is gone");
    }
    for (const bad of [{kind:"nonsense",x:1,z:1,day:1,people:[]},{kind:"camp",x:1,z:1,day:1,tale:99,people:[]},{kind:"walk",x:"a",people:[]},{kind:"walk",x:1,z:1,day:1,group:"fold",people:[null]},5]) expect(readMeet(bad)===null,"takes a broken one");
  });

}
function equipNone() { game.selected=game.slots.findIndex(s=>!s); }
function strikeNear() { landBlow(); }
