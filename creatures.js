// How the animals look and move. Their rules are in animals.js.

// A four-legged skeleton. The same thirteen bones as a person, used differently.
const Q={hips:0,chest:1,neck:2,head:3,thighL:4,shinL:5,thighR:6,shinR:7,armL:8,foreL:9,armR:10,foreR:11,tail:12};
// A body plan: long (half the body), high (back), and where the legs, neck and head are.
const PLANS={
  deer:{long:.5,back:1.02,legs:.1,knee:.5,neck:[1.02,.46],head:[1.55,.74]},
  boar:{long:.46,back:.62,legs:.13,knee:.3,neck:[.64,.4],head:[.62,.66]},
  rabbit:{long:.13,back:.17,legs:.055,knee:.09,neck:[.2,.12],head:[.27,.17]},
};
function fourLegs({long,back,legs,knee,neck,head}) {
  const pair=(z,root,first)=>[1,-1].flatMap((s,i)=>[[s*legs,back*.86,z,root],[s*legs,knee,z+(root?.02:-.06)*back,first+i*2]]);
  return [[0,back,-long*.8,-1],[0,back,long*.2,0],[0,neck[0],neck[1],1],[0,head[0],head[1],2],...pair(-long*.86,0,Q.thighL),...pair(long*.82,1,Q.armL),[0,back*1.03,-long*1.25,0]];
}
const JOINTS_OF=Object.fromEntries(Object.entries(PLANS).map(([k,p])=>[k,fourLegs(p)]));

