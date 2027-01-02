// Cars that run again: where they stand, what they need, how they drive, crash, carry and burn fuel. No drawing.
// A car looks along +z like the wrecks. game.cars holds them all. hero.drives is the id of the one you sit in.

items({
  tyre:["Tyre","Still holds air. Two arms full.","Parts",{ rare:1, stack:2 }],
  carbattery:["Car battery","Heavy, and not quite dead.","Parts",{ rare:1, stack:1 }],
  petrol:["Petrol can","Five liters. Smells like the old days.","Supplies",{ stack:6, find:[1,2] }],
});
// top: meters a second on a road. rough: how much of that is left on grass. pull: how fast it gets going. axle: between the wheels.
const CARS={
  truck:{ name:"Farm pickup", top:15.5, rough:.66, pull:5.6, axle:3.0, long:2.58, wide:1.02, tank:45, hp:420, slots:24, seats:4, mass:1.25, about:"Goes anywhere, and carries a lot." },
  wagon:{ name:"Station wagon", top:19, rough:.46, pull:7.2, axle:2.65, long:2.3, wide:.92, tank:38, hp:300, slots:14, seats:3, mass:1, about:"The fastest thing on a road, and no friend of mud." },
  van:{ name:"Delivery van", top:13, rough:.52, pull:4.2, axle:3.3, long:2.62, wide:1.02, tank:60, hp:520, slots:40, seats:6, mass:1.6, about:"A store on wheels. Slow, and hard to stop." },
};
// Where each one stands in a new world, and what was taken from it. fuel in liters, hp as a share.
const CAR_SPOTS=[
  { id:"farm", kind:"truck", x:-175.5, z:-14.5, angle:1.3, lacks:{tyre:2,carbattery:1}, fuel:3, hp:.55, paint:0 },
  { id:"town", kind:"wagon", x:205, z:-41.5, angle:1.57, lacks:{tyre:1,carbattery:1,motor:1}, fuel:2, hp:.5, paint:1 },
  { id:"works", kind:"van", x:597.6, z:-567, angle:0, lacks:{tyre:3,carbattery:1,gears:1}, fuel:4, hp:.45, paint:2 },
];
const CAR_TYRES=4, LITERS=5;
const DRIVE={ brake:13, roll:.34, rub:.7, reverse:.36, turn:.62, crash:5, idle:.0022, burn:.0031, call:9, over:2.4, knock:1.05, mend:.25 };
const CAR_MENDS={ cost:{sheet:3,bolts:4}, tools:["wrench"] };
// What you can put on. Each one shows.
const CAR_MODS={
  bullbar:{ name:"Bull bar", about:"Hitting somebody costs the car half as much, and it takes more to stop it.", cost:{tube:6,bolts:6,steel:2} },
  plates:{ name:"Steel plates", about:"The car takes half the damage, and is a little slower.", cost:{sheet:8,bolts:10,steel:4} },
  rack:{ name:"Roof rack", about:"Ten more slots.", cost:{tube:6,bolts:4,rope:2} },
  beams:{ name:"Light bar", about:"Shines twice as far at night.", cost:{lightbulb:4,cable:3,fuse:1} },
  thrower:{ name:"Bolt thrower", only:"truck", tech:"Mounted", about:"Stands on the bed. The first companion who rides along works it, with bolts out of the back of the car.", cost:{steel:6,gears:4,tube:4,motor:1} },
};
const THROWER={ range:17, damage:36, reload:.9, turn:5, ammo:"bolts", at:-1.32, behind:.62 };
const MOD_SLOTS=10;

