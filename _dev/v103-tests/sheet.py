import sys
from PIL import Image,ImageDraw
# usage: sheet.py out.png w a1 b1 a2 b2 ...  (pairs side by side)
out=sys.argv[1];W=int(sys.argv[2]);fs=sys.argv[3:]
rows=[fs[i:i+2] for i in range(0,len(fs),2)]
ims=[[Image.open(f).convert('RGB') for f in r] for r in rows]
h=int(W*720/1280)
sh=Image.new('RGB',(W*2,h*len(rows)+0),'black')
for y,r in enumerate(ims):
  for x,im in enumerate(r):
    sh.paste(im.resize((W,h)),(x*W,y*h));ImageDraw.Draw(sh).text((x*W+6,y*h+6),rows[y][x].split('/')[-2]+'/'+rows[y][x].split('/')[-1],fill='yellow')
sh.save(out)
