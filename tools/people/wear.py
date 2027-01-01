# wear.py : clothes and gear. Every piece is a Blender object with: w (bone shares), kind of stuff, dye, part, how many triangles it gets.
from lib import *
from mathutils.bvhtree import BVHTree
from scipy import ndimage
S=lambda x,a,b:np.clip((np.asarray(x,float)-a)/(b-a),0,1)**2*(3-2*np.clip((np.asarray(x,float)-a)/(b-a),0,1))
def noise(q,f,seed=0,oct=3):
    from noise import noise3; return noise3(np.asarray(q,float),f,seed,oct)
def formed(b):                # what the clothes lie on: a body without the small things, so cloth hangs from chest and shoulders
    P=b.P-b.N*.003; P=relax(P,b.F,b.calm,.5,hold=1-S(P[:,1],.90,1.0)*(1-S(P[:,1],1.40,1.46))*(1-S(np.abs(P[:,0]),.165,.19))); return mesh('form',P,b.F)
# Cloth remembers which bones it was cut for. Without that the side of a jacket, close to a hanging arm, would follow the arm.
def putw(o,w):
    for j in range(13):
        a=o.data.attributes.get(f'b{j}') or o.data.attributes.new(f'b{j}','FLOAT','POINT'); a.data.foreach_set('value',np.asarray(w)[:,j].astype(np.float32))
def getw(o):
    if o.data.attributes.get('b0') is None: return None
    n=len(o.data.vertices); w=np.zeros((n,13)); a=np.empty(n,np.float32)
    for j in range(13): o.data.attributes[f'b{j}'].data.foreach_get('value',a); w[:,j]=a
    return np.clip(w,0,None)/np.maximum(np.clip(w,0,None).sum(1,keepdims=True),1e-6)
class Person:
    def __init__(s,name,body): s.name=name; s.b=body; s.pieces=[]; s.kd=cKDTree(body.P); s.body=body.solid(shrink=.003); s.form=formed(body); s.under=[s.form]
    def weights(s,o,bone=None,spread=6,skirt=None):
        P=points(o)
        if bone is not None: w=np.zeros((len(P),13)); w[:,bone]=1; return w
        w=getw(o)
        if w is None:         # gear goes with what it lies on: the cloth, or the body where there is none
            worn=[(points(x),getw(x)) for x in s.under if getw(x) is not None]; K=s.kd; W_=s.b.W13
            if worn: Q=np.concatenate([s.b.P]+[p for p,_ in worn]); W_=np.concatenate([s.b.W13]+[w for _,w in worn]); K=cKDTree(Q)
            d,i=K.query(P,k=6); k=1/(d+.004)**2; w=(W_[i]*k[...,None]).sum(1)/k.sum(1)[:,None]
        if skirt:             # cloth below the hips follows both legs a little, and hangs from the belt
            y0,y1=skirt; t=S(P[:,1],y0,y1)*.0+(1-S(P[:,1],y1,y0+.0) if 0 else S(y0-P[:,1],0,y0-y1)); q=np.zeros_like(w); side=S(P[:,0],-.10,.10); hold=.55-.25*t; q[:,0]=hold; q[:,7]=(1-hold)*side; q[:,10]=(1-hold)*(1-side); m=((P[:,1]<y0)&(w[:,3:7].sum(1)<.5))[:,None]; w=np.where(m,q,w)          # a sleeve that hangs down there stays with the arm
        w=even_field(w,faces(o),len(P),spread); return w/w.sum(1,keepdims=True)
    def add(s,o,kind,color=(.5,.5,.5),dye=0,part=0,tris=400,bone=None,w=None,far=None,skirt=None,spread=6,sharp=1.,dirt=1.,draw=None,wears=True,fine=.0,wear=1.,tear=None,glow=0,two=False,noarm=False):
        noarm=noarm or o.name.startswith('cargo')          # nor do the pockets on a trouser leg
        if noarm: w=s.weights(o,bone,spread,skirt); w[:,3:7]=0; w=w/np.maximum(w.sum(1,keepdims=True),1e-6)          # a belt never goes with the arms
        o['k']=1; s.pieces.append(dict(o=o,kind=kind,color=color,dye=dye,part=part,tris=tris,far=far if far is not None else int(tris*.2),w=w if w is not None else s.weights(o,bone,spread,skirt),sharp=sharp,dirt=dirt,draw=draw,wear=wear,tear=tear,glow=glow,two=two)); return o
    def torso(s):         # what is under it without the arms: straps round the waist must not catch them
        P=[];F=[];n=0
        for o,wo in [(s.body,s.b.W13)]+[(x,getw(x)) for x in s.under]:
            if wo is None: continue
            p=points(o); arm=wo[:,3:7].sum(1)>.5; F+=[tuple(i+n for i in f) for f in faces(o) if not any(arm[i] for i in f)]; P.append(p); n+=len(p)
        return BVHTree.FromPolygons([tuple(p) for p in np.concatenate(P)],F)
    def tree(s,*skip): return tree(*[o for o in s.under if o not in skip])
    # ---- clothes that hang
    def cloth(s,name,who,loose,wider=.05,longer=1.12,pivot=1.0,pin=None,frames=36,on=None,smooth=6,after=3,cutout=None,skirt=None,levels=1,bendy=.35,stiff=8,jitter=.0,**k):
        P,F,w=s.b.cut(who,loose,smooth,after); o=mesh(name,P,F); putw(o,w)
        if skirt: skirting(o,*skirt)
        if cutout is not None: drop(o,cutout)
        finer(o,levels); q=points(o); c=q.copy(); c[:,1]=(c[:,1]-pivot)*longer+pivot
        if jitter: c+=((noise(q,14,3)-.5)*jitter)[:,None]*normals(q,faces(o))
        hang(o,s.under if on is None else on,frames=frames,wider=wider,pin=pin(q) if pin else None,rest=c,bendy=bendy,stiff=stiff,**k); return o
    def layer(s,o): s.under.append(o); return o
