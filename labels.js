// Print: the labels on cans, boxes and bottles, drawn once into one picture. The brands are made up.

const LABEL_SIZE=1024, LABELS={};
const labelInk=(()=>{
  const fonts='"Barlow Condensed","Avenir Next Condensed","Arial Narrow",Impact,sans-serif', typed='"Courier New",Courier,monospace';
  const list=[];
  // x, y, w, h in the picture, and how to draw it with the corner at 0, 0.
  const label=(name,x,y,w,h,draw)=>{ LABELS[name]=[x,y,w,h]; list.push([x,y,w,h,draw]); };
  const text=(c,s,x,y,size,color,{wide=999,align="center",font=fonts,weight="bold"}={})=>{ c.font=`${weight} ${size}px ${font}`; c.fillStyle=color; c.textAlign=align; c.textBaseline="alphabetic"; c.fillText(s,x,y,wide); };
  const box=(c,x,y,w,h,color)=>{ c.fillStyle=color; c.fillRect(x,y,w,h); };
  const lines=(c,x,y,w,n,gap,color,thick=2)=>{ for (let i=0;i<n;i++) box(c,x,y+i*gap,w*(.62+.38*rolled(i,x+y)),thick,color); };
  const bars=(c,x,y,w,h)=>{ box(c,x-4,y-4,w+8,h+12,"#e9e4d4"); for (let i=0,at=x;at<x+w;i++) { const t=1+Math.floor(rolled(i,x)*3); box(c,at,y,t,h,"#16140f"); at+=t+1+Math.floor(rolled(i,y)*3); } };
  const cross=(c,x,y,r,color)=>{ box(c,x-r,y-r/3,r*2,r*2/3,color); box(c,x-r/3,y-r,r*2/3,r*2,color); };
  const ring=(c,x,y,r,color,wide)=>{ c.strokeStyle=color; c.lineWidth=wide; c.beginPath(); c.arc(x,y,r,0,7); c.stroke(); };
  label("beans",0,0,512,160,c=>{ box(c,0,0,512,160,"#7f2a1f"); box(c,0,0,512,14,"#d9c79a"); box(c,0,146,512,14,"#d9c79a"); c.fillStyle="#d9c79a"; c.beginPath(); c.ellipse(256,80,112,56,0,0,7); c.fill(); text(c,"HOLLOW FARM",256,62,24,"#7f2a1f",{wide:190}); text(c,"BAKED BEANS",256,100,42,"#3a1a12",{wide:200}); text(c,"IN TOMATO SAUCE",256,120,15,"#7f2a1f");
    box(c,24,26,92,108,"#e6dcc0"); text(c,"NUTRITION",70,42,14,"#1d1a14"); lines(c,30,50,80,9,9,"#4a4436"); bars(c,416,44,64,58); text(c,"NET WT 15 OZ",448,128,14,"#e6dcc0"); });
  label("ration",512,0,256,160,c=>{ box(c,0,0,256,160,"#8d8258"); text(c,"MEAL, INDIVIDUAL",128,38,27,"#23231a",{wide:236}); box(c,14,46,228,3,"#23231a"); text(c,"MENU 7",128,84,38,"#23231a"); text(c,"BEEF STEW · CRACKERS",128,106,18,"#23231a",{wide:230}); text(c,"24 HOURS · DO NOT CRUSH",128,140,14,"#3a382a",{font:typed,wide:230}); });
  label("firstaid",768,0,256,160,c=>{ box(c,0,0,256,160,"#d5d1c2"); cross(c,62,80,42,"#2f6a4a"); text(c,"FIRST",172,72,46,"#2f6a4a"); text(c,"AID KIT",172,112,40,"#2f6a4a",{wide:130}); lines(c,118,126,110,2,8,"#8a8878"); });
  label("nails",0,160,256,160,c=>{ box(c,0,0,256,160,"#b08f5c"); box(c,0,18,256,54,"#26405a"); text(c,"COMMON NAILS",128,58,40,"#e6dcc0",{wide:236}); text(c,"3 IN.",66,122,44,"#26405a"); text(c,"BRIGHT · 1 LB",176,112,22,"#3a2c1c"); lines(c,130,124,92,3,8,"#6d5535"); });
  label("cell",256,160,256,160,c=>{ box(c,0,0,256,160,"#24292a"); box(c,0,0,256,48,"#b06a2c"); box(c,0,48,256,4,"#d9c79a"); text(c,"ARDEN",70,104,40,"#e6dcc0"); text(c,"D · 1.5 V",70,134,24,"#b9b4a2"); text(c,"+",70,38,40,"#24292a"); text(c,"HEAVY DUTY",196,92,20,"#b06a2c",{wide:100}); lines(c,150,104,86,4,9,"#77786c"); });
  label("glue",512,160,256,160,c=>{ box(c,0,0,256,160,"#d8ceb0"); box(c,0,30,256,70,"#7c3527"); text(c,"WOOD GLUE",100,80,44,"#efe6cc",{wide:180}); text(c,"SETS IN 30 MINUTES",100,126,18,"#3a2c1c",{wide:180}); lines(c,200,112,46,4,9,"#8a8068"); });
  label("oil",768,160,256,256,c=>{ box(c,0,0,256,256,"#2f4a38"); c.fillStyle="#c08a2c"; c.beginPath(); c.moveTo(0,70); c.lineTo(256,30); c.lineTo(256,150); c.lineTo(0,190); c.fill(); text(c,"GRAYWATER",128,40,28,"#e6dcc0",{wide:220}); c.save(); c.translate(128,120); c.rotate(-.155); text(c,"MOTOR OIL",0,14,52,"#231c10",{wide:230}); c.restore(); text(c,"SAE 30",80,226,36,"#e6dcc0"); text(c,"1 GALLON",194,224,20,"#c08a2c"); });
  label("fertilizer",256,320,256,256,c=>{ box(c,0,0,256,256,"#b7a982"); box(c,0,24,256,74,"#3f5a34"); text(c,"FERTILIZER",128,78,50,"#e6dcc0",{wide:236}); text(c,"10-10-10",128,152,54,"#2c2a1e",{wide:220}); text(c,"ALL CROPS · 25 LB",128,182,22,"#3f5a34"); lines(c,28,200,200,4,10,"#7d7256"); });
  label("feed",512,320,256,256,c=>{ box(c,0,0,256,256,"#a98c5a"); text(c,"BARROWBY MILL",128,42,26,"#4a2418",{wide:220}); c.fillStyle="#7c3022"; c.beginPath(); c.arc(128,118,62,0,7); c.fill(); text(c,"LAYER",128,114,38,"#e6d8b0"); text(c,"FEED",128,148,38,"#e6d8b0"); text(c,"16% PROTEIN · 50 LB",128,212,22,"#4a2418"); });
  label("cleaner",768,416,256,160,c=>{ box(c,0,0,256,160,"#d9dad0"); box(c,0,0,256,62,"#2f5f78"); text(c,"CLEAR DAY",128,46,40,"#eceade",{wide:220}); text(c,"ALL PURPOSE CLEANER",128,92,24,"#2f5f78",{wide:232}); text(c,"KEEP OUT OF REACH OF CHILDREN",128,116,13,"#3a3a34",{wide:232}); lines(c,40,126,176,3,8,"#9a9c92"); });
  label("manual",0,576,256,320,c=>{ box(c,0,0,256,320,"#2f4a5a"); box(c,16,16,224,288,"#35556a"); text(c,"SHOP MANUAL",128,70,42,"#d9cfae",{wide:206}); box(c,36,84,184,3,"#c08a3c"); text(c,"ENGINES · PUMPS · SAWS",128,108,19,"#d9cfae",{wide:200}); ring(c,128,192,54,"#d9cfae",6); ring(c,128,192,20,"#d9cfae",5); for (let i=0;i<8;i++) { c.save(); c.translate(128,192); c.rotate(i*.785); box(c,-8,-68,16,18,"#d9cfae"); c.restore(); } text(c,"THIRD EDITION",128,288,18,"#c08a3c"); });
  label("papers",256,576,256,320,c=>{ box(c,0,0,256,320,"#cfc6aa"); text(c,"FIELD REPORT 12-07",20,34,17,"#2c2920",{align:"left",font:typed}); box(c,20,42,216,2,"#4a4636"); for (let i=0;i<17;i++) { if (i===5||i===11) { box(c,20,56+i*12,120+60*rolled(i,2),9,"#26241c"); continue; } lines(c,20,58+i*12,i%5===4?120:214,1,0,"#5a5545",2.4); } ring(c,196,268,26,"#8a3a2a",4); text(c,"RESTRICTED",196,273,12,"#8a3a2a"); c.strokeStyle="#4a5a6a"; c.lineWidth=2; c.beginPath(); c.moveTo(28,290); c.bezierCurveTo(50,262,60,300,84,276); c.bezierCurveTo(92,270,96,290,116,280); c.stroke(); });
  label("board",512,576,256,256,c=>{ box(c,0,0,256,256,"#1d4a34"); c.strokeStyle="#4f8a5c"; c.lineWidth=3; for (let i=0;i<26;i++) { const x=12+rolled(i,1)*230,y=12+rolled(i,2)*220, d=rolled(i,3)>.5?1:-1, l=20+60*rolled(i,4); c.beginPath(); c.moveTo(x,y); c.lineTo(x+l*d,y); c.lineTo(x+(l+14)*d,y+14); c.lineTo(x+(l+14)*d,y+14+l*.6); c.stroke(); } for (let i=0;i<60;i++) { c.fillStyle="#b7a45a"; c.beginPath(); c.arc(8+rolled(i,7)*240,8+rolled(i,8)*226,3.2,0,7); c.fill(); } text(c,"GW-12 REV C",64,246,16,"#cfd6c2"); });
  label("plate",768,576,256,128,c=>{ box(c,0,0,256,128,"#a9aaa0"); c.strokeStyle="#33362f"; c.lineWidth=4; c.strokeRect(8,8,240,112); text(c,"GRAYWATER MOTOR WORKS",128,36,20,"#23251f",{wide:220}); text(c,"HP 1/2   RPM 1725",128,66,22,"#23251f",{font:typed,wide:220}); text(c,"V 115   SER. 40772",128,94,20,"#23251f",{font:typed,wide:220}); });
  label("unit",768,704,256,128,c=>{ box(c,0,0,256,128,"#c9c5b2"); box(c,0,0,256,34,"#23282a"); text(c,"DATA UNIT 12",128,26,24,"#e0b04a"); text(c,"HALDEN STATION",128,66,26,"#23282a",{wide:220}); text(c,"DO NOT REMOVE",128,90,18,"#8a3a2a"); bars(c,60,98,136,16); });
  label("gauze",512,832,256,192,c=>{ box(c,0,0,256,192,"#d6d3c4"); cross(c,128,66,36,"#2f6a4a"); text(c,"STERILE GAUZE",128,138,34,"#2f6a4a",{wide:226}); text(c,"OPEN HERE",128,172,16,"#7d7a6a"); });
  label("crate",0,896,512,128,c=>{ c.clearRect(0,0,512,128); text(c,"SUPPLY 4-112",230,76,70,"rgba(28,26,20,.88)",{wide:400}); text(c,"THIS SIDE UP",200,116,32,"rgba(28,26,20,.85)"); for (const x of [450,486]) { box(c,x-5,40,10,70,"rgba(28,26,20,.85)"); c.fillStyle="rgba(28,26,20,.85)"; c.beginPath(); c.moveTo(x-16,46); c.lineTo(x,14); c.lineTo(x+16,46); c.fill(); } });
  label("seed",0,320,256,256,c=>{ box(c,0,0,256,256,"#d9cfae"); box(c,0,0,256,60,"#5a3a24"); text(c,"WINTER WHEAT",128,44,36,"#e6dcc0",{wide:230}); c.strokeStyle="#a07c2c"; c.lineWidth=5; for (const s of [-1,0,1]) { c.beginPath(); c.moveTo(128,220); c.quadraticCurveTo(128+s*20,150,128+s*52,92); c.stroke(); for (let i=0;i<6;i++) for (const t of [-1,1]) { c.fillStyle="#b98f34"; c.beginPath(); c.ellipse(128+s*(28+i*6)+t*8,140-i*11,5,10,s*.5+t*.5,0,7); c.fill(); } } text(c,"BARROWBY SEED STORE",128,244,18,"#5a3a24",{wide:220}); });
  // Small ones, for the shelves of shops and kitchens.
  const small=(name,x,y,back,band,one,two,mark)=>label(name,x,y,128,96,c=>{ box(c,0,0,128,96,back); box(c,0,26,128,36,band); text(c,one,64,54,30,back,{wide:118}); text(c,two,64,82,15,band,{wide:116}); mark(c); });
  small("soup",768,832,"#a8392a","#e6d9b4","SOUP","TOMATO · 10 OZ",c=>ring(c,64,14,7,"#e6d9b4",3));
  small("coffee",896,832,"#3a2a1e","#c9a25c","COFFEE","DARK ROAST",c=>{ c.fillStyle="#c9a25c"; c.beginPath(); c.ellipse(64,13,9,6,.5,0,7); c.fill(); });
  small("crackers",768,928,"#c98f36","#3d2a1a","CRACKERS","SALTED · 1 LB",c=>{ for (let i=0;i<5;i++) box(c,18+i*20,8,12,12,"#e9d6a4"); });
  small("soap",896,928,"#3f6a7a","#d9d2b4","SOAP","WASHING POWDER",c=>{ for (let i=0;i<4;i++) ring(c,40+i*16,13,4+i%2*3,"#d9d2b4",2); });
  return canvas=>{
    const c=canvas.getContext("2d");
    for (const [x,y,w,h,draw] of list) {
      c.save(); c.beginPath(); c.rect(x,y,w,h); c.clip(); c.translate(x,y); draw(c);
      // Handled for years: scuffs, a stain and a fold.
      if (draw!==list.at(-2)[4]) { for (let i=0;i<w*h/420;i++) { c.fillStyle=rolled(i,x+y)>.5?"rgba(240,232,210,.16)":"rgba(40,30,18,.16)"; c.fillRect(rolled(i,x+1)*w,rolled(i,y+2)*h,1+rolled(i,5)*7,1+rolled(i,6)*2); } const stain=c.createRadialGradient(w*.8,h*.9,2,w*.8,h*.9,w*.45); stain.addColorStop(0,"rgba(70,48,24,.34)"); stain.addColorStop(1,"rgba(70,48,24,0)"); c.fillStyle=stain; c.fillRect(0,0,w,h); }
      c.restore();
    }
  };
})();
function labelTexture() {
  const canvas=document.createElement("canvas"); canvas.width=canvas.height=LABEL_SIZE; labelInk(canvas);
  const t=new THREE.CanvasTexture(canvas); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4;
  return t;
}
// A printed thing: flat (w by h, facing +z) or around a round one (r, h, and how far around it goes).
function printed(name,shape) {
  const [x,y,w,h]=LABELS[name], g=new THREE.BufferGeometry(), position=[],normal=[],uv=[], key="print"+name+JSON.stringify(shape);
  if (SHAPES[key]) return key;
  const put=(px,py,pz,nx,nz,u,v)=>{ position.push(px,py,pz); normal.push(nx,0,nz); uv.push((x+3+u*(w-6))/LABEL_SIZE,1-(y+3+(1-v)*(h-6))/LABEL_SIZE); };
  const n=shape.r?shape.r<.2?10:24:shape.dome?8:1, m=shape.dome?8:1;
  for (let i=0;i<n;i++) for (let j=0;j<m;j++) for (const [a,k] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]) {
    const u=(i+a)/n, b=(j+k)/m;
    if (shape.r) { const turn=(u-.5)*shape.arc; put(Math.sin(turn)*shape.r,(b-.5)*shape.h,Math.cos(turn)*shape.r*(shape.flat||1),Math.sin(turn),Math.cos(turn),u,b); }
    else { const d=shape.dome||0, e=u*2-1, f=b*2-1; put(e*shape.w/2,f*shape.h/2,-d*(e*e+f*f)/2,d*e*2/shape.w,1,u,b); }
  }
  g.setAttribute("position",new THREE.Float32BufferAttribute(position,3)); g.setAttribute("normal",new THREE.Float32BufferAttribute(normal,3)); g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
  g.made={fine:1,grain:1,label:true};
  SHAPES[key]=g;
  return key;
}
const sticker=(name,w,h,at,turn=[0,0,0],dome=0)=>[printed(name,{w,h,dome}),0xffffff,[1,1,1],at,turn,"print"];
const wrapped=(name,r,h,arc,at,turn=[0,0,0],flat=1)=>[printed(name,{r,h,arc,flat}),0xffffff,[1,1,1],at,turn,"print"];
// Paint that is chipped off at the edges and shows the steel under it.
const chipped=(c,wear=.5,under=0x6a6f6c)=>(p,n)=>{ const v=noisy(p.x*1.1,p.y*1.1,p.z*1.1,5.5), fine=noisy(p.x*3,p.y*3,p.z*3,9); const bare=step01(.86-wear*.34,.92-wear*.3,v*.7+fine*.3); return blend(shade(c,.82+.3*fine),blend(shade(under),shade(0x5d3524),step01(.4,.6,fine)),bare); };

