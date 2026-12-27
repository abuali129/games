'use strict';
// The world, the hero, the guardians, the forces of nature. Rooms are in rooms.js, menus and controls in main.js.
const canvas = document.getElementById('game'), $ = id => document.getElementById(id);
const gl = new T.WebGLRenderer({ canvas, antialias: !CHEAP, powerPreference: 'high-performance' });
gl.shadowMap.enabled = !CHEAP; gl.shadowMap.type = T.PCFShadowMap;
const world = new T.Scene(), cam = new T.PerspectiveCamera(42, 16 / 9, .5, 90);
const hemi = new T.HemisphereLight(0xfff0dc, 0x6a5080, 1.9), sun = new T.DirectionalLight(0xffe8c8, 2.3); world.add(hemi, sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 50 }); sun.shadow.bias = -.002; sun.shadow.normalBias = .03;
world.fog = new T.Fog(0x2a1c38, 24, 52); world.background = new T.Color(0x2a1c38);
let quality = 1;
function fit() { gl.setPixelRatio(CHEAP ? .5 : Math.min(devicePixelRatio || 1, 2) * quality); gl.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }
addEventListener('resize', fit); fit();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), ease = k => k * k * (3 - 2 * k);
const turn = (a, b, k) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return a + d * k; };

// ---- small flying bits ------------------------------------------------------------------
const BITS = 280, bitMesh = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshLambertMaterial(), BITS), bits = [];
bitMesh.frustumCulled = false; bitMesh.instanceMatrix.setUsage(T.DynamicDrawUsage); for (let i = 0; i < BITS; i++) { bits.push({ l: 0 }); bitMesh.setColorAt(i, COL.set(0xffffff)); } world.add(bitMesh); let bitI = 0;
function burst(x, y, z, c, n = 12, sp = 4, gr = 12, size = .13, up = 1) {
  for (let i = 0; i < n; i++) { const b = bits[bitI], a = Math.random() * PI * 2, v = sp * (.4 + Math.random() * .7); Object.assign(b, { x, y, z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: v * up * (.5 + Math.random()), g: gr, l: .5 + Math.random() * .5, s: size * (.5 + Math.random()), r: Math.random() * 6 }); bitMesh.setColorAt(bitI, COL.set(c).multiplyScalar(.85 + Math.random() * .3)); bitI = (bitI + 1) % BITS; }
  bitMesh.instanceColor.needsUpdate = true;
}
function stream(x, z, dx, dz, c = 0xf0cf90, y = .5) { const b = bits[bitI]; Object.assign(b, { x, y: y + Math.random() * .8, z, vx: dx, vz: dz, vy: .4, g: .6, l: .9, s: .05 + Math.random() * .06, r: 0 }); bitMesh.setColorAt(bitI, COL.set(c)); bitI = (bitI + 1) % BITS; bitMesh.instanceColor.needsUpdate = true; }
function bitsStep(dt) {
  for (let i = 0; i < BITS; i++) { const b = bits[i]; if (b.l > 0) { b.l -= dt; b.vy -= b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < .06) { b.y = .06; b.vy *= -.3; b.vx *= .8; b.vz *= .8; } b.r += dt * 6; M4.compose(V1.set(b.x, b.y, b.z), Q.setFromEuler(EU.set(b.r, b.r, 0)), V2.setScalar(b.s * Math.min(1, b.l * 4))); } else M4.makeScale(0, 0, 0); bitMesh.setMatrixAt(i, M4); }
  bitMesh.instanceMatrix.needsUpdate = true;
}

// ---- the room we are in ---------------------------------------------------------------------
let R = null, H = null, S = null, shake = 0, cutS = null, fadeT = 0, fadeTo = null;
const solid = (x, z, hx, hz, o = {}) => { const s = { x, z, hx, hz, on: true, ...o }; R.solids.push(s); return s; };
const add = m => (R.g.add(m), m);
const every = fn => { R.ups.push(fn); return fn; };
const after = (t, fn) => { const f = dt => { if ((t -= dt) <= 0) { f.dead = true; fn(); } }; R.ups.push(f); };
const over = (t, run, end) => { let k = 0; const f = dt => { k = Math.min(1, k + dt / t); run(k); if (k >= 1) { f.dead = true; end && end(); } }; R.ups.push(f); };
function pushOut(b, r) { let hit = false; for (const s of R.solids) { if (!s.on || (s.low && b.fly)) continue; const cx = clamp(b.x, s.x - s.hx, s.x + s.hx), cz = clamp(b.z, s.z - s.hz, s.z + s.hz), dx = b.x - cx, dz = b.z - cz, d = Math.hypot(dx, dz); if (d >= r) continue; hit = true; if (d > 1e-4) { b.x = cx + dx / d * r; b.z = cz + dz / d * r; } else { const l = b.x - s.x + s.hx, q = s.x + s.hx - b.x, u = b.z - s.z + s.hz, w = s.z + s.hz - b.z, m = Math.min(l, q, u, w); if (m === l) b.x = s.x - s.hx - r; else if (m === q) b.x = s.x + s.hx + r; else if (m === u) b.z = s.z - s.hz - r; else b.z = s.z + s.hz + r; } } return hit; }
function free(o) { o.traverse(m => { if (m.geometry && m !== bitMesh) m.geometry.dispose(); if (m.material && m.material !== MAT && m.material !== GLOW) m.material.dispose(); }); }

