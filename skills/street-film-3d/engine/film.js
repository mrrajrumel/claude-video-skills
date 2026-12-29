/* Plays film.json: one camera move and one line of type per shot, then the end card.
   go(frame) draws any frame on its own, so frames can be rendered in any order. */
import { LOGO, RATIO } from './art.js';
import { Figure, Phone, holding, cafe, scanner, cup, nozzle, ease, STRIDE } from './actors.js';
const F = window.FILM, W = innerWidth, H = innerHeight, K = Math.min(W / 1080, H / 1500), FPS = F.fps, wide = W > H;
const cl = t => Math.min(1, Math.max(0, t)), io = (t, a, b) => { t = cl((t - a) / (b - a)); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }, out = t => 1 - Math.pow(1 - cl(t), 4), L = (a, b, t) => a + (b - a) * t;

/* Camera moves. at = metres along the 240 m street. cam(u, x, z) gets progress 0..1 and the lead car's
   position (it drives towards -z) and returns [camera x, y, z, look-at x, y, z, field of view]. */
export const MOVES = {
  rear:   { at: 2,   cam: (u, x, z) => [x + L(.75, .35, u), L(.7, 1.2, u), z + L(6.8, 8.3, u), x + .3, L(1, 1.25, u), z - 2, 46] },
  driver: { at: 58,  cam: (u, x, z) => [x + L(2.1, 1.75, u), L(1.62, 1.55, u), z - L(6.6, 5.7, u), x + .15, 1.05, z + .3, 38] },
  fleet:  { at: 150, cam: (u, x, z) => [x + L(3.1, 2.7, u), L(5.6, 4.3, u), z + L(9, 11, u), x + 1.4, .7, z - L(9, 11, u), 48] },
  side:   { at: 7, shutter: .009,   cam: (u, x, z) => [x + 5.6, 1.35, z + L(1.5, -1.4, u), x - 1.5, L(1.5, 1.65, u), z + L(-.3, -.7, u), 54] },
  fuel:   { at: 20,  cam: (u, x, z) => [x + L(3.4, 2.9, u), 1.15, z + L(6.4, 5.6, u), x - 2.6, 2.3, z - 7, 52] },
  board:  { at: 66,  cam: (u, x, z) => [x + L(1.4, .9, u), 1.7, z + L(4, 0, u), x - 1.7, 2.7, z - L(13, 14, u), 40] },
  shop:   { at: 63,  shutter: .009,  cam: (u, x, z) => [x + L(4.6, 4.2, u), 1.5, z + L(2, -1.5, u), x - 5, 2.9, z + L(-3.5, -7, u), 58] },
  nose:   { at: 108, cam: (u, x, z) => [x + L(-1.3, -.3, u), L(.5, .62, u), z - L(8, 6.6, u), x + .35, .95, z + 4, 40] },
  rise:   { at: 196, cam: (u, x, z) => [x + L(.9, .2, u), L(2.1, 8.2, io(u, 0, 1)), z + L(8.4, 12, io(u, 0, 1)), x + L(.4, 1.5, u), L(1.1, 1.6, u), z - L(3, 14, io(u, 0, 1)), 48] },
};
/* Scenes on foot. at = the metre of street they happen on; show() lists what is on set; act(t, u) poses it. */
const K3 = window.__kit, V = (x, y, z) => new K3.V3(x, y, z), C = F.cast;
const driver = new Figure({ ...C.driver, grip: { L: 2, R: 1 } }), staff = new Figure({ ...C.staff, apron: F.brand.main, grip: { L: 1, R: 1 } }), room = cafe();
const pocket = new Phone('id'), pocketFuel = new Phone('fuel'), gun = scanner(), coffee = cup(), pump = nozzle([-.88, -.15, .3]); K3.scene.add(pocket.g, pocketFuel.g);
const close = { id: new Phone('id'), fuel: new Phone('fuel'), map: new Phone('map'), shop: new Phone('shop') }, held = {}; for (const k in close) held[k] = holding(close[k], C.driver);
const parked = K3.saloon(F.car || F.brand.main, true, { empty: 1 }); parked.position.set(-10.3, .02, -41.6); K3.scene.add(parked);
const PROPS = { driver: driver.g, staff: staff.g, room, pocket: pocket.g, pocketFuel: pocketFuel.g, gun, coffee, pump, parked, idHand: held.id, fuelHand: held.fuel, mapHand: held.map, shopHand: held.shop };
const local = (f, x, y, z) => f.g.worldToLocal(V(x, y, z)), carry = (f, s, ph, tilt) => { f.g.updateMatrixWorld(true); const h = f.seg['h' + s], w = h.localToWorld(V(0, -.075, .02)); ph.position.copy(w); ph.position.y += .045; ph.rotation.set(tilt, f.g.rotation.y, 0, 'YXZ'); };
const route = pts => { const c = new K3.THREE.CatmullRomCurve3(pts.map(p => V(...p))), len = c.getLength(); return (f, m, y) => { const u = Math.min(1, m / len), p = c.getPointAt(u), d = c.getTangentAt(u); f.g.position.set(p.x, y, p.z); f.g.rotation.y = Math.atan2(-d.x, -d.z); f.walk(m / STRIDE + .15); }; };
const toDoor = route([[-5.05, 0, -14.9], [-5.1, 0, -16.2], [-5.7, 0, -17.35], [-6.95, 0, -18.15]]), toToilet = route([[-.35, 0, -21.1], [.8, 0, -21.35], [1.9, 0, -21.7], [2.9, 0, -21.82]]);
const inside = { env: .42, room: 1, air: 0 };
Object.assign(MOVES, {
  pump: { at: 41.6, foot: 1, show: 'driver parked pump pocketFuel', act(t) { const f = driver; f.g.position.set(-11.78, .02, -40.12); f.g.rotation.y = -1.95; f.rest(t); f.g.updateMatrixWorld(true); const n = local(f, -11.43, .93, -40.2); f.arm('R', n.x, n.y, n.z, .8); pump.position.set(-11.4, .9, -40.2); const k = ease(t, .25, .95); f.arm('L', L(-.27, -.1, k), L(.92, 1.24, k), L(-.08, -.36, k), .6); f.head.rotation.set(-.3 * k + .1, .12 * k, 0); carry(f, 'L', pocketFuel.g, -.55 * k); pocketFuel.g.visible = k > .12; pocketFuel.draw(Math.max(0, t - .4)); },
    cam: u => [L(-10.75, -11.0, u), L(1.62, 1.55, u), L(-36.2, -36.9, u), -11.45, 1.35, -40.3, 44] },
  meet: { at: 41.6, foot: 1, show: 'driver parked', act(t) { const f = driver; f.g.position.set(-9.05, .02, -37.9); f.g.rotation.y = Math.PI + .1; f.rest(t); const k = ease(t, .3, 1.0); f.arm('L', -.215, .895, -.075, 1.1, 1); f.arm('R', .215, .895, -.075, 1.1, 1); f.seg.hL.visible = f.seg.hR.visible = false; f.head.rotation.set(L(-.3, .03, k), L(.35, -.03, k), 0); },
    cam: u => [L(-9.35, -9.25, u), L(1.56, 1.6, u), L(-35.5, -35.9, u), -9.12, L(1.5, 1.57, u), -37.9, 36] },
  walk: { at: 16, foot: 1, show: 'driver', act(t) { toDoor(driver, .15 + t * STRIDE, .14); driver.head.rotation.set(0, 0, 0); }, cam: u => [L(-.1, -.5, u), 1.5, L(-14.4, -15.3, u), -7.4, L(1.95, 2, u), L(-15.7, -16.7, u), 58] },
  till: { at: 236, foot: 1, look: inside, show: 'driver staff room pocket gun coffee', act(t) { const f = driver, s = staff; f.g.position.set(-.1, 0, -22.12); f.g.rotation.y = 0; f.rest(t); const k = ease(t, .1, .75); f.arm('R', L(.27, .13, k), L(.92, 1.21, k), L(-.08, -.42, k), .6); f.head.rotation.set(-.16 * k, 0, 0); carry(f, 'R', pocket.g, -.35 * k); pocket.g.visible = k > .12; pocket.draw(Math.max(0, t - .55));
      s.g.position.set(.0, 0, -23.72); s.g.rotation.y = Math.PI - .05; s.rest(t + 2); s.head.rotation.set(-.2, Math.sin(t * .8) * .08, 0); const a = ease(t, .5, 1.05) - ease(t, 1.55, 2), c = ease(t, 1.45, 2.15); s.g.updateMatrixWorld(true); const g1 = [L(.3, .13, a), L(1.12, 1.28, a), L(-23.35, -22.98, a)], n = local(s, g1[0], g1[1], g1[2]); s.arm('L', n.x, n.y, n.z, .7); gun.position.set(g1[0], g1[1] + .03, g1[2] + .05); gun.rotation.set(0, Math.PI - .15, 0);
      const cp = [L(-.62, -.3, c), 1.035, L(-23.2, -22.86, c)], m = local(s, cp[0] - .01, cp[1] + .085, cp[2] - .05); s.arm('R', m.x, m.y, m.z, .7); coffee.position.set(...cp); }, cam: u => [L(2.5, 2.3, u), L(1.62, 1.56, u), L(-20.7, -21, u), 0, 1.3, -22.85, 50] },
  scan: { at: 236, foot: 1, look: { ...inside, dof: .02, focus: .42 }, show: 'staff room idHand gun', act(t) { close.id.draw(t); const h = held.id; h.position.set(-.004 + Math.sin(t * 1.7) * .0012, 1.3 + Math.sin(t * 2.3) * .001 - .05 * (1 - ease(t, 0, .4)), -21.6); h.rotation.set(-.1, .06 + Math.sin(t * 1.3) * .01, .015); const a = 1 - ease(t, .6, .95); staff.g.position.set(.1, 0, -23.5); staff.g.rotation.y = Math.PI; staff.rest(t); staff.head.rotation.set(-.15, 0, 0); gun.position.set(.085 + (1 - a) * .2, 1.335 - (1 - a) * .02, -21.55); gun.rotation.set(-.1, .75, 0); },
    cam: u => [0, 1.345, L(-21.17, -21.2, u), 0, 1.342, -21.6, 34] },
  fuelscan: { at: 41.6, foot: 1, look: { dof: .02, focus: .42 }, show: 'fuelHand pump parked', act(t) { close.fuel.draw(t); pump.position.set(-11.4, .9, -40.2); held.fuel.position.set(-11.45, 1.36 + Math.sin(t * 2.3) * .001 - .05 * (1 - ease(t, 0, .4)), -38.35); held.fuel.rotation.set(-.1, .06, .015); }, cam: u => [-11.45, 1.405, L(-37.92, -37.95, u), -11.45, 1.402, -38.35, 34] },
  shopscan: { at: 18, foot: 1, look: { dof: .02, focus: .42 }, show: 'shopHand', act(t) { close.shop.draw(t); const h = held.shop; h.position.set(5.0, 1.36 + Math.sin(t * 2.3) * .001 - .05 * (1 - ease(t, 0, .4)), -15.4); h.rotation.set(-.1, -1.52, .015, 'YXZ'); }, cam: u => { const r = L(.43, .4, u); return [5 - Math.sin(1.58) * r, 1.405, -15.4 + Math.cos(1.58) * r, 5, 1.402, -15.4, 34]; } },
  map: { at: 236, foot: 1, look: { ...inside, dof: .016, focus: .42 }, show: 'room mapHand', act(t) { close.map.draw(t); const h = held.map; h.position.set(.6, 1.36 + Math.sin(t * 2.3) * .001 - .05 * (1 - ease(t, 0, .4)), -21.5); h.rotation.set(-.1, -1.32, .015, 'YXZ'); }, cam: u => { const r = L(.43, .4, u); return [.6 - Math.sin(1.38) * r, 1.405, -21.5 + Math.cos(1.38) * r, .6, 1.402, -21.5, 34]; } },
  toilet: { at: 236, foot: 1, look: inside, show: 'driver room', act(t) { toToilet(driver, .1 + t * STRIDE, 0); driver.head.rotation.set(0, 0, 0); }, cam: u => [L(-1.5, -1.2, u), 1.6, L(-18.9, -19.2, u), L(1.9, 2.3, u), 1.5, -21.8, 46] },
});
/* The main character. He is a set of cut-out pictures (poses/), each stood in the scene as a card that turns to the
   camera. The picture itself moves a little: he breathes, shifts his weight, turns his head, blinks, and his hand moves. */
