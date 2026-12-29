# "Düzelt" yerine 9 prompt

<img src="gorseller/bas.jpg" width="720" alt="Oyunun son hâlinden bir kare">

Yapay zekâya platform oyunu yaptırmak için 1 başlangıç promptu ve 9 teknik prompt. Her birinde gerçek ölçüler, çalışan kod, bilinen tuzaklar ve kontrol listesi var. Aşağıdaki bütün kareler bu koddan çıktı, hazır görsel ya da model kullanılmıyor.

## Nasıl kullanılır

**Sıfırdan kuracaksan:** Dosya oluşturabilen bir yapay zekâ aracı aç. **Başlangıç** promptunu yapıştır, sonra 9 promptu sırayla ve **birer birer** gönder. Her adımdan sonra oyunu dene, kontrol listesi tamamsa sıradakine geç.

**Kendi oyunun varsa:** Her promptta **KENDİ OYUNUNA EKLERKEN** bölümü var. Oradaki cümleyi kopyala, kendi yapay zekâna ver. Unity, Unreal ve Godot karşılıkları da orada.

Promptun tamamını kopyalamak için kutunun sağ üstündeki kopyala düğmesine bas.

**Bilgisayarında çalıştırmak için:** Yeşil **Code** düğmesinden **Download ZIP** ile indir, `oyun` klasöründe şunu çalıştır, sonra tarayıcıda `http://localhost:8000` aç:

```bash
python3 -m http.server 8000
```

## Ne alırsın, ne almazsın

- **Promptları sırayla, eksiksiz verirsen:** Videodaki oyunu alırsın. Videonun kamera açıları, ağır çekimi ve ekrandaki yazıları oyunda yok.
- **Yalnız terimleri yazarsan:** "Collision ekle, parallax ekle" demek bu oyunu çıkarmaz. Terimler neyi isteyeceğini söyler, sonucu aşağıdaki promptların içindeki ölçüler ve kod verir.
- **Kendi oyununa eklersen:** Aynı teknikleri alırsın, aynı görüntüyü değil. Sonuç senin oyununa ve kullandığın araca göre değişir.

## Nerede denendi

Boş bir klasörde sıfırdan açılan bir yapay zekâ (Claude Sonnet) 10 promptu sırayla uyguladı, bir kez denendi. Yazdığı kod buradakiyle aynı çıktı, on hâlin hepsi açıldı. Kodla oynayan bir test oyuncusu 2. adımdan itibaren her hâlde bölümü baştan sona, düşmeden bitirdi. Konsolda hata çıkmadı. Three.js 0.188.0, Chromium, MacBook M1. Son adım 390 x 844 boyutta saniyede yaklaşık 119 kare çalıştı. Gerçek telefonda ve Safari'de denenmedi. Başka yapay zekâlarla denenmedi. Kullandığın araç kodu kısaltır ya da değiştirirse sonuç farklı olabilir, o yüzden promptlar "aynen oluştur" diyor.

## Başlangıç

**Gri bloklar ve yerin içinden düşen bir kutu. Bilerek bozuk.**

<img src="gorseller/k0.jpg" width="480" alt="Başlangıç adımının sonucu">

<details>
<summary><b>Promptu aç</b></summary>

````text
GÖREV: Three.js ile tarayıcıda çalışan 2,5 boyutlu bir platform oyununun iskeletini kur. Dünya 3 boyutlu, oyun yandan görünüyor, kahraman yalnız x ve y'de hareket ediyor. Bu mesajdan sonra 9 mesaj daha gelecek, her biri oyunu bir kademe düzeltecek. İskelet buna hazır olsun.

BİLEREK BOZUK
İskelette çarpışma yok, kahraman yerin içinden düşer. Bu bir hata değil, düzeltme. 1. adım düzeltecek.

NASIL ÇALIŞACAĞIZ
- Aşağıdaki beş dosyayı AYNEN oluştur. Kod denendi. Kısaltma, "geri kalanı aynı" deme, yeniden adlandırma.
- Her adım adimlar/ içinde ayrı bir dosya olacak ve kur(S) fonksiyonu verecek. Yeni adım geldiğinde yalnız o dosyayı ekle ve adımın adını adimlar/liste.js'e yaz. Önceki dosyalara dokunma.
- Three.js sürümü 0.188.0'a sabit.
- 1 birim = 1 metre. x sağa, y yukarı, z kameraya doğru.
- Fizik sabit 1/120 saniyelik adımla ilerler, ekran kaç kare olursa olsun. Yoksa 144 Hz ekranda zıplama başka, 60 Hz ekranda başka olur.
- Rastgelelik yalnız tohum() ile. Math.random kullanma, bölüm her açılışta aynı kalsın.

KLASÖR
index.html · main.js · oyun.js · yapi.js · adimlar/liste.js

=== index.html ===
```html
<!doctype html>
<html lang="tr">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no">
<title>Zıpla</title>
<style>
  html, body { margin: 0; height: 100%; overflow: hidden; background: #0b0c10; touch-action: none; user-select: none; -webkit-user-select: none; font: 600 15px system-ui, sans-serif; color: #fff; }
  canvas { display: block; }
  #bilgi { position: fixed; left: 50%; top: 14px; transform: translateX(-50%); display: flex; gap: 6px; white-space: nowrap; }
  #bilgi a, #bilgi span, #skor { padding: 9px 13px; border-radius: 10px; background: #0009; color: #fff; text-decoration: none; }
  #skor { position: fixed; left: 50%; top: 62px; transform: translateX(-50%); white-space: nowrap; }
  .d { position: fixed; bottom: 26px; width: 74px; height: 74px; border: 0; border-radius: 50%; background: #fff3; color: #fff; font-size: 28px; touch-action: none; }
  @media (hover: hover) and (pointer: fine) { .d { display: none; } }
</style>
<div id="bilgi"></div><div id="skor"></div>
<button class="d" data-t="sol" style="left:20px" aria-label="Sola git">‹</button>
<button class="d" data-t="sag" style="left:108px" aria-label="Sağa git">›</button>
<button class="d" data-t="zipla" style="right:20px" aria-label="Zıpla">↑</button>
<script type="importmap">
{ "imports": {
  "three": "https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.js",
  "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.188.0/examples/jsm/"
} }
</script>
<script type="module" src="./main.js"></script>
</html>
```
=== oyun.js ===
```js
// İskelet: harita, kahraman, sabit adımlı benzetim, kamera. Dokuz adımın her biri adimlar/ içinde ayrı dosya, buraya dokunmaz.
import * as THREE from 'three';
import { Yapi } from './yapi.js';

// 1 harf = 1 metre. # dolu blok, o altın, B başlangıç, H hedef. En üst satır y = 6, en sol sütun x = -24
export const HARITA = `
...................................................
...................................................
...................................................
..........o.......o.........o........oo............
..B...........o...............................o..H.
#####.o.o.......####..o.o.....o...........o.....###
#####.......########.........................######
#########...########################....###########
#########...########################....###########
#########...########################....###########
#########...########################....###########
##.###..#...##.######..#####..###.##.....##..##.##.
....#...................#......#.............##....`.trim().split('\n'), X0 = -24, YUST = 6;
export const hucre = (x, y) => HARITA[YUST - y]?.[x - X0] ?? '.';
export const dolu = (x, y) => hucre(x, y) === '#';
export const DT = 1 / 120;                                // fizik hep bu adımla ilerler, ekran kaç kare olursa olsun

