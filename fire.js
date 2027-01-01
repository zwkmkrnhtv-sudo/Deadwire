// Fire: soft flames that always face you, drawn by the graphics chip. A whole fire is a few flat pictures, so phones don't mind.

// Every flame is one card. Its place gives it its own rhythm, and its yaw picks the shape.
MATERIALS.flame=()=>new THREE.ShaderMaterial({ transparent:true, depthWrite:false, side:THREE.DoubleSide, uniforms:{clock:shared.clock},
  blending:THREE.CustomBlending, blendSrc:THREE.OneFactor, blendDst:THREE.OneMinusSrcAlphaFactor,
  vertexShader:`
    varying vec2 vAt; varying float vSeed;
    void main() {
      mat4 place=modelMatrix;
      #ifdef USE_INSTANCING
        place=modelMatrix*instanceMatrix;
      #endif
      vec3 foot=place[3].xyz, toEye=cameraPosition-foot;
      float wide=length(place[0].xyz), high=length(place[1].xyz);
      vec3 across=normalize(vec3(toEye.z,0.,-toEye.x)), front=normalize(toEye);
      vec3 up=normalize(mix(vec3(0.,1.,0.),cross(front,across),.35));      // seen from above it still stands tall
      vAt=vec2(position.x,uv.y);
      vSeed=fract(foot.x*3.17+foot.z*5.71)*40.+atan(place[0].z,place[0].x);
      vec3 spot=foot+across*position.x*wide*.62+up*(uv.y*1.25-.08)*high+front*.12;
      gl_Position=projectionMatrix*viewMatrix*vec4(spot,1.);
    }`,
  fragmentShader:`
    uniform float clock; varying vec2 vAt; varying float vSeed;
    float dot2(vec2 p) { return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5); }
    float cloud(vec2 p) { vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(dot2(i),dot2(i+vec2(1.,0.)),f.x),mix(dot2(i+vec2(0.,1.)),dot2(i+vec2(1.,1.)),f.x),f.y); }
    void main() {
      float t=clock+vSeed, y=vAt.y;
      float big=cloud(vec2(vAt.x*1.6+vSeed,y*2.1-t*2.1)), small=cloud(vec2(vAt.x*4.2-vSeed,y*4.6-t*3.9));
      float x=vAt.x+(big-.5)*1.15*y+(small-.5)*.34*y;                       // the higher, the more it dances
      float body=.74*pow(max(0.,1.-y),.62)*smoothstep(-.12,.16,y);
      float in_=1.-abs(x)/max(body,.001);                                  // 1 in the heart, 0 at the rim
      float heat=clamp(in_*1.05+(big*.55+small*.45-.5)*.95-y*.46+.02,0.,1.);
      float a=smoothstep(.02,.3,heat)*smoothstep(1.,.72,y);
      if(a<.01) discard;
      vec3 color=mix(vec3(.55,.055,.01),vec3(1.1,.24,.025),smoothstep(.05,.32,heat));
      color=mix(color,vec3(1.7,.62,.07),smoothstep(.28,.56,heat));
      color=mix(color,vec3(2.3,1.45,.42),smoothstep(.55,.9,heat));
      gl_FragColor=vec4(color*a,a*.62);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
// The warm light a fire throws on the ground around it.
// The circle of light under a lamp. It makes the ground brighter and leaves its texture alone.
MATERIALS.lightPool=()=>new THREE.MeshBasicMaterial({color:0xffd9a0,map:roundPicture(false),opacity:0,transparent:true,premultipliedAlpha:true,depthWrite:false,fog:false,toneMapped:false,blending:THREE.CustomBlending,blendSrc:THREE.DstColorFactor,blendDst:THREE.OneFactor});
MATERIALS.warmth=()=>new THREE.MeshBasicMaterial({color:0xff9a48,map:roundPicture(false),opacity:.14,transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});

// A fire of any size. spots: where each flame stands, how wide, how tall.
function drawFire(x,y,z,spots,strong,dt,time,smoke=1) {
  spots.forEach(([sx,sz,wide,tall],i)=>instance("flame",x+sx,y,z+sz,i*1.7,wide*(.6+.4*strong),0,0,tall/wide*strong*(1+.1*Math.sin(time*(5+i)+i*2))));
  const reach=1.5+spots.length*.22+.12*Math.sin(time*11)+.08*Math.sin(time*17.3);
  if (smoke) { addMatrix("warmth",flatMatrix(x,z,0,reach*strong*.8,reach*strong*.8,.06)); poolAt(x,z,reach*strong*1.9); }
  const near=Math.hypot(x-game.hero.x,z-game.hero.z)<26;
  if (!near) return;
  const high=spots.reduce((v,s)=>Math.max(v,s[3]),0);
  if (Math.random()<dt*2.6*smoke) dustAt(x,high*.95,z,0x3d3935,1,.5+spots.length*.12,.9,.2);
  if (Math.random()<dt*spots.length*1.1) puff(x+(Math.random()-.5)*.9,high*.45,z+(Math.random()-.5)*.9,Math.random()<.5?0xffb45a:0xff7a2a,1,1.1,.028);
}
const TRENCH_FIRE=[[-.62,-.3,.62,.95],[-.2,-.42,.7,1.25],[.3,-.36,.66,1.05],[.66,-.1,.56,.85],[-.45,.24,.72,1.15],[.08,.2,.8,1.4],[.52,.36,.6,.95],[-.1,.5,.5,.7]];
const CAMP_FIRE=[[-.12,-.06,.46,.8],[.14,-.04,.44,.72],[.02,.12,.5,.95]];
const HEARTH_FIRE=[[-.12,0,.3,.42],[.12,.02,.3,.46],[0,.06,.28,.36]];