function buildDeer() {
  const f=new Figure(1,.42), J=JOINTS_OF.deer, U=[1.7,1.95,2.35], fur={surface:"cloth",dye:DYE.skin,color:0xffffff,under:U};
  f.tube([[-.68,.05,.07,0,1.03,0],[-.62,.13,.17,0,1.0,0],[-.45,.175,.215,0,.985,0],[-.2,.17,.2,0,.97,0,1,.4],[.08,.175,.215,0,.955,1,0,.2],[.32,.175,.235,0,.96,1],[.5,.13,.19,0,.99,1],[.58,.06,.1,0,1.02,1]],{axis:"z",sides:11,...fur});
  // Neck, head with muzzle, ears, eyes
  f.tube([[.9,.1,.17,0,.42,1,2,.4],[1.08,.085,.14,0,.5,2],[1.28,.068,.105,0,.595,2],[1.47,.06,.085,0,.68,2,3,.4],[1.58,.05,.07,0,.7,3]],{sides:9,...fur,under:undefined});
  f.tube([[.6,.045,.05,0,1.56,3],[.68,.078,.085,0,1.56,3],[.78,.072,.075,0,1.55,3],[.9,.047,.052,0,1.51,3],[1.0,.04,.042,0,1.485,3],[1.03,.02,.022,0,1.485,3]],{axis:"z",sides:9,...fur});
  f.box(.05,.035,.03,0,1.495,1.03,{bone:3,color:0x1e1a18,surface:"plain"});
  both(s=>{ f.tube([[1.62,.018,.03,s*.07,.67,3],[1.7,.026,.05,s*.13,.66,3],[1.78,.016,.03,s*.18,.65,3],[1.82,.004,.006,s*.2,.645,3]],{sides:6,surface:"plain",dye:DYE.skin,color:0xcdb79a});
    f.box(.016,.03,.036,s*.07,1.575,.76,{bone:3,color:0x120e0c,surface:"plain",turn:[0,s*14,0]});
    // Antlers, for the stags
    const bone={bone:3,color:0xa8906a,surface:"plain",part:1};
    f.tube([[1.62,.02,.02,s*.04,.68,3],[1.78,.017,.017,s*.1,.62,3],[1.93,.014,.014,s*.19,.58,3],[2.08,.01,.01,s*.23,.62,3],[2.18,.004,.004,s*.22,.68,3]],{sides:6,surface:"plain",color:0xa8906a,part:1});
    f.box(.018,.16,.018,s*.09,1.76,.7,{...bone,turn:[50,0,-s*8]}); f.box(.016,.18,.016,s*.2,1.98,.68,{...bone,turn:[56,0,-s*4]}); f.box(.014,.14,.014,s*.27,2.02,.58,{...bone,turn:[-10,0,-s*40]}); });
  both((s,side)=>{
    const back=J[Q["thigh"+side]], front=J[Q["arm"+side]], T=Q["thigh"+side], S=Q["shin"+side], A=Q["arm"+side], F=Q["fore"+side], x=s*.1, hoof=0x2a221d;
    f.tube([[1.0,.05,.13,x,-.44,0,T,.6],[.86,.075,.15,x*1.1,-.45,T],[.7,.06,.105,x*1.1,-.44,T],[.56,.04,.06,x*1.05,-.46,T,S,.3],[.49,.032,.042,x,-.49,T,S,.6],[.36,.024,.03,x,-.475,S],[.16,.021,.025,x,-.45,S],[.09,.027,.03,x,-.445,S]],{sides:7,...fur,under:undefined});
    f.tube([[.095,.03,.034,x,-.44,S],[.0,.036,.046,x,-.425,S]],{sides:6,surface:"plain",color:hoof});
    f.tube([[.98,.04,.09,x,.4,1,A,.6],[.84,.055,.085,x,.41,A],[.66,.036,.05,x,.41,A],[.53,.03,.036,x,.41,A,F,.4],[.4,.024,.028,x,.42,F],[.16,.02,.024,x,.42,F],[.09,.026,.028,x,.425,F]],{sides:7,...fur,under:undefined});
    f.tube([[.095,.029,.032,x,.43,F],[.0,.034,.044,x,.445,F]],{sides:6,surface:"plain",color:hoof});
  });
  f.tube([[1.1,.035,.03,0,-.66,12],[1.0,.05,.035,0,-.7,12],[.88,.02,.016,0,-.71,12]],{sides:6,surface:"plain",color:0xe6dcc6});
  return f.geometry();
}
function buildBoar() {
  const f=new Figure(1,.42), fur={surface:"wood",dye:DYE.skin,color:0xffffff,under:[.8,.78,.76]};
  f.tube([[-.56,.06,.09,0,.62,0],[-.5,.16,.2,0,.58,0],[-.3,.2,.235,0,.57,0],[0,.215,.26,0,.57,1,0,.4],[.25,.215,.28,0,.6,1],[.42,.17,.22,0,.61,1,3,.3],[.56,.13,.165,0,.59,3],[.7,.1,.115,0,.55,3],[.84,.066,.07,0,.51,3],[.9,.06,.062,0,.505,3]],{axis:"z",sides:11,...fur});
  f.tube([[.9,.058,.05,0,.505,3],[.915,.054,.046,0,.505,3]],{axis:"z",sides:9,surface:"plain",color:0x6b4a44});
  // A mane of bristles, ears, small eyes, tusks
  for (let i=0;i<9;i++) f.box(.03,.13-.007*Math.abs(i-5),.12,wobble(i,.01),.8+.05*Math.sin(i/8*3)-(i>6?(i-6)*.03:0),-.36+i*.095,{bone:i<4?0:i<7?1:3,color:0x2a211b,surface:"plain",turn:[-22,0,wobble(i,6)]});
  both(s=>{ f.tube([[.7,.04,.03,s*.09,.5,3],[.8,.03,.02,s*.12,.48,3],[.86,.006,.006,s*.13,.47,3]],{sides:6,surface:"plain",dye:DYE.skin,color:0xb0a094});
    f.box(.014,.022,.028,s*.098,.615,.64,{bone:3,color:0x0e0b0a,surface:"plain"});
    f.box(.018,.07,.018,s*.066,.5,.82,{bone:3,color:0xe6dcc6,surface:"plain",turn:[14,0,-s*26]}); f.box(.014,.05,.014,s*.084,.545,.82,{bone:3,color:0xe6dcc6,surface:"plain",turn:[-8,0,-s*6]}); });
  both((s,side)=>{ const x=s*.13;
    for (const [z,root,top,low] of [[-.38,0,"thigh","shin"],[.36,1,"arm","fore"]]) {
      const T=Q[top+side], S=Q[low+side];
      f.tube([[.6,.06,.13,x,z,root,T,.6],[.46,.08,.12,x,z,T],[.33,.052,.065,x,z,T,S,.4],[.22,.036,.042,x,z,S],[.08,.03,.034,x,z+.005,S]],{sides:7,...fur});
      f.tube([[.085,.032,.038,x,z+.01,S],[0,.038,.048,x,z+.025,S]],{sides:6,surface:"plain",color:0x1d1815});
    } });
  f.box(.018,.2,.018,0,.56,-.58,{bone:12,color:0x2a211b,surface:"plain",turn:[8,0,0]}); f.box(.04,.06,.03,0,.45,-.59,{bone:12,color:0x1d1815,surface:"plain"});
  return f.geometry();
}
function buildRabbit() {
  const f=new Figure(1,.3), fur={surface:"cloth",dye:DYE.skin,color:0xffffff,under:[1.55,1.65,1.8]};
  f.tube([[-.19,.03,.035,0,.13,0],[-.15,.075,.085,0,.125,0],[-.06,.088,.1,0,.13,0],[.05,.07,.08,0,.135,1,0,.3],[.12,.05,.06,0,.155,1],[.16,.03,.035,0,.18,1]],{axis:"z",sides:9,...fur});
  f.tube([[.11,.03,.035,0,.215,3,2,.4],[.15,.05,.052,0,.23,3],[.2,.048,.046,0,.23,3],[.25,.03,.03,0,.215,3],[.265,.012,.012,0,.213,3]],{axis:"z",sides:9,...fur});
  both((s,side)=>{ f.tube([[.26,.014,.012,s*.025,.15,3],[.32,.022,.012,s*.035,.135,3],[.4,.018,.01,s*.045,.115,3],[.44,.005,.004,s*.047,.105,3]],{sides:6,surface:"plain",dye:DYE.skin,color:0xe0cdbb});
    f.box(.008,.018,.02,s*.046,.24,.195,{bone:3,color:0x120e0c,surface:"plain"});
    const T=Q["thigh"+side], S=Q["shin"+side], A=Q["arm"+side], F=Q["fore"+side];
    f.tube([[.17,.03,.06,s*.065,-.1,T],[.1,.035,.06,s*.07,-.09,T],[.05,.02,.035,s*.07,-.09,T,S,.5]],{sides:7,...fur,under:undefined});
    f.box(.032,.025,.13,s*.07,.015,-.06,{bone:S,dye:DYE.skin,color:0xd8ccbc,surface:"plain"});
    f.tube([[.12,.022,.026,s*.04,.11,A],[.05,.016,.018,s*.04,.12,A,F,.5],[.0,.018,.026,s*.04,.13,F]],{sides:6,...fur,under:undefined}); });
  f.tube([[.13,.02,.02,0,-.2,12],[.16,.034,.034,0,-.21,12],[.19,.02,.02,0,-.205,12]],{sides:7,surface:"plain",color:0xf0e9dc});
  return f.geometry();
}
Object.assign(FIGURES,{ deer:{build:buildDeer,room:24}, boar:{build:buildBoar,room:12}, rabbit:{build:buildRabbit,room:24} });
const COATS={ deer:hue(0x7d6045,0x72583f,0x8a6d50,0x66503c), boar:hue(0x4a3b30,0x54463a,0x3b3029), rabbit:hue(0x8f7a5e,0x7a6c5a,0xa89474,0x6b6259) };
const ANIMAL_SCALE={ deer:1.12, boar:1.25, rabbit:1.7 };

