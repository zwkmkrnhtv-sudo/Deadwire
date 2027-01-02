// What you hear around you: throats, footsteps, weather, places and machines. The single sounds are in sound.js.

// ---------- A throat ----------

// A rough buzz through two resonances, with breath on top. Never twice the same.
function voice(pitch,seconds,volume,{open=520,close=300,end=.75,rough=24,breath=.5,delay=0}={}) {
  const start=audio.currentTime+delay, stop=start+seconds, buzz=audio.createOscillator(), shake=audio.createOscillator(), depth=audio.createGain(), loud=audio.createGain();
  buzz.type="sawtooth"; shake.type="triangle";
  buzz.frequency.setValueAtTime(pitch,start);
  buzz.frequency.linearRampToValueAtTime(pitch*1.18,start+seconds*.3);
  buzz.frequency.linearRampToValueAtTime(pitch*end,stop);
  shake.frequency.value=rough*(.8+Math.random()*.4); depth.gain.value=pitch*.09;
  shake.connect(depth).connect(buzz.frequency);
  loud.gain.setValueAtTime(.0001,start);
  loud.gain.linearRampToValueAtTime(volume,start+seconds*.28);
  loud.gain.linearRampToValueAtTime(volume*.6,start+seconds*.6);
  loud.gain.linearRampToValueAtTime(.0001,stop);
  for (const [times,sharp,share] of [[1,4,1],[2.4,6,.45]]) {
    const mouth=audio.createBiquadFilter(), part=audio.createGain();
    mouth.type="bandpass"; mouth.Q.value=sharp; part.gain.value=share;
    mouth.frequency.setValueAtTime(close*times,start);
    mouth.frequency.linearRampToValueAtTime(open*times,start+seconds*.35);
    mouth.frequency.linearRampToValueAtTime(close*.85*times,stop);
    buzz.connect(mouth).connect(part).connect(loud);
  }
  loud.connect(out||bus.effects);
  if (breath) hiss(open*1.8,seconds*.9,volume*breath*.35,1.2,"bandpass",delay,close*1.5);
  buzz.start(start); buzz.stop(stop); shake.start(start); shake.stop(stop);
}
const some=(a,b)=>a+Math.random()*(b-a);
Object.assign(SOUNDS,{
  moan:()=>voice(some(62,98),some(1.1,2.1),.3,{open:some(430,620),close:some(240,330),end:some(.6,.85),rough:some(14,30)}),
  snarl:()=>voice(some(120,175),some(.4,.7),.26,{open:some(760,980),close:460,end:.7,rough:some(34,52),breath:.9}),
  growl:()=>voice(some(38,50),some(1.3,2),.42,{open:340,close:190,end:.7,rough:some(16,24),breath:.7}),
  grunt:()=>voice(some(80,130),some(.18,.28),.22,{open:620,close:360,end:.6,rough:30}),
  lastbreath:()=>voice(some(85,120),.9,.24,{open:560,close:230,end:.45,rough:20,breath:1}),
  // The army's old siren: it climbs, holds and sinks, twice.
  siren:()=>[0,4.2].forEach(d=>[0,1.5].forEach(off=>{
    const start=audio.currentTime+d, horn=audio.createOscillator(), far=audio.createBiquadFilter(), loud=audio.createGain();
    horn.type="sawtooth"; far.type="lowpass"; far.frequency.value=1100;
    horn.frequency.setValueAtTime(170+off,start); horn.frequency.exponentialRampToValueAtTime(415+off,start+1.5);
    horn.frequency.setValueAtTime(415+off,start+2.4); horn.frequency.exponentialRampToValueAtTime(180+off,start+4);
    loud.gain.setValueAtTime(.0001,start); loud.gain.linearRampToValueAtTime(.075,start+.9); loud.gain.setValueAtTime(.075,start+2.5); loud.gain.linearRampToValueAtTime(.0001,start+4);
    horn.connect(far).connect(loud).connect(out||bus.effects); horn.start(start); horn.stop(start+4.1);
  })),
  owl:()=>[0,.55,.8].forEach((d,i)=>tone(i?392:415,i?372:400,i===1?.16:.34,.03,"sine",d)),
  knock:()=>{ for (let i=0;i<9;i++) hiss(1150,.03,.2,6,"bandpass",i*.055); },
  twig:()=>{ hiss(2500,.03,.2,3); hiss(1500,.04,.15,3,"bandpass",.05); },
  creak:()=>{ const p=some(190,290); tone(p,p*.8,some(.35,.7),.016,"sawtooth"); tone(p*1.5,p*1.15,some(.3,.6),.008,"sawtooth",.05); },
  sheetmetal:()=>{ tone(some(150,210),110,.7,.045,"triangle"); tone(some(420,520),390,.9,.012,"square",.01); hiss(1700,.12,.05,3); },
  signcreak:()=>[0,.9].forEach(d=>{ const p=some(620,760); tone(p,p*1.25,.32,.012,"triangle",d); tone(p*1.2,p*.9,.3,.01,"triangle",d+.4); }),
  dog:()=>[0,.3,some(.9,1.3)].forEach(d=>{ hiss(620,.12,.12,2.5,"bandpass",d,380); tone(330,190,.12,.03,"sawtooth",d); }),
  drip:()=>{ const p=some(900,1600); tone(p,p*1.7,.05,.02,"sine"); hiss(2600,.03,.02,3,"bandpass",.02); },
  farclank:()=>{ tone(some(210,300),170,.9,.03,"triangle"); hiss(800,.25,.04,2); tone(some(500,700),480,1.1,.008,"sine",.02); },
  rattle:()=>[0,.09,.2].forEach(d=>hiss(some(1800,2600),.05,.16,4,"bandpass",d)),
});

