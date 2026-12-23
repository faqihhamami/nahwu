/* Peta level dan halaman isi level. */
(function (NS) {
  const { esc, ar, kaya } = NS;
  const LANGKAH = [['tujuan', 'Tujuan belajar'], ['materi', 'Materi'], ['contoh', 'Contoh'], ['kesalahan', 'Kesalahan yang sering terjadi'], ['latihan', 'Latihan'], ['ringkasan', 'Ringkasan'], ['kuis', 'Kuis']];
  const JENJANG = { dasar: 'Jenjang dasar', menengah: 'Jenjang menengah', lanjut: 'Jenjang lanjut' };
  const KUIS = 15, LULUS = 0.8;

  NS.halamanPeta = el => {
    const baris = l => {
      const st = NS.simpan.d.level[l.id]?.status, buka = NS.terbuka(l.id) && l.tersedia;
      const ket = st === 'lulus' ? `Lulus, nilai terbaik ${NS.simpan.d.level[l.id].terbaik}%` : st === 'dilewati' ? 'Dilewati lewat tes penempatan' : !l.tersedia ? 'Belum tersedia' : buka ? 'Mulai di sini' : `Selesaikan level ${l.id - 1} dulu`;
      const isi = `<span class="bintang ${st || (buka ? 'terbuka' : 'kunci')}">${l.id}</span><span class="isi"><b>${esc(l.judul)}</b><small>${ket}</small></span>`;
      return `<li class="${st ? 'sudah' : ''}">${buka ? `<a href="#/level/${l.id}">${isi}</a>` : `<div class="mati">${isi}</div>`}</li>`;
    };
    el.innerHTML = `<h1>Perjalanan 24 level</h1><p>Level berikutnya terbuka setelah nilai kuis Anda minimal 80%. Sudah pernah belajar? Ikuti <a href="#/penempatan">tes penempatan</a>.</p>` +
      Object.entries(JENJANG).map(([k, n]) => { const g = NS.indeks.level.filter(l => l.jenjang === k); return `<section class="j-${k}"><div class="pita"><h2>${n}</h2><span>${g.filter(l => NS.beres(l.id)).length} dari ${g.length} selesai</span></div><ol class="jalur">${g.map(baris).join('')}</ol></section>`; }).join('');
    const kini = el.querySelector('.bintang.terbuka');
    if (kini && NS.indeks.level.some(l => NS.beres(l.id))) setTimeout(() => kini.scrollIntoView({ block: 'center' }), 0);
  };

  const tandai = (n, l) => { NS.simpan.level(n).langkah[l] = 1; NS.simpan.tulis(); };
  const lanjut = (n, l) => { const i = LANGKAH.findIndex(x => x[0] === l) + 1; return `<div class="baris"><a class="tombol" href="#/level/${n}/${LANGKAH[i][0]}">Lanjut ke ${LANGKAH[i][1].toLowerCase()}</a></div>`; };

  const blok = {
    p: b => `<p>${kaya(b.isi)}</p>`,
    catatan: b => `<div class="catatan"><p>${kaya(b.isi)}</p></div>`,
    daftar: b => `<ul>${b.isi.map(x => `<li>${kaya(x)}</li>`).join('')}</ul>`,
    matan: b => `<div class="matan">${ar(b.ar, b.ar.length > 60 ? '' : 'ar-besar')}<small>${kaya(b.ket || '')}</small></div>`,
    tabel: b => `<div class="gulung"><table><tr>${b.kepala.map(h => `<th>${esc(h)}</th>`).join('')}</tr>${b.baris.map(r => `<tr>${r.map(c => `<td>${kaya(c)}</td>`).join('')}</tr>`).join('')}</table></div>`,
    papan: b => `<div class="papan" data-papan="${esc(b.tanda.join(','))}"></div>`
  };

  /* Papan harakat: pilih huruf dan tanda, lihat perubahan bunyinya. */
  const HURUF = { 'ب': 'b', 'ت': 't', 'ث': 'ts', 'ج': 'j', 'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'dz', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sy', 'ص': 'sh', 'ض': 'dh', 'ط': 'th', 'ظ': 'zh', 'ع': "'", 'غ': 'gh', 'ف': 'f', 'ق': 'q', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'و': 'w', 'ي': 'y', 'ء': "'" };
  const SEMUA = [['\u064E', 'fathah', 'a'], ['\u0650', 'kasrah', 'i'], ['\u064F', 'dhammah', 'u'], ['\u064B', 'fathatain', 'an'], ['\u064D', 'kasratain', 'in'], ['\u064C', 'dhammatain', 'un'], ['\u0652', 'sukun', ''], ['\u0651', 'tasydid', 'a']];
  function papan(el) {
    const pakai = el.dataset.papan.split(','), BUNYI = SEMUA.filter(x => pakai.includes(x[1]));
    let h = 'ب', t = 0;
    const isi = () => {
      const [tanda, nama, v] = BUNYI[t], b = HURUF[h];
      const tulis = nama === 'sukun' ? 'أَ' + h + tanda : nama === 'tasydid' ? 'أَ' + h + tanda + '\u064E' : h + tanda + (nama === 'fathatain' && h !== 'ء' ? 'ا' : '');
      const baca = nama === 'sukun' ? 'a' + b : nama === 'tasydid' ? 'a' + b + b + 'a' : b + v;
      el.innerHTML = `<div class="matan" aria-live="polite">${ar(tulis)}<small>dibaca <b>${esc(baca)}</b> (${nama})</small></div>
        <div class="tanda baris">${BUNYI.map((x, i) => `<button type="button" class="keping" data-t="${i}" aria-pressed="${i === t}">${x[1]}</button>`).join('')}</div>
        <div class="huruf">${Object.keys(HURUF).map(x => `<button type="button" class="keping" data-h="${x}" aria-pressed="${x === h}">${ar(x)}</button>`).join('')}</div>`;
      el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { t = +b.dataset.t; isi(); el.querySelector(`[data-t="${t}"]`).focus({ preventScroll: true }); });
      el.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { h = b.dataset.h; isi(); el.querySelector(`[data-h="${h}"]`).focus({ preventScroll: true }); });
    };
    isi();
  }

  NS.halamanLevel = async (el, n, langkah, k) => {
    const info = NS.infoLevel(n);
    if (!info || !info.tersedia || !NS.terbuka(n)) { location.hash = '#/level'; return; }
    const L = await NS.muatLevel(n), pulang = `#/level/${n}`;
    const atas = (ke = pulang, nama = `Level ${n}`) => `<a class="kembali" href="${ke}">Kembali ke ${nama}</a>`;

    if (!langkah) {
      const s = NS.simpan.level(n);
      el.innerHTML = `${atas('#/level', 'daftar level')}<div class="kepala-level j-${L.jenjang}"><span class="bintang">${n}</span><h1>${esc(L.judul)}</h1></div>
        ${s.status === 'lulus' ? `<p><span class="lencana">Lulus, nilai terbaik ${s.terbaik}%</span></p>` : ''}
        <ol class="daftar">${LANGKAH.map(([id, nama], i) => `<li><a href="${pulang}/${id}"><span class="nomor ${s.langkah[id] ? 'lulus' : 'terbuka'}">${i + 1}</span><span class="isi"><b>${nama}</b>${s.langkah[id] ? '<small>Sudah dibuka atau dikerjakan</small>' : ''}</span></a></li>`).join('')}</ol>`;
      return;
    }
    if (langkah === 'tujuan') {
      el.innerHTML = `${atas()}<h1>Tujuan belajar</h1><p>Setelah level ini, Anda mampu:</p><ul>${L.tujuan.map(t => `<li>${kaya(t)}</li>`).join('')}</ul>
        <h2>Materi prasyarat</h2>${L.prasyarat.length ? `<ul>${L.prasyarat.map(p => `<li>Level ${p}: ${esc(NS.infoLevel(p).judul)}</li>`).join('')}</ul>` : `<p>${kaya(L.prasyaratCatatan)}</p>`}
        <h2>Rujukan</h2><ul>${L.rujukan.map(r => `<li><b>${esc(r.kitab)}</b>: ${kaya(r.bab)}</li>`).join('')}</ul>${lanjut(n, 'tujuan')}`;
      tandai(n, langkah);
    } else if (langkah === 'materi') {
      const i = Math.min(Math.max(+k || 0, 0), L.materi.length - 1), m = L.materi[i], akhir = i === L.materi.length - 1;
      el.innerHTML = `${atas()}<div class="jejak" role="img" aria-label="Bagian ${i + 1} dari ${L.materi.length}">${L.materi.map((_, j) => `<i class="${j <= i ? 'ya' : ''}"></i>`).join('')}</div>
        <h1>${esc(m.judul)}</h1>${m.isi.map(b => blok[b.t](b)).join('')}
        ${m.catatanKhilaf && NS.simpan.d.setelan.khilaf ? `<div class="catatan"><p><b>Catatan Bashrah dan Kufah.</b> ${kaya(m.catatanKhilaf)}</p></div>` : ''}
        <div class="baris">${i ? `<a class="tombol dua" href="${pulang}/materi/${i - 1}">Sebelumnya</a>` : ''}<a class="tombol" href="${akhir ? pulang + '/contoh' : `${pulang}/materi/${i + 1}`}">${akhir ? 'Lanjut ke contoh' : 'Berikutnya'}</a></div>`;
      el.querySelectorAll('[data-papan]').forEach(x => papan(x));
      if (akhir) tandai(n, langkah);
    } else if (langkah === 'contoh') {
      el.innerHTML = `${atas()}<h1>Contoh</h1><p>Baca keras-keras, lalu cocokkan dengan cara bacanya.</p><ul class="daftar contoh">${L.contoh.map(c => `<li>${ar(c.ar)}${c.baca ? `<b>${esc(c.baca)}</b>` : ''}<span>${esc(c.arti)}</span>${c.ket ? `<small>${kaya(c.ket)}</small>` : ''}${c.status === 'PERLU DIPERIKSA' ? '<span class="lencana periksa">PERLU DIPERIKSA</span>' : ''}</li>`).join('')}</ul>${lanjut(n, 'contoh')}`;
      tandai(n, langkah);
    } else if (langkah === 'kesalahan') {
      el.innerHTML = `${atas()}<h1>Kesalahan yang sering terjadi</h1>${L.kesalahanUmum.map(c => `<section><h2>${esc(c.judul)}</h2><div class="banding"><div class="x"><b>Salah:</b> ${kaya(c.salah)}</div><div class="v"><b>Benar:</b> ${kaya(c.benar)}</div></div><p>${kaya(c.alasan)}</p></section>`).join('')}${lanjut(n, 'kesalahan')}`;
      tandai(n, langkah);
    } else if (langkah === 'ringkasan') {
      el.innerHTML = `${atas()}<h1>Ringkasan</h1><div class="padat">${blok.tabel(L.ringkasan)}</div>${lanjut(n, 'ringkasan')}`;
      tandai(n, langkah);
    } else if (langkah === 'latihan') {
      const soal = L.soal.filter(s => s.untuk === 'latihan');
      NS.sesi(el, { judul: 'Latihan', soal, keluar: pulang, selesai: h => {
        tandai(n, 'latihan');
        el.innerHTML = `${atas()}<h1>Latihan selesai</h1><p class="skor">${h.filter(x => x.benar).length} dari ${h.length}</p><p>Latihan tidak memengaruhi kelulusan. Ulangi sesuka Anda.</p>${NS.rekap(h)}${lanjut(n, 'latihan')}`;
      } });
    } else if (langkah === 'kuis') {
      const bank = L.soal.filter(s => s.untuk === 'kuis'), jml = Math.min(KUIS, bank.length), perlu = Math.ceil(jml * LULUS);
      const mulai = () => NS.sesi(el, { judul: 'Kuis', soal: pilihKuis(bank, jml), keluar: pulang, selesai: h => {
        const b = h.filter(x => x.benar).length, nilai = Math.round(b / jml * 100), lulus = b >= perlu, s = NS.simpan.level(n);
        s.percobaan++; s.terbaik = Math.max(s.terbaik, nilai); s.langkah.kuis = 1; if (lulus) s.status = 'lulus'; NS.simpan.tulis();
        const lagi = NS.infoLevel(n + 1);
        el.innerHTML = `${atas()}<div class="hasil-kuis j-${L.jenjang} ${lulus ? 'menang' : ''}"><span class="bintang besar">${nilai}%</span><h1>${lulus ? `Anda lulus level ${n}` : 'Belum lulus'}</h1></div><p>${b} dari ${jml} benar. ${lulus ? (lagi?.tersedia ? `Level ${n + 1} sudah terbuka.` : `Level ${n + 1} terbuka begitu materinya tersedia.`) : `Anda perlu ${perlu} jawaban benar.`}</p>${NS.rekap(h)}
          <div class="baris"><button type="button" class="tombol ${lulus ? 'dua' : ''}" id="ulang">Ulangi kuis</button><a class="tombol ${lulus ? '' : 'dua'}" href="${lulus && lagi?.tersedia ? `#/level/${n + 1}` : '#/level'}">${lulus && lagi?.tersedia ? `Buka level ${n + 1}` : 'Lihat daftar level'}</a></div>`;
        el.querySelector('#ulang').onclick = mulai;
        NS.perbaruiTitik();
      } });
      el.innerHTML = `${atas()}<h1>Kuis level ${n}</h1><p>${jml} soal acak dari ${bank.length} soal. Lulus dengan ${perlu} jawaban benar. Jika keluar di tengah jalan, kuis tidak dinilai dan Anda bisa mulai lagi.</p><div class="baris"><button type="button" class="tombol" id="mulai">Mulai kuis</button></div>`;
      el.querySelector('#mulai').onclick = mulai;
    } else location.hash = pulang;
  };

  /* Sebar soal agar setiap keterampilan terwakili. */
  function pilihKuis(bank, jml) {
    const grup = {}; NS.acak(bank).forEach(s => (grup[s.keterampilan[0]] = grup[s.keterampilan[0]] || []).push(s));
    const hasil = [];
    while (hasil.length < jml) for (const g of NS.acak(Object.values(grup))) if (g.length && hasil.length < jml) hasil.push(g.pop());
    return NS.acak(hasil);
  }
})(window.NS);
