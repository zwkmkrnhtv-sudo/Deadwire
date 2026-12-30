# bake.py : one figure from many pieces, with all its pictures packed into one sheet.
import base64; from pose import *; from PIL import Image; from scipy import ndimage
TEX=A+'textures/'
def pic(f,mode='RGBA'): return np.asarray(Image.open(TEX+f).convert(mode)).astype(np.float32)/255
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,0,None)**(1/2.4)-.055)
class Piece:
    # P posed corners, w bone shares, F faces, U their picture spots, uv, pictures, how sharp, look per face
    def __init__(s,P,w,F,U,uv,color,normal=None,sharp=1,part=0,dye=0,tint=(1,1,1),rough=.9,two=False,relief=1): s.__dict__.update(locals()); del s.__dict__['s']
def islands(F,U):
    root={}
    def find(a):
        while root.setdefault(a,a)!=a: root[a]=root[root[a]]; a=root[a]
        return a
    for u in U:
        for b in u[1:]: root[find(u[0])]=find(b)
    out={}
    for i,u in enumerate(U): out.setdefault(find(u[0]),[]).append(i)
    return list(out.values())
def pack(rects,W):              # shelves with a skyline
    order=sorted(range(len(rects)),key=lambda i:-rects[i][1]); sky=np.zeros(W,int); at={}
    for i in order:
        w,h=rects[i]; best=None
        for x in range(0,W-w+1,4):
            y=sky[x:x+w].max()
            if best is None or y<best[0]: best=(y,x)
        y,x=best; sky[x:x+w]=y+h; at[i]=(x,y)
    return at,sky.max()
def bake(pieces,size,pad=5):
    todo=[]
    for q in pieces:
        for isl in islands(q.F,q.U):
            ids=np.unique(np.concatenate([q.U[i] for i in isl])); t=q.uv[ids]; todo.append((q,isl,t.min(0),t.max(0)))
    k=1.0
    while True:
        rects=[]
        for q,isl,a,b in todo:
            H,Wd=q.color.shape[:2]; rects.append((int(np.ceil((b[0]-a[0])*Wd*q.sharp*k))+pad*2,int(np.ceil((b[1]-a[1])*H*q.sharp*k))+pad*2))
        if max(r[0] for r in rects)<=size:
            at,h=pack(rects,size)
            if h<=size: break
        k*=.97
    print('sheet scale',round(k,2),'filled',h)
    sheet=np.zeros((size,size,4),np.float32); bumps=np.zeros((size,size,3),np.float32); bumps[:]=(.5,.5,.9)
    V=dict(p=[],n=[],uv=[],w=[],c=[],d=[],t=[]); I=[]
    for n,(q,isl,a,b) in enumerate(todo):
        x,y=at[n]; w,h=rects[n]; H,Wd=q.color.shape[:2]
        sx=(b[0]-a[0])/max(1,w-pad*2); sy=(b[1]-a[1])/max(1,h-pad*2)
        X=(a[0]+(np.arange(w)+.5-pad)*sx)*Wd-.5; Y=(1-(b[1]-(np.arange(h)+.5-pad)*sy))*H-.5       # rows run down
        def sample(im):
            blur=max(0,(sx*Wd-1)*.42); src=im if blur<.2 else np.stack([ndimage.gaussian_filter(im[...,c],blur) for c in range(im.shape[2])],-1)
            gx,gy=np.meshgrid(X,Y); return np.stack([ndimage.map_coordinates(src[...,c],[gy,gx],order=1,mode='nearest') for c in range(im.shape[2])],-1)
        # which spots the triangles cover; the rest takes the nearest color, so no edge shows
        from PIL import ImageDraw
        m=Image.new('L',(w,h)); d=ImageDraw.Draw(m)
        for i in isl: d.polygon([(float((q.uv[u][0]-a[0])/sx+pad),float((b[1]-q.uv[u][1])/sy+pad)) for u in q.U[i]],fill=255,outline=255)
        m=np.asarray(m)>0; near=ndimage.distance_transform_edt(~m,return_distances=False,return_indices=True)
        c=sample(q.color); 
        if not q.two: c=c[near[0],near[1]]; c[...,3]=1
        bm=np.zeros((h,w,3),np.float32); bm[:]=(.5,.5,0)
        if q.normal is not None: nn=sample(q.normal); bm[...,:2]=nn[...,:2][near[0],near[1]]
        bm[...,2]=q.rough
        # folds: a touch of shade baked in, so they show without the normal picture too
        g=(ndimage.gaussian_filter(bm[...,1],1.2)-.5)*q.relief; c[...,:3]*=np.clip(1+g[...,None]*.9,.55,1.4)
        sheet[y:y+h,x:x+w]=c; bumps[y:y+h,x:x+w]=bm
        for i in isl: q.__dict__.setdefault('spot',{})[i]=(a,b,sx,sy,x,y)
    for q in pieces:
        # smooth normals across the whole piece
        N=np.zeros_like(q.P)
        for f in q.F:
            for j in range(1,len(f)-1):
                v=np.cross(q.P[f[j]]-q.P[f[0]],q.P[f[j+1]]-q.P[f[0]]); N[f[0]]+=v;N[f[j]]+=v;N[f[j+1]]+=v
        N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12; seen={}
        for i,(f,u) in enumerate(zip(q.F,q.U)):
            a,b,sx,sy,x,y=q.spot[i]; ids=[]
            for v,t in zip(f,u):
                key=(v,t,x,y)
                if key not in seen:
                    seen[key]=len(V['p']); V['p'].append(q.P[v]); V['n'].append(N[v]); V['uv'].append([((q.uv[t][0]-a[0])/sx+pad+x)/size,((b[1]-q.uv[t][1])/sy+pad+y)/size]); V['w'].append(q.w[v])
                    V['c'].append(q.tint if np.ndim(q.tint)==1 else q.tint[v]); V['d'].append(q.dye); V['t'].append(q.part)
                ids.append(seen[key])
            for j in range(1,len(ids)-1): I+=[ids[0],ids[j],ids[j+1]]
    return {k:np.array(v) for k,v in V.items()},np.array(I),sheet,bumps
