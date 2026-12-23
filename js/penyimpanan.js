/* Progres disimpan di localStorage. Jika diblokir, progres hanya bertahan selama halaman terbuka. */
(function (NS) {
  const KUNCI = 'nahwu-shorof';
  const awal = () => ({ versi: 1, level: {}, ulangan: {}, keterampilan: {}, harian: { hari: 0, beruntun: 0 }, setelan: { tema: 'sistem', ukuran: 30, khilaf: false } });
  let data = awal(), bisa = true;
  const sah = d => d && d.versi === 1 && ['level', 'ulangan', 'keterampilan', 'setelan'].every(k => d[k] && typeof d[k] === 'object' && !Array.isArray(d[k]));
  const pakai = d => { data = Object.assign(awal(), d); data.setelan = Object.assign(awal().setelan, d.setelan); };
  try {
    const mentah = localStorage.getItem(KUNCI);
    if (mentah) { const d = JSON.parse(mentah); if (sah(d)) pakai(d); }
    localStorage.setItem(KUNCI + '-uji', '1'); localStorage.removeItem(KUNCI + '-uji');
  } catch (e) { bisa = false; }
  NS.simpan = {
    get d() { return data; },
    get bisa() { return bisa; },
    tulis() { try { localStorage.setItem(KUNCI, JSON.stringify(data)); } catch (e) { bisa = false; } },
    level(n) { return data.level[n] || (data.level[n] = { langkah: {}, status: '', terbaik: 0, percobaan: 0 }); },
    ekspor() { return JSON.stringify(data, null, 2); },
    impor(teks) { const d = JSON.parse(teks); if (!sah(d)) throw new Error('format'); pakai(d); this.tulis(); },
    hapus() { const s = data.setelan; data = awal(); data.setelan = s; this.tulis(); }
  };
})(window.NS);
