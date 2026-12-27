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