function wall(x, z, w, h, d, c = C.wall) { // a run of fitted stones
  const p = [], long = w >= d, L = long ? w : d, n = Math.max(1, Math.round(L / 1.9)), rows = Math.max(1, Math.round(h / .85));
  for (let r = 0; r < rows; r++) for (let i = 0; i < n + (r % 2); i++) { const u = L / n, o = r % 2 ? -.5 : 0; let a = (i + o) * u, b = a + u; a = Math.max(0, a); b = Math.min(L, b); if (b - a < .15) continue; const m = (a + b) / 2 - L / 2, k = hash(m, r, x + z); p.push(P(geo('block' + (k * 97 | 0) % 4), c, x + (long ? m : 0), (r + .5) * h / rows, z + (long ? 0 : m), 0, (long ? 0 : PI / 2) + (k > .5 ? PI : 0), 0, [(b - a - .02) / 1.9, (h / rows - .02) / .82, ((long ? d : w) + k * .1) / 1.2], .1)); }
  return add(mk(p));
}
function shell(w, d, o = {}) { // floor, walls, exit door
  const c = o.c || C.wall, f = o.floor || 0xcfb288, fl = [], n = Math.ceil(w / 2.1), m = Math.ceil(d / 2.1);
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const x = (i + .5) * w / n - w / 2, z = (j + .5) * d / m - d / 2, k = hash(i, j, w); if (o.hole && o.hole(x, z)) continue; fl.push(P(geo('tile' + (k * 53 | 0) % 3), f, x, -.15 - k * .035, z, 0, k > .5 ? PI : 0, 0, [(w / n - .04) / 2, 1, (d / m - .04) / 2], .09)); }
  const g = mk(fl); g.castShadow = false; add(g); const under = mk([P(box(w + 6, .2, d + 6), o.under || 0x5a3c34, 0, -.42, 0)]); under.castShadow = false; add(under);
  const H1 = 3.2; wall(-w / 2 - .6, 0, 1.2, H1, d + 2.4, c); wall(w / 2 + .6, 0, 1.2, H1, d + 2.4, c); const s = (w - 3.4) / 2; wall(-w / 2 + s / 2, -d / 2 - .6, s, H1, 1.2, c); wall(w / 2 - s / 2, -d / 2 - .6, s, H1, 1.2, c); wall(0, d / 2 + .5, w, .7, 1, c);
  solid(-w / 2 - 1, 0, 1, d); solid(w / 2 + 1, 0, 1, d); solid(-w / 2 + s / 2, -d / 2 - 1, s / 2, 1); solid(w / 2 - s / 2, -d / 2 - 1, s / 2, 1); solid(0, d / 2 + 1, w, 1);
  const p = []; for (const sx of [-1, 1]) { p.push(P(geo('pillar'), c, sx * 2, 0, -d / 2 + .15, 0, 0, 0, [.92, 1.02, .92])); for (let z = -d / 2 + 4; z < d / 2 - 2; z += 5.5) p.push(P(geo('pillar'), c, sx * (w / 2 - .1), 0, z, 0, 0, 0, [1, 1.03, 1])); } p.push(P(geo('lintel'), c, 0, 0, -d / 2 - .1)); add(mk(p));
  for (const sx of [-1, 1]) { solid(sx * 2, -d / 2 + .15, .3, .3); }
  const door = add(bl('door')); door.position.set(0, 0, -d / 2 - .45); R.door = door; R.doorS = solid(0, -d / 2 - .6, 1.7, .6);
  if (!o.noLamps) for (const q of o.lamps || [[-w / 2 + 1.2, d / 2 - 3], [w / 2 - 1.2, d / 2 - 3], [-w / 2 + 1.2, -d / 2 + 1.2], [w / 2 - 1.2, -d / 2 + 1.2]]) { const l = add(lampFig()); l.position.set(q[0], 0, q[1]); solid(q[0], q[1], .25, .25); }
  const rub = []; for (let i = 0; i < 16; i++) { const a = hash(i, w, 1), b = hash(i, d, 2), sx = i % 2 ? 1 : -1; rub.push(boulder(.17 + a * .2, c, i, sx * (w / 2 - .5 - a * .5), .1, (b - .5) * (d - 3)), P(geo('rock_dune'), WH, sx * (w / 2 - .2), 0, (a - .5) * (d - 2), 0, i, 0, [.45 + b * .5, .1, 1.1])); } const rm = mk(rub); rm.castShadow = false; add(rm);
}
function openDoor() { if (R.open) return; R.open = true; sfx('door'); shake = .35; const y = R.door.position.y; over(1.3, k => { R.door.position.y = y + ease(k) * 3.1; if (Math.random() < .5) burst((Math.random() - .5) * 3, .2, -R.d / 2 + .3, 0xe0bd88, 1, 1.5); }, () => { R.doorS.on = false; }); R.arrow = { x: 0, z: -R.d / 2 }; }
function pot(x, z) { const m = add(potFig()); m.position.set(x, 0, z); const s = solid(x, z, .28, .28); R.hits.push({ x, z, r: .4, hit() { if (this.dead) return; this.dead = true; s.on = false; R.g.remove(m); burst(x, .4, z, 0xc4643c, 12, 3.5); sfx('pot'); if (rng() < tune.heart_chance) drop(x, z); } }); }
function drop(x, z) { const m = add(grp(x, .1, z)); m.add(ITEM.heart(), glow(0x9aff6a, 1.5, 0, .5, 0, .5)); let t = 0; every(function f(dt) { t += dt; m.position.y = .15 + Math.sin(t * 4) * .08; m.rotation.y = t * 2; if (t > .3 && dist(H, m.position) < .9 && S.hp < tune.hearts) { S.hp = Math.min(tune.hearts, S.hp + 1); f.dead = true; R.g.remove(m); sfx('heart'); hud(); } }); }
function mark(x, z, r = .8) { const m = add(flat(new T.RingGeometry(r * .82, r, 26), C.teal, .8, .07)); m.position.x = x; m.position.z = z; const o = { x, z, off() { m.visible = false; o.dead = true; if (R.arrow === o) R.arrow = null; } }; let t = 0; every(dt => { t += dt; m.scale.setScalar(1 + Math.sin(t * 4) * .1); }); R.arrow = o; return o; }
function stand(x, z, id, name, then) { // something to take: stops play for a beat
  const g = add(grp(x, 0, z)); g.add(bl('stand')); const it = ITEM[id](), gl2 = glow(C.teal, 2.6, 0, 1.4, 0, .6); it.position.y = 1; g.add(it, gl2); const s = solid(x, z, .42, .42), mk0 = mark(x, z, 1.1); let t = 0, got = false;
  every(function f(dt) { t += dt; it.rotation.y = t; it.position.y = 1 + Math.sin(t * 2.4) * .07; if (!got && dist(H, { x, z }) < 1.35 && !cutS && H.st !== 'roll') { got = true; f.dead = true; g.remove(gl2); mk0.off(); g.remove(it); H.hold = it; H.f.g.add(it); it.position.set(0, 1.95, 0); H.st = 'hold'; H.t = 1.7; H.a = 0; sfx('get'); if (id === 'sword') S.sword = true; else if (!S.tools.includes(id)) S.tools.push(id); if (id !== 'sword') S.tool = id; $('item').textContent = name; $('learn').className = ''; $('item').className = 'on'; hud(); H.then = () => { H.f.g.remove(it); $('item').className = ''; save(); then && then(); }; } });
}
function spikes(x, z, w, d, off = 0) { // come up on a beat, with a rattle first
  const g = add(grp(x, 0, z)), base = mk([P(slab(w, .08, d, .03), 0x6b4a3f, 0, .02, 0)]), holes = [], sp = []; for (let i = 0; i < Math.round(w / .5); i++) for (let j = 0; j < Math.round(d / .5); j++) (sp.push(P(geo('spike'), WH, (i + .5) * .5 - w / 2, -.36, (j + .5) * .5 - d / 2, 0, i + j)), holes.push(P(cyl(.16, .16, .02, 8), 0x1c1018, (i + .5) * .5 - w / 2, .07, (j + .5) * .5 - d / 2))); const m = mk(sp); const hm = mk(holes); hm.castShadow = false; g.add(hm); base.castShadow = false; g.add(base, m); let t = off;
  every(dt => { t = (t + dt) % 3; const y = t < 1.5 ? -.5 : t < 1.9 ? -.3 + Math.sin(t * 60) * .04 : t < 2.7 ? .34 : -.5; m.position.y = y; if (y > .2 && Math.abs(H.x - x) < w / 2 + .15 && Math.abs(H.z - z) < d / 2 + .15) hurt(H.x - (H.x - x) * .1, z + (H.z > z ? -1 : 1)); });
  R.haz.push({ x, z, hx: w / 2, hz: d / 2, up: () => t > 1.4 && t < 2.8 });
}

