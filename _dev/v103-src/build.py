#!/usr/bin/env python3
"""MINI BLOXY v103 build: (1) applies the anchor-checked inline edits (inline_edits.py, idempotent),
(2) injects the v103 layer (v103.css + core.js + modules) between <!--v103:begin--> and <!--v103:end--> right after the v98 block.
Run from anywhere:  python3 _dev/v103-src/build.py   (re-running gives a byte-identical index.html)."""
import os, sys, re
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
INDEX = os.path.join(ROOT, 'index.html')
MODULES = ['mat.js', 'post.js', 'sky.js', 'weather.js', 'env.js', 'char.js', 'init.js']
sys.path.insert(0, HERE)
import inline_edits

def rd(n):
    with open(os.path.join(HERE, n), encoding='utf-8') as f: return f.read()

def block():
    css = rd('v103.css')
    js = rd('core.js')
    for m in MODULES:
        if not os.path.exists(os.path.join(HERE, m)): continue
        js += ("\n/* ===== %s ===== */\nif(window.V103)(function(){'use strict';"
               "const {$,F,tst,coarse,inPVP,lobbyOn,parkOn,TAU,clamp,lerp,rng}=V103.lib;const MU=V103.mu;\n%s\n})();\n" % (m, rd(m)))
    return ('<!--v103:begin-->\n<style id="v103css">\n' + css + '\n</style>\n<script id="v103">\n' + js + '\n</script>\n<!--v103:end-->\n')

def main():
    with open(INDEX, encoding='utf-8') as f: html = f.read()
    html = inline_edits.apply(html)
    html = re.sub(r'<!--v103:begin-->.*?<!--v103:end-->\n', '', html, flags=re.S)
    anchor = '<!--v98:end-->\n'
    if html.count(anchor) != 1: raise SystemExit('v98 end anchor not found exactly once')
    html = html.replace(anchor, anchor + block())
    with open(INDEX, 'w', encoding='utf-8', newline='\n') as f: f.write(html)
    print('index.html', len(html.encode('utf-8')), 'bytes')

if __name__ == '__main__': main()
