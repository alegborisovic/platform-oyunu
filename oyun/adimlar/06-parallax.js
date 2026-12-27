// Parallax: arka plan resim değil, gerçek uzaklıkta duran beş katman. Yakındaki hızlı, uzaktaki yavaş kayar; sis her katmanı biraz daha soldurur.
import * as THREE from 'three';
import { Yapi, tohum, yumusak } from '../yapi.js';
import { gurultu, kat, tasYama } from '../doku.js';
import { gokU, GOK_GLSL } from '../gok.js';
export const TABAN = -46, PER = 480;                       // vadinin dibi · manzara kaç metrede bir tekrar eder

// vadinin yüksekliği: dere yatağı, düzlük, teraslı uçurum. x'te PER metrede bir kendine oturur
const nx = (x, f) => ((x / PER) % 1 + 1) % 1 * f;
export function yukseklik(x, z) {
  const a = kat(nx(x, 8), z / 60 + 40, 8, 3, 4), b = kat(nx(x, 40), z / 12 + 40, 40, 9, 3), dere = 34 + 14 * Math.sin(x / PER * Math.PI * 2) + 6 * Math.sin(x / PER * Math.PI * 6 + 1);
  let y = TABAN + (a - .45) * 9 + (b - .45) * 2.2; y -= 5.5 * Math.exp(-(((z - dere) / 9) ** 2));
  const kenar = -78 - 46 * (a - .45) * 2 - 14 * Math.sin(x / PER * Math.PI * 4), u = (kenar - z) / 62; let k = Math.min(1, Math.max(0, u));
  if (k > 0) { const t = k * 4, i = Math.floor(t), f = t - i; k = (i + yumusak(.10, .52, f)) / 4 + .03 * f; y += k * (82 + 46 * (a - .45)) + b * 5 * Math.min(1, k * 6); }
  const on = (z - 118 - 40 * (a - .45)) / 60; if (on > 0) y += Math.min(1, on) * 55;
  return y;
}

const ters = g => { const i = g.index.array; for (let k = 0; k < i.length; k += 3) [i[k], i[k + 1]] = [i[k + 1], i[k]]; return g; };   // düzlemi yatırınca yüzler alta bakar, çevir

