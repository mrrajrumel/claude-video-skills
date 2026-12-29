import * as THREE from 'three';
import { LOGO, GLYPHS, RATIO } from './art.js';

const CFG = window.FILM, BR0 = CFG.brand;
// Made-up number plates. The age number is one the UK has not issued, so no plate can be a real car's.
let pseed = 41; const pr = n => (pseed = pseed * 16807 % 2147483647) % n, AZ = 'ABCDEFGHJKLMNOPRSTUVWXY', PLATE = () => AZ[pr(23)] + AZ[pr(23)] + (85 + pr(14)) + ' ' + AZ[pr(23)] + AZ[pr(23)] + AZ[pr(23)];

/* ------------------------------------------------------------------
   Baseline: plain flat Lambert materials and ONE light.
   Every later technique is added with addTechnique() and gets a switch.
------------------------------------------------------------------- */
const V3 = THREE.Vector3, M4 = THREE.Matrix4, C = c => new THREE.Color(c);
const LEN = 240;                       // the street repeats every 240 m
const FACE = 7.4;                      // building line, metres from the centre line
const lerp = THREE.MathUtils.lerp, clamp = THREE.MathUtils.clamp;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const canvas = document.getElementById('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
let quality = 1; const ratio = () => renderer.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(pointer:coarse)').matches ? 1.4 : 1.75) * quality); ratio();
const scene = new THREE.Scene();
scene.background = C('#c9d8e6');
const camera = new THREE.PerspectiveCamera(40, 1, .2, 420);

// the one light: soft sky, tilted so each side of the street reads differently
const light = new THREE.HemisphereLight('#fff6e8', '#4d566b', 3.15);
light.position.set(.62, 1, .38);
scene.add(light);

/* ---------- materials: one per surface, so a technique can swap or tune any of them ---------- */
const brickMap = (() => {
  const k = document.createElement('canvas'); k.width = 1024; k.height = 1024; const g = k.getContext('2d');
  g.fillStyle = '#e4ddd0'; g.fillRect(0, 0, 1024, 1024); const bw = 128, bh = 1024 / 24, H = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  for (let r = 0; r < 24; r++) for (let i = -1; i < 9; i++) {
    const a = H((i + 8) % 8 + 1, r + 1), t = 168 + a * 40 - (H(r + 5, (i + 8) % 8 + 9) > .93 ? 34 : 0) | 0;
    g.fillStyle = `rgb(${t},${t - 4},${t - 8})`; g.fillRect(i * bw + (r % 2 ? 64 : 0) + 3, r * bh + 3, bw - 6, bh - 6);
  }
  const t = new THREE.CanvasTexture(k); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
})();
// fully rough, non-metal, no reflections: the plain flat baseline
const flat = o => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, ...o });
const KEEP = { blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
const makeMats = () => ({
  brick: flat({ map: brickMap }), stone: flat(), timber: flat(), metal: flat(), road: flat(), paving: flat(),
  marking: flat({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), glass: flat(), leaf: flat({ side: THREE.DoubleSide }),
  letter: flat(), acrylic: flat(), awning: flat({ side: THREE.DoubleSide }), paint: flat({ side: THREE.DoubleSide }), carglass: flat({ transparent: true, opacity: .7, depthWrite: false, ...KEEP }), rubber: flat(),
  lamp: new THREE.MeshBasicMaterial({ vertexColors: true }),
  pane: flat({ transparent: true, opacity: .2, depthWrite: false, ...KEEP }),
});
const MATS = { street: makeMats(), hero: makeMats(), same: makeMats(), oncoming: makeMats() }, MAT = MATS.street;

/* ---------- mesh builder: gathers everything of one surface into one mesh ---------- */
class Builder {
  constructor(chunk = 0, set = 'street') { this.chunk = chunk; this.set = set; this.b = {}; this.m = new M4(); this.st = []; }
  push(m) { this.st.push(this.m.clone()); this.m.multiply(m); return this; }
  pop() { this.m = this.st.pop(); return this; }
  add(kind, geo, color, local) {
    const pz = this.chunk ? new V3().setFromMatrixPosition(local ? this.m.clone().multiply(local) : this.m).z : 0, key = kind + '|' + (this.chunk ? clamp(Math.floor(-pz / this.chunk), 0, LEN / this.chunk - 1) : 0), o = this.b[key] ||= { p: [], n: [], c: [], u: [], i: [] }, m = local ? this.m.clone().multiply(local) : this.m;
    const nm = new THREE.Matrix3().getNormalMatrix(m), P = geo.attributes.position, Nn = geo.attributes.normal, U = geo.attributes.uv, v = new V3(), col = C(color), base = o.p.length / 3;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i); const lx = v.x, ly = v.y, lz = v.z;
      v.applyMatrix4(m); o.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(Nn, i); const ax = Math.abs(v.x), ay = Math.abs(v.y), edge = (kind === 'letter' || kind === 'acrylic') && Math.abs(v.z) < .5 && !geo.userData.bent, dk = edge ? .34 : 1;
      if (kind === 'brick') { const q = new V3(lx, ly, lz); if (local) q.applyMatrix4(local); o.u.push((ax > .7 ? q.z : q.x) / 1.8, (ay > .7 ? q.z : q.y) / 1.8); } else if (kind === 'acrylic') o.u.push(edge ? 1 : 0, 0); else o.u.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0);
      v.applyMatrix3(nm).normalize(); o.n.push(v.x, v.y, v.z); o.c.push(col.r * dk, col.g * dk, col.b * dk);
    }
    if (geo.index) for (const q of geo.index.array) o.i.push(base + q); else for (let i = 0; i < P.count; i++) o.i.push(base + i);
    return this;
  }
  // box from its lowest corner
  box(kind, x, y, z, w, h, d, color) { return this.add(kind, UNIT, color, new M4().makeScale(w, h, d).setPosition(x + w / 2, y + h / 2, z + d / 2)); }
  cyl(kind, x, y, z, r0, r1, h, color, seg = 12) { return this.add(kind, new THREE.CylinderGeometry(r1, r0, h, seg), color, new M4().makeTranslation(x, y + h / 2, z)); }
  bar(kind, a, b, r, color, seg = 8) { const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A), l = d.length(); return this.add(kind, new THREE.CylinderGeometry(r, r, l, seg), color, new M4().compose(A.add(B).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize()), new V3(1, 1, 1))); }
  ball(kind, x, y, z, r, color, d = 1) { return this.add(kind, new THREE.IcosahedronGeometry(r, d), color, new M4().makeTranslation(x, y, z)); }
  text(str, x, y, z, size, depth, color, o = {}) { return this.add(o.kind || 'letter', textGeo(str, size, depth, o), color, new M4().makeTranslation(x, y, z)); }
  logo(x, y, z, w, depth, color, kind = 'letter') { return this.add(kind, logoGeo(w, depth), color, new M4().makeTranslation(x, y, z)); }
  build() {
    const g = new THREE.Group();
    for (const k in this.b) { const o = this.b[k], q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(o.n, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(o.c, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(o.u, 2)); q.setIndex(o.i); const kind = k.split('|')[0], m = new THREE.Mesh(q, MATS[this.set][kind]); m.name = kind; m.userData.chunk = +k.split('|')[1]; g.add(m); }
    return g;
  }
}
const UNIT = new THREE.BoxGeometry(1, 1, 1);

/* ---------- real lettering: outlines extruded into solid letters ---------- */
function contours(cmd, k = 1, ox = 0) {
  const out = []; let p;
  for (const c of cmd) { const a = c.slice(1).map((v, i) => v * k + (i % 2 ? 0 : ox)); if (c[0] === 'M') { p = new THREE.Path(); p.moveTo(...a); out.push(p); } else if (c[0] === 'L') p.lineTo(...a); else if (c[0] === 'Q') p.quadraticCurveTo(...a); else p.bezierCurveTo(...a); }
  return out;
}
function solids(paths, div) {
  const P = paths.map(p => { const q = p.getPoints(div); if (q.length > 1 && q[0].distanceTo(q[q.length - 1]) < 1e-5) q.pop(); return { q, a: Math.abs(THREE.ShapeUtils.area(q)) }; }).filter(p => p.q.length > 2 && p.a > 1e-8).sort((a, b) => b.a - a.a);
  const inside = (pt, q) => { let r = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i].y > pt.y) !== (q[j].y > pt.y) && pt.x < (q[j].x - q[i].x) * (pt.y - q[i].y) / (q[j].y - q[i].y) + q[i].x) r = !r; return r; };
  const S = []; P.forEach((p, i) => { const par = P.slice(0, i).filter(o => inside(p.q[0], o.q)); if (par.length % 2) par[par.length - 1].s?.holes.push(new THREE.Path(p.q)); else { p.s = new THREE.Shape(p.q); S.push(p.s); } }); return S;
}
const cache = {};
function extrude(key, shapes, depth) { return cache[key] ||= new THREE.ExtrudeGeometry(shapes(), { depth, bevelEnabled: false, curveSegments: 4 }); }
function textGeo(str, size, depth, { align = 'center', track = -.012, div = 3 } = {}) {
  return extrude(`t|${str}|${size}|${depth}|${align}|${track}|${div}`, () => { let x = 0; const l = []; for (const ch of str) { const g = GLYPHS[ch]; if (!g) continue; l.push([g, x]); x += (g.w + track) * size; } const w = x - track * size, o = align === 'left' ? 0 : align === 'right' ? -w : -w / 2; return l.flatMap(([g, q]) => solids(contours(g.p, size, q + o), div)); }, depth);
}
const LOGO_H = RATIO;
function logoGeo(w, depth) { return extrude(`l|${w}|${depth}`, () => solids(contours(LOGO, w), w > .8 ? 9 : 6), depth).clone().translate(-w / 2, -w * LOGO_H / 2, 0); }

/* ---------- colours ---------- */
const PU = BR0.main, DP = BR0.deep, PC = BR0.accent, LV = BR0.tint, WH = '#f7f5f0';
const BR = ['#c39a63', '#a4553c', '#b98455', '#8f4433', '#c8a676', '#9d5e42'], STONE = '#d9d0bd', LEAD = '#4a4f57';