export async function oyunKur(renderer, adimlar) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#86b6ea');
  const camera = new THREE.PerspectiveCamera(50, 1, .3, 9000);
  const gunesYon = new THREE.Vector3(-.64, .46, .30).normalize();                 // sahneden güneşe doğru
  const gunes = new THREE.DirectionalLight('#ffffff', 1.5); gunes.position.copy(gunesYon).multiplyScalar(60);
  const ortam = new THREE.HemisphereLight('#ffffff', '#9aa0a8', 1.7); scene.add(gunes, gunes.target, ortam);

  // ---- S: bütün adımların paylaştığı tek nesne
  const malzemeler = {}, dinleyen = [];
  const S = {
    THREE, renderer, scene, camera, gunesYon, ortam, isiklar: [gunes], adim: adimlar.length,
    blok: new THREE.Group(), govde: new THREE.Group(),  // blokların ve kahramanın görüntüsü. Adımlar içini değiştirir
    altin: [], altinMesh: [],
    fizik: {}, sim: [], goster: [], once: [], zaman: { value: 0 }, sarsinti: { x: 0, y: 0, don: 0 },
    malzeme(ad) {                                       // adı "isik" ile başlayan ışık saçar, gölge almaz
      if (malzemeler[ad]) return malzemeler[ad];
      const m = /^isik/.test(ad) ? new THREE.MeshBasicMaterial({ vertexColors: true }) : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 });
      m.name = ad; malzemeler[ad] = m; dinleyen.forEach(f => f(m)); return m;
    },
    herMalzeme(f) { dinleyen.push(f); Object.values(malzemeler).forEach(f); },   // şimdiki ve sonra gelecek hepsi
    yama(m, ad, f) {                                    // shader eklerini zincirler: adımlar birbirini ezmesin
      (m.userData.yama ??= []).push([ad, f]);
      m.onBeforeCompile = sh => m.userData.yama.forEach(y => y[1](sh));
      m.customProgramCacheKey = () => m.userData.yama.map(y => y[0]).join('|'); m.needsUpdate = true;
    },
    dunya(sh) {                                         // GLSL'e vDunya (dünya konumu) ve vDN (dünya normali) ekler
      if (sh.vertexShader.includes('vDunya')) return;
      const v = 'varying vec3 vDunya, vDN;\n';
      sh.vertexShader = v + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 q = vec4(transformed, 1.); vec3 n = normal;
        #ifdef USE_INSTANCING
          q = instanceMatrix * q; n = mat3(instanceMatrix) * n;
        #endif
        vDunya = (modelMatrix * q).xyz; vDN = mat3(modelMatrix) * n; }`);
      sh.fragmentShader = v + sh.fragmentShader;
    },
    model(yapi, ust = new THREE.Group()) {              // Yapi → malzeme başına bir mesh
      for (const [ad, geo] of Object.entries(yapi.bitir())) ust.add(S.ag(geo, S.malzeme(ad))); return ust;
    },
    ag(geo, mal, adet) {
      const m = adet ? new THREE.InstancedMesh(geo, mal, adet) : new THREE.Mesh(geo, mal);
      m.castShadow = m.receiveShadow = !mal.isMeshBasicMaterial; if (adet) m.frustumCulled = false; return m;
    },
  };

  // ---- kahramanın bütün bilgisi h içinde: kopyala, sakla, geri yükle
  const bul = c => { for (let y = 0; y < HARITA.length; y++) { const x = HARITA[y].indexOf(c); if (x >= 0) return [x + X0 + .5, YUST - y]; } };
  S.EN = .8; S.BOY = 1.1; S.HIZ = 7; S.hedef = bul('H'); S.basla = bul('B');
  const yeni = (x, y) => ({ x, y, vx: 0, vy: 0, yerde: false, yon: 1, t: 0, dogum: 0, inis: 0, zipla: false });
  const h = S.h = yeni(...S.basla);
  S.dogur = (x = h.kx ?? S.basla[0], y = h.ky ?? S.basla[1] + 1.5) => { Object.assign(h, { x, y, vx: 0, vy: 0, yerde: false, dogum: h.t }); S.dogdu?.(h); };
  HARITA.forEach((s, j) => [...s].forEach((c, i) => { if (c === 'o') S.altin.push([i + X0 + .5, YUST - j + .5]); })); h.alinan = S.altin.map(() => 0);

  // ---- ham fizik: bilerek kötü. İlk üç adım bunları tek tek değiştirir
  S.fizik.yuru = (h, g) => { h.vx = g.x * S.HIZ; };
  S.fizik.zipla = (h, g) => { if (g.zipla) h.vy += .9; }; // tuşa basılı tutunca her adımda yeniden iter: roket gibi uçar
  S.fizik.cekim = h => { h.vy -= 9.8 * DT; };
  S.fizik.tasi = h => { h.x += h.vx * DT; h.y += h.vy * DT; };                    // hiçbir şeye çarpmaz
  S.adimla = g => {                                       // g: { x: -1..1, zipla: true/false }
    h.t += DT; if (g.x) h.yon = Math.sign(g.x);
    S.fizik.yuru(h, g); S.fizik.zipla(h, g); S.fizik.cekim(h, g); S.fizik.tasi(h, g); h.zipla = g.zipla;
    S.altin.forEach(([x, y], i) => { if (!h.alinan[i] && Math.hypot(x - h.x, y - h.y - .55) < .85) h.alinan[i] = h.t; });
    S.sim.forEach(f => f(h, g));
    if (h.yerde && h.y >= 0) { const x = Math.floor(h.x); if (dolu(x - 1, h.y - 1) && dolu(x + 1, h.y - 1)) { h.kx = h.x; h.ky = h.y + 1.5; } }    // son sağlam yer
    if (h.y < -11 || h.y > 60) S.dogur();
  };
  S.kamera = (h, dt) => {                                 // yandan, hafif çapraz. Gidilen yöne biraz önden bakar
    const d = camera.aspect < 1 ? 12 : 11, a = 1 - Math.exp(-dt * 5); h.cx ??= h.x; h.cy ??= h.y;
    h.cx += (h.x + h.yon * 1.3 - h.cx) * a; h.cy += (Math.max(h.y, S.kamMin ?? -3) + 1.6 - h.cy) * a;
    camera.position.set(h.cx - 2.2, h.cy + 1.7, d); camera.lookAt(h.cx, h.cy, 0);
  };
  S.ciz = () => renderer.render(scene, camera);
  S.guncelle = h => { S.zaman.value = h.t; S.goster.forEach(f => f(h, h.t));       // benzetim → görüntü
    const s = S.sarsinti; camera.translateX(s.x); camera.translateY(s.y); camera.rotateZ(s.don); camera.updateMatrixWorld(); S.once.forEach(f => f(h, h.t)); };

  // ---- görüntü: gri kutular, sarı kutu
  const k = new Yapi();
  HARITA.forEach((s, j) => [...s].forEach((c, i) => { if (c !== '#') return; const x = i + X0, y = YUST - j;
    k.merkez = [x + .5, y + .5, 0]; k.mal('blok', (x + y) & 1 ? '#a9adb3' : '#9a9ea5').kutu(x + .5, y + .5, -.5, 1, 1, 4);
    if ((x * 7 + y * 5 + 700) % 13 === 0) for (let a = 0; a < 16; a++) k.mal('blok', (a + (a >> 2)) & 1 ? '#111111' : '#ff00dc').kutu(x + .125 + (a & 3) * .25, y + .125 + (a >> 2) * .25, 1.5, .25, .25, .02); }));   // dokusu bulunamayan blok: mor siyah kareler
  S.model(k, S.blok); scene.add(S.blok);
  S.model(new Yapi().mal('kahraman', '#f2b10c').kutu(0, .55, 0, .8, 1.1, .8).mal('kahraman', '#1a1a1a').kutu(.28, .75, .41, .12, .2, .02).kutu(-.05, .75, .41, .12, .2, .02), S.govde); scene.add(S.govde);
  S.malzeme('kahraman').depthTest = false; S.govde.children[0].renderOrder = 9;                             // hatalı katman: kahraman her şeyin üstüne çizilir, yerin içinde bile görünür. 1. adım düzeltir
  S.goster.push(h => { S.govde.position.set(h.x, h.y, 0); });
  const al = new Yapi().mal('altin', '#e8c020').kutu(0, 0, 0, .4, .4, .4);
  S.altin.forEach(([x, y]) => { const m = S.model(al); m.position.set(x, y, 0); scene.add(m); S.altinMesh.push(m); });
  S.goster.push((h, t) => S.altinMesh.forEach((m, i) => { const u = h.alinan[i] ? (t - h.alinan[i]) / .25 : 0; m.visible = u < 1; m.scale.setScalar(1 + u); m.rotation.y = t * 2 + i; m.position.y = S.altin[i][1] + u * .8; }));

  for (const kur of adimlar) await kur(S);
  return S;
}
```
=== yapi.js ===
```js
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
```
=== main.js ===
```js
// Tarayıcı tarafı: tuşlar, dokunma düğmeleri, pencere boyu, oyun döngüsü.
import * as THREE from 'three';
import { oyunKur, DT } from './oyun.js';
import liste from './adimlar/liste.js';
const soru = new URLSearchParams(location.search), ADIM = Math.min(liste.length, Number(soru.get('adim') ?? liste.length));   // ?adim=4 → yalnız ilk 4 adım
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); document.body.prepend(renderer.domElement);
const kurlar = []; for (const a of liste.slice(0, ADIM)) kurlar.push((await import(`./adimlar/${a}`)).kur);               // sırayla: basit yerel sunucular aynı anda çok istek gelince bağlantıyı düşürür
const S = window.S = await oyunKur(renderer, kurlar);

const tus = {}, g = S.girdi = { x: 0, zipla: false };
const T = { ArrowLeft: 'sol', KeyA: 'sol', ArrowRight: 'sag', KeyD: 'sag', Space: 'zipla', ArrowUp: 'zipla', KeyW: 'zipla' };
addEventListener('keydown', e => { if (T[e.code]) { tus[T[e.code]] = 1; e.preventDefault(); } if (e.code === 'KeyR') { S.h.kx = S.h.ky = undefined; S.dogur(); } });
addEventListener('keyup', e => { if (T[e.code]) tus[T[e.code]] = 0; }); addEventListener('blur', () => { for (const k in tus) tus[k] = 0; });
document.querySelectorAll('[data-t]').forEach(b => { b.onpointerdown = e => { tus[b.dataset.t] = 1; b.setPointerCapture(e.pointerId); }; b.onpointerup = b.onpointercancel = () => { tus[b.dataset.t] = 0; }; b.oncontextmenu = e => e.preventDefault(); });

let oran = Number(soru.get('oran') ?? Math.min(devicePixelRatio, 1.5));
const boyutla = () => { renderer.setPixelRatio(oran); renderer.setSize(innerWidth, innerHeight); S.camera.aspect = innerWidth / innerHeight; S.camera.fov = S.camera.aspect < 1 ? 52 : 44; S.camera.updateProjectionMatrix();
  const b = renderer.getDrawingBufferSize(new THREE.Vector2()); S.boyutla?.(b.x, b.y); };
boyutla(); addEventListener('resize', boyutla);

const ad = ADIM ? liste[ADIM - 1].replace(/^\d+-|\.js$/g, '').replace(/-/g, ' ') : 'başlangıç';
document.getElementById('bilgi').innerHTML = `<a href="?adim=${Math.max(0, ADIM - 1)}">‹</a><span>${ADIM} · ${ad}</span><a href="?adim=${Math.min(liste.length, ADIM + 1)}">›</a>`;
const skor = document.getElementById('skor');

S.ilerle = dt => {                                        // sabit adım: 60 ve 144 Hz ekranda aynı zıplama
  g.x = (tus.sag ? 1 : 0) - (tus.sol ? 1 : 0); g.zipla = !!tus.zipla;
  for (S.kalan = (S.kalan ?? 0) + dt; S.kalan >= DT; S.kalan -= DT) S.adimla(g);
  S.kamera(S.h, dt); S.guncelle(S.h);
  const n = S.h.alinan.filter(Boolean).length, son = Math.abs(S.h.x - S.hedef[0]) < 1 && Math.abs(S.h.y - S.hedef[1]) < 1; if (son && !S.bitti) S.bitti = S.h.t;
  skor.textContent = S.bitti ? `Bitti! ${n}/${S.altin.length} altın, ${S.bitti.toFixed(1)} saniye. Baştan: R` : `${n}/${S.altin.length} altın`;
};
let once = 0, top = 0, say = 0;
if (!soru.has('dur')) renderer.setAnimationLoop(ms => { const dt = Math.min(.05, (ms - once) / 1000 || .016); top += ms - once; once = ms; S.ilerle(dt); S.ciz();
  if (++say === 90) { if (top / 90 > 24 && oran > .75 && !soru.has('oran')) { oran = Math.max(.75, oran * .8); boyutla(); } say = top = 0; } });   // yavaş cihazda çözünürlük düşer
S.hazir = true;
```
=== adimlar/liste.js ===
```js
// Her promptta buraya bir dosya adı eklenir. Sıra önemli.
export default [
];
```

