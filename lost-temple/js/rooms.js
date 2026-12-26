'use strict';
// Lesson words follow the Grade 5 science lesson. One line after each success, never a question.
const LESSON = {
  root: 'كبرت الجذور داخل الشق فكسرت الصخر. هذه تجوية فيزيائية.',
  frost: 'تجمّد الماء في الشق وكبر حجمه فكسر الصخر. هذه تجوية فيزيائية.',
  heat: 'سخن الصخر ثم برد فجأة فتشقّق. درجة الحرارة من عوامل التجوية الفيزيائية.',
  acid: 'المطر الحمضي أذاب الصخر. هذه تجوية كيميائية.',
  ground: 'المياه الجوفية المحمّلة بمواد كيميائية أذابت الصخر. هذه تجوية كيميائية.',
  wind: 'الرياح تنقل الرمال من مكان إلى آخر. هذه تعرية.',
  water: 'المياه المتحركة تنقل الرمال من مكان إلى آخر. هذه تعرية.',
  ice: 'الجليديات تجرّ الصخور معها وهي تنزلق. هذه تعرية.',
  gravity: 'الجاذبية الأرضية أسقطت الصخور إلى أسفل. هذه تعرية.',
  soil: 'التربة السطحية فيها معظم المغذيات والدبال، وتحتها صخور مفتتة، ثم صخور كبيرة.',
  trees: 'مصدات الرياح تحمي التربة من التعرية.',
};
const TOOL_NAME = { root: 'بذور الجذور', frost: 'قارورة الصقيع', acid: 'غيمة المطر الحمضي', wind: 'بوق الريح', tree: 'شتلات الأشجار' };
const ROOMS = [];

// ---- the valley, for the first and last films ------------------------------------------------
let valley = null; const VX = 200;
function valleyShow(on) {
  if (on && !valley) {
    const g = grp(VX, 0, 0), gr = new T.PlaneGeometry(60, 50, 30, 25), p = gr.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), e = Math.max(0, Math.hypot(x * .8, y) - 9); p.setZ(i, e * .28 + hash(x, y, 1) * .35); } gr.rotateX(-PI / 2); gr.computeVertexNormals();
    const mat = new T.MeshLambertMaterial({ color: 0xe8bd74, flatShading: true }), gm = new T.Mesh(gr, mat); gm.receiveShadow = true; g.add(gm); const h = [], crops = grp(), trees = grp(), stumps = [];
    for (const [x, z, a] of [[-6, -1, .3], [-3.4, -3.6, -.2], [5.6, -2.8, .5], [7.6, .6, -.4]]) h.push(P(geo('house'), WH, x, .1, z, 0, a, 0, 1.1, 0));
    for (let i = 0; i < 44; i++) { const c = bl('crop'); c.position.set((i % 11) * .62 - 3.1, .15, Math.floor(i / 11) * 1 + 1.6); crops.add(c); }
    [[-9, -4], [-7.6, -6], [-5, -6.8], [-2, -7.2], [1, -7.4], [4, -7], [7, -6.2], [9.4, -4.4]].forEach(q => { const t = treeFig(1.35, true); t.position.set(q[0], .2, q[1]); t.userData.s = 1.35; trees.add(t); stumps.push(P(cyl(.22, .28, .35, 8), C.wood, q[0], .35, q[1]), P(cyl(.18, .2, .04, 8), 0xd8a868, q[0], .54, q[1])); });
    g.add(mk(h), mk(stumps), crops, trees); valley = { g, mat, crops, trees }; }
  if (on) world.add(valley.g); else if (valley) world.remove(valley.g);
}
function valleySet(k) { valley.mat.color.set(0xe8bd74).lerp(COL.set(0x86b85a), k); valley.crops.children.forEach((c, i) => c.scale.setScalar(clamp(k * 1.6 - (i % 11) * .05, .02, 1))); }
const treesSet = k => valley.trees.children.forEach((c, i) => c.scale.setScalar(Math.max(.01, clamp(k * 2 - i * .12, 0, 1) * 1.35)));
const sandstorm = (n, dir = 1) => { for (let i = 0; i < n; i++) stream(VX - 13 * dir + Math.random() * 9, (Math.random() - .5) * 14, 17 * dir, 1.5, 0xf0cf90, .3); };

// ---- 1. the cracked gate --------------------------------------------------------------------
ROOMS.push({ name: 'البوابة المتشققة', w: 16, d: 36, fog: 0x2a1c38, build() {
  shell(16, 36);
  const gate = (z, type, then) => { wall(-5.05, z, 5.9, 1.7, 1.2); wall(5.05, z, 5.9, 1.7, 1.2); solid(-5.05, z, 2.95, .6); solid(5.05, z, 2.95, .6); return blocker(type, 0, z, 4.2, 2, 1.3, { then }); };
  for (const q of [[-6.8, 12], [6.7, 9], [-6.6, 4], [6.6, 3], [-6.7, -5], [6.5, -8]]) pot(...q);
  const g1 = gate(-1, 'crack', () => { learn('root'); foe('crawler', -3.5, -8); foe('crawler', 3.5, -9); goal('اهزم الحارسين وواصل الطريق'); when(() => !alive(), () => goal('افتح البوابة الأخيرة')); });
  spikes(0, -5, 8, 1.5); gate(-12.5, 'crack', () => { openDoor(); goal('الحق بالظل!'); });
  const start = () => { goal('خذ السيف'); stand(0, 11, 'sword', 'السيف', () => { goal('حارس قادم! اضربه بالسيف'); foe('crawler', 0, 4.5); when(() => !alive(), () => { goal('خذ ما ظهر على القاعدة'); stand(0, 5, 'root', TOOL_NAME.root, () => { goal('جرّب البذور على الصخر المتشقق'); mark(0, .6, 1); R.things[0].wasMark = R.arrow; when(() => g1.busy || g1.dead, () => R.arrow && R.arrow.off && R.arrow.off()); }); }); }); };
  if (S.seen) return start(); S.seen = true;
  cut([
    { t: 4.6, eye: [VX - 5, 6, 17], eye2: [VX, 5, 14], at: [VX, 1, -1], text: 'كان الوادي أخضر، وكانت تربته غنية.', start() { valleyShow(true); valleySet(1); treesSet(1); } },
    { t: 5, eye: [VX, 5, 14], eye2: [VX + 4, 4, 11], at: [VX, 1, -1], text: 'قُطعت الأشجار، فهبّت ريح غاضبة وحملت التربة بعيدًا.', run(k) { treesSet(1 - k * 3); valleySet(1 - k); if (k > .25) sandstorm(3); if (k > .25 && Math.random() < .04) sfx('wind'); } },
    { t: 4.6, eye: [0, 4.5, -7], eye2: [0, 3.4, -10], at: [0, 1.7, -18], text: 'واختفى قلب التربة من المعبد القديم.', start() { valleyShow(false); } },
    { ...thiefRun([[0, 8], [-2, 2], [2, -6], [0, -13], [0, -21]], 3.6, 'هناك من سرقه... إنه يهرب!'), eye: [0, 13, 6], eye2: [0, 10, -6], at: [0, 0, 0], at2: [0, 1, -16] },
  ], start);
} });

