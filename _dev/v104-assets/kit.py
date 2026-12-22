"""Shared modelling kit for the v104 character builds (runs in headless Blender: pip install bpy numpy scipy pillow)."""
import sys,os,math,json,struct,base64,gzip; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np, bpy, bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scipy.ndimage import gaussian_filter, maximum_filter
from scipy.spatial import cKDTree
from mh import *
BONES=[('hips',None,'root'),('spine1','hips','spine04'),('spine2','spine1','spine03'),('chest','spine2','spine02'),('neck','chest','neck01'),('head','neck','head'),('jaw','head','jaw')]
for S in 'LR':
    BONES+=[('clav'+S,'chest','clavicle.'+S),('arm'+S,'clav'+S,'upperarm01.'+S),('fore'+S,'arm'+S,'lowerarm01.'+S),('twist'+S,'fore'+S,'lowerarm02.'+S),('hand'+S,'fore'+S,'wrist.'+S),
      ('thigh'+S,'hips','upperleg01.'+S),('shin'+S,'thigh'+S,'lowerleg01.'+S),('foot'+S,'shin'+S,'foot.'+S),('toe'+S,'foot'+S,'toe2-1.'+S)]
    for f in range(1,6):
        for k in range(1,4): BONES.append((f'f{f}{k}{S}',('hand'+S) if k==1 else f'f{f}{k-1}{S}',f'finger{f}-{k}.{S}'))
BI={b[0]:i for i,b in enumerate(BONES)}
def bmap(n):
    S=n[-1] if n.endswith(('.L','.R')) else ''; m=n[:-2] if S else n
    if m.startswith('finger'): return f'f{m[6]}{m[8]}{S}'
    if m.startswith('metacarpal'): return 'hand'+S
    for k,v in (('toe','toe'),('foot','foot'),('lowerleg','shin'),('upperleg','thigh'),('pelvis','hips'),('clavicle','clav'),('shoulder01','clav'),('upperarm','arm'),('lowerarm01','fore'),('lowerarm02','twist'),('wrist','hand')):
        if m.startswith(k): return v+(S if v!='hips' else '')
    if m in('root','spine05'): return 'hips'
    if m=='spine04': return 'spine1'
    if m=='spine03': return 'spine2'
    if m in('spine02','spine01') or m.startswith('breast'): return 'chest'
    if m.startswith('neck'): return 'neck'
    if m=='jaw' or m.startswith(('tongue','oris01','oris02','oris06.','oris07')) or m=='special04': return 'jaw'
    return 'head'
class Body:
    def __init__(s,root,shape):
        s.root=root; h=Human(root); [h.target(n,w) for n,w in shape]; h.v*=.1; s.h=h
        fv=h.b.a['faceVerts'].reshape(-1,4).astype(int); s.fv=fv; s.fu=h.b.a['faceUVs'].reshape(-1,4).astype(int); s.uv=h.b.a['uvs'].reshape(-1,2)
        skin=fv.max(1)<13380; s.gy=h.v[np.unique(fv[skin])][:,1].min(); h.v[:,1]-=s.gy; s.skin=skin
        W=h.weights(); s.W=np.zeros((len(h.v),len(BONES)),np.float32)
        for i,b in enumerate(h.b.meta['bones']): s.W[:,BI[bmap(b['name'])]]+=W[:,i]
        s.W/=np.maximum(s.W.sum(1,keepdims=True),1e-6)
        d={b['name']:b for b in h.b.meta['bones']}; s.J=np.array([h.joint(d[b[2]]['head']) for b in BONES]); s.JT=np.array([h.joint(d[b[2]]['tail']) for b in BONES])
        s.objs=[]; s.kd=cKDTree(h.v[:13380])
    def bvh(s,extra=()):
        V=[tuple(p) for p in s.h.v]; F=[tuple(f) for f in s.fv[s.skin]]
        for v,f in extra: n=len(V); V+= [tuple(p) for p in v]; F+=[tuple(i+n for i in q) for q in f]
        return BVHTree.FromPolygons(V,F)
    def xfer(s,v,drop=()):
        d,i=s.kd.query(v,k=6); w=1/(d+.004)**2; w/=w.sum(1,keepdims=True); W=(s.W[i]*w[...,None]).sum(1)
        for n in drop:
            for k,b in enumerate(BONES):
                if b[0].startswith(n): W[:,BI['chest']]+=W[:,k]; W[:,k]=0
        return W
class M:  # simple mesh: verts, faces, per-face zone, uv (per corner, optional), weights
    def __init__(s,v,f,zone,W=None,uv=None,tex=None): s.v=np.asarray(v,float); s.f=[list(map(int,q)) for q in f]; s.zone=[zone]*len(s.f) if np.isscalar(zone) else list(zone); s.W=W; s.uv=uv; s.tex=tex