S NESNESİNDE NE VAR (sonraki adımlar bunları kullanır)
- S.h: kahramanın bütün bilgisi (x, y, vx, vy, yerde, yon, t). Kopyalayıp geri yükleyebilirsin.
- S.fizik: yuru, zipla, cekim, tasi. Adımlar bu dört fonksiyonu değiştirir.
- S.sim: sabit adımda çalışan ekler, fn(h, girdi).  S.goster: her çizimden önce, fn(h, t).  S.once: çizimden hemen önce.
- S.malzeme('ad'): ortak malzeme. Adı "isik" ile başlayan ışık saçar, gölge almaz.
- S.yama(malzeme, 'ad', f): shader'a ekleme yapar. onBeforeCompile'a doğrudan yazma, önceki adımın yamasını silersin.
- HARITA: bölüm bir metin. # blok, o altın, B başlangıç, H hedef. Kendi bölümünü harf yazarak çizersin.

NASIL AÇILIR
Klasörde "python3 -m http.server 8000" çalıştır, tarayıcıda http://localhost:8000 aç. Dosyaya çift tıklamak olmaz, tarayıcı modülleri file:// adresinden yüklemez.

BİTTİ DEMEDEN ÖNCE KONTROL ET
1. Gri ve pembe damalı bloklar, sarı bir kutu görünüyor.
2. Kutu yerin içinden düşüyor ve yukarıda yeniden doğuyor. Bu adımda doğrusu bu.
3. Üstteki kutuda "0 · başlangıç" yazıyor. Adımlar eklendikçe oklarla önceki hâle dönülebilecek.
4. Konsolda hata yok.
````

</details>

## 1. Collision

**Yerin içinden düşmez.**

<img src="gorseller/k1.jpg" width="480" alt="Collision adımının sonucu">

<details>
<summary><b>Promptu aç</b></summary>

````text
GÖREV: Collision ekle. Kahraman yerin içinden düşmesin, duvardan geçmesin, tavana kafasını vursun.

TEKNİK ŞARTLAR
- Kahraman bir dikdörtgen: 0,8 m en, 1,1 m boy. Merkezi ayağının altı.
- Çarpışma haritadan okunur, blok başına nesne ya da fizik kütüphanesi yok.
- Önce x taşınır ve çözülür, SONRA y. İkisi birden taşınırsa kahraman blok birleşimlerine takılır.
- Hızlıyken adım bölünür: tek seferde en çok 0,4 m. Yoksa saniyede 60 metre düşen kahraman ince zemini bir karede atlar.
- Çarpınca kahraman geri itilmez, blok yüzeyine oturtulur ve o yöndeki hızı sıfırlanır.
- yerde bilgisi her adımda sıfırdan hesaplanır.

