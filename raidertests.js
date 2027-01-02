// Tests for how bandits fight (raiders.js). tests.js runs them.

function testRaiders({test,expect,run,still,freshGame}) {
  const named=name=>game.folk.people.find(p=>p.name===name);
  const meet=(camp,day=2)=>{ freshGame(); game.day=day; const p=PLACES[camp]; Object.assign(game.hero,{x:p.x-15,z:p.z-4,hp:100,hunger:100,safe:1e9}); game.elapsed=5; growLand(); run(1.5,still); enrage(camp); game.events.length=0; };
  const gang=unit=>folkNear.filter(p=>unitOf(p)===unit);

  test("Bandits find guns only after the first big horde",()=>{
    meet("toll",2); expect(gang("toll").length>2 && !gang("toll").some(p=>RAID_ARMS[p.weapon]?.loud),"a gun on the second day");
    meet("toll",hordeEvery()+2); expect(named("Moss").weapon==="pistol","still none after the horde");
    for (const id in LATE_ARMS) expect(game.folk.people.some(p=>p.id===id),id+" is nobody");
  });
  test("Whoever shoots waits out of sight, steps out, aims long enough to see it, and goes back",()=>{
    meet("toll",8); const moss=named("Moss"), seen=new Set(); let hid=false, aimed=0, least=9, shots=0;
    run(25,still,()=>{ const r=moss.raid; if (r) seen.add(r.what); if (r?.what==="wait" && !clearWay(moss,game.hero)) hid=true; if (moss.aiming) aimed+=1/60; for (const e of game.events) if (e.type==="raidshot") { if (!(shots++%3)) least=Math.min(least,aimed); } if (!moss.aiming) aimed=0; game.events.length=0; });
    expect(hid && seen.has("out") && seen.has("shoot"),"never took cover: "+[...seen]); expect(shots>2,"never fired"); expect(least>=RAID_ARMS.pistol.aim-.05,"no warning: "+least);
  });
  test("Never more than two strike at you at once, and somebody gets behind you",()=>{
    meet("toll",2); for (const p of gang("toll")) { p.weapon="bat"; p.raid=null; p.runs=0; }
    let most=0, behind=0;
    run(14,still,()=>{ game.hero.angle=0; const all=gang("toll").filter(standingFolk); most=Math.max(most,all.filter(p=>p.raid?.what==="strike").length); if (all.some(p=>p.z<game.hero.z-1.5 && gap(p,game.hero)<6)) behind++; game.events.length=0; });
    expect(most===RAID.busy,"at once: "+most); expect(behind>60,"nobody goes around you");
  });
  test("The last one gives up: what they carried is there once, also after saving, and they walk away alive",()=>{
    meet("toll",2); const all=gang("toll"), last=all.find(p=>p.role!=="boss"), bags=()=>game.drops.filter(d=>d.bag).length, standing=game.folk.groups.yard.standing;
    for (const p of all) if (p!==last) { last.runs=0; hurtFolk(p,999,"hero"); last.runs=0; }
    expect(last.gives>0 && last.hp>0,"fights on alone"); const had=bags(); expect(had===all.length,"bags: "+had+" of "+all.length);
    run(.5,still); expect(!raidersNear.includes(last) && last.act==="yield","you can still strike them"); hurtFolk(last,999,"hero"); expect(bags()===had && !(last.down>0),"robbed twice");
    const back=unpackGame(packGame()); expect(back.folk.people.find(p=>p.id===last.id).gone===game.day,"stands there again after loading");
    run(RAID.yield+14,still); expect(!last.awake,"never leaves"); expect(game.folk.groups.yard.standing>standing,"nobody hears of it");
  });
  test("A bandit's round hits you in the open and not through a wall",()=>{
    meet("toll",8); game.hero.safe=0; game.folk.units.toll.angry=false; const p=named("Moss"), shoot=(x,z)=>{ game.bullets=[{kind:"round",by:"raider",from:p.id,x,z,dx:1,dz:0,angle:1.57,damage:8,left:14,whole:14,pierce:0}]; game.hero.hp=100; updateBullets(1/60); for (let i=0;i<20;i++) updateBullets(1/60); return game.hero.hp; };
    Object.assign(game.hero,{x:60,z:30}); growLand(); let open=null; for (let z=10;z<60 && !open;z+=3) for (let x=40;x<90;x+=5) if (clearWay({x:x-8,z},{x,z})) { open=[x,z]; break; }
    Object.assign(game.hero,{x:open[0],z:open[1]}); expect(shoot(open[0]-8,open[1])<100,"it flies past");
    const h=HOUSES.find(h=>h.name==="Clinic"); Object.assign(game.hero,{x:h.box.x0+1,z:h.box.z0+3}); expect(shoot(h.box.x0-7,h.box.z0+3)===100,"through the wall");
  });
}
