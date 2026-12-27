'use strict';
// Salsal: the lump of clay, its shapes, what each shape can do, and how it moves.
// SHAPE: name, speed, the book's numbers, how much wind pushes it, and its corners, edges and faces (used for the lights and the spikes)
const CLAY = 0xf0814e, B8 = (x, y, z) => [[-x, 0, z], [x, 0, z], [x, 0, -z], [-x, 0, -z], [-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z]],
  E12 = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]], F6 = [[0, 1, 5, 4], [1, 2, 6, 5], [4, 5, 6, 7], [2, 3, 7, 6], [3, 0, 4, 7], [3, 2, 1, 0]],
  PV = [[-.9, 0, .9], [.9, 0, .9], [.9, 0, -.9], [-.9, 0, -.9], [0, 1.65, 0]];
const SHAPE = {
  lump: { name: 'صَلْصال', v: 4.8, h: 1.3, r: .6, wind: 1, eye: [.86, .6, .22], n: [0, 0, 0] },
  ball: { name: 'كُرَةٌ', v: 10, h: 1.5, r: .7, wind: 1.35, eye: [.9, .72, .26], n: [0, 0, 0] },
  cyl: { name: 'أُسْطُوانَةٌ', v: 4.9, h: 1.5, r: .65, wind: .95, eye: [1.02, .64, .22], n: [2, 0, 0], discs: [[0, .63], [1.5, .63]] },
  cone: { name: 'مَخْروطٌ', v: 5.1, h: 1.7, r: .7, wind: .95, eye: [.72, .5, .2], n: [1, 0, 1], V: [[0, 1.72, 0]], discs: [[0, .78]] },
  cube: { name: 'مُكَعَّبٌ', v: 4.1, h: 1.35, r: .72, wind: .8, eye: [.85, .7, .27], n: [6, 12, 8], V: B8(.675, 1.35, .675), E: E12, F: F6 },
  cuboid: { name: 'مُتَوازي مُسْتَطيلاتٍ', v: 4.1, h: .95, r: .55, wind: .8, eye: [.6, 1.53, .2], n: [6, 12, 8], V: B8(.475, .95, 1.5), E: E12, F: F6 },
  pyr: { name: 'هَرَمٌ', v: 4.3, h: 1.65, r: .85, wind: 0, eye: [.6, .62, .2], n: [5, 8, 5], V: PV, E: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [1, 4], [2, 4], [3, 4]], F: [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [3, 2, 1, 0]] },
}, ORDER6 = ['ball', 'cyl', 'cone', 'cube', 'cuboid', 'pyr'], skinM = new T.MeshLambertMaterial({ vertexColors: true, color: CLAY });
const FACEM = new T.MeshBasicMaterial({ color: 0xffd040, transparent: true, opacity: .8, side: T.DoubleSide, depthWrite: false }), EDGEM = new T.MeshBasicMaterial({ color: 0x4fe0ff }), VERTM = new T.MeshBasicMaterial({ color: 0xff7ab0 }), UNIT = cyl(1, 1, 1, 8), DOT = sph(1, 10);
function polyFace(pts) { const g = new T.BufferGeometry(), c = [0, 1, 2].map(i => pts.reduce((a, p) => a + p[i], 0) / pts.length), q = []; pts.forEach((p, i) => q.push(...p, ...pts[(i + 1) % pts.length], ...c)); g.setAttribute('position', new T.Float32BufferAttribute(q, 3)); return new T.Mesh(g, FACEM); }
function stickAB(a, b, r, m) { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), s = new T.Mesh(UNIT, m); s.scale.set(r, d.length(), r); s.position.copy(A).add(B).multiplyScalar(.5); s.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return s; }
function marks(k) { // the lights on a shape: every face, every edge, every vertex, the hidden ones too
  const s = SHAPE[k], mid = s.V ? [0, s.V.reduce((a, v) => a + v[1], 0) / s.V.length, 0] : [0, .75, 0], big = (p, q) => p.map((v, i) => mid[i] + (v - mid[i]) * q), g = grp(), f = [], e = [], v = [];
  if (s.F) for (const i of s.F) f.push(polyFace(i.map(n => big(s.V[n], 1.02)))); if (s.discs) for (const [y, r] of s.discs) { const m = new T.Mesh(new T.CircleGeometry(r, 26), FACEM); m.rotation.x = -PI / 2; m.position.y = y + (y ? .03 : -.02); f.push(m); }
  if (s.E) for (const [a, b] of s.E) e.push(stickAB(big(s.V[a], 1.01), big(s.V[b], 1.01), .05, EDGEM)); if (s.V) for (const q of s.V) { const m = new T.Mesh(DOT, VERTM); m.position.set(...q); m.scale.setScalar(.1); v.push(m); } for (const m of [...f, ...e, ...v]) g.add(m); f.forEach(m => m.visible = false); e.forEach(m => m.visible = false); return { g, f, e, v };
}
function heroFig() {
  const g = grp(), yaw = grp(), sq = grp(), tilt = grp(), f = { g, yaw, sq, tilt, b: {}, m: {}, t: 0, blink: 2, pop: 0, sh: 'lump' }; g.add(yaw); yaw.add(sq); sq.add(tilt);
  for (const k in SHAPE) { const m = bl('s_' + k, skinM, true), h = grp(), l = marks(k); h.add(m, l.g); tilt.add(h); f.b[k] = h; f.m[k] = l; h.visible = false; }
  f.eyes = grp(); f.eye = [1, -1].map(s => { const e = bl('eye'); f.eyes.add(e); return e; }); f.mouth = bl('mouth'); f.eyes.add(f.mouth); sq.add(f.eyes); f.shadow = shade(.8); g.add(f.shadow); return f;
}
function heroLook(f, k) { f.sh = k; for (const n in f.b) f.b[n].visible = n === k; const [y, z, x] = SHAPE[k].eye; f.eye.forEach((e, i) => e.position.set((i ? -1 : 1) * x, 0, 0)); f.mouth.position.set(0, -.27, .02); f.eyes.position.set(0, y, z + .02); f.pop = 1; }
const spinQ = new T.Quaternion(), AX = new T.Vector3();
function heroLive(f, dt, o = {}) { // o: vx vz lie spin flat up tip drill hop
  f.t += dt; f.blink -= dt; if (f.blink < -.12) f.blink = 1.5 + Math.random() * 3; f.pop = Math.max(0, f.pop - dt * 3.2); const p = f.pop, sp = Math.hypot(o.vx || 0, o.vz || 0), hop = f.sh !== 'ball' && !o.lie && !o.air ? Math.abs(Math.sin(f.t * 11)) * Math.min(1, sp / 4) : 0;
  let sy = 1 + Math.sin(p * 9) * p * .35 + hop * .05 + Math.sin(f.t * 2.4) * .012 + (o.squash || 0), sx = 2 - sy; if (o.flat) { sy = .07; sx = 1.35; } f.sq.scale.set(sx, lerp(f.sq.scale.y, sy, 1 - Math.exp(-dt * 26)), sx); f.sq.position.y = o.flat ? .03 : hop * .13;
  f.eye.forEach(e => { e.scale.y = f.blink < 0 ? .1 : o.hurt ? .4 : 1; }); const y = f.b[f.sh], [ey, ez] = SHAPE[f.sh].eye; f.tilt.rotation.set(0, 0, 0); f.tilt.position.set(0, 0, 0); f.eyes.rotation.set(0, 0, 0); f.eyes.position.set(0, ey, ez + .02);
  if (f.sh === 'ball') { y.position.y = -.75; f.tilt.position.y = .75; if (sp > .05) { AX.set(o.vz, 0, -o.vx).applyAxisAngle(V1.set(0, 1, 0), -f.yaw.rotation.y).normalize(); spinQ.setFromAxisAngle(AX, sp * dt / .75); f.roll = f.roll || new T.Quaternion(); f.roll.premultiply(spinQ); } if (f.roll) f.tilt.quaternion.copy(f.roll); }
  if (f.sh === 'cyl' && o.lieK) { const k = o.lieK; y.position.y = -.75; f.tilt.position.y = lerp(.75, .65, k); f.tilt.rotation.set(0, 0, 0); f.tilt.quaternion.setFromEuler(EU.set(0, 0, k * PI / 2)); if (k > .95) { spinQ.setFromAxisAngle(AX.set(1, 0, 0), o.spin || 0); f.tilt.quaternion.premultiply(spinQ); } f.eyes.position.set(0, lerp(ey, .78, k), .66); } else if (f.sh === 'cyl') y.position.y = 0;
  if (f.sh === 'cone' && o.drill) { const k = Math.min(1, o.drill * 5); y.position.y = -.85; f.tilt.position.y = .85 + (1 - k) * .5; f.tilt.quaternion.setFromEuler(EU.set(k * PI, f.t * 26, 0)); f.eyes.position.set(0, 1.05, .56); } else if (f.sh === 'cone') y.position.y = 0;
  if (f.sh === 'cuboid') { const k = o.up || 0; y.position.y = -.475; f.tilt.position.y = lerp(.475, 1.5, k); f.tilt.rotation.x = -k * PI / 2 + (o.tip || 0) * PI / 2; f.tilt.position.z = 0; f.eyes.position.set(0, lerp(ey, 2.45, k), lerp(ez, .5, k)); f.eyes.rotation.x = 0; }
}