adimlar/01-collision.js dosyasını AYNEN oluştur, liste.js'e '01-collision.js' ekle:
```js
// Dikdörtgen ile kareli harita çarpışması. Önce x, sonra y taşınır: köşeye takılma ve duvara yapışma olmaz.
import { dolu, DT } from '../oyun.js';
const PAY = 1e-4;
export function kur(S) {
  const e = S.EN / 2, b = S.BOY;
  S.malzeme('kahraman').depthTest = true;                  // artık yerin arkasında kalan görünmez
  const degiyor = (x, y) => { for (let i = Math.floor(x - e + PAY); i <= Math.floor(x + e - PAY); i++) for (let j = Math.floor(y + PAY); j <= Math.floor(y + b - PAY); j++) if (dolu(i, j)) return true; return false; };
  S.degiyor = degiyor;
  S.fizik.tasi = h => {
    h.yerde = false; h.duvar = 0;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(h.vx), Math.abs(h.vy)) * DT / .4));      // hızlı giderken yolu böl: ince bloğun içinden geçmesin
    for (let i = 0; i < n; i++) {
      const dx = h.vx * DT / n, dy = h.vy * DT / n;
      if (dx) { if (!degiyor(h.x + dx, h.y)) h.x += dx; else { h.x = dx > 0 ? Math.floor(h.x + e + dx) - e : Math.ceil(h.x - e + dx) + e; h.duvar = Math.sign(dx); h.vx = 0; } }
      if (!degiyor(h.x, h.y + dy)) h.y += dy;
      else if (dy < 0) { h.y = Math.ceil(h.y + dy - PAY); if (h.vy < -3) { h.inis = h.t; h.inisHiz = -h.vy; } h.vy = 0; h.yerde = true; }                      // ayak yere bastı
      else { h.y = Math.floor(h.y + b + dy) - b; h.vy = 0; }                                    // kafa tavana vurdu
    }
  };
}
```

TUZAKLAR
- 0,0001 metrelik payı silme. Silersen kahraman yerde dururken yandaki bloğa değiyor sayılır ve yürüyemez.
- Üst üste binmeyi kısa eksenden iten yöntem (minimum penetration) kareli haritada kahramanı blok birleşimlerinde zıplatır. İki eksen ayrı çözülünce olmaz.
- Çarpışmayı three.js Raycaster ile yapma. Işın iki blok arasındaki boşluğa denk gelirse kahraman düşer.

KENDİ OYUNUNA EKLERKEN
Yapay zekâna şunu söyle: "Karakter hareketini iki eksende ayrı çöz, hızlıyken adımı böl, çarpınca yüzeye oturt ve o eksendeki hızı sıfırla." Unity'de Rigidbody2D için Collision Detection ayarı Continuous olsun. Godot'da CharacterBody2D ve move_and_slide bu işi yapar.

BİTTİ DEMEDEN ÖNCE KONTROL ET
1. Kahraman yere iniyor ve titremeden duruyor.
2. Basamağın yan yüzünde duruyor, içine girmiyor.
3. Zıplayınca çok yükseğe çıkıyor. Bu adımda doğrusu bu, 2. adım düzeltecek.
````

</details>

## 2. Gravity scale

**Zıplayınca uzaya gitmez.**

<img src="gorseller/k2.jpg" width="480" alt="Gravity scale adımının sonucu">

<details>
<summary><b>Promptu aç</b></summary>

````text
GÖREV: Gravity scale ekle. Zıplama uzaya gitmesin, düşüş balon gibi süzülmesin.

TEKNİK ŞARTLAR
- Yer çekimi tahminle seçilmez, istenen zıplamadan hesaplanır. Yükseklik 3,2 m, tepeye varış 0,40 sn.
  yer çekimi = 2 x yükseklik / süre² = 40 m/sn²
  zıplama hızı = 2 x yükseklik / süre = 16 m/sn
- Düşerken yer çekimi 1,9 katına çıkar. Zıplama tok hissettirir.
- Tuş erken bırakılırsa 2,6 katına çıkar. Kısa basış kısa zıplama, uzun basış uzun zıplama.
- En yüksek düşüş hızı 24 m/sn.
- Zıplama yalnız yerdeyken ve tuşa YENİ basılınca olur. Basılı tutmak sektirmez.

adimlar/02-gravity-scale.js dosyasını AYNEN oluştur, liste.js'e '02-gravity-scale.js' ekle:
```js
// Zıplama tahminle değil formülle: "3,2 metre çıksın, tepeye 0,40 saniyede varsın" de, yer çekimi ve hız kendiliğinden çıksın.
import { DT } from '../oyun.js';
export const ZIPLA = { boy: 3.2, tepe: .40, inis: 1.9, kesik: 2.6, enHizli: 24 };
export function kur(S) {
  const Z = S.ZIPLA = ZIPLA, G = 2 * Z.boy / Z.tepe ** 2, V = 2 * Z.boy / Z.tepe; S.ziplaHiz = V;        // G = 40 m/sn2, V = 16 m/sn
  S.fizik.atla = h => { h.vy = V; h.yerde = false; h.kalkis = h.t; };
  S.fizik.zipla = (h, g) => { if (g.zipla && !h.zipla && h.yerde) S.fizik.atla(h); };                    // yalnız yerdeyken ve tuşa YENİ basınca
  S.fizik.cekim = (h, g) => {
    const k = h.vy < 0 ? Z.inis : !g.zipla ? Z.kesik : 1;                                              // düşerken ağır, tuş erken bırakılınca kısa zıplama
    h.vy = Math.max(-Z.enHizli, h.vy - G * k * DT);
  };
}
```

TUZAKLAR
- Gerçek yer çekimi (9,81) platform oyununda ay yürüyüşü gibi durur. 40 abartı değil.
- Yer çekimini değiştirip zıplama hızını eski bırakma. İkisi aynı formülden çıkar, birlikte değişir.
- Hıza ekleme yaparken adım süresiyle (DT) çarpmayı unutma. Unutursan zıplama ekranın hızına bağlı olur.

KENDİ OYUNUNA EKLERKEN
"Zıplama 3,2 metre çıksın, tepeye 0,40 saniyede varsın. Yer çekimini ve ilk hızı bundan hesapla. Düşerken 1,9 kat, tuş bırakılınca 2,6 kat uygula" de ve sayıları kendi karakterinin boyuna göre değiştir. Karakterin boyunun 2 ile 3 katı arası iyi bir zıplamadır.

BİTTİ DEMEDEN ÖNCE KONTROL ET
1. Tuşa uzun basınca yaklaşık 3 blok yükseliyor, 0,4 saniyede tepeye varıp daha hızlı iniyor.
2. Tuşa dokunup bırakınca belirgin biçimde alçak zıplıyor.
3. Tuşu basılı tutunca kahraman kendiliğinden sekmiyor.
````

</details>

## 3. Coyote time

**Kenarda geç kalanı affeder.**

<img src="gorseller/k3.jpg" width="480" alt="Coyote time adımının sonucu">

<details>
<summary><b>Promptu aç</b></summary>

````text
GÖREV: Coyote time ekle. Oyuncu kenardan bir an geç zıplasa da oyun kabul etsin. "Bastım ama zıplamadı" hissi bitsin.

TEKNİK ŞARTLAR
- Coyote time: kenardan ayrıldıktan sonra 0,12 saniye daha zıplama hakkı.
- Jump buffer: yere inmeden en çok 0,12 saniye önce basılan tuş unutulmaz, iner inmez zıplatır.
- İki hak da zıplama anında silinir.
- Süre kare sayısıyla değil saniyeyle ölçülür.

