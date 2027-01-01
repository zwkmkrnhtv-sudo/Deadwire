# lib.py : people built in Blender (run as a Python library, nothing to install for the game).
# A body comes from MakeHuman (CC0). Clothes are cut from its surface, made wider, and then really hang:
# a cloth simulation lets them fall on the body, so every fold is where it would be.
import sys, os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np, bpy, bmesh, math, time
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from pose import *
from scipy.spatial import cKDTree
V3=lambda p:np.array(p,float)
# The game has y up and looks along z; Blender has z up. We keep the game's numbers and only turn gravity.
def fresh():
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.gravity=(0,-9.81,0); s.render.fps=25; return s
def mesh(name,P,F,smooth=True):
    m=bpy.data.meshes.new(name); m.from_pydata([tuple(map(float,p)) for p in P],[],[tuple(int(i) for i in f) for f in F]); m.update(); o=bpy.data.objects.new(name,m); bpy.context.scene.collection.objects.link(o)
    if smooth: m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
    return o
def points(o):
    a=np.empty(len(o.data.vertices)*3,np.float32); o.data.vertices.foreach_get('co',a); return a.reshape(-1,3).astype(float)
def setpoints(o,P): o.data.vertices.foreach_set('co',np.asarray(P,np.float32).ravel()); o.data.update()
def faces(o): return [tuple(p.vertices) for p in o.data.polygons]
def normals(P,F):
    N=np.zeros_like(P)
    for n in(3,4):
        G=np.array([f for f in F if len(f)==n])
        if len(G):
            c=np.cross(P[G[:,2]]-P[G[:,0]],P[G[:,-1]]-P[G[:,1]]) if n==4 else np.cross(P[G[:,1]]-P[G[:,0]],P[G[:,2]]-P[G[:,0]])
            for k in range(n): np.add.at(N,G[:,k],c)
    return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12)
def edges_of(F): 
    e={(min(a,b),max(a,b)) for f in F for a,b in zip(f,f[1:]+f[:1])} if F and isinstance(F[0],tuple) else None
    return np.array(sorted(e))
def rim_of(F):
    c={}
    for f in F:
        for a,b in zip(f,f[1:]+f[:1]): k=(min(a,b),max(a,b)); c[k]=c.get(k,0)+1
    return [k for k,v in c.items() if v==1]
def relax(P,F,times,much=.5,hold=None,rimtoo=True):
    E=edges_of(F); rim=rim_of(F); n=len(P); r=np.zeros(n,bool)
    for a,b in rim: r[a]=r[b]=True
    R=np.array(rim) if rim else np.zeros((0,2),int); P=P.copy()
    for _ in range(times):
        s=np.zeros_like(P); c=np.zeros(n); np.add.at(s,E[:,0],P[E[:,1]]); np.add.at(s,E[:,1],P[E[:,0]]); np.add.at(c,E[:,0],1); np.add.at(c,E[:,1],1)
        if len(R): s[r]=0;c[r]=0; np.add.at(s,R[:,0],P[R[:,1]]); np.add.at(s,R[:,1],P[R[:,0]]); np.add.at(c,R[:,0],1); np.add.at(c,R[:,1],1)
        m=(s/np.maximum(c,1)[:,None]-P)*much
        if hold is not None: m*=1-hold[:,None]
        P+=m
    return P
def calm(P,F,times,hold=None):          # smooths without shrinking: a step in, a step out
    for _ in range(times): P=relax(P,F,1,.6,hold); P=relax(P,F,1,-.62,hold)
    return P
def even_field(x,F,n,times):             # the same smoothing for any numbers on the corners
    E=edges_of(F); x=np.array(x,float)
    for _ in range(times):
        s=x.copy(); c=np.ones(n); np.add.at(s,E[:,0],x[E[:,1]]); np.add.at(s,E[:,1],x[E[:,0]]); np.add.at(c,E[:,0],1); np.add.at(c,E[:,1],1); x=s/(c if x.ndim==1 else c[:,None])
    return x

def chain(b):              # a bone and everything it hangs from
    out=[]
    while b: out.append(b); b=PARENT[b]
    return out