def rigid(n,b): W=np.zeros((n,len(BONES)),np.float32); W[:,BI[b]]=1; return W
def grid_solid(P,Q,closed=False):
    """P outer, Q inner grids (nv,nu,3) -> verts, faces with side walls"""
    nv,nu=P.shape[:2]; v=np.concatenate([P.reshape(-1,3),Q.reshape(-1,3)]); o=nv*nu; f=[]
    for j in range(nv-1):
        for i in range(nu-(0 if closed else 1)):
            a,b,c,d=j*nu+i,j*nu+(i+1)%nu,(j+1)*nu+(i+1)%nu,(j+1)*nu+i; f.append([a,b,c,d]); f.append([o+d,o+c,o+b,o+a])
    for i in range(nu-(0 if closed else 1)):
        a,b=i,(i+1)%nu; f.append([b,a,o+a,o+b]); a,b=(nv-1)*nu+i,(nv-1)*nu+(i+1)%nu; f.append([a,b,o+b,o+a])
    if not closed:
        for j in range(nv-1): a,b=j*nu,(j+1)*nu; f.append([a,b,o+b,o+a]); a,b=j*nu+nu-1,(j+1)*nu+nu-1; f.append([b,a,o+a,o+b])
    return v,f
class Frame:
    """wrap frame: origin line O+a*h, angle t from f towards s (or a sphere when a is None)"""
    def __init__(s,bvh,O,a,f,dist=.8,smooth=1.6): s.b=bvh; s.O=np.array(O,float); s.a=None if a is None else np.array(a,float)/np.linalg.norm(a); s.f=np.array(f,float); s.d=dist; s.sm=smooth
    def dirs(s,T,H):
        if s.a is None: # spherical: T azimuth from f, H elevation
            up=np.array([0,1.,0]); sd=np.cross(up,s.f); D=(np.cos(H)*np.cos(T))[...,None]*s.f+(np.cos(H)*np.sin(T))[...,None]*sd+np.sin(H)[...,None]*up; return np.broadcast_to(s.O,D.shape),D
        f=s.f-s.a*np.dot(s.f,s.a); f/=np.linalg.norm(f); sd=np.cross(s.a,f); D=np.cos(T)[...,None]*f+np.sin(T)[...,None]*sd; return s.O+H[...,None]*s.a,D
    def rad(s,T,H,defr=.1):
        O,D=s.dirs(T,H); R=np.full(T.shape,np.nan)
        for ix in np.ndindex(T.shape):
            o=Vector(O[ix]+D[ix]*s.d); h=s.b.ray_cast(o,Vector(-D[ix]),s.d)
            if h[0] is not None: R[ix]=s.d-h[3]
        m=np.isnan(R)
        if m.any(): R[m]=np.nanmedian(R) if not m.all() else defr
        return O,D,R
def panel(fr,t0,t1,h0,h1,off,th,nu=14,nv=10,zone=3,edge=.012,round_=.35,shape=None,smooth=1.4,W=None,mx=3,rim=.35):
    """rounded, padded panel wrapped on the body. shape(u,v)->(du,dv) warps the outline (u,v in -1..1)"""
    u=np.linspace(-1,1,nu); v=np.linspace(-1,1,nv); U,V=np.meshgrid(u,v); u2=U.copy(); v2=V.copy()
    if round_: # superellipse-like corner rounding
        k=round_; u2=U*(1-k*.5*(np.abs(V)**6)*np.abs(U)**6); v2=V*(1-k*.5*(np.abs(U)**6)*np.abs(V)**6)
    if shape: u2,v2=shape(u2,v2)
    T=(t0+t1)/2+u2*(t1-t0)/2; H=(h0+h1)/2+v2*(h1-h0)/2
    O,D,R=fr.rad(T,H); R=gaussian_filter(maximum_filter(R,mx),smooth,mode='nearest')
    e=np.minimum(1-np.abs(U),1-np.abs(V)); wu=max(2.0/(nu-1)*1.01,1e-6); pr=np.where(e<1e-6,rim,np.where(e<wu,.86,1.0))
    P=O+D*(R+off+th*pr)[...,None]; Q=O+D*(R+off)[...,None]; v3,f=grid_solid(P,Q); return M(v3,f,zone,W)
def box(c,s,R=None,zone=4,bev=.18,seg=2):
    """bevelled box via superquadric-like chamfer; c centre, s size"""
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); 
    for q in bm.verts: q.co=Vector([q.co[i]*s[i] for i in range(3)])
    bmesh.ops.bevel(bm,geom=list(bm.edges),offset=min(s)*bev,segments=seg,affect='EDGES',profile=.6)
    v=np.array([q.co[:] for q in bm.verts]); bm.verts.index_update(); f=[[q.index for q in p.verts] for p in bm.faces]; bm.free()
    if R is not None: v=v@np.array(R).T
    return M(v+np.array(c),f,zone)
