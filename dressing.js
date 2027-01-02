// What stands in the rooms of the old buildings, beside what the floor plans in blueprints.js name.
// Every kind of room has a list. Each thing on it looks for a free piece of wall, always the same one, and only
// takes it when you can still walk to every door, stair and cupboard. New things come after the old ones in the
// list of a floor, because saves know furniture by its number.

Object.assign(FURNITURE,{
  bedTable:[.24,.21], dresserWide:[.64,.25], armchair:[.44,.4], lampStand:[.17,.17], laundry:[.22,.2], movingBoxes:[.5,.28], coffeeTable:[.53,.28], sideboard:[.78,.23], icebox:[.36,.34], kitchenUnit:[.52,.32], kitchenSink:[.52,.32], bin:[.19,.19],
  washer:[.31,.31], console:[.5,.17], coats:[.46,.17], officeChair:[.24,.24], copier:[.44,.32], waterCooler:[.18,.18], gondola:[.86,.26], drums:[.6,.52], dripStand:[.14,.14], gasBottles:[.36,.17], growthTank:[.43,.4], controlDesk:[.76,.32],
  fruitStand:[.85,.48], cart:[.32,.46], cartDown:[],
  forklift:[.5,1.0], tractor:[.78,1.3], palletLoad:[.58,.56], palletStack:[.58,.56], bayMarks:[],
  hayBales:[.72,.42], feedBin:[.62,.3], stallRail:[.95,.1],
  toolCart:[.36,.24], hoist:[.48,.75], lathe:[.88,.36], oldEngine:[.78,.42], cableSpool:[.5,.33], switchBoard:[.5,.2], jukebox:[.42,.3], boiler:[.3,.3], benchSeat:[.7,.18],
});
Object.assign(TAKEN_APART,{ cart:{tube:2}, cartDown:{tube:2}, fruitStand:{plank:3}, tractor:{steel:3,motor:1,oil:1,gears:2,scrap:6}, forklift:{steel:3,motor:1,oil:1,gears:2}, palletLoad:{plank:2,cloth:1}, palletStack:{plank:4}, armchair:{cloth:2}, bedTable:{plank:1}, dresserWide:{plank:3}, movingBoxes:{papers:1}, icebox:{sheet:2,motor:1}, kitchenUnit:{plank:2}, kitchenSink:{plank:1,tube:1}, washer:{sheet:1,motor:1}, copier:{circuit:1,gears:1}, gondola:{sheet:2}, drums:{sheet:2}, dripStand:{tube:1}, gasBottles:{tube:1,filter:1}, growthTank:{glass:2,circuit:1}, controlDesk:{circuit:2,cable:1}, toolCart:{sheet:1,bolts:3}, hoist:{steel:2}, lathe:{gears:2,bearing:1}, oldEngine:{motor:1,gears:1}, cableSpool:{cable:3}, switchBoard:{fuse:2,cable:1}, jukebox:{circuit:1,glass:1}, boiler:{tube:2}, laundry:{cloth:2}, officeChair:{cloth:1}, waterCooler:{plastic:2} });