def skirting(o,down,flare=.05,rows=12,below=1.0,above=.6):      # longer than the hips: new cloth under the hem
    P=points(o); F=faces(o); bones=getw(o); low=[e for e in rim_of(F) if max(P[e[0]][1],P[e[1]][1])<below and P[e[0]][1]>above and abs(P[e[0]][0])<.24 and abs(P[e[0]][1]-P[e[1]][1])<.8*np.linalg.norm((P[e[0]]-P[e[1]])[[0,2]])]
    ids=sorted({i for e in low for i in e}); mid=P[ids].mean(0); P=list(P); more=[]; last={i:i for i in ids}
    for r in range(1,rows+1):
        t=r/rows; new={}
        for i in ids:
            d=(P[i]-mid)*[1,0,1]; d/=np.linalg.norm(d)+1e-9; y0=P[i][1]; new[i]=len(P); more.append(i); P.append(np.array([P[i][0]+d[0]*flare*t,y0+(down-y0)*t,P[i][2]+d[2]*flare*t]))
        for a,b in low: F.append((last[a],last[b],new[b],new[a]))
        last=new
    m=bpy.data.meshes.new('x'); m.from_pydata([tuple(p) for p in P],[],F); bm=bmesh.new(); bm.from_mesh(m); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(m); bm.free(); o.data=m; m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
    if bones is not None: putw(o,np.concatenate([bones,bones[more]]))
def smoothrim(o,times=10):
    P=points(o); E=np.array(rim_of(faces(o))); 
    if not len(E): return
    for k in range(times):
        q=np.zeros_like(P); c=np.zeros(len(P)); np.add.at(q,E[:,0],P[E[:,1]]); np.add.at(q,E[:,1],P[E[:,0]]); np.add.at(c,E[:,0],1); np.add.at(c,E[:,1],1); m=c==2; P[m]+=(q[m]/2-P[m])*(.55 if k%2==0 else -.25)
    setpoints(o,P)
def drop(o,test):            # takes faces away: an open front, a torn sleeve
    P=points(o); F=faces(o); keep=[f for f in F if not test(P[list(f)].mean(0))]; use=sorted({i for f in keep for i in f}); new={v:i for i,v in enumerate(use)}; bones=getw(o); m=bpy.data.meshes.new(o.name); m.from_pydata([tuple(P[i]) for i in use],[],[tuple(new[i] for i in f) for f in keep]); m.polygons.foreach_set('use_smooth',[True]*len(m.polygons)); o.data=m; smoothrim(o)
    if bones is not None: putw(o,bones[use])
    return np.array(use)
def lip(o,thick=.009):       # edges of cloth get thickness: a hem you can see
    bm=bmesh.new(); bm.from_mesh(o.data); bm.normal_update(); n={v.index:v.normal.copy() for v in bm.verts}; e=[x for x in bm.edges if x.is_boundary]; bm.verts.ensure_lookup_table()
    r=bmesh.ops.extrude_edge_only(bm,edges=e); vs=[g for g in r['geom'] if isinstance(g,bmesh.types.BMVert)]; new=set(vs)
    for v in vs:
        a=[x.other_vert(v) for x in v.link_edges if x.other_vert(v) not in new]
        if a: v.co=a[0].co-n[a[0].index]*thick
    bm.to_mesh(o.data); bm.free(); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); return o
# ---- things that lie on the clothes
def snap(t,p,off=.0,far=.3):
    c,n,_,d=t.find_nearest(Vector(p),far); return (np.array(c+n*off),np.array(n)) if c is not None else (V3(p),V3([0,0,1]))
