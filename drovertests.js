// Tests for the Drover and its bell (drover.js). tests.js runs them.

function testDrover({test,expect,run,still,freshGame}) {
  const field=(dx=0,dz=3)=>{ freshGame(); game.nodes=new Map(); game.animals=[]; game.pieces=new Map(); game.edges=new Map(); game.builds++; game.crew=[]; game.zombies=[]; game.toSpawn=[]; game.spawnWait=1e9; game.phase="night"; game.elapsed=1; game.day=15; game.folk.people=[];
    Object.assign(game.hero,{x:30+dx,z:30+dz,angle:Math.atan2(-dx,-dz),hp:100,stamina:100}); const z=addZombie("drover",30,30,{rising:0}); z.angle=Math.atan2(dx,dz); return z; };
  const near=(z,does,left=.02)=>{ droverActs(z,0); droverDo(z,does,1); z.t=left; };
  const hit=(z,amount,front=true)=>{ const s=front?1:-1; game.zombies.includes(z)||game.zombies.push(z); strikeFoe(z,amount,-Math.sin(z.angle)*s,-Math.cos(z.angle)*s,1); };
  const hurryEnds=q=>{ for (let t=0;t<DROVER.hurry+1;t+=.1) updateGame(.1,still); return !(q.driven>0); };
  const listen=what=>{ const old=happened, heard=[]; happened=(t,...more)=>{ heard.push(t); return old(t,...more); }; try { what(heard); } finally { happened=old; } return heard; };

  test("The Drover comes with the fifth big horde and every third after that, once, and never on a quiet night",()=>{
    freshGame(); const step=hordeEvery(), days=[]; for (let d=1;d<=step*15;d++) if (d%step===0 && droverComes(d)) days.push(d/step);
    expect(days.join()==="5,8,11,14","comes with "+days); game.day=step*5; expect(sendDrover(["walker","walker","walker","runner"]).filter(k=>k==="drover").length===1,"not one"); game.day=step*4; expect(!sendDrover(["walker"]).includes("drover"),"too early"); game.day=step*5+1; expect(!sendDrover(["walker"]).includes("drover"),"on a quiet night");
  });
  test("The Drover stays behind while the horde is big, rings it on, and comes itself when few are left",()=>{
    const z=field(0,300); Object.assign(z,{x:baseSpot().x+18,z:baseSpot().z}); const others=Array.from({length:12},(_,i)=>addZombie("walker",z.x-3-i%4,z.z+5+(i>>2),{look:1,rising:0})); z.bell=99;
    droverActs(z,.1); expect(droverActs(z,.1)===true && z.does==="walk","it runs ahead"); z.bell=0; droverActs(z,.1); expect(z.does==="ring","no bell"); const far=addZombie("walker",z.x+90,z.z,{look:1,rising:0}); for (let t=0;t<DROVER.ring+.2;t+=.1) droverActs(z,.1);
    expect(others.every(q=>drivenPace(q)>1) && drivenPace(far)===1 && z.does==="walk","who hears it"); for (const q of others.slice(0,9)) q.hp=0; game.zombies=game.zombies.filter(q=>q.hp>0); z.bell=99; expect(droverActs(z,.1)===false,"stays away for ever"); expect(hurryEnds(others[11]),"they run for ever");
  });
  test("It doesn't wait behind them all night",()=>{
    const z=field(0,300); Object.assign(z,{x:baseSpot().x+18,z:baseSpot().z}); for (let i=0;i<12;i++) addZombie("walker",z.x-3-i%4,z.z+5+(i>>2),{look:1,rising:0}); let t=0; droverActs(z,.1); for (;t<40 && (z.bell=99) && droverActs(z,.1);t+=.1); expect(t>8 && t<20,"waits "+t);
  });
  test("Its shield stops blows and arrows from the front, not from behind, and breaks: then it stands stunned and takes more",()=>{
    const z=field(); droverActs(z,0); let hp=z.hp; hit(z,100); expect(Math.abs(hp-z.hp-12)<1e-6 && z.shield<DROVER.shield*game.rules.enemies,"front: "+(hp-z.hp)); hp=z.hp; hit(z,100,false); expect(hp-z.hp===100,"behind: "+(hp-z.hp));
    hp=z.hp; z.shield=50; const heard=listen(()=>hit(z,60)); expect(heard.includes("shieldbreak") && z.does==="stunned","not broken"); hp=z.hp; hit(z,50); expect(Math.abs(hp-z.hp-80)<1e-6,"stunned: "+(hp-z.hp)); z.t=0; droverActs(z,.1); hp=z.hp; hit(z,50); expect(hp-z.hp===50,"a shield that isn't there");
    const y=field(); near(y,"ring",1); hp=y.hp; hit(y,40); expect(hp-y.hp===40,"its shield is up while it rings");
  });
  test("You can step out of its pole and out from under its bell, and each of them warns you first",()=>{
    let z=field(0,2.6); near(z,"sweep"); droverActs(z,.1); expect(game.hero.hp<100 && z.does==="rest","the sweep misses"); z=field(0,DROVER.sweepReach+.4); near(z,"sweep"); droverActs(z,.1); expect(game.hero.hp===100,"hits from too far"); z=field(0,2.6); near(z,"sweep"); z.angle=Math.PI; droverActs(z,.1); expect(game.hero.hp===100,"hits behind itself");
    z=field(0,3); near(z,"slam"); droverActs(z,.1); expect(game.hero.hp<100,"the bell misses"); z=field(0,DROVER.slamReach+.3); near(z,"slam"); droverActs(z,.1); expect(game.hero.hp===100,"the bell reaches too far");
    z=field(0,2.5); const heard=listen(()=>{ for (let t=0;t<9;t+=.05) { game.hero.hp=100; Object.assign(game.hero,{x:z.x,z:z.z+2.5}); droverActs(z,.05); } }); const a=heard.indexOf("droverswing"), b=heard.indexOf("droversweep"), c=heard.indexOf("droverlift"), d=heard.indexOf("droverslam"); expect(a>=0 && a<b && b<c && c<d,"in the wrong order: "+[a,b,c,d]);
    const reach=SETTINGS.hero.run??5; expect(DROVER.slam*.85*4>DROVER.slamReach-2.5,"no time to get away");
  });
  test("Shot at from afar it comes behind its shield. You can step aside, and a wall stops it",()=>{
    const away=(dx,dz)=>{ const z=field(dx,dz); for (let i=0;i<40;i++) { const x=40+i*6; if ([0,2,4,6,8,10].every(q=>!walkBlocked(x,60+q,.8) && !walkBlocked(x+4,60+q,.8))) { z.x=x; z.z=60; game.hero.x=x; game.hero.z=60+dz; return z; } } throw Error("no open ground"); };
    const rush=(z,each)=>{ for (let t=0;t<DROVER.rush+.3 && z.does==="rush";t+=.05) { each?.(t); droverActs(z,.05); } };
    let z=away(0,9); droverActs(z,0); z.next=0; expect(droverActs(z,.01)===false,"it runs for nothing"); hit(z,10); droverActs(z,.01); expect(z.does==="rush","shot at, it only walks"); rush(z); expect(game.hero.hp<100 && Math.hypot(game.hero.x-z.x,game.hero.z-60)>9 && z.does==="rest","it misses who stands there: "+[game.hero.hp,z.x,z.z,z.does,z.t]);
    z=away(0,9); droverActs(z,0); z.next=0; hit(z,10); droverActs(z,.01); rush(z,t=>{ if (t>DROVER.rushWind) game.hero.x+=.05*4; }); expect(game.hero.hp===100,"no way to step aside");
    z=away(0,9); droverActs(z,0); z.next=0; hit(z,10); droverActs(z,.01); const walls=[-1,0,1].map(d=>{ const i=toCell(z.x)+d, p={kind:"wall",cx:i,cz:32,x:i*2,z:64,rotation:0,hp:500,maxHp:500}; game.pieces.set(i+",32",p); return p; }); game.builds++; rush(z); expect(z.z<64 && game.hero.hp===100 && walls.some(p=>p.hp<500) && z.does==="rest","the wall: "+z.z);
  });
  test("Its bell hurts what you built around it, and nothing far away",()=>{
    const z=field(0,40); const put=(x,y)=>{ const p={kind:"wall",cx:x/2,cz:y/2,x,z:y,rotation:0,hp:500,maxHp:500}; game.pieces.set(p.cx+","+p.cz,p); return p; }, a=put(32,30), b=put(44,30); near(z,"slam"); droverActs(z,.1); expect(a.hp<500 && b.hp===500,a.hp+" and "+b.hp);
  });
  test("When it falls it leaves its bell once, and the others stand there for a moment",()=>{
    const z=field(0,20), q=addZombie("walker",33,31,{look:1,rising:0}); droverActs(z,0); hurtZombie(z,1e6); expect(found("bell") && game.stats.drovers===1 && q.stun>2 && game.drops.length,"what it leaves"); game.zombies=game.zombies.filter(f=>f.hp>0); expect(!droverNow(),"still there"); const n=game.found?.length; hurtZombie(z,10); expect(game.stats.drovers===1,"twice");
  });
  test("A saved game in the middle of the fight goes on as it was",()=>{
    const z=field(); near(z,"slam",.6); z.shield=123; const back=unpackGame(packGame()), q=back.zombies.find(f=>f.kind==="drover"); expect(q && q.does==="slam" && q.shield===123 && Math.abs(q.t-.6)<1e-6,"forgets: "+JSON.stringify(q||0).slice(0,80));
  });
  test("The yard bell makes your companions faster and hit harder, stops the infected close by, and needs a minute and a half",()=>{
    const z=field(0,2); z.hp=0; game.zombies=[]; for (const t in TECHS) game.learned.add(t); const p={kind:"yardBell",cx:15,cz:15,x:30,z:30,rotation:0,hp:200,maxHp:200}; game.pieces.set("15,15",p); game.builds++;
    const c={...newSubject("walker",5,100),modules:["link"],x:33,z:33,angle:0,wait:0,scan:0,path:[],order:"Follow",anchor:{x:33,z:33}}, far={...c,id:"far",x:130}; game.crew=[c,far]; const q=addZombie("walker",36,30,{look:1,rising:0}), slow=paceOf(c);
    expect(ringYard(p)===0 && rallied(c) && !rallied(far) && q.stun>2,"who hears it"); expect(paceOf(c)>slow*1.3,"no faster"); expect(ringYard(p)>80,"again at once"); game.zombies=[]; for (let t=0;t<RALLY.again+1;t+=.5) { game.hero.hp=100; game.elapsed=1; updateGame(.1,still); updateGame(.1,still); updateGame(.1,still); updateGame(.1,still); updateGame(.1,still); } expect(!rallied(c) && ringYard(p)===0,"never again: "+p.hush);
  });
  test("The bell's technology needs the find, and its piece needs the technology",()=>{ freshGame(); expect(SETTINGS.pieces.yardBell.tech==="Bell" && TECHS.Bell.find==="bell" && !found("bell"),"free"); expect(!leads().some(l=>l.key==="bell" || l.find==="bell"),"the map shows it"); });
}