Object.assign(FINDS,{ carbook:{ name:"Garage manual", model:"bookBlue", about:"Oil on every page. Somebody crossed out half of it and wrote down what really works.", where:"Millbrook", ...spotIn("Workshop",0,.55,1) } });
Object.assign(TECHS,{
  Motors:{ name:"Car repair", branch:"Transport", about:"Get an old car running: tyres, a battery, the engine and the tank.", find:"carbook", needs:["Machines"], cost:{oil:1,manual:1} },
  Outfit:{ name:"Car outfitting", branch:"Transport", about:"A bull bar, steel plates, a roof rack and a light bar.", needs:["Motors","Carpentry"], cost:{steel:4,bolts:10,manual:1} },
  Mounted:{ name:"Mounted gear", branch:"Transport", about:"A bolt thrower for the bed of a pickup, worked by a companion.", needs:["Outfit","Turrets"], cost:{steel:8,gears:4,circuit:2,papers:1} },
});
Object.assign(RECIPES,{
  petrol:{ needs:{oil:2,cleaner:1}, time:5, tech:"Motors", at:"bench", group:"Supplies" },
  carbattery:{ needs:{cell:10,cable:2,plastic:2}, tools:["pliers"], time:6, tech:"Motors", at:"bench", group:"Supplies" },
});
for (const [place,more] of Object.entries({ garage:{tyre:4,carbattery:2.5,petrol:6}, farm:{tyre:1.2,petrol:3}, street:{tyre:1.6,petrol:2.4,carbattery:.9}, heavy:{carbattery:1.2,petrol:3}, factory:{petrol:2,tyre:.8}, boats:{petrol:4}, hardware:{petrol:1.2} })) Object.assign(PLACE_LOOT[place],more);

const forCars=key=>key==="petrol" || key in CAR_MENDS.cost || CAR_MENDS.tools.includes(key) || CAR_SPOTS.some(s=>key in s.lacks) || Object.values(CAR_MODS).some(m=>key in m.cost);

// ---------- The cars of a world ----------

const freshCars=()=>CAR_SPOTS.map(({hp,...s})=>({ ...s, lacks:{...s.lacks}, hp:Math.round(CARS[s.kind].hp*hp), mods:[], slots:emptySlots(CARS[s.kind].slots), v:0, steer:0, used:false }));
// What a save says about them. Anything odd falls back to how they stand in a new world.
function readCars(saved) {
  const given=Array.isArray(saved)?saved:[];
  return freshCars().map(car=>{
    const s=given.find(c=>c && c.id===car.id);
    if (!s) return car;
    const num=(v,least,most,or)=>Number.isFinite(v)?Math.max(least,Math.min(most,v)):or, spec=CARS[car.kind], mods=Array.isArray(s.mods)?Object.keys(CAR_MODS).filter(k=>s.mods.includes(k)):[], room=spec.slots+(mods.includes("rack")?MOD_SLOTS:0);
    const slots=(Array.isArray(s.slots)?s.slots:[]).map(one=>one && ITEMS[one.key] && one.n>0?soundGun(one):null); while (slots.length<room) slots.push(null);
    return { ...car, x:num(s.x,-MAP,MAP,car.x), z:num(s.z,-MAP,MAP,car.z), angle:num(s.angle,-1e6,1e6,car.angle), fuel:num(s.fuel,0,spec.tank,car.fuel), hp:num(s.hp,0,spec.hp,car.hp),
      lacks:Object.fromEntries(Object.entries(car.lacks).map(([k,n])=>[k,Math.round(num(s.lacks?.[k],0,n,0))]).filter(([,n])=>n>0)), mods, slots, used:!!s.used, paint:car.paint, v:0, steer:0 };
  });
}
const carById=id=>game.cars?.find(c=>c.id===id)||null;
const carNow=()=>game.hero.drives?carById(game.hero.drives):null;
const carRuns=car=>!Object.keys(car.lacks).length && car.hp>0 && car.fuel>0;
const hasMod=(car,key)=>car.mods.includes(key);
// A spot seen from the car: how far ahead, and how far to its left.
const fromCar=(car,x,z)=>{ const dx=x-car.x, dz=z-car.z, s=Math.sin(car.angle), c=Math.cos(car.angle); return [dx*s+dz*c,dx*c-dz*s]; };
const besideCar=(car,ahead,left)=>{ const s=Math.sin(car.angle), c=Math.cos(car.angle); return {x:car.x+s*ahead+c*left,z:car.z+c*ahead-s*left}; };
// Which car fills this spot. Everybody walks around them.
let notThisCar=null;
function carAt(x,z,size=0) {
  if (!game?.cars) return null;
  for (const car of game.cars) {
    if (car===notThisCar || Math.abs(x-car.x)>4 || Math.abs(z-car.z)>4) continue;
    const [a,b]=fromCar(car,x,z), spec=CARS[car.kind];
    if (Math.abs(a)<spec.long+size && Math.abs(b)<spec.wide+size) return car;
  }
  return null;
}
// An old world can have something of yours, or a tree, where a car should stand. Then it stands close by.
function settleCars() {
  for (const car of game.cars) {
    if (car.used || carFits(car,car.x,car.z,car.angle)) continue;
    search: for (let r=1;r<40;r+=1.5) for (let i=0;i<12;i++) {
      const x=car.x+Math.sin(i*.5236)*r, z=car.z+Math.cos(i*.5236)*r;
      if (carFits(car,x,z,car.angle) && !siteInside(x,z)) { car.x=x; car.z=z; break search; }
    }
  }
}