// ---- 2. the frozen hall ----------------------------------------------------------------------------
ROOMS.push({ name: 'القاعة المتجمدة', w: 16, d: 36, fog: 0x18283f, sky: 0xd0e8ff, sun: 0xd8ecff, cold: true, build() {
  shell(16, 36, { c: 0x8ea0b4, floor: 0xa9bccc, under: 0x35465a }); const ic = [];
  for (let i = 0; i < 26; i++) { const a = hash(i, 1, 9), s = i % 2 ? 1 : -1; ic.push(P(cone(.12 + a * .14, .6 + a * .9, 5), C.ice, s * (7.4 + a * .4), .3 + a * .3, (hash(i, 5, 5) - .5) * 33, 0, a * 3, s * .2)); } add(mk(ic)); every(dt => { if (Math.random() < .25) stream((Math.random() - .5) * 16, H.z - 7 + Math.random() * 12, 1.2, .6, 0xffffff, 1.5); });
  const gate = (z, type, then) => { wall(-5.05, z, 5.9, 1.7, 1.2, 0x8ea0b4); wall(5.05, z, 5.9, 1.7, 1.2, 0x8ea0b4); solid(-5.05, z, 2.95, .6); solid(5.05, z, 2.95, .6); return blocker(type, 0, z, 4.2, 2, 1.3, { then, c: 0x8b93a4 }); };
  for (const q of [[-6.7, 9], [6.7, 11], [-6.6, 0], [6.6, -3], [-6.6, -12]]) pot(...q);
  gate(5, 'crack', () => { learn('frost'); foe('spitter', -4.5, -3); foe('spitter', 4.5, -3); goal('تفادَ الحجارة، واقترب من الرماة'); });
  spikes(-4, 0, 5, 1.5); spikes(4, 0, 5, 1.5, 1.5);
  gate(-7, 'thick', () => { foe('crawler', -4, -12); foe('crawler', 4, -12); foe('spitter', 0, -15); goal('اهزم الحرّاس ليُفتح الباب'); when(() => !alive(), () => { openDoor(); goal('الباب مفتوح'); }); });
  cut([{ ...thiefRun([[0, 12], [-3, 4], [3, -6], [0, -21]], 2.8, 'الظل يسبقك إلى قاعة باردة'), eye: [0, 12, 16], eye2: [0, 11, 0], at: [0, 0, 7], at2: [0, 0, -13] }], () => { goal('خذ القارورة'); stand(0, 12, 'frost', TOOL_NAME.frost, () => goal('املأ الشق بالماء، ثم جمّده')); });
} });

// ---- 3. the hot guardian ------------------------------------------------------------------------------
ROOMS.push({ name: 'الحارس الملتهب', w: 22, d: 21, fog: 0x301420, sky: 0xffd8b8, sun: 0xffb478, build() {
  shell(22, 21, { c: 0x8f645a, floor: 0xb08c7c, under: 0x4a2420 });
  const fire = add(grp(0, 0, 0)); fire.add(stoneRing(2.35, 0x7a5046, 2.2), mk([P(cyl(2.2, 2.2, .06, 24), 0xff7a2a, 0, .05, 0)], GLOW, false), glow(0xff7a30, 7, 0, 1, 0, .5)); every(() => { if (Math.random() < .35) burst((Math.random() - .5) * 3, .2, (Math.random() - .5) * 3, 0xffa040, 1, .6, -2.5, .12, 3); });
  const pools = [[-6.6, .5], [6.6, .5]].map(q => { const m = add(grp(q[0], 0, q[1])); m.add(stoneRing(2.12, 0xa8bccf), mk([P(cyl(2, 2, .05, 24), C.water, 0, .045, 0)], GLOW, false)); const l = m.add(flat(new T.RingGeometry(.9, 1, 24), 0xd8f6ff, .5, .1)).children[2]; let t = q[0]; every(dt => { t += dt; l.scale.setScalar(.4 + (t % 1.6) / 1.6 * 1.4); l.material.opacity = .5 * (1 - (((t % 1.6) + 1.6) % 1.6) / 1.6); }); return { x: q[0], z: q[1] }; });
  for (const q of [[-9.6, 8], [9.6, 8], [-9.6, -8], [9.6, -8]]) pot(...q);
  let bar; const b = foe('hot', 0, 0, { boss: true, hp: tune.hot_hp, st: 'wait', cracks: 0, hot: 1 }); b.a = 0; const max = b.hp;
  b.hit = n => { b.flash = .12; if (b.st !== 'open') { sfx('clang'); burst(b.x, 1.2, b.z, 0xffd080, 4, 3); if (b.clang !== b.cracks) { b.clang = b.cracks; say('درعه ساخن وصلب! ماذا لو برد فجأة؟'); } return; } b.hp -= n; b.took++; sfx('hit'); burst(b.x, 1.2, b.z, 0xffb070, 10, 4); boss(b.hp / max); if (b.hp <= 0) { b.dead = true; boss(); sfx('kill'); shake = .7; for (let i = 0; i < 4; i++) burst(b.x, 1, b.z, 0x8a6468, 24, 7, 14, .3); R.g.remove(b.g); events.push('kill:hot'); cut([{ t: 1.6, eye: [b.x, 6, b.z + 9], at: [b.x, .6, b.z] }], () => { learn('heat'); goal('خذ الغيمة'); stand(0, 4.5, 'acid', TOOL_NAME.acid, () => { openDoor(); goal('الباب مفتوح'); }); }); } else if (b.took >= max / 3) { b.t = 0; } };
  b.ai = (f, dt, d, to) => {
    f.hot = clamp(f.hot + (f.st === 'open' ? -dt * 4 : dt * .8), 0, 1); f.hotMat.color.setRGB(lerp(.25, 1, f.hot), lerp(.45, .42 + Math.sin(f.n * 8) * .1, f.hot), lerp(.6, .1, f.hot)); let v = 0;
    if (f.st === 'aim') { f.a = turn(f.a, to, dt * 3.4); if (f.t <= 0) { f.st = 'warn'; f.t = .95 * tune.warn_time; sfx('growl'); } }
    else if (f.st === 'warn') { f.b.rotation.x = -.12; f.legs[0].rotation.x = Math.sin(f.n * 22) * .6; burst(f.x - Math.sin(f.a) * 1.5, .1, f.z - Math.cos(f.a) * 1.5, 0xc89070, 1, 2); if (f.t <= 0) { f.st = 'go'; f.t = 2.2; f.b.rotation.x = .1; sfx('lunge'); } }
    else if (f.st === 'go') { v = 10.5; if (d < 1.75) hurt(f.x, f.z); const p = pools.find(q => dist(q, f) < 1.7); if (p) { f.st = 'open'; f.t = tune.crack_time; f.took = 0; f.cracks++; f.b.rotation.x = 0; sfx('steam'); shake = .5; for (let i = 0; i < 3; i++) burst(f.x, .4, f.z, 0xe8f4ff, 16, 4, -1, .3, 2); f.crackM = bl('hot_crack', GLOW); f.b.add(f.crackM); say(f.cracks === 1 ? 'تشقّق درعه! اضرب الآن!' : 'الآن!'); } else if (f.bump) { f.st = 'stun'; f.t = 1.2; shake = .4; sfx('slam'); } }
    else if (f.st === 'stun') { f.b.rotation.z = Math.sin(f.n * 14) * .08; if (f.t <= 0) { f.b.rotation.z = 0; f.st = 'back'; } }
    else if (f.st === 'open') { f.b.position.y = 1; f.b.rotation.z = Math.sin(f.n * 20) * .03; if (f.t <= 0) { f.b.remove(f.crackM); f.b.position.y = 1.15; f.b.rotation.z = 0; f.st = 'back'; if (f.cracks === 1) say('يعود إلى النار ليسخن من جديد'); } }
    else if (f.st === 'back') { const h = Math.hypot(f.x, f.z); f.a = turn(f.a, Math.atan2(-f.x, -f.z), dt * 6); v = 3.6; if (h < .5) { f.st = 'aim'; f.t = f.cracks ? .7 : 1.3; wave(0, 0, 3.6, 5); } }
    if (f.st !== 'warn') f.legs.forEach((l, i) => l.rotation.x = v ? Math.sin(f.n * v * 1.6 + (i % 3 ? PI : 0)) * .7 : 0);
    f.x += Math.sin(f.a) * v * dt; f.z += Math.cos(f.a) * v * dt; f.bump = pushOut(f, 1.2); f.g.position.set(f.x, 0, f.z); f.g.rotation.y = f.a;
  };
  solid(0, 0, 0, 0).on = false; cut([{ t: 2.6, eye: [0, 7, 13], eye2: [0, 4.5, 8], at: [0, 1.2, 0], text: 'حارس من نار يسد الطريق', start() { sfx('growl'); } }, { t: 2.2, eye: [9, 9, 9], at: [6.6, 0, .5], text: 'وعلى جانبيه ماء بارد...' }], () => { b.st = 'aim'; b.t = 1.6; boss(1); goal('اجعله يركض نحو الماء البارد'); });
} });