/* ---------- one stretch of street ---------- */
function side(B, s) { // local frame on a frontage: x runs left to right as you face it, y up, z towards the road
  return (u, w) => new M4().makeBasis(new V3(0, 0, s < 0 ? -1 : 1), new V3(0, 1, 0), new V3(-s, 0, 0)).setPosition(s * FACE, 0, s < 0 ? -u : -(u + w));
}
function wall(B, w, y0, y1, holes, z0, t, col) { // brick wall with real openings, all on one row
  if (!holes.length) return B.box('brick', 0, y0, z0, w, y1 - y0, t, col);
  const a = holes[0].y, b = a + holes[0].h; B.box('brick', 0, y0, z0, w, a - y0, t, col); B.box('brick', 0, b, z0, w, y1 - b, t, col);
  let x = 0; for (const h of holes) { B.box('brick', x, a, z0, h.x - x, b - a, t, col); x = h.x + h.w; } B.box('brick', x, a, z0, w - x, b - a, t, col);
}
function sash(B, x, y, w, h, arch) {
  B.box('glass', x, y, -.24, w, h, .03, rnd() > .5 ? '#5f7482' : '#6c8190'); if (rnd() > .45) B.box('timber', x + .06, y + h * .45, -.2, w - .12, h * .5, .015, '#e4ddd0');
  const f = '#f2efe8'; for (const q of [[0, 0, w, .07], [0, h - .07, w, .07], [0, 0, .07, h], [w - .07, 0, .07, h], [0, h / 2 - .03, w, .06], [w / 2 - .015, 0, .03, h]]) B.box('timber', x + q[0], y + q[1], -.2, q[2], q[3], .07, f);
  B.box('stone', x - .1, y - .13, -.14, w + .2, .13, .22, STONE);
  if (arch) for (let i = 0; i < 7; i++) B.box('stone', x - .12 + i * (w + .24) / 7, y + h, -.03, (w + .24) / 7 - .015, .28 + (i === 3 ? .07 : 0), .07 + (i === 3 ? .03 : 0), STONE); else B.box('stone', x - .14, y + h, -.05, w + .28, .24, .1, STONE);
}
function terrace(B, w, o) {
  const G = 3.55, F = 2.95, n = o.floors || 2, col = o.brick, top = G + F * n + .55, D = -.3;
  // ground floor shop
  const ink = o.ink || WH, tim = o.paint;
  B.box('brick', 0, 0, -9, w, G, .25, col); B.box('brick', 0, 0, -9, .28, top, 8.7, col); B.box('brick', w - .28, 0, -9, .28, top, 8.7, col);
  for (const x of [0, w - .34]) { B.box('timber', x, 0, -.3, .34, G - .75, .42, tim); B.box('timber', x - .03, 0, -.3, .4, .3, .46, tim); B.box('timber', x - .04, G - .95, -.3, .42, .22, .5, tim); }
  const dw = 1.05, dx = o.flip ? .34 : w - .34 - dw, wx = o.flip ? .34 + dw : .34, ww = w - .68 - dw;
  B.box('timber', wx, 0, -.24, ww, .55, .22, tim); B.box('timber', wx + .12, .1, -.03, ww - .24, .34, .03, o.panel || tim);
  B.box('stone', wx, .55, -1.5, ww, .04, 1.3, '#cbb28c'); B.box('stone', .3, 0, -3.2, w - .6, .02, 3, '#8d7c68'); B.box('timber', .28, 0, -3.3, w - .56, G - .7, .1, o.inside || '#e8c998'); B.box('lamp', .4, G - .86, -2.4, w - .8, .05, .3, '#fff1d2');
  display(B, wx + .15, .59, -1.35, ww - .3, o.kind);
  B.box('pane', wx, .55, -.13, ww, G - 1.3, .02, '#cfe3ea'); for (let i = 0; i <= Math.round(ww / 1.25); i++) B.box('timber', wx + i * (ww - .06) / Math.round(ww / 1.25), .55, -.16, .06, G - 1.3, .1, tim); B.box('timber', wx, G - 1.4, -.15, ww, .06, .08, tim);
  B.box('timber', dx + .06, .02, -.62, dw - .12, 2.35, .06, tim); B.box('glass', dx + .22, 1, -.56, dw - .44, 1.2, .02, '#4c5f69'); B.box('metal', dx + .16, 1.05, -.56, .03, .34, .08, '#d8b56a'); B.box('timber', dx, 2.42, -.6, dw, .06, .5, tim); B.box('pane', dx + .06, 2.5, -.58, dw - .12, .3, .02, '#cfe3ea'); B.box('stone', dx, 0, -.7, dw, .05, .8, STONE);
  // fascia with solid letters
  B.box('timber', 0, G - .75, -.3, w, .62, .5, tim); B.box('timber', -.04, G - .13, -.3, w + .08, .13, .68, tim); B.box('timber', -.02, G - .02, -.3, w + .04, .06, .74, LEAD); B.box('timber', .1, G - .7, .2, w - .2, .03, .02, ink); B.box('timber', .1, G - .19, .2, w - .2, .03, .02, ink);
  if (o.sign) signBox(B, w, G, o.sign); else B.text(o.name, w / 2, G - .57, .2, Math.min(.36, (w - .6) / (o.name.length * .6)), .05, ink, { kind: 'acrylic' });
  if (o.awning) awning(B, .3, w - .6, G - .85, o.awning);
  // upper floors
  const nw = o.windows || Math.max(2, Math.round(w / 2.1)), W = 1.02, H = 1.72;
  for (let f = 0; f < n; f++) { const y = G + F * f, hs = [...Array(nw)].map((_, i) => ({ x: (i + .5) * w / nw - W / 2, y: y + .72, w: W, h: H })); wall(B, w, y, y + F, hs, D, .3, col); hs.forEach(h => sash(B, h.x, h.y, W, H, f === 0 || o.arch)); if (f) B.box('stone', 0, y + .04, -.02, w, .12, .07, STONE); }
  B.box('brick', 0, top - .55, D, w, .55, .3, col); B.box('stone', -.02, top - .62, -.05, w + .04, .16, .22, STONE); for (let i = 0; i < w / .4 - 1; i++) B.box('stone', .12 + i * .4, top - .76, -.02, .16, .14, .14, STONE); B.box('stone', -.02, top, -.36, w + .04, .1, .46, STONE);
  // slate roof and stacks
  const r = new THREE.Shape([[0, 0], [8.5, 0], [4.25, 2.3]].map(q => new THREE.Vector2(...q))); B.add('stone', new THREE.ExtrudeGeometry(r, { depth: w, bevelEnabled: false }), '#59616c', new M4().makeRotationY(-Math.PI / 2).multiply(new M4().makeTranslation(-8.8, top - .3, -w)).premultiply(new M4().makeTranslation(0, 0, 0)));
  B.box('brick', w - .55, top - .3, -5.2, 1.05, 3.3, 1.5, col); B.box('stone', w - .62, top + 3, -5.27, 1.19, .14, 1.64, STONE); for (let i = 0; i < 3; i++) B.cyl('stone', w - .02, top + 3.14, -5 + i * .5, .15, .12, .5, '#b5643f', 10);
  B.bar('metal', [.12, 0, .05], [.12, top - .7, .05], .05, '#2b2d31');
}
function signBox(B, w, G, sg) { // the merchant's own artwork inside a built-out, framed light box
  const h = sg.h, sw = h * sg.ratio, y = G - .42 - h / 2; B.box('metal', w / 2 - sw / 2 - .08, y - .08, .16, sw + .16, h + .16, .34, sg.frame); SIGNS.push({ m: B.m.clone().multiply(new M4().makeTranslation(w / 2, y + h / 2, .506)), w: sw, h, img: sg.img });
  if (sg.side) B.text(sg.side, w / 2, y - .5, .2, .2, .04, WH);
}
function display(B, x, y, z, w, kind) {
  const n = Math.max(2, Math.floor(w / .5));
  if (kind === 'food') for (let r = 0; r < 3; r++) { B.box('timber', x, y + r * .3, z - r * .35, w, .22, .34, '#9a6b40'); for (let i = 0; i < w / .16 - 1; i++) B.ball('leaf', x + .09 + i * .16, y + .26 + r * .3, z + .17 - r * .35, .078, ['#d8462f', '#eda12f', '#6ea33f', '#e8d04a', '#a83a56'][(i / 5 | 0) % 5], 0); }
  else if (kind === 'books') for (let r = 0; r < 4; r++) { B.box('timber', x, y + r * .48, z - .5, w, .03, .3, '#6d4a2c'); let q = x; while (q < x + w - .08) { const t = .03 + rnd() * .05; B.box('timber', q, y + .03 + r * .48, z - .44, t, .26 + rnd() * .12, .2, ['#8c2f39', '#2f4b7c', '#d9a441', '#3f7a5b', '#e7dfcf', '#5b3a78'][rnd() * 6 | 0]); q += t + .004; } }
  else if (kind === 'coffee') { B.box('timber', x, .02, z - .9, w, 1.05, .6, '#6b4630'); B.box('stone', x - .02, 1.07, z - .95, w + .04, .06, .7, '#e8e2d6'); B.box('metal', x + w * .55, 1.13, z - .8, .8, .5, .42, '#b9bdc2'); for (let i = 0; i < 6; i++) B.cyl('stone', x + .2 + i * .16, 1.13, z - .55, .035, .045, .09, WH, 10); for (let i = 0; i < 3; i++) { B.bar('metal', [x + .5 + i * w / 3, 2.7, z - .3], [x + .5 + i * w / 3, 2.15, z - .3], .008, '#222'); B.ball('lamp', x + .5 + i * w / 3, 2.08, z - .3, .1, '#ffdf9e'); } }
  else for (let i = 0; i < n; i++) { const q = x + (i + .5) * w / n; B.cyl('timber', q, y, z + .2, .17, .17, .2 + rnd() * .5, ['#e7dfcf', '#c9a27a', '#8fa6a0', '#b46b5d'][i % 4], 14); B.box('timber', q - .11, y + .55, z - .5, .22, .3 + rnd() * .4, .2, ['#8c2f39', '#2f4b7c', '#d9a441', '#3f7a5b'][i % 4]); }
}
function awning(B, x, w, y, [a, b]) {
  const n = Math.round(w / .42), k = w / n; for (let i = 0; i < n; i++) { const c = i % 2 ? b : a, s = new THREE.Shape([[0, 0], [1.25, -.5], [1.25, -.54], [0, -.04]].map(q => new THREE.Vector2(...q))), g = new THREE.ExtrudeGeometry(s, { depth: k, bevelEnabled: false }); B.add('awning', g, c, new M4().makeRotationY(-Math.PI / 2).setPosition(x + (i + 1) * k, y + .02, .18)); B.box('awning', x + i * k, y - .72, 1.4, k, .2, .025, c); }
}
const SIGNS = [];
const IM = { fb: CFG.shops[0].img, rg: CFG.shops[1].img };

