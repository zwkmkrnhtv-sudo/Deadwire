// Tests for Site Thirty: the breakers, the floodlights, the Lurker and its lenses. tests.js runs them.

function testDark({test,expect,run,still,freshGame,oneZombie}) {
  const b=BUNKERS.thirty, goDown=()=>{ Object.assign(game.hero,{x:b.door[0],z:b.door[1]+1}); growLand(); expect(localAction()?.kind==="hatch" && useBunker(localAction())==="down" && bunkerNow()===b,"the hatch"); return bunkerState("thirty"); };
  const at=(letter,dx,dz,n=0)=>{ const [x,z]=b.spots[letter][n]; Object.assign(game.hero,{x:x+dx,z:z+dz}); expect(!walkBlocked(game.hero.x,game.hero.z,.4),"no room at "+letter+n); return localAction(); };
  const hall=()=>{                       // in the dark hall, awake, nobody else there
    const s=goDown(); s.open=s.power=s.lower=true; s.on=b.spots.x.map(([,,i,j])=>i+","+j);
    game.zombies=game.zombies.filter(z=>z.boss); Object.assign(game.hero,{x:b.x,z:b.spots.L[0][1]-6,hp:100}); run(2.3,still); expect(s.boss==="awake","asleep");
    return {s,boss:bossNow()};
  };
  test("Site Thirty: the card, the generator, three breakers, then the lower door",()=>{
    const s=goDown(), way=(letter,dz=0,n=0)=>{ ways.clear(); return stepsTo(b,game.hero,{x:b.spots[letter][n][0],z:b.spots[letter][n][1]+dz}); };
    expect(b.infected.every(([,i,j])=>letterAt(b,i,j)===".") && b.nodes.every(([,i,j])=>letterAt(b,i,j)==="."),"something stands in a wall");
    for (const [name,i,j] of b.props) expect(letterAt(b,Math.round(i),Math.round(j))!=="#",name+" in a wall");
    game.zombies=game.zombies.filter(z=>z.boss);
    expect(way("c",2)>0 && way("k",2)<0 && way("n",2)<0,"which doors are open");
    expect(useBunker(at("x",0,2,2))==="nocurrent","a breaker without power");
    expect(useBunker(at("c",0,1.6))==="card","card"); expect(useBunker(at("C",-1.7,0))==="carddoor" && way("k",2)>0,"card door");
    expect(useBunker(at("k",0,2.3))==="power" && way("n",2)>0,"power");
    expect(useBunker(at("n",0,2))==="nightlog" && found("nightlog") && useBunker(localAction())==="breakers3" && !s.lower,"the door opens without light");
    expect(useBunker(at("x",0,2,2))==="breakerson2" && useBunker(at("x",0,1.6,0))==="breakerson1" && useBunker(at("x",0,1.6,1))==="breakerson0" && !breakersLeft(b),"breakers");
    expect(useBunker(at("n",0,2))==="lower" && way("b",3)>0,"desk");
    growLand(); expect([...game.nodes.values()].filter(n=>isUnder(n.x)).length===b.nodes.length,"things to search");
    const back=unpackGame(packGame()); expect(back.bunkers.thirty.on.length===3 && back.bunkers.thirty.card,"a save forgets the breakers");
  });
  test("The Lurker: dark hides it, a floodlight blinds it, and then it goes for the lamp",()=>{
    const {boss}=hall(), f=floodsOf(b)[0]; game.rules.enemies=.01;
    bossDo(boss,"walk",0); Object.assign(boss,{next:99,x:b.x,z:b.spots.b[0][1]}); game.gear.extra=null; game.slots[0]=null;
    let hp=boss.hp; hurtZombie(boss,100); expect(Math.round(hp-boss.hp)===100*LURK.dark,"in the dark "+(hp-boss.hp));
    Object.assign(game.hero,{x:f.x+Math.sin(f.turn)*1.6,z:f.z+Math.cos(f.turn)*1.6,hp:100}); const act=localAction(); expect(act?.kind==="flood" && useBunker(act)==="" && floodBurns(b,f),"the light");
    expect(localAction()?.kind!=="flood","a second time"); Object.assign(boss,{x:f.lx,z:f.lz}); run(.05,still); expect(boss.does==="stunned","not blind");
    hp=boss.hp; hurtZombie(boss,100); expect(Math.round(hp-boss.hp)===200,"not weak");
    Object.assign(game.hero,{x:b.x+7,z:b.spots.b[0][1]}); run(LURK.dazed+.1,still); expect(boss.does==="hunt" && boss.goal===f.key,"it forgot "+boss.does);
    run(4,still); expect(floodNow(boss,f)<0,"the lamp still burns"); Object.assign(game.hero,{x:f.x+Math.sin(f.turn)*1.6,z:f.z+Math.cos(f.turn)*1.6}); const hot=localAction(); expect(hot?.kind==="flood" && useBunker(hot)==="floodhot","not hot");
  });
  test("The Lurker: from the ceiling it lands where you are, never in the light and never in a wall",()=>{
    const {boss}=hall(); game.rules.enemies=.01; bossDo(boss,"climb",.1); boss.next=99; const hp=boss.hp; let high=false, fell=false, low=100;
    run(5,still,()=>{ low=Math.min(low,game.hero.hp); if (boss.does==="above") { high=true; hurtZombie(boss,50); } fell||=boss.does==="rest"; if (boss.does!=="above" && boss.does!=="drop") expect(!bunkerWall(b,boss.x,boss.z,.6),"in a wall"); });
    expect(high && fell && boss.hp===hp,"hit on the ceiling"); expect(low<100,"missed somebody who stands still");
    const f=floodsOf(b)[1]; (boss.lamps||={})[f.key]=9; Object.assign(game.hero,{x:f.lx,z:f.lz,hp:100}); Object.assign(boss,{x:b.x-6,z:b.spots.b[0][1],used:0}); bossDo(boss,"above",LURK.above);
    run(LURK.above+.1,still); expect(Math.hypot(boss.x-f.lx,boss.z-f.lz)>FLOOD.wide*.8,"into the light");
  });
  test("The Lurker: it dashes in a line, you can step aside, and half beaten it puts every light out",()=>{
    const {boss}=hall(); game.rules.enemies=1; const z0=b.spots.b[0][1];
    Object.assign(boss,{x:b.x-7,z:z0,next:99,rakeNext:99}); Object.assign(game.hero,{x:b.x-1,z:z0,hp:100}); bossDo(boss,"crouch",.1); boss.angle=Math.PI/2; run(.8,still); expect(game.hero.hp<90,"no hit "+game.hero.hp);
    Object.assign(boss,{x:b.x-7,z:z0,next:99,rakeNext:99,used:0}); game.hero.hp=100; Object.assign(game.hero,{x:b.x-1,z:z0}); bossDo(boss,"crouch",.05); boss.whole=1; boss.angle=Math.PI/2; game.hero.z=z0+2.6; run(.7,still); expect(game.hero.hp>99,"hit anyway "+game.hero.hp);
    for (const f of floodsOf(b)) (boss.lamps||={})[f.key]=8; boss.hp=boss.maxHp*.4; boss.used=9; bossDo(boss,"walk",0); Object.assign(game.hero,{x:b.x+8,z:z0,hp:100}); run(.1,still); expect(boss.called && boss.does==="roar" && floodsOf(b).every(f=>floodNow(boss,f)<0),"lights");
    hurtZombie(boss,99999); game.zombies=game.zombies.filter(z=>z.hp>0); expect(bunkerState("thirty").boss==="dead" && floodsOf(b).every(f=>floodBurns(b,f)),"dark after the fight");
    Object.assign(game.hero,{x:FINDS.lenses.x+1,z:FINDS.lenses.z}); expect(interact(localAction()) && found("lenses"),"its lenses");
  });
  test("The Lurker's lenses: at night the first blow counts three times, by day it's a blow like any other",()=>{
    game.zombies=[]; Object.assign(game.hero,{x:0,z:18}); game.nodes.clear(); const c=freeSeven(0,20), foe=oneZombie("big",0,21); c.modules.push("night");
    game.phase="day"; expect(firstBlow(c,foe,18)===18 && paceOf(c)===CREW.pace,"by day");
    game.phase="night"; expect(firstBlow(c,foe,18)===54 && firstBlow(c,foe,18)===18 && paceOf(c)>CREW.pace,"at night");
  });
  test("Site Thirty calls after the Howler is beaten, and an old world gets the new goals",()=>{
    game.radio.fixed=game.radio.amp=true; game.radio.heard=["farm","landing","town","twelve","echo12","nine","after","four"]; game.decoded=true; expect(!waitingSignal(),"too early "+waitingSignal()?.id);
    game.found.add("voicebox"); expect(listen().id==="after4" && listen().id==="thirty" && leads().some(l=>l.id==="thirty"),"no call");
    game.goal=GOALS.findIndex(g=>/thirty/.test(String(g[1]))); updateGoals(9); expect(/Site Thirty/.test(GOALS[game.goal][0]),GOALS[game.goal]?.[0]);
  });
}
