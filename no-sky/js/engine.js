'use strict';
// The world, the hero and the glove, the creatures. Rooms are in rooms.js, menus and controls in main.js.
const canvas = document.getElementById('game'), $ = id => document.getElementById(id);
const gl = new T.WebGLRenderer({ canvas, antialias: !CHEAP, powerPreference: 'high-performance' });
gl.shadowMap.enabled = !CHEAP; gl.shadowMap.type = T.PCFShadowMap;
const world = new T.Scene(), cam = new T.PerspectiveCamera(42, 16 / 9, .5, 90);
const hemi = new T.HemisphereLight(0xfff0dc, 0x6a5080, 1.9), sun = new T.DirectionalLight(0xffe8c8, 2.3); world.add(hemi, sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 50 }); sun.shadow.bias = -.002; sun.shadow.normalBias = .03;
world.fog = new T.Fog(0x2c2838, 24, 52); world.background = new T.Color(0x2c2838);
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
  const rub = []; for (let i = 0; i < 16; i++) { const a = hash(i, w, 1), b = hash(i, d, 2), sx = i % 2 ? 1 : -1; rub.push(boulder(.12 + a * .12, 0x5c5866, i, sx * (w / 2 - .5 - a * .5), .06, (b - .5) * (d - 3)), P(cyl(.09, .09, 1 + b * 1.6, 7), 0x8a5a44, sx * (w / 2 - .25), .09, (a - .5) * (d - 3), PI / 2, 0, a)); } const rm = mk(rub); rm.castShadow = false; add(rm);
}
function openDoor() { if (R.open) return; R.open = true; sfx('door'); shake = .35; const y = R.door.position.y; over(1.3, k => { R.door.position.y = y + ease(k) * 3.1; if (Math.random() < .5) burst((Math.random() - .5) * 3, .2, -R.d / 2 + .3, 0xe0bd88, 1, 1.5); }, () => { R.doorS.on = false; }); R.arrow = { x: 0, z: -R.d / 2 }; }
function crate(x, z) { const m = add(bl('crate')); m.position.set(x, 0, z); m.rotation.y = hash(x, z, 1) * .5; const s = solid(x, z, .34, .34); R.hits.push({ x, z, r: .42, h: .4, hit() { if (this.dead) return; this.dead = true; s.on = false; R.g.remove(m); burst(x, .4, z, 0xa87848, 12, 3.5); sfx('pot'); if (rng() < tune.heart_chance) drop(x, z); } }); }
const maxHp = () => tune.hearts + (S.ca ? 1 : 0), chargeTime = () => tune.charge_time * (S.li ? .5 : 1); // calcium: one more heart; lithium: strong shots charge in half the time
function pantry(x, z, then) { // fish: one salt keeps it, and it gives hearts back
  const m = add(bl('fish')), l = add(label('سمك: الملح ١', .56)); m.position.set(x, 0, z); m.scale.setScalar(1.15); l.position.set(x, 1.5, z); solid(x, z, .55, .4, { low: true }); let t = 0;
  const o = { x, z, hx: .5, hz: .35, reach: .5, act() { if (S.salt < 1) { sfx('no'); say('الملح يحفظ السمك من الفساد. اجمع حبة ملح'); return true; } S.salt--; hud(); this.dead = true; R.g.remove(l); sfx('salt'); burst(x, .6, z, 0xffffff, 24, 2.5, 8, .12); for (let i = 0; i < 5; i++) { const s = add(bl('grain')); s.position.set(x - .4 + i * .2, .4, z + (i % 2 ? .12 : -.12)); s.scale.setScalar(.6); } learn('food'); drop(x - .7, z + .9); drop(x + .7, z + .9); then && then(); return true; } }; R.things.push(o);
  every(function f(dt) { if (o.dead) { f.dead = true; return; } if (Math.random() < .05) burst(x, .6, z, 0x9ab060, 1, .5, -1, .1, 1.5); t += dt; if (t > 4) { t = 0; if (then && S.salt < 1 && !alive() && !R.salt) foe('blob', clamp(x + 4, -R.w / 2 + 2, R.w / 2 - 2), z - 3, 5); } }); return o;
}
function tank(x, z, name, want, then) { // a machine that needs acid, base or both; its lamps show which
  const g = add(grp(x, 0, z)), left = [...want], liq = new T.MeshBasicMaterial({ color: 0x40486a }), top = new T.Mesh(cyl(.92, .92, .06, 24), liq), v = grp(), l = label(name, .56); v.scale.setScalar(.72); top.position.y = 1.02; v.add(bl('vat'), top); l.position.y = 2.5; g.add(v, l); solid(x, z, .75, .75, { low: true });
  const lamp = {}; want.forEach((k, i) => { const c = k === 'acid' ? 0xff3a3a : 0x3a8cff, px = (i - (want.length - 1) / 2) * .6; g.add(at(mk([P(sph(.17, 12), c, 0, 0, 0)], GLOW, false), px, 1.75, 0)); lamp[k] = glow(c, 1.1, px, 1.75, .1, .35); g.add(lamp[k]); });
  R.hits.push({ x, z, r: .85, h: 1, hit(kind) { if (this.dead) return; if (!left.includes(kind)) { sfx('no'); say(want.includes(kind) ? (kind === 'acid' ? 'بقيت القاعدة' : 'بقي الحمض') : kind === 'acid' ? 'المصباح أزرق: تحتاج إلى قاعدة' : 'المصباح أحمر: تحتاج إلى حمض'); return; } left.splice(left.indexOf(kind), 1); lamp[kind].material.opacity = 1; lamp[kind].scale.setScalar(2); liq.color.setHex(kind === 'acid' ? 0xff5a6a : 0x4a90ff); sfx('hit'); burst(x, 1.1, z, liq.color.getHex(), 12, 3); if (!left.length) { this.dead = true; sfx('even'); liq.color.setHex(0x60f0c0); every(() => { if (Math.random() < .15) burst(x, 1, z, 0x60f0c0, 1, .8, -1.5, .14, 1.4); }); then(); } } });
}
function eq(t, x, y, z) { const m = add(label(t, .95, '#ffe9a0', '#101830f0')); m.position.set(x, y, z); after(9, () => R.g.remove(m)); } // the reaction in symbols, above the place where it happens
function drop(x, z) { const m = add(grp(x, .1, z)); m.add(ITEM.heart(), glow(0xff7a8a, 1.5, 0, .5, 0, .5)); let t = 0; every(function f(dt) { t += dt; m.position.y = .15 + Math.sin(t * 4) * .08; m.rotation.y = t * 2; if (t > .3 && dist(H, m.position) < .9 && S.hp < maxHp()) { S.hp = Math.min(maxHp(), S.hp + 1); f.dead = true; R.g.remove(m); sfx('heart'); hud(); } }); }
const point = (x, z, done) => { R.goals.push({ x, z, done }); }; // an arrow at the edge of the screen while the target is out of sight
function mark(x, z, r = .8) { const m = add(flat(new T.RingGeometry(r * .82, r, 26), C.teal, .8, .07)); m.position.x = x; m.position.z = z; const o = { x, z, off() { m.visible = false; o.dead = true; if (R.arrow === o) R.arrow = null; } }; let t = 0; every(dt => { t += dt; m.scale.setScalar(1 + Math.sin(t * 4) * .1); }); R.arrow = o; return o; }
function stand(x, z, id, name, then) { // something to take: stops play for a beat
  const g = add(grp(x, 0, z)); g.add(bl('stand')); const it = ITEM[id](), g2 = glow(C.teal, 2.6, 0, 1.4, 0, .6); it.position.y = 1; g.add(it, g2); solid(x, z, .42, .42); const mk0 = mark(x, z, 1.1); let t = 0;
  every(function f(dt) { t += dt; it.rotation.y = t; it.position.y = 1 + Math.sin(t * 2.4) * .07; if (dist(H, { x, z }) < 1.35 && !cutS && H.st === 'go') { f.dead = true; g.remove(g2, it); mk0.off(); give(id, name, then); } });
}
function give(id, name, then) { // hold it up, then it works
  const it = ITEM[id](); H.f.g.add(it); it.position.set(0, 1.95, 0); H.st = 'hold'; H.t = 1.7; H.a = 0; H.ch = null; sfx('get'); if (['acid', 'base', 'strong', 'li', 'ca'].includes(id)) { S[id] = true; if (id === 'ca') S.hp = maxHp(); } else if (TOOL_NAME[id]) { if (!S.tools.includes(id)) S.tools.push(id); S.tool = id; }
  $('item').textContent = name; $('learn').className = ''; $('item').className = 'on'; hud(); H.then = () => { H.f.g.remove(it); $('item').className = ''; save(); then && then(); };
}
function steam(x, z, off = 0, c = 0xf0f4ff, r = .75) { // a vent: hisses first, then a hot jet
  const g = add(grp(x, 0, z)); g.add(mk([P(cyl(r, r + .06, .1, 14), 0x59606e, 0, .04, 0), P(cyl(r * .7, r * .7, .12, 14), 0x20242e, 0, .05, 0)])); const jet = new T.Mesh(new T.CylinderGeometry(r * .9, r * .5, 3, 12, 1, true), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide })); jet.position.y = 1.5; g.add(jet); const ring = flat(new T.RingGeometry(r, r + .14, 24), 0xffa030, 0, .1); g.add(ring); let t = off;
  const v = { x, z, hx: r, hz: r, up: () => !v.off && t > 1.2 && t < 2.7 }; R.haz.push(v);
  every(dt => { t = (t + dt) % 3.4; const on = !v.off && t > 1.8 && t < 2.6, w = !v.off && t > 1 && t <= 1.8; jet.material.opacity = on ? .5 + Math.random() * .2 : 0; ring.material.opacity = w ? .5 + Math.sin(t * 40) * .4 : on ? .9 : 0; if (w && Math.random() < .2) burst(x, .2, z, c, 1, .6, -2, .09, 2); if (on) { burst(x, .4, z, c, 1, 1.5, -3, .16, 4); if (dist(H, v) < r + .2) hurt(x, z); } }); return v;
}
function pool(x, z, r, c, then) { const m = add(grp(x, 0, z)); m.add(stoneRing(r * 1.04, 0x6a7080, .7), mk([P(cyl(r, r * 1.05, .05, 18), c, 0, .035, 0)], GLOW, false)); const h = { x, z, hx: r, hz: r, up: () => !h.off }; R.haz.push(h); every(() => { if (h.off) return; if (Math.random() < .06) burst(x + (Math.random() - .5) * r, .1, z + (Math.random() - .5) * r, c, 1, .5, 2); if (dist(H, h) < r - .1) hurt(x, z); }); return h; }

