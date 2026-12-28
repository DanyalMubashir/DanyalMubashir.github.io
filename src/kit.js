// A small modelling kit. Every part remembers its own number, which is how the pen knows where one
// thing stops and the next begins.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { paint, picture } from './ink.js';

const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), S = new T.Vector3(), C = new T.Color();
let part = 0;
export class Kit {
  constructor() { this.parts = []; this.stack = [new T.Matrix4()]; }
  at(x, y, z, ry, fn) { const m = new T.Matrix4().makeRotationY(ry); m.setPosition(x, y, z); this.stack.push(this.stack.at(-1).clone().multiply(m)); fn(this); this.stack.pop(); return this; }
  add(geo, color, x = 0, y = 0, z = 0, o = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); for (const k of Object.keys(g.attributes)) if (!/^(position|normal|uv)$/.test(k)) g.deleteAttribute(k);
    E.set(o.rx || 0, o.ry || 0, o.rz || 0); const s = o.s || 1; M.compose(P.set(x, y, z), Q.setFromEuler(E), Array.isArray(s) ? S.set(...s) : S.setScalar(s)).premultiply(this.stack.at(-1)); g.applyMatrix4(M);
    const n = g.attributes.position.count, col = new Float32Array(n * 3), meta = new Float32Array(n * 2), id = (part++ * 0.618034) % 1; C.set(color);
    for (let i = 0; i < n; i++) { col.set([C.r, C.g, C.b], i * 3); meta.set([id, o.lit ? 1 : 0], i * 2); }
    g.setAttribute('aCol', new T.BufferAttribute(col, 3)); g.setAttribute('aMeta', new T.BufferAttribute(meta, 2)); this.parts.push(g); return this;
  }
  // y is always the bottom of the shape
  box(w, h, d, c, x, y, z, o = {}) { return this.add(o.r ? new RoundedBoxGeometry(w, h, d, 2, o.r) : new T.BoxGeometry(w, h, d), c, x, y + h / 2, z, o); }
  cyl(a, b, h, c, x, y, z, o = {}) { return this.add(new T.CylinderGeometry(a, b, h, o.n || 22), c, x, y + h / 2, z, o); }
  ball(r, c, x, y, z, o = {}) { return this.add(new T.SphereGeometry(r, o.n || 20, (o.n || 20) * 0.7 | 0), c, x, y, z, o); }
  ring(r, t, c, x, y, z, o = {}) { return this.add(new T.TorusGeometry(r, t, 8, o.n || 48), c, x, y, z, o); }
  disc(r, c, x, y, z, o = {}) { return this.add(new T.CylinderGeometry(r, r, 0.05, o.n || 48), c, x, y + 0.025, z, o); }
  mesh() { const m = new T.Mesh(mergeGeometries(this.parts), paint()); this.parts.forEach(p => p.dispose()); m.castShadow = m.receiveShadow = true; return m; }
}

const flat = (w, h, tex, lit) => { const g = new T.PlaneGeometry(w, h), n = 4; g.setAttribute('aCol', new T.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); g.setAttribute('aMeta', new T.BufferAttribute(new Float32Array(n * 2).map((_, i) => i % 2 ? lit : (part * 0.618034) % 1), 2)); part++; const m = new T.Mesh(g, picture(tex)); m.receiveShadow = true; return m; };
const crisp = t => { t.colorSpace = T.NoColorSpace; t.anisotropy = 8; return t; };
export const sign = (w, h, draw, { lit = 1, px = 160 } = {}) => { const c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px); draw(c.getContext('2d'), c.width, c.height); return flat(w, h, crisp(new T.CanvasTexture(c)), lit); };
const loader = new T.TextureLoader();
export const photo = (w, h, src, focus = 0.5) => { const m = flat(w, h, crisp(new T.DataTexture(new Uint8Array([28, 24, 30, 255]), 1, 1)), 1); m.material.uniforms.map.value.needsUpdate = true;
  loader.load(src, t => { const a = t.image.width / t.image.height, b = w / h, uv = m.geometry.attributes.uv, u = Math.min(1, b / a), k = Math.min(1, a / b); for (let i = 0; i < 4; i++) uv.setXY(i, 0.5 + (uv.getX(i) - 0.5) * u, (1 - focus) + (uv.getY(i) - 0.5) * k * (focus === 0.5 ? 1 : 1)); uv.needsUpdate = true; m.material.uniforms.map.value = crisp(t); }); return m; };
export const letters = (text, { bg, ink = '#16110f', fill = 0.66, edge } = {}) => (g, w, h) => {
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } let size = h * fill; const f = () => { g.font = `${size}px Dela, sans-serif`; }; f(); const tw = g.measureText(text).width; if (tw > w * 0.9) { size *= w * 0.9 / tw; f(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; if (edge) { g.strokeStyle = edge; g.lineWidth = size * 0.16; g.lineJoin = 'round'; g.strokeText(text, w / 2, h * 0.52); } g.fillStyle = ink; g.fillText(text, w / 2, h * 0.52);
};
