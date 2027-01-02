// How you move: walking is normal, running is fast but tires you and is loud, sneaking is slow and quiet.
// How far away the infected and the animals notice you depends on it.

const STANCE={ run:2.05, sneak:.5, loud:1.45, quiet:.4, ambush:3, travel:5.6 };     // travel: walking and running mixed, for guesses of how long a way takes
const sneaking=()=>!!game.hero.sneaking;
const paceNow=()=>game.hero.running?STANCE.run:sneaking()?STANCE.sneak:1;
// 1 is walking. Everything that looks for you multiplies its range by this.
const noticeNow=()=>(game.hero.shows||1)*gearFactor("hides")*unseenNow()*(game.hero.running?STANCE.loud:sneaking()?STANCE.quiet*(knows("Tracking")?BONUS.tracking:1):1);          // a light on your gun gives you away
function updateStance(controls) {
  const hero=game.hero, moving=controls.moveX || controls.moveZ;
  hero.aiming=!hero.drives && !!controls.aiming && !!ITEMS[held()?.key]?.gun && hero.resting<=0 && !game.swing;
  hero.running=!hero.drives && !!(controls.sprint && moving && !hero.aiming && hero.stamina>0 && !hero.exhausted && !game.swing && hero.resting<=0);
  hero.sneaking=!!controls.sneak && !hero.running && hero.resting<=0 && !hero.tower;
}
// It doesn't know you are there. The first blow from the dark counts three times.
const unaware=foe=>!foe.boss && !foe.warden && !(foe.mad>0) && (isUnder(foe.x)?!(foe.heard>0):!!foe.roam && !(foe.after>0));
const ambush=foe=>sneaking() && !!SETTINGS.zombies[foe.kind] && unaware(foe)?STANCE.ambush:1;
// Is anyone after you right now? For the sign on the screen.
const hunted=()=>game.zombies.some(z=>gap(z,game.hero)<26 && z.hp>0 && !(z.rising>.4) && (z.boss?z.does!=="sleep":!unaware(z)));