class Body:
    def __init__(s,weights,tall=1.80,hands=(30,40,24),grip=None,jaw=0):
        s.calm=130 if any('female' in w for w in weights) else 30
        s.p,s.M=person(weights,tall=tall,fingers=hands,thumb=(16,4,14)); s.w=W@MAP
        if jaw:               # the mouth hangs open
            from pose import at,turn,joint; j=BONES.index('jaw'); h=(s.M[j]@np.append(joint(s.p,'jaw____head'),1))[:3]; J=at(turn([1,0,0],jaw),h,h)
            for i,b in enumerate(BONES):
                if 'jaw' in chain(b): s.M[i]=J@s.M[i]
        s.rest=bend(s.p,W,s.M)
        F,U=polys([4]*13378,BASE['faceVerts'],BASE['faceUVs']); ok=[i for i,f in enumerate(F) if max(f)<13380]
        s.F=[tuple(F[i]) for i in ok]; s.U=[U[i] for i in ok]; s.uv=BASE['uvs'].reshape(-1,2).astype(float); s.n=13380
        s.P=s.rest[:13380]; s.W13=s.w[:13380]; s.N=normals(s.P,s.F); s.NA=normals(s.p[:13380],s.F)
    def solid(s,name='body',shrink=0):
        o=mesh(name,s.P-s.N*shrink,s.F); return o
    def joint(s,n): return (s.M[BONES.index(n)]@np.append(joint(s.p,n+'____head'),1))[:3]
    def cut(s,who,loose,smooth=6,after=3):      # who(rest place, bones) says which faces; loose(place) how far it stands off. Made with the arms out, then bent with the body
        P,A=s.P,s.p[:13380]; keep=who(P,s.W13); F=[f for f in s.F if all(keep[i] for i in f)]
        use=sorted({i for f in F for i in f}); new={v:i for i,v in enumerate(use)}; F=[tuple(new[i] for i in f) for f in F]; use=np.array(use)
        F=biggest(F,len(use)); u2=sorted({i for f in F for i in f}); n2={v:i for i,v in enumerate(u2)}; F=[tuple(n2[i] for i in f) for f in F]; use=use[np.array(u2)]
        q=calm(A[use],F,smooth); N=normals(q,F); l=np.array([loose(p) for p in P[use]]); q=q+N*l[:,None]; q=calm(q,F,after)
        ww=even_field(W[use],F,len(use),4); ww/=ww.sum(1,keepdims=True)
        return np.einsum('vb,bij,vj->vi',ww,s.M[:,:3,:],np.c_[q,np.ones(len(q))]),F,ww@MAP
def biggest(F,n):
    root=list(range(n))
    def find(a):
        while root[a]!=a: root[a]=root[root[a]]; a=root[a]
        return a
    for f in F:
        for b in f[1:]: root[find(f[0])]=find(b)
    c={}
    for f in F: c[find(f[0])]=c.get(find(f[0]),0)+1
    top=max(c.values()); return [f for f in F if c[find(f[0])]>top*.25]
def active(o):
    for x in bpy.context.selected_objects: x.select_set(False)
    bpy.context.view_layer.objects.active=o; o.select_set(True)
def finer(o,levels=1,simple=False):
    m=o.modifiers.new('s','SUBSURF'); m.levels=levels; m.subdivision_type='SIMPLE' if simple else 'CATMULL_CLARK'; m.boundary_smooth='PRESERVE_CORNERS'; bakein(o)
def bakein(o):
    d=bpy.context.evaluated_depsgraph_get(); e=o.evaluated_get(d); m=bpy.data.meshes.new_from_object(e,preserve_all_data_layers=True,depsgraph=d); old=o.data; o.modifiers.clear(); o.data=m; bpy.data.meshes.remove(old)
