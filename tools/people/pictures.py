# pictures.py : the ground and the surfaces (wood, rust, stone, brick...). All made here from noise and thousands
# of drawn blades, stones and leaves; no photo is used. Writes pictures.js.
import numpy as np, base64, io, json, sys
from PIL import Image, ImageDraw
from scipy import ndimage
from scipy.spatial import cKDTree
R=np.random.default_rng(12)
gf=lambda a,s:ndimage.gaussian_filter(a,s,mode='wrap')
def norm(a,lo=.5,hi=99.5): p,q=np.percentile(a,[lo,hi]); return np.clip((a-p)/(q-p),0,1)
def fbm(n,fx,fy=None,oct=6,rough=.55,ridge=False):       # smooth repeating noise made from a filtered spectrum per octave
    fy=fy or fx; out=np.zeros((n,n)); w=1
    for o in range(oct):
        cx,cy=fx*2**o,fy*2**o
        if max(cx,cy)>n/2: break
        g=R.standard_normal((min(n,int(cy)),min(n,int(cx)))); im=ndimage.zoom(np.pad(g,3,mode='wrap'),(n/g.shape[0],n/g.shape[1]),order=3,mode='nearest',grid_mode=True)
        py,px=int(round(3*n/g.shape[0])),int(round(3*n/g.shape[1])); im=im[py:py+n,px:px+n]
        out+=(np.abs(im) if ridge else im)*w; w*=rough
    return out
s01=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def warp(im,dx,dy):
    n=len(im); y,x=np.mgrid[0:n,0:n]; return ndimage.map_coordinates(im,[(y+dy)%n,(x+dx)%n],order=1,mode='grid-wrap')
def cells(n,count,jit=1,p=None):          # nearest and second nearest of scattered points, wrapping
    pts=R.random((count,2))*n if p is None else p; big=np.concatenate([pts+[a*n,b*n] for a in(-1,0,1) for b in(-1,0,1)]); ids=np.tile(np.arange(len(pts)),9)
    y,x=np.mgrid[0:n,0:n]; d,i=cKDTree(big).query(np.stack([y.ravel(),x.ravel()],1),k=2,workers=4); return d[:,0].reshape(n,n),d[:,1].reshape(n,n),ids[i[:,0]].reshape(n,n)