function fuelStation(B, w) {
  B.box('road', 0, .005, -13, w, .02, 13, '#5d6064'); B.box('brick', 0, 0, -13.3, w, 1.6, .25, BR[1]); B.box('stone', -.05, 1.6, -13.36, w + .1, .1, .38, STONE);
  // kiosk
  B.push(new M4().makeTranslation(w - 9.5, 0, -12.6)); B.box('brick', 0, 0, 0, 9, 3.4, 4, BR[0]); B.box('metal', -.2, 3.4, -.2, 9.4, .5, 4.6, DP); B.box('glass', .5, .4, 3.98, 5.6, 2.5, .06, '#55707d'); for (let i = 0; i <= 4; i++) B.box('metal', .47 + i * 1.4, .4, 4, .06, 2.5, .08, '#e8e8ea'); B.box('glass', 6.7, .05, 3.98, 1.7, 2.6, .06, '#445a66'); B.box('metal', 7.52, .05, 4, .05, 2.6, .08, '#e8e8ea'); B.text('Shop', 4.5, 3.5, 4.4, .32, .05, WH, { kind: 'acrylic' }); B.pop();
  // canopy
  const cx = 2.4, cw = w - 5, y = 4.7; B.box('metal', cx, y, -9.2, cw, .95, 8, WH); B.box('metal', cx - .06, y + .02, -9.26, cw + .12, .7, 8.12, PU); B.box('metal', cx - .08, y + .08, -9.28, cw + .16, .07, 8.16, PC);
  B.text('FUEL', cx + cw * .7, y + .19, -1.14, .46, .07, WH, { kind: 'acrylic' });
  // canopy ends face drivers coming along the street
  for (const [x, r] of [[cx + cw + .06, Math.PI / 2], [cx - .06, -Math.PI / 2]]) { B.push(new M4().makeRotationY(r).setPosition(x, y + .19, -5.2)); B.text('FUEL', 0, 0, 0, .46, .07, WH, { kind: 'acrylic' }); B.pop(); }
  for (let i = 0; i < 4; i++) for (const z of [-7.6, -2.9]) B.box('lamp', cx + 1 + i * (cw - 2) / 3 - .3, y - .02, z, .6, .03, .6, '#ffffff');
  for (const x of [cx + cw * .25, cx + cw * .75]) {
    B.box('stone', x - 2, .02, -5.9, 4, .16, 1.3, '#b9b6ae'); for (const q of [-1.7, 1.5]) B.box('metal', x + q, .1, -5.4, .24, y, .3, WH);
    for (const q of [-.75, .55]) { B.box('metal', x + q - .4, .18, -5.62, .8, 1.75, .74, WH); B.box('metal', x + q - .42, 1.93, -5.66, .84, .26, .82, PU); for (const z of [-5.64, -4.88]) { B.box('glass', x + q - .28, 1.3, z, .56, .4, .02, '#1e2a30'); B.box('metal', x + q - .28, 1.02, z, .56, .14, .02, PC); } for (let i = 0; i < 3; i++) { const hx = x + q - .24 + i * .24; B.box('metal', hx - .045, .72, -4.88, .09, .24, .1, ['#1f8a4c', '#22242a', '#c2570c'][i]); B.add('rubber', new THREE.TorusGeometry(.13, .016, 6, 12, Math.PI), '#1b1c20', new M4().makeRotationZ(Math.PI).setPosition(hx, .7, -4.84)); } }
    B.cyl('metal', x + 1.05, .18, -5.25, .06, .06, 1, '#e8b23a'); B.cyl('metal', x - 1.35, .18, -5.25, .06, .06, 1, '#e8b23a');
  }
  totem(B, 1.1, -.9);
}
function totem(B, x, z) { // free-standing roadside sign, faces both ways along the street
  B.push(new M4().makeRotationY(Math.PI / 2).setPosition(x, 0, z)); B.box('stone', -1, 0, -.35, 2, .22, .7, '#b9b6ae'); B.box('metal', -.85, .2, -.17, 1.7, 5.7, .34, DP); B.box('metal', -.89, 5.9, -.19, 1.78, .08, .38, PC); B.box('metal', -.89, .2, -.19, .05, 5.7, .38, PC); B.box('metal', .84, .2, -.19, .05, 5.7, .38, PC);
  for (const r of [0, Math.PI]) { B.push(new M4().makeRotationY(r)); B.logo(0, 5, .17, 1.4, .05, WH, 'acrylic'); ['Fuel', 'Coffee', 'Car wash'].forEach((t, i) => { B.box('metal', -.7, 3.45 - i * .82, .17, 1.4, .66, .03, PU); B.text(t, 0, 3.66 - i * .82, .2, .27, .03, WH, { kind: 'acrylic' }); });  B.pop(); } B.pop();
}
function carWash(B, w) {
  B.box('road', 0, .005, -13, w, .02, 13, '#5d6064'); B.box('brick', 0, 0, -13.3, w, 1.6, .25, BR[3]); B.box('stone', -.05, 1.6, -13.36, w + .1, .1, .38, STONE);
  const x = 3, W = w - 6.5, H = 4.4, o = 4.2, ox = x + W * .5 - o / 2; B.push(new M4().makeTranslation(0, 0, -3));
  // open bay with real depth
  B.box('brick', x, 0, -9, ox - x, H, 9, BR[2]); B.box('brick', ox + o, 0, -9, x + W - ox - o, H, 9, BR[2]); B.box('brick', ox, 3.2, -9, o, H - 3.2, 9, BR[2]); B.box('metal', ox, 0, -9, o, 3.2, .1, '#35424c'); B.box('road', ox, .03, -9, o, .02, 9, '#7e8890'); for (let i = 0; i < 5; i++) B.box('metal', ox + .3, .05, -8 + i * 1.6, o - .6, .02, .12, '#50585f');
  for (const q of [ox - .22, ox + o]) B.box('metal', q, 0, -.1, .22, 3.3, .3, PC); B.box('metal', ox - .22, 3.2, -.1, o + .44, .22, .3, PC);
  for (const [q, z, c] of [[ox + .55, -2, PU], [ox + o - .55, -2, PU], [ox + .55, -4.6, PC], [ox + o - .55, -4.6, PC]]) { B.cyl('metal', q, .1, z, .05, .05, 3, '#aeb4ba'); for (let j = 0; j < 9; j++) B.add('leaf', new THREE.CylinderGeometry(.46, .46, .2, 16, 1), j % 2 ? c : WH, new M4().makeTranslation(q, .5 + j * .28, z)); }
  B.add('leaf', new THREE.CylinderGeometry(.36, .36, o - .5, 18), PU, new M4().makeRotationZ(Math.PI / 2).setPosition(ox + o / 2, 2.7, -3.2)); for (let i = 0; i < 6; i++) B.box('lamp', ox + .02, 2.6, -1 - i * 1.4, .05, .08, .9, '#ffffff');
  B.box('metal', x - .15, H, -9.1, W + .3, .9, 9.35, DP); B.box('metal', x - .18, H + .05, -9.13, W + .36, .07, 9.41, PC); B.text('CAR WASH', x + W / 2, H + .27, .25, .5, .07, WH, { kind: 'acrylic' });
  B.push(new M4().makeRotationY(Math.PI / 2).setPosition(x + W + .15, H + .27, -4.4)); B.text('CAR WASH', 0, 0, 0, .5, .07, WH, { kind: 'acrylic' }); B.pop(); B.push(new M4().makeRotationY(-Math.PI / 2).setPosition(x - .15, H + .27, -4.4)); B.text('CAR WASH', 0, 0, 0, .5, .07, WH, { kind: 'acrylic' }); B.pop();
  B.box('metal', ox + o + .55, 1.1, 0, 1.5, 1.5, .06, PU); B.logo(ox + o + 1.3, 2.12, .06, .95, .025, WH, 'acrylic'); CFG.words.ask.forEach((t, i) => B.text(t, ox + o + 1.3, 1.55 - i * .26, .06, .19, .02, i ? PC : WH)); B.pop();
  for (let i = 0; i < 2; i++) { const q = 1.2 + i * (w - 2.4); B.box('metal', q - .3, 0, -1.6, .6, 1.35, .45, '#dfe3e6'); B.box('glass', q - .2, .85, -1.14, .4, .3, .02, '#1e2a30'); }
}
// ---------- street furniture ----------
function lampPost(B, s, z, banner) {
  B.push(new M4().makeTranslation(s * 4.05, .14, z)); const k = '#1d2025'; B.cyl('metal', 0, 0, 0, .17, .15, .5, k, 12); B.cyl('metal', 0, .5, 0, .11, .1, .9, k, 12); B.cyl('metal', 0, 1.4, 0, .075, .055, 4.6, k, 12); for (const y of [.5, 1.4, 5.7]) B.add('metal', new THREE.TorusGeometry(y > 5 ? .07 : .12, .03, 6, 14), k, new M4().makeRotationX(Math.PI / 2).setPosition(0, y, 0));
  const a = -s; B.bar('metal', [0, 5.75, 0], [a * .75, 6.15, 0], .035, k); B.bar('metal', [0, 5.2, 0], [a * .55, 6, 0], .02, k); B.cyl('metal', a * .75, 6, 0, .2, .08, .16, k, 12); B.cyl('lamp', a * .75, 5.62, 0, .13, .2, .38, '#fff3d6', 12); B.cyl('metal', a * .75, 5.57, 0, .05, .13, .06, k, 12);
  if (banner) { const x0 = s > 0 ? .1 : -.95; for (const y of [2.95, 4.95]) { B.bar('metal', [0, y, 0], [s * .98, y, 0], .018, k); B.ball('metal', s * 1, y, 0, .035, k); } B.box('timber', x0, 3, -.014, .85, 1.9, .028, banner > 1 ? PC : PU); const c = banner > 1 ? DP : WH, cx = x0 + .425; for (const r of [0, Math.PI]) { B.push(new M4().makeRotationY(r)); const X = r ? -cx : cx; B.logo(X, 4.42, .014, .68, .008, c, 'timber'); CFG.words.banner.forEach((t, i) => B.text(t, X, 3.6 - i * .19, .014, .135, .008, c, { kind: 'timber' })); B.pop(); } } B.pop();
}
function tree(B, x, z) { B.box('metal', x - .55, .14, z - .55, 1.1, .015, 1.1, '#3c3f43'); B.bar('timber', [x, .1, z], [x + .05, 2.9, z], .12, '#7b6d5c', 9); for (const q of [[.7, 4.2, .3], [-.6, 4.1, -.4], [.1, 4.5, -.7]]) B.bar('timber', [x + .05, 2.7, z], [x + q[0], q[1], z + q[2]], .05, '#7b6d5c', 6); const g = ['#6f8f45', '#7d9b4e', '#5f7f3d', '#87a558']; leaves(B, x, z, g); }
function leaves(B, x, z, g) { // a crown of single folded leaves over a few dark inner masses
  const P = [[], [], [], []], N = [[], [], [], []], cl = Array.from({ length: 15 }, (_, i) => { const a = i * 2.4, r = .3 + 1.02 * rnd(); return [Math.cos(a) * r, 3.65 + rnd() * 1.85, Math.sin(a) * r, .48 + rnd() * .36]; }), v = new V3(), u = new V3(), w = new V3(), n = new V3();
  for (const c of cl) B.add('leaf', new THREE.IcosahedronGeometry(c[3] * .56, 1), '#34471f', new M4().makeTranslation(x + c[0], c[1], z + c[2]));
  for (let i = 0; i < 3000; i++) { const c = cl[i % 15], th = Math.acos(2 * rnd() - 1), ph = rnd() * 6.283, d = c[3] * (.55 + .62 * Math.sqrt(rnd())); n.set(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)); v.set(c[0], c[1], c[2]).addScaledVector(n, d); u.set(rnd() - .5, rnd() - .7, rnd() - .5).normalize(); w.crossVectors(u, n).normalize(); const L = .055 + rnd() * .055, W = L * .5, k = Math.min(3, rnd() * 4 | 0), a = v.clone().addScaledVector(u, L), b = v.clone().addScaledVector(u, -L), e = v.clone().addScaledVector(w, W).addScaledVector(n, .02), f = v.clone().addScaledVector(w, -W).addScaledVector(n, .02); n.add(new V3(v.x * .5, (v.y - 4.2) * .5 + .3, v.z * .5)).normalize(); for (const q of [a, e, b, a, b, f]) { P[k].push(q.x, q.y, q.z); N[k].push(n.x, n.y, n.z); } }
  P.forEach((p, k) => { const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N[k], 3)); B.add('leaf', o, g[k], new M4().makeTranslation(x, 0, z)); }); }
