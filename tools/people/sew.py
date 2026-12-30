# sew.py : clothes and gear made here, with their own small drawn pictures (cloth, seams, stitches).
from bake import *
rnd=np.random.default_rng(4)
def noise(n,cells,oct=4):
    out=np.zeros((n,n))
    for o in range(oct):
        c=cells*2**o; g=rnd.random((c,c)); g=np.pad(g,((0,1),(0,1)),mode='wrap'); x=np.arange(n)/n*c; out+=ndimage.map_coordinates(g,np.meshgrid(x,x,indexing='ij'),order=1)*.5**o
    return (out-out.min())/(out.max()-out.min())
def cloth(n=256,weave=1,worn=.25,seams=(),stitch=True,folds=.5,base=.62):
    y,x=np.mgrid[0:n,0:n]; w=(np.sin(x*2.6)*np.sin(y*2.6))*.035*weave; a=noise(n,3); b=noise(n,16,3); h=a*folds*2.2+b*.25
    c=base*(1+w+(b-.5)*.22)*(1-worn*.8*np.clip(a*1.6-.75,0,1))
    for (x0,y0,x1,y1) in seams:       # a seam is a groove with a row of stitches beside it
        dx,dy=(x1-x0)*n,(y1-y0)*n; l=np.hypot(dx,dy); px,py=x-x0*n,y-y0*n; along=np.clip((px*dx+py*dy)/l,0,l); off=np.abs(px*dy-py*dx)/l; on=((px*dx+py*dy)/l>0)&((px*dx+py*dy)/l<l)
        c=np.where(on,c*(1-.5*np.exp(-(off/1.6)**2)),c); h=np.where(on,h-.6*np.exp(-(off/2.2)**2),h)
        if stitch: c=np.where(on&(np.abs(off-5)<.9)&((along%7)<4),c*1.35,c)
    return shade(c,h)
def shade(c,h,k=1.6):
    gy,gx=np.gradient(ndimage.gaussian_filter(h,1)); n=np.clip(.5-np.stack([gx,-gy],-1)*k*3,0,1); im=np.dstack([srgb(np.clip(c,0,1))]*3+[np.ones_like(c)]).astype(np.float32)
    return im,np.dstack([n,np.ones_like(c)]).astype(np.float32)
def plain(c=.5,n=64,rust=0):
    a=noise(n,3); b=noise(n,8,3); return shade(c*(1+(b-.5)*.3)*(1-.25*np.clip(a*2-1.1,0,1)),b*.4)
class Sew:
    def __init__(s): s.P=[];s.F=[];s.uv=[];s.b=[]
    def grid(s,pts,bone,wrap=False,flip=False):      # pts[row][column] ; bone: number or a function of the spot
        pts=np.asarray(pts,float); r,c=pts.shape[:2]; o=len(s.P)
        for i in range(r):
            for j in range(c): s.P.append(pts[i,j]); s.uv.append([j/(c-1),1-i/(r-1)]); s.b.append(bone(pts[i,j]) if callable(bone) else bone)
        for i in range(r-1):
            for j in range(c-1):
                f=[o+i*c+j,o+(i+1)*c+j,o+(i+1)*c+j+1,o+i*c+j+1]; s.F.append(f[::-1] if flip else f)
        return s
    def lump(s,at,half,bone,square=.35,turn_=np.eye(3),n=9,m=16,sag=0.):       # a rounded box: a stuffed pouch or pack
        e=square; g=lambda v:np.sign(v)*np.abs(v)**e; pts=[]
        for i in range(n):
            a=np.pi*(i/(n-1)-.5); row=[]
            for j in range(m+1):
                b=2*np.pi*j/m; q=np.array([g(np.cos(a))*g(np.sin(b)),-g(np.sin(a)),g(np.cos(a))*g(np.cos(b))]); q*=1+sag*(np.sin(q[0]*5+at[0]*30)+np.cos(q[1]*6+at[1]*20))*.5
                row.append(np.array(at)+turn_@(q*half))
            pts.append(row)
        return s.grid(pts,bone)
    def strap(s,path,wide,bone,thick=.006,side=None):       # a flat band along a path; side: which way its width runs
        path=np.asarray(path,float); t=np.gradient(path,axis=0); t/=np.linalg.norm(t,axis=1,keepdims=True); side=np.asarray(side,float); side=np.broadcast_to(side,path.shape); side=side-t*(side*t).sum(1,keepdims=True); side/=np.linalg.norm(side,axis=1,keepdims=True); up=np.cross(t,side)
        away=np.stack([path[:,0],np.clip(path[:,1]-1.38,0,1)*6*(path[:,1]<1.52),path[:,2]],1); s_=1 if (up*away).sum()>0 else -1; up=up*s_
        return s.grid(np.stack([path+side*wide/2,path+side*wide/2*.9+up*thick,path-side*wide/2*.9+up*thick,path-side*wide/2],1),bone,flip=s_>0)
    def piece(s,pic,**k):
        P=np.array(s.P); w=np.zeros((len(P),13))
        for i,b in enumerate(s.b):
            if isinstance(b,(tuple,list)): w[i,b[0]]=1-b[2]; w[i,b[1]]=b[2]
            else: w[i,b]=1
        # same spot, same normal: join the corners along seams
        key={}; F=[]
        for f in s.F: F.append([key.setdefault(tuple(np.round(P[v],5)),v) for v in f])
        U=[list(f) for f in s.F]; G=[(f,u) for f,u in zip(F,U) if len(set(f))>2]
        out=Piece(P,w,[],[],np.array(s.uv),pic[0],pic[1][...,:3],**k)
        for f,u in G:
            keep=[i for i in range(len(f)) if f[i]!=f[i-1]]; out.F.append([f[i] for i in keep]); out.U.append([u[i] for i in keep])
        return out
