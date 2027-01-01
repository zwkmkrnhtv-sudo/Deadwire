// The settlements beyond Millbrook: streets, rows of buildings, gardens, farms and lonely cabins.
// A town is written down as streets and rows; where exactly every house, lamp and car stands follows from that,
// always the same way. What a building looks like is in blueprints.js and townlook.js.

// ---------- More plans ----------

Object.assign(FURNITURE,{ schoolDesks:[.95,.7], blackboard:[.95,.1], teacherDesk:[.7,.35], conveyor:[.45,1.9], pressBig:[.75,.6], rowboat:[.75,1.9], boatRack:[.95,.45], reception:[1.2,.35], mapTable:[.7,.5] });
Object.assign(BLUEPRINTS,{
  bungalow:{ look:"bungalow", floors:[
    { rooms:["BBTKK","BBHKK","CCHLL","CCHLL"], doors:["2,3,S main","2,1,W","2,2,W","2,1,E","2,2,E way","2,1,N"], tiles:"TK",
      loot:[["wardrobe",0,0,"W"],["wardrobe",0,3,"S"],["cupboard",4,0,"E"],["cupboard",3,0,"N"],["desk",4,3,"E"],["medbox",2,0,"N"]],
      stuff:[["bed",1,0,"N"],["bed",0,2,"W"],["stove",4,1,"E"],["sofa",3,3,"S"],["rug",3.5,2.5,"n"]] } ] },
  townhouse:{ look:"townhouse", floors:[
    { rooms:["KKK","KKH","LLH","LLH","LLH"], stairs:"2,3,N", doors:["2,4,S main","2,4,W","1,2,N","2,1,W"], tiles:"K",
      loot:[["cupboard",0,0,"N"],["cupboard",2,0,"E"],["desk",0,3,"W"]], stuff:[["stove",1,0,"N"],["sofa",0,4,"S"],["rug",.6,3.2,"n"]] },
    { rooms:["AAH","BBH","BBH","BBH","TTT"], doors:["2,0,W","2,1,W","1,3,S"], tiles:"T",
      loot:[["wardrobe",0,0,"W"],["wardrobe",0,1,"W"],["medbox",2,4,"E"]], stuff:[["bed",0,3,"W"],["bath",0,4,"S"]] } ] },
  school:{ look:"school", floors:[
    { rooms:["AAABBBCCCO","AAABBBCCCO","HHHHHHHHHH","DDDDHHKKTT","DDDDHHKKTT"],
      doors:["4,4,S main","5,4,S main","0,2,W main","1,2,N","4,2,N","7,2,N","9,2,N","3,3,E way","6,3,W","8,3,N"], tiles:"HKTD",
      loot:[["cupboard",0,0,"W"],["cupboard",5,1,"E"],["desk",9,0,"N"],["cupboard",7,4,"S"],["cupboard",6,4,"S"],["medbox",9,4,"E"],["footlocker",2,2,"S"],["crate",0,4,"W"]],
      stuff:[["blackboard",1,0,"N"],["schoolDesks",1.4,1,"n"],["blackboard",4,0,"N"],["schoolDesks",4.1,1,"n"],["blackboard",7,0,"N"],["schoolDesks",7.1,1,"n"],["tableSet",1.3,3.5,"n"],["tableSet",2.6,3.6,"n"],["stove",7,3,"N"],["toilet",9,3,"N"],["sink",8,4,"S"],["cabinet",9,1,"E"]] } ] },
  motel:{ look:"motel", floors:[
    { rooms:["EEFFGGIIOOO","AABBCCDDOOO","AABBCCDDOOO"], tiles:"EFGI",
      doors:["9,2,S main","0,2,S main","2,2,S main","4,2,S main","6,2,S main","0,1,N","2,1,N","4,1,N","6,1,N"],
      loot:[["wardrobe",1,2,"E"],["medbox",1,0,"E"],["wardrobe",5,2,"E"],["medbox",5,0,"E"],["desk",10,0,"N"],["safe",8,0,"W"],["footlocker",7,2,"E"],["cupboard",10,1,"E"]],
      stuff:[["bed",1,1,"E"],["bed",3,1,"E"],["bed",5,1,"E"],["bed",7,1,"E"],["bath",0,0,"N"],["toilet",3,0,"E"],["bath",4,0,"N"],["bath",6,0,"N"],["reception",9,1,"n"],["sofa",3,2,"E"],["plant",8,2,"S"]] } ] },
  factory:{ look:"factory", floors:[
    { rooms:["OOOOWWWWWW","OOOOWWWWWW","WWWWWWWWWW","WWWWWWWWWW","WWWWWWWWWW","WWWWWWWWWW","WWWWWWWWWW"], stairs:"2,0,W",
      doors:["4,6,S gate","5,6,S gate","0,2,N","9,3,E main"],
      loot:[["cache",9,0,"N"],["cache",0,6,"W"],["crate",0,3,"W"],["crate",9,6,"E"],["desk",0,1,"W"],["footlocker",7,0,"N"],["crate",9,1,"E"]],
      stuff:[["pressBig",5,0,"N"],["conveyor",6.4,2.5,"n"],["conveyor",2.6,4.4,"n"],["rack",7.6,5.2,"n"],["cabinet",3,1,"E"],["barrel",9,5,"E"],["crates",2,6,"S"],["pressBig",8,0,"N"],["shelves",2,1,"S"]] },
    { rooms:["AAAA      ","AAAA      "], doors:[], loot:[["safe",3,0,"E"],["desk",3,1,"S"],["footlocker",0,1,"W"]], stuff:[["cabinet",2,1,"S"],["plant",1,1,"S"]] } ] },
  sciencehall:{ look:"sciencehall", floors:[
    { rooms:["LLLSSMMM","LLLSSMMM","HHHHHHHH","CCCRRRDD","CCCRRRDD"], stairs:"5,2,W", tiles:"LSMHCRD",
      doors:["4,4,S main","3,3,N way","6,3,N","5,3,E","6,2,N","1,2,N","3,1,S","0,3,N"],
      loot:[["cache",3,0,"W"],["desk",0,0,"N"],["medbox",7,0,"E"],["footlocker",7,4,"E"],["desk",0,4,"W"],["crate",4,0,"N"]],
      stuff:[["labTable",1.3,1,"n"],["servers",2,0,"N"],["labTable",6,.9,"n"],["sink",5,0,"N"],["hospitalBed",1,4,"S"],["reception",4,3.2,"n"],["chairs",3,4,"W"],["lockers",6,4,"S"]] },
    { rooms:["OOOAABBB","OOOAABBB","HHHHHHHH","PPPPQQQQ","PPPPQQQQ"], tiles:"HAB",
      doors:["1,2,N","3,2,N","4,1,E","2,3,N","3,3,E","6,2,N"],
      loot:[["safe",0,0,"W"],["desk",2,0,"N"],["cache",7,0,"E"],["desk",7,4,"E"],["cupboard",0,4,"W"],["medbox",4,0,"N"]],
      stuff:[["bookcase",1,0,"N"],["labTable",6,.9,"n"],["servers",5,0,"N"],["tableSet",1.6,3.7,"n"],["bookcase",3,4,"S"],["servers",5,4,"S"],["servers",6,4,"S"],["cabinet",4,3,"N"]] } ] },
  ranger:{ look:"ranger", floors:[
    { rooms:["LLLLL","LLLLL","KKHHH","KKHHH"], stairs:"3,2,W", doors:["3,3,S main","4,2,N way","2,3,W"], tiles:"K",
      loot:[["cache",0,0,"N"],["cupboard",0,2,"W"],["footlocker",0,1,"W"],["cupboard",1,2,"N"]],
      stuff:[["fireplaceOld",2,0,"N"],["sofa",4,0,"E"],["mapTable",1.6,1,"n"],["stove",0,3,"S"],["toolRack",3,0,"N"]] },
    { rooms:["RRRBB","RRRBB","HHHHB","AAAAB"], doors:["1,2,N","1,3,N","2,1,E"],
      loot:[["desk",0,0,"N"],["footlocker",4,3,"S"],["wardrobe",0,3,"W"],["safe",3,0,"N"]], stuff:[["radios",1,0,"N"],["bunk",4,0,"N"],["bed",3,3,"E"],["bookcase",0,1,"W"]] } ] },
  boathouse:{ look:"boathouse", floors:[
    { rooms:["WWWW","WWWW","WWWW","OOWW"], doors:["2,3,S main","1,3,E","1,0,N gate"],
      loot:[["cache",3,0,"E"],["crate",0,2,"W"],["footlocker",0,3,"W"],["cupboard",3,2,"E"]], stuff:[["rowboat",1.5,1.3,"n"],["boatRack",0,1,"W"],["shelves",3,1,"E"],["barrel",3,3,"E"]] } ] },
  bunkhouse:{ look:"bunkhouse", floors:[
    { rooms:["BBBBBTT","BBBBBTT","BBBBBLL"], doors:["2,2,S main","5,2,W","5,2,N"], tiles:"T",
      loot:[["footlocker",0,2,"W"],["footlocker",4,0,"N"],["wardrobe",3,0,"N"],["medbox",6,0,"E"],["cupboard",6,2,"E"]],
      stuff:[["bunk",0,0,"W"],["bunk",0,1,"W"],["bunk",2,0,"N"],["bunk",1,0,"N"],["tableSet",3.4,1.5,"n"],["bath",5,0,"N"],["toilet",6,1,"E"]] } ] },
});

