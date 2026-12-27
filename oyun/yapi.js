// Kodla modelleme aleti. Ölçüler metre, uv de metre: doku ölçüsü her yüzeyde aynı çıkar.
import * as THREE from 'three';
export const tohum = a => () => {                       // Math.random yerine: her açılışta aynı dünya
  a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
export const yumusak = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
export const egri = nok => x => {                        // [[x, y], ...] noktalarından yumuşak geçen eğri
  if (x <= nok[0][0]) return nok[0][1];
  for (let i = 1; i < nok.length; i++) if (x <= nok[i][0])
    return nok[i - 1][1] + (nok[i][1] - nok[i - 1][1]) * yumusak(nok[i - 1][0], nok[i][0], x);
  return nok[nok.length - 1][1];
};
export class Yapi {
  constructor() { this.gruplar = {}; this.matris = null; this.merkez = [0, 0, 0]; this.mal('duz', '#888'); }
  mal(ad, renk = '#ffffff') {                            // bundan sonraki parçalar bu malzemeye yazılır
    this.g = this.gruplar[ad] ??= { p: [], n: [], c: [], u: [], m: [], i: [] };
    this.renk = new THREE.Color(renk).toArray(); return this;
  }
  kose(p, n, u = 0, v = 0) {
    if (this.matris) {
      p = new THREE.Vector3(...p).applyMatrix4(this.matris).toArray();
      n = new THREE.Vector3(...n).transformDirection(this.matris).toArray();
    }
    const g = this.g; g.p.push(...p); g.n.push(...n); g.c.push(...this.renk); g.u.push(u, v); g.m.push(...this.merkez);
    return g.p.length / 3 - 1;
  }
  dort(a, e1, e2, uv = null) {     // dörtgen: köşe + iki kenar. Normal = e1 x e2
    const n = new THREE.Vector3(...e1).cross(new THREE.Vector3(...e2)).normalize().toArray();
    const [u0, v0] = uv ?? [0, 0], u1 = uv?.[2] ?? u0 + Math.hypot(...e1), v1 = uv?.[3] ?? v0 + Math.hypot(...e2);
    const q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([s, t]) => {
      const p = [0, 1, 2].map(k => a[k] + e1[k] * s + e2[k] * t);
      return this.kose(p, n, u0 + (u1 - u0) * s, v0 + (v1 - v0) * t);
    });
    this.g.i.push(q[0], q[1], q[2], q[0], q[2], q[3]); return this;
  }
  kutu(x, y, z, en, boy, der) {                      // merkez ve tam ölçü
    const a = en / 2, b = boy / 2, c = der / 2;
    this.dort([x - a, y - b, z + c], [en, 0, 0], [0, boy, 0]).dort([x + a, y - b, z - c], [-en, 0, 0], [0, boy, 0]);
    this.dort([x + a, y - b, z + c], [0, 0, -der], [0, boy, 0]).dort([x - a, y - b, z - c], [0, 0, der], [0, boy, 0]);
    return this.dort([x - a, y + b, z + c], [en, 0, 0], [0, 0, -der]).dort([x - a, y - b, z - c], [en, 0, 0], [0, 0, der]);
  }
  pah(x, y, z, en, boy, der, k = .05) {                  // kenarları kırık kutu: ışığı kenarından yakalar, düz kutudan çok daha gerçek durur
    const H = [en / 2, boy / 2, der / 2], O = [x, y, z], V = q => q.map((v, i) => v + O[i]);
    const yuz = (L, n) => { const c = [0, 1, 2].map(i => L.reduce((t, p) => t + p[i], 0) / L.length - O[i]);
      const [a, b, d] = [new THREE.Vector3(...L[0]), new THREE.Vector3(...L[1]), new THREE.Vector3(...L[2])], N = b.clone().sub(a).cross(d.clone().sub(a)).normalize();
      if (N.dot(new THREE.Vector3(...c)) < 0) { L.reverse(); N.negate(); }
      const q = L.map(p => this.kose(p, N.toArray(), p[(n + 2) % 3 === 1 ? 0 : (n + 2) % 3], p[1])); for (let i = 2; i < q.length; i++) this.g.i.push(q[0], q[i - 1], q[i]); };
    for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, c = (a + 2) % 3;
      for (const s of [-1, 1]) yuz([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => { const p = []; p[a] = s * H[a]; p[b] = u * (H[b] - k); p[c] = v * (H[c] - k); return V(p); }), a);
      for (const s of [-1, 1]) for (const t of [-1, 1]) yuz([[0, -1], [0, 1], [1, 1], [1, -1]].map(([e, w]) => { const p = []; p[b] = s * (H[b] - (e ? k : 0)); p[c] = t * (H[c] - (e ? 0 : k)); p[a] = w * (H[a] - k); return V(p); }), a); }
    for (const s of [-1, 1]) for (const t of [-1, 1]) for (const u of [-1, 1]) yuz([[0, k, k], [k, 0, k], [k, k, 0]].map(q => V([s * (H[0] - q[0]), t * (H[1] - q[1]), u * (H[2] - q[2])])), 0);
    return this;
  }
  yuzey(P, { kapali = false, ters = false, mal = null } = {}) {  // P[i][j] = [x,y,z] ızgarası, yumuşak normal
    const N = P.length, M = P[0].length, V = q => new THREE.Vector3(...q);
    const normal = (i, j) => {
      const j1 = kapali ? (j + 1) % (M - 1) : Math.min(M - 1, j + 1), j0 = kapali ? (j - 1 + M - 1) % (M - 1) : Math.max(0, j - 1);
      return V(P[Math.min(N - 1, i + 1)][j]).sub(V(P[Math.max(0, i - 1)][j])).cross(V(P[i][j1]).sub(V(P[i][j0])))
        .normalize().multiplyScalar(ters ? -1 : 1).toArray();
    };
    const nn = P.map((r, i) => r.map((_, j) => normal(i, j)));
    for (let i = 0; i < N - 1; i++) for (let j = 0; j < M - 1; j++) {
      if (mal) { const m = mal(i, j); if (!m) continue; this.mal(...m); }
      const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => this.kose(P[a][b], nn[a][b], b / (M - 1), a));
      ters ? this.g.i.push(q[0], q[2], q[1], q[0], q[3], q[2]) : this.g.i.push(q[0], q[1], q[2], q[0], q[2], q[3]);
    }
    return this;
  }
  boru(a, b, r0, r1 = r0, n = 12) {                      // a'dan b'ye silindir ya da koni, uçları kapalı
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), y = B.clone().sub(A).normalize();
    const x = new THREE.Vector3(...(Math.abs(y.y) > .9 ? [1, 0, 0] : [0, 1, 0])).cross(y).normalize(), z = x.clone().cross(y);
    const halka = (P, r) => Array.from({ length: n + 1 }, (_, j) => P.clone()
      .addScaledVector(x, r * Math.cos(j / n * Math.PI * 2)).addScaledVector(z, r * Math.sin(j / n * Math.PI * 2)).toArray());
    this.yuzey([halka(A, r0), halka(B, r1)], { kapali: true });
    for (const [P, r, s] of [[A, r0, -1], [B, r1, 1]]) if (r > .01) {
      const N = y.clone().multiplyScalar(s).toArray(), o = this.kose(P.toArray(), N), h = halka(P, r).map(q => this.kose(q, N));
      for (let j = 0; j < n; j++) this.g.i.push(o, h[s > 0 ? j : j + 1], h[s > 0 ? j + 1 : j]);
    }
    return this;
  }
  kure(x, y, z, rx, ry = rx, rz = rx, n = 16, m = 10) {
    const P = []; for (let i = 0; i <= m; i++) { const f = i / m * Math.PI; P.push(Array.from({ length: n + 1 }, (_, j) => {
      const a = j / n * Math.PI * 2; return [x + rx * Math.sin(f) * Math.cos(a), y + ry * Math.cos(f), z + rz * Math.sin(f) * Math.sin(a)]; })); }
    return this.yuzey(P, { kapali: true, ters: true });
  }
  bitir() {                                              // { malzeme adı: BufferGeometry }
    return Object.fromEntries(Object.entries(this.gruplar).filter(([, g]) => g.i.length).map(([ad, g]) => {
      const b = new THREE.BufferGeometry(), f = (k, n) => new THREE.Float32BufferAttribute(k, n);
      b.setAttribute('position', f(g.p, 3)); b.setAttribute('normal', f(g.n, 3)); b.setAttribute('color', f(g.c, 3));
      b.setAttribute('uv', f(g.u, 2)); b.setAttribute('merkez', f(g.m, 3)); b.setIndex(g.i); return [ad, b];
    }));
  }
}