// ---- the solid things of a place: a box with a flat top, or a top that follows top(x, z) ---------------------------------
const topOf = (s, x, z) => s.top ? s.top(clamp(x, s.x0, s.x1), clamp(z, s.z0, s.z1)) : s.y1;
function groundAt(x, z, y, tol = .45) { let h = -99, on = null; for (const s of R.sol) if (!s.gone && x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1) { const t = topOf(s, x, z); if (t <= y + tol && t > h) { h = t; on = s; } } gOn = on; return h; } let gOn = null;
function roofAt(x, z, y) { let h = 99; for (const s of R.sol) if (!s.gone && s.y0 > y + .1 && x >= s.x0 - .1 && x <= s.x1 + .1 && z >= s.z0 - .1 && z <= s.z1 + .1) h = Math.min(h, s.y0); return h; }
function pushOut(p, r, H, tol = .45) { let hitS = null; for (const s of R.sol) { if (s.gone || p.y + H <= s.y0) continue; const cx = clamp(p.x, s.x0, s.x1), cz = clamp(p.z, s.z0, s.z1); if (p.y >= topOf(s, cx, cz) - tol) continue; let dx = p.x - cx, dz = p.z - cz; const d = Math.hypot(dx, dz); if (d >= r) continue; if (d > 1e-4) { p.x = cx + dx / d * r; p.z = cz + dz / d * r; } else { const o = [[s.x0 - r - p.x, 0], [s.x1 + r - p.x, 0], [0, s.z0 - r - p.z], [0, s.z1 + r - p.z]].sort((a, b) => Math.abs(a[0] + a[1]) - Math.abs(b[0] + b[1]))[0]; p.x += o[0]; p.z += o[1]; } hitS = s; } return hitS; }

