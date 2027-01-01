// The single sounds, the volumes and the music, made here with the browser's own sound maker, so there are no sound files.
// What you hear around you is in ambience.js. Three groups with their own volume: effects, ambience and music.

let audio=null, soundOn=true, hissBuffer=null;
const bus={}, lastPlayed={};

// Browsers only allow sound after a click or a key, so this is called then.
function wakeSound() {
  const Maker=window.AudioContext||window.webkitAudioContext;
  if (!audio && Maker) {
    audio=new Maker();
    bus.all=audio.createGain();
    const soft=audio.createDynamicsCompressor?.();             // forty hits at once stay bearable
    if (soft) bus.all.connect(soft).connect(audio.destination); else bus.all.connect(audio.destination);
    for (const name of ["effects","ambience","music"]) (bus[name]=audio.createGain()).connect(bus.all);
    const n=audio.sampleRate*2, data=(hissBuffer=audio.createBuffer(1,n,audio.sampleRate)).getChannelData(0);
    for (let i=0;i<n;i++) data[i]=Math.random()*2-1;
    applyVolume();
    setUpAmbience();
  }
  if (audio && audio.state!=="running") audio.resume();
}
function applyVolume() {
  if (!audio) return;
  const now=audio.currentTime;
  bus.all.gain.setTargetAtTime(soundOn?options.master:0,now,.05);
  for (const name of ["effects","ambience","music"]) bus[name].gain.setTargetAtTime(options[name],now,.05);
}

// ---------- The building blocks ----------

let out=null;                            // where the next sound goes: quieter and to the side when it's far
// A note that slides from one pitch to another.
function tone(from,to,seconds,volume,type="square",delay=0) {
  const start=audio.currentTime+delay, note=audio.createOscillator(), loud=audio.createGain();
  note.type=type;
  note.frequency.setValueAtTime(from,start);
  note.frequency.exponentialRampToValueAtTime(to,start+seconds);
  loud.gain.setValueAtTime(volume,start);
  loud.gain.exponentialRampToValueAtTime(.001,start+seconds);
  note.connect(loud).connect(out||bus.effects);
  note.start(start);
  note.stop(start+seconds);
}
// A burst of noise through a filter: wood, gravel, wind.
function hiss(pitch,seconds,volume,sharp=1,kind="bandpass",delay=0,to=pitch) {
  const start=audio.currentTime+delay, source=audio.createBufferSource(), filter=audio.createBiquadFilter(), loud=audio.createGain();
  source.buffer=hissBuffer;
  filter.type=kind; filter.Q.value=sharp;
  filter.frequency.setValueAtTime(pitch,start);
  if (to!==pitch) filter.frequency.exponentialRampToValueAtTime(to,start+seconds);
  loud.gain.setValueAtTime(volume,start);
  loud.gain.exponentialRampToValueAtTime(.001,start+seconds);
  source.connect(filter).connect(loud).connect(out||bus.effects);
  source.start(start,Math.random()*1.5,seconds+.05);
}

