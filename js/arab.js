/* Alat bantu teks Arab dan teks campuran. Semua modul menempel pada objek NS. */
window.NS = {};
(function (NS) {
  const TANDA = /[\u064B-\u0652\u0670]/;
  const URUT = { '\u0651': 0 };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ar = (s, kelas = '') => `<span class="ar ${kelas}" lang="ar" dir="rtl">${esc(s)}</span>`;

  /* Teks Indonesia yang memuat kata Arab, **tebal**, dan [[istilah]]. */
  function kaya(s) {
    return esc(s)
      .replace(/[\u0621-\u0652\u0670\u0671]+(?:[ ،]+[\u0621-\u0652\u0670\u0671]+)*/g, m => `<span class="ar${m.length > 14 && m.includes(' ') ? ' pj' : ''}" lang="ar" dir="rtl">${m}</span>`)
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
      .replace(/\[\[(.+?)\]\]/g, (_, n, letak, utuh) => `<button type="button" class="istilah" data-istilah="${n}">${!letak || /[.!?] $/.test(utuh.slice(0, letak)) ? NS.kapital(n) : n}</button>`);
  }
  const adaArab = s => /[\u0621-\u064A]/.test(s);

  /* Pecah menjadi huruf + tanda; tasydid selalu ditulis lebih dulu. */
  function pecah(teks) {
    const hasil = [];
    for (const c of teks.replace(/\u0640/g, '')) {
      if (TANDA.test(c) && hasil.length) hasil[hasil.length - 1].tanda.push(c);
      else hasil.push({ huruf: c, tanda: [] });
    }
    hasil.forEach(h => h.tanda.sort((a, b) => (URUT[a] ?? 1) - (URUT[b] ?? 1)));
    /* كتاباً disamakan dengan كتابًا */
    hasil.forEach((h, i) => {
      if (h.huruf === 'ا' && h.tanda.includes('\u064B') && i && !hasil[i - 1].tanda.some(t => t !== '\u0651')) {
        h.tanda = []; hasil[i - 1].tanda.push('\u064B');
      }
    });
    return hasil;
  }
  const gabung = p => p.map(h => h.huruf + h.tanda.join('')).join('');
  const gundul = s => s.replace(/[\u064B-\u0652\u0670\u0640]/g, '');
  const cariKunci = s => gundul(s.toLowerCase()).replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/['’‘`-]/g, '');

  /* Bandingkan harakat per huruf. Sukun di atas wau/ya mad tetap diterima. */
  function bandingHarakat(jawab, kunci) {
    const a = pecah(gabung(jawab)), b = pecah(kunci);
    return b.map((k, i) => {
      const x = (a[i]?.tanda || []).join(''), y = k.tanda.join('');
      return x === y || (y === '' && x === '\u0652' && 'وي'.includes(k.huruf));
    });
  }
  const acak = daftar => {
    const a = daftar.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const kapital = s => s.replace(/[a-z]/i, c => c.toUpperCase());
  Object.assign(NS, { kapital, esc, ar, kaya, adaArab, pecah, gabung, gundul, cariKunci, bandingHarakat, acak });
})(window.NS);
