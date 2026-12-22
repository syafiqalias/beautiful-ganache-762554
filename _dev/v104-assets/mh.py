"""Reader for the CC0 MakeHuman data packs (ara3d-data npm package): base mesh, morph targets, skeleton, weights, clothes."""
import json,struct,gzip,numpy as np
class Pack:
    def __init__(s,f):
        b=open(f,'rb').read()
        if b[:2]==b'\x1f\x8b': b=gzip.decompress(b)
        assert b[:4]==b'MHP1'; n=struct.unpack('<I',b[4:8])[0]; h=json.loads(b[8:8+n].decode('utf8').rstrip('\0 ')); s.meta=h['meta']; s.a={}
        base=8+n; T={'Uint32Array':'<u4','Int32Array':'<i4','Float32Array':'<f4','Uint8Array':'u1','Uint16Array':'<u2','Int16Array':'<i2','Int8Array':'i1'}
        s.hdr=h['arrays']
        for a in h['arrays']: s.a[a['name']]=np.frombuffer(b,T[a['type']],a['length'],base+a['offset'])
        s.base=base; s.len=len(b)

class Human:
    def __init__(s,root):
        s.root=root; s.b=Pack(root+'base.pack'); s.t=Pack(root+'targets.pack'); s.v=s.b.a['positions'].reshape(-1,3).astype(np.float64).copy()
        s.fs=None
    def target(s,n,w=1.0):
        if abs(w)<1e-6: return s
        o,c,q=s.t.meta['targets'][n]; a=s.t.a; idx=np.cumsum(a['idx'][o:o+c].astype(int))&65535
        for k,(lo,hi) in enumerate((('xlo','xhi'),('ylo','yhi'),('zlo','zhi'))):
            d=np.cumsum(a[lo][o:o+c].astype(np.int64)|(a[hi][o:o+c].astype(np.int64)<<8))&65535
            d=np.where(d>32767,d-65536,d)*q; np.add.at(s.v[:,k],idx,d*w)
        return s
    def joint(s,n): return s.v[s.b.meta['joints'][n]].mean(0)
    def proxy(s,f):
        p=Pack(s.root+'proxies/'+f+'.pack'); r=p.a['refs'].reshape(-1,3).astype(int); w=p.a['weights'].reshape(-1,3); o=p.a['offsets'].reshape(-1,3).astype(np.float64)
        sc=[1,1,1]
        for k,x in enumerate(p.meta['scale']):
            if x: sc[k]=abs(s.v[x[0]][k]-s.v[x[1]][k])/x[2]
        v=(s.v[r]*w[...,None]).sum(1)+o*np.array(sc); return p,v,r,w
    def weights(s):
        a=s.b.a; n=len(s.v); W=np.zeros((n,len(s.b.meta['bones'])),np.float32); off=a['wOff']; 
        rows=np.repeat(np.arange(n),np.diff(off.astype(int))); np.add.at(W,(rows,a['wBone'].astype(int)),a['wVal']); return W
def polys(sizes,fv,fu):
    o=np.concatenate([[0],np.cumsum(sizes.astype(int))]); return [fv[o[i]:o[i+1]].astype(int).tolist() for i in range(len(sizes))],[fu[o[i]:o[i+1]].astype(int).tolist() for i in range(len(sizes))]
