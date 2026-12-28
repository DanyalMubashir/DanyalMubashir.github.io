// The crew. Fifteen small agents who each have a job, a beat they walk, and something to bring you.
import * as T from 'three';
import { Kit } from './kit.js';

const INK = '#16110f', PAPER = '#fff3da', RED = '#e5583a', GOLD = '#f2b134', BLUE = '#4d8fc4', GREEN = '#6fa556', PINK = '#ef9db0', MINT = '#8fd3b0', WOOD = '#b3703c', TEAL = '#2a8c86';
const pod = new T.LatheGeometry([[0, 0], [0.24, 0.02], [0.38, 0.16], [0.42, 0.36], [0.37, 0.6], [0.24, 0.8], [0.1, 0.93], [0, 0.97]].map(p => new T.Vector2(...p)), 22);
const smile = (k, r, y, z) => k.add(new T.TorusGeometry(r, 0.018, 5, 10, Math.PI * 0.8), INK, 0, y, z, { lit: 1, rz: Math.PI * 1.1 });
const mesh = (fn, parent, x = 0, y = 0, z = 0) => { const k = new Kit(); fn(k); const m = k.mesh(); m.position.set(x, y, z); parent.add(m); return m; };

// A seed with two leaves, two feet and opinions
const seed = ({ c, leaf = GREEN, wear, hold }) => ({
  body: k => { k.add(pod, c); for (const s of [-1, 1]) { k.ball(0.11, c, s * 0.17, 0.05, 0.12, { n: 10 }); k.ball(0.05, INK, s * 0.13, 0.54, 0.365, { n: 8, s: [1, 1.4, 0.5], lit: 1 }); k.ball(0.17, leaf, s * 0.17, 1.17, 0, { n: 12, s: [1.25, 0.36, 0.8], rz: s * 0.5 }); } smile(k, 0.07, 0.45, 0.405); k.cyl(0.03, 0.035, 0.2, leaf, 0, 0.92, 0, { n: 6 }); wear?.(k); },
  arm: (k, s) => { k.add(new T.CapsuleGeometry(0.07, 0.2, 4, 8), c, 0, -0.13, 0); if (s > 0) hold?.(k); },
});
const duck = { body: k => { k.ball(0.4, GOLD, 0, 0.4, 0, { s: [1, 0.85, 1.15] }); k.ball(0.28, GOLD, 0, 0.86, 0.2); k.box(0.24, 0.08, 0.24, '#e0793a', 0, 0.78, 0.5, { r: 0.03 }); k.add(new T.ConeGeometry(0.15, 0.3, 6), GOLD, 0, 0.58, -0.46, { rx: -0.9 }); for (const s of [-1, 1]) { k.ball(0.045, INK, s * 0.12, 0.94, 0.43, { n: 8, lit: 1 }); k.box(0.17, 0.05, 0.26, '#e0793a', s * 0.17, 0, 0.1); } }, arm: k => k.ball(0.2, '#e8a324', 0, -0.12, -0.04, { n: 10, s: [0.4, 0.8, 1.1] }) };

