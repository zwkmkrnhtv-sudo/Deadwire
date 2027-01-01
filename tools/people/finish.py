# finish.py : from fine shapes to a game figure. Shade and hollows are measured on the fine shape, a light shape is cut from it,
# laid out flat and gets one sheet with color, folds and roughness.
from wear import *
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,0,None)**(1/2.4)-.055)
hx=lambda h:lin(np.array([(h>>16&255)/255,(h>>8&255)/255,(h&255)/255]))
def hollow(P,F):              # above 0 in a crease, below 0 on an edge
    E=edges_of(F); N=normals(P,F); s=np.zeros_like(P); c=np.zeros(len(P)); d=np.zeros(len(P)); L=np.linalg.norm(P[E[:,0]]-P[E[:,1]],axis=1)
    for a,b in((0,1),(1,0)): np.add.at(s,E[:,a],P[E[:,b]]); np.add.at(c,E[:,a],1); np.add.at(d,E[:,a],L)
    v=((s/np.maximum(c,1)[:,None]-P)*N).sum(1)/(d/np.maximum(c,1)+1e-9); return np.clip(even_field(v,F,len(P),2)*3,-1,1)
def attr(o,name,rgba):
    a=o.data.color_attributes.get(name) or o.data.color_attributes.new(name,'FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.asarray(rgba,np.float32).ravel()); return a
def emit(o,name=None,image=None):
    m=bpy.data.materials.new('e'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); e=t.nodes.new('ShaderNodeEmission'); u=t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(e.outputs[0],u.inputs[0])
    if image: n=t.nodes.new('ShaderNodeTexImage'); n.image=image
    else: n=t.nodes.new('ShaderNodeVertexColor'); n.layer_name=name
    t.links.new(n.outputs[0],e.inputs[0]); o.data.materials.clear(); o.data.materials.append(m)
def shade(pieces,body,reach=.22,samples=40):
    sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=samples; w=sc.world or bpy.data.worlds.new('w'); sc.world=w; w.light_settings.distance=reach; objs=[p['o'] for p in pieces]
    for p in pieces:
        o=p['o']; 
        for x in bpy.context.scene.objects: x.hide_render=True
        for q in pieces:
            if q['part']==0 or q is p or q['part']==p['part']: q['o'].hide_render=False
        attr(o,'S',np.ones((len(o.data.vertices),4))); o.data.color_attributes.active_color=o.data.color_attributes['S']; paint(o,(.8,.8,.8)); active(o)
        bpy.ops.object.bake(type='AO',target='VERTEX_COLORS'); a=np.empty(len(o.data.vertices)*4,np.float32); o.data.color_attributes['S'].data.foreach_get('color',a); a=a.reshape(-1,4)[:,0]
        P=points(o); F=faces(o); a=even_field(a,F,len(P),1); p['ao']=a; h=hollow(P,F); attr(o,'S',np.stack([a,h*.5+.5,np.zeros(len(a)),np.ones(len(a))],1))
def light(p,tris):            # the light shape of one piece
    o=p['o']; l=o.copy(); l.data=o.data.copy(); bpy.context.scene.collection.objects.link(l); l.name=o.name+'_l'; l.data.materials.clear(); n=sum(len(f)-2 for f in faces(l))
    m=l.modifiers.new('t','TRIANGULATE'); bakein(l)
    if n>tris: m=l.modifiers.new('d','DECIMATE'); m.ratio=tris/n; m.use_collapse_triangulate=True; bakein(l)
    l.data.polygons.foreach_set('use_smooth',[True]*len(l.data.polygons)); return l
def area(o):
    P=points(o); F=np.array(faces(o)); return np.linalg.norm(np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]),axis=1).sum()/2
def unwrap(ls,sharps,margin):
    for l,k in zip(ls,sharps):
        active(l); 
        while l.data.uv_layers: l.data.uv_layers.remove(l.data.uv_layers[0])
        l.data.uv_layers.new(name='m'); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(68),island_margin=0,area_weight=.6); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
        u=uvs(l); F=len(u)//3; t=u.reshape(-1,3,2); a=np.abs(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])).sum()/2 if 0 else np.abs((t[:,1,0]-t[:,0,0])*(t[:,2,1]-t[:,0,1])-(t[:,1,1]-t[:,0,1])*(t[:,2,0]-t[:,0,0])).sum()/2
        u=u*math.sqrt(area(l)/max(a,1e-12))*k; l.data.uv_layers[0].data.foreach_set('uv',u.astype(np.float32).ravel())
    for x in bpy.context.selected_objects: x.select_set(False)
    for l in ls: l.select_set(True)
    bpy.context.view_layer.objects.active=ls[0]; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True,margin_method='FRACTION',margin=margin,shape_method='CONCAVE'); bpy.ops.object.mode_set(mode='OBJECT')
def uvs(l): a=np.empty(len(l.data.loops)*2,np.float32); l.data.uv_layers[0].data.foreach_get('uv',a); return a.reshape(-1,2).astype(float)
def bakeone(hi,lo,kind,size,out=.014):
    im=bpy.data.images.new('b',size,size,alpha=True,float_buffer=True); im.generated_color=(0,0,0,0); im.colorspace_settings.name='Non-Color'
    m=bpy.data.materials.new('t'); m.use_nodes=True; n=m.node_tree.nodes.new('ShaderNodeTexImage'); n.image=im; m.node_tree.nodes.active=n; lo.data.materials.clear(); lo.data.materials.append(m)
    for x in bpy.context.scene.objects: x.hide_render=True
    hi.hide_render=lo.hide_render=False
    for x in bpy.context.selected_objects: x.select_set(False)
    hi.select_set(True); lo.select_set(True); bpy.context.view_layer.objects.active=lo; sc=bpy.context.scene; sc.cycles.samples=1
    bpy.ops.object.bake(type=kind,use_selected_to_active=True,cage_extrusion=out,max_ray_distance=out*2.6,margin=6,margin_type='EXTEND',use_clear=True,normal_space='TANGENT',target='IMAGE_TEXTURES')
    a=np.empty(size*size*4,np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im); return a.reshape(size,size,4)[::-1]
