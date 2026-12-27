'use strict';
// The world, the lab and its crane, films and messages. garage.js and chase.js are the two places.
const canvas = document.getElementById('game'), $ = id => document.getElementById(id);
const gl = new T.WebGLRenderer({ canvas, antialias: !CHEAP, powerPreference: 'high-performance' });
gl.shadowMap.enabled = !CHEAP; gl.shadowMap.type = T.PCFShadowMap;
const world = new T.Scene(), cam = new T.PerspectiveCamera(50, 16 / 9, .4, 420);
const hemi = new T.HemisphereLight(0xfff0dc, 0x8a7080, 1.8), sun = new T.DirectionalLight(0xffe8c8, 2.4), lamp = new T.SpotLight(0xfff0c0, 0, 22, .55, .6, 1); world.add(hemi, sun, sun.target, lamp, lamp.target);
sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 80 }); sun.shadow.bias = -.002; sun.shadow.normalBias = .04;
world.fog = new T.Fog(0x2c2838, 60, 190); world.background = new T.Color(0x2c2838);
let quality = 1;
function fit() { gl.setPixelRatio(CHEAP ? .5 : Math.min(devicePixelRatio || 1, 2) * quality); gl.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }
addEventListener('resize', fit); fit();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k), near = (v, to, d) => v < to ? Math.min(to, v + d) : Math.max(to, v - d);
const turn = (a, b, k) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return a + d * k; };

