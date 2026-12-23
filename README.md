# Nahwu Shorof dari Nol

24 level nahwu shorof untuk orang Indonesia, dari harakat sampai membaca teks Arab tanpa harakat.

HTML, CSS, dan JavaScript biasa, tanpa server aplikasi dan tanpa instalasi.

## Menjalankan

| Kebutuhan | Cara |
|---|---|
| Coba cepat, termasuk di HP | Buka `dist/nahwu-shorof.html` |
| Mengubah isi atau kode | Jalankan `python3 -m http.server` di folder ini, buka `http://localhost:8000` |
| Hosting | Unggah seluruh folder ke hosting statis. Untuk GitHub Pages: Settings, Pages, Deploy from a branch, `main`, `/ (root)` |
| Pasang di HP | Buka alamat hosting di Chrome, menu titik tiga, Tambahkan ke layar utama. Setelah dibuka sekali, aplikasi jalan tanpa internet |

`index.html` tidak bisa dibuka dengan klik ganda karena browser melarangnya membaca file JSON. Versi `dist` tidak terkena batasan ini karena datanya tertanam.

Progres disimpan terpisah untuk setiap alamat. Progres di `dist/nahwu-shorof.html` tidak muncul di `localhost` atau di hosting. Pindahkan lewat Pengaturan, Unduh cadangan.

## Setelah mengubah isi

```
python3 alat/periksa.py    # periksa harakat, kunci jawaban, bacaan Latin, tasrif
python3 alat/gabung.py     # buat ulang dist/nahwu-shorof.html
```

## Mengubah isi level

Sunting `data/level-NN.json`, lalu jalankan kedua perintah di atas. Perintah kedua juga memperbarui versi di `sw.js`, sehingga HP pengguna mengambil isi terbaru.

## Aturan data

- ID soal: `L01-l03` (latihan) atau `L01-k03` (kuis). Dua angka setelah `L` adalah nomor level.
- `untuk`: `latihan` atau `kuis`. `benar`: urutan jawaban benar, dihitung dari 0. Pilihan diacak saat tampil.
- `status`: `diperiksa-penyusun`, `PERLU DIPERIKSA` (tampil di aplikasi), atau `disahkan-ahli`.
- Dalam teks: `**tebal**` dan `[[istilah]]` (harus ada di kamus).
- Soal `irab` dan `sharaf` memakai daftar `kata`, masing-masing dengan `posisi`, `pilihan`, dan `jawabanSah` (boleh lebih dari satu).
- Tulisan yang sengaja salah didaftarkan di `alat/sengaja.json`.

## Font

Amiri, Noto Naskh Arabic, dan Alegreya Sans dimuat dari Google Fonts. Tanpa internet, aplikasi memakai font Arab bawaan perangkat.

## Status pemeriksaan isi

Isi disusun dengan bantuan AI dan diperiksa secara otomatis, tetapi belum disahkan ahli nahwu shorof. Rujukan kitab menyebut nama bab, bukan kutipan.
