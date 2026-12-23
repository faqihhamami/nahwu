#!/usr/bin/env python3
"""Pemeriksa data. Jalankan dari folder proyek: python3 alat/periksa.py"""
import json, re, sys
from pathlib import Path
D = Path(__file__).resolve().parent.parent / 'data'
muat = lambda n: json.loads((D / f'{n}.json').read_text(encoding='utf-8'))
galat, hitung = [], {'kata Arab': 0, 'soal': 0, 'bentuk tasrif': 0}
F, K, DM, FT, KT, DT, S, SY = '\u064e\u0650\u064f\u064b\u064d\u064c\u0652\u0651'
VOK = set(F + K + DM + FT + KT + DT + S)
HURUF, TANDA = r'\u0621-\u063A\u0641-\u064A', r'\u064B-\u0652'
SYAMS, QAMAR = set('تثدذرزسشصضطظلن'), set('ابجحخعغفقكمهويأإآ')
JENIS = {'pilihan-ganda', 'jodohkan', 'susun-kalimat', 'gundul', 'irab', 'sharaf', 'isi-tasrif'}

def pecah(k):
    h = []
    for c in k:
        if re.match(f'[{TANDA}]', c) and h: h[-1][1].append(c)
        else: h.append((c, []))
    return h

def periksa_kata(k):
    """Kembalikan daftar masalah pada satu kata berharakat."""
    m = []
    if k.endswith(('عَمْرٌو', 'عَمْرٍو')): k = k[:-1]                                  # wau pembeda, tidak dibaca
    h = pecah(k)
    al = (k.startswith('ال') and not re.match('الَّ[ذت]', k)) or re.match(f'[وفبكت][{F}{K}]ال', k)
    for i, (c, t) in enumerate(h):
        v = [x for x in t if x in VOK]; seb = h[i-1] if i else None
        if len(v) > 1: m.append(f'{c} punya dua harakat')
        if SY in t and not v: m.append(f'{c} bertasydid tanpa harakat')
        if v and v[0] in FT + KT + DT and i < len(h) - 1 and not (v[0] == FT and h[i+1][0] in 'اى'): m.append('tanwin di tengah kata')
        if t: continue
        sv = [x for x in seb[1] if x in VOK] if seb else []
        if c in 'اىآ': continue                                            # alif, hamzah washal
        if c == 'و' and sv == [DM]: continue                               # mad
        if c == 'ي' and sv == [K]: continue
        if c == 'ل' and al and seb and seb[0] == 'ا' and i + 1 < len(h) and SY in h[i+1][1]: continue
        if k.startswith('لِل') and i == 1 and SY in h[2][1]: continue           # لِلطَّالِبِ
        if c in 'اى' : continue
        m.append(f'{c} tanpa tanda')
    if al:
        j = k.index('ال'); sisa = pecah(k[j:])
        if len(sisa) > 2:
            lam, n = sisa[1], sisa[2]
            if n[0] in SYAMS and (SY not in n[1] or lam[1]): m.append('alif lam syamsiyah salah tulis')
            if n[0] in QAMAR and lam[1] != [S]: m.append('alif lam qamariyah tanpa sukun')
        if any(x in k for x in FT + KT + DT): m.append('alif lam bersama tanwin')
    return m

def teks(o, jalur=''):
    if isinstance(o, dict):
        for k, v in o.items(): yield from teks(v, f'{jalur}.{k}')
    elif isinstance(o, list):
        for i, v in enumerate(o): yield from teks(v, f'{jalur}[{i}]')
    elif isinstance(o, str): yield jalur, o

# Tulisan yang sengaja salah atau tanpa harakat, dipakai sebagai contoh kesalahan dan pengecoh.
SENGAJA = set(json.loads((D.parent / 'alat' / 'sengaja.json').read_text(encoding='utf-8'))) | {'وا', 'ونَ', 'ينَ', 'اء', 'ات'}

def periksa_harakat(nama, o):
    for jalur, s in teks(o):
        if re.search(r'potongan|pengecoh|akar|harakatAin', jalur): continue
        for k in re.findall(f'[{HURUF}\u0640{TANDA}]+', s):
            if '\u0640' in k or k in SENGAJA: continue
            if len(pecah(k)) == 1: continue                              # huruf tunggal sebagai penjelasan
            hitung['kata Arab'] += 1
            for x in periksa_kata(k): galat.append(f'{nama}{jalur}: {k}: {x}')