const T3 = K3.THREE, POSES = {}, U4 = () => new T3.Vector4(), figures = [];
const VERT = 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', MIX = { transparent: true, side: T3.DoubleSide, blending: T3.CustomBlending, blendSrc: T3.SrcAlphaFactor, blendDst: T3.OneMinusSrcAlphaFactor, blendSrcAlpha: T3.ZeroFactor, blendDstAlpha: T3.OneFactor };
const WARP = `uniform sampler2D map;uniform float t,ratio;uniform vec2 neck;uniform vec3 chest,hand;
vec2 warp(vec2 u){float s=u.y;u.x-=(.0052*sin(t*1.25)+.0024*sin(t*.7+1.))*s*s/ratio;                         // weight shift, feet stay put
 float b=.5+.5*sin(t*2.1),c=exp(-pow((s-chest.y)/chest.z,2.));u.x-=(u.x-chest.x)*.016*b*c;u.y-=.0034*b*smoothstep(chest.y-chest.z*1.6,chest.y+chest.z,s);  // breath lifts chest and head
 float h=smoothstep(neck.y-.012,neck.y+.05,s),a=(.026*sin(t*.95+.6)+.010*sin(t*2.3))*h;vec2 q=(u-neck)*vec2(ratio,1.);q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;u=neck+q/vec2(ratio,1.);
 float e=exp(-dot((u-hand.xy)*vec2(ratio,1.),(u-hand.xy)*vec2(ratio,1.))/(hand.z*hand.z));u.y-=.0062*sin(t*1.7+.8)*e;u.x-=.0030*sin(t*1.3)*e/ratio;return u;}
vec4 T(vec2 u){return u.x<0.||u.x>1.||u.y<0.||u.y>1.?vec4(0.):texture2D(map,u);}`;
class Actor {
  constructor() {
    const u = this.u = { map: { value: null }, t: { value: 0 }, ratio: { value: 1 }, neck: { value: new T3.Vector2() }, chest: { value: new T3.Vector3() }, hand: { value: new T3.Vector3() }, eyeA: { value: U4() }, eyeB: { value: U4() }, blink: { value: 0 }, tint: { value: new T3.Vector3(1, 1, 1) }, key: { value: U4() }, fade: { value: 0 } };
    this.card = new T3.Mesh(new T3.PlaneGeometry(1, 1), new T3.ShaderMaterial({ ...MIX, depthWrite: true, uniforms: u, vertexShader: VERT, fragmentShader: `varying vec2 v;uniform vec4 eyeA,eyeB,key;uniform float blink,fade;uniform vec3 tint;${WARP}
vec2 lid(vec2 u,vec4 e,inout float line){if(e.z<=0.)return u;vec2 q=(u-e.xy)/e.zw;float w=1.-smoothstep(.75,1.1,abs(q.x));float top=1.25,edge=mix(top,-.75,blink)+.35*q.x*q.x;if(w>0.&&q.y>edge&&q.y<top){u.y=e.y+e.w*(top+.25+(q.y-edge)*.12);line=max(line,w*blink*(1.-smoothstep(.0,.34,q.y-edge)));}return u;}
void main(){vec2 u=warp(v);float line=0.;u=lid(u,eyeA,line);u=lid(u,eyeB,line);vec4 c=T(u);if(c.a<.03)discard;c.rgb=mix(c.rgb,vec3(.012,.009,.008),line*.85);
 // light from the scene: colour of the place, a soft key from one side, darker towards the ground
 vec2 e=vec2(.018/ratio,.018);float gx=T(u+vec2(e.x,0.)).a-T(u-vec2(e.x,0.)).a,gy=T(u+vec2(0.,e.y)).a-T(u-vec2(0.,e.y)).a;float side=clamp(-(gx*key.x+gy*key.y),0.,1.);
 float l=dot(c.rgb,vec3(.3,.6,.1));vec3 k=c.rgb*tint*mix(.80,1.06,smoothstep(0.,.9,v.y));k+=(c.rgb*1.5+vec3(.020,.013,.007))*vec3(1.,.72,.44)*side*key.z;k+=vec3(.0045,.0048,.0062)*key.w;gl_FragColor=vec4(k,c.a*(fade>0.?smoothstep(0.,fade,v.y):1.));}` }));
    this.shade = new T3.Mesh(new T3.PlaneGeometry(1, 1), new T3.ShaderMaterial({ ...MIX, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { ...u, long: this.long = { value: 1 } }, vertexShader: VERT, fragmentShader: `varying vec2 v;uniform float long;${WARP}
void main(){float s=0.;if(long>0.){float w=.0025+v.y*.022;for(int i=0;i<14;i++){float a=float(i)*2.4;s+=T(v+vec2(cos(a)/ratio,sin(a))*w*sqrt(float(i)/14.)).a;}s=s/14.*.6*(1.-v.y*.8)*long;}gl_FragColor=vec4(.02,.022,.035,s);}` }));
    this.foot = new T3.Mesh(new T3.PlaneGeometry(1, 1), new T3.ShaderMaterial({ ...MIX, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: {}, vertexShader: VERT, fragmentShader: 'varying vec2 v;void main(){float d=length(v-.5)*2.;gl_FragColor=vec4(.012,.013,.02,.62*pow(max(0.,1.-d),1.4));}' }));
    this.card.name = this.shade.name = this.foot.name = 'pane'; this.card.renderOrder = 6; this.shade.renderOrder = 2; this.foot.renderOrder = 3; this.all = [this.shade, this.foot, this.card]; K3.scene.add(...this.all); this.show(false);
  }
  show(on) { for (const m of this.all) m.visible = on; }
  /* pose name, ground point, height of the picture in metres, light: { tint, key:[from right, from above, strength, haze], sun } */
  set(name, x, y, z, light = {}, o = {}) {
    const P = POSES[name], q = P.info, h = (o.height || q.height), w = h * P.ratio, u = this.u; u.map.value = P.tex; u.ratio.value = P.ratio; u.neck.value.set(...q.neck); u.chest.value.set(...q.chest); u.hand.value.set(...q.hand); u.eyeA.value.set(...(q.eyes?.[0] || [0, 0, 0, 0])); u.eyeB.value.set(...(q.eyes?.[1] || [0, 0, 0, 0])); u.tint.value.set(...(light.tint || [1, 1, 1])); u.key.value.set(...(light.key || [0, 0, 0, 0])); u.fade.value = o.fade || 0;
    this.w = w; this.h = h; this.flip = o.flip ? -1 : 1; this.p = V(x, y + (q.base || 0) + (o.lift || 0), z); this.card.scale.set(w * this.flip, h, 1); this.card.position.set(x, this.p.y + h / 2, z); this.full = q.full && !o.half;
    this.long.value = light.sun ?? 1; this.shade.rotation.set(Math.PI / 2, 0, 0); this.shade.scale.set(w * 1.05, h * 2.3, 1); this.shade.position.set(x - .02, y + .014, z + h * 1.15); this.foot.rotation.set(-Math.PI / 2, 0, 0); this.foot.scale.set(w * 1.15, .5, 1); this.foot.position.set(x, y + .016, z + .02);
  }
  face(cam, t) { this.card.rotation.set(0, Math.atan2(cam.x - this.card.position.x, cam.z - this.card.position.z), 0); this.foot.rotation.z = this.card.rotation.y; this.u.t.value = t; const b = (t + .9) % 2.6; this.u.blink.value = b < .22 ? Math.sin(Math.PI * b / .22) : 0; this.card.visible = true; this.shade.visible = this.foot.visible = this.full; if (!this.long.value) this.shade.visible = false; }
}
const hero = new Actor();
const EVENING = { tint: [1.02, .93, .86], key: [.8, .7, .85, 1] }, CANOPY = { tint: [.86, .88, .95], key: [.9, .5, .7, 1], sun: .35 }, SHADE = { tint: [.80, .80, .86], key: [.55, .7, .4, 1], sun: .75 }, INDOOR = { tint: [1.06, .88, .70], key: [0, 1, .5, .5], sun: 0 };
/* where he can stand when a line has no place of its own */
const PLACES = {
  station: { at: 41.6, x: -9.05, y: .02, z: -37.6, side: -.05, light: { ...EVENING, sun: 1 }, extra: 'parked' }, street: { at: 114, x: -5.0, y: .14, z: -107, side: .16, light: EVENING },
  shops: { at: 196, x: 5.1, y: .14, z: -190, side: -.2, light: SHADE }, pavement: { at: 72, x: -5.1, y: .14, z: -65.5, side: .12, light: EVENING },
};
function place(q) {
  const p = PLACES[q.place] || PLACES[q.info.place], c = q.info, full = c.full, D = c.distance; return { at: p.at, foot: 1, show: p.extra || '', look: { dof: full ? .009 : .022, focus: D * 1.02 }, act() { hero.set(q.name, p.x + (c.shift || 0), p.y, p.z, p.light); },
    cam: u => { const d = D * (1 - .06 * u); return [p.x + p.side * d + .05 * u, p.y + c.eye, p.z + d, p.x, p.y + c.aim, p.z, c.lens]; } };
}
/* phone shots: the phone in front, him behind it */
const handset = (k, x, y, z, dir, light, pose = 'front', o = {}) => ({ act(t) { close[k].draw(t); const g = close[k].g, up = ease(t, 0, .45), c = Math.cos(dir), s = Math.sin(dir), at = (r, f) => [x + r * c + f * s, z - r * s + f * c]; const a = at(.012, 0), b = at(-.085, -1.3); g.position.set(a[0], y - .055 - .11 * (1 - up) + Math.sin(t * 2.1) * .0009, a[1]); g.rotation.set(-.07 + .03 * Math.sin(t * 1.3), dir - .13 + .05 * ease(t, 0, 2.4), .035 - .02 * up, 'YXZ'); hero.set(pose, b[0], y - 1.575 + (o.lift || 0), b[1], light, { half: 1 }); },
  cam: u => { const r = L(.445, .42, u); return [x + Math.sin(dir) * r, y + .012, z + Math.cos(dir) * r, x, y + .006, z, 34]; } });