// ---- small flying bits ------------------------------------------------------------------
const BITS = 320, bitMesh = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshLambertMaterial(), BITS), bits = [];
bitMesh.frustumCulled = false; bitMesh.instanceMatrix.setUsage(T.DynamicDrawUsage); for (let i = 0; i < BITS; i++) { bits.push({ l: 0 }); bitMesh.setColorAt(i, COL.set(0xffffff)); } world.add(bitMesh); let bitI = 0;
function burst(x, y, z, c, n = 12, sp = 4, gr = 12, size = .13, up = 1, vz = 0, vx = 0) {
  for (let i = 0; i < n; i++) { const b = bits[bitI], a = Math.random() * PI * 2, v = sp * (.4 + Math.random() * .7); Object.assign(b, { x, y, z, vx: vx + Math.cos(a) * v, vz: vz + Math.sin(a) * v, vy: v * up * (.5 + Math.random()), g: gr, l: .5 + Math.random() * .5, s: size * (.5 + Math.random()), r: Math.random() * 6 }); bitMesh.setColorAt(bitI, COL.set(c).multiplyScalar(.85 + Math.random() * .3)); bitI = (bitI + 1) % BITS; }
  bitMesh.instanceColor.needsUpdate = true;
}
function bitsStep(dt) {
  for (let i = 0; i < BITS; i++) { const b = bits[i]; if (b.l > 0) { b.l -= dt; b.vy -= b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.r += dt * 6; M4.compose(V1.set(b.x, b.y, b.z), Q.setFromEuler(EU.set(b.r, b.r, 0)), V2.setScalar(b.s * Math.min(1, b.l * 4))); } else M4.makeScale(0, 0, 0); bitMesh.setMatrixAt(i, M4); }
  bitMesh.instanceMatrix.needsUpdate = true;
}
const puffT = canvasTex(128, 128, x => { for (let i = 0; i < 26; i++) { const a = hash(i, 1, 2) * 7, r = hash(i, 2, 2) * 34, q = 16 + hash(i, 3, 2) * 16, X = 64 + Math.cos(a) * r, Y = 64 + Math.sin(a) * r, g = x.createRadialGradient(X, Y, 0, X, Y, q); g.addColorStop(0, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } });
function puff(c, s, o = .7) { const m = new T.Sprite(new T.SpriteMaterial({ map: puffT, color: c, transparent: true, opacity: o, depthWrite: false })); m.scale.set(s, s, 1); return m; }
function fireFig(k = 1) { const g = grp(), l = [0xff5a1a, 0xff9a2a, 0xffd860].map((c, i) => { const s = glow(c, (2.6 - i * .6) * k, 0, (.9 + i * .1) * k, 0, .9); g.add(s); return s; }); g.live = t => l.forEach((s, i) => { const w = (2.6 - i * .6) * k; s.scale.set(w * (1 + .12 * Math.sin(t * 13 + i * 2)), w * 1.5 * (1 + .18 * Math.sin(t * 17 + i)), 1); s.position.y = (1.1 + .12 * Math.sin(t * 11 + i)) * k; }); return g; }

// ---- the lab: the hero of the game -------------------------------------------------------------
const PAINT = [0x35c4b4, 0xff8a3c, 0xe85a9a, 0xb4d83c], CR = [1.24, 1.02];
function labFig() {
  const g = grp(), body = grp(), skin = new T.MeshLambertMaterial({ vertexColors: true, color: PAINT[0] }); g.add(body); body.add(bl('lab_paint', skin, true), bl('lab_body'));
  const dome = bl('lab_glass', new T.MeshPhongMaterial({ color: 0xc8f4ff, transparent: true, opacity: .26, depthWrite: false, shininess: 90 }), false); body.add(dome);
  const eyes = [1, -1].map(s => { const e = grp(s * .44, 1.52, 1.16), b = bl('lab_eye'), l = bl('lab_lid', skin, true); e.add(b, l); body.add(e); return { b, l }; });
  const beams = [1, -1].map(s => { const q = glow(0xfff0b0, 1.5, s * .44, 1.5, 1.56, 0); body.add(q); return q; });
  const wheels = [[.95, 1.12], [-.95, 1.12], [.95, -1.12], [-.95, -1.12]].map(([x, z]) => { const h = grp(x, .5, z), w = bl('lab_wheel'); h.add(w); g.add(h); return { h, w, f: z > 0 }; });
  const tur = at(bl('crane_turret'), 0, 1.72, .12), arm = bl('crane_arm'), fore = bl('crane_fore'), claw = grp(0, 0, 1.02); arm.position.y = .44; fore.position.z = CR[0]; tur.add(arm); arm.add(fore); fore.add(claw); body.add(tur);
  const fingers = [0, 1, 2].map(i => { const f = grp(); f.rotation.z = i * PI * 2 / 3; const m = bl('crane_finger'); f.add(m); claw.add(f); return m; });
  const bal = at(bl('balloon', new T.MeshLambertMaterial({ vertexColors: true, color: 0xffb060 }), true), 0, 2.6, -.9, .001), ropes = mk([[.6, -.4], [-.6, -.4], [.6, -1.6], [-.6, -1.6]].map(([x, z]) => P(cyl(.025, .025, 1.5, 5), 0x7a4a2a, x * .6, 2.1, -.98 + (z + .98) * .6, (z + 1) * .5, 0, x * .5))); ropes.visible = false; body.add(bal, ropes);
  const parts = { plough: at(bl('part_plough'), 0, 0, 1.75), tanks: bl('part_tanks') }; for (const k in parts) { parts[k].visible = false; body.add(parts[k]); }
  const f = { g, body, skin, eyes, beams, wheels, tur, arm, fore, claw, fingers, bal, ropes, parts, cp: new T.Vector3(0, 1, .5), ct: new T.Vector3(0, 1, .5), open: .2, openT: .2, lid: 1, lidT: 1, blink: 3, spin: 0, steer: 0, bob: 0, balK: 0, t: 0 };
  return f;
}
const REST = new T.Vector3(0, .75, -.75), CARRY = new T.Vector3(0, .95, 1.5);
function labLive(f, dt, v = 0, steer = 0) { // wheels, eyes, crane and balloon
  f.t += dt; f.spin += v * dt / .5; f.steer = lerp(f.steer, steer, 1 - Math.exp(-dt * 12)); for (const w of f.wheels) { w.w.rotation.x = f.spin; if (w.f) w.h.rotation.y = f.steer * .55; }
  f.blink -= dt; if (f.blink < -.12) f.blink = 2 + Math.random() * 3; const lid = f.blink < 0 && f.lidT < .5 ? 1 : f.lidT; f.lid = lerp(f.lid, lid, 1 - Math.exp(-dt * 16)); f.eyes.forEach((e, i) => { e.l.rotation.x = -.75 + f.lid * 1.85; e.b.rotation.y = f.steer * .5; }); f.beams.forEach(b => b.material.opacity = (1 - f.lid) * .5);
  f.body.position.y = Math.sin(f.t * 21) * .012 * (f.lidT < .9) + Math.sin(f.t * 9) * Math.min(.03, Math.abs(v) * .003);
  f.cp.lerp(f.ct, 1 - Math.exp(-dt * (f.fast ? 26 : 11))); const p = f.cp, r = Math.max(.15, Math.hypot(p.x, p.z)), h = p.y - .44, d = Math.max(.7, Math.hypot(r, h)), k = Math.max(1, d / 2.18), a = CR[0] * k, b = CR[1] * k, e = Math.atan2(h, r); f.tur.rotation.y = Math.atan2(p.x, p.z);
  f.arm.rotation.x = -(e + Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1))); f.fore.rotation.x = PI - Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1)); f.arm.scale.z = k; f.open = lerp(f.open, f.openT, 1 - Math.exp(-dt * 18)); f.fingers.forEach(m => m.rotation.x = -f.open * .9);
  f.bal.scale.setScalar(Math.max(.001, f.balK)); f.bal.visible = f.ropes.visible = f.balK > .05; f.bal.rotation.z = Math.sin(f.t * 3) * .06;
}
function craneTo(f, w) { f.body.updateWorldMatrix(true, false); f.ct.copy(f.body.worldToLocal(V1.set(w.x, w.y, w.z))).sub(f.tur.position); }
function clawAt(f, out) { f.body.updateWorldMatrix(true, false); return f.body.localToWorld(out.copy(f.cp).add(f.tur.position)); }
function labParts(f) { for (const k in f.parts) f.parts[k].visible = S.part === k; f.skin.color.setHex(PAINT[S.paint]); }

