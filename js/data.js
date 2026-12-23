/* Memuat JSON. Versi satu file memakai window.__DATA__; versi folder memakai fetch. */
(function (NS) {
  const simpanan = {};
  NS.muat = function (nama) {
    if (window.__DATA__) return window.__DATA__[nama] ? Promise.resolve(window.__DATA__[nama]) : Promise.reject(new Error(nama));
    return simpanan[nama] || (simpanan[nama] = fetch(`data/${nama}.json`).then(r => {
      if (!r.ok) throw new Error(`${nama}: ${r.status}`);
      return r.json();
    }).catch(e => { delete simpanan[nama]; throw e; }));
  };
  NS.muatLevel = n => NS.muat('level-' + String(n).padStart(2, '0'));
  NS.infoLevel = n => NS.indeks.level.find(l => l.id === n);
  NS.namaKeterampilan = k => NS.indeks.keterampilan[k]?.nama || k;
  NS.beres = n => ['lulus', 'dilewati'].includes(NS.simpan.d.level[n]?.status);
  NS.terbuka = n => n === 1 || NS.beres(n - 1) || NS.beres(n);
  /* Ambil soal dari berbagai level berdasarkan ID, misalnya L01-k03. */
  NS.ambilSoal = async function (daftarId) {
    const level = [...new Set(daftarId.map(i => parseInt(i.slice(1, 3), 10)))];
    const peta = {};
    for (const n of level) {
      if (!NS.infoLevel(n)?.tersedia) continue;
      (await NS.muatLevel(n)).soal.forEach(s => { peta[s.id] = s; });
    }
    return daftarId.map(i => peta[i]).filter(Boolean);
  };
})(window.NS);