// ---- rocks that only the right force can open ------------------------------------------------
const WRONG = {
  crack: { acid: 'الحمض لا يذيب هذا الصخر، لكن فيه شقًا!', wind: 'الريح لا تحرّك صخرًا بهذا الحجم.' },
  basalt: { acid: 'هذا الصخر الداكن لا يذوب بالحمض، لكن فيه شقًا!', wind: 'الريح لا تحرّك صخرًا بهذا الحجم.' },
  lime: { root: 'لا يوجد شق تدخل منه الجذور.', frost: 'لا يوجد شق يدخل منه الماء.', wind: 'الريح لا تحرّك صخرًا بهذا الحجم.' },
  dune: { root: 'هذا رمل مفكك، لا صخر يُكسر.', frost: 'هذا رمل مفكك، لا صخر يُكسر.', acid: 'الحمض لا يحرّك الرمل.' },
};
function blocker(type, x, z, w, h, d, o = {}) {
  const look = type === 'thick' ? 'crack' : type, m = add(mk(ROCKS[look](w, h, d, o.c))); m.position.set(x, 0, z); const s = solid(x, z, w / 2, d / 2), b = { x, z, hx: w / 2, hz: d / 2, type, m, s, wet: false, left: type === 'thick' ? 2 : 1, busy: false, hits: 0 };
  const done = () => { b.dead = true; s.on = false; R.g.remove(m); if (b.extra) R.g.remove(b.extra); shake = Math.max(shake, .3); o.then && o.then(); };
  const smash = c => { sfx('break'); for (let i = 0; i < 3; i++) burst(x + (i - 1) * w * .3, h * .5, z, c, 14, 5, 14, .24); done(); };
  b.use = tool => {
    if (b.busy || b.dead) return true; const y = h * .5;
    if (tool === 'tree') { say('الأشجار تُزرع في التربة.'); return true; }
    if (look === 'crack' || look === 'basalt') {
      if (tool === 'root') {
        if (R.cold) { say('البذور لا تنمو في هذا البرد.'); sfx('no'); return true; }
        b.busy = true; sfx('grow'); const v = b.extra = add(grp(x, 0, z + d * .55)), vs = []; for (let i = 0; i < 7; i++) { const a = (i - 3) * .32, q = grp(a * w * .22, h * .38, 0); const vn = at(bl('vine'), 0, 0, 0, 1.15 + (i % 3) * .3); vn.rotation.z = (i - 3) * -.5; if (i % 2) vn.scale.x *= -1; q.add(vn); v.add(q); vs.push(q); }
        over(1.5, k => { vs.forEach((q, i) => q.scale.setScalar(Math.max(.01, clamp(k * 2.2 - i * .12, 0, 1) * 1.15))); m.position.x = x + (k > .6 ? Math.sin(k * 90) * .05 : 0); m.scale.x = 1 + Math.max(0, k - .5) * .12; }, () => smash(o.c || (look === 'basalt' ? C.basalt : 0xb0855a))); return true;
      }
      if (tool === 'frost') {
        if (!b.wet) { b.wet = true; sfx('water'); b.extra = add(crackFill(look, w, h, d)); b.extra.position.set(x, 0, z); burst(x, y, z + d * .6, C.water, 10, 2); say('امتلأ الشق بالماء. استعمل القارورة مرة أخرى ليتجمّد!'); return true; }
        b.busy = true; sfx('ice'); b.extra.material = new T.MeshBasicMaterial({ color: 0xf2fdff }); over(1.1, k => { b.extra.scale.setScalar(1 + k * .07); m.position.x = x + (k > .5 ? Math.sin(k * 80) * .05 : 0); }, () => { if (--b.left > 0) { R.g.remove(b.extra); b.extra = null; b.wet = false; b.busy = false; m.scale.set(1.04, 1.02, 1); shake = .2; sfx('break'); burst(x, y, z + d / 2, 0xb0855a, 14, 4); say('كبر الشق، والصخر سميك. مرة أخرى!'); } else smash(0xb8c8d8); }); return true;
      }
    }
    if (look === 'lime' && tool === 'acid') { b.busy = true; sfx('fizz'); const cl = add(ITEM.acid()); cl.scale.setScalar(2.4); cl.position.set(x, h + .6, z); over(1.9, k => { m.scale.set(1 - k * .25, 1 - k * .97, 1 - k * .25); if (Math.random() < .7) { burst(x + (Math.random() - .5) * w, h * (1 - k), z + (Math.random() - .5) * d, k > .5 ? C.lime : C.acid, 1, 1.6, 3); } }, () => { R.g.remove(cl); done(); }); return true; }
    if (look === 'dune' && tool === 'wind') { b.busy = true; b.hits++; const n = o.blows || 2, a = 1 - (b.hits - 1) / n, c = 1 - b.hits / n, dx = Math.sin(H.a), dz = Math.cos(H.a); over(.8, k => { m.scale.set(1, Math.max(.02, lerp(a, c, k)), 1); for (let i = 0; i < 2; i++) stream(x + (Math.random() - .5) * w, z + (Math.random() - .5) * d, dx * 8, dz * 8); }, () => { b.busy = false; if (b.hits >= n) done(); }); return true; }
    sfx('no'); H.miss = (H.miss || 0) + 1; S.wrong++; burst(x, y, z + d / 2, 0x998877, 5, 1.6); say(WRONG[look][tool]); return true;
  };
  R.things.push(b); return b;
}

