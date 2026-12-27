'use strict';
// The world, films and messages. The places are in hill, yard, cave, valley, town and roller.js.
const canvas = document.getElementById('game'), $ = id => document.getElementById(id);
const gl = new T.WebGLRenderer({ canvas, antialias: !CHEAP, powerPreference: 'high-performance' });
gl.shadowMap.enabled = !CHEAP; gl.shadowMap.type = T.PCFShadowMap;
const world = new T.Scene(), cam = new T.PerspectiveCamera(50, 16 / 9, .4, 420);
const hemi = new T.HemisphereLight(0xfff0dc, 0x8a7080, 1.8), sun = new T.DirectionalLight(0xffe8c8, 2.4), glowL = new T.PointLight(0x9fe8ff, 0, 20, 1.1); world.add(hemi, sun, sun.target, glowL); // glowL: the light of Salsal's edges in the cave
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

// ---- the place we are in ---------------------------------------------------------------------
let R = null, S = null, F = null, L = null, shake = 0, cutS = null, camSnap = true; const camP = new T.Vector3(), camA = new T.Vector3(), PLACE = {};
const add = m => (R.g.add(m), m), every = fn => { R.ups.push(fn); return fn; };
const after = (t, fn) => { const f = dt => { if ((t -= dt) <= 0) { f.dead = true; fn(); } }; R.ups.push(f); };
const over = (t, run, end) => { let k = 0; const f = dt => { k = Math.min(1, k + dt / t); run(k); if (k >= 1) { f.dead = true; end && end(); } }; R.ups.push(f); };
function free(o) { o.traverse(m => { if (m.geometry && !Object.values(GEO).includes(m.geometry) && m.geometry !== UNIT && m.geometry !== DOT) m.geometry.dispose(); if (m.material && m.material !== MAT && m.material !== GLOW && ![skinM, FACEM, EDGEM, VERTM].includes(m.material) && !Object.values(TINT).includes(m.material)) m.material.dispose(); }); }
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
function playStep(dt) { S.t += dt; if (cutS) filmStep(dt); if (!cutS) S.time += dt; PLACE[S.place].step(dt); for (const f of [...R.ups]) if (!f.dead) f(dt); R.ups = R.ups.filter(f => !f.dead); textStep(dt); bitsStep(dt); camStep(dt); }