// ---- walls across the room, ice, fire, things to carry -----------------------------------------------------
function cross(z, gap = 4.2, c = C.wall, h = 1.9) { const w = (R.w - gap) / 2; for (const s of [-1, 1]) { wall(s * (gap / 2 + w / 2), z, w, h, 1.2, c); solid(s * (gap / 2 + w / 2), z, w / 2, .6); } }
function bars(x, z, w = 4.2, c = 0x8a96a8) { const m = skin(0xffffff), g = add(mk([...Array(Math.round(w / .5))].map((_, i) => P(cyl(.09, .09, 2.2, 8), c, (i + .5) * .5 - w / 2, 1.1, 0)).concat([.5, 1.9].map(y => P(box(w, .16, .16), c, 0, y, 0))), m)); g.position.set(x, 0, z); const s = solid(x, z, w / 2, .3); return { x, z, g, m, s, open() { if (this.done) return; this.done = true; sfx('door'); over(.9, k => g.position.y = -2.3 * ease(k), () => { s.on = false; R.g.remove(g); }); }, crumble() { if (this.done) return; this.done = true; s.on = false; R.g.remove(g); sfx('break'); shake = .35; for (let i = 0; i < 4; i++) burst(x + (i - 1.5) * w * .25, 1, z, 0xb0603a, 12, 4, 14, .2); } }; }
function ice(x, z, w, d, need, then, h = 1.9) { // salt melts it
  const p = [P(slab(w, h, d, .2), 0xa8e4fa, 0, h / 2, 0)]; for (let i = 0; i < w * 3; i++) p.push(P(cone(.14 + hash(i, x, 1) * .16, .5 + hash(i, z, 2) * .7, 5), 0xd4f6ff, (hash(i, 3, x) - .5) * w, h + .1, (hash(i, 4, z) - .5) * d * .7, (hash(i, 5, 1) - .5) * .5)); const m = add(mk(p)), s = solid(x, z, w / 2, d / 2), l = add(label(`الملح ${ar(need)}`, .7)); m.position.set(x, 0, z); l.position.set(x, h + 1, z); const o = { x, z, hx: w / 2, hz: d / 2, need, reach: .8 };
  o.act = () => { if (o.busy) return true; if (S.salt < need) { sfx('no'); say(S.salt ? `معك ${ar(S.salt)} من الملح، وتحتاج إلى ${ar(need)}` : 'جليد سميك... الملح يصهره'); return true; } S.salt -= need; hud(); o.busy = o.dead = true; sfx('ice'); R.g.remove(l); for (let i = 0; i < 16; i++) stream(H.x, H.z, (x - H.x) * 1.4 + (Math.random() - .5) * 3, (z - H.z) * 1.4 + (Math.random() - .5) * 2, 0xffffff, 1.6); over(2, k => { m.scale.set(1 - k * .1, Math.max(.02, 1 - k), 1 - k * .1); if (Math.random() < .6) burst(x + (Math.random() - .5) * w, .2, z + d * .4, C.water, 1, 1.5); }, () => { R.g.remove(m); s.on = false; learn('ice'); then && then(); }); return true; };
  let t = 0; every(function f(dt) { if (o.dead) { f.dead = true; return; } t += dt; if (t > 4) { t = 0; if (o.watch && S.salt < need && !alive() && !R.salt) { foe('blob', clamp(x + 3, -R.w / 2 + 2, R.w / 2 - 2), Math.min(z + 6, R.d / 2 - 3), 5); } } }); R.things.push(o); return o;
}
function carry(x, z, id, name) { // pick up with the use key, put down with the same key
  const m = add(ITEM[id]()), o = { x, z, id, name, m, reach: .3 }; m.position.set(x, 0, z); o.act = () => { if (H.load) return false; H.load = o; o.held = true; R.g.remove(m); H.f.g.add(m); m.position.set(0, 1.75, 0); sfx('pick'); say(name); o.on && o.on(); return true; }; o.can = () => !o.held;
  o.put = (px, pz) => { H.f.g.remove(m); H.load = null; o.held = false; R.g.add(m); m.position.set(px, 0, pz); o.x = px; o.z = pz; sfx('drop'); }; o.use2 = () => { H.f.g.remove(m); H.load = null; o.dead = true; hud(); }; R.things.push(o); return o;
}
function slot(x, z, id, then, reach = .8) { const o = { x, z, id, reach, act() { if (!H.load || H.load.id !== id) return false; H.load.use2(); o.dead = true; then(); return true; }, can: () => !!H.load && H.load.id === id }; R.things.push(o); return o; }
function lever(x, z, then, o = {}) { const g = add(grp(x, 0, z)); g.add(bl('lever')); const a = grp(0, .3, 0); a.add(bl('lever_arm')); a.rotation.z = .6; g.add(a); solid(x, z, .4, .35); const q = { x, z, reach: .3, on: false, can: () => !q.on && !q.off, act() { if (q.on || q.off) return false; q.on = true; sfx('lever'); over(.25, k => a.rotation.z = lerp(.6, -.6, k)); then(q); return true; }, reset() { q.on = false; a.rotation.z = .6; } }; R.things.push(q); return q; }
function wheel(x, y, z, then, o = {}) { const m = add(bl('wheel')); m.position.set(x, y, z); m.scale.setScalar(o.s || 1); const q = { x, z: z + (o.dz || 0), reach: .4, can: () => !q.on, act() { if (q.on) return false; q.on = true; sfx('lever'); over(.8, k => m.rotation.z = -k * PI * 3, () => then(q)); return true; } }; R.things.push(q); return q; }
function puddle(x, z) { const m = add(flat(new T.CircleGeometry(.8, 18), 0x5ac8f0, .7, .06)); m.position.x = x; m.position.z = z; over(6, k => { m.scale.setScalar(Math.min(1, k * 8)); m.material.opacity = .7 * (1 - k); }, () => R.g.remove(m)); }
function grain(x, z) { R.salt++; const m = add(bl('grain')); m.scale.setScalar(1.25); let t = 0, vx = (rng() - .5) * 3, vz = (rng() - .5) * 3; const p = { x, z }; every(function f(dt) { t += dt; if (t < .5) { p.x += vx * dt; p.z += vz * dt; pushOut(p, .3); } const d = dist(p, H); if (t > .5 && d < 3.2) { const k = Math.min(1, dt * 9 / Math.max(.3, d)); p.x = lerp(p.x, H.x, k); p.z = lerp(p.z, H.z, k); } m.position.set(p.x, t < .5 ? Math.sin(t / .5 * PI) * 1.1 : .12 + Math.sin(t * 4) * .05, p.z); m.rotation.y = t * 2; if (t > .5 && d < .7) { f.dead = true; R.salt--; R.g.remove(m); S.salt = Math.min(99, S.salt + 1); sfx('salt'); hud(); } }); }
function cloud(x, z, r, c, t = 1.2, n = 9) { const g = add(grp(x, 0, z)), L = []; for (let i = 0; i < n; i++) { const a = i * 2.4, q = puffFig(c, r * 1.1, .55); q.position.set(Math.cos(a) * r * .5 * (i % 3) / 2, .5 + (i % 4) * .3, Math.sin(a) * r * .5 * (i % 3) / 2); g.add(q); L.push(q); } over(t, k => L.forEach((q, i) => { q.scale.setScalar(r * (.4 + ease(Math.min(1, k * 3)) * .9)); q.material.opacity = .55 * (1 - k * k); q.position.y += .006; }), () => R.g.remove(g)); }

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
// ---- the hero and the glove ---------------------------------------------------------------------------------
function heroNew(x, z) { if (H) world.remove(H.f.g); const f = heroFig(); world.add(f.g); H = { f, x, z, a: PI, st: 'go', t: 0, inv: 0, rw: 0, walk: 0, vx: 0, vz: 0, px: 0, pz: 0, tw: 0, sw: 0, ch: null, fire: [0, 0], shield: 0, slow: 0, load: null }; }
function hurt(fx, fz, n = 1) { if (S.won || H.inv > 0 || H.st === 'roll' || H.st === 'hold' || H.st === 'down' || cutS) return false; const d = Math.hypot(H.x - fx, H.z - fz) || 1; if (H.shield > 0) { H.inv = .5; H.px = (H.x - fx) / d * 4; H.pz = (H.z - fz) / d * 4; sfx('clang'); return false; } S.hp -= n; H.inv = tune.safe_time; H.px = (H.x - fx) / d * 7; H.pz = (H.z - fz) / d * 7; shake = .3; sfx('hurt'); burst(H.x, .8, H.z, C.red, 8, 3); hud(); if (S.hp <= 0) { H.st = 'down'; H.t = 1.3; H.ch = null; S.falls++; sfx('down'); } return true; }
const reachOf = t => { const hx = t.hx || .2, hz = t.hz || .2, cx = clamp(H.x, t.x - hx, t.x + hx), cz = clamp(H.z, t.z - hz, t.z + hz); return Math.hypot(H.x - cx, H.z - cz) - (t.reach || 0); };
function near(tool) { let best = null, bd = 1.9; for (const t of R.things) { if (t.dead || !t.use || (t.want && t.want !== tool)) continue; const d = reachOf(t); if (d < bd) { bd = d; best = t; } } return best; }
function actNear() { let c = null, cd = 1.5; for (const t of R.things) if (t.act && !t.dead && t !== H.load && !(t.can && !t.can())) { const d = reachOf(t); if (d < cd) { c = t; cd = d; } } return c; }
function aim() { // the closest creature or target ahead; standing still, any direction will do
  const i = inp(), l = Math.hypot(i.x, i.z), a0 = l > .15 ? Math.atan2(i.x, i.z) : H.a; let b = null, bs = 1e9; for (const e of [...R.foes, ...R.hits]) { if (e.dead || e.noaim) continue; const d = dist(e, H) - (e.r || 0); if (d > (e.boss ? 14 : 11)) continue; const c = Math.cos(Math.atan2(e.x - H.x, e.z - H.z) - a0); if (c < (l > .15 ? .5 : -1)) continue; const s = d + (1 - c) * (l > .15 ? 5 : 2.2) + (e.hp === undefined && e.ph === undefined ? 5 : 0); if (s < bs) { bs = s; b = e; } } return b;
}
function fire(kind, pow) { // red acid from the right hand, blue base from the left
  const t = aim(), i = kind === 'acid' ? 1 : 0; if (t) H.a = Math.atan2(t.x - H.x, t.z - H.z); else { const q = inp(); if (Math.hypot(q.x, q.z) > .15) H.a = Math.atan2(q.x, q.z); } H.fire[i] = .22; sfx(pow > 1 ? 'strong' : kind);
  const s = i ? -.3 : .3, x0 = H.x + Math.sin(H.a) * .6 + Math.cos(H.a) * s, z0 = H.z + Math.cos(H.a) * .6 - Math.sin(H.a) * s, col = i ? 0xff3a3a : 0x3a8cff; let x = x0, z = z0, a = t ? Math.atan2(t.x - x0, t.z - z0) : H.a, life = .95; const g = add(grp(x, .85, z)), y1 = t && t.h ? Math.min(1.6, t.h * .6) : .85; g.add(new T.Mesh(sph(pow > 1 ? .3 : .17, 10), new T.MeshBasicMaterial({ color: col })), glow(col, pow > 1 ? 1.9 : 1.1, 0, 0, 0, .8));
  every(function f(dt) { life -= dt; const v = tune.shot_speed; x += Math.sin(a) * v * dt; z += Math.cos(a) * v * dt; g.position.set(x, lerp(g.position.y, y1, dt * 8), z); if (Math.random() < .6) stream(x, z, 0, 0, col, .5); let end = life <= 0; for (const e of [...R.foes, ...R.hits]) if (!e.dead && Math.hypot(e.x - x, e.z - z) < (e.r || .4) + (pow > 1 ? .35 : .22)) { e.hit(kind, pow, x, z); end = true; break; } if (!end && pushOut({ x, z, fly: 1 }, .12)) end = true; if (end) { f.dead = true; R.g.remove(g); burst(x, .8, z, col, pow > 1 ? 14 : 6, pow > 1 ? 4 : 2.5); } });
}
const cdOf = id => (S.cd && S.cd[id]) || 0;
function lob(col, then) { const t = aim(), d = t ? Math.min(7, dist(t, H)) : 4, a = t ? Math.atan2(t.x - H.x, t.z - H.z) : H.a, x0 = H.x, z0 = H.z, x = clamp(x0 + Math.sin(a) * d, -R.w / 2 + .4, R.w / 2 - .4), z = clamp(z0 + Math.cos(a) * d, -R.d / 2 + .4, R.d / 2 - .4); H.a = a; const g = add(grp(x0, 1, z0)); g.add(new T.Mesh(sph(.22, 10), new T.MeshBasicMaterial({ color: col })), glow(col, 1.4)); sfx('swing'); over(.42, k => g.position.set(lerp(x0, x, k), 1 + Math.sin(k * PI) * 1.8 - k * .8, lerp(z0, z, k)), () => { R.g.remove(g); then(x, z); }); }
function boom(x, z) { shake = .5; sfx('break'); cloud(x, z, 2.6, 0xffd070, .7, 7); burst(x, .5, z, 0xffa040, 26, 7, 14, .2); burst(x, .5, z, 0x5ac8f0, 14, 5); for (const f of [...R.foes, ...R.hits]) if (!f.dead && Math.hypot(f.x - x, f.z - z) < 2.9 + (f.r || 0)) f.hit('base', 3, x, z); for (const t of R.things) if (t.boom && !t.dead && Math.hypot(t.x - x, t.z - z) < 3.4) t.boom(); }
function useKey() {
  if (H.tw > 0) return; const c = actNear(); if (c && c.act()) { H.tw = .25; H.a = Math.atan2(c.x - H.x, c.z - H.z); return; } if (R.here && R.here()) { H.tw = .3; return; }
  if (H.load) { H.load.put(H.x + Math.sin(H.a) * .7, H.z + Math.cos(H.a) * .7); H.tw = .25; return; }
  const id = S.tool; if (!id) return; const t = near(id); if (t && t.use(id)) { H.tw = .5; H.a = Math.atan2(t.x - H.x, t.z - H.z); return; } if (cdOf(id) > 0) { sfx('no'); return; } H.tw = .35; H.fire[0] = .3;
  if (id === 'na') { S.cd.na = tune.bomb_wait; lob(0xffa040, boom); }
  if (id === 'he') { S.cd.he = tune.shield_wait; H.shield = tune.shield_time; sfx('shield'); }
  if (id === 'cl') { S.cd.cl = 1.6; lob(0xc8f060, (x, z) => { sfx('fizz'); cloud(x, z, 2.8, 0xd0f468, 1.6); for (const f of [...R.foes]) if (!f.dead && f.chlor && Math.hypot(f.x - x, f.z - z) < 2.7 + f.r) f.chlor(); for (const t of R.things) if (t.chlor && !t.dead && Math.hypot(clamp(x, t.x - t.hx, t.x + t.hx) - x, clamp(z, t.z - t.hz, t.z + t.hz) - z) < 2.4) t.chlor(); }); }
  if (id === 'filter') { say('يُركّب المرشّح على ما يخرج منه الدخان'); sfx('no'); }
}
function heroStep(dt) {
  const f = H.f, i = inp(); H.inv -= dt; H.rw -= dt; H.tw -= dt; H.sw -= dt; H.shield -= dt; H.slow -= dt; H.fire[0] -= dt; H.fire[1] -= dt; for (const k in S.cd) S.cd[k] -= dt; H.px *= Math.pow(.002, dt); H.pz *= Math.pow(.002, dt); let mx = 0, mz = 0; const l = Math.hypot(i.x, i.z);
  if (H.st === 'hold') { if ((H.t -= dt) <= 0) { H.st = 'go'; const t = H.then; H.then = null; t && t(); } }
  else if (H.st === 'down') { f.body.rotation.x = Math.max(-1.5, f.body.rotation.x - dt * 5); if ((H.t -= dt) <= 0 && fadeTo === null) go(S.room); }
  else if (H.st === 'roll') { mx = Math.sin(H.a) * tune.roll_speed; mz = Math.cos(H.a) * tune.roll_speed; if ((H.t -= dt) <= 0) H.st = 'go'; }
  else {
    if (l > .15) { const a = Math.atan2(i.x, i.z); if (Math.max(...H.fire) <= 0) H.a = turn(H.a, a, 1 - Math.pow(.000001, dt)); const v = tune.speed * Math.min(1, l) * (H.ch && H.ch.t > .2 ? .7 : 1) * (H.slow > 0 ? .5 : 1) * (H.load ? .85 : 1); mx = i.x / l * v; mz = i.z / l * v; H.walk += dt * v * 2.1; }
    if (pressed('Space') || pressed('ShiftLeft')) { if (H.rw <= 0) { if (l > .15) H.a = Math.atan2(i.x, i.z); H.st = 'roll'; H.t = tune.roll_time; H.rw = tune.roll_wait + tune.roll_time; H.ch = null; sfx('roll'); burst(H.x, .1, H.z, 0xc8c0d0, 6, 2); } }
    else if (pressed('KeyE') || pressed('KeyL')) useKey();
    else for (const [c, k] of [['KeyJ', 'acid'], ['KeyK', 'base']]) if (pressed(c) && S[k]) H.ch = { c, k, t: 0 };
    if (H.ch) { const c = H.ch; c.t += dt; const full = S.strong && c.t >= chargeTime(); if (full && !c.full) { c.full = true; sfx('tick'); } if (!down.has(c.c) && H.sw <= 0) { H.ch = null; H.sw = tune.shot_wait; fire(c.k, full ? tune.strong : 1); } }
  }
  if (R.push && H.st !== 'hold') { mx += R.push.x; mz += R.push.z; }
  H.vx = mx; H.vz = mz; H.x += (mx + H.px) * dt; H.z += (mz + H.pz) * dt; pushOut(H, .38); pushOut(H, .38);
  const g = H.st === 'go' && l > .15 ? Math.sin(H.walk) : 0; f.limb[0].rotation.x = g * .9; f.limb[1].rotation.x = -g * .9;
  f.arm.forEach((m, n) => { const c = H.ch && (H.ch.k === 'acid') === !!n, q = c ? Math.min(1, H.ch.t / chargeTime()) : 0; m.rotation.x = H.st === 'hold' ? -PI : H.fire[n] > 0 || c ? -1.5 : (n ? g : -g) * .7 - .1; f.glow[n].material.opacity = c && S.strong ? q * .95 : H.fire[n] > 0 ? .8 : 0; f.glow[n].scale.setScalar(c && S.strong ? .5 + q * (q >= 1 ? 1.5 + Math.sin(S.t * 30) * .2 : .9) : 1); });
  f.body.position.y = .62 + Math.abs(g) * .06; if (H.st !== 'down') f.body.rotation.x = H.st === 'roll' ? f.body.rotation.x + dt * PI * 2 / tune.roll_time : l > .15 ? .12 : 0;
  f.bub.visible = H.shield > 0; if (H.shield > 0) f.bub.material.opacity = H.shield < 1 && Math.floor(H.shield * 8) % 2 ? .1 : .34;
  f.tail.rotation.x = -.5 + Math.min(.55, Math.hypot(mx, mz) * .1) + Math.sin(S.t * 9) * .08; f.g.position.set(H.x, 0, H.z); f.g.rotation.y = H.a; f.g.visible = !(H.inv > 0 && H.st !== 'down' && H.shield <= 0 && Math.floor(H.inv * 14) % 2);
  if (R.open && H.z < -R.d / 2 - .35 && fadeTo === null && H.st !== 'down') go(S.room + 1);
}

