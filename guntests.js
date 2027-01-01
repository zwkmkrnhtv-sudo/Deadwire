// Tests for guns, what goes on them, ammunition and noise. tests.js runs them.

function testGuns({test,expect,run,still,freshGame,oneZombie}) {
  const ready=(key,load,on={})=>{ freshGame(); game.chest.slots=emptySlots(18); game.nodes=new Map(); game.animals=[]; game.zombies=[]; game.toSpawn=[]; game.spawnWait=1e9; game.phase="night"; game.elapsed=1;
    Object.assign(game.hero,{x:0,z:8,angle:0,stamina:100,attack:null,wait:0,bloom:0,steady:0}); game.slots=emptySlots(30); game.slots[0]=newStack(key); game.selected=0; const g=game.slots[0]; g.on={...on}; g.load=load??gunOf(g).mag; return g; };
  const aim={...still,aimX:0,aimZ:60}, stand=(x,z,kind="walker",more={})=>Object.assign(oneZombie(kind,x,z),{stun:99},more);
  const tick=(seconds,more={})=>{ for (let t=0;t<seconds;t+=1/60) { updateStance({...aim,...more}); updateAttack(1/60,{...aim,...more}); updateBullets(1/60); } };
  const pull=(more={})=>{ tick(1/60,{...more,shooting:true}); tick(.5,{...more,shooting:false}); };

  test("A new player has no gun, and no gun costs nothing to get",()=>{
    newGame(7); const all=[...game.slots,...game.chest.slots,...game.drops.flatMap(d=>d.slots)].filter(Boolean);
    expect(!all.some(s=>isGun(s) || ITEMS[s.key].mount || ["rounds","shells","longs"].includes(s.key)),"something lies in the cabin");
    for (const key of GUNS) { const r=RECIPES[key]; expect(r && r.tech,key+" has no technology"); expect(Object.keys(r.needs).length>2,key+" is too cheap"); }
    expect(!knows("Gunsmith") && whyNotLearn("Gunsmith"),"gunsmithing without the book");
  });
  test("Every gun shoots what it says, once for each pull, and every round is counted",()=>{
    for (const key of GUNS) {
      const g=ready(key), spec=gunOf(g), z=stand(0,11,"big",{hp:9999,maxHp:9999}); game.hero.steady=1;
      pull({aiming:true}); expect(g.load===spec.mag-1,key+" used "+(spec.mag-g.load)); const hurt=9999-z.hp;
      expect(hurt>spec.damage*.5 && hurt<=spec.damage*spec.pellets+.01,key+" did "+hurt.toFixed(0)+" of "+spec.damage*spec.pellets);
      if (!spec.auto) { const was=g.load; game.hero.wait=0; tick(1,{shooting:true}); expect(g.load===was-1,key+" keeps firing by itself"); }
      else { const was=g.load; game.hero.wait=0; tick(1,{shooting:true}); expect(g.load<was-2,key+" stops"); }
    }
  });
  test("An empty gun loads by itself when you have rounds, and none are lost or made",()=>{
    for (const key of GUNS) {
      const g=ready(key,0), spec=gunOf(g); receive({[spec.ammo]:spec.mag+3}); const all=()=>g.load+carried(spec.ammo), before=all();
      pull(); expect(game.hero.loading || g.load,key+" doesn't load"); for (let i=0;i<20 && (game.hero.loading || g.load<spec.mag);i++) tick(.5);
      expect(g.load===spec.mag && all()===before,key+`: ${g.load} in it, ${all()} of ${before} there`);
      expect(!startLoading(),key+" loads when it is full");
    }
    const g=ready("pistol",0); receive({rounds:4}); startLoading(); tick(.5); game.selected=1; tick(2); expect(g.load===0 && carried("rounds")===4,"loads in your pack");
    game.selected=0; startLoading(); tick(2); expect(g.load===4 && !carried("rounds"),"takes what there is: "+g.load);
    const p=ready("pump",0); receive({shells:5}); startLoading(); tick(.6); expect(p.load===1,"not one by one"); game.hero.wait=0; pull(); expect(p.load===0,"can't stop loading to shoot: "+p.load);
  });
  test("Parts go on where they fit, change what the gun does, and come back whole",()=>{
    for (const part of Object.keys(ITEMS).filter(k=>ITEMS[k].mount)) { expect(gunsFor(part).length,part+" fits nothing"); expect(ITEMS[part].mount.good && ITEMS[part].mount.bad,part+" has no downside"); expect(RECIPES[part],"nobody can make "+part); }
    const g=ready("carbine",20); receive({bigmag:1,quickmag:1,quiet:1,choke:1,scope:1,grip:1}); const at=k=>game.slots.findIndex(s=>s?.key===k), plain={...gunOf(g)};
    expect(mountPart(g,at("choke"))==="Doesn't fit","a choke on a carbine");
    expect(!mountPart(g,at("bigmag")) && gunOf(g).mag===32 && !have("bigmag"),"magazine "+gunOf(g).mag);
    expect(!mountPart(g,at("quiet")) && gunOf(g).loud<plain.loud*.4 && gunOf(g).damage<plain.damage,"suppressor");
    expect(!mountPart(g,at("scope")) && gunOf(g).view===8 && gunOf(g).range>plain.range,"scope");
    g.load=32; expect(!mountPart(g,at("quickmag")) && g.load===16 && carried("rounds")===0 && carried("longs")===16 && carried("bigmag")===1,`swap: ${g.load} in it, ${carried("longs")} out`);
    expect(!unmount(g,"muzzle") && carried("quiet")===1 && !g.on.muzzle,"comes off"); expect(!unloadGun(g) && g.load===0 && carried("longs")===32,"unload");
    takeFrom(game.slots,"longs",99); for (let i=0;i<game.slots.length;i++) game.slots[i]||={key:"hoe",n:1}; g.load=5; const was=JSON.stringify(game.slots);
    expect(unmount(g,"sight") && unloadGun(g) && JSON.stringify(game.slots)===was,"a full pack loses something");
  });
  test("Taking a gun apart gives back everything on it, once",()=>{
    const g=ready("rifle",3,{sight:"scope",muzzle:"brake"}); expect(/screwdriver/.test(stripGun(0)) && game.slots[0]===g,"without a tool: "+stripGun(0)); receive({driver:1});
    expect(!stripGun(0) && !game.slots.some(isGun),"still there"); expect(carried("scope")===1 && carried("brake")===1 && carried("longs")===3 && carried("gunparts")===3,"parts "+carried("gunparts"));
  });
  test("Aiming makes you steadier and slower, moving and kick throw you off",()=>{
    const g=ready("rifle"); tick(.05); const hip=spreadNow(); tick(2,{aiming:true}); const still=spreadNow(); expect(still<hip*.2,`${hip} to ${still}`); expect(aimPace()<.7,"no slower");
    tick(.1,{aiming:true,moveX:1}); expect(spreadNow()>still*1.4,"moving"); tick(.5,{aiming:true}); game.hero.wait=0; tick(1/60,{aiming:true,shooting:true}); expect(spreadNow()>still+2,"no kick"); tick(2,{aiming:true}); expect(spreadNow()<still+.1,"never settles");
    tick(.1,{aiming:true,sprint:true,moveX:1}); expect(!game.hero.running,"aims while it runs"); tick(.1); expect(aimPace()===1,"stays slow");
    g.on={side:"laser"}; tick(.1); expect(spreadNow()<hip*.6,"a laser does nothing");
  });
  test("Rounds stop at walls, trees and gates, and don't reach through",()=>{
    ready("rifle"); game.hero.steady=1; game.pieces.set("0,5",{kind:"wall",cx:0,cz:5,x:0,z:10,hp:99,maxHp:99}); const z=stand(0,13), hp=z.hp; pull({aiming:true}); expect(z.hp===hp,"through your wall");
    game.pieces.clear(); game.nodes.set("0,5",{kind:"tree",x:0,z:10,cx:0,cz:5}); game.slots[0].load=4; game.hero.wait=0; game.hero.steady=1; pull({aiming:true}); expect(z.hp===hp,"through a tree");
    game.nodes.clear(); game.slots[0].load=4; game.hero.wait=0; game.hero.steady=1; pull({aiming:true}); expect(z.hp<hp,"and never at all");
    const g=ready("coach"); game.hero.steady=1; const near=stand(0,10,"big",{hp:999,maxHp:999}); pull({aiming:true}); const close=999-near.hp; near.hp=999; near.x=0; near.z=17; near.vx=near.vz=0; g.load=2; game.hero.wait=0; game.hero.steady=1; pull({aiming:true});
    expect(close>90 && 999-near.hp<close*.6,`a coach gun does ${close.toFixed(0)} close and ${(999-near.hp).toFixed(0)} far`);
  });
  test("They hear a shot and come to look, and a suppressor keeps it between you",()=>{
    const heardBy=(key,on)=>{ const g=ready(key,1,on); const z=Object.assign(oneZombie("walker",0,26),{roam:true,originX:0,originZ:26,after:0,idle:4}); g.load=1; pull({aimX:60}); return z.originZ<20; };
    expect(heardBy("rifle"),"a rifle is silent"); expect(!heardBy("rifle",{muzzle:"quiet"}),"a suppressor does nothing"); expect(!heardBy("nailer"),"a nail gun wakes the whole street");
    const z=Object.assign(oneZombie("walker",0,26),{roam:true,originX:0,originZ:26,after:0}); makeNoise(0,8,30); const from=z.z; for (let t=0;t<4;t+=1/60) wander(z,1/60); expect(from-z.z>5,"it walks "+(from-z.z).toFixed(1)+" m in four seconds");
  });
  test("A worn gun jams, a care kit mends it, and a repair kit doesn't",()=>{
    const g=ready("pistol",10); let jams=0; for (let i=0;i<60;i++) { g.load=10; g.life=6; game.hero.wait=0; game.events=[]; pull(); jams+=game.events.some(e=>e.type==="jam"); } expect(jams>2 && jams<20,jams+" jams of 60");
    jams=0; for (let i=0;i<30;i++) { g.load=10; g.life=g.life=200; game.hero.wait=0; game.events=[]; pull(); jams+=game.events.some(e=>e.type==="jam"); } expect(!jams,"jams when it is fine");
    receive({patch:1}); expect(!fixStack(g),"a repair kit works "+have("gunkit")+g.key+fixedWith(g.key)); receive({gunkit:1}); expect(fixStack(g) && g.life===ITEMS.pistol.life && !have("gunkit") && have("patch")===1,"a care kit doesn't");
  });
  test("The first police locker, ranger's box and farm have a gun for sure, and only once",()=>{
    freshGame(); const a=firstGun("police","footlocker"); expect(a.pistol===1 && a.rounds>9,"police"); expect(!firstGun("police","footlocker"),"twice"); expect(firstGun("police","safe").pump && firstGun("farm","cupboard").coach && !firstGun("farm","footlocker") && firstGun("ranger","cache").rifle,"the others");
    const again=unpackGame(packGame()); expect(again.armed.pistol && again.armed.rifle,"a save forgets it");
    for (const key of [...GUNS,"rounds","shells","longs","gunkit","primer","gunparts"]) expect(whereIs(key),"nobody knows where "+key+" is"); 
    for (const key of ["gunbook","gundrawings"]) expect(Number.isFinite(FINDS[key].x),key+" lies nowhere");
  });
  test("Guns keep their parts and rounds in a save, a box, a bag and a trade, and nonsense is put right",()=>{
    const g=ready("carbine",17,{sight:"dot",mag:"bigmag"}); game.hero.loading={stack:g,t:0,whole:2}; const whole=unpackGame(packGame()); let s=whole.slots[0]; expect(s.load===17 && s.on.sight==="dot" && s.on.mag==="bigmag" && !whole.hero.loading,"save");
    const box=emptySlots(3); sendStack(0,game.slots,box); expect(box[0].load===17 && box[0].on.sight==="dot","box"); sendStack(0,box,game.slots); const i=game.slots.findIndex(isGun); dropStack(i); takeDrop(game.drops.at(-1)); s=game.slots.find(isGun); expect(s.load===17 && s.on.mag==="bigmag","bag");
    s=soundGun({key:"pistol",n:3,life:50,load:999,on:{sight:"longscope",side:"laser",tail:"x"}}); expect(s.n===1 && s.load===10 && !s.on.sight && s.on.side==="laser" && !s.on.tail,"nonsense: "+JSON.stringify(s));
    s=soundGun({key:"pistol",n:1,life:50}); expect(s.load===0 && s.on,"a bare one");
  });
}