// ---- story lines and lessons --------------------------------------------------------------------
let sayT = 0, learnT = 0, goalT = 0;
function say(t) { if (!t) return; $('say').textContent = t; $('say').className = 'on'; sayT = 3.6; }
function learn(id, t) { if (!S.learned.includes(id)) S.learned.push(id); $('learn').textContent = LESSON[id]; $('learn').className = 'on'; learnT = 7; $('say').className = ''; sfx('learn'); save(); }
function goal(t) { $('goal').textContent = t; $('goal').className = 'on'; goalT = 9; R.goal = t; }
// One thing to read at a time: films and new tools hold the messages back, and on a small screen the task waits for the lesson line.
const smallScreen = () => innerHeight < 460 || innerWidth < innerHeight;
function textStep(dt) {
  if (cutS) return; const got = $('item').className === 'on';
  if (!got && (sayT -= dt) < 0) $('say').className = ''; if (!got && (learnT -= dt) < 0) $('learn').className = '';
  const wait = got || (smallScreen() && $('learn').className === 'on'); if (!wait && (goalT -= dt) < 0) $('goal').className = '';
  $('mid').className = (got ? 'got ' : '') + (wait ? 'wait1' : '');
}
// a short film: shots = [{t, eye, at, eye2, at2, text, start, run}]
function cut(shots, done) { cutS = { shots, i: -1, t: 0, done }; document.body.classList.add('film'); $('say').className = $('goal').className = $('learn').className = ''; nextShot(); }
function nextShot() { const c = cutS; if (c.i >= 0 && c.shots[c.i].end) c.shots[c.i].end(); if (++c.i >= c.shots.length) { cutS = null; document.body.classList.remove('film'); $('cap').className = ''; camSnap = true; c.done && c.done(); return; } const s = c.shots[c.i]; c.t = 0; $('cap').textContent = s.text || ''; $('cap').className = s.text ? 'on' : ''; s.start && s.start(); }
function filmStep(dt) { const c = cutS, s = c.shots[c.i]; c.t += dt; s.run && s.run(Math.min(1, c.t / s.t), dt); if (c.t >= s.t || (c.t > .5 && (pressed('Space') || pressed('KeyJ') || pressed('Enter')))) nextShot(); }
function thiefRun(pts, t, text) { // the shadow slips out of the door
  let f; return { t, text, eye: [0, 9, pts[0][1] + 11], at: [0, .5, pts[0][1] - 1], start() { f = FIG.thief(); f.orb = glow(0xffd75a, 1.8, 0, 1.1, .7, 1); f.b.add(f.orb); add(f.g); sfx('wind'); R.door.position.y = 3; }, run(k) { const u = k * (pts.length - 1), i = Math.min(pts.length - 2, u | 0), q = u - i; f.g.position.set(lerp(pts[i][0], pts[i + 1][0], q), .2 + Math.sin(k * 20) * .12, lerp(pts[i][1], pts[i + 1][1], q)); f.g.rotation.y = Math.atan2(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); f.rings.forEach((r, n) => { r.rotation.z = k * t * (9 - n); }); stream(f.g.position.x, f.g.position.z, 0, 3, 0x7a62a8); R.door.position.y = k > .85 ? 3 * (1 - (k - .85) / .15) : 3; }, end() { R.g.remove(f.g); R.door.position.y = 0; sfx('slam'); shake = .4; } };
}

