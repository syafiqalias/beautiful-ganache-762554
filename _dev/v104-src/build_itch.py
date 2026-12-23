#!/usr/bin/env python3
"""itch.io package: index.html at the ZIP root, relative paths, three.js r128 bundled, no service worker, no docs or _dev.
python3 _dev/v104-src/build_itch.py <three.min.js r128> <out.zip>   (run build.py first)"""
import os, sys, zipfile
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); three, out = sys.argv[1:3]
html = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
if '"128"' not in open(three, encoding='utf-8').read(): raise SystemExit('three.js r128 expected')
def sub(a, b, n=1):
    global html
    if html.count(a) != n: raise SystemExit('anchor count is not %d: %s' % (n, a[:70]))
    html = html.replace(a, b)
sub('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>', '<script src="assets/three.min.js"></script>')
sub('<link rel="manifest" href="/manifest.json">\n', '')
sub('href="/icon-192.png"', 'href="icon-192.png"', 2)
sub('href="/icon-512.png"', 'href="icon-512.png"')
sub('if("serviceWorker" in navigator && window.isSecureContext){', 'if(false){ // itch.io build: no service worker')
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    z.writestr('index.html', html); z.write(three, 'assets/three.min.js')
    for f in ['lobby_music.mp3', 'icon-192.png', 'icon-512.png'] + ['assets/v104/%s.js' % n for n in ('op', 'mut', 'brute', 'titan')]: z.write(os.path.join(ROOT, f), f)
    print(out, len(z.namelist()), 'files', sum(i.file_size for i in z.infolist()), 'bytes unpacked')