// ---------- What stands on shelves ----------

const TIN_CAN=lathe([[0,.001],[0,.046],[.006,.05],[.014,.047],[.106,.047],[.114,.05],[.12,.046],[.116,.001]],{n:11,sharp:36,fine:1}), JAR=lathe([[0,.001],[0,.04],[.008,.046],[.1,.046],[.122,.034],[.13,.034],[.13,.039],[.158,.039],[.16,.001]],{n:11,sharp:40,fine:1}),
  FLASK=lathe([[0,.001],[0,.034],[.008,.04],[.14,.04],[.19,.016],[.25,.014],[.25,.018],[.275,.018],[.276,.001]],{n:11,sharp:50,fine:1}), JUG=lathe([[0,.001],[0,.06],[.01,.07],[.17,.07],[.21,.05],[.235,.024],[.236,.03],[.27,.03],[.271,.001]],{n:11,sharp:50,fine:1}),
  CARTON=skin([[0,.066],[.004,.07],[.246,.07],[.25,.066]].map(([y,w])=>softBox(w,w*.42,.005).map(([x,z])=>[x,y,z])),{sharp:36,fine:1}), SACK=skin([[0,.05,.03],[.02,.075,.045],[.1,.08,.05],[.18,.074,.04],[.21,.07,.008],[.235,.072,.006]].map(([y,w,d])=>softBox(w,d,Math.min(w,d)*.7).map(([x,z])=>[x,y,z])),{sharp:70,fine:1});