const play = k => { k.cyl(0.3, 0.3, 0.1, RED, 0, 0.02, 0, { rx: Math.PI / 2 }); k.add(new T.CylinderGeometry(0.15, 0.15, 0.06, 3), PAPER, 0, 0.07, 0.06, { rx: Math.PI / 2, ry: 0, rz: -Math.PI / 2 }); };
const PI = Math.PI, at = (x, z, o) => ({ x, z, ...o });
export const CREW = [
  { name: 'Pivot', side: 0, place: 'kpmg', line: 'Pivot made you a table. Then pivoted it.', says: ['Who owns this data?', 'I pivoted it again.', 'It was a date all along.'], look: seed({ c: '#7db8e2', wear: k => { for (const s of [-1, 1]) k.box(0.21, 0.17, 0.04, INK, s * 0.14, 0.46, 0.37); k.box(0.1, 0.03, 0.04, INK, 0, 0.55, 0.4); for (const s of [-1, 1]) k.box(0.15, 0.11, 0.03, PAPER, s * 0.14, 0.49, 0.392, { lit: 1 }); } }), item: k => [[RED, 0.24], [GOLD, 0.4], [TEAL, 0.56]].forEach(([c, h], i) => k.box(0.2, h, 0.2, c, -0.22 + i * 0.22, 0, 0)),
    beat: [at(-6.1, -0.5, { do: 'write', t: 1.6, face: 0.4 }), at(-3.6, -0.9, { carry: 1, do: 'nod', t: 1.6, face: 0.3 })] },
  { name: 'Deck', side: 0, place: 'mckinsey', line: 'Deck made this. There were 40 more slides.', says: ['Slide 41 is the good one.', 'Moving this to the appendix.', 'Is the data ready? Ha.'], look: seed({ c: '#a9b6e8', wear: k => { k.box(0.1, 0.26, 0.04, RED, 0, 0.1, 0.385); k.box(0.14, 0.08, 0.05, RED, 0, 0.33, 0.41); } }), item: k => ['#fff3da', '#a9b6e8', '#fff3da'].forEach((c, i) => k.box(0.62, 0.07, 0.44, c, 0, i * 0.08, 0, { ry: i * 0.12 })),
    beat: [at(-2.5, -2.6, { do: 'look', t: 1.5, face: PI }), at(-1.5, -1.3, { carry: 1, do: 'nod', t: 1.8, face: 0.2 })] },
  { name: 'Row Two', side: 0, place: 'lums', line: 'Row Two saved you a seat.', says: ['Middle seat. Trust me.', 'The front row is a trap.'], look: seed({ c: '#f0a58c', wear: k => { k.box(0.48, 0.44, 0.22, TEAL, 0, 0.26, -0.42, { r: 0.07 }); k.box(0.3, 0.16, 0.08, GOLD, 0, 0.3, -0.54, { r: 0.03 }); } }), item: k => { k.box(0.6, 0.14, 0.44, TEAL, 0, 0, 0); k.box(0.54, 0.12, 0.42, GOLD, 0, 0.14, 0, { ry: 0.2 }); },
    beat: [at(1.5, -2.2, { do: 'look', t: 1.6, face: PI }), at(0.4, -1.6, { do: 'nod', t: 1.5, face: 0.2 }), at(2.2, -1.5, { carry: 1, do: 'nod', t: 1.8, face: 0 })] },
  { name: 'Debit', side: 0, place: 'fast', line: 'Debit brought this. Credit stayed home.', says: ['It balances. Don’t touch it.', 'Off by one rupee.'], look: seed({ c: '#f7dc8a', wear: k => { k.cyl(0.4, 0.4, 0.035, '#3f8a4c', 0, 0.68, 0.12, { rx: 0.12, n: 20 }); k.cyl(0.31, 0.33, 0.09, INK, 0, 0.68, 0); } }), item: k => { k.box(0.6, 0.16, 0.46, '#3f8a4c', 0, 0, 0); k.box(0.56, 0.1, 0.42, PAPER, 0.03, 0.03, 0.03); k.box(0.2, 0.18, 0.47, GOLD, -0.2, 0, 0); },
    beat: [at(4.3, 0.1, { do: 'look', t: 1.6, face: 2.8 }), at(2.9, -0.2, { carry: 1, do: 'nod', t: 1.5, face: 0.2 }), at(5.8, 0.6, { do: 'write', t: 1.5, face: 0 })] },
  { name: 'Comma', side: 0, place: 'mozziki', on: 'mozziki', line: 'Comma cut this down from 2,000 words.', says: ['Ten best typewriters.', 'Page one, obviously.', 'One more keyword.'], look: seed({ c: '#8fd3b0', wear: k => k.box(0.2, 0.3, 0.03, PAPER, 0.3, 0.72, 0.1, { rz: -0.5 }) }), item: k => { k.box(0.5, 0.62, 0.05, PAPER, 0, 0, 0); for (let i = 0; i < 4; i++) k.box(0.36, 0.05, 0.03, i ? '#b9a98c' : RED, 0, 0.48 - i * 0.12, 0.03); }, beat: [at(-0.55, 0.36, { y: 0.6, do: 'hop', t: 0.8, face: 0 }), at(0.1, 0.5, { y: 0.6, do: 'hop', t: 0.6, face: 0 }), at(0.6, 0.32, { y: 0.6, do: 'hop', t: 1, face: 0 })] },
  { name: 'Duck', side: 0, place: 'souch', line: 'Duck got up off the page to bring you this.', says: ['I used to be a drawing.', 'Quack, but in 3D.'], look: duck, item: k => { k.ball(0.27, '#57a6d6', 0, 0.24, 0, { n: 16 }); k.ring(0.4, 0.045, PAPER, 0, 0.24, 0, { rx: 1.25, n: 24 }); },
    beat: [at(-4.7, 5, { do: 'nod', t: 1.2, face: 0.3 }), at(-3.1, 5.1, { do: 'peck', t: 1.8, face: 0.8 }), at(-1.8, 3.9, { do: 'nod', t: 1.3, face: 0.2 })] },
  { name: 'Ping', side: 0, place: 'hello', line: 'Ping will pass it on.', says: ['Ring ring.', 'One new hello.'], look: seed({ c: '#ef9db0', wear: k => { k.add(new T.TorusGeometry(0.33, 0.04, 6, 20, PI), INK, 0, 0.6, 0); for (const s of [-1, 1]) k.cyl(0.12, 0.12, 0.09, INK, s * 0.38, 0.52, 0, { rz: PI / 2, n: 12 }); k.box(0.2, 0.03, 0.03, INK, 0.27, 0.42, 0.32, { ry: 0.7 }); } }), item: k => { k.box(0.66, 0.42, 0.07, PAPER, 0, 0.02, 0); k.box(0.36, 0.04, 0.03, RED, -0.12, 0.26, 0.04, { rz: -0.6 }); k.box(0.36, 0.04, 0.03, RED, 0.12, 0.26, 0.04, { rz: 0.6 }); },
    beat: [at(3.7, 2.4, { do: 'nod', t: 1.5, face: 0.2 }), at(4.3, 4.3, { carry: 1, do: 'nod', t: 1.4, face: 0.5 })] },

  { name: 'Footnote', side: 1, says: ['Simulations, not predictions.', 'Found a paper on this.', 'Citation needed.'], look: seed({ c: '#f7dc8a', wear: k => { for (const s of [-1, 1]) k.ring(0.1, 0.022, INK, s * 0.13, 0.54, 0.4, { n: 14 }); }, hold: k => { k.box(0.34, 0.44, 0.05, WOOD, -0.04, -0.42, 0.1); k.box(0.28, 0.36, 0.03, PAPER, -0.04, -0.4, 0.135); } }),
    beat: [at(-5.2, -1.5, { do: 'look', t: 2.4, face: PI }), at(-1.6, -1, { do: 'write', t: 2.2, face: 0.3 })] },
  { name: 'Take Two', side: 1, says: ['The orange one’s gaining.', 'Nobody look at the camera.', 'And... action.'], look: seed({ c: '#e0793a', wear: k => k.cyl(0.29, 0.31, 0.07, INK, 0, 0.7, 0) }), beat: [at(-2.75, 0.55, { do: 'film', t: 6, face: PI + 0.35 })] },
  { name: 'Thumbs', side: 1, place: 'seeds', line: 'Thumbs drew the arrow on this one.', says: ['Is this a cat?', 'Bigger arrow.', 'More red. Always.'], look: seed({ c: '#ff7a5c', wear: k => { k.ball(0.27, INK, 0.06, 0.86, 0, { s: [1.15, 0.35, 1] }); }, hold: k => { k.cyl(0.03, 0.03, 0.5, WOOD, 0, -0.3, 0.1, { rx: PI / 2, n: 6 }); k.ball(0.07, BLUE, 0, -0.05, 0.36, { n: 8 }); } }), item: play,
    beat: [at(-5.35, 0.3, { do: 'paint', t: 5, face: -2.4 }), at(-4.6, 0.8, { do: 'look', t: 1.4, face: -2 })] },
  { name: 'Patch', side: 1, says: ['It’s a feature now.', 'Works on my coin.', 'Who touched this?'], look: seed({ c: '#9cc7a6', wear: k => { k.ball(0.32, GOLD, 0, 0.72, 0, { s: [1, 0.7, 1] }); k.cyl(0.38, 0.38, 0.04, GOLD, 0, 0.7, 0.03); }, hold: k => { k.cyl(0.035, 0.035, 0.46, WOOD, 0, -0.3, 0.14, { rx: PI / 2, n: 6 }); k.box(0.12, 0.26, 0.14, INK, 0, -0.2, 0.38); } }),
    beat: [at(5.9, 1.9, { do: 'hammer', t: 2.6, face: PI + 0.5 }), at(2.4, 1.6, { do: 'hammer', t: 2.6, face: PI })] },
  { name: 'Respawn', side: 1, on: 'arcade', says: ['One more go.', 'That was lag.', 'New high score!'], look: seed({ c: '#8a63e8', leaf: MINT }), beat: [at(-0.35, 1.02, { y: 2.3, do: 'hop', t: 1.1, face: 0 }), at(0.35, 1.02, { y: 2.3, do: 'hop', t: 0.8, face: 0 }), at(1.05, 1.02, { y: 2.3, do: 'hop', t: 1.3, face: 0 }), at(0.35, 1.02, { y: 2.3, do: 'hop', t: 0.6, face: 0 })] },
  { name: 'Pixel', side: 1, place: 'arcade', line: 'Pixel moved this one pixel to the left.', says: ['Moved it one pixel.', 'Needs more frog.', 'Perfect. Again.'], look: seed({ c: '#ffb4cd', leaf: TEAL }), item: k => { k.box(0.32, 0.32, 0.32, RED, -0.16, 0, 0); k.box(0.32, 0.32, 0.32, GOLD, 0.17, 0, 0); k.box(0.32, 0.32, 0.32, MINT, 0, 0.32, 0); },
    beat: [at(-1.7, 1.9, { do: 'nod', t: 1.3, face: -0.6 }), at(-0.3, -1.6, { carry: 1, do: 'nod', t: 1.6, face: 0.9 })] },
  { name: 'Merge', side: 1, place: 'bench', line: 'Merge reviewed this. Approved.', says: ['All checks passed.', 'It’s always the GPU.'], look: seed({ c: '#8fd3b0' }), item: k => { k.box(0.56, 0.4, 0.44, WOOD, 0, 0, 0); k.box(0.12, 0.42, 0.46, PAPER, 0, 0, 0); }, beat: [at(-4.1, 4.02, { y: 0.72, do: 'type', t: 6, face: PI + 0.4 })] },
  { name: 'Gambit', side: 1, place: 'chess', line: 'Gambit gave up a pawn for this.', says: ['I see it. Do you?', 'Your move.'], look: seed({ c: '#fff3da', leaf: RED }), item: k => { k.cyl(0.17, 0.22, 0.1, INK, 0, 0, 0); k.cyl(0.07, 0.14, 0.3, INK, 0, 0.1, 0); k.ball(0.14, INK, 0, 0.48, 0); }, beat: [at(5.2, 4, { y: 0.5, do: 'think', t: 5, face: -PI / 2 + 0.5 })] },
];

