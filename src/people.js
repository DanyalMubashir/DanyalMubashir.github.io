import * as T from 'three';
import { Kit, matte } from './kit.js';

const part = (fn, parent, x = 0, y = 0, z = 0) => { const k = new Kit({ ground: false }); fn(k); const m = k.mesh(); m.position.set(x, y, z); parent.add(m); return m; };

export const person = ({ skin = '#c98d63', hair = '#17131a', top = '#3b52a4', sleeve = '#dfe2ea', legs = '#34466f', shoes = '#f4f1ea', suit, spiky, hat, apron } = {}) => {
  const root = new T.Group(), body = new T.Group(); root.add(body);
  const leg = s => part(k => { k.box(0.21, 0.5, 0.24, legs, 0, -0.5, 0, { r: 0.08 }); k.box(0.23, 0.15, 0.36, shoes, 0, -0.62, 0.05, { r: 0.07 }); }, body, s * 0.15, 0.62, 0);
  const L = leg(-1), R = leg(1);
  const wear = (jacket) => {
    const g = new T.Group(); body.add(g);
    part(k => {
      if (jacket) { k.box(0.6, 0.64, 0.38, '#1f2538', 0, 0, 0, { r: 0.13 }); k.box(0.2, 0.46, 0.04, '#f6f3ec', 0, 0.17, 0.18, { r: 0.015 }); k.box(0.075, 0.38, 0.03, '#c8392b', 0, 0.2, 0.205, { r: 0.012 }); k.box(0.07, 0.5, 0.05, '#2c3450', -0.13, 0.12, 0.19, { rz: 0.16, r: 0.02 }); k.box(0.07, 0.5, 0.05, '#2c3450', 0.13, 0.12, 0.19, { rz: -0.16, r: 0.02 }); }
      else { k.box(0.6, 0.64, 0.4, top, 0, 0, 0, { r: 0.14 }); if (!apron) { k.ring(0.2, 0.085, sleeve, 0, 0.62, -0.04, { rx: Math.PI / 2.3 }); k.box(0.34, 0.17, 0.06, new T.Color(top).multiplyScalar(0.8), 0, 0.08, 0.19, { r: 0.03 }); k.box(0.025, 0.2, 0.02, '#eee', -0.07, 0.38, 0.21, { r: 0 }); k.box(0.025, 0.2, 0.02, '#eee', 0.07, 0.38, 0.21, { r: 0 }); } else k.box(0.46, 0.5, 0.05, apron, 0, 0, 0.2, { r: 0.02 }); }
    }, g, 0, 0.6, 0);
    const arm = s => part(k => { k.box(0.17, 0.46, 0.2, jacket ? '#1f2538' : sleeve, 0, -0.42, 0, { r: 0.075 }); k.ball(0.095, skin, 0, -0.47, 0, { n: 10 }); }, g, s * 0.37, 1.18, 0);
    return { g, a: arm(-1), b: arm(1) };
  };
  const casual = wear(false), work = suit ? wear(true) : null;
  const head = new T.Group(); head.position.y = 1.28; body.add(head);
  part(k => {
    k.box(0.58, 0.54, 0.52, skin, 0, 0, 0, { r: 0.2 }); k.ball(0.075, skin, -0.3, 0.24, 0, { n: 10 }); k.ball(0.075, skin, 0.3, 0.24, 0, { n: 10 });
    k.ball(0.042, '#17131a', -0.13, 0.27, 0.255, { n: 8, s: [1, 1.35, 0.6] }); k.ball(0.042, '#17131a', 0.13, 0.27, 0.255, { n: 8, s: [1, 1.35, 0.6] });
    k.box(0.12, 0.028, 0.03, hair, -0.13, 0.375, 0.255, { r: 0, rz: 0.08 }); k.box(0.12, 0.028, 0.03, hair, 0.13, 0.375, 0.255, { r: 0, rz: -0.08 });
    k.ball(0.04, new T.Color(skin).multiplyScalar(0.86), 0, 0.19, 0.27, { n: 8 });
    k.box(0.62, 0.24, 0.56, hair, 0, 0.4, -0.03, { r: 0.12 }); k.box(0.6, 0.34, 0.16, hair, 0, 0.2, -0.22, { r: 0.07 });
    if (spiky) for (const [x, y, z, a, b, s] of [[-0.2, 0.62, 0.12, 0.5, 0.5, 1], [-0.05, 0.68, 0.17, 0.6, 0.12, 1.15], [0.13, 0.68, 0.14, 0.5, -0.25, 1.1], [0.24, 0.6, 0.03, 0.1, -0.65, 0.9], [-0.12, 0.7, -0.05, 0, 0.2, 1.1], [0.08, 0.7, -0.08, -0.2, -0.15, 1.1], [-0.25, 0.58, -0.08, -0.1, 0.75, 0.9], [0, 0.62, -0.22, -0.6, 0, 1]]) k.add(new T.ConeGeometry(0.12, 0.3, 6), hair, x, y, z, { rx: a, rz: b, s });
    if (hat) { k.cyl(0.33, 0.33, 0.1, hat, 0, 0.5, 0); k.ball(0.3, hat, 0, 0.6, 0, { s: [1, 0.7, 1] }); }
  }, head);
  let phase = 0, amt = 0;
  return {
    root, head,
    dress(formal) { if (!work) return; casual.g.visible = !formal; work.g.visible = formal; },
    tick(dt, speed, time) {
      amt += (Math.min(1, speed / 5) - amt) * Math.min(1, dt * 12); phase += dt * (5 + speed * 1.15);
      const s = Math.sin(phase), swing = (speed > 7 ? 1.05 : 0.8) * amt, idle = Math.sin(time * 2 + root.id) * 0.02;
      L.rotation.x = s * swing; R.rotation.x = -s * swing;
      for (const w of [casual, work]) if (w) { w.a.rotation.x = -s * swing; w.b.rotation.x = s * swing; w.a.rotation.z = -0.1 - idle; w.b.rotation.z = 0.1 + idle; }
      body.position.y = Math.abs(Math.cos(phase)) * 0.09 * amt; body.rotation.x = amt * (speed > 7 ? 0.17 : 0.07); body.scale.y = 1 + idle * 0.5; head.rotation.z = s * 0.03 * amt;
    },
  };
};