def strap(name,pts,wide,t,thick=.004,off=.002,step=.012,closed=False,taper=None,round_=False,smooth=8):
    pts=[V3(p) for p in pts]; pts=pts+[pts[0]] if closed else pts; d=np.r_[0,np.cumsum([np.linalg.norm(b-a) for a,b in zip(pts,pts[1:])])]; n=max(4,int(d[-1]/step)); u=np.linspace(0,d[-1],n+1); q=np.stack([np.interp(u,d,[p[i] for p in pts]) for i in range(3)],1)
    if closed: q=q[:-1]
    def soft(a):
        if closed: return (np.roll(a,1,0)+a*2+np.roll(a,-1,0))/4
        b=a.copy(); b[1:-1]=(a[:-2]+a[1:-1]*2+a[2:])/4; return b
    for _ in range(3): q=soft(q)
    s=[snap(t,p,off) for p in q]; c=np.array([a for a,_ in s]); N=np.array([b for _,b in s])
    for _ in range(smooth): c=soft(c)
    for _ in range(4): N=soft(N)
    for i in range(len(c)):                 # never under what it lies on
        p,m,_,_=t.find_nearest(Vector(c[i]),.1)
        if p is not None and (Vector(c[i])-p).dot(m)<off+.001: c[i]=np.array(p+m*(off+.001))
    c=soft(c)
    N/=np.linalg.norm(N,axis=1,keepdims=True); T=np.roll(c,-1,0)-np.roll(c,1,0) if closed else np.gradient(c,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9; X=np.cross(T,N); X/=np.linalg.norm(X,axis=1,keepdims=True)+1e-9
    w=np.full(len(c),wide/2); 
    if taper is not None: w=w*taper(np.linspace(0,1,len(c)))
    prof=[(-1,0),(-1,.7),(-.8,1),(0,1.05),(.8,1),(1,.7),(1,0)] if not round_ else [(math.cos(a),.5+.5*math.sin(a)) for a in np.linspace(math.pi*1.25,-math.pi*.25,8)]
    P=np.concatenate([[c[i]+X[i]*a*w[i]+N[i]*(b*thick) for a,b in prof] for i in range(len(c))]); m=len(prof); F=[]
    lift=np.zeros((len(c),m))              # the folds under it may not come through
    for i in range(len(c)):
        for k,(a_,b_) in enumerate(prof):
            h=t.ray_cast(Vector(P[i*m+k]+N[i]*.05),Vector(-N[i]),.07)[0]
            if h is not None: lift[i,k]=max(0,(np.array(h)-P[i*m+k]).dot(N[i])+off+.001+b_*thick)
    lift=ndimage.maximum_filter(lift,(3,m)); lift=ndimage.gaussian_filter1d(lift,1.2,axis=0,mode='wrap' if closed else 'nearest'); P=P+np.repeat(N,m,0)*lift.reshape(-1)[:,None]
    for i in range(len(c) if closed else len(c)-1):
        j=(i+1)%len(c)
        for k in range(m-1): F.append((i*m+k,i*m+k+1,j*m+k+1,j*m+k))
    if not closed: F+= [tuple(range(m))[::-1],tuple((len(c)-1)*m+k for k in range(m))]
    return turned(mesh(name,P,F))
def turned(o):              # all sides face out
    bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
def panel(name,at,wide,high,t,thick=.014,off=.0,face=None,flap=True,round_=.25,puff=.5,n=7,up=(0,1,0)):       # a pocket or a plate that follows the cloth
    c,N=snap(t,at); N=V3(face)/np.linalg.norm(face) if face is not None else N; X=np.cross(up,N); X/=np.linalg.norm(X); Y=np.cross(N,X); g=np.linspace(-1,1,n); P=[];rows=[]
    def spot(u,v,h):
        k=1-round_*max(0,abs(u)+abs(v)-1.0)*.5; p=c+X*u*wide/2*k+Y*v*high/2*k; q,m,_,_=t.ray_cast(Vector(p+N*.12),Vector(-N),.3); q=np.array(q) if q is not None else p; return q+N*(off+h)
    top=[[spot(u,v,thick*(1-puff*max(abs(u),abs(v))**4)) for u in g] for v in g]; edge=[(u,v) for u,v in [(a,-1) for a in g]+[(1,a) for a in g[1:]]+[(a,1) for a in g[::-1][1:]]+[(-1,a) for a in g[::-1][1:-1]]]
    P=[p for r in top for p in r]; F=[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(n-1) for i in range(n-1)]; idx=[j*n+i for i,j in [(a,0) for a in range(n)]+[(n-1,a) for a in range(1,n)]+[(a,n-1) for a in range(n-2,-1,-1)]+[(0,a) for a in range(n-2,0,-1)]]
    b=len(P); P+=[spot(u*1.03,v*1.03,-.006) for u,v in edge]; m=len(edge); F+=[(idx[i],b+i,b+(i+1)%m,idx[(i+1)%m]) for i in range(m)]
    o=turned(mesh(name,P,F)); objs=[o]
    if flap:
        f=panel(name+'f',c+Y*high*.30,wide*1.06,high*.46,t,thick=thick+.006,off=off,face=N,flap=False,round_=round_,puff=.25,n=5,up=up); o2=joined(name,[o,f]); [bpy.data.objects.remove(x) for x in(o,f)]; o=o2
    return o
def box(size,at,turn_=None,bevel=.006,seg=2,sub=0):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); 
    for v in bm.verts: v.co=Vector((v.co.x*size[0],v.co.y*size[1],v.co.z*size[2]))
    if bevel: bmesh.ops.bevel(bm,geom=list(bm.edges),offset=bevel,segments=seg,profile=.6,affect='EDGES')
    return done(bm,at,turn_)
def rod(a,b,r,r2=None,n=12,bevel=True):
    a,b=V3(a),V3(b); bm=bmesh.new(); L=np.linalg.norm(b-a); bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=L)
    if bevel: bmesh.ops.bevel(bm,geom=[e for e in bm.edges if any(len(f.verts)>4 for f in e.link_faces)],offset=min(r*.22,L*.2),segments=2,affect='EDGES')
    o=done(bm,(0,0,0)); R=align(V3([0,0,1]),b-a) if abs(unit(b-a)[2]+1)>1e-6 else np.diag([1.,-1,-1]); setpoints(o,points(o)@R.T+(a+b)/2); return o