// ---- changing shape and the powers ---------------------------------------------------------------------------------
const nowH = () => L.flat > 0 ? .2 : L.sh === 'cuboid' && L.up > .5 ? 3 : L.sh === 'cyl' && L.lie ? 1.3 : SHAPE[L.sh].h, faces = () => Math.max(0, SHAPE[L.sh].n[0] - Math.floor(L.dent));
function heroNew(x, z, y = 0, a = PI) { return { x, y, z, vx: 0, vz: 0, vy: 0, a, sh: 'lump', gr: true, lie: false, lieK: 0, spin: 0, up: 0, upT: 0, tip: null, act: 0, drill: 0, dash: 0, load: 0, flat: 0, inv: 0, dent: 0, air: 0, buf: 0, vs: 0, touch: 0, thump: 0 }; }
function change(k, quiet) { if (L.sh === k || L.tip || (L.flat > 0 && !quiet)) return false; if (L.up) { L.up = L.upT = 0; } if (!quiet && roofAt(L.x, L.z, L.y) - L.y < SHAPE[k].h) { say('السَّقْفُ مُنْخَفِضٌ هُنا.'); return false; } L.sh = k; L.lie = false; L.lieK = 0; L.drill = L.dash = 0; heroLook(F, k); if (!quiet) { sfx('morph'); burst(L.x, L.y + .7, L.z, CLAY, 12, 3, 9, .13); } hud(); return true; }
function cycle(d) { const o = ['lump', ...ORDER6.filter(k => S.has[k])]; if (o.length > 1) change(o[(o.indexOf(L.sh) + d + o.length) % o.length]); }
function jump() { if (L.flat > 0 || L.tip || L.drill) return; if (L.up > .5) { tipOver(); return; } const room = roofAt(L.x, L.z, L.y) - L.y - nowH(); if (room < 1) return; L.vy = tune.jump * (L.sh === 'cuboid' ? .85 : 1); L.gr = false; L.air = 9; sfx('hop'); used('jump'); }
function tipOver() { // a standing cuboid falls forwards: over a gap, or up onto a high step
  const fx = Math.sin(L.a), fz = Math.cos(L.a), x = L.x + fx * 1.97, z = L.z + fz * 1.97; let h = groundAt(x, z, L.y, 2.95); if (h < L.y - 3) h = groundAt(x - fx * 1.4, z - fz * 1.4, L.y, 2.95) > -50 || groundAt(x + fx * 1.4, z + fz * 1.4, L.y, 2.95) > -50 ? L.y : h; const wall = [.35, .55, .75, 1].some(k => { const X = L.x + fx * 1.97 * k, Z = L.z + fz * 1.97 * k; return R.sol.some(s => !s.gone && X > s.x0 - .3 && X < s.x1 + .3 && Z > s.z0 - .3 && Z < s.z1 + .3 && s.y0 < h + .9 && topOf(s, clamp(X, s.x0, s.x1), clamp(Z, s.z0, s.z1)) > h + .5); }); if (wall) { sfx('no'); shake = .1; return; }
  L.tip = { t: 0, x0: L.x, z0: L.z, y0: L.y, x, z, h: Math.max(h, L.y - 3) }; sfx('swing');
}
function act() {
  if (L.flat > 0 || L.tip || L.act > 0) return; used('act'); const fx = Math.sin(L.a), fz = Math.cos(L.a);
  if (L.sh === 'lump') { L.act = .5; L.thump = .2; sfx('swing'); strike(L.x + fx * .9, L.z + fz * .9, 1.2, 1, 'lump'); }
  if (L.sh === 'ball') { L.act = .8; L.dash = .55; sfx('dash'); }
  if (L.sh === 'cyl') { if (!L.lie || roofAt(L.x, L.z, L.y) - L.y > 1.5) { L.act = .35; L.lie = !L.lie; sfx('clunk'); } }
  if (L.sh === 'cone' && L.gr) { L.act = 1; L.drill = .9; sfx('drill'); }
  if (L.sh === 'cube') { L.act = .7; L.vy = 5.5; L.gr = false; L.stomp = true; sfx('hop'); }
  if (L.sh === 'cuboid' && L.gr) { if (L.upT) tipOver(); else if (roofAt(L.x, L.z, L.y) - L.y > 3.1) { L.upT = 1; L.act = .45; sfx('grow'); } else say('السَّقْفُ مُنْخَفِضٌ هُنا.'); }
  if (L.sh === 'pyr' && L.gr) { L.act = .8; L.thump = .25; sfx('slam'); shake = .12; strike(L.x, L.z, 1.9, 1, 'pyr'); }
}
// spikes: one flies from each vertex of the shape
const shots = [], shotP = []; function shotMesh() { const m = shotP.pop() || new T.Mesh(geo('spike'), VERTM); m.visible = true; m.scale.setScalar(1); world.add(m); return m; }
function spikes() {
  if (L.flat > 0 || L.tip) return; const s = SHAPE[L.sh]; if (!s.V) { sfx('no'); say('لا رُؤوسَ لِهٰذا الشَّكْلِ، فَلا أَشْواكَ!'); return; } if (L.load > 0) return; L.load = tune.reload; used('spikes'); sfx('spikes'); F.g.updateWorldMatrix(true, true); const mid = V2.set(L.x, L.y + nowH() / 2, L.z).clone(), aim = targets(14); let n = 0;
  for (const q of F.m[L.sh].v) { const p = q.getWorldPosition(new T.Vector3()), d = p.clone().sub(mid); d.y = Math.abs(d.y) * .4; d.normalize(); shots.push({ m: shotMesh(), p, d, t: 0, to: aim.length ? aim[n++ % aim.length] : null }); q.visible = false; }
}
function targets(far) { const l = []; for (const e of R.foes) if (!e.dead && e.hp > 0 && (e.x - L.x) ** 2 + (e.z - L.z) ** 2 < far * far && Math.abs(e.y - L.y) < 5) l.push([Math.hypot(e.x - L.x, e.z - L.z), e]); l.sort((a, b) => a[0] - b[0]); return l.flatMap(([, e]) => Array(Math.min(8, e.hp)).fill(e)); }
function shotStep(dt) { for (const s of shots) { s.t += dt; if (s.to && !s.to.dead && s.t > .12) { V1.set(s.to.x, s.to.y + (s.to.mid || .7), s.to.z).sub(s.p).normalize(); s.d.lerp(V1, 1 - Math.exp(-dt * 14)).normalize(); } s.p.addScaledVector(s.d, dt * 17); s.m.position.copy(s.p); s.m.lookAt(V1.copy(s.p).add(s.d)); for (const e of R.foes) if (!e.dead && Math.hypot(e.x - s.p.x, e.z - s.p.z) < (e.r || .8) && Math.abs(e.y + (e.mid || .7) - s.p.y) < (e.tall || 1.1)) { if (e.round) { s.d.set(-s.d.x, .7, -s.d.z).normalize(); s.to = null; s.t = Math.max(s.t, .8); sfx('tink'); if (!R.told) { R.told = 1; learn('circle'); } } else { e.hit(1, 'spike'); s.t = 9; burst(s.p.x, s.p.y, s.p.z, 0xffffff, 4, 2.5, 10, .09); } break; } if (s.t > 1.15) { world.remove(s.m); shotP.push(s.m); s.dead = true; } } for (let i = shots.length; i--;) if (shots[i].dead) shots.splice(i, 1); }
function shotClear() { for (const s of shots) { world.remove(s.m); shotP.push(s.m); } shots.length = 0; }
function strike(x, z, r, n, by) { let any = false; for (const e of R.foes) if (!e.dead && !e.round && Math.hypot(e.x - x, e.z - z) < r + (e.r || .7) && Math.abs(e.y - L.y) < 3.5) { e.hit(n, by); any = true; } if (R.onStrike) R.onStrike(x, z, r, by); if (any) { burst(x, L.y + .7, z, 0xffffff, 7, 4, 12, .12); shake = Math.max(shake, .12); } return any; }

