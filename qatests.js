// Tests for bugs that players found, so none of them comes back. tests.js runs them.

function testFound({test,expect,run,still,freshGame,oneZombie}) {
  const field=(x=0,z=8)=>{ freshGame(); game.nodes=new Map(); game.animals=[]; game.zombies=[]; game.toSpawn=[]; game.spawnWait=1e9; game.phase="night"; game.elapsed=1; Object.assign(game.hero,{x,z,angle:0,stamina:100,attack:null,wait:0}); game.selected=0; };
  const aim=(more={})=>({...still,aimX:0,aimZ:60,...more});
  const stand=(x,z,kind="walker",more={})=>Object.assign(oneZombie(kind,x,z),{stun:99,hp:999,maxHp:999},more);
  const named=name=>game.folk.people.find(p=>p.name===name);
  const atToll=()=>{ freshGame(); const p=PLACES.toll; Object.assign(game.hero,{x:p.x-15,z:p.z-4,hp:100,hunger:100,safe:1e9}); game.elapsed=5; growLand(); run(1.5); };

  test("A blow belongs to the weapon it began with, whatever you hold when it lands",()=>{
    field(); game.slots[0]=newStack("blade"); game.slots[1]=newStack("hammer"); const z=stand(0,9.2,"big"), blade=game.slots[0].life, hammer=game.slots[1].life;
    updateAttack(1/60,aim({shooting:true})); game.selected=1;
    for (let i=0;i<60;i++) updateAttack(1/60,aim());
    expect(Math.abs(999-z.hp-ITEMS.blade.melee.damage)<.01,"it did "+(999-z.hp)+" damage");
    expect(game.slots[0].life<blade && game.slots[1].life===hammer,"the wrong weapon wears down");
  });
  test("Taking a job back gives you the worn thing you put in, not a new one",()=>{
    field(); const key=Object.keys(RECIPES).find(k=>Object.keys(RECIPES[k].needs).some(n=>ITEMS[n].life)), part=Object.keys(RECIPES[key].needs).find(n=>ITEMS[n].life);
    const have=()=>{ game.slots.fill(null); for (const [k,n] of Object.entries(RECIPES[key].needs)) if (k!==part) receive({[k]:n}); game.slots[20]={...newStack(part),life:7}; game.jobs=[]; game.chest.slots.fill(null); };
    const start=()=>{ for (const t in TECHS) game.learned.add(t); for (const t of RECIPES[key].tools||[]) receive({[t]:1}); const at=RECIPES[key].at; RECIPES[key].at=""; const why=whyNotCraft(key), ok=beginRecipe(key); RECIPES[key].at=at; return ok?"":why||"no"; };
    have(); const why=start(); expect(!why && !game.slots.some(s=>s?.key===part),"does not start: "+key+" "+why); game=unpackGame(packGame()); expect(cancelJob(0),"can't be taken back");
    expect(game.slots.find(s=>s?.key===part)?.life===7,"it came back with "+game.slots.find(s=>s?.key===part)?.life);
  });
  test("Trees and high walls stop an arrow, low things and an open gate don't",()=>{
    const shot=(up=0)=>{ game.zombies=[]; const z=stand(0,13); shoot(0,8,0,20,12,0,"arrow"); if (up) Object.assign(game.bullets[0],{up,whole:12}); for (let i=0;i<40;i++) updateBullets(1/60); return z.hp<999; };
    const piece=(kind,more)=>game.pieces.set("0,5",{kind,cx:0,cz:5,x:0,z:10,hp:99,maxHp:99,...more});
    field(); expect(shot(),"an open field stops it");
    field(); game.nodes.set("0,5",{kind:"tree",x:0,z:10,cx:0,cz:5}); expect(!shot(),"it flies through a tree");
    field(); piece("wall"); expect(!shot(),"it flies through a palisade"); game.bullets=[]; expect(shot(TOWER_UP),"not over it from a watchtower");
    field(); piece("wall"); game.hero.z=8.9; game.pieces.get("0,5").z=10; const z=stand(0,12); shoot(0,8.9,0,20,12,0,"arrow"); for (let i=0;i<40;i++) updateBullets(1/60); expect(z.hp===999,"it starts on the other side of the wall");
    field(); piece("gate"); expect(!shot(),"through a closed gate"); field(); piece("gate",{open:true}); expect(shot(),"an open gate stops it");
    field(); piece("spikes"); expect(shot(),"stakes stop it");
  });
  test("Somebody behind a wall is not what your bow turns to",()=>{
    field(); game.slots[0]=newStack("bow"); game.pieces.set("0,5",{kind:"wall",cx:0,cz:5,x:0,z:10,hp:99,maxHp:99}); stand(0,12); const open=stand(5,12);
    expect(nearestFoe(12)===open,"it aims at the wall"); game.slots[0]=newStack("club"); game.pieces.clear(); expect(nearestFoe(12)!==open,"the closest one is not the closest");
  });
  test("A blow moves somebody inside the cabin too, but never through its wall",()=>{
    field(0,-3); game.slots[0]=newStack("hammer"); game.doorOpen=false; const z=stand(0,-1.4); z.stun=99; const from=z.z; strikeFoe(z,1,0,1,1.2,0,{force:.1}); for (let i=0;i<60;i++) slideOn(z,1/60);
    expect(z.z>from+.8,"it moved "+(z.z-from).toFixed(2)); for (let n=0;n<6;n++) { strikeFoe(z,1,0,1,1.5,0,{force:.1}); for (let i=0;i<60;i++) slideOn(z,1/60); } expect(z.z<2.72,"through the wall: "+z.z.toFixed(2));
  });
  test("The infected go for whoever is closest: a survivor beside them before you far away",()=>{
    freshGame(); const c=PLACES.landing; Object.assign(game.hero,{x:c.x,z:c.z-c.b-9,hp:100}); game.elapsed=5; growLand(); run(2);
    const who=folkNear.find(p=>standingFolk(p) && !p.hiding && gap(p,game.hero)>7); game.zombies=[]; expect(who,"nobody there");
    const spot=[[1.8,0],[-1.8,0],[0,1.8],[0,-1.8]].map(([a,b])=>({x:who.x+a,z:who.z+b})).find(s=>!walkBlocked(s.x,s.z,.5) && blowClear(s,who));
    addZombie("walker",spot.x,spot.z,{rising:0,roam:true}); const z=game.zombies[0]; z.after=9; const far=gap(z,who); who.hp=who.maxHp=999; for (let i=0;i<40;i++) { z.after=9; updateZombies(1/60); }
    expect(gap(z,who)<far-.2 || gap(z,who)<1.4,"it walks past "+who.name+": "+gap(z,who).toFixed(1));
    z.mad=6; const before=gap(z,game.hero); for (let i=0;i<60;i++) { z.mad=6; updateZombies(1/60); } expect(gap(z,game.hero)<before,"you hit it, and it does not turn to you");
  });
  test("With empty pockets there is no toll to pay, the first time or later",()=>{
    atToll(); const u=game.folk.units.toll; u.hail=null; u.rest=0; u.truce=0; u.spared=game.day+5; u.grudge=0; game.slots.fill(null); game.hero.safe=0; run(1);
    expect(u.hail && !u.hail.key,"they don't stop you"); const p=folkNear.find(p=>unitOf(p)==="toll"); expect(!payToll("toll"),"you paid nothing with nothing");
    if (typeof talkHTML==="function") { talkingTo=p; expect(!/data-talk="pay"/.test(talkHTML()),"the menu offers to pay"); }
    const line=lineFor(p,"toll"); expect(line && !/undefined|\b0\b/.test(line),"they say: "+line);
  });
  test("No tree grows through a boat, a fruit tree or the board of a town",()=>{
    freshGame(); let n=0;
    for (const place of PLACE_LIST) for (const [kind,x,z] of place.props) if (/^(rowboatOut|fruitTree|townSign)/.test(kind)) { n++; growLand(x,z,0); for (const node of game.nodes.values()) if (["tree","rock","ore"].includes(node.kind)) expect(Math.hypot(node.x-x,node.z-z)>(/Sign/.test(kind)?2.4:1.8),`${node.kind} in the ${kind} at ${x}, ${z}`); }
    expect(n>10,"only "+n+" looked at");
  });
  test("Every bandit pays once: also the ones you meet on the road, after saving or coming back",()=>{
    for (const back of ["save","leave"]) {
      atToll(); const p=named("Lint"); hurtFolk(p,999,"hero"); const drops=game.drops.length, standing=JSON.stringify(game.folk.groups), at={x:game.hero.x,z:game.hero.z};
      if (back==="save") game=unpackGame(packGame()); else { Object.assign(game.hero,{x:-120,z:0}); run(2); Object.assign(game.hero,at); }
      run(3); const again=named("Lint"); expect(!raidersNear.includes(again) || again.down>0,back+": it stands there again"); hurtFolk(again,999,"hero");
      expect(game.drops.length<=drops && JSON.stringify(game.folk.groups)===standing,back+": it paid twice");
    }
  });
  // ---------- From 0.64 ----------
  test("A nearly broken hammer wears out with its last blow, wherever you put it meanwhile",()=>{
    const swing=more=>{ field(); game.slots[0]={...newStack("hammer"),life:.4}; const z=stand(0,9.4,"big"); updateAttack(1/60,aim({shooting:true})); more(); for (let i=0;i<80;i++) updateAttack(1/60,aim()); return [999-z.hp,[...game.slots,...game.chest.slots,...game.drops.flatMap(d=>d.slots)].filter(s=>s?.key==="hammer")]; };
    for (const [what,more] of Object.entries({ "left alone":()=>{}, moved:()=>moveStack(0,9), sorted:()=>{ moveStack(0,20); sortSlots(game.slots,SETTINGS.belt); }, stored:()=>sendStack(0,game.slots,game.chest.slots), "dropped and picked up":()=>{ dropStack(0); takeDrop(game.drops.at(-1)); } })) {
      const [harm,all]=swing(more); expect(harm>0,what+": the blow never landed"); expect(all.length===1 && all[0].life===0,what+": it still has "+all[0]?.life);
    }
  });
  test("The cabin's own walls and its closed door stop arrows, and nothing aims through them",()=>{
    const shot=(x,z,tx,tz)=>{ game.zombies=[]; game.bullets=[]; const foe=stand(tx,tz); shoot(x,z,Math.atan2(tx-x,tz-z),20,16,0,"arrow"); for (let i=0;i<60;i++) updateBullets(1/60); return foe.hp<999; };
    for (const gun of ["bow","pistol"]) {
      field(0,1); game.slots[0]=newStack(gun); game.doorOpen=false; expect(!shot(0,1,0,7),"through the closed door"); expect(!nearestFoe(12),gun+" aims through the closed door");
      game.doorOpen=true; expect(shot(0,1,0,7),"the open door stops it"); expect(nearestFoe(12),gun+" doesn't aim through the open door");
      expect(!shot(0,0,8,0),"through the side wall"); expect(!nearestFoe(12),gun+" aims through the side wall"); game.hero.x=8; game.hero.z=0; expect(!shot(8,0,0,0),"from outside through the side wall");
    }
  });
  test("A medic who was beaten down gets up again, and heals nobody before that",()=>{
    field(); const medics=game.folk.people.filter(p=>p.role==="medic"); expect(medics.length,"there are no medics");
    for (const p of medics) for (const how of ["now","after a save"]) {
      freshGame(); let q=game.folk.people.find(o=>o.id===p.id); game.phase="day"; game.elapsed=60; const at=belongs(q); Object.assign(game.hero,{x:at.x+2,z:at.z,hp:50,safe:1e9}); growLand(); updateFolk(.02); expect(q.awake,q.name+" is not there");
      hurtFolk(q,999,"test"); expect(q.down>0,q.name+" stands"); expect(!canHeal(q),q.name+" heals lying down"); expect(folkInReach()?.who!==q,"you can talk to "+q.name+" lying down");
      if (how!=="now") { game=unpackGame(packGame()); q=game.folk.people.find(o=>o.id===p.id); updateFolk(.02); expect(q.down>20 && !canHeal(q) && !healAt(q),q.name+" stands up because of a save, hp "+q.hp+", down "+q.down); }
      for (let i=0;i<60*50 && q.down>0;i++) updateFolk(1/60);
      expect(!(q.down>0) && q.hp>=q.maxHp*.5,q.name+" never gets up"); game.hero.hp=50; expect(canHeal(q),q.name+" does not heal any more");
    }
  });
}
// Onyx's list of January 1, second half: menus, plans and what stays on the screen.
function testFoundMore({test,expect,freshGame}) {
  test("QA: plans count a toolbox that lies at headquarters",()=>{
    freshGame();
    const plan={kind:"cabin",key:"cabin"}, tools=planTools(plan), kind=tools.length?plan:{kind:"piece",key:Object.keys(SETTINGS.pieces).find(k=>SETTINGS.pieces[k].tools?.some(t=>IN_TOOLBOX.includes(t)))};
    game.slots=emptySlots(30);
    game.chest.slots[0]=newStack("toolbox");
    Object.assign(game.hero,{x:300,z:300});
    expect(planNeeds(kind).filter(n=>n.tool && IN_TOOLBOX.includes(n.key)).every(n=>n.own===1),"the toolbox has them all");
  });
  test("QA: Show me keeps the name you gave a pin",()=>{
    freshGame(); game.pins=[]; game.tracking=0;
    expect(markSpot(40,40) && trackedPin().name==="Pin 1","a pin"); changePin(1,"name","Our lake");
    expect(markSpot(40.5,40,"Old Mill") && trackedPin().name==="Our lake","the same spot: "+trackedPin().name);
    expect(markSpot(90,40,"Old Mill") && trackedPin().name==="Old Mill","a new one takes the name");
  });
  test("QA: everything in a room can be chosen where it is drawn",()=>{
    freshGame(); let all=0, missed=[];
    for (const h of HOUSES) for (const f of h.plan.floors) {
      const floor=floorOf(h,f.level);
      for (const item of floor.plan.stuff) {
        const b=partBox(item); all++;
        let hit=false;
        for (const u of [0,-.85,.85,-.5,.5]) for (const v of [0,-.85,.85,-.5,.5]) hit||=partAt(h,h.ox+b.x+u*b.w+f.level*PAGE,h.oz+b.z+v*b.d)?.item===item;
        if (!hit) missed.push(h.name+" "+item[0]);
      }
    }
    expect(all>1500 && missed.length<all*.01,missed.length+" of "+all+": "+missed.slice(0,8).join(", "));
  });
}
