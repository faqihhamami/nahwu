/* Tab Latihan: tabel tasrif dan tiga mode latihan khusus. */
(function (NS) {
  const { esc, ar } = NS;
  const MODE = { irab: ["Mode i'rab", 'Ketuk kata, lalu pilih kedudukan, hukum, tanda, dan alasannya.'], sharaf: ['Mode sharaf', "Cari akar kata, wazan, shighat, dan proses i'lal."], gundul: ['Mode teks gundul', 'Beri harakat, lalu lihat analisis per kata.'] };
  const ISI = { irab: [5, 8, 9, 11, 12, 13, 14, 15, 16, 20, 21, 22, 24], sharaf: [10, 17, 18, 19], gundul: [5, 8, 9, 11, 12, 13, 14, 15, 16, 20, 21, 22, 24] };
  NS.halamanLatihan = async (el, sub, lv) => {
    if (!sub) {
      el.innerHTML = `<h1>Latihan</h1><p>Pilih satu keterampilan dan asah sampai lancar.</p><div class="mode">
        ${[['tasrif', 'كَتَبَ', 'Tabel tasrif', 'Sembunyikan jawaban, lalu buka satu per satu.'], ['irab', 'رَفْعٌ', ...MODE.irab], ['sharaf', 'وَزْنٌ', ...MODE.sharaf], ['gundul', 'كتاب', ...MODE.gundul]].map(m => `<a href="#/latihan/${m[0]}">${ar(m[1])}<span><b>${m[2]}</b><small>${m[3]}</small></span></a>`).join('')}</div>`;
      return;
    }
    if (sub === 'tasrif') return tasrif(el, await NS.muat('tasrif'));
    if (!MODE[sub]) { location.hash = '#/latihan'; return; }
    const ada = ISI[sub].filter(n => NS.infoLevel(n).tersedia), buka = ada.filter(NS.terbuka);
    let n = +lv || buka[buka.length - 1] || ada[0];
    const isi = () => {
      el.innerHTML = `<a class="kembali" href="#/latihan">Kembali ke latihan</a><h1>${MODE[sub][0]}</h1><p>${MODE[sub][1]}</p><h2>Pilih materi</h2>
        <div class="kelompok">${ada.map(x => `<button type="button" class="keping" data-n="${x}" aria-pressed="${x === n}">Level ${x}</button>`).join('')}</div>
        <p style="margin-top:14px"><b>${esc(NS.infoLevel(n).judul)}</b></p>${NS.terbuka(n) ? '' : '<p class="catatan">Level ini belum Anda buka. Boleh dicoba, tetapi mungkin ada istilah yang belum dikenal.</p>'}
        <div class="baris"><button type="button" class="tombol" id="mulai">Mulai latihan</button></div>`;
      el.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { n = +b.dataset.n; isi(); });
      el.querySelector('#mulai').onclick = async () => {
        const soal = NS.acak((await NS.muatLevel(n)).soal.filter(s => s.tipe === sub)).slice(0, 10);
        NS.sesi(el, { judul: MODE[sub][0], soal, keluar: '#/latihan', selesai: h => {
          el.innerHTML = `<h1>Latihan selesai</h1><p class="skor">${h.filter(x => x.benar).length} dari ${h.length}</p>${NS.rekap(h)}<div class="baris"><button type="button" class="tombol dua" id="lagi">Latihan lagi</button><a class="tombol" href="#/latihan">Pilih latihan lain</a></div>`;
          el.querySelector('#lagi').onclick = isi; NS.perbaruiTitik();
        } });
      };
    };
    isi();
  };
  function tasrif(el, T) {
    let f = 0, w = 0, tutup = false; const buka = new Set();
    const isi = () => {
      const F = T.fiil[f], B = F.bentuk[w];
      el.innerHTML = `<a class="kembali" href="#/latihan">Kembali ke latihan</a><h1>Tabel tasrif</h1>
        ${T.fiil.length > 1 ? `<div class="kelompok" style="margin-bottom:10px">${T.fiil.map((x, i) => `<button type="button" class="keping" data-f="${i}" aria-pressed="${i === f}">${ar(x.dasar)}</button>`).join('')}</div>` : ''}
        <p>${ar(F.dasar)} ${esc(F.arti)}</p>
        <div class="kelompok">${F.bentuk.map((x, i) => `<button type="button" class="keping" data-w="${i}" aria-pressed="${i === w}">${esc(x.nama)}</button>`).join('')}</div>
        <label class="setelan">Sembunyikan jawaban <input type="checkbox" ${tutup ? 'checked' : ''}></label>
        <div class="gulung"><table class="tasrif"><tr>${B.nama === 'Istilahi' ? '<th>Bentuk</th>' : '<th>Dhamir</th><th>Arti</th>'}<th>${esc(B.nama)}</th></tr>${B.isi.map((r, i) => `<tr>${r[1] ? `<td>${ar(r[0])}</td><td>${esc(r[1])}</td>` : `<td>${esc(r[0])}</td>`}<td>${tutup && !buka.has(i) ? `<button type="button" data-i="${i}">Buka</button>` : ar(r[2])}</td></tr>`).join('')}</table></div>
        ${tutup && buka.size ? '<button type="button" class="tombol dua penuh" id="lagi">Tutup semua lagi</button>' : ''}`;
      el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { f = +b.dataset.f; w = 0; buka.clear(); isi(); });
      el.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { w = +b.dataset.w; buka.clear(); isi(); });
      el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const i = +b.dataset.i; buka.add(i); isi(); el.querySelector('[data-i]')?.focus({ preventScroll: true }); });
      el.querySelector('input').onchange = e => { tutup = e.target.checked; buka.clear(); isi(); el.querySelector('input').focus(); };
      const l = el.querySelector('#lagi'); if (l) l.onclick = () => { buka.clear(); isi(); };
    };
    isi();
  }
})(window.NS);
