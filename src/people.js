import * as T from 'three';
import { Kit } from './kit.js';

const part = (fn, parent, x = 0, y = 0, z = 0) => { const k = new Kit(); fn(k); const m = k.mesh(); m.position.set(x, y, z); parent.add(m); return m; };
export const person = ({ skin = '#c98a5e', hair = '#231a1c', top = '#e5583a', sleeve = '#fff3da', legs = '#2f4a6b', shoes = '#fff3da', suit, spiky } = {}) => {
  const root = new T.Group(), body = new T.Group(); root.add(body); root.scale.setScalar(1.32);
  const leg = s => part(k => { k.box(0.2, 0.5, 0.22, legs, 0, -0.5, 0, { r: 0.05 }); k.box(0.23, 0.15, 0.36, shoes, 0, -0.62, 0.05, { r: 0.06 }); }, body, s * 0.15, 0.62, 0), L = leg(-1), R = leg(1);
  const wear = jacket => { const g = new T.Group(); body.add(g);
    part(k => jacket ? (k.box(0.6, 0.64, 0.38, '#34435f', 0, 0, 0, { r: 0.1 }), k.box(0.2, 0.42, 0.04, '#fff3da', 0, 0.19, 0.18), k.box(0.08, 0.36, 0.03, '#e5583a', 0, 0.2, 0.205)) : (k.box(0.62, 0.64, 0.42, top, 0, 0, 0, { r: 0.12 }), k.ring(0.2, 0.085, top, 0, 0.62, -0.04, { rx: Math.PI / 2.3, n: 20 }), k.box(0.36, 0.16, 0.06, top, 0, 0.08, 0.19, { r: 0.02 })), g, 0, 0.6, 0);
    const arm = s => part(k => { k.box(0.17, 0.46, 0.2, jacket ? '#34435f' : sleeve, 0, -0.42, 0, { r: 0.06 }); k.ball(0.095, skin, 0, -0.47, 0, { n: 10 }); }, g, s * 0.38, 1.18, 0); return { g, a: arm(-1), b: arm(1) }; };
  const casual = wear(false), work = suit ? wear(true) : null, head = new T.Group(); head.position.y = 1.28; body.add(head);
  part(k => {
    k.box(0.6, 0.56, 0.54, skin, 0, 0, 0, { r: 0.17 }); k.ball(0.08, skin, -0.31, 0.24, 0, { n: 10 }); k.ball(0.08, skin, 0.31, 0.24, 0, { n: 10 });
    for (const s of [-1, 1]) { k.ball(0.042, '#231a1c', s * 0.13, 0.27, 0.265, { n: 8, s: [1.1, 1.5, 0.5], lit: 1 }); } k.add(new T.TorusGeometry(0.085, 0.017, 5, 10, Math.PI * 0.8), '#231a1c', 0, 0.175, 0.272, { lit: 1, rz: Math.PI * 1.1 });
    k.box(0.64, 0.24, 0.58, hair, 0, 0.41, -0.03, { r: 0.1 }); k.box(0.62, 0.34, 0.16, hair, 0, 0.2, -0.23, { r: 0.06 });
    if (spiky) for (const [x, y, z, a, b, s] of [[-0.2, 0.64, 0.12, 0.5, 0.5, 1.1], [-0.05, 0.71, 0.17, 0.6, 0.12, 1.3], [0.13, 0.7, 0.14, 0.5, -0.25, 1.2], [0.25, 0.62, 0.03, 0.1, -0.65, 1], [-0.12, 0.72, -0.05, 0, 0.2, 1.2], [0.08, 0.72, -0.08, -0.2, -0.15, 1.2], [-0.26, 0.6, -0.08, -0.1, 0.75, 1]]) k.add(new T.ConeGeometry(0.12, 0.3, 5), hair, x, y, z, { rx: a, rz: b, s });
  }, head);
  let phase = 0, amt = 0;
  return { root, head, dress(f) { if (!work) return; casual.g.visible = !f; work.g.visible = f; },
    tick(dt, speed, time, air) { // posed twelve times a second, like it was drawn that way
      amt += (Math.min(1, speed / 5) - amt) * Math.min(1, dt * 14); phase += dt * (6 + speed * 1.1); const p = Math.floor(phase * 1.4) / 1.4, s = Math.sin(p), w = 0.95 * amt, idle = Math.floor(time * 2) % 2 * 0.03;
      L.rotation.x = air ? -0.7 : s * w; R.rotation.x = air ? 0.5 : -s * w; for (const q of [casual, work]) if (q) { q.a.rotation.set(air ? 0 : -s * w, 0, air ? -2.4 : -0.12 - idle); q.b.rotation.set(air ? 0 : s * w, 0, air ? 2.4 : 0.12 + idle); }
      body.position.y = Math.abs(Math.cos(p)) * 0.1 * amt; body.rotation.x = amt * 0.12; head.position.y = 1.28 - idle * 0.6; head.rotation.z = s * 0.05 * amt; } };
};
export const cat = () => {
  const root = new T.Group(), body = new T.Group(); root.add(body); root.scale.setScalar(1.45); const c = '#3a2f3a';
  part(k => k.box(0.24, 0.24, 0.52, c, 0, 0, 0, { r: 0.08 }), body, 0, 0.2, 0);
  const head = part(k => { k.box(0.32, 0.27, 0.27, c, 0, 0, 0, { r: 0.08 }); for (const s of [-1, 1]) { k.add(new T.ConeGeometry(0.08, 0.16, 4), c, s * 0.1, 0.31, 0); k.ball(0.042, '#f7c948', s * 0.08, 0.15, 0.13, { n: 8, lit: 1 }); } }, body, 0, 0.36, 0.28), tail = part(k => k.box(0.07, 0.42, 0.07, c, 0, 0, 0, { r: 0.03 }), body, 0, 0.36, -0.24);
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b]) => part(k => k.box(0.08, 0.22, 0.08, c, 0, -0.22, 0), body, a * 0.075, 0.24, b * 0.17)); let phase = 0, sit = 0;
  return { root, tick(dt, speed, time) { const a = Math.min(1, speed / 4); phase += dt * (6 + speed * 1.6); sit += ((speed < 0.2 ? 1 : 0) - sit) * Math.min(1, dt * 5); const p = Math.floor(phase * 1.4) / 1.4; legs.forEach((l, i) => { l.rotation.x = Math.sin(p + (i % 3 ? 0 : Math.PI)) * 0.8 * a; }); body.rotation.x = -0.32 * sit; head.rotation.x = 0.3 * sit; tail.rotation.set(-0.5 - sit * 0.6, 0, Math.sin(Math.floor(time * 6) / 2) * 0.4); } };
};
