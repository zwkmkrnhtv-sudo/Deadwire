// How the buildings from blueprints.js look: walls, windows, floors, stairs, roofs and signs, all made from the plan.
//
// Every floor of a building is a handful of models, named like "police:1:floor". From outside you see the shells.
// Once you are in, the floors above go away, and on your own floor the walls between you and the camera do too.

const TRIM=0x5c4a38, STONE=0x8a867a;
const HOUSE_LOOKS={
  clinic:{ door:0x3f7a5c, wall:cement, c:0xb3b5a8, trim:0x6f8a7c, inner:0x98a698, roof:0x767c76, glass:"wide", leaf:"glass", floor:0x8f978c, sign:["CLINIC",0xc9cbbf,0x2f6a4a], boarded:3 },
  police:{ door:0x34567c, wall:bricks, c:0x616a72, trim:0x8a8d8a, inner:0x868d86, roof:0x4c5355, leaf:"steel", floor:0x747774, sign:["POLICE",0x2f4660,0xc9cbbf], boarded:4 },
  grocer:{ door:0x4c7a4a, wall:bricks, c:0x84604c, trim:0x4e5f52, inner:0xa39a7c, roof:0x6b6a62, shop:true, leaf:"glass", floor:0x85837a, sign:["GROCER",0x3f5a48,0xd2cbb0], awning:0x5f3a30, boarded:5 },
  diner:{ door:0x9a3b2c, wall:tin, c:0x8d9f96, trim:0x7a3a2c, inner:0xb7ad94, roof:0x6f3a2e, shop:true, leaf:"glass", floor:0x85827a, checker:true, sign:["DINER",0x7a3428,0xe0d6ba], boarded:6 },
  apartments:{ door:0x8c4030, wall:bricks, c:0x7a4f3e, trim:0x9a937f, inner:0x9a937c, roof:0x5b5a54, leaf:"wood", floor:0x8a877b, planks:0x6d5a48, sign:["ELM COURT",0x3a3f40,0xc9b27a], balconies:true, boarded:4 },
  radioshop:{ door:0x2f6f70, wall:bricks, c:0x6f6a55, trim:0x4e5a4c, inner:0x7c8a7a, roof:0x4e5f52, shop:true, leaf:"glass", planks:0x75644e, sign:["RADIO",0x3f5a52,0xd9a24a], mast:true, boarded:4 },
  workshop:{ door:0xa3622c, wall:tin, c:0x7c7d74, trim:0x565c5b, inner:0x7d8078, roof:0x6b706b, leaf:"steel", floor:0x74726b, sign:["GARAGE",0x8a5630,0xe0d6ba], boarded:3, tops:[{level:0,i:0,j:1,w:4,d:4,along:"z",rise:1.1,tin:true}] },
  church:{ door:0x7c3a30, wall:timber, c:0x9c998c, trim:0x7f7a6a, inner:0xa8a491, roof:0x3f4240, leaf:"wood", planks:0x6b5540, high:4.6, glass:"tall", tower:true, boarded:0, tops:[{level:0,i:0,j:0,w:5,d:7,along:"z",rise:4.2}] },
  familyhouse:{ door:0x9c4632, wall:timber, c:0x74838a, trim:0xa9a28e, inner:0x9a9a84, roof:0x4a4540, leaf:"wood", planks:0x6d5743, floor:0x8a877b, chimney:[4,1], porch:true, boarded:4, tops:[{level:1,i:0,j:0,w:5,d:4,along:"x",rise:2.5},{level:1,i:0,j:2,w:3,d:3,along:"z",rise:1.9}] },
  cabin:{ door:0x4e6f55, wall:timber, c:0x7c6c59, trim:TRIM, inner:0x8a7c66, roof:0x5b4a3a, leaf:"wood", planks:0x786450, chimney:[2,0], boarded:2, tops:[{level:0,i:0,j:0,w:4,d:3,along:"x",rise:2.1}] },
  store:{ door:0x9a4a34, wall:bricks, c:0x7d5747, trim:0x4e5f52, inner:0xa39a7c, roof:0x6b6a62, shop:true, leaf:"glass", planks:0x786450, sign:["STORE",0x5d6a5a,0xe0d6ba], awning:0x7a4438, boarded:2 },
  garage:{ door:0xa3622c, wall:tin, c:0x7c7d74, trim:0x565c5b, inner:0x7d8078, roof:0x6b706b, leaf:"steel", floor:0x74726b, sign:["GAS",0x7a4438,0xe0d6ba], boarded:3, tops:[{level:0,i:0,j:0,w:5,d:3,along:"x",rise:1.2,tin:true}] },
  warehouse:{ door:0xa3702c, wall:tin, c:0x6d7a78, trim:0x565c5b, inner:0x76807e, roof:0x7f7a6e, leaf:"steel", floor:0x74726b, sign:["FREIGHT",0x3a3f40,0xd9a24a], boarded:3, tops:[{level:0,i:0,j:2,w:8,d:4,along:"x",rise:1.7,tin:true}] },
  lab:{ door:0xa8792e, wall:cement, c:0x8d8f88, trim:0x565c5b, inner:0x8f978f, roof:0x656a66, glass:"slit", leaf:"steel", floor:0x868c86, sign:["LAB",0x33393b,0xd9782c], dish:true, boarded:5 },
};
HOUSE_LOOKS.relayVault={...HOUSE_LOOKS.lab,c:0x626963,inner:0x76807a,trim:0x363937,mast:true,sign:["SITE 12",0x292d2e,0xef933f]};
HOUSE_LOOKS.oldhouse={ ...HOUSE_LOOKS.familyhouse, door:0x4a7050, c:0x8f8468, trim:0x5f6a5c, roof:0x5a4638, boarded:2 };
HOUSE_LOOKS.hillhouse={ ...HOUSE_LOOKS.familyhouse, door:0x3f6a80, c:0x7c4a3c, trim:0xa9a28e, roof:0x3f4446, boarded:3 };

HOUSE_LOOKS.farmstead={ ...HOUSE_LOOKS.familyhouse, door:0x4a5f3c, c:0xa39f8c, trim:0x5f6a5c, roof:0x4e5a50, boarded:3 };
HOUSE_LOOKS.barnhall={ door:0x9a9684, wall:timber, c:0x74382b, trim:0x9a9684, inner:0x7a5a44, roof:0x55534c, leaf:"wood", planks:0x6b5a45, boarded:1, high:3.5, tops:[{level:0,i:0,j:0,w:5,d:5,along:"z",rise:3.1}] };

