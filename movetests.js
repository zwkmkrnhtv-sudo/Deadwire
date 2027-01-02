// Tests for how the infected get around. tests.js runs them.

function testMoves({test,expect,freshGame}) {
  const dice=seed=>()=>(seed=(seed*16807)%2147483647)/2147483647;
  const quiet=()=>{ freshGame(); game.animals=[]; game.zombies=[]; game.toSpawn=[]; game.spawnWait=1e9; };
  // One of them, sent after you from a to b. Does it get there?
  const sent=(a,b,most,kind="walker")=>{
    game.zombies=[]; Object.assign(game.hero,{x:b[0],z:b[1],hp:1e9,resting:0});
    const z=addZombie(kind,a[0],a[1],{rising:0,roam:true,originX:a[0],originZ:a[1],idle:0});
    for (let t=0;t<most;t+=.05) { z.after=9; z.mad=5; updateZombies(.05); game.events.length=0; if (Math.hypot(z.x-b[0],z.z-b[1])<1.6 && sameRoom(z,game.hero)) return true; }
    return false;
  };
  test("The infected find their way around cars, trees and houses",()=>{
    // Around a camp the fence is closed but for a gate or two: the way in is long, and not all of them make it in time.
    for (const [camps,most,least] of [[false,70,68],[true,40,33]]) { quiet(); const r=dice(11), towns=PLACE_LIST.filter(p=>p.blocks?.length>3 && !!(p.camp||p.walled)===camps), free=(x,z)=>!walkBlocked(x,z,.5) && !siteInside(x,z) && !homeInterior(x,z); let n=0, got=0;
    for (let i=0;i<5000 && n<most;i++) {
      const p=towns[Math.floor(r()*towns.length)], b=p.blocks[Math.floor(r()*p.blocks.length)], a=r()*6.28, c=5+4*r(), d=6+4*r();
      const from=[b[0]+Math.cos(a)*(b[2]+c),b[1]+Math.sin(a)*(b[3]+c)], to=[b[0]-Math.cos(a)*(b[2]+d),b[1]-Math.sin(a)*(b[3]+d)], far=Math.hypot(from[0]-to[0],from[1]-to[1]);
      if (far>SURVIVAL.wanderRange*2 || !free(...from) || !free(...to)) continue;
      n++; if (sent(from,to,far/SETTINGS.zombies.walker.speed*2.5+6)) got++;
    }
    expect(n===most && got>=least,`${got} of ${n} arrive${camps?" in the camps":""}`); }
  });
  test("They find you in any room, past the furniture, through doors and over stairs",()=>{
    quiet(); const r=dice(21), list=HOUSES.filter(h=>!h.home); let n=0, got=0;
    for (let q=0;q<900 && n<70;q++) {
      const h=list[(q*7)%list.length], spot=()=>{ for (let i=0;i<40;i++) { const l=h.plan.low+Math.floor(r()*h.plan.floors.length), x=h.box.x0+r()*(h.box.x1-h.box.x0)+l*PAGE, z=h.box.z0+r()*(h.box.z1-h.box.z0), at={x,z}; if (siteInside(x,z) && !walkBlocked(x,z,.45)) { climb(at); return [at.x,at.z]; } } };
      const a=spot(), b=spot(); if (!a || !b || Math.hypot(a[0]-b[0],a[1]-b[1])<3) continue;
      n++; if (sent(a,b,75)) got++;
    }
    expect(n===70 && got>=66,`${got} of ${n} arrive`);
  });
  test("They turn step by step, and never strike behind themselves",()=>{
    quiet(); Object.assign(game.hero,{x:0,z:20,hp:100}); const z=addZombie("walker",0,21.1,{rising:0,angle:0,roam:true,idle:0}); z.after=9; z.mad=9; z.wait=0;
    let last=z.angle, most=0, early=false;
    for (let i=0;i<50;i++) { updateZombies(1/60); most=Math.max(most,Math.abs(Math.atan2(Math.sin(z.angle-last),Math.cos(z.angle-last)))); last=z.angle; if (z.strike && angleBetween(Math.PI,z.angle)>.75) early=true; }
    expect(most<.15,"turned "+most+" at once"); expect(!early,"struck while facing away"); expect(z.strike || game.hero.hp<100,"never struck at all");
  });
  test("Their own pace comes out at the pace in the settings, and a crowd is not in step",()=>{
    quiet(); let sum=0, n=0; const now=[];
    for (let look=0;look<60;look++) for (let t=0;t<40;t++) { game.played=t*.31; const p=ownPace({look}); sum+=p; n++; if (t===7) now.push(p); }
    expect(Math.abs(sum/n-1)<.03,"average "+sum/n); expect(Math.max(...now)-Math.min(...now)>.25,"all alike");
  });
}
