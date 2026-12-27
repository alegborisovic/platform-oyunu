// Inverse kinematics: "ayak buraya bassın" dersin, dirseğin ve omzun yerini üçgen hesabı bulur. Meğer bölüm, yürüyen bir taş devin sırtıymış.
import * as THREE from 'three';
import { Yapi, tohum, yumusak } from '../yapi.js';
import { tasYama } from '../doku.js';
import { DT } from '../oyun.js';
import { YURU } from './08-screen-shake.js';
import { TABAN, yukseklik, kaya } from './06-parallax.js';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), d1 = V3(), d2 = V3(), d3 = V3(), mt = new THREE.Matrix4();

// iki kemikli IK: A omuz, T hedef, L1 ve L2 kemik boyları, K dirseğin bakacağı yön. Kosinüs teoremi, döngü yok
export function ikiKemik(A, T, L1, L2, K, E) {
  d1.subVectors(T, A); const d = Math.min(L1 + L2 - .02, Math.max(Math.abs(L1 - L2) + .02, d1.length())); d1.normalize();
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  d2.copy(K).addScaledVector(d1, -K.dot(d1)).normalize();                             // kutbu, kol doğrusuna dik hâle getir
  E.copy(A).addScaledVector(d1, a).addScaledVector(d2, h); T.copy(A).addScaledVector(d1, d); return E;
}
const yonel = (g, A, B, K) => { g.position.copy(A); d1.subVectors(B, A).normalize(); d3.crossVectors(d1, K).normalize(); d2.crossVectors(d1, d3); mt.makeBasis(d2, d1, d3); g.quaternion.setFromRotationMatrix(mt); };   // y ekseni kemik boyunca