// ---------- What you can do with one ----------

// Beside the doors you get in, behind it you open the back, in front of it you look under the hood.
function carAction() {
  const h=game.hero;
  if (h.drives) return {kind:"car",car:carNow(),part:"out"};
  if (!game.cars || levelOf(h.x)) return null;
  for (const car of game.cars) {
    if (Math.abs(h.x-car.x)>5 || Math.abs(h.z-car.z)>5) continue;
    const [a,b]=fromCar(car,h.x,h.z), spec=CARS[car.kind];
    if (Math.abs(a)>spec.long+1.3 || Math.abs(b)>spec.wide+1.3) continue;
    const part=a< -spec.long*.42?"back":a>spec.long*.5 || !carRuns(car)?"hood":"in";
    return {kind:"car",car,part,x:h.x,z:h.z};
  }
  return null;
}
const ridersOf=car=>game.crew.filter(c=>c.rides===car.id);
const wantsRide=(c,car)=>!c.away && c.condition>0 && c.order==="Follow" && !isUnder(c.x) && Math.hypot(c.x-car.x,c.z-car.z)<11;
function enterCar(car) {
  const h=game.hero;
  if (h.dead || h.resting>0 || h.drives) return "";
  if (!carRuns(car)) return Object.keys(car.lacks).length?"Something is missing. Look under the hood":car.hp<=0?"Too badly damaged. Repair it first":"The tank is empty";
  Object.assign(h,{drives:car.id,x:car.x,z:car.z,angle:car.angle,running:false,attack:null,aiming:false}); game.swing=0;
  Object.assign(car,{v:0,steer:0,used:true});
  let left=0, seats=CARS[car.kind].seats;
  for (const c of game.crew) if (wantsRide(c,car)) { if (seats>0) { seats--; c.rides=car.id; c.path=[]; } else { issueOrder(c,"Hold"); left++; } }
  seatRiders(car);
  happened("carstart",car.x,car.z,car);
  return left?left+(left===1?" has":" have")+" no seat and will wait here":"";
}
function leaveCar(force=false) {
  const h=game.hero, car=carNow();
  if (!car) { h.drives=null; return ""; }
  if (!force && Math.abs(car.v)>3) return "Slow down first";
  const spec=CARS[car.kind], beside=spec.wide+.75, spots=[[.5,beside],[.5,-beside],[-.9,beside],[-.9,-beside],[-spec.long-.8,0],[spec.long+.8,0],[1.8,beside+.3],[1.8,-beside-.3],[-2,beside+.6],[-2,-beside-.6],[0,beside+1.4],[0,-beside-1.4]];
  const free=spots.map(([a,b])=>besideCar(car,a,b)).filter(p=>!walkBlocked(p.x,p.z,.45));
  if (!free.length && !force) return "No room to open the door";
  const at=free.shift()||{x:car.x,z:car.z};
  Object.assign(h,{drives:null,x:at.x,z:at.z}); Object.assign(car,{v:0,steer:0});
  ridersOf(car).forEach((c,i)=>{ delete c.rides; const p=free[i%Math.max(1,free.length)]||at; Object.assign(c,{x:p.x+.25*(i%3),z:p.z+.2*(i%2),path:[]}); stepClear(c,.32); });
  happened("carstop",car.x,car.z,car);
  return "";
}
// Puts a missing part in. Returns why not, or "".
function fitPart(car,key) {
  if (!knows("Motors")) return "You don't know how";
  if (!car.lacks[key]) return "Nothing missing there";
  if (!have(key)) return "You need: "+itemName(key).toLowerCase();
  if (missingTool(CAR_MENDS.tools)) return needTool(CAR_MENDS.tools);
  pay({[key]:1});
  if (!--car.lacks[key]) delete car.lacks[key];
  happened("carpart",car.x,car.z,key);
  return "";
}
function fillTank(car) {
  if (!have("petrol")) return "You need a petrol can";
  if (car.fuel>CARS[car.kind].tank-1) return "The tank is full";
  pay({petrol:1});
  car.fuel=Math.min(CARS[car.kind].tank,car.fuel+LITERS);
  happened("carfuel",car.x,car.z);
  return "";
}
function mendCar(car) {
  const most=CARS[car.kind].hp;
  if (!knows("Motors")) return "You don't know how";
  if (car.hp>=most) return "Nothing damaged";
  if (missingTool(CAR_MENDS.tools)) return needTool(CAR_MENDS.tools);
  if (!affordable(CAR_MENDS.cost)) return "Need more";
  pay(CAR_MENDS.cost);
  car.hp=Math.min(most,car.hp+most*DRIVE.mend);
  happened("carpart",car.x,car.z,"sheet");
  return "";
}
function outfitCar(car,key) {
  const mod=CAR_MODS[key];
  if (!mod || hasMod(car,key)) return "It has one";
  if (mod.only && mod.only!==car.kind) return "It doesn't fit on this car";
  if (!knows(mod.tech||"Outfit")) return "You don't know how";
  if (missingTool(CAR_MENDS.tools)) return needTool(CAR_MENDS.tools);
  if (!affordable(mod.cost)) return "Need more";
  pay(mod.cost);
  car.mods.push(key);
  if (key==="rack") for (let i=0;i<MOD_SLOTS;i++) car.slots.push(null);
  happened("carpart",car.x,car.z,"steel");
  return "";
}

