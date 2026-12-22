#!/usr/bin/env python3
"""Packs <name>.bin (gzip) + <name>_col.jpg + <name>_nao.jpg into assets/v104/<name>.js (works from file://, itch.io and the service worker)."""
import sys, os, gzip, base64
src, out = sys.argv[1:3]
for n in sys.argv[3:]:
    b = lambda p: base64.b64encode(p).decode()
    d = os.path.join(src, n, n)
    z = gzip.compress(open(d + '.bin', 'rb').read(), 9, mtime=0)
    s = "(window.V104D=window.V104D||{}).%s={bin:'%s',col:'%s',nao:'%s'};\n" % (n, b(z), b(open(d + '_col.jpg', 'rb').read()), b(open(d + '_nao.jpg', 'rb').read()))
    open(os.path.join(out, n + '.js'), 'w').write(s); print(n, len(s))
