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
