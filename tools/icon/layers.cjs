// iconlayers.cjs spec.json : renders layers of the game's own infected with a true see-through background
const open=require("./harness.cjs"),fs=require("fs"),{PNG}=require("pngjs");(async()=>{const layers=JSON.parse(fs.readFileSync(process.argv[2],"utf8"));const W=1024,H=1024;const p=await open(process.env.HOME+"/work/Deadwire",{w:W,h:H});const r=c=>p.run(c);await p.settle();
r(`DO.new();DO.begin()`);p.frames(2);
r(`options.auto=false;options.quality="High";options.shadows="High";options.sharpness=1;applyOptions();look.depth=false;updateZombies=()=>{};updateHero=()=>{};animateHero=()=>{};game.animals=[];updateAnimals=()=>{};updateCrows=()=>{};tickTime=()=>{};survival=()=>{};updateGoals=()=>{};game.toSpawn=[];game.hero.x=16;game.hero.z=60;var L=null,C=null;
var realLook=lookOf;try{lookOf=a=>{const l=realLook(a);return a.arms?{...l,arms:a.arms}:l}}catch(e){console.log('lookOf fixed')}var realRender=renderScene;renderScene=()=>{};
moveCamera=()=>{if(!C)return;camera.fov=C.fov;camera.near=.1;camera.updateProjectionMatrix();camera.position.set(...C.from);camera.lookAt(...C.to);shared.hero.value.set(16,1,60);const a=Math.atan2(C.from[0]-C.to[0],C.from[2]-C.to[2]);lens.toEyeX=Math.sin(a);lens.toEyeZ=Math.cos(a);lens.yaw=a};
var own=[];for(const [c,i,x,y,z] of [[0xcfdce6,0,0,0,0]]){}
var rim=new THREE.DirectionalLight(0xff3a22,0),rim2=new THREE.DirectionalLight(0xffa060,0),key=new THREE.DirectionalLight(0xc6d6e2,0),fill=new THREE.HemisphereLight(0x8fa0ac,0x2a1a16,0);scene.add(rim,rim.target,rim2,rim2.target,key,key.target,fill);`);
for(const L of layers){
 r(`game.zombies=[];for(const q of ${JSON.stringify(L.list)}){const z=addZombie(q.kind,q.x,q.z,{rising:0,look:q.look,angle:q.angle});z.wait=q.wait??0;z.arms=q.arms;if(q.up)z.over={t:0,whole:1};const s=poseOf(z);s.yaw=q.angle;s.phase=q.phase??1;s.speed=0;s.swing=.4;}C=${JSON.stringify(L.cam)}`);
 r(`game.hero.x=${L.cam.to[0]};game.hero.z=${L.cam.to[2]}-.01`);
 p.frames(3);r(`for(const z of game.zombies)poseOf(z).yaw=z.angle`);p.frame(16);
 const shot=bg=>{r(`(()=>{for(const o of scene.children){if(o.isLight){if(o!==rim&&o!==rim2&&o!==key&&o!==fill){o.keepI??=o.intensity;o.intensity=0}}else o.visible=Object.values(crowds).some(c=>c.mesh===o&&c.mesh.count>0)}
  scene.background=new THREE.Color(${bg});scene.fog.near=500;scene.fog.far=900;const S=${JSON.stringify(L.light)};rim.intensity=S.rim;rim.position.set(...S.rimAt);rim2.intensity=S.rim2;rim2.position.set(...S.rim2At);key.intensity=S.key;key.position.set(...S.keyAt);fill.intensity=S.fill;for(const l of [rim,rim2,key]){l.position.add(new THREE.Vector3(...C.to));l.target.position.set(...C.to);l.target.updateMatrixWorld()}
  renderer.setRenderTarget(null);renderer.toneMappingExposure=1;renderer.render(scene,camera)})()`);const gl=p.gl,b=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,b);return b};
 if(process.argv[3])console.log(r("scene.children.map(o=>o.type+':'+(o.name||'')+':'+Object.keys(o.geometry?.attributes||{}).join('/')).join('\\n')"));
 const a=shot("0x000000"),w=shot("0xffffff"),o=new PNG({width:W,height:H});let n=0;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=((H-1-y)*W+x)*4,j=(y*W+x)*4;const d=((w[i]-a[i])+(w[i+1]-a[i+1])+(w[i+2]-a[i+2]))/3,al=Math.max(0,Math.min(1,1-d/255));o.data[j+3]=al*255;for(let k=0;k<3;k++)o.data[j+k]=al>.02?Math.min(255,a[i+k]/al):0;if(al>.5)n++}
 fs.writeFileSync(L.out,PNG.sync.write(o));console.log(L.out,n);}
console.log([...new Set(p.errors)].slice(0,4));process.exit(0)})()
