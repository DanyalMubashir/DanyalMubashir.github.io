import * as T from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { Kit, matte, rnd, sign, lettering, shared } from './kit.js';
import { person } from './people.js';

export const GAMES = [
  ['reboot-shop', 'Reboot Shop', '#8fd3b6'], ['spin-rivals', 'Spin Rivals', '#ff6b2c'], ['click-and-cast', 'Click and Cast', '#2b3a6b'], ['tiny-merch-shop', 'Tiny Merch Shop', '#ff9fc0'],
  ['noodle-street', 'Noodle Street', '#c8283a'], ['gig-pet', 'Gig Pet', '#83b08f'], ['stormrift', 'Stormrift', '#6a3cf0'], ['progress-singularity', 'Progress Singularity', '#2f7bff'],
];
// stand: where you stop to look at it. cam: how far the camera slides while the panel is open.
export const PLACES = [
  { id: 'work', name: 'Day job', sub: 'consulting, in daylight', x: -40, z: -2.2, y: 5.4, r: 4.4, stand: [-40, -1.6] },
  { id: 'school', name: 'School', sub: 'degrees and one case study', x: -26, z: -2.4, y: 5.3, r: 4.4, stand: [-26, -1.4] },
  { id: 'souch', name: 'Souch', sub: 'the startup years', x: -13, z: -2.2, y: 6.2, r: 3.2, stand: [-13, -1.6] },
  { id: 'chess', name: 'Chess table', sub: 'mate in two, if you see it', x: -4.4, z: -0.6, y: 2.3, r: 2.2, stand: [-4.4, 0.9] },
  { id: 'hello', name: 'Say hi', sub: 'email, LinkedIn, Discord', x: 5.2, z: -2.1, y: 3.7, r: 2.1, stand: [5.2, -0.9] },
  { id: 'arcade', name: 'Xeurik Games', sub: 'eight cabinets, no coins', x: 31, z: -2.6, y: 7.9, r: 0, stand: [31, 0.4] },
  { id: 'garage', name: 'Garage', sub: 'open source and tools', x: 47.5, z: -2.4, y: 5.2, r: 3.6, stand: [47.5, -1.4] },
  ...GAMES.map(([id, name], i) => ({ id, name, game: true, x: 23.3 + i * 2.2, z: -2.6, y: 3.1, r: 1.25, stand: [22.35 + i * 2.2, -1] })),
];