// ---- the hero ------------------------------------------------------------------------------
function heroNew(x, z) { if (H) world.remove(H.f.g); const f = heroFig(); world.add(f.g); H = { f, x, z, a: PI, st: 'go', t: 0, inv: 0, sw: 0, rw: 0, walk: 0, vx: 0, vz: 0, px: 0, pz: 0, tw: 0, swing: null, miss: 0 }; f.arc = flat(new T.RingGeometry(.7, 2, 20, 1, -PI * .42, PI * .84), 0xffffff, 0, .8); f.arc.rotation.z = 0; f.arcP = grp(); f.arcP.add(f.arc); world.add(f.arcP); f.sword.visible = S.sword; }
function hurt(fx, fz, n = 1) { if (S.won || H.inv > 0 || H.st === 'roll' || H.st === 'hold' || H.st === 'down' || cutS) return false; S.hp -= n; H.inv = tune.safe_time; const d = Math.hypot(H.x - fx, H.z - fz) || 1; H.px = (H.x - fx) / d * 7; H.pz = (H.z - fz) / d * 7; shake = .3; sfx('hurt'); burst(H.x, .8, H.z, C.red, 8, 3); hud(); if (S.hp <= 0) { H.st = 'down'; H.t = 1.3; S.falls++; sfx('down'); } return true; }
function near(tool) { let best = null, bd = 1.9; for (const t of R.things) { if (t.dead || !t.use) continue; const hx = t.hx || .2, hz = t.hz || .2, cx = clamp(H.x, t.x - hx, t.x + hx), cz = clamp(H.z, t.z - hz, t.z + hz), d = Math.hypot(H.x - cx, H.z - cz) - (t.reach || 0); if (d < bd) { bd = d; best = t; } } return best; }
function actNear() { let c = null, cd = 1.7; if (!R.foes.some(e => !e.dead && dist(e, H) - e.r < 2.2)) for (const t of R.things) if (t.act && !t.dead && dist(t, H) < cd + (t.reach || 0)) { c = t; cd = dist(t, H); } return c; }
function useTool() {
  const id = S.tool; if (!id || H.tw > 0) return; H.tw = .55; const t = near(id); if (t) H.a = Math.atan2(t.x - H.x, t.z - H.z); H.f.arm[0].rotation.x = -2.2; H.cast = .35;
  const fx = H.x + Math.sin(H.a) * 1.3, fz = H.z + Math.cos(H.a) * 1.3;
  if (id === 'wind') { sfx('horn'); for (let i = 0; i < 22; i++) { const s = (Math.random() - .5) * .9; stream(H.x + Math.sin(H.a) * .6, H.z + Math.cos(H.a) * .6, Math.sin(H.a + s) * 10, Math.cos(H.a + s) * 10, 0xfff2d0); } for (const f of R.foes) if (!f.boss && dist(f, H) < 5) { const a = Math.atan2(f.x - H.x, f.z - H.z); if (Math.cos(a - H.a) > .5) { f.px = Math.sin(a) * 11; f.pz = Math.cos(a) * 11; } } }
  if (t && t.use(id)) return;
  if (id === 'root') { sfx('grow'); const m = add(mk([P(cone(.08, .5, 5), C.leaf, 0, .25, 0, 0, 0, .3), P(cone(.08, .42, 5), C.leaf2, .1, .2, 0, 0, 0, -.5)])); m.position.set(fx, 0, fz); over(2.2, k => m.scale.setScalar(Math.sin(k * PI) + .01), () => R.g.remove(m)); }
  if (id === 'frost') { sfx('ice'); burst(fx, .5, fz, C.ice, 16, 3.5); for (const f of R.foes) if (!f.boss && dist(f, H) < 3) f.ice = 2.2; }
  if (id === 'acid') { sfx('fizz'); burst(fx, 1.2, fz, C.acid, 14, 1.6); }
  if (id === 'tree') say('تحتاج الشجرة إلى تربة.');
}
function heroStep(dt) {
  const f = H.f, i = inp(); H.inv -= dt; H.sw -= dt; H.rw -= dt; H.tw -= dt; H.cast = (H.cast || 0) - dt; H.px *= Math.pow(.002, dt); H.pz *= Math.pow(.002, dt); let mx = 0, mz = 0; const l = Math.hypot(i.x, i.z);
  if (H.st === 'hold') { if ((H.t -= dt) <= 0) { H.st = 'go'; const t = H.then; H.then = null; t && t(); } }
  else if (H.st === 'down') { f.body.rotation.x = Math.max(-1.5, f.body.rotation.x - dt * 5); if ((H.t -= dt) <= 0 && !fadeTo) go(S.room); }
  else if (H.st === 'roll') { mx = Math.sin(H.a) * tune.roll_speed; mz = Math.cos(H.a) * tune.roll_speed; if ((H.t -= dt) <= 0) H.st = 'go'; }
  else {
    if (l > .15) { const a = Math.atan2(i.x, i.z); if (!H.swing) H.a = turn(H.a, a, 1 - Math.pow(.000001, dt)); const v = tune.speed * Math.min(1, l) * (H.swing ? .45 : 1) * (H.slow > 0 ? .6 : 1); mx = i.x / l * v; mz = i.z / l * v; H.walk += dt * v * 2.1; }
    if (pressed('KeyK') || pressed('ShiftLeft')) { if (H.rw <= 0) { if (l > .15) H.a = Math.atan2(i.x, i.z); H.st = 'roll'; H.t = tune.roll_time; H.rw = tune.roll_wait + tune.roll_time; H.swing = null; sfx('roll'); burst(H.x, .1, H.z, 0xe0bd88, 6, 2); } }
    else if (pressed('KeyJ') || pressed('Space')) { const c = actNear(); if (!(c && c.act())) if (S.sword && H.sw <= 0) { H.sw = tune.sword_wait; H.swing = { t: 0, hit: new Set() }; let b = null, bd = 3; for (const e of [...R.foes, ...R.hits]) if (!e.dead && dist(e, H) - (e.r || 0) < bd) { bd = dist(e, H) - (e.r || 0); b = e; } if (b && (l < .15 || Math.cos(Math.atan2(b.x - H.x, b.z - H.z) - H.a) > 0)) H.a = Math.atan2(b.x - H.x, b.z - H.z); sfx('swing'); } }
    else if (pressed('KeyL') || pressed('KeyE')) useTool();
  }
  if (R.push && H.st !== 'hold') { mx += R.push.x; mz += R.push.z; }
  H.vx = mx; H.vz = mz; H.x += (mx + H.px) * dt; H.z += (mz + H.pz) * dt; pushOut(H, .38); pushOut(H, .38);
  if (H.swing) { const w = H.swing; w.t += dt / .24; const k = Math.min(1, w.t); f.arm[1].rotation.set(-1.45, 0, 0); f.body.rotation.y = lerp(1.35, -1.35, ease(k)); f.arc.material.opacity = .55 * (1 - k); for (const e of [...R.foes, ...R.hits]) { if (e.dead || w.hit.has(e)) continue; const d = dist(e, H) - (e.r || 0), a = Math.atan2(e.x - H.x, e.z - H.z); if (d < tune.sword_reach - .4 && (d < .5 || Math.cos(a - H.a) > .1)) { w.hit.add(e); e.hit(1); } } if (k >= 1) { H.swing = null; f.body.rotation.y = 0; } }
  else { f.arc.material.opacity = 0; const g = H.st === 'go' && l > .15 ? Math.sin(H.walk) : 0; f.limb[0].rotation.x = g * .9; f.limb[1].rotation.x = -g * .9; if (H.st === 'hold') { f.arm[0].rotation.x = f.arm[1].rotation.x = -PI; } else { f.arm[1].rotation.x = g * .7 - .1; if (H.cast <= 0) f.arm[0].rotation.x = -g * .7; } f.body.position.y = .62 + Math.abs(g) * .06; f.body.rotation.y = 0; if (H.st !== 'down') f.body.rotation.x = H.st === 'roll' ? f.body.rotation.x + dt * PI * 2 / tune.roll_time : l > .15 ? .12 : 0; }
  f.tail.rotation.x = -.5 + Math.min(.55, Math.hypot(mx, mz) * .1) + Math.sin(S.t * 9) * .08; f.g.position.set(H.x, 0, H.z); f.g.rotation.y = H.a; f.arcP.position.set(H.x, .75, H.z); f.arcP.rotation.y = H.a - PI / 2; f.g.visible = !(H.inv > 0 && H.st !== 'down' && Math.floor(H.inv * 14) % 2);
  if (R.open && H.z < -R.d / 2 - .35 && !fadeTo && H.st !== 'down') go(S.room + 1);
}