const four=Array.from({length:13},()=>new THREE.Quaternion());
const bow4=(bone,x=0,y=0,z=0)=>four[bone].setFromEuler(bendTurn.set(x,y,z,"YXZ"));
function animateAnimal(a,dt,time,down=0) {
  const pose=poseOf(a), plan=PLANS[a.kind], scale=ANIMAL_SCALE[a.kind]*(a.young?.68:1)*(1+((a.look%9)-4)*.012), n=a.look%100;
  follow(pose,a,dt,a.flee>0||a.angry>0?9:4);
  const speed=pose.speed, go=Math.min(1,speed/.8), run=clamp01((speed-2.5)/3.5), small=a.kind==="rabbit";
  // The beat of the legs: about one stride for each body and a half.
  pose.gait=(pose.gait||n)+dt*speed*(small?5.2:a.kind==="boar"?3.6:2.35-run*.75)/(scale/ANIMAL_SCALE[a.kind]);
  const t=pose.gait, wide=(.42+.3*run)*go;
  const leg=(top,low,at)=>{ bow4(Q[top],-wide*Math.sin(t+at)); bow4(Q[low],Math.max(0,Math.cos(t+at))*(.55+run*.7)*go); };
  // Walking: opposite legs. Running: the front pair, then the back pair.
  const gather=run>.5||small;
  leg("thighL","shinL",0); leg("thighR","shinR",gather?.35:3.14);
  leg("armL","foreL",gather?2.6:4.71); leg("armR","foreR",gather?2.95:1.57);
  const bounce=Math.sin(t+.6), arch=run*.16*bounce;
  bow4(Q.hips,small?-.12*go*bounce:-arch*.5,0,-pose.turn*.4);
  bow4(Q.chest,arch,0,0);
  // Heads go down to graze, and up to look when something is near.
  const near=Math.hypot(game.hero.x-a.x,game.hero.z-a.z)<SETTINGS.animals[a.kind].sight*1.8+3, grazing=!near && speed<.3 && !a.flee && Math.sin(time*.35+n)>-.45;
  pose.graze=(pose.graze||0)+((grazing?1:0)-(pose.graze||0))*Math.min(1,dt*2.4);
  const g=pose.graze, nibble=Math.sin(time*5+n)*.05*g;
  if (a.kind==="deer") { bow4(Q.neck,g*1.75+run*.35+.05*Math.sin(t*2)*go,near?.25*Math.sin(time*.7+n):0); bow4(Q.head,-g*.75-run*.2+nibble); }
  else if (a.kind==="boar") { bow4(Q.neck); bow4(Q.head,.12+g*.4+nibble+(a.angry>0?.3:0),.2*Math.sin(time*.8+n)*(1-go)); }
  else { bow4(Q.neck); bow4(Q.head,g*.35+nibble,near?.4*Math.sin(time*.9+n):0); }
  bow4(Q.tail,(a.flee>0?-1.2:-.1)+.1*Math.sin(time*3+n),.3*Math.sin(time*2.3+n));
  const lift=small?Math.max(0,bounce)*.16*go:run*.09*Math.max(0,bounce);
  placeBones(four,null,hipMove.set(0,lift,0),JOINTS_OF[a.kind]);
  const root=rootAt(a,pose.yaw,scale,down*plan.legs*scale*.9,0,down*1.45*(a.look%2?1:-1));
  const stag=a.kind==="deer" && !a.young && a.look%3===0;
  drawFigure(a.kind,root,{dyes:[COATS[a.kind][a.look%COATS[a.kind].length]],parts:stag?2:0,flash:(a.flinch||0)*2.4,fade:clamp01((pose.gone||0))});
}
const resting=[];                        // hunted: it lies down and becomes a bundle
function layDown(a) { resting.push({a:{...a,flee:0,angry:0,pace:0},t:0}); poses.set(resting[resting.length-1].a,{...poseOf(a),speed:0}); }
function animateResting(dt,time) {
  for (let i=resting.length-1;i>=0;i--) {
    const r=resting[i];
    r.t+=dt;
    if (r.t>1.5) { resting.splice(i,1); continue; }
    poseOf(r.a).gone=(r.t-.8)/.7;
    animateAnimal(r.a,dt,time,smoother(Math.min(1,r.t/.4)));
  }
}