// Letters for the signs, five dots high.
const LETTERS={ A:"25755", B:"65656", C:"34443", D:"65556", E:"74647", F:"74644", G:"34553", H:"55755", I:"72227", K:"55655", L:"44447", M:"57755", N:"65555", O:"25552", P:"65644", R:"65655", S:"34216", T:"72222", U:"55557", 1:"26227", 2:"61247", 9:"75711", " ":"00000" };
// The signs themselves are cut from sheet metal: every letter is a few strokes with cut corners. x and y go from 0 to 1.
const letterO=[[.28,0],[.72,0],[1,.16],[1,.84],[.72,1],[.28,1],[0,.84],[0,.16],[.28,0]];
const SIGN_STROKES={ A:[[[0,0],[0,.8],[.3,1],[.7,1],[1,.8],[1,0]],[[0,.42],[1,.42]]], B:[[[0,0],[0,1],[.72,1],[.94,.86],[.94,.66],[.74,.53],[0,.53]],[[.7,.53],[1,.4],[1,.15],[.74,0],[0,0]]],
  C:[[[1,.3],[1,.16],[.72,0],[.28,0],[0,.16],[0,.84],[.28,1],[.72,1],[1,.84],[1,.7]]], D:[[[0,0],[0,1],[.68,1],[1,.8],[1,.2],[.68,0],[0,0]]], E:[[[1,0],[0,0],[0,1],[1,1]],[[0,.52],[.8,.52]]], F:[[[0,0],[0,1],[1,1]],[[0,.5],[.8,.5]]],
  G:[[[1,.7],[1,.84],[.72,1],[.28,1],[0,.84],[0,.16],[.28,0],[.72,0],[1,.16],[1,.46],[.52,.46]]], H:[[[0,0],[0,1]],[[1,0],[1,1]],[[0,.5],[1,.5]]], I:[[[.5,0],[.5,1]]], K:[[[0,0],[0,1]],[[1,1],[.14,.46]],[[.34,.58],[1,0]]], L:[[[0,1],[0,0],[1,0]]],
  M:[[[0,0],[0,1],[.5,.42],[1,1],[1,0]]], N:[[[0,0],[0,1],[1,0],[1,1]]], O:[letterO], P:[[[0,0],[0,1],[.72,1],[1,.85],[1,.58],[.72,.43],[0,.43]]], R:[[[0,0],[0,1],[.72,1],[1,.85],[1,.6],[.72,.46],[0,.46]],[[.55,.46],[1,0]]],
  S:[[[1,.74],[1,.84],[.72,1],[.28,1],[0,.84],[0,.66],[.24,.54],[.76,.46],[1,.34],[1,.16],[.72,0],[.28,0],[0,.16],[0,.26]]], T:[[[0,1],[1,1]],[[.5,1],[.5,0]]], U:[[[0,1],[0,.16],[.28,0],[.72,0],[1,.16],[1,1]]],
  1:[[[.1,.78],[.5,1],[.5,0]]], 2:[[[0,.76],[0,.84],[.28,1],[.72,1],[1,.84],[1,.64],[0,.12],[0,0],[1,0]]], 9:[[[0,.2],[.1,0],[.72,0],[1,.18],[1,.84],[.72,1],[.28,1],[0,.84],[0,.58],[.28,.44],[1,.44]]] };
function lettering(text,size) {
  const name="text:"+text+":"+size; if (SHAPES[name]) return name;
  const spots=[], normals=[], T=.46*size, deep=.025, add=(list,normal)=>{ for (const p of list) { spots.push(...p); normals.push(...normal); } };
  [...text].forEach((letter,n)=>{
    const loose=luckOf(n*71+text.length*13)<.09?(n%2?.2:-.16):0, sink=Math.abs(loose)*size*1.6;      // one that lost a screw
    for (const line of SIGN_STROKES[letter]||[]) {
      const at=line.map(([x,y])=>[(x-.5)*2.05*size,(y-.5)*4.1*size]), closed=line.length>2 && line[0].join()===line.at(-1).join(), m=at.length;
      const way=i=>{ const [p,q]=[at[i],at[i+1]], l=Math.hypot(q[0]-p[0],q[1]-p[1]); return [(q[0]-p[0])/l,(q[1]-p[1])/l]; };
      const rims=at.map((p,i)=>{      // the corners are cut so both strokes meet
        const d0=i?way(i-1):closed?way(m-2):way(0), d1=i<m-1?way(i):closed?way(0):way(m-2), nx=-(d0[1]+d1[1]), ny=d0[0]+d1[0], k=T/Math.max(.45,(nx*nx+ny*ny)/2);
        const turn=([x,y])=>[(n-(text.length-1)/2)*4*size+x*Math.cos(loose)-y*Math.sin(loose),x*Math.sin(loose)+y*Math.cos(loose)-sink];
        return [turn([p[0]+nx*k,p[1]+ny*k]),turn([p[0]-nx*k,p[1]-ny*k])];
      });
      for (let i=0;i<m-1;i++) {
        const [[a,b],[c,d]]=[rims[i],rims[i+1]], f=(p,z)=>[p[0],p[1],z], side=(p,q)=>{ const x=q[1]-p[1], y=p[0]-q[0], l=Math.hypot(x,y)||1; add([f(p,0),f(q,0),f(q,deep),f(p,0),f(q,deep),f(p,deep)],[x/l,y/l,0]); };
        add([f(a,deep),f(b,deep),f(d,deep),f(a,deep),f(d,deep),f(c,deep)],[0,0,1]); side(b,d); side(c,a);
      }
    }
  });
  const shape=SHAPES[name]=new THREE.BufferGeometry();
  shape.setAttribute("position",new THREE.Float32BufferAttribute(spots,3)); shape.setAttribute("normal",new THREE.Float32BufferAttribute(normals,3));
  return name;
}

// ---------- From the plan to parts ----------

// What your own walls are made of. The rest of a building keeps its old look.
const SKINS={ wood:[timber,0x7a6750], plank:[timber,0xa38c68], brick:[bricks,0x8d5a47], concrete:[cement,0x9c9d95], metal:[tin,0x748082] };
const COVERS={
  wood:(x,z)=>repeat(4,k=>timber([0x8d734f,0x967b56,0x846a48][(k+x+z&7)%3],1.99,.07,.485,x,-.025,z-.75+k*.5)),
  tile:(x,z)=>repeat(4,k=>plainBox((k+(k>>1))%2?0x9fa79f:0xb9beb4,.985,.07,.985,x-.5+(k%2),-.025,z-.5+(k>>1))),
  concrete:(x,z)=>[cement(0x92938b,1.99,.07,1.99,x,-.025,z)],
  metal:(x,z)=>[steel(0x6c7674,1.98,.07,1.98,x,-.03,z),...sides.flatMap(s=>[steel(0x57605f,1.98,.02,.05,x,.012,z+s*.5),steel(0x57605f,.05,.02,1.98,x+s*.5,.012,z)])],
};