adimlar/03-coyote-time.js dosyasını AYNEN oluştur, liste.js'e '03-coyote-time.js' ekle:
```js
// Oyuncu kenardan bir an geç zıplar, suçu oyuna atar. Bu iki küçük pay o anı affeder.
export const COYOTE = .12, TAMPON = .12;                  // saniye. Kenardan sonra zıplama hakkı · yere inmeden basılan tuşu hatırlama
export function kur(S) {
  S.fizik.zipla = (h, g) => {
    if (h.yerde) h.sonYer = h.t;
    if (g.zipla && !h.zipla) h.sonTus = h.t;
    if (h.t - (h.sonTus ?? -9) <= TAMPON && h.t - (h.sonYer ?? -9) <= COYOTE) {
      h.affetti = !h.yerde && h.t - h.sonYer > .02 ? h.t : h.affetti;
      S.fizik.atla(h); h.sonTus = h.sonYer = -9;             // ikisini de sil: yoksa havada ikinci kez zıplar
    }
  };
  S.dogdu = h => { h.sonYer = h.sonTus = -9; };
}
```

TUZAKLAR
- Zıplayınca iki sayacı da sıfırlamazsan kahraman havada ikinci kez zıplar.
- 0,20 saniyenin üstüne çıkma. Oyuncu boşlukta yürüdüğünü fark eder.
- Kahraman yeniden doğunca sayaçlar da sıfırlanmalı (S.dogdu). Yoksa ölmeden önce basılan tuş onu zıplatır.

KENDİ OYUNUNA EKLERKEN
"Son yerde olunan zamanı ve zıplama tuşuna son basılan zamanı sakla. İkisi de 0,12 saniyeden yeniyse zıplat, sonra ikisini de sil" de. Her motorda aynı mantıkla çalışır.

BİTTİ DEMEDEN ÖNCE KONTROL ET
1. Kenardan çıktıktan hemen sonra basınca zıplıyor.
2. İyice düştükten sonra basınca zıplamıyor.
3. İnmeden hemen önce basılan tuş, iner inmez zıplatıyor.
4. Havada ikinci zıplama yok.
````

</details>

## 4. Squash and stretch

**Kutu canlanır.**

<img src="gorseller/k4.jpg" width="480" alt="Squash and stretch adımının sonucu">

<details>
<summary><b>Promptu aç</b></summary>

````text
GÖREV: Squash and stretch ekle. Sarı kutu canlansın: yere inince ezilsin, zıplarken uzasın, koşarken adım atsın, gözünü kırpsın.

TEKNİK ŞARTLAR
- Ezilme elle çizilmiş kare değil, bir yaydan çıkar: sertlik 460, sönüm 17. İniş hızı yayı bastırır, kalkış uzatır.
- Hacim korunur. Boy e kat olunca en, 1 / karekök(e) kat olur. Bu olmazsa karakter ezilmiş değil küçülmüş görünür.
- Ezilme ayaktan başlar: ölçeğin merkezi yerde, gövdenin ortasında değil.
- Çarpışma kutusu HİÇ değişmez, yalnız görüntü ezilir.
- Kırmızı bandın ucu 8 noktalı Verlet ip. Rüzgâr ve hızla kendisi savrulur.
- Yere inişte 14 toz bulutu, 0,45 saniye.

adimlar/04-squash-and-stretch.js dosyasını AYNEN oluştur, liste.js'e '04-squash-and-stretch.js' ekle:
```js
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
```

TUZAKLAR
- Çarpışma kutusunu da ezersen kahraman inerken yere gömülür ya da bloklara takılır.
- Yay ekran karesiyle değil sabit fizik adımıyla ilerler. Yoksa yavaş bilgisayarda patlar.
- Oran en çok yüzde 45. Fazlası karakteri lastiğe çevirir.

KENDİ OYUNUNA EKLERKEN
"Karakterin görüntüsünü çarpışma kutusundan ayır. Görüntüye yaylı bir ölçek ver: iniş hızı bastırsın, kalkış uzatsın, hacim korunsun, merkez ayakta olsun" de. Tek kutuya bile uygulasan canlanır.

BİTTİ DEMEDEN ÖNCE KONTROL ET
1. Yüksekten inince belirgin eziliyor, bir iki kez yaylanıp duruyor.
2. Dururken hafifçe nefes alıyor, arada göz kırpıyor.
3. Dönünce yüz de dönüyor, bant arkada kalıyor.
````

</details>

## 5. Tileset

**Gri bloklar tapınağa dönüşür.**

<img src="gorseller/k5.jpg" width="480" alt="Tileset adımının sonucu">

<details>
<summary><b>Promptu aç</b></summary>

````text
GÖREV: Tileset ekle. Gri bloklar çimenli, taş örgülü bir tapınağa dönüşsün. Harita ve çarpışma AYNEN kalsın.

TEKNİK ŞARTLAR
- Autotile: her blok dört komşusuna bakar ve parçasını seçer. Üstü açıksa çimenli döşeme, yanı açıksa köşe taşı, altı açıksa sarkık kaya, ortadaysa taş duvar.
- Bütün parçalar 1 x 1 metreye oturur. Görüntü ne kadar taşarsa taşsın yürünen yüzey tam blok üstünde kalır.
- Taşların kenarı pahlı (5-6 cm). Işığı kenar yakalar, keskin kutu plastik durur.
- Taş dokusu kodla üretilir ve üç yönden giydirilir (triplanar), böylece dikiş izi olmaz. Yosun yalnız yukarı bakan yerde çıkar.
- Aşağı indikçe taş koyulaşır, bölüm yere oturur.
- Açılışta soldan sağa bir dalga geçer, bloklar takla atarak dönüşür.

doku.js ve adimlar/05-tileset.js dosyalarını AYNEN oluştur, liste.js'e '05-tileset.js' ekle:
=== doku.js ===
```js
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
```
=== adimlar/05-tileset.js ===
```js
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
```

TUZAKLAR
- Her bloğa ayrı mesh verme. Yüzlerce çizim çağrısı telefonu yorar. Burada aynı malzemeler tek ağda birleşir.
- Süsleri (sütun, ot, sarmaşık) yürüme çizgisine koyma. Kahramanın önünü kapatır, oyuncu onları engel sanır.
- Rastgele taş dizilişi her karede değil bir kez, tohumla seçilir.

KENDİ OYUNUNA EKLERKEN
"Seviye haritama dokunma. Her karonun dört komşusuna bakıp üst, köşe, duvar ve alt parçasını seçen bir autotile kur. Çarpışma eski karolardan gelsin" de. 2 boyutlu oyunda aynı kural 16 karelik bir çizimle çalışır. Unity'de adı Rule Tile, Godot'da Terrain.

BİTTİ DEMEDEN ÖNCE KONTROL ET
1. Açılışta gri bloklar soldan sağa taşa dönüyor.
2. Kahraman çimenin üstünde duruyor, içine gömülmüyor.
3. Eskiden atlanabilen her boşluk yine atlanıyor.
4. Altınlar dönüyor ve alınınca kayboluyor.
````

</details>

## 6. Parallax

**Arkası kilometrelerce uzar.**

<img src="gorseller/k6.jpg" width="480" alt="Parallax adımının sonucu">

<details>
<summary><b>Promptu aç</b></summary>

````text
GÖREV: Parallax ekle. Düz mavi arka plan gitsin, yerine kilometrelerce uzanan bir dünya gelsin.

TEKNİK ŞARTLAR
- Arka plan resim değil. Beş katman, her biri gerçek uzaklığında durur. Yakındaki hızlı, uzaktaki yavaş kayar, bunu perspektif kendisi yapar.
  1. Bölümün hemen arkası: yıkık kemerler, ağaçlar, kayalar (4-15 m)
  2. Vadiyi geçen su kemeri ve şelaleler
  3. Teraslı uçurumlar ve dere yatağı, 46 m aşağıda
  4. Sıradağlar (700 m ve ötesi)
  5. Gök kubbesi ve kabarık bulutlar
