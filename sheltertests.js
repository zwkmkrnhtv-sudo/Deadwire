// Tests for the shelter you dig yourself (shelter.js). tests.js runs them.

function testShelter({test,expect,run,still,freshGame}) {
  const ready=()=>{ freshGame(); game.homes={}; game.zombies=[]; game.pieces.clear(); game.builds++; for (const t in TECHS) game.learned.add(t); game.slots=emptySlots(24); Object.assign(game.hero,{x:12,z:14,hp:100,stamina:100}); growLand(); for (let i=3;i<10;i++) for (let j=2;j<9;j++) game.nodes.delete(i+","+j); };
  const rich=kind=>receive({...priceOf(kind),wrench:1,shovel:1,driver:1,mallet:1});
  const hatch=()=>{ rich("shelterHatch"); const no=whyNot("shelterHatch",6,5); expect(!no && placePiece("shelterHatch",6,5),"no hatch: "+no); return hatchPiece(); };
  const down=()=>{ Object.assign(game.hero,{x:12,z:12,tower:null}); const a=localAction(); expect(a?.kind==="shelter" && useBunker(a)==="down" && inShelter(game.hero),"can't go down: "+a?.kind); return shelterBunker(); };
  const at=(i,j)=>spotOf(shelterBunker(),i,j), cell=(i,j)=>at(i,j).map(v=>v/2);
  const put=(kind,i,j)=>{ const [cx,cz]=cell(i,j); rich(kind); return placePiece(kind,cx,cz) && pieceAt(cx,cz); };
  const digTo=id=>{ const [i,j,p,q]=DIG_WAYS.find(([,,p,q])=>(p===id && isDug(q)) || (q===id && isDug(p))), [x,z]=at(i,j); const inside=isDug(p)?-1:1, flat=j%5===0; Object.assign(game.hero,{x:x+(flat?0:inside*1.7),z:z+(flat?inside*1.7:0),stamina:100}); };

  test("The shelter's rooms fit together, every square can be reached, and there is one hatch in the open on your own land",()=>{
    ready(); for (const [i,j,p,q] of DIG_WAYS) { const ends=[[i-1,j],[i+1,j],[i,j-1],[i,j+1]].map(([a,b])=>roomOfDig(a,b)).filter(Boolean); expect(ends.length===2 && ends.includes(p) && ends.includes(q),"the way "+p+q+" leads to "+ends); }
    Object.assign(game.hero,{x:400,z:0}); rich("shelterHatch"); expect(whyNot("shelterHatch",200,0)==="Not your land","anywhere"); Object.assign(game.hero,{x:12,z:14});
    hatch(); expect(/already/.test(whyNot("shelterHatch",8,5)),"two of them"); const b=down(); expect(b.plan.every(r=>r.length===b.wide) && b.plan.length===b.deep,"crooked");
    game.shelter.rooms=Object.keys(DIG_ROOMS).join(""); const all=shelterBunker(), far=wayMap(all,...at(9,14)); for (const id in DIG_ROOMS) { const [i,j,w,d]=DIG_ROOMS[id]; for (let a=i;a<i+w;a++) for (let c=j;c<j+d;c++) if (!(a===9 && c===15)) expect(far[c*all.wide+a]>=0,id+" can't be reached at "+a+","+c); }
    for (const id in BUNKERS) expect(BUNKERS[id].page!==SHELTER_PAGE,"on the same page as "+id);
  });
  test("You go down and up again, and come out where there is room, with whoever follows you",()=>{
    ready(); hatch(); const c={...newSubject("walker",5,100),modules:["link"],x:13,z:15,angle:0,wait:0,scan:0,path:[],order:"Follow",anchor:{x:13,z:15}}; game.crew=[c]; down(); expect(inShelter(c),"it stays above"); run(.5); expect(inShelter(game.hero) && game.zombies.length===0,"somebody is down there");
    const [x,z]=at(9,15); Object.assign(game.hero,{x,z:z-1}); expect(localAction()?.kind==="stairs","no stairs: "+localAction()?.kind); expect(useBunker(localAction())==="up" && !isUnder(game.hero.x) && !walkBlocked(game.hero.x,game.hero.z,.4),"stuck up there"); run(.2); expect(!isUnder(c.x),"it stays below");
    down(); issueOrder(c,"Guard"); expect(isUnder(c.anchor.x),"no anchor"); Object.assign(game.hero,{x,z:z-1}); useBunker(localAction()); run(1); expect(inShelter(c),"a guard doesn't stay"); issueOrder(c,"Follow"); run(.3); expect(!isUnder(c.x),"it doesn't come back");
  });
  test("Digging takes beams once, strength every time and a pickaxe, and the new room opens",()=>{
    ready(); hatch(); down(); digTo("g"); const a=()=>localAction(); expect(a()?.kind==="dig" && a().room==="g","no wall to dig: "+a()?.kind);
    expect(useBunker(a())==="digneeds","for nothing"); receive({...DIG.cost}); game.slots=game.slots.map(s=>s?.key==="pick"?null:s); expect(useBunker(a())==="digpick" && have("plank",10),"without a pickaxe"); receive({pick:1});
    const stone=countIn(game.slots,"stone"); let word; for (let i=0;i<DIG.strokes;i++) { game.hero.stamina=100; word=useBunker(a()); if (!i) expect(!have("plank"),"no beams taken"); } expect(word==="dug" && isDug("g") && countIn(game.slots,"stone")===stone+DIG.stone,"not dug: "+word);
    expect(clearLine(shelterBunker(),...at(10,13),...at(3,13)),"no way through"); receive({...DIG.cost}); digTo("d"); game.hero.stamina=3; expect(useBunker(a())==="digtired" && have("plank",10),"tired");
  });
  test("You can furnish it, the way and the stairs stay free, and what stands there blocks and counts as your own",()=>{
    ready(); hatch(); down(); game.shelter.rooms="hg"; expect(whyNotBelow(SETTINGS.pieces.locker,...cell(2,2))==="Dig first","in the earth"); expect(/stairs/.test(whyNotBelow(SETTINGS.pieces.locker,...cell(9,14))) && /way/.test(whyNotBelow(SETTINGS.pieces.locker,...cell(6,13))) && /way/.test(whyNotBelow(SETTINGS.pieces.locker,...cell(7,13))),"in the way");
    for (const k of ["wall","turret","gate","greenhouse","outpostMast","shelterHatch"]) expect(whyNot(k,...cell(8,12)),k+" goes down there"); Object.assign(game.hero,{x:at(9,13)[0],z:at(9,13)[1]});
    const box=put("locker",8,11); expect(box && letterAt(shelterBunker(),8,11)==="o" && walkBlocked(...at(8,11),.3),"you walk through it"); receive({wood:5}); expect(putIn(box.slots,{key:"cloth",n:3})===0,"no room"); expect(ownLandAt(box.x,box.z)==="","not yours"); expect(hatchStays(hatchPiece()) && !removePiece(6,5),"the hatch goes");
    const back=unpackGame(packGame()), running=game; game=back; expect(back.shelter.rooms==="hg" && shelterBunker().plan[11][8]==="o" && pieceAt(...cell(8,11)).slots.some(s=>s?.key==="cloth"),"a save forgets it"); game=running;
  });
  test("The air gets stale as it grows, and a ventilator with power helps. Power comes from the yard above",()=>{
    ready(); hatch(); down(); game.shelter.rooms="hge"; airFor=null; expect(airAndLight().ok && shelterAir()===1,"three rooms"); game.shelter.rooms="hgedb"; airFor=null; expect(!airAndLight().ok && shelterAir()<1,"five rooms");
    const fan=put("airFan",8,11); expect(fan,"no fan: "+whyNotBelow(SETTINGS.pieces.airFan,...cell(8,11))); game.pieces.set("7,7",{kind:"bank",cx:7,cz:7,x:14,z:14,rotation:0,hp:160,maxHp:160,charge:300}); game.builds++; run(2); expect(fan.powered,"no power down there"); airFor=null; expect(airAndLight().ok,"still stale");
    const shelf=put("growShelf",10,11); expect(shelf,"no shelf"); Object.assign(shelf,{planted:true,growth:0}); run(3); expect(shelf.powered && growRate(shelf)>0,"doesn't grow"); game.pieces.get("7,7").charge=0; run(2); expect(growRate(shelf)===0,"grows in the dark");
  });
  test("On a horde night the strong ones break the hatch, some come down, and it never disappears",()=>{
    ready(); const p=hatch(); game.phase="night"; game.stats.hordes=2; const big=addZombie("big",12,20,{look:2,rising:0}), walker=addZombie("walker",14,20,{look:1,rising:0}); expect(hatchFor(big)===p && !hatchFor(walker),"who goes for it"); game.phase="day"; expect(!hatchFor(big),"by day"); game.phase="night";
    Object.assign(game.hero,{x:-60,z:-60}); big.hp=big.maxHp=1e6; game.zombies=[big]; p.hp=60; for (let i=0;i<60 && p.hp>0;i++) run(.5,still); expect(p.hp===0 && hatchPiece()===p,"still whole: "+p.hp); for (let i=0;i<20 && !inShelter(big);i++) run(.5,still); expect(inShelter(big) && game.shelter.down===1,"it doesn't come down");
    const b=shelterBunker(); game.zombies=[big]; const box={kind:"locker",slots:emptySlots(18),hp:150,maxHp:150,rotation:0}, [x,z]=at(8,12); Object.assign(box,{x,z,cx:x/2,cz:z/2}); game.pieces.set(x/2+","+z/2,box); game.builds++; for (let i=0;i<40 && box.hp>0;i++) run(.5,still); expect(box.hp<=0,"it leaves your things alone");
    for (let i=0;i<60;i++) addZombie("walker",p.x+1,p.z+1.6,{look:3,rising:0}); for (const q of [...game.zombies]) { const h=!isUnder(q.x) && hatchFor(q); if (h) climbDown(q,h); } expect(game.shelter.down===shelterGuests(),"all of them: "+game.shelter.down); shelterDawn(); expect(game.shelter.down===0,"no new night");
    rich("shelterHatch"); receive({steel:20,block:20,plank:20,bolts:20}); expect(repair(6,5) && p.hp===p.maxHp,"no repair"); expect(upgradeCost(6,5),"no blast hatch"); receive(upgradeCost(6,5)); expect(upgradePiece(6,5) && hatchPiece().kind==="blastHatch" && hatchPiece().hp>5000,"upgrade");
  });
  test("Whoever breaks in goes for you down there, and you can fight them",()=>{
    ready(); const p=hatch(); down(); game.shelter.rooms="hge"; p.hp=0; game.phase="night"; Object.assign(game.hero,{x:at(3,12)[0],z:at(3,12)[1]}); const z=addZombie("walker",12,12,{look:3,rising:0}); expect(hatchFor(z)===p,"not with you down there"); climbDown(z,p); expect(inShelter(z),"up there"); run(1,still); const d=Math.hypot(z.x-game.hero.x,z.z-game.hero.z); run(3,still); expect(Math.hypot(z.x-game.hero.x,z.z-game.hero.z)<d-2 || game.hero.hp<100,"it doesn't find you");
    harm(z,1e4); run(.2); expect(!game.zombies.includes(z),"it doesn't die"); hurtHero(1e4,"walker"); expect(game.hero.dead,"alive");
  });
}