const houseRoll=(i,j,k)=>{ const v=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5; return v-Math.floor(v); };
function buildHouse(kind) {
  const layout=readPlan(kind), look=HOUSE_LOOKS[layout.plan.look], single=layout.floors.length===1, high=single&&look.high||STOREY, top=layout.floors[layout.floors.length-1].level;
  const made={}, into=name=>made[name]||=[];
  // One edge of a square as a place to put things: u along the wall, out toward the outside.
  const placer=(list,cx,cz,a,b)=>(make,c,u,y,w,h,d,out=0,tilt=0,joined)=>{ last=list; const part=b?make(c,w,h,d,cx+u*b,y,cz+out*b,0,0,tilt*b):make(c,d,h,w,cx+out*a,y,cz-u*a,-tilt*a,0,0); if (joined) part[6]=joined; list.push(part); };
  // The same for the inside of a room: out is away from the wall, toward you, and u still runs along it.
  const inward=(list,cx,cz,a,b,face)=>{ const put=placer(list,cx,cz,a,b); return (make,c,u,y,w,h,d,out=0,tilt=0,joined)=>put(make,c,u,y,w,h,d,-face-out-d/2*(d>.03?0:0),tilt,joined); };
  const rooms=new Map(), lookAt=(floor,i,j)=>{ const c=floor.room(i,j), key=floor.level+c; if (!rooms.has(key)) rooms.set(key,roomLook(kind,floor.level-layout.low,c)); return rooms.get(key); };
  let last=null; const seamless=()=>{ last[last.length-1][6]=true; };
  const shade=(c,k)=>c+[0,0x080706,-0x0b0a09,0x10100e][k&3];
  for (const floor of layout.floors) {
    const L=floor.level, name=part=>`${kind}:${L}:${part}`, under=L<0, wall=under?masonry:look.wall, wc=under?0x6b6860:look.c, tall=high, ground=into(name("floor")), low=into(name("low")), shell=into(name("shell"));
    let skin=wall, tone=wc, edge0=[0,0];
    const solid=(put,u,w,y0,y1)=>{ if (w<.02||y1-y0<.02) return; if (skin===timber) for (let y=y0;y<y1-.01;y+=.28) { const n=Math.round((y+tall*L)/.28), k=n*7+(edge0[0]*3+edge0[1]*5+(n%4===1?1:0)>>1)*(n%3===0?11:0); put(timber,shade(tone,k+(k>>2)),u,y+Math.min(.28,y1-y)/2,w+.012,Math.min(.285,y1-y),.2+.02*(n%2&1)); last[last.length-1][6]="ends"; last[last.length-1][7]=(n*29+(k&7)*13)%97; } else { put(skin,tone,u,(y0+y1)/2,w,y1-y0,.26); seamless(); }; };
    const isRoom=(i,j)=>floor.room(i,j), hole=(i,j)=>floor.hole&&((i===floor.hole.i&&j===floor.hole.j)||(i===floor.hole.i+floor.hole.a&&j===floor.hole.j+floor.hole.b));
    // Walls
    for (const [key,edge] of floor.edges) {
      const [i,j,side]=key.split(","), I=(edge0=[+i,+j])[0], J=+j, x=I*2+(side==="E"?1:0), z=J*2+(side==="S"?1:0);
      if (edge.type==="rail") {
        const g=placer(ground,x,z,side==="E"?1:0,side==="S"?1:0), flight=floor.plan.stairs&&layout.stairs.find(s=>s.level===L);
        const mine=flight&&[0,1].some(k=>[[0,0],[side==="E"?1:0,side==="S"?1:0]].some(([a,b])=>I+a===flight.i+flight.a*k&&J+b===flight.j+flight.b*k));
        if (!mine) { g(timber,look.trim,0,.95,2,.07,.09); g(timber,look.trim,0,.1,2,.05,.06); for (let k=0;k<6;k++) g(timber,shade(look.trim,k),k*.4-1,.5,.05,.85,.05); }
        continue;
      }
      if (edge.outer && look.own) continue;
      if (edge.outer) {
        const [a,b]=SIDE_WAY[edge.face], cut=into(name(edge.face)), parts=[], put=placer(parts,x,z,a,b), roll=houseRoll(I,J,L*3+a+b*2);
        [skin,tone]=SKINS[edge.style]||[wall,wc];
        const open=edge.type==="way", door=edge.door!==undefined?layout.doors.find(d=>d.n===edge.door):open?edge:null, street=edge.face==="S"||edge.face==="N"&&layout.plan.north;
        const shop=look.shop&&street&&L===0, inside=isRoom(I,J)||isRoom(I+(side==="E"?1:0),J+(side==="S"?1:0));
        const has=edge.window?edge.window!=="none" && !door && !under:!door && !under && !(edge.blind && !(shop && street)) && (shop&&inside!=="K" || look.glass==="tall"?(I+J)%2===0||shop:roll>.34);
        const own=edge.window && edge.window!=="none", win=!has?null:own?(edge.window==="wide"?{w:1.6,low:.72,top:2.4}:{w:1.05,low:.95,top:2.25}):shop?{w:1.7,low:.62,top:2.55}:look.glass==="wide"?{w:1.5,low:1.0,top:2.3}:look.glass==="tall"?{w:.9,low:1.2,top:3.7}:look.glass==="slit"?{w:1.6,low:1.7,top:2.2}:{w:1.05,low:.95,top:2.25};
        edge.seenWindow=!!win;
        const gate=door?.type==="gate" || open && !edge.hole, bare=edge.bare, dw=bare?1:gate?.94:DOOR_WIDE/2+.03, dh=bare?2.7:gate?2.36:DOOR_TALL+.03, gap=door?{w:dw*2,low:0,top:dh}:win;
        if (!gap) solid(put,0,2,0,tall); else { solid(put,-(1+gap.w/2)/2,1-gap.w/2,0,tall); solid(put,(1+gap.w/2)/2,1-gap.w/2,0,tall); solid(put,0,gap.w,0,gap.low); solid(put,0,gap.w,gap.top,tall); }
        if (win) {
          const y=(win.low+win.top)/2, h=win.top-win.low, t=look.trim, bars=win.w>1.2?3:2;
          for (const s of sides) put(timber,t,s*(win.w/2+.05),y,.12,h+.14,.34); put(timber,t,0,win.top+.06,win.w+.3,.13,.36); put(cement,STONE,0,win.low-.05,win.w+.26,.1,.44);
          if (look.home) {      // lamplight behind the glass: brighter at the top, and a dark curtain at each side
            const pane=placer(into(name("lit")),x,z,a,b);
            pane(plainBox,0xa8683a,0,y+h*.25,win.w*.72,h*.5,.02,.03); pane(plainBox,0x84482a,0,y-h*.25,win.w*.72,h*.5,.02,.03);
            for (const s of sides) pane(plainBox,0x4a2418,s*win.w*.43,y,win.w*.14,h,.02,.03);
          }
          put(plainBox,[0x222c2d,0x26312f,0x2d302c][Math.floor(roll*9)%3],0,y,win.w,h,.05); put(plainBox,0x3d4d4c,-win.w*.2,y+.1,win.w*.24,h*.66,.06,.004);
          if (roll>.7&&!shop&&!own) put(canvas,[0x7a705c,0x5f6a60,0x6f5648][Math.floor(roll*31)%3],win.w*.26,y,win.w*.42,h*.96,.02,-.05);
          for (let k=1;k<bars;k++) put(timber,t,win.w*(k/bars-.5),y,.05,h,.11); put(timber,t,0,win.top-(shop?.5:h*.45),win.w,.05,.11);
          if (edge.window==="barred") { for (let k=0;k<5;k++) put(steel,0x4b5250,k*.23-.46,y,.045,h+.1,.05,.17); for (const q of sides) put(steel,0x4b5250,0,y+q*h*.3,win.w+.1,.06,.05,.18); }
          if (own?edge.window==="boarded":!edge.fixed && Math.floor(roll*97)%7<look.boarded*.7) for (let k=0;k<3;k++) put(timber,[0x7d6b57,0x6d5a48,0x8a7a62][k],wobble(k+I,.05),win.low+.2+k*(h-.4)/2,win.w+.34,.2,.05,.2,wobble(k*3+J,8));
        }
        if (edge.hole) rubbleAt(put,skin===timber?0x6d5a48:0x807d74);
        else if (door && !bare) {
          const frame=under||look.home?look.trim:0xb9b3a0; for (const s of sides) put(timber,frame,s*(dw+.05),dh/2+.02,.15,dh+.06,.38); put(timber,frame,0,dh+.07,dw*2+.25,.15,.4); if (L===0) { put(cement,STONE,0,-.1,dw*2+.5,.12,.9,.62); put(plainBox,0x4a4034,0,-.03,dw*2-.1,.02,.55,.55); }
          if (!open) { put(steel,0x3a3f40,.0,dh+.36,.14,.2,.16,.24); put(steel,0x59605f,0,dh+.4,.34,.06,.34,.34); }
        }
        if (edge.worn && !door) wornAt(put,win,tall,skin===timber,roll);
        if (!under) { if (L===0 && !open) put(masonry,0x716f64,door?0:0,door?-.15:.1,2.02,door?.2:.5,.34); if (look.wall===timber||look.wall===cement) put(look.wall===timber?timber:cement,look.trim,0,tall-.05,2.02,.16,.32); else if (look.wall===bricks) put(cement,STONE,0,tall-.06,2.02,.14,.32); }
        shell.push(...parts); cut.push(...parts);
        const inner=placer(cut,x,z,a,b), mine=a+b>0?[I,J]:[I+(side==="E"?1:0),J+(side==="S"?1:0)], room=look.home?null:lookAt(floor,...mine), wallIn=inward(cut,x,z,a,b,.145), paper=(u,w,y0,y1)=>{ if (w>.03&&y1-y0>.03) { if (room && !under) return paintWall(wallIn,room,u,w,y0,y1); inner(canvas,under?0x64625a:look.inner,u,(y0+y1)/2,w,y1-y0,.02,-.145); seamless(); } };
        cut.push(b?plainBox(0x2e2b27,2.3,.03,.3,x,tall+.015,z):plainBox(0x2e2b27,.3,.03,2.3,x,tall+.015,z));
        if (!gap) paper(0,2,0,tall-.04); else { for (const s of sides) paper(s*(1+gap.w/2+.1)/2,.9-gap.w/2,0,tall-.04); paper(0,gap.w,0,gap.low-.02); paper(0,gap.w,gap.top+.12,tall-.04); }
        inner(timber,look.trim,0,.09,door?.01:2,.17,.05,-.15); if (edge.worn && !door) wornInside(inner,!!win,roll);
        if (room && win) { curtainsAt(wallIn,room,win); if (roll>.5 && !shop && !floor.blocks.some(([p,q,w,d])=>Math.abs(p-x+a*.6)<w+.5 && Math.abs(q-z+b*.6)<d+.5)) HANGINGS.radiator(wallIn); }
        else if (room && !door && !edge.bare && !open) hangOn(wallIn,room,houseRoll(I+3,J+5,L+a*2+b));
        if (!door) placer(ground,x,z,a,b)(wall===timber?cement:wall,wall===timber?0x716f64:wc,0,.14,2.2,.32,.2);
        continue;
      }
      // Inside: the lower metre always shows, the rest only when it is not in your way.
      const tops=into(name(side==="S"?"X"+J:"Z"+I)), lowPut=placer(low,x,z,side==="E"?1:0,side==="S"?1:0), topPut=placer(tops,x,z,side==="E"?1:0,side==="S"?1:0), [mk,c]=SKINS[edge.style]||(under?[masonry,0x64625a]:[canvas,look.inner]);
      const p=side==="E"?1:0, q=side==="S"?1:0, own=edge.style||look.home||under, here=!own && isRoom(I,J) && lookAt(floor,I,J), there=!own && isRoom(I+p,J+q) && lookAt(floor,I+p,J+q);
      const faces=own?[]:[[here,p,q],[there,-p,-q]].filter(f=>f[0]).map(([room,a,b])=>[room,inward(low,x,z,a,b,.075),inward(tops,x,z,a,b,.075)]);
      const span=(u,w)=>{ lowPut(own?mk:plainBox,own?c:0x57524a,u,.5,w,1,.14); seamless(); lowPut(plainBox,0x2e2b27,u,1.005,w,.012,.185); lowPut(timber,look.trim,u,.09,w,.16,.2); topPut(own?mk:plainBox,own?c:0x57524a,u,(1+tall-.06)/2,w,tall-1.06,.14); seamless(); topPut(plainBox,0x2e2b27,u,tall-.045,w,.03,.19);
        for (const [room,lowIn,topIn] of faces) { const s=Math.sign(room===here?1:-1); paintWall(lowIn,room,u*s*(faces.length?1:1),w,0,1); paintWall(topIn,room,u*s,w,1,tall-.06); } };
      if (edge.type==="wall") { span(0,2.12); for (const [room,,topIn] of faces) hangOn((make,c,u,y,w,h,d,out,tilt)=>y-h/2>.98 && topIn(make,c,u,y,w,h,d,out,tilt),room,houseRoll(I+(room===here?1:9),J+7,L+p*3)); if (edge.worn) for (const s of sides) { const roll=houseRoll(I,J,L+s); lowPut(plainBox,0x3d362d,roll-.5,.45+roll*.3,.5+roll*.3,.34,.012,s*.078); topPut(plainBox,0x453d33,.4-roll,1.7+roll*.4,.4+roll*.4,.5,.012,s*.078); } }
      else if (edge.hole) { for (const s of sides) span(s*.86,.4); rubbleAt(lowPut,0x6d5a48); }
      else {
        const leaf=edge.type==="door" && edge.half<.9, w=leaf?DOOR_WIDE/2+.03:.93, h=leaf?DOOR_TALL+.03:2.28, side=1.06-w-.1;
        for (const s of sides) { if (leaf) span(s*(1.06+w+.1)/2,side); lowPut(timber,look.trim,s*(w+.055),.5,.11,1,.2); topPut(timber,look.trim,s*(w+.055),(1+h)/2,.11,h-1,.2); }
        topPut(timber,look.trim,0,h+.06,w*2+.22,.12,.2); topPut(mk,c,0,(h+.12+tall-.06)/2,leaf?w*2+.22:2.12,tall-h-.18,.14);
      }
    }
    // Corner posts, where a wall turns
    if (!look.own) for (let i=layout.i0-1;i<layout.w;i++) for (let j=layout.j0-1;j<layout.d;j++) {
      const n=[isRoom(i,j),isRoom(i+1,j),isRoom(i,j+1),isRoom(i+1,j+1)].map(Boolean), many=n.filter(Boolean).length;
      if (!many||many===4||(many===2&&n[0]!==n[3])) continue;
      const mk=under?masonry:look.wall===timber||look.wall===tin?timber:look.wall===bricks?masonry:cement, post=mk(under?0x6b6860:look.wall===cement?look.c:look.wall===bricks?0x77736a:look.trim,.34,tall+.02,.34,i*2+1,tall/2,j*2+1);
      shell.push(post);
      for (const face of "NESW") { const [a,b]=SIDE_WAY[face]; if (n.some((room,k)=>room&&!n[a?k^1:k^2]&&(a?(k%2?1:-1)===a:(k>1?1:-1)===b))) into(name(face)).push(post); }
      ground.push(mk(0x716f64,.3,.3,.3,i*2+1,.14,j*2+1));
    }
    // Floors
    floor.squares.forEach(([i,j,r])=>{
      if (hole(i,j)) return;
      const x=i*2, z=j*2, tiled=under||(layout.floors[L-layout.low].plan.tiles||"").includes(r)||!look.planks, boards=(layout.floors[L-layout.low].plan.boards||"").includes(r);
      ground.push(cement(L?0x5f5a50:0x6e6c65,2.0,L?.16:.5,2.0,x,L?-.14:-.31,z));
      const cover=COVERS[floor.covers?.get(i+","+j)];
      if (cover) return void ground.push(...cover(x,z));
      if (look.own) return;
      if (!under && !look.home) {
        const room=lookAt(floor,i,j), f=room.look.floor;
        ground.push(...room.carpet && f==="boards"?FLOORS.carpet(x,z,{tones:[room.carpet,mixColor(room.carpet,0x2c2820,.05)]}):FLOORS[f](x,z,room,look),...litterOn(x,z,room,i,j));
        return;
      }
      if (under) return void ground.push(["box",0x7a786f,[2,.06,2],[x,-.03,z],[0,0,0],"concrete","flat"],...litterOn(x,z,{type:"store",seed:L*9+5},i,j));
      ground.push(...FLOORS.boards(x,z,null,look));
      if (houseRoll(i,j,5)>.7) ground.push(...repeat(3,k=>["rockS",[0x807d74,0x6d5a48][k%2],[.16,.09,.14],[x+wobble(i+k*3,.8),.03,z+wobble(j+k*5,.8)],[0,k*50,0],"stone"]));
    });
    // The flight of stairs, with a handrail on each side
    if (floor.plan.stairs) {
      const s=layout.stairs.find(s=>s.level===L), sx=s.i*2-s.a, sz=s.j*2-s.b, at=t=>[sx+s.a*t*4,sz+s.b*t*4], n=12, go=(make,c,l,h,w,t,y,off,tilt=0)=>{ const [x,z]=at(t); ground.push(s.a?make(c,l,h,w,x,y,z+off,0,0,tilt*s.a):make(c,w,h,l,x+off,y,z,-tilt*s.b,0,0)); };
      for (let k=0;k<n;k++) { const y=(k+1)*STOREY/n; go(timber,shade(look.planks||0x6d5a48,k),.38,.06,1.72,(k+.5)/n,y-.05,0); go(timber,0x4f4335,.04,.24,1.7,(k+.04)/n,y-.17,0); }
      const lean=Math.atan2(STOREY,4)*57.3, long=Math.hypot(STOREY,4);
      for (const o of sides) { go(timber,look.trim,long,.3,.07,.5,STOREY/2-.12,o*.88,lean); go(timber,look.trim,long*.99,.07,.08,.5,STOREY/2+.86,o*.88,lean); for (let k=0;k<8;k++) go(timber,shade(look.trim,k),.05,.86,.05,(k+.5)/8,(k+.5)/8*STOREY+.44,o*.88); }
    }
    // Roofs
    if (!under && !look.own) roofOver(layout,look,floor,high,shell,shade);
  }
  if (!look.own) dress(layout,look,high,name=>into(`${kind}:${name}:shell`));
  Object.assign(MODELS,made);
}
// Damage that you can mend: boards gone, plaster off, and what fell down.
function wornAt(put,win,tall,boards,roll) {
  for (let k=0;k<3;k++) { const u=win?(k%2?-.8:.8):roll*1.4-.7+k*.2, y=[.75,1.55,tall-.6][k]+roll*.2; put(plainBox,0x241f1a,u,y,win?.32:.5+roll*.4,boards?.24:.34,.02,.135,k*4-3); }
  if (boards) put(timber,0x6d5a48,win?.8:roll-.4,.62,.16,1.3,.05,.24,9); else for (let k=0;k<4;k++) put(masonry,[0x77736a,0x6b665c][k%2],k*.42-.7,.08,.26,.16,.2,.4+(k%2)*.18);
}
function wornInside(put,win,roll) {
  for (let k=0;k<2;k++) put(plainBox,[0x3d362d,0x4a4136][k],win?(k?-.78:.78):roll*1.1-.6+k*.5,.7+k*1.2,win?.3:.6,.5-k*.12,.012,-.158);
}
function rubbleAt(put,c) {
  for (const s of sides) for (let k=0;k<5;k++) put(plainBox,[c,c-0x0f0e0c,c+0x0a0908][k%3],s*(.62+(k%2)*.1),.24+k*.46,.2+(k%3)*.13,.44,.22,0,s*k*3);
  for (let k=0;k<6;k++) put(masonry,[c,0x6b665c][k%2],k*.3-.75,.06,.24,.14,.2,(k%3)*.28-.25);
}
const roofBit=(c,w,d,x,up,z,turn,high,surface="concrete")=>["flat",c,[w,1,d],[x,high+.113+up,z],[0,turn,0],surface];
function roofOver(layout,look,floor,high,out,shade) {
  const L=floor.level, above=layout.floors[L-layout.low+1], was=layout.floors[layout.floors.length-1].level-(layout.raised||0), tops=(look.tops||[]).map(t=>({...t,level:t.level===was?was+(layout.raised||0):t.level,j:layout.plan.north?layout.baseD-t.j-t.d:t.j})).filter(t=>t.level===L), c=look.roof;
  const bare=(i,j)=>floor.room(i,j)&&!above?.room(i,j), pitched=(i,j)=>tops.some(t=>i>=t.i&&j>=t.j&&i<t.i+t.w&&j<t.j+t.d);
  for (let i=layout.i0;i<layout.w;i++) for (let j=layout.j0;j<layout.d;j++) {
    if (!bare(i,j)) continue;
    const x=i*2, z=j*2, roll=houseRoll(i,j,L+20);
    if (pitched(i,j)) { out.push(plainBox(0x2a2520,2.02,.06,2.02,x,high-.03,z)); continue; }
    out.push(["box",mixColor(c,0x3a3a37,.42),[2.02,.18,2.02],[x,high+.02,z],[0,0,0],"tar","flat"]);
    // Tar strips with their seams, patches, moss along the edge and grit that the rain washed together.
    for (const s of [-.5,.5]) out.push(roofBit(0x2f302e,2.02,.05,x,.0,z+s,0,high)); if (houseRoll(i,j,71)>.5) out.push(roofBit(0x33342f,.05,2.02,x+houseRoll(j,i,72)-.5,.001,z,0,high));
    if (houseRoll(i,j,73)>.62) out.push(roofBit(mixColor(c,0x1f201e,.62),1.1+houseRoll(i,j,74),.8,x,.004,z,houseRoll(i,j,75)>.5?90:4,high));
    if (houseRoll(i,j,76)>.55) for (let k=0;k<4;k++) out.push(Object.assign(roofBit([0x55573f,0x4b4e3a,0x5c5845][k%3],.2+.24*houseRoll(k,i,77),.16+.2*houseRoll(k,j,78),x+(houseRoll(i,k,79)-.5)*1.5,.006+k*.001,z+(houseRoll(j,k,80)-.5)*1.5,k*50+i*20,high,"cloth"),{0:"disc"}));
    if (houseRoll(i,j,81)>.7) for (let k=0;k<6;k++) out.push(["rockS",[0x7b786f,0x65635b][k%2],[.09,.05,.08],[x+(houseRoll(k,i,82)-.5)*1.7,high+.13,z+(houseRoll(k,j,83)-.5)*1.7],[0,k*50,0],"stone"]);
    for (const side of "NESW") { const [a,b]=SIDE_WAY[side]; if (floor.room(i+a,j+b)) continue;
      const own=floor.room(i,j)===NEW_ROOM && !L; out.push(own?timber(shade(SKINS.plank[1],i+j),a?.24:2.26,.5,b?.24:2.26,x+a,high+.33,z+b):look.wall===timber?timber(look.c,a?.24:2.26,.5,b?.24:2.26,x+a,high+.33,z+b):look.wall(look.c,a?.26:2.26,.5,b?.26:2.26,x+a,high+.33,z+b),cement(STONE,a?.38:2.36,.1,b?.38:2.36,x+a,high+.62,z+b)); }
    if (roll<.1 && luckOf(i*31+j*17+L)>.5) out.push(steel(0x7d837d,1.2,.75,.95,x,high+.5,z),["tube",0x33393a,[.74,.06,.74],[x,high+.89,z],[0,0,0],"metal"],steel(0x59605f,.3,.24,1.1,x+.7,high+.24,z+.1));
    else if (roll>.1 && roll<.2) out.push(pipe(0x6a706e,.2,.95,x+.3,high+.55,z-.3),["cone",0x59605f,[.42,.2,.42],[x+.3,high+1.08,z-.3],[0,0,0],"metal"]);
    else if (roll<.245) out.push(steel(0x59605f,1.5,.3,1.2,x,high+.22,z),...repeat(3,k=>plainBox(k===1?0x1d2424:0x39494a,.44,.05,1.06,x+k*.48-.48,high+.4,z,k===1?0:5)),...repeat(2,k=>steel(0x6a706e,.05,.07,1.2,x+k*.48-.24,high+.41,z)));
    else if (roll<.33 && roll>.28) out.push(steel(0x757c78,.6,.42,2.02,x,high+.42,z),steel(0x59605f,.66,.05,.1,x,high+.65,z-.6),steel(0x59605f,.66,.05,.1,x,high+.65,z+.6),...sides.map(s=>steel(0x4b504d,.08,.2,.08,x+s*.2,high+.16,z)));
    else if (roll<.28) out.push(canvas(0x5f6a5e,1.6,.05,1.3,x,high+.13,z,0,roll*200),...sides.map(s=>timber(0x6d5a48,.1,.08,1.3,x+s*.6,high+.18,z,0,roll*200)));
    for (let k=0;k<7;k++) if (houseRoll(i,j,k+31)>.55) out.push(canvas([0x4f5236,0x5a4f3c,0x6b5a3c][k%3],.13+.08*(k%3),.02,.09+.05*(k%2),x+(houseRoll(i,j,k+50)-.5)*1.8,high+.125,z+(houseRoll(j,i,k+60)-.5)*1.8,wobble(k,9),i*40+k*70,wobble(k+3,9)));
  }
  for (const t of tops) {
    const alongX=t.along==="x", cx=t.i*2+t.w-1, cz=t.j*2+t.d-1, long=(alongX?t.w:t.d)*2, half=(alongX?t.d:t.w), reach=half+.4, rise=t.rise, slope=Math.hypot(rise,reach), lean=Math.atan2(rise,reach)*57.3, tall=high;
    // len: along the ridge, run: down the slope
    const put=(make,c,len,thick,run,at,y,across,tilt=0,wob=0)=>out.push(alongX?make(c,len,thick,run,cx+at,y,cz+across,tilt,0,wob):make(c,run,thick,len,cx+across,y,cz+at,wob,0,-tilt));
    for (const s of sides) {
      const drop=y=>tall+rise*(1-y);
      put(plainBox,0x26211c,long+.1,.05,slope-.1,0,tall+rise/2-.05,s*reach/2,s*lean);
      if (t.tin) { const n=Math.ceil((long+.7)/1.08); for (let i=0;i<n;i++) { const k=(i*5+(s>0?1:2))%7===0?2:i%2; put(tin,[c,c+0x0a0908,0x74503c][k],1.12,.05,slope,(i-(n-1)/2)*1.05,tall+rise/2+.05+(i%2)*.02,s*reach/2,s*lean,wobble(i,.7)); } }
      else {
        put((c,w,h,d,x,y,z,rx,ry,rz)=>["box",c,[w,h,d],[x,y,z],[rx,ry,rz],"shingle","whole"],c,long+.8,.07,slope+.12,0,tall+rise/2+.045,s*(reach/2+.03),s*lean);
        // A few have slid down and stick out.
        for (let i=0;i<Math.round(long*.9);i++) { const f=.08+.86*houseRoll(i,s+5,L+61), at=(houseRoll(i,s+8,L+62)-.5)*long; put(timber,mixColor(c,0x2a2723,.35*houseRoll(i,s,L+63)),.3,.022,.2,at,drop(f)+.10,s*reach*f,s*lean+wobble(i,9),wobble(i+3,16)); }
      }
      put(timber,look.trim,long+.86,.16,.12,0,tall-.05,s*(reach+.01));
      put(steel,0x59605f,long+.8,.1,.14,0,tall-.0,s*(reach+.1));
    }
    put(t.tin?steel:timber,t.tin?0x59605f:look.trim,long+.86,.1,.36,0,tall+rise+.08,0);
    // The gable ends
    for (const s of sides) { const n=Math.round(rise/.28); for (let i=0;i<n;i++) put(look.wall===tin?tin:look.wall===timber?timber:look.wall,look.wall===timber?shade(look.c,i*3):look.c,.2,.285,2*half*(1-(i+.5)/n),s*(long/2),tall+.14+i*.28,0);
      for (const o of sides) put(timber,look.trim,.1,.16,slope+.1,s*(long/2+.38),tall+rise/2+.02,o*reach/2,o*lean);
      if (rise>1.8) { put(plainBox,0x222c2d,.24,.8,.7,s*(long/2),tall+rise*.36,0); for (const o of sides) put(timber,look.trim,.28,.95,.09,s*(long/2),tall+rise*.36,o*.4); put(timber,look.trim,.28,.09,.9,s*(long/2),tall+rise*.36+.45,0); put(timber,look.trim,.28,.09,.9,s*(long/2),tall+rise*.36-.45,0); } }
  }
}
// Signs, awnings, balconies, the tower, chimneys: what makes one building different from the next.
function dress(layout,look,high,shellOf) {
  if (look.home) return dressHome(layout,look,high,shellOf);
  const main=layout.front||layout.doors.find(d=>d.type!=="door"), [a,b]=SIDE_WAY[main.side], out=shellOf(0), north=layout.plan.north, flipJ=j=>north?layout.baseD-1-j:j;
  const put=(make,c,u,y,w,h,d,o=0,tilt=0)=>out.push(b?make(c,w,h,d,main.x+u*b,y,main.z+o*b,tilt*b,0,0):make(c,d,h,w,main.x+o*a,y,main.z-u*a,0,0,-tilt*a));
  if (look.sign) {
    const [text,back,ink]=look.sign, size=look.balconies?.075:.135, wide=text.length*4*size+.5, top=(look.tops||[]).find(t=>t.level===0), eave=top && (top.along==="x")===(b!==0), y=look.balconies?2.82:!top?high+.42:eave?high+.72:high-.35, out2=eave?.62:top?.5:0;      // over the gutter, or under the gable
    if (eave) for (const s of sides) put(steel,0x3a3f40,s*wide*.36,high+.3,.06,.9,.06,out2+.12);
    put(steel,0x3a3f40,0,y,wide+.12,5*size+.42,.08,.2+out2); put(plainBox,back,0,y,wide,5*size+.3,.1,.21+out2);
    out.push([lettering(text,size),ink,[1,1,1],[main.x+(.262+out2)*a,y,main.z+(.262+out2)*b],[0,b>0?0:b<0?180:a*90,0],"metal"]);
  }
  if (look.awning) { const n=9; for (let i=0;i<n;i++) { const c=i%2?0x9a937e:look.awning, u=(i-4)*.86; put(canvas,c,u,2.72+wobble(i,.02),.86,.05,1.3,.75,20); put(canvas,c,u,2.42,.86,.22-.05*(i%3),.04,1.36); } for (const s of sides) put(steel,0x59605f,s*3.8,2.5,.05,.05,1.2,.7,-18); }
  if (look.balconies) for (const L of [1,2]) for (const u of [-3,3]) {
    const list=shellOf(L), p=(make,c,du,y,w,h,d,o)=>list.push(make(c,w,h,d,main.x+(u+du)*b,y,main.z+o*b));
    p(cement,0x7f7d74,0,-.05,1.9,.14,1.1,.62); for (const k of repeat(9,i=>i*.23-.92)) p(steel,0x33393a,k,.5,.035,1,.035,1.12); p(steel,0x33393a,0,1.0,1.9,.05,.05,1.12); for (const s of sides) { p(steel,0x33393a,s*.93,1.0,.05,.05,1.0,.62); p(steel,0x33393a,s*.93,.5,.04,1,.04,.7); }
    if (L===1&&u>0) { p(canvas,0x8b8674,.2,.72,.7,.6,.03,1.16); p(canvas,0x5f6a60,-.5,.8,.45,.42,.03,1.16); }
  }
  if (look.mast) { const list=shellOf(1), x=(layout.baseW-1)*2-.6, z=flipJ(0)*2; for (const s of sides) for (const t of sides) list.push(steel(0x6a706e,.07,6.4,.07,x+s*.3,high+3.2,z+t*.3,-t*2.4,0,s*2.4)); for (let i=0;i<7;i++) list.push(steel(0x6a706e,.7-.05*i,.05,.05,x,high+.6+i*.85,z+.28),steel(0x6a706e,.05,.05,.7-.05*i,x+.28,high+.6+i*.85,z)); list.push(["ball",0x9a9e96,[1.5,.4,1.5],[x,high+4.4,z+.5],[62,0,0],"metal"],steel(0xc9682c,.16,.2,.16,x,high+6.5,z)); }
  if (look.dish) out.push(pipe(iron,.16,3,1,high+1.5,1),["ball",0x8d8f88,[2.4,.6,2.4],[1,high+3.2,1],[34,30,0],"metal"],pipe(iron,.05,1.2,1.3,high+3.6,1.4,40),...repeat(3,i=>pipe(0x6a706e,.05,2.6+i*.5,(layout.baseW-1)*2-.4-i*.4,high+1.3+i*.25,.2)));
  if (look.chimney) { const [i,j]=look.chimney, x=i*2+(i>2?1.35:0), z=flipJ(j)*2-(i>2?0:1.35)*(north?-1:1), tall=high*layout.floors.length+2.9; out.push(bricks(0x6b4538,.95,tall,.75,x,tall/2-.2,z),cement(0x6f6d66,1.1,.14,.9,x,tall-.2,z),...sides.map(s=>["tube",0x6b4538,[.26,.4,.26],[x+s*.22,tall+.05,z],[0,0,0],"brick"])); }
  if (look.porch) {
    const x=7, z=flipJ(4)*2, f=north?-1:1;
    out.push(cement(0x6e6c65,3.9,.4,2.0,x,-.26,z),...repeat(5,i=>timber([0x6d5a48,0x75644e][i%2],3.9,.05,.38,x,-.03,z-.78+i*.39)),...[5.3,8.8].map(px=>timber(look.trim,.16,1.0,.16,px,.5,z+f*.85)),
      ...repeat(2,i=>timber(look.roof+[0,0x080706][i],2.6,.06,.46,6,2.98-.1*i,z+f*(-.72+i*.38),f*13)),...sides.map(s=>timber(look.trim,.09,.09,.9,6+s*1.15,2.72,z-f*.55,f*28)),...repeat(5,i=>timber(look.trim,.05,.7,.05,8.8,.36,z-.75+i*.35)),timber(look.trim,.08,.07,1.8,8.8,.75,z));
  }
  if (look.tower) {
    const x=4, z=14, w=2.5, tall=9.6, t=look.trim;
    for (let y=high-.1,n=0;y<tall;y+=.28,n++) { if (y>7.4&&y<8.9) continue; for (const s of sides) out.push(timber(look.c+[0,0x080706,-0x0b0a09,0x10100e][(n*3+(n>>2))%4],w,.285,.2,x,y+.14,z+s*w/2),timber(look.c+[0x080706,0,0x10100e,-0x0b0a09][n%4],.2,.285,w,x+s*w/2,y+.14,z)); }
    for (const s of sides) for (const q of sides) out.push(timber(t,.3,tall-high+.3,.3,x+s*w/2,(tall+high)/2,z+q*w/2));
    out.push(timber(t,w+.3,.14,w+.3,x,7.4,z),timber(t,w+.3,.14,w+.3,x,8.95,z),["cone",0x7a6236,[1.3,1.0,1.3],[x,8.3,z],[0,0,0],"metal"],["tube",0x7a6236,[1.3,.14,1.3],[x,7.8,z],[0,0,0],"metal"],timber(t,w+.7,.16,w+.7,x,tall+.08,z));
    out.push(["cone",look.roof,[4.3,3.4,4.3],[x,tall+1.8,z],[0,0,0],"wood"]);
    out.push(timber(0x4f3d2d,.12,1.5,.12,x,tall+4.0,z),timber(0x4f3d2d,.8,.12,.12,x,tall+4.2,z));
  }
}