// ---------- Footsteps ----------

const HARD_FLOOR=/clinic|store|warehouse|lab|relay|police|grocer|garage|diner|workshop|radioshop|factory|school|science/;
function ground(x,z) {
  if (isUnder(x)) return "hard";
  if (homeInterior(x,z)) return "wood";
  const house=siteInside(x,z);
  if (house) return HARD_FLOOR.test(baseKind(house.plan.kind).toLowerCase())?"hard":"wood";
  const far=road(x,z), bridge=bridgeAt(x,z);
  if (bridge) return bridge.kind==="main"?"hard":"wood";
  if (onAsphalt(x,z)) return "hard";
  if (shore(x,z)<.4) return "puddle";
  return far<2?"gravel":"grass";
}
const STEPS={
  wood:v=>{ hiss(260,.08,.15*v,1.4,"lowpass"); tone(105,70,.06,.07*v,"triangle"); if (Math.random()<.07) SOUNDS.creak(); },
  hard:v=>{ hiss(1500,.03,.07*v,1.4); hiss(320,.06,.1*v,1,"lowpass"); },
  gravel:v=>{ hiss(1500,.09,.075*v,.8); hiss(2800,.05,.04*v,1.2,"bandpass",.03); },
  grass:v=>{ hiss(2300,.11,.045*v,.6,"bandpass",0,1300); hiss(240,.06,.06*v,1,"lowpass"); },
  puddle:v=>hiss(1100,.14,.09*v,.8,"bandpass",0,2400),
};
SOUNDS.step=()=>{
  const h=game.hero, on=ground(h.x,h.z), v=(sneaking()?.35:h.running?1.45:.95)*some(1.1,1.6);
  STEPS[on](v);
  if (typeof weather!=="undefined" && weather.rain>.4 && (on==="grass" || on==="gravel") && Math.random()<.5) STEPS.puddle(v);
};

// ---------- Around you ----------

