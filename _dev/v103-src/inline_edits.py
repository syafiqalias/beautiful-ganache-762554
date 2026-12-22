"""MINI BLOXY v103 inline edits outside the v103 block (anchor-checked, idempotent).
If an anchor is missing the build stops instead of guessing."""
EDITS = [
    # 1 v82 render hook: hand the main-scene frame to the v103 pipeline first (it returns false to fall back to the v82 passes)
    ("v82 post hook",
     "pipeSize(POST.pipe,dbs.x,dbs.y);runPost(POST.pipe,sc,cam,null);ok=true",
     "if(!(V.post2&&V.post2(sc,cam,baseRender,rawRender))){pipeSize(POST.pipe,dbs.x,dbs.y);runPost(POST.pipe,sc,cam,null)}ok=true"),
    # 2 service worker cache name (new build → fresh cache)
]
def apply(html):
    for name, old, new in EDITS:
        if html.count(new) == 1 and html.count(old) == 0:
            continue
        if html.count(old) != 1:
            raise SystemExit('anchor not found exactly once: ' + name)
        html = html.replace(old, new)
    return html
