// Tests for Fort Callow: the way in, the lock on the armory, the flights, goggles and armor. tests.js runs them.

function testGarrison({test,expect,run,still,freshGame,oneZombie}) {
  const armory=()=>houseNamed.get(ARMORY), into=(name,level,i,j)=>Object.assign(game.hero,{...spotIn(name,level,i,j),hp:100});
  const quiet=()=>{ game.zombies=[]; for (const key in PLACES) game.places[key]={day:game.day,left:[],awake:true}; };
  const atPanel=()=>{ const p=panelSpot(); Object.assign(game.hero,{x:p.x,z:p.z+.9}); expect(!walkBlocked(game.hero.x,game.hero.z,.4),"no room at the panel"); return localAction(); };
  test("Fort Callow: the gate and the gap in the wall are the only ways in",()=>{
    const p=PLACES.callow, wall=(x,z)=>walkBlocked(x,z,.5); let open=[];
    for (let x=p.x-63;x<=p.x+63;x+=1) for (const z of [292,388]) if (!wall(x,z)) open.push([x,z]);
    for (let z=293;z<388;z+=1) for (const x of [636,764]) if (!wall(x,z)) open.push([x,z]);
    expect(open.length && open.every(([x,z])=>z===388?x>691&&x<709:z===292 && x>647 && x<661),"open at "+open.slice(0,6).join(" | "));
    expect(roadNear(700,396)?.line.name==="Callow Road","no road to the gate"); expect(carFits(game.cars[0],700,388,0),"no car fits through the gate");
  });
  test("Every building at Fort Callow can be walked into, and nobody settles in the armory",()=>{
    for (const h of HOUSES.filter(h=>h.site[5]==="callow")) { const d=h.plan.doors.find(d=>d.type==="main"||d.type==="gate"); expect(d,h.name); expect(listOf(h)!=="house",h.name+" has the loot of a home"); }
    expect(PROTECTED.has(armory().plan.kind) && regionAt(664,338).name==="Fort Callow","who owns what");
  });
  test("The armory: no card, no lock. With it you hold out until the door opens, and it stays open",()=>{
    quiet(); const door=vaultDoor(), spot={kind:"siteDoor",house:armory(),door,x:armory().ox+door.x,z:armory().oz+door.z};
    expect(!useSiteDoor(spot) && !doorOpenAt(armory(),door.n),"the vault opens by hand");
    const foe=oneZombie("big",spot.x,spot.z+.9); for (let i=0;i<40;i++) { foe.wait=0; beatDoor(foe); } expect(!doorOpenAt(armory(),door.n),"or by force"); game.zombies=[];
    expect(useCallow(atPanel())==="needcard","without a card"); game.found.add("armorycard");
    expect(atPanel().kind==="vaultPanel" && useCallow(localAction())==="turning0" && useCallow(localAction())==="turning","start"); let most=0;
    for (let t=0;t<LOCK.hold+1 && !game.callow.open;t+=.5) { game.hero.hp=100; Object.assign(game.hero,{x:panelSpot().x,z:panelSpot().z+.9}); run(.5,still); most=Math.max(most,game.zombies.filter(z=>z.alarm).length); }
    expect(game.callow.open && doorOpenAt(armory(),door.n) && most>=5 && most<=LOCK.alive,"open "+game.callow.open+", most "+most);
    game=unpackGame(packGame(game)); expect(game.callow.open && doorOpenAt(armory(),door.n) && !callowAction(),"after loading");
    for (const key of ["armordrawings","nightdrawings"]) { Object.assign(game.hero,{x:FINDS[key].x,z:FINDS[key].z}); expect(!walkBlocked(game.hero.x,game.hero.z,.35) && findNear()?.key===key && takeFind(key),key); }
  });
  test("Walk away from the lock, or load the game, and it starts again",()=>{
    quiet(); game.found.add("armorycard"); atPanel(); useCallow(localAction()); run(5,still); expect(game.callow.left>60,"runs"); const copy=unpackGame(packGame(game)); expect(!copy.callow.left && !copy.callow.open,"loaded");
    Object.assign(game.hero,{x:700,z:350}); run(.2,still); expect(!game.callow.left && !game.callow.open && game.events.some(e=>e.type==="lockstop"),"far away");
    expect(useCallow(atPanel())==="turning0","again");
  });
  test("The beacon brings a load to the helipad after each major horde, and only the newest stays",()=>{
    quiet(); const b=beaconSpot(); Object.assign(game.hero,{x:b.x,z:b.z+1}); expect(!walkBlocked(game.hero.x,game.hero.z,.35) && localAction()?.kind==="beacon","no room at the beacon");
    expect(useCallow(localAction())==="needparts","without parts"); for (const [k,n] of Object.entries(BEACON_COST)) putIn(game.slots,newStack(k,n));
    expect(useCallow(localAction())==="beacon" && !callowAction() && !carried("cell"),"repair");
    const every=hordeEvery(), loads=()=>game.drops.filter(d=>d.flight); game.phase="night"; game.day=every-1; dawn(); expect(!loads().length,"too early");
    game.phase="night"; dawn(); expect(game.day===every+1 && loads().length===1 && loads()[0].slots.length===FLIGHT.kinds && leads().some(l=>l.id==="flight"),"no load after the horde");
    expect(!walkBlocked(...HELIPAD,.5),"something stands on the helipad"); game.phase="night"; game.day=every*2; dawn(); expect(loads().length===1,"they pile up");
    game=unpackGame(packGame(game)); expect(game.callow.beacon && game.callow.flight===2 && loads().length===1,"after loading");
  });
  test("Night goggles hide you in the dark, and a ballistic vest and an armored cab take what they say",()=>{
    quiet(); game.phase="day"; game.gear.extra=newStack("nightgoggles"); const day=noticeNow(); game.phase="night"; expect(noticeNow()===day*.75,"at night"); game.gear.extra=null; expect(noticeNow()===day,"without them");
    for (const key of ["armorvest","nightgoggles"]) { const r=RECIPES[key]; expect(r && TECHS[r.tech] && Object.keys(r.needs).every(k=>ITEMS[k]),key); expect(FINDS[TECHS[r.tech].find],key+" find"); }
    game.gear.torso=newStack("armorvest"); const car=game.cars[0]; car.mods=["cab"]; car.hp=400; hurtCar(car,30); const armored=400-car.hp; car.mods=[]; car.hp=400; hurtCar(car,30); expect(Math.abs(armored/(400-car.hp)-.67)<.01,"cab");
  });
}