export function kur(S) {
  const u = gokU(S), R = tohum(21), manzara = S.manzara = new THREE.Group(); S.scene.add(manzara); S.scene.background = null;
  S.herMalzeme(m => S.yama(m, 'hava', sh => { Object.assign(sh.uniforms, u); S.dunya(sh);
    sh.fragmentShader = GOK_GLSL + sh.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
      gl_FragColor.rgb = havaKat(gl_FragColor.rgb, vDunya);`); }));                                       // ton eşlemeden ÖNCE

  // ---- 5. katman: gök kubbesi, kabarık bulutlar. Güneşe bakan kenarları parlar
  const kubbe = new THREE.Mesh(new THREE.SphereGeometry(5000, 48, 32), new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); }',
    fragmentShader: `varying vec3 d; ${GOK_GLSL}
      float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
      float fbm(vec2 p) { float a = .5, o = 0.; for (int i = 0; i < 6; i++) { o += a * n(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= .5; } return o; }
      float bulut(vec2 p) { float a = fbm(p * vec2(1.6, 3.4) + vec2(uGokT * .004, 0.)), b = fbm(p * 5.5 + 9.); return smoothstep(.0, .30, a - .43 + (b - .5) * .30 - .22 * smoothstep(.30, .85, p.y) - .25 * smoothstep(.05, -.02, p.y)); }
      void main() { vec3 y = normalize(d), c = gokRenk(y); float m = max(dot(y, uGun), 0.); vec2 p = vec2(atan(y.z, y.x) * 1.5, y.y);
        float b = bulut(p), g = bulut(p + vec2(.035, .055)), r = bulut(p + vec2(.012, .018));                    // güneşe doğru iki adım: önü açık olan yer aydınlık
        vec3 ak = mix(vec3(.62, .66, .78), vec3(1.08, 1.0, .90), clamp(1. - g * .75 - r * .25 + .2, 0., 1.)) + uGunR * pow(m, 5.) * .7;
        c = mix(c, ak * mix(1., 1.15, uHdr - 1.), b * .92 * (1. - uDuz)); c += uGunR * smoothstep(.9990, .9996, m) * 6. * uHdr;
        gl_FragColor = vec4(c * uHdr, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); kubbe.renderOrder = -10; kubbe.frustumCulled = false; S.kubbe = kubbe; S.scene.add(kubbe);

  // ---- 4. katman: 700 metreden ötede sıradağlar
  const dag = ters(new THREE.PlaneGeometry(1, 1, 300, 40)), dp = dag.attributes.position, dc = new Float32Array(dp.count * 3), K = new THREE.Color();
  for (let i = 0; i < dp.count; i++) { const a = (dp.getX(i) + .5) * Math.PI * 2, r = 720 + (.5 - dp.getY(i)) * 1900, q = (dp.getX(i) + .5) * 24; let e = 0, g = .5, f = 1; for (let k = 0; k < 6; k++) { e += g * (1 - Math.abs(gurultu(q * f, r / 210 * f, 24 * f, 70 + k) * 2 - 1)) ** 2; f *= 2; g *= .5; }
    const y = -60 + e * e * (190 + r * .30) * yumusak(700, 1150, r); dp.setXYZ(i, Math.cos(a) * r, y, Math.sin(a) * r); K.set(y > 260 ? '#e9e4da' : y > 120 ? '#8b7f78' : '#6f7a58').toArray(dc, i * 3); }
  dag.setAttribute('color', new THREE.BufferAttribute(dc, 3)); dag.computeVertexNormals(); { const m = S.ag(dag, S.malzeme('dag')); m.material.side = THREE.DoubleSide; m.castShadow = m.receiveShadow = false; m.frustumCulled = false; S.scene.add(m); S.daglar = m; }

  // ---- 3. katman: vadi ve teraslı uçurumlar
  const NX = 170, NZ = 130, gz = i => 175 - 640 * (i / NZ) ** 1.0, vadi = ters(new THREE.PlaneGeometry(1, 1, NX, NZ)), vp = vadi.attributes.position, vc = new Float32Array(vp.count * 3);
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const k = j * (NX + 1) + i, x = (i / NX - .5) * PER, z = gz(j); vp.setXYZ(k, x, yukseklik(x, z), z); }
  vadi.computeVertexNormals(); const vn = vadi.attributes.normal;
  for (let k = 0; k < vp.count; k++) { const y = vp.getY(k), x = vp.getX(k), n = vn.getY(k), s = kat(nx(x, 4), y / 9 + 30, 4, 50, 2); K.set('#a98c68').lerp(new THREE.Color('#7d6a57'), s).lerp(new THREE.Color('#c9b08a'), yumusak(.55, .7, s) * .6);
    if (n > .74) K.lerp(new THREE.Color(y < TABAN - 2 ? '#8d8263' : '#64782f'), yumusak(.74, .88, n)); K.toArray(vc, k * 3); }
  vadi.setAttribute('color', new THREE.BufferAttribute(vc, 3)); tasYama(S, S.malzeme('vadi'), { boy: 21, yosun: .25, yosunRenk: '#5c7430', guc: .9 });
  const tekrar = (geo, ad) => { const g = new THREE.Group(); for (const k of [-1, 0, 1]) { const m = S.ag(geo, S.malzeme(ad)); m.position.x = k * PER; m.frustumCulled = false; g.add(m); } manzara.add(g); return g; };
  tekrar(vadi, 'vadi').children.forEach(m => { m.castShadow = false; });
  // dere: gök rengini aynalayan ince yüzey
  const suM = new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec3 p; void main() { p = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }',
    fragmentShader: `varying vec3 p; ${GOK_GLSL}
      void main() { vec3 v = normalize(p - cameraPosition); vec2 q = p.xz * .35 + vec2(uGokT * .4, 0.); vec3 n = normalize(vec3(sin(q.x * 2.1 + uGokT * 1.3 + sin(q.y * 3.)) * .07, 1., sin(q.y * 2.7 - uGokT + sin(q.x * 2.3)) * .07)), r = reflect(v, n); r.y = abs(r.y);
        float f = .04 + .96 * pow(1. - max(dot(-v, n), 0.), 5.); vec3 c = mix(vec3(.07, .22, .22), gokRenk(r), clamp(f + .22, 0., 1.)) + uGunR * pow(max(dot(r, uGun), 0.), 180.) * 4. * uHdr;
        gl_FragColor = vec4(havaKat(c * uHdr, p), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }); { const m = new THREE.Mesh(new THREE.PlaneGeometry(PER * 3, 90).rotateX(-Math.PI / 2), suM); m.position.set(0, TABAN - 2.6, 34); manzara.add(m); }

  // ---- ağaçlar: iki tür, toplam 2700. Eğimin az olduğu yere, tohumla
  const cam = new Yapi().mal('agac', '#4a3524').boru([0, -.1, 0], [0, .3, 0], .035, .025, 6); for (let i = 0; i < 4; i++) cam.mal('agac', ['#33491f', '#3d5a26', '#4a6b2c', '#5d8236'][i]).boru([0, .14 + i * .19, 0], [0, .46 + i * .19, 0], .25 - i * .05, .01, 8);
  const top = new Yapi().mal('agac', '#5a4028').boru([0, -.1, 0], [0, .5, 0], .04, .03, 6); for (const [x, y, z, r, c] of [[0, .72, 0, .27, '#6c8430'], [.18, .6, .08, .2, '#57702a'], [-.17, .62, -.05, .2, '#7b9438'], [.02, .58, -.17, .18, '#4d6526'], [-.04, .56, .17, .18, '#66802f']]) top.mal('agac', c).kure(x, y, z, r, r * .82, r, 9, 6);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), YU = new THREE.Vector3(0, 1, 0), agaclar = [];
  while (agaclar.length < 900) { const x = (R() - .5) * PER, z = 150 - R() ** .8 * 470, y = yukseklik(x, z); if (Math.abs(y - yukseklik(x + 3, z)) + Math.abs(y - yukseklik(x, z + 3)) > 2.6 || y < TABAN - 2 || (Math.abs(z) < 24 && R() < .93)) continue; agaclar.push([x, y, z, 5 + R() * 6, R() * 6.28, R() < .62]); }
  [[cam, true], [top, false]].forEach(([yp, tur]) => { const L = agaclar.filter(a => a[5] === tur); for (const [ad, geo] of Object.entries(yp.bitir())) { const m = S.ag(geo, S.malzeme(ad), L.length * 3); let i = 0; for (const k of [-1, 0, 1]) for (const a of L) m.setMatrixAt(i++, M.compose(new THREE.Vector3(a[0] + k * PER, a[1], a[2]), Q.setFromAxisAngle(YU, a[4]), new THREE.Vector3(a[3] * (tur ? .85 : 1), a[3], a[3] * (tur ? .85 : 1)))); manzara.add(m); m.castShadow = false; } });

  // ---- 2. katman: vadiyi geçen yıkık su kemeri ve uçurumdan dökülen şelaleler
  const kem = new Yapi(), KZ = -58, KY = 4, renk = () => ['#b7a284', '#a59273', '#c6b08c'][Math.floor(R() * 3)];
  for (let i = 0; i < 24; i++) { const x = -PER / 2 + 10 + i * 20; if (i % 8 === 5 || i % 11 === 9) continue; const kir = i % 8 === 4 || i % 8 === 6;
    for (let y = TABAN - 4; y < KY - 9; y += 4) kem.mal('kemer', renk()).pah(x, y + 2, KZ, 4.6 - (y - TABAN) * .015, 3.95, 5.4, .18); kem.mal('kemer', '#cdb995').pah(x, KY - 8.6, KZ, 5.6, 1, 6.2, .15);
    if (kir) { for (let k = 0; k < 4; k++) kem.mal('kemer', renk()).pah(x + (R() - .5) * 2, KY - 7 + k * 1.2, KZ, 4 - k * .7, 1.3, 4.6, .2); continue; }
    for (let k = 0; k < 9; k++) { const a = Math.PI * (k + .5) / 9, r = 8.6; kem.matris = new THREE.Matrix4().makeRotationZ(a - Math.PI / 2).setPosition(x + 10 + Math.cos(a) * r, KY - 8.4 + Math.sin(a) * r, KZ); if (i % 8 !== 3 || k > 4) kem.mal('kemer', renk()).pah(0, 0, 0, 3.0, 1.7, 5, .12); } kem.matris = null;
    if (i % 8 !== 3) kem.mal('kemer', '#bca888').pah(x + 10, KY + 2.4, KZ, 20.1, 1.9, 5.6, .15).mal('kemer', '#c9b592').pah(x + 10, KY + 3.7, KZ + 2.5, 20.1, .9, .6, .1); }
  tasYama(S, S.malzeme('kemer'), { boy: 7, yosun: .55 }); tekrar(Object.values(kem.bitir())[0], 'kemer');
  const sel = { uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec3 p; varying vec2 v; void main() { v = uv; p = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }',
    fragmentShader: `varying vec3 p; varying vec2 v; ${GOK_GLSL}
      float h(vec2 q) { return fract(sin(dot(q, vec2(12.98, 78.23))) * 43758.5); } float n(vec2 q) { vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
      void main() { float a = n(vec2(v.x * 9., v.y * .16 + uGokT * 1.9)) * .6 + n(vec2(v.x * 27., v.y * .5 + uGokT * 3.1)) * .4, k = smoothstep(0., .22, v.x) * smoothstep(1., .78, v.x);
        gl_FragColor = vec4(havaKat(mix(vec3(.34, .52, .60), vec3(.96, .98, 1.), a * a * 1.3) * mix(1., uHdr, .35), p), k * smoothstep(.12, .55, a + .22)); 
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` };
  const selM = new THREE.ShaderMaterial(sel), selG = new Yapi(); selG.mal('sel');
  for (const [x0, w] of [[-170, 9], [-62, 7], [18, 12], [120, 8]]) { const P = []; let z = -190; for (let i = 0; i <= 60; i++) { const y = 34 - i * 1.38; while (z < -30 && yukseklik(x0, z + 1) > y) z += 1; P.push([[x0 - w / 2, y + 1.5, z + 6], [x0 + w / 2, y + 1.5, z + 6]]); } selG.yuzey(P); }
  { const g = selG.bitir().sel, q = new THREE.Group(); for (const k of [-1, 0, 1]) { const m = new THREE.Mesh(g, selM); m.position.x = k * PER; m.frustumCulled = false; m.renderOrder = 2; q.add(m); } manzara.add(q); }

  { const m = S.malzeme('yapraktac'); m.side = THREE.DoubleSide; m.roughness = .85; S.yama(m, 'sallan', sh => { sh.uniforms.uT = S.zaman; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    transformed.xz += vec2(sin(uT * 1.7 + position.y * 9. + position.x * 14.), cos(uT * 1.3 + position.z * 12.)) * .007;`)
    ; sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);'); }); }          // çift yüzlü kartın normali ters dönmesin

  // ---- 1. katman: bölümün hemen arkası. Kayalar, ağaçlar, yıkık kemerler (z = -4 ile -15 arası)
  const yk = S.yakin = new THREE.Group(); S.scene.add(yk); const y = new Yapi();
  for (const [x, z, h] of [[-19, -7, 5], [-8, -9.5, 7.5], [1, -7.5, 5.6], [8.6, -10.5, 8], [19, -8, 6.2], [25.5, -10.5, 7.4]]) { const e = 2.1;                 // kapı kemerleri
    for (const s of [-1, 1]) for (let q = 0; q < h; q += .95) y.mal('tas', renk()).pah(x + s * e, -.6 + q + .47, z, 1.05 + (R() - .5) * .1, .93, 1.2, .07);
    const n = 8, kirik = R() < .4 ? 3 : 0; for (let k = kirik; k < n; k++) { const a = Math.PI * (k + .5) / n; y.matris = new THREE.Matrix4().makeRotationZ(a - Math.PI / 2).setPosition(x + Math.cos(a) * e, h - .6 + Math.sin(a) * e, z); y.mal('tas', renk()).pah(0, 0, 0, .92, 1.0, 1.15, .07); } y.matris = null; }
  S.model(y, yk);
  const L = Array.from({ length: 34 }, (_, i) => [-26 + i * 1.65 + R(), -5.5 - R() * 9, 2.2 + R() * 3.4, R() * 6]).filter(a => a[0] < 9.5 || a[0] > 18.5); const tac = yaprakliAgac(R); for (const [ad, geo] of Object.entries(tac.bitir())) { const m = S.ag(geo, S.malzeme(ad), L.length); L.forEach((a, i) => m.setMatrixAt(i, M.compose(new THREE.Vector3(a[0], -.6, a[1]), Q.setFromAxisAngle(YU, a[3]), new THREE.Vector3().setScalar(a[2])))); yk.add(m); }
  // bölümün altındaki kaya gövde: iki parça, aralarında uçurum
  kayaGovde(S, yk);

  // ---- giriş: katmanlar yakından uzağa sırayla yükselir (oyunda ilk iki saniye)
  S.goster.push((h, t) => { const g = S.giris ?? t / 2.2, e = (a, b) => 1 - (1 - Math.min(1, Math.max(0, (g - a) / (b - a)))) ** 3; yk.position.y = -16 * (1 - e(0, .45)); manzara.position.y = -130 * (1 - e(.12, .75)); S.daglar.position.y = -420 * (1 - e(.35, 1)); yk.visible = g > 0; manzara.visible = g > .12; S.daglar.visible = g > .35; u.uDuz.value = 1 - e(0, .5); u.uSis.value = e(0, .4); });
  S.goster.push((h, t) => { kubbe.position.copy(S.camera.position); const yol = S.yol?.(t) ?? 0; manzara.position.x = PER / 2 - (((yol + PER / 2) % PER) + PER) % PER; });            // dev yürüyünce (9. adım) manzara geriye kayar
}

// Yakın ağaç: 900 küçük yaprak kartı. Normaller kartın değil tacın merkezinden dışarı bakar: tek tek kart değil, kabarık kütle gibi gölgelenir
function yaprakliAgac(R) {
  const y = new Yapi().mal('govdeagac', '#6a4b30'), T = [[0, .70, 0, .25], [.20, .60, .06, .19], [-.19, .62, -.05, .20], [.03, .57, -.19, .17], [-.05, .54, .19, .17], [.06, .86, .02, .16]];
  y.boru([0, -.12, 0], [.02, .22, 0], .055, .038, 9).boru([.02, .22, 0], [0, .62, 0], .038, .02, 8); for (const [a, b, c] of T.slice(1)) y.boru([.01, .34, 0], [a * .8, b, c * .8], .02, .008, 6);
  y.mal('yapraktac'); const g = y.g, n = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3(), K = new THREE.Color();
  for (let i = 0; i < 900; i++) { const [a, b, c, r] = T[i % T.length], f = Math.acos(1 - 2 * R()), t = R() * 6.283; n.set(Math.sin(f) * Math.cos(t), Math.cos(f), Math.sin(f) * Math.sin(t)); const k = r * (.72 + .34 * R()), m = [a + n.x * k, b + n.y * k * .85, c + n.z * k], e = .030 + R() * .022;
    u.set(R() - .5, R() - .5, R() - .5).cross(n).normalize(); v.crossVectors(n, u).addScaledVector(n, (R() - .5) * 1.4).normalize(); const N = n.clone().multiplyScalar(.8).add(new THREE.Vector3(m[0], m[1] - .58, m[2]).multiplyScalar(1.6)).normalize().toArray();
    K.setHSL(.19 + R() * .07, .52, (.12 + R() * .13) * (.55 + .75 * yumusak(.35, .95, m[1]))); y.renk = K.toArray(); const q = [[-1, 0], [0, -.55], [1, 0], [0, .55]].map(([s, w]) => y.kose([0, 1, 2].map(j => m[j] + (u.getComponent(j) * s + v.getComponent(j) * w) * e), N)); g.i.push(q[0], q[1], q[2], q[0], q[2], q[3]); }
  return y;
}

// Gürültüyle oyulmuş kutu: hem bölümün altındaki kaya kütlesi hem devin parçaları bununla yapılır
export function kaya(x, y, z, a, b, c, { tohum: s = 1, puruz = .16, kose = 5, renk = ['#8f8068', '#a39276', '#776a58'], n = 26 } = {}) {
  const g = new THREE.BoxGeometry(2, 2, 2, n, n, n), p = g.attributes.position, C = new Float32Array(p.count * 3), K = renk.map(r => new THREE.Color(r)), k = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), l = (Math.abs(X) ** kose + Math.abs(Y) ** kose + Math.abs(Z) ** kose) ** (1 / kose), ux = X / l, uy = Y / l, uz = Z / l;
    const q = kat(ux * 2.2 + uz * 1.3 + 50 + s * 7, uy * 2.2 - uz * .9 + 50, 512, s, 4), w = kat(ux * 6 + uz * 4 + 90, uy * 6 + uz * 3 + 90, 512, s + 9, 3), t = Math.round((q + w * .3) * 9) / 9, d = 1 + ((q * .45 + t * .55) - .55) * puruz * 2.4 + (w - .45) * puruz * .7;
    p.setXYZ(i, x + ux * a * d, y + uy * b * d, z + uz * c * d); k.copy(K[0]).lerp(K[1], yumusak(.42, .62, q)).lerp(K[2], yumusak(.48, .66, w)).multiplyScalar(.75 + .5 * q); k.toArray(C, i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); const v = birlestir(g); v.computeVertexNormals(); return v;
}
function birlestir(g) { const p = g.attributes.position, c = g.attributes.color, h = new Map(), yeni = [], P = [], C = []; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(q => Math.round(q * 1e3)).join(); if (!h.has(k)) { h.set(k, P.length / 3); P.push(p.getX(i), p.getY(i), p.getZ(i)); C.push(c.getX(i), c.getY(i), c.getZ(i)); } yeni[i] = h.get(k); }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); o.setIndex([...g.index.array].map(i => yeni[i])); return o; }
function kayaGovde(S, grup) {
  tasYama(S, S.malzeme('kaya'), { boy: 5.5, yosun: .62 });
  for (const [x, y, z, a, b, c, s] of [[-13, -6.4, -8.6, 13.6, 5.6, 7.4, 1], [1.5, -6.6, -8.8, 10.6, 5.7, 7.6, 2], [22.6, -6.3, -8.8, 7, 5.5, 7.6, 3], [-19.4, -8.4, -.6, 5, 4.2, 2.3, 4], [-5, -8.9, -.6, 8.4, 4.3, 2.5, 5], [4.8, -8.6, -.6, 5, 4, 2.4, 7], [23.6, -8.6, -.6, 5, 4.2, 2.5, 6]]) { const m = S.ag(kaya(x, y, z, a, b, c, { tohum: s, puruz: .10, kose: 7, n: 30 }), S.malzeme('kaya')); grup.add(m); }
}