// The same plan with other walls, another sign or other people. What counts in the rules is what it was made from.
const MADE_FROM={}, baseKind=kind=>{ const k=kind.replace("North","").split("@")[0]; return MADE_FROM[k]||k; };
const variant=(name,kind)=>{ BLUEPRINTS[name]=likeIt(kind,name); MADE_FROM[name]=kind; };
for (const [kind,names] of Object.entries({ familyhouse:["ochrehouse","redhouse"], bungalow:["bungalowB","bungalowC"], townhouse:["townhouseB","townhouseC"], store:["toolshop","pharmacy","bookshop","fishshop"], diner:["cafe"],
  apartments:["lakeview"], garage:["fuelstop"], workshop:["repairs"], warehouse:["stores"], factory:["foundry"], church:["chapel"], cabin:["logcabin"], barnhall:["greybarn"], farmstead:["lindholm"] })) for (const name of names) variant(name,kind==="farmstead"?"familyhouse":kind);
const northOf=kind=>{ const name=kind+"North"; if (!BLUEPRINTS[name]) { BLUEPRINTS[name]=facingNorth(BLUEPRINTS[kind]); if (MADE_FROM[kind]) MADE_FROM[name]=MADE_FROM[kind]; } return name; };
const IS_HOME=new Set(["familyhouse","oldhouse","hillhouse","farmstead","bungalow","townhouse","cabin"]);

// ---------- The builder ----------

