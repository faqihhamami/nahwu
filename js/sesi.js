/* Menjalankan serangkaian soal satu per satu, mencatat hasil untuk ulangan dan peta kelemahan. */
(function (NS) {
  NS.sesi = function (el, { judul, soal, catat = true, keluar, selesai, berhenti }) {
    let i = 0; const hasil = [];
    const tampil = () => {
      const s = soal[i];
      el.innerHTML = `<a class="kembali" href="${keluar}">Keluar</a><p class="redup" style="margin:0">${NS.esc(judul)}, soal ${i + 1} dari ${soal.length}</p>
        <div class="kemajuan" role="progressbar" aria-valuemin="0" aria-valuemax="${soal.length}" aria-valuenow="${i}"><i style="width:${i / soal.length * 100}%"></i></div><div class="wadah"></div>`;
      const w = el.querySelector('.wadah');
      NS.soal.pasang(w, s, benar => {
        hasil.push({ soal: s, benar });
        if (catat) NS.ulangan.catat(s, benar);
        const habis = i === soal.length - 1 || (berhenti && berhenti(hasil));
        w.insertAdjacentHTML('beforeend', `<div class="baris"><button type="button" class="tombol penuh">${habis ? 'Lihat hasil' : 'Soal berikutnya'}</button></div>`);
        const b = w.querySelector('.baris:last-child .tombol');
        b.onclick = () => { if (habis) { selesai(hasil); window.scrollTo(0, 0); } else { i++; tampil(); window.scrollTo(0, 0); } };
        b.focus({ preventScroll: true });
        w.querySelector('.umpan').scrollIntoView({ block: 'nearest' });
      });
    };
    tampil();
  };
  NS.rekap = hasil => {
    const salah = hasil.filter(h => !h.benar), k = [...new Set(salah.flatMap(h => h.soal.keterampilan))];
    return k.length ? `<h3>Yang perlu diulang</h3><ul>${k.map(x => {
      const m = NS.indeks.keterampilan[x];
      return `<li>${m?.materi !== undefined ? `<a href="#/level/${m.level}/materi/${m.materi}">${NS.esc(m.nama)}</a>` : NS.esc(NS.namaKeterampilan(x))}</li>`;
    }).join('')}</ul>` : '<p>Tidak ada materi yang perlu diulang dari sesi ini.</p>';
  };
})(window.NS);
