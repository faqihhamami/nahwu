/* Titik masuk: tema, navigasi, dan pesan kesalahan. */
(function (NS) {
  const el = document.getElementById('isi'), gelap = matchMedia('(prefers-color-scheme: dark)');
  NS.terapkan = () => {
    const s = NS.simpan.d.setelan, g = s.tema === 'gelap' || (s.tema === 'sistem' && gelap.matches);
    document.documentElement.dataset.tema = g ? 'gelap' : 'terang';
    document.documentElement.style.setProperty('--ukuran-ar', (Number(s.ukuran) || 30) + 'px');
  };
  gelap.addEventListener('change', NS.terapkan);
  NS.perbaruiTitik = () => { const t = document.querySelector('.titik'), n = NS.ulangan.jatuhTempo().length; t.hidden = !n; t.textContent = n > 99 ? '99+' : n; };
  async function arahkan() {
    const [hal, a, b, c] = (location.hash.replace(/^#\//, '') || 'beranda').split('/');
    const rute = { beranda: () => NS.halamanBeranda(el), level: () => a ? NS.halamanLevel(el, +a, b, c) : NS.halamanPeta(el), latihan: () => NS.halamanLatihan(el, a, b), ulangan: () => NS.halamanUlangan(el), kamus: () => NS.halamanKamus(el), pengaturan: () => NS.halamanPengaturan(el), penempatan: () => NS.halamanPenempatan(el) };
    if (hal === 'isi') return;
    document.getElementById('dialog').close();
    document.querySelectorAll('.bawah a').forEach(x => { if (x.dataset.tab === hal) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
    try { await (rute[hal] || rute.beranda)(); } catch (e) { gagal(e); }
    NS.perbaruiTitik(); window.scrollTo(0, 0); el.focus({ preventScroll: true });
  }
  function gagal(e) {
    console.error(e);
    el.innerHTML = location.protocol === 'file:' && !window.__DATA__
      ? '<h1>Materi tidak bisa dimuat</h1><p>Browser melarang halaman yang dibuka dengan klik ganda membaca file JSON. Buka <b>dist/nahwu-shorof.html</b>, atau jalankan <b>python3 -m http.server</b> di folder ini lalu buka <b>localhost:8000</b>.</p>'
      : '<h1>Materi tidak bisa dimuat</h1><p>Periksa sambungan internet, lalu muat ulang halaman.</p><button class="tombol" onclick="location.reload()">Muat ulang</button>';
  }
  document.addEventListener('click', e => { const i = e.target.closest('[data-istilah]'); if (i) NS.bukaIstilah(i.dataset.istilah); });
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); NS.undangan = e; const p = document.getElementById('pasang'); if (p) p.hidden = false; });
  if ('serviceWorker' in navigator && !window.__DATA__ && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
  NS.terapkan();
  NS.muat('indeks').then(x => { NS.indeks = x; window.addEventListener('hashchange', arahkan); arahkan(); }).catch(gagal);
})(window.NS);
