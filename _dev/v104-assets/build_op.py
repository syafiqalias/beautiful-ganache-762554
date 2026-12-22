"""OPERATOR build: CC0 MakeHuman body + uniform, custom tactical gear -> atlas-baked, skinned, modular mesh with 2 LODs."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
from export import finish
A=sys.argv[1]; OUT=sys.argv[2]; pi=math.pi
bpy.ops.wm.read_factory_settings(use_empty=True)
B=Body(A,[('macrodetails/caucasian-male-young',.7),('macrodetails/african-male-young',.15),('macrodetails/asian-male-young',.15),('macrodetails/universal-male-young-maxmuscle-averageweight',.6)])
h=B.h; V=h.v; J={b[0]:B.J[i] for i,b in enumerate(BONES)}; F4=B.fv; W=B.W; reg=h.b.a['regions']
img=lambda f:bpy.data.images.load(A+'textures/'+f)
# zones
SKIN,TOP,PANTS,VEST,DARK,BOOT,HELM,TRIM,LENS,GLOVE,METAL,HAIR,EYE,PACK=range(14)
ZC={VEST:(.8,)*3}
# ---- skin texture with painted brows
import PIL.Image as PI
sk=np.array(PI.open(A+'textures/skin_young_caucasian_male.jpg').convert('RGB')).astype(np.float32)
def paint_brow():
    p,v,r,w=h.proxy('eyebrows_eyebrow006'); al=np.array(PI.open(A+'textures/eyebrows_eyebrow006.png').convert('RGBA'))[...,3]/255.; Hh=al.shape[0]
    fv,fu=polys(p.a['faceSizes'],p.a['faceVerts'],p.a['faceUVs']); uv=p.a['uvs'].reshape(-1,2); pts=[];av=[]
    g=[(a,b) for a in np.linspace(0,1,26) for b in np.linspace(0,1,26) if a+b<=1]
    def tri(P,U,p3,u2):
        for a,b in g: p3.append(P[0]*(1-a-b)+P[1]*a+P[2]*b); u2.append(U[0]*(1-a-b)+U[1]*a+U[2]*b)
    P3=[];U2=[]
    for f,u in zip(fv,fu):
        for k in range(1,len(f)-1): tri(v[[f[0],f[k],f[k+1]]],uv[[u[0],u[k],u[k+1]]],P3,U2)
    P3=np.array(P3);U2=np.array(U2); a=al[np.clip(((1-U2[:,1])*Hh).astype(int),0,Hh-1),np.clip((U2[:,0]*Hh).astype(int),0,Hh-1)]
    hp=[];hu=[]; c=P3.mean(0)
    for f,u in zip(F4[B.skin],B.fu[B.skin]):
        if reg[f[0]]==255 or V[f[0]][1]<1.6 or V[f[0]][2]<.09 or V[f[0]][1]>1.70: continue
        for t in ((0,1,2),(0,2,3)): tri(V[f[list(t)]],B.uv[u[list(t)]],hp,hu)
    hp=np.array(hp);hu=np.array(hu); d,i=cKDTree(P3[a>.25]).query(hp); aa=a[a>.25][i]; ok=d<.006; cov=np.zeros(sk.shape[:2]); S=sk.shape[0]
    np.maximum.at(cov,(np.clip(((1-hu[ok,1])*S).astype(int),0,S-1),np.clip((hu[ok,0]*S).astype(int),0,S-1)),aa[ok]); cov=np.clip(gaussian_filter(maximum_filter(cov,3),1.6)*1.1,0,.85)[...,None]
    sk[:]=sk*(1-cov)+np.array([38,27,20])*cov
paint_brow(); os.makedirs(OUT,exist_ok=True); PI.fromarray(sk.astype(np.uint8)).save(OUT+'/skin.png')
imgs={'skin':(bpy.data.images.load(OUT+'/skin.png'),None),'suit':(img('outfit_male_casualsuit01.jpg'),img('outfit_male_casualsuit01_normal.jpg')),'eye':(img('eyes_brown.png'),None),'shoe':(img('outfit_shoes02.jpg'),None)}
# ---- uniform
p,sv,sr,sw=h.proxy('outfit_male_casualsuit01'); sv=sv.copy(); suv=p.a['uvs'].reshape(-1,2); sf,sfu=polys(p.a['faceSizes'],p.a['faceVerts'],p.a['faceUVs']); sW=(W[sr]*sw[...,None]).sum(1); sW=np.maximum(sW,0); sW/=sW.sum(1,keepdims=True)
def comps(n,f):
    pa=list(range(n))
    def fd(x):
        while pa[x]!=x: pa[x]=pa[pa[x]]; x=pa[x]
        return x
    for q in f:
        for k in q[1:]: pa[fd(k)]=fd(q[0])
    return np.array([fd(i) for i in range(n)])
cc=comps(len(sv),sf); lab,cnt=np.unique(cc,return_counts=True); info=[(l,c,sv[cc==l][:,1].min(),sv[cc==l][:,1].max(),abs(sv[cc==l][:,0]).max()) for l,c in zip(lab,cnt)]; print('suit parts',[(int(c),round(a,2),round(b,2),round(x,2)) for l,c,a,b,x in info])
zone=[]; keep=[]
for i,f in enumerate(sf):
    c=sv[f].mean(0); l=cc[f[0]]; lo,hi=[(a,b) for q,_,a,b,_ in info if q==l][0]; uvc=suv[sfu[i]].mean(0)
    if hi<.25: continue        # shoes that come with the outfit
    keep.append(i); zone.append(PANTS if lo<.6 else TOP)
suit=M(sv,[sf[i] for i in keep],zone,sW,[suv[sfu[i]] for i in keep],'suit')
def compact(m):
    u=np.unique(np.concatenate([np.array(q) for q in m.f])); mp=np.full(len(m.v),-1); mp[u]=range(len(u)); m.v=m.v[u]; m.W=m.W[u]; m.f=[[int(mp[i]) for i in q] for q in m.f]; return m
compact(suit)
# trouser hems follow the leg so they tuck into the boots
_d,_i=B.kd.query(suit.v); _y=suit.v[:,1]; _k=np.clip((.30-_y)/.09,0,1)*(_y<.31); _dv=suit.v-V[_i]; _n=np.linalg.norm(_dv,axis=1,keepdims=True)+1e-6; suit.v=suit.v*(1-_k[:,None])+(V[_i]+_dv/_n*np.minimum(_n,.006))*_k[:,None]
# ---- head, neck, hands
def bodyfaces(test): return [i for i in range(len(F4)) if F4[i].max()<13380 and reg[F4[i][0]]!=255 and test(F4[i])]
hw=W[:,[BI['head'],BI['jaw'],BI['neck']]].sum(1)
hi=bodyfaces(lambda f:V[f][:,1].min()>1.42 and abs(V[f][:,0]).max()<.115)
# drop the inside of the mouth
hi=[i for i in hi if not (V[F4[i]][:,2].max()<.135 and V[F4[i]][:,1].min()>1.56 and V[F4[i]][:,1].max()<1.625 and abs(V[F4[i]][:,0]).max()<.035 and V[F4[i]][:,2].min()>.02)]
head=compact(M(V.copy(),F4[hi].tolist(),SKIN,W,[B.uv[B.fu[i]] for i in hi],'skin'))
pe,ev,er,ew=h.proxy('eyes_low-poly'); ef,efu=polys(pe.a['faceSizes'],pe.a['faceVerts'],pe.a['faceUVs']); eyes=M(ev,ef,EYE,rigid(len(ev),'head'),[pe.a['uvs'].reshape(-1,2)[q] for q in efu],'eye')
# gloves: hand surface pushed out along the normals
me=bpy.data.meshes.new('n'); me.from_pydata(V.tolist(),[],F4[B.skin].tolist()); me.update(); N=np.array([q.normal[:] for q in me.vertices])
hnd=np.zeros(len(V)); 
for S in 'LR':
    for i,b in enumerate(BONES):
        if b[0].endswith(S) and (b[0].startswith('hand') or b[0][0]=='f' and b[0][1].isdigit()): hnd+=W[:,i]
gi=bodyfaces(lambda f:hnd[f].min()>.35); gv=V+N*.0022; gl=M(gv,F4[gi].tolist(),GLOVE,W); compact(gl)
parts=dict(base=[suit,head,eyes,gl]); bv=B.bvh([(suit.v,suit.f)]); hbv=BVHTree.FromPolygons([tuple(q) for q in V],[tuple(f) for f in F4[bodyfaces(lambda f:V[f][:,1].min()>1.4 and abs(V[f][:,0]).max()<.12)]])
def sub(names,thr,neg=False,xm=9):
    k=[i for i,b in enumerate(BONES) if b[0].startswith(names)]; ex=[]
    vs=[];fs=[];n=0
    for v,f,w in ((V,F4[B.skin].tolist(),W),(suit.v,suit.f,suit.W)):
        t=w[:,k].sum(1); ok=(t<thr) if neg else (t>=thr); ok=ok&(abs(v[:,0])<xm); fs+=[[i+n for i in q] for q in f if all(ok[q])]; vs+=[tuple(p) for p in v]; n+=len(v)
    return BVHTree.FromPolygons(vs,fs)
bvT=sub(('arm','fore','twist','hand','f1','f2','f3','f4','f5'),.35,True); bvN=sub(('arm','fore','twist','hand','f1','f2','f3','f4','f5','clav'),.3,True,.105); bvC=sub(('arm','fore','twist','hand','f1','f2','f3','f4','f5','neck','head','jaw'),.45,True); bvK=B.bvh(); bvS={q:sub(('thigh'+q,'shin'+q,'foot'+q,'toe'+q),.3) for q in 'LR'}
def subk(q):
    k=[i for i,b in enumerate(BONES) if b[0] in('thigh'+q,'shin'+q,'foot'+q,'toe'+q)]; t=W[:,k].sum(1); return BVHTree.FromPolygons([tuple(p) for p in V],[f for f in F4[B.skin].tolist() if t[f].min()>.3])
bvL={q:subk(q) for q in 'LR'}
def add(mod,*ms):
    for m in ms: parts.setdefault(mod,[]).append(m)
rg=lambda m,b:setw(m,lambda n:rigid(n,b))
xf=lambda m,drop=('clav','arm','fore','twist','hand','neck','head','f'):setw(m,B.xfer(m.v,drop))
# ---- boots: shoe + shaft + sole
ps,shv,shr,shw=h.proxy('shoes_shoes02'); shf,shfu=polys(ps.a['faceSizes'],ps.a['faceVerts'],ps.a['faceUVs']); shW=(W[shr]*shw[...,None]).sum(1); shW/=shW.sum(1,keepdims=True); shu=ps.a['uvs'].reshape(-1,2)
add('base',M(shv+np.array([0,.004,0]),shf,BOOT,shW,[shu[q] for q in shfu],'shoe'))
for S,sg in (('L',1),('R',-1)):
    ank=J['foot'+S]; kn=J['shin'+S]; ax=kn-ank; L=np.linalg.norm(ax); fr=Frame(bvS[S],ank-ax/L*.02,ax,(0,0,1),.25)
    m=panel(Frame(bvL[S],ank-ax/L*.02,ax,(0,0,1),.25),-pi*.995,pi*.995,.0,.215,.007,.009,30,11,BOOT,rim=.2,round_=0,smooth=1.0); add('base',xf(m,()))
    for k in range(6): m=panel(Frame(bvL[S],ank-ax/L*.02,ax,(0,0,1),.25),-.36,.36,.030+k*.027,.036+k*.027,.0165,.0035,7,3,DARK,round_=0); add('base',xf(m,()))
    fc=np.array([J['toe'+S][0]*.55+ank[0]*.45,0,0])
    # knee pad: hard cap over soft pad with straps
    fk=Frame(bvS[S],kn-ax/L*.0,ax,(0,0,1),.3)
    a=panel(fk,-.95,.95,-.075,.085,.003,.012,12,10,DARK,round_=.5); b=panel(fk,-.7,.7,-.055,.065,.012,.017,10,8,HELM,round_=.7,rim=.2); c=panel(fk,-pi*.99,pi*.99,.045,.068,.002,.004,28,3,DARK,round_=0); d=panel(fk,-pi*.99,pi*.99,-.062,-.042,.002,.004,28,3,DARK,round_=0)
    for m in (a,b,c,d): add('knee',xf(m,()))
    # elbow pad
    el=J['fore'+S]; a2=J['twist'+S]-el; fe=Frame(bv,el,a2/np.linalg.norm(a2),(sg*.35,.1,-1),.2)
    add('knee',xf(panel(fe,-.9,.9,-.05,.06,.003,.012,10,8,DARK,round_=.6),()))
    # glove cuff + knuckle guard + watch
    hd=J['hand'+S]; fa=hd-J['twist'+S]; fa/=np.linalg.norm(fa); fc=Frame(B.bvh([(gl.v,gl.f)]),hd-fa*.02,fa,(0,1,0),.12); add('base',setw(panel(fc,-pi*.99,pi*.99,-.032,.012,.002,.005,22,4,GLOVE,round_=0),lambda n:rigid(n,'twist'+S)))
    kn3=J['f31'+S]; dirf=(J['f32'+S]-kn3); dirf/=np.linalg.norm(dirf); up=np.array([sg*.35,.94,0]); up-=dirf*np.dot(up,dirf); up/=np.linalg.norm(up); sd=np.cross(up,dirf)
    for f in range(2,6): q=J[f'f{f}1'+S]; add('base',setw(box(q+up*.0095-dirf*.012,(.0165,.009,.022),np.stack([sd,up,dirf],1),DARK,.3),lambda n:rigid(n,'hand'+S)))
    # tactical belt pouches / holster
hz=1.0; fb=Frame(bvT,(0,0,.025),(0,1,0),(0,0,1),.5)
T=lambda m:xf(m)
add('base',T(panel(fb,-pi*.999,pi*.999,.975,1.02,.004,.007,46,4,DARK,round_=0,rim=.6)),T(panel(fb,-.13,.13,.972,1.023,.011,.007,6,5,METAL)))
for t in (.95,1.35,-1.0): add('base',T(panel(fb,t-.17,t+.17,.90,1.015,.012,.036,8,8,VEST)),T(panel(fb,t-.18,t+.18,.985,1.02,.035,.018,8,4,VEST)))
add('base',T(panel(fb,2.3,2.75,.89,1.015,.012,.05,8,8,VEST)),T(panel(fb,-2.75,-2.3,.9,1.015,.012,.045,8,8,VEST)))
th=J['thighR']; ax=J['shinR']-th; fr=Frame(bvS['R'],th,ax/np.linalg.norm(ax),(-1,0,.15),.35)
hl=[panel(fr,-.45,.45,.06,.27,.004,.008,8,8,DARK,round_=.3),panel(fr,-.24,.24,.05,.25,.012,.034,7,9,DARK,round_=.4),panel(fr,-pi*.99,pi*.99,.12,.145,.002,.004,28,3,DARK,round_=0),panel(fr,-pi*.99,pi*.99,.21,.235,.002,.004,28,3,DARK,round_=0),panel(fr,-.14,.14,-.05,.05,.02,.026,6,6,METAL,round_=.4)]
for m in hl: add('holster',xf(m,()))
th=J['thighL']; ax=J['shinL']-th; fr=Frame(bvS['L'],th,ax/np.linalg.norm(ax),(1,0,.15),.35)
for m in (panel(fr,-.5,.5,.09,.27,.004,.008,8,8,VEST),panel(fr,-.4,.4,.11,.26,.012,.03,8,8,VEST),panel(fr,-.42,.42,.09,.14,.03,.02,8,4,VEST),panel(fr,-pi*.99,pi*.99,.16,.185,.002,.004,28,3,DARK,round_=0)): add('holster',xf(m,()))
# ---- plate carrier
C=(0,0,.025); fv=Frame(bvT,C,(0,1,0),(0,0,1),.5); trap=lambda k:(lambda u,v:(u*(1-k*np.clip(v,0,1)**2),v))
add('vest',T(panel(fv,-.98,.98,1.105,1.435,.010,.030,18,18,VEST,shape=trap(.36),smooth=2.4,mx=5)),T(panel(fv,pi-.95,pi+.95,1.10,1.45,.010,.030,18,18,VEST,shape=trap(.30),smooth=2.4,mx=5)))
for s in (1,-1):
    add('vest',T(panel(fv,s*pi/2-.68,s*pi/2+.68,1.115,1.25,.006,.016,12,8,VEST,smooth=2,mx=5,round_=.1)))
    for k in range(3): add('vest',T(panel(fv,s*pi/2-.6,s*pi/2+.6,1.125+k*.042,1.143+k*.042,.021,.004,12,3,DARK,round_=0,smooth=2,mx=5)))
    # shoulder straps over the trapezius
    fs=Frame(bvC,(0,1.33,.02),(1,0,0),(0,1,0),.4); a=.062 if s>0 else -.118; add('vest',T(panel(fs,-1.0,1.05,a,a+.056,.006,.018,20,5,VEST,round_=0,smooth=1.8)),T(panel(fs,-.55,.55,a+.004,a+.052,.023,.008,12,5,DARK,round_=.2,smooth=1.8)))
fz=lambda t,y0,y1,w,o,t2,z=VEST,**k:T(panel(fv,t-w,t+w,y0,y1,o,t2,k.pop('nu',8),k.pop('nv',8),z,smooth=2.2,mx=5,**k))
for k in range(4): add('vest',fz(0,1.30+k*.033,1.318+k*.033,.62-.05*k,.039,.004,DARK,nu=16,nv=3,round_=0))
for i,t in enumerate((-.50,0,.50)): # triple rifle mag pouches with visible magazines
    add('vest',fz(t,1.115,1.255,.22,.040,.034),fz(t,1.21,1.29,.17,.046,.022,DARK,round_=.25),fz(t,1.235,1.250,.23,.066,.010,DARK,nv=3,round_=0))
    for q in (-1,1): add('vest',fz(t+q*.1,1.12,1.2,.03,.073,.005,DARK,nu=4,round_=0))
add('vest',fz(-.36,1.335,1.415,.17,.041,.024),fz(.40,1.30,1.43,.115,.041,.036,DARK),fz(.0,1.375,1.415,.13,.041,.010,TRIM))      # admin pouch, radio, ID patch
rp=[(.105,1.42,.185),(.108,1.46,.18),(.112,1.50,.17),(.116,1.54,.16)]; add('vest',setw(tube(curve(rp,10),.0035,6,DARK),lambda n:rigid(n,'chest')))
add('vest',setw(tube(curve([(.085,1.40,.20),(.05,1.36,.215),(-.02,1.335,.22),(-.06,1.36,.215)],14),.004,6,DARK),lambda n:rigid(n,'chest')))
add('vest',fz(1.52,1.13,1.25,.27,.026,.05),fz(-1.52,1.13,1.25,.27,.026,.05),fz(1.52,1.215,1.26,.28,.05,.03,nv=4),fz(-1.52,1.215,1.26,.28,.05,.03,nv=4))
for k in range(5): add('vest',fz(pi,1.13+k*.05,1.15+k*.05,.66,.039,.004,DARK,nu=16,nv=3,round_=0))
add('vest',fz(pi,1.405,1.435,.1,.04,.02,DARK,nv=4))
# ---- backpack
add('pack',fz(pi,1.12,1.44,.50,.040,.085,PACK,nu=12,nv=12,round_=.7,rim=.3),fz(pi,1.13,1.27,.40,.115,.045,PACK,nu=10,nv=8,round_=.6),fz(pi,1.29,1.42,.37,.115,.035,PACK,nu=10,nv=8,round_=.6))
for t in (-.22,.22): add('pack',fz(pi+t,1.115,1.45,.022,.128,.034,DARK,nu=4,nv=14,round_=0,rim=.8))
for s in (-1,1): add('pack',fz(pi+s*.62,1.13,1.30,.11,.045,.06,PACK,round_=.6))
R0=np.array([0,1.462,-.155]); add('pack',setw(lathe(R0-np.array([.15,0,0]),(1,0,0),[(0,.02),(.006,.045),(.02,.052),(.28,.052),(.294,.045),(.3,.02)],16,PACK),lambda n:rigid(n,'chest')))
for x in(-.09,.09): add('pack',setw(lathe(R0+np.array([x-.011,0,0]),(1,0,0),[(0,.0535),(.022,.0535)],16,DARK),lambda n:rigid(n,'chest')))
add('pack',setw(tube(curve([(-.13,1.42,-.17),(-.135,1.6,-.18),(-.15,1.80,-.2),(-.17,1.98,-.24)],12),.0032,6,DARK,lambda t:1-.5*t),lambda n:rigid(n,'chest')))
# ---- head gear
HC=np.array([0,1.655,.052]); fh=Frame(hbv,HC,None,(0,0,1),.4); RH=lambda m:rg(m,'head')
def cap(z,off,th,cut,nu=44,nv=15,smooth=3,mod=1.0,inner=True,sup=0):
    """closed helmet shell above the cut line cut(az)=elevation"""
    az=np.linspace(-pi,pi,nu,endpoint=False); Tt=np.linspace(0,1,nv)[:,None]; El=cut(az)[None]*(1-Tt)+(pi/2-.02)*Tt; Az=np.broadcast_to(az,El.shape)
    O,D,R=fh.rad(Az,El); R=maximum_filter(R,3,mode=('nearest','wrap')); R=gaussian_filter(R,smooth,mode=('nearest','wrap'))
    if sup: R=np.maximum(R,sup)
    e=np.where(np.arange(nv)[:,None]==0,.55,np.where(np.arange(nv)[:,None]==1,.95,1.)); P=O+D*(R+off+th*e)[...,None]; Q=O+D*(R+off*.6)[...,None]; v,f=grid_solid(P,Q,True); n=nu*nv
    f.append([(nv-1)*nu+i for i in range(nu)]); return M(v,f,z)
bump=lambda a,c,w:np.exp(-((np.angle(np.exp(1j*(a-c))))/w)**2)
fast=lambda a:.36*bump(a,0,.85)+.02-.42*bump(a,pi,.8)+.27*bump(a,pi/2,.42)+.27*bump(a,-pi/2,.42)
add('helm',RH(cap(HELM,.016,.009,fast)),RH(cap(DARK,.012,.0065,lambda a:fast(a)-.035,44,4)))
sph=lambda z,a0,a1,e0,e1,o,t,nu=10,nv=5,**k:RH(panel(fh,a0,a1,e0,e1,o,t,nu,nv,z,**k))
for s in (1,-1):
    add('helm',sph(DARK,s*1.52-.62,s*1.52+.62,.40,.52,.026,.011,14,4,round_=.2)); add('helm',sph(DARK,s*1.52-.45,s*1.52+.45,.44,.48,.037,.005,14,3,round_=0))
    add('helm',sph(DARK,s*1.0-.05,s*1.0+.05,-.95,.32,.006,.004,3,10,round_=0,smooth=1),sph(DARK,s*1.95-.05,s*1.95+.05,-.62,.2,.006,.004,3,10,round_=0,smooth=1)); add('helm',sph(TRIM,s*1.5-.24,s*1.5+.24,.70,.92,.0262,.002,8,5))
add('helm',sph(DARK,-.95,.95,-1.02,-.90,.004,.004,16,3,round_=0,smooth=1))
add('helm',sph(DARK,-.2,.2,.42,.66,.026,.012,8,6),sph(METAL,-.13,.13,.47,.62,.036,.014,6,6,round_=.2),sph(DARK,-.13,.13,.95,1.35,.026,.002,6,6),sph(VEST,pi-.3,pi+.3,.15,.5,.0262,.003,8,6),sph(DARK,pi-.24,pi+.24,.08,.30,.027,.016,6,6,round_=.3))
for s in (1,-1): add('helm',RH(lathe(HC+np.array([s*.100,.050,.03]),(0,0,1),[(0,.008),(.004,.012),(.05,.012),(.055,.015),(.066,.015),(.067,.009)],12,DARK)) if s>0 else RH(box(HC+np.array([s*.102,.052,.02]),(.018,.02,.05),None,DARK)))
# goggles pushed up on the helmet / worn on the eyes
def goggles(mod,e0,e1,off,smooth=2.2):
    add(mod,sph(DARK,-.74,.74,e0,e1,off,.030,18,8,round_=.6,smooth=smooth,rim=.25),sph(LENS,-.62,.62,e0+.055,e1-.055,off+.026,.008,16,6,round_=.55,smooth=smooth)); m=(e0+e1)/2
    for s in (1,-1): add(mod,sph(DARK,s*1.95-1.25,s*1.95+1.2,m-.05,m+.05,off+.004,.004,20,3,round_=0,smooth=smooth))
goggles('gogup',.60,.93,.026); goggles('gogdn',-.16,.27,.004)
# ballistic glasses
for s in (1,-1): add('glas',sph(LENS,s*.33-.30,s*.33+.30,-.1,.16,.013,.0025,10,6,round_=.5,smooth=2.5),sph(DARK,s*1.05-.45,s*1.05+.45,.06,.10,.007,.004,10,3,round_=0,smooth=2))
add('glas',sph(DARK,-.62,.62,.145,.175,.013,.005,16,3,round_=0,smooth=2.5))
# headset
for s in (1,-1):
    ear=np.array([s*.074,1.652,.035]); add('hset',RH(lathe(ear-np.array([s*.006,0,0]),(s,0,0),[(0,.032),(.004,.038),(.014,.038),(.018,.034),(.030,.033),(.036,.026),(.037,.004)],18,DARK)),RH(lathe(ear+np.array([s*.030,0,0]),(s,0,0),[(0,.02),(.003,.021),(.005,.012),(.0055,.002)],16,TRIM)))
add('hset',RH(tube(curve([(.095,1.632,.055),(.09,1.605,.11),(.055,1.588,.158),(.022,1.588,.178)],14),.0028,6,DARK)),RH(lathe((.03,1.588,.176),(-1,0,.1),[(0,.004),(.002,.0065),(.016,.0065),(.018,.003)],8,DARK)))
# balaclava / shemagh neck gaiter
ne=lambda f:V[f][:,1].min()>1.43 and abs(V[f][:,0]).max()<.12
bi=bodyfaces(lambda f:V[f][:,1].min()>1.41 and abs(V[f][:,0]).max()<.115 and (V[f][:,1].max()<1.632 or V[f][:,2].max()<.085) and not(V[f][:,1].min()>1.56 and V[f][:,1].max()<1.625 and abs(V[f][:,0]).max()<.03 and V[f][:,2].max()<.135)); add('bala',compact(M(V+N*.0045,F4[bi].tolist(),HAIR,W)))
for k,(y,rx,rz,rr) in enumerate([(1.448,.092,.090,.021),(1.472,.083,.084,.022),(1.497,.074,.078,.019)]):
    a=np.linspace(0,2*pi,41); pts=np.stack([np.sin(a)*rx,y+.010*np.sin(a*2+k)+.004*np.sin(a*5+k*2)-.020*np.cos(a),.032+np.cos(a)*rz-.004*np.sin(a*3)],1); m=tube(pts,rr,9,HAIR,lambda t:1+.16*math.sin(t*31+k*2)); add('scarf',setw(m,lambda n:rigid(n,'neck')*.6+rigid(n,'chest')*.4))
U,Q=np.meshgrid(np.linspace(-1,1,11),np.linspace(0,1,8)); wd=.075*(1-.8*Q**1.3); P=np.stack([U*wd,1.462-.115*Q+.004*np.sin(U*7+Q*3),.135+.035*Q-.028*U**2+.006*np.sin(U*9)],-1); add('scarf',setw(M(*grid_solid(P,P-np.array([0,0,.008])),HAIR),lambda n:rigid(n,'neck')*.35+rigid(n,'chest')*.65))
# patrol cap
add('cap',RH(cap(HELM,.006,.006,lambda a:.40*bump(a,0,.9)+.12-.12*bump(a,pi,.8),36,9)))
br=[];U,Q=np.meshgrid(np.linspace(-1,1,13),np.linspace(0,1,6)); O,D,R=fh.rad(U*.78,np.full(U.shape,.50)); R=gaussian_filter(R,2); P=O+D*(R+.008)[...,None]; P=P+np.array([0,-.012,.072])*Q[...,None]*(1-.42*U**2)[...,None]-np.array([0,.012,0])*(U**2*Q)[...,None]; add('cap',RH(M(*grid_solid(P,P-np.array([0,.005,0])),HELM)))
# hair (short crop shell) for bare head
hi2=bodyfaces(lambda f:V[f][:,1].min()>1.63 and abs(V[f][:,0]).max()<.082 and (V[f][:,2].max()<.045 and V[f][:,1].min()>1.63 or V[f][:,1].min()>1.692+.1*max(0,V[f][:,2].max()-.10))); add('hair',compact(M(V+N*.006,F4[hi2].tolist(),HAIR,W)))
finish(B,parts,imgs,ZC,OUT,'op',ratios=dict(base=.42,vest=.8,helm=.72,bala=.5,hair=.5,scarf=.8,pack=.9),lod=.30,altern=['pack','gogdn','bala','cap','glas','hair','scarf'],size=1024)