// ---- 4. the acid garden ---------------------------------------------------------------------------------
ROOMS.push({ name: 'حديقة الحمض', w: 18, d: 38, fog: 0x1c2e28, sky: 0xe8ffd8, build() {
  shell(18, 38, { c: 0x8f9a72, floor: 0xb4b088, under: 0x3c4a34 }); const pl = []; for (let i = 0; i < 24; i++) { const a = hash(i, 3, 3), s = i % 2 ? 1 : -1; pl.push(P(cone(.1, .5 + a * .5, 5), i % 3 ? C.leaf : C.leaf2, s * (8.2 - a * .8), .3, (hash(i, 8, 1) - .5) * 35, a - .5, 0, (a - .5) * .9)); } add(mk(pl));
  const W = 0x8f9a72; // two ways through the first wall: a dark rock with a crack, a pale rock without one
  const seg = (x, z, w) => { wall(x, z, w, 1.7, 1.2, W); solid(x, z, w / 2, .6); };
  seg(0, 9, 2.6); seg(-7.2, 9, 3.6); seg(7.2, 9, 3.6); const two = () => { if (R.two) return; R.two = 1; foe('roller', -3, 2); foe('roller', 4, 0); goal('الدحروج يدوخ إذا اصطدم بالجدار'); };
  blocker('basalt', -3.35, 9, 4, 1.9, 1.2, { then: two }); blocker('lime', 3.35, 9, 4, 1.9, 1.2, { then() { learn('acid'); two(); } });
  for (const q of [[-7.6, 14], [7.6, 14], [-7.6, 4], [7.6, -1]]) pot(...q);
  for (const q of [[-5, 5, 1.2], [5.6, 4.6, 1.1], [0, 1.2, 1]]) { const m = add(grp(q[0], 0, q[1])); m.add(stoneRing(q[2] * 1.04, 0x8a9468, .9), mk([P(cyl(q[2], q[2] * 1.05, .05, 16), C.acid, 0, .035, 0)], GLOW, false)); every(() => { if (Math.random() < .06) burst(q[0] + Math.random() - .5, .1, q[1] + Math.random() - .5, C.acid, 1, .5, 2); if (dist(H, { x: q[0], z: q[1] }) < q[2] - .1) hurt(q[0], q[1]); }); R.haz.push({ x: q[0], z: q[1], hx: q[2], hz: q[2], up: () => true }); }
  seg(-5.65, -4, 6.7); seg(5.65, -4, 6.7); blocker('lime', 0, -4, 4.4, 2, 1.3, { then() { learn('acid'); goal('وجّه الماء إلى الصخر الذي يسد الباب'); sfx('water'); } });
  // the spring: two stone gates choose where the water runs
  const plug = blocker('lime', 0, -18.3, 3.4, 2.6, 1.2, {}); plug.use = () => { say('الصخر سميك جدًا على المطر. الماء الجاري تحته أقوى.'); sfx('no'); return true; };
  const paths = { base: [[-8.4, -9], [-3, -9]], a0: [[-3, -9], [-3, -6]], a1: [[-3, -9], [3, -9]], b0: [[3, -9], [8.6, -9]], b1: [[3, -9], [3, -14.5], [0, -14.5], [0, -17.6]] }, wet = {}, dry = {};
  const strip = (pts, c, y, w, mat) => { const p = []; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], dx = b[0] - a[0], dz = b[1] - a[1]; p.push(P(box(Math.abs(dx) + w, .04, Math.abs(dz) + w), c, (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, 0, 0, 0, 1, 0)); } const m = mk(p, mat, false); return add(m); };
  for (const k in paths) { dry[k] = strip(paths[k], 0x6c6a50, .02, 1); wet[k] = strip(paths[k], 0x4ad0c0, .045, .74, GLOW); }
  add(mk([boulder(1.05, 0x8a9478, 1, -8.6, .5, -9), P(cyl(.4, .4, .2, 12), 0x4ad0c0, -8, .3, -9, 0, 0, -.6)])); for (const q of [[-3, -5.6], [8.4, -9]]) add(mk([P(cyl(.8, .8, .05, 14), 0x24201c, q[0], .05, q[1])]));
  const st = { a: 0, b: 0 }, show = () => { wet.a0.visible = !st.a; wet.a1.visible = !!st.a; wet.b0.visible = st.a && !st.b; wet.b1.visible = !!(st.a && st.b); }; show(); let flow = 0;
  const valve = (id, x, z) => { const m = add(grp(x, 0, z)); m.add(bl('lever')); const w = grp(0, .5, 0); w.add(bl('valve')); m.add(w); const t = id === 'a' ? [PI / 2 * 0, PI / 2] : [PI / 2, 0]; w.rotation.y = t[0]; const h = { x, z, r: .6, hit() { if (this.wait > S.t || R.open) return; this.wait = S.t + .5; st[id] ^= 1; sfx('lever'); const a = w.rotation.y; over(.3, k => w.rotation.y = lerp(a, t[st[id]], k)); show(); if (st.a && st.b) say('الماء يجري تحت الصخر...'); } }; R.hits.push(h); solid(x, z, .4, .4); R.things.push({ x, z, act() { h.hit(); return true; } }); };
  valve('a', -3, -9); valve('b', 3, -9);
  every(function f(dt) { if (st.a && st.b) { flow += dt; if (Math.random() < .5) burst((Math.random() - .5) * 3, .3, -17.5, Math.random() < .5 ? C.lime : 0x4ad0c0, 1, 1.5, 4); plug.m.scale.y = Math.max(.02, 1 - flow / 3.4); if (flow > 3.4) { f.dead = true; plug.dead = true; plug.s.on = false; R.g.remove(plug.m); learn('ground'); foe('roller', -5, -13); foe('roller', 5, -12); goal('حارسان أخيران!'); when(() => !alive(), () => { openDoor(); goal('الباب مفتوح'); }); } } });
  goal('طريقان، وصخران مختلفان. انظر جيدًا!');
} });

