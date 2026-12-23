#!/usr/bin/env python3
"""Buat dist/nahwu-shorof.html dan perbarui daftar simpanan luring di sw.js. Jalankan: python3 alat/gabung.py"""
import json, re
from pathlib import Path
A = Path(__file__).resolve().parent.parent
baca = lambda p: (A / p).read_text(encoding='utf-8')
data = {p.stem: json.loads(p.read_text(encoding='utf-8')) for p in sorted((A / 'data').glob('*.json'))}
h = baca('index.html')
h = h.replace('<link rel="stylesheet" href="css/style.css">', '<style>\n' + baca('css/style.css') + '</style>')
h = re.sub(r'<script src="(js/[\w-]+\.js)"></script>', lambda m: '<script>\n' + baca(m[1]) + '</script>', h)
isi = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
h = h.replace('<script>', '<script>window.__DATA__=' + isi + ';</script>\n<script>', 1)
h = re.sub(r'<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\n', '', h)
(A / 'dist').mkdir(exist_ok=True)
(A / 'dist/nahwu-shorof.html').write_text(h, encoding='utf-8')
print(f'dist/nahwu-shorof.html dibuat, {len(h.encode()) // 1024} KB, {len(data)} file data.')

# Daftar file untuk pemakaian tanpa internet, dengan versi dari isi file.
import hashlib
f = ['index.html', 'manifest.webmanifest', 'css/style.css'] + [str(p.relative_to(A)) for g in ('js/*.js', 'data/*.json', 'ikon/*.png') for p in sorted(A.glob(g))]
v = hashlib.sha256(b''.join((A / x).read_bytes() for x in f)).hexdigest()[:10]
s = re.sub(r'const VERSI = .*;', f"const VERSI = 'nahwu-{v}';", baca('sw.js'))
s = re.sub(r'const FILE = .*;', 'const FILE = ' + json.dumps(['./'] + f) + ';', s)
(A / 'sw.js').write_text(s, encoding='utf-8')
print('sw.js diperbarui, versi', v)