def periksa_soal(nama, soal, ids):
    for s in soal:
        hitung['soal'] += 1; i = s['id']
        if i in ids: galat.append(f'{i}: ID ganda')
        ids.add(i)
        if s['tipe'] not in JENIS: galat.append(f'{i}: tipe tidak dikenal'); continue
        if s['status'] not in ('diperiksa-penyusun', 'PERLU DIPERIKSA', 'disahkan-ahli'): galat.append(f'{i}: status')
        if s['tipe'] == 'pilihan-ganda':
            o = [p['teks'] for p in s['pilihan']]
            if not 0 <= s['benar'] < len(o) or len(set(o)) != len(o) or len(o) < 2: galat.append(f'{i}: pilihan')
            if any(not p['alasan'] for p in s['pilihan']): galat.append(f'{i}: alasan kosong')
        if s['tipe'] == 'jodohkan':
            for f in ('kiri', 'kanan'):
                if len({p[f] for p in s['pasangan']}) != len(s['pasangan']): galat.append(f'{i}: {f} kembar')
        if s['tipe'] == 'susun-kalimat':
            if set(s['pengecoh']) & set(s['potongan']): galat.append(f'{i}: pengecoh sama dengan kunci')
            gab = s['pemisah'].join(s['potongan'])
            for k in gab.split(): galat.extend(f'{i}: {k}: {x}' for x in periksa_kata(k))
        if s['tipe'] in ('irab', 'sharaf'):
            for k in s['kata']:
                for j in k['jawabanSah']:
                    for f, op in k['pilihan'].items():
                        if j.get(f) not in op: galat.append(f'{i}: jawaban {f} tidak ada di pilihan')

# Bacaan Latin disusun ulang dari tulisan Arab, lalu dibandingkan dengan yang tertulis di data.
LT = dict(zip('بتثجحخدذرزسشصضطظعغفقكلمنهويءأإؤئة', "b t ts j h kh d dz r z s sy sh dh th zh ' gh f q k l m n h w y ' ' ' ' ' t".split()))
VK = {F: 'a', K: 'i', DM: 'u', FT: 'an', KT: 'in', DT: 'un', S: ''}
def latin(frasa):
    hasil = []
    for k in frasa.split():
        h = pecah(k); al = 0; r = ''
        for i, (c, t) in enumerate(h):
            v = next((VK[x] for x in t if x in VK), None); seb = h[i-1] if i else None
            sv = [x for x in seb[1] if x in VK] if seb else []
            if c in 'اى' and v is None:
                lam = i + 1 < len(h) and h[i+1][0] == 'ل' and h[i+1][1] in ([], [S])
                if lam and (i == 0 or i == 1 and seb[0] in 'وفبكت'): al = 1; r += 'a' if i == 0 else ''
                elif sv == [F]: r += 'a'
                elif sv == [DM] and seb[0] == 'و': pass
                continue
            if c == 'ا': r += v or ''; continue                               # hamzah washal berharakat
            if al == 1 and c == 'ل':
                al = 2
                r += (LT[h[i+1][0]] if not t else 'l') + '-'; lebur = not t; continue
            if v is None: r += {'و': 'u', 'ي': 'i'}.get(c, ''); continue        # mad
            if v == '' and sv == [F] and c in 'وي': r += {'و': 'u', 'ي': 'i'}[c]; continue   # lin
            d = LT[c]
            if i == 0 and c in 'أإ': d = ''
            if SY in t and not (al == 2 and h[i-1][0] == 'ل' and not h[i-1][1]): r += d
            r += d + v
        if hasil and r.startswith('al-') or hasil and re.match('a(.+)-', r) and k.startswith('ال'):
            q = hasil.pop(); q = q[:-1] if q[-2:] in ('ii', 'aa', 'uu') else q
            r = q + r[1:]
        hasil.append(r)
    return ' '.join(hasil)
KHUSUS = {'هَذَا', 'هَذِهِ', 'ذَلِكَ', 'هَؤُلَاءِ', 'أُولَئِكَ', 'الَّذِي'}   # alif dibaca tetapi tidak ditulis
def cek_baca(i, a, b):
    hitung['bacaan'] = hitung.get('bacaan', 0) + 1
    if latin(a) != b: galat.append(f'{i}: {a} dihitung "{latin(a)}", tertulis "{b}"')
