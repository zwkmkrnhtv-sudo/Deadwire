// Tests for outposts on rich places (outposts.js). tests.js runs them.

function testOutposts({test,expect,run,still,freshGame}) {
  const at=id=>{ const d=depositById[id]; Object.assign(game.hero,{x:d.x,z:d.z+8,hp:100,hunger:100}); growLand(); return d; };
  const ready=()=>{ freshGame(); game.homes={}; game.zombies=[]; for (const t in TECHS) game.learned.add(t); };
  const rich=()=>{ game.slots=emptySlots(24); receive({...priceOf("outpostMast")}); receive({wrench:1}); };
  const raise=id=>{ const d=at(id); for (const k of game.nodes.keys()) { const [a,b]=k.split(",").map(Number); if (Math.hypot(a*2-d.x,b*2-d.z)<14) game.nodes.delete(k); } rich(); for (let j=3;j<7;j++) for (let i=-4;i<5;i++) { const cx=Math.round(d.x/2)+i, cz=Math.round(d.z/2)+j; if (canPlace("outpostMast",cx,cz) && placePiece("outpostMast",cx,cz)) return "post:"+cx+","+cz; } return null; };
  const put=(kind,x,z,more={})=>{ const cx=Math.round(x/2), cz=Math.round(z/2), p={kind,cx,cz,x:cx*2,z:cz*2,angle:0,wait:0,rotation:0,hp:healthOf(kind),maxHp:healthOf(kind),...(SETTINGS.pieces[kind].slots?{slots:emptySlots(SETTINGS.pieces[kind].slots)}:{}),...more}; game.pieces.set(cx+","+cz,p); return p; };

  test("Every rich place is dry and free, near a road, and somewhere people can settle",()=>{
    ready();
    for (const d of DEPOSITS) {
      at(d.id); expect(regionAt(d.x,d.z).type,d.name+": nobody can settle there"); expect(!tooDeep(d.x,d.z) && !siteInside(d.x,d.z) && !placeAt(d.x,d.z),d.name+" is taken");
      let road=false; for (let r=8;r<70 && !road;r+=6) for (let a=0;a<6.3 && !road;a+=.4) road=roadNear(d.x+Math.sin(a)*r,d.z+Math.cos(a)*r); expect(road,d.name+" is far from any road");
      expect(![...game.nodes.values()].some(n=>Math.hypot(n.x-d.x,n.z-d.z)<5),d.name+" is overgrown");
      expect(DEPOSIT_KINDS[d.kind] && DEPOSIT_BLOCKS[d.kind],d.kind);
    }
  });
  test("A mast stands only on a rich place, two at first and four later, and taking it down gives the land up",()=>{
    ready(); game.learned.delete("Network"); Object.assign(game.hero,{x:60,z:60}); growLand(); rich(); expect(whyNotLand("outpostMast",30,30)==="Only on a rich place","anywhere: "+whyNotLand("outpostMast",30,30));
    const a=raise("seam"); expect(a && ownLandAt(depositById.seam.x,depositById.seam.z)===a && homeName(a)==="Halden Seam","not yours: "+a); expect(raise("acre"),"no second"); expect(!raise("stand"),"a third without the network");
    game.learned.add("Network"); expect(raise("stand") && raise("spring") && !raise("heart"),"not four");
    const m=mastOf(a); at("seam"); removePiece(m.cx,m.cz); expect(!(a in game.homes),"still yours");
  });
  test("What you build there makes use of the place, and nothing does while the mast is broken",()=>{
    ready(); const id=raise("cut"), d=depositById.cut, drill=put("drill",d.x+6,d.z+2), bare=richLand(drill.x,drill.z);
    expect(landPace(drill)===bare*3,"drill "+landPace(drill)); mastOf(id).hp=1; expect(landPace(drill)===bare,"a broken mast still helps"); mastOf(id).hp=300; expect(landPace(drill)===bare*3,"repaired");
    raise("bottoms"); const s=depositById.bottoms, bed=put("plot",s.x+6,s.z+2), far=put("plot",0,20); expect(Math.abs(growRate(bed)/growRate(far)-2)<.01,"crops"); expect(cropFood("plot",bed)>cropFood("plot"),"harvest");
    ready(); const wood=raise("stand"), t=game.homes[wood], node={kind:"tree",x:t.x+10,z:t.z+2,cx:Math.round(t.x/2)+5,cz:Math.round(t.z/2)+1}; expect(richerWood(yieldOf("tree"),node).wood===yieldOf("tree").wood*2,"wood"); takeNode(node); expect(node.returnDay===game.day+1,"grows back on day "+node.returnDay);
  });
  test("After a big horde a group tries an outpost: enough guard holds it, too little costs some goods and some of the mast",()=>{
    ready(); const id=raise("seam"), d=depositById.seam, box=put("partsBin",d.x+6,d.z+4); putIn(box.slots,{key:"ore",n:40}); game.homes[id].day=1; game.stats.hordes=3; Object.assign(game.hero,{x:0,z:4});
    game.day=hordeEvery()*3+1; const all=()=>countBox(box.slots,"ore"), mast=mastOf(id);
    outpostDawn(); const r=game.homes[id].raid; expect(r && !r.held && r.lost>0 && all()>=25 && all()<40,"lost "+(40-all())); expect(mast.hp<mast.maxHp && mast.hp>=1,"mast "+mast.hp);
    for (let i=0;i<8;i++) { game.day+=hordeEvery(); outpostDawn(); } expect(mast.hp===1 && game.homes[id],"gone for good");
    mast.hp=mast.maxHp; for (let i=0;i<9;i++) put("turret",d.x-8+i*2,d.z+12); const had=all(); expect(outpostGuard(id)>=raidStrength(),"nine turrets are not enough: "+outpostGuard(id)+" of "+raidStrength());
    game.day+=hordeEvery(); outpostDawn(); expect(game.homes[id].raid.held && all()===had && mast.hp===mast.maxHp,"lost in spite of the guard");
    game.homes[id].raid=null; game.day++; outpostDawn(); expect(!game.homes[id].raid,"on an ordinary night"); expect(fromBase(0,0)<5,"the horde moved");
    const back=unpackGame(packGame()); expect(back.homes[id].outpost==="seam","a save forgets it");
  });
  test("A carrier on a steady road waits for goods and for room, and goes on until you call it back",()=>{
    ready(); const id=raise("seam"), d=depositById.seam, there=put("partsBin",d.x+6,d.z+4), home=put("partsBin",6,8); game.chest.slots=game.chest.slots.map(()=>({key:"wood",n:stackMax("wood")})); home.slots=home.slots.map(()=>({key:"stone",n:stackMax("stone")})); putIn(there.slots,{key:"ore",n:20});
    const c={name:"Cart",kind:"walker",look:1,x:2,z:6,angle:0,condition:100,xp:0,wait:0,scan:0,modules:["hauler"],cargo:{},order:"Hold",path:[],slots:emptySlots(4)}; game.crew=[c];
    expect(sendGoods(c,id,"","",true) && c.away.steady,"not steady: "+whyNotSend(c,id,"")); const go=n=>{ for (let i=0;i<n && c.away;i++) roadStep(c,c.away.left+.01); };
    go(3); expect(c.away?.waits==="full" && units(c.away.load)>0,"gives up at a full store"); home.slots[0]=null; go(1); expect(!c.away.waits && countBox(home.slots,"ore")>0,"doesn't unload"); home.slots=home.slots.map(s=>s?.key==="ore"?s:null);
    go(12); expect(c.away?.waits==="empty" && countBox(home.slots,"ore")===20-0,"brought "+countBox(home.slots,"ore")); putIn(there.slots,{key:"ore",n:5}); go(3); expect(countBox(home.slots,"ore")===25,"doesn't go on");
    endRoad(c,""); expect(!c.away && countBox(home.slots,"ore")+countBox(there.slots,"ore")===25,"something is lost");
  });
}
