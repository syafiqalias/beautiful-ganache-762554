from kit import *
import PIL.Image as PI
def finish(B,parts,imgs,ZC,OUT,name,ratios={},lod=.3,altern=(),size=1024,samples=24,preview=True):
    objs={}
    for k,ms in parts.items():
        o=to_obj(k,ms,imgs,ZC); r=ratios.get(k,1)
        if r<1: modapply(o,'DECIMATE',ratio=r,use_collapse_triangulate=True)
        else: modapply(o,'TRIANGULATE')
        bm=bmesh.new(); bm.from_mesh(o.data)
        if k!='base' or True: bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.calc_area()<1e-9],context='FACES')
        bm.to_mesh(o.data); bm.free(); o.data.set_sharp_from_angle(angle=math.radians(52)); objs[k]=o
    print({k:tris(o) for k,o in objs.items()},'total',sum(tris(o) for o in objs.values()))
    # atlas UV: source uv islands where they exist, smart projection elsewhere, then pack everything together
    for o in objs.values():
        me=o.data; at=me.uv_layers.new(name='atlas'); src=me.uv_layers['src']; hu=list(o['hasuv']); n=len(me.loops); a=np.zeros(n*2,np.float32); src.data.foreach_get('uv',a); at.data.foreach_set('uv',a); me.uv_layers.active=at
        sel(o); bpy.ops.object.mode_set(mode='EDIT'); bm=bmesh.from_edit_mesh(me); 
        for f in bm.faces: f.select=not hu[f.material_index]
        bmesh.update_edit_mesh(me); bpy.context.tool_settings.mesh_select_mode=(False,False,True)
        if any(f.select for f in bm.faces): bpy.ops.uv.smart_project(angle_limit=math.radians(62),island_margin=0.0,area_weight=.3)
        bpy.ops.object.mode_set(mode='OBJECT')
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in objs.values()]; bpy.context.view_layer.objects.active=list(objs.values())[0]
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(margin=.003,rotate=True); bpy.ops.object.mode_set(mode='OBJECT')
    # bake
    sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=samples; sc.render.bake.margin=6; sc.render.bake.use_clear=False
    if not sc.world: sc.world=bpy.data.worlds.new('w')
    out={}
    for typ,fmt in (('DIFFUSE','col'),('NORMAL','nor'),('AO','ao')):
        im=bpy.data.images.new(name+fmt,size*2,size*2,alpha=False,float_buffer=False); im.colorspace_settings.name='sRGB' if fmt=='col' else 'Non-Color'; im.generated_color=(.5,.5,1,1) if fmt=='nor' else (.7,.7,.7,1)
        px=np.ones(size*size*16,np.float32); c=(.5,.5,1.) if fmt=='nor' else (.75,.75,.75); [px.__setitem__(slice(i,None,4),c[i]) for i in range(3)]; im.pixels.foreach_set(px)
        for m in bpy.data.materials:
            if not m.node_tree: continue
            n=m.node_tree.nodes.get('BK') or m.node_tree.nodes.new('ShaderNodeTexImage'); n.name='BK'; n.image=im; m.node_tree.nodes.active=n
        sc.cycles.samples=samples if fmt=='ao' else 1
        for k,o in objs.items():
            for q,p in objs.items(): p.hide_render=(q in altern and q!=k)
            o.data.uv_layers['atlas'].active_render=True; o.data.uv_layers.active=o.data.uv_layers['atlas']; sel(o)
            kw=dict(type=typ); 
            if fmt=='col': kw['pass_filter']={'COLOR'}
            bpy.ops.object.bake(**kw)
        a=np.zeros(size*size*16,np.float32); im.pixels.foreach_get(a); a=a.reshape(size*2,size*2,4)[::-1,:,:3]; out[fmt]=np.array(PI.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).resize((size,size),PI.LANCZOS))
    col,nor,ao=out['col'],out['nor'],out['ao'][...,:1]
    # packed: albedo rgb (detail) ; normal xy + ao in b
    PI.fromarray(col).save(f'{OUT}/{name}_col.jpg',quality=84,subsampling=0); PI.fromarray(np.concatenate([nor[...,:2],ao],-1)).save(f'{OUT}/{name}_nao.jpg',quality=86,subsampling=0)
    lods=[dump(B,objs)]
    if lod:
        for k,o in objs.items(): sel(o); [setattr(v,'select',False) for v in []]; modapply(o,'DECIMATE',ratio=lod,use_collapse_triangulate=True)
        print('lod1',sum(tris(o) for o in objs.values())); lods.append(dump(B,objs))
    write(B,lods,f'{OUT}/{name}.bin')