def surface(name,n=1024):
    fine=norm(fbm(n,170,oct=3)); mid=norm(fbm(n,24,oct=6)); broad=norm(fbm(n,3,oct=7)); patch=norm(fbm(n,4,oct=8,rough=.62)); grit=R.random((n,n))
    if name=='wood':
        bend=fbm(n,2,5,oct=4)*9; fib=norm(warp(fbm(n,5,240,oct=2,rough=.6),0,bend)); grain=norm(warp(fbm(n,3,70,oct=3),0,bend*1.6)); rings=norm(warp(fbm(n,2,14,oct=2),0,bend*3)); line=.5+.5*np.sin(rings*6.28*7)
        cr=norm(warp(fbm(n,3,46,oct=3),0,bend*2)); crack=s01(.09,.0,cr)*s01(.35,.7,norm(fbm(n,3,8,oct=3)))
        h=fib*.35+grain*.6+line*.22-crack*1.5; shade=.5+(fib-.5)*.30+(grain-.5)*.26+(line-.5)*.07-crack*.38+(broad-.5)*.14
        worn=np.clip(.45+(norm(warp(fbm(n,2,9,oct=5),0,bend))-.5)*1.5,0,1); return shade,h*7,worn
    if name in('metal','sheet'):
        y,x=np.mgrid[0:n,0:n]; ridge=(.5+.5*np.sin(x/n*2*np.pi*8)) if name=='sheet' else 0*fine
        streak=norm(fbm(n,46,3,oct=4)); r=patch*1.0+(streak*.55-.28 if name=='sheet' else 0)+(fine-.5)*.16+(mid-.5)*.28; rust=s01(.60,.74,r); bloom=s01(.5,.72,r)
        scr=norm(fbm(n,2,300,oct=1)); scr2=s01(.985,1,norm(warp(fbm(n,2,200,oct=1),0,fbm(n,2,oct=2)*20)))
        pit=norm(fbm(n,90,oct=4)); h=ridge*(26 if name=='sheet' else 0)+rust*(pit*2.2+.6)+(fine-.5)*.25+(broad-.5)*1.5
        shade=.52+(ridge-.5)*(.10 if name=='sheet' else 0)+(broad-.5)*.12+(scr-.5)*.05+scr2*.12-bloom*.05+rust*((pit-.5)*.5-.02)+(grit-.5)*.03; return shade,h,np.clip(rust*.9+bloom*.25,0,1)
    if name=='stone':
        a=norm(fbm(n,5,oct=8,rough=.6)); b=norm(fbm(n,6,oct=5,rough=.6,ridge=True)); cr=np.minimum(norm(fbm(n,3,oct=7,ridge=True,rough=.5)),1); crack=s01(.05,0,cr)
        lich=s01(.62,.7,norm(fbm(n,12,oct=6,rough=.65))); h=a*7+b*4+(fine-.5)*1.2-crack*5; shade=.5+(a-.5)*.24+(b-.5)*.14+(fine-.5)*.16+(grit-.5)*.10-crack*.24+lich*.13; return shade,h,np.clip(norm(fbm(n,4,oct=6))*1.6-.65,0,1)
    if name=='concrete':
        pits=norm(fbm(n,64,oct=3)); pit=s01(.12,.02,pits); cr=norm(fbm(n,2,oct=7,ridge=True,rough=.48)); crack=s01(.016,0,cr)*s01(.4,.7,broad); stain=norm(fbm(n,3,2,oct=6))
        h=(mid-.5)*1.4+(fine-.5)*.7-pit*2.4-crack*5; shade=.52+(stain-.5)*.2+(mid-.5)*.1+(fine-.5)*.09+(grit-.5)*.07-pit*.14-crack*.3; return shade,h,np.clip(patch*1.9-.85,0,1)
    if name=='brick':
        y,x=np.mgrid[0:n,0:n]/n; wob=(mid-.5)*.05; ry=y*8+wob; row=np.floor(ry); rx=(x*4+(row%2)*.5)+wob*1.3; col=np.floor(rx); u,v=rx-col,ry-row; T=R.random((9,5)); t=T[(row%8).astype(int),(col%4).astype(int)]
        gap=np.minimum(np.minimum(u,1-u)*2,np.minimum(v,1-v)*1)+(fine-.5)*.03+(mid-.5)*.05; face=s01(.045,.11,gap); chip=s01(.68,.76,norm(fbm(n,22,oct=4)))*face; h=face*7+(fine-.5)*1.4*face+(mid-.5)*2-chip*2.4+(grit-.5)*.5
        shade=np.where(face>.5,.36+t*.24,.6)+(fine-.5)*.15+(mid-.5)*.14+(broad-.5)*.12+(grit-.5)*.08+chip*.08-s01(.13,.05,gap)*face*.14; return shade,h,np.clip(1-face+s01(.55,.8,patch),0,1)
    if name=='cloth':
        y,x=np.mgrid[0:n,0:n]; w=np.sin(x*2*np.pi/n*170)*np.sin(y*2*np.pi/n*170); f=norm(fbm(n,3,oct=4,rough=.45,ridge=True)); return .5+w*.035+(broad-.5)*.16+(fine-.5)*.07+(f-.4)*.15,w*.5+f*13,np.clip(patch*1.6-.4,0,1)
    return .5+(broad-.5)*.13+(fine-.5)*.06+(grit-.5)*.03,(mid-.5)*1.6+(fine-.5)*.5,np.clip(patch*1.7-.5,0,1)