// ---- the place we are in ---------------------------------------------------------------------
let R = null, S = null, F = null, L = null, shake = 0, cutS = null, camSnap = true; const camP = new T.Vector3(), camA = new T.Vector3(), PLACE = {};
const add = m => (R.g.add(m), m), every = fn => { R.ups.push(fn); return fn; };
const after = (t, fn) => { const f = dt => { if ((t -= dt) <= 0) { f.dead = true; fn(); } }; R.ups.push(f); };
const over = (t, run, end) => { let k = 0; const f = dt => { k = Math.min(1, k + dt / t); run(k); if (k >= 1) { f.dead = true; end && end(); } }; R.ups.push(f); };
function free(o) { o.traverse(m => { if (m.geometry && !Object.values(GEO).includes(m.geometry)) m.geometry.dispose(); if (m.material && m.material !== MAT && m.material !== GLOW && !Object.values(TINT).includes(m.material)) m.material.dispose(); }); }
function load(n) {
  if (R) { free(R.g); world.remove(R.g); } S.place = n; R = { g: grp(), ups: [], n }; world.add(R.g); F = labFig(); add(F.g); labParts(F); bits.forEach(b => b.l = 0); cutS = null; shake = 0; document.body.classList.remove('film', 'dirty'); $('cap').className = $('item').className = ''; $('haze').style.opacity = 0; S.hp = maxHp(); textClear(); lamp.intensity = 0; strip(null);
  document.body.dataset.place = n; PLACE[n].build(); camSnap = true; hud(); save();
}
function hurt(why) { if (L.inv > 0 || cutS || S.over) return false; if (S.demo) return false; S.hp--; S.hits++; L.inv = 1.5; shake = .35; sfx('hurt'); F.lid = 1; $('flash').className = ''; void $('flash').offsetWidth; $('flash').className = 'on'; if (S.hp <= 0 && S.meal) { S.meal = 0; S.hp = 2; sfx('heart'); say('السمك المملّح لم يفسد! أعاد إليك قلبين'); } hud(); if (S.hp <= 0) PLACE[S.place].down(why); return true; }
const maxHp = () => tune.hearts + (S.el && S.el.Ca ? 1 : 0);
function heal() { S.hp = Math.min(maxHp(), S.hp + 1); sfx('heart'); hud(); }