// ---- the guardians --------------------------------------------------------------------------------
const HP = { crawler: 2, spitter: 2, roller: 3, stomper: 4 };
function foe(k, x, z, o = {}) {
  const f = { k, x, z, a: 0, st: 'wake', t: .7, hp: HP[k] || 1, px: 0, pz: 0, flash: 0, ice: 0, n: 0, ...FIG[k](), ...o }; f.mat = MAT.clone(); f.g.traverse(m => { if (m.material === MAT) m.material = f.mat; }); add(f.g); f.g.position.set(x, 0, z); f.a = Math.atan2(H.x - x, H.z - z);
  if (k !== 'hot' && k !== 'storm') f.hit = n => { if (f.dead) return; f.hp -= n; f.flash = .15; const d = dist(f, H) || 1, w = k === 'stomper' ? 4 : 9; f.px = (f.x - H.x) / d * w; f.pz = (f.z - H.z) / d * w; sfx('hit'); burst(f.x, .7, f.z, 0xffb070, 7, 3.5); if (f.hp <= 0) { f.dead = true; sfx('kill'); burst(f.x, .6, f.z, 0xa07850, 22, 5, 14, .18); R.g.remove(f.g); if (rng() < tune.heart_chance * .7) drop(f.x, f.z); events.push('kill:' + k); } else if (f.st !== 'warn' && k !== 'stomper') { f.st = 'rest'; f.t = .35; } };
  burst(x, .2, z, 0xc09060, 8, 2.5); R.foes.push(f); return f;
}
function shot(x, z, a) { const m = add(grp(x, 1, z)); m.add(mk([boulder(.21, 0xa07c8c)]), glow(C.ember, 1, 0, 0, 0, .7)); let t = 0; every(function u(dt) { t += dt; m.position.x += Math.sin(a) * 6.4 * dt; m.position.z += Math.cos(a) * 6.4 * dt; m.position.y = 1 - t * .12; m.rotation.x += dt * 8; const p = { x: m.position.x, z: m.position.z }, hitW = pushOut({ ...p, fly: 1 }, .15), hh = dist(p, H) < .5 && H.st !== 'roll'; if (H.swing && dist(p, H) < 1.6) { u.dead = true; } if (hh) hurt(p.x, p.z); if (hh || hitW || t > 3) u.dead = true; if (u.dead) { R.g.remove(m); burst(p.x, .9, p.z, 0x8a6a78, 7, 2.5); } }); }
function wave(x, z, max = 4.2, sp = 6.5) { const m = add(flat(new T.RingGeometry(.86, 1, 36), C.ember, .8, .1)); m.position.x = x; m.position.z = z; let r = .6; sfx('slam'); shake = .35; every(function u(dt) { r += sp * dt; m.scale.setScalar(r); m.material.opacity = .85 * (1 - r / (max * 1.15)); if (Math.abs(dist({ x, z }, H) - r + .15) < .4) hurt(x, z); if (r > max) { u.dead = true; R.g.remove(m); } }); }
function warnDisc(x, z, r, t, then) { const g = add(grp(x, 0, z)); g.add(flat(new T.RingGeometry(r * .93, r, 30), C.ember, .9, .08)); const q = g.add(flat(new T.CircleGeometry(r, 30), C.ember, .3, .07)).children[1]; over(t, k => q.scale.setScalar(Math.max(.01, k)), () => { R.g.remove(g); then && then(); }); }
function foeStep(f, dt) {
  if (f.dead) return; f.flash -= dt; f.mat.emissive.setHex(f.flash > 0 ? 0xffffff : f.ice > 0 ? 0x2a6a9a : f.st === 'warn' && Math.floor(f.t * 12) % 2 ? 0xa03010 : 0); f.px *= Math.pow(.003, dt); f.pz *= Math.pow(.003, dt); if (f.ice > 0) { f.ice -= dt; f.x += f.px * dt; f.z += f.pz * dt; pushOut(f, f.r * .8); f.g.position.set(f.x, 0, f.z); return; }
  const d = dist(f, H), to = Math.atan2(H.x - f.x, H.z - f.z), sp = tune.foe_speed; f.t -= dt; f.n += dt; let v = 0;
  if (f.ai) { f.ai(f, dt, d, to); return; }
  if (f.st === 'wake' && f.t <= 0) f.st = 'walk';
  if (f.k === 'crawler') { if (f.st === 'walk') { f.a = turn(f.a, to, dt * 6); v = 2.3 * sp; if (d < 2.8) { f.st = 'warn'; f.t = .65 * tune.warn_time; } } else if (f.st === 'warn') { f.a = turn(f.a, to, dt * 4); f.b.position.z = -.2; if (f.t <= 0) { f.st = 'go'; f.t = .34; sfx('lunge'); } } else if (f.st === 'go') { f.b.position.z = .1; v = 9.5; if (d < .95) hurt(f.x, f.z); if (f.t <= 0) { f.st = 'rest'; f.t = .95; } } else if (f.st === 'rest' && f.t <= 0) { f.b.position.z = 0; f.st = 'walk'; } f.legs.forEach((l, i) => l.rotation.x = Math.sin(f.n * (v > 5 ? 40 : 16) + i * 2) * .5 * (v ? 1 : .15)); }
  if (f.k === 'spitter') { f.b.scale.y = 1 + Math.sin(f.n * 5) * .03; if (f.st === 'walk') { f.a = turn(f.a, to, dt * 4); if (d < 3) v = -1.6 * sp; if (d < 11 && f.n > 2.2) { f.st = 'warn'; f.t = .75 * tune.warn_time; f.n = 0; } } else if (f.st === 'warn') { f.a = turn(f.a, to, dt * 5); f.b.scale.y = .85; if (f.t <= 0) { f.st = 'walk'; f.n = rng() * .5; f.b.scale.y = 1.15; sfx('spit'); shot(f.x + Math.sin(f.a) * .5, f.z + Math.cos(f.a) * .5, f.a); } } else if (f.t <= 0) f.st = 'walk'; }
  if (f.k === 'roller') { if (f.st === 'walk') { f.a = turn(f.a, to, dt * 3); v = 1.2 * sp; if (d < 8 && f.n > 1.6) { f.st = 'warn'; f.t = .9 * tune.warn_time; } } else if (f.st === 'warn') { f.a = turn(f.a, to, dt * 3); f.wheel.rotation.x += dt * 24; if (f.t <= 0) { f.st = 'go'; f.t = 1.5; sfx('roll2'); } } else if (f.st === 'go') { v = 8.2; f.wheel.rotation.x += dt * 16; if (d < 1.05) hurt(f.x, f.z); if (f.t <= 0 || f.bump) { f.st = 'rest'; f.t = 1.7; f.n = 0; if (f.bump) { shake = .15; sfx('slam'); } } } else if (f.st === 'rest') { f.b.rotation.z = Math.sin(f.t * 14) * .25; if (f.t <= 0) { f.b.rotation.z = 0; f.n = 0; f.st = 'walk'; } } }
  if (f.k === 'stomper') { const up = f.st === 'warn' ? 1 : 0; f.arms.forEach(a => a.rotation.x = turn(a.rotation.x, up ? -2.7 : f.st === 'rest' ? -.7 : Math.sin(f.n * 4) * .2, dt * (up ? 6 : 14))); if (f.st === 'walk') { f.a = turn(f.a, to, dt * 3); v = 1.6 * sp; f.b.position.y = .8 + Math.abs(Math.sin(f.n * 5)) * .08; if (d < 3) { f.st = 'warn'; f.t = 1.05 * tune.warn_time; } } else if (f.st === 'warn' && f.t <= 0) { f.st = 'rest'; f.t = 1.7; wave(f.x + Math.sin(f.a), f.z + Math.cos(f.a)); } else if (f.st === 'rest' && f.t <= 0) f.st = 'walk'; }
  f.x += (Math.sin(f.a) * v + f.px) * dt; f.z += (Math.cos(f.a) * v + f.pz) * dt; for (const o of R.foes) if (o !== f && !o.dead) { const q = dist(o, f), m = (o.r + f.r) * .9; if (q < m && q > .01) { f.x += (f.x - o.x) / q * (m - q) * .5; f.z += (f.z - o.z) / q * (m - q) * .5; } } f.bump = pushOut(f, f.r * .8); f.g.position.set(f.x, 0, f.z); f.g.rotation.y = f.a;
}
const alive = () => R.foes.filter(f => !f.dead).length;
function when(test, then) { every(function f() { if (test()) { f.dead = true; then(); } }); }