// where: "wall" is any free wall, "corner" prefers the ends of one, "by:bed" stands beside it, "at:desk" in front of it, "free" in the open.
const ROOM_STUFF={
  bedroom:["bedTable by:bed","bedTable by:bed","dresserWide wall","lampStand corner","armchair wall","laundry corner","bookcase wall","movingBoxes wall","rug middle"],
  living:["coffeeTable at:sofa","tv wall","sideboard wall","armchair wall","lampStand corner","bookcase wall","plant corner","armchair wall","movingBoxes wall","rug middle"],
  kitchen:["kitchenSink wall","icebox wall","kitchenUnit wall","kitchenUnit wall","bin corner","tableSet free","kitchenUnit wall"],
  bath:["sink wall","toilet wall","washer wall","laundry corner","bin corner"],
  hall:["console wall","coats wall","plant corner","movingBoxes wall","bin corner","console wall"],
  stairs:["coats wall","console wall","plant corner"],
  office:["officeChair at:desk","cabinet wall","bookcase wall","waterCooler corner","copier wall","plant corner","movingBoxes wall","lampStand corner"],
  shop:["gondola wall","gondola wall","gondola wall","movingBoxes wall","bin corner","drums corner"],
  dining:["jukebox wall","booth wall","plant corner","tableSet free","tableSet free","bin corner"],
  store:["shelves wall","drums corner","crates wall","movingBoxes wall","shelves wall","pallets wall","barrel corner","shelves wall"],
  ward:["dripStand by:hospitalBed","trolley wall","hospitalBed wall","dripStand by:hospitalBed","cabinet wall","sink wall","gasBottles wall"],
  waiting:["waterCooler corner","chairs wall","plant corner","coffeeTable at:chairs","chairs wall"],
  cell:["toilet corner"],
  lockers:["lockers wall","benchSeat free","lockers wall","laundry corner"],
  class:["blackboard wall","bookcase wall","lockers wall","teacherDesk wall","plant corner","movingBoxes wall","cabinet wall"],
  slip:["boatRack wall","crates wall","toolCart wall","drums corner","barrel corner","shelves wall"],
  garage:["toolCart wall","drums corner","hoist free","oldEngine wall","boiler corner","crates wall","movingBoxes wall","barrel corner"],
  works:["lathe wall","switchBoard wall","oldEngine wall","cableSpool wall","controlDesk wall","drums corner","lathe wall","pallets wall","cableSpool corner","crates wall"],
  lab:["growthTank wall","controlDesk wall","gasBottles wall","labTable wall","growthTank wall","servers wall"],
  briefing:["chairs wall","chairs free","cabinet wall","chairs wall","plant corner"],
  armory:["gunRack wall","ammoCrates wall","gunRack wall","lockers wall","crates wall","ammoCrates wall","barrel corner"],
  bunks:["lockers wall","bunk wall","benchSeat free","laundry corner","lockers wall"],
  guard:["bin corner"],
  signals:["servers wall","controlDesk wall","cabinet wall","cableSpool corner"],
  barn:["hayBales wall","stallRail wall","hayBales corner","stallRail wall","toolCart wall","drums corner","feedBin wall","hayBales wall","crates wall","barrel corner"],
  chapel:["candles corner"], vestry:["coats wall","bookcase wall","movingBoxes wall"], added:[],
};
const ONCE=new Set(["kitchenSink","icebox","tv","sink","toilet","jukebox","rug","copier","waterCooler","washer","sideboard","bin","plant","lampStand","coats","boiler","hoist","switchBoard","laundry"]);
const SAME_AS={ kitchenSink:["sink"], icebox:["fridges"], tableSet:["booth"], laundry:[], kitchenUnit:[] };
// Things as tall as you: no window behind them.
const TALL_STUFF=new Set(["bookcase","icebox","lockers","shelves","cupboard","wardrobe","switchBoard","fridges","servers","organ","growthTank","boiler","coats","jukebox","rack","dresserWide","altar","gondola","toolRack","workbench","radios","sideboard","waterCooler","mail"]);