def dump(B,objs):
    """unique vertices over (vert, uv, normal, zone) -> arrays in game axes (face -z)"""
    P=[];N=[];U=[];Z=[];SI=[];SW=[];mods={};n0=0
    for k,o in objs.items():
        me=o.data; me.calc_loop_triangles(); nv=len(me.vertices); co=np.zeros(nv*3,np.float32); me.vertices.foreach_get('co',co); co=co.reshape(-1,3); 
        W=np.zeros((nv,len(BONES)),np.float32)
        for v in me.vertices:
            for g in v.groups: W[v.index,g.group]=g.weight
        nl=len(me.loops); lv=np.zeros(nl,np.int32); me.loops.foreach_get('vertex_index',lv); cn=np.zeros(nl*3,np.float32); me.corner_normals.foreach_get('vector',cn); cn=cn.reshape(-1,3); uv=np.zeros(nl*2,np.float32); me.uv_layers['atlas'].data.foreach_get('uv',uv); uv=uv.reshape(-1,2)
        zn=list(o['zones']); lz=np.zeros(nl,np.int32)
        for p in me.polygons: lz[p.loop_start:p.loop_start+p.loop_total]=zn[p.material_index]
        key=np.concatenate([lv[:,None],np.round(uv*4096).astype(int),np.round(cn*24).astype(int),lz[:,None]],1); _,fi,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.reshape(-1)
        t=np.zeros(len(me.loop_triangles)*3,np.int32); me.loop_triangles.foreach_get('loops',t); ix=inv[t]+n0; mods[k]=ix.reshape(-1,3); vi=lv[fi]
        c=co[vi]; P.append(np.stack([-c[:,0],c[:,2],c[:,1]],1)); c=cn[fi]; N.append(np.stack([-c[:,0],c[:,2],c[:,1]],1)); U.append(uv[fi]); Z.append(lz[fi]); w=W[vi]; top=np.argsort(-w,1)[:,:4]; tw=np.take_along_axis(w,top,1); tw/=np.maximum(tw.sum(1,keepdims=True),1e-6); SI.append(top); SW.append(tw); n0+=len(fi)
    return dict(P=np.concatenate(P),N=np.concatenate(N),U=np.concatenate(U),Z=np.concatenate(Z),SI=np.concatenate(SI),SW=np.concatenate(SW),mods=mods)
def write(B,lods,f):
    blob=b'';hd={'bones':[[b[0],-1 if b[1] is None else BI[b[1]],[round(float(q),4) for q in (-B.J[i][0],B.J[i][1],-B.J[i][2])],[round(float(q),4) for q in (-B.JT[i][0],B.JT[i][1],-B.JT[i][2])]] for i,b in enumerate(BONES)],'lods':[]}
    def put(a):
        nonlocal blob
        while len(blob)%4: blob+=b'\0'
        o=len(blob); blob+=a.tobytes(); return [o,int(a.size)]
    for L in lods:
        lo=L['P'].min(0);hi=L['P'].max(0); q=np.round((L['P']-lo)/(hi-lo)*65535).astype('<u2'); w=np.round(L['SW']*255).astype(int); w[:,0]+=255-w.sum(1); h={'n':len(q),'lo':lo.round(5).tolist(),'hi':hi.round(5).tolist(),'p':put(q),'nn':put(np.clip(np.round(L['N']*127),-127,127).astype('i1')),'uv':put(np.clip(np.round(L['U']*65535),0,65535).astype('<u2')),'z':put(L['Z'].astype('u1')),'si':put(L['SI'].astype('u1')),'sw':put(w.astype('u1')),'mods':{k:put(v.reshape(-1).astype('<u2' if len(q)<65536 else '<u4')) for k,v in L['mods'].items()}}; hd['lods'].append(h); print('verts',len(q),{k:len(v) for k,v in L['mods'].items()})
    j=json.dumps(hd,separators=(',',':')).encode(); j+=b' '*(-len(j)%4); b=struct.pack('<II',0x34304d42,len(j))+j+blob; open(f,'wb').write(b); print(f,len(b),'gz',len(gzip.compress(b)))
