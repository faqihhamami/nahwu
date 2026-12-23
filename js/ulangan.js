/* Pengulangan berjarak (1, 3, 7, 14, 30 hari) dan peta kelemahan (10 jawaban terakhir per keterampilan). */
(function (NS) {
  const JARAK = [1, 3, 7, 14, 30];
  const hari = (t = new Date()) => Math.floor((t.getTime() - t.getTimezoneOffset() * 60000) / 86400000);
  NS.ulangan = {
    JARAK, hari,
    catat(s, benar) {
      const d = NS.simpan.d, kini = hari(), u = d.ulangan[s.id];
      if (!u) d.ulangan[s.id] = { kotak: 0, jatuh: kini + JARAK[0] };
      else if (!benar) { u.kotak = 0; u.jatuh = kini + JARAK[0]; }
      else if (u.jatuh <= kini) { u.kotak = Math.min(u.kotak + 1, JARAK.length - 1); u.jatuh = kini + JARAK[u.kotak]; }
      s.keterampilan.forEach(k => { d.keterampilan[k] = [...(d.keterampilan[k] || []), benar ? 1 : 0].slice(-10); });
      const h = d.harian;
      if (h.hari !== kini) { h.beruntun = h.hari === kini - 1 ? h.beruntun + 1 : 1; h.hari = kini; }
      NS.simpan.tulis();
    },
    beruntun() { const h = NS.simpan.d.harian; return h.hari >= hari() - 1 ? h.beruntun : 0; },
    jatuhTempo() { const k = hari(); return Object.entries(NS.simpan.d.ulangan).filter(([, u]) => u.jatuh <= k).sort((a, b) => a[1].jatuh - b[1].jatuh).map(([i]) => i); },
    berikutnya() { const k = Object.values(NS.simpan.d.ulangan).map(u => u.jatuh); return k.length ? Math.min(...k) - hari() : null; },
    peta() {
      return Object.entries(NS.simpan.d.keterampilan).map(([id, a]) => ({ id, n: a.length, persen: Math.round(a.reduce((x, y) => x + y, 0) / a.length * 100) })).sort((a, b) => a.persen - b.persen);
    }
  };
})(window.NS);