for (const k in close) K3.scene.add(close[k].g), PROPS['screen_' + k] = close[k].g;
Object.assign(MOVES, {
  pump: { ...MOVES.pump, show: 'parked pump', act(t) { hero.set('phone-side', -11.62, .02, -39.75, CANOPY); pump.position.set(-11.42, .88, -40.2); }, cam: u => [L(-10.95, -11.1, u), 1.5, L(-35.9, -36.5, u), -11.35, 1.2, -40, 42] },
  walk: { ...MOVES.walk, show: '', act(t) { hero.set('phone-turn', -5.35, .14, L(-16.0, -16.25, ease(t, 0, 2.4)), { ...SHADE, tint: [.95, .88, .82] }); }, cam: u => [L(-.2, -.7, u), 1.5, L(-15.3, -15.7, u), -7.4, 1.9, L(-15.9, -16.5, u), 56] },
  till: { ...MOVES.till, show: 'room gun coffee', act(t) { hero.set('phone-side', .02, 0, -22.12, INDOOR); gun.position.set(.03, 1.25, -22.86); gun.rotation.set(-.12, Math.PI, 0); coffee.position.set(-.35, 1.035, -22.95); }, cam: u => [L(2.8, 2.55, u), 1.5, L(-21.5, -21.7, u), 0, 1.24, -22.32, 50] },
  toilet: { ...MOVES.toilet, show: 'room', act(t) { hero.set('back', L(1.0, 1.15, ease(t, 0, 2)), 0, -21.35, INDOOR); }, cam: u => [L(-1.7, -1.4, u), 1.55, L(-18.7, -19, u), L(1.9, 2.1, u), 1.42, -21.8, 46] },
  fuelscan: { at: 41.6, foot: 1, look: { dof: .02, focus: 1.35 }, show: 'screen_fuel parked', ...handset('fuel', -11.0, 1.4, -37.4, .12, CANOPY) },
  scan: { at: 236, foot: 1, look: { ...inside, dof: .02, focus: 1.35 }, show: 'room screen_id', ...handset('id', 0, 1.4, -21.0, 0, INDOOR) },
  shopscan: { at: 18, foot: 1, look: { dof: .02, focus: 1.35 }, show: 'screen_shop', ...handset('shop', 5.3, 1.54, -15.4, -1.52, { tint: [.98, .88, .78], key: [0, .8, .4, 1] }) },
  map: { at: 236, foot: 1, look: { ...inside, dof: .014, focus: 1.35 }, show: 'room screen_map', ...handset('map', .9, 1.4, -21.5, -1.38, INDOOR) },
});
MOVES.meet = { clip: 1 }; MOVES.clip = { clip: 1 }; MOVES.hero = {}; // drawn by scripts/hero.py; only its words come from here
const loads = F.poses ? Object.entries(F.poses).map(([n, info]) => new Promise((ok, no) => { const im = new Image(); im.onload = () => { const t = new T3.Texture(im); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; POSES[n] = { tex: t, ratio: im.width / im.height, info }; ok(); }; im.onerror = no; im.src = `pose-${n}.png`; })) : []; await Promise.all(loads);
const shots = F.shots.map(q => ({ ...MOVES[q.shot], ...(q.info ? place(q) : 0), ...q })); let T = 0; for (const q of shots) { q.t = T; T += q.seconds; } const cut = T; const last = shots[shots.length - 1]; last.seconds += F.end.seconds; T += F.end.seconds;
window.CLIPSETS = PLACES; window.FRAMES = Math.round(T * FPS);

