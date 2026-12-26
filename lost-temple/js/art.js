'use strict';
// Figures, rocks, trees, items and temple parts are modelled in Blender (blender/models.py -> js/models.js) and put together here.
const T = THREE, PI = Math.PI;
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const MAT = new T.MeshLambertMaterial({ vertexColors: true });
const GLOW = new T.MeshBasicMaterial({ vertexColors: true });
const C = { sand: 0xd9a868, sand2: 0xc08c50, dark: 0x6b4a3f, wall: 0xb39a78, teal: 0x3fe0d0, ember: 0xff5a2a, leaf: 0x5fb04a, leaf2: 0x3f8a3c,
  wood: 0x7a4a2a, ice: 0xbdeeff, water: 0x3aa0d8, lime: 0xf3ead2, basalt: 0x3d3a4a, acid: 0xb6f03c, skin: 0xe0a878, red: 0xe0352f, cloth: 0x2f6f8f, gold: 0xffc94a, soil: 0x4a2f20, soil2: 0x8a6238, rock: 0x8d8a92 };
const box = (w, h, d) => new T.BoxGeometry(w, h, d), cyl = (a, b, h, n = 10) => new T.CylinderGeometry(a, b, h, n), sph = (r, n = 10) => new T.SphereGeometry(r, n, Math.max(6, n * .7 | 0)),
  cone = (r, h, n = 8) => new T.ConeGeometry(r, h, n), cap = (r, l) => new T.CapsuleGeometry(r, l, 4, 10), tor = (r, t, a = PI * 2, n = 20) => new T.TorusGeometry(r, t, 7, n, a);
function rock(r, k = .28, d = 1) { // a rough stone: each corner moved a little, always the same way
  const g = new T.IcosahedronGeometry(r, d), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), s = 1 + (hash(Math.round(x * 90), Math.round(y * 90), Math.round(z * 90)) - .5) * k; p.setXYZ(i, x * s, y * s, z * s); }
  g.computeVertexNormals(); return g;
}
function slab(w, h, d, b = .07) { // a stone with soft edges, so walls do not look like toy blocks
  const s = new T.Shape(), x = w / 2 - b, y = d / 2 - b; s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y);
  const g = new T.ExtrudeGeometry(s, { depth: Math.max(.01, h - b * 2), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 1, curveSegments: 2 });
  g.rotateX(-PI / 2); g.translate(0, -h / 2 + b, 0); return g;
}
const M4 = new T.Matrix4(), Q = new T.Quaternion(), EU = new T.Euler(), V1 = new T.Vector3(), V2 = new T.Vector3(), COL = new T.Color();
// P(geometry, colour, x,y,z, rx,ry,rz, scale or [sx,sy,sz], colour variation)
const P = (g, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, v = .06) => ({ g, c, x, y, z, rx, ry, rz, s, v });
function merge(parts) {
  let n = 0; const gs = parts.map(p => { const g = p.g.index ? p.g.toNonIndexed() : p.g; n += g.attributes.position.count; return g; });
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
  parts.forEach((p, i) => {
    const g = gs[i], gc = g.attributes.color, a = g.attributes.position, b = g.attributes.normal, s = p.s.length ? p.s : [p.s, p.s, p.s];
    M4.compose(V1.set(p.x, p.y, p.z), Q.setFromEuler(EU.set(p.rx, p.ry, p.rz)), V2.set(...s));
    const nm = new T.Matrix3().getNormalMatrix(M4), t = 1 + (hash(p.x, p.y, p.z) - .5) * 2 * p.v; COL.set(p.c);
    for (let k = 0; k < a.count; k++, o += 3) {
      V1.fromBufferAttribute(a, k).applyMatrix4(M4); pos[o] = V1.x; pos[o + 1] = V1.y; pos[o + 2] = V1.z;
      V1.fromBufferAttribute(b, k).applyMatrix3(nm).normalize(); nor[o] = V1.x; nor[o + 1] = V1.y; nor[o + 2] = V1.z;
      if (gc) { const r = gc.getX(k), q = gc.getY(k), u = gc.getZ(k), hi = Math.max(r, q, u), tint = (hi - Math.min(r, q, u)) / (hi + .001) < .42; col[o] = r * t * (tint ? COL.r : 1); col[o + 1] = q * t * (tint ? COL.g : 1); col[o + 2] = u * t * (tint ? COL.b : 1); } // only stone greys take the room's colour
      else { col[o] = COL.r * t; col[o + 1] = COL.g * t; col[o + 2] = COL.b * t; }
    }
  });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3));
  return g;
}
function mk(parts, mat = MAT, sh = true) { const m = new T.Mesh(merge(parts), mat); m.castShadow = sh; m.receiveShadow = true; return m; }
function grp(x = 0, y = 0, z = 0) { const g = new T.Group(); g.position.set(x, y, z); return g; }
const tex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
function glow(color, size, x = 0, y = 0, z = 0, o = .8) { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, color, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending })); s.scale.set(size, size, 1); s.position.set(x, y, z); return s; }
function flat(geo, color, o = .5, y = .06) { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color, transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide })); m.rotation.x = -PI / 2; m.position.y = y; return m; }
const shade = r => flat(new T.CircleGeometry(r, 18), 0x1a0f22, .3, .045);