const ambience={wind:null, next:0, moan:0, look:0, chord:0, bar:0, where:"forest", machines:0};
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
  ambience.leaves=loop("bandpass",3400,.5);
  ambience.rain=loop("highpass",1300,.3);
  ambience.water=loop("bandpass",620,.5);
  ambience.roof=loop("lowpass",520,.4);                       // the same rain, heard from under a roof
  // An engine: two low notes, a little apart
  const engine=audio.createBiquadFilter(), loud=audio.createGain();
  engine.type="lowpass"; engine.frequency.value=260; loud.gain.value=0;
  for (const pitch of [49,73.8]) { const note=audio.createOscillator(); note.type="sawtooth"; note.frequency.value=pitch; note.connect(engine); note.start(); }
  engine.connect(loud).connect(bus.ambience);
  ambience.engine={loud};
}
const PLACE_SOUNDS={
  forest:{ day:["birds","birds","birds","birds","knock","twig","caw"], night:["crickets","crickets","crickets","owl","twig"] },
  farm:{ day:["birds","birds","caw","signcreak","creak"], night:["crickets","crickets","owl","signcreak"] },
  town:{ day:["caw","sheetmetal","signcreak","rattle","birds"], night:["sheetmetal","signcreak","dog","rattle","crickets"] },
  inside:{ day:["creak","rattle","birds"], night:["creak","creak","rattle"] },
  deep:{ day:["drip","drip","drip","farclank"], night:["drip","drip","drip","farclank"] },
};
const NATURE={
  birds:()=>{ const p=some(2100,3800), n=2+Math.floor(Math.random()*4), loud=some(.006,.018); for (let i=0;i<n;i++) tone(p*some(1,1.2),p*some(.8,1.1),some(.07,.12),loud,"sine",i*.13); },
  crickets:()=>{ for (let k=0;k<2;k++) for (let i=0;i<4;i++) tone(4300,4250,.03,.007,"sine",k*.6+i*.055); },
};
function hearPlace() {
  const h=game.hero, x=flatX(h.x), place=placeAt(x,h.z);
  ambience.where=isUnder(h.x)?"deep":homeInterior(h.x,h.z)||siteInside(h.x,h.z)?"inside":place?{farm:"farm",base:"town",village:"farm"}[PLACES[place].ground]||"town":"forest";
  ambience.near=ambience.where==="deep" || ambience.where==="inside"?0:Math.max(0,1-Math.max(0,shore(x,h.z))/26)**2*(heartEdge(x,h.z)>HEART?1:0);
  let near=99;
  for (const p of game.pieces.values()) if (p.powered && (SETTINGS.pieces[p.kind]?.burns || SETTINGS.pieces[p.kind]?.makes)) near=Math.min(near,Math.hypot(p.x-x,p.z-h.z)*(SETTINGS.pieces[p.kind].burns || ["furnace","drill"].includes(p.kind)?1:1.5));
  ambience.machines=ambience.where==="deep"?.22:Math.max(0,1-near/16)**2;
}
function updateSound(time) {
  if (!audio || !ambience.wind) return;
  hearMotor(1/60);
  const now=audio.currentTime;
  if (now>ambience.look) { ambience.look=now+.4; hearPlace(); }
  const {where}=ambience, indoors=where==="inside", deep=where==="deep", open=deep?0:indoors?.35:1;
  const gust=.5+.3*Math.sin(time*.23)+.2*Math.sin(time*.61+2), wet=typeof weather==="undefined"?0:weather.rain;
  const set=(sound,volume,slow=.6)=>sound.loud.gain.setTargetAtTime(volume,now,slow);
  set(ambience.wind,deep?.07:(.05+.07*gust+wet*.05)*(indoors?.5:1));
  ambience.wind.filter.frequency.setTargetAtTime(deep?95:indoors?210+90*gust:230+260*gust,now,.8);
  set(ambience.leaves,(where==="forest"?.02+.03*gust:where==="farm"?.012+.014*gust:0)*open);
  set(ambience.rain,wet*.16*open);
  set(ambience.water,(ambience.near||0)*(.05+.02*Math.sin(time*.9)+.012*Math.sin(time*2.3)));
  set(ambience.roof,indoors?wet*.3:0);
  set(ambience.engine,ambience.machines*.09);
  if (now>ambience.next) {
    ambience.next=now+some(.7,3.4)*(where==="town"||indoors?2.2:1);
    const set=PLACE_SOUNDS[where][night>.55?"night":"day"], pick=set[Math.floor(Math.random()*set.length)];
    if (!(wet>.3 && NATURE[pick])) { out=bus.ambience; (NATURE[pick]||SOUNDS[pick])(); out=null; }
  }
  // The infected are heard before they are seen, and a horde is never quiet.
  if (now>ambience.moan && game.zombies.length) {
    const horde=game.phase==="night" && hordeDay(), z=game.zombies[Math.floor(Math.random()*game.zombies.length)], close=gap(z,game.hero)<9;
    ambience.moan=now+some(.6,2.8)/(1+(horde?game.zombies.length/9:0));
    playSound(z.kind==="runner" || close && Math.random()<.3?"snarl":SETTINGS.zombies[z.kind]?.size>1.2?"growl":"moan",z.x,z.z);
  }
}