// ---- 5. the buried hall --------------------------------------------------------------------------------
ROOMS.push({ name: 'القاعة المدفونة', w: 25, d: 26, fog: 0x3a2a20, sun: 0xffd8a0, build() {
  shell(25, 26, { floor: 0xd6bd90 }); let got = 0; const lampsM = [];
  for (let i = 0; i < 4; i++) { const l = add(grp((i < 2 ? -1 : 1) * (i % 2 ? 2.9 : 3.9), 0, -12)); l.add(bl('brazier')); const g = glow(C.teal, 2, 0, 1.4, 0, .9); g.visible = false; const c = at(bl('crystal', GLOW), 0, 1.45, 0, .8); c.visible = false; l.add(g, c); lampsM.push([g, c]); }
  const gem = (x, z, id, test) => { const m = add(grp(x, .1, z)); m.add(at(bl('crystal', GLOW), 0, .7, 0, 1.1), glow(C.teal, 2, 0, .6, 0, .6)); every(function f(dt) { m.rotation.y += dt * 2; if (!test() || dist(H, { x, z }) > 1.15) return; f.dead = true; R.g.remove(m); lampsM[got].forEach(q => q.visible = true); got++; sfx('get'); burst(x, .7, z, C.teal, 14, 4); learn(id); goal(got < 4 ? `أُضيئت ${ar(got)} من ٤` : 'اهزم من بقي من الحرّاس'); if (got === 2) foe('roller', 0, -7); if (got === 3) { foe('spitter', -3, -8); foe('crawler', 3, -8); } if (got === 4) when(() => !alive(), () => { openDoor(); goal('الباب مفتوح'); }); }); };
  // wind and a dune
  const dune = blocker('dune', -9, -6, 4.6, 2, 4, { blows: 3 }); gem(-9, -6, 'wind', () => dune.dead);
  // moving water and a sand bank
  const bank = add(mk(ROCKS.dune(4.4, 1.5, 3.4))); bank.position.set(9, 0, -5); const bs = solid(9, -5, 2.2, 1.7); let washed = false; R.things.push({ x: 9, z: -5, hx: 2.2, hz: 1.7, use(t) { say(t === 'wind' ? 'الرمل مبلل وثقيل على الريح. هل من ماء يجرفه؟' : 'هذا رمل مبلل. هل من ماء يجرفه؟'); sfx('no'); return true; } }); gem(9, -5, 'water', () => washed);
  add(mk([P(slab(3, 1.6, .7), 0x8a6040, 9, .8, -11.6)])); const gateM = add(mk([P(slab(1.3, 1, .3), C.water, 9, .8, -11.1)])); const lev = add(grp(5.8, 0, -8.6)); lev.add(bl('lever')); const st = grp(0, .3, 0); st.add(bl('lever_arm')); st.rotation.z = .6; lev.add(st); solid(5.8, -8.6, .35, .35);
  const pull = { x: 5.8, z: -8.6, r: .5, hit() { if (this.used) return; this.used = true; sfx('lever'); sfx('water'); st.rotation.z = -.6; const w = add(mk([P(box(2.6, .1, 1), 0x49b4ec, 0, .12, .5)], GLOW, false)); w.position.set(9, 0, -11); over(2.6, k => { gateM.position.y = -k * .9; w.scale.z = 1 + Math.min(1, k * 2) * 11; bank.scale.set(1, Math.max(.02, 1 - Math.max(0, k - .3) * 1.4), 1); bank.position.z = -5 + Math.max(0, k - .3) * 5; if (k > .3) burst(9 + (Math.random() - .5) * 3, .3, bank.position.z + 1, 0xc89a5a, 1, 2); if (dist(H, { x: 9, z: clamp(H.z, -11, -11 + w.scale.z) }) < 1.4) H.pz = 4; }, () => { washed = true; bs.on = false; R.g.remove(bank); R.things.forEach(t => { if (t.x === 9 && t.z === -5) t.dead = true; }); over(1.2, k => w.scale.x = 1 - k * .98, () => R.g.remove(w)); }); } }; R.hits.push(pull); R.things.push({ x: 5.8, z: -8.6, can: () => !pull.used, act() { pull.hit(); return true; } });
  // sliding ice and the stones in its path
  const sx = -9.3; add(mk([P(box(3.2, .05, 9.5), 0xbfe4f4, sx, .03, 5.6)])); const ice = add(bl('ice')); ice.position.set(sx, 0, 2); const is = solid(sx, 2, 1.3, 1.1), stones = [0, 1, 2, 3, 4].map(i => { const m = add(mk([boulder(.6, 0x9a8a80, i, 0, .4, 0)])); m.position.set(sx - 1.1 + (i % 3) * 1.1, 0, 5.6 + (i / 3 | 0) * .9); return m; }), ss = solid(sx, 6, 1.6, .9); let slid = false, pushT = 0;
  R.things.push({ x: sx, z: 6, hx: 1.6, hz: .9, use() { say('صخور كثيرة. ما الذي يستطيع جرّها كلها؟'); sfx('no'); return !slid; } }); gem(sx, 6, 'ice', () => slid);
  const slide = () => { if (is.go) return; is.go = true; sfx('ice'); over(1.9, k => { const z = lerp(2, 9.6, k * k); ice.position.z = is.z = z; if (z > 4.2) stones.forEach((m, i) => { m.position.z = Math.max(m.position.z, z + 1.3 + (i / 3 | 0) * .7); m.rotation.x += .1; }); ss.z = Math.max(6, z + 1.7); burst(sx, .1, z, C.ice, 1, 2); if (dist(H, { x: sx, z: z + 1.5 }) < 1.7) { H.px = 9; } }, () => { slid = true; ss.on = false; shake = .4; sfx('slam'); }); }; is.hitme = true;
  every(dt => { if (is.go) return; if (Math.abs(H.x - sx) < 1.5 && H.z < 1.2 && H.z > -.2 && H.vz > 2) { pushT += dt; ice.position.x = sx + Math.sin(S.t * 50) * .03; if (pushT > .35) slide(); } else pushT = 0; }); R.hits.push({ x: sx, z: 2, r: 1.3, hit() { if (H.z < 1.5) slide(); else { sfx('clang'); say('ادفع الجليد من الجهة الأخرى'); } } }); mark(sx, -.4, .7).off;
  // gravity: a wedge holds the stones on the ledge
  const gx = 9.6; wall(gx, 2.2, 5, 2.4, 2.2, 0xb8925e); add(mk([P(slab(4.6, .3, 1.6), 0xc89a62, gx, 2.5, 2.2)])); solid(gx, 2.2, 2.5, 1.1); const balls = [-1.3, 0, 1.3].map((o, i) => { const m = add(mk([boulder(.75, 0xa08878, i)])); m.position.set(gx + o, 3.3, 2.2 + (i % 2) * .2); return m; }), wedge = add(mk([P(cyl(.12, .12, 3.4, 7), C.wood, 0, 0, 0, 0, 0, PI / 2), P(box(.3, .9, .3), C.wood, -1.7, -.3, 0), P(sph(.2, 8), C.teal, -1.7, .3, 0)])); wedge.position.set(gx - .6, 2.9, 3.2); const shellM = add(bl('geode')); shellM.position.set(gx, 0, 6); const gs = solid(gx, 6, 1.3, 1.2); let fell = false; gem(gx, 6, 'gravity', () => fell);
  R.things.push({ x: gx, z: 6, hx: 1.3, hz: 1.2, use() { if (fell) return false; say('قشرة صلبة. لو سقط عليها شيء ثقيل من أعلى...'); sfx('no'); return true; } });
  const post = { x: gx - 2.3, z: 3.6, r: .6, hit() { if (this.used) return; this.used = true; sfx('lever'); const z0 = balls.map(b => b.position.z); warnDisc(gx, 6, 1.9, .55); over(.95, k => { wedge.position.y = 2.9 - k * 2.6; wedge.rotation.x = k * 2; balls.forEach((b, i) => { const q = clamp(k * 1.25 - i * .08, 0, 1); b.position.z = lerp(z0[i], 6 + (i - 1) * .3, q); b.position.y = q < .4 ? 3.3 : Math.max(.5, 3.3 - (q - .4) * (q - .4) * 9); b.rotation.x += .15; }); }, () => { fell = true; gs.on = false; shake = .7; sfx('break'); R.g.remove(shellM, wedge); balls.forEach((b, i) => { burst(b.position.x, .6, b.position.z, 0x8d7466, 12, 5, 14, .22); R.g.remove(b); }); if (dist(H, { x: gx, z: 6 }) < 1.9) hurt(gx, 6); }); } }; const pm = add(mk([P(cyl(.1, .14, 2.8, 7), C.wood, 0, 1.4, 0), P(sph(.2, 8), C.teal, 0, 1.2, 0, 0, 0, 0, 1.2)])); pm.position.set(post.x, 0, post.z); solid(post.x, post.z, .15, .15); R.hits.push(post); R.things.push({ x: post.x, z: post.z, can: () => !post.used, act() { post.hit(); return true; } });
  for (const q of [[-11.5, -1], [11.5, -1.4], [3, 11], [-3, 11]]) pot(...q);
  cut([{ ...thiefRun([[0, 9], [3, 2], [-3, -5], [0, -16]], 2.8, 'رمل في كل مكان، وأربعة أضواء مدفونة'), eye: [0, 17, 17], eye2: [0, 15, 9], at: [0, 0, 2], at2: [0, 0, -4] }], () => { goal('خذ البوق'); stand(0, 7, 'wind', TOOL_NAME.wind, () => { goal('أخرج الأضواء الأربعة المدفونة'); foe('stomper', 0, -4); say('إذا دكّ الأرض، تدحرج عبر الموجة'); }); });
} });