// ---- being hit: a face stops the hit; without faces it costs a heart ---------------------------------------------------------
function hurt(fx = 0, fz = 0, why) {
  if (L.inv > 0 || cutS || S.demo) return false; const d = Math.hypot(fx, fz) || 1; L.vx = fx / d * 9; L.vz = fz / d * 9; L.vy = 4; L.gr = false; L.air = 9; L.inv = 1.4; L.drill = L.dash = 0; if (R.onHurt) R.onHurt();
  if (faces() > 0 && L.flat <= 0) { L.dent++; S.blocks++; sfx('block'); burst(L.x, L.y + .8, L.z, 0xffd040, 14, 5, 12, .15); if (!S.used.face) { S.used.face = 1; say('وَجْهٌ مِنْ أَوْجُهِكَ صَدَّ الضَّرْبَةَ!'); learn('face'); } hud('face'); return true; }
  S.hp--; S.hits++; shake = .3; sfx('hurt'); $('flash').className = ''; void $('flash').offsetWidth; $('flash').className = 'on'; hud(); if (S.hp <= 0) { S.falls++; back('هَيّا نُحاوِلُ مَرَّةً أُخْرى!'); } return true;
}
function press() { if (L.inv > 0 || cutS) return; if (L.flat > 0) { L.inv = 0; hurt(0, 1); return; } if (L.up || L.tip) { L.up = L.upT = 0; L.tip = null; } L.flat = tune.flat_time; L.drill = L.dash = 0; L.lie = false; L.lieK = 0; L.vx = L.vz = 0; S.flats++; sfx('squash'); burst(L.x, L.y + .2, L.z, CLAY, 16, 5, 9, .14, .4); learn('flat'); hud(); }
let backing = 0; function back(t) { if (backing) return; backing = 1; $('fade').className = 'on'; sfx('down'); const r = R; after(.45, () => { backing = 0; $('fade').className = ''; if (R !== r) return; const [x, y, z, a] = R.cp; const sh = L.sh, dent = L.dent; L = heroNew(x, z, y, a === undefined ? PI : a); L.inv = 1.6; L.dent = 0; heroLook(F, 'lump'); if (S.has[sh]) change(sh, true); if (S.hp <= 0) S.hp = tune.hearts; shotClear(); if (R.reset) R.reset(); camSnap = true; hud(); if (t) say(t); }); }