export const build = (scene) => {
  const boxes = [], circles = [], ticks = [], put = (kit, shadow) => { const m = kit.mesh(shadow); scene.add(m); return m; };
  const block = (x0, x1, z0, z1) => boxes.push([x0, x1, z0, z1]), post = (x, z, r) => circles.push([x, z, r]);
  const hang = (m, x, y, z, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(0, ry, rz); scene.add(m); return m; };

  /* ---- ground ---- */
  const g = new Kit({ ground: false });
  g.box(240, 1, 60, '#d9c7a4', 0, -1.03, -26.5, { r: 0 });                       // pavement
  g.box(240, 1, 5.4, '#4b4a5c', 0, -1.12, 7, { r: 0 });                          // road
  g.box(240, 1, 24, '#c9b591', 0, -1.03, 21.7, { r: 0 });
  g.box(240, 0.1, 0.34, '#f3ead6', 0, -0.05, 4.1, { r: 0.03 });                  // kerbs
  g.box(240, 0.1, 0.34, '#f3ead6', 0, -0.05, 9.9, { r: 0.03 });
  for (let x = -100; x < 100; x += 3.4) if (Math.abs(x - 1.5) > 4) g.box(1.7, 0.02, 0.13, '#f2e6c9', x, -0.115, 7, { r: 0 });
  for (let i = 0; i < 7; i++) g.box(0.42, 0.02, 4.7, '#f2e6c9', -0.9 + i * 0.8, -0.115, 7, { r: 0 });
  for (let x = -60; x < 62; x += 2.4) g.box(0.03, 0.012, 6.9, '#c2ac84', x, -0.025, 0.5, { r: 0 });
  g.box(122, 0.012, 0.03, '#c2ac84', 0, -0.025, 0.6, { r: 0 });
  g.cyl(12.6, 12.6, 0.06, '#86b05c', 3, -0.04, -7.5, { n: 48, s: [1.08, 1, 0.92] });     // park lawn
  g.box(9, 0.04, 2.2, '#86b05c', -26, -0.03, -3.2, { r: 0.02 });
  for (let i = 0; i < 26; i++) g.box(0.9, 0.012, 0.9, i % 2 ? '#2b2450' : '#efe4ff', 21.8 + (i % 13) * 1.55, -0.02, -0.15 - (i / 13 | 0) * 0.9 + (i % 2 ? 0 : 0), { r: 0 });
  put(g).castShadow = false;

  /* ---- skyline, only silhouettes in the haze ---- */
  const far = new Kit({ ground: false });
  for (let i = 0; i < 46; i++) {
    const x = -112 + i * 5 + rnd(-1.5, 1.5); if (x > -11 && x < 19) continue;
    const h = rnd(6, 17), w = rnd(3.5, 6); far.box(w, h, 4, '#a98fae', x, 0, -37 - rnd(9), { r: 0 });
    for (let k = 0; k < 7; k++) far.box(0.34, 0.5, 0.1, '#a98fae', x + rnd(-w * 0.36, w * 0.36), rnd(1, h - 1.4), -34.9, { r: 0, glow: k % 3 ? '#ffcf7a' : '#ff9d5c', power: 1.5 });
  }
  const dome = (x, z, s) => { far.ball(2.5 * s, '#a98fae', x, 5.4 * s, z, { s: [1, 1.12, 1] }); far.cyl(2.3 * s, 2.5 * s, 5.4 * s, '#a98fae', x, 0, z); far.add(new T.ConeGeometry(0.2 * s, 1.5 * s, 8), '#a98fae', x, 8.8 * s, z); };
  dome(-4.2, -41, 0.85); dome(1.5, -42, 1.12); dome(7.2, -41, 0.85);
  for (const x of [-9.4, 12.4]) { far.cyl(0.66, 0.95, 12.5, '#a98fae', x, 0, -40); far.cyl(1.05, 1.05, 0.4, '#a98fae', x, 9.4, -40); far.cyl(1, 1, 0.4, '#a98fae', x, 12.4, -40); far.ball(0.9, '#a98fae', x, 13.3, -40, { s: [1, 1.15, 1] }); }
  far.box(24, 3.6, 3, '#a98fae', 1.5, 0, -42, { r: 0 });
  put(far, false);

  /* ---- clouds ---- */
  const sky = new Kit({ ground: false });
  for (const [x, y, s] of [[-62, 17, 1.5], [-45, 21, 1], [-33, 15.5, 1.2], [-16, 19, 0.9], [12, 20, 1.1], [-80, 20, 1.4]]) for (let i = 0; i < 5; i++) sky.ball(rnd(1.4, 2.4) * s, '#fff8ee', x + (i - 2) * 2 * s, y + rnd(-0.3, 0.7), -58 + rnd(2), { n: 12, s: [1.25, 0.72, 1] });
  const clouds = put(sky, false); ticks.push((dt, t) => { clouds.position.x = Math.sin(t * 0.02) * 9; });

  /* ---- trees and street furniture ---- */
  const tree = (k, x, z, s = 1, c = '#5f9650') => { k.cyl(0.13 * s, 0.2 * s, 1.7 * s, '#7a5137', x, 0, z); k.blob(1.15 * s, c, x, 2.5 * s, z, { flat: true }); k.blob(0.85 * s, c, x + 0.75 * s, 2.15 * s, z + 0.2, { flat: true }); k.blob(0.8 * s, c, x - 0.7 * s, 2.2 * s, z + 0.1, { flat: true }); k.blob(0.75 * s, c, x + 0.1, 3.35 * s, z - 0.1, { flat: true }); };
  const nature = new Kit();
  for (const [x, z, s, c] of [[-8.7, -6, 1.35, '#79a552'], [-10.2, -9.5, 1.6], [-5.8, -12.5, 1.3, '#d9853b'], [10.4, -10.5, 1.4, '#d9853b'], [13.8, -7.5, 1.5], [16.6, -10, 1.7, '#4d7f58'], [-19.2, -5.5, 1.2], [-33.4, -4.6, 1.1, '#79a552'], [-34, -9, 1.5], [18.2, -5.2, 1.05, '#4d7f58'], [42.3, -11.4, 1.35, '#4d7f58'], [53.6, -4.6, 1.3, '#4d7f58'], [-48.6, -4.8, 1.2]]) tree(nature, x, z, s, c);
  for (let i = 0; i < 26; i++) { const a = rnd(6.28), r = rnd(5, 11); nature.blob(rnd(0.16, 0.3), i % 3 ? '#6d9c4c' : '#e8a1a1', 3 + Math.cos(a) * r, 0.1, -7.5 + Math.sin(a) * r * 0.6 - 0.5, { flat: true }); }
  for (const x of [-46, -33, -19.6, -8.4, 9.6, 20.4, 42, 54]) { // lamps
    nature.cyl(0.07, 0.1, 4.2, '#2c2a3a', x, 0, 3.4); nature.box(1.0, 0.08, 0.1, '#2c2a3a', x, 4.15, 3.4); nature.box(0.62, 0.13, 0.26, '#fff0cf', x + 0.45, 4.02, 3.4, { glow: '#ffcf7d', power: 3.2 }); post(x, 3.4, 0.25);
  }
  for (const x of [-8.4, 9.6, 20.4]) nature.cyl(0.035, 0.045, 1.35, '#2c2a3a', x, 4.15, 3.4);
  for (const x of [-37, -22, 13.8]) { nature.box(1.9, 0.12, 0.55, '#a9683f', x, 0.5, 2.7); nature.box(1.9, 0.5, 0.1, '#a9683f', x, 0.72, 2.98, { rx: 0.12 }); nature.box(0.1, 0.5, 0.5, '#2c2a3a', x - 0.75, 0, 2.7); nature.box(0.1, 0.5, 0.5, '#2c2a3a', x + 0.75, 0, 2.7); block(x - 1, x + 1, 2.4, 3.1); }
  put(nature);

  /* ---- 9 to 5 ---- */
  const o = new Kit(); const ox = -40;
  o.box(11, 4, 7, '#e9dfc9', ox, 0, -7.6, { r: 0.12 }); o.box(8.6, 13, 5.6, '#f3ecdd', ox - 0.6, 4, -8, { r: 0.12 }); o.box(4.4, 8, 5, '#d8694a', ox + 4.6, 4, -8.2, { r: 0.12 });
  for (let f = 0; f < 8; f++) for (let c = 0; c < 6; c++) o.box(1.05, 1.08, 0.1, '#5aa5c4', ox - 4.1 + c * 1.4, 4.7 + f * 1.5, -5.18, { r: 0.02, glow: rnd() < 0.42 ? '#ffd28a' : '#1a2b52', power: rnd(0.7, 1.7) });
  for (let f = 0; f < 5; f++) for (let c = 0; c < 2; c++) o.box(1.25, 0.95, 0.1, '#5aa5c4', ox + 3.8 + c * 1.6, 4.7 + f * 1.45, -5.68, { r: 0.02, glow: rnd() < 0.5 ? '#ffd28a' : '#1a2b52', power: 1.3 });
  for (const s of [-1, 1]) o.box(3.1, 2.5, 0.12, '#5aa5c4', ox + s * 3.4, 0.55, -4.12, { r: 0.03, glow: '#ffd9a0', power: 0.7 });
  o.cyl(1.35, 1.35, 2.9, '#83c2d6', ox, 0.05, -4.25, { glow: '#ffd9a0', power: 0.8 }); for (const a of [0.3, 1.35, 2.4]) o.box(2.68, 2.9, 0.07, '#f7f2e6', ox, 0.06, -4.25, { ry: a, r: 0 });
  o.cyl(1.75, 1.75, 0.24, '#d8694a', ox, 2.95, -4.25); o.box(4.4, 0.06, 2, '#d8694a', ox, 0, -2.9, { r: 0.02 });
  for (const s of [-1, 1]) { o.box(1.2, 0.6, 0.8, '#c8b792', ox + s * 2.9, 0, -3.1); o.blob(0.52, '#5f9650', ox + s * 2.9, 0.95, -3.1, { flat: true }); post(ox + s * 2.9, -3.1, 0.75); }
  o.box(2.2, 1.2, 2, '#c9beab', ox - 2, 17, -8); o.cyl(0.05, 0.05, 3, '#8d8794', ox + 1, 17, -8);
  put(o); hang(sign(5.4, 0.86, lettering('NINE TO FIVE', { ink: '#2c2a3a' }), { glow: 0.5 }), ox, 3.55, -4.02);

  /* ---- school ---- */
  const u = new Kit(); const ux = -26;
  u.box(12.4, 5, 6, '#b9583f', ux, 0, -7.6); u.box(12.8, 0.4, 6.4, '#f0e3c8', ux, 5, -7.6);
  for (let i = 0; i < 3; i++) u.box(6.4 - i * 0.5, 0.2, 2.6 - i * 0.6, '#efe2c6', ux, i * 0.2, -4 - i * 0.22, { r: 0.03 });
  for (const x of [-2.2, -0.75, 0.75, 2.2]) { u.cyl(0.21, 0.25, 3.3, '#fbf3e2', ux + x, 0.6, -3.9); u.box(0.62, 0.17, 0.62, '#fbf3e2', ux + x, 3.85, -3.9); }
  u.box(5.8, 0.5, 1.6, '#fbf3e2', ux, 4, -4.1); u.add(new T.CylinderGeometry(3.4, 3.4, 1.5, 3, 1), '#fbf3e2', ux, 5.0, -4.1, { rx: Math.PI / 2, ry: 0, rz: 0, s: [1, 1, 0.42] });
  for (const x of [-5, -3.6, 3.6, 5]) for (const y of [1, 3.05]) u.box(0.85, 1.35, 0.1, '#6fb0c2', ux + x, y, -4.55, { r: 0.03, glow: rnd() < 0.6 ? '#ffd28a' : '#22305e', power: 1.2 });
  u.box(1.4, 2.4, 0.1, '#5b2d22', ux, 0.6, -4.55);
  u.box(2.6, 11, 2.6, '#b9583f', ux - 4.4, 0, -8.8); u.add(new T.ConeGeometry(2.15, 2.4, 4), '#3f6f73', ux - 4.4, 12.2, -8.8, { ry: Math.PI / 4 }); u.cyl(0.92, 0.92, 0.12, '#fff8e6', ux - 4.4, 9.35, -7.5, { rx: Math.PI / 2, n: 28, glow: '#ffe7b0', power: 1.1 });
  u.box(0.08, 0.6, 0.05, '#2c2a3a', ux - 4.4, 9.4, -7.38, { r: 0 }); u.box(0.42, 0.08, 0.05, '#2c2a3a', ux - 4.2, 9.36, -7.38, { r: 0 });
  let by = 0; for (const [w, h, c, r] of [[1.7, 0.32, '#27335c', 0.1], [1.5, 0.28, '#d8694a', -0.2], [1.55, 0.36, '#e8b04a', 0.25], [1.2, 0.26, '#3f8f86', -0.05]]) { u.box(w, h, 1.1, c, ux + 4.7, by, -2.7, { ry: r }); u.box(w - 0.1, h - 0.12, 1.12, '#fbf3e2', ux + 4.74, by + 0.06, -2.68, { ry: r, r: 0.02 }); by += h; } post(ux + 4.7, -2.7, 1);
  put(u); hang(sign(4.2, 0.52, lettering('SCHOOL', { ink: '#5b2d22', fill: 0.8 }), { glow: 0.5 }), ux, 4.27, -3.28);

  /* ---- Souch ---- */
  const s = new Kit(); const sx = -13;
  s.box(7.4, 4.4, 5.6, '#2f8f8b', sx, 0, -7.4, { r: 0.16 }); s.box(7.8, 0.3, 6, '#f6d36b', sx, 4.4, -7.4);
  s.box(3.7, 2.3, 0.14, '#bfe6e2', sx + 1.3, 0.9, -4.58, { r: 0.05, glow: '#8ff0df', power: 0.9 }); s.box(1.25, 2.6, 0.16, '#f6a83c', sx - 2.3, 0.02, -4.58); s.ball(0.07, '#fff', sx - 1.85, 1.3, -4.45);
  for (let i = 0; i < 8; i++) s.box(0.93, 0.1, 1.3, i % 2 ? '#fff6e3' : '#f0634a', sx - 3.25 + i * 0.93, 3.35, -4.2, { rx: 0.36, r: 0.02 });
  s.box(0.5, 0.34, 0.42, '#efeae0', sx + 0.4, 1.1, -4.3, { r: 0.1 }); s.box(0.44, 0.2, 0.1, '#1d1b2b', sx + 0.4, 1.17, -4.08, { r: 0.04 }); s.box(1.1, 0.12, 0.5, '#c98a55', sx + 0.4, 0.96, -4.3);
  s.ball(0.3, '#7ab8e0', sx + 2.3, 1.55, -4.25); s.cyl(0.05, 0.16, 0.3, '#c98a55', sx + 2.3, 1.02, -4.25); s.cyl(0.13, 0.36, 1.2, '#e7dcc6', sx, 4.7, -7);
  put(s); hang(sign(2.9, 0.86, lettering('Souch', { bg: '#f6d36b', ink: '#1f5b58', fill: 0.78 }), { glow: 0.55 }), sx - 1.9, 3.93, -3.7);
  const orrery = new T.Group(); orrery.position.set(sx, 6.6, -7); scene.add(orrery);
  { const k = new Kit({ ground: false }); k.ball(0.62, '#ffc545', 0, 0, 0, { glow: '#ffae36', power: 1.7 }); for (const r of [1.3, 2.05, 2.85]) k.ring(r, 0.022, '#fff3d6', 0, 0, 0, { rx: Math.PI / 2, n: 64 }); orrery.add(k.mesh()); orrery.rotation.set(0.3, 0, 0.1);
    [[1.3, 0.2, '#e2724c', 1.1], [2.05, 0.32, '#5aa5d6', 0.7], [2.85, 0.42, '#e7bf8a', 0.42]].forEach(([r, q, c, v], i) => { const p = new Kit({ ground: false }); p.ball(q, c, 0, 0, 0); if (i === 2) p.ring(q * 1.55, 0.05, '#f7e7c6', 0, 0, 0, { rx: 1.2 }); const m = p.mesh(); orrery.add(m); ticks.push((dt, t) => m.position.set(Math.cos(t * v + i * 2) * r, 0, Math.sin(t * v + i * 2) * r)); }); }

  /* ---- the park, where the sun sits ---- */
  const p = new Kit();
  p.box(1.5, 0.12, 1.5, '#efe2c6', -4.4, 0.92, -0.6); p.cyl(0.16, 0.3, 0.95, '#d6c5a1', -4.4, 0, -0.6);
  for (let i = 0; i < 64; i++) p.box(0.165, 0.02, 0.165, (i + (i >> 3)) % 2 ? '#4c3a35' : '#f7efd9', -4.98 + (i % 8) * 0.165, 1.03, -1.18 + (i >> 3) * 0.165, { r: 0, flat: true });
  for (const [c, r, white] of [[6, 0, 1], [4, 5, 1], [7, 2, 1], [7, 7, 0], [3, 7, 0], [6, 6, 0], [7, 6, 0]]) { const X = -4.98 + c * 0.165, Z = -0.025 - r * 0.165, q = white ? '#fffaf0' : '#25202e'; p.cyl(0.035, 0.062, 0.17, q, X, 1.05, Z, { n: 10 }); p.ball(0.045, q, X, 1.25, Z, { n: 8 }); }
  for (const x of [-5.9, -2.9]) { p.cyl(0.4, 0.34, 0.5, '#d8694a', x, 0, -0.6); post(x, -0.6, 0.45); } post(-4.4, -0.6, 0.95);
  p.box(0.16, 3.1, 0.16, '#7a5137', 0.8, 0, -2.7); post(0.8, -2.7, 0.3); // signpost
  p.box(0.9, 2.5, 0.9, '#c8392b', 5.2, 0, -2.9, { r: 0.08 }); p.box(1.06, 0.3, 1.06, '#c8392b', 5.2, 2.5, -2.9); p.box(0.62, 1.55, 0.05, '#ffe9bf', 5.2, 0.72, -2.44, { r: 0.02, glow: '#ffd28a', power: 1.4 }); for (const y of [1.05, 1.45, 1.85]) p.box(0.64, 0.05, 0.05, '#c8392b', 5.2, y, -2.41, { r: 0 }); p.box(0.05, 1.55, 0.05, '#c8392b', 5.2, 0.72, -2.41, { r: 0 }); block(4.65, 5.75, -3.5, -2.3); // phone box
  for (const z of [-2.7, 0.3]) { p.cyl(0.07, 0.07, 2.1, '#fbf7ee', 16.2, 0, z); post(16.2, z, 0.16); } p.box(0.13, 0.13, 3.1, '#fbf7ee', 16.2, 2.05, -1.2); // goal
  for (let i = 0; i < 9; i++) p.box(0.02, 2.05, 0.02, '#fbf7ee', 17.1, 0, -2.6 + i * 0.35, { r: 0 }); for (let i = 0; i < 6; i++) p.box(0.02, 0.02, 2.9, '#fbf7ee', 17.1, 0.3 + i * 0.35, -1.2, { r: 0 }); for (const z of [-2.7, 0.3]) for (let i = 0; i < 6; i++) p.box(0.9, 0.02, 0.02, '#fbf7ee', 16.65, 0.3 + i * 0.35, z, { r: 0 });
  put(p);
  const arrow = (text, dir, c, ink) => sign(2.5, 0.56, (q, w, h) => { q.fillStyle = c; q.beginPath(); const a = h * 0.5; dir > 0 ? (q.moveTo(0, 0), q.lineTo(w - a, 0), q.lineTo(w, h / 2), q.lineTo(w - a, h), q.lineTo(0, h)) : (q.moveTo(w, 0), q.lineTo(a, 0), q.lineTo(0, h / 2), q.lineTo(a, h), q.lineTo(w, h)); q.fill(); lettering(text, { ink, fill: 0.66 })(q, w, h); }, { glow: 0.8 });
  hang(arrow('Day job', -1, '#fff6e3', '#2c2a3a'), 0.25, 2.72, -2.58, 0, 0.04); hang(arrow('After dark', 1, '#2b2450', '#ffd75e'), 1.45, 2.1, -2.57, 0, -0.04);

  const ballMesh = (() => { const k = new Kit({ ground: false }); k.ball(0.3, '#fffdf6', 0, 0, 0, { n: 20 }); const ico = new T.IcosahedronGeometry(0.272, 0).attributes.position; for (let i = 0; i < ico.count; i++) if (i % 5 === 0) k.ball(0.095, '#25202e', ico.getX(i), ico.getY(i), ico.getZ(i), { n: 8 }); return k.mesh(); })(); scene.add(ballMesh);

  /* ---- noodle cart ---- */
  const n = new Kit(); const nx = 19.6;
  n.at(nx + 0.2, 0, -5.4, 0, k => {
    k.box(3.2, 1.05, 1.3, '#a9552f', 0, 0.25, 0); k.box(3.5, 0.12, 1.55, '#e2a765', 0, 1.3, 0); for (const x of [-1.45, 1.45]) k.box(0.1, 1.7, 0.1, '#5b2d22', x, 1.4, -0.4);
    for (let i = 0; i < 7; i++) k.box(0.53, 0.1, 1.9, i % 2 ? '#fff0d2' : '#c8283a', -1.59 + i * 0.53, 3, 0, { rx: 0.16, r: 0.02 }); k.cyl(0.32, 0.27, 0.36, '#9aa0b0', -0.8, 1.42, 0); k.cyl(0.24, 0.14, 0.17, '#fff', 0.45, 1.42, 0.3); k.cyl(0.24, 0.14, 0.17, '#e8c23c', 1, 1.42, 0.3);
    for (const x of [-1.5, 0, 1.5]) { k.ball(0.23, '#e8432f', x, 2.55, 0.95, { s: [1, 1.2, 1], glow: '#ff5a2a', power: 2 }); k.cyl(0.1, 0.1, 0.06, '#2c2a3a', x, 2.8, 0.95); }
  }); put(n);
  const cook = person({ skin: '#e2b08a', top: '#fff6e3', sleeve: '#fff6e3', legs: '#3a3550', hat: '#fff6e3', apron: '#c8283a' }); cook.root.position.set(nx + 0.3, 0, -6.6); scene.add(cook.root); ticks.push((dt, t) => cook.tick(dt, 0, t));

  /* ---- Xeurik arcade ---- */
  const a = new Kit(); const ax = 31;
  a.box(19.6, 6.2, 5.6, '#231c44', ax, 0, -7.6, { r: 0.14 }); a.box(20.2, 0.5, 6.1, '#372c66', ax, 6.2, -7.6);
  a.box(17.6, 4, 0.2, '#15102e', ax, 0.3, -4.75, { r: 0 });
  for (const [y, c] of [[4.55, '#ff542e'], [4.8, '#ffb830']]) a.box(18.4, 0.09, 0.09, c, ax, y, -4.68, { r: 0, glow: c, power: 2.3 });
  for (const q of [-1, 1]) { a.box(0.09, 4.5, 0.09, '#ff542e', ax + q * 9.2, 0.1, -4.68, { r: 0, glow: '#ff542e', power: 2.3 }); a.box(0.09, 4.75, 0.09, '#ffb830', ax + q * 9.45, 0.1, -4.68, { r: 0, glow: '#ffb830', power: 2 }); }
  for (let i = 0; i < 24; i++) a.ball(0.1, '#fff2cf', ax - 9.7 + i * 0.843, 6.45, -4.5, { n: 8, glow: i % 2 ? '#ffd27a' : '#ff7a4a', power: 2.6 });
  a.box(6.9, 0.16, 0.3, '#15102e', ax, 6.7, -5); a.box(5.5, 2.15, 0.14, '#1d163c', ax + 0.95, 6.8, -5.14, { r: 0.12 });
  put(a);
  GAMES.forEach(([id, name, color], i) => {
    const x = 23.3 + i * 2.2, k = new Kit(), dark = new T.Color(color).multiplyScalar(0.55);
    k.at(x, 0, -3.05, 0, c => { c.box(1.46, 0.95, 1.2, color, 0, 0, 0, { r: 0.07 }); c.box(1.46, 1.4, 0.75, color, 0, 0.95, -0.22, { r: 0.07 }); c.box(1.46, 0.46, 0.98, color, 0, 2.3, -0.1, { r: 0.07 }); c.box(1.34, 0.1, 0.56, dark, 0, 0.95, 0.36, { rx: 0.22, r: 0.03 }); c.cyl(0.03, 0.03, 0.17, '#eee', -0.38, 1.05, 0.36, { n: 8 }); c.ball(0.075, '#ff3b2f', -0.38, 1.26, 0.38, { n: 10, glow: '#ff3b2f', power: 1.4 }); ['#ffd75e', '#7de0c0', '#ff8fc0'].forEach((q, j) => c.cyl(0.062, 0.062, 0.05, q, 0.1 + j * 0.19, 1.07, 0.38, { n: 12, glow: q, power: 1.4 })); c.box(0.52, 0.46, 0.04, '#17142b', 0, 0.26, 0.6, { r: 0.02 }); for (const q of [-0.1, 0.1]) c.box(0.035, 0.14, 0.02, '#ffb830', q, 0.47, 0.625, { r: 0, glow: '#ffb830', power: 2 }); });
    put(k);
    const screen = new T.Mesh(new T.PlaneGeometry(1.26, 1), new T.MeshBasicMaterial({ color: '#0d0b1c' })); hang(screen, x, 1.75, -2.86);
    hang(sign(1.34, 0.36, lettering(name, { bg: '#17122e', ink: '#fff6e3', fill: 0.66 }), { glow: 0.95, day: 0.15, px: 200 }), x, 2.53, -2.645);
    screens.push([screen, `assets/${id}.jpg`, id === 'gig-pet' || id === 'progress-singularity']);
  });
  block(22.4, 39.6, -5, -2.4);
  // The real Xeurik mark, extruded.
  const paths = new SVGLoader().parse('<svg xmlns="http://www.w3.org/2000/svg"><path d="M12.39 16.21Q10.67 14 13.47 14h16.9q2.8 0 4.52 2.21l24.64 31.58q1.72 2.21 0 4.42L34.89 83.79Q33.17 86 30.37 86h-16.9q-2.8 0-1.08-2.21l24.64-31.58q1.72-2.21 0-4.42Z"/><path d="M65.11 16.21Q66.83 14 69.63 14h16.9q2.8 0 1.08 2.21L66.4 43.4q-1.73 2.21-3.45 0l-7.8-10.01q-1.73-2.2 0-4.41Z"/><path d="M55.15 71.02q-1.73-2.21 0-4.41l7.8-10.01q1.72-2.21 3.45 0l21.21 27.19Q89.33 86 86.53 86h-16.9q-2.8 0-4.52-2.21Z"/></svg>').paths;
  const mark = new Kit({ ground: false }); paths.forEach((q, i) => SVGLoader.createShapes(q).forEach(sh => mark.add(new T.ExtrudeGeometry(sh, { depth: 12, bevelEnabled: true, bevelSize: 1.4, bevelThickness: 1.6, bevelSegments: 2 }).translate(-50, -50, -6), i ? '#f7f4ee' : '#ff542e', 0, 0, 0, { s: [0.026, 0.026, 0.026], rx: Math.PI, glow: i ? '#fff3dc' : '#ff3f17', power: i ? 0.62 : 1.5 })));
  const markMesh = mark.mesh(); hang(markMesh, ax - 3.9, 8.1, -5); ticks.push((dt, t) => { markMesh.rotation.y = Math.sin(t * 0.7) * 0.45; });
  hang(sign(6.6, 1.35, lettering('XEURIK', { ink: '#fff6e3', fill: 0.95, weight: 900 }), { glow: 0.95, px: 150 }), ax + 0.9, 8.28, -4.95); hang(sign(3.3, 0.52, lettering('GAMES', { ink: '#ff8a5c', fill: 0.9 }), { glow: 1.35 }), ax - 0.55, 7.28, -4.94);
  const top = new Kit({ ground: false }); top.cyl(0.02, 0.24, 0.42, '#e8e4da', 0, -0.62, 0, { rx: Math.PI }); top.cyl(1.05, 0.55, 0.3, '#ff6b2c', 0, -0.2, 0); top.ring(1.05, 0.13, '#d9dde6', 0, 0, 0, { rx: Math.PI / 2 }); top.cyl(0.4, 0.6, 0.22, '#0c8a92', 0, 0.1, 0); top.ball(0.24, '#ffd75e', 0, 0.38, 0, { glow: '#ffd75e', power: 1.5 }); for (let i = 0; i < 6; i++) top.box(0.34, 0.12, 0.16, '#fff6e3', Math.cos(i * 1.047) * 0.8, 0.06, Math.sin(i * 1.047) * 0.8, { ry: -i * 1.047, glow: '#7df0e0', power: 1.4 });
  const spin = new T.Group(), topMesh = top.mesh(); spin.add(topMesh); hang(spin, 41.6, 1.04, -1.6); post(41.6, -1.6, 1.15); ticks.push((dt, t) => { topMesh.rotation.y += dt * 9; spin.rotation.set(Math.sin(t * 1.7) * 0.13, 0, Math.cos(t * 1.7) * 0.13); });

  /* ---- garage ---- */
  const d = new Kit(); const dx = 47.5;
  for (const q of [-1, 1]) d.box(0.4, 4.2, 5.4, '#3c5a6d', dx + q * 3.6, 0, -6.8); d.box(7.6, 0.4, 5.8, '#2b4252', dx, 4.2, -6.8); d.box(7.2, 4.2, 0.3, '#51404f', dx, 0, -9.3, { glow: '#4b2a5c', power: 0.35 }); d.box(6.9, 0.5, 0.4, '#d8dbe2', dx, 3.7, -4.3); for (let i = 0; i < 3; i++) d.box(6.8, 0.03, 0.42, '#a9aebb', dx, 3.78 + i * 0.13, -4.28, { r: 0 });
  d.box(4.2, 0.14, 1.4, '#c98a55', dx - 0.5, 1.15, -7.4); for (const q of [-2.4, 1.4]) d.box(0.12, 1.15, 1.2, '#3a3550', dx + q, 0, -7.4); d.box(1.3, 0.05, 0.5, '#25202e', dx - 0.6, 1.3, -6.95, { r: 0.02 }); d.cyl(0.11, 0.09, 0.22, '#ff542e', dx + 0.9, 1.29, -7); d.box(0.14, 0.4, 0.14, '#25202e', dx - 1.4, 1.29, -7.7); d.box(0.14, 0.4, 0.14, '#25202e', dx + 0.3, 1.29, -7.7);
  d.cyl(0.36, 0.36, 0.12, '#c8392b', dx - 0.5, 0.62, -6); d.cyl(0.06, 0.06, 0.6, '#25202e', dx - 0.5, 0, -6); d.box(0.72, 0.85, 0.13, '#c8392b', dx - 0.5, 0.8, -5.66, { r: 0.06 });
  d.box(1.3, 3, 0.5, '#7a5137', dx + 2.6, 0, -8.8); for (let i = 0; i < 18; i++) d.box(0.13, rnd(0.4, 0.6), 0.36, ['#e8b04a', '#3f8f86', '#d8694a', '#f0e3c8', '#6a5fb5'][i % 5], dx + 2.12 + (i % 6) * 0.19, 0.5 + (i / 6 | 0) * 0.85, -8.5, { r: 0.01 });
  d.box(0.6, 0.12, 0.2, '#fff4d6', dx, 3.95, -7, { glow: '#ffdca0', power: 3 }); put(d);
  const code = colors => (q, w, h) => { q.fillStyle = '#10142b'; q.fillRect(0, 0, w, h); for (let i = 0; i < 13; i++) { let x = 12 + (Math.sin(i * 1.3) + 1) * 13; for (let j = 0; j < 4; j++) { const l = 14 + Math.abs(Math.sin(i * 3 + j * 7)) * 38; if (x + l > w - 8) break; q.fillStyle = colors[(i + j) % colors.length]; q.fillRect(x, 11 + i * (h - 16) / 13, l, 4.5); x += l + 8; } } };
  hang(sign(1.6, 1, code(['#7de0c0', '#ffd75e', '#8fd0ff', '#ff8fc0']), { glow: 1.5, day: 0.7 }), dx - 1.4, 2.15, -7.6); hang(sign(1.6, 1, code(['#ff9f6b', '#c9b6ff', '#7de0c0']), { glow: 1.5, day: 0.7 }), dx + 0.3, 2.15, -7.6); hang(sign(3.9, 0.66, lettering('OPEN SOURCE', { bg: '#ffd75e', ink: '#25202e' }), { glow: 0.85 }), dx, 4.95, -4.2, 0, 0.02);
  block(43.6, 51.4, -9.6, -3.4);

  /* ---- people about ---- */
  const folk = (opt, x, z, ry) => { const q = person(opt); q.root.position.set(x, 0, z); q.root.rotation.y = ry; scene.add(q.root); post(x, z, 0.4); ticks.push((dt, t) => q.tick(dt, 0, t)); };
  folk({ skin: '#a9704a', hair: '#201612', suit: true }, -44.2, -1.9, 0.7); folk({ skin: '#d9a679', hair: '#3a2417', top: '#e8b04a', sleeve: '#e8b04a', legs: '#5a4a3f' }, -30.6, -0.6, 0.4);
  folk({ skin: '#c98d63', hair: '#17131a', top: '#3f8f86', sleeve: '#3f8f86', legs: '#2c2a3a' }, 19.1, -3.7, Math.PI + 0.2); folk({ skin: '#e7bd98', hair: '#7a3b22', top: '#ff9fc0', sleeve: '#fff0f5', legs: '#4a3b7a' }, 40, 0.8, -2.4);

  /* ---- traffic ---- */
  const wheel = (k, x, z, r = 0.3) => { k.cyl(r, r, 0.16, '#1f1d29', x, r, z, { rx: Math.PI / 2, n: 16 }); k.cyl(r * 0.45, r * 0.45, 0.18, '#d9dde6', x, r, z, { rx: Math.PI / 2, n: 12 }); };
  const rk = new Kit(); rk.box(1.7, 0.75, 1.25, '#1f8a5b', -0.25, 0.3, 0, { r: 0.12 }); rk.box(0.75, 0.6, 0.85, '#1f8a5b', 0.85, 0.3, 0, { r: 0.18 }); rk.box(1.72, 0.12, 1.27, '#f6c945', -0.25, 0.78, 0); rk.box(2, 0.16, 1.34, '#25202e', -0.12, 1.86, 0, { r: 0.07 }); rk.box(0.16, 1, 1.3, '#25202e', -1.02, 0.95, 0); for (const z of [-0.58, 0.58]) { rk.box(0.07, 0.95, 0.07, '#25202e', 0.7, 0.98, z); rk.box(0.07, 0.95, 0.07, '#25202e', -0.1, 0.98, z); } rk.box(0.06, 0.62, 1, '#bfe3ea', 0.86, 1.15, 0, { r: 0.02 }); rk.box(0.8, 0.3, 1.1, '#c8392b', -0.5, 0.95, 0); rk.ball(0.12, '#fff3cf', 1.24, 0.72, 0, { glow: '#ffe7b0', power: 3 }); wheel(rk, 0.95, 0, 0.27); wheel(rk, -0.65, 0.6); wheel(rk, -0.65, -0.6);
  const rick = put(rk); rick.position.set(-30, -0.12, 5.9);
  const tk = new Kit(); tk.box(4.4, 1.9, 1.9, '#d6452f', -0.8, 0.75, 0); tk.box(1.5, 1.75, 1.8, '#f0a92e', 2.2, 0.55, 0, { r: 0.14 }); tk.box(2, 0.7, 1.8, '#2f8f8b', 1.8, 2.5, 0, { r: 0.18 }); tk.box(0.06, 0.65, 1.4, '#bfe3ea', 2.97, 1.35, 0, { r: 0.02 }); tk.box(4.6, 0.12, 2, '#f6d36b', -0.8, 2.65, 0); for (let i = 0; i < 9; i++) tk.ball(0.08, ['#ffd75e', '#ff8fc0', '#7de0c0'][i % 3], -2.8 + i * 0.5, 2.82, 0.95, { n: 8, glow: ['#ffd75e', '#ff5fa8', '#4fe0c0'][i % 3], power: 2.2 }); for (const z of [-0.6, 0.6]) tk.ball(0.13, '#fff3cf', 2.98, 0.95, z, { glow: '#ffe7b0', power: 3 }); for (const x of [-2.2, -1.1, 2.1]) for (const z of [-0.85, 0.85]) wheel(tk, x, z, 0.42);
  const truck = put(tk); truck.position.set(60, -0.12, 8.3); truck.rotation.y = Math.PI;
  const art = sign(4.2, 1.7, (q, w, h) => { q.fillStyle = '#1f6f8f'; q.fillRect(0, 0, w, h); const cs = ['#ffd75e', '#ff5f4a', '#7de0c0', '#ff9fc0', '#fff6e3']; for (let i = 0; i < 9; i++) for (let j = 0; j < 7 - 3; j++) { const x = (i + 0.5) * w / 9, y = (j + 0.5) * h / 4; for (let r = 4; r > 0; r--) { q.fillStyle = cs[(i + j + r) % 5]; q.beginPath(); for (let a = 0; a < 16; a++) { const R = r * 6.3 * (a % 2 ? 0.72 : 1); q.lineTo(x + Math.cos(a * 0.3927) * R, y + Math.sin(a * 0.3927) * R); } q.fill(); } } q.strokeStyle = '#ffd75e'; q.lineWidth = 9; q.strokeRect(5, 5, w - 10, h - 10); }, { glow: 0.45 }); art.position.set(-0.8, 1.7, -0.97); art.rotation.y = Math.PI; truck.add(art);
  const cars = { rick, truck };

  /* ---- string lights over the park ---- */
  const l = new Kit({ ground: false }); for (const [x0, x1] of [[9.6, 20.4], [-8.4, 9.6]]) for (let i = 0; i <= 18; i++) { const q = i / 18, y = 5.42 - Math.sin(q * Math.PI) * 0.8; l.ball(0.07, '#fff1c9', x0 + (x1 - x0) * q, y, 3.4, { n: 7, glow: '#ffc86a', power: 3 }); if (i < 18) l.box((x1 - x0) / 18, 0.018, 0.018, '#2c2a3a', x0 + (x1 - x0) * (q + 1 / 36), 5.45 - Math.sin((q + 1 / 36) * Math.PI) * 0.8, 3.4, { r: 0 }); } put(l, false);

  /* ---- night-time point lights ---- */
  const lamps = [[31, 4.4, 1.4, '#ff7a4a', 46, 15], [25, 2.4, -0.8, '#6f8dff', 26, 9], [37, 2.4, -0.8, '#ff7ac0', 26, 9], [19.8, 2.4, -3.6, '#ff8a3a', 26, 8], [47.5, 3, -5.6, '#ffc98a', 34, 9]].map(([x, y, z, c, power, dist]) => { const q = new T.PointLight(c, 0, dist, 1.6); q.position.set(x, y, z); scene.add(q); return [q, power]; });
  ticks.push(() => lamps.forEach(([q, power]) => { q.intensity = power * Math.max(0, shared.night.value - 0.12); }));

  return { boxes, circles, ticks, ballMesh, cars, steam: [nx - 0.6, 1.9, -5.4] };
};
export const screens = [];
