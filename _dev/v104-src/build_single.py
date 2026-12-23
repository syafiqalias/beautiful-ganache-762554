#!/usr/bin/env python3
"""Single-file build: index.html with the v104 model packs, three.js r128 and the lobby music inside, for opening one file straight from a phone.
python3 _dev/v104-src/build_single.py <three.min.js r128> <out.html>   (run build.py first)"""
import os, sys, base64
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); three, out = sys.argv[1:3]
rd = lambda p: open(p, encoding='utf-8').read()
html = rd(os.path.join(ROOT, 'index.html'))
def sub(a, b):
    global html
    if html.count(a) != 1: raise SystemExit('anchor not found exactly once: ' + a[:70])
    html = html.replace(a, b)
def js(t):
    if '</script' in t.lower(): raise SystemExit('script end tag inside an embedded file')
    return t
t = js(rd(three))
if '"128"' not in t: raise SystemExit('three.js r128 expected')
sub('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>', '<script>' + t + '</script>')
sub('<script id="v104">', '<script id="v104packs">' + ''.join(js(rd(os.path.join(ROOT, 'assets/v104', n + '.js'))) for n in ('op', 'mut', 'brute', 'titan')) + '</script>\n<script id="v104">')
sub("el.src='lobby_music.mp3'", "el.src='data:audio/mpeg;base64," + base64.b64encode(open(os.path.join(ROOT, 'lobby_music.mp3'), 'rb').read()).decode() + "'")
sub('<link rel="manifest" href="/manifest.json">\n', '')
open(out, 'w', encoding='utf-8', newline='\n').write(html); print(out, len(html.encode()), 'bytes')
