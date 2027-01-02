// The picture behind the title: an evening at the cabin, the lamps are on, and some of them walk around outside.
// It is a world of its own that is never saved. Starting or loading a game throws it away.

const TITLE_CROWD=[["walker",8.2,-.75],["runner",10.4,-.35],["walker",7.6,.12],["big",11.6,.5],["walker",8.8,.95],["walker",11.2,-1.15],["runner",9.6,1.5],["walker",12,2.6],["walker",9,4.2]];
function titleYard() {
  newGame(20261230);
  game.elapsed=dayLong()*.915;
  const hero=game.hero, home={x:0,z:0};
  Object.assign(hero,{x:home.x+1.1,z:home.z+6.6,angle:.35});
  game.zombies=[];
  TITLE_CROWD.forEach(([kind,far,way],i)=>{
    for (let k=0;k<12;k++) {
      const a=way+k*.5, x=home.x+Math.sin(a)*(far+2), z=home.z+2+Math.cos(a)*far;
      if (solidAt(x,z,.6)) continue;
      addZombie(kind,x,z,{rising:0,angle:a+Math.PI/2,pace:.45+.12*(i%3),turns:i%2?1:-1});
      break;
    }
  });
}
// The picture sways a little, and on a wide screen it stands to the right of the menu.
let titleShown=false;
function titleCamera(on) {
  const wide=innerWidth/innerHeight, aside=on && wide>1.3;
  if (on) lens.yawGoal=.22*Math.sin(clock*.07); else if (titleShown) lens.yaw=lens.yawGoal=0;      // a game starts looking north
  titleShown=on;
  if (!camera?.isCamera || aside===!!camera.view?.enabled) return;
  if (aside) camera.setViewOffset(wide,1,-.15*wide,-.04,wide,1); else camera.clearViewOffset();
}
// They wander around the house, keep out of trees and walls, and never come closer to you than a few steps.
function wanderTitle(dt) {
  const hero=game.hero;
  for (const z of game.zombies) {
    const out=Math.hypot(z.x,z.z-2), near=Math.hypot(z.x-hero.x,z.z-hero.z), round=Math.atan2(z.x,z.z-2)+z.turns*Math.PI/2;
    let goal=round+(out<8?-.5:out>13?.6:0)*z.turns;
    if (near<5) goal=Math.atan2(z.x-hero.x,z.z-hero.z);
    const ahead=a=>solidAt(z.x+Math.sin(a)*.9,z.z+Math.cos(a)*.9,.5);
    for (const way of [0,.6,-.6,1.2,-1.2,2,-2]) if (!ahead(goal+way)) { goal+=way; break; }
    const turn=Math.atan2(Math.sin(goal-z.angle),Math.cos(goal-z.angle));
    z.angle+=Math.max(-dt*1.1,Math.min(dt*1.1,turn));
    const x=z.x+Math.sin(z.angle)*z.pace*dt, y=z.z+Math.cos(z.angle)*z.pace*dt;
    if (!solidAt(x,y,.45)) { z.x=x; z.z=y; }
  }
}
