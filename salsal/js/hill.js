'use strict';
// Toy hill: the lump finds the ball, the cylinder and the cone, and meets the paper beetle.
const HILL = [[-28, 0], [-37, 6], [-41, 6], [-57, .2], [-62, 2.7, 1]];
PLACE.hill = {
  name: 'تَلُّ الأَلْعابِ', follow: 6, cam: camPlay,
  build() {
    land(-12, 12, 8, -28, 0); land(-6, 6, -28, -62, HILL); fence(-12, 8, -28); fence(12, 8, -28); fenceX(8, -11, 11); for (const s of [1, -1]) { fence(s * 6, -29, -61, HILL); wall(s * 6, s * 12, -28, -28.6, -5, 30); for (let i = 0; i < 3; i++) add(at(bl('pencil', tint(PENCIL[i]), false), s * (7.5 + i * 2), 0, -28.3)); }
    flatHouse(0, -7.5, .06, -20, .3); flatHouse(1, 7.6, .06, -21, -.4); flatHouse(2, -8, .06, 0, .2); deco('tree', 9.5, 0, 3); deco('conetree', -10, 0, -11); deco('conetree', 10, 0, -9); wall(9, 10, 2.5, 3.5, 0, 4);
    thing('orange', -4, -9); thing('drum', 5, -13); thing('hat', 1.5, -18); thing('football', -4.4, -25);
    // the river of glue and the landing
    const glue = flat(new T.PlaneGeometry(90, 34), 0x8ad8f0, .85, -4); glue.position.z = -66; add(glue); land(-8, 8, -70, -84, .6); fence(-8, -70.5, -84, .6); fence(8, -70.5, -84, .6);
    thing('drum', -4, -78); thing('can', 4.5, -79); thing('orange', 0, -76.5);
    // the lane of crumpled paper: only a rolling cylinder irons it flat, because it presses along a whole line
    land(-3.6, 3.6, -84, -108, .6, 0xe8d0a0, 0xe0c690); fence(-3.6, -84.5, -108, .6); fence(3.6, -84.5, -108, .6); for (const s of [1, -1]) wall(s * 3.6, s * 8, -84, -84.6, -4, 30);
    R.humps = [-88.5, -93, -97.5, -102].map(z => { const m = at(bl('hump'), 0, .6, z, 1.25); m.scale.y = 2; add(m); return wall(-3.6, 3.6, z - .8, z + .8, .6, 6, { hump: m }); });
    R.onBump = (s, q) => { if (s.hump && L.sh === 'cyl' && L.lie && Math.abs(L.rv) > 2.4) { s.gone = true; sfx('iron'); shake = .1; const z = (s.z0 + s.z1) / 2; burst(0, 1.4, z, 0xfbf8ee, 22, 5, 9, .18); over(.25, k => { s.hump.scale.y = lerp(2, .08, k); s.hump.scale.z = lerp(1.25, 1.8, k); }); L.rv = L.rv * .9 || 4; } else if (s.hump && !R.hint1) { R.hint1 = 1; after(6, () => { R.hint1 = 0; }); say(L.sh === 'ball' ? 'الكُرَةُ تَلْمِسُ الوَرَقَ في نُقْطَةٍ واحِدَةٍ فَقَطْ.' : L.sh === 'cyl' ? (L.lie ? 'أَسْرَعُ قَليلًا!' : 'الأُسْطُوانَةُ واقِفَةٌ عَلى وَجْهِها. هَيّا نُنيمُها لِتَتَدَحْرَجَ!') : 'هٰذا الوَرَقُ يَحْتاجُ إلى أُسْطُوانَةٍ تَتَدَحْرَجُ فَوْقَهُ.'); } };
    // the slope of the rolling circles
    const UP = [[-108, .6], [-112, .8], [-146, 11]]; land(-7, 7, -108, -146, UP, 0x9ad87a, 0x8ecc6e); fence(-7, -109, -146, UP); fence(7, -109, -146, UP); for (const s of [1, -1]) { wall(s * 3.6, s * 7, -108, -108.5, -4, 30); }
    for (const [x, z] of [[-4.6, -119], [4.6, -127], [-1.2, -135]]) { const y = groundAt(x, z, 99); brick(x, y - .8, z, 0x4aa8f0, 1.4); brick(x, y + .6, z, 0xffc83c, 1.4); }
    R.discEnd = -109; let dt0 = 1, lane = 0; every(dt => { if (!(L.z < -106 && L.z > -146) || cutS) return; dt0 -= dt; if (dt0 < 0) { dt0 = 1.5; const l = [-5.2, 1.8, -2.2, 5.2, -.2, 3.4, -4]; lane = (lane + 3) % 7; disc(l[lane], -145, 7.5); } });
    // the high meadow: triangles, the cone and the cracked clay
    land(-10, 10, -146, -176, 11); fence(-10, -146, -176, 11); fence(10, -146, -176, 11); for (const s of [1, -1]) wall(s * 7, s * 10, -145.6, -146, 5, 40); thing('hat', -6, -152); thing('icecream', 6, -156); thing('can', -6.5, -162); thing('football', 7, -167); deco('tree', -7.8, 11, -170); deco('conetree', 8, 11, -173); wall(-8.4, -7.2, -170.6, -169.4, 11, 15);
    R.tris = [[-1, -158], [3, -165], [-3, -167]].map(([x, z]) => soldier(x, z, 3)); const plug = at(bl('plug'), 0, 11, -173); add(plug); const sp = spot('cone', 0, -173, 1.7); const jet = grp(0, 11, -173); jet.visible = false; const jets = [0, 1, 2, 3].map(i => { const q = puff(0xc8f0ff, 2, .7); jet.add(q); return q; }); jet.add(bl('spring')); add(jet);
    R.onDrill = () => { if (sp.done || Math.hypot(L.x, L.z + 173) > 1.9 || L.y > 12.5) return; sp.done = true; plug.visible = false; jet.visible = true; sfx('water'); burst(0, 11.3, -173, 0xb87848, 24, 6, 12, .2); say('يَنْبوعٌ! هَيّا نَقِفُ فَوْقَهُ.'); }; let deny = 0;
    every(dt => { deny -= dt; if (jet.visible) { jets.forEach((q, i) => { const k = (S.t * 1.6 + i / 4) % 1; q.position.y = k * 6; q.scale.setScalar(1.4 + k * 1.6); q.material.opacity = .8 * (1 - k); }); if (Math.hypot(L.x, L.z + 173) < 1.35 && L.gr && L.y < 12) { L.vy = 19.5; L.gr = false; L.air = 9; L.drill = 0; sfx('water'); } } else if (deny < 0 && Math.hypot(L.x, L.z + 173) < 1.6 && L.sh !== 'cone' && L.gr && isPlay()) { deny = 7; say('طينٌ مُتَشَقِّقٌ! يَحْفِرُهُ شَكْلٌ لَهُ رَأْسٌ واحِدٌ.'); } });
    // the beetle's nest
    land(-13, 13, -176, -204, 17, 0xc8a8e8, 0xbe9cde, BOARD, 9); fence(-13, -176, -204, 17); fence(13, -176, -204, 17); fenceX(-204, -12, 12, 17); R.gate = null; R.h = [flatHouse(0, -8, 17.06, -199, .3), flatHouse(1, 0, 17.06, -200.5, 0), flatHouse(2, 8, 17.06, -199, -.3)];
    zone(99, () => S.has.ball ? 'هَيّا نَتَدَحْرَجُ مِنْ فَوْقِ التَّلِّ، ونَطيرُ فَوْقَ النَّهْرِ!' : 'هَيّا نَلْتَصِقُ بِشَيْءٍ لَهُ شَكْلُ الكُرَةِ!', [0, 0, 2]);
    zone(-27, () => S.has.ball ? 'أَسْرَعُ شَكْلٍ هُوَ الكُرَةُ. هَيّا فَوْقَ النَّهْرِ!' : 'النَّهْرُ عَريضٌ. نَحْتاجُ إلى كُرَةٍ!', [0, 0, -25]);
    zone(-69.5, () => S.has.cyl ? 'الأُسْطُوانَةُ النّائِمَةُ تَبْسُطُ الوَرَقَ!' : 'طَريقُ الوَرَقِ مُجَعَّدٌ. هَيّا نَجِدُ شَيْئًا لَهُ شَكْلُ الأُسْطُوانَةِ!', [0, .6, -74]);
    zone(-107, 'دَوائِرُ تَتَدَحْرَجُ! هَيّا نَخْتَبِئُ خَلْفَ المُكَعَّباتِ.', [0, .7, -109.5]);
    zone(-146.5, () => !S.has.cone ? 'هَيّا نَجِدُ شَيْئًا لَهُ شَكْلُ المَخْروطِ!' : jet.visible ? 'هَيّا فَوْقَ اليَنْبوعِ!' : 'المَخْروطُ يَحْفِرُ بِرَأْسِهِ في الطّينِ المُتَشَقِّقِ.', [0, 11, -148.5]);
    zone(-176.6, 'هَيّا نَبْتَعِدُ عَنْ خَطِّ الخُنْفُساءِ، فَتَصْطَدِمُ بِالسّورِ!', [0, 17, -179], () => { R.shut = wall(-13, 13, -176.2, -175, 16, 60); beetle(); }); R.low = -5;
    R.fell = () => L.z > -71 && L.z < -60 ? (L.sh === 'ball' ? 'أَسْرَعُ! مِنْ فَوْقِ التَّلِّ إلى تَحْتُ.' : 'هٰذا الشَّكْلُ بَطيءٌ. الكُرَةُ أَسْرَعُ!') : '';
    if (!S.demo) opening();
  }, step: placeStep,
};
function opening() { // the steamroller presses the town flat; one lump of clay falls off the shelf
  const r = at(bl('roller'), -20, 0, -21); r.rotation.y = PI / 2; add(r); R.film = [flatOf(-7.5, -20), flatOf(7.6, -21)]; const hs = R.film; L.y = 7; heroPose(0);
  film([{ t: 4, cap: 'مَدينَةُ الأَلْعابِ كانَتْ مُجَسَّماتٍ: بُيوتٌ وأَشْجارٌ وهَدايا.', eye: [2, 9, 2], eye2: [0, 6, -4], at: [0, 1, -20], on: () => { L.y = 40; }, run: () => { r.visible = false; } },
    { t: 4.6, cap: 'ثُمَّ جاءَتِ المِدْحَلَةُ، وصارَ كُلُّ شَيْءٍ مُسَطَّحًا كَالوَرَقِ!', eye: [0, 7, -3], at: [0, 1.5, -20], on: () => sfx('horn'), run: k => { r.visible = true; r.position.x = -20 + k * 42; for (const h of hs) if (!h.done && r.position.x + 1 > h.x) { h.done = 1; sfx('squash'); shake = .3; h.m.scale.set(1.15, .03, 1.15); burst(h.x, .5, h.z, 0xfff2d8, 20, 7, 8, .2, .4); } }, off: () => { hs.forEach(h => { h.m.scale.set(1.15, .03, 1.15); }); r.visible = false; } },
    { t: 3.6, cap: 'وَحْدَهُ صَلْصالٌ لا يَبْقى مُسَطَّحًا. إِنَّهُ مِنْ طينٍ!', eye: [1.5, 2.4, 6.5], at: [0, .8, 0], on: () => { L.y = 7; L.a = 0; }, run: k => { const q = Math.min(1, k * 2.6); L.y = 7 * (1 - q * q); if (q >= 1 && !R.plop) { R.plop = 1; F.pop = 1; sfx('squash'); burst(0, .2, 0, CLAY, 14, 4, 9, .13); } }, off: () => { L.y = 0; } }], () => { L.y = 0; L.a = PI; learn('solid'); });
}
const flatOf = (x, z) => { const m = R.g.children.find(c => c.geometry && c.position.x === x && c.position.z === z); m.scale.setScalar(1); return { m, x, z }; };
function beetle() {
  const y = 17, g = grp(0, y, -196), b = grp(), m = bl('beetle'), roll = at(bl('crumple'), 0, 0, 2.3, 1.5), line = flat(new T.PlaneGeometry(2.4, 26), 0xff5040, 0, .07); m.scale.setScalar(1.35); b.add(m); g.add(b, roll, shade(1.6)); add(g); line.geometry.translate(0, 13, 0); const lh = grp(0, y, -196); line.rotation.x = PI / 2; lh.add(line); add(lh); const stars = [0, 1, 2].map(() => { const q = glow(0xffe060, .8); g.add(q); return q; });
  const e = { x: 0, y, z: -196, hp: 0, life: 3, r: 1.5, mid: 1, tall: 1.8, st: 'in', k: 1, a: 0, film: true, g, sp: 13 }; R.boss = e; R.foes.push(e); R.music = 'boss';
  e.hit = () => { if (e.st !== 'stun' || e.safe > 0) { sfx('tink'); return; } e.life--; e.hp = 0; sfx('hit2'); burst(e.x, y + 1.4, e.z, 0x8a7af0, 26, 7, 10, .2); shake = .3; bossHud(e.life, 3, 'خُنْفُساءُ الوَرَقِ'); if (e.life <= 0) { e.st = 'dead'; hillEnd(e, b); } else { e.st = 'up'; e.k = .9; e.sp += 2.5; if (R.foes.filter(q => q.n && !q.dead && q.z < -176).length < 2) soldier(e.life === 2 ? -9 : 9, -198, 3); } };
  const X = 11, Z0 = -202, Z1 = -178.5; R.reset = () => { e.st = 'rest'; e.k = 1.6; e.hp = 0; e.x = 0; e.z = -196; }; // the walls of the nest stop it
  e.step = dt => {
    e.k -= dt; e.safe = Math.max(0, (e.safe || 0) - dt); const dx = L.x - e.x, dz = L.z - e.z, d = Math.hypot(dx, dz); line.material.opacity = e.st === 'aim' ? .25 + .2 * Math.sin(S.t * 18) : 0; let sp = 0;
    if (e.st === 'in') { } else if (e.st === 'aim') { if (e.k > .3) e.a = turn(e.a, Math.atan2(dx, dz), 1 - Math.exp(-dt * 5)); if (e.k < 0) { e.st = 'run'; sfx('horn'); } } else if (e.st === 'run') { sp = e.sp; e.x += Math.sin(e.a) * sp * dt; e.z += Math.cos(e.a) * sp * dt; if (d < 2.3 && L.y < y + 2.2) hurt(dx, dz); const wallHit = Math.abs(e.x) > X || e.z < Z0 || e.z > Z1; if (wallHit) { e.x = clamp(e.x, -X, X); e.z = clamp(e.z, Z0, Z1); e.st = 'stun'; e.k = 5; e.hp = 1; sfx('slam'); shake = .4; burst(e.x, y + 1, e.z, 0xfbf8ee, 34, 8, 9, .24); if (!R.told2) { R.told2 = 1; say('اِنْقَلَبَتِ الخُنْفُساءُ! هَيّا الآنَ!'); } } } else if (e.st === 'stun') { if (e.k < 0) { e.st = 'up'; e.k = .8; e.hp = 0; } } else if (e.st === 'up' || e.st === 'rest') { if (e.k < 0) { e.st = 'aim'; e.k = tune.warn + .3; } }
    g.position.set(e.x, y, e.z); g.rotation.y = e.a; lh.position.set(e.x, y, e.z); lh.rotation.y = e.a; b.rotation.z = near(b.rotation.z, e.st === 'stun' || e.st === 'dead' ? PI : 0, dt * 12); b.position.y = Math.sin(b.rotation.z / 2) * 1.9 + (sp ? Math.abs(Math.sin(S.t * 24)) * .15 : 0); roll.visible = e.st === 'aim' || e.st === 'run' || e.st === 'in' || e.st === 'rest'; roll.rotation.x += sp * dt / 1.2; stars.forEach((q, i) => { q.visible = e.st === 'stun'; q.position.set(Math.cos(S.t * 5 + i * 2.1) * 1.4, 2.9, Math.sin(S.t * 5 + i * 2.1) * 1.4); });
  };
  bossHud(3, 3, 'خُنْفُساءُ الوَرَقِ'); film([{ t: 3, cap: 'خُنْفُساءُ الوَرَقِ! تُدَحْرِجُ كُلَّ ما سَطَّحَتْهُ المِدْحَلَةُ.', eye: [5, 20.5, -186], eye2: [3, 19.5, -188], at: [0, 18, -196], on: () => sfx('growl') }], () => { e.st = 'aim'; e.k = 1.6; });
}
function hillEnd(e, b) {
  R.music = null; bossHud(); R.foes.forEach(q => { if (q.n) { q.dead = true; q.g.visible = false; } }); S.max = Math.max(S.max, 1); save(); over(.8, k => { e.g.scale.set(1 + k * .3, lerp(1, .06, k), 1 + k * .3); });
  film([{ t: 2.2, cap: 'الخُنْفُساءُ صارَتْ هِيَ المُسَطَّحَةَ!', eye: [e.x + 4, 22, e.z + 7], at: [e.x, 17.6, e.z] }, { t: 4.6, cap: 'وعادَتِ البُيوتُ مُجَسَّماتٍ، لَها ثَلاثَةُ أَبْعادٍ!', eye: [0, 24, -182], eye2: [0, 21, -184], at: [0, 18.5, -200], on: () => { L.x = 0; L.z = -188; L.a = 0; e.g.visible = false; heroPose(0); R.h.forEach((m, i) => popHouse(m, .3 + i * .7)); sfx('win'); } }], () => load('yard'));
}
