// Taş dokusu: resim dosyası yok, hepsi hesap. Kenarları birbirine oturur (tileable). Dönen: { renk, normal } ve triplanar shader eki.
import * as THREE from 'three';
const N = 512;
const h2 = (x, y, s) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const mod = (a, b) => ((a % b) + b) % b;
export function gurultu(x, y, p, s = 0) {                 // p karede bir kendini tekrar eden yumuşak gürültü
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), k = (a, b) => h2(mod(i + a, p), mod(j + b, p), s);
  return (k(0, 0) * (1 - u) + k(1, 0) * u) * (1 - v) + (k(0, 1) * (1 - u) + k(1, 1) * u) * v;
}
export const kat = (x, y, p, s = 0, n = 4) => { let t = 0, a = .5; for (let i = 0; i < n; i++) { t += a * gurultu(x, y, p, s + i); x *= 2; y *= 2; p *= 2; a *= .5; } return t; };
function catlak(x, y, p) {                                // Voronoi kenarı: 0 çatlağın içi
  const i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9;
  for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const q = mod(i + u, p), w = mod(j + v, p), d = Math.hypot(i + u + h2(q, w, 71) - x, j + v + h2(q, w, 72) - y); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
  return b - a;
}
let hazir;
export function tasDoku() {
  if (hazir) return hazir;
  const H = new Float32Array(N * N), R = new Uint8Array(N * N * 4), K = new Uint8Array(N * N * 4), C = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N, v = y / N, e = kat(u * 6, v * 6, 6, 40, 3) * .5;
    const c = C[y * N + x] = catlak(u * 4 + e, v * 4 + e, 4), delik = Math.max(0, gurultu(u * 34, v * 34, 34, 9) - .72) * 2.2;
    H[y * N + x] = kat(u * 5, v * 5, 5, 1, 6) * .9 + kat(u * 40, v * 40, 40, 20, 2) * .16 - Math.max(0, 1 - c / .035) * .16 - delik * .25; }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, h = H[i], sx = H[y * N + (x + 1) % N] - H[y * N + (x + N - 1) % N], sy = H[((y + 1) % N) * N + x] - H[((y + N - 1) % N) * N + x], n = [-sx * 7, -sy * 7, 1], l = Math.hypot(...n);
    n.forEach((q, k) => { K[i * 4 + k] = (q / l * .5 + .5) * 255; }); K[i * 4 + 3] = 255 * Math.max(0, 1 - C[i] / .05);        // alfa: çatlak çizgisi
    const leke = kat(x / N * 3, y / N * 3, 3, 60, 4), g = Math.min(1, Math.max(0, .30 + h * .85)); R[i * 4] = 255 * g; R[i * 4 + 1] = 255 * leke; R[i * 4 + 2] = 255 * Math.min(1, Math.max(0, h * 1.1)); R[i * 4 + 3] = 255; }
  const yap = d => { const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.premultiplyAlpha = false; t.anisotropy = 8; t.needsUpdate = true; return t; };
  return hazir = { renk: yap(R), normal: yap(K) };
}
// Triplanar: uv'ye gerek yok, doku üç yönden izdüşer. yosun: yukarı bakan yüzleri kaplayan yeşil. boy: dokunun kaç metrede bir tekrar ettiği
export function tasYama(S, m, { boy = 2.6, yosun = .6, yosunRenk = '#5d7f2a', guc = 1 } = {}) {
  const d = tasDoku(), u = { tTas: { value: d.renk }, tTasN: { value: d.normal }, uBoy: { value: 1 / boy }, uYosun: { value: yosun }, uYosunR: { value: new THREE.Color(yosunRenk) }, uTasG: { value: guc } }; m.userData.tas = u;
  S.yama(m, 'tas', sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'varying vec3 vYer, vYerN;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vYer = position; vYerN = normal;`);
    sh.fragmentShader = `varying vec3 vYer, vYerN; uniform sampler2D tTas, tTasN; uniform float uBoy, uYosun, uTasG; uniform vec3 uYosunR; uniform mat3 normalMatrix; float gYosun = 0., gCatlak = 0.;
      ` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec3 yn = normalize(vYerN), yw = pow(abs(yn), vec3(5.)); yw /= yw.x + yw.y + yw.z; vec3 yp = vYer * uBoy;
      vec3 ta = texture2D(tTas, yp.zy).rgb * yw.x + texture2D(tTas, yp.xz).rgb * yw.y + texture2D(tTas, yp.xy).rgb * yw.z;
      gCatlak = texture2D(tTasN, yp.zy).a * yw.x + texture2D(tTasN, yp.xy).a * yw.z + texture2D(tTasN, yp.xz).a * yw.y;
      float iri = texture2D(tTas, vYer.xy * uBoy * .13 + vYer.z * .05).g;
      gYosun = smoothstep(.35, .62, yn.y * .42 + iri * .75 + ta.b * .22 - .55 + uYosun * .5);
      diffuseColor.rgb *= mix(vec3(1.), vec3(.42) + ta.r * .98, uTasG) * mix(.80, 1.18, ta.g);
      diffuseColor.rgb = mix(diffuseColor.rgb, uYosunR * (.35 + 1.05 * ta.r) * mix(vec3(.75, .95, .6), vec3(1.25, 1.1, .7), ta.g), gYosun * .92);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      roughnessFactor = mix(clamp(roughnessFactor + (.5 - ta.r) * .35, .3, 1.), 1., gYosun);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 a = texture2D(tTasN, yp.zy).xyz * 2. - 1., b = texture2D(tTasN, yp.xz).xyz * 2. - 1., c = texture2D(tTasN, yp.xy).xyz * 2. - 1.;
        vec3 k = vec3(0., a.y, a.x) * yw.x + vec3(b.x, 0., b.y) * yw.y + vec3(c.x, c.y, 0.) * yw.z; normal = normalize(normal + normalMatrix * k * 1.15 * uTasG); }`);
  });
  return u;
}
