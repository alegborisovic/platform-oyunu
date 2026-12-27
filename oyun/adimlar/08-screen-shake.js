// Screen shake: kamera rastgele zıplamaz. Her darbe "travma" ekler, travma kendi söner, sarsıntı travmanın KARESİYLE büyür.
import * as THREE from 'three';
import { Yapi, tohum } from '../yapi.js';
import { HARITA, X0, YUST, dolu } from '../oyun.js';
export const YURU = { T: 4.8, hiz: 5, basma: .70, faz: [0, .25, .5, .75] };          // uzaktan gelen ağır adımlar: 1,2 saniyede bir biri yere basar
export const SARSINTI = { x: .34, y: .46, don: .022, sonme: 3.6 };                    // metre, metre, radyan, 1/sn. 9:16 ekranda bundan fazlası mide bulandırır
const puruz = (t, s) => Math.sin(t * 31.7 + s * 5.1) * .5 + Math.sin(t * 47.3 + s * 9.7) * .3 + Math.sin(t * 19.1 + s * 2.3) * .4;   // sürekli gürültü: Math.random titretir, bu sallar

export function kur(S) {
  S.devZaman ??= t => t;                                                              // film bunu kaydırır, oyunda saat neyse o
  const ara = YURU.T / 4, son = t => { const d = S.devZaman(t), k = Math.floor(d / ara); return { k, u: d - k * ara, guc: [1, .72, .92, .66][((k % 4) + 4) % 4] }; }; S.sonAdim = son;
  S.travma = (h, t) => { const a = son(t), e = q => Math.exp(-q * SARSINTI.sonme); let x = a.guc * .82 * e(a.u) + [1, .72, .92, .66][(((a.k - 1) % 4) + 4) % 4] * .82 * e(a.u + ara);
    const v = t - h.inis; if (v >= 0 && h.inisHiz > 9) x += Math.min(.42, (h.inisHiz - 9) * .035) * e(v * 1.7); return Math.min(1, x * (S.sarsGuc ?? 1)); };
  S.goster.push((h, t) => { const k = S.travma(h, t) ** 2, s = S.sarsinti; s.x = SARSINTI.x * k * puruz(t, 1); s.y = SARSINTI.y * k * puruz(t, 2); s.don = SARSINTI.don * k * puruz(t, 3); });

  S.sim.push(h => { const k = son(h.t).k; if (h.adimNo !== undefined && k !== h.adimNo && h.yerde) h.qv = (h.qv ?? 0) - 4.5 * (S.sarsGuc ?? 1); h.adimNo = k; });       // yer vurunca kahraman da esner

  // ---- sarsıntının kanıtı: zıplayan çakıllar, kenardan ve kemerlerden dökülen taşlar, toz
  const R = tohum(88), us = []; HARITA.forEach((s, j) => [...s].forEach((c, i) => { if (c !== '#') return; const x = i + X0, y = YUST - j; if (!dolu(x, y + 1)) us.push([x, y + 1]); }));
  const tas = new Yapi().mal('tas', '#a8977c').pah(0, 0, 0, 1, .8, .9, .18), geo = Object.values(tas.bitir())[0], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), B = new THREE.Vector3();
  const cakil = S.ag(geo, S.malzeme('cakil'), 170), dusen = S.ag(geo, S.malzeme('cakil'), 150), P = Array.from({ length: 170 }, () => { const [x, y] = us[Math.floor(R() * us.length)]; return [x + R(), y, 1.35 - R() * 3.4, .05 + R() * .09, R() * 6.28, .6 + R()]; });
  const D = Array.from({ length: 150 }, (_, i) => { const kenar = [[12.05, 1], [15.95, -1], [-12, 1], [-15, -1]][i % 4]; return i % 3 ? [kenar[0] + kenar[1] * R() * .3, -R() * 3, 1.4 - R() * 3.2, kenar[1] * (.4 + R()), .07 + R() * .17, R()] : (([x, y]) => [x + R(), y + 6 + R() * 3, R() < .5 ? 1.9 + R() * 1.6 : -3 - R() * 2, (R() - .5) * .8, .10 + R() * .20, R()])(us[Math.floor(R() * us.length)]); });
  S.scene.add(cakil, dusen); S.darbeli = [cakil, dusen];
  const toz = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uR: { value: new THREE.Color('#e3c79b') }, uH: { value: S.renk ? 1.1 : .9 } },
    vertexShader: 'varying vec2 v; varying float a; void main() { v = uv * 2. - 1.; a = instanceMatrix[3][3]; mat4 m = instanceMatrix; vec4 p = viewMatrix * vec4(m[3].xyz, 1.); p.xy += position.xy * m[0][0]; a = m[1][1]; gl_Position = projectionMatrix * p; }',
    fragmentShader: `varying vec2 v; varying float a; uniform vec3 uR; uniform float uH; void main() { float r = 1. - length(v); r = smoothstep(0., .8, r); gl_FragColor = vec4(uR * uH, r * r * a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), 60); toz.frustumCulled = false; toz.renderOrder = 5; S.scene.add(toz);
  S.goster.push((h, t) => { const a = son(t), G = 14, g2 = S.sarsGuc ?? 1;
    P.forEach((p, i) => { const v = p[5] * 2.3 * a.guc * g2, y = Math.max(0, v * a.u - G * a.u * a.u / 2), d = y > 0 ? a.u : 2 * v / G; cakil.setMatrixAt(i, M.compose(V.set(p[0], p[1] + p[3] * .35 + y, p[2]), Q.setFromEuler(E.set(p[4] + d * 5 * p[5] + a.k, p[4], d * 7 + a.k * 2)), B.setScalar(p[3]))); }); cakil.instanceMatrix.needsUpdate = true;
    D.forEach((p, i) => { const k = a.k - (i % 2), u = a.u + (i % 2) * ara - p[5] * .35, s = u > 0 ? p[4] * Math.min(1, u * 12) * Math.min(1, g2) : 0; dusen.setMatrixAt(i, M.compose(V.set(p[0] + p[3] * u, p[1] - 9 * u * u / 2 * 1.5, p[2] + .3 * u), Q.setFromEuler(E.set(u * 6 + k, i, u * 4)), B.setScalar(s))); }); dusen.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 60; i++) { const p = D[i], k = i % 2, u = a.u + k * ara - p[5] * .25, w = u > 0 ? u / (2 * ara) : 0, s = 1 + w * 2.6; M.makeScale(s, u > 0 ? .42 * a.guc * g2 * (1 - w) ** 1.5 * Math.min(1, u * 8) : 0, 1).setPosition(p[0] + p[3] * u * .8, p[1] - .2 - u * 1.2, p[2]); toz.setMatrixAt(i, M); } toz.instanceMatrix.needsUpdate = true; });
}