// The same throw for the same spot, every time: 0 to 1.
const townLuck=(a,b=0,c=0)=>{ let h=Math.imul(a*13|0,374761393)+Math.imul(b*13|0,668265263)+Math.imul(c+7,1442695041); h=Math.imul(h^(h>>>13),1274126177); return ((h^(h>>>16))>>>0)/4294967296; };
class Settlement {
  // keys: the places it is made of, in PLACES. Big towns have several, so not everyone wakes at once.
  constructor(...keys) { this.keys=keys; this.used=[]; this.streets=[]; this.doors=[]; for (const k of keys) Object.assign(PLACES[k],{nodes:[],blocks:[],props:[],streets:PLACES[k].streets||[]}); }
  placeOf(x,z) { return PLACES[this.keys.find(k=>outside(PLACES[k],x,z)<=0)||this.keys.reduce((a,b)=>outside(PLACES[a],x,z)<outside(PLACES[b],x,z)?a:b)]; }
  free(x,z,w,d,more=.3) { return !this.used.some(([a,b,p,q])=>Math.abs(a-x)<p+w+more && Math.abs(b-z)<q+d+more); }
  // One thing: model, where, turn, and how far it blocks (half sizes). With soft it stays away when there is no room.
  put(kind,x,z,turn=0,w=0,d=0,lift=0) { const p=this.placeOf(x,z); p.props.push(lift?[kind,x,z,turn,lift]:[kind,x,z,turn]); if (w) { p.blocks.push([x,z,w,d]); this.used.push([x,z,w,d]); } return this; }
  soft(kind,x,z,turn=0,w=0,d=0) { if (this.free(x,z,w||.3,d||.3) && !this.doors.some(([a,b])=>Math.abs(a-x)<(w||.2)+1.3 && Math.abs(b-z)<(d||.2)+2)) this.put(kind,x,z,turn,w,d); return this; }
  // Something to search or pick. It stands on the middle of a square.
  node(kind,x,z) { const cx=2*Math.round(x/2), cz=2*Math.round(z/2); if (this.free(cx,cz,1.1,1.1) && !this.doors.some(([a,b])=>Math.abs(a-cx)<1.8 && Math.abs(b-cz)<2.6)) { this.placeOf(cx,cz).nodes.push([kind,cx,cz]); this.used.push([cx,cz,.9,.9]); } return this; }
  house(name,kind,x,z) {
    const plan=BLUEPRINTS[kind], w=plan.floors[0].rooms[0].length, d=Math.max(...plan.floors.map(f=>f.rooms.length)), ox=2*Math.round((x-w+1)/2), oz=2*Math.round((z-d+1)/2), p=this.placeOf(x,z);
    PLACE_SITES.push([name,kind,x,z,0,Object.keys(PLACES).find(k=>PLACES[k]===p)]);
    const at={name,kind,x:ox+w-1,z:oz+d-1,w,d}; this.used.push([at.x,at.z,w+.2,d+.2]);
    plan.floors[plan.low?-plan.low:0].doors.forEach(text=>{ const m=/^(\d+),(\d+),(\w) (main|gate)/.exec(text); if (m) { const [a,b]={N:[0,-1],S:[0,1],E:[1,0],W:[-1,0]}[m[3]]; this.doors.push([ox+m[1]*2+a*2,oz+m[2]*2+b*2]); } });
    return at;
  }
  // A street of eight-metre pieces from one end to the other, along x or along z.
  street(name,x0,z0,x1,z1) { this.streets.push({name,x0,z0,x1,z1,flat:z0===z1}); return this; }
  pave() {
    const s=this.streets, cross=[];
    for (const a of s) if (a.flat) for (const b of s) if (!b.flat && b.x0>=Math.min(a.x0,a.x1)-6 && b.x0<=Math.max(a.x0,a.x1)+6 && a.z0>=Math.min(b.z0,b.z1)-6 && a.z0<=Math.max(b.z0,b.z1)+6) { cross.push([b.x0,a.z0]); this.put("junction",b.x0,a.z0); }
    let n=0;
    for (const t of s) {
      const at=v=>t.flat?[v,t.z0]:[t.x0,v], from=t.flat?Math.min(t.x0,t.x1):Math.min(t.z0,t.z1), to=t.flat?Math.max(t.x0,t.x1):Math.max(t.z0,t.z1);
      const stops=cross.filter(([x,z])=>t.flat?z===t.z0:x===t.x0).map(([x,z])=>t.flat?x:z).sort((a,b)=>a-b), ends=[];
      let v=from; for (const c of stops) { if (c-5.9>v) ends.push([v,c-5.9]); v=c+5.9; } if (to>v) ends.push([v,to]);
      for (const [a,b] of ends) { const many=Math.ceil((b-a-.3)/8), step=many>1?(b-a-8)/(many-1):0; for (let i=0;i<many;i++) { const [x,z]=at(many>1?a+4+i*step:(a+b)/2); this.put(["street","streetB","streetC"][n++%3],x,z,t.flat?0:1.571,0,0,.001+.003*(i%2)); } }
      const mid=at((from+to)/2), half=(to-from)/2, rect=t.flat?[mid[0],mid[1],half,5.3]:[mid[0],mid[1],5.3,half];
      for (const k of this.keys) PLACES[k].streets.push(rect);
      this.used.push(t.flat?[mid[0],mid[1],half,4.6]:[mid[0],mid[1],4.6,half]);
      t.from=from; t.to=to; t.stops=stops; t.at=at;
    }
    return this;
  }
  // Buildings side by side along a street that runs left-right. A name in front of a colon is the building's own; homes get a number.
  row(street,side,x,list,back=0) {
    const s=this.streets.find(t=>t.name===street && t.flat), out=[]; let n=s["next"+side]||(side==="N"?2:1);
    for (const entry of list) {
      if (typeof entry==="number") { x+=entry; continue; }
      const [kind,own]=entry.split(":").reverse(), plan=BLUEPRINTS[kind], w=plan.floors[0].rooms[0].length, d=Math.max(...plan.floors.map(f=>f.rooms.length)), home=IS_HOME.has(baseKind(kind)) && baseKind(kind)!=="townhouse", front=(home?10.5:baseKind(kind)==="townhouse"?8:8.4)+back;
      const at=this.house(own||n+" "+street,side==="N"?kind:northOf(kind),x+w,side==="N"?s.z0-front-d:s.z0+front+d);
      out.push(at); if (home) this.garden(at,side==="N"?1:-1,s.z0); else this.forecourt(at,side==="N"?1:-1,baseKind(kind));
      x=at.x+w+(home?7:baseKind(kind)==="townhouse"?4.2:6); n+=2; s["next"+side]=n;
    }
    return out;
  }
  // toward: 1 when the street is south of it.
  garden({x,z,w,d,kind},toward,street) {
    const L=k=>townLuck(x,z,k), front=z+toward*d, door=this.doors.at(-1)[0], edge=street-toward*6.4;
    LAWNS.push([x,z,w+2.6,d+5]);
    for (const k of [0,1,2]) { const pz=front+toward*(1+k*1.5); if ((edge-pz)*toward>0) this.soft("pathStone",door,pz); }
    for (let i=-w-2;i<=w+1;i+=2) if (Math.abs(x+i+1-door)>1.6) { const down=L(i+40)>.82; if (L(3)>.25) this.soft(down?"picketDown":"picket",x+i+1,edge,0,down?0:1,down?0:.08); }
    this.soft("mailbox",door+1.8,edge+toward*.5,toward>0?0:3.14);
    const things=[["gardenBed",0,0],["swing",1.5,.5],["clothesline",0,0],["grill",.4,.4],["picnic",1.1,.8],["shedOld",1.4,1.1],["woodpile",1.2,.5],["bikeDown",0,0],["fruitTree",.35,.35],["bike",0,0]], yard=z-toward*(d+3.2);
    for (let i=0;i<3;i++) { const [kind,a,b]=things[Math.floor(L(i+10)*things.length)]; this.soft(kind,x+(i-1)*(w*.8)+L(i+20)*1.4,yard-toward*L(i+30)*1.6,(L(i+50)-.5)*.5,a,b); }
    this.soft("streetTree",x-w-1.4,front+toward*3.2,L(6)*6,.3,.3);
    if (L(7)>.45) this.soft(["carB","carC","car","van"][Math.floor(L(8)*4)],x+w+3.6,z+toward*(d-1),L(9)*.2-.1,1.15,2.5);
    if (L(12)>.5) this.node(["herbs","berries","debris","crate"][Math.floor(L(13)*4)],x-w-2,yard-toward*1.5);
  }
  forecourt({x,z,w,d},toward,base) {
    const L=k=>townLuck(x,z,k), front=z+toward*d, back=z-toward*(d+1.6);
    this.soft("dumpster",x+w-2,back,toward>0?0:3.14,1.1,.7); if (L(1)>.4) this.soft("binBags",x+w-4.4,back,L(2)*6);
    if (L(3)>.5) this.soft("pallets",x-w+1.5,back,L(4),.7,.6);
    this.soft("planter",x-w+1.2,front+toward*1.1,0,.9,.35); if (L(5)>.5) this.soft(["newsBox","mailBin","bench2"][Math.floor(L(6)*3)],x+w-1.2,front+toward*1,toward>0?0:3.14);
    if (L(7)>.4) this.node(["crate","salvage","debris"][Math.floor(L(8)*3)],x-w+4,back-toward*1);
  }
  // Lamps, trees, cars and litter along every street. cars: how many for each hundred metres.
  dress(cars=4) {
    for (const t of this.streets) {
      const away=v=>t.stops.every(c=>Math.abs(c-v)>9), turn=s=>t.flat?(s<0?0:3.142):(s<0?1.571:-1.571), spot=(v,o)=>t.flat?[v,t.z0+o]:[t.x0+o,v];
      for (let v=t.from+6,i=0;v<t.to-4;v+=13,i++) if (away(v)) { const s=i%2?1:-1; this.soft("streetLamp",...spot(v,s*5.2),turn(s)); this.soft("streetTree",...spot(v+6.5,-s*5.6),i*1.7,.3,.3); this.soft(i%3?"kerbWeed":"kerbGrass",...spot(v+3,s*3.7),i); if (i%2) this.soft("streetPapers",...spot(v+5,s*1.5),i); }
      const many=Math.round((t.to-t.from)/100*cars);
      for (let i=0;i<many;i++) {
        const v=t.from+(i+.3+.4*townLuck(t.x0,t.z0,i))/many*(t.to-t.from), s=townLuck(t.x0,i,2)>.5?1:-1, kind=["car","carB","carC","van","carBurnt","carB","carC"][Math.floor(townLuck(i,t.z0,3)*7)], bent=(townLuck(i,t.x0,4)-.5)*.3, [x,z]=spot(v,s*2.1);
        if (!away(v)) continue;
        if (i%3===1) this.roadNode(x,z); else { const w=t.flat?2.4:1.2, d=t.flat?1.2:2.4; if (this.clearOnRoad(x,z,w,d)) { const p=this.placeOf(x,z); p.props.push([kind,x,z,(t.flat?1.571:0)+bent]); p.blocks.push([x,z,w,d]); this.cars=[...(this.cars||[]),[x,z,w,d]]; } }
      }
    }
    return this;
  }
  // What gathers in the empty lots: many: how many tries for each place. Each thing: model, half sizes, how often.
  fill(many,list) {
    const all=list.reduce((n,t)=>n+t[3],0);
    for (const k of this.keys) { const p=PLACES[k]; for (let i=0;i<many;i++) {
      const x=p.x+(townLuck(i,p.x,61)*2-1)*(p.a-2), z=p.z+(townLuck(i,p.z,62)*2-1)*(p.b-2); let at=townLuck(i,p.a,63)*all;
      for (const [kind,w,d,often] of list) if ((at-=often)<0) { if (this.free(x,z,(w||.4)+.6,(d||.4)+.6)) { const turned=w===d || !w?townLuck(i,p.b,64)*6.28:(townLuck(i,p.b,64)-.5)*.3; this.soft(kind,x,z,turned,w,d); if (!w) this.used.push([x,z,.4,.4]); } break; }
    } }
    return this;
  }
  clearOnRoad(x,z,w,d) { return !(this.cars||[]).some(([a,b,p,q])=>Math.abs(a-x)<p+w+2.4 && Math.abs(b-z)<q+d+2.4) && !this.doors.some(([a,b])=>Math.abs(a-x)<w+1.4 && Math.abs(b-z)<d+1.4); }
  roadNode(x,z) { const cx=2*Math.round(x/2), cz=2*Math.round(z/2); if (this.clearOnRoad(cx,cz,1.6,1.6)) { this.placeOf(cx,cz).nodes.push(["wreck",cx,cz]); this.cars=[...(this.cars||[]),[cx,cz,1.6,1.6]]; } }
  // Ploughed land with a fence around it. crop: what still grows there.
  field(x,z,a,b,crop="furrow") {
    for (let i=-a+1.2;i<=a-1.2;i+=2.2) for (let k=-b+4.5;k<=b-4.4;k+=9) this.soft(crop,x+i,z+k);
    for (let i=-a;i<a;i+=4) for (const s of [-1,1]) if (townLuck(x+i,z,s+3)>.14) this.soft("farmFence",x+i+2,z+s*(b+.8));
    for (let k=-b;k<b;k+=4) for (const s of [-1,1]) if (townLuck(x,z+k,s+5)>.14) this.soft("farmFence",x+s*(a+.8),z+k+2,1.571);
    this.used.push([x,z,a+.8,b+.8]);
    return this;
  }
}