// ---- 6. the dead garden --------------------------------------------------------------------------------------
ROOMS.push({ name: 'الحديقة الميتة', w: 20, d: 23, fog: 0x2c2430, build() {
  shell(20, 23, { floor: 0xb89a78 }); const bx = 0, bz = -3; let layer = [], miss = 0, tree = null, ready = false;
  add(mk([...[-2.2, 2.2].flatMap(q => [-1.8, 0, 1.8].map((o, i) => P(geo('block' + i), 0xb8895c, bx + o, .27, bz + q, 0, 0, 0, [.94, .66, .42]))), ...[-2.6, 2.6].flatMap(q => [-1, 1].map((o, i) => P(geo('block' + (i + 1)), 0xb8895c, bx + q, .27, bz + o, 0, PI / 2, 0, [1.04, .66, .42]))), P(box(5, .05, 4.2), 0x2c1c18, bx, .02, bz)])); const bs = solid(bx, bz, 2.8, 2.4);
  // an old picture on the wall: what healthy ground looks like inside
  const pic = []; pic.push(P(slab(4.4, 3, .2), 0xe6d2a8, 0, 1.7, 0)); for (let i = 0; i < 9; i++) pic.push(P(sph(.3 + hash(i, 1, 1) * .16, 7), C.rock, -1.7 + i * .43, .62 + (i % 2) * .2, .12, 0, 0, 0, [1, .8, .3])); pic.push(P(box(4, .6, .06), C.soil2, 0, 1.45, .12)); for (let i = 0; i < 12; i++) pic.push(P(sph(.09, 6), C.rock, -1.8 + i * .33, 1.35 + (i % 3) * .12, .17, 0, 0, 0, [1, 1, .4])); pic.push(P(box(4, .62, .06), C.soil, 0, 2.05, .12)); for (let i = 0; i < 6; i++) pic.push(P(cone(.1, .4, 5), C.leaf, -1.6 + i * .64, 2.55, .15), P(box(.05, .45, .05), 0xd8b890, -1.6 + i * .64, 2.12, .17, 0, 0, i % 2 ? .4 : -.4)); const pm = add(mk(pic)); pm.position.set(-6.7, .2, -11.3); add(glow(0xffe0a0, 4, -6.7, 2, -10.4, .35));
  const KIND = { big: { n: 'صخور كبيرة', c: C.rock, mk: () => [0, 1, 2, 3, 4].map(i => boulder(.44, 0xa8a4b0, i, (i % 3 - 1) * .6, .32 + (i / 3 | 0) * .48, (i % 2) * .5 - .2)) }, mid: { n: 'صخور مفتتة وقليل من الدبال', c: C.soil2, mk: () => [P(geo('pile'), 0xa0703e), ...[...Array(12)].map((_, i) => boulder(.13, 0xa8a4b0, i, Math.cos(i * 2.4) * (.3 + i * .05), .74 - i * .045, Math.sin(i * 2.4) * (.3 + i * .045)))] }, top: { n: 'تربة سطحية فيها دبال', c: C.soil, mk: () => [P(geo('pile'), 0x5e3c28), ...[...Array(7)].map((_, i) => P(cone(.05, .3, 4), i % 2 ? C.leaf : 0x9a6a3a, Math.cos(i * 1.7) * .5, .68 - (i % 3) * .08, Math.sin(i * 1.7) * .4, 0, 0, (i % 3 - 1) * .5))] } };
  const bed = add(grp(bx, .06, bz)), draw = () => { free(bed); bed.clear(); layer.forEach((k, i) => { const p = [P(box(4.8, .3, 3.9), KIND[k].c, 0, .12 + i * .26, 0)]; for (let q = 0; q < 26; q++) { const a = (hash(q, i, 1) - .5) * 4.4, b = (hash(q, i, 2) - .5) * 3.5; if (k === 'big') p.push(boulder(.36, 0xa8a4b0, q, a, .2 + i * .26, b)); if (k === 'mid') p.push(boulder(.11, 0xa8a4b0, q, a, .28 + i * .26, b)); if (k === 'top' && q < 14) p.push(P(cone(.05, .24, 4), q % 2 ? C.leaf : 0x9a6a3a, a, .36 + i * .26, b)); } bed.add(mk(p)); }); };
  const reset = why => { miss++; S.wrong++; ready = false; say(why); sfx('no'); shake = .3; after(1.4, () => { burst(bx, .8, bz, C.soil2, 26, 6); layer = []; draw(); if (miss >= 2) goal('انظر إلى الرسم على الجدار: الصخور الكبيرة في الأسفل'); }); };
  const put = k => { layer.push(k); draw(); sfx('drop'); burst(bx, .8, bz, KIND[k].c, 14, 3); if (layer.length === 1 && !R.w1) { R.w1 = 1; after(.8, () => { foe('crawler', -7, 5); foe('crawler', 7, 5); }); } if (layer.length === 2 && !R.w2) { R.w2 = 1; after(.8, () => foe('stomper', 0, 8)); }
    if (layer.length === 3) { if (layer.join() === 'big,mid,top') { ready = true; learn('soil'); goal('ازرع بذرة في التربة'); mark(bx, bz + 3.2, .8); } else reset(layer[2] !== 'top' ? 'لن تنمو البذرة: التربة السطحية يجب أن تكون في الأعلى!' : 'التربة تنهار: الصخور الكبيرة يجب أن تكون في الأسفل!'); } };
  const pick = (k, x, z) => { const m = add(mk(KIND[k].mk())); m.position.set(x, 0, z); solid(x, z, .8, .7); R.things.push({ x, z, reach: .9, can: () => !(ready || tree || layer.length > 2 || (H.load && H.load.k === k)), act() { if (ready || tree || layer.length > 2 || (H.load && H.load.k === k)) return false; if (H.load) H.f.g.remove(H.load.c); const c = mk(KIND[k].mk()); c.scale.setScalar(.55); c.position.set(0, 1.75, 0); H.f.g.add(c); H.load = { k, c }; H.slow = 1; sfx('pick'); say(KIND[k].n); return true; } }); }; pick('top', -7.4, 3.4); pick('big', 0, 5.6); pick('mid', 7.4, 3.4);
  R.things.push({ x: bx, z: bz, hx: 2.8, hz: 2.4, reach: 2.4, can: () => !!H.load && layer.length < 3, act() { if (!H.load || layer.length > 2) return false; H.f.g.remove(H.load.c); put(H.load.k); H.load = null; H.slow = 0; return true; }, use(t) { if (tree) return false; if (t !== 'root') { return false; } if (!ready) { say(layer.length ? 'الأرض لم تكتمل بعد' : 'لا توجد تربة هنا'); sfx('no'); return true; }
    tree = add(treeFig(1, true)); tree.position.set(bx, .7, bz); sfx('grow'); if (R.arrow) R.arrow.off && R.arrow.off(); cut([{ t: 3.4, eye: [0, 9, 9], eye2: [0, 7, 7], at: [0, 1, -3], at2: [0, 3, -9], text: 'عادت الحياة إلى الحديقة', run(k) { tree.scale.setScalar(.05 + ease(Math.min(1, k * 1.3)) * 2.1); if (Math.random() < .5) burst(bx + (Math.random() - .5) * 4, 1 + k * 3, bz, C.leaf, 1, 2, 3); if (k > .6) openDoor(); }, end() { tree.scale.setScalar(2.15); openDoor(); } }], () => { stand(5, -6, 'tree', TOOL_NAME.tree, () => goal('الظل خلف هذا الباب. استعد!')); }); return true; } });
  for (const q of [[-9, 9], [9, 9], [-9, -5], [9, -8]]) pot(...q);
  cut([{ t: 3, eye: [-5, 5, -2], eye2: [-6.4, 3.4, -5.6], at: [-6.7, 1.8, -11.3], text: 'حديقة ماتت لأن أرضها ذهبت مع الريح' }], () => { goal('أعد بناء الأرض: احمل الأكوام إلى الحوض'); });
} });

