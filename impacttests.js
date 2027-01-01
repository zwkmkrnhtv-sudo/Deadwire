// Tests for blows, shoves, falls and what walls keep out. tests.js runs them.

function testImpact({test,expect,run,still,freshGame,oneZombie}) {
  const ready=(key,z=8)=>{ freshGame(); game.nodes=new Map(); game.animals=[]; updateStock(); Object.assign(game.hero,{x:0,z,angle:0,stamina:100,attack:null,wait:0}); game.slots[0]=key?newStack(key):null; game.selected=0; };
  const updateStock=()=>{ game.zombies=[]; game.toSpawn=[]; game.spawnWait=1e9; game.phase="night"; game.elapsed=1; };
  const stand=(x,z,kind="walker",more={})=>Object.assign(oneZombie(kind,x,z),{stun:99},more);
  const aim={...still,aimX:0,aimZ:60};
  const swing=(seconds=1.2,each)=>{ updateAttack(1/60,{...aim,shooting:true}); let t=0; while (t<seconds) { t+=1/60; updateAttack(1/60,{...aim,shooting:false}); for (const z of game.zombies) slideOn(z,1/60); each?.(t); } };

  test("Every weapon connects in the middle of its swing, and a swing takes as long as it says",()=>{
    for (const key of ["",...Object.keys(ITEMS).filter(k=>ITEMS[k].melee)]) {
      ready(key); const z=stand(0,9.2,"big"), spec=meleeOf(held()), hp=z.hp; let hitAt=0, over=0;
      swing(2,t=>{ if (!hitAt && z.hp<hp) hitAt=t; if (!over && !game.hero.attack) over=t; });
      expect(Math.abs(hitAt-spec.time*spec.lands)<.04,`${key||"fists"} lands at ${hitAt.toFixed(2)}`);
      expect(Math.abs(over-spec.time)<.05,`${key||"fists"} takes ${over.toFixed(2)} instead of ${spec.time}`);
      expect(Math.abs(hp-z.hp-spec.damage)<.01,`${key||"fists"} does ${hp-z.hp} damage`);
    }
  });
  test("A shove slides as far as the weapon says, in the direction of the blow, and comes to rest",()=>{
    for (const key of ["club","bat","hammer"]) {
      ready(key); const z=stand(0,9.3,"walker",{hp:999,maxHp:999}), from=z.z; swing(.1); expect(z.z===from,"moved before the blow"); run(0);
      let most=0, last=z.z; swing(1.5,()=>{ most=Math.max(most,(z.z-last)*60); last=z.z; });
      expect(Math.abs(z.z-from-ITEMS[key].melee.push)<.12,`${key} moved it ${(z.z-from).toFixed(2)}`);
      expect(most<24 && !z.vx && !z.vz,"flies, or never stops: "+most.toFixed(1));
    }
  });
  test("Heavy blows knock people over, light ones don't, and they get up again",()=>{
    const down=(key,times,kind="walker")=>{ ready(key); const z=stand(0,9.3,kind,{hp:9999,maxHp:9999}); let n=0; for (let i=0;i<times;i++) { Object.assign(z,{x:0,z:9.3,vx:0,vz:0}); game.hero.attack=null; game.hero.stamina=100; game.hero.wait=0; swing(.9); if (z.down>0) { n=i+1; break; } } return n; };
    expect(down("hammer",1)===1,"a sledgehammer doesn't");
    expect(down("blade",2)===0,"a machete does at once");
    expect(down("bat",3)>1,"a bat in "+down("bat",3)); expect(down("hammer",1,"big")===0 && down("hammer",4,"big")>0,"the big one");
    ready("hammer"); const z=stand(0,9.3,"walker",{hp:999,maxHp:999,stun:0}); swing(.7); expect(z.down>0,"up"); game.hero.x=40;
    let hp=game.hero.hp; run(.5,{...still}); const at=z.z; run(.3); expect(Math.abs(z.z-at)<.25,"it walks while it lies there"); run(1.5); expect(!(z.down>0) && game.hero.hp===hp,"never gets up");
  });
  test("No blow goes through a wall, a tree or the cabin, from either side",()=>{
    ready("axe"); game.pieces.set("0,5",{kind:"wall",cx:0,cz:5,x:0,z:10,hp:99,maxHp:99}); let z=stand(0,11.3); game.hero.z=8.7; const hp=z.hp; swing(); expect(z.hp===hp,"an axe does");
    game.slots[0]=newStack("spear"); swing(); expect(z.hp<hp,"a spear can't reach over");
    game.hero.hp=100; z.stun=0; z.mad=9; z.x=0; z.z=11.3; game.hero.z=8.9; for (let i=0;i<40;i++) { if (!z.strike) { z.wait=0; hit(z,SETTINGS.zombies.walker,"hero"); } updateStrike(z,1/60); } expect(game.hero.hp===100,"its hand comes through the wall");
    ready("club"); game.nodes.set("0,5",{kind:"tree",x:0,z:9.6,cx:0,cz:5}); z=stand(0,10.6); const was=z.hp; swing(); expect(z.hp===was,"through a tree"); expect(game.events.some(e=>e.type==="knock" && e.more==="wood"),"and the tree doesn't even knock");
  });
  test("An arm that comes down can be dodged, and a blow stops it",()=>{
    ready("club"); game.hero.hp=100; const z=Object.assign(oneZombie("walker",0,9),{mad:9,angle:Math.PI}), spec=SETTINGS.zombies.walker;
    hit(z,spec,"hero"); updateStrike(z,.1); expect(game.hero.hp===100,"it hurts before it lands"); updateStrike(z,.25); expect(game.hero.hp<100,"never lands");
    game.hero.hp=100; z.strike=null; z.wait=0; hit(z,spec,"hero"); updateStrike(z,.1); game.hero.z-=1.2; updateStrike(z,.25); expect(game.hero.hp===100,"it hits you where you were");
    game.hero.z=8; z.strike=null; z.wait=0; hit(z,spec,"hero"); strikeFoe(z,1,0,1,.5,.4); expect(!z.strike,"it hits back while it staggers");
  });
  test("Somebody thrown into others pushes them too, and a wall stops them hard",()=>{
    ready("hammer"); const a=stand(0,9.3,"walker",{hp:999,maxHp:999}), b=stand(0,10.3,"walker",{hp:999,maxHp:999}); b.z=10.9; const from=b.z; game.hero.z=7.2; swing(1.5);
    expect(b.z>from+.15,"nobody behind it moves: "+(b.z-from).toFixed(2));
    ready("hammer"); game.pieces.set("0,6",{kind:"wall",cx:0,cz:6,x:0,z:12,hp:99,maxHp:99}); const c=stand(0,10.2,"walker",{hp:999,maxHp:999}); game.hero.z=8.4; swing(1.5);
    expect(c.z<11.6 && game.events.some(e=>e.type==="slammed"),"the wall doesn't stop it: "+c.z.toFixed(2));
  });
  test("A swing meets a group one after the other, never more than it can",()=>{
    ready("bat"); const all=[-.8,0,.8].map(x=>stand(x,9.5,"walker",{hp:999,maxHp:999})), at=[]; swing(1,t=>all.forEach((z,i)=>{ if (z.hp<999 && at[i]===undefined) at[i]=t; }));
    const hits=at.filter(t=>t!==undefined); expect(hits.length===2 && hits[0]!==hits[1],"hit "+hits.length+" at "+hits);
  });
  test("An arrow goes through people, not past them",()=>{
    ready("bow"); const near=stand(.75,12), hp=near.hp; shoot(0,8,0,20,12,0,"arrow"); for (let i=0;i<30;i++) updateBullets(1/60); expect(near.hp===hp,"hit from far beside it");
    const mid=stand(.3,12,"walker",{maxHp:60}); shoot(0,8,0,20,12,0,"arrow"); for (let i=0;i<12;i++) updateBullets(1/20); expect(mid.hp<mid.maxHp && mid.blow.how==="arrow","flew through it");
  });
  test("A save in the middle of a fight opens, and everybody can still move",()=>{
    ready("hammer"); const z=stand(0,9.3,"walker",{hp:999,maxHp:999}); swing(.6); hit(z,SETTINGS.zombies.walker,"hero");
    const back=unpackGame(packGame()); expect(back.zombies.length===1,"gone"); game=back; game.hero.safe=1e9; run(2); expect(Number.isFinite(game.zombies[0].x) && !(game.zombies[0].down>0),"stuck");
  });
}
