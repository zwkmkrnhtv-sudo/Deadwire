// Leading one of your zombies yourself: you close your eyes, the helmet on its head opens its own, and it goes where
// you go. Your body stays where it is and can be hurt, so find a safe spot first. Only above ground, and not far away.

const GUIDE={ reach:24, hits:1.4, wait:.72, quick:1.1, hurry:1.45, arc:.25 };
let guiding=null, guideStick=null, guideHp=0, guideTold=0;      // who you lead, what your hands do, and your health a moment ago. Never saved.
const guideNow=()=>guiding && whyNotGuide(guiding)?null:guiding;
function whyNotGuide(c) {
  const hero=game.hero;
  return !game.crew.includes(c)?"It isn't with you":!knows("Command")?"Learn "+TECHS.Command.name:c.away || c.rides?"It isn't here":c.condition<=0?"It needs service first":
    hero.dead || hero.drives || hero.resting>0 || isOver()?"Not now":isUnder(hero.x) || isUnder(c.x)?"The signal doesn't carry down here":levelOf(c.x)!==levelOf(hero.x) || gap(c,hero)>GUIDE.reach+1.5?"It's too far away":"";
}
function startGuide(c) {
  const why=whyNotGuide(c);
  if (why) return why;
  guiding=c; guideStick=null;
  guideHp=game.hero.hp; guideTold=0;
  Object.assign(c,{path:[],dash:0,stands:false});
  happened("guide",c.x,c.z,c);
  return "";
}
function endGuide(why="") {
  if (!guiding) return;
  const c=guiding; guiding=null; guideStick=null; c.stands=false; c.path=[];
  happened("guideend",c.x,c.z,why);
}
// Your hands steer it, so your own body stands still. Something that hurts you brings you back at once.
function guideHands(controls) {
  if (guiding && !game.crew.includes(guiding)) guiding=null;      // another world, or it is gone
  if (!guiding) return controls;
  const why=whyNotGuide(guiding), hero=game.hero;
  if (why) { endGuide(why); return controls; }
  if (hero.hp<guideHp-.5) { endGuide("You are being attacked"); return controls; }
  guideHp=hero.hp;
  guideStick=controls;
  return { ...controls, moveX:0, moveZ:0, shooting:false, sprint:false, aimX:hero.x+Math.sin(hero.angle), aimZ:hero.z+Math.cos(hero.angle) };
}
// It goes into a building only when you are inside too: you couldn't see it otherwise.
function guideClear(x,z) {
  const hero=game.hero;
  return crewClear(x,z) && gap({x,z},hero)<=GUIDE.reach && (siteInside(x,z)||null)===(siteInside(hero.x,hero.z)||null) && (!homeInterior(x,z) || homeInterior(hero.x,hero.z));
}
const guideFoe=(c,far)=>{ let best=null, least=far; for (const list of [game.zombies,raidersNear]) for (const z of list) {
  if (!(z.hp>0) || z.rising>.4 || z.down>0 || z.does==="sleep" || z.model && !standingFolk(z)) continue;
  const d=gap(z,c)-.4*sizeOf(z), ahead=((z.x-c.x)*Math.sin(c.angle)+(z.z-c.z)*Math.cos(c.angle))/(gap(z,c)||1);
  if (d<least && ahead>GUIDE.arc && sameRoom(c,z)) { least=d; best=z; }
} return best; };
function guideStep(c,dt) {
  const s=guideStick; if (!s) return;
  c.task="You lead it";
  const push=Math.min(1,Math.hypot(s.moveX,s.moveZ)), look=push>.1 && !s.shooting?Math.atan2(s.moveX,s.moveZ):Math.atan2(s.aimX-c.x,s.aimZ-c.z);
  c.angle+=Math.atan2(Math.sin(look-c.angle),Math.cos(look-c.angle))*(1-Math.exp(-dt*10));
  if (push>.05) {
    const pace=(c.pace||paceOf(c))*GUIDE.quick*(s.sprint?GUIDE.hurry:1)*dt, dx=s.moveX*pace, dz=s.moveZ*pace;
    if (guideClear(c.x+dx,c.z+dz)) { c.x+=dx; c.z+=dz; } else if (guideClear(c.x+dx,c.z)) c.x+=dx; else if (guideClear(c.x,c.z+dz)) c.z+=dz;
    else if (gap({x:c.x+dx,z:c.z+dz},game.hero)>GUIDE.reach && game.played>guideTold) { guideTold=game.played+6; happened("guidefar",c.x,c.z); }
  }
  if (!s.shooting || c.wait>0) return;
  const foe=guideFoe(c,1.5);
  if (foe) { crewBlow(c,foe,GUIDE.hits); c.wait=GUIDE.wait; } else if (!ramReady(c,c,dt)) c.wait=.35;
}
// The closest one around it: the attack button turns it there, as it does with you.
const guideNear=c=>{ let best=null, least=3.2; for (const list of [game.zombies,raidersNear]) for (const z of list) { const d=gap(z,c); if (z.hp>0 && d<least && !(z.rising>.4) && !(z.down>0) && z.does!=="sleep" && !(z.model && !standingFolk(z))) { least=d; best=z; } } return best; };