def hang(o,on,frames=45,wider=.06,pin=None,stiff=8,bendy=.35,mass=.35,air=1,thick=.004,self_=False,friction=12,quality=7,press=0,damp=6,rest=None):
    """Lets cloth fall on what is under it. wider: how much more cloth there is than body. pin: 0..1 for each corner."""
    import hashlib,os; t=time.time(); made=[]; key=hashlib.sha1(b''.join([points(o).round(5).tobytes(),*[points(c).round(5).tobytes() for c in on],np.asarray(rest if rest is not None else 0).round(5).tobytes(),np.asarray(pin if pin is not None else 0).round(4).tobytes(),repr((frames,wider,stiff,bendy,mass,air,thick,self_,friction,quality,press,damp)).encode()])).hexdigest(); os.makedirs('/tmp/cloth',exist_ok=True); kept='/tmp/cloth/'+key+'.npy'
    if os.path.exists(kept): setpoints(o,np.load(kept)); return o
    for c in on:
        m=c.modifiers.new('hit','COLLISION'); c.collision.thickness_outer=thick; c.collision.thickness_inner=.06; c.collision.cloth_friction=friction; c.collision.damping=.6; c.collision.use_normal=False; made.append(c)
    m=o.modifiers.new('cloth','CLOTH'); s=m.settings; s.quality=quality; s.mass=mass; s.air_damping=air; s.tension_stiffness=s.compression_stiffness=stiff; s.shear_stiffness=stiff*.5; s.bending_stiffness=bendy
    s.tension_damping=s.compression_damping=damp; s.shear_damping=damp; s.bending_damping=.5; s.shrink_min=-wider; s.shrink_max=-wider
    if press: s.use_pressure=True; s.uniform_pressure_force=press
    if pin is not None:
        g=o.vertex_groups.new(name='pin')
        for i,v in enumerate(pin):
            if v>.01: g.add([i],float(v),'REPLACE')
        s.vertex_group_mass='pin'; s.pin_stiffness=1.5
    if rest is not None:            # the cloth is cut longer than it hangs, so it has to fold
        o.shape_key_add(name='Basis'); q=o.shape_key_add(name='cut'); q.data.foreach_set('co',np.asarray(rest,np.float32).ravel()); s.rest_shape_key=q
    k=m.collision_settings; k.collision_quality=3; k.distance_min=.003; k.use_self_collision=self_; k.self_distance_min=.003
    m.point_cache.frame_start=1; m.point_cache.frame_end=frames; sc=bpy.context.scene
    for f in range(1,frames+1): sc.frame_set(f)
    bakein(o); sc.frame_set(1)
    for c in made: c.modifiers.remove(c.modifiers['hit'])
    for g in list(o.vertex_groups): o.vertex_groups.remove(g)
    np.save(kept,points(o)); print(f'  hung {o.name}: {len(o.data.vertices)} corners in {time.time()-t:.1f} s',flush=True); return o
def joined(name,objs):
    P=[];F=[];n=0
    for o in objs: p=points(o); P.append(p); F+=[tuple(i+n for i in f) for f in faces(o)]; n+=len(p)
    return mesh(name,np.concatenate(P),F)
def tree(*objs):
    o=joined('t',objs) if len(objs)>1 else objs[0]; t=BVHTree.FromPolygons([tuple(p) for p in points(o)],faces(o)); 
    if len(objs)>1: bpy.data.objects.remove(o)
    return t
def push_out(o,t,least=.003):          # nothing may stick through what is under it
    P=points(o); 
    for i,p in enumerate(P):
        c,n,_,d=t.find_nearest(Vector(p),.08)
        if c is None: continue
        s=(Vector(p)-c).dot(n)
        if s<least: P[i]=np.array(c+n*least)
    setpoints(o,P)
def look(objs,out,eye=(1.6,1.35,3.1),at=(0,.92,0),wide=34,size=(700,1000),samples=24,light=1):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=samples; s.cycles.use_denoising=True; s.render.resolution_x,s.render.resolution_y=size; s.render.film_transparent=False
    w=s.world or bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.45,.48,.52,1); w.node_tree.nodes['Background'].inputs[1].default_value=.75*light
    for o in bpy.context.scene.objects:
        if o.type=='MESH': o.hide_render=o not in objs
    if 'sun' not in bpy.data.objects:
        l=bpy.data.lights.new('sun','SUN'); l.energy=3.2; l.angle=.08; o=bpy.data.objects.new('sun',l); s.collection.objects.link(o); o.rotation_euler=Vector((.55,.95,.62)).to_track_quat('Z','Y').to_euler()
        c=bpy.data.cameras.new('cam'); o=bpy.data.objects.new('cam',c); s.collection.objects.link(o); s.camera=o
    c=bpy.data.objects['cam']; c.data.angle=math.radians(wide); e=Vector(eye); d=(e-Vector(at)).normalized(); r=Vector((0,1,0)).cross(d).normalized(); u=d.cross(r)
    from mathutils import Matrix
    c.matrix_world=Matrix.Translation(e)@Matrix((r,u,d)).transposed().to_4x4()
    s.view_settings.view_transform='AgX'; s.render.filepath=out; bpy.ops.render.render(write_still=True)
def paint(o,color,rough=.9):
    m=bpy.data.materials.new('m'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*color,1); b.inputs['Roughness'].default_value=rough; o.data.materials.clear(); o.data.materials.append(m)
