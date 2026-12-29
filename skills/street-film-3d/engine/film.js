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
window.__fig = driver;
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
/* Recorded clips of the main character, cut out and stood in the real street. The figure is a card in the 3D scene,
   so it sits behind and in front of things, catches the evening light and throws a shadow. */
const T3 = K3.THREE, tex = () => { const t = new T3.Texture(); t.colorSpace = T3.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = T3.LinearFilter; return t; }, card = { map: { value: tex() }, warm: { value: 1 } };
const cardMat = new T3.ShaderMaterial({ uniforms: card, transparent: true, depthWrite: true, side: T3.DoubleSide, blending: T3.CustomBlending, blendSrc: T3.SrcAlphaFactor, blendDst: T3.OneMinusSrcAlphaFactor, blendSrcAlpha: T3.ZeroFactor, blendDstAlpha: T3.OneFactor, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec2 v;uniform sampler2D map;uniform float warm;float A(vec2 u){return u.x<.001||u.x>.999||u.y<.001||u.y>.999?0.:texture2D(map,vec2(u.x,u.y*.5)).r;}
void main(){float a=A(v);if(a<.04)discard;vec3 c=texture2D(map,vec2(v.x,.5+clamp(v.y,.002,.998)*.5)).rgb;
 // low sun behind him: a warm edge on the side that faces it, softer over the hair
 float r=0.;for(int i=1;i<=5;i++){float k=float(i)*.0030;r+=1.-A(v+vec2(k*.75,k*1.3));}r=r/5.*smoothstep(.0,.3,v.y);float l=dot(c,vec3(.3,.6,.1));
 c=c*mix(vec3(1.),vec3(1.16,1.0,.84),warm)*1.34;c+=vec3(.0065,.006,.008);c+=vec3(1.5,.78,.34)*r*r*warm*(.22+l*1.3);gl_FragColor=vec4(c,a);}` });
const figure = new T3.Mesh(new T3.PlaneGeometry(1, 1), cardMat), ground = new T3.Mesh(new T3.PlaneGeometry(1, 1), new T3.ShaderMaterial({ uniforms: card, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, side: T3.DoubleSide, blending: T3.CustomBlending, blendSrc: T3.SrcAlphaFactor, blendDst: T3.OneMinusSrcAlphaFactor, blendSrcAlpha: T3.ZeroFactor, blendDstAlpha: T3.OneFactor, vertexShader: cardMat.vertexShader,
  fragmentShader: 'varying vec2 v;uniform sampler2D map;float A(vec2 u){return texture2D(map,vec2(clamp(u.x,.001,.999),clamp(u.y,.002,.998)*.5)).r;}void main(){float s=0.,w=.002+v.y*.02;for(int i=0;i<12;i++){float a=float(i)*2.4;s+=A(v+vec2(cos(a),sin(a))*w*sqrt(float(i)/12.));}float f=exp(-pow(length((v-vec2(.5,.035))*vec2(6.5,26.)),2.));gl_FragColor=vec4(.02,.022,.035,max(s/12.*.62*(1.-v.y*.75),f*.55));}' }));
figure.name = ground.name = 'pane'; figure.renderOrder = 6; ground.renderOrder = 2; K3.scene.add(figure, ground); PROPS.figure = figure; PROPS.ground = ground;
/* where a clip can stand: ground point, the way the camera looks, and what moves */
const PLACES = {
  pavement: { at: 72, x: -5.1, y: .14, z: -65.5, side: .12, cx: .15 }, street: { at: 114, x: -5.0, y: .14, z: -107, side: .16, cx: .35 },
  station: { at: 41.6, x: -9.0, y: .02, z: -37.6, side: -.05, cx: -.2, extra: ' parked' }, shops: { at: 196, x: 5.1, y: .14, z: -190, side: -.2, cx: -.3 },
};
MOVES.clip = { clip: 1, foot: 1 };
function place(q) { // full-body clips stand on the ground; half-body ones are framed tighter
  const p = PLACES[q.place] || PLACES[q.info.place], c = q.info, h = c.height, w = h * 16 / 9, D = c.distance; return { at: p.at, show: 'figure' + (c.full ? ' ground' : '') + (p.extra || ''), look: { dof: c.full ? .009 : .024, focus: D * 1.02 },
    act(t, u) { const go = c.travel ? t * c.travel : 0; figure.scale.set(w, h, 1); figure.position.set(p.x + (c.shift || 0), p.y + c.base + h / 2, p.z + go); ground.rotation.set(Math.PI / 2, 0, 0); ground.scale.set(w, h * 2.6, 1); ground.position.set(p.x, p.y + .012, p.z + go + h * 1.3 - .07 * h * 2.6); },
    cam: u => { const go = c.travel ? u * q.seconds * c.travel : 0, d = D * (1 - .07 * u); return [p.x + p.side * d + .06 * u, p.y + c.eye, p.z + go + d, p.x + p.cx * 0, p.y + c.aim, p.z + go, c.lens]; } };
}
const shots = F.shots.map(q => ({ ...MOVES[q.shot], ...(q.shot === 'clip' ? place(q) : 0), ...q })); let T = 0; for (const q of shots) { q.t = T; T += q.seconds; } const cut = T; const last = shots[shots.length - 1]; last.seconds += F.end.seconds; T += F.end.seconds;
window.CLIPSETS = PLACES; window.FRAMES = Math.round(T * FPS);

const o = document.createElement('div'); o.id = 'o'; const px = v => (v * K).toFixed(1) + 'px';
const path = LOGO.map(q => q[0] + q.slice(1).map((v, i) => (i % 2 ? -v : v).toFixed(5)).join(' ')).join('');
const lw = RATIO > .55 ? 420 : 700;
o.innerHTML = `<div id="sh" style="background:linear-gradient(to bottom,${F.brand.deep}c4 0,${F.brand.deep}00 36%)"></div><div id="tx" style="left:${px(wide ? 96 : 76)};top:${px(wide ? 84 : 170)}"></div>
<div id="end" style="background:${F.brand.deep}"><div class="m" style="margin-bottom:${px(56)}"><svg width="${lw * K}" height="${lw * RATIO * K}" viewBox="0 ${-RATIO} 1 ${RATIO}"><path d="${path}" fill="${F.end.logoColor || '#fff'}" fill-rule="evenodd"/></svg></div><div class="m" style="font-size:${px(76)}"><div id="e1"></div></div><div class="m" style="font-size:${px(44)};font-weight:650;letter-spacing:0;color:${F.brand.accent}"><div id="e2"></div></div></div><div id="fine" style="position:absolute;left:0;right:0;bottom:${px(110)};text-align:center;font-size:${px(30)};font-weight:550;letter-spacing:0;color:#ffffffb8"></div>`;
document.body.append(o); const $ = q => document.querySelector(q); $('#e1').textContent = F.end.title || ''; $('#e2').textContent = F.end.link || ''; $('#fine').textContent = F.end.note || '';
const tx = $('#tx'), end = [...document.querySelectorAll('#end .m>*')]; let cur = -1, prev = -9;
function caption(q) {
  tx.textContent = ''; const n = q.text.length, size = (n > 1 ? 124 : 172) * (q.size || 1);
  for (const w of q.text) { const a = document.createElement('div'), b = document.createElement('div'); a.className = 'l'; b.textContent = w; a.append(b); a.style.fontSize = px(size); tx.append(a); }
  const m = Math.max(1, ...[...tx.children].map(a => a.firstChild.scrollWidth)), room = W - 2 * 76 * K; if (m > room) for (const a of tx.children) a.style.fontSize = px(size * room / m);
}
function enter(i) { // settle mist and suspension before the cut so nothing pops in
  cur = i; const q = shots[i];  __S.play = true; __S.free = 0; __S.s = q.at; __S.t = q.at + 3; caption(q);
  for (const k in PROPS) PROPS[k].visible = false; driver.seg.hL.visible = driver.seg.hR.visible = true; __look({ env: 1, dof: 0, focus: 1, room: 0, air: 1, ...q.look }); const cafeSet = q.look?.room, foot = !!q.foot;
  window.__shutter = q.shutter ?? .018; K3.world.visible = !cafeSet; K3.hero.visible = !foot; for (const t of K3.traffic) t.o.visible = !cafeSet; if (K3.vistaOf()) K3.vistaOf().visible = !cafeSet;
  if (!foot) for (let k = 0; k < 45; k++) __warm(1 / 30);
}
window.go = async f => {
  const t = f / FPS; let i = shots.findIndex(q => t < q.t + q.seconds - 1e-6); if (i < 0) i = shots.length - 1; const q = shots[i], lt = t - q.t, u = lt / q.seconds;
  if (i !== cur || f !== prev + 1) { enter(i); if (lt > 0) __warm(1e-4); } prev = f;
  if (q.clip) { const n = Math.min(q.info.frames, 1 + Math.floor((q.from || 0) * 30 + lt * 30 * (q.speed || 1))), im = new Image(); im.src = `clip-${q.name}/${String(n).padStart(3, '0')}.jpg`; await im.decode(); card.map.value.image = im; card.map.value.needsUpdate = true; }
  // the drive is a function of time, so a frame looks the same however it was reached
  if (q.foot) return onFoot(q, lt, u, i, t);
  __S.free = 0; __S.s = q.at + lt * __S.v - __S.v / FPS; __S.t = q.at + 3 + lt;
  window.__camfn = (c, h) => { const n = __S.t, j = .0035, a = q.cam(u, h.position.x, h.position.z); c.fov = wide ? a[6] * .72 : a[6]; c.updateProjectionMatrix(); c.position.set(a[0] + Math.sin(n * 5.1) * j, a[1] + Math.sin(n * 6.7 + 1) * j, a[2]); c.lookAt(a[3] + Math.sin(n * 2.3) * j * 3, a[4] + Math.sin(n * 3.1) * j * 3, a[5]); };
  __step(1 / FPS, true);
  type(q, lt, i, t);
};
function type(q, lt, i, t) {
  const stop = i === shots.length - 1 ? cut - q.t : q.seconds;
  [...tx.children].forEach((e, k) => { const a = out((lt - .1 - k * .12) / .55), b = io(lt, stop - .3 - .04 * (1 - k), stop - .02); e.firstChild.style.transform = `translateY(${(1 - a) * 114 - b * 114}%) rotate(${(1 - a) * 3}deg)`; });
  $('#sh').style.opacity = q.text.length ? Math.min(1, lt / .3) : 0;
  $('#fine').style.opacity = io(t, cut + .5, cut + .9); $('#end').style.clipPath = `inset(${(1 - io(t, cut - .15, cut + .5)) * 100}% 0 0 0)`; end.forEach((e, k) => e.style.transform = `translateY(${(1 - out((t - cut - .3 - k * .14) / .6)) * 116}%)`);
};
function onFoot(q, lt, u, i, t) {
  __S.free = 0; __S.s = q.at; __S.t = 3; const cam = c => { const n = q.at + lt, j = .0022, a = q.cam(u); c.fov = wide ? a[6] * .72 : a[6]; c.near = q.look?.dof ? .03 : .2; c.updateProjectionMatrix(); c.position.set(a[0] + Math.sin(n * 2.1) * j, a[1] + Math.sin(n * 2.9 + 1) * j, a[2]); c.lookAt(a[3], a[4], a[5]); }; cam(K3.camera); K3.camera.updateMatrixWorld();
  __pose(q); for (const w of K3.traffic) { if (!w.on) { w.o.visible = false; continue; } let d = w.d0 ?? (w.d0 = w.d); d -= w.v * lt; w.o.position.z = -q.at - d; w.o.visible = !q.look?.room && d < 150; }
  if (q.look?.room) K3.hero.position.set(0, 0, 4); else K3.hero.position.set(-10.3, 0, -q.at); for (const k of q.show.split(' ')) PROPS[k].visible = true; q.act(lt, u); __S.free = 1; window.__camfn = cam; __S.t = q.at + 3 + lt - 1 / FPS; __step(1 / FPS); type(q, lt, i, t);
}
window.__pose = () => { const z = -shots[cur].at; for (const T of K3.world.children) for (const m of T.children) { const c = m.userData.chunk; if (c === undefined) continue; const a = T.position.z - c * 40; m.visible = a - 40 < z + 60 && a > z - 200; } if (K3.vistaOf()) { K3.vistaOf().position.z = z - 236; K3.vistaOf().rotation.y = 0; } };
window.CUTS = shots.map(q => q.t); window.TOTAL = T; window.ENDCARD = cut;
