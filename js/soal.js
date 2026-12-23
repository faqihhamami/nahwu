/* Tujuh jenis soal. NS.soal.pasang(wadah, soal, selesai) memanggil selesai(benar) sekali saat jawaban diperiksa. */
(function (NS) {
  const { esc, ar, kaya, adaArab, acak } = NS;
  const teks = s => adaArab(s) && !/[a-z]/i.test(s) ? ar(s) : `<span>${kaya(s)}</span>`;
  const kepala = s => `
    <h2 class="tanya">${kaya(s.tanya || '')}</h2>
    ${s.status === 'PERLU DIPERIKSA' ? '<p><span class="lencana periksa">PERLU DIPERIKSA</span></p>' : ''}
    ${s.ar ? `<div class="matan">${ar(s.ar, 'ar-besar')}${s.arti ? `<small>${esc(s.arti)}</small>` : ''}</div>` : ''}`;

  const jenis = {};

  jenis['pilihan-ganda'] = (el, s, siap) => {
    const opsi = acak(s.pilihan.map((p, i) => ({ ...p, benar: i === s.benar })));
    let pilih = null;
    el.innerHTML = `<div class="opsi" role="radiogroup" aria-label="Pilihan jawaban">${opsi.map((o, i) =>
      `<button type="button" role="radio" aria-checked="false" data-i="${i}">${teks(o.teks)}</button>`).join('')}</div>`;
    const tombol = [...el.querySelectorAll('button')];
    tombol.forEach((b, i) => b.onclick = () => { pilih = i; tombol.forEach((t, j) => t.setAttribute('aria-checked', j === i)); siap(true); });
    return () => {
      tombol.forEach((b, i) => {
        b.disabled = true;
        const o = opsi[i];
        if (o.benar) { b.classList.add('benar'); b.insertAdjacentHTML('beforeend', '<span class="tandai">Benar</span>'); }
        else if (i === pilih) { b.classList.add('salah'); b.insertAdjacentHTML('beforeend', '<span class="tandai">Pilihan Anda</span>'); }
      });
      const o = opsi[pilih], k = opsi.find(x => x.benar);
      return { benar: o.benar, html: o.benar ? `<p>${kaya(k.alasan)}</p>` : `<p>${kaya(o.alasan)}</p><p>Jawaban yang benar: ${teks(k.teks)}. ${kaya(k.alasan)}</p>` };
    };
  };

  jenis.jodohkan = (el, s, siap) => {
    const n = s.pasangan.length, kiri = acak([...Array(n).keys()]), kanan = acak([...Array(n).keys()]);
    const pasang = {}; let aktif = null;
    const isi = () => {
      const urut = Object.keys(pasang);
      el.innerHTML = `<p class="redup">Ketuk satu di kiri, lalu pasangannya di kanan.</p><div class="jodoh">
        <div>${kiri.map(i => `<button type="button" data-l="${i}" aria-pressed="${aktif === i}">${pasang[i] !== undefined ? `<sup>${urut.indexOf(String(i)) + 1}</sup>` : ''}${teks(s.pasangan[i].kiri)}</button>`).join('')}</div>
        <div>${kanan.map(i => { const p = urut.find(k => pasang[k] === i); return `<button type="button" data-r="${i}">${p !== undefined ? `<sup>${urut.indexOf(p) + 1}</sup>` : ''}${teks(s.pasangan[i].kanan)}</button>`; }).join('')}</div></div>`;
      el.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { aktif = +b.dataset.l; isi(); el.querySelector(`[data-l="${aktif}"]`).focus({ preventScroll: true }); });
      el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => {
        if (aktif === null) return;
        const r = +b.dataset.r;
        Object.keys(pasang).forEach(k => { if (pasang[k] === r) delete pasang[k]; });
        pasang[aktif] = r; aktif = null; isi(); siap(Object.keys(pasang).length === n);
      });
    };
    isi();
    return () => {
      el.querySelectorAll('button').forEach(b => {
        b.disabled = true; b.setAttribute('aria-pressed', 'false');
        if (b.dataset.l) b.classList.add(pasang[b.dataset.l] === +b.dataset.l ? 'benar' : 'salah');
      });
      const salah = s.pasangan.filter((_, i) => pasang[i] !== i), tampil = salah.length ? salah : s.pasangan;
      return { benar: !salah.length, html: `<ul>${tampil.map(p => `<li>${teks(p.kiri)} = ${kaya(p.kanan)}. ${kaya(p.alasan)}</li>`).join('')}</ul>` };
    };
  };

  jenis['susun-kalimat'] = (el, s, siap) => {
    const keping = acak([...s.potongan, ...(s.pengecoh || [])].map((t, i) => ({ t, i })));
    let pilih = [];
    const kunci = s.jawabanSah || [s.potongan];
    const isi = () => {
      el.innerHTML = `<div class="matan rakit" aria-live="polite">${ar(pilih.map(i => keping[i].t).join(s.pemisah ?? ' ') || '\u00a0')}</div>
        <div class="keping-ar">${keping.map((k, i) => `<button type="button" data-i="${i}" ${pilih.includes(i) ? 'disabled' : ''}>${ar(k.t)}</button>`).join('')}</div>
        <button type="button" class="tombol dua" data-mundur ${pilih.length ? '' : 'disabled'}>Hapus yang terakhir</button>`;
      el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { pilih.push(+b.dataset.i); isi(); siap(true); });
      el.querySelector('[data-mundur]').onclick = () => { pilih.pop(); isi(); siap(pilih.length > 0); };
    };
    isi();
    return () => {
      el.querySelectorAll('button').forEach(b => { b.disabled = true; });
      el.querySelector('[data-mundur]').hidden = true;
      const j = pilih.map(i => keping[i].t).join('|');
      const benar = kunci.some(k => k.join('|') === j);
      return { benar, html: `${benar ? '' : `<p>Susunan yang benar: ${ar(kunci[0].join(s.pemisah ?? ' '))}</p>`}<p>${kaya(s.penjelasan)}</p>` };
    };
  };

  const TUTS = [['\u064E', 'fathah'], ['\u0650', 'kasrah'], ['\u064F', 'dhammah'], ['\u064B', 'fathatain'], ['\u064D', 'kasratain'], ['\u064C', 'dhammatain'], ['\u0652', 'sukun'], ['\u0651', 'tasydid'], ['', 'tanpa tanda']];
  jenis.gundul = (el, s, siap) => {
    const kunci = s.jawabanSah, p = NS.pecah(NS.gundul(kunci[0])), disentuh = new Set();
    let aktif = 0;
    const huruf = p.map((h, i) => i).filter(i => p[i].huruf !== ' ');
    const kata = []; let w = [];
    p.forEach((h, i) => { if (h.huruf === ' ') { kata.push(w); w = []; } else w.push(i); }); kata.push(w);
    const namaTanda = h => h.tanda.map(t => TUTS.find(x => x[0] === t)[1]).join(' dan ') || 'tanpa tanda';
    const isi = () => {
      el.innerHTML = `<div class="matan" aria-live="polite">${ar(NS.gabung(p), 'ar-besar')}</div>
        <div class="selhuruf">${kata.map(k => `<div class="selkata">${k.map(i => `<button type="button" class="sel" data-i="${i}" aria-pressed="${i === aktif}" aria-label="Huruf ${p[i].huruf}, ${namaTanda(p[i])}">${ar(p[i].huruf + p[i].tanda.join(''))}</button>`).join('')}</div>`).join('')}</div>
        <div class="tuts">${TUTS.map(([t, n]) => `<button type="button" data-t="${t}" aria-pressed="${t ? p[aktif].tanda.includes(t) : false}">${t ? ar('ـ' + t) : '<br>'}${n}</button>`).join('')}</div>
        <p class="redup" style="margin-top:12px">Pilih huruf, lalu tandanya. Untuk huruf bertasydid, ketuk tasydid dulu, baru harakatnya.</p>`;
      el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { aktif = +b.dataset.i; isi(); el.querySelector(`[data-i="${aktif}"]`).focus({ preventScroll: true }); });
      el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
        const t = b.dataset.t, h = p[aktif], adaTasydid = h.tanda.includes('\u0651');
        disentuh.add(aktif);
        if (t === '\u0651') h.tanda = adaTasydid ? h.tanda.filter(x => x !== t) : [t, ...h.tanda.filter(x => x !== '\u0652')];
        else {
          h.tanda = !t ? [] : t === '\u0652' ? [t] : adaTasydid ? ['\u0651', t] : [t];
          aktif = huruf[Math.min(huruf.indexOf(aktif) + 1, huruf.length - 1)];
        }
        isi(); siap(disentuh.size > 0);
        el.querySelector(`[data-t="${t}"]`).focus({ preventScroll: true });
      });
    };
    isi();
    return () => {
      let terbaik = null;
      kunci.forEach(k => { const c = NS.bandingHarakat(p, k), n = c.filter(Boolean).length; if (!terbaik || n > terbaik.n) terbaik = { c, n, k }; });
      const benar = terbaik.c.every(Boolean), kb = NS.pecah(terbaik.k);
      const akhir = new Set(kata.map(k => k[k.length - 1]));
      el.querySelectorAll('.sel').forEach(b => { b.disabled = true; b.setAttribute('aria-pressed', 'false'); b.classList.add(terbaik.c[b.dataset.i] ? 'benar' : 'salah'); });
      el.querySelector('.tuts').remove(); el.querySelector('p.redup').remove();
      const salah = huruf.filter(i => !terbaik.c[i]);
      const baris = i => `<li>${ar(kb[i].huruf + kb[i].tanda.join(''))} seharusnya ${namaTanda(kb[i])}${s.bedakanAkhir ? (akhir.has(i) ? ' (harakat akhir: nahwu)' : ' (harakat dalam: sharaf)') : ''}</li>`;
      return { benar, html: `${benar ? '' : `<p>Yang benar: ${ar(terbaik.k)}</p><ul>${salah.map(baris).join('')}</ul>`}<p>${kaya(s.penjelasan)}</p>
        ${s.analisis ? `<div class="gulung"><table><tr><th>Kata</th><th>Analisis</th></tr>${s.analisis.map(a => `<tr><td>${ar(a.kata)}</td><td>${kaya(a.isi)}</td></tr>`).join('')}</table></div>` : ''}` };
    };
  };

  /* Pilihan bertahap, dipakai mode i'rab dan mode sharaf. */
  const NAMA = { kedudukan: 'Kedudukan', hukum: "Hukum i'rab", tanda: 'Tanda', alasan: 'Alasan', akar: 'Akar kata', wazan: 'Wazan', shighat: 'Shighat (bentuk kata)', proses: "Proses i'lal" };
  function bertahap(el, s, siap) {
    const pilih = s.kata.map(() => ({})); let aktif = 0;
    const lengkap = () => s.kata.every((k, i) => Object.keys(k.pilihan).every(f => pilih[i][f] !== undefined));
    const isi = hasil => {
      const k = s.kata[aktif];
      el.innerHTML = `<div class="matan"><div class="kalimat">${s.kalimat.split(' ').map((t, j) => {
        const i = s.kata.findIndex(x => x.posisi === j);
        return `<button type="button" class="${i >= 0 ? 'bisa' : ''}" ${i >= 0 ? `data-k="${i}" aria-pressed="${i === aktif}"` : 'disabled'}>${ar(t, 'ar-besar')}</button>`;
      }).join('')}</div><small>${esc(s.arti || '')}</small></div>
      ${s.kata.length > 1 ? `<p class="redup">Kata ${aktif + 1} dari ${s.kata.length}. Ketuk kata lain untuk berpindah.</p>` : ''}
      ${Object.entries(k.pilihan).map(([f, op]) => `<fieldset><legend>${NAMA[f] || esc(f)}</legend><div class="kelompok" role="radiogroup">${op.map((o, j) => {
        let kls = '';
        if (hasil) { const sah = hasil[aktif].k[f] === o; kls = sah ? 'benar' : pilih[aktif][f] === j ? 'salah' : ''; }
        return `<button type="button" class="keping ${kls}" role="radio" data-f="${f}" data-j="${j}" aria-checked="${!hasil && pilih[aktif][f] === j}" ${hasil ? 'disabled' : ''}>${kaya(o)}</button>`;
      }).join('')}</div></fieldset>`).join('')}`;
      el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { aktif = +b.dataset.k; isi(hasil); });
      el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => {
        pilih[aktif][b.dataset.f] = +b.dataset.j; isi(); siap(lengkap());
        el.querySelector(`[data-f="${b.dataset.f}"][data-j="${b.dataset.j}"]`).focus({ preventScroll: true });
      });
    };
    isi();
    return () => {
      const hasil = s.kata.map((k, i) => {
        let t = null;
        k.jawabanSah.forEach(j => { const n = Object.keys(k.pilihan).filter(f => k.pilihan[f][pilih[i][f]] === j[f]).length; if (!t || n > t.n) t = { n, k: j }; });
        return { benar: t.n === Object.keys(k.pilihan).length, k: t.k };
      });
      isi(hasil);
      return { benar: hasil.every(h => h.benar), html: s.kata.map((k, i) => `<p><b>${hasil[i].benar ? 'Benar' : 'Belum tepat'}:</b> ${ar(s.kalimat.split(' ')[k.posisi])}: ${kaya(k.penjelasan)}</p>
        ${k.jawabanSah.length > 1 ? `<p>Ada ${k.jawabanSah.length} i'rab yang sah:</p><ul>${k.jawabanSah.map(j => `<li><b>${esc(j.kedudukan)}</b>: ${kaya(j.alasan)}</li>`).join('')}</ul>` : ''}`).join('') };
    };
  }
  jenis.irab = bertahap; jenis.sharaf = bertahap;

  jenis['isi-tasrif'] = (el, s, siap) => {
    const kosong = s.baris.map((b, i) => i).filter(i => s.baris[i].kosong);
    const keping = acak([...kosong.map(i => s.baris[i].bentuk), ...(s.pengecoh || [])]), isian = {};
    let aktif = kosong[0];
    const isi = () => {
      el.innerHTML = `<table class="tasrif">${s.baris.map((b, i) => `<tr><td>${teks(b.dhamir)}${b.arti ? ` <small class="redup">${esc(b.arti)}</small>` : ''}</td><td>${b.kosong ? `<button type="button" class="kosong" data-i="${i}" aria-pressed="${aktif === i}">${isian[i] !== undefined ? ar(keping[isian[i]]) : 'isi'}</button>` : ar(b.bentuk)}</td></tr>`).join('')}</table>
        <div class="keping-ar" style="margin-top:14px">${keping.map((k, j) => `<button type="button" data-j="${j}" ${Object.values(isian).includes(j) ? 'disabled' : ''}>${ar(k)}</button>`).join('')}</div>`;
      el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { aktif = +b.dataset.i; delete isian[aktif]; isi(); siap(false); });
      el.querySelectorAll('[data-j]').forEach(b => b.onclick = () => {
        isian[aktif] = +b.dataset.j;
        const sisa = kosong.filter(i => isian[i] === undefined); if (sisa.length) aktif = sisa[0];
        isi(); siap(!sisa.length);
      });
    };
    isi();
    return () => {
      const salah = kosong.filter(i => keping[isian[i]] !== s.baris[i].bentuk);
      el.querySelectorAll('button').forEach(b => { b.disabled = true; if (b.dataset.i) { b.setAttribute('aria-pressed', 'false'); b.classList.add('sel', salah.includes(+b.dataset.i) ? 'salah' : 'benar'); } });
      el.querySelector('.keping-ar').remove();
      return { benar: !salah.length, html: `<ul>${(salah.length ? salah : kosong).map(i => `<li>${teks(s.baris[i].dhamir)}: ${ar(s.baris[i].bentuk)} ${kaya(s.baris[i].alasan || '')}</li>`).join('')}</ul>` };
    };
  };

  NS.soal = {
    pasang(el, s, selesai) {
      el.innerHTML = `${kepala(s)}<div class="badan"></div><div class="hasil" aria-live="polite"></div><div class="baris"><button type="button" class="tombol penuh" disabled>Periksa jawaban</button></div>`;
      const tombol = el.querySelector('.baris .tombol');
      const periksa = jenis[s.tipe](el.querySelector('.badan'), s, ok => { tombol.disabled = !ok; });
      tombol.onclick = () => {
        const h = periksa();
        el.querySelector('.hasil').innerHTML = `<div class="umpan ${h.benar ? 'ya' : 'tidak'}"><p><b>${h.benar ? 'Benar.' : 'Belum tepat.'}</b></p>${h.html}</div>`;
        tombol.parentElement.remove();
        selesai(h.benar);
      };
    }
  };
})(window.NS);
