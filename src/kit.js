// Small modelling kit: everything in the world is built from these primitives, with colour baked into
// the vertices, then merged so a whole building costs one draw call.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const shared = { night: { value: 0 } };

export const matte = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.84 });
matte.onBeforeCompile = s => {
  s.uniforms.uNight = shared.night;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aGlow; varying vec3 vGlow;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = aGlow;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight; varying vec3 vGlow;')
    .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vGlow * uNight;');
};

let seed = 7;
export const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
const smooth = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), S = new T.Vector3(), C = new T.Color(), G = new T.Color();

export class Kit {
  constructor({ ground = true } = {}) { this.parts = []; this.stack = [new T.Matrix4()]; this.ground = ground; }
  at(x, y, z, ry, fn) { const m = new T.Matrix4().makeRotationY(ry); m.setPosition(x, y, z); this.stack.push(this.stack.at(-1).clone().multiply(m)); fn(this); this.stack.pop(); return this; }
  add(geo, color, x = 0, y = 0, z = 0, o = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    E.set(o.rx || 0, o.ry || 0, o.rz || 0); const s = o.s || 1;
    M.compose(P.set(x, y, z), Q.setFromEuler(E), Array.isArray(s) ? S.set(...s) : S.setScalar(s)).premultiply(this.stack.at(-1));
    g.applyMatrix4(M);
    if (o.facet) g.computeVertexNormals();
    const pos = g.attributes.position, n = pos.count, col = new Float32Array(n * 3), glow = new Float32Array(n * 3);
    C.set(color); if (o.jitter) C.offsetHSL(rnd(-0.012, 0.012), rnd(-0.05, 0.05), rnd(-o.jitter, o.jitter));
    if (o.glow) G.set(o.glow).multiplyScalar(o.power || 1.6); else G.setRGB(0, 0, 0);
    for (let i = 0; i < n; i++) {
      const k = this.ground && !o.flat ? 0.68 + 0.32 * smooth(pos.getY(i) / 1.5) : 1; // darker where things meet the ground
      col.set([C.r * k, C.g * k, C.b * k], i * 3); glow.set([G.r, G.g, G.b], i * 3);
    }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('aGlow', new T.BufferAttribute(glow, 3));
    this.parts.push(g); return this;
  }
  // y is always the bottom of the shape
  box(w, h, d, c, x, y, z, o = {}) { const r = o.r ?? Math.min(0.09, w / 4, h / 4, d / 4); return this.add(r < 0.02 ? new T.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 1, r), c, x, y + h / 2, z, o); }
  cyl(a, b, h, c, x, y, z, o = {}) { return this.add(new T.CylinderGeometry(a, b, h, o.n || 18), c, x, y + h / 2, z, o); }
  ball(r, c, x, y, z, o = {}) { return this.add(new T.SphereGeometry(r, o.n || 18, (o.n || 18) * 0.7 | 0), c, x, y, z, o); }
  blob(r, c, x, y, z, o = {}) { return this.add(new T.IcosahedronGeometry(r, 1), c, x, y, z, { facet: true, jitter: 0.03, ...o }); }
  ring(r, t, c, x, y, z, o = {}) { return this.add(new T.TorusGeometry(r, t, 8, o.n || 40), c, x, y, z, o); }
  mesh(shadow = true) { const m = new T.Mesh(mergeGeometries(this.parts), matte); this.parts.forEach(p => p.dispose()); this.parts = []; m.castShadow = m.receiveShadow = shadow; return m; }
}

// Lettering and screens: a canvas drawn once, lit by the world by day and by itself at night.
export const signs = [];
export const sign = (w, h, draw, { glow = 1.1, day = 0, px = 128 } = {}) => {
  const c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px);
  draw(c.getContext('2d'), c.width, c.height);
  const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.7, transparent: true }));
  signs.push({ m, glow, day }); return m;
};
export const lettering = (text, { bg, ink = '#fff', weight = 800, fill = 0.62, radius = 0.18 } = {}) => (g, w, h) => {
  if (bg) { g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, w, h, h * radius); g.fill(); }
  let size = h * fill; g.font = `${weight} ${size}px Gabarito, sans-serif`;
  const tw = g.measureText(text).width; if (tw > w * 0.86) size *= w * 0.86 / tw;
  g.font = `${weight} ${size}px Gabarito, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = ink; g.fillText(text, w / 2, h * 0.53);
};
