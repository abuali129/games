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
const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const TINT = {}; const tint = c => TINT[c] || (TINT[c] = new T.MeshLambertMaterial({ vertexColors: true, color: c }));
// ---- pictures: used on buttons, key labels and the boards over the road -----------------------------------
const svg = p => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">${p}</svg>`, ICON = {
  acid: svg('<circle cx="16" cy="16" r="13" fill="#ff3a40"/><path d="M16 6c5 7 7 9 7 13a7 7 0 0 1-14 0c0-4 2-6 7-13z" fill="#fff"/>'),
  base: svg('<rect x="3" y="3" width="26" height="26" rx="7" fill="#2f7cff"/><path d="M16 6c5 7 7 9 7 13a7 7 0 0 1-14 0c0-4 2-6 7-13z" fill="#fff"/>'),
  metal: svg('<path d="M9 4h14l7 12-7 12H9L2 16z" fill="#b8c6d6"/><circle cx="16" cy="16" r="6" fill="#4a5870"/>'),
  salt: svg('<path d="M7 12l9-5 9 5v11l-9 5-9-5z" fill="#fff"/><path d="M7 12l9 5 9-5m-9 5v11" stroke="#8fb4d8" stroke-width="2" fill="none"/>'),
  fly: svg('<path d="M16 2c8 0 11 6 10 11-1 4-6 8-7 10h-6c-1-2-6-6-7-10C5 8 8 2 16 2z" fill="#ffb84a"/><path d="M16 2c-4 4-4 14-1 21h2c3-7 3-17-1-21z" fill="#ff7a4a"/><rect x="12" y="25" width="8" height="5" rx="1.5" fill="#7a4a2a"/>'),
  soap: svg('<circle cx="12" cy="19" r="9" fill="#bfeaff"/><circle cx="23" cy="12" r="6" fill="#e2f7ff"/><circle cx="22" cy="25" r="4" fill="#a4dcff"/><path d="M7 17a6 6 0 0 1 4-4" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>'),
  grab: svg('<path d="M16 2v7" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M14 9C5 11 4 19 9 26l3-3c-3-5-2-8 4-9 6 1 7 4 4 9l3 3c5-7 4-15-5-17z" fill="#fff"/>'),
  pause: svg('<path d="M9 6h5v20H9zM18 6h5v20h-5z" fill="#fff"/>'),
  na: svg('<circle cx="16" cy="16" r="13" fill="#ff9a3a"/><text x="16" y="22" text-anchor="middle" font-family="Arial" font-weight="800" font-size="15" fill="#3a1c08">Na</text>'),
  he: svg('<circle cx="16" cy="16" r="13" fill="#b48cff"/><text x="16" y="22" text-anchor="middle" font-family="Arial" font-weight="800" font-size="15" fill="#241040">He</text>'),
  filter: svg('<rect x="4" y="5" width="24" height="22" rx="5" fill="#4ad0a0"/><path d="M9 10v12M14 10v12M19 10v12M24 10v12" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>'),
  boost: svg('<path d="M18 2L6 18h8l-3 12L26 13h-9z" fill="#ffc83a" stroke="#ff7a2a" stroke-width="2" stroke-linejoin="round"/>'),
  fix: svg('<rect x="3" y="12" width="17" height="16" rx="4" fill="#4ad0a0"/><path d="M8 16v8M12 16v8M16 16v8" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M22 14c0-7 6-4 6-10M25 19c0-4 4-4 4-8" stroke="#c8d4e4" stroke-width="2.6" fill="none" stroke-linecap="round"/>'),
  seed: svg('<path d="M16 28V14" stroke="#7a4a2a" stroke-width="3"/><path d="M16 16C6 16 5 8 5 5c8 0 11 4 11 11zM16 13c0-7 4-10 11-10 0 6-3 10-11 10z" fill="#6cd050"/>'),
  fridge: svg('<rect x="8" y="2" width="16" height="28" rx="3" fill="#c8dcf4"/><path d="M8 13h16M12 7v3M12 17v5" stroke="#5a7090" stroke-width="2.4"/>'),
  wrench: svg('<path d="M27 8a7 7 0 0 1-9 8L9 27a3 3 0 0 1-4-4l10-10a7 7 0 0 1 8-9l-4 5 1 3 3 1z" fill="#3fe0d0"/>'),
  heart: '<svg viewBox="0 0 32 32"><path d="M16 28C5 20 3 14 4 10c1-5 8-7 12-1 4-6 11-4 12 1 1 4-1 10-12 18z"/></svg>',
};
const PIC = {};
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c), x = c.getContext('2d'); t.colorSpace = T.SRGBColorSpace; draw(x, () => { t.needsUpdate = true; }); return t; }
function picTex(k) { return PIC[k] || (PIC[k] = canvasTex(256, 256, (x, up) => { x.fillStyle = '#17324a'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#ffd050'; x.lineWidth = 14; x.strokeRect(7, 7, 242, 242); const i = new Image(); i.onload = () => { x.drawImage(i, 34, 34, 188, 188); up(); }; i.src = 'data:image/svg+xml,' + encodeURIComponent(ICON[k].replace('<svg ', '<svg width="188" height="188" ')); })); }
const ICO = {}; function icoTex(k) { return ICO[k] || (ICO[k] = canvasTex(128, 128, (x, up) => { const i = new Image(); i.onload = () => { x.drawImage(i, 4, 4, 120, 120); up(); }; i.src = 'data:image/svg+xml,' + encodeURIComponent(ICON[k].replace('<svg ', '<svg width="120" height="120" ')); })); }
const TXT = {};
function signTex(t, bg, fg = '#fff') { const k = t + bg; return TXT[k] || (TXT[k] = canvasTex(512, 160, x => { x.fillStyle = bg; x.beginPath(); x.roundRect(6, 6, 500, 148, 40); x.fill(); x.lineWidth = 8; x.strokeStyle = '#fff'; x.stroke(); x.fillStyle = fg; x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle'; let z = 92; do x.font = `800 ${z}px Baloo, Tahoma`; while (x.measureText(t).width > 452 && (z -= 4) > 30); x.fillText(t, 256, 86); })); }
function sign(t, bg, w = 3) { const s = new T.Sprite(new T.SpriteMaterial({ map: signTex(t, bg), transparent: true, depthWrite: false, depthTest: false })); s.renderOrder = 5; s.scale.set(w, w * 160 / 512, 1); return s; }
function numTex(p) { const k = 'n' + p; return TXT[k] || (TXT[k] = canvasTex(128, 128, x => { x.fillStyle = '#' + new T.Color(phCol(p)).getHexString(); x.beginPath(); p < 7 ? x.arc(64, 64, 56, 0, 7) : x.roundRect(8, 8, 112, 112, p === 7 ? 56 : 26); x.fill(); x.lineWidth = 8; x.strokeStyle = '#fff'; x.stroke(); x.fillStyle = p === 7 ? '#17324a' : '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 76px Baloo, Tahoma'; x.fillText(ar(p), 64, 70); })); }
