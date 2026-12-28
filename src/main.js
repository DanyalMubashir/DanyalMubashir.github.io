import * as T from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { shared, signs } from './kit.js';
import { build, screens, PLACES } from './world.js';
import { person, cat } from './people.js';

const $ = (s, r = document) => r.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const ease = (dt, k) => 1 - Math.exp(-dt * k);

/* ---------- the time of day depends on where you stand ---------- */
const col = (...h) => h.map(c => new T.Color(c));
const DAY = {
  top: col('#3b9bd8', '#5a55b0', '#070920'), mid: col('#a6ddea', '#ff8f73', '#1d1c55'), low: col('#fbf3da', '#ffd48c', '#4a3a86'),
  key: col('#fff0d2', '#ffa765', '#93a6ff'), keyI: [3.1, 3.3, 0.75], dir: [[-0.45, 0.85, 0.5], [-0.8, 0.36, 0.05], [0.4, 0.8, 0.45]],
  sky: col('#dff3ff', '#ffc7b4', '#5c66d0'), gnd: col('#d8c39b', '#a4607c', '#2c2150'), hemiI: [1.35, 1.35, 0.85],
  fill: col('#ffffff', '#ff9d97', '#6676ff'), fillI: [0.4, 1.75, 0.7],
};
const pick = (a, t, out) => { const k = t * 2, i = k < 1 ? 0 : 1; return out.copy(a[i]).lerp(a[i + 1], k - i); };
const num = (a, t) => { const k = t * 2, i = k < 1 ? 0 : 1; return lerp(a[i], a[i + 1], k - i); };
const timeAt = x => x < 0 ? 0.5 * smooth((x + 27) / 26) : 0.5 + 0.5 * smooth((x - 3) / 17);
const clockAt = x => { let m = x < 0 ? lerp(18 * 60 + 25, 9 * 60, clamp(-x / 44, 0, 1)) : lerp(18 * 60 + 25, 27 * 60, clamp(x / 48, 0, 1)); m = Math.round(m / 5) * 5; const h = Math.floor(m / 60) % 24; return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };

