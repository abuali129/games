'use strict';
// The two hanging ends of the hero's scarf move like cloth. The model is the game's own (hero_tail); each end gets a chain of bones that follows a small rope simulation (weight, air, the backpack and the floor). Only looks: nothing in the play changes.
const SC = { n: 7, len: 1.25, wide: 1.45, air: 3.1, grav: 12, on: true };
const scParts = (() => { // the model holds both ends in one mesh: take them apart
  const g = geo('hero_tail').clone().rotateX(-PI / 2), P = g.attributes.position, up = Array.from({ length: P.count }, (_, i) => i), find = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, seen = {};
  for (let i = 0; i < P.count; i++) { const k = [P.getX(i), P.getY(i), P.getZ(i)].map(v => Math.round(v * 2000)).join(); if (k in seen) up[find(i)] = find(seen[k]); else seen[k] = i; } const I = g.index.array; for (let i = 0; i < I.length; i += 3) { up[find(I[i])] = find(I[i + 1]); up[find(I[i + 1])] = find(I[i + 2]); }
  const box = {}; for (let i = 0; i < P.count; i++) { const r = find(i), b = box[r] = box[r] || { r, n: 0, x: 0, lo: 9, hi: -9 }; b.n++; b.x += P.getX(i); b.lo = Math.min(b.lo, P.getY(i)); b.hi = Math.max(b.hi, P.getY(i)); }
  const big = Object.values(box).sort((a, b) => (b.hi - b.lo) - (a.hi - a.lo)).slice(0, 2).sort((a, b) => a.lo - b.lo), long = big[0].r, short = big[1].r; // the gold fringe hangs on the long end
  return [long, short].map((id, e) => { const keep = i => (find(i) === short) === (e === 1), map = {}, pos = [], nor = [], col = [], idx = []; for (let i = 0; i < I.length; i++) { const v = I[i]; if (!keep(v)) continue; if (!(v in map)) { map[v] = pos.length / 3; pos.push(P.getX(v), P.getY(v), P.getZ(v)); nor.push(g.attributes.normal.getX(v), g.attributes.normal.getY(v), g.attributes.normal.getZ(v)); col.push(g.attributes.color.getX(v), g.attributes.color.getY(v), g.attributes.color.getZ(v)); } idx.push(map[v]); }
    let hi = -9, lo = 9, cx = 0; for (let i = 0; i < pos.length; i += 3) { hi = Math.max(hi, pos[i + 1]); lo = Math.min(lo, pos[i + 1]); cx += pos[i] * 3 / pos.length; } const L = (hi - lo) * SC.len, seg = L / SC.n, si = [], sw = [];
    for (let i = 0; i < pos.length; i += 3) { pos[i] = (pos[i] - cx) * SC.wide; pos[i + 1] = (pos[i + 1] - hi) * SC.len; pos[i + 2] *= .6; const u = clamp(-pos[i + 1] / seg - .5, 0, SC.n - 1), a = Math.min(SC.n - 2, u | 0), k = u - a, w = k * k * (3 - 2 * k); si.push(a, a + 1, 0, 0); sw.push(1 - w, w, 0, 0); }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); G.setAttribute('color', new T.Float32BufferAttribute(col, 3)); G.setAttribute('skinIndex', new T.Uint16BufferAttribute(si, 4)); G.setAttribute('skinWeight', new T.Float32BufferAttribute(sw, 4)); G.setIndex(idx); return { G, seg, x: e ? .075 : -.07, y: .425 - e * .02 }; });
})();
const heroFig1 = heroFig; heroFig = function () {
  const f = heroFig1(); f.stiff = f.tail.children[0];
  f.scarf = scParts.map(q => { const m = new T.SkinnedMesh(q.G, MATS), bones = Array.from({ length: SC.n }, (_, i) => { const b = new T.Bone(); b.position.y = -i * q.seg; m.add(b); return b; }); m.updateMatrixWorld(true); m.bind(new T.Skeleton(bones)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; f.g.add(m); return { m, bones, q, p: null, o: null }; }); return f;
};
// how far back the hero's own body reaches at height y (measured on his model): head, bedroll, backpack, tunic, legs
const SCB = [[99, -.36], [.5, -.33], [.43, -.38], [.37, -.415], [.31, -.45], [.2, -.475], [-.08, -.475], [-.16, -.41], [-.3, -.4], [-.42, -.24], [-9, -.2]];
function scBack(y) { if (y > SCB[0][0]) return 9; for (let i = 1; i < SCB.length; i++) if (y >= SCB[i][0]) { const a = SCB[i - 1], b = SCB[i], k = (y - b[0]) / (a[0] - b[0]); return b[1] + (a[1] - b[1]) * k; } return 9; }
const scV = new T.Vector3(), scA = new T.Vector3(), scX = new T.Vector3(), scY = new T.Vector3(), scZ = new T.Vector3(), scM = new T.Matrix4(), scI = new T.Matrix4(), scB = new T.Matrix4(), scG = new T.Matrix4();
let scRest = 0;
function scarfStep(dt) {
  const f = H.f; f.stiff.visible = !SC.on; for (const s of f.scarf) s.m.visible = SC.on; if (!SC.on || dt <= 0) return;
  f.g.updateMatrixWorld(true); scB.copy(f.body.matrixWorld); scI.copy(scB).invert(); scG.copy(f.g.matrixWorld).invert(); scRest += Math.min(dt, .1); const h = 1 / 120, N = Math.min(12, Math.floor(scRest / h + 1e-6)); scRest -= N * h;
  f.scarf.forEach((s, e) => {
    const q = s.q; scA.set(q.x, q.y, -.17).applyMatrix4(scB); const far = s.p && s.p[0].distanceTo(scA) > 1.2;
    if (!s.p || far) { s.p = Array.from({ length: SC.n + 1 }, (_, i) => new T.Vector3(q.x, q.y - i * q.seg * .8, -.2 - i * q.seg * .55).applyMatrix4(scB)); s.o = s.p.map(v => v.clone()); s.a = scA.clone(); }
    const from = s.a.clone(), run = dt > 0 ? Math.min(7, Math.hypot(scA.x - from.x, scA.z - from.z) / dt) : 0; s.v = (s.v || 0) + (run - (s.v || 0)) * Math.min(1, dt * 6); const v = s.v; // the flutter follows how fast HE goes, not the cloth itself
    for (let n = 1; n <= N; n++) { s.ph = (s.ph || 0) + h * (5 + v * 1.6); s.p[0].lerpVectors(from, scA, n / N); s.o[0].copy(s.p[0]);
      for (let i = 1; i <= SC.n; i++) { const p = s.p[i], o = s.o[i], vx = (p.x - o.x) / h, vy = (p.y - o.y) / h, vz = (p.z - o.z) / h, k = i / SC.n; o.copy(p);
        // a light draught, and a flutter that runs down the cloth and grows with speed
        const w = Math.sin(s.ph - i * 1.05 + e * 1.9) * (.22 + v * .5) * k, bx = scB.elements[0], bz = scB.elements[2];
        p.x += vx * h + (SC.air * (.35 * Math.sin(s.ph * .18 + e) + w * bx - vx)) * h * h; p.y += vy * h + (-SC.grav + SC.air * (Math.sin(s.ph * 1.13 - i * .9 + e) * v * .32 * k - vy)) * h * h; p.z += vz * h + (SC.air * (w * bz - vz)) * h * h; }
      for (let r = 0; r < 5; r++) for (let i = 1; i <= SC.n; i++) { const a = s.p[i - 1], b = s.p[i]; scV.subVectors(b, a); const d = scV.length() || 1e-6, c = (d - q.seg) / d; if (i === 1) b.addScaledVector(scV, -c); else { a.addScaledVector(scV, c / 2); b.addScaledVector(scV, -c / 2); }
        scV.copy(b).applyMatrix4(scI); const z = scBack(scV.y); let hit = false; if (z < 9 && Math.abs(scV.x) < .42 && scV.z > z) { scV.z = z; hit = true; } const side = q.x + clamp(scV.x - q.x, -.05 - i * .035, .05 + i * .035); if (side !== scV.x) { scV.x += (side - scV.x) * .3; hit = true; } if (hit) { scV.applyMatrix4(scB); s.o[i].add(scV).sub(b); b.copy(scV); } if (b.y < .05) { s.o[i].y += .05 - b.y; b.y = .05; } } }
    for (let i = 1; i <= SC.n; i++) { const a = s.p[i - 1], b = s.p[i]; scV.subVectors(b, a); const d = scV.length(), m = q.seg * 1.12; if (d > m) { scX.copy(b); b.copy(a).addScaledVector(scV, m / d); if (b.y < .05) b.y = .05; s.o[i].add(b).sub(scX); } } // never longer than cloth can be
    if (N) s.a.copy(scA);
    // bones: along the rope, the flat side facing away from his back; put relative to the hero as he stands now
    scX.setFromMatrixColumn(scB, 0); let px = scX.clone(); for (let i = 0; i < SC.n; i++) { scY.subVectors(s.p[i], s.p[i + 1]).normalize(); scZ.crossVectors(px, scY); if (scZ.lengthSq() < 1e-4) scZ.setFromMatrixColumn(scB, 2); scZ.normalize(); scX.crossVectors(scY, scZ).normalize(); px.copy(scX); scM.makeBasis(scX, scY, scZ).setPosition(s.p[i]).premultiply(scG); scM.decompose(s.bones[i].position, s.bones[i].quaternion, s.bones[i].scale); }
  });
}
const mvPose0 = mvPose; mvPose = function (dt, film) { mvPose0(dt, film); H.f.g.position.set(H.x, H.f.g.position.y, H.z); if (H.f.scarf) scarfStep(dt); };