def lathe(p0,axis,prof,n=16,zone=4,up=(0,1,0.01)):
    a=np.array(axis,float); a/=np.linalg.norm(a); x=np.cross(a,up); x/=np.linalg.norm(x); y=np.cross(a,x); v=[];f=[]
    for d,r in prof:
        for i in range(n): t=2*math.pi*i/n; v.append(np.array(p0)+a*d+(x*math.cos(t)+y*math.sin(t))*max(r,1e-4))
    for j in range(len(prof)-1):
        for i in range(n): f.append([j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i])
    f.append(list(range(n))[::-1]); f.append([(len(prof)-1)*n+i for i in range(n)]); return M(v,f,zone)
def tube(pts,r,n=8,zone=4,taper=None):
    P=np.array(pts,float); v=[];f=[]; N=len(P); prev=np.array([.13,.97,.2])
    for j in range(N):
        t=P[min(j+1,N-1)]-P[max(j-1,0)]; t/=np.linalg.norm(t)+1e-9; x=np.cross(t,prev); x/=np.linalg.norm(x)+1e-9; y=np.cross(t,x); rr=r*(taper(j/(N-1)) if taper else 1)
        for i in range(n): a=2*math.pi*i/n; v.append(P[j]+(x*math.cos(a)+y*math.sin(a))*max(rr,2e-4))
    for j in range(N-1):
        for i in range(n): f.append([j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n])
    f.append(list(range(n))); f.append([(N-1)*n+i for i in range(n)][::-1]); return M(v,f,zone)
def curve(ctrl,n=14):
    c=np.array(ctrl,float); from scipy.interpolate import CubicSpline
    t=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]); return CubicSpline(t/t[-1],c)(np.linspace(0,1,n))
def setw(m,W): m.W=W(len(m.v)) if callable(W) else W; return m
def to_obj(name,parts,imgs,ZC):
    V=[];F=[];Z=[];UV=[];WW=[];tex=[];n=0
    for m in parts:
        V.append(m.v); F+=[[i+n for i in q] for q in m.f]; Z+=m.zone; WW.append(m.W); n+=len(m.v)
        UV+=[(m.uv[k] if m.uv is not None else [(0,0)]*len(q)) for k,q in enumerate(m.f)]; tex+=[m.tex]*len(m.f)
    V=np.concatenate(V); W=np.concatenate(WW); me=bpy.data.meshes.new(name); me.from_pydata([(p[0],-p[2],p[1]) for p in V],[],F)
    if len(me.polygons)!=len(F): print('!! poly drop',name,len(F),len(me.polygons))
    uvl=me.uv_layers.new(name='src'); k=0
    for q in UV:
        for t in q: uvl.data[k].uv=t; k+=1
    keys=[]; mi=[]
    for z,t in zip(Z,tex):
        kk=(z,t)
        if kk not in keys: keys.append(kk); me.materials.append(mat_for(z,t,imgs,ZC))
        mi.append(keys.index(kk))
    me.polygons.foreach_set('material_index',mi); me.polygons.foreach_set('use_smooth',[True]*len(F))
    o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o)
    for b in BONES: o.vertex_groups.new(name=b[0])
    for i in range(len(V)):
        for j in np.nonzero(W[i]>.01)[0]: o.vertex_groups[int(j)].add([i],float(W[i,j]),'REPLACE')
    o['zones']=[k[0] for k in keys]; o['hasuv']=[1 if k[1] else 0 for k in keys]; return o
def mat_for(z,t,imgs,ZC):
    n='z%d_%s'%(z,t or '')
    if n in bpy.data.materials: return bpy.data.materials[n]
    m=bpy.data.materials.new(n); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.8; b.inputs['Base Color'].default_value=(*ZC.get(z,(.8,.8,.8)),1)
    if t:
        uvn=nt.nodes.new('ShaderNodeUVMap'); uvn.uv_map='src'; col,nor=imgs[t]
        if col: i=nt.nodes.new('ShaderNodeTexImage'); i.image=col; nt.links.new(uvn.outputs[0],i.inputs[0]); nt.links.new(i.outputs[0],b.inputs['Base Color'])
        if nor: i=nt.nodes.new('ShaderNodeTexImage'); i.image=nor; nor.colorspace_settings.name='Non-Color'; nt.links.new(uvn.outputs[0],i.inputs[0]); q=nt.nodes.new('ShaderNodeNormalMap'); q.uv_map='src'; q.inputs['Strength'].default_value=1.4; nt.links.new(i.outputs[0],q.inputs['Color']); nt.links.new(q.outputs[0],b.inputs['Normal'])
    return m
def sel(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
def modapply(o,t,**k):
    sel(o); m=o.modifiers.new('m',t); [setattr(m,a,b) for a,b in k.items()]; bpy.ops.object.modifier_apply(modifier='m')
def tris(o): return sum(len(p.vertices)-2 for p in o.data.polygons)