// ---------- Crows: only for the eye and the ear ----------

const crows=[];
let crowWait=2;
function updateCrows(dt,time) {
  const hero=game.hero;
  if (isUnder(hero.x)) { crows.length=0; return; }
  crowWait-=dt;
  if (crowWait<=0 && crows.length<7 && night<.4) {
    crowWait=5+Math.random()*8;
    const way=Math.random()*6.283, far=11+Math.random()*9, x=hero.x+Math.sin(way)*far, z=hero.z+Math.cos(way)*far, count=1+Math.floor(Math.random()*3);
    if (!walkBlocked(x,z,1) && !homeInterior(x,z)) for (let i=0;i<count;i++) crows.push({x:x+i*.8-1,z:z+Math.random()*1.6,y:9+i,yaw:Math.random()*6,fly:-1,n:Math.random()*9});
  }
  for (let i=crows.length-1;i>=0;i--) {
    const c=crows[i], far=Math.hypot(c.x-hero.x,c.z-hero.z), scared=far<5.5 || (game.zombies.length && game.zombies.some(z=>Math.abs(z.x-c.x)<4 && Math.abs(z.z-c.z)<4)) || night>.5;
    if (far>34) { crows.splice(i,1); continue; }
    if (c.fly<0) { c.y=Math.max(0,c.y-dt*4.5); if (!c.y) c.fly=0; }                      // coming down
    if (!c.fly && scared) { c.fly=.01; c.yaw=Math.atan2(c.x-hero.x,c.z-hero.z)+(Math.random()-.5); playSound("caw",c.x,c.z); }
    if (c.fly>0) { c.fly+=dt; c.y+=dt*Math.min(5,c.fly*7); }
    const air=c.y>.05, speed=air?(c.fly>0?6:2.5):0, hop=!air && Math.sin(time*.8+c.n)>.86;
    if (!air && Math.sin(time*.8+c.n)>.995) c.yaw+=dt*20*(c.n>4?1:-1);
    c.x+=Math.sin(c.yaw)*(speed+(hop?.8:0))*dt; c.z+=Math.cos(c.yaw)*(speed+(hop?.8:0))*dt;
    if (c.y>16) { crows.splice(i,1); continue; }
    const level=elevation(c.x,c.z)+c.y+(hop?Math.abs(Math.sin(time*12))*.08:0), peck=!air && !hop && Math.sin(time*2.2+c.n)>.4?.75*Math.abs(Math.sin(time*7)):0;
    instance("crow",c.x,level,c.z,c.yaw,1.15,peck);
    const flap=air?Math.sin(time*(c.fly>0?22:13)+c.n)*.85:-1.25;
    for (const s of sides) instance("crowWing",c.x+Math.cos(c.yaw)*s*.05,level+.24,c.z-Math.sin(c.yaw)*s*.05,c.yaw+(s<0?Math.PI:0),1.15,0,s*flap*(s<0?-1:1));
  }
}