// ---- the creatures: bring the number to exactly 7 ---------------------------------------------------------------
function moved(f, kind, pow) { // the one rule of the game. Gives 'even', 'worse', 'flip' or 'closer'
  const o = f.ph, d = kind === 'base' ? 1 : -1; f.ph = clamp(o + d * pow, 0, 14); setBadge(f.tag, f.ph); f.tag.userData.pop = .25; f.m && f.m.color.setHex(phCol(f.ph)); if (f.ph === 7) return 'even'; if ((o < 7) === (d < 0)) return 'worse'; return (o < 7) !== (f.ph < 7) ? 'flip' : 'closer';
}
function foe(k, x, z, ph, o = {}) {
  const f = { k, x, z, a: 0, st: 'wake', t: .7, px: 0, pz: 0, flash: 0, mad: 0, n: 0, ph, ...FIG[k](), ...o }; add(f.g); f.g.position.set(x, 0, z); f.a = Math.atan2(H.x - x, H.z - z); if (ph !== undefined) { f.m.color.setHex(phCol(ph)); f.tag = badge(ph, f.h + .55, k === 'boiler' ? 1.15 : 1); f.g.add(f.tag); if (o.nm) { const l = label(o.nm, .56); l.position.y = f.h + 1.35; f.g.add(l); } }
  if (k === 'mini') { f.hit = () => { sfx('clang'); f.flash = .1; if (!S.miniSaid) { S.miniSaid = 1; say('هذه بكتيريا... الكلور يقتلها'); } }; f.chlor = () => { f.dead = true; sfx('kill'); burst(f.x, .4, f.z, 0x58e09a, 14, 4); R.g.remove(f.g); events.push('kill:mini'); if (rng() < tune.heart_chance * .4) drop(f.x, f.z); }; }
  else if (!f.boss) f.hit = (kind, pow, hx, hz) => { if (f.dead) return; const d = dist(f, H) || 1, w = k === 'boiler' ? 2 : 5; const q = moved(f, kind, pow); f.flash = .12;
    if (q === 'even') { f.dead = true; S.even++; sfx('even'); shake = Math.max(shake, .15); burst(f.x, .7, f.z, 0x7ad8ff, 20, 4.5, 14, .16); burst(f.x, .7, f.z, 0xffffff, 12, 4, 14, .12); puddle(f.x, f.z); R.g.remove(f.g); for (let i = 0; i < (k === 'boiler' ? 3 : 1); i++) grain(f.x, f.z); if (rng() < tune.heart_chance * .5) drop(f.x, f.z); events.push('even:' + k); if (!S.learned.includes('salt')) learn('salt'); return; }
    if (q === 'worse') { f.mad = 3; S.wrong++; sfx('no'); burst(f.x, 1, f.z, phCol(f.ph), 10, 3); if (S.worse = (S.worse || 0) + 1, S.worse < 4) say(kind === 'acid' ? 'الأحمر يزيد الأحمر! جرّب الأزرق' : 'الأزرق يزيد الأزرق! جرّب الأحمر'); return; }
    if (q === 'flip') { f.mad = 4; S.flips++; sfx('growl'); burst(f.x, 1, f.z, phCol(f.ph), 16, 4); if (S.flips < 4) say('تجاوزت ٧! انقلب لونه وغضب'); return; }
    sfx('hit'); burst(f.x, .8, f.z, phCol(f.ph), 6, 3); f.px = (f.x - H.x) / d * w; f.pz = (f.z - H.z) / d * w; };
  burst(x, .2, z, 0x9a90a8, 8, 2.5); R.foes.push(f); return f;
}
function shot(x, z, a, c) { const m = add(grp(x, 1, z)); m.add(new T.Mesh(sph(.2, 8), new T.MeshBasicMaterial({ color: c })), glow(c, 1, 0, 0, 0, .7)); let t = 0; every(function u(dt) { t += dt; const p = { x: m.position.x += Math.sin(a) * 6.2 * dt, z: m.position.z += Math.cos(a) * 6.2 * dt }; m.position.y = 1 - t * .12; const w = pushOut({ ...p, fly: 1 }, .15), hh = dist(p, H) < .5 && H.st !== 'roll'; if (hh) hurt(p.x, p.z); if (hh || w || t > 3) { u.dead = true; R.g.remove(m); burst(p.x, .9, p.z, c, 7, 2.5); } }); }
function wave(x, z, max = 4.2, sp = 6.5, c = C.ember) { const m = add(flat(new T.RingGeometry(.86, 1, 36), c, .8, .1)); m.position.x = x; m.position.z = z; let r = .6; sfx('slam'); shake = .35; every(function u(dt) { r += sp * dt; m.scale.setScalar(r); m.material.opacity = .85 * (1 - r / (max * 1.15)); if (Math.abs(dist({ x, z }, H) - r + .15) < .4) hurt(x, z); if (r > max) { u.dead = true; R.g.remove(m); } }); }
function warnDisc(x, z, r, t, then, c = C.ember) { const o = { x, z, r }; R.discs.push(o); after(t + .7, () => { o.off = true; }); const g = add(grp(x, 0, z)); g.add(flat(new T.RingGeometry(r * .93, r, 30), c, .9, .08)); const q = g.add(flat(new T.CircleGeometry(r, 30), c, .3, .07)).children[1]; over(t, k => q.scale.setScalar(Math.max(.01, k)), () => { R.g.remove(g); then && then(); }); }
function foeStep(f, dt) {
  if (f.dead) return; f.flash -= dt; f.mad -= dt; f.m.emissive.setHex(f.flash > 0 ? 0xa0a0a0 : f.st === 'warn' && Math.floor(f.t * 12) % 2 ? 0x803010 : 0); f.px *= Math.pow(.003, dt); f.pz *= Math.pow(.003, dt); if (f.tag) { const p = f.tag.userData; p.pop = Math.max(0, (p.pop || 0) - dt); f.tag.scale.setScalar((f.boss ? 1.5 : f.k === 'boiler' ? 1.15 : 1) * (1 + p.pop * 2)); }
  const d = dist(f, H), to = Math.atan2(H.x - f.x, H.z - f.z), sp = tune.foe_speed * (f.mad > 0 ? 1.45 : 1); f.t -= dt; f.n += dt; let v = 0;
  if (f.ai) { f.ai(f, dt, d, to); return; } f.g.scale.setScalar(lerp(f.g.scale.x, f.mad > 0 ? 1.2 : 1, dt * 6));
  if (f.st === 'wake' && f.t <= 0) f.st = 'walk';
  if (f.k === 'blob' || f.k === 'mini') { const m = f.k === 'mini' ? 1.15 : 1, hop = Math.abs(Math.sin(f.n * 7)); if (f.st === 'walk') { f.a = turn(f.a, to, dt * 6); v = 2.2 * sp * m; f.b.position.y = hop * .22; f.b.scale.set(1.06 - hop * .12, .9 + hop * .2, 1.06 - hop * .12); if (d < 2.8) { f.st = 'warn'; f.t = .7 * tune.warn_time; } } else if (f.st === 'warn') { f.a = turn(f.a, to, dt * 4); f.b.position.y = 0; f.b.scale.set(1.25, .6, 1.25); if (f.t <= 0) { f.st = 'go'; f.t = .36; sfx('lunge'); } } else if (f.st === 'go') { f.b.scale.set(.85, 1.2, 1.1); f.b.position.y = Math.sin(f.t / .36 * PI) * .7; v = 9; if (d < .95) hurt(f.x, f.z); if (f.t <= 0) { f.st = 'rest'; f.t = 1; } } else if (f.st === 'rest') { f.b.position.y = 0; f.b.scale.set(1.12, .85, 1.12); if (f.t <= 0) f.st = 'walk'; } }
  if (f.k === 'flask') { if (f.st === 'walk') { f.a = turn(f.a, to, dt * 4); f.b.rotation.z = Math.sin(f.n * 6) * .06; if (d < 3.2) v = -1.6 * sp; if (d < 11 && f.n > 2.4 / (f.mad > 0 ? 1.6 : 1)) { f.st = 'warn'; f.t = .75 * tune.warn_time; f.n = 0; } } else if (f.st === 'warn') { f.a = turn(f.a, to, dt * 5); f.b.scale.y = .82; f.b.rotation.x = .25; if (f.t <= 0) { f.st = 'walk'; f.n = rng() * .5; f.b.scale.y = 1; f.b.rotation.x = 0; sfx('spit'); shot(f.x + Math.sin(f.a) * .6, f.z + Math.cos(f.a) * .6, f.a, phCol(f.ph)); } } else if (f.t <= 0) f.st = 'walk'; }
  if (f.k === 'barrel') { if (f.st === 'walk') { f.a = turn(f.a, to, dt * 3); v = 1.2 * sp; f.wheel.rotation.x += dt * 2; if (d < 8 && f.n > 1.6) { f.st = 'warn'; f.t = .9 * tune.warn_time; } } else if (f.st === 'warn') { f.a = turn(f.a, to, dt * 3); f.wheel.rotation.x += dt * 24; if (f.t <= 0) { f.st = 'go'; f.t = 1.5; sfx('roll2'); } } else if (f.st === 'go') { v = 8 * Math.min(1.2, sp); f.wheel.rotation.x += dt * 14; if (d < 1.05) hurt(f.x, f.z); if (f.t <= 0 || f.bump) { f.st = 'rest'; f.t = 2; f.n = 0; if (f.bump) { shake = .15; sfx('slam'); } } } else if (f.st === 'rest') { f.b.rotation.z = Math.sin(f.t * 14) * .25; if (f.t <= 0) { f.b.rotation.z = 0; f.n = 0; f.st = 'walk'; } } }
  if (f.k === 'boiler') { const up = f.st === 'warn'; f.arms.forEach(a => a.rotation.x = turn(a.rotation.x, up ? -2.7 : f.st === 'rest' ? -.7 : Math.sin(f.n * 4) * .2, dt * (up ? 6 : 14))); if (f.st === 'walk') { f.a = turn(f.a, to, dt * 3); v = 1.5 * sp; f.b.position.y = .85 + Math.abs(Math.sin(f.n * 5)) * .08; if (Math.random() < .05) burst(f.x, 2, f.z, 0xf0f4ff, 1, .5, -2, .16, 2); if (d < 3) { f.st = 'warn'; f.t = 1.05 * tune.warn_time; } } else if (f.st === 'warn' && f.t <= 0) { f.st = 'rest'; f.t = 1.9; wave(f.x + Math.sin(f.a), f.z + Math.cos(f.a)); } else if (f.st === 'rest' && f.t <= 0) f.st = 'walk'; }
  f.x += (Math.sin(f.a) * v + f.px) * dt; f.z += (Math.cos(f.a) * v + f.pz) * dt; for (const o of R.foes) if (o !== f && !o.dead) { const q = dist(o, f), m = (o.r + f.r) * .9; if (q < m && q > .01) { f.x += (f.x - o.x) / q * (m - q) * .5; f.z += (f.z - o.z) / q * (m - q) * .5; } } f.bump = pushOut(f, f.r * .8); f.g.position.set(f.x, 0, f.z); f.g.rotation.y = f.a;
}
function wave1(list, then) { list.forEach(q => foe(...q)); when(() => !alive(), then); } // creatures, then what follows
const alive = () => R.foes.filter(f => !f.dead).length;
function when(test, then) { every(function f() { if (test()) { f.dead = true; then(); } }); }