// Floor by floor: which room, what, where and which way it looks.
// Things you walk past or over, so they fit where furniture would be in the way: halls, stairs, the middle of a big room.
// Half as wide, half as deep. They never block anything.
const THIN_THINGS={ radiator:[.56,.09], shoePile:[.5,.16], bagsLeft:[.55,.17], paperDrift:[.6,.3], wallPipes:[.5,.07], runner:[.46,1.3], plasterFall:[.75,.65] };
for (const name of Object.keys(THIN_THINGS)) { FURNITURE[name]=[]; TAKEN_APART[name]={ radiator:{steel:1}, shoePile:{cloth:1}, bagsLeft:{cloth:1}, paperDrift:{}, wallPipes:{tube:1}, runner:{cloth:1}, plasterFall:{} }[name]; }
const THIN_STUFF={
  home:["runner long","radiator wall","shoePile wall","bagsLeft wall","paperDrift wall"], hall:["radiator wall","paperDrift wall","plasterFall free","bagsLeft wall","radiator wall"],
  bedroom:["radiator wall","paperDrift wall"], living:["radiator wall","paperDrift wall"], kitchen:["radiator wall"], dining:["radiator wall","plasterFall free"],
  office:["radiator wall","paperDrift wall"], class:["radiator wall","paperDrift wall","plasterFall free","radiator wall"], briefing:["radiator wall","paperDrift wall"], bunks:["radiator wall","shoePile wall","bagsLeft wall"], signals:["paperDrift wall","wallPipes wall"], guard:["paperDrift wall","wallPipes wall"], ward:["radiator wall","plasterFall free","paperDrift wall"], waiting:["radiator wall","paperDrift wall"],
  shop:["paperDrift wall","plasterFall free"], lockers:["wallPipes wall","shoePile wall"], store:["wallPipes wall","paperDrift wall"], garage:["wallPipes wall","paperDrift wall"], works:["wallPipes wall","plasterFall free","wallPipes wall","paperDrift wall"], slip:["wallPipes wall"],
};
const BIG_THINGS={
  grocer:[[["S","fruitStand",1.35,4.75,"s"],["S","fruitStand",2.7,4.9,"s"],["S","cart",4.5,4.7,"e"],["S","cart",5.1,4.9,"s"],["S","cart",.9,2.4,"s"],["S","cartDown",3,4.2,"s"]]],
  barnhall:[[["W","tractor",1.6,2.7,"s"],["W","tractor",.9,2.6,"s"],["W","tractor",3.2,2.9,"s"]]],
  warehouse:[[["W","bayMarks",3.5,4.1,"s"],["W","forklift",3.55,2.35,"e"],["W","forklift",3.7,2.6,"s"],["W","palletLoad",5.2,4.6,"s"],["W","palletLoad",6.1,4.65,"s"],["W","palletStack",1.4,4.7,"s"],["W","palletLoad",2.1,4.75,"e"],["W","palletStack",5.6,2.3,"s"]]],
};
// The same number for the same place, every time: 0 to 1.
function luckOf(n) { let h=Math.imul(n|0,374761393)^0x5bd1e995; h=Math.imul(h^(h>>>13),1274126177); return ((h^(h>>>16))>>>0)/4294967296; }
function furnish(layout) {
  const {plan,low}=layout;
  layout.floors.forEach((floor,n)=>{
    const types=roomTypes(layout.kind,n), rooms=new Map(), {room,edges}=floor, stuff=floor.plan.stuff, loot=floor.plan.loot;
    for (const [i,j,c] of floor.squares) { if (!rooms.has(c)) rooms.set(c,[]); rooms.get(c).push([i,j]); }
    const blockOf=([model,i,j,side])=>{ const s=standAt(model,i,j,side); return {model,x:s.x,z:s.z,w:s.wide||0,d:s.deep||0,yaw:s.yaw,side,i,j}; };
    const solid=[...stuff,...loot.filter(([kind])=>STANDS.has(kind))].map(blockOf), lying=loot.filter(([kind])=>!STANDS.has(kind)).map(([,i,j,side])=>{ const [a,b]=SIDE_WAY[side.toUpperCase()]; return {x:i*2+a*.5,z:j*2+b*.5,w:.55,d:.55}; });
    // Doors, openings and stairs stay free.
    const keep=[]; const stairs=layout.stairs.filter(s=>s.level===floor.level || s.level===floor.level-1);
    for (const [key,e] of edges) if (e.type==="door" || e.type==="way") {
      const [i,j,side]=key.split(","), x=i*2+(side==="E"?1:0), z=j*2+(side==="S"?1:0), wide=e.half>.7?1.0:.5, deep=e.half>.7?1.5:1.25;
      keep.push(side==="E"?{x,z,w:deep,d:wide}:{x,z,w:wide,d:deep});
    }
    for (const s of stairs) for (const k of [-1,0,1,2]) keep.push({x:(s.i+s.a*k)*2,z:(s.j+s.b*k)*2,w:k<0||k>1?.7:1,d:k<0||k>1?.7:1});
    const over=(p,q,more=0)=>Math.abs(p.x-q.x)<p.w+q.w+more-.01 && Math.abs(p.z-q.z)<p.d+q.d+more-.01, letterAt=(x,z)=>room(Math.round(x/2),Math.round(z/2));
    // A net of spots, a quarter of a metre apart: where can you stand?
    const S=.25, W=layout.w*8, D=layout.d*8, walls=new Uint8Array(W*D), at=(x,z)=>Math.round((z+1)/S-.5)*W+Math.round((x+1)/S-.5);
    for (let b=0;b<D;b++) for (let a=0;a<W;a++) {
      const x=(a+.5)*S-1, z=(b+.5)*S-1, i=Math.round(x/2), j=Math.round(z/2), dx=x-i*2, dz=z-j*2;
      let bad=!room(i,j);
      for (const [side,off,along] of [["E",1-dx,dz],["W",1+dx,dz],["S",1-dz,dx],["N",1+dz,dx]]) {
        if (bad || off>.54) continue;
        const e=layout.edgeAt(floor.level,i,j,side);
        if (e && !((e.type==="door"||e.type==="way") && !e.outer && Math.abs(along)<e.half-.2)) bad=true;
      }
      walls[b*W+a]=bad?1:0;
    }
    const goals=[...keep.filter(k=>k.w!==1||k.d!==1).map(k=>[k.x,k.z,1.3]),...loot.map(l=>{ const b=blockOf(l); return [b.x,b.z,Math.max(b.w,b.d)+.75]; }),...floor.squares.map(([i,j])=>[i*2,j*2,1.2])];
    const reach=more=>{                   // how many of the doors and cupboards you can get to
      const grid=Uint8Array.from(walls), list=[];
      for (const q of [...solid,...more]) if (q.w) for (let z=q.z-q.d-.3;z<=q.z+q.d+.3;z+=S/2) for (let x=q.x-q.w-.3;x<=q.x+q.w+.3;x+=S/2) if (x>-1&&z>-1&&x<W*S-1&&z<D*S-1) grid[at(x,z)]=1;
      let start=-1; for (const k of goals) { for (let z=k[1]-1;z<=k[1]+1 && start<0;z+=S) for (let x=k[0]-1;x<=k[0]+1;x+=S) if (x>-1&&z>-1&&x<W*S-1&&z<D*S-1&&!grid[at(x,z)]) { start=at(x,z); break; } if (start>=0) break; }
      if (start<0) return -1;
      grid[start]=2; list.push(start);
      while (list.length) { const c=list.pop(), a=c%W; for (const [d,ok] of [[1,a<W-1],[-1,a>0],[W,c<W*(D-1)],[-W,c>=W]]) if (ok && !grid[c+d]) { grid[c+d]=2; list.push(c+d); } }
      let n=0;
      for (const [gx,gz,r] of goals) { let hit=0; for (let z=gz-r;z<=gz+r && !hit;z+=S) for (let x=gx-r;x<=gx+r;x+=S) if (x>-1&&z>-1&&x<W*S-1&&z<D*S-1&&grid[at(x,z)]===2) { hit=1; break; } n+=hit; }
      let open=0; for (let c=0;c<grid.length;c++) if (grid[c]===2) open++;
      return n*1e5+Math.min(99999,open);
    };
    // The infected walk from the middle of one square to the next. Those lines stay open too.
    const spots=new Map(floor.squares.map(([i,j])=>[i+","+j,[i,j]])), must=[...edges].filter(([,e])=>e.type==="door"||e.type==="way").flatMap(([key])=>{ const [i,j,side]=key.split(","); return [i+","+j,(+i+(side==="E"?1:0))+","+(+j+(side==="S"?1:0))]; }).filter(k=>spots.has(k));
    for (const s of stairs) for (const k of [-1,2]) if (spots.has((s.i+s.a*k)+","+(s.j+s.b*k))) must.push((s.i+s.a*k)+","+(s.j+s.b*k));
    const lines=more=>{
      const all=[...solid,...more].filter(q=>q.w), hit=(x0,z0,x1,z1)=>all.some(q=>q.x+q.w+.25>Math.min(x0,x1) && q.x-q.w-.25<Math.max(x0,x1) && q.z+q.d+.25>Math.min(z0,z1) && q.z-q.d-.25<Math.max(z0,z1));
      const from=must[0]||[...spots.keys()][0], seen=new Set([from]), list=[from];
      while (list.length) { const [i,j]=spots.get(list.pop()); for (const side of "NESW") { const [a,b]=SIDE_WAY[side], k=(i+a)+","+(j+b), e=layout.edgeAt(floor.level,i,j,side); if (seen.has(k) || !spots.has(k) || e && e.type!=="door" && e.type!=="way" || hit(i*2,j*2,(i+a)*2,(j+b)*2)) continue; seen.add(k); list.push(k); } }
      return seen;
    };
    let now=reach([]), open=lines([]);
    // Put it there, if it fits and nothing behind it gets out of reach.
    const settle=(letter,item)=>{
      const b=blockOf(item);
      if (![[1,1],[1,-1],[-1,1],[-1,-1]].every(([s,t])=>letterAt(b.x+s*(b.w+.02),b.z+t*(b.d+.02))===letter)) return false;
      const wallGap=[[1,0],[-1,0],[0,1],[0,-1]].every(([s,t])=>{ const x=b.x+s*(b.w+.13), z=b.z+t*(b.d+.13); return letterAt(x,z)===letter; });
      if (!wallGap || keep.some(k=>over(b,k)) || lying.some(k=>over(b,k)) || solid.some(k=>k.w && over(b,k,.03)) || loot.some(l=>{ const q=blockOf(l), [a,c]=SIDE_WAY[l[3].toUpperCase()]; return over(b,{x:q.x-a*(q.w+.3),z:q.z-c*(q.d+.3),w:a?.28:q.w*.6,d:c?.28:q.d*.6}); })) return false;
      const then=reach([b]);
      if (then<0 || Math.floor(then/1e5)<Math.floor(now/1e5) || now%1e5-then%1e5>(b.w*2+.8)*(b.d*2+.8)/S/S+6) return false;
      const still=lines([b]);
      if (open.size-still.size>1 || must.some(k=>open.has(k) && !still.has(k))) return false;
      open=still;
      stuff.push(Object.assign(item,{auto:true})); solid.push(b); floor.blocks.push([b.x,b.z,b.w,b.d]); now=then;
      return true;
    };
    const roll=(...a)=>luckOf(a.reduce((h,v)=>h*31+Math.round(v*4),[...layout.kind].reduce((h,c)=>h*7+c.charCodeAt(0),n*3)%99991));
    for (const [letter,squares] of rooms) {
      const type=types[letter]||types["*"], wants=ROOM_STUFF[type]||[], mine=()=>solid.filter(b=>letterAt(b.x,b.z)===letter);
      let left=Math.max(0,Math.ceil(squares.length*.85)+2-mine().length);
      // The order is a little different in every room, so no two are alike.
      const order=wants.map((want,w)=>[w+roll(w,letter.charCodeAt(0))*3.2*(w>1?1:0),want]).sort((p,q)=>p[0]-q[0]).map(q=>q[1]);
      order.forEach((want,w)=>{
        const [model,where]=want.split(" "), size=FURNITURE[model]||[];
        if (left<=0 && where!=="middle") return;
        const have=stuff.filter(s=>{ const b=blockOf(s); return letterAt(b.x,b.z)===letter; }).map(s=>s[0]), twins=[model,...(SAME_AS[model]||[])];
        if (ONCE.has(model) && twins.some(t=>have.includes(t))) return;
        if (where==="middle") {
          if (have.some(m=>/rug/i.test(m)) || squares.length<4) return;
          const x=squares.reduce((s,q)=>s+q[0],0)/squares.length, z=squares.reduce((s,q)=>s+q[1],0)/squares.length;
          if (letterAt(x*2-1.2,z*2-.8)===letter && letterAt(x*2+1.2,z*2+.8)===letter) stuff.push(Object.assign([model,x,z,"n"],{auto:true}));
          return;
        }
        const spots=[], add=(i,j,side,score)=>spots.push([score,[model,i,j,side]]);
        const [how,who]=where.split(":");
        if (how==="by" || how==="at") for (const b of mine().filter(b=>b.model===who)) {
          const big=b.side.toUpperCase(), [a,c]=SIDE_WAY[big], ax=Math.abs(c), az=Math.abs(a);          // ax, az: along the wall
          for (const s of [1,-1]) if (how==="by") { const off=(ax?b.w:b.d)+size[0]+.05; add((b.x+ax*off*s)/2,(b.z+az*off*s)/2,big,roll(w,s)); }
          else { const off=(a?b.w:b.d)+size[1]+(who==="desk"?.12:.42); add((b.x-a*off+ax*.2*s)/2,(b.z-c*off+az*.2*s)/2,FLIP_SIDE[big].toLowerCase(),roll(w,s)); }
          if (how==="by") spots.forEach(s=>{ const q=s[1]; if (ax) q[2]=b.j; else q[1]=b.i; });
        } else for (const [i,j] of squares) {
          if (how==="free") { add(i,j,roll(i,j)>.5?"n":"e",roll(w,i,j)+(squares.filter(([p,q])=>Math.abs(p-i)+Math.abs(q-j)===1).length<3?1:0)); continue; }
          for (const side of "NESW") {
            const e=layout.edgeAt(floor.level,i,j,side); if (!e || e.type!=="wall") continue;
            const [a,b]=SIDE_WAY[side], alongX=b!==0;
            for (const off of how==="corner"?[-.42,.42,-.3,.3,0]:[0,-.25,.25,-.4,.4]) {
              const end=room(i+(alongX?Math.sign(off):0),j+(alongX?0:Math.sign(off)))!==letter;
              add(i+(alongX?off:0),j+(alongX?0:off),side,roll(w,i,j,side.charCodeAt(0))+Math.abs(off)*.02+(how==="corner" && !(off && end)?2:0)+(side==="S"?.35:0));
            }
          }
        }
        spots.sort((p,q)=>p[0]-q[0]);
        for (const [,item] of spots.slice(0,60)) if (settle(letter,item)) { left--; break; }
      });
    }
    // Big things with a place of their own. They come last, so the numbers of all others stay the same.
    for (const [letter,...item] of layout.kind in BIG_THINGS?BIG_THINGS[layout.kind][n]||[]:[]) if (FURNITURE[item[0]].length) settle(letter,item); else stuff.push(Object.assign(item,{auto:true}));
    // Last of all what nobody bumps into.
    const thin=[], lived=Object.values(types).includes("bedroom"), steps=stairs.flatMap(s=>[0,1].map(k=>({x:(s.i+s.a*k)*2,z:(s.j+s.b*k)*2,w:1,d:1})));
    for (const [letter,squares] of rooms) {
      const type=types[letter]||types["*"], list=THIN_STUFF[type==="hall"||type==="stairs"?(lived?"home":"hall"):type]||[], code=letter.charCodeAt(0);
      list.forEach((want,w)=>{
        const [model,where]=want.split(" "), [wide,deep]=THIN_THINGS[model], spots=[];
        if (layout.under && model==="radiator" || w && roll(w,code,77)<.3) return;
        const fits=(x,z,a,b)=>{ const box={x,z,w:a,d:b}; return [[1,1],[1,-1],[-1,1],[-1,-1],[0,0]].every(([s,t])=>letterAt(x+s*(a+.04),z+t*(b+.04))===letter) && ![...solid,...thin,...steps,...lying,...(where==="wall"?keep:[])].some(q=>q.w && over(box,q)); };
        for (const [i,j] of squares) {
          if (where==="wall") { for (const side of "NESW") {
            if (layout.edgeAt(floor.level,i,j,side)?.type!=="wall") continue;
            const [a,b]=SIDE_WAY[side]; for (const off of [0,.3,-.3]) { const x=(i+(b?off:0))*2+a*(1-WALL_HALF-.03-deep), z=(j+(a?off:0))*2+b*(1-WALL_HALF-.03-deep), along=b?wide:deep, out=b?deep:wide; if (fits(x,z,along,out)) spots.push([roll(w,i,j,side.charCodeAt(0),5)+Math.abs(off),[model,i+(b?off:0),j+(a?off:0),side],{x,z,w:along,d:out}]); }
          } } else for (const side of "en") for (const [p,q] of [[0,0],[.5,0],[0,.5],[.3,.25]]) {
            const x=(i+p)*2, z=(j+q)*2, a=side==="e"?deep:wide, b=side==="e"?wide:deep;
            if (fits(x,z,a,b)) spots.push([roll(w,x,z,side.charCodeAt(0),9),[model,i+p,j+q,side],{x,z,w:a,d:b}]);
          }
        }
        if (!spots.length) return;
        const [,item,box]=spots.reduce((p,q)=>q[0]<p[0]?q:p); thin.push(box); stuff.push(Object.assign(item,{auto:true}));
      });
    }
    // No window behind a tall thing.
    for (const [model,i,j,side] of [...stuff,...loot]) {
      if (!TALL_STUFF.has(model) || side!==side.toUpperCase()) continue;
      const s=standAt(model,i,j,side), alongX=side==="N"||side==="S", half=alongX?s.wide:s.deep;
      for (const u of [-half,0,half]) { const e=layout.edgeAt(floor.level,Math.round((s.x+(alongX?u*.8:0))/2),Math.round((s.z+(alongX?0:u*.8))/2),side); if (e?.outer && e.type==="wall") e.blind=true; }
    }
  });
}
for (const kind of new Set(HOUSES.map(h=>h.kind))) furnish(layouts[kind]);