export const hire = ({ sides, hot }) => CREW.map((a, n) => {
  const root = new T.Group(), tilt = new T.Group(), home = a.on && hot.find(h => h.id === a.on).g; root.add(tilt); (home || sides[a.side]).add(root);
  mesh(a.look.body, tilt); const arms = [-1, 1].map(s => mesh(k => a.look.arm(k, s), tilt, s * (a.name === 'Duck' ? 0.38 : 0.4), 0.52, 0.04)), item = a.item && mesh(a.item, tilt, 0, 1.38, 0.05); if (item) item.visible = false;
  let i = 0, wait = 0.6 + n % 3, phase = n, job = null; const s0 = a.beat[0], pos = new T.Vector3(s0.x, s0.y || 0, s0.z); let face = s0.face;
  return { ...a, root, pos,
    send(x, z, turn) { if (home) { const c = Math.cos(home.rotation.y), q = Math.sin(home.rotation.y), dx = x - home.position.x, dz = z - home.position.z; x = dx * c - dz * q; z = dx * q + dz * c; turn -= home.rotation.y; } job = { x, z, y: 0, face: turn, go: Math.max(6.5, Math.hypot(x - pos.x, z - pos.z) / 0.75) }; }, free() { job = null; wait = 0.8; },
    tick(dt, time, still, big) {
      const to = job || a.beat[i], dx = to.x - pos.x, dz = to.z - pos.z, d = Math.hypot(dx, dz), ty = to.y || 0; let hop = 0, act = null, lift = !!job;
      if (still && !job) { act = to.do; }
      else if (d > 0.05) { const v = Math.min(d, (job ? job.go : 1.5) * dt), want = Math.atan2(dx, dz); pos.x += dx / d * v; pos.z += dz / d * v; face += Math.atan2(Math.sin(want - face), Math.cos(want - face)) * Math.min(1, dt * 9); phase += dt * (job ? 15 : 8.5); hop = Math.abs(Math.sin(phase)); lift ||= !!to.carry; }
      else { face += Math.atan2(Math.sin(to.face - face), Math.cos(to.face - face)) * Math.min(1, dt * 7); act = job ? 'show' : to.do; if (!job && a.beat.length > 1 && (wait -= dt) <= 0) { i = (i + 1) % a.beat.length; wait = a.beat[i].t; } }
      pos.y += (ty - pos.y) * Math.min(1, dt * 9); if (item) item.visible = lift;
      const t = still ? 0 : Math.floor(time * 8) / 8 + n * 0.37, w = Math.sin(t * 9), slow = Math.sin(t * 2.2); let l = 0, r = 0, spread = 0.35, lean = 0, turn = 0;
      if (lift) { l = r = -2.75; spread = 0.12; } if (act === 'show') hop = Math.abs(Math.sin(t * 5)) * 0.35; if (act === 'hop') hop = Math.abs(Math.sin(t * 6)) * 1.5; if (act === 'hammer') { r = -1.5 + w * 0.8; lean = 0.08; } if (act === 'paint') { r = -1.5 + slow * 0.35; turn = Math.sin(t * 5) * 0.12; } if (act === 'type') { l = -1.15 + w * 0.22; r = -1.15 - w * 0.22; } if (act === 'film') { l = r = -1.35; turn = slow * 0.12; lean = 0.1; }
      if (act === 'write') { r = -0.9; l = -1.1 + w * 0.2; } if (act === 'nod' || act === 'think') lean = slow * 0.1; if (act === 'look') turn = slow * 0.4; if (act === 'peck') lean = Math.max(0, Math.sin(t * 6)) * 0.55;
      arms[0].rotation.set(l, 0, -spread); arms[1].rotation.set(r, 0, spread); const q = 1 + (hop - 0.5) * 0.12 * (hop ? 1 : 0);
      root.position.set(pos.x, pos.y + hop * 0.26, pos.z); root.rotation.y = face; tilt.rotation.set(lean, turn, 0); tilt.scale.set(2 - q, q, 2 - q); root.scale.setScalar(big ? 1.55 : 1.2);
    } };
});