// ---- moving between rooms ------------------------------------------------------------------------------
let camSnap = true; const camP = new T.Vector3(), camA = new T.Vector3();
function go(n, quick) { fadeTo = n; fadeT = quick ? .01 : .45; $('fade').className = 'on'; }
function load(n) {
  if (R) { free(R.g); world.remove(R.g); } S.room = n; const D = ROOMS[n]; R = { g: grp(), solids: [], things: [], foes: [], hits: [], haz: [], ups: [], goals: [], discs: [], w: D.w, d: D.d, open: false, cold: !!D.cold, push: null }; world.add(R.g);
  world.fog.color.setHex(D.fog); world.background.setHex(D.fog); hemi.color.setHex(D.sky || 0xeeeaff); sun.color.setHex(D.sun || 0xffe8c8); S.hp = maxHp(); S.salt = 0; S.cd = {}; R.salt = 0; bits.forEach(b => b.l = 0); cutS = null; document.body.classList.remove('film'); $('cap').className = ''; $('item').className = ''; heroNew(0, D.d / 2 - 1.8); D.build(); camSnap = true; hud(); save(); fadeTo = null; $('fade').className = '';
}
function camStep(dt) {
  shake = Math.max(0, shake - dt); let ex, ey, ez, ax, ay, az;
  if (cutS && cutS.shots[cutS.i].eye) { const s = cutS.shots[cutS.i], k = ease(Math.min(1, cutS.t / s.t)), e2 = s.eye2 || s.eye, a2 = s.at2 || s.at, wide = cam.aspect < 1 ? 1.45 : 1; [ax, ay, az] = s.at.map((v, i) => lerp(v, a2[i], k)); [ex, ey, ez] = s.eye.map((v, i) => lerp(v, e2[i], k)); ex = ax + (ex - ax) * wide; ey = ay + (ey - ay) * wide; ez = az + (ez - az) * wide; camSnap = true; }
  else { const B = R.foes.find(f => f.boss && !f.dead), far = (cam.aspect < 1 ? 1.42 : 1) * (B ? cam.aspect < 1 ? 1.62 : 1.34 : ROOMS[S.room].far || 1), half = 8.3 * far * Math.min(1.2, cam.aspect * .56 + .2), lx = Math.max(0, R.w / 2 + .8 - half), z = clamp(H.z - .8, -R.d / 2 + 3.4, R.d / 2 - 4); ax = clamp(B ? lerp(H.x, B.x, .35) : H.x, -lx, lx); ay = 0; az = B ? clamp(lerp(H.z, B.z, .62) - .6, H.z - (cam.aspect < 1 ? 9.4 : 4.6), H.z + 3) - (cam.aspect < 1 ? 1.5 : 0) : z; ex = ax; ey = 11.9 * far; ez = az + 8.6 * far; }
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