const TOWN_LOTS=[["streetTree",.3,.3,9],["fruitTree",.35,.35,4],["hedge",1.5,.5,7],["tyres",.5,.5,1],["binBags",0,0,2],["pallets",.7,.6,1],["woodpile",1.2,.5,1],["bikeDown",0,0,1],["barrels",.6,.5,1],["streetPapers",0,0,2],["kerbWeed",0,0,5],["kerbGrass",0,0,5],["shedOld",1.4,1.1,1]];
const WORKS_LOTS=[["drums",.7,.6,4],["pallets",.7,.6,4],["pipeStack",2,1.2,1],["tyres",.5,.5,2],["barrels",.6,.5,2],["cones",0,0,1],["dumpster",1.1,.7,1],["logStack",2.1,1.2,.4],["kerbWeed",0,0,9],["kerbGrass",0,0,7],["streetPapers",0,0,2],["streetTree",.3,.3,1]];
const YARD_LOTS=[["fruitTree",.35,.35,3],["barrels",.6,.5,1],["woodpile",1.2,.5,1],["cartOld",1.2,.8,.5],["kerbGrass",0,0,4],["pumpkins",0,0,1],["pallets",.7,.6,1]];

// ---------- The places themselves ----------

const AREA=(name,x,z,a,b,risk,infected,more={})=>({name,x,z,a,b,risk,infected,nodes:[],blocks:[],props:[],...more});
Object.assign(PLACES,{
  quay:AREA("Arden Quay",424,30,48,62,2,{walker:13,runner:3,big:1},{indoors:.4,ground:"village"}),
  kestN:AREA("Kesterfield North",602,505,86,38,3,{walker:16,runner:6,big:1},{indoors:.5,ground:"village",town:"Kesterfield",level:"kestC"}),
  kestC:AREA("Kesterfield",602,583,122,39.5,4,{walker:20,runner:8,big:2,guard:1},{indoors:.5,town:"Kesterfield",level:"kestC"}),
  kestS:AREA("Kesterfield South",602,660,118,37,3,{walker:16,runner:6,big:2},{indoors:.5,town:"Kesterfield",level:"kestC"}),
  thornby:AREA("Thornby",-648,-80,62,58,2,{walker:14,runner:3,big:1},{indoors:.4,ground:"village"}),
  barrowby:AREA("Barrowby",-592,588,58,46,2,{walker:14,runner:4,big:1},{indoors:.4,ground:"village"}),
  works:AREA("Graywater Works",622,-606,56,76,4,{walker:16,runner:5,big:3},{indoors:.5,ground:"base",industry:true}),
  yards:AREA("Graywater Yards",726,-598,46,62,3,{walker:12,runner:4,big:2},{indoors:.3,ground:"base",industry:true,level:"works"}),
  service:AREA("Route 7 Services",72,560,36,32,2,{walker:9,runner:3},{indoors:.4}),
  tallpine:AREA("Tallpine Station",40,-640,38,30,2,{walker:8,runner:2,big:1},{indoors:.4,ground:"farm"}),
  logging:AREA("Logging Camp",252,-790,26,24,3,{walker:8,runner:2,big:2},{indoors:.3,ground:"farm"}),
  haldenst:AREA("Halden Station",-726,-722,86,72,5,{walker:16,runner:8,guard:5,big:2},{indoors:.5,ground:"base"}),
  lindholm:AREA("Lindholm Farm",-812,496,40,32,2,{walker:8,runner:2,big:1},{ground:"farm"}),
  crowfoot:AREA("Crowfoot Farm",-820,764,40,32,2,{walker:9,runner:2,big:1},{ground:"farm"}),
  millfarm:AREA("Mill Farm",-474,794,36,30,2,{walker:8,runner:2},{ground:"farm"}),
  building:AREA("Foundry Road Site",486,-484,34,26,3,{walker:9,runner:3,big:1},{indoors:.3,ground:"base",industry:true}),
});

