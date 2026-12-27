// Autotile: her blok komşularına bakar ve kendi parçasını seçer. Üstü açık olan çimenli kapak, içteki taş duvar, alttaki sarkık kaya olur.
import * as THREE from 'three';
import { Yapi, tohum, yumusak } from '../yapi.js';
import { HARITA, X0, YUST, dolu } from '../oyun.js';
import { tasYama } from '../doku.js';
const TAS = ['#b9a88c', '#a99a82', '#c7b491', '#9d917e', '#b39c7a'];

// bir hücrenin duvar örgüsü: hepsi 1 x 1 metreye oturan taş dizilişleri. [x, y, en, boy]
const ORGU = [[[0, 0, 1, 1]], [[0, 0, 1, .5], [0, .5, .55, .5], [.55, .5, .45, .5]], [[0, 0, .4, .5], [.4, 0, .6, .5], [0, .5, 1, .5]], [[0, 0, .5, 1], [.5, 0, .5, .45], [.5, .45, .5, .55]], [[0, 0, .62, .62], [.62, 0, .38, .62], [0, .62, .38, .38], [.38, .62, .62, .38]]];

export function kur(S) {
  const R = tohum(7), y = new Yapi(), sec = a => a[Math.floor(R() * a.length)], us = [];
  HARITA.forEach((s, j) => [...s].forEach((c, i) => { if (c !== '#') return;
    const x = i + X0, Y = YUST - j, ust = !dolu(x, Y + 1), alt = !dolu(x, Y - 1), sol = !dolu(x - 1, Y), sag = !dolu(x + 1, Y); y.merkez = [x + .5, Y + .5, 0];
    const koyu = Math.min(1, .62 + .5 * yumusak(-6, 1, Y));                                              // aşağı indikçe koyulaşır
    const renk = () => '#' + new THREE.Color(sec(TAS)).multiplyScalar(koyu * (.9 + R() * .2)).getHexString();
    y.mal('tas', renk()).kutu(x + .5, Y + .5, -.62, 1, 1, 3.7);                                          // arkadaki dolgu
    for (const [a, b, w, h] of ust ? ORGU[1 + Math.floor(R() * 2)].map(q => [q[0], q[1] * .74, q[2], q[3] * .74]) : sec(ORGU)) { const o = .10 + R() * .13; y.mal('tas', renk()).pah(x + a + w / 2, Y + b + h / 2, 1.23 + o / 2, w - .035, h - .035, .34 + o, .045); }
    if (ust) { for (let k = 0; k < 4; k++) { const o = R() * .035; y.mal('kapak', renk()).pah(x + .5, Y + .855 + o / 2, 1.36 - k * 1.03 - .5, 1 - .03, .29 + o, 1.0, .05); }     // yürünen döşeme
      us.push([x, Y + 1]); }
    if (sol || sag) for (let k = 0; k < 3; k++) y.mal('tas', renk()).pah(x + (sol ? .05 : .95), Y + .5 + (R() - .5) * .1, .7 - k * 1.2, .3 + R() * .12, .8 + R() * .18, 1.1, .06);     // uçurum kenarı: köşe taşları
    if (alt) for (let k = 0; k < 5; k++) { const h = .5 + R() * 1.7, e = .22 + R() * .3; y.mal('tas', renk()).boru([x + R(), Y + .2, 1.1 - R() * 3], [x + R(), Y - h, .6 - R() * 2], e, .04, 6); }                // sarkık kaya
  }));

  // ---- süsler: yalnız üstü açık hücrelere, yürüme hattının (z = 0) önüne ve arkasına
  const cim = (x, Y, z, n, b) => { for (let i = 0; i < n; i++) { const a = R() * 6.28, r = R() * .2, h = b * (.5 + R() * .7), e = (R() - .5) * .5, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r, w = .022 + R() * .018, k = new THREE.Color().setHSL(.20 + R() * .07, .55, .20 + R() * .14);
    const P = [0, .5, 1].map(t => [[X + e * h * t * t - w * (1 - t), Y + h * t, Z + w * .3], [X + e * h * t * t + w * (1 - t) + .001, Y + h * t, Z - w * .3]]); y.mal('yaprak', '#' + k.getHexString()).yuzey(P); } };
  const sarmasik = (x, Y, z, L) => { let p = [x, Y, z]; for (let i = 0; i < L * 5; i++) { const q = [p[0] + (R() - .5) * .10, p[1] - .2, p[2] + (R() - .5) * .04]; y.mal('yaprak', '#43511f').boru(p, q, .018, .016, 5);
    for (const s of [-1, 1]) { const w = .10 + R() * .07; y.mal('yaprak', '#' + new THREE.Color().setHSL(.22 + R() * .06, .5, .18 + R() * .13).getHexString()).yuzey([[[q[0], q[1], q[2] + .02], [q[0] + s * w * .5, q[1] + .05, q[2] + .05]], [[q[0] + s * w * .3, q[1] - .09, q[2] + .06], [q[0] + s * w, q[1] - .07, q[2] + .05]]]); } p = q; } };
  const sutun = (x, Y, z, h) => { y.mal('tas', '#c4b598').pah(x, Y + .14, z, .95, .28, .95, .05); for (let q = .28; q < h; q += .62) { const e = Math.min(.6, h - q), c = '#' + new THREE.Color(sec(TAS)).multiplyScalar(1.05).getHexString(); y.mal('tas', c).boru([x, Y + q, z], [x, Y + q + e, z], .34 - q * .012, .335 - q * .012, 14).boru([x, Y + q + e, z], [x, Y + q + e + .025, z], .30, .30, 14); } y.mal('tas', '#cdbd9c').pah(x + .03, Y + h + .12, z, .9, .24, .9, .06); };
  for (const [x, Y] of us) { y.merkez = [x + .5, Y - .5, 0];
    for (let k = 0; k < 3; k++) cim(x + R(), Y - .02, 1.05 + R() * .35, 5 + R() * 6, .22 + R() * .2); for (let k = 0; k < 4; k++) cim(x + R(), Y - .02, -1.1 - R() * 1.2, 6 + R() * 7, .3 + R() * .35);
    if (R() < .30) cim(x + R(), Y - .02, .35 - R() * .7, 4, .13);
    if (R() < .45) sarmasik(x + R(), Y - .1, 1.62, .5 + R() * 1.9);
    if (R() < .16) y.mal('tas', sec(TAS)).kure(x + R(), Y + .06, -1.4, .3 + R() * .25, .22, .28, 9, 6); }
  for (const [x, h] of [[-21.3, 3.4], [-18.4, 1.3], [-10.4, 2.6], [-5.3, 3.9], [-2.6, 4.1], [2.2, 1.6], [5.4, 4.0], [8.6, 2.2], [11.1, 3.8], [16.9, 3.7], [20.2, 1.4], [24.6, 3.6], [26.4, 3.8]]) { let Y = 5; while (Y > -5 && !dolu(Math.floor(x), Y - 1)) Y--; y.merkez = [Math.floor(x) + .5, Y - .5, 0]; sutun(x, Y, -1.85, h); }
  for (const [x, z, L, Y] of [[12.02, .9, 3.2, -.2], [12.05, .1, 2.2, -.2], [15.96, .7, 2.9, -.2], [15.94, -.4, 3.6, -.2], [-11.9, .6, 2.6, .8], [-15.0, .3, 2.4, -.2]]) { y.merkez = [Math.floor(x) + .5, 0, 0]; sarmasik(x, Y, z, L); }

  const yeni = S.model(y); S.blok.add(yeni); S.tapinak = yeni;
  tasYama(S, S.malzeme('tas'), { yosun: .42 }); tasYama(S, S.malzeme('kapak'), { yosun: .95 });
  const yap = S.malzeme('yaprak'); yap.side = THREE.DoubleSide; yap.roughness = .8;
  S.yama(yap, 'ruzgar', sh => { sh.uniforms.uT = S.zaman; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    { float k = clamp(abs(position.y - merkez.y - .5), 0., 1.); transformed.x += sin(uT * 2.1 + position.x * 1.7 + position.z) * .07 * k; }`); });

  // ---- altınlar: kenarı dişli, ortası yıldızlı para
  const p = new Yapi(), ay = r => { const h = []; for (const [rr, z] of [[0, r], [.17, r], [.19, r + .025], [.25, r + .025], [.27, r], [.27, -r], [.25, -r - .025], [.19, -r - .025], [.17, -r], [0, -r]]) h.push(Array.from({ length: 37 }, (_, j) => [rr * Math.cos(j / 36 * Math.PI * 2), rr * Math.sin(j / 36 * Math.PI * 2), z])); return h; };
  p.mal('altin', '#ffc530').yuzey(ay(.03), { kapali: true, ters: false }); for (const s of [1, -1]) for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + 1.571; p.mal('altin', '#ffe07a').boru([0, 0, s * .03], [Math.cos(a) * .15, Math.sin(a) * .15, s * .035], .045, .008, 5); }
  S.altinMesh.forEach(m => { m.clear(); S.model(p, m); m.scale.setScalar(1.15); }); Object.assign(S.malzeme('altin'), { metalness: .55, roughness: .28 });

  // ---- dönüşüm dalgası: soldan sağa her blok kendi merkezinde takla atar, yarısında gri küp gider tapınak taşı gelir
  S.dalga = { value: 1e4 }; const ek = (m, yon) => S.yama(m, 'takla' + yon, sh => { sh.uniforms.uDalga = S.dalga;
    sh.vertexShader = 'attribute vec3 merkez; uniform float uDalga;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float tk = clamp((uDalga - merkez.x - fract(sin(dot(merkez.xy, vec2(12.9, 78.2))) * 43758.5) * 1.2) / 2.6, 0., 1.);`)
      .replace('#include <project_vertex>', `{ float a = ${yon > 0 ? '(tk - 1.)' : 'tk'} * 3.14159, s = ${yon > 0 ? 'step(.5, tk)' : 'step(tk, .4999)'} * (1. - .75 * sin(tk * 3.14159)); vec3 q = (transformed - merkez) * s; q.yz = mat2(cos(a), sin(a), -sin(a), cos(a)) * q.yz; transformed = q + merkez + vec3(0., sin(tk * 3.14159) * .5, 0.); }
      #include <project_vertex>`); });
  ek(S.malzeme('blok'), -1); for (const ad of ['tas', 'kapak', 'yaprak']) ek(S.malzeme(ad), 1);
  S.goster.push(h => { S.dalga.value = S.dalgaElle ?? -27 + h.t * 38; });                               // oyunda açılışta bir kez, soldan sağa
}