const LAYER = window.__layer, words = (await import('./type.js')).default({ F, W, H, K, wide, shots, cut, LOGO, RATIO }); let cur = -1, prev = -9; // layer: 'scene' (no words), 'type' (words only) or both
if (LAYER === 'scene') document.getElementById('o').style.display = 'none'; if (LAYER === 'type') document.getElementById('view').style.display = 'none', document.documentElement.style.background = document.body.style.background = 'transparent';
function enter(i) { // settle mist and suspension before the cut so nothing pops in
  cur = i; const q = shots[i];  __S.play = true; __S.free = 0; __S.s = q.at; __S.t = q.at + 3;
  for (const k in PROPS) PROPS[k].visible = false; hero.show(false); __look({ env: 1, dof: 0, focus: 1, room: 0, air: 1, ...q.look }); const cafeSet = q.look?.room, foot = !!q.foot;
  window.__shutter = q.shutter ?? .018; K3.world.visible = !cafeSet; K3.hero.visible = !foot; for (const t of K3.traffic) t.o.visible = !cafeSet; if (K3.vistaOf()) K3.vistaOf().visible = !cafeSet;
  if (!foot) for (let k = 0; k < 45; k++) __warm(1 / 30);
}
window.go = f => {
  const t = f / FPS; let i = shots.findIndex(q => t < q.t + q.seconds - 1e-6); if (i < 0) i = shots.length - 1; const q = shots[i], lt = t - q.t, u = lt / q.seconds;
  if (LAYER === 'type') return words(q, lt, i, t); if (LAYER === 'scene' && t > cut + .8) return; // the end card covers the street
  if (i !== cur || f !== prev + 1) { enter(i); if (lt > 0) __warm(1e-4); } prev = f;
  // the drive is a function of time, so a frame looks the same however it was reached
  if (q.foot) return onFoot(q, lt, u, i, t);
  __S.free = 0; __S.s = q.at + lt * __S.v - __S.v / FPS; __S.t = q.at + 3 + lt;
  window.__camfn = (c, h) => { const n = __S.t, j = .0035, a = q.cam(u, h.position.x, h.position.z); c.fov = wide ? a[6] * .72 : a[6]; c.updateProjectionMatrix(); c.position.set(a[0] + Math.sin(n * 5.1) * j, a[1] + Math.sin(n * 6.7 + 1) * j, a[2]); c.lookAt(a[3] + Math.sin(n * 2.3) * j * 3, a[4] + Math.sin(n * 3.1) * j * 3, a[5]); };
  __step(1 / FPS, true);
  type(q, lt, i, t);
};
function type(q, lt, i, t) { if (LAYER !== 'scene') words(q, lt, i, t); }
function onFoot(q, lt, u, i, t) {
  __S.free = 0; __S.s = q.at; __S.t = 3; const cam = c => { const n = q.at + lt, j = .0022, a = q.cam(u); c.fov = wide ? a[6] * .72 : a[6]; c.near = q.look?.dof ? .03 : .2; c.updateProjectionMatrix(); c.position.set(a[0] + Math.sin(n * 2.1) * j, a[1] + Math.sin(n * 2.9 + 1) * j, a[2]); c.lookAt(a[3], a[4], a[5]); }; cam(K3.camera); K3.camera.updateMatrixWorld();
  __pose(q); for (const w of K3.traffic) { if (!w.on) { w.o.visible = false; continue; } let d = w.d0 ?? (w.d0 = w.d); d -= w.v * lt; w.o.position.z = -q.at - d; w.o.visible = !q.look?.room && d < 150; }
  if (q.look?.room) K3.hero.position.set(0, 0, 4); else K3.hero.position.set(-10.3, 0, -q.at); for (const k of q.show.split(' ')) if (k) PROPS[k].visible = true; q.act(lt, u); if (q.show.split(' ').every(k => k !== 'driver')) hero.face(K3.camera.position, q.at + lt); __S.free = 1; window.__camfn = cam; __S.t = q.at + 3 + lt - 1 / FPS; __step(1 / FPS); type(q, lt, i, t);
}
window.__pose = () => { const z = -shots[cur].at; for (const T of K3.world.children) for (const m of T.children) { const c = m.userData.chunk; if (c === undefined) continue; const a = T.position.z - c * 40; m.visible = a - 40 < z + 60 && a > z - 200; } if (K3.vistaOf()) { K3.vistaOf().position.z = z - 236; K3.vistaOf().rotation.y = 0; } };
window.CUTS = shots.map(q => q.t); window.TOTAL = T; window.ENDCARD = cut;