// ---- models from Blender ---------------------------------------------------------------
const WH = 0xffffff, GEO = {}, bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), LIN = Array.from({ length: 256 }, (_, i) => { const v = i / 255; return v < .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
function geo(n) {
  if (GEO[n]) return GEO[n]; const m = MODELS[n], g = new T.BufferGeometry(), p = new Int16Array(bytes(m.p).buffer), q = new Int8Array(bytes(m.n).buffer);
  g.setAttribute('position', new T.BufferAttribute(Float32Array.from(p, v => v / 32767 * m.s), 3)); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(q, v => v / 127), 3)); g.setAttribute('color', new T.BufferAttribute(Float32Array.from(bytes(m.c), v => LIN[v]), 3)); g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(m.i).buffer), 1)); return GEO[n] = g;
}
function bl(n, mat = MAT, sh = mat === MAT) { const m = new T.Mesh(geo(n), mat); m.castShadow = sh; m.receiveShadow = true; return m; }
const at = (m, x = 0, y = 0, z = 0, s = 1) => { m.position.set(x, y, z); m.scale.setScalar(s); return m; };
function heroFig() {
  const g = grp(), body = grp(0, .62, 0), f = { g, body }; g.add(body); body.add(bl('hero_body'));
  const head = f.head = grp(0, .58, 0); head.add(bl('hero_head')); body.add(head);
  f.tail = grp(0, .33, -.24); f.tail.add(bl('hero_tail')); body.add(f.tail);
  f.limb = [[.13, .36, 0], [-.13, .36, 0]].map(p => { const l = grp(...p); l.add(bl('hero_leg')); g.add(l); return l; });
  f.arm = [[.29, .24, 0], [-.29, .24, 0]].map(p => { const l = grp(...p); l.add(bl('hero_arm')); body.add(l); return l; });
  f.sword = grp(0, -.27, .05); f.sword.add(bl('sword')); f.sword.visible = false; f.arm[1].add(f.sword);
  g.add(shade(.42)); return f;
}
// ---- the guardians: each with its own outline ----------------------------------------------
const FIG = {
  crawler() { // low stone beetle
    const g = grp(), b = grp(0, .3, 0); g.add(shade(.55), b); b.add(bl('crawler_body'), bl('crawler_glow', GLOW));
    const legs = []; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const l = grp(s * .36, 0, -.3 + i * .3), m = bl('crawler_leg'); m.scale.x = s; l.add(m); b.add(l); legs.push(l); }
    return { g, b, legs, r: .5, h: .9 };
  },
  spitter() { const g = grp(), b = grp(); g.add(shade(.5), b); b.add(bl('spitter_body'), bl('spitter_glow', GLOW)); return { g, b, r: .5, h: 1.8 }; }, // a living jar with an open mouth
  roller() { const g = grp(), b = grp(0, .6, 0), w = grp(); g.add(shade(.6), b); b.add(w); w.add(at(bl('roller_wheel'), 0, 0, 0, .84)); b.add(at(bl('roller_glow', GLOW), 0, 0, 0, .95)); return { g, b, wheel: w, r: .6, h: 1.2 }; }, // a ridged wheel that curls up
  stomper() { // wide shoulders, two huge fists, tiny head
    const g = grp(), b = grp(0, .8, 0); g.add(shade(.95), b); b.add(bl('stomper_body'), bl('stomper_glow', GLOW));
    const arms = [1, -1].map(s => { const a = grp(s * .86, .5, 0), m = bl('stomper_arm'); m.scale.x = s; a.add(m); b.add(a); return a; }); return { g, b, arms, r: .85, h: 2 };
  },
  hot() { // the hot guardian: a horned bull of stone
    const g = grp(), b = grp(0, 1.15, 0), mat = new T.MeshBasicMaterial({ vertexColors: true }); g.add(shade(1.5), b); b.add(bl('hot_body'), bl('hot_glow', mat));
    const legs = [[.55, .7], [-.55, .7], [.55, -1], [-.55, -1]].map(p => { const l = grp(p[0], -.45, p[1]); l.add(bl('hot_leg')); b.add(l); return l; });
    return { g, b, legs, hotMat: mat, r: 1.25, h: 2.6 };
  },
  thief() { // the shadow: a hood over a dark twist of wind
    const g = grp(), b = grp(0, .2, 0), m = new T.MeshBasicMaterial({ color: 0x4a3580, vertexColors: true, transparent: true, opacity: .9 }); g.add(b); const rings = [];
    for (let i = 0; i < 6; i++) { const t = bl('thief' + i, m); t.rotation.x = PI / 2; t.position.y = i * .18; b.add(t); rings.push(t); }
    b.add(bl('thief_head', m), bl('thief_eyes', GLOW)); return { g, b, rings, r: .6, h: 1.8 };
  },
  storm() { // the storm wind, with stone armour in three parts
    const g = grp(), b = grp(0, .2, 0), m = new T.MeshBasicMaterial({ color: 0x5b4a8a, vertexColors: true, transparent: true, opacity: .72, depthWrite: false }); g.add(shade(1.7), b); const rings = [];
    for (let i = 0; i < 10; i++) { const t = bl('storm' + i, m); t.rotation.x = PI / 2; t.position.y = i * .34; b.add(t); rings.push(t); }
    const face = bl('storm_face', new T.MeshBasicMaterial({ color: C.ember })); b.add(face);
    const arm = { dune: [], lime: [], crack: [] }, plate = (k, y, r) => { for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2 + PI / 4, q = bl('plate_' + k); q.position.set(Math.sin(a) * r, y, Math.cos(a) * r); q.rotation.y = a; q.userData = { a, r, y }; b.add(q); arm[k].push(q); } };
    plate('dune', .75, 1.15); plate('lime', 1.9, 1.5); plate('crack', 3.1, 1.75); return { g, b, rings, face, arm, mat: m, r: 1.5, h: 3.8 };
  },
};
// ---- rocks in the way: modelled 3.6 wide, 2.2 high, 1.7 deep, then sized ----------------------
const SIZE = (w, h, d) => [w / 3.6, h / 2.2, d / 1.7];
const ROCKS = { crack: (w, h, d, c = 0xc09a72) => [P(geo('rock_crack'), c, 0, 0, 0, 0, 0, 0, SIZE(w, h, d), 0)], basalt: (w, h, d) => [P(geo('rock_basalt'), WH, 0, 0, 0, 0, 0, 0, SIZE(w, h, d), 0)], lime: (w, h, d) => [P(geo('rock_lime'), WH, 0, 0, 0, 0, 0, 0, SIZE(w, h, d), 0)], dune: (w, h, d) => [P(geo('rock_dune'), WH, 0, 0, 0, 0, 0, 0, SIZE(w, h, d), 0)] };
const crackFill = (look, w, h, d) => mk([P(geo(look === 'crack' ? 'rock_crack_fill' : 'rock_basalt_fill'), 0x46b8f0, 0, 0, 0, 0, 0, 0, SIZE(w, h, d), 0)], GLOW, false);
const boulder = (r, c, i = 0, x = 0, y = 0, z = 0) => P(geo('boulder' + i % 3), c, x, y, z, i, i * 2, 0, r);
const stoneRing = (r, c, h = 1.5) => mk([P(geo('stonering'), c, 0, 0, 0, 0, 0, 0, [r, h, r], 0)]);
function treeFig(s = 1) { const g = grp(); g.add(bl('tree')); g.scale.setScalar(s); return g; }
const potFig = () => bl('pot');
function lampFig() { const g = grp(); g.add(bl('lamp'), bl('lamp_fire', GLOW), glow(C.teal, 1.9, 0, 1.5, 0, .55)); return g; }
// what lies on the stands
const ITEM = { sword: () => mk([P(geo('sword'), WH, 0, .2, 0, -PI / 2, 0, 0, 1, 0)]), root: () => bl('item_root'), frost: () => bl('item_frost'), acid: () => bl('item_acid'), wind: () => bl('item_wind'), tree: () => at(bl('sapling'), 0, 0, 0, 1.1), heart: () => bl('heart') };