const SOUNDS={
  shot:()=>{ tone(190,120,.12,.14,"triangle"); hiss(1700,.14,.09,1.2,"bandpass",0,500); },
  empty:()=>tone(240,190,.07,.06,"triangle"),
  swing:()=>hiss(620,.17,.3,1.6,"bandpass",.05,1500),
  throw:()=>hiss(700,.2,.22,1.4,"bandpass",0,1500),
  clatter:()=>[0,.13,.22,.37,.55].forEach((d,i)=>{ tone(980-i*70,600,.07,.06,"square",d); hiss(3200,.05,.1,4,"bandpass",d); }),
  fall:()=>{ hiss(1800,.25,.2,.8,"bandpass",0,600); hiss(300,.2,.3,1,"lowpass",.3); tone(90,45,.2,.3,"triangle",.3); },
  snap:()=>{ tone(1900,500,.07,.12,"square"); hiss(2600,.06,.25,2); tone(240,120,.12,.12,"triangle",.03); },
  logswing:()=>{ hiss(300,.4,.14,1.2,"bandpass",0,900); tone(130,60,.2,.2,"triangle",.24); hiss(500,.15,.2,1,"bandpass",.25); },
  ignite:()=>hiss(500,.7,.22,.5,"bandpass",0,1800),
  hunted:()=>{ hiss(300,.25,.16,.8,"lowpass"); tone(520,660,.12,.03,"sine",.12); },
  caw:()=>[0,.24].forEach(d=>{ tone(760,520,.17,.035,"sawtooth",d); hiss(1500,.15,.03,3,"bandpass",d); }),
  // The latch, a creak while it swings, and the latch again when it falls shut
  door:()=>{ hiss(2300,.03,.12,2.5); tone(260+Math.random()*60,180,.3,.018,"sawtooth",.06); tone(420,300+Math.random()*90,.34,.012,"sawtooth",.1); },
  doorshut:()=>{ tone(300,230,.24,.014,"sawtooth"); hiss(300,.14,.26,1,"lowpass",.44); tone(120,70,.13,.13,"triangle",.44); hiss(2100,.03,.1,2.5,"bandpass",.47); },
  // Fists on a door, with the frame rattling after each blow
  pound:()=>{ [0,.17+Math.random()*.08].forEach((d,i)=>{ const v=i?.6:1; tone(105,48,.17,.42*v,"triangle",d); hiss(210,.13,.6*v,.9,"lowpass",d); hiss(1500,.05,.16*v,3,"bandpass",d+.03); hiss(2600,.04,.09*v,4,"bandpass",d+.08); }); },
  poundmetal:()=>{ SOUNDS.pound(); tone(330,300,.4,.07,"square"); tone(512,470,.5,.04,"sine",.01); },
  doorbreak:()=>{ hiss(700,.3,.5,.7,"bandpass",0,180); [0,.05,.12].forEach(d=>hiss(1800-d*4000,.05,.35,2,"bandpass",d)); tone(140,40,.35,.4,"triangle"); tone(90,50,.3,.2,"sawtooth",.05); },
  found:()=>[523,659,784,1047].forEach((n,i)=>tone(n,n,.3,.05,"triangle",i*.09)),
  // Static with somebody behind it, and the radio's call when a signal waits.
  signal:()=>{ hiss(1700,1.6,.1,.6); hiss(2600,.18,.14,2,"bandpass",.1); [0,.24,.42,.75,.9,1.15].forEach((d,i)=>tone(210+60*((i*7)%4),190+50*((i*5)%4),.13,.035,"sawtooth",.15+d)); },
  radio:()=>{ hiss(900,1.1,.14,.7,"bandpass",0,3200); tone(300,1500,.7,.03,"sine",.1); [880,1175].forEach((n,i)=>tone(n,n,.18,.05,"sine",.9+i*.14)); },
  call:()=>[0,.16,.32].forEach(d=>tone(1320,1320,.07,.05,"square",d)),
  supply:()=>{ hiss(1500,.5,.08,.8); [660,880].forEach((n,i)=>tone(n,n,.14,.05,"sine",.35+i*.14)); },
  headhome:()=>{ hiss(1500,.4,.1,.8); [880,660,880,660].forEach((n,i)=>tone(n,n,.16,.06,"square",.3+i*.2)); },
  arrived:()=>[196,262,233].forEach((n,i)=>tone(n,n,.9,.035,"triangle",i*.32)),
  goal:()=>[587,880].forEach((n,i)=>tone(n,n,.2,.04,"triangle",i*.1)),
  turret:()=>{ tone(420,140,.08,.03); hiss(1800,.05,.03,.7); },
  hit:()=>{ tone(150,70,.09,.13,"triangle"); hiss(520,.07,.16,1); if (Math.random()<.5) SOUNDS.grunt(); },
  // A weapon through the air: the heavier, the lower and longer
  whoosh1:()=>hiss(1500,.11,.26,2,"bandpass",.04,3000),
  whoosh2:()=>hiss(620,.17,.3,1.6,"bandpass",.07,1500),
  whoosh3:()=>{ hiss(380,.2,.36,1.5,"bandpass",.1,1000); hiss(1200,.1,.09,1.4,"bandpass",.16); },
  whoosh4:()=>{ hiss(190,.34,.5,1.3,"bandpass",.26,620); hiss(700,.14,.14,1.2,"bandpass",.42,1300); },
  whooshpoke:()=>hiss(900,.12,.24,2.4,"bandpass",.1,2100),
  // What it meets. Every one of them is a knock you feel, a slap of cloth, and something of the weapon itself
  fist:()=>{ const r=.9+Math.random()*.2; tone(170*r,70,.08,.24,"triangle"); hiss(900*r,.05,.26,1.1); hiss(240,.08,.22,.9,"lowpass"); },
  cut:()=>{ const r=.9+Math.random()*.2; tone(150*r,58,.1,.26,"triangle"); hiss(2400*r,.06,.24,1.6,"bandpass",0,900); hiss(420,.1,.34,.9,"lowpass",.01); hiss(1100,.05,.16,2,"bandpass",.05); },
  blunt:()=>{ const r=.9+Math.random()*.2; tone(118*r,44,.14,.4,"triangle"); hiss(330*r,.09,.5,.9,"lowpass"); tone(410*r,260,.035,.14,"square"); hiss(1500,.04,.18,1.3,"bandpass",.004); },
  stab:()=>{ const r=.9+Math.random()*.2; tone(210*r,80,.06,.2,"triangle"); hiss(1700*r,.05,.28,2.2,"bandpass",0,500); hiss(300,.1,.3,.9,"lowpass",.02); hiss(800,.09,.1,2,"bandpass",.09,1600); },
  smash:()=>{ const r=.92+Math.random()*.16; tone(86*r,26,.3,.6,"triangle"); hiss(230*r,.18,.75,.8,"lowpass"); tone(300*r,150,.05,.2,"square"); hiss(1300,.06,.24,1.1); hiss(700,.16,.12,.7,"bandpass",.06,240); },
  arrowhit:()=>{ tone(260,110,.05,.18,"triangle"); hiss(2200,.035,.26,2); hiss(420,.07,.24,1,"lowpass",.005); },
  bullethit:()=>{ hiss(1900,.03,.1,1.5); tone(190,90,.05,.08,"triangle"); },
  ring:()=>{ tone(1180,1120,.28,.05,"sine"); tone(1790,1700,.2,.035,"sine"); hiss(3600,.05,.14,3); },
  knockwood:()=>{ const r=.9+Math.random()*.2; tone(210*r,120,.07,.24,"triangle"); hiss(720*r,.05,.3,2.2); hiss(1900,.03,.1,2); },
  knockstone:()=>{ tone(1500,1150,.07,.06,"sine"); hiss(3000,.05,.22,2.6); hiss(520,.05,.2,1.4); },
  knockmetal:()=>{ tone(720,560,.2,.08,"square"); tone(1230,1080,.26,.05,"sine"); hiss(2600,.05,.16,3); },
  stick:()=>{ tone(300,170,.05,.14,"triangle"); hiss(1300,.04,.2,2.4); tone(95,80,.16,.05,"sawtooth",.02); },
  bodyfall:()=>{ tone(74,32,.16,.42,"triangle"); hiss(190,.16,.5,.8,"lowpass"); hiss(900,.13,.1,.8,"bandpass",.05,380); if (Math.random()<.5) { tone(90,46,.1,.18,"triangle",.14); hiss(300,.09,.16,.9,"lowpass",.14); } },
  slammed:()=>{ tone(96,38,.16,.36,"triangle"); hiss(360,.12,.4,1,"lowpass"); hiss(1400,.05,.14,2,"bandpass",.02); },
  topple:()=>SOUNDS.grunt(),
  missed:()=>hiss(520,.16,.16,1.3,"bandpass",0,1100),
  hurt:()=>{ tone(132,52,.12,.4,"triangle"); hiss(420,.08,.4,1,"lowpass"); hiss(1500,.04,.14,1.4); tone(260,150,.16,.07,"sawtooth",.03); },
  pop:()=>{ SOUNDS.lastbreath(); tone(95,40,.2,.22,"triangle",.42); hiss(260,.22,.24,.8,"lowpass",.42); },
  cabin:()=>{ for (let i=0;i<5;i++) { tone(190-i*9,120,.08,.15,"triangle",i*.17); hiss(900+i*120,.05,.12,2,"bandpass",i*.17); } tone(330,440,.25,.1,"triangle",.95); },
  build:()=>{ tone(180,120,.08,.16,"triangle"); hiss(900,.05,.12,2); tone(330,300,.07,.08,"triangle",.09); hiss(1100,.05,.09,2,"bandpass",.09); },
  remove:()=>{ tone(260,120,.14,.1,"triangle"); hiss(700,.16,.09,1); },
  no:()=>tone(130,110,.14,.06),
  worn:()=>{ tone(500,200,.2,.08,"triangle"); hiss(2600,.12,.08,3); },
  broken:()=>tone(120,100,.08,.05),
  thump:()=>{ tone(110,60,.1,.12,"triangle"); hiss(260,.1,.13,1); },
  break:()=>{ tone(160,40,.3,.12,"sawtooth"); hiss(500,.4,.2,.6); hiss(1400,.2,.08,1,"bandpass",.1); },
  ouch:()=>{ tone(300,150,.16,.1,"sawtooth"); hiss(350,.1,.12,1); },
  down:()=>tone(300,50,.7,.12,"sawtooth"),
  chop:()=>{ hiss(480,.09,.3,2.5); tone(170,90,.08,.16,"triangle"); },
  mine:()=>{ tone(1500,1100,.09,.05,"sine"); hiss(3200,.05,.14,3); hiss(700,.07,.13,1.5); },
  rustle:()=>hiss(3800,.16,.08,.8),
  clank:()=>{ tone(620,410,.12,.05,"square"); tone(1130,900,.1,.03,"sine"); hiss(2100,.06,.09,4); },
  tree:()=>{ hiss(900,.7,.16,.5,"bandpass",.12,240); tone(95,42,.4,.16,"triangle",.45); hiss(240,.35,.24,.8,"lowpass",.46); },
  rock:()=>{ hiss(900,.35,.22,.6,"bandpass",0,300); tone(140,60,.2,.12,"triangle"); },
  ore:()=>{ hiss(900,.3,.2,.6,"bandpass",0,300); tone(1290,860,.3,.05,"sine"); },
  crate:()=>{ hiss(600,.25,.22,1); tone(240,110,.16,.1,"triangle"); },
  cache:()=>SOUNDS.crate(), debris:()=>SOUNDS.crate(),
  salvage:()=>{ SOUNDS.clank(); hiss(600,.25,.14,1); },
  berries:()=>SOUNDS.herbs(), mushrooms:()=>SOUNDS.herbs(), stones:()=>{ hiss(1200,.12,.16,2); tone(900,700,.05,.03,"sine"); },
  herbs:()=>{ hiss(3200,.2,.1,.8); tone(520,660,.1,.03,"sine",.08); },
  food:()=>{ hiss(3000,.15,.1,.8); tone(440,660,.14,.05,"sine"); },
  eat:()=>[0,.12,.24].forEach(d=>hiss(1500,.05,.24,2,"bandpass",d)),
  crafted:()=>[660,880].forEach((n,i)=>tone(n,n,.14,.05,"triangle",i*.09)),
  learned:()=>[440,554,659,880].forEach((n,i)=>tone(n,n,.26,.05,"triangle",i*.1)),
  click:()=>tone(900,700,.03,.03,"triangle"),
  open:()=>hiss(1400,.07,.05,1.5),
  warning:()=>SOUNDS.siren(),
  house:()=>{ tone(200,90,.25,.16); hiss(300,.2,.2,1); },
  night:()=>{ tone(220,208,.6,.09,"sawtooth"); tone(165,156,.9,.09,"sawtooth",.35); },
  dawn:()=>[392,494,587,784].forEach((n,i)=>tone(n,n,.32,.07,"triangle",i*.14)),
  lost:()=>[330,277,233,165].forEach((n,i)=>tone(n,n*.97,.5,.1,"sawtooth",i*.28)),
  thunder:()=>{ hiss(120,2.6,.5,.4,"lowpass",.5,50); hiss(900,.5,.12,.5,"bandpass",.45,200); },
  // Under the ground
  stairs:()=>{ [0,.2,.42].forEach((d,i)=>{ hiss(260-i*30,.12,.16,1.2,"bandpass",d); tone(120-i*12,70,.1,.08,"triangle",d); }); tone(70,48,.9,.08,"sawtooth",.55); hiss(500,.5,.12,.8,"bandpass",.55,160); },
  power:()=>{ tone(1200,300,.06,.12,"square"); tone(38,62,2.2,.14,"sawtooth",.1); tone(76,124,2.2,.05,"square",.1); hiss(300,1.8,.12,.8,"bandpass",.1,700); [1.2,1.5,1.7].forEach(d=>hiss(4200,.05,.09,4,"bandpass",d)); },
  lower:()=>{ tone(880,880,.16,.05,"square"); tone(880,880,.16,.05,"square",.32); tone(60,44,1.6,.16,"sawtooth",.6); hiss(380,1.5,.2,1.4,"bandpass",.6,150); hiss(160,.3,.35,.8,"lowpass",2.1); },
  roar:()=>{ tone(92,150,.35,.2,"sawtooth"); tone(150,58,1.3,.24,"sawtooth",.3); tone(97,41,1.5,.18,"square",.3); hiss(420,1.6,.3,.9,"bandpass",.15,170); },
  snort:()=>{ hiss(900,.28,.2,.9,"bandpass",0,300); hiss(700,.3,.18,.9,"bandpass",.34,260); tone(70,95,.5,.1,"sawtooth",.1); },
  charge:()=>[0,.13,.26,.39,.52,.65].forEach((d,i)=>{ tone(76,38,.11,.2,"triangle",d); hiss(240,.09,.2,.9,"lowpass",d); }),
  fuse:()=>{ hiss(5200,1.4,.13,1.2,"bandpass",0,7600); [0,.35,.65,.9,1.1,1.25].forEach(d=>tone(1250,1250,.05,.05,"square",d)); },
  burst:()=>{ tone(110,22,1.3,.5,"triangle"); hiss(260,1.5,.7,.5,"lowpass",0,60); hiss(2200,.35,.35,.6,"bandpass",0,300); tone(52,28,1.8,.25,"sine",.08); [.4,.55,.8].forEach((d,i)=>hiss(1300-i*200,.12,.08,2,"bandpass",d)); },
  climbing:()=>{ [0,.3,.6].forEach(d=>{ tone(210,120,.07,.09,"triangle",d); hiss(900,.08,.1,1.6,"bandpass",d); }); },
  inhale:()=>{ hiss(500,1.6,.22,1.4,"bandpass",0,2600); tone(120,420,1.6,.05,"sawtooth"); },
  howl:()=>{ tone(880,340,.9,.16,"sawtooth"); tone(873,310,1.0,.12,"square",.02); tone(220,70,1.1,.2,"sawtooth"); hiss(1800,1.0,.34,.6,"bandpass",0,400); },
  choked:()=>{ tone(700,90,.5,.16,"square"); hiss(900,.6,.25,.8,"bandpass",0,200); tone(60,40,.7,.2,"triangle",.1); },
  speaker:()=>{ hiss(5200,.12,.2,3,"bandpass"); tone(1500,60,.45,.14,"square",.03); tone(90,40,.6,.12,"sawtooth",.1); },
  swipe:()=>{ hiss(1100,.22,.22,1,"bandpass",0,400); tone(180,90,.2,.08,"sawtooth"); },
  leap:()=>{ hiss(600,.35,.2,.9,"bandpass",0,1800); tone(100,260,.3,.1,"sawtooth"); },
  card:()=>[880,1175].forEach((n,i)=>tone(n,n,.1,.05,"sine",i*.1)),
  orders:()=>[660,880].forEach((n,i)=>tone(n,n*1.02,.13,.05,"triangle",i*.13)),
  slam:()=>{ tone(95,26,.6,.32,"triangle"); hiss(200,.7,.42,.6,"lowpass"); hiss(1500,.3,.12,.8,"bandpass",.03,400); },
  crash:()=>{ tone(120,30,.5,.28,"triangle"); hiss(500,.8,.36,.5,"bandpass",0,140); [0,.06,.16].forEach((d,i)=>tone(700-i*150,300,.16,.07,"square",d)); },
  pillar:()=>{ for (let i=0;i<7;i++) { hiss(420-i*30,.3,.24,.8,"bandpass",i*.11,120); tone(90-i*6,40,.16,.14,"triangle",i*.11); } },
  bossdown:()=>{ tone(140,34,1.9,.24,"sawtooth"); hiss(300,1.6,.26,.7,"bandpass",0,90); tone(60,24,.8,.3,"triangle",1.0); hiss(160,.6,.4,.7,"lowpass",1.0); [392,494,587,784].forEach((n,i)=>tone(n,n,.5,.05,"triangle",2+i*.16)); },
  friend:()=>{ tone(300,900,.25,.05,"square"); [523,659,988].forEach((n,i)=>tone(n,n,.26,.05,"sine",.28+i*.12)); },
  worndown:()=>{ tone(700,180,.5,.07,"square"); hiss(500,.3,.14,.8); },
  ramming:()=>{ tone(110,180,.2,.12,"sawtooth"); hiss(500,.5,.18,.9,"bandpass",0,1400); },
  caged:()=>{ SOUNDS.clank(); tone(140,70,.2,.2,"triangle",.05); hiss(1400,.25,.2,1.4,"bandpass",.04); [.25,.4].forEach(d=>tone(760,600,.08,.05,"square",d)); },
  moved:()=>[740,988].forEach((n,i)=>tone(n,n,.08,.04,"sine",i*.09)),
  fitted:()=>{ SOUNDS.clank(); tone(200,620,.5,.06,"sawtooth",.1); },
  groan:()=>SOUNDS.moan(),
  // People: a few mumbled syllables, never words. Everybody has a pitch of their own.
  speech:()=>{ const base=105+Math.random()*95, n=3+Math.floor(Math.random()*4); for (let i=0,at=0;i<n;i++) { const long=.07+Math.random()*.09, v=base*(.9+Math.random()*.28); tone(v,v*(i===n-1?.82:1.05),long,.05,"sawtooth",at); hiss(520+Math.random()*900,long,.05,5,"bandpass",at); at+=long+.02+Math.random()*.03; } },
  needhelp:()=>{ [0,.34].forEach((d,i)=>{ tone(310,420-40*i,.2,.05,"sawtooth",d); hiss(900,.2,.05,4,"bandpass",d); }); },
  calls:()=>SOUNDS.call(),
  helped:()=>SOUNDS.standing(),
  visitor:()=>SOUNDS.hail(), plandone:()=>SOUNDS.goal(),
  hail:()=>{ tone(900,1500,.16,.05,"sine"); tone(1500,1050,.24,.05,"sine",.18); },
  raid:()=>{ [98,92,87].forEach((n,i)=>tone(n,n*.97,.5,.09,"sawtooth",i*.16)); hiss(180,.5,.2,1,"lowpass"); },
  folkdown:()=>{ hiss(160,.22,.3,1,"lowpass"); tone(150,80,.2,.07,"triangle"); },
  standing:()=>[330,392,494].forEach((n,i)=>tone(n,n,.5,.04,"triangle",i*.13)),
  deal:()=>{ hiss(1400,.06,.12,2); hiss(700,.09,.14,2,"bandpass",.09); [880,1175].forEach((n,i)=>tone(n,n,.12,.03,"triangle",.14+i*.07)); },
};
// Which sound belongs to a swing or a hit. Everything else is called as the event is.
const BLOW_SOUND={cut:"cut",blunt:"blunt",stab:"stab",fist:"fist",arrow:"arrowhit",bullet:"bullethit"};
function blowSound({type,x,z,more}) {
  if (type==="swing") { const m=ITEMS[more]?.melee; return [!m?"whoosh1":m.how==="stab" && m.force<1.15+.1 && more!=="pick"?"whooshpoke":m.force<.8?"whoosh1":m.force<1.2?"whoosh2":m.force<2.5?"whoosh3":"whoosh4",x,z]; }
  if (type==="ouch") return ["hurt",x,z];
  if (type==="knock") return ["knock"+more,x,z];
  if ((type==="hit" || type==="pop") && more?.blow) {
    const b=more.blow, loud=Math.min(1.35,.72+b.force*.2);
    if (type==="pop") setTimeout(()=>playSound("lastbreath",x,z),60); else if (Math.random()<.35) playSound("grunt",x,z);
    if (b.hard) playSound("ring",x,z,.8);
    return [b.force>2.3?"smash":BLOW_SOUND[b.how]||"blunt",x,z,loud];
  }
}
const OFTEN={speech:.5, bodyfall:.09, grunt:.25, arrowhit:.05, bullethit:.06, cut:.04, blunt:.04, ring:.1, step:.12, hit:.04, turret:.07, groan:.35, moan:.18, snarl:.2, growl:.4, pop:.09, pound:.3, poundmetal:.3};