def level(im,to=.5,mask=None,keep=0.):      # brings a picture to an even brightness, so a dye decides its color
    L=lin(im[...,:3]); m=(im[...,3]>.5) if mask is None else mask; mean=L[m].mean(0); g=L.mean(-1,keepdims=True)
    out=(L/mean*to)*(1-keep)+(g/L[m].mean()*to)*keep if keep else L/mean*to
    return np.concatenate([srgb(np.clip(out,0,1)),im[...,3:]],-1).astype(np.float32)
def two_bones(w):
    w=np.asarray(w)
    s=w; o=np.argsort(-s,1)[:,:2]; a=np.take_along_axis(s,o,1); share=a[:,1]/a.sum(1); return o[:,0],np.where(share<.02,o[:,0],o[:,1]),np.where(share<.02,0,share)
def shape_(V,I):
    b0,b1,sh=two_bones(V["w"]); out=bytearray()
    out+=np.round(V["p"]*8000).astype("<i2").tobytes(); out+=np.round(V["n"]*127).astype("i1").tobytes(); out+=b"\0"*(len(out)%2)
    out+=np.round(V["uv"]*65535).astype("<u2").tobytes(); out+=np.stack([b0,b1,np.round(sh*255),V["t"],V["d"]],1).astype("u1").tobytes(); out+=np.clip(np.round(V["c"]*50),0,255).astype("u1").tobytes(); out+=b"\0"*(len(out)%2); out+=I.astype("<u2").tobytes()
    return dict(corners=len(V["p"]),sides=len(I),shape=base64.b64encode(bytes(out)).decode())
def write(name,V,I,sheet,bumps,q=82,qb=70):
    b0,b1,sh=two_bones(V['w']); n=len(V['p']); import io
    out=bytearray()
    out+=np.round(V['p']*8000).astype('<i2').tobytes(); out+=np.round(V['n']*127).astype('i1').tobytes(); out+=b'\0'*(len(out)%2)
    out+=np.round(V['uv']*65535).astype('<u2').tobytes(); out+=np.stack([b0,b1,np.round(sh*255),V['t'],V['d']],1).astype('u1').tobytes(); out+=np.clip(np.round(V['c']*50),0,255).astype('u1').tobytes(); out+=b'\0'*(len(out)%2); out+=I.astype('<u2').tobytes()
    def img(a,mode,qq):
        f=io.BytesIO(); Image.fromarray((np.clip(a,0,1)*255).round().astype('u1'),mode).save(f,'WEBP',quality=qq,method=6,alpha_quality=80); return f.getvalue()
    A1,B1=img(sheet,'RGBA',q),img(bumps,'RGB',qb); e=lambda b:base64.b64encode(b).decode()
    print(name,n,'corners',len(I)//3,'triangles',len(out)//1024,'KB shape',len(A1)//1024,'KB color',len(B1)//1024,'KB bumps')
    return dict(corners=n,sides=len(I),shape=e(bytes(out)),color=e(A1),bumps=e(B1))
