/* Twelve techniques. Each is one uniform or one pass, so its switch adds it to, or removes it from,
   the flat baseline without touching the others. */
import * as THREE from 'three';

const NOISE = /* glsl */`
float h21(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
// value noise; the second axis repeats every "per" cells so the 240 m street joins up
float vn(vec2 p,float per){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);float a=mod(i.y,per),b=mod(i.y+1.,per);
 return mix(mix(h21(vec2(i.x,a)),h21(vec2(i.x+1.,a)),f.x),mix(h21(vec2(i.x,b)),h21(vec2(i.x+1.,b)),f.x),f.y);}
float fb(vec2 q,float f){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(q*f+vec2(float(i)*17.3,float(i)*7.),240.*f);f*=2.;a*=.5;}return s/.9375;}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
`;
const SHADOW = /* glsl */`
uniform sampler2D sMap;uniform mat4 sMat;uniform vec3 sunDir;uniform float sSpan;
float sTap(vec2 u){return texture2D(sMap,u).r;}
// blocker search first, then a filter as wide as the blocker is far: sharp at the foot, soft at the tip
float pcss(vec3 w,vec3 n,vec2 px){vec4 c=sMat*vec4(w+n*.035,1.);vec3 p=c.xyz*.5+.5;if(any(lessThan(p.xy,vec2(.002)))||any(greaterThan(p.xy,vec2(.998))))return 1.;
 float r=h21(px)*6.2832,bl=0.,k=0.;for(int i=0;i<10;i++){float a=float(i)*2.39996+r,q=sqrt((float(i)+.5)/10.);float d=sTap(p.xy+vec2(cos(a),sin(a))*q*.016);if(d<p.z-.0004){bl+=d;k+=1.;}}
 if(k<.5)return 1.;float gap=(p.z-bl/k)*sSpan,rad=clamp(gap*.019/44.,.0004,.017),s=0.;for(int i=0;i<24;i++){float a=float(i)*2.39996+r,q=sqrt((float(i)+.5)/24.);s+=step(p.z-.0004,sTap(p.xy+vec2(cos(a),sin(a))*q*rad));}return s/24.;}
`;
const KIND = { road: 1, paving: 2, brick: 3, letter: 4, rubber: 5, paint: 6, carglass: 7, glass: 7, awning: 8, metal: 9, leaf: 10, stone: 11, timber: 11, marking: 12, acrylic: 13, sign: 14, pane: 7 };
// roughness, metalness and environment strength for each surface
const PBR = { 1: [.85, 0, .7], 2: [.82, 0, .6], 3: [.93, 0, .55], 4: [.35, .25, 1], 5: [.92, 0, .4], 6: [.24, .12, 1.15], 7: [.05, 0, 1.2], 8: [.8, 0, .6], 9: [.38, .35, 1], 10: [.75, 0, .6], 11: [.62, 0, .7], 12: [.6, 0, .7], 13: [.35, 0, 1], 14: [.35, 0, 1] };