function playSound(type,x,z,loud=1) {
  if (!audio || !soundOn || !SOUNDS[type]) return;
  if (audio.currentTime-(lastPlayed[type]??-1)<(OFTEN[type]||.05)) return;   // forty at once is only noise
  let volume=loud, side=0;
  if (x!==undefined && (x || z)) {
    const dx=flatX(x)-flatX(game.hero.x), dz=z-game.hero.z, far=gap({x,z},game.hero);
    volume=loud*(far<6?1:Math.max(0,1-(far-6)/42)**1.6);
    if (volume<.02) return;
    side=Math.max(-.8,Math.min(.8,(dx*lens.toEyeZ-dz*lens.toEyeX)/18));
  }
  lastPlayed[type]=audio.currentTime;
  if (volume!==1 || side) {
    out=audio.createGain(); out.gain.value=volume;
    const pan=audio.createStereoPanner?.();
    if (pan) { pan.pan.value=side; out.connect(pan).connect(bus.effects); } else out.connect(bus.effects);
  }
  SOUNDS[type]();
  out=null;
}

// ---------- Music: slow chords that never repeat exactly, and a pulse when the horde is here ----------

const CHORDS=[[110,130.81,164.81],[87.31,130.81,174.61],[98,123.47,146.83],[82.41,123.47,164.81],[73.42,110,146.83]];
let nextBar=0;
function updateMusic() {
  if (!audio || !options.music || audio.currentTime<nextBar-.2) return;
  const start=Math.max(audio.currentTime+.05,nextBar), horde=game.phase==="night" && hordeDay() && playing, long=horde?4.8:7.5;
  nextBar=start+long;
  ambience.chord=horde?[0,1,0,4][ambience.bar++%4]:Math.random()<.4?0:Math.floor(Math.random()*CHORDS.length);
  const chord=CHORDS[ambience.chord], low=night>.5?.5:1;
  for (const [i,pitch] of chord.entries()) for (const off of [-3,4]) {
    const note=audio.createOscillator(), filter=audio.createBiquadFilter(), loud=audio.createGain();
    note.type="sawtooth"; note.frequency.value=pitch*(i?1:low); note.detune.value=off+Math.random()*3;
    filter.type="lowpass"; filter.frequency.setValueAtTime(260,start); filter.frequency.linearRampToValueAtTime(horde?900:560,start+long*.5); filter.frequency.linearRampToValueAtTime(240,start+long+1.5);
    loud.gain.setValueAtTime(0,start); loud.gain.linearRampToValueAtTime(.022,start+long*.35); loud.gain.linearRampToValueAtTime(0,start+long+1.6);
    note.connect(filter).connect(loud).connect(bus.music);
    note.start(start); note.stop(start+long+1.7);
  }
  out=bus.music;
  const wait=start-audio.currentTime;
  if (horde) for (let i=0;i<8;i++) { tone(i%4===3?70:58,38,.22,.2,"triangle",wait+i*.6); if (i%2) hiss(900,.06,.05,1,"bandpass",wait+i*.6); }
  else for (let i=0;i<3;i++) if (Math.random()<.55) { const p=chord[Math.floor(Math.random()*3)]*4; tone(p,p*.998,1.8,.022,"sine",wait+Math.random()*long); }
  out=null;
}
