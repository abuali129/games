'use strict';
// Figures, machines, buildings and items are modelled in Blender (blender/models.py -> js/models.js) and put together here.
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
      if (gc) { const r = gc.getX(k), q = gc.getY(k), u = gc.getZ(k), hi = Math.max(r, q, u), tint = (hi - Math.min(r, q, u)) / (hi + .001) < .3; col[o] = r * t * (tint ? COL.r : 1); col[o + 1] = q * t * (tint ? COL.g : 1); col[o + 2] = u * t * (tint ? COL.b : 1); } // only stone greys take the room's colour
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
// ---- numbers from 0 to 14: below 7 is acid (red, round), above 7 is base (blue, square) ------------------
const mix = (a, b, k) => new T.Color(a).lerp(new T.Color(b), Math.max(0, Math.min(1, k))).getHex();
const phCol = p => p === 7 ? 0xe8fff4 : p < 7 ? mix(0xff8fa8, 0xd0102a, (6 - p) / 6) : mix(0x38c4ff, 0x4030e0, (p - 8) / 6);
const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]), TEXT = {};
function textTex(key, w, h, paint) { if (TEXT[key]) return TEXT[key]; const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return TEXT[key] = t; }
const badgeTex = p => textTex('ph' + p, 128, 128, x => { x.beginPath(); p < 7 ? x.arc(64, 64, 55, 0, 7) : x.roundRect(11, 11, 106, 106, p === 7 ? 50 : 24); x.fillStyle = '#' + (p === 7 ? 'ffffff' : (p < 7 ? 'd3142c' : '2348e0')); x.fill(); x.lineWidth = 9; x.strokeStyle = '#fff'; x.stroke(); x.fillStyle = p === 7 ? '#12804a' : '#fff'; x.font = '800 78px Baloo, Tahoma, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ar(p), 64, 80); });
function badge(p, y = 1.6, s = 1) { const m = new T.Sprite(new T.SpriteMaterial({ map: badgeTex(p), depthTest: false, transparent: true })); m.scale.set(s, s, 1); m.position.y = y; m.renderOrder = 10; m.userData.p = p; return m; }
const setBadge = (m, p) => { if (m.userData.p !== p) { m.material.map = badgeTex(p); m.userData.p = p; } };
function label(text, s = .8, color = '#fff', back = '#141c30d8') { const w = 60 + text.length * 40, t = textTex('t' + text + color + back, w, 96, x => { if (back) { x.beginPath(); x.roundRect(2, 6, w - 4, 84, 30); x.fillStyle = back; x.fill(); } x.fillStyle = color; x.font = '800 56px Baloo, Tahoma, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, /^[٠-٩]+$/.test(text) ? 62 : 54); }); const m = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthTest: false })); m.scale.set(s * w / 96, s, 1); m.renderOrder = 9; return m; }
const skin = c => new T.MeshLambertMaterial({ vertexColors: true, color: c });

function heroFig() {
  const g = grp(), body = grp(0, .62, 0), f = { g, body }; g.add(body); body.add(bl('hero_body'));
  const head = f.head = grp(0, .58, 0); head.add(bl('hero_head')); body.add(head);
  f.tail = grp(0, .33, -.2); f.tail.add(bl('hero_tail')); body.add(f.tail);
  f.limb = [[.13, .36, 0], [-.13, .36, 0]].map(p => { const l = grp(...p); l.add(bl('hero_leg')); g.add(l); return l; });
  f.arm = [[.29, .24, 0, 'l'], [-.29, .24, 0, 'r']].map(p => { const l = grp(p[0], p[1], p[2]); l.add(bl('hero_arm_' + p[3])); body.add(l); return l; }); // 0 blue (base), 1 red (acid)
  f.glow = f.arm.map((l, i) => { const q = glow(i ? 0xff4040 : 0x40a0ff, 1, 0, -.5, .05, 0); l.add(q); return q; });
  f.bub = new T.Mesh(sph(1.05, 20), new T.MeshLambertMaterial({ color: 0xc8a0ff, transparent: true, opacity: .32, emissive: 0x6a40b0, depthWrite: false })); f.bub.position.y = .85; f.bub.visible = false; g.add(f.bub);
  g.add(shade(.42)); return f;
}
// ---- the creatures: `skin` parts take the colour of the liquid inside ------------------------------------
const FIG = {
  blob() { const g = grp(), b = grp(), m = skin(0xffffff); g.add(shade(.6), b); b.add(bl('blob_body', m), bl('blob_face')); b.children[0].castShadow = true; return { g, b, m, r: .52, h: 1.2 }; }, // a jumping drop
  flask() { const g = grp(), b = grp(), m = skin(0xffffff); g.add(shade(.6), b); b.add(bl('flask_body', m), bl('flask_rig')); b.children[0].castShadow = true; return { g, b, m, r: .55, h: 1.35 }; }, // spits from its open neck
  barrel() { const g = grp(), b = grp(0, .62, 0), w = grp(), m = skin(0xffffff); g.add(shade(.6), b); b.add(w); w.add(bl('barrel_wheel', m), bl('barrel_eye')); w.children[0].castShadow = true; return { g, b, m, wheel: w, r: .6, h: 1.25 }; }, // rolls, dizzy when it hits a wall
  boiler() { const g = grp(), b = grp(0, .85, 0), m = skin(0xffffff); g.add(shade(.95), b); b.add(bl('boiler_body', m)); b.children[0].castShadow = true; const arms = [1, -1].map(s => { const a = grp(s * .86, .28, 0); a.add(bl('boiler_arm')); b.add(a); return a; }); return { g, b, m, arms, r: .85, h: 1.9 }; }, // slams the floor
  mini() { const g = grp(), b = grp(), m = skin(0x58e09a); g.add(shade(.4), b); b.add(at(bl('blob_body', m), 0, 0, 0, .62), at(bl('blob_face'), 0, 0, 0, .62)); return { g, b, m, r: .36, h: .7 }; }, // a small germ: only chlorine stops it
  germ() { const g = grp(), b = grp(), m = skin(0xffffff); g.add(shade(1.7), b); b.add(bl('germ_body', m), bl('germ_hair'), bl('germ_face')); b.children[0].castShadow = true; const tails = [-.6, 0, .6].map((x, i) => { const t = grp(x, 1.1 + (i % 2) * .3, -1.4); t.add(bl('germ_tail')); b.add(t); return t; }); return { g, b, m, tails, r: 1.35, h: 2.6 }; },
  smog() { const g = grp(), b = grp(0, .5, 0), m = skin(0x6a5a78); g.add(shade(2), b); const body = bl('smog_body', m), head = grp(0, 3.95, .5); body.castShadow = true; const fm = new T.MeshBasicMaterial({ color: 0xffffff, vertexColors: true }); head.add(bl('smog_head', m), bl('smog_face', fm)); b.add(body, head); const hands = [1, -1].map(s => { const h = grp(s * 2.5, 1.6, .8), hm = skin(0x6a5a78); h.add(bl('smog_hand', hm)); h.userData = { s, m: hm }; b.add(h); return h; }); return { g, b, m, head, hands, fm, r: 1.7, h: 4.6 }; },
};
const boulder = (r, c, i = 0, x = 0, y = 0, z = 0) => P(geo('boulder' + i % 3), c, x, y, z, i, i * 2, 0, r);
const stoneRing = (r, c, h = 1.5) => mk([P(geo('stonering'), c, 0, 0, 0, 0, 0, 0, [r, h, r], 0)]);
function treeFig(s = 1) { const g = grp(); g.add(bl('tree')); g.scale.setScalar(s); return g; }
function lampFig() { const g = grp(); g.add(bl('lamp'), bl('lamp_fire', GLOW), glow(0xffd070, 2.2, 0, 1.6, .25, .5)); return g; }
const puffFig = (c, s = 2, o = .5) => { const m = new T.Sprite(new T.SpriteMaterial({ map: tex, color: c, transparent: true, opacity: o, depthWrite: false })); m.scale.set(s, s, 1); return m; };
const ITEM = { acid: () => bl('item_acid'), base: () => bl('item_base'), strong: () => { const g = grp(); g.add(at(bl('atom', GLOW), 0, .4, 0, .8), glow(0xffe070, 1.6, 0, .4, 0, .8)); return g; }, na: () => bl('item_na'), he: () => bl('item_he'), cl: () => bl('item_cl'), li: () => bl('item_li'), ca: () => bl('item_ca'), si: () => bl('item_si'), filter: () => bl('item_filter'), heart: () => bl('heart'), grain: () => bl('grain'),
  can: () => bl('item_can'), scrap: () => bl('item_scrap'), bucket: () => { const g = grp(); g.add(bl('item_can'), mk([P(cyl(.235, .235, .03, 20), 0x4ac0f0, 0, .47, 0)], GLOW, false)); return g; },
  o2: () => mk([P(geo('item_he'), 0x9ad8ff, 0, 0, 0, 0, 0, 0, 1.5, 0)]), soda: () => mk([P(geo('item_he'), 0x8affc8, 0, 0, 0, 0, 0, 0, 1.6, 0)]), patch: () => mk([P(cyl(.42, .42, .14, 16), 0xc8d4e0, 0, .3, 0, PI / 2), P(tor(.42, .06), 0xf2b01e, 0, .3, 0)]), cold: () => mk([P(geo('crate'), 0xffffff, 0, 0, 0, 0, 0, 0, .7, 0), P(box(.36, .36, .06), 0x8ae0ff, 0, .28, .27), P(cone(.12, .4, 5), 0xc8f4ff, .1, .66, 0), P(cone(.1, .3, 5), 0xc8f4ff, -.12, .6, .05)]) };