// ---------- Driving ----------

// Is there room for the whole car? It is three circles, one behind the other. Returns how many of them don't fit.
function carTight(car,x,z,angle) {
  const spec=CARS[car.kind], r=spec.wide*.9, far=spec.long-r, s=Math.sin(angle), c=Math.cos(angle);
  let n=0;
  const was=notThisCar; notThisCar=car;
  for (const k of [far,0,-far]) if (roadBlocked(x+s*k,z+c*k,r)) n++;
  notThisCar=was;
  return n;
}
const carFits=(car,x,z,angle)=>!carTight(car,x,z,angle);
function roadBlocked(x,z,r) {
  for (let a=toCell(x-r-.6);a<=toCell(x+r+.6);a++) for (let b=toCell(z-r-.6);b<=toCell(z+r+.6);b++) {
    const n=game.nodes.get(a+","+b), size=n && !n.returnDay && NODE_RADIUS[n.kind];
    if (size && (x-n.x)**2+(z-n.z)**2<(size+r)**2) return true;
    const piece=pieceAt(a,b);
    if (piece && touches(piece,x,z,r)) return true;
  }
  const edge=(SETTINGS.gridHalf-1)*SETTINGS.cell;
  return Math.max(Math.abs(x),Math.abs(z))>edge || homeWall(x,z,r) || siteWall(x,z,r) || !!edgeHit(x,z,r) || !!siteInside(x,z) || homeInterior(x,z);
}
// How much of its speed a car keeps here: all of it on asphalt, most of it on a dirt road, little in the open.
function groundPace(car) {
  const {x,z}=car, rough=CARS[car.kind].rough, r=roadNear(x,z);
  if (r && r.line.kind==="main" && r.d<4 || placesNear(x,z).some(key=>PLACES[key].streets?.some(([a,b,w,d])=>Math.abs(x-a)<w+.6 && Math.abs(z-b)<d+.6))) return 1;
  const p=PLACES[placeAt(x,z)];
  return r && r.d<3 || p && p.ground!=="farm"?Math.max(rough,.82):rough;
}
const carTop=car=>CARS[car.kind].top*(hasMod(car,"plates")?.9:1)*(car.hp<CARS[car.kind].hp*.25?.62:1);
const hurtCar=(car,amount)=>{ if (car.hp<=0 || !(amount>0)) return; car.hp=Math.max(0,car.hp-amount*(hasMod(car,"plates")?.5:1)*(hasMod(car,"cab")?.67:1)*game.rules.enemies**.5); if (!car.hp) happened("cardead",car.x,car.z,car); };

