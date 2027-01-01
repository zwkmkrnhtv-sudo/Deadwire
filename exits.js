// The way out, seen from inside. The walls that face the camera are cut away, and their doors would go with them,
// so each front door keeps its frame, a mat on the floor and, in shops and halls, a green sign over it.
// Only doors that you can really see get this: sight.js decides, and what stands behind a wall stays hidden.

const EXIT_DOTS={ E:"75657", X:"55255", I:"72227", T:"72222" };
// Small letters, both sides of the sign.
const exitLetters=y=>[..."EXIT"].flatMap((letter,n)=>[...EXIT_DOTS[letter]].flatMap((row,j)=>[0,1,2].filter(i=>Number(row)&(4>>i)).map(i=>["box",0xe8f5dc,[.034,.034,.1],[(n-1.5)*.15+(i-1)*.038,y+(2-j)*.038,0],[0,0,0],"glow"])));
const exitSign=y=>[steel(0x2f7a50,.74,.28,.075,0,y,0),steel(0x2f3634,.8,.05,.09,0,y+.16,0),...sides.map(s=>steel(0x2f3634,.04,.14,.04,s*.28,y-.18,0)),...exitLetters(y)];
const exitFrame=(c,w,h,sign)=>[...sides.map(s=>timber(c,.13,h+.04,.2,s*(w/2+.07),h/2,0)),timber(c,w+.34,.13,.24,0,h+.07,0),timber(0x8d8266,w+.1,.035,.3,0,.02,0),...(sign?exitSign(h+.42):[])];
Object.assign(MODELS,{
  exitMat:[canvas(0x4a3d2b,1.0,.03,.62,0,.02,-.62,0,2),canvas(0x86714c,.84,.035,.46,0,.022,-.62,0,2)],
  exitMark:[["cone",0xe6c27a,[.38,.3,.1],[0,0,0],[180,0,0],"plain"]],
});
function exitModel(look,gate) {
  const sign=!!(look.sign||look.shop||look.dish), name="exitFrame"+(look.trim||TRIM)+(gate?"gate":"")+(sign?"sign":"");
  MODELS[name]||=exitFrame(look.trim||TRIM,gate?1.9:DOOR_WIDE+.04,gate?2.36:DOOR_TALL+.02,sign);
  return name;
}
// x, z: the middle of the door. side: the way it faces. near: its wall is cut away for the camera.
function drawExit(look,x,y,z,side,gate,near,open) {
  const yaw=LEAF_YAW[side];
  if (near) instance(exitModel(look,gate),x,y,z,yaw);
  if (!gate) instance("exitMat",x,y,z,yaw);
  // A few steps away from a closed one, a small arrow hangs over it. It is the one that shows hidden doors from outside.
  const far=Math.hypot(x-flatX(game.hero.x),z-game.hero.z);
  if (near && !open && far>2.4) instance("exitMark",x,y+(gate?2.36:DOOR_TALL)+(look.sign||look.shop||look.dish?.95:.5)+Math.sin(performance.now()/500)*.06,z,lens.yaw);
}
const exitShows=(house,d,seen)=>{ const [a,b]=SIDE_WAY[d.side]; return seen.has(cellOf((d.x-a)/2,(d.z-b)/2)); };
function drawExits(house,base,seen) {
  const {plan,ox,oz}=house, look=HOUSE_LOOKS[plan.plan.look]||{};
  for (const d of plan.doors) if (d.outer && d.level===0 && d.type!=="way" && exitShows(house,d,seen))
    drawExit(look,ox+d.x,base,oz+d.z,d.side,d.type==="gate",towardEye(...SIDE_WAY[d.side])>.35,doorOpenAt(house,d.n));
}
// The line at the top says where the way out is, when you stand in a room that doesn't have one.
function exitText() {
  const hero=game.hero, {x,z}=hero, under=bunkerNow();
  let at=null;
  if (under) { const [ex,ez]=under.spots.E[0]; if (Math.hypot(ex-x,ez-z)>12) at=[ex,ez]; }
  else {
    const house=siteInside(x,z);
    if (!house || house.home || levelOf(x)) return "";
    const seen=seenIn(house), doors=house.plan.doors.filter(d=>d.outer && !d.level && d.type!=="way");
    if (!doors.length || doors.some(d=>exitShows(house,d,seen))) return "";
    at=doors.map(d=>[house.ox+d.x,house.oz+d.z]).sort((a,b)=>Math.hypot(a[0]-x,a[1]-z)-Math.hypot(b[0]-x,b[1]-z))[0];
  }
  return at?`Way out ${arrowTo(...at)} ${Math.round(Math.hypot(at[0]-x,at[1]-z))} m`:"";
}
