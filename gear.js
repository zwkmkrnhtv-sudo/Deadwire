// Food, small finds, the campfire and the crows.

// ---------- Food and finds ----------

const mushroomAt=(x,z,tall,c=0x6b4a31)=>[["tube",0xb9ad92,[tall*.26,tall,tall*.26],[x,tall/2,z],[0,0,wobble(x*9,8)],"plain"],part(lathe([[-.07,.5],[0,.54],[.16,.43],[.27,.23],[.31,.02]],{n:11,paint:p=>blend(shade(c,1.5),shade(c,.62),step01(.05,.28,p.y)*(.8+.4*noisy(p.x*9+x*7,p.y*9,p.z*9,2)))}),0xffffff,"plain",[x,tall*.86,z],[wobble(z*7,14),0,wobble(x*5,12)],[tall,tall,tall]),["tube",0xa89a78,[tall*.98,tall*.05,tall*.98],[x,tall*.86,z],[wobble(z*7,14),0,wobble(x*5,12)],"plain"]];
Object.assign(MODELS,{
  // The berries sit on the outside of the bush, so you see them from above.
  redBerries:repeat(34,i=>{ const a=i*2.4, up=.28+.66*((i*7)%34)/34, r=.74*Math.sqrt(Math.max(.1,1-(up-.35)**2*1.5)); const s=.075+wobble(i,.012); return [["bead",i%5?0x8e2420:0xa8552e,[s,s,s],[Math.sin(a)*r,up,Math.cos(a)*r],[0,0,0],"plain"],["bead",0x7d1f1c,[s*.8,s*.8,s*.8],[Math.sin(a+.12)*r,up-.05,Math.cos(a+.12)*r],[0,0,0],"plain"]]; }).flat(),
  mushrooms:[...mushroomAt(0,0,.3),...mushroomAt(.26,.12,.2,0x7a5638),...mushroomAt(-.22,.2,.24,0x5c402b),...mushroomAt(.08,-.28,.16,0x7a5638),...mushroomAt(-.2,-.18,.14),...mushroomAt(.33,-.2,.13,0x5c402b),...mushroomAt(.1,.33,.12),...mushroomAt(-.42,-.02,.11,0x7a5638),...mushroomAt(.47,.06,.1)],
  stones:[["rockS",0x8a887f,[.62,.4,.5],[0,.14,0],[0,20,0],"stone"],["rockS",0x7b7a72,[.4,.3,.36],[.42,.1,.2],[0,80,0],"stone"],["rockS",0x949187,[.34,.26,.32],[-.36,.09,.28],[0,140,0],"stone"],["rockS",0x7f7d74,[.28,.2,.26],[.1,.07,-.4],[0,200,0],"stone"],["rockS",0x8a887f,[.2,.15,.2],[-.32,.05,-.24],[0,250,0],"stone"]],
  stew:[["tube",0x3a3f40,[1.9,.95,1.9],[0,.5,0],[0,0,0],"metal"],["tube",0x4c5355,[2.02,.12,2.02],[0,.98,0],[0,0,0],"metal"],["tube",0x7a4422,[1.76,.08,1.76],[0,1.01,0],[0,0,0],"plain"],["ball",0x5a2f1c,[.5,.3,.42],[-.35,1.07,.25],[0,20,0],"plain"],["ball",0xb3261e,[.3,.24,.3],[.4,1.08,.3],[0,0,0],"plain"],["ball",0xd9cdb2,[.4,.22,.4],[.1,1.08,-.4],[0,0,0],"plain"],["ball",0x5f7a3a,[.26,.14,.2],[.45,1.08,-.15],[0,0,0],"plain"],timber(0x8a6b48,.12,1.3,.1,-.75,1.4,-.35,0,0,24)],
  circuit:[plainBox(0x2f5a3a,1.8,.1,1.4,0,.8,0,58),...repeat(4,i=>steel(0x1d2224,.34,.12,.34,(i%2)*.7-.35,.86+(i>1?-.22:.22),.06+(i>1?.36:-.0),58)),...repeat(7,i=>steel(0xc9a03c,.1,.05,.18,i*.22-.66,.34,.84,58)),plainBox(0xd9782c,.2,.16,.2,.62,1.24,-.24,58),plainBox(0xb9beb8,.24,.14,.14,-.62,1.28,-.28,58)],
  // What a hunt leaves: a bundle in a hide, tied with cord.
  bundle:[["ball",0x7d5a3a,[.72,.42,.5],[0,.19,0],[0,10,0],"cloth"],["ball",0x8c6844,[.4,.3,.52],[.16,.24,0],[0,-10,0],"cloth"],canvas(0xc9b27c,.05,.45,.54,-.12,.2,0,0,6,4),canvas(0xc9b27c,.76,.05,.05,0,.41,0),["ball",0xc9b27c,[.12,.08,.12],[-.1,.43,0],[0,0,0],"cloth"]],
  campfire:[...repeat(9,i=>["rockS",[0x77746a,0x66645c,0x8a887f][i%3],[.42,.36,.36],[Math.sin(i*.698)*.72,.1,Math.cos(i*.698)*.72],[0,i*40,0],"stone"]),["tube",0x1d1a18,[1.2,.06,1.2],[0,.05,0],[0,0,0],"plain"],
    ...repeat(5,i=>timber(i%2?0x4a3527:0x33261d,.13,.95,.13,Math.sin(i*1.256)*.2,.34,Math.cos(i*1.256)*.2,-34*Math.cos(i*1.256),0,34*Math.sin(i*1.256))),
    ...sides.map(s=>timber(0x6b5641,.09,1.35,.09,s*.82,.68,0,0,0,s*5)),...sides.map(s=>timber(0x6b5641,.07,.26,.07,s*.8,1.36,0,0,0,-s*30)),timber(0x7d6146,1.9,.07,.07,0,1.33,0),steel(0x2f3435,.03,.5,.03,.2,1.08,0),["tube",0x3a3f40,[.42,.3,.42],[.2,.72,0],[0,0,0],"metal"],["tube",0x4c5355,[.46,.05,.46],[.2,.87,0],[0,0,0],"metal"]],
  crow:[["ball",0x1c1e22,[.17,.17,.36],[0,.17,0],[-14,0,0],"plain"],["ball",0x202329,[.13,.13,.15],[0,.28,.17],[0,0,0],"plain"],["cone",0x3a3a38,[.04,.12,.04],[0,.27,.28],[94,0,0],"plain"],plainBox(0x17191d,.1,.02,.2,0,.14,-.24,-12),...sides.map(s=>pipe(0x3a3a38,.014,.12,s*.035,.05,.02))],
  crowWing:[plainBox(0x1a1c20,.26,.014,.17,.15,0,0),plainBox(0x15171b,.2,.012,.13,.35,0,-.02,0,14)],
});
PIECE_MODELS.berries=["berry"];
MODELS.homeTable=[                       // a side table by the window, where the axe lies
  timber(0x7d6b57,.95,.07,1.5,-2.2,1.02,.55),...sides.flatMap(a=>sides.map(b=>timber(beam,.09,.76,.09,-2.2+a*.38,.62,.55+b*.64))),timber(beam,.8,.07,1.3,-2.2,.55,.55),
  ["tube",0x59605f,[.16,.2,.16],[-2.45,1.15,1.05],[0,0,0],"metal"],canvas(0x7a4438,.4,.06,.3,-2.3,1.08,-.02,0,14),canvas(0xbdb298,.3,.05,.24,-2.28,1.12,-.02,0,8)];