// Sitting in it, most of what would hit you hits the car. Returns how much still reaches you.
function carTakes(damage,by) {
  const car=carNow();
  if (!car || by==="gas") return damage;
  hurtCar(car,damage*.6);
  happened("pound",car.x,car.z,{metal:true,inside:true});
  return by==="raider"?damage*.3:0;
}
// controls.gas and controls.wheel come from input.js, both -1 to 1. Without them the way you push is the way you want to go.
function steerBy(car,controls) {
  if (controls.gas!==undefined) return [controls.gas,controls.wheel||0];
  const push=Math.min(1,Math.hypot(controls.moveX||0,controls.moveZ||0));
  if (push<.12) return [0,0];
  const off=Math.atan2(Math.sin(Math.atan2(controls.moveX,controls.moveZ)-car.angle),Math.cos(Math.atan2(controls.moveX,controls.moveZ)-car.angle));
  if (Math.abs(off)>2.15 && car.v<4) return [-push,Math.max(-1,Math.min(1,-(off>0?off-Math.PI:off+Math.PI)*1.9))];      // right behind you: back up
  return [push*(Math.abs(off)>1.2?.55:1),Math.max(-1,Math.min(1,off*1.9))];
}
function drive(dt,controls) {
  const hero=game.hero, car=carNow();
  if (!car || hero.dead || hero.resting>0) { if (car) Object.assign(car,{v:0,steer:0}); for (const c of game.crew) if (c.rides) delete c.rides; hero.drives=null; return; }
  const spec=CARS[car.kind], [gas,wheel]=steerBy(car,controls), works=car.fuel>0 && car.hp>0, ground=groundPace(car), top=carTop(car)*ground;
  let v=car.v;
  if (gas && v*gas<-.2) v+=Math.sign(gas)*Math.min(Math.abs(v),DRIVE.brake*Math.abs(gas)*dt);
  else if (gas && works) { const limit=(gas>0?top:top*DRIVE.reverse)*Math.abs(gas), share=Math.abs(v)/limit; if (share<1) v+=Math.sign(gas)*spec.pull*(.35+.65*ground)*Math.min(1,1.35*(1-share)+.08)*dt; }
  v-=Math.sign(v)*Math.min(Math.abs(v),(DRIVE.rub+(gas?0:DRIVE.roll*Math.abs(v)*2)+Math.max(0,Math.abs(v)-top)*2.6)*dt);
  car.gas=works?gas:0; car.works=works;
  const sharp=DRIVE.turn/(1+(Math.abs(v)/8.5)**2*1.15);
  car.steer+=(wheel*sharp-car.steer)*(1-Math.exp(-dt*(wheel?6.5:9)));
  car.v=v;
  if (Math.abs(v)>.01) rollOn(car,v*dt,v*dt/spec.axle*Math.tan(car.steer),dt);
  if (works) car.fuel=Math.max(0,car.fuel-dt*(DRIVE.idle+DRIVE.burn*Math.abs(car.v)*spec.mass*(ground<1?1.25:1)));
  if (works && !car.fuel) happened("carempty",car.x,car.z,car);
  Object.assign(hero,{x:car.x,z:car.z,angle:car.angle,running:false,sneaking:false,aiming:false});
  workThrower(car,dt);
  seatRiders(car);
  meetCar(car,dt);
  car.noise=(car.noise||0)-dt;
  if (works && car.noise<=0) { car.noise=.7; makeNoise(car.x,car.z,DRIVE.call+Math.abs(car.v)*1.5); }
  if (controls.shooting) { if (!car.horn) { makeNoise(car.x,car.z,46); happened("horn",car.x,car.z); } car.horn=true; } else car.horn=false;
}
const LEANS=[.05,-.05,.12,-.12,.2,-.2];
// Moves it a little way. Along a wall or a tree it scrapes past when there is room, or else it stops hard.
function rollOn(car,step,turn,dt) {
  const n=Math.max(1,Math.ceil(Math.abs(step)/.22));
  for (let i=0;i<n;i++) {
    const a=car.angle+turn/n, x=car.x+Math.sin(a)*step/n, z=car.z+Math.cos(a)*step/n, tight=carTight(car,x,z,a);
    if (!tight) { car.x=x; car.z=z; car.angle=a; continue; }
    const was=carTight(car,car.x,car.z,car.angle);
    if (was && tight<=was && Math.abs(car.v)<2.5) { car.x=x; car.z=z; car.angle=a; continue; }        // something grew into it: let it out
    // Is there a way past, a little to the left or right? Then it scrapes along, turning a bit at a time.
    let past=false;
    for (const lean of LEANS) {
      const b=a+lean*Math.sign(step), side=lean*1.5, px=car.x+Math.cos(a)*side, pz=car.z-Math.sin(a)*side, on=Math.sign(step)*.55;
      if (!carFits(car,px+Math.sin(b)*on,pz+Math.cos(b)*on,b)) continue;
      for (const part of [.25,.5,1]) {
        const c=a+(b-a)*part, qx=car.x+(px-car.x)*part, qz=car.z+(pz-car.z)*part;
        if (!carFits(car,qx,qz,c)) continue;
        Object.assign(car,{x:qx,z:qz,angle:c}); past=true; break;
      }
      if (!past) continue;
      if (Math.abs(car.v)>3) { car.v*=1-Math.min(.5,dt*3.2/n); if ((car.scrape||0)<game.played) { car.scrape=game.played+.35; hurtCar(car,1.5); happened("scrape",px+Math.sin(a)*2,pz+Math.cos(a)*2); } }
      break;
    }
    if (past) continue;
    return crashCar(car);
  }
}
function crashCar(car) {
  const hard=Math.abs(car.v), nose=besideCar(car,Math.sign(car.v||1)*CARS[car.kind].long,0), bar=hasMod(car,"bullbar") && car.v>0?.6:1;
  if (hard>DRIVE.crash) {
    hurtCar(car,(hard-DRIVE.crash+1)**1.75*2.1*bar);
    if (hard>11 && !hasMod(car,"cab")) hurtHero((hard-11)*4*bar,"crash");
  }
  if (hard>2) happened("carcrash",nose.x,nose.z,hard);
  car.v=hard>2?-car.v*.2:0;
}
// The car meets somebody: fast, it knocks them over. Slow or standing, they push and beat on it.
function meetCar(car,dt) {
  const spec=CARS[car.kind], v=car.v, fast=Math.abs(v)>DRIVE.over, s=Math.sin(car.angle), c=Math.cos(car.angle);
  const touching=(who,r)=>{ if (Math.abs(who.x-car.x)>4.5 || Math.abs(who.z-car.z)>4.5) return null; const [a,b]=fromCar(car,who.x,who.z); return Math.abs(a)<spec.long+r && Math.abs(b)<spec.wide+r?[a,b]:null; };
  const aside=(who,[a,b],far)=>{ const way=Math.sign(b||1), at=besideCar(car,a,way*(spec.wide+far)); if (!solidNode(at.x,at.z,.3) && !siteInside(at.x,at.z)) { who.x=at.x; who.z=at.z; } };
  for (const foe of [...game.zombies,...game.animals,...raidersNear]) {
    if (foe.hp<=0 || foe.rising>.4) continue;
    const size=foe.model?1:sizeOf(foe), at=touching(foe,.4*size);
    if (!at) { if (!fast && foe.hp>0 && SETTINGS.zombies[foe.kind] && !foe.boss) beatCar(car,foe,touching(foe,.95*size),dt); continue; }
    if (!fast) { aside(foe,at,.42*size); if (SETTINGS.zombies[foe.kind]) beatCar(car,foe,at,dt); continue; }
    if ((foe.hitByCar||0)>game.played || foe.down>0) continue;
    foe.hitByCar=game.played+.6;
    const way=Math.sign(at[1]||1), dx=s*Math.sign(v)*.86+c*way*.5, dz=c*Math.sign(v)*.86-s*way*.5, far=Math.hypot(dx,dz);
    strikeFoe(foe,DRIVE.knock*v*v*spec.mass**.5,dx/far,dz/far,.14*Math.abs(v),.5,{force:1+Math.abs(v)*.42,how:"blunt",by:"hero"});
    hurtCar(car,(1.5+Math.abs(v)*.5)*size*(hasMod(car,"bullbar") && v>0?.5:1));
    car.v*=1-Math.min(.6,.075*size**2.4/spec.mass*(hasMod(car,"bullbar")?.7:1)*(foe.boss?6:1));
    happened("carhit",foe.x,foe.z,Math.abs(v));
  }
  // People on your side step out of the way.
  for (const p of folkNear) if (!isRaider(p.group) && standingFolk(p)) { const at=touching(p,.5); if (at) aside(p,at,.75); }
  for (const f of game.crew) if (!f.rides && !f.away) { const at=touching(f,.4); if (at) aside(f,at,.6); }
}
function beatCar(car,foe,at,dt) {
  if (!at || foe.wait>0 || foe.down>0 || foe.stun>0 || foe.rising>0) return;
  foe.wait=SETTINGS.zombies[foe.kind].size>1.2?1.5:1.15;
  hurtCar(car,SETTINGS.zombies[foe.kind].damage*.32);
  happened("pound",foe.x,foe.z,{metal:true,inside:true});
}
// The companion at the bolt thrower turns it to whoever is closest and in plain sight, and shoots while there are bolts.
const gunnerOf=car=>hasMod(car,"thrower")?ridersOf(car)[0]:null;
function workThrower(car,dt) {
  const who=gunnerOf(car), at=besideCar(car,THROWER.at,0);
  car.reload=Math.max(0,(car.reload||0)-dt);
  if (!who) { car.aim=undefined; return; }
  let best=null, least=THROWER.range;
  if (countIn(car.slots,THROWER.ammo)) for (const list of [game.zombies,raidersNear]) for (const foe of list) {
    const far=Math.hypot(foe.x-at.x,foe.z-at.z);
    if (foe.hp>0 && !(foe.down>0) && !(foe.rising>.3) && far<least && far>1.6 && !pastCar(car,()=>stuckAt(at.x,at.z,foe.x,foe.z))) { least=far; best=foe; }
  }
  const now=car.aim??car.angle, goal=best?Math.atan2(best.x-at.x,best.z-at.z):car.angle, off=Math.atan2(Math.sin(goal-now),Math.cos(goal-now));
  car.aim=now+Math.sign(off)*Math.min(Math.abs(off),THROWER.turn*dt);
  if (!best || car.reload>0 || Math.abs(off)>.09) return;
  car.reload=THROWER.reload;
  takeFrom(car.slots,THROWER.ammo,1);
  shoot(at.x,at.z,goal,THROWER.damage,THROWER.range,1);
  game.bullets.at(-1).car=car;
  happened("carshot",at.x,at.z,goal);
  if (!countIn(car.slots,THROWER.ammo)) happened("nobolts",at.x,at.z,who.name);
}
// Something that looks past this one car, like a shot from its own bed.
function pastCar(car,look) { const was=notThisCar; notThisCar=car||was; const seen=look(); notThisCar=was; return seen; }
const SEATS={ around:[[0,0],[-2.28,.6],[-2.28,-.6],[-2.3,0]], truck:[[-1.0,.42],[-1.0,-.42],[-1.95,.42],[-1.95,-.42]], wagon:[[.1,-.4],[-.8,.4],[-.8,-.4]], van:[[.9,-.4],[-.4,.45],[-.4,-.45],[-1.2,.45],[-1.2,-.45],[-1.9,0]] };
function seatRiders(car) { ridersOf(car).forEach((c,i)=>{ const [a,b]=(hasMod(car,"thrower")?SEATS.around:SEATS[car.kind])[i]||[0,0], gun=c===gunnerOf(car), way=car.aim??car.angle, p=gun?besideCar(car,THROWER.at,0):besideCar(car,a,b); if (gun) { p.x-=Math.sin(way)*THROWER.behind; p.z-=Math.cos(way)*THROWER.behind; } Object.assign(c,{x:p.x,z:p.z,angle:gun?way:car.angle,path:[],wait:0,task:gun?"At the bolt thrower":"Riding along"}); }); }
// Where the closest one you can use stands, for the map and the line on the screen.
const carsKnown=()=>(game.cars||[]).filter(c=>c.used || game.seen.has(Math.floor(c.x/SEEN)+","+Math.floor(c.z/SEEN)));