function postBox(B, x, z) { const r = '#b3161b'; B.cyl('metal', x, .14, z, .27, .27, .18, '#17181b', 20); B.cyl('metal', x, .32, z, .235, .235, 1.12, r, 20); B.cyl('metal', x, 1.44, z, .28, .28, .06, r, 20); B.cyl('metal', x, 1.5, z, .28, .1, .1, r, 20); }
function phoneBox(B, x, z, s) { const r = '#b3161b'; B.push(new M4().makeRotationY(s < 0 ? Math.PI / 2 : -Math.PI / 2).setPosition(x, .14, z)); B.box('metal', -.46, 0, -.46, .92, .12, .92, '#17181b'); B.box('glass', -.36, .2, -.36, .72, 1.8, .72, '#94aab2'); for (const [a, c] of [[-.45, -.45], [.35, -.45], [-.45, .35], [.35, .35]]) B.box('metal', a, .12, c, .1, 2, .1, r); for (let i = 0; i < 9; i++) for (const q of [[-.4, .36, .8, .06], [-.4, -.42, .8, .06], [.36, -.4, .06, .8], [-.42, -.4, .06, .8]]) B.box('metal', q[0], .2 + i * .22, q[1], q[2], .03, q[3], r); B.box('metal', -.45, 2.1, -.45, .9, .3, .9, r); for (let i = 0; i < 4; i++) { B.push(new M4().makeRotationY(i * Math.PI / 2)); B.box('lamp', -.33, 2.15, .45, .66, .17, .012, '#f6efdc'); B.text('TELEPHONE', 0, 2.195, .462, .088, .006, '#17181b'); B.pop(); } B.box('metal', -.42, 2.4, -.42, .84, .08, .84, r); B.add('metal', new THREE.SphereGeometry(.56, 16, 6, 0, 6.3, 0, .85), r, new M4().makeScale(1, .45, 1).setPosition(0, 2.3, 0)); B.pop(); }
function bench(B, x, z, s) { B.push(new M4().makeRotationY(s < 0 ? Math.PI / 2 : -Math.PI / 2).setPosition(x, .14, z)); for (const q of [-.75, .7]) { B.box('metal', q, 0, -.25, .05, .44, .5, '#1d2025'); B.box('metal', q, .4, -.28, .05, .5, .05, '#1d2025'); } for (let i = 0; i < 4; i++) B.box('timber', -.85, .44, -.22 + i * .12, 1.7, .035, .1, '#8a5f3a'); for (let i = 0; i < 3; i++) B.box('timber', -.85, .55 + i * .12, -.27, 1.7, .1, .03, '#8a5f3a'); B.pop(); }
function bin(B, x, z) { B.cyl('metal', x, .14, z, .24, .26, .95, '#1d2025', 16); B.cyl('metal', x, 1.09, z, .28, .2, .14, '#1d2025', 16); B.add('metal', new THREE.TorusGeometry(.262, .012, 6, 18), '#c9a24c', new M4().makeRotationX(Math.PI / 2).setPosition(x, .95, z)); }
function cafeTables(B, s, z) { for (let i = 0; i < 2; i++) { const x = s * 6.15, q = z - i * 1.9; B.cyl('metal', x, .14, q, .2, .2, .03, '#24262b', 14); B.cyl('metal', x, .15, q, .03, .03, .7, '#24262b', 8); B.cyl('timber', x, .85, q, .33, .33, .035, '#c59a66', 20); for (const d of [-.6, .6]) { B.cyl('timber', x, .57, q + d, .2, .2, .035, PU, 16); for (const [a, c] of [[-.13, -.13], [.13, -.13], [-.13, .13], [.13, .13]]) B.bar('metal', [x + a, .14, q + d + c], [x + a * .8, .58, q + d + c * .8], .012, '#24262b', 5); B.box('timber', x - .18, .8, q + d + (d > 0 ? .17 : -.2), .36, .22, .03, PU); } B.cyl('stone', x + .1, .885, q, .035, .045, .08, WH, 12); } }
function aBoard(B, x, z, a, b) { for (const r of [0, Math.PI]) { B.push(new M4().makeRotationY(r).setPosition(x, .14, z)); B.push(new M4().makeRotationX(-.2).setPosition(0, 0, .22)); B.box('timber', -.32, 0, 0, .64, 1.05, .03, '#5b3a24'); B.box('timber', -.27, .1, .03, .54, .88, .008, '#1f2422'); B.text(a, 0, .62, .038, .13, .01, WH, { kind: 'timber' }); B.text(b, 0, .4, .038, .13, .01, PC, { kind: 'timber' }); B.pop(); B.pop(); } }
function roadSign(B, x, z) { // UK-style direction sign: plate, border, posts, solid letters
  B.push(new M4().makeTranslation(x, .14, z)); for (const q of [-.85, .85]) { B.cyl('metal', q, 0, -.06, .045, .045, 3.95, '#8f959b', 12); B.cyl('metal', q, 3.95, -.06, .05, .02, .05, '#5e6368', 12); for (const y of [2.05, 3.6]) B.box('metal', q - .08, y, -.07, .16, .06, .1, '#6d7278'); }
  const plate = (w, h, d, c, z0) => { const r = .1, S = new THREE.Shape(); S.moveTo(-w / 2 + r, 0); S.lineTo(w / 2 - r, 0); S.quadraticCurveTo(w / 2, 0, w / 2, r); S.lineTo(w / 2, h - r); S.quadraticCurveTo(w / 2, h, w / 2 - r, h); S.lineTo(-w / 2 + r, h); S.quadraticCurveTo(-w / 2, h, -w / 2, h - r); S.lineTo(-w / 2, r); S.quadraticCurveTo(-w / 2, 0, -w / 2 + r, 0); B.add('metal', new THREE.ExtrudeGeometry(S, { depth: d, bevelEnabled: false }), c, new M4().makeTranslation(0, 1.85 + (2 - h) / 2, z0)); };
  plate(2.5, 2, .03, WH, 0); plate(2.42, 1.92, .006, PU, .03); B.box('metal', -1.1, 2.98, .036, 2.2, .02, .006, WH);
  B.logo(-.57, 3.36, .036, .95, .014, WH);
  [['Fuel', '1/4'], ['Coffee', '100 yds'], ['Car wash', '1/4']].forEach(([a, b], i) => { B.text(a, -1.05, 2.7 - i * .3, .036, .21, .012, WH, { align: 'left' }); B.text(b, 1.05, 2.7 - i * .3, .036, .21, .012, WH, { align: 'right' }); }); B.pop();
}
const SCREENS = [];
function digitalBoard(B, x, z, big) { // powder-coated housing, recessed glass screen, fed by a live canvas
  const w = big ? 3.4 : 1.25, h = big ? 1.95 : 1.95, y = big ? 2.55 : .72; B.push(new M4().makeTranslation(x, .14, z)); if (big) { for (const q of [-1.1, 1.1]) B.box('metal', q - .09, 0, -.2, .18, y, .18, '#2a2c31'); } else { B.box('metal', -w / 2 - .1, 0, -.17, w + .2, y, .24, '#2a2c31'); }
  B.box('metal', -w / 2 - .1, y - .1, -.24, w + .2, h + .2, .24, '#2a2c31'); const e = .1; B.box('metal', -w / 2 - e, y - e, 0, w + 2 * e, e, .07, '#3a3d43'); B.box('metal', -w / 2 - e, y + h, 0, w + 2 * e, e, .07, '#3a3d43'); B.box('metal', -w / 2 - e, y, 0, e, h, .07, '#3a3d43'); B.box('metal', w / 2, y, 0, e, h, .07, '#3a3d43');
  SCREENS.push({ m: B.m.clone().multiply(new M4().makeTranslation(0, y + h / 2, .012)), w, h, big }); B.pop();
}
function zebra(B, z) {
  for (let i = 0; i < 8; i++) B.box('marking', -3.35 + i * .87, .012, z - 1.4, .5, .004, 2.8, '#f4f3ee');
  for (const x of [-3.2, -.12, .12, 3.2]) for (const d of [1, -1]) for (let i = 0; i < 5; i++) { const q = z + d * (2.6 + i * 2); B.push(new M4().makeRotationY((i % 2 ? .1 : -.1)).setPosition(x, .012, q)); B.box('marking', -.05, 0, -.95, .1, .004, 1.9, '#f4f3ee'); B.pop(); }
  for (const d of [1, -1]) for (let i = 0; i < 7; i++) B.box('marking', d > 0 ? -3.3 + i * .45 : .35 + i * .45, .012, z + d * 1.95, .28, .004, .2, '#f4f3ee');
  for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) B.cyl('metal', s * 3.95, .14 + i * .3, z + s * 1.75, .055, .055, .3, i % 2 ? '#17181b' : '#f4f3ee', 12); B.ball('lamp', s * 3.95, 3, z + s * 1.75, .19, '#ffab2e', 2); for (let i = 0; i < 5; i++) for (let j = 0; j < 9; j++) B.box('paving', s * (3.72 + i * .16) - .025, .14, z - 1.25 + j * .31, .05, .01, .05, '#b5543f'); B.box('paving', s > 0 ? 3.62 : -4.45, .138, z - 1.4, .83, .006, 2.8, '#c4634c'); }
}
function street() {
  const B = new Builder(40), L = LEN;
  for (let q = 0; q < L; q += 40) { B.box('road', -3.5, -.1, -q - 40, 7, .1, 40, '#53565b'); for (const x of [-2.55, -.95, .95, 2.55]) B.box('road', x - .3, 0, -q - 40, .6, .003, 40, '#4e5156'); }
  for (const s of [-1, 1]) {
    for (let q = 0; q < L; q += 40) { B.box('paving', s > 0 ? 3.62 : -FACE - .1, -.1, -q - 40, FACE - 3.52, .24, 40, '#a9a59c'); for (let i = 1; i < 5; i++) B.box('paving', s * (3.62 + i * .76) - .006, .14, -q - 40, .012, .002, 40, '#8a867e'); for (const o of [3.12, 3.28]) B.box('marking', s * o - .04, .008, -q - 40, .08, .004, 40, '#e9c13c'); } for (let i = 0; i < L / .92; i++) B.box('paving', s > 0 ? 3.5 : -3.62, -.1, -i * .92 - .91, .12, .25, .9, i % 9 ? '#c3bfb5' : '#b4b0a6');
    for (let z = 0; z < L; z += .6) B.box('paving', s > 0 ? 3.62 : -FACE, .14, -z, FACE - 3.62, .002, .012, '#8a867e');
    for (let i = 0; i < 8; i++) { const z = -14 - i * 30; B.box('metal', s * 3.33 - .16, .006, z, .32, .012, .42, '#2d2f33'); for (let j = 0; j < 5; j++) B.box('metal', s * 3.33 - .12 + j * .055, .014, z + .05, .025, .006, .32, '#6b6e73'); }
  }
  const zc = -118; for (let z = 0; z < L; z += 6) if (Math.abs(-z - 2 - zc) > 13) B.box('marking', -.055, .012, -z - 4, .11, .004, 4, '#f4f3ee');
  zebra(B, zc); for (const z of [-34, -166]) { B.cyl('metal', -1.6, 0, z, .33, .33, .012, '#3b3d41', 20); B.cyl('metal', 1.9, 0, z - 23, .33, .33, .012, '#3b3d41', 20); }
  // SLOW, painted for our lane
  const slow = z => { B.add('marking', textGeo('SLOW', .95, .004, { track: .06 }), '#f4f3ee', new M4().makeRotationX(-Math.PI / 2).multiply(new M4().makeScale(1, 2.5, 1)).setPosition(-1.72, .012, z)); }; slow(-88);
  const T = (n, k, p, o = {}) => ({ name: n, kind: k, paint: p, ...o });
  const plan = {
    [-1]: [[6.2, T('Alder Books', 'books', '#1f4038', { brick: BR[0] })], [5.6, T('Florist', 'goods', '#6f2436', { brick: BR[1], awning: ['#e9e2d4', '#6f2436'], flip: 1 })], [7.4, T('Corner Coffee', 'coffee', '#2b2320', { brick: BR[4], ink: PC, awning: ['#efe6d6', '#2b2320'], arch: 1, coffee: 1, inside: '#d9ab78' })], [6, T('Pharmacy', 'goods', '#1c5a3c', { brick: BR[3], floors: 3 })], [5.8, T('Barber', 'goods', '#22262d', { brick: BR[2], flip: 1 })], [34, 'fuel'], [6.4, T('Hill Bakery', 'food', '#7a4a24', { brick: BR[1], awning: ['#efe6d6', '#b46a3a'] })], [12.4, T(CFG.shops[0].name, 'food', CFG.shops[0].paint, { brick: BR[0], windows: 5, sign: CFG.shops[0].img && { img: 'fb', h: 1.75, ratio: 1.55, frame: CFG.shops[0].paint } })], [6, T('Tailor', 'goods', '#2c3350', { brick: BR[3], arch: 1 })], [5.4, T('Records', 'books', '#8a3a1e', { brick: BR[5], flip: 1 })], [6.6, T('Hardware', 'goods', '#24483f', { brick: BR[2], floors: 3 })]],
    [1]: [[6.4, T('Post and Paper', 'books', '#8c1f22', { brick: BR[1] })], [5.6, T('Shoe Repairs', 'goods', '#2c3350', { brick: BR[4], flip: 1 })], [6.8, T('Greengrocer', 'food', '#2c5a34', { brick: BR[3], awning: ['#efe6d6', '#2c5a34'], floors: 3 })], [9.6, T(CFG.shops[1].name, 'coffee', CFG.shops[1].paint, { brick: BR[2], windows: 4, inside: '#c98f4a', sign: CFG.shops[1].img && { img: 'rg', h: 1.5, ratio: 1.73, frame: CFG.shops[1].paint } })], [5.6, T('Opticians', 'goods', '#1f4a5c', { brick: BR[0] })], [6, T('Bike Shop', 'goods', '#6b2b1b', { brick: BR[5], arch: 1 })], [5.8, T('Dry Cleaner', 'goods', '#3a3f48', { brick: BR[1], flip: 1 })], [24, 'wash'], [6.2, T('Deli', 'food', '#4a2d1c', { brick: BR[4], awning: ['#efe6d6', '#7d1f2c'] })], [6.4, T('Antiques', 'goods', '#1f4038', { brick: BR[3], floors: 3 })], [5.6, T('Tea Room', 'coffee', '#7f4a5d', { brick: BR[0], flip: 1 })]],
  };
  const fill = ['Newsagent', 'Framing', 'Haberdashery', 'Optics', 'Toys', 'Wine Shop', 'Cobbler', 'Gallery', 'Launderette', 'Travel', 'Stationer', 'Fishmonger', 'Butcher', 'Music', 'Lighting', 'Fabrics', 'Garden', 'Cameras'], paints = ['#22262d', '#1f4038', '#6f2436', '#2c3350', '#5c4326', '#1f4a5c', '#7a4a24']; let fi = 0;
  for (const s of [-1, 1]) {
    const at = side(B, s); let u = 0; const list = plan[s].slice(); let tot = list.reduce((a, q) => a + q[0], 0);
    while (L - tot > 9) { const w = 5.4 + rnd() * 1.4; list.push([w, T(fill[fi % 18], ['goods', 'books', 'food'][fi % 3], paints[fi * 3 % 7], { brick: BR[(fi * 5 + 1) % 6], floors: fi % 4 === 2 ? 3 : 2, flip: fi % 2, arch: fi % 3 === 0 })]); fi++; tot += w; } list.push([L - tot, T(fill[fi++ % 18], 'goods', '#2c3350', { brick: BR[fi % 6] })]);
    for (const [w, o] of list) { B.push(at(u, w)); if (o === 'fuel') fuelStation(B, w); else if (o === 'wash') carWash(B, w); else { terrace(B, w, o); if (o.coffee) { B.bar('metal', [w - .3, 4.3, 0], [w - .3, 4.3, 1.05], .025, '#1d2025'); B.push(new M4().makeRotationY(-Math.PI / 2 * 1).setPosition(w - .3, 0, 0)); B.add('timber', new THREE.CylinderGeometry(.4, .4, .07, 28), PU, new M4().makeRotationX(Math.PI / 2).setPosition(.62, 3.82, 0)); for (const r of [0, Math.PI]) { B.push(new M4().makeRotationY(r)); const X = r ? -.62 : .62; B.cyl('stone', X, 3.68, .05, .1, .13, .22, WH, 16); B.add('stone', new THREE.TorusGeometry(.065, .02, 6, 12), WH, new M4().makeTranslation(X + .15, 3.8, .05)); B.pop(); } B.pop(); } } B.pop(); if (o.coffee) { const z = s < 0 ? -(u + 2) : -(u + w - 2); cafeTables(B, s, z); aBoard(B, s * 5.1, z + 2.6, 'Coffee', 'for drivers'); } u += w; }
  }
  for (let i = 0; i < 10; i++) { lampPost(B, -1, -10 - i * 24, i % 3 === 0 ? 2 : 0); lampPost(B, 1, -22 - i * 24, i % 3 === 1 ? 1 : 0); }
  for (const [s, z] of [[-1, -5], [-1, -46], [-1, -98], [-1, -148], [-1, -176], [-1, -203], [1, -14], [1, -60], [1, -102], [1, -138], [1, -190], [1, -226]]) tree(B, s * 4.35, z);
  roadSign(B, -5.2, -27.5); roadSign(B, -5.2, -138); digitalBoard(B, -5.35, -88.5, 1); digitalBoard(B, 5.2, -52, 0); digitalBoard(B, -5.3, -184, 0);
  postBox(B, -4.3, -8); phoneBox(B, 5.2, -30, 1); phoneBox(B, 5.2, -31.2, 1); postBox(B, 4.3, -150); bench(B, 5.9, -41, 1); bench(B, -5.9, -128, -1); bin(B, -4.3, -39); bin(B, 4.3, -65); bin(B, 4.3, -170); bin(B, -4.3, -196); for (let i = 0; i < 8; i++) B.cyl('metal', 4, .14, -112 + i * -1.6 - 9, .07, .06, .95, '#1d2025', 10);
  aBoard(B, 5.1, -127, 'Car wash', 'open');
  if (CFG.people) [[-5.6, -23.5, 1.9, 0, 0], [-10.2, -45.5, 2.6, 1, 0], [-6.3, -8, 0, 2, 1], [5.9, -20, Math.PI, 3, 1], [6.1, -45, 0, 4, 1], [9.6, -66, -1.2, 5, 0], [-5, -92, 0, 1, 1], [5.6, -98, Math.PI, 2, 1], [-5.7, -154, Math.PI, 4, 1], [5.3, -181, 0, 0, 1], [-6, -215, 0, 3, 1]].forEach(([x, z, r, w, k]) => standing(B, x, z, r, PEOPLE[w], k));
  // distant terraces close the view at each end of the repeat
  return B.build();
}