MODELS.camp=landmark("camp");

// ---------- Drawing ----------

const builtHouses=new Set(), waitingModels=new Map();      // kind of building -> the models it still needs
let modelTurn=false;                     // every other frame, so a slow phone catches its breath
let indoors=0;                           // 0 outside, 1 inside a building: the camera comes a little closer
function houseModels(kind) {
  if (builtHouses.has(kind)) return;
  builtHouses.add(kind);
  buildHouse(kind);
  if (kind.includes("@")) return;
  const list=[]; waitingModels.set(kind,list);
  for (const name in MODELS) if (name.startsWith(kind+":")) list[name.endsWith(":shell")?"unshift":"push"](name);      // what you see from far away first
}
// The shapes of a building are made a few at a time while you walk toward it, so nothing hitches.
function prepareHouses(at) {
  const around=sitesAround(at.x,at.z,options.distance+45).flatMap(s=>s.house||[]);
  for (const h of around) if (!builtHouses.has(h.kind) && Math.hypot(h.x-at.x,h.z-at.z)<options.distance+45) { houseModels(h.kind); return; }
  if (!waitingModels.size || !(modelTurn=!modelTurn)) return;
  // The outside of every building in sight, and the inside only of those you could walk into soon.
  let next=null, least=Infinity;
  for (const h of around) {
    const list=waitingModels.get(h.kind); if (!list) continue;
    const far=Math.hypot(h.x-at.x,h.z-at.z)-Math.max(h.wide,h.deep), inside=!list[0].endsWith(":shell");
    if (far<(inside?13:options.distance+45) && far+(inside?30:0)<least) { least=far+(inside?30:0); next=h.kind; }
  }
  if (!next) return;
  const list=waitingModels.get(next);
  geometryOf(list.shift());
  if (!list.length) waitingModels.delete(next);
}
// Two slim bars, like a mark that somebody painted: easy to find, and not a toy.
MODELS.doorArrow=sides.flatMap(s=>[["box",0x1c1a16,[.22,.84,.04],[s*.24,.0,-.03],[0,0,s*-46],"plain"],["box",0xe0cb92,[.14,.74,.04],[s*.24,.0,0],[0,0,s*-46],"plain"]]);
// Shapes of buildings that are far behind you are given back, so a long trip doesn't fill the phone's memory.
const FORGET_FAR=170;
function forgetHouses(at) {
  const near=new Set(sitesAround(at.x,at.z,FORGET_FAR).flatMap(s=>s.house?[s.house.kind]:[]));
  for (const kind of builtHouses) {
    if (near.has(kind) || kind.includes("@") || homeHouse()?.kind===kind) continue;
    const gone=new Set(Object.keys(MODELS).filter(n=>n.startsWith(kind+":")));
    if ([...sameModel.values()].some(n=>gone.has(n))) continue;      // a changed building still uses parts of it
    for (const name of gone) {
      geometries[name]?.dispose(); delete geometries[name]; delete MODELS[name];
      const batch=batches.get(name);
      if (batch) { scene.remove(batch); batch.dispose(); batches.delete(name); }
    }
    builtHouses.delete(kind); waitingModels.delete(kind);
    return;                              // one kind at a time
  }
}
// After a change most parts of a building are still the same: those keep their model, the others are made new.
const sameModel=new Map();
function renewModels(house) {
  const {kind,oldKind:old}=house, part=(k,name)=>name.slice(k.length), names=k=>[...Object.keys(MODELS),...sameModel.keys()].filter(n=>n.startsWith(k+":")), real=n=>sameModel.get(n)||n;
  house.oldKind=null;
  const was=names(old), used=new Set();
  for (const name of names(kind)) {
    const before=real(old+part(kind,name));
    if (kind.includes("@") && MODELS[before] && before!==name && JSON.stringify(MODELS[before])===JSON.stringify(MODELS[name])) { sameModel.set(name,before); delete MODELS[name]; }
    used.add(real(name));
  }
  for (const name of was) {
    const model=real(name);
    sameModel.delete(name);
    if (!model.includes("@") || used.has(model)) continue;
    delete MODELS[model]; geometries[model]?.dispose(); delete geometries[model];
    const batch=batches.get(model);
    if (batch) { scene.remove(batch); batch.dispose(); batches.delete(model); }
  }
  builtHouses.delete(old.includes("@")?old:"");
}
function drawHouse(house,hero,dt) {
  const {plan,kind,ox,oz}=house, at=flatX(hero.x), base=house.home?HOME_FLOOR:landHeight(house.x,house.z)+SILL, mine=siteInside(hero.x,hero.z)===house, level=levelOf(hero.x);
  if (!mine && !onScreen(house.x,base+3,house.z,Math.hypot(house.wide,house.deep)+12)) return;
  houseModels(kind);
  if (house.oldKind) renewModels(house);
  const show=(l,part)=>{ const full=`${kind}:${l}:${part}`, name=sameModel.get(full)||full; if (MODELS[name]) setDown(name,ox,base+l*STOREY,oz,0); };
  const seen=seenIn(house), beside=d=>{ const [a,b]=SIDE_WAY[d.side], i=(d.x-a)/2, j=(d.z-b)/2; return seen.has(cellOf(i,j)) || seen.has(cellOf(i+a,j+b)); };
  const doorsOf=(l,all=true)=>{ for (const d of plan.doors) if (d.level===l && (all || d.outer || beside(d)) && !(d.outer && plan.plan.look==="cabin0")) drawDoor(house,d,base+l*STOREY,dt); };
  const lines=(l,test)=>{ for (let j=plan.j0;j<plan.d;j++) if (test(0,j*2+1)) show(l,"X"+j); for (let i=plan.i0;i<plan.w;i++) if (test(i*2+1,0,1)) show(l,"Z"+i); };
  if (!mine) {
    for (const f of plan.floors) if (f.level>=0) show(f.level,"shell");
    if (house.home && night>.12) for (const f of plan.floors) show(f.level,"lit");
    doorsOf(0);
    // A door on the far side is hidden by its own building. When you are near, an arrow over the roof shows where it is.
    for (const d of plan.doors) if (d.outer && !d.level && !house.home && !doorOpenAt(house,d.n)) {
      const [a,b]=SIDE_WAY[d.side], x=ox+d.x, z=oz+d.z;
      if (towardEye(a,b)>-.35 || Math.hypot(x-at,z-hero.z)>13) continue;
      const i=(d.x-a)/2, j=(d.z-b)/2, floors=plan.floors.filter(f=>f.level>=0 && f.room(i,j)).length;
      instance("doorArrow",x,base+floors*STOREY+1.5+Math.sin(performance.now()/500)*.12,z,lens.yaw);
    }
    if (houseOpen(house) && Math.hypot(house.x-at,house.z-hero.z)<22) { show(0,"floor"); show(0,"low"); lines(0,()=>true); darkenHouse(house,0,base); }
    return;
  }
  for (let l=0;l<level;l++) { show(l,"shell"); if (l===0) doorsOf(0); }
  if (level>0) { show(level-1,"floor"); show(level-1,"low"); }
  show(level,"floor"); show(level,"low"); doorsOf(level,false);
  if (!level && plan.plan.look!=="cabin0") drawExits(house,base,seen);
  darkenHouse(house,level,base+level*STOREY);
  for (const side of "NESW") { const [a,b]=SIDE_WAY[side]; if (!(towardEye(a,b)>.35)) show(level,side); }
  const lx=at-ox, lz=hero.z-oz;
  // An inner wall stands high behind you, but not when you can look into the room behind it: then its lower part is enough.
  const {edges}=floorOf(house,level), hides=(side,n)=>{ const eye=side==="E"?lens.toEyeX:lens.toEyeZ, back=n+(eye>0?0:1); if (Math.abs(eye)<.3) return false;
    for (let k=side==="E"?plan.j0:plan.i0;k<(side==="E"?plan.d:plan.w);k++) if (edges.has(side==="E"?n+","+k+",E":k+","+n+",S") && seen.has(side==="E"?cellOf(back,k):cellOf(k,back))) return true; return false; };
  lines(level,(x,z,z2)=>z2?(x-lx)*lens.toEyeX<.25 && !hides("E",(x-1)/2):(z-lz)*lens.toEyeZ<.25 && !hides("S",(z-1)/2));
  for (const [model,i,j,side] of floorOf(house,level).plan.stuff) { const s=standAt(model,i,j,side); if (!roomSeen(house,ox+s.x+level*PAGE,oz+s.z)) continue; instance(stocked(house,model),ox+s.x,base+level*STOREY,oz+s.z,s.yaw); }
}
// Ivy hangs from some of the walls.
function houseIvy(house,y) {
  house.ivy||=[...house.plan.floors.find(f=>f.level===0).edges].flatMap(([key,e])=>{
    if (!e.outer || e.type!=="wall") return [];
    const [i,j,side]=key.split(","), [a,b]=SIDE_WAY[e.face], roll=houseRoll(+i,+j,house.name.length);
    return roll<.2?[[i*2+(side==="E"?1:0)+a*.17,2.6+roll*3,j*2+(side==="S"?1:0)+b*.17,LEAF_YAW[e.face],.7+roll]]:[];
  });
  for (const [x,up,z,yaw,size] of house.ivy) instance("ivy",house.ox+x,y+up,house.oz+z,yaw,size);
}
const nearFloor=(house,x,z)=>[[.4,0],[-.4,0],[0,.4],[0,-.4]].some(([a,b])=>siteInside(x+a,z+b));
// A lamp still burns over the front door of each building.
function houseLamp(house) {
  const d=house.plan.front||house.plan.doors.find(d=>d.type!=="door"), [a,b]=SIDE_WAY[d.side];
  return [house.ox+d.x+a*.45,landHeight(house.x,house.z)+SILL+DOOR_TALL+.36,house.oz+d.z+b*.45];
}
