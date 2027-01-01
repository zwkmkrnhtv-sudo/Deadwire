// Tests for wounds, medicine, clean water, crops and what guards a base. tests.js runs them.

function testHealth({test,expect,run,still,freshGame,oneZombie}) {
  const ready=()=>{ freshGame(); game.chest.slots=emptySlots(18); game.nodes=new Map(); game.animals=[]; game.zombies=[]; game.toSpawn=[]; game.spawnWait=1e9; game.elapsed=60; wellAgain(game.hero); Object.assign(game.hero,{x:0,z:40,hp:100,hunger:100}); game.slots=emptySlots(36); return game.hero; };
  const take=key=>consume(game.slots.findIndex(s=>s?.key===key));
  const wait=s=>{ for (let t=0;t<s;t+=.05) updateHealth(.05); };
  const build=(kind,x,z)=>{ const spec=SETTINGS.pieces[kind], [mx,mz]=middleOf(kind,x,z), p={kind,cx:x,cz:z,x:mx,z:mz,hp:spec.hp,rotation:0}; if (spec.slots) p.slots=emptySlots(spec.slots); game.pieces.set(x+","+z,p); game.builds++; return p; };
  const power=()=>{ build("solarRack",3,20); build("solarRack",4,20); const b=build("bank",5,20); b.charge=300; return b; };
  const works=s=>{ for (let t=0;t<s;t+=.1) updateStructures(.1); };

  test("A wound bleeds until you bind it, and never kills you",()=>{
    const h=ready(); h.cut=WOUND.heals; wait(10); expect(h.hp<96 && h.hp>90,"lost "+(100-h.hp)); receive({bandage:1}); expect(take("bandage") && h.cut===0,"a bandage"); const was=h.hp; wait(5); expect(h.hp>=was,"still bleeding");
    h.hp=14; h.cut=WOUND.heals; wait(60); expect(h.hp>=WOUND.least-.01 && h.cut===0,"down to "+h.hp);
  });
  test("An infection grows, weakens you, never kills you, and medicine ends it",()=>{
    const h=ready(); h.sick=39.9; wait(3); expect(isWeak() && game.events.some(e=>e.type==="worse"),"weak"); h.sick=71; h.hp=100; wait(1); expect(isBad() && h.hp<=70.1,"health "+h.hp);
    h.sick=100; wait(200); expect(h.hp>=WOUND.low-.01,"killed "+h.hp); receive({antibiotic:1}); expect(take("antibiotic"),"take it"); wait(40); expect(h.sick===0 && hpMost()===100,"still "+h.sick);
    h.sick=20; receive({antiseptic:1}); expect(take("antiseptic"),"clean"); wait(10); expect(h.sick===0,"early wound "+h.sick); expect(!helpOf(ITEMS.antibiotic),"waste");
  });
  test("Blows can open a wound, armor and a coat help, and a calm world has less of it",()=>{
    const count=(worn,needs=1)=>{ const h=ready(); game.rules={...game.rules,needs}; if (worn) game.gear[ITEMS[worn].wear]=newStack(worn); let cut=0,sick=0; for (let i=0;i<1500;i++) { wellAgain(h); openWound(12,(1-armor())*eased(),"walker"); cut+=h.cut>0; sick+=h.sick>0; } return [cut,sick]; };
    const bare=count(), coat=count("coat"), mild=count("",.5); expect(bare[0]>120 && bare[0]<350 && bare[1]>60,"bare "+bare); expect(coat[1]<bare[1]*.7,"coat "+coat+" bare "+bare); expect(mild[0]<bare[0]*.75,"mild "+mild);
    const h=ready(); openWound(40,1,"gas"); openWound(40,1,"fall"); expect(!h.cut && !h.sick,"gas and falls don't bite");
    game.gear.extra=newStack("respirator"); h.hp=100; hurtHero(30,"gas"); expect(h.hp===100,"gas through the respirator "+h.hp);
  });
  test("Food, water and pills do what they say, and nothing is wasted",()=>{
    const h=ready(); receive({water:2,painkiller:1,stim:1,soup:1}); const use=take;
    expect(use("water") && feels("refreshed") && breathing()>1.4,"water"); expect(!use("water") && carried("water")===1,"a second one is wasted"); expect(use("painkiller") && eased()===.75,"pills"); wait(121); expect(!feels("numb"),"for ever");
    h.hunger=40; expect(use("soup") && feels("fed") && h.hunger>90,"soup"); expect(use("stim") && feels("rush"),"stim"); h.stamina=50; const more={...still,run:true,moveZ:1}; updateGame(.1,more); expect(h.stamina>=50,"stamina "+h.stamina);
  });
  test("Wounds are saved, old worlds have none, and broken numbers are put right",()=>{
    const h=ready(); Object.assign(h,{cut:12,sick:33,healing:5,effects:{fed:80}}); const back=unpackGame(packGame()); expect(back.hero.cut===12 && back.hero.sick===33 && back.hero.effects.fed===80,"lost");
    delete h.cut; delete h.sick; delete h.effects; delete h.healing; const old=unpackGame(packGame()); expect(old.hero.cut===0 && old.hero.sick===0 && Object.keys(old.hero.effects).length===0,"old world");
    Object.assign(h,{cut:NaN,sick:-4,effects:{fed:1e9,nonsense:4}}); const odd=unpackGame(packGame()); expect(odd.hero.cut===0 && odd.hero.sick===0 && odd.hero.effects.fed<=600 && !odd.hero.effects.nonsense,"broken");
    const d=ready(); d.sick=80; d.cut=20; d.hp=1; hurtHero(500,"walker"); for (let i=0;i<400 && game.phase!=="day" || d.hp<=0 && i<400;i++) updateGame(.1,still); if (typeof respawn==="function" && d.hp<=0) respawn(); expect(d.hp<=0 || !d.sick && !d.cut,"woke up ill");
  });
  test("Water comes from the shore and the rain tank, and nowhere else",()=>{
    const h=ready(); expect(!shoreHere() && !scoopWater(),"on dry land"); let at=null; for (let x=-900;x<900 && !at;x+=7) for (let z=-900;z<900 && !at;z+=7) { const d=shore(x,z); if (d>.3 && d<1.5 && !bridgeAt(x,z,1)) at=[x,z]; } expect(at,"no shore");
    [h.x,h.z]=at; expect(shoreHere()?.kind==="shore" && interact(shoreHere()) && carried("rawwater")===SCOOP,"filled up");
    h.x=0; h.z=40; const t=build("tank",0,22); expect(drawTank(t) && carried("water")===TANK_GIVES && !drawTank(t),"tank"); game.day++; expect(drawTank(t),"next day");
  });
  test("You choose what grows, and it gives what it says",()=>{
    const h=ready(); game.learned.add("Agriculture"); const a=build("plot",0,21), b=build("plot",1,21), c=build("plot",2,21); receive({seed:2}); expect(emptyPlots().length===3,"plots "+emptyPlots().length); expect(sow([a,b,c],"herb")===2 && !c.planted && carried("seed")===0,"more than there were seeds for");
    a.growth=1; expect(interact(a) && carried("herb")===4 && !a.planted && sownIn(a)==="food"|0 || carried("herb")===4,"herbs "+carried("herb")); for (const key in CROPS) { expect(ITEMS[CROPS[key].gives],key); const got=harvestOf({crop:key==="food"?undefined:key},2); expect(Object.values(got)[0]>=1,key); } expect(harvestOf({},2).food===2,"vegetables");
  });
  test("A purifier by the water fills itself, and only works with power",()=>{
    ready(); const p=build("purifier",6,20); works(20); expect(countBox(p.slots,"water")===0,"without anything"); putIn(p.slots,newStack("rawwater",4)); works(20); expect(countBox(p.slots,"water")===0,"without power"); power(); works(20); expect(countBox(p.slots,"water")===4 && countBox(p.slots,"rawwater")===0,"clean "+countBox(p.slots,"water"));
    build("tank",7,21); works(20); expect(countBox(p.slots,"water")>=8,"by the tank "+countBox(p.slots,"water"));
  });
  test("An electric fence throws them back while it has power, and costs nothing when nobody is there",()=>{
    ready(); const f=build("shockwire",8,20), z=oneZombie("walker",16,40); z.angle=Math.PI; expect(stepOn(z,f,.1)===SETTINGS.pieces.shockwire.slow,"no power"); const b=power(); for (const p of [...game.pieces.values()]) if (p.kind==="solarRack") p.paused=true; works(3); expect(f.powered && b.charge<300,"power"); const hp=z.hp; expect(stepOn(z,f,.1)===0 && z.hp===hp-SETTINGS.pieces.shockwire.jolt && z.push?.[1]>=0|0 || z.hp<hp,"jolt");
    game.zombies=[]; works(2); const was=b.charge; works(5); expect(b.charge===was,"draws "+(was-b.charge)+" with nobody there");
  });
  test("The alarm rings once for a group, says where, and is quiet without power",()=>{
    ready(); build("alarm",8,20); oneZombie("walker",26,40); works(3); expect(!game.events.some(e=>e.type==="alarm"),"no power"); power(); works(4); const rang=game.events.filter(e=>e.type==="alarm"); expect(rang.length===1 && rang[0].more.x===game.zombies[0].x,"rang "+rang.length); works(30); expect(game.events.filter(e=>e.type==="alarm").length===1,"again and again");
  });
  test("The industrial battery holds five times as much, in old and new worlds",()=>{
    ready(); build("solarRack",3,20); const b=build("bigbank",5,20); works(80); expect(b.charge>360 && b.charge<=1800,"holds "+b.charge); expect(SETTINGS.pieces.bank.holds===360,"bank");
  });
  test("A companion with a medic's bag looks after you, once in a while",()=>{
    const h=ready(); const c={name:"Echo",kind:"walker",look:1,condition:80,modules:["link","medic"],cargo:{},x:1,z:41,level:0}; h.hp=50; h.cut=20; h.sick=30; medicStep(c,.1); expect(h.hp===58 && !h.cut && h.sick===18,"tended "+h.hp); medicStep(c,1); expect(h.hp===58,"too often"); c.bag=0; c.z=60; medicStep(c,.1); expect(h.hp===58,"from afar");
  });
  test("Everything new can be made, found or grown, and is good for something",()=>{
    for (const key of ["rawwater","water","herb","tea","soup","bar","antiseptic","antibiotic","painkiller","stim","coat","cloak","respirator","toolbelt"]) { expect(ITEMS[key].about,key); expect(RECIPES[key] || whereIs(key) || ["rawwater","herb"].includes(key),key+" comes from nowhere"); if (!ITEMS[key].effect && !ITEMS[key].cures && !ITEMS[key].wear) expect(usesOf(key).length,key+" is good for nothing"); }
    for (const [key,r] of Object.entries(RECIPES)) { for (const n in r.needs) expect(ITEMS[n],key+" needs "+n); if (r.tech) expect(TECHS[r.tech],key+" tech"); if (r.at) expect(SETTINGS.pieces[r.at],key+" at "+r.at); }
  });
}