def ball(at,r,n=16,m=10,cutter=None):
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=n,v_segments=m,radius=1)
    for v in bm.verts: v.co=Vector((v.co.x*r[0],v.co.z*r[1],-v.co.y*r[2]))
    if cutter: bmesh.ops.delete(bm,geom=[f for f in bm.faces if cutter([f.calc_center_median()[i]/r[i] for i in range(3)])],context='FACES')
    return turned(done(bm,at))
def done(bm,at,turn_=None):
    m=bpy.data.meshes.new('b'); bm.to_mesh(m); bm.free(); o=bpy.data.objects.new('b',m); bpy.context.scene.collection.objects.link(o); m.polygons.foreach_set('use_smooth',[True]*len(m.polygons)); P=points(o)
    if turn_ is not None: P=P@turn_.T
    setpoints(o,P+V3(at)); return o
def glue(name,*objs):
    o=joined(name,objs); [bpy.data.objects.remove(x) for x in objs]; return o
def tube(name,pts,r,n=8):        # a hose, a rope, a roll
    pts=np.array(pts,float); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]; u=np.linspace(0,d[-1],max(4,int(d[-1]/max(.008,np.max(r)*.8)))); c=np.stack([np.interp(u,d,pts[:,i]) for i in range(3)],1)
    for _ in range(3): c[1:-1]=(c[:-2]+c[1:-1]*2+c[2:])/4
    T=np.gradient(c,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); A=np.cross(T,[.13,.37,.92]); A/=np.linalg.norm(A,axis=1,keepdims=True); B=np.cross(T,A); R=np.full(len(c),r) if np.isscalar(r) else np.interp(np.linspace(0,1,len(c)),np.linspace(0,1,len(r)),r)
    P=np.concatenate([[c[i]+(A[i]*math.cos(a)+B[i]*math.sin(a))*R[i] for a in np.linspace(0,2*math.pi,n,endpoint=False)] for i in range(len(c))]); F=[(i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k) for i in range(len(c)-1) for k in range(n)]+[tuple(range(n))[::-1],tuple((len(c)-1)*n+k for k in range(n))]; return turned(mesh(name,P,F))
def around(name,rings,n=40,closed=True,center=None):        # a sleeve of rings round the neck: rings = list of (fn(angle)->(radius x, y, radius z, middle z))
    A=np.linspace(0,2*math.pi,n,endpoint=False); P=[]; 
    for r in rings:
        for a in A: rx,y,rz,z=r(a); P.append([math.sin(a)*rx,y,z+math.cos(a)*rz])
    F=[(i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k) for i in range(len(rings)-1) for k in range(n)]; return turned(mesh(name,P,F))
def bumpy(o,f,much,seed=0,stretch=(1,1,1)):
    P=points(o); N=normals(P,faces(o)); setpoints(o,P+N*((noise(P*stretch,f,seed)-.5)*much)[:,None]); return o
# ---- pieces everybody can use
def trousers(s,loose=1.,longer=1.14,low=.13,wider=.05,frames=34,bunch=True,name='trousers'):
    low=max(low,.235) if bunch else low
    who=lambda P,w:(w[:,7:13].sum(1)+w[:,0]>.5)&(P[:,1]<1.045)&(P[:,1]>low)&(np.abs(P[:,0])<.19+.3*(P[:,1]<.7))
    lt=lambda p:.011+(.014*np.clip((.95-p[1])/.25,0,1)+.014*np.clip((.45-p[1])/.3,0,1)*(1-S(low+.09-p[1],0,.06) if bunch else 1))*loose
    o=s.cloth(name,who,lt,wider=wider,longer=longer,frames=frames,pin=lambda q:np.maximum(S(q[:,1],.985,1.015),S(-q[:,1],-q[:,1].min()-.03,-q[:,1].min()-.008) if bunch else 0)); finer(o,1); return s.layer(o)
def top(s,name,loose=1.,hem=.90,wrist=.895,neck=1.50,longer=1.13,wider=.055,open_=None,frames=34,rib=True,base=.018,skirt=None,cutout=None,slim=0,**k):
    who=lambda P,w:((w[:,[0,1,3,4,5,6]].sum(1)+w[:,2]*(P[:,1]<1.56)>.6)&(P[:,1]>hem)&(P[:,1]<neck+.06-.45*np.clip(P[:,2],0,.12)))|((w[:,3]+w[:,4]+w[:,5]+w[:,6]>.5)&(P[:,1]>wrist))
    def lu(p): a=abs(p[0])>.19-.03*(p[1]<1.2); y=p[1]; return (base*.9+.006*S(1.2-y,0,.2)) if a and y<1.42 else base+.012*loose*S(1.25-y,0,.25)+.006*S(y,1.40,1.46)*loose
    co=(lambda c:(cutout and cutout(c)) or (open_ and c[2]>0 and abs(c[0])<open_*(1+.5*S(1.3-c[1],0,.4)))) if (cutout or open_) else None
    def pin(q):
        arm=np.abs(q[:,0])>.19; v=S(q[:,1],neck-.01,neck+.015)*(np.abs(q[:,0])<.13)
        if rib: v=np.maximum(v,np.where(arm,S(-q[:,1],-q[arm][:,1].min()-.03,-q[arm][:,1].min()-.010),S(-q[:,1],-q[~arm][:,1].min()-.05,-q[~arm][:,1].min()-.025) if not skirt else 0)*.9)
        return v
    o=s.cloth(name,who,lu,pivot=1.46,smooth=16,wider=wider,longer=longer,frames=frames,pin=pin,cutout=co,skirt=skirt,**k); settle(o,s.tree(),base+.012,smooth=3); finer(o,1); return s.layer(o)