export const cat = () => {
  const root = new T.Group(), body = new T.Group(); root.add(body); const c = '#1d1a24';
  part(k => k.box(0.24, 0.24, 0.52, c, 0, 0, 0, { r: 0.1 }), body, 0, 0.2, 0);
  const head = part(k => { k.box(0.3, 0.26, 0.26, c, 0, 0, 0, { r: 0.1 }); for (const s of [-1, 1]) { k.add(new T.ConeGeometry(0.07, 0.14, 4), c, s * 0.095, 0.3, 0); k.ball(0.033, '#ffd75e', s * 0.075, 0.15, 0.125, { n: 8, glow: '#ffd75e', power: 1.4 }); } }, body, 0, 0.36, 0.28);
  const tail = part(k => k.box(0.065, 0.42, 0.065, c, 0, 0, 0, { r: 0.03 }), body, 0, 0.36, -0.24);
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b]) => part(k => k.box(0.075, 0.22, 0.08, c, 0, -0.22, 0, { r: 0.03 }), body, a * 0.075, 0.24, b * 0.17));
  let phase = 0, sit = 0;
  return { root, tick(dt, speed, time) {
    const a = Math.min(1, speed / 4); phase += dt * (6 + speed * 1.6); sit += ((speed < 0.2 ? 1 : 0) - sit) * Math.min(1, dt * 4);
    legs.forEach((l, i) => { l.rotation.x = Math.sin(phase + (i % 3 ? 0 : Math.PI)) * 0.8 * a; });
    body.rotation.x = -0.32 * sit; body.position.y = Math.abs(Math.sin(phase)) * 0.04 * a; head.rotation.x = 0.3 * sit; tail.rotation.set(-0.5 + sit * -0.6, 0, Math.sin(time * 3) * 0.35);
  } };
};