// ---- moving --------------------------------------------------------------------------------------------------------
const CO = .12; let windT = 0;
function heroStep(dt) {
  const i = cutS ? { x: 0, z: 0 } : inp(), s = SHAPE[L.sh], flat = L.flat > 0, mag = Math.hypot(i.x, i.z); L.inv = Math.max(0, L.inv - dt); L.act = Math.max(0, L.act - dt); L.dash = Math.max(0, L.dash - dt); L.thump = Math.max(0, L.thump - dt); const was = L.load; L.load = Math.max(0, L.load - dt); if (was > 0 && !L.load) { for (const v of F.m[L.sh].v) v.visible = true; } if (!L.load) for (const v of F.m[L.sh].v) v.visible = true;
  const d0 = Math.floor(L.dent); if (L.dent > 0) { L.dent = Math.max(0, L.dent - dt / tune.mend); if (Math.floor(L.dent) !== d0) hud(); }
  if (L.flat > 0) { L.flat -= dt; if (L.flat <= 0) { if (roofAt(L.x, L.z, L.y) - L.y < s.h) L.flat = .15; else { L.flat = 0; F.pop = 1; sfx('morph'); burst(L.x, L.y + .5, L.z, CLAY, 10, 3, 9, .12); hud(); } } }
  if (!cutS && !backing) { if (pressed('Space')) L.buf = .14; if (pressed('KeyE')) act(); if (pressed('KeyF')) spikes(); if (pressed('KeyQ')) cycle(1); if (pressed('PadL')) cycle(-1); ORDER6.forEach((k, n) => { if (pressed('Digit' + (n + 1)) && S.has[k]) { change(k); used('shape'); } }); }
  L.buf -= dt; if (L.buf > 0 && (L.gr || L.air < CO)) { L.buf = 0; jump(); }
  if (L.tip) { const t = L.tip; t.t = Math.min(1, t.t + dt / .5); const k = t.t * t.t; L.x = lerp(t.x0, t.x, k); L.z = lerp(t.z0, t.z, k); L.y = lerp(t.y0, t.h, Math.min(1, k * 1.2)) + Math.sin(k * PI) * .25; L.up = 1 - k; if (t.t >= 1) { L.tip = null; L.up = L.upT = 0; L.vy = 0; L.vx = L.vz = 0; L.y = t.h; L.gr = true; sfx('slam'); shake = .2; burst(L.x, L.y + .1, L.z, 0xe8d8b8, 14, 4, 8, .14, .4); strike(L.x, L.z, 1.6, 2, 'cuboid'); if (R.onTip) R.onTip(); } heroPose(dt); return; }
  L.up = near(L.up, L.upT, dt * 4); L.lieK = near(L.lieK, L.lie ? 1 : 0, dt * 6); const rolling = L.sh === 'cyl' && L.lie && !flat;
  // the slope under the feet pulls everything that can roll
  let gx = 0, gz = 0; if (L.gr && gOnLast && gOnLast.top) { gx = (topOf(gOnLast, L.x + .2, L.z) - topOf(gOnLast, L.x - .2, L.z)) / .4; gz = (topOf(gOnLast, L.x, L.z + .2) - topOf(gOnLast, L.x, L.z - .2)) / .4; }
  let v = s.v * (R.slow || 1); if (flat) v = 4.4; if (L.up > .1 || L.drill) v = L.up > .1 ? .9 : 0;
  if (L.inv > 1.05) { L.vx *= 1 - dt * 3; L.vz *= 1 - dt * 3; }
  else if (L.sh === 'ball' && !flat) { const top = L.dash ? 15 : v, sp = Math.hypot(L.vx, L.vz); let ax = i.x * 19, az = i.z * 19; if (L.dash) { ax += Math.sin(L.a) * 46; az += Math.cos(L.a) * 46; } if (sp > top) { const k = (ax * L.vx + az * L.vz) / sp; if (k > 0) { ax -= L.vx / sp * k; az -= L.vz / sp * k; } } L.vx += (ax - gx * 17) * dt; L.vz += (az - gz * 17) * dt; const fr = L.gr ? (mag > .1 ? .1 : 1.1) : .1; L.vx *= 1 - fr * dt; L.vz *= 1 - fr * dt; const m = Math.hypot(L.vx, L.vz); if (m > 19) { L.vx *= 19 / m; L.vz *= 19 / m; } if (mag > .2) L.a = turn(L.a, Math.atan2(i.x, i.z), 1 - Math.exp(-dt * 10)); else if (m > 1) L.a = turn(L.a, Math.atan2(L.vx, L.vz), 1 - Math.exp(-dt * 6)); if (L.dash > 0 || m > 11.5) for (const e of R.foes) if (!e.dead && !e.round && !e.bumped && Math.hypot(e.x - L.x, e.z - L.z) < 1 + (e.r || .7) && Math.abs(e.y - L.y) < 2) { e.bumped = .6; e.hit(1, 'ball'); L.vx *= -.4; L.vz *= -.4; L.inv = Math.max(L.inv, .5); L.dash = 0; } }
  else if (rolling) { let fw = (L.rv = L.rv || 0); if (mag > .2) { let b = Math.atan2(i.x, i.z), c = Math.cos(b - L.a); if (c < -.35 && Math.abs(L.rv) < 3) { L.a += PI; L.rv = -L.rv; c = -c; } L.a = turn(L.a, b, 1 - Math.exp(-dt * (L.gr ? 2.2 : .3))); fw += Math.max(-.6, c) * mag * 13 * dt; } fw -= (gx * Math.sin(L.a) + gz * Math.cos(L.a)) * 14 * dt; fw *= 1 - (mag > .2 ? .7 : 1.8) * dt; L.rv = clamp(fw, -9.5, mag > .2 || gz ? 12 : 9.5); L.vx = Math.sin(L.a) * L.rv; L.vz = Math.cos(L.a) * L.rv; L.spin += L.rv * dt / .65; if (Math.abs(L.rv) > 4) for (const e of R.foes) if (!e.dead && !e.round && !e.bumped && Math.hypot(e.x - L.x, e.z - L.z) < 1 + (e.r || .7) && Math.abs(e.y - L.y) < 2) { e.bumped = .6; e.hit(3, 'cyl'); L.inv = Math.max(L.inv, .5); } }
  else { const k = 1 - Math.exp(-dt * (L.gr ? 13 : 7)); L.vx = lerp(L.vx, i.x * v, k); L.vz = lerp(L.vz, i.z * v, k); L.rv = 0; if (mag > .15 && !L.drill) L.a = turn(L.a, Math.atan2(i.x, i.z), 1 - Math.exp(-dt * (L.up > .1 ? 5 : 13))); }
  if (L.drill) { L.drill = Math.max(0, L.drill - dt); if (Math.random() < .4) burst(L.x, L.y + .1, L.z, 0xb87848, 2, 4, 14, .11); if (!L.drill) { strike(L.x, L.z, 1.4, 2, 'cone'); if (R.onDrill) R.onDrill(); } }
  let wx = 0, wz = 0; if (R.wind) { const w = R.wind(L.x, L.z), k = flat ? 2 : s.wind; wx = w[0] * k; wz = w[1] * k; if ((wx || wz) && !L.gr) { wx *= 1.2; wz *= 1.2; } }
  L.x += (L.vx + wx) * dt; L.z += (L.vz + wz) * dt; const H = nowH(), bump = pushOut(L, flat ? .5 : L.up > .5 ? .6 : s.r, H, L.gr ? .45 : .15); if (bump) { const q = Math.hypot(L.vx, L.vz); if (R.onBump) R.onBump(bump, q); if (L.sh === 'ball' || rolling) { const nx = L.x - clamp(L.x, bump.x0, bump.x1), nz = L.z - clamp(L.z, bump.z0, bump.z1), n = Math.hypot(nx, nz) || 1, dot = (L.vx * nx + L.vz * nz) / n; if (dot < 0) { const b = L.sh === 'ball' ? 1.45 : 1; L.vx -= nx / n * dot * b; L.vz -= nz / n * dot * b; if (rolling) L.rv *= .3; if (dot < -6) sfx('bounce'); } } }
  if (L.sh === 'cuboid' && !flat && L.up < .5) for (const q of [1.05, -1.05]) { const e = { x: L.x + Math.sin(L.a) * q, z: L.z + Math.cos(L.a) * q, y: L.y }, x = e.x, z = e.z; pushOut(e, .42, H, L.gr ? .45 : .15); L.x += e.x - x; L.z += e.z - z; }
  // up and down
  const y0 = L.y; let h = groundAt(L.x, L.z, L.y, L.gr ? .45 : .05); let on = gOn;
  if (L.sh === 'cuboid' && !flat && L.up < .3 && h < L.y - .3) { const f = groundAt(L.x + Math.sin(L.a) * 1.48, L.z + Math.cos(L.a) * 1.48, L.y, .12), o1 = gOn, b = groundAt(L.x - Math.sin(L.a) * 1.48, L.z - Math.cos(L.a) * 1.48, L.y, .12); if (f > L.y - .3 && b > L.y - .3) { h = Math.max(f, b); on = o1; if (R.onBridge && L.gr) R.onBridge(); } }
  if (L.gr && L.vy <= 0 && h > L.y - (L.sh === 'ball' ? .16 : .5)) { L.vs = (h - y0) / dt; L.y = h; L.vy = 0; L.air = 0; } else { if (L.gr) { L.gr = false; if (L.sh === 'ball' && L.vs > 1) L.vy = Math.min(9.5, L.vs); L.air = 0; } L.air += dt; L.vy -= tune.gravity * dt; if (L.stomp && L.vy < 0) L.vy -= 40 * dt; const roof = roofAt(L.x, L.z, y0) - H; L.y += L.vy * dt; if (L.vy > 0 && L.y > roof) { L.y = Math.max(y0, roof); L.vy = 0; } if (L.vy <= 0 && L.y <= h && y0 >= h - .3) { L.y = h; const hard = L.vy < -9; L.vy = 0; L.gr = true; L.vs = 0; F.pop = Math.max(F.pop, .35); if (L.stomp) { L.stomp = false; shake = .25; sfx('slam'); burst(L.x, L.y + .1, L.z, 0xe8d8b8, 18, 5, 8, .15, .4); strike(L.x, L.z, 2.6, 2, 'cube'); if (R.onStomp) R.onStomp(); } else if (hard) sfx('land'); } }
  gOnLast = L.gr ? on : null; if (L.y < R.low && !backing) back(R.fell && R.fell()); heroPose(dt);
}
let gOnLast = null; // resting, Salsal turns to look at the child (peek)
function heroPose(dt) { F.g.position.set(L.x, L.y, L.z); const still = L.gr && !L.act && Math.hypot(L.vx, L.vz) < .3 && !cutS && !L.lie && !L.up; L.idle = still ? (L.idle || 0) + dt : 0; L.peek = near(L.peek || 0, L.idle > 1.6 ? 1 : 0, dt * 4); F.yaw.rotation.y = turn(L.a, 0, ease(L.peek)); heroLive(F, dt, { vx: L.vx, vz: L.vz, lie: L.lie, lieK: L.lieK, spin: L.spin, flat: L.flat > 0, up: L.up, drill: L.drill, air: !L.gr, hurt: L.inv > .9, squash: L.thump ? -.35 : 0 }); F.shadow.position.y = Math.max(-3, groundAt(L.x, L.z, L.y, .45) - L.y) + .05; F.shadow.visible = F.shadow.position.y > -2.9; }