def settle(o,t,most,smooth=3):       # stiff cloth stands up on the shoulders: it is pressed down to where a worn jacket lies
    P=points(o); F=faces(o); k=S(P[:,1],1.34,1.41)
    for i in np.nonzero(k>0)[0]:
        c,n,_,d=t.find_nearest(Vector(P[i]),.12)
        if c is None: continue
        d=(Vector(P[i])-c).dot(n)
        if d>most: P[i]-=np.array(n)*(d-most)*.85*k[i]
    setpoints(o,calm(P,F,smooth,hold=1-k))
def coatskirt(s,low=.52,y=1.04,flare=.075,open_=.34,split=True,name='skirt',frames=50,out=.012,**k):    # the long lower half of a coat: cloth of its own, hung from the waist
    t=s.tree(); rows=24; n=60; A=np.linspace(open_*.55,2*math.pi-open_*.55,n); P=[]; top=[]
    for a in A: d=np.array([math.sin(a),0,math.cos(a)]); h=t.ray_cast(Vector(d*.6+[0,y,.0]),Vector(-d),.6)[0]; top.append(np.hypot(h[0],h[2]) if h else .17)
    top=ndimage.gaussian_filter1d(np.array(top),2)+out; big=max(top.max()*.96,.185)
    for j in range(rows):
        v=j/(rows-1); yy=y+(low-y)*v; rr=top+(np.maximum(top,big)-top)*S(v,0,.3)+flare*v+.012*np.sin(A*9+.6)*S(v,.1,.6)
        for a,r in zip(A,rr): P.append([math.sin(a)*r,yy,math.cos(a)*r*(.94 if math.cos(a)>0 else 1)])
    o=turned(mesh(name,P,[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(rows-1) for i in range(n-1)]))
    if normals(points(o),faces(o))[n//2][2]>0: o.data.flip_normals()
    q=points(o); rest=q.copy(); rest[:,1]=(rest[:,1]-y)*1.03+y; hang(o,s.under,frames=frames,wider=.02,rest=rest,pin=S(q[:,1],y-.05,y-.02),bendy=k.pop('bendy',1.6),mass=.6,damp=9,**k); finer(o,1); return s.layer(o)
def boots(s,high=.27,name='boots',fat=.011):
    who=lambda P,w:P[:,1]<high; P,F,w=s.b.cut(who,lambda p:fat+.005*S(p[1],high-.07,high),smooth=3,after=0); o=mesh(name,P,F)
    bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary],sides=0); bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4]); bm.to_mesh(o.data); bm.free()
    m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=.0065; bakein(o); P=points(o); F=faces(o); hi=P[:,1].max(); P=calm(relax(P,F,10,.5),F,6); setpoints(o,P); drop(o,lambda c:c[1]>hi-.012); P=points(o); side=np.sign(P[:,0])
    for sd in(1,-1):
        m=side==sd; q=P[m]; foot=q[:,1]<.09; c=q[foot].mean(0); f=q.copy(); toe=S(f[:,2],c[2]+.02,c[2]+.10); f[:,0]=c[0]+(f[:,0]-c[0])*(1.05+.04*toe*(f[:,1]<.09)); f[:,1]+=.012*toe*(f[:,1]>.03)*(f[:,1]<.1)
        d=(f-c)*[1,0,1]; d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-9; sole=S(.030-f[:,1],0,.005); f+=d*(sole*.0060)[:,None]; f[:,1]=np.where(f[:,1]<.012,-.012,f[:,1]); f[:,1]=np.where((f[:,1]<0)&(np.abs(f[:,2]-c[2]+.018)<.018),.002,f[:,1]); P[m]=f
    setpoints(o,P); t=tree(o); lace=[]; high=min(P[side==1][:,1].max(),P[side==-1][:,1].max())+.004
    for sd in(1,-1):
        m=side==sd; top_=P[m]; 
        for i,y in enumerate(np.linspace(.105,high-.03,7)):
            q=top_[np.abs(top_[:,1]-y)<.012]; zf=q[:,2].max(); cx=q[q[:,2]>zf-.02][:,0].mean(); a=(-1)**i
            lace.append(strap('l',[(cx-.026,y-.006*a,zf-.012),(cx,y,zf+.01),(cx+.026,y+.006*a,zf-.012)],.006,t,thick=.004,off=.001,step=.01))
    cuff=[]
    for sd in(1,-1):
        q=P[(side==sd)&(P[:,1]>high-.035)]; c=q.mean(0); A=np.linspace(0,2*math.pi,14,endpoint=False); cuff.append(strap('c',[(c[0]+.07*math.sin(a),high-.012,c[2]+.07*math.cos(a)) for a in A],.022,t,thick=.006,closed=True,step=.02,round_=True))
    lip(o); return s.layer(o),glue('laces',*lace),glue('cuffs',*cuff)
