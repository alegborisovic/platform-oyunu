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