export const start = async () => {
  await document.fonts.load('800 40px Gabarito').catch(() => {});
  const canvas = $('#world canvas');
  const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(33, 1, 0.5, 260);
  scene.fog = new T.Fog('#fff', 34, 104);

  const world = build(scene);
  const loader = new T.TextureLoader();
  const loadScreens = () => screens.splice(0).forEach(([m, src, tall]) => loader.load(src, t => { t.colorSpace = T.SRGBColorSpace; const a = t.image.width / t.image.height, w = 1.26; if (a > w) { t.repeat.x = w / a; t.offset.x = (1 - t.repeat.x) / 2; } else { t.repeat.y = a / w; t.offset.y = tall ? 0.62 - t.repeat.y / 2 : (1 - t.repeat.y) / 2; } m.material.map = t; m.material.color.set('#fff'); m.material.needsUpdate = true; m.userData.lit = 1; lit.push(m); }));
  const lit = [];

  /* sky */
  const su = { top: { value: new T.Color() }, mid: { value: new T.Color() }, low: { value: new T.Color() }, sun: { value: new T.Vector3() }, moon: { value: new T.Vector3() }, t: { value: 0 }, time: { value: 0 } };
  const dome = new T.Mesh(new T.SphereGeometry(200, 32, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: su,
    vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 top,mid,low,sun,moon; uniform float t,time;
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      void main(){ vec3 n=normalize(d); float y=n.y; vec3 c=mix(low,mid,smoothstep(-.01,.13,y)); c=mix(c,top,smoothstep(.1,.46,y));
        float s=dot(n,normalize(sun)); float dusk=1.-abs(t*2.-1.); float disc=smoothstep(.9964,.99675,s);
        vec3 sunC=mix(vec3(1.,.97,.86),vec3(1.,.5,.27),dusk); c+=sunC*(pow(max(s,0.),240.)*.38+pow(max(s,0.),18.)*.24*dusk)*step(-.2,sun.y); c=mix(c,sunC*1.75,disc*step(-.03,y));
        float m=dot(n,normalize(moon)); float md=smoothstep(.99922,.99936,m), bite=smoothstep(.99905,.99925,dot(n,normalize(moon+vec3(.016,.008,0.)))); c=mix(c,vec3(1.35,1.28,1.05),md*(1.-bite)); c+=vec3(.5,.52,.9)*pow(max(m,0.),160.)*.18*t;
        vec2 g=vec2(atan(n.x,-n.z)*46.,y*92.); vec2 id=floor(g); float r=h(id); vec2 o=vec2(h(id+3.1),h(id+7.7))*.7+.15; float st=smoothstep(.11,.0,length(fract(g)-o))*step(.86,r)*smoothstep(.62,.95,t)*smoothstep(.02,.16,y); c+=st*(.65+.35*sin(time*2.+r*90.));
        gl_FragColor=vec4(c,1.); }` }));
  dome.renderOrder = -1; dome.frustumCulled = false; scene.add(dome);

  const key = new T.DirectionalLight('#fff', 3); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -26, right: 26, top: 24, bottom: -16, near: 1, far: 90 }); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.035; key.shadow.radius = 4;
  const fill = new T.DirectionalLight('#fff', 1), hemi = new T.HemisphereLight('#fff', '#888', 1); scene.add(key, key.target, fill, fill.target, hemi);

  /* actors */
  const me = person({ suit: true, spiky: true }); scene.add(me.root); const pet = cat(); scene.add(pet.root);
  const pos = new T.Vector3(1.6, 0, 1.4), vel = new T.Vector3(); let facing = 0.25, formal = null, aimAt = 0;
  const petPos = new T.Vector3(3, 0, 2.3); let petFace = -0.6;
  const ball = { p: new T.Vector3(8.6, 0.3, -0.7), v: new T.Vector3(), home: [8.6, -0.7], score: 0, wait: 0 };

  /* little particles: dust when changing clothes, confetti for goals, steam from the cart */
  const N = 170, bits = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshLambertMaterial(), N), bit = Array.from({ length: N }, () => ({ life: 0 })); bits.frustumCulled = false; scene.add(bits); let nb = 0;
  const glow = new T.PointLight('#ffd9b8', 0, 8, 1.5); scene.add(glow);
  const mtx = new T.Matrix4(), qt = new T.Quaternion(), sc = new T.Vector3(), eu = new T.Euler(), cc = new T.Color();
  const spawn = (x, y, z, n, kind) => { for (let i = 0; i < n; i++) { const b = bit[nb], a = Math.random() * 6.28, s = Math.random(); Object.assign(b, { x, y, z, kind, max: kind === 'steam' ? 2.2 : kind === 'dust' ? 0.55 : 2.4, life: 1, size: kind === 'steam' ? 0.12 : kind === 'dust' ? 0.17 : 0.11, vx: Math.cos(a) * (kind === 'steam' ? 0.09 : 1 + s * 3), vy: kind === 'steam' ? 0.55 : kind === 'dust' ? s * 1.4 : 4 + s * 5, vz: Math.sin(a) * (kind === 'steam' ? 0.09 : 1 + s * 2.4), r: a }); bits.setColorAt(nb, cc.set(kind === 'goal' ? ['#ff542e', '#ffd75e', '#7de0c0', '#ff9fc0', '#8fd0ff'][i % 5] : '#fff8ec')); nb = (nb + 1) % N; } bits.instanceColor.needsUpdate = true; };

  /* post */
  const target = new T.WebGLRenderTarget(2, 2, { type: T.HalfFloatType, samples: 4 });
  const comp = new EffectComposer(renderer, target); comp.addPass(new RenderPass(scene, camera)); const bloom = new UnrealBloomPass(new T.Vector2(2, 2), 0.42, 0.62, 1); comp.addPass(bloom); comp.addPass(new OutputPass());
  let W = 1, H = 1, portrait = false, dpr = Math.min(devicePixelRatio, 2);
  const size = () => { W = innerWidth; H = innerHeight; portrait = W < H * 0.95; renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); comp.setPixelRatio(dpr); comp.setSize(W, H); camera.aspect = W / H; camera.fov = portrait ? 43 : 33; camera.updateProjectionMatrix(); };
  addEventListener('resize', size); size();

  /* ---------- input ---------- */
  const keys = new Set(), MOVE = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
  let goal = null, run = false, near = null, open = null, moved = false, holding = false;
  const begun = () => { if (moved) return; moved = true; document.body.classList.add('moved'); };
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey || plainOpen()) return;
    if (e.code === 'Escape' && open) return close();
    if (MOVE[e.code]) { if (e.target.closest('#sheet')) return; e.preventDefault(); keys.add(e.code); goal = null; begun(); if (open) close(); }
    if ((e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space') && near && !open && !e.target.closest('button,a')) { e.preventDefault(); show(near); }
  });
  addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
  const ray = new T.Raycaster(), ptr = new T.Vector2(), hit = new T.Vector3(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0);
  const hot = PLACES.filter(p => p.id !== 'arcade').map(p => { const w = p.game ? 1.5 : { chess: 3, hello: 1.4, garage: 7.6, souch: 7.4 }[p.id] || 11, h = p.game ? 2.8 : { chess: 1.5, hello: 2.8 }[p.id] || 5; return { p, b: new T.Box3(new T.Vector3(p.x - w / 2, 0, p.z - (p.game ? 1 : 3)), new T.Vector3(p.x + w / 2, h, p.z + 0.4)) }; });
  const aim = (e, first) => {
    ptr.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); ray.setFromCamera(ptr, camera);
    if (first) { let best = null, bd = 1e9; for (const { p, b } of hot) if (ray.ray.intersectBox(b, hit)) { const d = hit.distanceTo(camera.position); if (d < bd) { bd = d; best = p; } } if (best) { go(best); return true; } }
    if (ray.ray.intersectPlane(plane, hit) && hit.distanceTo(camera.position) < 80) goal = { x: hit.x, z: clamp(hit.z, -3, 9.4) };
    else goal = { x: pos.x + ptr.x * 22, z: pos.z };
  };
  canvas.addEventListener('pointerdown', e => { if (e.button) return; begun(); if (open) { close(); return; } canvas.setPointerCapture(e.pointerId); run = false; holding = !aim(e, true); });
  canvas.addEventListener('pointermove', e => { if (holding) aim(e); else if (e.pointerType === 'mouse' && !open) { ptr.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); ray.setFromCamera(ptr, camera); canvas.style.cursor = hot.some(({ b }) => ray.ray.intersectsBox(b)) ? 'pointer' : ''; } });
  const up = () => { holding = false; }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  const go = p => { if (open) close(); begun(); goal = { x: p.stand[0], z: p.stand[1], then: p }; run = Math.abs(p.stand[0] - pos.x) > 14; if (calm && run) { pos.set(p.stand[0], 0, p.stand[1] + 0.3); cam.x = pos.x; } };

  /* ---------- panel ---------- */
  const sheet = $('#sheet'), inner = $('#sheet .in'); let back = null;
  const show = p => {
    const src = document.getElementById(p.id); if (!src) return;
    open = p; goal = null; keys.clear(); back = document.activeElement; inner.replaceChildren(...[...src.cloneNode(true).childNodes]); inner.querySelectorAll('.shot').forEach(n => n.remove()); inner.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    inner.querySelectorAll('img').forEach(i => { i.loading = 'eager'; });
    sheet.hidden = false; sheet.scrollTop = 0; requestAnimationFrame(() => sheet.classList.add('on')); const h = $('h2,h3', inner); h.id = 'sheet-t'; h.tabIndex = -1; h.focus({ preventScroll: true });
    history.replaceState(null, '', '#' + p.id); document.body.classList.add('reading'); if ($('.puzzle', inner)) puzzle($('.puzzle', inner));
  };
  const close = () => { if (!open) return; open = null; sheet.classList.remove('on'); document.body.classList.remove('reading'); setTimeout(() => { if (!open) sheet.hidden = true; }, 260); history.replaceState(null, '', location.pathname); back?.isConnected ? back.focus?.({ preventScroll: true }) : canvas.focus?.(); };
  $('#sheet .x').addEventListener('click', close);
  inner.addEventListener('click', e => { const a = e.target.closest('[data-go]'); if (a) { e.preventDefault(); go(PLACES.find(p => p.id === a.dataset.go)); } });
  document.querySelectorAll('#stops [data-go]').forEach(b => b.addEventListener('click', () => go(PLACES.find(p => p.id === b.dataset.go))));

  const plain = $('#page'), plainOpen = () => !plain.hidden;
  const setPlain = on => { plain.hidden = !on; document.body.classList.toggle('plain', on); if (on) { close(); scrollTo(0, 0); $('h1', plain).focus(); } else { scrollTo(0, 0); last = performance.now(); } };
  $('#read').addEventListener('click', () => setPlain(true)); $('#street').addEventListener('click', () => setPlain(false));

  /* labels float over places */
  const tags = PLACES.filter(p => !p.game).map(p => { const el = document.createElement('button'); el.type = 'button'; el.className = 'tag'; el.tabIndex = -1; el.innerHTML = `<b>${p.name}</b><span>${p.sub}</span>`; el.addEventListener('click', () => go(p.id === 'arcade' ? { ...p, then: null } : p)); $('#tags').append(el); return { p, el }; });
  const act = $('#act'); act.addEventListener('click', () => near && show(near));
  const clock = $('#clock'), say = $('#say'); let clockText = '';
  const v = new T.Vector3(), project = (x, y, z) => { v.set(x, y, z).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z]; };

  /* ---------- the loop ---------- */
  const tune = { pace: 6.4 }, cam = { x: pos.x, side: 0, zoom: 1, lift: 0 }; let last = performance.now(), time = 0, slow = 0, frames = 0, honk = 0;
  const jump = PLACES.find(p => '#' + p.id === location.hash); if (jump) { pos.set(jump.stand[0], 0, jump.stand[1] + 0.2); petPos.set(pos.x + 1.4, 0, pos.z + 0.9); cam.x = pos.x; begun(); }
  const solid = (p, r) => {
    for (const [x0, x1, z0, z1] of world.boxes) if (p.x > x0 - r && p.x < x1 + r && p.z > z0 - r && p.z < z1 + r) { const d = [p.x - (x0 - r), x1 + r - p.x, p.z - (z0 - r), z1 + r - p.z], m = Math.min(...d), i = d.indexOf(m); if (i === 0) p.x -= m; else if (i === 1) p.x += m; else if (i === 2) p.z -= m; else p.z += m; }
    for (const [x, z, c] of world.circles) { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz), R = r + c; if (d < R && d > 1e-4) { p.x = x + dx / d * R; p.z = z + dz / d * R; } }
  };
  const step = dt => {
    let dx = 0, dz = 0; for (const k of keys) if (MOVE[k]) { dx += MOVE[k][0]; dz += MOVE[k][1]; }
    let max = tune.pace;
    if (dx || dz) { const l = Math.hypot(dx, dz); dx /= l; dz /= l; }
    else if (goal) { const gx = goal.x - pos.x, gz = goal.z - pos.z, d = Math.hypot(gx, gz); if (d < (goal.then ? 0.35 : 0.2)) { const t = goal.then; goal = null; if (t) { aimAt = t.game ? Math.atan2(t.x - pos.x, t.z - pos.z) : t.id === 'chess' ? 2.7 : 0.55; vel.set(0, 0, 0); show(t); } } else { dx = gx / d; dz = gz / d; max = run ? 19 : 7.6; max = Math.min(max, d * 6 + 0.6); } }
    if (open) dx = dz = 0;
    vel.x = lerp(vel.x, dx * max, ease(dt, 13)); vel.z = lerp(vel.z, dz * max, ease(dt, 13));
    const ox = pos.x, oz = pos.z; pos.x = clamp(pos.x + vel.x * dt, -51.5, 53); pos.z = clamp(pos.z + vel.z * dt, -3.4, 9.3);
    solid(pos, 0.36); const speed = Math.hypot(pos.x - ox, pos.z - oz) / dt;
    if (goal && speed < 0.5 && Math.hypot(vel.x, vel.z) > 2) { goal.stuck = (goal.stuck || 0) + dt; pos.z += dt * 3.5 * (pos.z < 1 ? 1 : -1); if (goal.stuck > 3) goal = null; }
    if (speed > 0.4 || open) { const want = open ? aimAt : Math.atan2(vel.x, vel.z); facing += Math.atan2(Math.sin(want - facing), Math.cos(want - facing)) * ease(dt, 13); }
    me.root.position.set(pos.x, pos.z > 4.3 && pos.z < 9.7 ? -0.12 : 0, pos.z); me.root.rotation.y = facing; me.tick(dt, speed, time);
    const f = formal === null ? pos.x < -18.5 : pos.x < (formal ? -17.5 : -19.5); if (f !== formal) { if (formal !== null) spawn(pos.x, 0.95, pos.z, 16, 'dust'); formal = f; me.dress(f); }

    /* the cat keeps you company */
    const cdx = pos.x - petPos.x, cdz = pos.z + 0.75 - petPos.z, cd = Math.hypot(cdx, cdz); let cs = 0;
    if (cd > 28) petPos.set(pos.x - 3 * Math.sign(cdx), 0, pos.z + 1); else if (cd > 1.7) { cs = Math.min(21, (cd - 1.4) * 4.2); petPos.x += cdx / cd * cs * dt; petPos.z += cdz / cd * cs * dt; petFace += Math.atan2(Math.sin(Math.atan2(cdx, cdz) - petFace), Math.cos(Math.atan2(cdx, cdz) - petFace)) * ease(dt, 10); solid(petPos, 0.2); }
    pet.root.position.set(petPos.x, petPos.z > 4.3 && petPos.z < 9.7 ? -0.12 : 0, petPos.z); pet.root.rotation.y = petFace; pet.tick(dt, cs, time);

    /* football */
    const b = ball; const bx = b.p.x - pos.x, bz = b.p.z - pos.z, bd = Math.hypot(bx, bz);
    if (bd < 0.7 && speed > 0.5 && !b.wait) { const k = 5 + speed * 1.25; b.v.x = (bx / bd * 0.55 + vel.x / (speed + 0.01) * 0.75) * k; b.v.z = (bz / bd * 0.55 + vel.z / (speed + 0.01) * 0.75) * k; b.v.y = 1.6 + speed * 0.28; }
    b.v.y -= 15 * dt; b.p.addScaledVector(b.v, dt); if (b.p.y < 0.3) { b.p.y = 0.3; b.v.y = Math.abs(b.v.y) > 1.2 ? -b.v.y * 0.5 : 0; const fr = Math.exp(-dt * 0.9); b.v.x *= fr; b.v.z *= fr; }
    if (b.p.z < -3.2) { b.p.z = -3.2; b.v.z *= -0.6; } if (b.p.z > 3.9) { b.p.z = 3.9; b.v.z *= -0.6; } const px = b.p.x, pz = b.p.z; if (!(b.p.x > 15.9 && b.p.x < 17.4)) { solid(b.p, 0.28); if (b.p.x !== px) b.v.x *= -0.55; if (b.p.z !== pz) b.v.z *= -0.55; }
    if (!b.wait && b.p.x > 16.35 && b.p.x < 17.3 && b.p.z > -2.6 && b.p.z < 0.2 && b.p.y < 2 && b.v.x > 0) { b.score++; b.wait = 2.2; b.v.multiplyScalar(0.12); spawn(16.4, 1.1, -1.2, 80, 'goal'); shout(b.score === 1 ? 'Goal!' : b.score === 3 ? 'Hat-trick!' : `${b.score} goals`); }
    if (b.wait) { b.wait -= dt; if (b.wait <= 0) { b.wait = 0; b.p.set(b.home[0], 3, b.home[1]); b.v.set(0, 0, 0); } } if (b.p.x < -8 || b.p.x > 21) { b.p.set(b.home[0], 3, b.home[1]); b.v.set(0, 0, 0); }
    world.ballMesh.position.copy(b.p); world.ballMesh.rotation.z -= b.v.x * dt / 0.3; world.ballMesh.rotation.x += b.v.z * dt / 0.3;

    /* traffic waits for you */
    for (const [car, dir, v0, lane] of [[world.cars.rick, 1, 6.5, 5.9], [world.cars.truck, -1, 5, 8.3]]) { const gap = (pos.x - car.position.x) * dir, inWay = Math.abs(pos.z - lane) < 1.5 && gap > 0 && gap < 7, hold = open && (Math.abs(gap) < 17 || (gap > 0 && gap < 26)); car.userData.s = lerp(car.userData.s ?? v0, inWay ? 0 : hold ? (Math.abs(gap) < 17 ? 24 : 0) : v0, ease(dt, inWay ? 6 : 1.6)); car.position.x += car.userData.s * dir * dt; if (car.position.x * dir > 78) car.position.x = -78 * dir; car.position.y = -0.12 + Math.abs(Math.sin(time * 11 + lane)) * 0.022 * Math.min(1, car.userData.s); if (inWay && time > honk) { honk = time + 3; shout(dir > 0 ? 'Peep peep!' : 'HOOOONK'); } }

    if (!calm && Math.random() < dt * 7 && Math.abs(pos.x - world.steam[0]) < 26) spawn(...world.steam, 1, 'steam');
    bit.forEach((p, i) => { if (p.life > 0) { p.life -= dt / p.max; if (p.kind === 'goal') p.vy -= 11 * dt; p.x += p.vx * dt; p.y = Math.max(0.04, p.y + p.vy * dt); p.z += p.vz * dt; } const s = p.life > 0 ? p.size * (p.kind === 'goal' ? Math.min(1, p.life * 3) : Math.sin(Math.min(1, p.life) * Math.PI) + 0.1) : 0; mtx.compose(v.set(p.x || 0, p.y || -5, p.z || 0), qt.setFromEuler(eu.set(p.r + p.life * 9, p.r, p.life * 5)), sc.set(s, s * (p.kind === 'goal' ? 0.35 : 1), s)); bits.setMatrixAt(i, mtx); }); bits.instanceMatrix.needsUpdate = true;
    world.ticks.forEach(f => f(dt, time));
  };
  let shoutT = 0; const shout = t => { say.textContent = t; say.classList.add('on'); shoutT = 1.5; };
  const look = new T.Vector3(), dirv = new T.Vector3();
  const light = dt => {
    const t = timeAt(cam.x); su.t.value = t; su.time.value = time; pick(DAY.top, t, su.top.value); pick(DAY.mid, t, su.mid.value); pick(DAY.low, t, su.low.value);
    su.sun.value.set(lerp(-0.75, 0, smooth(t * 2)) + (t > 0.5 ? (t - 0.5) * 0.3 : 0) - 0.012 * (cam.x - 1.6) * (Math.abs(cam.x) < 20 ? 1 : 0), t < 0.5 ? lerp(0.95, 0.034, smooth(t * 2)) : lerp(0.034, -0.5, (t - 0.5) * 2), -1); su.moon.value.set(0.27, lerp(-0.4, portrait ? 0.1 : 0.072, smooth((t - 0.5) * 2)), -1);
    pick(DAY.mid, t, scene.fog.color).lerp(su.low.value, 0.62); renderer.setClearColor(scene.fog.color);
    pick(DAY.key, t, key.color); key.intensity = num(DAY.keyI, t); pick(DAY.fill, t, fill.color); fill.intensity = num(DAY.fillI, t); pick(DAY.sky, t, hemi.color); pick(DAY.gnd, t, hemi.groundColor); hemi.intensity = num(DAY.hemiI, t);
    dirv.set(num(DAY.dir.map(d => d[0]), t), num(DAY.dir.map(d => d[1]), t), num(DAY.dir.map(d => d[2]), t)).normalize(); const sx = Math.round(cam.x * 4) / 4; key.target.position.set(sx, 0, 0); key.position.copy(key.target.position).addScaledVector(dirv, 44); fill.target.position.set(cam.x, 1, 0); fill.position.set(cam.x + 5, 6, 20);
    const n = shared.night.value = smooth((t - 0.28) / 0.55); glow.position.set(pos.x + 0.8, 3, pos.z + 3.2); glow.intensity = n * 9; signs.forEach(s => { s.m.material.emissiveIntensity = lerp(s.day, s.glow, n); }); lit.forEach(m => m.material.color.setScalar(lerp(0.92, 1.12, n))); bloom.strength = lerp(0.12, 0.36, n);
    const c = clockAt(cam.x); if (c !== clockText) { clock.textContent = clockText = c; } document.documentElement.style.setProperty('--t', t.toFixed(3)); document.body.classList.toggle('dark', t > 0.6);
  };
  const film = dt => {
    const wide = !portrait && open; cam.x = lerp(cam.x, open ? lerp(pos.x, open.x, 0.7) : pos.x + clamp(vel.x, -8, 8) * 0.16, ease(dt, 4.5)); cam.side = lerp(cam.side, wide ? Math.min(4.6, 2.2 + W / 700) * (open.game ? 0.62 : 1) : 0, ease(dt, 4.5)); cam.zoom = lerp(cam.zoom, open ? (open.game || open.id === 'chess' || open.id === 'hello' ? 0.62 : 0.92) : 1, ease(dt, 3.6));
    const tall = pos.x < -31 && !open ? 1 : 0; cam.lift = lerp(cam.lift, tall, ease(dt, 2)); const D = (portrait ? 25 : 20.5) * cam.zoom, sway = calm ? 0 : Math.sin(time * 0.35) * 0.18, down = portrait && open ? 3.4 * cam.zoom : 0;
    camera.position.set(cam.x + cam.side + sway, (portrait ? 8.6 : 6.9) * lerp(1, cam.zoom, 0.85) - down * 0.6 + cam.lift * 0.9, 1.2 + D + cam.lift * 3); look.set(cam.x + cam.side, (open && open.game ? 1.75 : open && (open.id === 'chess' || open.id === 'hello') ? 1.5 : 3.05) - down + cam.lift * 2.1, -2); camera.lookAt(look); dome.position.copy(camera.position);
  };
  const ui = dt => {
    near = null; let nd = 1e9; if (!open) for (const p of PLACES) if (p.r) { const d = Math.hypot(pos.x - p.x, pos.z - (p.z + 0.9)); if (d < p.r && d < nd) { nd = d; near = p; } }
    for (const { p, el } of tags) { const d = Math.abs(p.x - cam.x), vis = !open && near !== p && !(p.id === 'arcade' && d < 10.5) && d < (portrait ? 13 : 24); if (vis) { const [x, y] = project(p.x, p.y, p.z); const half = el.offsetWidth / 2 + 10; el.style.transform = `translate(${clamp(x, half, W - half)}px,${Math.max(y, portrait ? 150 : 108)}px) translate(-50%,-100%)`; if (x < -40 || x > W + 40) el.classList.remove('on'); else el.classList.add('on'); } else el.classList.remove('on'); }
    act.classList.toggle('on', !!near && !goal?.then); if (near) { const n = near.game ? `Play ${near.name}` : near.name; if (act.dataset.n !== n) { act.dataset.n = n; $('b', act).textContent = n; } const [x, y] = project(pos.x, 2.35, pos.z); act.style.transform = `translate(${clamp(x, 110, W - 110)}px,${y}px) translate(-50%,-100%)`; }
    if (shoutT > 0) { shoutT -= dt; if (shoutT <= 0) say.classList.remove('on'); }
    document.querySelectorAll('#stops [data-go]').forEach(b => { const p = PLACES.find(q => q.id === b.dataset.go); const on = Math.abs(p.x - pos.x) < (p.id === 'arcade' ? 9.5 : p.id === 'chess' || p.id === 'hello' ? 3 : 4.6); if (on !== b.hasAttribute('data-here')) { b.toggleAttribute('data-here', on); if (on && portrait) b.parentNode.scrollTo({ left: b.offsetLeft - (b.parentNode.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }); } });
  };
  const frame = now => {
    requestAnimationFrame(frame); if (plainOpen() || document.hidden) { last = now; return; }
    const raw = (now - last) / 1000; last = now; const dt = clamp(raw, 0.001, 0.045); time += dt; step(dt); film(dt); light(dt); ui(dt); comp.render();
    if (++frames === 3) { document.body.classList.add('ready'); loadScreens(); } // steady the frame rate on slower machines
    if (frames > 40) { slow = lerp(slow, raw, 0.04); if (frames % 45 === 0 && slow > 0.024 && dpr > 1) { dpr = Math.max(1, dpr - 0.35); size(); slow = 0.016; } else if (frames % 90 === 0 && slow > 0.032 && bloom.enabled) { bloom.enabled = false; slow = 0.016; } }
  };
  cam.x = pos.x; film(1); light(1); requestAnimationFrame(frame); if (jump) setTimeout(() => { aimAt = jump.game ? 2.4 : 0.55; show(jump); }, 500);
  window.__street = { pos, ball, cam, tune, go: id => go(PLACES.find(p => p.id === id)), get open() { return open?.id; }, get score() { return ball.score; }, get slow() { return slow; }, get dpr() { return dpr; }, info: renderer.info, raw: { scene, camera, renderer, comp, dome, su, world, light: () => light(0), me, pet } };
};

/* ---------- mate in two ---------- */
const puzzle = root => {
  const start = { g1: 'K', e6: 'Q', h6: 'N', h8: 'k', d8: 'r', g7: 'p', h7: 'p' }, glyph = { K: '♚', Q: '♛', N: '♞', R: '♜', k: '♚', r: '♜', p: '♟' }, names = { K: 'White king', Q: 'White queen', N: 'White knight', k: 'Black king', r: 'Black rook', p: 'Black pawn' };
  let at = { ...start }, stage = 0, from = null; const board = $('.board', root), msg = $('.msg', root), sq = {};
  const draw = () => { for (const k in sq) { const p = at[k]; sq[k].textContent = p ? glyph[p] + '\uFE0E' : ''; sq[k].className = `${(k.charCodeAt(0) + Number(k[1])) % 2 ? 'l' : 'd'}${p ? (p < 'a' ? ' w' : ' b') : ''}${from === k ? ' from' : ''}`; sq[k].setAttribute('aria-label', `${k}${p ? ', ' + names[p] : ''}`); } };
  board.replaceChildren(); for (let r = 8; r > 0; r--) for (const f of 'abcdefgh') { const b = document.createElement('button'); b.type = 'button'; sq[f + r] = b; board.append(b); b.addEventListener('click', () => tap(f + r)); }
  const tap = k => {
    if (stage > 1) return; if (at[k] && at[k] < 'a') { from = from === k ? null : k; return draw(); } if (!from) return;
    const m = from + k; from = null;
    if (stage === 0 && m === 'e6g8') { delete at.e6; at.g8 = 'Q'; msg.textContent = 'The queen? Really? Black has to take it.'; draw(); setTimeout(() => { delete at.d8; at.g8 = 'r'; stage = 1; draw(); msg.textContent = 'Now finish it.'; }, 750); stage = 0.5; }
    else if (stage === 1 && m === 'h6f7') { delete at.h6; at.f7 = 'N'; stage = 2; draw(); msg.textContent = 'Checkmate. A king buried by its own pieces.'; }
    else { msg.textContent = 'Not that one. Black gets away.'; draw(); }
  };
  draw();
};
document.querySelectorAll('#page .puzzle').forEach(puzzle);

const ok = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
if (ok && !/[?&]plain/.test(location.search)) { document.body.classList.add('world'); $('#page').hidden = true; start().catch(e => { console.error(e); document.body.classList.remove('world'); $('#page').hidden = false; }); }