// ---- films: a list of camera shots with a line under each; a press moves to the next one -----------------------
function film(shots, end) { cutS = { shots, i: -1, t: 0, end }; document.body.classList.add('film'); textClear(); filmNext(); }
function filmNext() { const c = cutS, q = c.shots[c.i]; if (q && q.off) q.off(); c.i++; c.t = 0; if (c.i >= c.shots.length) { cutS = null; document.body.classList.remove('film'); $('cap').className = ''; camSnap = true; hit.clear(); if (c.end) c.end(); return; } const s = c.shots[c.i]; $('cap').textContent = s.cap || ''; $('cap').className = s.cap ? 'on' : ''; if (s.on) s.on(); }
function filmStep(dt) { const c = cutS, s = c.shots[c.i]; c.t += dt; if (s.run) s.run(Math.min(1, c.t / s.t), dt); if (c.t >= s.t || (c.t > .35 && (pressed('Enter') || pressed('Space') || pressed('KeyE')))) filmNext(); }
function camStep(dt) {
  shake = Math.max(0, shake - dt); let e, a, snap = camSnap;
  if (cutS) { const s = cutS.shots[cutS.i], k = ease(Math.min(1, cutS.t / s.t)), wide = cam.aspect < 1 ? 1.5 : 1; a = s.at.map((v, i) => lerp(v, (s.at2 || s.at)[i], k)); e = s.eye.map((v, i) => lerp(v, (s.eye2 || s.eye)[i], k)).map((v, i) => a[i] + (v - a[i]) * wide); snap = true; camSnap = true; }
  else { [e, a] = PLACE[S.place].cam(); camSnap = false; }
  if (snap) { camP.set(...e); camA.set(...a); } else { const k = 1 - Math.exp(-dt * PLACE[S.place].follow); camP.lerp(V1.set(...e), k); camA.lerp(V1.set(...a), k); }
  cam.position.copy(camP); if (shake > 0) { cam.position.x += Math.sin(S.t * 71) * shake * .6; cam.position.y += Math.sin(S.t * 53) * shake * .5; } cam.lookAt(camA);
}
function playStep(dt) { S.t += dt; if (cutS) filmStep(dt); if (!cutS) S.time += dt; L.inv = Math.max(0, L.inv - dt); PLACE[S.place].step(dt); for (const f of [...R.ups]) if (!f.dead) f(dt); R.ups = R.ups.filter(f => !f.dead); F.g.visible = !(L.inv > 0 && !cutS && Math.sin(S.t * 34) > .3); textStep(dt); bitsStep(dt); camStep(dt); }

