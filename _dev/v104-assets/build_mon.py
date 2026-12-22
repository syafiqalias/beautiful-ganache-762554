"""MONSTER builds (mut = fast mutant, brute = armoured heavy, titan = boss): CC0 MakeHuman base pushed far out of human range, procedural flesh, custom bone/armour parts."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
import kit
from export import finish
A=sys.argv[1]; OUT=sys.argv[2]; KIND=sys.argv[3]; pi=math.pi
bpy.ops.wm.read_factory_settings(use_empty=True); os.makedirs(OUT,exist_ok=True)
SKIN,TOP,PANTS,VEST,DARK,BOOT,HELM,TRIM,LENS,GLOVE,METAL,HAIR,EYE,PACK=range(14)
both=lambda n,w:[('armslegs/l-'+n,w),('armslegs/r-'+n,w)]
mm='macrodetails/universal-male-'
SH={'mut':[('macrodetails/caucasian-male-old',.7),('macrodetails/african-male-young',.3),(mm+'old-maxmuscle-minweight',1.0),('head/head-invertedtriangular',.8),('chin/chin-jaw-drop-incr',1),('chin/chin-prognathism-incr',.8),('head/head-back-scale-depth-incr',1)]+both('upperarm-scale-vert-incr',1)+both('lowerarm-scale-vert-incr',1)+both('hand-scale-incr',1)+both('hand-fingers-length-incr',1)+both('lowerarm-muscle-incr',.7),
 'brute':[('macrodetails/african-male-young',.6),('macrodetails/caucasian-male-old',.4),(mm+'young-maxmuscle-maxweight',1.0),('head/head-scale-horiz-decr',.6),('head/head-square',.8),('neck/neck-scale-horiz-incr',1)]+both('upperarm-shoulder-muscle-incr',1)+both('upperarm-muscle-incr',1)+both('lowerarm-muscle-incr',1)+both('hand-scale-incr',1)+both('upperleg-muscle-incr',1)+both('lowerleg-muscle-incr',1),
 'titan':[('macrodetails/african-male-young',.5),('macrodetails/caucasian-male-old',.5),(mm+'young-maxmuscle-averageweight',1.1),('head/head-angle-out',.8),('chin/chin-jaw-drop-incr',.8),('chin/chin-width-incr',1),('chin/chin-prognathism-incr',1),('chin/chin-prominent-incr',1)]+both('upperarm-shoulder-muscle-incr',1)+both('upperarm-muscle-incr',1)+both('lowerarm-muscle-incr',1)+both('hand-scale-incr',1)+both('lowerarm-scale-vert-incr',1)+both('upperleg-muscle-incr',1)+both('lowerleg-muscle-incr',1)}[KIND]
B=Body(A,SH); h=B.h; V=h.v; W=B.W; F4=B.fv; reg=h.b.a['regions']
kids={b[0]:[c[0] for c in BONES if c[1]==b[0]] for b in BONES}
def desc(n): return [n]+[x for c in kids[n] for x in desc(c)]
def warp(n,s,about=None,shift=(0,0,0),incl=True):
    """scale / move everything hanging from a bone"""
    d=desc(n); k=[BI[x] for x in d]; w=W[:,k].sum(1)[:,None]; c=B.J[BI[about or n]].copy(); s=np.array(s) if not np.isscalar(s) else np.array([s]*3); sh=np.array(shift)
    V[:]=V+w*((V-c)*(s-1)+sh)
    for x in d:
        if x!=n: B.J[BI[x]]=c+(B.J[BI[x]]-c)*s+sh
        B.JT[BI[x]]=c+(B.JT[BI[x]]-c)*s+sh
if KIND=='mut':
    for S in 'LR': warp('hand'+S,1.22)
    warp('head',(.92,1.02,1.1))
if KIND=='brute':
    for S in 'LR': warp('arm'+S,(1.05,1.12,1.12)); warp('fore'+S,(1.02,1.12,1.12)); warp('hand'+S,1.12)
    warp('neck',(1.0,.86,1.0),shift=(0,-.02,.03))
if KIND=='titan':
    for S in 'LR': warp('arm'+S,(1.12,1.22,1.22)); warp('fore'+S,(1.10,1.2,1.2)); warp('hand'+S,1.30)
    warp('neck',(.95,.80,.95),shift=(0,-.035,.06))
V[:,1]-=V[np.unique(F4[B.skin])][:,1].min(); B.kd=cKDTree(V[:13380])
J={b[0]:B.J[i] for i,b in enumerate(BONES)}
# procedural flesh: blotches, veins, scales; the bump is baked into the normal map
base={'mut':('skin_old_caucasian_male_bare.jpg',(.42,.37,.33),(.30,.06,.05),(.10,.10,.09)),'brute':('skin_middleage_african_male_bare.jpg',(.30,.27,.22),(.24,.09,.06),(.06,.055,.05)),'titan':('skin_old_african_male_bare.jpg',(.16,.13,.13),(.26,.05,.03),(.03,.028,.032))}[KIND]
im=bpy.data.images.load(A+'textures/'+base[0]); imgs={'skin':(im,None),'suit':(bpy.data.images.load(A+'textures/outfit_male_worksuit01.jpg'),bpy.data.images.load(A+'textures/outfit_male_worksuit01_normal.jpg'))}
_mf=kit.mat_for
def mat_for(z,t,im_,ZC):
    n='z%d_%s'%(z,t or ''); new=n not in bpy.data.materials; m=_mf(z,t,im_,ZC)
    if not new or t=='suit': return m
    nt=m.node_tree; b=nt.nodes['Principled BSDF']; N=nt.nodes.new; L=nt.links.new; tc=N('ShaderNodeTexCoord'); 
    def noise(s,d=6,r=.6): q=N('ShaderNodeTexNoise'); q.inputs['Scale'].default_value=s; q.inputs['Detail'].default_value=d; q.inputs['Roughness'].default_value=r; L(tc.outputs['Object'],q.inputs['Vector']); return q.outputs[0]
    def voro(s,f='DISTANCE_TO_EDGE'): q=N('ShaderNodeTexVoronoi'); q.feature=f; q.inputs['Scale'].default_value=s; L(tc.outputs['Object'],q.inputs['Vector']); return q.outputs['Distance']
    def rng(x,a,c,lo=0,hi=1): q=N('ShaderNodeMapRange'); q.inputs[1].default_value=a; q.inputs[2].default_value=c; q.inputs[3].default_value=lo; q.inputs[4].default_value=hi; L(x,q.inputs[0]); return q.outputs[0]
    def mix(f,a,c,mode='MIX'):
        q=N('ShaderNodeMixRGB'); q.blend_type=mode
        for i,x in enumerate((f,a,c)): (L(x,q.inputs[i]) if not isinstance(x,(int,float,tuple)) else setattr(q.inputs[i],'default_value',x if i==0 else (*x,1)))
        return q.outputs[0]
    def bump(x,s,d,prev=None): q=N('ShaderNodeBump'); q.inputs['Strength'].default_value=s; q.inputs['Distance'].default_value=d; L(x,q.inputs['Height']); prev and L(prev,q.inputs['Normal']); return q.outputs[0]
    if z==SKIN:
        src=b.inputs['Base Color'].links[0].from_socket; c=mix(.62,src,base[1]); c=mix(rng(noise(5),.50,.66),c,base[2]); c=mix(rng(noise(11,8),.52,.72),c,base[3]); vn=rng(voro(13 if KIND!='titan' else 8),.0,.045,1,0); vm=rng(noise(3.1),.45,.6); mm_=N('ShaderNodeMath'); mm_.operation='MULTIPLY'; L(vn,mm_.inputs[0]); L(vm,mm_.inputs[1]); c=mix(mm_.outputs[0],c,(.18,.02,.05) if KIND!='titan' else (.02,.012,.012))
        L(c,b.inputs['Base Color']); n1=bump(noise(22,8,.7),.9,.022); n2=bump(voro(70),.45,.010,n1); n3=bump(mm_.outputs[0],.8,.016 if KIND!='titan' else -.03,n2); L(n3,b.inputs['Normal'])
    else:
        c=mix(rng(noise(9,8,.7),.3,.75),(.62,.62,.62),(1.,1.,1.)); L(c,b.inputs['Base Color']); n1=bump(noise(34 if z==HAIR else 16,8,.7),.7 if z==HAIR else .35,.012); L(n1,b.inputs['Normal'])
    return m
kit.mat_for=mat_for; kit.to_obj.__globals__['mat_for']=mat_for
def bodyfaces(test): return [i for i in range(len(F4)) if F4[i].max()<13380 and reg[F4[i][0]]!=255 and test(F4[i])]
def compact(m):
    u=np.unique(np.concatenate([np.array(q) for q in m.f])); mp=np.full(len(m.v),-1); mp[u]=range(len(u)); m.v=m.v[u]; m.W=m.W[u]; m.f=[[int(mp[i]) for i in q] for q in m.f]; return m
fi=bodyfaces(lambda f:True); parts={'base':[compact(M(V.copy(),F4[fi].tolist(),SKIN,W,[B.uv[B.fu[i]] for i in fi],'skin'))]}
def add(*ms,mod='base'):
    for m in ms: parts.setdefault(mod,[]).append(m)
rg=lambda m,b:setw(m,lambda n:rigid(n,b)); xf=lambda m,drop=():setw(m,B.xfer(m.v,drop))
# torn work trousers
p,sv,sr,sw=h.proxy('outfit_male_worksuit01'); suv=p.a['uvs'].reshape(-1,2); sf,sfu=polys(p.a['faceSizes'],p.a['faceVerts'],p.a['faceUVs']); sW=np.maximum((W[sr]*sw[...,None]).sum(1),0); sW/=np.maximum(sW.sum(1,keepdims=True),1e-6)
hipy=J['hips'][1]; kny=J['shinL'][1]; rag=lambda c:(math.sin(c[0]*61)+math.sin(c[2]*47+c[0]*23)+math.sin(c[2]*93))*.028
k=[]
for i,f in enumerate(sf):
    c=sv[f].mean(0); w=sW[f].mean(0); lg=sum(w[BI[b]] for b in('hips','thighL','thighR','shinL','shinR'))
    if lg>.5 and c[1]<hipy+.10 and c[1]>kny-.10+rag(c)*(1.0): k.append(i)
if k: add(compact(M(sv+(sv-V[B.kd.query(sv)[1]])*.25,[sf[i] for i in k],PANTS,sW,[suv[sfu[i]] for i in k],'suit')))
bv=B.bvh(); bT=BVHTree.FromPolygons([tuple(q) for q in V],[f for f in F4[B.skin].tolist() if W[f][:,[i for i,b in enumerate(BONES) if b[0].startswith(('arm','fore','twist','hand','f1','f2','f3','f4','f5','head','jaw'))]].sum(1).max()<.5])
bL={b:BVHTree.FromPolygons([tuple(q) for q in V],[f for f in F4[B.skin].tolist() if W[f][:,[BI[x] for x in desc(b)]].sum(1).min()>.25]) for b in('armL','armR','foreL','foreR','thighL','thighR','shinL','shinR','head')}
def spike(p,d,L,r,b,z=HAIR,bend=(0,0,0),n=8):
    p=np.array(p,float); d=np.array(d,float); d/=np.linalg.norm(d); c=np.array(bend,float); pts=[p+d*L*t+c*t*t*L for t in np.linspace(0,1,7)]; add(rg(tube(pts,r,n,z,lambda t:(1-t)**.8*(1+.12*math.sin(t*26))+.02),b))
# eyes (glow zone) + teeth
pe,ev,er,ew=h.proxy('eyes_low-poly'); ef,_=polys(pe.a['faceSizes'],pe.a['faceVerts'],pe.a['faceUVs']); add(rg(M(ev,ef,TRIM),'head'))
pt,tv,tr,tw=h.proxy('teeth_teeth_base'); tf,_=polys(pt.a['faceSizes'],pt.a['faceVerts'],pt.a['faceUVs']); tW=np.maximum((W[tr]*tw[...,None]).sum(1),0); tW/=np.maximum(tW.sum(1,keepdims=True),1e-6); add(M(tv,tf,HAIR,tW))
mc=tv.mean(0); hd=J['head']; ztop=V[(W[:,BI['head']]>.8)][:,1].max(); hc=np.array([0,(ztop+hd[1])/2+.01,hd[2]+.01])
def tip(b): return B.JT[BI[b]],(B.JT[BI[b]]-B.J[BI[b]])/np.linalg.norm(B.JT[BI[b]]-B.J[BI[b]])
def claws(L,r,down=.35):
    for S in 'LR':
        for f in range(1,6): q,d=tip(f'f{f}3{S}'); spike(q-d*.012,d+np.array([0,-.15,0]),L*(.8 if f in(1,5) else 1),r,f'f{f}3{S}',HAIR,(0,-down,0))
        for f in range(-1,2): q=B.JT[BI['toe'+S]]; spike(q+np.array([f*.028,.0,-.01]),(f*.15,-.05,1),L*.6,r*1.1,'toe'+S,HAIR,(0,-.35,0))
def spine(n,L,r,y0,y1,back=(0,.35,-1)):
    for i,y in enumerate(np.linspace(y0,y1,n)):
        hit=bT.ray_cast(Vector((0,y,-1)),Vector((0,0,1)),2)
        if hit[0] is None: continue
        b=min(('hips','spine1','spine2','chest'),key=lambda q:abs(J[q][1]+.05-y) if q!='chest' else abs(max(0,J[q][1]+.1-y))); s=math.sin(pi*(i+.7)/(n+.4)); spike(np.array(hit[0])+np.array([0,0,.02]),back,L*(.4+.6*s),r*(.6+.4*s),b,HAIR,(0,-.35,0))
sp=[('head',W[:,[BI['head'],BI['jaw']]].sum(1))]
ch=J['chest'][1]; shy=J['armL'][1]
if KIND=='mut':
    claws(.085,.0095,.45); spine(9,.11,.014,hipy+.04,shy+.04)
    for s,S in((1,'L'),(-1,'R')):
        e=J['fore'+S]; a=J['hand'+S]-e; spike(e+np.array([0,0,-.03]),(s*.35,.25,-1),.12,.014,'fore'+S); spike(J['arm'+S]+np.array([s*.03,.05,-.01]),(s*.7,1,-.3),.09,.014,'arm'+S)
        for t in(.35,.6): spike(e+a*t+np.array([0,0,-.03]),(s*.3,.2,-1),.05,.009,'fore'+S)
    # exposed glowing tumours
    for q,r,b in(((.09,shy-.02,-.10),.045,'chest'),((-.06,shy-.12,-.115),.05,'chest'),((-.115,shy+.03,-.05),.035,'chest'),((.05,ch-.05,-.10),.034,'spine2')):
        a=lathe(np.array(q)-np.array([0,0,r]),(0,0,1),[(r*(1-math.cos(t)),r*math.sin(t)) for t in np.linspace(.05,pi-.05,8)],12,TRIM); add(rg(a,b))
if KIND=='brute':
    T=Frame(bT,(0,0,J['chest'][2]+.02),(0,1,0),(0,0,1),.7); P=lambda f,*a,b=None,**k:add(xf(panel(f,*a,**k),('arm','fore','clav')) if b is None else rg(panel(f,*a,**k),b))
    P(T,-1.0,1.0,ch-.02,shy+.02,.012,.03,16,14,HELM,round_=.4,smooth=2.4,mx=5,rim=.4); P(T,-.55,.55,ch+.05,shy-.04,.045,.02,10,8,METAL,round_=.3,smooth=2,mx=5); P(T,-.16,.16,ch+.09,ch+.17,.084,.012,8,8,TRIM,round_=.6)
    for i in range(3): P(T,-.85,.85,hipy+.06+i*.065,hipy+.13+i*.065,.012+.004*i,.018,14,4,HELM,round_=.2,smooth=2,mx=5)
    P(T,pi-1.1,pi+1.1,ch-.05,shy+.05,.012,.035,16,14,HELM,round_=.4,smooth=2.4,mx=5); P(T,-pi*.99,pi*.99,hipy-.02,hipy+.05,.012,.02,44,4,DARK,round_=0)
    for t in(-.5,.5):
        q=np.array([math.sin(t)*.17,ch-.02,-.24]); add(rg(lathe(q,(0,1,0),[(0,.02),(.01,.05),(.04,.058),(.26,.058),(.29,.045),(.30,.02),(.33,.02)],14,METAL),'chest')); add(rg(lathe(q+np.array([0,.12,0]),(0,1,0),[(0,.0595),(.03,.0595)],14,TRIM),'chest'))
        add(rg(tube(curve([q+np.array([0,.32,0]),q+np.array([t*.12,.42,.03]),(t*.30,shy+.16,.02),(t*.18,hc[1]-.08,.14)],14),.012,8,DARK),'chest'))
    for s,S in((1,'L'),(-1,'R')):
        ar=J['fore'+S]-J['arm'+S]; fa=Frame(bL['arm'+S],J['arm'+S],ar,(s*.6,.8,0),.35); 
        for i in range(3): P(fa,-1.25+.1*i,1.25-.1*i,-.09+i*.055,-.005+i*.06,.014+.010*(2-i),.022,12,6,HELM,round_=.3,b='arm'+S,rim=.3)
        for k_ in(-.6,0,.6):
            O,D,R=fa.rad(np.array([[k_]]),np.array([[-.03]])); spike(O[0,0]+D[0,0]*(R[0,0]+.05),D[0,0],.09,.02,'arm'+S,METAL)
        fr=J['hand'+S]-J['fore'+S]; ff=Frame(bL['fore'+S],J['fore'+S],fr,(0,.6,-1),.3); P(ff,-1.5,1.5,.10,.255,.006,.018,16,8,HELM,round_=.25); P(ff,-pi*.99,pi*.99,.13,.15,.020,.008,24,3,DARK,round_=0); P(ff,-pi*.99,pi*.99,.205,.225,.020,.008,24,3,DARK,round_=0)
        for f in range(2,6): q=J[f'f{f}1'+S]; add(rg(box(q+np.array([0,.016,0]),(.032,.022,.034),None,METAL,.3),'hand'+S))
        sh=J['foot'+S]-J['shin'+S]; fs=Frame(bL['shin'+S],J['shin'+S],sh,(0,0,1),.3); P(fs,-1.2,1.2,.05,.33,.010,.024,12,12,HELM,round_=.35); P(fs,-.9,.9,-.08,.05,.012,.034,10,8,METAL,round_=.6)
        th=J['shin'+S]-J['thigh'+S]; ft=Frame(bL['thigh'+S],J['thigh'+S],th,(s*.5,0,1),.35); P(ft,-1.0,1.0,.08,.30,.012,.022,12,10,HELM,round_=.4)
    H=Frame(bL['head'],hc,None,(0,0,1),.4); sph=lambda z,a0,a1,e0,e1,o,t,nu=10,nv=6,**k:add(rg(panel(H,a0,a1,e0,e1,o,t,nu,nv,z,**k),'head'),mod='helm')
    az=np.linspace(-pi,pi,36,endpoint=False); nv=13; Tt=np.linspace(0,1,nv)[:,None]; cut=lambda a:-.95+.25*np.cos(a); El=cut(az)[None]*(1-Tt)+(pi/2-.03)*Tt; O,D,R=H.rad(np.broadcast_to(az,El.shape),El); R=gaussian_filter(maximum_filter(R,5,mode=('nearest','wrap')),3,mode=('nearest','wrap')); v_,f_=grid_solid(O+D*(R+.032)[...,None],O+D*(R+.012)[...,None],True); f_.append([(nv-1)*36+i for i in range(36)]); add(rg(M(v_,f_,HELM),'head'),mod='helm')
    sph(DARK,-.85,.85,-.12,.20,.030,.010,18,6,round_=.3); sph(TRIM,-.72,.72,-.02,.09,.038,.006,16,4,round_=.4); sph(METAL,-.16,.16,-.75,-.2,.030,.034,8,8,round_=.4); sph(METAL,-.10,.10,.25,1.45,.030,.022,5,12,round_=.1)
    for s in(1,-1): add(rg(lathe(hc+np.array([s*.05,-.085,.125]),(s*.35,-.2,1),[(0,.03),(.03,.034),(.05,.034),(.055,.02)],14,DARK),'head'),mod='helm'); sph(METAL,s*1.2-.3,s*1.2+.3,-.5,.3,.030,.014,8,8,round_=.4)
if KIND=='titan':
    claws(.12,.019,.4); spine(11,.24,.032,hipy+.02,shy+.10,(0,.55,-1))
    T=Frame(bT,(0,0,J['chest'][2]+.02),(0,1,0),(0,0,1),.8); H=Frame(bL['head'],hc,None,(0,0,1),.4)
    # reactor core burning through the sternum, bone ring around it
    fc=bT.ray_cast(Vector((0,shy-.13,1.2)),Vector((0,0,-1)),3)[0]; fc=np.array(fc)+np.array([0,0,.028]); add(rg(lathe(fc-np.array([0,0,.03]),(0,0,1),[(0,.066),(.02,.066),(.034,.05),(.042,.02),(.044,.001)],20,TRIM),'chest'),rg(lathe(fc-np.array([0,0,.03]),(0,0,1),[(0,.066),(.0,.10),(.03,.105),(.05,.09),(.046,.068),(.02,.066)],20,HAIR),'chest'))
    for i in range(9): t=i/9*2*pi; spike(fc+np.array([math.cos(t)*.09,math.sin(t)*.09,.0]),(math.cos(t),math.sin(t),.5),.07,.014,'chest',HAIR)
    for s,S in((1,'L'),(-1,'R')):
        fa=Frame(bL['arm'+S],J['arm'+S],J['fore'+S]-J['arm'+S],(s*.6,.8,0),.4)
        for i in range(4): add(rg(panel(fa,-1.3+.14*i,1.2-.1*i,-.12+i*.06,-.03+i*.07,.010+.016*(3-i),.035,12,6,HAIR,round_=.5,rim=.15),'arm'+S))
        for i,(a_,l_) in enumerate(((-.7,.16),(-.1,.26),(.55,.18))): O,D,R=fa.rad(np.array([[a_]]),np.array([[-.06]])); spike(O[0,0]+D[0,0]*(R[0,0]+.05),D[0,0]+np.array([0,.4,0]),l_,.036,'arm'+S,HAIR,(-s*.3,.3,0))
        fr=J['hand'+S]-J['fore'+S]; ff=Frame(bL['fore'+S],J['fore'+S],fr,(0,.6,-1),.35); add(xf(panel(ff,-1.2,1.2,.02,.24,.008,.03,12,10,HAIR,round_=.5,rim=.2)))
        for t in(.25,.5,.75): O,D,R=ff.rad(np.array([[0.]]),np.array([[t*.26]])); spike(O[0,0]+D[0,0]*(R[0,0]+.03),D[0,0],.13,.022,'fore'+S)
        add(xf(panel(ff,-.09,.09,.0,.25,.036,.006,4,12,TRIM,round_=.3))); fs=Frame(bL['shin'+S],J['shin'+S],J['foot'+S]-J['shin'+S],(0,0,1),.35); add(xf(panel(fs,-1.0,1.0,-.03,.30,.008,.032,12,12,HAIR,round_=.5,rim=.2)))
        q=J['shin'+S]; spike(q+np.array([0,.02,.07]),(0,.3,1),.12,.03,'shin'+S)
        # ram horns + tusks
        c=hc+np.array([s*.045,.035,.0]); pts=[c,c+np.array([s*.09,.07,-.03]),c+np.array([s*.17,.03,-.05]),c+np.array([s*.22,-.06,.0]),c+np.array([s*.20,-.13,.09]),c+np.array([s*.15,-.13,.18])]; add(rg(tube(curve(pts,22),.040,10,HAIR,lambda t:(1-t)**.7*(1+.10*math.sin(t*60))+.03),'head'))
        spike(np.array([s*.035,mc[1]-.02,V[(W[:,BI['jaw']]>.6)][:,2].max()-.015]),(s*.35,1,.45),.075,.012,'jaw')
        add(xf(panel(T,s*.36-.02,s*.36+.02,hipy+.1,shy-.24,.004,.008,4,14,TRIM,round_=.3),('arm',)))
    add(rg(panel(H,-.9,.9,.42,1.35,.004,.020,12,8,HAIR,round_=.5,rim=.2,smooth=.8),'head'))
    add(xf(panel(T,-.95,.95,ch+.24,shy+.02,.006,.03,16,6,HAIR,round_=.5,rim=.2),('arm','fore','clav')))
finish(B,parts,imgs,{},OUT,KIND,ratios=dict(base={'mut':.40,'brute':.55,'titan':.52}[KIND]),lod=.28,size=1024 if KIND=='titan' else 512,samples=16)