export function kur(S) {
  const dev = S.dev = new THREE.Group(), R = tohum(5); S.scene.add(dev);
  const m = S.malzeme('dev'); tasYama(S, m, { boy: 6.5, yosun: .50, guc: 1 }); S.nabiz = { value: 1 };
  S.yama(m, 'damar', sh => { sh.uniforms.uNabiz = S.nabiz; sh.fragmentShader = 'uniform float uNabiz;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    { float maske = smoothstep(.50, .60, texture2D(tTas, vYer.xy * .021 + vYer.z * .013 + .3).g); totalEmissiveRadiance += vec3(.08, 1.0, .82) * pow(gCatlak, 1.5) * maske * (1. - gYosun) * uNabiz * 2.2; }`); });   // taşın içinden geçen ışık damarları
  S.malzeme('isikdev').color.setRGB(.22, 2.3, 1.9);
  const parca = (g, ...a) => { const q = S.ag(kaya(...a), m); g.add(q); return q; }, GR = ['#8d816c', '#a59a80', '#6f6657'];
  let no = 20; const k = (g, x, y, z, a, b, c, o = {}) => parca(g, x, y, z, a, b, c, { tohum: no++, puruz: .15, kose: 4, n: 22, renk: GR, ...o });

  // ---- gövde: bölümün altındaki kayalarla birleşen karın, kalça, göğüs, omuzlar
  k(dev, -17, -15, -7.5, 12, 9.5, 11, { n: 34 }); k(dev, -2, -17.5, -7.5, 14, 8, 9.5, { n: 34 }); k(dev, 14.5, -18.5, -8, 14.5, 7.5, 11, { n: 36 }); k(dev, 29.5, -9.5, -7.5, 6.5, 7.5, 6.5, { n: 26 });
  for (const s of [-1, 1]) { k(dev, 21, s > 0 ? -13 : -9.5, s > 0 ? 5 : -22, 7.4, 7.2, 5.6, { n: 26, kose: 3 }); k(dev, -17, -12.5, -7.5 + s * 13.2, 7.2, 7.4, 5.2, { n: 26, kose: 3 }); }

  // ---- kollar ve bacaklar. sıra: sol arka, sol ön, sağ arka, sağ ön (yürüme sırası)
  const uzuv = [[-17, -13, -20.5, 0], [21, -11, -22, 1], [-17, -13, 5.5, 0], [21, -14.5, 5.5, 1]].map(([x, y, z, on]) => {
    const L1 = on ? 19.5 : 17, L2 = on ? 20.5 : 19, a = new THREE.Group(), b = new THREE.Group(), el = new THREE.Group(), w = on ? 1.12 : 1; dev.add(a, b, el);
    k(a, 0, 4, 0, 4.9 * w, 5.6, 4.6 * w, { kose: 3 }); k(a, 0, 11.5, 0, 4.1 * w, 5, 3.9 * w, { kose: 3 }); k(a, 0, L1 - 1.6, 0, 3.3 * w, 3.1, 3.2 * w, { kose: 2.6 });
    k(b, 0, 3.8, 0, 3.8 * w, 3.9, 3.7 * w, { kose: 3 }); k(b, 0, 10, 0, 4.7 * w, 4.9, 4.5 * w, { kose: 3.4 }); k(b, 0, L2 - 4.4, 0, 4.1 * w, 3.1, 4 * w, { kose: 3 });
    for (const [g, yy, r] of [[a, L1, 2.9 * w], [b, 6.9, 3.6 * w]]) { const q = S.model(new Yapi().mal('isikdev', '#ffffff').kure(0, yy, 0, r, r * .5, r, 24, 12), g); q.castShadow = false; }          // eklemlerden sızan ışık
    const pr = []; if (on) { k(el, 0, .4, 0, 4.3, 1.9, 4.6, { kose: 4 });                                      // avuç + 4 parmak + başparmak
      for (let i = 0; i < 5; i++) { const p = new THREE.Group(), u = new THREE.Group(), ba = i === 4; p.position.set(ba ? -3.6 : -3.3 + i * 2.2, .3, ba ? 1.6 : -4.0); p.rotation.y = ba ? 1.15 : (1.5 - i) * .10; k(p, 0, 0, -1.9, 1.02, 1.05, 2.2, { n: 12, kose: 3 }); u.position.z = -3.7; k(u, 0, 0, -1.5, .92, .95, 1.8, { n: 12, kose: 3 }); p.add(u); el.add(p); pr.push([p, u]); } }
    else { k(el, 1.4, .3, 0, 5.6, 2.3, 4.6, { kose: 3.4 }); for (let i = 0; i < 3; i++) k(el, 6, -.6, -2.8 + i * 2.8, 1.8, 1.4, 1.3, { n: 12 }); }
    return { omuz: V3(x, y, z), on, L1, L2, a, b, el, pr, kutup: on ? V3(-.75, .1, z > -7 ? .7 : -.7).normalize() : V3(1, 0, z > -7 ? .25 : -.25).normalize(), E: V3(), T: V3(), x0: x + (on ? 5 : 1), z0: z + (z > -7 ? 3 : -3) }; });

  // ---- baş: oyuncuya döner. Gözler iki büyük lamba, taç yıkık sütunlar ve bir ağaç
  const bas = S.bas = new THREE.Group(), cene = new THREE.Group(); bas.position.set(35.5, -3.5, -7.5); dev.add(bas);
  k(bas, 3.2, 1.6, 0, 6.6, 5.6, 6.2, { n: 34, kose: 4 }); k(bas, 7.6, 4.6, 0, 3.2, 1.5, 6.0, { kose: 3.6 }); k(bas, 9.0, -.7, 0, 2.7, 2.7, 2.6, { kose: 3 }); for (const s of [-1, 1]) { k(bas, 6.6, -1.9, s * 4.4, 3.2, 2.7, 1.9); k(bas, 1.5, 2.2, s * 6.6, 2.0, 2.8, 1.4); }
  k(cene, 6.4, -4.6, 0, 4.4, 1.7, 4.6, { kose: 3.4 }); for (let i = 0; i < 5; i++) k(cene, 8.6 - Math.abs(i - 2) * .7, -6.6 - (2 - Math.abs(i - 2)) * .8, (i - 2) * 1.7, .8, 1.5 + (2 - Math.abs(i - 2)) * .5, .8, { n: 10 }); bas.add(cene);
  const goz = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(9.35, 1.75, s * 3.0); S.model(new Yapi().mal('gozcukur', '#15110d').kure(-.6, 0, 0, .9, 1.75, 1.75, 22, 14), g); const q = S.model(new Yapi().mal('isikdev', '#ffffff').kure(.15, 0, 0, .35, 1.25, 1.25, 26, 16)), b = S.model(new Yapi().mal('gozcukur', '#0b1a18').kure(.46, 0, 0, .14, .55, .62, 18, 12)); g.add(q); q.add(b); bas.add(g); g.q = q; g.b = b; return g; });
  const tac = new Yapi(); for (const [x, z, h] of [[-1.5, -3.6, 3.2], [2.0, -4.2, 4.4], [5.2, -2.2, 2.0], [5.4, 2.0, 3.4], [2.2, 4.2, 2.6], [-1.5, 3.8, 4.6]]) { tac.mal('tas', '#c9b996').pah(x, 6.6, z, 1.5, .7, 1.5, .1); for (let q = 0; q < h; q += .9) tac.mal('tas', ['#b9a88c', '#a99a82', '#c7b491'][Math.floor(R() * 3)]).boru([x, 6.9 + q, z], [x, 7.75 + q, z], .55, .53, 14); if (h > 3) tac.mal('tas', '#cdbd9c').pah(x, 7.4 + h, z, 1.5, .5, 1.5, .08); } S.model(tac, bas);
  { const src = S.yakin.children.filter(q => q.isInstancedMesh); for (const s of src) { const t = S.ag(s.geometry, s.material, 5), M = new THREE.Matrix4(); [[1.4, 6.3, .2, 7.5], [-3.6, 5.2, 1.4, 4.2], [-3.2, 5.0, -2.4, 3.6], [6.9, 5.7, .4, 1.8], [4, 6.1, -.4, 2.6]].forEach(([x, y, z, b], i) => t.setMatrixAt(i, M.makeRotationY(i * 2.1).scale(V3(b, b, b)).setPosition(x, y, z))); bas.add(t); }
    const L = [[21, -6.6, 6.6, 3.6], [18.5, -7, 7.6, 2.8], [24, -7.3, 7, 3.0], [20, -3.0, -23, 5], [-17, -5.6, 6.6, 4.4], [-20, -6, 8, 3.2], [-14, -5.8, 7.6, 3], [-17, -5.6, -21, 4.8]]; for (const s of src) { const t = S.ag(s.geometry, s.material, L.length), M = new THREE.Matrix4(); L.forEach(([x, y, z, b], i) => t.setMatrixAt(i, M.makeRotationY(i * 1.3).scale(V3(b, b, b)).setPosition(x, y, z))); dev.add(t); } }          // omuzlarda ve başta ağaçlar

  // ---- yürüyüş: ayak yere bastığı sürece dünyada SABİT durur, gövde üstünden geçer
  S.yol = t => S.devZaman(t) * YURU.hiz; const yari = YURU.hiz * YURU.T * YURU.basma / 2;
  S.ayak = (i, t, T) => { const u = uzuv[i], d = S.devZaman(t), f = d / YURU.T - YURU.faz[i], n = Math.floor(f), p = f - n, yol = S.yol(t), s = Math.max(0, (p - YURU.basma) / (1 - YURU.basma)), e = s * s * s * (s * (s * 6 - 15) + 10);
    const x = p < YURU.basma ? u.x0 + yari - YURU.hiz * YURU.T * p : u.x0 - yari + 2 * yari * e, yer = q => Math.max(TABAN - 3, yukseklik(q, u.z0)), b = (n + YURU.faz[i]) * YURU.T * YURU.hiz + u.x0 + yari;      // b: bu adımın dünyadaki yeri
    return T.set(x, THREE.MathUtils.lerp(yer(b), yer(b + YURU.T * YURU.hiz), e) + Math.sin(Math.PI * e) * 7 + (u.on ? 2.0 : 2.3) - S.salla(t), u.z0); };
  S.salla = t => { const a = S.sonAdim(t); return -.42 * a.guc * Math.exp(-a.u * 3) * Math.cos(a.u * 7) + .35 * Math.sin(S.devZaman(t) / YURU.T * Math.PI * 4); };       // her adımda gövde çöker, geri gelir

  // ---- uçurumdan düşeni eli yakalar ve yukarı atar
  const eski = S.fizik.tasi; S.EL_Y = -8.2;
  S.fizik.tasi = h => { eski(h);
    if (!h.el && h.x > 11.4 && h.x < 16.6 && h.y < -1.2 && h.vy < 0) h.el = h.t;
    if (h.el) { const u = h.t - h.el, y = S.elUst(u); if (h.y <= y && h.vy <= 0 && u < 1.2) { h.y = y; if (h.vy < -3) { h.inis = h.t; h.inisHiz = -h.vy; } h.vy = 0; h.yerde = true; h.x += (14 - h.x) * DT * 6; if (u > .92) { h.vy = 28.5; h.yerde = false; h.kalkis = h.t; h.atis = h.t; } } if (u > 1.9) h.el = 0; } };
  S.fizik.cekim = (f => (h, g) => f(h, h.t - (h.atis ?? -9) < .8 ? { zipla: true } : g))(S.fizik.cekim);                         // atıldıktan sonra tuşa basmasa da tam yükselir
  S.fizik.yuru = (f => (h, g) => { f(h, g); if (h.el && h.t - h.el < .95) h.vx = 0; })(S.fizik.yuru);
  S.elUst = u => S.EL_Y - 6 * (1 - yumusak(0, .42, u)) - .9 * yumusak(.60, .86, u) + 4.2 * yumusak(.86, 1.0, u) - 9 * yumusak(1.1, 1.9, u);                                // gelir, yaylanır, fırlatır, iner

  // ---- geniş açı: C tuşu (ya da hedefe varınca) kamerayı geri çeker, dev görünür
  const kam = S.kamera, P = V3(), H = V3(); let gen = 0, bas9 = false; addEventListener('keydown', e => { if (e.code === 'KeyC') bas9 = !bas9; });
  S.kamera = (h, dt) => { S.kamMin = h.el ? -8 : -3; kam(h, dt); gen += ((bas9 || S.bitti ? 1 : 0) - gen) * (1 - Math.exp(-dt * 1.6)); if (gen < .002) { S.golgeR = 17; S.golgeElle = false; S.gokU.uUzak.value = 300; S.gokU.uTabaka.value = 1; return; }
    const w = gen * gen * (3 - 2 * gen), c = S.camera; c.getWorldDirection(H).multiplyScalar(12).add(c.position); c.position.lerp(P.set(98, -12, 56), w); H.lerp(P.set(12, -17, -6), w); c.lookAt(H); S.golgeElle = true; S.golgeOdak.set(h.cx, h.cy, -2).lerp(P.set(6, -16, -4), w); S.golgeR = 17 + 45 * w; S.gokU.uUzak.value = 300 + 450 * w; S.gokU.uTabaka.value = 1 - .5 * w; };

  // ---- her kare: hedefleri koy, kemikleri IK ile bük
  const avuc = V3(), bak = V3();
  S.goster.push((h, t) => { const sal = S.salla(t); S.manzara.position.y -= sal; S.daglar.position.y -= sal; S.nabiz.value = .75 + .5 * Math.sin(t * 2.1) + 1.2 * S.travma(h, t);
    const w = Math.max(h.el ? yumusak(0, .34, t - h.el) * (1 - yumusak(1.3, 1.9, t - h.el)) : 0, S.elElle?.w ?? 0);
    uzuv.forEach((u, i) => { S.ayak(i, t, u.T); const ac = i === 3 ? w : 0; if (ac) { avuc.set(S.elElle?.x ?? 14, (h.el ? S.elUst(t - h.el) : S.elElle?.y ?? S.EL_Y) - 2.1, S.elElle?.z ?? 1.6); u.T.lerp(avuc, ac); }
      d3.copy(u.kutup); if (ac) d3.lerp(V3(.35, -1, .25), ac).normalize(); const K = d3.clone(); ikiKemik(u.omuz, u.T, u.L1, u.L2, K, u.E); yonel(u.a, u.omuz, u.E, K); yonel(u.b, u.E, u.T, K);
      u.el.position.copy(u.T); u.el.rotation.set(0, u.on ? -Math.PI / 2 * (1 - ac) : 0, 0); u.pr.forEach(([p, q], n) => { const y = n === 4 ? .5 : 1; p.rotation.x = THREE.MathUtils.lerp(-.55 * y, .42, ac); q.rotation.x = THREE.MathUtils.lerp(-.9 * y, .62, ac); }); });       // yürürken yumruk, tutarken açık avuç
    // baş oyuncuya bakar, göz bebekleri biraz daha fazla döner
    bak.set(h.x, h.y + 1, 0).sub(bas.position); if (S.basHedef) bak.copy(S.basHedef).sub(bas.position); const y = THREE.MathUtils.clamp(-Math.atan2(bak.z, bak.x), -1.75, 1.75) * (S.basGuc ?? yumusak(-6, 20, h.x)), e = Math.atan2(bak.y, Math.hypot(bak.x, bak.z));
    bas.rotation.set(0, y, 0); bas.rotateZ(THREE.MathUtils.clamp(e, -.5, .5) * .7 + .03 * Math.sin(t * .9)); bas.position.y = -3.5 + .5 * Math.sin(S.devZaman(t) / YURU.T * Math.PI * 4 - .8); cene.rotation.z = -.05 - .05 * Math.sin(t * .8);
    const kirp = (t * .21 + .1) % 1 < .03 ? .08 : 1; goz.forEach(g => { g.q.scale.set(1, kirp, 1); g.b.position.z = THREE.MathUtils.clamp(-Math.atan2(bak.z, bak.x) - y, -.4, .4) * -.9; }); });
}