// ---- what is learned: one short line at the moment it happens, kept in the notebook ----------------------------------
const LESSON = {
  scale: 'الرقم الهيدروجيني: أقل من ٧ حمض، وأكثر من ٧ قاعدة، و٧ متعادل.',
  acid: 'الحمض يحوّل ورقة تبّاع الشمس الزرقاء إلى حمراء.',
  base: 'القاعدة تحوّل ورقة تبّاع الشمس الحمراء إلى زرقاء.',
  neutral: 'السائل المتعادل لا يغيّر لون الورقتين.',
  battery: 'في البطاريات حمض. عصير الطماطم والحليب حمضان خفيفان، فأضاءا المصابيح.',
  clean: 'الأمونيا قاعدة تزيل الدهون، لذلك تدخل في منظفات الزجاج.',
  water: 'الماء المقطر متعادل ونقي، فلا يترك رواسب داخل المبرّد.',
  salt: 'تفاعل الحمض والقاعدة ينتج ملحًا وماء. هذا تفاعل إحلال.',
  ice: 'الملح يذيب الجليد، لذلك يُرش على الطرق المتجمدة.',
  soap: 'القواعد ملمسها صابوني زلق.',
  hydrogen: 'الحمض يتفاعل مع معظم الفلزات ويعطي غاز الهيدروجين، وهو أخف من الهواء.',
  fire: 'الهيدروجين يشتعل بسرعة. لا تستعمله قرب النار.',
  smog: 'الضباب الدخاني يهيّج العيون ويصعّب التنفس.',
  change: 'التغير الكيميائي ينتج مواد جديدة، خصائصها تختلف عن خصائص المواد الأصلية.',
  signs: 'علامات التغير الكيميائي: انطلاق حرارة أو ضوء، وتغيّر اللون، وتصاعد الغازات.',
  physical: 'ذوبان الجليد وتمزق الورق لا ينتجان مادة جديدة، فليسا تغيرًا كيميائيًا.',
  split: 'تفاعل تحلل: حمض الكربونيك يعطي ثاني أكسيد الكربون وماء. والغاز يخنق النار.',
  union: 'تفاعل اتحاد: الحديد والأكسجين يعطيان الصدأ. لونه مختلف، وهو أضعف من الحديد.',
  uses: 'تدخل الأحماض في صناعة البلاستيك والمنسوجات.',
  alkbat: 'وتُصنع بطاريات أخرى من القواعد. لا يوضع الحمض والقاعدة في بطارية واحدة.',
  recycle: 'التدوير: صهر العلب القديمة لصنع شيء جديد.',
  reuse: 'إعادة الاستخدام: استعمال الشيء السليم مرة أخرى كما هو.',
  save: 'الترشيد: نصلح الصنبور المسرّب بسرعة، ونفتحه أثناء الاستعمال فقط.',
  table: 'في الجدول الدوري ١٨ مجموعة (عمودًا) و٧ دورات (صفوف).',
  alkali: 'المجموعة ١ هي الفلزات القلوية، ومنها الليثيوم والصوديوم.',
  earth: 'المجموعة ٢ هي الفلزات القلوية الترابية، ومنها الكالسيوم والمغنيسيوم.',
  transition: 'الحديد من الفلزات الانتقالية في وسط الجدول.',
  metalloid: 'السيليكون من أشباه الفلزات، وتُصنع منه الخلايا الشمسية.',
  nonmetal: 'الكلور من اللافلزات (الهالوجينات)، والهيليوم لافلز أيضًا.',
  exo: 'الصوديوم والماء: تفاعل طارد للطاقة يطلق حرارة شديدة. خطر جدًا في الحقيقة!',
  helium: 'الهيليوم أخف من الهواء ولا يشتعل، لذلك هو آمن قرب النار.',
  polluters: 'ملوثات الماء: المبيدات الحشرية، وتسرب النفط، ومياه الصرف الصحي، ومخلفات المصانع.',
  fresh: 'من مصادر المياه العذبة: الأنهار والينابيع. أما ماء البحر فمالح.',
  chlorine: 'يُضاف الكلور بمقدار محسوب إلى ماء الشرب ليقتل البكتيريا.',
  food: 'الملح يحفظ الأطعمة، فلا تفسد بسرعة.',
  hot: 'التفاعل الطارد للطاقة يطلق الطاقة، فيسخن ما حوله.',
  cold: 'التفاعل الماص للطاقة يحتاج إلى مصدر طاقة، فيأخذ الحرارة مما حوله.',
  solar: 'الخلية الشمسية تحوّل طاقة الشمس إلى طاقة كهربائية.',
  hydro: 'الطاقة الكهرومائية: توليد الكهرباء من المياه المتحركة.',
  geo: 'الطاقة الحرارية الجوفية مصدرها باطن الأرض.',
  rate: 'تزداد سرعة التفاعل بزيادة درجة الحرارة والتركيز والضغط.',
  air: 'ملوثات الهواء: وسائل النقل، والبراكين، ومحطات توليد الكهرباء، ودخان المصانع.',
  filters: 'تلتزم المصانع بالقانون وتركّب مرشحات، ونصون السيارات، فيقل تلوث الهواء.',
  trees: 'زراعة الأشجار تساعد على تنقية الهواء.',
  ozone: 'طبقة الأوزون تحمينا من الأشعة فوق البنفسجية الضارة.',
  freon: 'غاز الفريون يضر طبقة الأوزون، لذلك نتجنب الأجهزة التي تستعمله.',
};
const EQ = { salt: 'HCl + NaOH → NaCl + H₂O', hydrogen: 'Zn + 2HCl → ZnCl₂ + H₂', union: '2Fe + O₂ → 2FeO', split: 'H₂CO₃ → CO₂ + H₂O' };
let goalT = 0, learnT = 0, sayT = 0;
function textClear() { goalT = learnT = sayT = 0; for (const i of ['goal', 'learn', 'say']) $(i).className = ''; }
function goal(t, sec = 1e9) { $('goal').textContent = t; $('goal').className = t ? 'on' : ''; goalT = t ? sec : 0; }
function say(t, sec = 3.4) { $('say').textContent = t; $('say').className = 'on'; sayT = sec; }
function learn(k) { if (S.learned.includes(k)) return false; S.learned.push(k); $('learn').innerHTML = LESSON[k] + (EQ[k] ? `<b class="eq" dir="ltr">${EQ[k]}</b>` : ''); $('learn').className = 'on'; learnT = 7; sfx('learn'); save(); return true; }
function textStep(dt) { if (goalT > 0 && (goalT -= dt) <= 0) $('goal').className = ''; if (learnT > 0 && (learnT -= dt) <= 0) $('learn').className = ''; if (sayT > 0 && (sayT -= dt) <= 0) $('say').className = ''; }
// the test strip: the number, and the two litmus papers, each with its first colour above and its new colour below
function strip(it) { const e = $('strip'); if (!it) { e.className = ''; return; } const c = '#' + new T.Color(phCol(it.ph)).getHexString(), p = (was, now) => `<i class="pap"><s style="background:${was}"></s><s style="background:${now}"></s></i>`, r = '#ff5068', b = '#3f7cff'; e.innerHTML = `<span class="nm2">${it.name}</span><b class="num" style="background:${c};color:${it.ph === 7 ? '#17324a' : '#fff'}">${ar(it.ph)}</b><div class="scale" dir="ltr"><u style="left:${it.ph / 14 * 100}%"></u></div>${p(r, it.ph > 7 ? b : r)}${p(b, it.ph < 7 ? r : b)}`; e.className = 'on'; }