/* ---------- saloon ---------- */
const interp = (T, z) => { // smooth, overshoot-free curve through the stations
  z = clamp(z, T[0][0], T[T.length - 1][0]); let i = 1; while (i < T.length - 1 && z > T[i][0]) i++; const a = T[i - 1], b = T[i], h = b[0] - a[0], t = (z - a[0]) / h, p = T[i - 2], n = T[i + 1];
  return a.slice(1).map((v, k) => { const w = b[k + 1], d = (w - v) / h, dp = p ? (v - p[k + 1]) / (a[0] - p[0]) : d, dn = n ? (n[k + 1] - w) / (n[0] - b[0]) : d, m = (x, y) => x * y <= 0 ? 0 : 2 * x * y / (x + y), m0 = p ? m(dp, d) : d, m1 = n ? m(d, dn) : d, t2 = t * t, t3 = t2 * t; return v * (2 * t3 - 3 * t2 + 1) + m0 * h * (t3 - 2 * t2 + t) + w * (3 * t2 - 2 * t3) + m1 * h * (t3 - t2); }); };
// z (front is negative), half width, lower edge, deck height
const HULL = [[-2.46, .70, .27, .62], [-2.38, .79, .22, .70], [-2.1, .875, .19, .80], [-1.5, .915, .18, .915], [-.9, .925, .17, .99], [0, .93, .17, 1.0], [1, .93, .17, 1.02], [1.7, .915, .18, 1.06], [2.2, .885, .21, 1.055], [2.40, .84, .26, 1.0], [2.45, .80, .31, .94]];
const hullAt = z => { const [w, lo, dk] = interp(HULL, z), h = dk - lo; return [[w * .9, lo], [w * .965, lo + h * .1], [w * .985, lo + h * .3], [w, lo + h * .52], [w * .992, lo + h * .7], [w * .965, lo + h * .84], [w * .9, lo + h * .94], [w * .76, dk], [w * .4, dk + .022], [0, dk + .03]]; };
const sideX = (z, y) => { const p = hullAt(z); for (let i = 1; i < 7; i++) if (y <= p[i][1]) { const t = clamp((y - p[i - 1][1]) / (p[i][1] - p[i - 1][1]), 0, 1); return lerp(p[i - 1][0], p[i][0], t); } return p[6][0]; };
// z, height, belt half width, roof half width
const CAB = [[-1.22, .985, .74, .70], [-.75, 1.19, .775, .67], [-.3, 1.375, .79, .62], [.1, 1.435, .795, .60], [.55, 1.435, .795, .60], [1.0, 1.375, .785, .605], [1.45, 1.215, .765, .635], [1.86, 1.045, .73, .67]];
const cabAt = (z, off = 0) => { const [h, a, b] = interp(CAB, z), y0 = Math.min(.97, h - .02), q = [[0, 0], [.012, .3], [.05, .62], [.13, .86]], P = q.map(([k, t]) => [lerp(a, b, k * 5.2) + off, lerp(y0, h - .045, t)]); P.push([b * .985 + off * .8, h - .03 + off * .4], [b * .9 + off * .5, h - .008 + off], [b * .55, h + .012 + off], [0, h + .02 + off]); return P; };
function loft(B, kind, color, z0, z1, n, at, from = 0, to = null, mirror = true, cap = false) {
  for (const s of mirror ? [1, -1] : [1]) { const pos = [], idx = []; let m = 0; for (let i = 0; i <= n; i++) { const z = lerp(z0, z1, i / n), p = at(z).slice(from, to ?? undefined); m = p.length; for (const [x, y] of p) pos.push(s * x, y, z); } for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + 1, c = a + m, d = c + 1; s > 0 ? idx.push(a, b, c, b, d, c) : idx.push(a, c, b, b, c, d); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); B.add(kind, g, color);
    if (cap) for (const [z, f] of [[z0, -1], [z1, 1]]) { const p = at(z).slice(from, to ?? undefined), S = [new THREE.Vector2(0, p[0][1]), ...p.map(q => new THREE.Vector2(s * q[0], q[1]))], G = new THREE.ShapeGeometry(new THREE.Shape(S)); if (f < 0) { G.applyMatrix4(new M4().makeRotationY(Math.PI)); G.applyMatrix4(new M4().makeScale(1, 1, 1)); } B.add(kind, G, color, new M4().makeTranslation(0, 0, z)); } }
}
function bend(geo, z0, y0, s, off) { // wrap flat lettering onto the curved door
  const g = geo.clone(), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i) + y0, d = P.getZ(i), z = z0 - s * x * -1 * -1; const zz = z0 + (s > 0 ? -x : x); P.setXYZ(i, s * (sideX(zz, y) + off + d), y, zz); } g.computeVertexNormals(); return g;
}
function seam(B, z0, y0, z1, y1, w = .008, color = '#120a22', kind = 'paint', off = .0025) { for (const s of [1, -1]) { const n = 10, pos = [], idx = [], dz = z1 - z0, dy = y1 - y0, l = Math.hypot(dz, dy), nz = -dy / l * w / 2, ny = dz / l * w / 2; for (let i = 0; i <= n; i++) { const z = lerp(z0, z1, i / n), y = lerp(y0, y1, i / n); for (const k of [1, -1]) pos.push(s * (sideX(z + nz * k, y + ny * k) + off), y + ny * k, z + nz * k); if (i) { const a = i * 2 - 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const N = g.attributes.normal; for (let i = 0; i < N.count; i++) if (N.getX(i) * s < 0) N.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i)); B.add(kind, g, color); } }
function face(B, x, y, z, skin, hair, covered) { // looks along -z
  const E = (k, r, c, dx, dy, dz, a = 1, b = 1, d = 1) => B.add(k, new THREE.SphereGeometry(r, 10, 8), c, new M4().makeScale(a, b, d).setPosition(x + dx, y + dy, z + dz)); const dark = C(skin).multiplyScalar(.72);
  E('stone', .1, skin, 0, -.05, -.008, .74, .78, .84);
  if (covered) { for (const s of [-1, 1]) { const X = s * .035; E('stone', .0165, '#efe9e2', X, .024, -.0855, 1.12, .62, .6); E('stone', .0088, '#4a2f20', X * .98, .0245, -.0935, 1, 1, .42); E('rubber', .0046, '#0c0908', X * .98, .0245, -.0968, 1, 1, .4); E('stone', .0185, skin, X, .0345, -.0835, 1.14, .5, .68); E('stone', .0175, skin, X, .0125, -.083, 1.1, .36, .62); B.push(new M4().makeRotationZ(-s * .1).setPosition(x + X, y + .0305, z - .0955)); B.box('timber', -.0175, 0, -.0015, .035, .0026, .004, '#120d0b'); B.pop(); E('stone', .024, skin, s * .09, -.005, .004, .5, 1, .7); } E('stone', .012, skin, 0, .012, -.1, .8, 1.5, .7); return; } for (const s of [-1, 1]) { E('stone', .016, '#f2ede6', s * .035, .012, -.088, 1, .72, .6); E('rubber', .009, '#1b1210', s * .035, .012, -.0965, 1, 1, .5); B.box('timber', x + s * .035 - .018, y + .037, z - .104, .036, .009, .012, hair); E('stone', .024, skin, s * .09, -.005, .004, .5, 1, .7); }
  E('stone', .015, skin, 0, -.018, -.106, .85, 1.5, 1); B.box('stone', x - .024, y - .062, z - .1, .048, .008, .012, dark);
}
// loose curls: short twisted locks laid over the skull, parted at the front. Head centre x,y,z, facing -z.
function curls(B, x, y, z, hair, n = 290) {
  let q = 77; const R = () => (q = q * 16807 % 2147483647) / 2147483647, tones = [hair, C(hair).multiplyScalar(1.9), C(hair).multiplyScalar(1.35)];
  const cap = new THREE.SphereGeometry(1, 22, 16, 0, 6.3, 0, 1.75); cap.scale(.104, .114, .11); B.add('timber', cap, hair, new M4().makeRotationX(.86).setPosition(x, y + .022, z + .016));
  for (let i = 0, k = 0; k < n && i < n * 6; i++) { const u = R() * 2 - 1, a = R() * 6.2832, h = Math.sqrt(1 - u * u), d = new V3(Math.cos(a) * h, u, Math.sin(a) * h); if (d.y < -.62 || (d.z < -.15 && d.y < .6 - Math.abs(d.x) * .5) || (d.y < -.1 && d.z < .02)) continue; k++;
    const p = new V3(d.x * .108, d.y * .118 + .024, d.z * .112 + .014), side = Math.sign(d.x || 1), f = new V3(side * .55 * (1 - Math.abs(d.x)) + (R() - .5) * .6, -.55 - R() * .5, d.z * .5 + (R() - .5) * .5); if (d.z < 0) { f.y *= .25 + .75 * Math.min(1, Math.abs(d.x) * 1.15); f.x += side * .5; } f.addScaledVector(d, -f.dot(d) * .82).normalize(); const w = new V3().crossVectors(d, f).normalize(), l = .052 + R() * .038, t = R() * 6, c = .0085 + R() * .006, P = [];
    for (let j = 0; j <= 7; j++) { const e = j / 7, m = p.clone().addScaledVector(f, l * e).addScaledVector(d, .006 + .022 * Math.sin(e * 2.5) * (.7 + R() * .25)); m.addScaledVector(w, Math.sin(t + e * 7.5) * c * (.35 + e)).addScaledVector(d, Math.cos(t + e * 7.5) * c * .7 * e); P.push(m); }
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 11, .0088, 5), A = g.attributes.position, K = 6; for (let j = 0; j <= 11; j++) { const e = j / 11, s = (.55 + .75 * Math.sin(Math.PI * Math.min(1, e * 1.15 + .1))) * (e > .8 ? 1 - (e - .8) * 4 : 1), o = new V3(); for (let m = 0; m < 5; m++) o.add(new V3().fromBufferAttribute(A, j * K + m)); o.multiplyScalar(.2); for (let m = 0; m < K; m++) { const v = new V3().fromBufferAttribute(A, j * K + m).sub(o).multiplyScalar(s).add(o); A.setXYZ(j * K + m, v.x, v.y, v.z); } } B.add('timber', g, tones[R() * 3 | 0], new M4().makeTranslation(x, y, z)); }
}
// pleated face mask with ear loops
function mask(B, x, y, z, col = '#26262c') {
  const nu = 22, nv = 20, pos = [], idx = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu * 2 - 1, v = j / nv, a = u * 1.12, pl = Math.max(0, 1 - Math.abs(u) * .8) * .0034 * ((v * 4.2) % 1) * (v > .12 && v < .92 ? 1 : 0); pos.push(Math.sin(a) * (.0905 - .016 * v * v), .001 + .011 * (1 - u * u) * (1 - v) - .108 * v - .006 * (1 - u * u) * v, -Math.cos(a) * (.1115 + .014 * Math.sin(Math.PI * v * .92) - .03 * v * v) + .004 - pl); if (i < nu && j < nv) { const k = j * (nu + 1) + i; idx.push(k, k + 1, k + nu + 1, k + 1, k + nu + 2, k + nu + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const N = g.attributes.normal; if (N.getZ(nu / 2 | 0) > 0) for (let i = 0; i < N.count; i++) N.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i)); B.add('awning', g, col, new M4().makeTranslation(x, y, z));
  for (const s of [-1, 1]) for (const h of [-.003, -.085]) B.bar('rubber', [x + s * .0815, y + h, z - .044], [x + s * .09, y - .008, z + .006], .0016, col, 6);
}
const HERO = CFG.cast?.driver?.look === 'plain' ? null : { skin: '#d8a27e', hair: '#221b17', coat: '#2a2a31', ...CFG.cast?.driver };
function driver(B, x, y, z, skin, hair, coat, wheelSide = 1) { // seated, right-hand drive
  B.add('stone', new THREE.SphereGeometry(.105, 14, 12), skin, new M4().makeScale(.88, 1.12, 1).setPosition(x, y + .56, z)); face(B, x, y + .56, z, skin, hair); B.add('timber', new THREE.SphereGeometry(.112, 14, 10, 0, 6.3, 0, 1.75), hair, new M4().makeRotationX(.35).scale(new V3(.95, 1.1, 1.04)).setPosition(x, y + .58, z + .014)); B.cyl('stone', x, y + .38, z, .05, .045, .1, skin, 10);
  B.add('timber', new THREE.CapsuleGeometry(.15, .26, 4, 12), coat, new M4().makeScale(1.25, 1, .82).setPosition(x, y + .14, z + .01)); for (const a of [-1, 1]) { B.bar('timber', [x + a * .2, y + .27, z], [x + a * .22, y + .06, z - .2], .05, coat, 8); B.bar('timber', [x + a * .22, y + .06, z - .2], [x + a * .13, y + .16, z - .4], .042, coat, 8); B.ball('stone', x + a * .13, y + .17, z - .42, .045, skin, 1); }
}
function cabin(B, who) {
  B.box('timber', -.72, .5, -.95, 1.44, .06, 2.6, '#1d1e22'); B.box('timber', -.74, .62, -.98, 1.48, .32, .34, '#26272c'); B.box('lamp', -.12, .84, -.635, .26, .13, .01, '#9fb4d8');
  for (const x of [-.37, .37]) { B.box('timber', x - .25, .5, -.18, .5, .17, .5, '#34343b'); B.push(new M4().makeRotationX(.2).setPosition(x, .6, .36)); B.add('timber', new THREE.CapsuleGeometry(.12, .34, 5, 14), '#34343b', new M4().makeScale(1.95, 1, .62).setPosition(0, .27, 0)); B.add('timber', new THREE.CapsuleGeometry(.05, .1, 4, 10), '#34343b', new M4().makeRotationZ(Math.PI / 2).setPosition(0, .62, 0)); B.pop(); } B.box('timber', -.66, .5, 1.0, 1.32, .18, .5, '#34343b'); B.push(new M4().makeRotationX(.35).setPosition(0, .62, 1.42)); B.box('timber', -.66, 0, 0, 1.32, .46, .1, '#34343b'); B.pop();
  B.add('rubber', new THREE.TorusGeometry(.18, .016, 8, 24), '#121316', new M4().makeRotationX(-.35).setPosition(.37, .86, -.5)); if (who) driver(B, .37, .725, .06, ...who);
}
const PEOPLE = [['#c98f6b', '#1c1512', '#2d3a55'], ['#8a5a3c', '#0f0c0b', '#6b2430'], ['#e3b493', '#5a3a22', '#3b4a3c'], ['#6e452e', '#0f0c0b', '#8a8f98'], ['#d7a27c', '#2b1d15', '#1f2024'], ['#e8bd9d', '#8a8784', BR0.main]]; let pn = 0;
function standing(B, x, z, r, who, walk = 0) { // a driver on foot
  const [skin, hair, coat] = who; B.push(new M4().makeRotationY(r).setPosition(x, .14, z)); for (const a of [-1, 1]) { B.bar('timber', [a * .085, .86, 0], [a * .1, .46, -a * walk * .16], .078, '#23262e', 9); B.bar('timber', [a * .1, .46, -a * walk * .16], [a * .1, .07, a * walk * .2], .06, '#23262e', 9); B.box('rubber', a * .1 - .05, 0, a * walk * .2 - .17, .1, .08, .27, '#17181b'); B.bar('timber', [a * .21, 1.4, 0], [a * .27, 1.12, a * walk * .1], .055, coat, 9); B.bar('timber', [a * .27, 1.12, a * walk * .1], [a * .23, .92, -.14 + a * walk * .12], .046, coat, 9); B.ball('stone', a * .23, .89, -.17 + a * walk * .12, .045, skin, 1); }
  B.add('timber', new THREE.CapsuleGeometry(.17, .36, 4, 14), coat, new M4().makeScale(1.18, 1, .74).setPosition(0, 1.16, 0)); B.cyl('stone', 0, 1.46, 0, .05, .046, .1, skin, 10); B.add('stone', new THREE.SphereGeometry(.102, 14, 12), skin, new M4().makeScale(.88, 1.14, 1).setPosition(0, 1.63, -.01)); face(B, 0, 1.63, -.01, skin, hair); B.add('timber', new THREE.SphereGeometry(.11, 14, 10, 0, 6.3, 0, 1.7), hair, new M4().makeRotationX(.35).scale(new V3(.95, 1.1, 1.04)).setPosition(0, 1.65, .008)); B.pop();
}
const bent = (...a) => { const g = bend(...a); g.userData.bent = true; return g; };
function saloon(col, hero, o = {}) {
  const B = new Builder(0, hero ? 'hero' : o.set || 'oncoming'), dark = '#15161a', trim = '#c9ccd1', gl = '#1b252c';
  loft(B, 'paint', col, -2.46, 2.45, 64, hullAt, 0, null, true, true);
  cabin(B, o.empty ? null : hero ? (HERO ? [HERO.skin, HERO.hair, HERO.coat] : PEOPLE[5]) : PEOPLE[pn++ % 5]);
  if (hero && !o.empty && HERO) { curls(B, .37, 1.285, .06, HERO.hair, 150); mask(B, .37, 1.285, .06); }
  loft(B, 'carglass', gl, -1.22, 1.86, 40, z => cabAt(z), 0, null);
  loft(B, 'paint', col, -.27, 1.0, 20, z => cabAt(z, .012), 4, null); // roof
  loft(B, 'paint', col, -1.22, 1.86, 40, z => cabAt(z, .011), 3, 6); // pillars and roof rail as one line
  loft(B, 'paint', col, 1.36, 1.86, 10, z => cabAt(z, .011), 0, 5); // rear pillar
  loft(B, 'paint', dark, .16, .25, 2, z => cabAt(z, .006), 0, 5);
  loft(B, 'metal', trim, -1.1, 1.4, 30, z => cabAt(z, .016).map(([x, y], i) => [x, i ? .984 : .968]), 0, 2);
  // shut lines, handles, sill
  for (const [a, b, c, d] of [[-.86, .3, -.92, .95], [.2, .27, .2, .97], [1.18, .52, 1.3, .98], [.98, .3, 1.18, .52], [-.86, .3, .98, .3]]) seam(B, a, b, c, d); seam(B, -1.95, .62, 2.1, .74, .012, '#ffffff22'.slice(0, 7) && col, 'paint', .006); seam(B, -1.35, .235, 1.35, .235, .09, dark, 'paint', .004);
  for (const z of [.02, 1.02]) seam(B, z - .1, .80, z + .1, .805, .028, trim, 'metal', .016);
  for (const s of [-1, 1]) { B.add('paint', new THREE.SphereGeometry(.12, 12, 8), col, new M4().makeScale(.95, .62, .75).setPosition(s * 1.0, 1.02, -.86)); B.bar('paint', [s * .8, .97, -.84], [s * .95, 1, -.86], .022, dark); }
  // wheels
  const wheels = [];
  for (const z of [-1.48, 1.42]) for (const s of [-1, 1]) { const x = Math.max(...[-.38, -.2, 0, .2, .38].flatMap(a => [.42, .55, .68].map(y => sideX(z + a, y)))); B.add('rubber', new THREE.CircleGeometry(.405, 32), '#0d0e11', new M4().makeRotationY(s * Math.PI / 2).setPosition(s * (x + .006), .36, z)); B.add('paint', new THREE.TorusGeometry(.405, .018, 6, 32, Math.PI * 1.16), col, new M4().makeRotationY(s * Math.PI / 2).multiply(new M4().makeRotationZ(-.25)).setPosition(s * (x + .006), .36, z));
    const W = new Builder(0, B.set); W.add('rubber', new THREE.CylinderGeometry(.335, .335, .22, 32), '#17181b', new M4().makeRotationZ(Math.PI / 2)); W.add('metal', new THREE.CylinderGeometry(.25, .25, .226, 32), '#2c2f35', new M4().makeRotationZ(Math.PI / 2)); W.add('metal', new THREE.TorusGeometry(.243, .014, 6, 32), '#c4c8ce', new M4().makeRotationY(Math.PI / 2).setPosition(s * .115, 0, 0)); for (let i = 0; i < 10; i++) W.push(new M4().makeRotationX(i * Math.PI / 5)).box('metal', s * .105 - .01, .03, -.018, .025, .215, .036, '#c4c8ce').pop(); W.add('metal', new THREE.CylinderGeometry(.045, .045, .25, 14), hero ? PU : '#8d9299', new M4().makeRotationZ(Math.PI / 2));
    const g = W.build(); g.position.set(s * (x - .085), .335, z); wheels.push(g); }
  const plate = PLATE();
  // tail: lamps, boot line, plate, lettering
  const Z = 2.452; for (const s of [-1, 1]) { const t = new THREE.Shape([[.3, .80], [.735, .765], [.755, .86], [.7, .895], [.3, .875]].map(q => new THREE.Vector2(...q))), g = new THREE.ExtrudeGeometry(t, { depth: .03, bevelEnabled: false }); if (s < 0) { const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setX(i, -P.getX(i)); const I = []; for (let i = 0; i < P.count; i += 3) I.push(i, i + 2, i + 1); g.setIndex(I); g.computeVertexNormals(); } B.add('metal', g, '#5c0d13', new M4().makeTranslation(0, 0, Z - .012)); for (let i = 0; i < 2; i++) B.box('lamp', s > 0 ? .34 : -.7, .806 + i * .036, Z + .018, .36, .014, .008, '#ff3a30'); B.box('metal', s * .56 - .09, .43, Z - .02, .18, .035, .03, '#a3141b'); }
  B.box('lamp', -.31, .84, Z + .002, .62, .012, .012, '#ff3a30'); B.box('paint', -.62, .735, Z - .002, 1.24, .008, .008, '#120a22'); B.box('paint', -.6, .34, Z - .06, 1.2, .1, .09, dark); for (let i = 0; i < 5; i++) B.box('paint', -.36 + i * .18 - .008, .34, Z + .03, .016, .08, .02, '#2a2c32');
  B.box('metal', -.275, .55, Z - .004, .55, .125, .014, hero ? '#f2c230' : '#f2c230'); B.text(plate, 0, .583, Z + .01, .082, .002, '#15161a', { track: .02, div: 2 });
  B.box('metal', -.29, .685, Z - .002, .58, .018, .02, trim);
  
  // nose
  for (const s of [-1, 1]) { B.box('lamp', s > 0 ? .4 : -.7, .6, -2.485, .3, .05, .06, '#f5fbff'); B.box('metal', s > 0 ? .38 : -.72, .565, -2.478, .34, .115, .09, '#23272d'); } B.box('metal', -.36, .4, -2.475, .72, .2, .04, dark); for (let i = 0; i < 5; i++) B.box('metal', -.34, .42 + i * .038, -2.482, .68, .008, .02, '#5c6168'); B.box('metal', -.26, .29, -2.478, .52, .11, .03, '#f4f3ee');
  B.push(new M4().makeRotationY(Math.PI).setPosition(0, .313, -2.478)); B.text(plate, 0, .004, 0, .075, .002, '#15161a', { track: .02, div: 2 }); B.pop();
  if (hero) {
    // branding that follows the bodywork: raised logo on each front door, small line on the wing, badge on the boot
    for (const s of [1, -1]) { B.add('letter', bent(logoGeo(.64, .005), -.34, .62, s, .002), PC); }
    B.push(new M4().makeRotationX(-.0).setPosition(0, 0, Z)); B.pop(); }
  const G = new THREE.Group(), b = B.build(); G.add(b, ...wheels); G.userData = { body: b, wheels }; if (o.scale) { b.scale.set(...o.scale); wheels.forEach(w => { w.position.x *= o.scale[0]; w.position.z *= o.scale[2]; }); if (o.lift) b.position.y = o.lift; }
  if (hero) { const K = new Builder(0, 'hero'); K.push(new M4().makeRotationX(-1.02).setPosition(0, .975, 2.437)); K.pop(); K.push(new M4().makeTranslation(-.43, .7, Z + .006)); K.logo(0, 0, 0, .23, .008, trim); K.pop(); G.add(K.build()); }
  return G;
}
function bus() {
  const B = new Builder(0, 'oncoming'), r = '#b8141a', w = 2.5, l = 10.6; B.box('paint', -w / 2, .35, -l / 2, w, 4.0, l, r); B.box('paint', -w / 2 + .06, 4.35, -l / 2 + .06, w - .12, .1, l - .12, '#d6d3cb'); B.box('paint', -w / 2 - .01, .3, -l / 2 - .01, w + .02, .25, l + .02, '#22242a');
  for (const s of [-1, 1]) for (const [y, h] of [[1.35, .95], [3, .9]]) { B.box('carglass', s > 0 ? w / 2 : -w / 2 - .02, y, -l / 2 + .5, .02, h, l - 1.2, '#24323a'); for (let i = 1; i < 7; i++) B.box('paint', s > 0 ? w / 2 + .005 : -w / 2 - .025, y, -l / 2 + .5 + i * (l - 1.2) / 7, .02, h, .07, r); }
  for (const z of [-l / 2 - .02, l / 2]) { B.box('carglass', -w / 2 + .15, 1.3, z, w - .3, 1.05, .02, '#24323a'); B.box('carglass', -w / 2 + .15, 3, z, w - .3, .95, .02, '#24323a'); B.box('paint', -w / 2 + .3, 2.48, z - .005, w - .6, .38, .03, '#121315'); } B.push(new M4().makeRotationY(Math.PI).setPosition(0, 2.58, -l / 2 - .03)); B.text('HIGH STREET', 0, 0, 0, .2, .01, '#ffc24a', { kind: 'lamp' }); B.pop(); for (const x of [-.85, .85]) { B.box('lamp', x - .16, .75, -l / 2 - .03, .32, .16, .03, '#f5fbff'); B.box('lamp', x - .1, .8, l / 2 + .005, .2, .3, .02, '#d8242a'); }
  const wheels = []; for (const z of [-3.2, 3]) for (const s of [-1, 1]) { const W = new Builder(0, 'oncoming'); W.add('rubber', new THREE.CylinderGeometry(.48, .48, .3, 24), '#17181b', new M4().makeRotationZ(Math.PI / 2)); W.add('metal', new THREE.CylinderGeometry(.27, .27, .32, 10), '#a9adb3', new M4().makeRotationZ(Math.PI / 2)); const g = W.build(); g.position.set(s * 1.12, .48, z); wheels.push(g); }
  const G = new THREE.Group(); G.add(B.build(), ...wheels); G.userData = { wheels }; return G;
}

