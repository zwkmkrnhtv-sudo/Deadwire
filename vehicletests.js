// Tests for cars: repairing, driving, crashing, carrying, and what a save keeps. tests.js runs them.

function testVehicles({test,expect,freshGame,oneZombie}) {
  const FREE={gas:0,wheel:0};
  // A quiet field of grass without trees, and a car that runs in the middle of it.
  const ready=(kind="truck",more={})=>{
    freshGame(); game.nodes=new Map(); game.animals=[]; game.zombies=[]; game.toSpawn=[]; game.spawnWait=1e9; game.pieces=new Map(); game.edges=new Map(); game.crew=[]; game.folk.people=[]; meetFolk();
    for (const t of ["Motors","Outfit"]) game.learned.add(t);
    const car=game.cars.find(c=>c.kind===kind); Object.assign(car,{x:0,z:24,angle:Math.PI/2,lacks:{},fuel:20,hp:CARS[kind].hp,...more}); game.cars=[car];
    return car;
  };
  const sit=car=>{ const at=besideCar(car,0,CARS[car.kind].wide+.8); Object.assign(game.hero,at); const no=enterCar(car); expect(game.hero.drives===car.id,"not in the car: "+no); };
  const go=(s,c={},each)=>{ for (let t=0;t<s;t+=1/60) { game.played+=1/60; drive(1/60,{...FREE,...c}); each?.(); } };

  test("A new world has cars that don't run yet, in places you can reach, and nothing of them in your pack",()=>{
    freshGame(); expect(game.cars.length===CAR_SPOTS.length,"cars");
    for (const car of game.cars) { expect(!carRuns(car) && Object.keys(car.lacks).every(k=>ITEMS[k]),"runs"); expect(!siteInside(car.x,car.z) && shore(car.x,car.z)>3,car.id+" in a house or water"); expect(car.slots.every(s=>!s),"full"); const n=carTight(car,car.x,car.z,car.angle); expect(!n,car.id+" is stuck in something: "+n); }
    expect(!["tyre","carbattery","petrol"].some(k=>carried(k)),"given for free");
  });
  test("You repair a car with the parts it lacks, a wrench, fuel, and only once you know how",()=>{
    const car=ready("truck",{lacks:{tyre:2,carbattery:1},fuel:0,hp:100}); game.learned.delete("Motors"); Object.assign(game.hero,besideCar(car,3.2,0));
    expect(carAction()?.part==="hood","hood"); for (const [k,n] of [["tyre",2],["carbattery",1],["petrol",2],["sheet",30],["bolts",40]]) putIn(game.slots,newStack(k,n));
    expect(fitPart(car,"tyre") && car.lacks.tyre===2,"without knowing how"); game.learned.add("Motors"); expect(fitPart(car,"tyre"),"without a wrench"); putIn(game.slots,newStack("wrench"));
    expect(!fitPart(car,"tyre") && !fitPart(car,"tyre") && !car.lacks.tyre && !carried("tyre"),"tyres"); expect(!fitPart(car,"carbattery"),"battery"); expect(fitPart(car,"carbattery"),"a second battery");
    expect(!carRuns(car) && enterCar(car),"no fuel"); expect(!fillTank(car) && car.fuel===5 && carried("petrol")===1,"fuel"); const hp=car.hp; expect(!mendCar(car) && car.hp>hp,"mend"); expect(carRuns(car),"runs");
    for (let i=0;i<9;i++) mendCar(car); expect(car.hp===CARS.truck.hp && carried("sheet")>0,"never more than whole, never paid for nothing");
  });
  test("It speeds up, brakes, turns, goes backwards, and is faster on a road than on grass",()=>{
    const car=ready(); sit(car); go(3,{gas:1}); const grass=car.v; expect(grass>7 && grass<CARS.truck.top*.75,"grass "+grass); expect(car.x>12 && Math.abs(car.z-24)<.01,"straight on"); const angle=car.angle; go(.6,{gas:.4,wheel:1}); expect(car.angle>angle+.15,"turns left"); 
    go(2,{gas:-1}); expect(car.v<0,"backs up"); go(3); expect(car.v===0,"rolls out"); expect(car.fuel<20 && car.fuel>19,"fuel "+car.fuel);
    const r=ROADS.find(l=>l.kind==="main").path, [a,b]=[r[4],r[8]]; const road=ready("wagon",{x:a[0],z:a[1],angle:Math.atan2(b[0]-a[0],b[1]-a[1])}); expect(groundPace(road)===1,"road"); sit(road);
    for (const kind in CARS) { const c=ready(kind); sit(c); go(20,{gas:1}); expect(c.v<=CARS[kind].top*CARS[kind].rough+.01,kind+" "+c.v); }
  });
  test("With the stick it drives the way you push, and backs out when you pull straight back",()=>{
    const car=ready(); sit(car); for (let i=0;i<300;i++) { game.played+=1/60; drive(1/60,{moveX:0,moveZ:1}); } expect(Math.abs(Math.atan2(Math.sin(car.angle),Math.cos(car.angle)))<.12,"angle "+car.angle);
    const c=ready(); sit(c); for (let i=0;i<40;i++) drive(1/60,{moveX:-1,moveZ:0}); expect(c.v<0 && c.x<0,"back");
  });
  test("It never goes through walls, trees or houses, and a hard crash costs",()=>{
    const car=ready(); for (let z=8;z<17;z++) game.edges.set("8,"+z+",x",{kind:"wall",side:"x",cx:8,cz:z,x:17,z:z*2,hp:500,maxHp:500}); sit(car); go(4,{gas:1}); expect(besideCar(car,CARS.truck.long,0).x<17.1 && Math.abs(car.angle-Math.PI/2)<.01,"through the wall "+car.x+" "+car.angle); expect(car.hp<CARS.truck.hp,"no damage");
    const t=ready(); t.x=0; game.nodes.set("8,12",{kind:"tree",x:16,z:24,cx:8,cz:12}); sit(t); go(4,{gas:1}); expect(t.x+CARS.truck.long<16,"through the tree"); const at=t.hp; go(1,{gas:.2}); expect(t.hp===at,"leaning on it hurts");
    go(1.5,{gas:-1}); expect(t.x<12,"can't get away");
    for (let i=0;i<60;i++) { const c=ready(["truck","wagon","van"][i%3],{x:-178+((i*37)%50)-25,z:-16+((i*53)%70)-35,angle:i*1.7}); game.cars=[c]; growLand(c.x,c.z); settleCars(); if (!carFits(c,c.x,c.z,c.angle)) continue; sit(c); go(5,{gas:1,wheel:Math.sin(i)}); expect(carTight(c,c.x,c.z,c.angle)===0,"inside something after run "+i); }
  });
  test("Fast, it knocks the infected over and wears. Standing, they beat on it and not on you",()=>{
    const car=ready(); sit(car); game.zombies=[oneZombie("walker",14,24)].flat().filter(Boolean); const z=game.zombies[0]; Object.assign(z,{x:14,z:24,rising:0}); const hp=z.hp; go(2.6,{gas:1}); expect(z.hp<hp && z.down>0 || z.hp<=0,"not hit "+z.hp); expect(car.hp<CARS.truck.hp && car.hp>CARS.truck.hp*.9,"car "+car.hp);
    const c=ready(); sit(c); game.hero.hp=100; hurtHero(20,"walker"); expect(game.hero.hp===100 && c.hp<CARS.truck.hp,"hits you"); hurtHero(20,"raider"); expect(game.hero.hp<100 && game.hero.hp>90,"arrow"); c.hp=.1; hurtHero(20,"walker"); expect(c.hp===0 && !carRuns(c),"dead car"); go(1,{gas:1}); expect(c.v===0,"drives on"); expect(!leaveCar() && !game.hero.drives,"can't leave");
  });
  test("Companions that follow you ride along, and get out with you",()=>{
    const car=ready(); game.hero.angle=0; game.crew=[1,2,3,4,5].map(i=>({id:i,anchor:{x:i,z:26},name:"C"+i,kind:"walker",look:i,condition:100,order:i===5?"Hold":"Follow",modules:["link"],slots:emptySlots(4),path:[],scan:0,wait:0,delay:0,x:i,z:26})); sit(car);
    expect(ridersOf(car).length===4,"riders "+ridersOf(car).length); go(3,{gas:1}); for (let i=0;i<30;i++) updateCrew(1/60); for (const c of ridersOf(car)) expect(Math.hypot(c.x-car.x,c.z-car.z)<3,"left behind"); expect(Math.hypot(game.crew[4].x-car.x,game.crew[4].z-car.z)>5,"took one that waits");
    go(3); expect(!leaveCar() && !ridersOf(car).length,"still riding"); for (const c of [...game.crew,game.hero]) expect(!walkBlocked(c.x,c.z,.3),"stuck in the car");
  });
  test("The back of a car holds things, counts for crafting beside it, and a rack makes more room",()=>{
    const car=ready(); Object.assign(game.hero,besideCar(car,-3.2,0)); expect(carAction()?.part==="back","back"); putIn(car.slots,newStack("steel",20)); putIn(car.slots,newStack("bolts",30)); putIn(car.slots,newStack("sheet",30)); putIn(car.slots,newStack("tube",30)); putIn(car.slots,newStack("rope",5)); putIn(game.slots,newStack("wrench")); game.builds++;
    expect(have("steel")===20,"have "+have("steel")); const n=car.slots.length; for (const key of ["rack","plates","bullbar"]) expect(!outfitCar(car,key),key+" "+outfitCar(car,key)); expect(car.slots.length===n+MOD_SLOTS && outfitCar(car,"rack"),"rack"); expect(carTop(car)<CARS.truck.top,"plates weigh nothing");
  });
  test("A save keeps the car, its load and you in it. Worlds from before cars get them, and odd numbers are put right",()=>{
    const car=ready("truck",{fuel:12.5,mods:["beams"]}); game.cars=freshCars().map(c=>c.id===car.id?car:c); putIn(car.slots,newStack("steel",7)); sit(car); go(1,{gas:1}); const back=unpackGame(packGame()), c=back.cars.find(o=>o.id===car.id);
    expect(back.hero.drives===car.id && Math.abs(c.x-car.x)<1e-6 && Math.abs(c.fuel-car.fuel)<1e-6 && countIn(c.slots,"steel")===7 && hasMod(c,"beams") && !c.v,"kept");
    const old=JSON.parse(packGame(),unpackValue); delete old.cars; old.hero.drives="truck"; const whole=makeWhole(old); expect(whole.cars.length===CAR_SPOTS.length && !whole.hero.drives,"old world");
    const bad=JSON.parse(packGame(),unpackValue); Object.assign(bad.cars[0],{x:"far",fuel:1e9,hp:-4,lacks:{tyre:99,gold:3},slots:[{key:"nothing",n:3}],mods:["wings"]}); const c0=makeWhole(bad).cars[0]; expect(Number.isFinite(c0.x) && c0.fuel===CARS.truck.tank && c0.hp===0 && !c0.lacks.gold && c0.lacks.tyre<=4 && !c0.mods.length && c0.slots.every(s=>!s),"odd numbers");
  });
  test("A companion works the bolt thrower: it turns, shoots what it sees, uses bolts from the back, and stops without",()=>{
    const car=ready("truck"); Object.assign(game.hero,besideCar(car,-3.2,0)); game.learned.add("Turrets"); for (const [k,n] of [["steel",10],["gears",5],["tube",5],["motor",2]]) putIn(car.slots,newStack(k,n)); putIn(game.slots,newStack("wrench")); game.builds++;
    expect(outfitCar(car,"thrower"),"without knowing how"); game.learned.add("Mounted"); expect(!outfitCar(car,"thrower"),outfitCar(car,"thrower")); const van=ready("van"); expect(/fit/.test(outfitCar(van,"thrower")),"on a van");
    const t=ready("truck",{mods:["thrower"]}), c={id:1,name:"Echo",kind:"walker",look:3,condition:100,order:"Follow",modules:["link"],slots:emptySlots(4),path:[],scan:0,wait:0,delay:0,x:1,z:26}; game.crew=[c]; sit(t); putIn(t.slots,newStack("bolts",3));
    const z=oneZombie("walker",-8,24); Object.assign(z,{x:-8,z:24,rising:0}); game.zombies=[z]; const hp=z.hp; go(1.2,{},()=>updateBullets(1/60)); expect(z.hp<hp || !game.zombies.length,"not hit"); expect(countIn(t.slots,"bolts")<3,"free bolts"); expect(Math.abs(Math.atan2(Math.sin(t.aim+Math.PI/2),Math.cos(t.aim+Math.PI/2)))<.2,"aims at "+t.aim); expect(Math.hypot(c.x-t.x,c.z-t.z)<2.2,"gunner lost");
    go(6,{},()=>updateBullets(1/60)); game.zombies=[Object.assign(oneZombie("walker",-8,24),{x:-8,z:24,rising:0})]; const left=countIn(t.slots,"bolts"), h2=game.zombies[0].hp; if (!left) { go(3,{},()=>updateBullets(1/60)); expect(game.zombies[0].hp===h2,"shoots without bolts"); }
    putIn(t.slots,newStack("bolts",20)); game.edges.set("-3,12,x",{kind:"wall",side:"x",cx:-3,cz:12,x:-5,z:24,hp:500,maxHp:500}); for (const k of [11,13]) game.edges.set("-3,"+k+",x",{kind:"wall",side:"x",cx:-3,cz:k,x:-5,z:k*2,hp:500,maxHp:500}); const n=countIn(t.slots,"bolts"); game.zombies=[Object.assign(oneZombie("walker",-9,24),{x:-9,z:24,rising:0})]; go(2,{},()=>updateBullets(1/60)); expect(countIn(t.slots,"bolts")===n,"shoots at a wall"); game.edges.clear();
    game.crew=[]; go(2,{},()=>updateBullets(1/60)); expect(countIn(t.slots,"bolts")===n,"shoots by itself");
  });
  test("Dying at the wheel leaves the car where it stands, and nobody can build on it",()=>{
    const car=ready(); sit(car); go(1,{gas:1}); const x=car.x; hurtHero(1e5,"crash"); expect(game.hero.dead && !game.hero.drives && car.x===x,"dead"); respawn(); expect(!game.hero.drives && game.cars.includes(car),"gone");
    const c=ready("truck",{x:0,z:28}); game.hero.x=12; game.hero.z=28; game.learned.add("Construction"); putIn(game.slots,newStack("wood",100)); putIn(game.slots,newStack("plank",100)); expect(carAt(0,28) && walkBlocked(1,28,.5),"no walking through"); expect(whyNot("fence",0,14),"built on it");
  });
}
