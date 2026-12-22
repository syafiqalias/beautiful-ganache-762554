import os,sys
from PIL import Image,ImageDraw
A='shots_v101';B='shots_v103_high';L='live';O='build/MINI-BLOXY-v103-SYAFIQ-STUDIO/_dev/v103-audit'
os.makedirs(O+'/v101_high',exist_ok=True);os.makedirs(O+'/v103_high',exist_ok=True);os.makedirs(O+'/v103_ultra',exist_ok=True);os.makedirs(O+'/compare',exist_ok=True)
def jp(src,dst):Image.open(src).convert('RGB').save(dst,quality=86)
for f in sorted(os.listdir(A)):jp(A+'/'+f,O+'/v101_high/'+f[:-4]+'.jpg')
for f in sorted(os.listdir(B)):jp(B+'/'+f,O+'/v103_high/'+f[:-4]+'.jpg')
U={}
import glob
for f in glob.glob(L+'/f_*.png')+[L+'/mobile_medium_ingame.png']:
  n=os.path.basename(f)[:-4]
  if n.startswith('f_'):n=n[2:]
  n=n.replace('gp0_','preset_LOW_').replace('gp1_','preset_MEDIUM_').replace('gp2_','preset_HIGH_').replace('gp3_','preset_ULTRA_').replace('wxtp_','weather_tp_').replace('wx_','weather_')
  U[os.path.basename(f)[:-4]]=n
for k,v in U.items():
  if os.path.exists(L+'/'+k+'.png'):jp(L+'/'+k+'.png',O+'/v103_ultra/'+v+'.jpg')
def pair(name,a,b,la='v101 (HIGH)',lb='v103 (HIGH)'):
  ia=Image.open(a).convert('RGB').resize((960,540));ib=Image.open(b).convert('RGB').resize((960,540))
  sh=Image.new('RGB',(1920,570),(12,12,16));sh.paste(ia,(0,30));sh.paste(ib,(960,30));d=ImageDraw.Draw(sh)
  d.text((8,8),la+'  -  '+name,fill=(255,220,80));d.text((968,8),lb+'  -  '+name,fill=(255,220,80));sh.save(O+'/compare/'+name+'.jpg',quality=86)
for f in sorted(os.listdir(B)):
  if os.path.exists(A+'/'+f) and not f.endswith('_ui.png'):pair(f[:-4],A+'/'+f,B+'/'+f)
print(len(os.listdir(O+'/compare')),'pairs')