{ // Arden Quay: one street down to the lake, boats and an old hotel
  const t=new Settlement("quay");
  t.street("Ferry Road",380,0,470,0).street("Shore Street",400,-14,400,86).street("Harbor Lane",400,56,464,56).pave();
  t.row("Ferry Road","N",408,["Quay Store:fishshop",2,"The Anchor:cafe"]);
  t.row("Ferry Road","S",410,["Lake View:lakeview","ochrehouse"]);
  t.row("Harbor Lane","N",428,["bungalow"]); t.row("Harbor Lane","S",410,["bungalowB",1,"redhouse"]);
  t.house("Boathouse",northOf("boathouse"),458,40);
  t.put("jetty",480.4,40,1.571).put("rowboatOut",481,45,1.2,1.6,.9).put("rowboatOut",476,30,2.5,1.2,1.5).soft("bench2",467,8,-1.57).soft("picnic",466,20,.2,1.1,.8);
  t.node("crate",452,44).node("cache",462,30).node("salvage",386,20).node("wreck",384,46).node("herbs",388,70).node("berries",386,78).node("debris",440,-20);
  t.put("townSignQuay",376,-7.5,1.571).put("barricade",384,0,1.571).soft("luggage",430,2.6).soft("cones",396,24);
  t.dress(4).fill(150,TOWN_LOTS);
}
{ // Kesterfield: the big town. Church and shops in the middle, houses in the north, terraces and the school in the south.
  const t=new Settlement("kestN","kestC","kestS");
  t.street("Orchard Street",520,504,684,504).street("High Street",480,580,720,580).street("Mill Terrace",520,660,720,660).street("North Road",560,466,560,660).street("Station Road",640,504,640,696).pave();
  t.row("Orchard Street","N",520,["ochrehouse","bungalow"]); t.row("Orchard Street","N",572,["redhouse","hillhouse",1,"bungalowC"]); t.row("Orchard Street","N",652,["bungalowB"]);
  t.row("Orchard Street","S",520,["bungalowB","oldhouse"]); t.row("Orchard Street","S",572,["bungalow","familyhouse",1,"ochrehouse"]); t.row("Orchard Street","S",652,["redhouse"]);
  t.row("High Street","N",486,["Kesterfield Clinic:clinic","Books:bookshop","Pharmacy:pharmacy"]); t.row("High Street","N",570,["Market Hall:grocer","High Court:apartments","Corner Cafe:cafe"]); t.row("High Street","N",650,["Kesterfield Police:police","Signal House:radioshop",3,"Tool Shop:toolshop"]);
  t.row("High Street","S",486,["Kesterfield Garage:repairs",3,"townhouse","townhouseB","townhouseC"]); t.row("High Street","S",572,["St Anne:chapel",4,"Lion House:lakeview",2,"Kettle:diner"]); t.row("High Street","S",650,["townhouseB","townhouse","townhouseC",4,"Filling Station:fuelstop"]);
  t.row("Mill Terrace","N",524,["townhouse","townhouseC","townhouseB"]); t.row("Mill Terrace","N",572,["bungalowC",1,"oldhouse",1,"bungalow"]); t.row("Mill Terrace","N",652,["Terrace Shop:store","townhouse","townhouseB"]);
  t.row("Mill Terrace","S",524,["Kesterfield School:school",5,"bungalowB",2,"townhouseC"]); t.row("Mill Terrace","S",612,["townhouse"]); t.row("Mill Terrace","S",652,["Bus Depot:stores",3,"redhouse"]);
  t.put("bus",600,578,1.45,4.6,1.5).put("waterTower",704,520,0,1,1).put("barricade",484,580,1.571).put("barricade",560,470,0).put("barricade",716,660,1.571);
  t.soft("playSet",545,690,.1,2.4,1.5).soft("swing",530,690,0,1.5,.5).soft("bus",690,636,.1,1.5,4.6);
  for (const [k,x,z] of [["crate",526,542],["cache",700,548],["salvage",604,548],["debris",548,548],["crate",590,628],["salvage",700,626],["cache",536,626],["herbs",520,478],["berries",690,478],["debris",676,540],["crate",612,690],["salvage",580,694],["herbs",690,692],["cache",716,690]]) t.node(k,x,z);
  t.put("townSignKest",476,572,1.571).put("townSignKest",552,464,0);
  t.dress(5).fill(260,TOWN_LOTS);
}
{ // Thornby: a village around a green, where two roads meet
  const t=new Settlement("thornby");
  t.street("Thornby Lane",-706,-80,-586,-80).street("Heights Road",-648,-136,-648,-24).pave();
  t.row("Thornby Lane","N",-704,["bungalowC","logcabin"]); t.row("Thornby Lane","N",-638,["Thornby Chapel:chapel","oldhouse"]);
  t.row("Thornby Lane","S",-704,["ochrehouse",2,"bungalow"]); t.row("Thornby Lane","S",-638,["Thornby Inn:cafe","Village Shop:store"]);
  t.house("9 Heights Road","bungalowB",-626,-126); t.garden({x:-626,z:-126,w:5,d:4,kind:"bungalowB"},1,-106); t.house("Smithy",northOf("repairs"),-672,-36); t.house("11 Heights Road",northOf("hillhouse"),-628,-32);
  t.soft("wellOld",-660,-66,0,.9,.9).soft("wellOld",-688,-110,0,.9,.9).soft("haystack",-700,-116,.4,1.6,1.3).soft("cartOld",-690,-34,.6,1.2,.8).soft("gardenBed",-700,-36).soft("gardenBed",-696,-34);
  for (const q of [[-600,-112],[-604,-110],[-600,-106]]) t.soft("grave",q[0],q[1],0,.4,.2);
  for (const [k,x,z] of [["herbs",-692,-128],["herbs",-688,-130],["berries",-604,-40],["berries",-598,-42],["crate",-660,-120],["cache",-596,-60],["salvage",-684,-26],["debris",-610,-130]]) t.node(k,x,z);
  t.put("townSignThorn",-582,-88,1.571); t.dress(2.5).fill(170,TOWN_LOTS);
}
{ // Barrowby: the farmers' town, with silos and a market
  const t=new Settlement("barrowby");
  t.street("Market Street",-648,590,-536,590).street("Barrow Road",-600,546,-600,630).pave();
  t.row("Market Street","N",-646,["Seed Store:toolshop","Barrowby Diner:diner"]); t.row("Market Street","N",-590,["redhouse","bungalowC"]);
  t.row("Market Street","S",-646,["Grain Hall:greybarn",2,"Farmers Market:store"]); t.row("Market Street","S",-590,["Barrowby Garage:fuelstop","oldhouse"]);
  t.put("silo",-644,556,0,2.1,2.1).put("silo",-638.6,554,0,2.1,2.1).put("silo",-641,560.6,0,2.1,2.1).soft("tractor",-622,552,.8,1.4,2).soft("hayBalesOut",-612,556,.3,1.4,.9).soft("cartOld",-586,560,1.2,1.2,.8).soft("ploughOld",-576,556,.4,.8,.8);
  for (const [k,x,z] of [["hay",-630,556],["hay",-626,560],["crate",-584,552],["herbs",-550,552],["berries",-546,556],["salvage",-640,624],["cache",-610,628],["debris",-560,626]]) t.node(k,x,z);
  t.put("townSignBarrow",-532,582,1.571); t.dress(3).fill(150,TOWN_LOTS);
}
{ // Graywater: the works west, the yards east
  const t=new Settlement("works","yards");
  t.street("Foundry Road",600,-528,600,-672).street("Canal Road",568,-600,772,-600).street("Dock Road",672,-536,672,-660).pave();
  t.row("Canal Road","N",610,["Graywater Foundry:foundry"]); t.row("Canal Road","S",610,["Graywater Press:factory",3,"Works Office:radioshop"]);
  t.row("Canal Road","N",684,["Canal Stores:stores",6,"Yard Five:warehouse"]); t.row("Canal Road","S",684,["Scrap Hall:warehouse",6,"Motor Works:repairs",4,"Night Shift:bunkhouse"]);
  t.house("Gatehouse","garage",582,-546); t.house("Canteen","diner",580,-650); t.house("Pump House",northOf("stores"),640,-656);
  for (const [x,z,c,turn] of [[690,-650,"containerA",1.571],[690,-655,"containerB",1.571],[702,-650,"containerC",1.571],[718,-655,"containerA",1.571],[730,-650,"containerB",1.571],[744,-652,"containerC",1.571],[764,-570,"containerB",0],[764,-560,"containerA",0],[758,-546,"containerC",1.571],[700,-546,"containerA",1.571]]) t.put(c,x,z,turn,turn?3.1:1.25,turn?1.25:3.1);
  t.put("chimney",624,-676,0,1.6,1.6).put("chimney",632,-676,0,1.6,1.6).put("gantry",724,-636,0).soft("pipeStack",660,-566,.1,2,1).soft("pipeStack",656,-640,1.5,1,2).soft("forklift",696,-572,.7,.7,1.1).soft("armyTruck",752,-636,.3,1.4,3.1).soft("waterTower",586,-668,0,1,1).soft("drums",648,-570,0,.7,.6).soft("drums",716,-584,2,.7,.6);
  for (const [k,x,z] of [["cache",582,-570],["crate",586,-630],["salvage",584,-576],["salvage",654,-630],["salvage",700,-636],["cache",768,-650],["crate",712,-640],["debris",740,-642],["debris",660,-548],["salvage",736,-550],["cache",752,-556],["crate",688,-620],["wreck",768,-620],["ore",588,-680],["ore",576,-616]]) t.node(k,x,z);
  t.put("townSignGray",590,-524,0); t.dress(4).fill(190,WORKS_LOTS);
}
{ // The building site on Foundry Road: three floors of steel and nothing inside
  const t=new Settlement("building");
  t.put("steelFrame",496,-486,0).put("crane",470,-494,.5,1.3,1.3).soft("pipeStack",512,-470,0,2,1).soft("pipeStack",512,-466,0,2,1).soft("pallets",480,-470,.2,.7,.6).soft("pallets",483,-470,.6,.7,.6).soft("mixer",476,-478,.8,.8,.8).soft("dumpster",464,-474,0,1.1,.7).soft("cones",456,-470).soft("cones",460,-500,2);
  for (const [dx,dz] of [[-8,-6],[0,-6],[8,-6],[-8,6],[0,6],[8,6]]) t.placeOf(496,-486).blocks.push([496+dx,-486+dz,.35,.35]);
  t.house("Site Office","bunkhouse",500,-504+1);
  for (const [k,x,z] of [["salvage",490,-484],["salvage",502,-488],["cache",494,-480],["crate",504,-478],["crate",486,-490],["debris",514,-492],["cache",458,-482],["salvage",466,-466]]) t.node(k,x,z);
  t.fill(70,WORKS_LOTS);
}
{ // Route 7 Services: fuel, food and beds for people who were only passing through
  const t=new Settlement("service");
  t.street("Route 7",40,566,104,566).pave();
  t.row("Route 7","N",40,["Roadside Motel:motel",3,"Route 7 Fuel:fuelstop"],6); t.row("Route 7","S",44,["Route 7 Diner:diner",4,"Rest Stop Shop:store"],2);
  t.put("canopy",82,557.4,0).put("fuelPump",79,557.4,0,.4,.5).put("fuelPump",85,557.4,0,.4,.5);
  for (const [dx,dz] of [[-5,-2.4],[5,-2.4],[-5,2.4],[5,2.4]]) PLACES.service.blocks.push([82+dx,557.4+dz,.25,.25]);
  t.soft("billboard",106,548,-.5).soft("picnic",40,586,.2,1.1,.8).soft("van",52,554,1.5,2.8,1.15).soft("carC",64,554.4,.1,1.15,2.4);
  for (const [k,x,z] of [["wreck",46,552],["crate",104,540],["salvage",102,580],["debris",70,586],["cache",36,536]]) t.node(k,x,z);
  t.dress(5).fill(80,TOWN_LOTS);
}
{ // Tallpine Station: the rangers, and the loggers further up
  const t=new Settlement("tallpine");
  t.house("Ranger Station","ranger",30,-654); t.house("Ranger Bunkhouse","bunkhouse",56,-652); t.house("Ranger Garage",northOf("garage"),28,-622);
  t.put("watchTower",68,-662,0,1.5,1.5).put("billboard",14,-630,1.2).soft("woodpile",42,-664,0,1.2,.5).soft("woodpile",45,-664,0,1.2,.5).soft("picnic",46,-642,.3,1.1,.8).soft("picnic",50,-628,1.2,1.1,.8).soft("campOut",62,-630,0).soft("van",18,-642,.3,1.15,2.8).soft("flagpole",38,-642);
  for (const [k,x,z] of [["cache",74,-650],["crate",42,-660],["salvage",18,-618],["herbs",66,-620],["herbs",70,-624],["debris",10,-660]]) t.node(k,x,z);
  const l=new Settlement("logging");
  l.house("Loggers' Bunkhouse","bunkhouse",248,-802); l.house("Saw Shed","greybarn",268,-800);
  for (const [x,z,r] of [[236,-782,0],[236,-778,0],[242,-780,.1],[262,-776,1.5],[270,-780,0]]) l.soft("logStack",x,z,r,r>1?1.1:2.1,r>1?2.1:1.1);
  l.soft("tractor",252,-786,.6,1.4,2).soft("drums",274,-790,0,.7,.6).soft("campOut",248,-776,0);
  for (const [k,x,z] of [["cache",232,-800],["crate",260,-808],["salvage",274,-776],["debris",230,-770],["wreck",244,-770]]) l.node(k,x,z);
}
{ // Halden Station: where they studied them, high up and out of sight
  const t=new Settlement("haldenst");
  t.street("Observatory Way",-648,-720,-792,-720).street("Service Road",-720,-652,-720,-772).pave();
  t.row("Observatory Way","N",-712,["Halden Science Hall:sciencehall",6,"Halden Laboratory:lab"]); t.row("Observatory Way","N",-776,["Cold Store:stores",6,"Halden Infirmary:clinic"]);
  t.row("Observatory Way","S",-712,["Staff House:lakeview",4,"Halden Canteen:diner"]); t.row("Observatory Way","S",-776,["Guard House:police",7,"Halden Bunkhouse:bunkhouse"]);
  t.put("dome",-700,-772,0,5.2,5.2).put("radarDish",-756,-770,.5,1.2,1.2).put("radarDish",-770,-766,.2,1.2,1.2).put("radioMast",-786,-768,0,2.1,2.1).put("watchTower",-650,-738,0,1.5,1.5).put("watchTower",-796,-706,0,1.5,1.5);
  for (const [x,z,r] of [[-648,-706,1.571],[-664,-690,0],[-736,-664,0]]) t.soft("sandbags",x,z,r);
  for (let i=0;i<20;i++) { t.soft("wireFence",-800+i*4,-789,0); t.soft("wireFence",-808+i*4+.1,-653,0); } for (let i=0;i<16;i++) { t.soft("wireFence",-809,-786+i*4,1.571); if (i!==15 && i<14) t.soft("wireFence",-643,-786+i*4,1.571); }
  t.soft("armyTruck",-664,-744,.2,1.4,3.1).soft("armyTent",-662,-770,0).soft("containerA",-742,-766,1.571,3.1,1.25).soft("helipad",-668,-670,0);
  for (const [k,x,z] of [["cache",-656,-756],["footlocker",-660,-764],["footlocker",-656,-764],["crate",-742,-760],["salvage",-786,-740],["cache",-800,-750],["debris",-680,-780],["cache",-760,-664],["wreck",-690,-718],["salvage",-650,-676]]) t.node(k,x,z);
  t.put("townSignHald",-640,-728,1.571); t.dress(2).fill(220,WORKS_LOTS.slice(0,-1));
}
// Farms: a house, a barn and land that still remembers the plough.
const farmOf=(key,name,house,barn,x,z,side)=>{
  const t=new Settlement(key);
  const h=t.house(name+" House",house,x-side*18,z-14); t.garden(h,1,z+2); t.house(name+" Barn",barn,x+side*8,z-16);
  t.field(x-10,z+17,16,9,"furrow").field(x+22,z+14,11,11,"cornRow");
  t.soft("silo",x+side*19,z-20,0,2.1,2.1).soft("windpump",x+side*26,z-8,.4).soft("tractor",x+side*2,z-2,.7,1.4,2).soft("haystack",x+side*15,z-7,.3,1.6,1.3).soft("hayBalesOut",x+side*19,z-10,.8,1.4,.9).soft("trough",x-side*4,z-6,.1).soft("scarecrow",x+22,z+14,.3).soft("wellOld",x-side*8,z-4,0,.9,.9).soft("barrels",x-side*2,z-22,0,.6,.5).soft("fruitTree",x-side*30,z-4,1,.35,.35).soft("fruitTree",x-side*32,z-12,3,.35,.35).soft("fruitTree",x-side*30,z-22,2,.35,.35);
  for (const [k,a,b] of [["hay",16,-4],["hay",12,-6],["herbs",-30,6],["herbs",-32,10],["berries",-34,2],["crate",2,-24],["salvage",26,-24],["debris",-6,-24],["cache",30,-4]]) t.node(k,x+side*a,z+b);
  t.fill(60,YARD_LOTS);
};
farmOf("lindholm","Lindholm","lindholm","barnhall",-812,496,1);
farmOf("crowfoot","Crowfoot","oldhouse","greybarn",-820,764,-1);
farmOf("millfarm","Mill Farm","hillhouse","greybarn",-474,794,1);

