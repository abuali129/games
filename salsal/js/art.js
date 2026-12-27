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
const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const TINT = {}; const tint = c => TINT[c] || (TINT[c] = new T.MeshLambertMaterial({ vertexColors: true, color: c }));
// ---- pictures: used on buttons, key labels and the numbers -----------------------------------
const svg = p => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">${p}</svg>`, CL = 'fill="#f0814e" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"', ICON = {
  lump: svg(`<path d="M4 26c-2-5 2-9 6-9 0-7 9-10 13-4 5 1 8 8 5 13z" ${CL}/>`),
  ball: svg(`<circle cx="16" cy="16" r="12" ${CL}/><path d="M9 12a8 8 0 0 1 6-4" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`),
  cyl: svg(`<path d="M6 8v16c0 5 20 5 20 0V8" ${CL}/><ellipse cx="16" cy="8" rx="10" ry="4" fill="#ffb088" stroke="#fff" stroke-width="1.6"/>`),
  cone: svg(`<path d="M16 3L5 25c0 5 22 5 22 0z" ${CL}/>`),
  cube: svg(`<path d="M5 11h16v17H5z" ${CL}/><path d="M5 11l6-7h16l-6 7zM21 11l6-7v17l-6 7z" fill="#ffb088" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>`),
  cuboid: svg(`<path d="M2 14h23v11H2z" ${CL}/><path d="M2 14l5-6h23l-5 6zM25 14l5-6v11l-5 6z" fill="#ffb088" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>`),
  pyr: svg(`<path d="M15 3L3 24l16 6z" ${CL}/><path d="M15 3l4 27 10-9z" fill="#ffb088" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>`),
  face: svg('<path d="M5 11h16v17H5z" fill="#ffd040"/><path d="M5 11l6-7h16l-6 7zM21 11l6-7v17l-6 7zM5 11h16v17H5z" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/>'),
  edge: svg('<path d="M5 11l6-7h16l-6 7zM21 11l6-7v17l-6 7zM5 11h16v17H5z" fill="none" stroke="#ffffff90" stroke-width="1.6"/><path d="M21 11v17" stroke="#4fe0ff" stroke-width="5" stroke-linecap="round"/>'),
  vert: svg('<path d="M5 11l6-7h16l-6 7zM21 11l6-7v17l-6 7zM5 11h16v17H5z" fill="none" stroke="#ffffff90" stroke-width="1.6"/><circle cx="21" cy="11" r="5" fill="#ff7ab0" stroke="#fff" stroke-width="1.4"/>'),
  jump: svg('<path d="M16 3l10 11h-6v9h-8v-9H6z" fill="#fff"/><path d="M7 28h18" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>'),
  spikes: svg('<circle cx="16" cy="16" r="5" fill="#fff"/><path d="M16 1l3 8h-6zM16 31l3-8h-6zM1 16l8-3v6zM31 16l-8-3v6zM5 5l8 4-4 4zM27 5l-8 4 4 4zM5 27l8-4-4-4zM27 27l-8-4 4-4z" fill="#ff7ab0"/>'),
  a_lump: svg('<path d="M4 13h12V7l12 9-12 9v-6H4z" fill="#ffd040"/>'),
  a_ball: svg('<circle cx="21" cy="16" r="9" fill="#f0814e" stroke="#fff" stroke-width="1.6"/><path d="M2 9h8M1 16h8M2 23h8" stroke="#ffd040" stroke-width="3" stroke-linecap="round"/>'),
  a_cyl: svg('<path d="M4 9h7v18H4z" fill="#f0814e" stroke="#fff" stroke-width="1.5"/><rect x="16" y="19" width="14" height="8" rx="3" fill="#ffb088" stroke="#fff" stroke-width="1.5"/><path d="M13 7c5-4 10-1 11 6m-4-2l4 3 3-4" stroke="#ffd040" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  a_cone: svg('<path d="M7 9h18l-9 19z" fill="#f0814e" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><path d="M5 5c6-4 16-4 22 0m-5-4l5 4-6 2" stroke="#ffd040" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  a_cube: svg('<path d="M8 12h16v13H8z" fill="#f0814e" stroke="#fff" stroke-width="1.6"/><path d="M12 2v7M20 2v7M2 29l5-3M30 29l-5-3M9 30h14" stroke="#ffd040" stroke-width="3" stroke-linecap="round"/>'),
  a_cuboid: svg('<path d="M3 5h7v22H3z" fill="#f0814e" stroke="#fff" stroke-width="1.5"/><path d="M12 20h18v7H12z" fill="#ffb088" stroke="#fff" stroke-width="1.5"/><path d="M13 5c7-1 12 4 12 11m-4-3l4 4 4-4" stroke="#ffd040" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  a_pyr: svg('<path d="M16 7L5 25h22z" fill="#f0814e" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><path d="M2 29h28M16 1v3" stroke="#ffd040" stroke-width="3" stroke-linecap="round"/>'),
  pause: svg('<path d="M9 6h5v20H9zM18 6h5v20h-5z" fill="#fff"/>'),
  heart: '<svg viewBox="0 0 32 32"><path d="M16 28C5 20 3 14 4 10c1-5 8-7 12-1 4-6 11-4 12 1 1 4-1 10-12 18z"/></svg>',
};
const TXT = {};
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c), x = c.getContext('2d'); t.colorSpace = T.SRGBColorSpace; draw(x, () => { t.needsUpdate = true; }); return t; }
function signTex(t, bg, fg = '#fff') { const k = t + bg; return TXT[k] || (TXT[k] = canvasTex(512, 160, x => { x.fillStyle = bg; x.beginPath(); x.roundRect(6, 6, 500, 148, 40); x.fill(); x.lineWidth = 8; x.strokeStyle = '#fff'; x.stroke(); x.fillStyle = fg; x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle'; let z = 92; do x.font = `800 ${z}px Baloo, Tahoma`; while (x.measureText(t).width > 452 && (z -= 4) > 30); x.fillText(t, 256, 86); })); }
function sign(t, bg, w = 3) { const s = new T.Sprite(new T.SpriteMaterial({ map: signTex(t, bg), transparent: true, depthWrite: false, depthTest: false })); s.renderOrder = 5; s.scale.set(w, w * 160 / 512, 1); return s; }