# ---------- Ground: things are laid down one by one, the lowest first ----------
class Field:
    def __init__(s,n,ss=1): s.n=n; s.c=np.zeros((n,n,3)); s.h=np.zeros((n,n))
    def stamp(s,x,y,h,mask,color):        # h, mask, color: small squares placed around x,y ; the higher one wins
        m=h.shape[0]; iy=(np.arange(m)+int(y)-m//2)%s.n; ix=(np.arange(m)+int(x)-m//2)%s.n; g=np.ix_(iy,ix); old=s.h[g]; on=mask&(h>old); s.h[g]=np.where(on,h,old); c=s.c[g]; c[on]=color[on] if color.ndim==3 else color; s.c[g]=c
def shaded(c,h,occ=((6,.35),(24,.3)),k=.10,rel=1.):      # darker in the gaps, a hint of light from above on the slopes
    o=np.ones_like(h)
    for r,w in occ: d=gf(h,r)-h; o*=1-np.clip(d/(np.abs(d).std()*2.6+1e-6),-.35,1)*w
    gy,gx=np.gradient(h); s=1+np.clip((gx*.6+gy)*-k*rel,-.22,.22); return c*o[...,None]*s[...,None]
def stones(f,count,lo,hi,colors,lift=1.,seed=None):
    for i in range(count):
        s=lo+(hi-lo)*R.random()**3; m=int(s*2.8)|1; y,x=(np.mgrid[0:m,0:m]-m//2)/s; a=R.random()*3.14; e=.62+.35*R.random(); u,v=x*np.cos(a)+y*np.sin(a),(-x*np.sin(a)+y*np.cos(a))/e
        r=np.abs(u)**2.5+np.abs(v)**2.5; lump=.12*np.sin(u*3+i)+.12*np.cos(v*4+i*2); d=1-r**(1/2.5)+lump*.5; mask=d>0; h=np.sqrt(np.clip(d,0,1))*s*lift*(.55+.2*R.random()); base=np.array(colors[R.integers(len(colors))],float)*(.8+.4*R.random()); tone=1+lump*.35+(R.random((m,m))-.5)*.16
        X,Y=R.random(2)*f.n; iy=int(Y)%f.n; ix=int(X)%f.n; f.stamp(X,Y,h+f.h[iy,ix]*.6,mask,base[None,None]*tone[...,None])
def ground(name,n=1024):
    broad=norm(fbm(n,3,oct=7)); fine=norm(fbm(n,150,oct=3)); mid=norm(fbm(n,20,oct=6)); grit=R.random((n,n))
    f=Field(n)
    if name=='dirt':
        a=np.array([104,88,69.])*(1+(broad-.5)[...,None]*.34+(mid-.5)[...,None]*.24+(fine-.5)[...,None]*.18+(grit-.5)[...,None]*.12); damp=s01(.4,1.,norm(fbm(n,4,oct=5)))[...,None]; f.c=a*(1-damp*np.array([.2,.22,.24])); f.h=mid*1.6+fine*.5+broad*1.2
        stones(f,5200,1.1,4.2,[(128,118,102),(110,98,82),(146,136,120),(92,82,70)],.8); stones(f,330,4,15,[(126,120,108),(112,104,92),(140,130,112)],.7); blades(f,520,10,26,1.3,[(120,108,70),(98,88,58),(140,126,86)],.5); return shaded(f.c,f.h,((3,.22),(14,.18))),f.h
    if name=='gravel':
        f.c[:]=(74,67,57); f.c*=1+(mid-.5)[...,None]*.4; f.h=mid*2; stones(f,13000,1.6,6.5,[(116,110,100),(100,94,85),(130,123,111),(90,82,72),(112,100,85)],1.); stones(f,2300,4,15,[(118,112,102),(102,96,88),(130,124,112),(94,87,78)],1.); return shaded(f.c,f.h,((3,.35),(12,.35))),f.h
    if name=='grass':
        f.c=np.array([58,52,36.])*(1+(mid-.5)[...,None]*.5); f.h=mid*3
        blades(f,15000,14,34,1.7,[(74,80,44),(84,88,50),(66,74,42),(104,98,62)],.35); blades(f,17000,16,44,1.9,[(94,102,56),(108,112,66),(84,96,52),(124,116,76),(146,132,92)],.8,top=9); return shaded(f.c,f.h,((3,.3),(10,.38),(40,.2))),f.h
    f.c=np.array([62,49,36.])*(1+(mid-.5)[...,None]*.5+(fine-.5)[...,None]*.25); f.h=mid*4; blades(f,900,16,60,1.8,[(84,68,50),(66,52,38),(104,88,66)],.5)
    for i in range(3400):
        s=9+11*R.random(); m=int(s*2.3)|1; y,x=(np.mgrid[0:m,0:m]-m//2)/s; a=R.random()*6.28; u,v=x*np.cos(a)+y*np.sin(a),-x*np.sin(a)+y*np.cos(a); wide=(.42+.16*R.random())*np.clip(1-u*u,0,1)**.75*(1+.16*np.sin(u*17+i)*(i%3==0)); mask=np.abs(v)<wide; curl=R.random()*1.2; rib=np.exp(-(v/.035)**2)+.35*np.exp(-((np.abs(v)*1.6-u*.9)%.24-.12)**2/.0006)
        h=(np.abs(v)*curl+.25*u*np.sin(i))*s*.45+2+7*i/3400; base=np.array([(118,94,64),(98,76,52),(136,114,80),(86,68,49),(108,100,66),(120,88,58),(76,60,45)][R.integers(7)],float)*(.72+.5*R.random()*(.6+.4*i/3400)); col=base[None,None]*(1+(R.random((m,m))-.5)*.12+u*.08-rib*.13)[...,None]; X,Y=R.random(2)*n; f.stamp(X,Y,h+0,mask,col)
    return shaded(f.c,f.h,((3,.35),(12,.35))),f.h
def blades(f,count,lo,hi,wide,colors,lift,top=5):        # thin bent strokes; later ones lie higher
    n=f.n; ss=2; k=min(count,1500)
    for start in range(0,count,k):
        W=n*ss; im=Image.new('RGB',(W,W)); hm=Image.new('L',(W,W)); d,e=ImageDraw.Draw(im),ImageDraw.Draw(hm)
        for i in range(k):
            x,y=R.random(2)*W; a=R.random()*6.28; l=(lo+(hi-lo)*R.random())*ss; bend=(R.random()-.5)*1.6; c=np.array(colors[R.integers(len(colors))],float)*(.72+.5*R.random()); pts=[]
            for j in range(6): t=j/5; pts.append((x+np.cos(a+bend*t)*l*t,y+np.sin(a+bend*t)*l*t))
            for ox in(0,-W,W):
                if ox and not(min(p[0] for p in pts)<30 or max(p[0] for p in pts)>W-30): continue
                for oy in(0,-W,W):
                    if oy and not(min(p[1] for p in pts)<30 or max(p[1] for p in pts)>W-30): continue
                    for j in range(5):
                        t=j/5; w=max(1,int(round(wide*ss*(1-t*.75)))); seg=[(pts[j][0]+ox,pts[j][1]+oy),(pts[j+1][0]+ox,pts[j+1][1]+oy)]; d.line(seg,fill=tuple(int(min(255,v*(.78+.4*t))) for v in c),width=w); e.line(seg,fill=int(90+150*t),width=w)
        im=np.asarray(im.resize((n,n),Image.BOX)).astype(float); hh=np.asarray(hm.resize((n,n),Image.BOX)).astype(float)/255; cov=np.clip(hh*3.2,0,1)[...,None]; level=top*(start/count)
        f.c=f.c*(1-cov)+np.where(cov>0,im/np.maximum(cov,.25),0).clip(0,255)*cov; f.h=np.where(cov[...,0]>.3,np.maximum(f.h,gf(f.h,8)*.6+level+hh*6*lift),f.h)

def pack(folder='/tmp/tex_',out='/home/claude/deadwire/pictures.js'):
    web=lambda im,q:(lambda f:(Image.fromarray(im).save(f,'WEBP',quality=q,method=6),base64.b64encode(f.getvalue()).decode())[1])(io.BytesIO())
    o={}; total=0
    for k in ('grass','dirt','gravel','litter'):
        z=np.load(folder+k+'.npz'); c=np.clip(z['arr_0'],0,255).astype('u1'); h=norm(gf(z['arr_1'],1.1),.2,99.8); o[k]=[web(c,58 if k=='grass' else 70),web((h*255).astype('u1')[::2,::2],50)]
    for k in ('plain','wood','metal','stone','concrete','cloth','sheet','brick'):
        z=np.load(folder+k+'.npz'); h=z['arr_1']; lo,hi=np.percentile(h,[.05,99.95]); col=np.concatenate([np.clip(z['arr_0'],0,1),np.clip((h-lo)/(hi-lo),0,1),z['arr_2']])
        o[k]=[web((col*255).astype('u1'),62),round(float(hi-lo),2)]
    for k,v in o.items(): print(k,[len(x)//1024 if isinstance(x,str) else x for x in v])
    open(out,'w').write('// Pictures of the ground and of wood, rust, stone and brick. Painted by tools/people/pictures.py from noise and\n// drawn blades, stones and leaves; no photo is used. Ground: color, height. Surfaces: shade, height and wear, one above the other.\nconst PICTURES='+json.dumps(o,separators=(',',':'))+';\n')