// ---------- Lonely places ----------

// Name, kind, where, risk. A few are only a camp. Each lies at a track or at the water, for somebody had to get there.
PLACE_SITES.push(
  ["Hunter's Rest","logcabin",-170,-420,1],["Ridge Cabin","cabin",-78,-834,2],["Old Lookout","camp",26,-430,1],["Miller's Pool","logcabin",182,-462,1],["Far Camp","camp",-20,-340,1],["Woodcutters' Camp","camp",-280,-880,2],["Snow Hut","logcabin",120,-880,2],
  ["Tarn Hut","logcabin",-786,-552,3],["Halden Outpost","bunkhouse",-900,-820,4],["Survey Camp","camp",-690,-420,2],["North Shaft","stores",-920,-620,3],
  ["River Cabin","logcabin",-394,-180,1],["Ferryman's House","bungalowB",-392,66,1],["Moor Camp","camp",-510,-180,1],["Birch Cabin","cabin",-470,230,1],["Peat Works","greybarn",-880,-60,2],["Sill Camp","camp",-380,330,1],
  ["Pond House","bungalow",-742,590,1],["West Field Barn","greybarn",-900,300,1],["Far Field House","oldhouse",-930,930,2],
  ["Creek Farmhouse","ochrehouse",36,390,1],["Meadow Cabin","logcabin",-166,500,1],["Hilltop Camp","camp",170,720,1],["Downs House","redhouse",204,860,2],["Shepherd's Hut","cabin",-60,760,1],["South Barn","greybarn",330,820,1],["Mill House","bungalowC",300,395,1],
  ["Island View","logcabin",830,120,1],["Lake Camp","camp",610,-110,1],["Fisher's Cabin","boathouse",520,150,1],["Summer House","bungalowB",760,196,1],
  ["Oak Cabin","logcabin",884,312,2],["Broadwood Camp","camp",820,232,1],["Keeper's House","hillhouse",954,500,2],["Foresters' Hall","ranger",860,-270,2],["Sunken Camp","camp",900,760,2],["Hollow Oak","cabin",760,-360,2],["Deep Wood House","oldhouse",440,-262,2],
  ["Kestrel House","ochrehouse",770,720,2],["East Gate Garage","garage",440,600,2],["Allotments","camp",450,690,1],
);
sortPlaces();