/* ---------- live screen content ---------- */
const imgs = {}; const load = n => new Promise(r => { const i = new Image(); i.onload = () => { imgs[n] = i; r(); }; i.onerror = () => r(); i.src = IM[n]; });
const slides = CFG.slides;
function drawScreen(k, big, t) {
  const g = k.getContext('2d'), W = k.width, H = k.height, per = 5, i = Math.floor(t / per) % slides.length, f = (t % per) / per, s = slides[i], J = "'Plus Jakarta Sans',system-ui,sans-serif"; g.fillStyle = DP; g.fillRect(0, 0, W, H); g.textBaseline = 'alphabetic';
  const T = (x, X, Y, z, c, w = 800, al = 'left', mw = W) => { g.font = `${w} ${z}px ${J}`; g.fillStyle = c; g.textAlign = al; g.fillText(x, X, Y, mw); };
  const logo = (x, y, w, c) => { g.save(); g.translate(x, y); g.scale(w, -w); g.beginPath(); for (const q of LOGO) q[0] === 'M' ? g.moveTo(q[1], q[2]) : q[0] === 'L' ? g.lineTo(q[1], q[2]) : g.bezierCurveTo(...q.slice(1)); g.fillStyle = c; g.fill('evenodd'); g.restore(); };
  const pic = (x, y, w, h) => { g.fillStyle = s.bg; g.fillRect(x, y, w, h); const I = imgs[s.img]; if (I) { const r = Math.min(w / I.width, h / I.height); g.drawImage(I, x + (w - I.width * r) / 2, y + (h - I.height * r) / 2, I.width * r, I.height * r); } else logo(x + w * .14, y + h / 2 + w * .72 * LOGO_H / 2, w * .72, WH); };
  if (big) { pic(0, 0, W * .46, H); T('Near you', W * .51, H * .17, H * .075, PC, 700); T(s.a, W * .51, H * .37, H * .145, WH, 800, 'left', W * .45); T(s.b, W * .51, H * .52, H * .1, LV, 650, 'left', W * .45); T(s.c, W * .51, H * .64, H * .075, LV, 550); g.fillStyle = PC; g.fillRect(W * .51, H * .74, W * .42, H * .15); T(CFG.words.ask.join(' '), W * .72, H * .84, H * .078, DP, 800, 'center', W * .4); }
  else { pic(0, 0, W, H * .5); T('Near you', W * .08, H * .59, W * .075, PC, 700); T(s.a, W * .08, H * .69, W * .135, WH, 800, 'left', W * .84); T(s.b, W * .08, H * .765, W * .09, LV, 650, 'left', W * .84); g.fillStyle = PC; g.fillRect(W * .08, H * .82, W * .84, H * .1); T(CFG.words.ask.join(' '), W / 2, H * .885, W * .075, DP, 800, 'center'); }
  g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, H - 8, W, 8); g.fillStyle = PC; g.fillRect(0, H - 8, W * f, 8);
}
const live = [], signMats = [];

