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