def gloves(s,y=.925,fat=.0035,name='gloves'):
    who=lambda P,w:(w[:,4]+w[:,6]>.5)&(P[:,1]<y); P,F,w=s.b.cut(who,lambda p:fat+.004*S(p[1],y-.04,y),smooth=1,after=1); o=mesh(name,P,F); lip(o); return o
def belt(s,y=.995,wide=.040,name='belt',t=None):
    t=t or s.tree(); A=np.linspace(0,2*math.pi,24,endpoint=False); o=strap(name,[(.19*math.sin(a),y-.012*math.cos(a),.01+.15*math.cos(a)) for a in A],wide,t,thick=.005,closed=True,step=.016); z=snap(t,(0,y-.012,.2),.006)[0]; b=glue('buckle',box((.052,.044,.008),z,bevel=.004),box((.03,.024,.010),z+[0,0,.003],bevel=.003)); return o,b
def cowl(s,name='cowl',y=1.50,r=(.088,.095),fat=.03,rolls=3,low=.0,seed=1):      # a scarf or a hood that lies down
    objs=[]; rnd=np.random.default_rng(seed)
    for k in range(rolls):
        t=(k+.5)/rolls; tilt=rnd.uniform(-.012,.012); rr=1.18-.16*t+rnd.uniform(-.02,.02); A=np.linspace(0,2*math.pi,40,endpoint=False); pts=np.array([[math.sin(a)*r[0]*rr,y+low+.052*t*1.1-.030*math.cos(a)*(1-.3*t)+tilt*math.sin(a+k*2),-.004+math.cos(a)*r[1]*rr] for a in A]); n=10; f=fat*(1-.12*k)
        P=[];F=[]
        for i,p in enumerate(pts):
            a=A[i]; out=np.array([math.sin(a),0,math.cos(a)]); g=f*(.55+.10*math.sin(a*3+k*2)+.06*math.sin(a*7+k))
            for j in range(n): h=2*math.pi*j/n; P.append(p+out*math.cos(h)*g*.75+np.array([0,1,0])*math.sin(h)*g)
        m=len(pts); F=[(i*n+j,i*n+(j+1)%n,((i+1)%m)*n+(j+1)%n,((i+1)%m)*n+j) for i in range(m) for j in range(n)]; objs.append(turned(mesh('r',P,F)))
    o=glue(name,*objs); bumpy(o,26,.012,seed,(1,.5,1)); return o
def hoodup(s,name='hood',big=1.,peak=.0,seed=2,frames=18):       # a hood over the head: rings from the collar to the crown, open in front
    T=np.array([[1.485,.118,.110,.000,.18],[1.52,.116,.112,.008,.34],[1.56,.113,.118,.020,.62],[1.61,.116,.128,.032,.86],[1.66,.120,.136,.040,.94],[1.71,.118,.138,.046,.82],[1.755,.110,.132,.050,.58],[1.79,.094,.116,.050,.40],[1.817,.066,.086,.044,.30],[1.832,.028,.042,.034,.3]])
    Y=np.linspace(T[0,0],T[-1,0],20); g=lambda k:np.interp(Y,T[:,0],T[:,k]); n=34; P=[]
    for y,rx,rz,c,a in zip(Y,g(1),g(2),g(3),g(4)):
        for t in np.linspace(a,2*math.pi-a,n): front=max(0,math.cos(t)); P.append([math.sin(t)*rx*big,y+peak*front*S(y,1.68,1.8),c+math.cos(t)*rz*big+.012*front])
    F=[(i*n+k,i*n+k+1,(i+1)*n+k+1,(i+1)*n+k) for i in range(len(Y)-1) for k in range(n-1)]; m=len(Y)-1; P.append([0,1.838,.028]); F+=[(m*n+k,m*n+k+1,len(P)-1) for k in range(n-1)]; o=turned(mesh(name,P,F)); bumpy(o,13,.016,seed,(1,.6,1)); finer(o,1); q=points(o); rim=np.zeros(len(q)); 
    for a,b in rim_of(faces(o)): rim[a]=rim[b]=1
    c=q.copy(); c[:,1]=(c[:,1]-1.7)*1.10+1.7
    if frames: hang(o,s.under+[s.body],frames=frames,wider=.03,rest=c,pin=np.maximum(rim*.8,S(-q[:,1],-1.53,-1.50)),bendy=.6)
    finer(o,1); return lip(o,.012)
def headwrap(s,name,who,loose,smooth=20,wider=.05,longer=1.08,frames=0,after=6,on=None,pin=None,**k):
    P,F,w=s.b.cut(who,loose,smooth,after); o=mesh(name,P,F); finer(o,1)
    if frames: q=points(o); c=q.copy(); c[:,1]=(c[:,1]-1.5)*longer+1.5; hang(o,on or s.under,frames=frames,wider=wider,rest=c,pin=pin(q) if pin else None,**k); finer(o,0) if 0 else None
    push_out(o,tree(s.body),.0075); return o