- Hava perspektifi: uzaklaştıkça renk göğün o yöndeki rengine karışır. Düz gri sis değil.
- Vadi 480 metrede bir kendini tekrar eder ve dikişsiz birleşir. 9. adımda sonsuza kadar kayacak.
- 2700 ağaç InstancedMesh ile, birkaç çizim çağrısında çizilir.

gok.js ve adimlar/06-parallax.js dosyalarını AYNEN oluştur, liste.js'e '06-parallax.js' ekle:
=== gok.js ===
```js
// Gök rengi tek yerde: kubbe, sis, ortam ışığı ve su aynı fonksiyonu kullanır, bu yüzden birbirine oturur.
import * as THREE from 'three';
export const GOK = { tepe: '#2c6aa6', orta: '#7fb2cf', ufuk: '#f2d2a4', gunes: '#ffb765' };
export const gokU = S => S.gokU ??= { uGun: { value: S.gunesYon }, uTepe: { value: new THREE.Color(GOK.tepe) }, uOrta: { value: new THREE.Color(GOK.orta) }, uUfuk: { value: new THREE.Color(GOK.ufuk) }, uGunR: { value: new THREE.Color(GOK.gunes) }, uHdr: { value: 1 }, uSis: { value: 1 }, uTabaka: { value: 1 }, uUzak: { value: 300 }, uDuz: { value: 0 }, uGokT: S.zaman };
export const GOK_GLSL = `uniform vec3 uGun, uTepe, uOrta, uUfuk, uGunR; uniform float uHdr, uSis, uTabaka, uUzak, uDuz, uGokT;
  vec3 gokRenk(vec3 d) { float y = max(d.y, 0.), m = max(dot(d, uGun), 0.);
    vec3 c = mix(uUfuk, uOrta, smoothstep(0., .22, y)); c = mix(c, uTepe, smoothstep(.12, .75, y));
    c = mix(c, c * vec3(.72, .86, 1.02), .55 * smoothstep(.3, -.8, dot(d, uGun)));                                 // güneşin tersi daha soğuk
    return mix(c + uGunR * (.55 * pow(m, 6.) + .45 * pow(m, 40.)) * mix(1., uHdr, .6), vec3(.238, .468, .823), uDuz); }                 // uDuz = 1: önceki adımın düz mavisi
  vec3 havaKat(vec3 renk, vec3 p) {                                                                               // uzaklık + vadide biriken sis
    vec3 v = p - cameraPosition; float d = length(v); v /= max(d, .001);
    float uz = 1. - exp(-pow(d / uUzak, 1.25));
    float a = max(cameraPosition.y + 46., 0.) / 15., b = max(p.y + 46., 0.) / 15., k = a - b, yo = abs(k) < .01 ? exp(-a) : (exp(-b) - exp(-a)) / k;   // yükseklik sisinin yol integrali
    float ta = 1. - exp(-d * yo * .0042 * uTabaka);
    vec3 g = gokRenk(normalize(vec3(v.x, max(v.y, 0.) * .6 + .05, v.z))) * uHdr;
    g = mix(g, g * vec3(.70, .86, 1.04), .75 * (1. - ta) * smoothstep(.9, -.2, dot(v, uGun)));                            // güneşten uzak yönde pus mavileşir: katmanlar ayrışır
    return mix(renk, g * mix(.74, .92, ta), clamp(1. - (1. - uz) * (1. - ta * .93), 0., .985) * uSis); }`;
```
=== adimlar/06-parallax.js ===
```js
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
```

TUZAKLAR
- Sis ton eşlemeden ÖNCE eklenir. Sonra eklersen uzak dağlar gökten ayrı bir renkte kalır.
- Bir düzlemi elle yatırınca yüzleri ters döner ve arazi simsiyah görünür. Kodda ters() bunu düzeltiyor, silme.
- Kameranın uzak sınırı 9000 m. Kısaltırsan dağlar yok olur.
- Arka planı kahraman kadar canlı ve zıt renkli yapma. Göz kahramanı kaybeder.

KENDİ OYUNUNA EKLERKEN
"Arka planı en az dört katmana böl. Her katman uzaklığına göre yavaş kaysın, uzaklaştıkça solup gök rengine yaklaşsın" de. 2 boyutlu oyunda katman hızları için 0,8 / 0,5 / 0,25 / 0,08 iyi bir başlangıçtır.

BİTTİ DEMEDEN ÖNCE KONTROL ET
1. Koşunca kemerler hızlı, uçurumlar yavaş, dağlar neredeyse hiç kaymıyor.
2. Uzak dağların dibi gökle yumuşakça birleşiyor.
3. Sarı kahraman hemen bulunuyor.
````

</details>

## 7. Global illumination

**Işık her köşeye sızar.**

<img src="gorseller/k7.jpg" width="480" alt="Global illumination adımının sonucu">

<details>
<summary><b>Promptu aç</b></summary>

````text
GÖREV: Global illumination ekle. Işık yalnız çarptığı yeri değil, sektiği yeri de aydınlatsın. Gölgeler siyah değil renkli olsun.

TEKNİK ŞARTLAR
- Bölümün içine 28 x 6 x 3 = 504 ışık sondası dizilir (LightProbeGridWebGL). Her biri çevresinden geçen ışığı ve rengini kaydeder. İki tur pişer: ikinci tur sekmiş ışığı da görür.
- Pişirme kare başına 24 sondayla yayılır, açılış donmaz.
- Pişerken manzara gizlenir. 1,2 milyon üçgeni binlerce kez çizmek dakikalar sürer.
- Tek güneş, sıcak ton, şiddet 6,2. Gölge haritası 4096, yalnız kameranın çevresindeki 17 metre.
- HDR zincir sırası: sahne, ışık huzmesi, bloom (eşik 1,35, güç 0,22), ton eşleme, renk ayarı.
- Renk ayarı: gölgeler petrol mavisine, ışıklar altına kayar.