def finish(s,size=1024,margin=.004,look_=None,show=None):
    size=getattr(s,'size',size); k=getattr(s,'light',1)
    for p in s.pieces:
        if p['dye'] and p['kind']!='skin' and not p['glow']: p['color']=(.5,.5,.5)          # its color comes from the dye
        p['tris']=max(24,int(p['tris']*k)); p['far']=int(p['far']*getattr(s,'lightfar',k))
    t=time.time(); ps=s.pieces; shade(ps,s.body); print('  shade',round(time.time()-t,1),flush=True)
    ls=[light(p,p['tris']) for p in ps]; face=[l for p,l in zip(ps,ls) if p['o'].name.startswith('head')]
    for p,l in zip(ps,ls):            # with fewer corners a mask may sink into the face
        if (p['part'] in(18,3,4) or p['o'].name.startswith('muzzle')) and p['kind'] not in('hair','glass') and p['tris']>150 and face: push_out(l,tree(*face),.008)
    unwrap(ls,[p['sharp'] for p in ps],margin); print('  laid out',round(time.time()-t,1),flush=True)
    color=np.zeros((size,size,3)); bump=np.zeros((size,size,3)); bump[:]=(.5,.5,.9); alpha=np.ones((size,size)); free=np.ones((size,size),bool); import stuff
    for p,l in zip(ps,ls):
        o=p['o']; emit(o,'S'); a=bakeone(o,l,'EMIT',size); n=bakeone(o,l,'NORMAL',size); q=bakeone(o,l,'POSITION',size); im=None
        if p.get('image') is not None: emit(o,image=p['image']); im=bakeone(o,l,'EMIT',size)
        m=(a[...,3]>0)&free; free&=~m; 
        if not m.any(): continue
        y,x=np.nonzero(m); pos=q[m][:,:3].astype(float); wn=None; per=1/(np.sqrt(area(l)/max(1e-9,uvarea(l)))/size)          # texels a metre
        c,r,h,al=stuff.cover(p,pos,np.clip(a[m][:,0],0,1),a[m][:,1]*2-1,im[m][:,:3] if im is not None else None,per)
        H=np.zeros((size,size)); H[m]=h*per; gy,gx=np.gradient(H); near=m&np.roll(m,1,0)&np.roll(m,-1,0)&np.roll(m,1,1)&np.roll(m,-1,1); nn=n[m][:,:3]*2-1; nx=nn[:,0]-np.where(near,gx,0)[m]; ny=nn[:,1]+np.where(near,gy,0)[m]
        color[m]=c; bump[m]=np.stack([np.clip(nx*.5+.5,0,1),np.clip(ny*.5+.5,0,1),r],1); alpha[m]=al
    idx=ndimage.distance_transform_edt(free,return_distances=False,return_indices=True); color=color[idx[0],idx[1]]; bump=bump[idx[0],idx[1]]
    print('  baked',round(time.time()-t,1),flush=True)
    sheet=np.dstack([srgb(np.clip(color,0,1)),alpha]).astype(np.float32); near=corners(ps,ls); far=[light(dict(o=l),p['far']) for p,l in zip(ps,ls) if p['far']]
    for p,l in zip([p for p in ps if p['far']],far):
        if len(l.data.polygons)>p['far']*1.6: print('  too many far',p['o'].name,len(l.data.polygons),'for',p['far'],flush=True)
    fps=[p for p in ps if p['far']]; farV=corners(fps,far); print('  done',round(time.time()-t,1),len(near[1])//3,'and',len(farV[1])//3,'triangles',flush=True)
    return near,farV,sheet,bump.astype(np.float32)
def uvarea(l): t=uvs(l).reshape(-1,3,2); return np.abs((t[:,1,0]-t[:,0,0])*(t[:,2,1]-t[:,0,1])-(t[:,1,1]-t[:,0,1])*(t[:,2,0]-t[:,0,0])).sum()/2
def corners(ps,ls):           # one corner for each spot on the sheet
    V={k:[] for k in 'pnuvwcdt'}; V=dict(p=[],n=[],uv=[],w=[],c=[],d=[],t=[]); I=[]
    for p,l in zip(ps,ls):
        P=points(l); F=np.array(faces(l)); hp=points(p['o']); k=cKDTree(hp); HN=normals(hp,faces(p['o'])); N=normals(P,[tuple(f) for f in F]); d,i=k.query(P,k=12); g=(np.clip((HN[i]*N[:,None,:]).sum(-1),0,1)**2+1e-5)/(d+.003)**2; w=(p['w'][i]*g[...,None]).sum(1)/g.sum(1)[:,None]; u=uvs(l); seen={}
        tint=2. if p['dye'] else p.get('tint',1.)
        for a,f in enumerate(F):
            for b,v in enumerate(f):
                t=u[a*3+b]; key=(v,round(t[0],5),round(t[1],5))
                if key not in seen:
                    seen[key]=len(V['p']); V['p'].append(P[v]); V['n'].append(N[v]); V['uv'].append([t[0],1-t[1]]); V['w'].append(w[v]); V['c'].append([tint]*3); V['d'].append(p['dye']+(8 if p['glow'] else 0)); V['t'].append(p['part'])
                I.append(seen[key])
    return {k:np.array(v) for k,v in V.items()},np.array(I)