export default function install(ctx, add) {
  const { scene, camera, renderer, light, MATS, signMats, hero, traffic, world, S, LEN } = ctx, V3 = THREE.Vector3;
  const SUN = new V3(.17, .235, -1).normalize();
  const U = { uNoise: 0, uNormal: 0, uRough: 0, uAO: 0, uSky: 0, uShadow: 0, uPuddle: 0, uSSS: 0, uLamps: 0, uGain: 1, uRefl: 0, uTime: 0, uMask: 0, uRoom: 0 };
  for (const k in U) U[k] = { value: U[k] };
  const cars = Array.from({ length: 8 }, () => new THREE.Vector4(0, 1e4, 1, 0));
  Object.assign(U, { uCars: { value: cars }, uRes: { value: new THREE.Vector2(1, 1) }, sMap: { value: null }, sMat: { value: new THREE.Matrix4() }, sunDir: { value: SUN }, sSpan: { value: 1 }, rMap: { value: null }, nMap: { value: aggregate() }, uSunCol: { value: new THREE.Color(1, .62, .34) } });

  /* 2: a tiling normal map of crushed aggregate, sampled at two unrelated scales */
  function aggregate() {
    const N = 512, h = new Float32Array(N * N); let q = 11; const R = () => (q = q * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 5200; i++) { const x = R() * N, y = R() * N, r = 2.2 + R() * R() * 7, e = .7 + R() * .6, t = .35 + R() * .65, a = R() * 3.14, c = Math.cos(a), s = Math.sin(a); for (let j = -11; j <= 11; j++) for (let k = -11; k <= 11; k++) { const u = (k * c + j * s) / r, v = (-k * s + j * c) / (r * e), d = u * u + v * v; if (d < 1) { const o = ((y + j | 0) + N) % N * N + ((x + k | 0) + N) % N; h[o] = Math.max(h[o], t * Math.pow(1 - d, .45)); } } }
    const D = new Uint8Array(N * N * 4); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const g = (a, b) => h[((y + b + N) % N) * N + (x + a + N) % N], dx = g(1, 0) - g(-1, 0), dy = g(0, 1) - g(0, -1), o = (y * N + x) * 4; D[o] = 127.5 + clamp(dx) * 127; D[o + 1] = 127.5 + clamp(dy) * 127; D[o + 2] = h[y * N + x] * 255; D[o + 3] = 255; } function clamp(v) { return Math.max(-1, Math.min(1, v * 1.3)); }
    const t = new THREE.DataTexture(D, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
  }

  /* ---------- the surface shader: every surface keeps its own colour and gains only what is switched on ---------- */
  function patch(m, name, mask) {
    const K = KIND[name] || 11, [ro, me, en] = PBR[K]; m.metalness = 0;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;varying vec3 vWp;varying vec3 vNl;varying vec3 vNw;varying float vSide;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSide=uv.x;vP=position;vNl=normal;vWp=(modelMatrix*vec4(position,1.)).xyz;vNw=normalize(mat3(modelMatrix)*normal);');
      let f = s.fragmentShader;
      f = f.replace('#include <common>', `#include <common>
varying vec3 vP;varying vec3 vWp;varying vec3 vNl;varying vec3 vNw;varying float vSide;
uniform float uNoise,uNormal,uRough,uAO,uSky,uShadow,uPuddle,uSSS,uLamps,uRefl,uTime,uMask,uRoom;uniform vec4 uCars[8];uniform vec2 uRes;uniform sampler2D rMap,nMap;uniform vec3 uSunCol;
${NOISE}${SHADOW}
float gDamp=0.,gPud=0.;
float wet(vec2 q){float a=abs(q.x);return fb(q+3.1,.1)*.62+fb(q*vec2(1.6,1.)+9.7,.45)*.38+smoothstep(2.2,3.45,a)*.085-smoothstep(3.55,3.8,a)*.07;}
float fine(float f,vec2 q){vec2 w=fwidth(q)*f;return 1.-smoothstep(.35,1.1,max(w.x,w.y));}
// pools under the street lamps and ahead of the headlights
vec3 lampLight(vec3 w,vec3 n){vec3 e=vec3(0.);
 if(uRoom>0.){for(int i=0;i<4;i++){vec3 d=vec3(float(i)*1.7-2.55,2.62,-22.4+(i==1||i==2?1.5:0.))-w;float r2=dot(d,d);e+=vec3(1.,.74,.48)*(max(dot(n,d)/sqrt(r2),0.)+.16)/(1.+r2*.55)*1.75;}return e;}
for(int s=0;s<2;s++){float x=s==0?-3.3:3.3,o=s==0?-10.:-22.,z=o+24.*floor((w.z-o)/24.+.5);vec3 d=vec3(x,5.75,z)-w;float r2=dot(d,d);e+=vec3(1.,.66,.34)*max(dot(n,d)/sqrt(r2),0.)/(1.+r2*.11)*2.6;}
 for(int i=0;i<4;i++){vec4 c=uCars[i];float g=c.w<0.?1.:-1.;vec3 d=w-vec3(c.x,.62,c.y+g*2.3);float l=length(d);float k=smoothstep(.9,.985,dot(d/l,normalize(vec3(0.,-.045,g))));e+=vec3(.92,.96,1.)*k*max(dot(n,-d/l)+.12,0.)*step(.5,abs(c.w))/(1.+l*l*.03)*7.;}return e;}`);
      f = f.replace('#include <color_fragment>', `#include <color_fragment>
{ vec3 an=abs(vNl);vec2 q=an.y>.6?vP.xz:(an.x>.5?vP.yz:vP.yx);
#if KIND==1
 if(uRough+uPuddle>0.){float d=wet(vP.xz);gDamp=smoothstep(.5,.6,d);gPud=uPuddle*smoothstep(.585,.612,d);}
 if(uNoise>0.){float a=fb(q,.05),b=fb(q+5.,.6),g=vn(q*22.,5280.),h=vn(q*61.+3.,14640.);float seam=smoothstep(.035,.0,abs(vP.x-.02*sin(vP.z*.7)-.02))*.05;
  diffuseColor.rgb*=1.+(a-.5)*.34+(b-.5)*.24+((g-.5)*.34*fine(22.,q)+(h-.5)*.34*fine(61.,q))-seam;diffuseColor.rgb*=mix(vec3(1.02,1.,.97),vec3(.97,1.,1.04),a);}
 diffuseColor.rgb*=1.-gDamp*(uRough>0.?.42:.3)-gPud*.3;
#elif KIND==2
 if(uRough+uPuddle>0.)gDamp=smoothstep(.55,.64,wet(vP.xz))*.8;
 if(uNoise>0.){vec2 c=floor(vec2((abs(vP.x)-3.62)/.76,vP.z/.6));float t=h21(c+vec2(sign(vP.x)*31.,mod(c.y,400.)*.37)),b=fb(q+2.,.35),g=vn(q*30.,7200.);diffuseColor.rgb*=1.+(t-.5)*.17+(b-.5)*.3+(g-.5)*.2*fine(30.,q);diffuseColor.rgb*=mix(vec3(1.03,1.,.95),vec3(.96,1.,1.03),h21(c+7.));}
 diffuseColor.rgb*=1.-gDamp*.32;
#elif KIND==3
 if(uNoise>0.){vec2 z=vec2(vP.y,an.x>.5?vP.z:vP.x);float a=fb(z,.15),st=fb(vec2(vP.y*.12,z.y),.9),b=fb(z+4.,2.),g=vn(z*48.,11520.);diffuseColor.rgb*=1.+(a-.5)*.42+(b-.5)*.3+(g-.5)*.22*fine(48.,z);diffuseColor.rgb*=1.-smoothstep(.5,.78,st)*.26-.12*smoothstep(1.2,.0,vP.y);diffuseColor.rgb*=mix(vec3(1.05,.99,.94),vec3(.95,1.,1.05),b);}
#elif KIND==11
 if(uNoise>0.){float a=fb(q+8.,.5);diffuseColor.rgb*=1.+(a-.5)*.2;}
#elif KIND==12
 if(uNoise>0.){float a=fb(vP.xz,1.),g=vn(vP.xz*26.,6240.);diffuseColor.rgb*=1.-.22*smoothstep(.4,.75,a)-(g>.72?.25:0.)*fine(26.,vP.xz)*smoothstep(.35,.6,a);}
#elif KIND==10
 if(uNoise>0.){float g=vn(vP.xz*9.+vP.y*7.,2160.),h=vn(vP.zy*vec2(1.,1.)*21.,5040.);diffuseColor.rgb*=.72+.36*g+.28*h;}
#endif
}`);
      f = f.replace('#include <roughnessmap_fragment>', `float roughnessFactor=roughness;
{ float on=max(uRough,uSky*float(KIND==4||KIND==6||KIND==7||KIND==13||KIND==14));float R=${ro.toFixed(2)};
#if KIND==1||KIND==2
 R=mix(R,.25,gDamp);
#endif
 roughnessFactor=mix(1.,R,on);
#if KIND==1
 roughnessFactor=mix(roughnessFactor,.06,gPud);
#endif
}`).replace('#include <metalnessmap_fragment>', `float metalnessFactor=${me.toFixed(2)}*max(uRough,uSky*.8);`);
      f = f.replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
#if KIND==10
 normal=normalize(vNormal);nonPerturbedNormal=normal;
#endif`);
      f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
#if KIND==1
 if(uNormal>0.&&uRefl<.5){vec2 q=vP.xz;vec2 g=(texture2D(nMap,q*.9).xy-.5)*.95+(texture2D(nMap,vec2(q.y*.35,q.x*.41)+.37).yx-.5)*.6;
  // four worn tracks, each a shallow polished trough that wanders a little
  float w=(fb(vec2(2.,vP.z),.05)-.5)*.16,k=0.,sl=0.;for(int i=0;i<4;i++){float c=(i<2?-1.72:1.72)+(i==0||i==2?-.78:.78)+w,d=(vP.x-c)/.24;float e=exp(-d*d);k+=e;sl+=d*e*.16;}
  g*=1.-.55*min(k,1.);g*=(1.-gPud)*(1.-.8*smoothstep(8.,45.,length(vViewPosition)));vec3 n=normalize(vec3(-g.x-sl*(1.-gPud),1.,-g.y));normal=normalize((viewMatrix*vec4(n,0.)).xyz);roughnessFactor=mix(roughnessFactor,roughnessFactor*.8,min(k,1.)*uRough);diffuseColor.rgb*=1.-.1*min(k,1.);}
#endif`);
      f = f.replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );\nif(uShadow>0.)directLight.color*=uRefl>.5?1.:pcss(vWp,normalize(vNw),gl_FragCoord.xy);'));
      f = f.replace('#include <opaque_fragment>', `
 vec3 wn=normalize(vNw)*(gl_FrontFacing?1.:-1.);
 if(uLamps>0.)outgoingLight+=diffuseColor.rgb*lampLight(vWp,wn)*uLamps;
 if(uAO>0.){float ao=1.;
#if KIND==1||KIND==2||KIND==12
  for(int i=0;i<8;i++){vec4 c=uCars[i];vec2 d=abs(vWp.xz-c.xy)-vec2(.78,2.15)*c.z;float o=length(max(d,0.))+min(max(d.x,d.y),0.);ao*=1.-.72*smoothstep(.42,-.5,o)*step(.5,abs(c.w));}
  float x=abs(vP.x);if(x<3.55)ao*=1.-.42*exp(-(3.5-x)/.11);else ao*=1.-.4*exp(-max(7.35-x,0.)/.3)*step(x,7.6);
#endif
  outgoingLight*=mix(vec3(.30,.34,.41),vec3(1.),ao);}
#if KIND==8
 // canvas: light from the shop behind it soaks through, strongest near the shop
 if(uSSS>0.){float t=exp(-(7.4-abs(vP.x))*1.1);outgoingLight+=diffuseColor.rgb*vec3(1.,.72,.44)*(.22+.62*t)*uSSS*(vNw.y<0.?1.25:1.);}
#elif KIND==13
 // acrylic: lit core, softer and warmer towards the cut edge
 if(uSSS>0.){float e=max(dot(normalize(vViewPosition),normal),0.);outgoingLight=mix(outgoingLight,diffuseColor.rgb*(vSide>.5?vec3(1.5,.82,.38):mix(vec3(.95,.66,.42),vec3(1.12,.95,.76),smoothstep(.05,.75,e))),.8*uSSS);}
#elif KIND==14
 if(uSSS>0.){vec2 c=abs(vMapUv-.5)*2.;float e=1.-.3*pow(max(c.x,c.y),4.);outgoingLight+=diffuseColor.rgb*vec3(1.05,.93,.78)*.62*e*uSSS;}
#elif KIND==11||KIND==3||KIND==9
 // spill on the fascia round the letters, and warm rooms behind the glass
 if(uSSS>0.){float x=abs(vP.x),y=vP.y;float inn=(KIND==3?0.:1.)*smoothstep(7.55,7.8,x)*step(x,10.75)*smoothstep(3.05,2.7,y);float fas=step(x,7.45)*step(7.0,x)*exp(-(y-3.12)*(y-3.12)/.09);outgoingLight+=diffuseColor.rgb*(vec3(1.,.68,.38)*.62*inn+vec3(1.,.8,.55)*.2*fas)*uSSS;}
#endif
#if KIND==1
 if(gPud>0.&&uRefl<.5){vec3 v=normalize(cameraPosition-vWp);float t=uTime,far=1.-smoothstep(12.,60.,length(cameraPosition-vWp));vec2 q=vP.xz;
  vec2 rp=vec2(vn(q*7.+vec2(t*.9,0.),1680.)-vn(q*7.+vec2(t*.9+.6,0.),1680.),vn(q*8.+vec2(4.,0.)+vec2(0.,1.)*floor(0.),1920.)-vn(q*8.+vec2(4.7+t*.15,0.),1920.));
  rp+=.45*vec2(vn(q*23.+vec2(t*1.7,0.),5520.)-.5,vn(q*23.+vec2(9.-t*1.3,0.),5520.)-.5);vec2 s=gl_FragCoord.xy/uRes;s.y=1.-s.y;s+=rp*vec2(.010,.022)*(.35+far);
  float F=.02+.98*pow(1.-max(v.y,0.),5.);vec3 r=texture2D(rMap,clamp(s,.002,.998)).rgb;outgoingLight=mix(outgoingLight,r,clamp(F*1.25,0.,.92)*gPud);}
#endif
#include <opaque_fragment>`);
      f = f.replace('#include <dithering_fragment>', `#include <dithering_fragment>\n${m.transparent ? '' : `gl_FragColor.a=mix(1.,${mask.toFixed(2)},uMask);`}`);
      s.fragmentShader = `#define KIND ${K}\n` + f;
    };
    m.customProgramCacheKey = () => name + mask + m.transparent; m.envMapIntensity = en; m.needsUpdate = true;
  }
  const lampPatch = (m, mask) => { m.onBeforeCompile = s => { s.uniforms.uGain = U.uGain; s.uniforms.uMask = U.uMask; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGain,uMask;').replace('#include <opaque_fragment>', 'outgoingLight*=uGain;\n#include <opaque_fragment>').replace('#include <dithering_fragment>', `gl_FragColor.a=mix(1.,${mask.toFixed(2)},uMask);`); }; m.customProgramCacheKey = () => 'lamp' + mask; m.needsUpdate = true; };
  const MASK = { street: 1, hero: 0, same: .25, oncoming: .6 };
  for (const set in MATS) for (const k in MATS[set]) k === 'lamp' ? lampPatch(MATS[set][k], MASK[set]) : patch(MATS[set][k], k, MASK[set]);
  signMats.forEach(m => patch(m, 'sign', 1));

  /* ---------- 5: evening sky, drawn once as an HDR panorama, used as background, ambient light and reflections ---------- */
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(); quad.frustumCulled = false; qs.add(quad);
  const VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const pass = (fs, un) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: un, depthTest: false, depthWrite: false, toneMapped: false });
  const draw = (mat, target) => { quad.material = mat; renderer.setRenderTarget(target); renderer.render(qs, quadCam); };
  let sky = null, env = null;
  function makeSky() {
    const t = new THREE.WebGLRenderTarget(2048, 1024, { type: THREE.HalfFloatType, depthBuffer: false }); t.texture.mapping = THREE.EquirectangularReflectionMapping; t.texture.colorSpace = THREE.LinearSRGBColorSpace; t.texture.wrapS = THREE.RepeatWrapping;
    draw(pass(`varying vec2 vUv;uniform vec3 s;${NOISE}
float n(vec2 p){float a=0.,k=.5;for(int i=0;i<6;i++){a+=k*vn(p,1e5);p=mat2(1.62,1.18,-1.18,1.62)*p+vec2(31.7,11.3);k*=.5;}return a;}
float cov(vec2 p){vec2 w=vec2(n(p*.7+3.),n(p*.7+19.));return n(p*vec2(1.,.55)+w*1.25);}
void main(){float ph=(vUv.x-.5)*6.28318,th=(vUv.y-.5)*3.14159;vec3 d=vec3(cos(th)*cos(ph),sin(th),cos(th)*sin(ph));float mu=max(dot(d,s),0.),y=max(d.y,0.);
 vec3 c=mix(vec3(.42,.50,.62),vec3(.12,.215,.40),pow(y,.42));c*=.62;c+=vec3(1.05,.46,.17)*pow(mu,7.)*exp(-y*3.4)*.62+vec3(1.4,.74,.34)*pow(mu,70.)*.6;
 vec2 p=d.xz/(y+.16)*1.15+40.;float k=cov(p),m=smoothstep(.43,.66,k)*smoothstep(-.01,.1,d.y);float lit=clamp((k-cov(p+normalize(s.xz)*.16))*3.4+.35,0.,1.);
 vec3 cl=mix(vec3(.060,.092,.155),vec3(.20,.265,.375),lit*.8);cl+=vec3(1.5,.70,.30)*lit*pow(mu,4.)*.62+vec3(1.,.44,.2)*pow(mu,14.)*(1.-m*.55)*.35;c=mix(c,cl,m*.93);
 float disc=smoothstep(.99993,.99997,dot(d,s));c+=vec3(60.,36.,17.)*disc*(1.-m*.6);c=mix(c,vec3(.085,.082,.085),smoothstep(.0,-.05,d.y));gl_FragColor=vec4(c,1.);}`, { s: { value: SUN } }), t);
    const P = new THREE.PMREMGenerator(renderer); env = P.fromEquirectangular(t.texture).texture; renderer.setRenderTarget(null); sky = t.texture;
  }
  const sun = new THREE.DirectionalLight('#ffb676', 5.2); sun.position.copy(SUN); const flatSky = scene.background, flatLight = light.intensity;
  function lights() { // sky and shadows share the one low sun
    const on = U.uSky.value, sh = U.uShadow.value; if (on && !sky) makeSky(); scene.environment = on ? env : null; scene.environmentIntensity = 1.05; scene.background = on ? sky : flatSky; light.intensity = on ? 0 : sh ? flatLight * .62 : flatLight; light.visible = !on; sun.intensity = on ? 4.4 : 3; if (on || sh) scene.add(sun); else scene.remove(sun); U.uLamps.value = on ? 1 : on2.vol ? .5 : 0; U.uGain.value = on ? 3.2 : 1;
  }
  const on2 = { vol: 0, blur: 0, grade: 0, part: 0 };

  /* ---------- 6: the sun's own depth map ---------- */
  const SM = 2048, sRT = new THREE.WebGLRenderTarget(SM, SM, { depthBuffer: true }); sRT.depthTexture = new THREE.DepthTexture(SM, SM, THREE.UnsignedIntType); sRT.depthTexture.minFilter = sRT.depthTexture.magFilter = THREE.NearestFilter; const sCam = new THREE.OrthographicCamera(-22, 22, 22, -22, 1, 330), sMatl = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide }); U.sMap.value = sRT.depthTexture; U.sSpan.value = 329;
  const R3 = new V3(), U3 = new V3();
  function shadowPass(z) {
    const back = camera.getWorldDirection(R3).z > .25, c = new V3(0, 3, back ? z + 40 : z - 42); sCam.position.copy(c).addScaledVector(SUN, 190); sCam.up.set(0, 1, 0); sCam.lookAt(c); sCam.updateMatrixWorld(); const tx = 44 / SM; R3.setFromMatrixColumn(sCam.matrixWorld, 0); U3.setFromMatrixColumn(sCam.matrixWorld, 1); const a = sCam.position.dot(R3), b = sCam.position.dot(U3); sCam.position.addScaledVector(R3, Math.round(a / tx) * tx - a).addScaledVector(U3, Math.round(b / tx) * tx - b); sCam.updateMatrixWorld(); U.sMat.value.multiplyMatrices(sCam.projectionMatrix, sCam.matrixWorldInverse);
    hide(['pane', 'carglass', 'lamp', 'marking'], true); const bg = scene.background; scene.background = null; scene.overrideMaterial = sMatl; renderer.setRenderTarget(sRT); renderer.clear(); renderer.render(scene, sCam); scene.overrideMaterial = null; scene.background = bg; hide(null, false);
  }
  const hidden = []; function hide(names, on) { if (!on) { hidden.forEach(o => o.visible = true); hidden.length = 0; return; } scene.traverseVisible(o => { if ((o.isMesh || o.isPoints) && (names.includes(o.name) || o.isPoints)) hidden.push(o); }); hidden.forEach(o => o.visible = false); }

  /* ---------- 7: the street seen from below the road, for the puddles ---------- */
  const rRT = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType }), rCam = new THREE.PerspectiveCamera(); U.rMap.value = rRT.texture;
  function mirrorPass() {
    const m = camera.matrixWorld, r = new V3().setFromMatrixColumn(m, 0), u = new V3().setFromMatrixColumn(m, 1), f = new V3().setFromMatrixColumn(m, 2), p = new V3().setFromMatrixPosition(m); for (const v of [r, u, f, p]) v.y *= -1; u.negate(); rCam.matrixAutoUpdate = false; rCam.matrix.makeBasis(r, u, f).setPosition(p); rCam.matrixWorld.copy(rCam.matrix); rCam.matrixWorldInverse.copy(rCam.matrix).invert(); rCam.projectionMatrix.copy(camera.projectionMatrix); rCam.projectionMatrixInverse.copy(camera.projectionMatrixInverse); rCam.matrixWorldAutoUpdate = false;
    hide(['road', 'paving', 'marking', 'pane'], true); U.uRefl.value = 1; renderer.setRenderTarget(rRT); renderer.clear(); renderer.render(scene, rCam); U.uRefl.value = 0; hide(null, false);
  }

  /* ---------- 9: tyre mist and exhaust vapour, pushed by gravity and slowed by drag ---------- */
  const PN = 620, P = Array.from({ length: PN }, () => ({ l: 9, al: 0, x: 0, y: -9, z: 0, a: 0, b: 0, c: 0, m: 1, k: 0 })), pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PN * 3), 3)); pg.setAttribute('d', new THREE.BufferAttribute(new Float32Array(PN * 3), 3));
  const pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { h: { value: 800 }, col: { value: new THREE.Color(.62, .66, .72) } }, vertexShader: 'attribute vec3 d;varying vec2 v;uniform float h;void main(){v=d.yz;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(d.x*h/-p.z,260.);}', fragmentShader: 'varying vec2 v;uniform vec3 col;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float n=.75+.25*sin(q.x*4.+v.y*9.)*sin(q.y*5.+v.y*17.);gl_FragColor=vec4(col,v.x*pow(1.-r,1.8)*n);}' }), pts = new THREE.Points(pg, pm); pts.frustumCulled = false; pts.renderOrder = 5; let pi = 0, acc = 0; const rn = Math.random;
  function emit(o, v, dir, hz) { const x = o.position.x, z = o.position.z, w = hz && U.uPuddle.value + U.uRough.value ? 1 : .6; for (const s of [-1, 1]) { const p = P[pi++ % PN]; Object.assign(p, { l: 0, m: .5 + rn() * .55, x: x + s * (.78 + rn() * .16), y: .06, z: z + dir * (1.62 + rn() * .2), a: s * (.2 + rn() * .5), b: .5 + rn() * 1.1, c: -dir * v * .62 + dir * rn() * 1.6, k: 0, al: .075 * w }); } if (rn() < .4) { const p = P[pi++ % PN]; Object.assign(p, { l: 0, m: .9 + rn() * .8, x: x - .56, y: .27, z: z + dir * 2.5, a: (rn() - .5) * .2, b: .12 + rn() * .15, c: -dir * v * .86 + dir * .7, k: 1, al: .05 }); } }
  function particles(dt) {
    if (S.play || force) { acc += dt * 60; const L = [[hero, S.v, 1], ...traffic.filter(q => q.o.visible && Math.abs(q.d) < 60).map(q => [q.o, q.on ? q.v : S.v, q.on ? -1 : 1])]; while (acc > 1) { acc -= 1; for (const [o, v, d] of L) if (rn() < (o === hero ? .85 : .4)) emit(o, v, d, 1); } }
    const A = pg.attributes.position, D = pg.attributes.d, t = S.t; P.forEach((p, i) => { p.l += dt; if (p.l > p.m) { A.setXYZ(i, 0, -50, 0); D.setXYZ(i, 0, 0, 0); return; } const g = p.k ? .22 : -3.4, dr = Math.exp(-dt * (p.k ? 1.6 : 3.1)); p.b += g * dt; p.a = p.a * dr + Math.sin(t * 3 + i) * .02; p.b *= dr; p.c *= dr; p.x += p.a * dt; p.y = Math.max(.03, p.y + p.b * dt); p.z += p.c * dt; const u = p.l / p.m; A.setXYZ(i, p.x, p.y, p.z); D.setXYZ(i, p.k ? .16 + u * .55 : .16 + u * .7, p.al * Math.min(1, u * 7) * (1 - u) * (1 - u), i * .37); }); A.needsUpdate = D.needsUpdate = true;
  }
  let force = false; window.__force = v => force = v; window.__warm = dt => { S.t += dt; S.s += S.v * dt; hero.position.z = -(S.s % LEN); traffic.forEach(q => { q.o.position.z = hero.position.z - q.d; }); particles(dt); };

  /* ---------- 4, 10: contact shade and light in the air, from the depth buffer ---------- */
  const DEPTH = `uniform sampler2D tD;uniform mat4 iV;uniform vec3 eye;vec3 wp(vec2 u){vec4 p=iV*vec4(u*2.-1.,texture2D(tD,u).r*2.-1.,1.);return p.xyz/p.w;}`;
  const main = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: 4 }); main.depthTexture = new THREE.DepthTexture(2, 2, THREE.FloatType);
  const mk = () => new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, depthBuffer: false }), fx = mk(), comb = mk(), b1 = mk(), b2 = mk(), b3 = mk(), b4 = mk();
  const X = { tD: { value: main.depthTexture }, iV: { value: new THREE.Matrix4() }, VP: { value: new THREE.Matrix4() }, eye: { value: new V3() }, sz: { value: new THREE.Vector2() }, fr: { value: 0 }, wAO: { value: 0 }, wV: { value: 0 }, sunOn: { value: 0 }, zc: { value: 0 } };
  const fxM = pass(`varying vec2 vUv;uniform vec2 sz;uniform float fr,wAO,wV,sunOn,uTime,zc;uniform mat4 VP;uniform vec4 uCars[8];${NOISE}${SHADOW}${DEPTH}
void main(){float z=texture2D(tD,vUv).r;vec3 p=wp(vUv);float j=ign(gl_FragCoord.xy+fr*5.588),ao=1.;vec3 v=p-eye;float L=length(v);
 if(wAO>0.&&z<.99999&&L<90.){vec2 e=1./sz;vec3 a=wp(vUv+vec2(e.x,0.))-p,b=p-wp(vUv-vec2(e.x,0.)),c=wp(vUv+vec2(0.,e.y))-p,d=p-wp(vUv-vec2(0.,e.y));vec3 dx=dot(a,a)<dot(b,b)?a:b,dy=dot(c,c)<dot(d,d)?c:d;vec3 n=normalize(cross(dx,dy));float s=0.;
  for(int i=0;i<14;i++){float t=(float(i)+j)*2.39996,h=(float(i)+.5)/14.,r=sqrt(1.-h*h)*1.;vec3 t1=normalize(abs(n.y)<.9?cross(n,vec3(0.,1.,0.)):cross(n,vec3(1.,0.,0.))),t2=cross(n,t1);float R=.62*mix(.12,1.,h21(vec2(float(i),j)));vec3 q=p+n*.02+(t1*cos(t)*r+t2*sin(t)*r+n*(1.-h*.9))*R;vec4 k=VP*vec4(q,1.);vec2 u=k.xy/k.w*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)continue;vec3 w=wp(u);float D=length(q-eye)-length(w-eye);s+=smoothstep(.015,.05,D)*smoothstep(1.3,.35,D);}ao=1.-s/14.*.95;ao=mix(ao,1.,smoothstep(50.,90.,L));}
 vec3 g=vec3(0.);if(wV>0.){vec3 d=v/L;float E=min(L,75.),mu=dot(d,sunDir),ph=.045+.32*pow(max(mu,0.),10.)+.1*pow(max(mu,0.),3.);const int N=22;for(int i=0;i<N;i++){float a=(float(i)+j)/float(N);a=a*a;float t=a*E,dt=E*(2.*(float(i)+j)/float(N))/float(N);vec3 q=eye+d*t;float y=max(q.y,0.),den=.0022+.0125*exp(-y*1.3)*(.35+1.3*vn(q.xz*.33+vec2(uTime*.12,0.),1e5));vec3 l=vec3(0.);
   if(sunOn>0.){vec3 c=(sMat*vec4(q,1.)).xyz*.5+.5;float s=any(lessThan(c.xy,vec2(0.)))||any(greaterThan(c.xy,vec2(1.)))?.4:step(c.z-.0006,sTap(c.xy));l+=vec3(1.,.62,.32)*s*ph*4.2;}
   for(int s=0;s<2;s++){float x=s==0?-3.3:3.3,o=s==0?-10.:-22.,Z=o+24.*floor((q.z-o)/24.+.5);vec3 k=q-vec3(x,5.72,Z);float r=length(k);l+=vec3(1.,.63,.3)*smoothstep(.62,.93,-k.y/r)/(1.+r*r*.22)*7.;}
   for(int c=0;c<4;c++){vec4 C=uCars[c];float G=C.w<0.?1.:-1.;for(int h=0;h<2;h++){vec3 k=q-vec3(C.x+(h==0?-.55:.55),.62,C.y+G*2.45);float r=length(k);l+=vec3(.85,.93,1.)*smoothstep(.955,.996,dot(k/r,normalize(vec3(0.,-.03,G))))/(1.+r*r*.09)*step(.5,abs(C.w))*3.2;}}
   g+=l*den*dt;}g=min(g*wV,vec3(2.));}gl_FragColor=vec4(g,ao);}`, { ...X, sMap: U.sMap, sMat: U.sMat, sunDir: U.sunDir, sSpan: U.sSpan, uTime: U.uTime, uCars: U.uCars });
  const coM = pass(`varying vec2 vUv;uniform sampler2D tC,tF;uniform vec2 sz;uniform float wAO,wV;${DEPTH}
void main(){vec4 c=texture2D(tC,vUv);if(wAO+wV>0.){float d=length(wp(vUv)-eye),W=0.;vec4 s=vec4(0.);for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 u=vUv+vec2(float(x),float(y))*sz;float q=length(wp(u)-eye),w=exp(-abs(q-d)*7./(1.+d*.12))+1e-4;s+=texture2D(tF,u)*w;W+=w;}s/=W;c.rgb*=mix(vec3(.33,.37,.45),vec3(1.),mix(1.,s.a,wAO));c.rgb+=s.rgb;}gl_FragColor=c;}`, { ...X, tC: { value: main.texture }, tF: { value: fx.texture }, sz: { value: new THREE.Vector2() } });
  const dn = pass(`varying vec2 vUv;uniform sampler2D t;uniform vec2 e;uniform float cut;void main(){vec3 s=vec3(0.);float W=0.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){float w=exp(-float(x*x+y*y)*.32);vec3 c=texture2D(t,vUv+vec2(float(x),float(y))*e).rgb;if(cut>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(cut,cut*2.6,l)/(1.+l*.12);}s+=min(c,vec3(12.))*w;W+=w;}gl_FragColor=vec4(s/W,1.);}`, { t: { value: null }, e: { value: new THREE.Vector2() }, cut: { value: 0 } });
  /* ---------- 11, 12: shutter and finish ---------- */
  const fin = pass(`varying vec2 vUv;uniform sampler2D t,h1,h2,h3;uniform float sh,vz,grade,time,hdr,dof,foc;uniform mat4 VP;uniform vec2 sz;${NOISE}${DEPTH}
vec3 oe(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));}
vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec4 c=texture2D(t,vUv);vec3 o=c.rgb;
 if(dof>0.){float D=length(wp(vUv)-eye),R=dof*clamp((D-foc*1.25)/D,0.,1.);if(R>.0004){float j=ign(gl_FragCoord.xy)*6.28,W=1.;vec3 s=min(o,vec3(3.));for(int i=0;i<36;i++){float a=float(i)*2.39996+j,q=sqrt((float(i)+.5)/36.);vec2 u=vUv+vec2(cos(a),sin(a)*sz.x/sz.y)*q*R;float w=step(foc*1.25,length(wp(u)-eye));s+=min(texture2D(t,u).rgb,vec3(3.))*w;W+=w;}o=s/W;}}
 if(sh>0.&&c.a>.1){vec3 p=wp(vUv);if(texture2D(tD,vUv).r>.99999)p=eye+normalize(p-eye)*400.;float q=c.a>.9?vz:(c.a>.5?vz+9.5:0.);vec4 k=VP*vec4(p-vec3(0.,0.,q*sh),1.);vec2 d=k.xy/k.w*.5+.5-vUv;if(k.w<.2)d=vec2(0.);float l=length(d*vec2(sz.x/sz.y,1.));d*=min(1.,.085/max(l,1e-5));float j=ign(gl_FragCoord.xy)-.5,W=1.;vec3 s=o;for(int i=0;i<14;i++){vec2 u=vUv+d*((float(i)+.5+j)/14.-.5);vec4 a=texture2D(t,u);float w=step(.1,a.a);s+=a.rgb*w;W+=w;}o=s/W;}
 if(grade>0.){vec3 b=texture2D(h1,vUv).rgb*.45+texture2D(h2,vUv).rgb*.33+texture2D(h3,vUv).rgb*.22;o+=b*vec3(.20,.105,.055);o*=hdr>0.?1.02:.84;float Y=dot(o,vec3(.2126,.7152,.0722));o*=mix(vec3(.955,.985,1.06),vec3(1.07,1.0,.90),smoothstep(.03,.62,Y));o=mix(vec3(Y),o,1.06);o=film(o*.86);o=mix(o,o*o*(3.-2.*o),.16);o=o*.985+vec3(.004,.006,.010);
  vec2 q=(vUv-.5)*vec2(min(sz.x/sz.y,1.3),1.);o*=1.-.34*smoothstep(.25,.98,length(q)*1.18);}
 else{o=mix(o,1.-exp(-o*1.05),hdr*.75);o=clamp(o,0.,1.);}
 o=oe(o);if(grade>0.){float g=h21(gl_FragCoord.xy+fract(time*7.13)*917.)+h21(gl_FragCoord.xy*.71+fract(time*3.7)*431.)-1.;o+=g*.026*(1.-.55*dot(o,vec3(.33)));}gl_FragColor=vec4(o,1.);}`, { ...X, t: { value: comb.texture }, h1: { value: b1.texture }, h2: { value: b2.texture }, h3: { value: b3.texture }, sh: { value: 0 }, vz: { value: 0 }, grade: { value: 0 }, time: { value: 0 }, dof: { value: 0 }, foc: { value: 1 }, hdr: { value: 0 }, sz: { value: new THREE.Vector2() } });

  let rs = 1; const setSize = () => { const w = renderer.domElement.width, h = renderer.domElement.height; U.uRes.value.set(w, h); main.setSize(w, h); comb.setSize(w, h); const a = w >> 1, b = h >> 1; fx.setSize(a, b); rRT.setSize(a, b); [b1, b2, b3, b4].forEach((t, i) => t.setSize(Math.max(2, w >> (i + 2)), Math.max(2, h >> (i + 2)))); fxM.uniforms.sz.value.set(a, b); coM.uniforms.sz.value.set(1 / a, 1 / b); fin.uniforms.sz.value.set(w, h); pm.uniforms.h.value = h * .9; };
  let n = 0;
  window.__look = o => Object.assign(LOOK, o); const LOOK = { env: 1, dof: 0, focus: 1, room: 0, air: 1 };
  function frame(dt) { U.uRoom.value = LOOK.room; scene.environmentIntensity = 1.05 * LOOK.env; pts.visible = !LOOK.room;
    const z = hero.position.z, u = U; camera.updateMatrixWorld(); u.uTime.value = S.t; n++; if (main.width !== renderer.domElement.width || main.height !== renderer.domElement.height) setSize();
    // nearest cars: x, z, scale, and heading in the sign of w
    cars[0].set(hero.position.x, z, 1, 1); const near = traffic.filter(q => q.o.visible).sort((a, b) => Math.abs(a.d - 8) - Math.abs(b.d - 8)); const lit = [...near.filter(q => q.on).slice(0, 2), ...near.filter(q => !q.on).slice(0, 1)], rest = near.filter(q => !lit.includes(q)); [...lit, ...rest].slice(0, 7).forEach((q, i) => cars[i + 1].set(q.o.position.x, q.o.position.z, 1, q.on ? -1 : 1));
    X.VP.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); X.iV.value.copy(X.VP.value).invert(); X.eye.value.setFromMatrixPosition(camera.matrixWorld); X.fr.value = n % 16; sun.position.copy(SUN).multiplyScalar(50);
    if (on2.part && !S.free) particles(dt); if (u.uShadow.value || (on2.vol && u.uSky.value)) shadowPass(z); if (u.uPuddle.value) mirrorPass();
    renderer.setRenderTarget(main); renderer.clear(); renderer.render(scene, camera);
    X.wAO.value = u.uAO.value; X.wV.value = on2.vol * LOOK.air; X.sunOn.value = u.uSky.value || u.uShadow.value ? 1 : 0; if (X.wAO.value + X.wV.value) draw(fxM, fx); draw(coM, comb);
    if (on2.grade) { let src = comb; for (const [t, i] of [[b1, 0], [b2, 1], [b3, 2]]) { dn.uniforms.t.value = src.texture; dn.uniforms.e.value.set(1 / src.width * (i ? 1.6 : 1.8), 1 / src.height * (i ? 1.6 : 1.8)); dn.uniforms.cut.value = i ? 0 : 1; draw(dn, t); src = t; } }
    const f = fin.uniforms; f.sh.value = on2.blur ? (window.__shutter ?? .042) : 0; f.vz.value = !S.free && (S.play || force) ? S.v : 0; f.grade.value = on2.grade; f.dof.value = LOOK.dof; f.foc.value = LOOK.focus; f.time.value = S.t; f.hdr.value = u.uSky.value; draw(fin, null);
  }
  /* pipeline runs only while something needs it, so the baseline stays a plain render */
  let count = 0; const need = d => { count += d; U.uMask.value = count ? 1 : 0; ctx.setFrame(count ? frame : null); };
  const T = (id, name, on, off) => add({ id, name, on() { need(1); on(); }, off() { off(); need(-1); }, resize() { main.width = 0; }, start: true });
  const uni = k => [() => { U[k].value = 1; }, () => { U[k].value = 0; }];
  renderer.autoClear = true; setSize();
  T('noise', '1. Road and brick noise', ...uni('uNoise'));
  T('normal', '2. Asphalt normal map', ...uni('uNormal'));
  T('rough', '3. Wet and dry roughness', ...uni('uRough'));
  T('ao', '4. Contact shade', ...uni('uAO'));
  T('sky', '5. Evening HDR sky', () => { U.uSky.value = 1; lights(); }, () => { U.uSky.value = 0; lights(); });
  T('shadow', '6. Soft long shadows', () => { U.uShadow.value = 1; lights(); }, () => { U.uShadow.value = 0; lights(); });
  T('puddle', '7. Rain puddles', ...uni('uPuddle'));
  T('sss', '8. Backlit signs', ...uni('uSSS'));
  T('mist', '9. Tyre mist and vapour', () => { on2.part = 1; scene.add(pts); }, () => { on2.part = 0; scene.remove(pts); });
  T('beams', '10. Light beams', () => { on2.vol = 1; lights(); }, () => { on2.vol = 0; lights(); });
  T('blur', '11. Motion blur', () => { on2.blur = 1; }, () => { on2.blur = 0; });
  T('grade', '12. Film finish', () => { on2.grade = 1; }, () => { on2.grade = 0; });
}