/* ---------- assemble ---------- */
const world = new THREE.Group(); scene.add(world);
const hero = saloon(CFG.car || BR0.main, true); scene.add(hero);
const traffic = []; let vista = null;
async function init() {
  await Promise.all([load('fb'), load('rg'), document.fonts?.load("800 40px 'Plus Jakarta Sans'").catch(() => 0)]);
  const tile = street();
  for (const s of SIGNS) { const t = new THREE.Texture(imgs[s.img]); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; const I = imgs[s.img]; if (I) { const r = I.width / I.height, q = s.w / s.h; if (q > r) { t.repeat.y = r / q; t.offset.y = (1 - r / q) / 2; } else { t.repeat.x = q / r; t.offset.x = (1 - q / r) / 2; } } const m = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), new THREE.MeshStandardMaterial({ map: I ? t : null, roughness: 1 })); m.applyMatrix4(s.m); m.name = 'shop sign'; m.userData.chunk = clamp(Math.floor(-m.position.z / 40), 0, 5); tile.add(m); signMats.push(m.material); }
  for (const s of [false, true]) { const k = document.createElement('canvas'); k.width = s ? 1024 : 640; k.height = s ? 588 : 1000; drawScreen(k, s, 0); const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const mat = new THREE.MeshBasicMaterial({ map: t }); live.push({ k, t, big: s }); for (const q of SCREENS.filter(q => !!q.big === s)) { const m = new THREE.Mesh(new THREE.PlaneGeometry(q.w, q.h), mat); m.applyMatrix4(q.m); m.name = 'screen'; m.userData.chunk = clamp(Math.floor(-m.position.z / 40), 0, 5); tile.add(m); } }
  for (const i of [2, 1, 0, -1, -2]) { const c = i === 0 ? tile : tile.clone(); c.children.forEach((m, n) => m.userData = tile.children[n].userData); c.position.z = i * LEN; world.add(c); }
  // parked cars keep to the fuel station and car wash; the rest drive towards us on the right
  const park = (c, x, z, r) => { const g = saloon(c); g.position.set(x, .02, z); g.rotation.y = r; return g; };
  for (const g of [park('#d7d9dc', -13.95, -41, 0), park('#6b7683', -10.5, -53.5, 0), park('#e9e7e1', 13.2, -61.5, Math.PI / 2)]) for (const i of [1, 0, -1, -2]) { const c = i === 0 ? g : g.clone(); c.position.z += i * LEN; world.add(c); }
  const TALL = { scale: [1.02, 1.17, .95] }, HATCH = { scale: [.97, 1.05, .86] }, same = q => ({ ...q, set: 'same' });
  for (const [o, d, v] of [[saloon('#b9bdc3'), 34, 9.5], [saloon('#1c2f4a', 0, TALL), 58, 9.5], [bus(), 96, 9.2], [saloon('#7d1d20', 0, HATCH), 128, 9.5], [saloon('#eceae4'), 158, 9.4], [saloon('#17181c', 0, TALL), 196, 9.5], [saloon('#3d6a5c', 0, HATCH), 232, 9.5], [saloon('#8b9099'), 268, 9.4], [saloon('#c8a24a', 0, HATCH), 304, 9.5]]) { o.rotation.y = Math.PI; o.position.x = 1.78; scene.add(o); traffic.push({ o, d, v, on: true }); }
  for (const [o, d] of [[saloon('#dfe1e4', 0, same(TALL)), 19], [saloon('#17181c', 0, same({})), 34], [saloon('#4a5b74', 0, same(HATCH)), 55], [saloon('#8f1f24', 0, same({})), 82], [saloon('#e7e5df', 0, same(HATCH)), -13.5], [saloon('#23262c', 0, same(TALL)), -29]]) { o.position.x = -1.74; scene.add(o); traffic.push({ o, d, v: 0, base: d, ph: d }); }
  const far = new Builder(0, 'street'); // the street closes on a church and rooftops
  for (let i = 0; i < 15; i++) { const w = 9 + rnd() * 5, h = 9 + rnd() * 7; far.box('stone', -84 + i * 11.5, 0, -8, w + 3, h, 8, ['#8f7a63', '#87594a', '#9a8a74', '#7c6a5c'][i % 4]); far.box('stone', -84 + i * 11.5 + 2, h, -6, 2, 2.4, 1.4, '#7b5a48'); } far.box('stone', -4.2, 0, -14, 7.6, 24, 7.6, '#b5a88f'); far.box('stone', -4.6, 23.6, -14.4, 8.4, .8, 8.4, '#c8bca3'); far.add('stone', new THREE.ConeGeometry(4.9, 19, 8), '#5f6a72', new M4().makeTranslation(-.4, 33.6, -10.2)); for (const y of [9, 16]) far.box('glass', -1.5, y, -6.35, 2.2, 4, .1, '#39454f');
  vista = far.build(); scene.add(vista);
  document.body.classList.add('ready'); resize(); if (!window.__hold) requestAnimationFrame(loop);
}

