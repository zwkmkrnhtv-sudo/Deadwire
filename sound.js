// All sound, made here with the browser's own sound maker, so there are no sound files.
// Three groups with their own volume: effects, ambience and music.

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
  swing:()=>hiss(620,.17,.1,1.6,"bandpass",.05,1500),
  throw:()=>hiss(700,.2,.07,1.4,"bandpass",0,1500),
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
  hit:()=>{ tone(210,130,.06,.05,"triangle"); hiss(700,.05,.05,1); },
  pop:()=>{ tone(180,48,.24,.12,"sawtooth"); hiss(420,.22,.13,.8); },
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
  eat:()=>[0,.12,.24].forEach(d=>hiss(1500,.05,.1,2,"bandpass",d)),
  crafted:()=>[660,880].forEach((n,i)=>tone(n,n,.14,.05,"triangle",i*.09)),
  learned:()=>[440,554,659,880].forEach((n,i)=>tone(n,n,.26,.05,"triangle",i*.1)),
  click:()=>tone(900,700,.03,.03,"triangle"),
  open:()=>hiss(1400,.07,.05,1.5),
  warning:()=>[0,.9,1.8].forEach(d=>{ tone(330,620,.8,.07,"sawtooth",d); tone(333,626,.8,.05,"square",d); }),
  house:()=>{ tone(200,90,.25,.16); hiss(300,.2,.2,1); },
  night:()=>{ tone(220,208,.6,.09,"sawtooth"); tone(165,156,.9,.09,"sawtooth",.35); },
  dawn:()=>[392,494,587,784].forEach((n,i)=>tone(n,n,.32,.07,"triangle",i*.14)),
  lost:()=>[330,277,233,165].forEach((n,i)=>tone(n,n*.97,.5,.1,"sawtooth",i*.28)),
  thunder:()=>{ hiss(120,2.6,.5,.4,"lowpass",.5,50); hiss(900,.5,.12,.5,"bandpass",.45,200); },
  step:()=>{ const wood=homeInterior(game.hero.x,game.hero.z)||!!siteInside(game.hero.x,game.hero.z); hiss(wood?300:road(flatX(game.hero.x),game.hero.z)<2?900:2100,.06,wood?.07:.03,wood?2:.7); },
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
  groan:()=>{ const p=70+Math.random()*50; tone(p*1.3,p,.7,.05,"sawtooth"); hiss(p*5,.6,.06,2,"bandpass",.05,p*3); },
};
const OFTEN={step:.12, hit:.04, turret:.07, groan:.35, pound:.3, poundmetal:.3};

function playSound(type,x,z) {
  if (!audio || !soundOn || !SOUNDS[type]) return;
  if (audio.currentTime-(lastPlayed[type]??-1)<(OFTEN[type]||.05)) return;   // forty at once is only noise
  let volume=1, side=0;
  if (x!==undefined && (x || z)) {
    const dx=flatX(x)-flatX(game.hero.x), dz=z-game.hero.z, far=gap({x,z},game.hero);
    volume=far<6?1:Math.max(0,1-(far-6)/42)**1.6;
    if (volume<.02) return;
    side=Math.max(-.8,Math.min(.8,(dx*lens.toEyeZ-dz*lens.toEyeX)/18));
  }
  lastPlayed[type]=audio.currentTime;
  if (volume<1 || side) {
    out=audio.createGain(); out.gain.value=volume;
    const pan=audio.createStereoPanner?.();
    if (pan) { pan.pan.value=side; out.connect(pan).connect(bus.effects); } else out.connect(bus.effects);
  }
  SOUNDS[type]();
  out=null;
}

// ---------- Wind, rain, birds and crickets ----------

const ambience={wind:null, rain:null, next:0, chord:0, bar:0};
function setUpAmbience() {
  const loop=(kind,pitch,sharp)=>{
    const source=audio.createBufferSource(), filter=audio.createBiquadFilter(), loud=audio.createGain();
    source.buffer=hissBuffer; source.loop=true;
    filter.type=kind; filter.frequency.value=pitch; filter.Q.value=sharp;
    loud.gain.value=0;
    source.connect(filter).connect(loud).connect(bus.ambience);
    source.start();
    return {filter,loud};
  };
  ambience.wind=loop("bandpass",320,.6);
  ambience.rain=loop("highpass",1300,.3);
}
function updateSound(time) {
  if (!audio || !ambience.wind) return;
  const now=audio.currentTime, inside=homeInterior(game.hero.x,game.hero.z)||siteInside(game.hero.x,game.hero.z)?.45:1, deep=isUnder(game.hero.x);
  const gust=.5+.3*Math.sin(time*.23)+.2*Math.sin(time*.61+2), wet=typeof weather==="undefined"?0:weather.rain;
  ambience.wind.loud.gain.setTargetAtTime(deep?.07:(.05+.07*gust+wet*.05)*inside,now,.6);
  ambience.wind.filter.frequency.setTargetAtTime(deep?95:230+260*gust,now,.8);
  ambience.rain.loud.gain.setTargetAtTime(deep?0:wet*.16*inside,now,.8);
  if (now<ambience.next) return;
  ambience.next=now+.5+Math.random()*2.6;
  out=bus.ambience;
  if (deep) { if (Math.random()<.5) { const p=900+Math.random()*700; tone(p,p*1.7,.05,.02,"sine"); hiss(2600,.03,.02,3,"bandpass",.02); } }      // water, dripping
  else if (night<.35 && wet<.3 && Math.random()<.6) {               // a bird, somewhere
    const p=2100+Math.random()*1700, n=2+Math.floor(Math.random()*4), loud=.006+.012*Math.random();
    for (let i=0;i<n;i++) tone(p*(1+Math.random()*.2),p*(.8+Math.random()*.3),.07+.05*Math.random(),loud,"sine",i*.13);
  } else if (night>.6 && wet<.3) for (let i=0;i<4;i++) tone(4300,4250,.03,.007,"sine",i*.055);
  out=null;
  if (game.zombies.length) { const z=game.zombies[Math.floor(Math.random()*game.zombies.length)]; playSound("groan",z.x,z.z); }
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
