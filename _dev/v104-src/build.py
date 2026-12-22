#!/usr/bin/env python3
"""MINI BLOXY v104 build: (1) anchor-checked inline edits (inline_edits.py, idempotent), (2) injects the v104 layer between
<!--v104:begin--> and <!--v104:end--> right after the v103 block.  python3 _dev/v104-src/build.py  (re-running is byte-identical)."""
import os, sys, re
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); INDEX = os.path.join(ROOT, 'index.html')
LIB = ['rig.js', 'guns.js', 'reload.js', 'hold.js', 'fpv.js']
MODULES = ['actors.js', 'view.js', 'fx.js', 'audio.js', 'monsters.js', 'boss.js', 'nav.js', 'yard.js', 'frontline.js', 'atmos.js', 'loadout.js', 'ui.js', 'init.js']
sys.path.insert(0, HERE); sys.dont_write_bytecode = True
import inline_edits
def rd(n):
    with open(os.path.join(HERE, n), encoding='utf-8') as f: return f.read()
def block():
    js = rd('core.js')
    js += "\nif(window.V104)(function(){'use strict';\nconst RIG=V104.RIG={},GUN=V104.GUN={},{lerp}=V104.lib;\n" + '\n'.join(rd(m) for m in LIB) + '\n})();\n'
    for m in MODULES:
        if os.path.exists(os.path.join(HERE, m)):
            js += "\n/* ===== %s ===== */\nif(window.V104)(function(){'use strict';const {$,F,tst,coarse,inPVP,lobbyOn,TAU,clamp,lerp,rng,V3,damp,ease,sat}=V104.lib,{RIG,GUN}=V104;\n%s\n})();\n" % (m, rd(m))
    css = rd('v104.css') if os.path.exists(os.path.join(HERE, 'v104.css')) else ''
    if '</script' in js: raise SystemExit('script end tag inside the bundle')
    return '<!--v104:begin-->\n<style id="v104css">\n' + css + '\n</style>\n<script id="v104">\n' + js + '\n</script>\n<!--v104:end-->\n'
def main():
    with open(INDEX, encoding='utf-8') as f: html = f.read()
    html = inline_edits.apply(html)
    html = re.sub(r'<!--v104:begin-->.*?<!--v104:end-->\n', '', html, flags=re.S)
    a = '<!--v103:end-->\n'
    if html.count(a) != 1: raise SystemExit('v103 end anchor not found exactly once')
    html = html.replace(a, a + block())
    with open(INDEX, 'w', encoding='utf-8', newline='\n') as f: f.write(html)
    print('index.html', len(html.encode('utf-8')), 'bytes')
if __name__ == '__main__': main()
