#!/usr/bin/env python3
"""MINI BLOXY v98 build: (1) applies the anchor-checked inline edits (inline_edits.py, idempotent),
(2) injects the v98 layer (v98.css + core.js + modules) between <!--v98:begin--> and <!--v98:end-->.
Run from anywhere:  python3 _dev/v98-src/build.py   (re-running gives a byte-identical index.html)."""
import os, sys, re
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
INDEX = os.path.join(ROOT, 'index.html')
MODULES = ['fx.js', 'pve_maps.js', 'pve_boss.js', 'pve_more.js', 'pvp.js', 'social.js', 'shop.js', 'char.js']
sys.path.insert(0, HERE)
import inline_edits

def rd(n):
    with open(os.path.join(HERE, n), encoding='utf-8') as f: return f.read()

def block():
    css = rd('v98.css')
    js = rd('core.js')
    for m in MODULES:
        body = rd(m)
        js += ("\n/* ===== %s ===== */\nif(window.V98)(function(){'use strict';"
               "const {$,F,esc,fmt,tst,coarse,inPVP,inCoop,rng,ADD,LS,TAU}=V98.lib;\n%s\n})();\n" % (m, body))
    return ('<!--v98:begin-->\n<style id="v98css">\n' + css + '\n</style>\n<script id="v98">\n' + js + '\n</script>\n<!--v98:end-->\n')

def main():
    with open(INDEX, encoding='utf-8') as f: html = f.read()
    html = inline_edits.apply(html)
    html = re.sub(r'<!--v98:begin-->.*?<!--v98:end-->\n', '', html, flags=re.S)
    anchor = '<!--v97:end-->\n'
    if html.count(anchor) != 1: raise SystemExit('v97 end anchor not found exactly once')
    html = html.replace(anchor, anchor + block())
    with open(INDEX, 'w', encoding='utf-8', newline='\n') as f: f.write(html)
    print('index.html', len(html.encode('utf-8')), 'bytes')

if __name__ == '__main__': main()
