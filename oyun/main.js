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