def cek_soal_baca(s):
    if not s['id'].startswith(('L01', 'P01')) and 'agar dibaca' not in s.get('tanya', ''): return
    i, q = s['id'], s.get('tanya', ''); kut = re.search(r'"([^"]+)"', q)
    if s['tipe'] == 'pilihan-ganda':
        o = [p['teks'] for p in s['pilihan']]
        if q == 'Bagaimana kata ini dibaca?':
            cek_baca(i, s['ar'], o[0])
            if latin(s['ar']) in o[1:]: galat.append(f'{i}: pengecoh sama dengan bacaan benar')
        elif kut and re.search('dibaca "|untuk "', q) and re.search(f'[{F}{K}]', o[0]):
            cek_baca(i, o[0], kut[1])
    elif s['tipe'] == 'gundul' and 'dibaca' in q: cek_baca(i, s['jawabanSah'][0], kut[1])
    elif s['tipe'] == 'susun-kalimat' and kut: cek_baca(i, ''.join(s['potongan']), kut[1])
    elif s['tipe'] == 'jodohkan' and re.search('cara bacanya|bunyinya', q):
        for p in s['pasangan']: cek_baca(i, p['kiri'], p['kanan'])

indeks, kamus, ids = muat('indeks'), muat('kamus'), set()
istilah = {x['nama'] for x in kamus['istilah']}
for l in indeks['level']:
    if any(p >= l['id'] for p in l['prasyarat']): galat.append(f"level {l['id']}: prasyarat")
    if not l['tersedia']: continue
    n = f"level-{l['id']:02d}"; o = muat(n)
    if o['judul'] != l['judul'] or o['prasyarat'] != l['prasyarat']: galat.append(f'{n}: judul atau prasyarat beda dengan indeks')
    if len(o['contoh']) < 5: galat.append(f'{n}: contoh kurang dari 5')
    kuis = [s for s in o['soal'] if s['untuk'] == 'kuis']
    if len(kuis) < 30: galat.append(f'{n}: soal kuis kurang dari 30')
    for s in o['soal']:
        for k in s['keterampilan']:
            if k not in indeks['keterampilan']: galat.append(f"{s['id']}: keterampilan {k}")
    for _, s in teks(o):
        for i in re.findall(r'\[\[(.+?)\]\]', s):
            if i not in istilah: galat.append(f'{n}: istilah "{i}" tidak ada di kamus')
    for k, v in indeks['keterampilan'].items():
        if v['level'] == l['id'] and v['materi'] >= len(o['materi']): galat.append(f'{k}: kartu materi tidak ada')
    periksa_soal(n, o['soal'], ids); periksa_harakat(n, o)
    for s in o['soal']: cek_soal_baca(s)
    for c in o['contoh']:
        if 'baca' in c and not re.search('هَذ|ذَلِكَ|هَؤُلَاءِ|أُولَئِكَ', c['ar']): cek_baca(n, c['ar'], c['baca'])
    if {s['tipe'] for s in o['soal'] if s['untuk'] == 'latihan'} == {'pilihan-ganda'}: galat.append(f'{n}: latihan kurang beragam')
for b in muat('penempatan')['blok']:
    periksa_soal('penempatan', b.get('soal', []), ids)
    for s in b.get('soal', []): cek_soal_baca(s)
    for i in b.get('id', []):
        if i not in ids: galat.append(f'penempatan: {i} tidak ada')
for v in kamus['kosakata']:
    if v['ar'] not in KHUSUS: cek_baca('kamus', v['ar'], v['baca'])
for n in ('penempatan', 'kamus', 'tasrif'): periksa_harakat(n, muat(n))

# Tasrif fi'il tsulatsi shahih disusun ulang dari akar kata, lalu dibandingkan dengan JSON.
def susun(a, hm, hu):
    f, e, l = a; b = f + F + e + hm + l; m = f + S + e + hu + l
    w = DM if hu == DM else K; am = 'ا' + w + m
    ma = [F, F+'ا', DM+'وا', F+'ت'+S, F+'ت'+F+'ا', S+'ن'+F, S+'ت'+F, S+'ت'+DM+'م'+F+'ا', S+'ت'+DM+'م'+S, S+'ت'+K, S+'ت'+DM+'م'+F+'ا', S+'ت'+DM+'ن'+SY+F, S+'ت'+DM, S+'ن'+F+'ا']
    an, un, i_n, na = F+'ان'+K, DM+'ون'+F, K+'ين'+F, S+'ن'+F
    mu = [('ي', DM), ('ي', an), ('ي', un), ('ت', DM), ('ت', an), ('ي', na), ('ت', DM), ('ت', an), ('ت', un), ('ت', i_n), ('ت', an), ('ت', na), ('أ', DM), ('ن', DM)]
    return {'Madhi': [b + x for x in ma], "Mudhari'": [p + F + m + x for p, x in mu], 'Amr': [am + x for x in (S, F+'ا', DM+'وا', K+'ي', F+'ا', S+'ن'+F)]}