// ---- 7. the storm ----------------------------------------------------------------------------------------------
ROOMS.push({ name: 'قلب العاصفة', w: 25, d: 25, fog: 0x241a3c, sky: 0xd8d0ff, sun: 0xc8b8ff, build() {
  shell(25, 25, { c: 0x7c6a8a, floor: 0x9a88a0, under: 0x2c2040, lamps: [[-11, 10], [11, 10], [-11, -11], [11, -11]] });
  const s = foe('storm', 0, -5, { boss: true, st: 'wait', stage: 0, turn: 0, ang: 0 }), ORDER = ['dune', 'lime', 'crack'], NEED = { dune: 'wind', lime: 'acid', crack: 'root' }; s.n = 0; const orb = glow(0xffd75a, 2.4, 0, 1.6, 0, .9); s.b.add(orb); let mounds = [], planted = 0, phase = 'armor', touch = 0;
  const plates = () => s.arm[ORDER[s.stage]]; const HINT = { dune: 'درعه من رمل مفكك...', lime: 'صخر باهت بلا شقوق...', crack: 'صخر فيه شقوق...' };
  s.hit = () => { s.flash = .1; if (phase === 'armor') { sfx('clang'); burst(s.x, 1.4, s.z, 0xb0a0c0, 4, 3); if (s.told !== s.stage) { s.told = s.stage; say('السيف لا يكفي. أي قوة تناسب هذا الدرع؟'); } } else if (phase === 'bare') { sfx('swing'); burst(s.x, 1.6, s.z, 0x8a7ac0, 8, 4); if (!touch++) say('السيف يمر عبر الريح!'); if (touch === 2) plantPhase(); } };
  const thing = { x: 0, z: 0, hx: 1, hz: 1, reach: 1.6, use(t) { if (s.st !== 'rest' || phase !== 'armor') { if (t !== 'tree' && dist(s, H) < 5) say('سريع جدًا! انتظر حتى يهدأ'); return false; } const k = ORDER[s.stage], ok = t === NEED[k] || (k === 'crack' && t === 'frost'); if (!ok) { sfx('no'); S.wrong++; say(WRONG[k][t] || HINT[k]); return true; }
    const ps = plates(); s.stage++; s.t = 1.6; s.st = 'burst'; sfx(t === 'acid' ? 'fizz' : t === 'wind' ? 'horn' : t === 'frost' ? 'ice' : 'grow'); over(1.2, q => ps.forEach(p => { if (k === 'crack') p.rotation.z = Math.sin(q * 60) * .1; else p.scale.setScalar(1 - q * .95); }), () => { shake = .5; sfx('break'); ps.forEach(p => { burst(s.x + Math.sin(p.userData.a) * 1.4, p.userData.y, s.z + Math.cos(p.userData.a) * 1.4, k === 'dune' ? 0xe8bd74 : k === 'lime' ? C.lime : 0x6f6470, 12, 5, 13, .22); s.b.remove(p); }); learn(k === 'dune' ? 'wind' : k === 'lime' ? 'acid' : t); boss(1 - s.stage / 3 * .6); if (s.stage === 3) { phase = 'bare'; goal('سقط الدرع! اضرب الآن'); after(9, () => { if (phase === 'bare') plantPhase(); }); } }); return true; } }; R.things.push(thing);
  function plantPhase() { phase = 'plant'; s.st = 'fly'; s.t = 1; const pts = [[-8, -2], [-4.4, -4.6], [0, -5.6], [4.4, -4.6], [8, -2]];
    cut([{ t: 4.6, eye: [0, 11, 9], eye2: [0, 8, 6], at: [0, 1.5, -5], text: 'هذا الظل هو ريح الوادي! لا شيء يهدئها منذ قُطعت الأشجار.' }, { t: 3.4, eye: [0, 12, 10], at: [0, 0, -3], text: 'الريح لا تُقتل... لكن الأشجار تكسر قوّتها.', start() { for (const q of pts) { const m = add(grp(q[0], 0, q[1])); m.add(mk([P(cyl(.85, .9, .16, 14), C.soil, 0, .08, 0), P(geo('stonering'), 0xb08a64, 0, 0, 0, 0, 0, 0, [.98, 1, .98], 0)])); const g = flat(new T.RingGeometry(1.15, 1.3, 26), C.teal, .8, .08); m.add(g); mounds.push({ x: q[0], z: q[1], m, g }); } } }], () => { s.x = 0; s.z = -9.4; S.tool = 'tree'; hud(); goal('ازرع خمس أشجار في وجه الريح'); mounds.forEach(q => R.things.push({ x: q.x, z: q.z, hx: .5, hz: .5, reach: .4, use(t) { if (t !== 'tree' || q.done) return false; q.done = true; this.dead = true; planted++; q.g.visible = false; const tr = add(treeFig(1, true)); tr.position.set(q.x, .15, q.z); solid(q.x, q.z, .25, .25); sfx('grow'); over(1.2, k => tr.scale.setScalar(.05 + ease(k) * .95)); every(() => { tr.rotation.x = Math.sin(S.t * 5 + q.x) * .06 * (5 - planted) + .02; }); boss(.4 * (1 - planted / 5)); if (planted < 5) goal(`${ar(planted)} من ٥`); else win(); return true; } })); }); }
  function win() { boss(); R.push = null; learn('trees'); events.push('win'); S.won = true; after(1.4, () => cut([
    { t: 4, eye: [0, 8, 5], eye2: [0, 6, 1], at: [0, 2, -8], text: 'هدأت الريح أخيرًا', start() { sfx('calm'); }, run(k) { s.b.scale.setScalar(1 - k * .7); s.mat.color.set(0x5b4a8a).lerp(COL.set(0xa8f0ff), k); s.face.material.color.set(C.ember).lerp(COL.set(0x3fe0d0), k); } },
    { t: 3.4, eye: [0, 5, 0], at: [0, 1.4, -6], text: 'وأعادت قلب التربة', run(k) { s.b.position.y = .2; orb.scale.setScalar(2.4 + k * 5); } },
    { t: 5.6, eye: [VX + 4, 4, 11], eye2: [VX, 6, 16], at: [VX, 1, -1], text: 'زرع أهل الوادي الأشجار من جديد، فبقيت التربة في مكانها.', start() { valleyShow(true); valleySet(0); treesSet(0); }, run(k) { treesSet(k * 1.4); valleySet(clamp(k * 1.6 - .5, 0, 1)); if (k < .25) sandstorm(1); } },
    { t: 3, eye: [VX, 6, 16], eye2: [VX - 3, 7, 18], at: [VX, 1.4, -1], text: 'والريح؟ صارت نسيمًا لطيفًا.', run() { if (Math.random() < .3) stream(VX - 10 + Math.random() * 14, Math.random() * 8 - 4, 4, .5, 0xc8f0a0, 1.5); }, end() { setScene('results'); } }], () => {})); }
  s.ai = (f, dt, d, to) => {
    f.rings.forEach((r, i) => { r.rotation.z += dt * (9 - i * .5) * (f.st === 'rest' ? .4 : 1); r.position.x = Math.sin(f.n * 3 + i * .5) * .12; }); f.mat.color.set(0x5b4a8a); f.a = turn(f.a, to, dt * 4); thing.x = f.x; thing.z = f.z; let y = .2;
    if (S.won) return; const left = 1 - planted / 5;
    if (phase === 'plant') { R.push = { x: Math.sin(S.t * .7) * .5 * left, z: tune.wind_push * left }; for (let i = 0; i < 2; i++) if (Math.random() < left) stream((Math.random() - .5) * 24, -10 + Math.random() * 8, 0, 13 * left + 3, 0xd8c8f0); f.b.scale.setScalar(.6 + .4 * left); f.z = -9.6; f.x = Math.sin(f.n * .6) * 6 * left; if (f.t <= 0) { f.t = 1.9 + planted * .25; f.turn++; f.turn % 2 ? lane(H.x) : fall(2 + (planted > 2)); } }
    else if (f.st === 'fly') { f.ang += dt * .7; const tx = Math.sin(f.ang) * 6.5, tz = Math.cos(f.ang * 1.3) * 4.5 - 2; f.x = lerp(f.x, tx, dt * 1.6); f.z = lerp(f.z, tz, dt * 1.6); y = .8; if (f.t <= 0) { f.turn++; if (f.turn % 4 === 0) { f.st = 'rest'; f.t = tune.storm_rest; sfx('wind'); if (f.stage < 3 && f.hinted !== f.stage) { f.hinted = f.stage; goal('هدأ قليلًا. اقترب!'); say(HINT[ORDER[f.stage]]); } } else { f.t = 1.9 - f.stage * .15; f.turn % 4 === 2 ? (lane(H.x), f.stage && lane(H.x + (H.x > 0 ? -5 : 5))) : fall(3 + f.stage); } } }
    else if (f.st === 'rest') { f.x = lerp(f.x, clamp(f.x, -5, 5), dt * 2); f.z = lerp(f.z, clamp(f.z, -4, 3), dt * 2); if (f.t <= 0 && phase === 'armor') { f.st = 'fly'; f.t = .8; } }
    else if (f.st === 'burst' && f.t <= 0) { if (phase === 'armor') { f.st = 'fly'; f.t = 1; if (f.stage < 3) after(.6, () => foe(f.stage === 1 ? 'crawler' : 'roller', f.x > 0 ? -8 : 8, 6)); } else { f.st = 'rest'; f.t = 9; } }
    if (d < 1.6 && f.st === 'fly' && phase === 'armor') hurt(f.x, f.z); f.b.position.y = lerp(f.b.position.y, y, dt * 3); f.g.position.set(f.x, 0, f.z); f.g.rotation.y = f.a;
  };
  function lane(x) { x = clamp(x, -11, 11); const w = 2.2, m = add(flat(new T.PlaneGeometry(w, 25), C.ember, .28, .07)); m.position.x = x; sfx('growl'); const tt = 1 * tune.warn_time; over(tt, k => m.material.opacity = .16 + k * .3, () => { sfx('wind'); let t = 0; m.material.color.setHex(0xd8c8ff); every(function f(dt) { t += dt; m.material.opacity = .5 * (1 - t / .5); for (let i = 0; i < 4; i++) stream(x + (Math.random() - .5) * w, -12 + Math.random() * 18, 0, 20, 0xe8dcff); if (Math.abs(H.x - x) < w / 2 + .1 && t < .35) hurt(H.x, H.z - 1); if (t > .5) { f.dead = true; R.g.remove(m); } }); }); }
  function fall(n) { for (let i = 0; i < n; i++) { const a = rng() * PI * 2, q = i ? 1.5 + rng() * 3.5 : 0, x = clamp(H.x + Math.sin(a) * q, -11, 11), z = clamp(H.z + Math.cos(a) * q, -9, 11), m = add(mk([boulder(.75, 0x9484a4, i)])); m.position.set(x, 12, z); warnDisc(x, z, 1.15, 1.05 * tune.warn_time + i * .12, () => { R.g.remove(m); burst(x, .5, z, 0x7c6a8a, 9, 4.5, 14, .2); sfx('slam'); shake = Math.max(shake, .15); if (dist(H, { x, z }) < 1.35) hurt(x, z); }); over(1.05 * tune.warn_time + i * .12, k => { m.position.y = 12 * (1 - k * k); m.rotation.x = k * 4; }); } }
  for (const q of [[-11.3, 5], [11.3, 5], [-11.3, -6], [11.3, -6]]) pot(...q);
  cut([{ t: 3.2, eye: [0, 7, 8], eye2: [0, 4.5, 3], at: [0, 2, -5], text: 'لم يعد للظل مكان يهرب إليه', start() { sfx('wind'); } }, { t: 2.6, eye: [3.5, 4, 1], at: [0, 2, -5], text: 'صار عاصفة تلبس درعًا من صخر' }], () => { s.st = 'fly'; s.t = 1.2; s.turn = 0; boss(1); goal('تفادَ هجماته حتى يهدأ'); });
} });