// One thing off a shelf: what, where, how far turned, and how big.
const GOODS={
  can:(l,c,s)=>[[TIN_CAN,0xa9aaa0,"metal"],[printed(l,{r:.0485,h:.088,arc:6.28}),c,"print",.06]],
  jar:(l,c,s)=>[[JAR,c,"plain"],[printed(l,{r:.047,h:.05,arc:3.4}),0xffffff,"print",.055]],
  flask:(l,c,s)=>[[FLASK,c,"plain"],[printed(l,{r:.041,h:.07,arc:3.6}),0xffffff,"print",.08]],
  jug:(l,c,s)=>[[JUG,c,"plain"],[printed(l,{r:.071,h:.1,arc:3.4}),0xffffff,"print",.09]],
  carton:(l,c,s)=>[[CARTON,c,"plain"],[printed(l,{w:.132,h:.235}),0xffffff,"print",.125,.031]],
  sack:(l,c,s)=>[[SACK,c,"cloth"],[printed(l,{w:.11,h:.11,dome:.012}),0xffffff,"print",.1,.053]],
};
const SHELF=[["can","beans",0xffffff],["carton","crackers",0xb07f34],["can","soup",0xffffff],["jug","cleaner",0xb9c2bc],["carton","soap",0x3f6a7a],["jar","soup",0x8a5a30],["can","coffee",0xffffff],["sack","feed",0xa98c5a],["carton","soup",0x8a2f22],["flask","oil",0x4a5a3a],["jug","oil",0x3a4a40],["can","soup",0xc9d2b4],["sack","fertilizer",0xb7a982],["jar","coffee",0x4a3020],["carton","cell",0x3a3d3c]];
const good=(i,x,y,z,turn=0,size=1)=>{ const [kind,l,c]=SHELF[((i%SHELF.length)+SHELF.length)%SHELF.length], t=turn/57.2958; return GOODS[kind](l,c).map(([shape,color,surface,up=0,out=0])=>[shape,color,[size,size,size],[x+Math.sin(t)*out*size,y+up*size,z+Math.cos(t)*out*size],[0,turn,0],surface]); };