rapi = lambda s: [(c, sorted(t)) for c, t in pecah(s)]
for v in muat('tasrif')['fiil']:
    if 'akar' not in v: continue
    hasil = susun(v['akar'], v['harakatAinMadhi'], v['harakatAinMudhari'])
    for b in v['bentuk']:
        if b['nama'] == 'Istilahi': continue
        h = hasil[b['nama']]
        if len(h) != len(b['isi']): galat.append(f"tasrif {v['dasar']} {b['nama']}: jumlah")
        for (dh, _, a), k in zip(b['isi'], h):
            hitung['bentuk tasrif'] += 1
            if rapi(a) != rapi(k): galat.append(f"tasrif {dh}: JSON {a}, aturan {k}")

# Tasrif istilahi dan soal sharaf: ف ع ل pada wazan diganti akar kata, lalu dibandingkan.
WZ = {'أَكْرَمَ': ('كرم', 'أَفْعَلَ يُفْعِلُ إِفْعَالًا مُفْعِلٌ مُفْعَلٌ أَفْعِلْ'), 'عَلَّمَ': ('علم', 'فَعَّلَ يُفَعِّلُ تَفْعِيلًا مُفَعِّلٌ مُفَعَّلٌ فَعِّلْ'), 'شَاهَدَ': ('شهد', 'فَاعَلَ يُفَاعِلُ مُفَاعَلَةً مُفَاعِلٌ مُفَاعَلٌ فَاعِلْ'), 'تَعَلَّمَ': ('علم', 'تَفَعَّلَ يَتَفَعَّلُ تَفَعُّلًا مُتَفَعِّلٌ مُتَفَعَّلٌ تَفَعَّلْ'), 'اِجْتَمَعَ': ('جمع', 'اِفْتَعَلَ يَفْتَعِلُ اِفْتِعَالًا مُفْتَعِلٌ مُفْتَعَلٌ اِفْتَعِلْ'), 'اِنْكَسَرَ': ('كسر', 'اِنْفَعَلَ يَنْفَعِلُ اِنْفِعَالًا مُنْفَعِلٌ مُنْفَعَلٌ اِنْفَعِلْ'), 'اِسْتَخْرَجَ': ('خرج', 'اِسْتَفْعَلَ يَسْتَفْعِلُ اِسْتِفْعَالًا مُسْتَفْعِلٌ مُسْتَفْعَلٌ اِسْتَفْعِلْ')}
ganti = lambda w, r: ''.join(dict(zip('فعل', r)).get(c, c) for c in w)
for v in muat('tasrif')['fiil']:
    for b in v['bentuk']:
        if b['nama'] == 'Istilahi' and v['dasar'] in WZ:
            r, w = WZ[v['dasar']]
            for x, y in zip(b['isi'], w.split()):
                hitung['bentuk tasrif'] += 1
                if rapi(x[2]) != rapi(ganti(y, r)): galat.append(f"istilahi {v['dasar']}: {x[2]}, seharusnya {ganti(y, r)}")
for l in indeks['level']:
    if not l['tersedia']: continue
    for s in muat(f"level-{l['id']:02d}")['soal']:
        if s['tipe'] == 'sharaf':
            j = s['kata'][0]['jawabanSah'][0]
            if j.get('proses', "Tidak ada i'lal") == "Tidak ada i'lal" and rapi(ganti(j['wazan'], j['akar'].split())) != rapi(s['kalimat']): galat.append(f"{s['id']}: wazan tidak cocok")

print('\n'.join(galat) if galat else 'Tidak ada masalah.')
print(', '.join(f'{v} {k}' for k, v in hitung.items()), 'diperiksa.')
sys.exit(bool(galat))
