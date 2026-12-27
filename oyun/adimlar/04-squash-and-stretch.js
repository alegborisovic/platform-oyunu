// Kutu, hacmini koruyarak ezilip uzayan canlı bir karaktere dönüşür. Ezilme bir yaydan çıkar: elle çizilmiş kare yok.
import * as THREE from 'three';
import { Yapi } from '../yapi.js';
import { DT } from '../oyun.js';
export const YAY = { sert: 460, sonum: 17, inis: .62, kalkis: 7.5, uzama: .016 };   // sert büyürse hızlı titrer, sönüm büyürse çabuk durur
const N = 8, ARA = .15;                                   // atkı: 8 nokta, aralarında 15 cm

export function kur(S) {
  Object.assign(S.h, { q: 0, qv: 0, adimYol: 0, egim: 0, donus: 1, atki: Array.from({ length: N * 4 }, (_, i) => [S.h.x, S.h.y + .8][i % 2]) });
  // ---- benzetim: yay, adım sayacı, atkı. Hepsi h içinde, sabit adımla
  S.sim.push(h => {
    if (h.inis === h.t) h.qv -= Math.min(16, h.inisHiz) * YAY.inis;                                     // yere çarpınca basılır
    if (h.kalkis === h.t) h.qv += YAY.kalkis;                                                           // kalkarken uzar
    const hedef = h.yerde ? 0 : Math.min(.26, Math.abs(h.vy) * YAY.uzama);
    h.qv += (-YAY.sert * (h.q - hedef) - YAY.sonum * h.qv) * DT; h.q = Math.max(-.42, Math.min(.45, h.q + h.qv * DT));
    if (h.yerde) h.adimYol += Math.abs(h.vx) * DT;
    h.egim += (h.vx * .028 - h.egim) * (1 - Math.exp(-DT * 12)); h.donus += (h.yon - h.donus) * (1 - Math.exp(-DT * 14));
    const a = h.atki, bx = h.x - h.donus * .30, by = h.y + .86 + h.q * .5;                              // bandın düğümü: başın arkası
    if (Math.hypot(a[0] - bx, a[1] - by) > 3) for (let i = 0; i < N; i++) { a[i * 4] = a[i * 4 + 2] = bx; a[i * 4 + 1] = a[i * 4 + 3] = by; }
    for (let i = 1; i < N; i++) { const k = i * 4, vx = (a[k] - a[k + 2]) * .975, vy = (a[k + 1] - a[k + 3]) * .975; a[k + 2] = a[k]; a[k + 3] = a[k + 1];
      a[k] += vx + (-h.donus * 5 - 3 * Math.sin(h.t * 7 + i)) * DT * DT; a[k + 1] += vy + (-9 + 7 * Math.sin(h.t * 9 - i * 1.1)) * DT * DT; }   // Verlet: rüzgâr + yer çekimi
    a[0] = bx; a[1] = by;
    for (let r = 0; r < 6; r++) for (let i = 1; i < N; i++) { const k = i * 4, j = k - 4, dx = a[k] - a[j], dy = a[k + 1] - a[j + 1], d = Math.hypot(dx, dy) || 1e-5, f = (d - ARA) / d;
      if (i === 1) { a[k] -= dx * f; a[k + 1] -= dy * f; } else { a[k] -= dx * f * .5; a[k + 1] -= dy * f * .5; a[j] += dx * f * .5; a[j + 1] += dy * f * .5; } }
  });

  // ---- görüntü
  S.govde.clear();
  const beden = new THREE.Group(), y = new Yapi(), kup = new THREE.Group(); S.govde.add(beden); beden.add(kup);
  const P = []; for (let i = 0; i <= 28; i++) { const f = i / 28 * Math.PI; P.push(Array.from({ length: 41 }, (_, j) => { const a = j / 40 * Math.PI * 2, s = Math.sin(f) ** .86; return [.47 * s * Math.cos(a), .60 + .47 * Math.cos(f), .47 * s * Math.sin(a)]; })); }
  y.mal('kahraman', '#fff').yuzey(P, { kapali: true, ters: true });
  { const g = y.gruplar.kahraman, a = new THREE.Color('#e2512f'), b = new THREE.Color('#ffc21a'), c = new THREE.Color('#ffd23e'), t = new THREE.Color();   // altı mercan, üstü sarı
    for (let i = 0; i < g.p.length; i += 3) { const k = (g.p[i + 1] - .13) / .94; t.copy(a).lerp(b, THREE.MathUtils.smoothstep(k, .02, .42)).lerp(c, THREE.MathUtils.smoothstep(k, .5, 1)); g.c.splice(i, 3, t.r, t.g, t.b); } }
  y.mal('atki', '#d5202c'); { const h2 = []; for (let i = 0; i <= 10; i++) { const f = i / 10 * Math.PI * 2; h2.push(Array.from({ length: 41 }, (_, j) => { const a = j / 40 * Math.PI * 2, r = .395 + .05 * Math.cos(f); return [r * Math.cos(a), .87 + .055 * Math.sin(f), r * Math.sin(a)]; })); } y.yuzey(h2, { kapali: true, ters: true }); }
  S.model(y, kup);
  const goz = []; for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * .165, .62, .405); g.rotation.y = s * .30;
    S.model(new Yapi().mal('goz', '#fffdf6').kure(0, 0, 0, .135, .175, .07, 24, 14), g);
    const b = S.model(new Yapi().mal('goz', '#1c1410').kure(0, 0, .05, .080, .112, .032, 20, 12).mal('isikgoz', '#ffffff').kure(.026, .042, .076, .024, .028, .012, 10, 8)); g.add(b); g.bebek = b; kup.add(g); goz.push(g); }
  S.malzeme('goz').roughness = .18; S.malzeme('kahraman').roughness = .42; S.malzeme('atki').roughness = .8;
  const parca = (f, n = 2) => Array.from({ length: n }, () => { const m = S.model(f(new Yapi())); S.govde.add(m); return m; });
  const bot = parca(q => q.mal('bot', '#6b3a22').kure(.03, .09, 0, .17, .115, .125, 18, 10).mal('bot', '#3a2016').kure(.03, .035, 0, .18, .045, .135, 18, 8).mal('bot', '#8a5233').boru([-.03, .10, 0], [-.03, .22, 0], .085, .095, 14));
  const el = parca(q => q.mal('eldiven', '#fff6e6').kure(0, 0, 0, .10, .10, .09, 16, 10).mal('eldiven', '#e8c9a0').boru([-.04, .03, 0], [-.10, .08, 0], .07, .075, 12));
  const serit = new THREE.BufferGeometry(); serit.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6), 3)); serit.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 6).map((_, i) => [.66, .02, .03][i % 3] * (((i / 6) | 0) % 2 ? 1 : .72)), 3)); serit.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * 6), 3));
  { const ix = []; for (let i = 0; i < N - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } serit.setIndex(ix); }
  const kumas = S.malzeme('atki'); kumas.side = THREE.DoubleSide; const atki = S.ag(serit, kumas); atki.frustumCulled = false; S.govde.add(atki);
  const toz = S.ag(new THREE.IcosahedronGeometry(1, 2), S.malzeme('toz'), 14), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), B = new THREE.Vector3(); toz.castShadow = false;
  { const g = toz.geometry; g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(.82), 3)); } S.scene.add(toz);

  S.goster.push((h, t) => {
    const e = 1 + h.q, k = 1 / Math.sqrt(e), hiz = Math.min(1, Math.abs(h.vx) / S.HIZ), f = h.adimYol * 3.1, hava = h.yerde ? 0 : 1;
    beden.scale.set(k, e, k);                                                                          // hacim korunur: boy uzarsa en daralır
    beden.position.y = h.yerde ? Math.abs(Math.sin(f)) * .07 * hiz + Math.sin(t * 3.2) * .012 : 0; beden.rotation.z = -h.egim * (h.yerde ? 1 : .7);
    kup.rotation.y = h.donus * .66;                                                                   // yüz gittiği yöne, ama kameraya da dönük
    const kirp = (t * .37 + .2) % 1 < .035 ? .1 : 1, saskin = h.vy < -9 ? 1.18 : 1;
    goz.forEach(g => { g.scale.set(saskin, kirp * saskin, 1); g.bebek.position.set(.028, THREE.MathUtils.clamp(h.vy * .004, -.045, .045), 0); });
    for (const i of [0, 1]) { const p = f + i * Math.PI, d = h.donus, u = i ? -.17 : .17;
      const bx = hiz * Math.sin(p) * .30 * (1 - hava) + hava * (i ? .16 : -.14), by = Math.max(0, Math.cos(p)) * .20 * hiz * (1 - hava) + hava * (i ? .12 : -.02 + .05 * h.q);
      bot[i].position.set(bx * d, by, u); bot[i].rotation.set(0, d < 0 ? Math.PI : 0, 0); bot[i].rotateZ((h.yerde ? -Math.sin(p - .6) * .5 * hiz : -.35));
      el[i].position.set((-Math.sin(p) * .34 * hiz * (1 - hava) - hava * .16 - .10) * d, .36 + h.q * .4 + hava * (h.vy < 0 ? .52 : .10) + Math.abs(Math.sin(p)) * .06 * hiz, u * 2.75); el[i].rotation.y = d < 0 ? Math.PI : 0; }
    const q = serit.attributes.position.array, n = serit.attributes.normal.array, a = h.atki; for (let i = 0; i < N; i++) { const w = .085 + .035 * i / N, j = Math.min(N - 1, i + 1), l = Math.max(0, i - 1), dx = a[j * 4] - a[l * 4], dy = a[j * 4 + 1] - a[l * 4 + 1], b = Math.hypot(dx, dy) || 1;
      for (const s of [0, 1]) { const m = i * 6 + s * 3, r = s ? -1 : 1; q[m] = a[i * 4] - h.x - dy / b * w * r; q[m + 1] = a[i * 4 + 1] - h.y + dx / b * w * r; q[m + 2] = -.10 - .02 * i + .05 * Math.sin(t * 8 - i); n[m] = -dy / b * .3; n[m + 1] = dx / b * .3 + .3; n[m + 2] = .9; } }
    serit.attributes.position.needsUpdate = serit.attributes.normal.needsUpdate = true;
    const u = (t - h.inis) / .45, w = t - (h.kalkis ?? -9) < .4 ? h.kalkisX : 0; for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, r = (i * .618034 + .13) % 1, c = u >= 0 && u < 1 && h.inisHiz > 5 ? (1 - u) * (.09 + .08 * r) * Math.min(1, u * 9) : 0;
      toz.setMatrixAt(i, M.compose(V.set((h.inisX ?? h.x) + s * (.2 + (1 - (1 - u) ** 2) * (.25 + 1.3 * r)), (h.inisY ?? h.y) + .06 + u * .5 * ((i * .37) % 1), .7 - 1.3 * ((i * .7549) % 1)), Q, B.setScalar(c))); } toz.instanceMatrix.needsUpdate = true;
  });
  S.sim.push(h => { if (h.inis === h.t) { h.inisX = h.x; h.inisY = h.y; } });
}