adimlar/07-global-illumination.js dosyasını AYNEN oluştur, liste.js'e '07-global-illumination.js' ekle:
```js
// Global illumination: ışık yalnız çarptığı yeri değil, sektiği yeri de aydınlatır. Bölümün içine dizilen yüzlerce sonda, geçen ışığı ve rengini kaydeder.
import * as THREE from 'three';
import { LightProbeGridWebGL } from 'three/addons/lighting/LightProbeGridWebGL.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { gokU, GOK_GLSL } from '../gok.js';

export function kur(S) {
  const { renderer: r, scene, camera } = S, u = gokU(S); u.uHdr.value = 1.55;
  // ---- güneş: sıcak, güçlü, gölgeli. Eski düz ışıklar gider
  S.isiklar.forEach(l => scene.remove(l)); scene.remove(S.ortam);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const g = new THREE.DirectionalLight('#ffd9a6', 6.2); g.castShadow = true; g.shadow.mapSize.set(4096, 4096); g.shadow.bias = -.0004; g.shadow.normalBias = .04; g.shadow.radius = 2.2; scene.add(g, g.target); S.isiklar = [g];
  S.golgeOdak = new THREE.Vector3(); S.golgeR = 17;
  const golge = (o, R) => { const c = g.shadow.camera; Object.assign(c, { left: -R, right: R, top: R, bottom: -R, near: 1, far: R * 6 + 60 }); c.updateProjectionMatrix(); g.target.position.copy(o); g.position.copy(o).addScaledVector(S.gunesYon, R * 3 + 30); g.target.updateMatrixWorld(); g.updateMatrixWorld(); };
  S.once.push(h => { if (!S.golgeElle) S.golgeOdak.set(h.cx ?? h.x, h.cy ?? h.y, -2); g.shadow.normalBias = .04 * S.golgeR / 17; golge(S.golgeOdak, S.golgeR); });
  S.herMalzeme(m => { m.shadowSide = THREE.DoubleSide; });

  // ---- gökten gelen ışık: aynı gök fonksiyonundan küçük bir ortam haritası (yansıma + sondaların dışında kalan yer)
  const os = new THREE.Scene(); os.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 d; ${GOK_GLSL} void main() { vec3 y = normalize(d); gl_FragColor = vec4(mix(gokRenk(y), vec3(.40, .34, .24), smoothstep(.02, -.18, y.y)) * uHdr, 1.); }` })));
  const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(os, .02).texture; scene.environmentIntensity = .62;

  // ---- sondalar: 28 x 6 x 3 = 504 nokta. Her biri 6 yöne 8 x 8 piksellik minik fotoğraf çeker; ikinci turda sekmiş ışığı da görür
  const s = S.sondalar = new LightProbeGridWebGL(56, 15, 12, 28, 6, 3); s.position.set(1.5, 2, -4); scene.add(s);
  const isikGok = new THREE.Mesh(os.children[0].geometry, os.children[0].material); isikGok.scale.setScalar(10); isikGok.visible = false; scene.add(isikGok);
  S.pisir = (bas = 0, adet = 504, tur = 0) => {                                       // yalnız yakındaki şeyler: 1,2 milyon üçgenlik manzarayı binlerce kez çizmek dakikalar sürer
    const gizli = [S.govde, S.kubbe, S.manzara, S.daglar, S.dev, ...(S.darbeli ?? []), ...S.altinMesh].filter(o => o?.visible), e = scene.environment, d = S.dalga?.value, R = S.golgeR;
    scene.traverse(o => { if (o.isMesh && o.visible && /yaprak|toz/.test(o.material.name)) gizli.push(o); }); gizli.forEach(o => { o.visible = false; }); scene.environment = null; isikGok.visible = true; if (S.dalga) S.dalga.value = 1e4; golge(new THREE.Vector3(1.5, 2, -3), 32); const yy = S.yakin?.position.y, dz = u.uDuz.value; if (S.yakin) S.yakin.position.y = 0; u.uDuz.value = 0;
    s.bake(r, scene, { cubemapSize: 8, near: .05, far: 900, start: bas, count: adet, pass: tur });
    gizli.forEach(o => { o.visible = true; }); isikGok.visible = false; scene.environment = e; if (S.dalga) S.dalga.value = d; S.golgeR = R; if (S.yakin) S.yakin.position.y = yy; u.uDuz.value = dz; scene.updateMatrixWorld(true);
  };
  let sira = 0; S.once.push(() => { if (S.pisti || sira >= 1008) return; S.pisir(sira % 504, 24, Math.floor(sira / 504)); sira += 24; });      // kare başına 24 sonda: açılış donmaz, ışık bir saniyede yayılır
  s.intensity = .85;
  // sonda kutusunun içindeki yüzey ortam haritasının YAYGIN ışığını almasın: yoksa gök iki kez sayılır, köşeler kararmaz
  const kutu = { uK0: { value: new THREE.Vector3(1.5 - 28, -6, -10) }, uK1: { value: new THREE.Vector3(1.5 + 28, 10, 2) }, uGI: { value: 1 } }; S.gi = kutu.uGI;
  S.herMalzeme(m => { if (m.isMeshBasicMaterial) return; S.yama(m, 'gi', sh => { Object.assign(sh.uniforms, kutu); S.dunya(sh);
    sh.fragmentShader = 'uniform vec3 uK0, uK1;\n' + sh.fragmentShader.replace('#include <lights_fragment_maps>', THREE.ShaderChunk.lights_fragment_maps.replace('irradiance += getIBLIrradiance( geometryNormal );',
      `{ vec3 a = smoothstep(uK0, uK0 + 1.5, vDunya) * smoothstep(uK1, uK1 - 1.5, vDunya); irradiance += getIBLIrradiance( geometryNormal ) * mix(1., .26, a.x * a.y * a.z); }`)); }); });

  for (const ad of ['kahraman', 'atki', 'eldiven', 'bot']) S.yama(S.malzeme(ad), 'dolgu', sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * .22;'); });   // kahraman gölgede de okunsun

  // ---- HDR görüntü: ışıma, ışık huzmesi, ton eşleme
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = .92;
  const c = S.composer = new EffectComposer(r, new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: 4 })); c.setPixelRatio(1);
  const huzme = S.huzme = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uG: { value: new THREE.Vector3() }, uGuc: { value: .16 }, uE: { value: 1 } }, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 v; uniform sampler2D tDiffuse; uniform vec3 uG; uniform float uGuc, uE; float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      void main() { vec3 c = clamp(texture2D(tDiffuse, v).rgb, 0., 24.), t = vec3(0.); vec2 d = (uG.xy - v) / 28. * .75; float k = h(gl_FragCoord.xy); vec2 p = v + d * k; float w = 1., W = 0.;      // güneşe doğru 28 adım: parlak gök, kenarların arasından taşar
        for (int i = 0; i < 28; i++) { vec3 q = clamp(texture2D(tDiffuse, clamp(p, .001, .999)).rgb, 0., 6.); t += max(q - 1.05, 0.) * w; W += w; w *= .955; p += d; }
        gl_FragColor = vec4(c + t / W * uGuc * uG.z * vec3(1.25, 1., .72) * 5., 1.); }` });
  c.addPass(new RenderPass(scene, camera)); c.addPass(huzme); S.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .22, .75, 1.35); c.addPass(S.bloom); c.addPass(new OutputPass());
  const renk = S.renk = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uT: S.zaman }, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 v; uniform sampler2D tDiffuse; uniform float uT; void main() { vec3 c = texture2D(tDiffuse, v).rgb; float l = dot(c, vec3(.2126, .7152, .0722));
      c += vec3(-.022, .006, .030) * (1. - smoothstep(0., .45, l)) + vec3(.030, .008, -.022) * smoothstep(.45, 1., l); c = mix(vec3(l), c, 1.10); c = (c - .45) * 1.05 + .455;               // gölge petrol, ışık altın
      c *= 1. - .22 * smoothstep(.35, .95, length((v - .5) * vec2(.95, 1.1)) * 1.25); gl_FragColor = vec4(clamp(c, 0., 1.), 1.); }` }); c.addPass(renk);
  S.boyutla = (w, h) => { c.setSize(w, h); huzme.uniforms.uE.value = w / h; }; S.ciz = () => c.render();
  const q = new THREE.Vector3(); S.once.push(() => { q.copy(S.gunesYon).multiplyScalar(1000).add(camera.position).project(camera); const on = camera.getWorldDirection(new THREE.Vector3()).dot(S.gunesYon); huzme.uniforms.uG.value.set(q.x * .5 + .5, q.y * .5 + .5, THREE.MathUtils.smoothstep(on, -.05, .45)); });
  S.herMalzeme(m => S.yama(m, 'tavan', sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb = clamp(gl_FragColor.rgb, 0., 24.);\n#include <tonemapping_fragment>'); }));

  // ---- havada süzülen, ışığı yakalayan toz zerreleri
  const n = 260, tz = new THREE.InstancedMesh(new THREE.CircleGeometry(.022, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3.9, 2.4), transparent: true, opacity: .75, depthWrite: false }), n), M = new THREE.Matrix4(); tz.frustumCulled = false; scene.add(tz);
  S.goster.push((h, t) => { const X = h.cx ?? h.x, Y = h.cy ?? h.y; for (let i = 0; i < n; i++) { const a = i * .618034 % 1, b = i * .7548777 % 1, d = i * .5698403 % 1, w = (v, m) => ((v % m) + m) % m, x = X - 9 + w(a * 18 + t * (.25 + .3 * b) - X, 18), y = Y - 7 + w(b * 15 + Math.sin(t * .6 + i) * .4 + t * .12 - Y, 15), k = .35 + .6 * Math.max(0, Math.sin(t * 1.6 + i * 2.4)); M.makeScale(k, k, k).setPosition(x, y, -6 + d * 11); tz.setMatrixAt(i, M); } tz.instanceMatrix.needsUpdate = true; });
}
```

TUZAKLAR
- Sondaların içindeki yüzey ortam haritasının yaygın ışığını da alırsa gök iki kez sayılır, köşeler kararmaz ve sahne düzleşir. Kod bunu kapatıyor, silme.
- Güneş dar ve uzak bir kutuyla gölge verir. Kutuyu bütün dünyaya açarsan gölge basamak basamak olur.
- Bloom eşiğini 1'in altına indirme. Taş duvar bile parlar, ekran süt gibi olur.
- Bu adımdan sonra çizim S.ciz ile yapılır. renderer.render çağırırsan bütün etkiler kaybolur.

KENDİ OYUNUNA EKLERKEN
Motorun hazır aracını adıyla iste. Unity: Adaptive Probe Volumes. Unreal: Lumen. Godot: SDFGI ya da VoxelGI. "Tek güçlü güneş, sekmiş ışık açık, ortam ışığı kısık" de. Eski düz ortam ışığını kısmazsan fark görünmez.

BİTTİ DEMEDEN ÖNCE KONTROL ET
1. Açılıştan bir iki saniye sonra kemer altları ve kaya dipleri renkli ışıkla doluyor.
2. Çimenin yanındaki taş hafif yeşile çalıyor.
3. Kahramanın gölgesi yere düşüyor, kenarı titremiyor.
4. Yavaşsa adresin sonuna ?oran=1 ekle.
````

</details>

## 8. Screen shake

**Yer sarsılır.**

<img src="gorseller/k8.jpg" width="480" alt="Screen shake adımının sonucu">

<details>
<summary><b>Promptu aç</b></summary>

````text
GÖREV: Screen shake ekle. Bölümün altında ağır bir şey yürüyor, her adımı ekranda hissedilsin.

TEKNİK ŞARTLAR
- Kamera rastgele zıplatılmaz. Her darbe "travma" ekler, travma kendi söner (saniyede 3,6), sarsıntı travmanın KARESİYLE büyür. Küçük darbe hissedilmez, büyük darbe vurur.
- En çok 34 cm yatay, 46 cm dikey, 0,022 radyan dönme.
- Titreşim sürekli bir gürültüden gelir (üç sinüs), kareden kareye zar atmaz.
- 1,2 saniyede bir ayak sesi ağırlığında darbe, dört adımın gücü farklı.
- Yalnız kamera sallanmaz, dünya da tepki verir: çakıllar zıplar, kemerlerden taş düşer, toz kalkar, kahraman esner.

adimlar/08-screen-shake.js dosyasını AYNEN oluştur, liste.js'e '08-screen-shake.js' ekle:
```js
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
```

TUZAKLAR
- Math.random ile sallama. Sallantı değil titreme olur ve göz yorar.
- Sarsıntıyı kameranın gerçek konumuna ekleyip bırakma, kamera zamanla kayar. Çizimden hemen önce eklenir, takip hesabı ondan habersizdir.
- Dikey ekranda ölçüleri büyütme, mide bulandırır.
- Sarsıntıyı kapatan bir ayar koy. S.sarsGuc = 0 bu işi görür.

KENDİ OYUNUNA EKLERKEN
"Travma tabanlı kamera sarsıntısı kur: darbe 0 ile 1 arası travma eklesin, sarsıntı travmanın karesi olsun, saniyede 3,6 hızla sönsün" de. Küçük iniş 0,2, patlama 0,8 iyi bir başlangıçtır.

BİTTİ DEMEDEN ÖNCE KONTROL ET
1. 1,2 saniyede bir yer vuruyor, arada kamera duruluyor.
2. Çakıllar vuruşla aynı anda zıplıyor.
3. Sarsıntı varken de zıplamak kolay, kahraman ekrandan çıkmıyor.
````

</details>

## 9. Inverse kinematics

**Meğer bir devin sırtında koşuyormuş.**

<img src="gorseller/k9.jpg" width="480" alt="Inverse kinematics adımının sonucu">

<details>
<summary><b>Promptu aç</b></summary>

````text
GÖREV: Inverse kinematics ekle. Bölümün, yürüyen dev bir taş yaratığın sırtı olduğu ortaya çıksın. Ayakları engebeli zemine otursun, eli uçurumdan düşen oyuncuyu yakalayıp geri atsın.

TEKNİK ŞARTLAR
- İki kemikli IK: omuz ve ayak hedefi verilir, dirseğin yeri kosinüs teoremiyle bulunur. Döngü yok, tek hesap.
- Dirseğin hangi yana büküleceğini ayrı bir kutup yönü belirler.
- Yürüyüş 4,8 saniyede bir tur, saniyede 5 metre. Ayak sürenin yüzde 70'inde yerdedir ve o sırada dünyada SABİT durur, gövde üstünden geçer.
- Ayağın yüksekliği arazinin o noktadaki yüksekliğidir. 8. adımdaki sarsıntı tam ayak bastığında olur.
- Dünya ilerler, bölüm yerinde kalır: manzara geriye kayar. Böylece fizik hiç bozulmaz.
- Baş oyuncuya döner, göz bebekleri biraz daha fazla döner.
- Uçurumdan düşeni el yakalar, 0,9 saniye tutar ve yukarı atar.

adimlar/09-inverse-kinematics.js dosyasını AYNEN oluştur, liste.js'e '09-inverse-kinematics.js' ekle:
```js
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
```

TUZAKLAR
- Hedef iki kemiğin toplam boyundan uzaksa üçgen kurulmaz ve bacak kaybolur (NaN). Kod uzaklığı sınırlıyor, silme.
- Kemiğin eksenlerini sağ el kuralına göre kur. Biri ters olursa bacaklar gövdeden kopar.
- Kutup yönü kemikle aynı doğruya gelirse diz bir karede ters döner.
- Ayağı gövdeyle birlikte taşıma. Yerde kayan ayak devin bütün ağırlığını öldürür.

KENDİ OYUNUNA EKLERKEN
"Ayaklar için iki kemikli IK kur. Ayak yerdeyken dünyada sabit kalsın, hedef yüksekliği zeminden okunsun, diz için kutup yönü ver" de. Unity: Two Bone IK Constraint. Unreal: Two Bone IK. Godot 4: TwoBoneIK3D.

BİTTİ DEMEDEN ÖNCE KONTROL ET
1. C tuşu kamerayı geri çekiyor, dev bütün boyuyla görünüyor ve yürüyor.
2. Yere basan ayak kaymıyor, sarsıntı tam o anda geliyor.
3. Ortadaki uçuruma atlayınca el yakalıyor ve seni yukarı fırlatıyor.
4. Sağdaki hedefe varınca kamera kendiliğinden geri çekiliyor.
````

</details>

## Takılırsan

- **Ekran siyah:** Tarayıcı konsolundaki ilk kırmızı satırı kopyala, "Yalnız bu hatayı düzelt, başka dosyaya dokunma" de.
- **Yapay zekâ kodu kısalttı:** "Dosyayı prompttaki hâliyle, eksiksiz yeniden yaz" de. Ya da dosyayı `oyun` klasöründen kopyala.
- **Yavaş:** Adresin sonuna `?oran=1` ekle. Yetmezse 7. adımda gölge haritasını 4096 yerine 2048 yap.
- **Yalnız ilk adımları istiyorsun:** Adresin sonuna `?adim=4` ekle, ilk dört adımla açılır.
- **Bir adım istemiyorsun:** 3, 4 ve 7. adımlar atlanabilir, denendi. Devi istemiyorsan 8'de dur. Öbürleri birbirine bağlı, sırayla dursun.

Instagram: [instagram.com/emreileai](https://instagram.com/emreileai)