# ---- heads
def loadpic(f,tone,level=True):
    from PIL import Image; im=np.asarray(Image.open(A+'textures/'+f).convert('RGBA')).astype(np.float32)/255; L=np.where(im[...,:3]<=.04045,im[...,:3]/12.92,((im[...,:3]+.055)/1.055)**2.4)
    if level: m=L[::7,::7].reshape(-1,3); m=np.median(m[m.sum(1)>.05],0); L=L/m*np.array(tone)
    o=bpy.data.images.new(f,im.shape[1],im.shape[0],float_buffer=True); o.colorspace_settings.name='Non-Color'; o.pixels.foreach_set(np.dstack([L,np.ones(L.shape[:2])])[::-1].astype(np.float32).ravel()); o.pack() if 0 else None; return o
def skinpart(s,name,test,image=None,finer_=0,P=None):      # a piece of the body itself, with its picture
    b=s.b; P=b.P if P is None else P; ids=[i for i,f in enumerate(b.F) if all(test[j] for j in f)]; F=[b.F[i] for i in ids]; U=[b.U[i] for i in ids]; use=sorted({v for f in F for v in f}); new={v:i for i,v in enumerate(use)}; o=mesh(name,P[use],[tuple(new[v] for v in f) for f in F]); u=o.data.uv_layers.new(name='u'); u.data.foreach_set('uv',np.array([b.uv[t] for f in U for t in f],np.float32).ravel())
    if finer_: finer(o,finer_)
    return o
def head(s,skin,tone,low=1.47,brow=(.06,.045,.03),beard=0,scar=False,stubble=.0,part=0,tris=1000,grime=.5,old=0):
    b=s.b; o=skinpart(s,'head',(b.W13[:,2]>.05)&(b.P[:,1]>low)&(np.abs(b.P[:,0])<.13),finer_=1); im=loadpic(skin,(1,1,1)); eye=np.array([(b.joint('eye.L')+b.joint('eye.R')*[-1,1,1])/2])[0]; ch=b.P[b.W13[:,2]>.5][:,1].min(); mouth=b.joint('oris05') if 0 else None; s.eye=eye
    def face(q):
        x,y,z=np.abs(q['x']),q['y'],q['z']; f=S(z,.04,.08); ex,ey=eye[0],eye[1]
        k=band_(y-(ey+.021+.006*S(x,.01,.04)-.010*S(x,.045,.065)),-.0045,.0045,.003)*band_(x,.012,.060,.006)*f; st=noise(q['pos']*[1,.5,1],260,7,1); over_(q,np.clip(k*(.55+.9*st),0,.92),brow)
        sock=np.clip(1-np.hypot((x-ex)/.024,(y-ey+.002)/.016),0,1)*f; tint_(q,sock*.65,(.62,.50,.48))
        my=ey-.073; lips=np.clip(1-np.hypot(x/.027,(y-my)/.0075),0,1)*f; tint_(q,np.clip(lips*1.6,0,1),(.80,.56,.54)); tint_(q,np.clip(1-np.abs(y-my)/.0016,0,1)*(x<.024)*f*.7,(.35,.25,.24))
        ck=np.clip(1-np.hypot((x-.045)/.030,(y-(ey-.045))/.028),0,1)*f; tint_(q,ck*.28,(.84,.74,.72)); tint_(q,np.clip(1-np.hypot(x/.018,(y-(ey-.045))/.014),0,1)*f*.35,(1.1,.78,.72))
        jaw=S(-(y-(ey-.052)),0,.02)*S(-x+.085,0,.02)*S(z,.0,.05)*(1-np.clip(lips*3,0,1))*(1-.0*x); stip=noise(q['pos'],420,9,1)
        if stubble or beard: over_(q,np.clip(jaw*(stubble*.55+beard)*(.45+.9*stip),0,.9),np.array(brow)*1.15)
        if old: w_=np.abs(noise(q['pos']*[1,3.2,1],42,11,2)-.5); tint_(q,np.clip(.06-w_,0,.06)/.06*.35*old,(.70,.60,.58))
        g=S(noise(q['pos'],30,13,3),.52,.70)*grime; tint_(q,g,(.52,.44,.38))
    s.add(o,'skin',tone,tris=tris,far=170,sharp=2.1,dirt=.35,draw=face,part=part,w=None); s.pieces[-1]['image']=im
    m,a,q,r,rw=fit('eyes_low-poly',b.p); ww=np.clip((W[r]*rw[:,:,None]).sum(1),0,None); ww/=ww.sum(1,keepdims=True); F,U=polys(a['faceSizes'],a['faceVerts'],a['faceUVs']); E=mesh('eyes',bend(q,ww,b.M),[tuple(f) for f in F]); e=s.b.joint('eye.L')
    def eyes(q):
        x=np.abs(q['x']); d=np.hypot(x-e[0],q['y']-e[1]); q['c'][:]=np.array([.40,.37,.33]); over_(q,S(-d,-.0068,-.0058),s.iris); over_(q,S(-d,-.0032,-.0026),(.01,.01,.01)); q['r'][:]=.25; tint_(q,S(q['y'],e[1]+.003,e[1]+.007),(.45,.42,.40))
    s.add(E,'skin',(1,1,1),tris=90,far=0,bone=2,sharp=2.2,dirt=0,draw=eyes); return o