// ---- moving between rooms ------------------------------------------------------------------------------
let camSnap = true; const camP = new T.Vector3(), camA = new T.Vector3();
function go(n, quick) { fadeTo = n; fadeT = quick ? .01 : .45; $('fade').className = 'on'; }
function load(n) {
  if (R) { free(R.g); world.remove(R.g); } S.room = n; const D = ROOMS[n]; R = { g: grp(), solids: [], things: [], foes: [], hits: [], haz: [], ups: [], w: D.w, d: D.d, open: false, cold: !!D.cold, push: null }; world.add(R.g);
  world.fog.color.setHex(D.fog); world.background.setHex(D.fog); hemi.color.setHex(D.sky || 0xfff0dc); sun.color.setHex(D.sun || 0xffe8c8); S.hp = tune.hearts; bits.forEach(b => b.l = 0); cutS = null; document.body.classList.remove('film'); $('cap').className = ''; $('item').className = ''; if (H) world.remove(H.f.arcP); heroNew(0, D.d / 2 - 1.8); D.build(); camSnap = true; hud(); save(); fadeTo = null; $('fade').className = '';
}
function camStep(dt) {
  shake = Math.max(0, shake - dt); let ex, ey, ez, ax, ay, az;
  if (cutS && cutS.shots[cutS.i].eye) { const s = cutS.shots[cutS.i], k = ease(Math.min(1, cutS.t / s.t)), e2 = s.eye2 || s.eye, a2 = s.at2 || s.at, wide = cam.aspect < 1 ? 1.45 : 1; [ax, ay, az] = s.at.map((v, i) => lerp(v, a2[i], k)); [ex, ey, ez] = s.eye.map((v, i) => lerp(v, e2[i], k)); ex = ax + (ex - ax) * wide; ey = ay + (ey - ay) * wide; ez = az + (ez - az) * wide; camSnap = true; }
  else { const B = R.foes.find(f => f.boss && !f.dead), far = (cam.aspect < 1 ? 1.42 : 1) * (B ? 1.34 : 1), half = 8.3 * far * Math.min(1.2, cam.aspect * .56 + .2), lx = Math.max(0, R.w / 2 + .8 - half), z = clamp(H.z - .8, -R.d / 2 + 3.4, R.d / 2 - 4); ax = clamp(B ? lerp(H.x, B.x, .35) : H.x, -lx, lx); ay = 0; az = B ? clamp(lerp(H.z, B.z, .62) - .6, H.z - 4.6, H.z + 3) : z; ex = ax; ey = 11.9 * far; ez = az + 8.6 * far; }
  if (camSnap) { camP.set(ex, ey, ez); camA.set(ax, ay, az); camSnap = false; } else { const k = 1 - Math.pow(.004, dt); camP.lerp(V1.set(ex, ey, ez), k); camA.lerp(V1.set(ax, ay, az), k); }
  cam.position.copy(camP); if (shake > 0) { cam.position.x += Math.sin(S.t * 71) * shake * .3; cam.position.y += Math.sin(S.t * 53) * shake * .25; } cam.lookAt(camA); sun.position.set(camA.x + 7, 18, camA.z + 6); sun.target.position.set(camA.x, 0, camA.z);
}
function playStep(dt) {
  S.t += dt; if (fadeTo !== null) { fadeT -= dt; if (fadeT <= 0) { const n = fadeTo; load(n); } }
  if (cutS) filmStep(dt); else { S.time += dt; heroStep(dt); if (R) for (const f of R.foes) foeStep(f, dt); }
  for (const f of [...R.ups]) if (!f.dead && !(cutS && f.game)) f(dt); R.ups = R.ups.filter(f => !f.dead); R.foes = R.foes.filter(f => !f.dead); R.hits = R.hits.filter(f => !f.dead);
  textStep(dt);
  bitsStep(dt); camStep(dt);
}
