/* Beranda, tes penempatan, ulangan, kamus, pengaturan. */
(function (NS) {
  const { esc, ar, kaya } = NS;
  const BACA = [['علم', 'Tanpa harakat', 'bacaannya bisa bermacam-macam'], ['عَلِمَ', "'alima", 'dia telah mengetahui'], ['عَلَّمَ', "'allama", 'dia telah mengajarkan'], ['عِلْمٌ', "'ilmun", 'ilmu'], ['عَلَمٌ', "'alamun", 'bendera']];

  const IKON = { ulangan: '<path d="M19 12a7 7 0 1 1-2-5M19 4v4h-4"/>', tes: '<path d="M5 12l4 4 10-10"/>', tasrif: '<path d="M4 5h16v14H4zM4 10h16M10 5v14"/>', gundul: '<path d="M12 6c-2-1.5-5-2-8-1.5V19c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5C17 4 14 4.5 12 6z"/>' };
  const petak = (href, ikon, judul, ket) => `<a class="petak" href="${href}"><svg viewBox="0 0 24 24" aria-hidden="true">${IKON[ikon]}</svg><b>${judul}</b><small>${ket}</small></a>`;
  NS.halamanBeranda = el => {
    const d = NS.simpan.d, semua = NS.indeks.level, beres = semua.filter(l => NS.beres(l.id)).length;
    const kini = semua.find(l => l.tersedia && NS.terbuka(l.id) && !NS.beres(l.id)), tempo = NS.ulangan.jatuhTempo().length, runtun = NS.ulangan.beruntun();
    const pernah = kini && d.level[kini.id] && Object.keys(d.level[kini.id].langkah).length;
    el.innerHTML = `<section class="pembuka"><div class="malam"><h1>Satu tulisan, banyak arti</h1><p>Nahwu dan shorof membantu Anda membaca teks tanpa harakat.</p>
      <div class="lambang" aria-live="polite"></div><div class="pilihbaca" role="group" aria-label="Pilih cara baca">${BACA.map((b, i) => `<button type="button" class="keping" data-i="${i}">${b[1]}</button>`).join('')}</div></div></section>
      ${kini ? `<section class="lanjut j-${kini.jenjang}"><span class="bintang">${kini.id}</span><div><h2>${esc(kini.judul)}</h2><p>${beres} dari 24 level selesai${runtun > 1 ? `, belajar ${runtun} hari berturut-turut` : ''}</p></div><div class="batang"><i style="width:${Math.max(beres / 24 * 100, 2)}%"></i></div>
        <a class="tombol penuh" href="#/level/${kini.id}">${pernah ? 'Lanjutkan' : 'Mulai'} level ${kini.id}</a></section>` : '<section class="lanjut"><h2>Semua level sudah selesai</h2><p>Jaga kemampuan Anda lewat ulangan dan latihan teks gundul.</p></section>'}
      <section class="petak-petak">${petak('#/ulangan', 'ulangan', 'Ulangan', tempo ? `${tempo} soal menunggu` : 'Belum ada yang perlu diulang')}${petak('#/penempatan', 'tes', 'Tes penempatan', 'Lewati yang sudah dikuasai')}${petak('#/latihan/tasrif', 'tasrif', 'Tabel tasrif', 'Hafalkan perubahan kata')}${petak('#/latihan/gundul', 'gundul', 'Teks gundul', 'Beri harakat sendiri')}</section>
      <button type="button" class="tombol dua penuh" id="pasang" hidden>Pasang di HP</button>
      ${NS.simpan.bisa ? '' : '<p class="catatan" style="margin-top:18px">Browser ini memblokir penyimpanan, jadi progres hilang saat halaman ditutup.</p>'}`;
    const m = el.querySelector('.lambang'), t = [...el.querySelectorAll('[data-i]')];
    const pilih = i => { m.innerHTML = `${ar(BACA[i][0])}<small>${esc(BACA[i][2])}</small>`; t.forEach((b, j) => b.setAttribute('aria-pressed', i === j)); };
    t.forEach((b, i) => b.onclick = () => pilih(i)); pilih(0);
    const ps = el.querySelector('#pasang'); ps.hidden = !NS.undangan;
    ps.onclick = async () => { const u = NS.undangan; NS.undangan = null; ps.hidden = true; await u.prompt(); };
  };

  NS.halamanPenempatan = async el => {
    const P = await NS.muat('penempatan'), blok = P.blok.filter(b => NS.infoLevel(b.level).tersedia);
    el.innerHTML = `<a class="kembali" href="#/beranda">Kembali ke beranda</a><h1>Tes penempatan</h1><p>Soal dikelompokkan per level, dari yang termudah. Tes berhenti saat jawaban benar di suatu level kurang dari 80%. Level yang Anda kuasai ditandai "dilewati" dan tetap bisa dibuka.</p>
      <p class="catatan">Level 1 berisi ${blok[0].soal.length} soal, level berikutnya masing-masing 5 soal. Anda boleh berhenti kapan saja; level yang sudah lolos tetap tercatat.</p><div class="baris"><button type="button" class="tombol">Mulai tes</button></div>`;
    el.querySelector('.tombol').onclick = () => {
      let i = 0; const lolos = [];
      const jalan = async () => NS.sesi(el, { judul: `Tes penempatan level ${blok[i].level}`, soal: NS.acak(blok[i].soal || await NS.ambilSoal(blok[i].id)), catat: false, keluar: '#/beranda', selesai: h => {
        const b = h.filter(x => x.benar).length, ok = b / h.length >= .8;
        if (ok) { lolos.push(blok[i].level); const s = NS.simpan.level(blok[i].level); if (!s.status) s.status = 'dilewati'; NS.simpan.tulis(); }
        if (ok && blok[i + 1]) { i++; return jalan(); }
        const mulai = ok ? blok[i].level + 1 : blok[i].level, ada = NS.infoLevel(mulai)?.tersedia;
        if (mulai > 24) { el.innerHTML = '<h1>Anda menguasai semua level</h1><p>Semua level sudah terbuka. Pertahankan lewat latihan teks gundul dan ulangan.</p><div class="baris"><a class="tombol" href="#/latihan/gundul">Latihan teks gundul</a></div>'; return; }
        el.innerHTML = `<h1>Mulailah dari level ${mulai}</h1><p>Anda menjawab benar ${b} dari ${h.length} soal level ${blok[i].level}. ${lolos.length ? `Level yang dilewati: ${lolos.join(', ')}.` : ''} ${ada ? '' : `Materi level ${mulai} belum tersedia.`}</p>${NS.rekap(h)}<div class="baris"><a class="tombol" href="${ada ? `#/level/${mulai}` : '#/level'}">${ada ? `Buka level ${mulai}` : 'Lihat daftar level'}</a></div>`;
      } });
      jalan();
    };
  };

  NS.halamanUlangan = async el => {
    const tempo = NS.ulangan.jatuhTempo(), peta = NS.ulangan.peta(), nanti = NS.ulangan.berikutnya();
    el.innerHTML = `<h1>Ulangan</h1><section><p>${tempo.length ? `${tempo.length} soal perlu diulang hari ini.` : nanti === null ? 'Belum ada soal untuk diulang. Soal yang Anda kerjakan di latihan dan kuis akan muncul lagi di sini setelah 1 hari.' : `Tidak ada yang jatuh tempo. Ulangan berikutnya ${nanti} hari lagi.`}</p>
      ${tempo.length ? `<button type="button" class="tombol penuh">Ulangi ${Math.min(tempo.length, 20)} soal</button>` : ''}<p class="redup" style="margin-top:12px">Jarak ulangan: ${NS.ulangan.JARAK.join(', ')} hari. Jawaban salah mengembalikan soal ke jarak 1 hari.</p></section>
      <section><h2>Peta kelemahan</h2>${peta.length ? `<p>Dihitung dari 10 jawaban terakhir tiap materi, dari yang terlemah.</p><ul class="daftar">${peta.map(p => {
        const m = NS.indeks.keterampilan[p.id], cukup = p.n >= 3;
        return `<li><a href="${m ? `#/level/${m.level}/materi/${m.materi}` : '#/level'}"><span class="isi"><b>${esc(NS.namaKeterampilan(p.id))}</b><small>${p.persen}% benar dari ${p.n} jawaban${cukup ? '' : ', data masih sedikit'}</small><span class="batang" style="display:block"><i class="${!cukup ? '' : p.persen < 60 ? 'lemah' : p.persen >= 80 ? 'kuat' : ''}" style="width:${Math.max(p.persen, 2)}%"></i></span></span></a></li>`;
      }).join('')}</ul>` : '<p>Kerjakan latihan level 1 dulu. Materi yang sering salah akan tampil di sini.</p>'}</section>`;
    const b = el.querySelector('button.tombol');
    if (b) b.onclick = async () => {
      const soal = await NS.ambilSoal(tempo.slice(0, 20));
      if (!soal.length) return;
      NS.sesi(el, { judul: 'Ulangan', soal, keluar: '#/beranda', selesai: h => {
        el.innerHTML = `<h1>Ulangan selesai</h1><p class="skor">${h.filter(x => x.benar).length} dari ${h.length}</p>${NS.rekap(h)}<div class="baris"><a class="tombol" href="#/beranda">Kembali ke beranda</a></div>`; NS.perbaruiTitik();
      } });
    };
  };

  NS.halamanKamus = async el => {
    const K = await NS.muat('kamus'); let jenis = 'istilah';
    el.innerHTML = `<h1>Kamus</h1><input class="cari" type="search" placeholder="Cari kata Arab atau Indonesia" aria-label="Cari di kamus"><div class="kelompok" style="margin-bottom:14px"><button type="button" class="keping" data-j="istilah">Istilah</button><button type="button" class="keping" data-j="kosakata">Kosakata</button></div><div class="isi-kamus"></div>`;
    const isi = () => {
      const q = NS.cariKunci(el.querySelector('.cari').value.trim());
      const h = K[jenis].filter(k => !q || NS.cariKunci([k.ar, k.nama || '', k.baca || '', k.arti].join(' ')).includes(q));
      el.querySelectorAll('[data-j]').forEach(b => b.setAttribute('aria-pressed', b.dataset.j === jenis));
      el.querySelector('.isi-kamus').innerHTML = h.length ? `<ul class="daftar">${h.map(k => `<li class="kata-kamus"><div><b>${esc(NS.kapital(k.nama || k.arti))}</b><small>${kaya(k.nama ? k.arti : k.baca)}</small></div>${ar(k.ar)}</li>`).join('')}</ul>` : `<p>Tidak ditemukan di ${jenis}. Coba kata yang lebih pendek atau ganti kelompok.</p>`;
    };
    el.querySelector('.cari').oninput = isi;
    el.querySelectorAll('[data-j]').forEach(b => b.onclick = () => { jenis = b.dataset.j; isi(); });
    isi();
  };

  NS.bukaIstilah = async nama => {
    const k = (await NS.muat('kamus')).istilah.find(x => x.nama === nama), d = document.getElementById('dialog');
    if (!k) return;
    d.innerHTML = `<h2>${esc(NS.kapital(k.nama))}</h2>${ar(k.ar)}<p>${kaya(k.arti)}</p><form method="dialog"><button class="tombol penuh">Tutup</button></form>`;
    d.showModal();
  };

  NS.halamanPengaturan = el => {
    const s = NS.simpan.d.setelan;
    el.innerHTML = `<h1>Pengaturan</h1>
      <div class="setelan"><span>Tampilan</span><div class="kelompok">${[['sistem', 'Ikut HP'], ['terang', 'Terang'], ['gelap', 'Gelap']].map(([v, n]) => `<button type="button" class="keping" data-tema="${v}" aria-pressed="${s.tema === v}">${n}</button>`).join('')}</div></div>
      <div class="setelan"><span>Ukuran huruf Arab</span><div class="kelompok">${[[28, 'Biasa'], [30, 'Sedang'], [38, 'Besar']].map(([v, n]) => `<button type="button" class="keping" data-ukuran="${v}" aria-pressed="${s.ukuran === v}">${n}</button>`).join('')}</div></div>
      <div class="matan" style="margin-top:14px">${ar('الْقَلَمُ وَالْكِتَابُ')}<small>pena dan buku</small></div>
      <label class="setelan">Tampilkan catatan perbedaan Bashrah dan Kufah <input type="checkbox" ${s.khilaf ? 'checked' : ''}></label>
      <section style="margin-top:24px"><h2>Progres</h2><p>Progres tersimpan di browser ini. Unduh cadangan sebelum menghapus data browser atau berganti HP.</p>
      <div class="baris"><button type="button" class="tombol dua" id="unduh">Unduh cadangan</button><button type="button" class="tombol dua" id="pulih">Pulihkan cadangan</button></div><input type="file" accept=".json,application/json" hidden>
      <button type="button" class="tombol dua penuh" id="hapus">Hapus semua progres</button><p id="kabar" aria-live="polite" style="margin-top:12px"></p></section>`;
    const kabar = t => { el.querySelector('#kabar').textContent = t; }, berkas = el.querySelector('[type=file]');
    el.querySelectorAll('[data-tema]').forEach(b => b.onclick = () => { s.tema = b.dataset.tema; NS.simpan.tulis(); NS.terapkan(); NS.halamanPengaturan(el); });
    el.querySelectorAll('[data-ukuran]').forEach(b => b.onclick = () => { s.ukuran = +b.dataset.ukuran; NS.simpan.tulis(); NS.terapkan(); NS.halamanPengaturan(el); });
    el.querySelector('[type=checkbox]').onchange = e => { s.khilaf = e.target.checked; NS.simpan.tulis(); };
    el.querySelector('#unduh').onclick = () => {
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([NS.simpan.ekspor()], { type: 'application/json' }));
      a.download = 'progres-nahwu-shorof.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); kabar('Cadangan diunduh.');
    };
    el.querySelector('#pulih').onclick = () => berkas.click();
    berkas.onchange = async () => {
      try { NS.simpan.impor(await berkas.files[0].text()); NS.terapkan(); NS.halamanPengaturan(el); el.querySelector('#kabar').textContent = 'Progres dipulihkan.'; }
      catch (e) { kabar('File ini bukan cadangan progres aplikasi. Pilih file progres-nahwu-shorof.json.'); }
    };
    el.querySelector('#hapus').onclick = () => {
      const d = document.getElementById('dialog');
      d.innerHTML = '<h2>Hapus semua progres?</h2><p>Nilai kuis, ulangan, dan peta kelemahan akan hilang dan tidak bisa dikembalikan tanpa cadangan.</p><form method="dialog" class="baris"><button class="tombol dua" value="batal">Batal</button><button class="tombol" value="ya">Hapus</button></form>';
      d.returnValue = ''; d.onclose = () => { d.onclose = null; if (d.returnValue === 'ya') { NS.simpan.hapus(); NS.perbaruiTitik(); kabar('Semua progres dihapus.'); } };
      d.showModal();
    };
  };
})(window.NS);
