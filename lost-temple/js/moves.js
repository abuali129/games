'use strict';
// How the hero moves: recorded movement (Mesh2Motion, CC0; moves-data.js, made by try-mesh2motion/bake.py and build.js). His Blender model stays; arms and legs now bend. Speeds, hits and timing of the game are not touched: only how he looks.
const MV = window.M2M, MN = MV.parts.length, MI = Object.fromEntries(MV.parts.map((p, i) => [p, i])), HIP = .36, KNEE = -.12, ELB = -.1;
const MATS = MAT.clone(), qe = (x, y = 0, z = 0) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z)), qId = new T.Quaternion();
const qmix = (a, b, w) => a.clone().slerp(b, w), rot = (q, x, y, z) => new T.Vector3(x, y, z).applyQuaternion(q);
// one limb = one skin with two bones; the bend is spread softly around the joint
function bendy(l, name, y) {
  const g = geo(name).clone(), p = g.attributes.position, si = new Uint16Array(p.count * 4), sw = new Float32Array(p.count * 4), B = .055;
  for (let i = 0; i < p.count; i++) { let w = clamp((y + B - p.getY(i)) / (2 * B), 0, 1); w = w * w * (3 - 2 * w); si[i * 4 + 1] = 1; sw[i * 4] = 1 - w; sw[i * 4 + 1] = w; }
  g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4));
  const m = new T.SkinnedMesh(g, MATS), a = new T.Bone(), b = new T.Bone(); b.position.y = y; a.add(b); m.add(a); m.updateMatrixWorld(true); m.bind(new T.Skeleton([a, b])); m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
  l.remove(l.children[0]); l.add(m); l.low = b;
}
const heroFig0 = heroFig; heroFig = function () {
  const f = heroFig0(); f.limb.forEach(l => bendy(l, 'hero_leg', KNEE)); f.arm.forEach(l => bendy(l, 'hero_arm', ELB));
  f.arm[1].remove(f.sword); f.arm[1].low.add(f.sword); f.sword.position.set(0, -.27 - ELB, .05); f.mv = { act: null, last: null, n: 0, inv: 0, st: 'go', walk: 0, run: 0, up: 0, cast: 0, guard: 0, stroke: 0, strokeT: -9 }; return f;
};
// a pose = one turn for each part + where the hips are (1 = height of the hips)
function mvAt(name, u, loop) {
  const c = MV.clips[name], n = c.q.length - 1; u = loop ? ((u % 1) + 1) % 1 * n : clamp(u, 0, n); const i = Math.min(n - 1, u | 0), k = u - i, A = c.q[i], B = c.q[i + 1], q = [];
  for (let j = 0; j < MN; j++) { const o = j * 4; q.push(new T.Quaternion(A[o], A[o + 1], A[o + 2], A[o + 3]).normalize().slerp(new T.Quaternion(B[o], B[o + 1], B[o + 2], B[o + 3]).normalize(), k)); }
  return { q, p: c.p[i].map((v, j) => (v + (c.p[i + 1][j] - v) * k) / 1e4) };
}
const LEGP = new Set(['thL', 'shL', 'thR', 'shR', 'hip'].map(k => MI[k]));
const mvMix = (a, b, w, legs = w) => ({ q: a.q.map((q, i) => { const k = LEGP.has(i) ? legs : w; return k <= 0 ? q : qmix(q, b.q[i], Math.min(1, k)); }), p: a.p.map((v, i) => v + (b.p[i] - v) * legs) });
const STROKES = [['combo', 3, 16, .8], ['combo', 17, 27, .5], ['slam', 9, 23, 1]]; // move, first and last picture, how much the legs join in
function mvPose(dt, film) {
  const f = H.f, m = f.mv, i = inp(), l = film ? 0 : Math.hypot(i.x, i.z), t = S.t, go = H.st === 'go' && l > .15, v = go ? tune.speed * Math.min(1, l) * (H.swing ? .45 : 1) * (H.slow > 0 ? .6 : 1) : 0, ease = (a, b, k) => a + (b - a) * Math.min(1, dt * k);
  // standing
  const br = Math.sin(t * 2) * .05; let o = { q: MV.parts.map(() => qId.clone()), p: [0, 0, 0] }; const put = (n, q) => { o.q[MI[n]] = q; }, lean = (n, q, w) => { o.q[MI[n]] = qmix(o.q[MI[n]], q, w); };
  put('upL', qe(.1, 0, .16 + br)); put('loL', qe(-.35, 0, .05 + br)); put('upR', qe(.1, 0, -.16 - br)); put('loR', qe(-.35, 0, -.05 - br)); put('haR', o.q[MI.loR].clone()); put('head', qe(Math.sin(t * 2 + 1) * .025));
  m.guard = ease(m.guard, S.sword && !film && H.st === 'go' && !H.load && R.foes.some(e => !e.dead && dist(e, H) < 7) ? 1 : 0, 6); if (m.guard > .01) o = mvMix(o, mvAt('guard', t / 2.05, true), m.guard * .8);
  // walking and running, in step with the game's own footstep counter
  m.walk = ease(m.walk, go ? 1 : 0, 12); m.run = ease(m.run, clamp((v - 1.8) / 2.6, 0, 1), 10); const u = H.walk / (PI * 2); if (m.walk > .01) o = mvMix(o, mvMix(mvAt('walk', u, true), mvAt('run', u, true), m.run), m.walk);
  if (m.walk > .01) { lean('body', qId, m.walk * m.run * .55); lean('haR', qe(.3, .15), m.walk * .75); } // less lean than the recording: his head is big, and the blade must stay off his face
  // new actions: a sword stroke, a roll, a fall, a hit taken
  if (H.swing && H.swing !== m.last) { if (t - m.strokeT > 1.1) m.stroke = 0; m.strokeT = t; const [c, a, b, lg] = STROKES[m.stroke++ % 3]; m.act = { c, a, b, lg, t: 0, d: .24, rest: .16, up: .035 }; } m.last = H.swing;
  if (H.st === 'roll' && m.st !== 'roll') m.act = { c: 'roll', a: 3, b: 31, lg: 1, t: 0, d: tune.roll_time, rest: .12, up: .04, all: 1 };
  if (H.st === 'down' && m.st !== 'down') m.act = { c: 'fall', a: 42, b: 100, lg: 1, t: 0, d: .95, rest: 9, up: .12, all: 1, stay: 1 };
  if (H.inv > m.inv + .3 && H.st !== 'down' && !m.act) m.act = { c: 'hit', a: 0, b: 9, lg: 0, t: 0, d: .3, rest: .15, up: .05 }; m.inv = H.inv; m.st = H.st;
  const A = m.act; if (A) { A.t += dt; if (A.t >= A.d + A.rest || (A.stay && H.st !== 'down')) m.act = null; else { const k = Math.min(1, A.t / A.d), w = Math.min(1, A.t / A.up, A.stay ? 1 : (A.d + A.rest - A.t) / A.rest); o = mvMix(o, mvAt(A.c, A.a + (A.b - A.a) * k), w, A.all ? w : w * A.lg * (1 - m.walk)); if (A.lg && A.lg < 1) lean('body', qe(.1, .25), w * (1 - A.lg)); } }
  // own poses: using a tool, holding something high
  m.cast = ease(m.cast, H.cast > 0 ? 1 : 0, 22); if (m.cast > .01) { lean('upL', qe(-1.7, 0, .1), m.cast); lean('loL', qe(-2.1, 0, .05), m.cast); lean('body', qe(-.12, -.3), m.cast * .8); }
  m.up = ease(m.up, H.st === 'hold' || H.load ? 1 : 0, 14); if (m.up > .01) for (const [n, s] of [['L', 1], ['R', -1]]) { lean('up' + n, qe(-2.75, 0, s * .35), m.up); lean('lo' + n, qe(-3, 0, s * -.05), m.up); } if (m.up > .01) lean('haR', o.q[MI.loR], m.up);
  if (!A || !A.all) put('head', qmix(o.q[MI.head], qId, .45)); // his big head stays steadier than the body
  // put the parts in place; head, feet and hips never go into the floor
  const q = n => o.q[MI[n]], hip = new T.Vector3(o.p[0] * HIP, HIP + o.p[1] * HIP, o.p[2] * HIP), bp = rot(q('body'), 0, .62 - HIP, 0).add(hip), legs = [['L', 1], ['R', -1]].map(([n, s]) => { const a = rot(q('hip'), .13 * s, 0, 0).add(hip); return { a, k: rot(q('th' + n), 0, KNEE, 0).add(a), n }; });
  let low = 9; for (const g of legs) for (const z of [-.1, .2]) low = Math.min(low, g.k.y + rot(q('sh' + g.n), 0, -.36 - KNEE, z).y); const feet = low, hd = rot(q('body'), 0, .58, 0).add(bp).add(rot(q('head'), 0, .1, 0)); low = Math.min(low, hd.y - .34, hip.y - .17, bp.y + rot(q('body'), 0, .1, -.3).y - .16);
  const y = low < 0 ? -low : A && A.all ? 0 : -feet * (1 - .8 * m.run * m.walk), inv = q('body').clone().invert(); f.feet = feet + y;
  f.body.position.set(bp.x, bp.y + y, bp.z); f.body.quaternion.copy(q('body')); f.head.quaternion.copy(inv).multiply(q('head'));
  legs.forEach((g, j) => { const L = f.limb[j]; L.position.set(g.a.x, g.a.y + y, g.a.z); L.quaternion.copy(q('th' + g.n)); L.low.quaternion.copy(q('th' + g.n)).invert().multiply(q('sh' + g.n)); });
  ['L', 'R'].forEach((n, j) => { const L = f.arm[j]; L.quaternion.copy(inv).multiply(q('up' + n)); L.low.quaternion.copy(q('up' + n)).invert().multiply(q('lo' + n)); }); f.sword.quaternion.copy(q('loR')).invert().multiply(q('haR'));
}
const heroStep0 = heroStep; heroStep = function (dt) { heroStep0(dt); if (H && H.f.mv) mvPose(dt, false); };
const playStep0 = playStep; playStep = function (dt) { const film = !!cutS; playStep0(dt); if (film && cutS && H && H.f.mv) mvPose(dt, true); };
