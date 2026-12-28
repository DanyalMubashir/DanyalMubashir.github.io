import * as T from 'three';
import { Press, pen } from './ink.js';
import { build, PLACES, GAMES, SIDES } from './world.js';
import { Kit } from './kit.js';
import { person, cat } from './people.js';
import { hire } from './agents.js';
import { puzzle } from './chess.js';

const $ = (s, r = document) => r.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), ease = (dt, k) => 1 - Math.exp(-dt * k), smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

const start = async () => {
  await Promise.all([document.fonts.load('40px Dela'), document.fonts.load('700 20px Zilla')]).catch(() => {});
  const canvas = $('#world canvas'), renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.setPixelRatio(1); renderer.outputColorSpace = T.LinearSRGBColorSpace;
  const press = new Press(renderer), scene = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 90), sun = new T.DirectionalLight('#fff', 1);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 15, bottom: -13, near: 1, far: 70 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.position.copy(pen.sun.value).multiplyScalar(34); scene.add(sun, sun.target);
  const world = build(), { coin } = world; scene.add(coin); const TOP = 0.6, crew = hire(world);
  const me = person({ suit: true, spiky: true }), pet = cat(), stage = new T.Group(); stage.position.y = TOP; stage.add(me.root, pet.root); scene.add(stage);
  const ballKit = new Kit(); ballKit.ball(0.34, '#fff3da', 0, 0, 0, { n: 18 }); for (const [x, y, z] of [[0, 1, 0], [0.9, 0.2, 0.4], [-0.7, 0.2, 0.7], [0.1, 0.1, -1], [-0.8, -0.4, -0.5], [0.5, -0.8, 0.3]]) ballKit.ball(0.15, '#16110f', ...[x, y, z].map(q => q / Math.hypot(x, y, z) * 0.235), { n: 8 }); const ballMesh = ballKit.mesh(); stage.add(ballMesh);
  const puffs = Array.from({ length: 9 }, (_, i) => { const k = new Kit(); k.ball(0.3, i % 2 ? '#fff3da' : '#f2b134', 0, 0, 0, { n: 10 }); const m = k.mesh(); m.visible = false; m.castShadow = false; stage.add(m); return m; }); let puffT = 9;

  /* ---------- state ---------- */
  let side = 0, toss = -1, from = 0, spin = 0, open = null, goal = null, near = null, moved = false, greeted = false, after = null, hover = null, busy = 1;
  const pos = new T.Vector3(0, 0, 3.4), vel = new T.Vector3(), petPos = new T.Vector3(1.7, 0, 3.8), ball = { p: new T.Vector3(-1.9, 0.34, 1.2), v: new T.Vector3() }; let facing = 0.2, petFace = -0.3, jump = 0, aimAt = 0;
  const here = () => PLACES.filter(p => p.side === side), find = id => { id = { work: 'mckinsey', school: 'lums' }[id] || id; const p = PLACES.find(q => q.id === id); if (p) return p; const i = GAMES.findIndex(g => g[0] === id); return i < 0 ? null : { ...PLACES.find(q => q.id === 'arcade'), game: id }; };

  /* ---------- size and camera ---------- */
  let W = 1, H = 1, tall = false, px = 2; const view = { x: 0, y: 1, z: 0, units: 18, az: 0, sx: 0, sy: 0 }; let az = 0;
  const size = () => { W = innerWidth; H = innerHeight; tall = W < H * 0.9; press.size(W, H, px); renderer.setSize(W * px | 0, H * px | 0, false); busy = 1; }; addEventListener('resize', size); size();
  const right = new T.Vector3(), upv = new T.Vector3(), dir = new T.Vector3(), look = new T.Vector3(); let EL = 0.68;
  const film = (dt, snap) => {
    EL = tall ? 0.94 : 0.68; const asp = W / H, wide = Math.max(17.8, (tall ? 19.6 : 24) / asp), z = open ? open.zoom * (open.game ? 0.62 : 1) : 0, k = snap ? 1 : ease(dt, 5.2); let tx = 0, ty = 1.25, tz = 0, tu = wide, sx = 0, sy = tall ? -0.2 : 0;
    if (open) { const g = open.game && world.hot.find(h => h.id === open.game); tx = g ? g.g.position.x : open.x; tz = g ? g.g.position.z : open.z; ty = TOP + (g ? 1.3 : open.look); tu = tall ? z / asp * 0.62 : Math.max(z, z * 1.5 / asp); if (tall) sy = -tu * 0.31; else sx = tu * asp * sheetPart() / 2; }
    const before = view.units + view.x + view.az; view.x = lerp(view.x, tx, k); view.y = lerp(view.y, ty, k); view.z = lerp(view.z, tz, k); view.units = lerp(view.units, tu, k); view.sx = lerp(view.sx, sx, k); view.sy = lerp(view.sy, sy, k); view.az = lerp(view.az, open ? 0 : az, k); if (Math.abs(view.units + view.x + view.az - before) > 0.002) busy = 0.3;
    dir.set(Math.sin(view.az) * Math.cos(EL), Math.sin(EL), Math.cos(view.az) * Math.cos(EL)); right.set(Math.cos(view.az), 0, -Math.sin(view.az)); upv.crossVectors(dir, right);
    look.set(view.x, view.y, view.z).addScaledVector(right, view.sx).addScaledVector(upv, view.sy); cam.position.copy(look).addScaledVector(dir, 40); cam.lookAt(look); const h = view.units / 2; cam.top = h; cam.bottom = -h; cam.left = -h * asp; cam.right = h * asp; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const scale = H / view.units; press.u.nib.value = clamp(scale / 44, 0.52, 1.25); pen.dens.value = scale > 70 ? 2 : scale < 30 ? 0.62 : 1.15; const c = spot(0, -6.4, 0), r = 9.6 / (view.units * asp) * 1; press.u.drop.value.set(c[0] / W, 1 - c[1] / H, r * (1 - 0.35 * Math.sin(clamp(toss, 0, 1) * Math.PI)), r * asp * 0.3 * (1 - 0.35 * Math.sin(clamp(toss, 0, 1) * Math.PI)));
  };
  const v = new T.Vector3(), spot = (x, y, z) => { v.set(x, y, z).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
  const sheetPart = () => $('#sheet').offsetWidth / W || 0.55;

  /* ---------- tossing the coin ---------- */
  const flip = then => { if (toss >= 0) return; if (open) close(); after = then || null; say(null); goal = null; from = side; toss = 0; document.body.classList.add('tossing'); greeted = true; if (calm) toss = 0.999; press.u.a.value.set(SIDES[from].bg); press.u.b.value.set(SIDES[1 - from].bg); };
  const setSide = s => { side = s; document.body.dataset.side = s; me.dress(!s); $('#toss b').textContent = s ? 'Back to work' : 'Clock out'; $('#toss span').textContent = s ? 'flip to the day job' : 'flip to YouTube and games'; labels(); };

  /* ---------- labels, bubble, sheet ---------- */
  const tagBox = $('#places'); let tags = [];
  const labels = () => { tags = here().map(p => { const b = document.createElement('button'); b.type = 'button'; b.className = 'tag'; b.style.setProperty('--c', p.c); b.innerHTML = `<b>${p.name}</b><span>${p.sub}</span>`; b.addEventListener('click', () => visit(p)); b.addEventListener('pointerenter', () => { hover = p.id; busy = 0.4; }); b.addEventListener('pointerleave', () => { hover = null; busy = 0.4; }); b.addEventListener('focus', () => { hover = p.id; busy = 0.4; }); return { p, el: b }; }); tagBox.replaceChildren(...tags.map(t => t.el)); };
  const bubble = $('#bubble'); let bubbleT = 0;
  const say = (text, action, time) => { bubble.hidden = !text; if (!text) return; $('p', bubble).textContent = text; const b = $('button', bubble); b.hidden = !action; bubbleT = time || 0; busy = 0.5; };
  $('button', bubble).addEventListener('click', () => flip()); $('#toss').addEventListener('click', () => flip());
  const sheet = $('#sheet'), inner = $('.in', sheet); let back = null, runner = null;
  const visit = p => { if (toss >= 0) return; if (p.side !== side) return flip(() => visit(p)); moved = true; say(null); greeted = true; const g = p.game && world.hot.find(h => h.id === p.game), s = g ? g.stand : p.stand; runner?.free(); runner = crew.find(a => a.place === p.id); const dr = p.drop || [-1.25, 0.75]; runner.send(s[0] + dr[0], s[1] + dr[1], 0.5); hush(); goal = { x: s[0], z: s[1], face: g ? Math.atan2(g.g.position.x - s[0], g.g.position.z - s[1]) : 0.7 }; show(p); };
  const show = p => {
    const src = document.getElementById(p.id); if (!open) back = document.activeElement; open = p; busy = 1; inner.replaceChildren(...[...src.cloneNode(true).childNodes]); inner.querySelectorAll('.shot').forEach(n => n.remove()); inner.querySelectorAll('[id]').forEach(n => { n.dataset.id = n.id; n.removeAttribute('id'); }); inner.querySelectorAll('img').forEach(i => { i.loading = 'eager'; });
    sheet.style.setProperty('--c', p.c); const h = $('h2', inner); $('#sheet-t').textContent = h.textContent; $('#from').textContent = runner?.line || ''; h.remove(); sheet.hidden = false; sheet.scrollTop = 0; requestAnimationFrame(() => sheet.classList.add('on')); $('#sheet-t').focus({ preventScroll: true }); document.body.classList.add('reading'); history.replaceState(null, '', '#' + (p.game || p.id)); if ($('.puzzle', inner)) puzzle($('.puzzle', inner));
    if (p.game) { const a = inner.querySelector(`[data-id="${p.game}"]`); a.classList.add('pick'); setTimeout(() => sheet.scrollTo({ top: a.offsetTop - $('.band', sheet).offsetHeight - 18, behavior: calm ? 'auto' : 'smooth' }), 330); }
  };
  const close = () => { if (!open) return; open = null; runner?.free(); runner = null; busy = 1; goal = null; sheet.classList.remove('on'); document.body.classList.remove('reading'); setTimeout(() => { if (!open) sheet.hidden = true; }, 300); history.replaceState(null, '', location.pathname); back?.isConnected && back.focus?.({ preventScroll: true }); };
  $('.x', sheet).addEventListener('click', close); $('#hi').addEventListener('click', () => visit(find('hello')));
  const plain = $('#page'), plainOpen = () => !plain.hidden, setPlain = on => { if (on) close(); plain.hidden = !on; document.body.classList.toggle('plain', on); scrollTo(0, 0); if (on) $('h1', plain).focus(); else { last = performance.now(); busy = 1; } };
  $('#read').addEventListener('click', () => setPlain(true)); $('#street').addEventListener('click', () => setPlain(false));

  /* ---------- the crew: names under their feet, and now and then something to say ---------- */
  const crewBox = $('#crew'), chat = $('#chat'), tmp = new T.Vector3(); let talker = null, talkT = 2.2, lastTalk = null; const lineNo = new Map();
  for (const a of crew) { a.tag = document.createElement('span'); a.tag.textContent = a.name; crewBox.append(a.tag); }
  const hush = () => { talker = null; chat.hidden = true; talkT = 2; }, speak = a => { const n = (lineNo.get(a) ?? -1) + 1; lineNo.set(a, n); talker = lastTalk = a; talkT = 3.4; $('b', chat).textContent = a.name; $('span', chat).textContent = a.says[n % a.says.length]; chat.hidden = false; };
  const gossip = dt => { if (open || toss >= 0) { if (talker) hush(); return; } if ((talkT -= dt) > 0) return; if (talker) { talker = null; chat.hidden = true; talkT = 1.3; return; } if (calm) return; const pool = crew.filter(a => a.side === side && a !== lastTalk); speak(pool[Math.random() * pool.length | 0]); };

  /* ---------- hands ---------- */
  const keys = new Set(), MOVE = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
  addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || plainOpen()) return; if (e.code === 'Escape') return close(); if (e.target.closest?.('#sheet')) return; if (MOVE[e.code]) { e.preventDefault(); keys.add(e.code); goal = null; if (open) close(); say(null); greeted = true; } if (e.code === 'KeyF' && !e.repeat) flip(); if ((e.code === 'KeyE' || e.code === 'Enter') && near && !open && !e.target.closest?.('button,a')) visit(near); });
  addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
  const ray = new T.Raycaster(), local = new T.Ray(), inv = new T.Matrix4(), ptr = new T.Vector2(), hit = new T.Vector3(), ground = new T.Plane(new T.Vector3(0, 1, 0), -TOP);
  const pick = e => { ptr.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); ray.setFromCamera(ptr, cam); let best = null, bd = 1e9; for (const h of world.hot) if (h.side === side) { local.copy(ray.ray).applyMatrix4(inv.copy(h.g.matrixWorld).invert()); if (local.intersectBox(h.box, hit)) { const d = hit.distanceTo(local.origin); if (d < bd) { bd = d; best = h.id; } } } return best; };
  let down = null; canvas.addEventListener('pointerdown', e => { if (e.button) return; down = { x: e.clientX, y: e.clientY, az, drag: false }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (down) { const dx = e.clientX - down.x; if (Math.abs(dx) > 7 || down.drag) { down.drag = true; if (!open) az = clamp(down.az - dx * 0.006, -0.75, 0.75); busy = 0.5; canvas.style.cursor = 'grabbing'; } } else if (e.pointerType === 'mouse' && !open && toss < 0) { const h = pick(e); if (h !== hover) { hover = h; busy = 0.5; } canvas.style.cursor = h ? 'pointer' : 'grab'; } });
  canvas.addEventListener('pointerup', e => { const d = down; down = null; canvas.style.cursor = ''; if (!d || d.drag || toss >= 0) return; if (open) return close(); const h = pick(e);
    const at = (o, r) => { const [x, y] = spot(o.x, TOP + 0.7, o.z); return Math.hypot(e.clientX - x, e.clientY - y) < r; }; const who = crew.filter(a => a.side === side).map(a => { a.root.getWorldPosition(tmp); const [x, y] = spot(tmp.x, tmp.y + 0.6, tmp.z); return [Math.hypot(e.clientX - x, e.clientY - y), a]; }).sort((a, b) => a[0] - b[0])[0]; if (who[0] < 30) return speak(who[1]); if (at(petPos, 28)) return say('Miaow.', false, 1.6); if (at(pos, 34)) return say(side ? 'I should be asleep.' : 'Ask me about operating models. Or don’t.', false, 2.6); if (h) return visit(find(h));
    if (ray.ray.intersectPlane(ground, hit) && Math.hypot(hit.x, hit.z) < 8.6) { say(null); greeted = true; goal = { x: hit.x, z: hit.z }; } }); canvas.addEventListener('pointercancel', () => { down = null; });
  canvas.addEventListener('pointerleave', () => { if (!down) hover = null; });

  /* ---------- the loop ---------- */
  let last = performance.now(), time = 0, held = 0, slow = 0.016, shown = 0; const bumps = { 0: [[-5.2, -2.1, 1.35], [-2.5, -4.2, 1.5], [1.5, -4.2, 2.1], [5, -1.8, 1.9], [-4.8, 2.7, 1.9], [5.7, 2.8, 1.05], [2.3, 5.5, 1.15]], 1: [[-3.7, -3.4, 2.7], [3.5, -2.7, 4.05], [-4.5, 2.9, 1.7], [3.9, 4, 1.05]] };
  const solid = (p, r) => { for (const [x, z, c] of bumps[side]) { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz), R = c + r; if (d < R) { p.x = x + dx / (d || 1) * R; p.z = z + dz / (d || 1) * R; } } };
  const step = dt => {
    let dx = 0, dz = 0; for (const k of keys) { dx += MOVE[k][0]; dz += MOVE[k][1]; } const l = Math.hypot(dx, dz); let max = 7;
    if (l) { const c = Math.cos(view.az), s = Math.sin(view.az), a = dx / l, b = dz / l; dx = a * c + b * s; dz = -a * s + b * c; } else if (goal) { const gx = goal.x - pos.x, gz = goal.z - pos.z, d = Math.hypot(gx, gz); if (d < 0.18 || goal.t > 1.6) { if (goal.face !== undefined) aimAt = goal.face; else aimAt = facing; goal = null; } else { goal.t = (goal.t || 0) + dt; dx = gx / d; dz = gz / d; max = Math.min(11, d * 7 + 0.8); } }
    if (toss >= 0) dx = dz = 0; vel.x = lerp(vel.x, dx * max, ease(dt, 16)); vel.z = lerp(vel.z, dz * max, ease(dt, 16)); const ox = pos.x, oz = pos.z; pos.x += vel.x * dt; pos.z += vel.z * dt; const rr = Math.hypot(pos.x, pos.z); if (rr > 8.5) { pos.x *= 8.5 / rr; pos.z *= 8.5 / rr; } if (toss < 0) solid(pos, 0.35);
    const speed = Math.hypot(pos.x - ox, pos.z - oz) / dt; if (speed > 0.6) { facing = turn(facing, Math.atan2(vel.x, vel.z), ease(dt, 16)); busy = 0.4; aimAt = facing; } else if (open) facing = turn(facing, aimAt, ease(dt, 10));

    if (toss >= 0) { // up it goes: the coin spins under you and you land on the other face
      busy = 1; toss = Math.min(1, toss + dt / 1.25); const t = toss, turnT = smooth((t - 0.06) / 0.8); spin = turnT * Math.PI; coin.position.y = Math.sin(clamp(t / 0.92, 0, 1) * Math.PI) * 1.6; jump = Math.sin(clamp((t - 0.02) / 0.9, 0, 1) * Math.PI) * (tall ? 9.4 : 8.6); pos.x = lerp(pos.x, 0, ease(dt, 7)); pos.z = lerp(pos.z, 3.4, ease(dt, 7)); facing = turn(facing, 0.2, ease(dt, 6)); petPos.x = lerp(petPos.x, 1.7, ease(dt, 7)); petPos.z = lerp(petPos.z, 3.8, ease(dt, 7)); press.u.wipe.value = smooth((t - 0.3) / 0.5); const c = spot(0, 1, 0); press.u.at.value.set(c[0] / W, 1 - c[1] / H);
      if (t > 0.46 && side === from) { setSide(1 - from); puffT = 0; ball.p.set(-1.9, 9, 1.2); ball.v.set(0, 0, 0); }
      if (t >= 1) { toss = -1; spin = 0; jump = 0; coin.position.y = 0; held = 0.42; press.u.a.value.set(SIDES[side].bg); press.u.wipe.value = 0; document.body.classList.remove('tossing'); if (after) { const f = after; after = null; f(); } else if (side) say('Much better. TV or arcade?', false, 3.4); }
    }
    held = Math.max(0, held - dt); const wob = held ? Math.sin(held * 30) * held * 0.09 : 0; if (held) busy = 0.3; coin.rotation.set((side === from || toss < 0 ? 0 : 0) + (toss >= 0 ? from * Math.PI + spin : side * Math.PI) + wob, 0, wob * 0.6); stage.position.y = TOP + Math.abs(wob) * 0.5;
    const jy = jump; me.root.position.set(pos.x, jy, pos.z); me.root.scale.setScalar(tall && !open ? 1.6 : 1.32); me.root.rotation.set(0, facing + (toss >= 0 ? smooth(toss) * Math.PI * 2 : 0), 0); me.tick(dt, speed, time, jy > 0.25);
    puffT += dt; puffs.forEach((m, i) => { const q = puffT / 0.45; m.visible = q < 1; if (q < 1) { const a = i * 0.698; m.position.set(pos.x + Math.cos(a) * (0.4 + q * 1.5), jy + 1.2 + Math.sin(a * 2) * 0.5, pos.z + Math.sin(a) * (0.3 + q * 1.3)); m.scale.setScalar(1.5 * (1 - q) * Math.min(1, q * 6) + 0.01); } });

    const cx = pos.x + 1.1 - petPos.x, cz = pos.z + 0.55 - petPos.z, cd = Math.hypot(cx, cz); let cs = 0; if (cd > 0.7 && toss < 0) { cs = Math.min(12, cd * 4.5); petPos.x += cx / cd * cs * dt; petPos.z += cz / cd * cs * dt; petFace = turn(petFace, Math.atan2(cx, cz), ease(dt, 12)); solid(petPos, 0.2); if (cs > 3.3) busy = 0.3; } pet.root.position.set(petPos.x, jy * 0.72, petPos.z); pet.root.rotation.set(0, petFace, toss >= 0 ? Math.sin(toss * Math.PI) * 0.5 : 0); pet.tick(dt, cs, time);
    const b = ball, bx = b.p.x - pos.x, bz = b.p.z - pos.z, bd = Math.hypot(bx, bz); if (bd < 0.75 && speed > 0.6 && b.p.y < 1) { const k = 4 + speed; b.v.set(bx / bd * k, 2.6, bz / bd * k); } b.v.y -= 17 * dt; b.p.addScaledVector(b.v, dt); const br = Math.hypot(b.p.x, b.p.z); if (br < 9.1 && b.p.y < 0.34 && b.p.y > -0.6 && toss < 0) { b.p.y = 0.34; b.v.y = Math.abs(b.v.y) > 1.4 ? -b.v.y * 0.55 : 0; const f = Math.exp(-dt * 1.1); b.v.x *= f; b.v.z *= f; solid(b.p, 0.3); } if (b.p.y < -16) { b.p.set(-1.9, 11, 1.2); b.v.set(0, 0, 0); } if (b.v.lengthSq() > 0.12) busy = 0.3; ballMesh.position.copy(b.p); ballMesh.rotation.x += b.v.z * dt / 0.34; ballMesh.rotation.z -= b.v.x * dt / 0.34;
    world.cars.forEach(([g, way, w, s]) => { const a = time * 0.14 * way * w / 2 + s * 2.4, r = 8.05; g.position.set(Math.cos(a) * r, Math.abs(Math.sin(time * 9)) * 0.03, Math.sin(a) * r); g.rotation.y = -a - way * Math.PI / 2; });
    world.hot.forEach(h => { const want = h.side === side && !open && (hover === h.id) ? 1 : 0; h.up = lerp(h.up, want, ease(dt, 14)); h.g.position.y = h.up * 0.28; }); world.ticks.forEach(f => f(dt, time)); for (const a of crew) if (a.side === side || toss >= 0) a.tick(dt, time, calm, tall && !open); gossip(dt);
    near = null; let nd = 1e9; if (!open) for (const p of here()) { const d = Math.hypot(pos.x - p.stand[0], pos.z - p.stand[1]); if (d < 1.5 && d < nd) { nd = d; near = p; } }
  };
  const place = () => {
    const pad = 10; for (const { p, el } of tags) { const c = Math.cos(0), t = p.tag, [x, y] = spot(t[0], TOP + t[1], t[2] ?? p.z), w = el.offsetWidth / 2 + pad, h = el.offsetHeight; el.style.transform = `translate(${clamp(x, w, W - w)}px,${clamp(y, 86 + h / 2, H - 100 - h / 2)}px) translate(-50%,-50%)`; el.classList.toggle('near', near === p || hover === p.id); }
    for (const a of crew) { const show = a.side === side && !open && toss < 0; a.tag.hidden = !show; if (!show && a !== talker) continue; a.root.getWorldPosition(tmp); const [x, y] = spot(tmp.x, tmp.y - 0.12, tmp.z); a.tag.style.transform = `translate(${x}px,${y}px) translate(-50%,2px)`; if (a === talker) { const w = chat.offsetWidth / 2 + pad, q = spot(tmp.x, tmp.y + (tall ? 2.1 : 1.65), tmp.z); chat.style.transform = `translate(${clamp(q[0], w, W - w)}px,${Math.max(q[1], 70 + chat.offsetHeight)}px) translate(-50%,-100%)`; } }
    if (!bubble.hidden) { const w = bubble.offsetWidth / 2 + pad; let [x, y] = spot(pos.x, TOP + 2.95, pos.z); const card = tall || !$('button', bubble).hidden; bubble.classList.toggle('card', card); if (tall) { x = W / 2; y = 92 + bubble.offsetHeight; } else if (card) { x = 28 + bubble.offsetWidth / 2; y = H - 26; } const cx = clamp(x, w, W - w); bubble.style.transform = `translate(${cx}px,${y}px) translate(-50%,-100%)`; bubble.style.setProperty('--tail', `${x - cx + bubble.offsetWidth / 2}px`); }
  };
  const frame = now => {
    requestAnimationFrame(frame); if (plainOpen() || document.hidden) { last = now; return; } const raw = (now - last) / 1000; if (busy <= 0 && raw < 0.082) return; // when nothing is happening, it is drawn twelve times a second
    last = now; const dt = clamp(raw, 0.001, 0.09), was = busy; busy -= raw; time += dt; step(dt); film(dt); place(); if (bubbleT > 0 && (bubbleT -= dt) <= 0) say(null);
    press.u.boil.value = calm ? 0 : Math.floor(time * 5) % 3; press.draw(scene, cam); if (++shown === 2) { document.body.classList.add('ready'); setTimeout(() => { if (!greeted && !open) say('Hi, I’m Danyal. The small ones are my AI agents. Pick a place and one of them will bring it over.', true, H < 700 && (tall || H < 500) ? 7 : 0); }, 700); }
    if (was > 0 && busy > 0 && raw < 0.2) { slow = lerp(slow, raw, 0.05); if (slow > 0.027 && px > 1 && shown > 40) { px = Math.max(1, px - 0.5); slow = 0.016; size(); } }
  };
  press.u.a.value.set(SIDES[0].bg); press.u.b.value.set(SIDES[1].bg); setSide(0);
  const target = find(location.hash.slice(1)); if (target) { greeted = true; if (target.side) { from = 1; setSide(1); press.u.a.value.set(SIDES[1].bg); } setTimeout(() => visit(target), 350); }
  film(1, true); requestAnimationFrame(frame);
  window.__coin = { crew, speak, get runner() { return runner?.name; }, pos, flip, visit: id => visit(find(id)), get side() { return side; }, get open() { return open && (open.game || open.id); }, get toss() { return toss; }, get px() { return px; }, get slow() { return slow; }, get ball() { return ball; }, info: renderer.info, view, say };
};
document.querySelectorAll('#page .puzzle').forEach(puzzle);
const able = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
if (able && !/[?&]plain/.test(location.search)) { document.body.classList.add('world'); $('#page').hidden = true; start().catch(e => { console.error(e); document.body.classList.remove('world'); $('#page').hidden = false; }); }