/* ---------- drive and chase camera ---------- */
const S = { s: 0, v: 10.5, play: !matchMedia('(prefers-reduced-motion: reduce)').matches, t: 0, yaw: .1, pitch: .17, dist: 8.4, uy: 0, up: 0, view: 'chase' };
const DIR = new V3(); const cam = { p: new V3(0, 2, 8), l: new V3() };
const VIEWS = { chase: [.1, .17, 8.4], low: [-.3, .045, 6.8], side: [1.12, .1, 5.2], front: [2.9, .11, 6.4], high: [.1, .52, 13] };
function step(dt, snap) { if (S.free) { S.t += dt; return; }
  if (S.play) { S.s += S.v * dt; S.t += dt; }
  const z = -(S.s % LEN), w = Math.sin(S.t * .23) * .12 + Math.sin(S.t * .11 + 1) * .07, wy = (Math.cos(S.t * .23) * .0276 + Math.cos(S.t * .11 + 1) * .0077) / S.v;
  hero.position.set(-1.72 + w, 0, z); hero.rotation.y = -wy; hero.userData.body.position.y = Math.sin(S.t * 7.3) * .0025 + Math.sin(S.t * 4.1) * .003; hero.userData.wheels.forEach(q => q.children.length && (q.rotation.x = -S.s / .335));
  for (const q of traffic) { if (q.on) { if (S.play) q.d -= (S.v + q.v) * dt; if (q.d < -60) q.d += 345; } else q.d = q.base + Math.sin(S.t * .3 + q.ph) * 1.2; q.o.position.z = z - q.d; q.o.visible = q.d < 215; q.o.userData.wheels.forEach(k => k.rotation.x = -(q.on ? S.t * q.v : S.s) / .335); }
  const back = camera.getWorldDirection(DIR).z > .25; if (vista) { vista.position.z = back ? z + 236 : z - 236; vista.rotation.y = back ? Math.PI : 0; } for (const t of world.children) for (const m of t.children) { const c = m.userData.chunk; if (c === undefined) continue; const a = t.position.z - c * 40, b = a - 40; m.visible = back ? b < z + 236 && a > z - 60 : b < z + 60 && a > z - 236; }
  const yaw = S.yaw + S.uy, pt = clamp(S.pitch + S.up, .03, 1.2), asp = camera.aspect, D = S.dist * (asp < .8 ? 1.28 : 1), tx = new V3(hero.position.x, .95, z - 0);
  const want = new V3(tx.x * .85 + Math.sin(yaw) * Math.cos(pt) * D, .95 + Math.sin(pt) * D, tx.z + Math.cos(yaw) * Math.cos(pt) * D);
  if (snap || !Number.isFinite(cam.p.z + cam.z)) { cam.p.copy(want); cam.z = z; } else { cam.p.z += z - cam.z; const k = 1 - Math.exp(-dt * 5); cam.p.lerp(want, k); cam.z = z; }
  camera.position.copy(cam.p); camera.lookAt(tx.x * .9, S.view === 'chase' ? 1.5 : 1, tx.z - (S.view === 'chase' ? 3 : 0));
}
let last = 0, sc = 0;
let slow = 0, seen = 0;
function loop(now) { const gap = now - last; if (gap > 0 && gap < 4000) { seen++; slow += gap; if (seen > 23 || slow > 1200) { if (slow / seen > 27 && quality > .4) { quality *= slow / seen > 60 ? .7 : .84; ratio(); resize(); } seen = slow = 0; } } const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; step(dt); if ((sc += dt) > .1 && S.play) { sc = 0; for (const l of live) { drawScreen(l.k, l.big, S.t); l.t.needsUpdate = true; } } frame(dt); requestAnimationFrame(loop); }
window.__step = (dt, snap) => { step(dt, snap); window.__camfn?.(camera, hero, THREE); for (const l of live) { drawScreen(l.k, l.big, S.t); l.t.needsUpdate = true; } frame(dt); }; window.__S = S; window.__cam = cam;
let frame = () => renderer.render(scene, camera);
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < .8 ? 54 : 40; camera.updateProjectionMatrix(); for (const t of TECH) t.resize?.(w, h); }
addEventListener('resize', resize);

/* ---------- technique switches ----------
   addTechnique({ id, name, note, on(ctx), off(ctx), resize?(w,h) }) puts a switch in the panel.
   on() applies the technique; off() must return the scene to the flat baseline. */
const TECH = [], ctx = { MATS, signMats, live, S, FACE, LEN, LOGO_H, THREE, scene, camera, renderer, light, MAT, world, hero, traffic, setFrame: f => { frame = f || (() => renderer.render(scene, camera)); } };
function addTechnique(t) {
  TECH.push(t); document.getElementById('none').hidden = true; const l = document.createElement('label'); l.className = 'sw'; const i = document.createElement('input'); i.type = 'checkbox'; i.id = 'tech-' + t.id; i.setAttribute('role', 'switch'); const s = document.createElement('span'); s.textContent = t.name; l.append(s, i); document.getElementById('list').append(l);
  const set = v => { t.active = v; (v ? t.on : t.off)(ctx); }; i.addEventListener('change', () => set(i.checked)); if (t.start) { i.checked = true; set(true); }
}
window.addTechnique = addTechnique;
window.__kit = { saloon, curls, mask, THREE, Builder, V3, M4, face, SCREENS, imgs, LOGO, LOGO_H, WH, PU, DP, PC, LV, ctx, scene, camera, world, hero, traffic, S, vistaOf: () => vista };
window.__traffic = () => { const T = { scale: [1.02, 1.17, .95] }, H = { scale: [.97, 1.05, .86] }; // film cast: a fuller road
  for (const q of traffic) scene.remove(q.o); traffic.length = 0; const add = (o, x, d, v, on) => { if (on) o.rotation.y = Math.PI; o.position.x = x; scene.add(o); traffic.push(on ? { o, d, v, on } : { o, d, v: 0, base: d, ph: d }); };
  [['#b9bdc3'], [BR0.main, H], ['#1c2f4a', T], ['#eceae4'], ['#7d1d20', H], ['#17181c', T], ['bus'], ['#3d6a5c', H], [BR0.main], ['#8b9099'], ['#c8a24a', H], ['#23262c', T], ['#dfe1e4'], ['#7d1d20'], ['#1c2f4a', H], ['#eceae4', T]].forEach(([c, o], i) => add(c === 'bus' ? bus() : saloon(c, 0, o), 1.78, 14 + i * 13.4 + (i > 6 ? 5 : 0), 9.4, true));
  [['#dfe1e4', T, 12.5], ['#17181c', {}, 23], [BR0.main, H, 33], ['#4a5b74', H, 45], ['#8f1f24', {}, 60], ['#e7e5df', T, 78], [BR0.main, H, -9.5], ['#e7e5df', {}, -19.5], ['#23262c', T, -30], ['#8f1f24', H, -41], ['#4a5b74', {}, -53]].forEach(([c, o, d]) => add(saloon(c, 0, { ...o, set: 'same' }), -1.74, d, 0, false)); };
for (const [id, v] of [['aon', true], ['aoff', false]]) document.getElementById(id).onclick = () => document.querySelectorAll('#list input').forEach(i => { if (i.checked !== v) i.click(); });

/* ---------- controls ---------- */
{
  const play = document.getElementById('play'), show = () => { play.textContent = S.play ? 'Pause' : 'Drive'; play.setAttribute('aria-pressed', S.play); }; show(); play.onclick = () => { S.play = !S.play; show(); };
  const vb = [...document.querySelectorAll('[data-view]')], pick = n => { S.view = n;[S.yaw, S.pitch, S.dist] = VIEWS[n]; S.uy = S.up = 0; vb.forEach(b => b.setAttribute('aria-pressed', b.dataset.view === n)); }; vb.forEach(b => b.onclick = () => pick(b.dataset.view)); window.__pick = pick;
  let d = null; canvas.addEventListener('pointerdown', e => { d = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); }); canvas.addEventListener('pointermove', e => { if (!d) return; S.uy -= (e.clientX - d[0]) * .005; S.up += (e.clientY - d[1]) * .004; S.up = clamp(S.up, .03 - S.pitch, 1.2 - S.pitch); d = [e.clientX, e.clientY]; }); for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => d = null);
  canvas.addEventListener('wheel', e => { e.preventDefault(); S.dist = clamp(S.dist * (1 + e.deltaY * .001), 3.6, 22); }, { passive: false });
  addEventListener('keydown', e => { if (e.target.closest?.('button,input')) return; if (e.code === 'Space') { e.preventDefault(); play.click(); } const n = ['chase', 'low', 'side', 'front', 'high'][+e.key - 1]; if (n) pick(n); });
  const p = document.getElementById('panel'), t = document.getElementById('toggle'); t.onclick = () => { const o = p.classList.toggle('open'); t.setAttribute('aria-expanded', o); };
}
window.__at = (s, v, tt = 8) => { S.play = false; S.s = s; S.t = tt; if (v) window.__pick(v); step(0, true); step(0, true); for (const l of live) { drawScreen(l.k, l.big, tt); l.t.needsUpdate = true; } frame(0); return [renderer.info.render.calls, renderer.info.render.triangles]; };
window.__ready = init().then(() => import('./tech.js')).then(m => { m.default(ctx, addTechnique); resize(); }).catch(e => { document.getElementById('msg').textContent = 'This scene needs WebGL, which this browser could not start.'; console.error(e); });