// ---- what the game teaches: the book's own sentences, shown after they have been seen in the play ----------------
const LESSON = {
  solid: 'لِلْمُجَسَّمِ ثَلاثَةُ أَبْعادٍ.',
  flat: 'لِلشَّكْلِ المُسْتَوي بُعْدانِ فَقَطْ.',
  face: 'الوَجْهُ سَطْحٌ مُسْتَوٍ.',
  edge: 'الحَرْفُ التِقاءُ وَجْهَيْنِ.',
  vert: 'الرَّأْسُ نُقْطَةُ التِقاءِ ٣ أَوْجُهٍ أَوْ أَكْثَرَ.',
  ball: 'الكُرَةُ: لا أَوْجُهَ ولا أَحْرُفَ ولا رُؤوسَ.',
  cyl: 'الأُسْطُوانَةُ: وَجْهانِ، ولا أَحْرُفَ ولا رُؤوسَ.',
  cone: 'المَخْروطُ: وَجْهٌ واحِدٌ ورَأْسٌ واحِدٌ، ولا أَحْرُفَ.',
  cube: 'المُكَعَّبُ: ٦ أَوْجُهٍ و١٢ حَرْفًا و٨ رُؤوسٍ.',
  cuboid: 'مُتَوازي المُسْتَطيلاتِ: ٦ أَوْجُهٍ و١٢ حَرْفًا و٨ رُؤوسٍ، مِثْلُ المُكَعَّبِ.',
  pyr: 'الهَرَمُ: ٥ أَوْجُهٍ و٨ أَحْرُفٍ و٥ رُؤوسٍ.',
  tri: 'المُثَلَّثُ: ٣ أَضْلاعٍ و٣ رُؤوسٍ.',
  sq: 'المُرَبَّعُ: ٤ أَضْلاعٍ و٤ رُؤوسٍ.',
  circle: 'الدّائِرَةُ: لا أَضْلاعَ ولا رُؤوسَ.',
  only: 'لِلْمُكَعَّبِ أَحْرُفٌ، ولَيْسَ لِلْكُرَةِ والأُسْطُوانَةِ والمَخْروطِ أَحْرُفٌ.',
  cmpBC: 'الكُرَةُ والأُسْطُوانَةُ تَتَشابَهانِ: لا أَحْرُفَ لَهُما ولا رُؤوسَ.',
  cmpCC: 'المُكَعَّبُ ومُتَوازي المُسْتَطيلاتِ يَتَشابَهانِ: لِكُلٍّ مِنْهُما ٨ رُؤوسٍ.',
  cmpPC: 'الهَرَمُ والمَخْروطُ مُخْتَلِفانِ: لِلْهَرَمِ ٥ أَوْجُهٍ، ولِلْمَخْروطِ وَجْهٌ واحِدٌ.',
  same: 'عَدَدُ أَضْلاعِ المُثَلَّثِ يُساوي عَدَدَ رُؤوسِهِ، والمُرَبَّعُ كَذٰلِكَ.',
  rect: 'المُسْتَطيلُ: ٤ أَضْلاعٍ و٤ رُؤوسٍ.',
  para: 'مُتَوازي الأَضْلاعِ: ٤ أَضْلاعٍ و٤ رُؤوسٍ.',
  trap: 'شِبْهُ المُنْحَرِفِ: ٤ أَضْلاعٍ و٤ رُؤوسٍ.',
  hex: 'الشَّكْلُ السُّداسِيُّ: ٦ أَضْلاعٍ و٦ رُؤوسٍ.',
  four: 'المُرَبَّعُ والمُسْتَطيلُ وشِبْهُ المُنْحَرِفِ ومُتَوازي الأَضْلاعِ تَتَشابَهُ: لِكُلٍّ مِنْها ٤ أَضْلاعٍ و٤ رُؤوسٍ.',
  hexR: 'السُّداسِيُّ والمُسْتَطيلُ مُخْتَلِفانِ: لِلسُّداسِيِّ ٦ أَضْلاعٍ، ولِلْمُسْتَطيلِ ٤.',
  cut0: 'شِبْهُ المُنْحَرِفِ يَنْقَسِمُ إلى ٣ مُثَلَّثاتٍ.',
  cut1: 'الشَّكْلُ السُّداسِيُّ يَنْقَسِمُ إلى شِبْهَيْ مُنْحَرِفٍ.',
  cut2: 'شِبْهُ المُنْحَرِفِ يَنْقَسِمُ إلى مُتَوازي أَضْلاعٍ ومُثَلَّثٍ.',
  cut3: 'المُثَلَّثُ يَنْقَسِمُ إلى مُثَلَّثَيْنِ ومُتَوازي أَضْلاعٍ.',
  joinR: 'مُرَبَّعانِ مَعًا يُكَوِّنانِ مُسْتَطيلًا.',
  joinT: '٣ مُثَلَّثاتٍ تُكَوِّنُ شِبْهَ مُنْحَرِفٍ.',
  joinH: 'شِبْها مُنْحَرِفٍ يُكَوِّنانِ شَكْلًا سُداسِيًّا.',
  joinB: '٤ مُثَلَّثاتٍ تُكَوِّنُ مُثَلَّثًا كَبيرًا أَوْ مُتَوازِيَ أَضْلاعٍ.',
  hexA: 'السُّداسِيُّ يَنْقَسِمُ إلى شِبْهِ مُنْحَرِفٍ و٣ مُثَلَّثاتٍ.',
  hexB: 'والسُّداسِيُّ يَنْقَسِمُ إلى مُتَوازِيَيْ أَضْلاعٍ ومُثَلَّثَيْنِ.',
  pic: 'في اللَّوْحَةِ دائِرَةٌ واحِدَةٌ و٨ مُثَلَّثاتٍ و٥ مُرَبَّعاتٍ.',
  win: '٤ جَوانِبَ، في كُلِّ جانِبٍ ٣ نَوافِذَ: ١٢ نافِذَةً.',
  stand: 'الأُسْطُوانَةُ الواقِفَةُ عَلى وَجْهِها لا تَتَدَحْرَجُ.',
};
let goalT = 0, learnT = 0, sayT = 0;
function textClear() { goalT = learnT = sayT = 0; for (const i of ['goal', 'learn', 'say']) $(i).className = ''; }
function goal(t) { if ($('goal').textContent === t && $('goal').className) return; $('goal').textContent = t; $('goal').className = t ? 'on' : ''; goalT = t ? 1e9 : 0; if (t) speak(t); }
function say(t, sec = 3.6) { const again = sayT > 0 && $('say').textContent === t; $('say').textContent = t; $('say').className = 'on'; sayT = sec; if (!again) speak(t); }
const learnQ = []; // a second lesson waits until the first has been read and no film is running
function learn(k) { if (S.learned.includes(k)) return false; S.learned.push(k); save(); if (learnT > 0 || cutS) learnQ.push(k); else learnShow(k); return true; }
function learnShow(k) { $('learn').textContent = LESSON[k]; $('learn').className = 'on'; learnT = 5; sfx('learn'); speak(LESSON[k]); }
function textStep(dt) { if (learnQ.length && learnT <= -.3 && !cutS && scene === 'play') learnShow(learnQ.shift()); if (learnT <= 0 && learnT > -1) learnT -= dt; if (goalT > 0 && (goalT -= dt) <= 0) $('goal').className = ''; if (learnT > 0 && (learnT -= dt) <= 0) $('learn').className = ''; if (sayT > 0 && (sayT -= dt) <= 0) $('say').className = ''; }