def band_(x,a,b,soft=.002): return np.clip((x-a)/soft,0,1)*np.clip((b-x)/soft,0,1)
def tint_(q,k,f): q['c'][:]=q['c']*(1-np.asarray(k)[:,None]*(1-np.array(f)))
def over_(q,k,color): k=np.asarray(k)[:,None]; q['c'][:]=q['c']*(1-k)+np.array(color)*k
def scalp(s,name='hair',line=1.0,thick=.014,cut_=None,lumps=.020,stretch=(1,.35,1),seed=4,sides=True):    # hair that grows from the head: a thick cap, combed into clumps
    b=s.b; ex,ey=s.eye[0],s.eye[1]
    def who(P,w):
        x,y,z=np.abs(P[:,0]),P[:,1],P[:,2]; front=(z>.085)&(y<ey+.062*line+.25*x*0); ear=(z>.012)&(y<ey+.030); back=(y<ey-.075); return (w[:,2]>.5)&~front&~ear&~back&(x<.0905+.02*(y>ey+.02))
    P,F,w=b.cut(who,lambda p:thick,smooth=5,after=3); o=mesh(name,P,F); finer(o,2); bumpy(o,70,lumps,seed,stretch); bumpy(o,22,lumps*.9,seed+1,(1,.6,1)); return lip(o,thick*.9)
def hands(s,tone,skin=None,y=.93):
    b=s.b; o=skinpart(s,'hands',((b.W13[:,4]+b.W13[:,6])>.5)&(b.P[:,1]<y)); 
    def nails(q): tint_(q,S(noise(q['pos'],40,3,2),.5,.68)*.6,(.5,.42,.36))
    s.add(o,'skin',tone,tris=620,far=90,sharp=1.0,dirt=1.,draw=nails); return o
# ---- over the clothes
def collar(s,name='collar',y=1.495,high=.050,out=.016,gap=.42,t=None,fold=.9,lean=.012):
    t=t or s.tree(); n=34; A_=np.linspace(gap,2*math.pi-gap,n); rows=[]
    base=[np.array([math.sin(a)*.098,y-.034*math.cos(a)*(math.cos(a)>0)-.010+.016*(math.cos(a)<0),-.004+math.cos(a)*(.088 if math.cos(a)>0 else .074)]) for a in A_]; base=[snap(t,p,.002,.12)[0] for p in base]
    o_=[np.array([math.sin(a),0,math.cos(a)]) for a in A_]; up=[b+np.array([0,high,0])+d*(-lean) for b,d in zip(base,o_)]; top=[u+d*.006+np.array([0,.004,0]) for u,d in zip(up,o_)]; dn=[b*(1-fold)+0*b+u*0 for b,u in zip(base,up)]
    dn=[u+d*(out+.010)-np.array([0,high*fold,0]) for u,d in zip(up,o_)]; P=[*base,*up,*top,*dn]; F=[(r*n+k,r*n+k+1,(r+1)*n+k+1,(r+1)*n+k) for r in range(3) for k in range(n-1)]; o=turned(mesh(name,P,F)); finer(o,1); bumpy(o,20,.006,3); return lip(o,.004)
def tie(name,a,b,wide,t,sag=0,n=14,**k):        # a strap between two spots over the body
    a,b=V3(a),V3(b); return strap(name,[a+(b-a)*i/(n-1) for i in range(n)],wide,t,**k)
def side_of(t,sd,leg):       # only the cloth of this leg, or of this arm
    P,F=t; C=P[np.array([f[0] for f in F])]; ok=(C[:,0]*sd>.004)&(C[:,1]<.95) if leg else (C[:,0]*sd>.20); return BVHTree.FromPolygons([tuple(p) for p in P],[f for f,k in zip(F,ok) if k])
def wraps(s,limb,y0,y1,turns,wide,t,name='wraps',thick=.004,r=.10,seed=1):        # t: points and faces of what it lies on. cloth wound round an arm or a leg
    c=np.array(JOINTS[limb][:3]); d=np.array(JOINTS[limb+1][:3]) if limb in(3,5,7,8,10,11) else c+[0,-.262,.012]; rnd=np.random.default_rng(seed); pts=[]; t=side_of(t,np.sign(c[0]),abs(c[0])<.15)
    for i in range(int(turns*16)+1): a=i/16*2*math.pi; y=y0+(y1-y0)*i/(turns*16); k=(y-c[1])/(d[1]-c[1]); q=c+(d-c)*k; pts.append(q+[math.sin(a)*r,rnd.uniform(-.004,.004),math.cos(a)*r])
    return strap(name,pts,wide,t,thick=thick,off=.001,step=.016,smooth=1)
def preview(s,out,hide=(),**k):
    for p in s.pieces:
        c=np.array(p['color'],float); paint(p['o'],tuple(np.clip(c,0,1)))
    vis=[p['o'] for p in s.pieces if p['part'] not in hide]; k.setdefault('samples',10)
    look(vis,out+'1.png',**k); look(vis,out+'2.png',eye=(-2.0,1.7,-2.9),**k); look(vis,out+'3.png',eye=(.62,1.78,1.35),at=(0,1.48,0),wide=34,**k)
def keep(s):              # saves the fine shapes, so finishing can be tried again without hanging the clothes again
    import pickle; bpy.ops.wm.save_as_mainfile(filepath=f'/tmp/forge_{s.name}.blend')
