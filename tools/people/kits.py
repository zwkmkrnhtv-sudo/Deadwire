# kits.py : what tells people apart from far away: vests, aprons, hats, bags. Sewn onto the finished figures,
# following their clothes, with a strip of cloth and leather pictures added below the sheet.
import numpy as np; from scipy import ndimage
from sew import Sew,cloth,plain
from bake import lin,srgb
hx=lambda h:lin(np.array([(h>>16&255)/255,(h>>8&255)/255,(h&255)/255]))
STRIP=192; TILES=None
def strip(n):                 # four pictures side by side: canvas, quilting, leather, knit
    global TILES
    if TILES is None:
        k=STRIP; y,x=np.mgrid[0:k,0:k]; knit=(1+.28*np.sin(x*1.05)*np.cos(y*.35+np.sin(x*1.05)*1.2))
        a=cloth(k,1.2,.45,[(.5,0,.5,1)],folds=.9); b=cloth(k,1,.35,[(0,i/5,1,i/5) for i in range(1,5)],folds=.4); c=cloth(k,.2,.55,[(0,.08,1,.08),(0,.92,1,.92)],folds=.8); d=cloth(k,.4,.3,folds=.5); d=(np.dstack([d[0][...,:3]*knit[...,None]**.5,d[0][...,3:]]),d[1])
        TILES=[a,b,c,d]
    im=np.zeros((STRIP,n,4),np.float32); im[...,:3]=.5; im[...,3]=1; bp=np.zeros((STRIP,n,3),np.float32); bp[:]=(.5,.5,.92)
    for i,(p,q) in enumerate(TILES): im[:,i*STRIP:(i+1)*STRIP]=np.clip(p,0,1); bp[:,i*STRIP:(i+1)*STRIP,:2]=q[...,:2]
    im[...,3]=1; return im,bp
class Dress:
    far=False
    def __init__(s,V):
        s.V=V; P,w=V['p'],V['w']; cl=np.isin(V['m'],[1,6]) if 'm' in V else np.isin(V['t'],[0,1,5,13]); arm=w[:,3:7].sum(1); s.body=P[cl&(arm<.35)&(P[:,1]<1.50)]; s.all=P[cl&(P[:,1]<1.50)&(w[:,2]<.6)]; s.skull=P[(w[:,2]>.8)&(P[:,1]>1.56)]; s.neck=P[(P[:,1]>1.46)&(P[:,1]<1.53)&(arm<.2)]; s.P,s.w=P,w; s.out=[]
        s.hm=np.array([0,(s.skull[:,1].max()+1.60)/2+.02,(s.skull[:,2].max()+s.skull[:,2].min())/2])
    def add(s,sew,tile,color=None,dye=0): s.out.append((sew,tile,color,dye)); return s
    def mid(s,y): q=s.body[np.abs(s.body[:,1]-y)<.05]; return np.array([0,y,(q[:,2].max()+q[:,2].min())/2])
    def radial(s,y,angles,out,pts=None,cone=.94,least=.06,near=.045):
        pts=s.body if pts is None else pts; m=s.mid(y) if pts is s.body else np.array([0,y,0]); q=pts[np.abs(pts[:,1]-y)<near]-m; l=np.hypot(q[:,0],q[:,2])+1e-9; r=[]
        for a in angles:
            c=(q[:,0]*np.sin(a)+q[:,2]*np.cos(a)); n=c/l>cone; r.append(c[n].max() if n.any() else np.nan)
        r=np.array(r); ok=~np.isnan(r); r=np.interp(np.arange(len(r)),np.where(ok)[0],r[ok]) if ok.any() else np.full(len(r),.12); r=ndimage.gaussian_filter1d(np.maximum(r,least),1,mode='nearest')
        o=np.broadcast_to(out,len(angles)); return np.array([m+[np.sin(a)*(b+k),0,np.cos(a)*(b+k)] for a,b,k in zip(angles,r,o)])
    def trunk(s,q): y=q[1]; return (1,0,float(np.clip((1.12-y)/.14,0,1))) if y<1.12 else 1
    def front(s,x,y,side=1,out=.01):
        d=np.hypot(s.body[:,0]-x,s.body[:,1]-y); r=.035
        while not (d<r).any(): r*=1.4
        return (s.body[d<r,2]*side).max()*side+out*side
    def over(s,x,lowF,lowB,out=.016):
        r=.03
        while not ((np.abs(s.all[:,0]-x)<r)&(s.all[:,1]>1.3)&(np.abs(s.all[:,2])<r*2.3)).any(): r*=1.3
        sh=s.all[(np.abs(s.all[:,0]-x)<r)&(s.all[:,1]>1.3)&(np.abs(s.all[:,2])<r*2.3)]; top=sh[:,1].max(); f=[[x,y,s.front(x,y,1,out)] for y in np.linspace(lowF,top-.05,7)]; b=[[x,y,s.front(x,y,-1,out)] for y in np.linspace(top-.05,lowB,7)]; c=[]
        for z in np.linspace(f[-1][2],b[0][2],7)[1:-1]:
            n=s.all[(np.abs(s.all[:,0]-x)<.03)&(np.abs(s.all[:,2]-z)<.035)&(s.all[:,1]>1.3)]; c.append([x,(n[:,1].max() if len(n) else top-.02)+out*.9,z])
        q=np.array(f+c+b); q[1:-1]=(q[:-2]+q[1:-1]*2+q[2:])/4; return q
    def ring(s,y,wide,out,color,tile=2,a0=-np.pi,a1=np.pi,bone=None,n=21,dye=0):
        g=[s.radial(y+d,np.linspace(a0,a1,n),o) for d,o in((wide/2,out*.3),(wide/2*.9,out),(-wide/2*.9,out),(-wide/2,out*.3))]; return s.add(Sew().grid(g,bone if bone is not None else s.trunk,flip=False),tile,color,dye)
    # ---------- things ----------
    def vest(s,color,low=.98,gap=.34,out=.026,bands=None,tile=0):
        A=np.linspace(gap,2*np.pi-gap,25); rows=[]
        for v in np.linspace(0,1,9):
            row=[]
            for i,a in enumerate(A):
                top=1.30+.13*abs(np.cos(a))**.6; y=top+(low-top)*v; row.append((y,a))
            # one height at a time: each corner looks up its own ring
            rows.append([s.radial(y,[a-.12,a,a+.12],out*(1 if 0<i<24 else .35)*(1.25 if v>.9 else 1),cone=.90,near=.06)[1] for i,(y,a) in enumerate(row)])
        s.add(Sew().grid(rows,s.trunk),tile,color)
        for x in(.105,-.105): s.add(Sew().strap(s.over(x,1.34,1.34,out*.95),.075,1,.008,(1,0,0)),tile,color)
        for y in bands or(): s.ring(y,.036,out+.007,0xa9ab96,0,gap+.02,2*np.pi-gap-.02,n=25)
        return s
    def apron(s,color,top=1.30,low=.60,tile=2,out=.020):
        rows=[]
        for v in np.linspace(0,1,9):
            y=top+(low-top)*v; half=.62 if y>1.12 else 1.12 if y>.8 else 1.05; half=np.interp(y,[low,.95,1.10,1.18,top],[1.0,1.25,1.2,.72,.60]); A=np.linspace(-half,half,13); q=s.radial(max(y,.80),A,out+(.95-min(y,.95))*.10,cone=.86,near=.07); q[:,1]=y; rows.append(q)
        s.add(Sew().grid(rows,s.trunk),tile,color)
        for x in(.085,-.085): s.add(Sew().strap(s.over(x,1.27,1.06,.014),.032,1,.006,(1,0,0)),2,color)
        return s.ring(1.06,.035,.010,color,2,1.15,2*np.pi-1.15)
    def belt(s,color=0x33281e,y=1.0): s.ring(y,.05,.014,color,2); z=s.front(0,y,1,.016); return s.add(Sew().lump([0,y,z],(.028,.022,.008),0,.4,n=5,m=8),2,0x8a8672)
    def tied(s,color,tile=0,dye=0):            # a jacket knotted round the waist
        s.ring(.985,.075,.030,color,tile,bone=0,dye=dye); rows=[]
        for v in np.linspace(0,1,8):
            y=.99-.40*v; A=np.linspace(1.35,2*np.pi-1.35,15); wav=.012*np.sin(A*6+v*2); q=s.radial(max(y,.80),A,.030+.05*v+wav*v); q[:,1]=y-.02*np.cos(A*2)*v; rows.append(q)
        s.add(Sew().grid(rows,0),tile,color,dye)
        for x,l in((.035,.30),(-.04,.25)): z=s.front(x,.95,1,.045); s.add(Sew().strap([[x*(1+.9*t),.99-l*t,z+.025*np.sin(t*2.6)] for t in np.linspace(0,1,7)],.07,0,.022,(1,0,0)),tile,color,dye)
        return s.add(Sew().lump([0,.985,s.front(0,.985,1,.038)],(.045,.035,.026),0,.8,n=6,m=9),tile,color,dye)
    def skullAt(s,d,cone=.93):
        q=s.skull-s.hm; l=np.linalg.norm(q,axis=1); c=q@d/l; n=c>cone; return (l*c)[n].max() if n.any() else .09
    def cap(s,rows,cols,low,out):                # a shell over the head down to an angle
        R=np.array([[s.skullAt(np.array([np.cos(a)*np.sin(b),np.sin(a),np.cos(a)*np.cos(b)])) for b in np.linspace(0,2*np.pi,cols+1)] for a in np.linspace(np.pi/2,low,rows)]); R[:,-1]=R[:,0]; R[:,:-1]=ndimage.gaussian_filter(R[:,:-1],(1,1.4),mode=('nearest','wrap')); R[:,-1]=R[:,0]; R[0]=R[0].mean()
        return [[s.hm+np.array([np.cos(a)*np.sin(b),np.sin(a),np.cos(a)*np.cos(b)])*(R[i,j]+out) for j,b in enumerate(np.linspace(0,2*np.pi,cols+1))] for i,a in enumerate(np.linspace(np.pi/2,low,rows))]
    def beanie(s,color,dye=0):
        g=s.cap(7,16,-.02,.014); s.add(Sew().grid(g,2),3,color,dye); e=np.array(g[-1]); m=s.hm; o=e+(e-m)*[.03,0,.03]; return s.add(Sew().grid([o+[0,.038,0],o+(o-m)*[.025,0,.025]+[0,.018,0],o+[0,-.008,0],e+[0,-.014,0]],2),3,color,dye).add(Sew().lump(g[0][0]+np.array([0,.006,0]),(.022,.020,.022),2,1,n=5,m=8),3,color,dye)
    def bucket(s,color,dye=0):
        g=s.cap(6,16,.10,.014); e=np.array(g[-1]); m=s.hm; away=(e-m)*[1,0,1]; away/=np.linalg.norm(away,axis=1,keepdims=True); b=[e,e+away*.024+[0,-.020,0],e+away*.044+[0,-.046,0]]; s.add(Sew().grid(g,2).grid(b,2),0,color,dye); return s.add(Sew().grid([q-np.array([0,.004,0]) for q in b],2,flip=True),0,0x2b2822)
    def hood(s,color=None,dye=2):               # a hood pulled up, open at the face
        rows=[]; m=s.hm+[0,-.012,0]
        for a in np.linspace(.95,np.pi*.98,8):       # from the rim at the face to the back of the head
            row=[]
            for b in np.linspace(-2.45,2.45,15):
                d=np.array([np.sin(a)*np.sin(b),np.sin(a)*np.cos(b),np.cos(a)]); r=s.skullAt(d,.90)+.030; r=min(r,.155); row.append(m+d*[1,1,1]*r+[0,-.05*max(0,-np.cos(b))*np.sin(a),0])
            rows.append(row)
        R=np.array(rows); s.add(Sew().grid(R,2,flip=True).grid(R[:2]*1.0+(m-R[:2])*[.06,.06,0],2),0,color,dye)
        return s.add(Sew().lump([0,1.487,-.02],(.108,.042,.098),(1,2,.3),.85,n=7,m=16,sag=.05),0,color,dye)
    def scarf(s,color,dye=0):
        m=s.neck.mean(0)*[0,0,1]
        for y,r,f in((1.475,.098,.030),(1.512,.082,.024)):
            pts=[]
            for a in np.linspace(0,2*np.pi,8): pts.append([[np.sin(b)*(r+np.cos(a)*f*(1+.2*np.sin(3*b+y*90))),y+np.sin(a)*f*.9-.018*np.cos(b),m[2]+np.cos(b)*(r+np.cos(a)*f)] for b in np.linspace(0,2*np.pi,17)])
            s.add(Sew().grid(pts,(1,2,.3),flip=True),3,color,dye)
        return s.add(Sew().strap([[.045,1.46-.035*i,s.front(.045,1.46-.035*i,1,.018)] for i in range(7)],.075,1,.016,(1,0,0)),3,color,dye)
    def tie(s,color):                           # a flat knot, and a tie that gets wider and ends in a point
        rows=[]
        for v,w in((0,.016),(.05,.020),(.10,.017),(.16,.022),(.5,.033),(.88,.042),(1,.003)):
            y=1.452-.40*v; z=s.front(0,y,1,.014+(.006 if v<.08 else 0)); rows.append([[x*w,y-.004*abs(x),z-.006*x*x] for x in(-1,-.5,0,.5,1)])
        return s.add(Sew().grid(rows,s.trunk,flip=True),0,color).add(Sew().grid(np.array(rows)-[0,0,.002],s.trunk),0,color)
    def mask(s,color,dye=0):                    # a cloth over nose and mouth, knotted behind
        rows=[]; m=s.hm*[1,0,1]
        for y,o in((1.650,.006),(1.635,.012),(1.60,.016),(1.565,.016),(1.53,.012),(1.495,.016)):
            q=s.skull[np.abs(s.skull[:,1]-max(y,1.57))<.016]-m; row=[]
            for a in np.linspace(-np.pi,np.pi,19):
                c=q[:,0]*np.sin(a)+q[:,2]*np.cos(a); l=np.hypot(q[:,0],q[:,2])+1e-9; n=c/l>.95; rr=(c[n].max() if n.any() else .08)+o; up=.012*np.cos(a); row.append(m+[np.sin(a)*rr*(1 if y>1.53 else .96),y+up*(y>1.6),np.cos(a)*rr])
            rows.append(row)
        R=np.array(rows); R[:,1:-1]=(R[:,:-2]+R[:,1:-1]*2+R[:,2:])/4; return s.add(Sew().grid(R,2),0,color,dye)
    def pads(s,color):                          # guards on the shoulders, cut from old tyres
        for side in(1,-1):
            k=3 if side>0 else 5; s.add(Sew().lump([side*.215,1.425,-.01],(.062,.050,.078),k,.7,n=7,m=12),2,color).add(Sew().lump([side*.235,1.375,-.008],(.050,.040,.070),k,.7,n=6,m=12),2,color)
        return s
    def satchel(s,color):                       # a pack on the back
        z=s.front(0,1.24,-1,.0); s.add(Sew().lump([0,1.24,z-.085],(.145,.19,.085),1,.42,n=11,m=16,sag=.05).lump([0,1.14,z-.175],(.10,.075,.032),1,.42,n=7,m=12,sag=.04).lump([0,1.455,z-.075],(.16,.045,.045),1,.8,n=7,m=12),0,color)
        for x in(.1,-.1): s.add(Sew().strap(s.over(x,1.10,1.20,.014),.042,1,.009,(1,0,0)),2,0x3a2f24)
        return s
    def braces(s,color):
        for x in(.085,-.085): s.add(Sew().strap(s.over(x,1.02,1.02,.012),.036,s.trunk,.006,(1,0,0)),2,color)
        return s
    def bag(s,color,side=1):                    # across the chest, a pouch on the hip
        f=[[x,y,s.front(x,y,1,.014)] for x,y in zip(np.linspace(side*.17,-side*.10,9),np.linspace(.99,1.38,9))]; b=[[x,y,s.front(x,y,-1,.014)] for x,y in zip(np.linspace(-side*.10,side*.17,9),np.linspace(1.38,.99,9))]; top=s.over(-side*.10,1.36,1.36,.014)[6:13]; p=np.array(f+list(top)+b); p[1:-1]=(p[:-2]+p[1:-1]*2+p[2:])/4
        s.add(Sew().strap(p,.040,s.trunk,.007,(.6,.8,0)),2,color); x=np.abs(s.body[(np.abs(s.body[:,1]-.95)<.05)][:,0]).max()+.055; return s.add(Sew().lump([side*x,.90,-.02],(.055,.105,.125),0,.42,n=9,m=14,sag=.05).lump([side*(x+.012),.945,-.02],(.052,.062,.13),0,.42,n=6,m=14,sag=.03),0,color)
    def wraps(s,color,sides=(1,-1),many=4):       # cloth wound round the forearms
        for side in sides:
            k=4 if side>0 else 6; A=np.array([side*.224,1.142,-.016]); B=A+[side*.006,-.262,.012]; d=(B-A)/np.linalg.norm(B-A); q=s.P[s.w[:,k]>.6]; u=np.cross(d,[0,0,1]); u/=np.linalg.norm(u); v=np.cross(d,u)
            g=[]
            for t in np.linspace(.18,.98,many*2+1):
                c=A+(B-A)*t; near=np.abs((q-c)@d); n=q[near<max(.03,np.sort(near)[6])]-c; r=min(.052,np.percentile(np.hypot(n@u,n@v),75)+.004); g.append([c+(u*np.cos(a)+v*np.sin(a))*r for a in np.linspace(0,2*np.pi,11)])
            g=np.array(g); g[1::2]+=(g[1::2]-g[1::2].mean(1,keepdims=True))*.07; s.add(Sew().grid(g,k,flip=True),0,color)
        return s
    # ---------- what changes the outline: open coats, skirts, rags ----------
    def both(s,rows,bone,tile,color,dye):       # cloth you can see from outside and from inside
        R=np.array(rows); mid=np.array([0,1,0])*R; away=R-mid; away/=np.linalg.norm(away*[1,0,1],axis=-1,keepdims=True)+1e-9
        s.add(Sew().grid(R,bone),tile,color,dye); return s.add(Sew().grid(R-away*.006,bone,flip=True),tile,(0x241f1b if color is None else color),0 if color is None else dye)
    def legs(s,q):                              # cloth below the belt goes half with the hips and half with the nearer leg
        y=q[1]; t=float(np.clip((.93-y)/.45,0,1))*.72*float(np.clip(abs(q[0])/.06,.25,1)); return s.trunk(q) if y>.95 else (0,7 if q[0]>0 else 10,t)
    def coat(s,color=None,low=.60,dye=2,tile=0,out=.022,rag=.07,wide=(.20,.62),shirt=0x8d8672,seed=1,flare=.16):
        rnd=np.random.default_rng(seed); n,m=(15,7) if s.far else (27,12); rows=[]; jag=rnd.random(n)**1.5*rag*2+rnd.random(n)*rag*.4; jag[1:-1]=np.maximum(jag[1:-1],0)
        for v in np.linspace(0,1,m):
            row=[]; y0=1.43+(low-1.43)*v; g=np.interp(y0,[low,1.0,1.43],[wide[1],wide[1]*.72,wide[0]])
            for i,a in enumerate(np.linspace(g,2*np.pi-g,n)):
                top=1.34+.125*max(0,-np.cos(a))**.6+.09*max(0,np.cos(a))**.6; y=top+(low-top)*v+(jag[i] if v==1 else jag[i]*.35 if v>.9 else 0); d=max(0,.98-y)
                fold=.016*np.sin(a*9+seed)*min(1,d*4); edge=1+.9*np.exp(-((min(i,n-1-i))/1.2)**2)*min(1,max(0,(1.35-y)*3)); q=s.radial(max(y,.86),[a-.14,a,a+.14],(out*edge+d*flare+fold)*min(1,.10+v*6),cone=.90,near=.06)[1]; q[1]=y; row.append(q)
            rows.append(row)
        s.both(rows,s.legs,tile,color,dye)
        for x in(.115,-.115): s.add(Sew().strap(s.over(x,1.32,1.30,out*1.0),.085,1,.008,(1,0,0)),tile,color,dye)
        for side in(1,-1):                      # lapels, turned over
            g=[[[side*(.030+.075*v),1.455-.30*v,s.front(side*(.03+.075*v),1.455-.30*v,1,out+.012)],[side*(.075+.075*np.sin(v*np.pi)**.7+.03*v),1.45-.27*v,s.front(side*(.09+.05*v),1.45-.27*v,1,out+.020)]] for v in np.linspace(0,1,3 if s.far else 7)]
            s.add(Sew().grid(g,1,flip=side<0),tile,color,dye)
        if shirt is not None:                   # a pale shirt under it, so the opening can be seen
            s.add(Sew().grid([s.radial(y,np.linspace(-.62,.62,5 if s.far else 9),.007) for y in np.linspace(1.42,.93,4 if s.far else 9)],s.trunk),0,shirt)
        return s
    def skirt(s,color=None,low=.46,dye=3,tile=0,rag=.05,flare=.20,seed=2,top=1.0,front=1.):
        rnd=np.random.default_rng(seed); n=15 if s.far else 29; rows=[]; jag=rnd.random(n)**2*rag*2.4; jag[-1]=jag[0]
        for v in np.linspace(0,1,5 if s.far else 9):
            y0=top+(low-top)*v; A=np.linspace(-np.pi,np.pi,n); q=s.radial(max(y0,.88),A,.016+(max(0,.97-y0)*flare+.022*np.sin(A*7+seed)*min(1,v*1.6))*(1-(1-front)*np.clip(np.cos(A)*1.6,0,1))); q[:,1]=y0+(jag if v==1 else 0); rows.append(q)
        return s.both(rows,s.legs,tile,color,dye)
    def rags(s,color=None,dye=2,many=7,y=.97,long=.20,tile=0,seed=3):   # a shirt that has come apart: strips that hang down
        rnd=np.random.default_rng(seed)
        for a in np.linspace(0,2*np.pi,many,endpoint=False)+rnd.random(many)*.5:
            l=long*(.45+.9*rnd.random()); w=.10+.14*rnd.random(); rows=[]
            for v in np.linspace(0,1,4): q=s.radial(max(y-l*v,.88),np.linspace(a-w*(1-.55*v),a+w*(1-.55*v),3),.014+.05*v*l/.2); q[:,1]=y-l*v; rows.append(q)
            s.both(rows,s.legs,tile,color,dye)
        return s
    # ---------- onto the figure ----------
    def sew(s,I,n,H):                           # n: how wide the sheet was; H: how tall it is now
        V={k:v.copy() for k,v in s.V.items()}; I=list(I)
        for sew,tile,color,dye in s.out:
            P=np.array(sew.P); o=len(V['p']); F=[f for f in sew.F]; w=np.zeros((len(P),13))
            for i,b in enumerate(sew.b):
                if isinstance(b,(tuple,list)): w[i,b[0]]=1-b[2]; w[i,b[1]]+=b[2]
                else: w[i,b]=1
            N=np.zeros_like(P); key={}; same=[key.setdefault(tuple(np.round(p,5)),i) for i,p in enumerate(P)]
            T=[]
            for f in F:
                for j in(1,2):
                    t=(f[0],f[j],f[j+1]); v=np.cross(P[t[1]]-P[t[0]],P[t[2]]-P[t[0]])
                    if np.linalg.norm(v)<1e-9: continue
                    T.append(t)
                    for x in t: N[same[x]]+=v
            N=N[same]; c=P.mean(0)*[0,1,0]; 
            N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12; uv=np.array(sew.uv); uv=np.stack([(uv[:,0]*.94+.03+tile)*STRIP/n,(n+(1-uv[:,1])*STRIP*.94+STRIP*.03)/H],1)
            V['p']=np.concatenate([V['p'],P]); V['n']=np.concatenate([V['n'],N]); V['uv']=np.concatenate([V['uv'],uv]); V['w']=np.concatenate([V['w'],w]); col=(hx(color)/.60 if color is not None else np.array([1.7]*3)); V['c']=np.concatenate([V['c'],np.tile(col,(len(P),1))]); V['d']=np.concatenate([V['d'],np.full(len(P),dye)]); V['t']=np.concatenate([V['t'],np.zeros(len(P),int)])
            if 'm' in V: V['m']=np.concatenate([V['m'],np.full(len(P),6)])
            I+=[o+x for t in T for x in t]
        return V,np.array(I)
KITS=dict(
 dead1=lambda d:d.coat(None,low=.52,seed=1,shirt=0x9a927c),
 dead2=lambda d:d.bucket(0x6f6a52).bag(0x54452f).rags(seed=4),
 dead3=lambda d:d.tied(0x6a3f38,0),
 dead4=lambda d:d.vest(0xa85a2c,bands=(1.06,1.17)).belt(0x3a3026),
 dead5=lambda d:d.coat(None,low=.80,seed=5,flare=.10,rag=.03,wide=(.16,.50),shirt=0xa9a593).tie(0x4a2524),
 dead6=lambda d:d.beanie(0x3e4a52).scarf(0x6b5a3a).coat(None,low=.66,seed=6,tile=1,out=.034,rag=.03,shirt=None),
 dead7=lambda d:d.skirt(None,low=.44,seed=7,front=.12).apron(0x8f8872,tile=0,low=.56,out=.040),
 dead8=lambda d:d.vest(0x3a4450,low=1.0,tile=1).rags(seed=8,many=8,long=.16),
 dead9=lambda d:d.skirt(None,low=.60,seed=9,rag=.08,flare=.26).belt(),
 dead10=lambda d:d.coat(None,low=.84,seed=10,flare=.14,rag=.09,wide=(.30,.70),shirt=0x7f8482).bag(0x39434a,-1),
 runner=lambda d:d.hood().wraps(0x5a5443).rags(seed=11,many=6,long=.24),
 folk1=lambda d:d.satchel(0x5a5138).beanie(0x4a4f45),
 folk2=lambda d:d.beanie(0x74452f).tied(0x5a4a3a,0).bag(0x54452f).wraps(0x6b6450,(1,)),
 folk3=lambda d:d.bucket(0x6b6045).braces(0x3c2f26).belt(),
 folk4=lambda d:d.apron(0x6f6a58).belt(),
 raider1=lambda d:d.hood(0x2f3130,0).mask(0x54392e).pads(0x24221f).wraps(0x4a4436).belt(0x241c15),
 raider2=lambda d:d.mask(0x3a3f42).vest(0x2f3233,low=.99,tile=1).pads(0x24221f).satchel(0x3d3a30).belt(0x241c15),
 brute=lambda d:d.apron(0x4a3526,top=1.34,low=.56,out=.026).wraps(0x585240,many=5).belt(0x2c2219,1.0))
def shape_up(V,hero=False):                     # a little more hand, boot and hem than life: that is what you see from above
    V=dict(V); P,N,w=V['p'].copy(),V['n']/(np.linalg.norm(V['n'],axis=1,keepdims=True)+1e-9),V['w']; d=V['d']%8
    for side,k in((1,4),(-1,6)):
        c=np.array([side*.232,.86,.0]); m=(w[:,k]>.5)*np.clip((.905-P[:,1])/.04,0,1); P+=(P-c)*(m*(.16 if hero else .20))[:,None]
    for side,k in((1,9),(-1,12)):
        c=np.array([side*.102,0,.03]); m=w[:,k]*np.clip((.16-P[:,1])/.06,0,1); P+=(P-c)*m[:,None]*[.20,.10,.14]
    m=np.clip(w[:,2]*1.0*(P[:,1]>1.53),0,1); P+=(P-[0,1.55,.02])*m[:,None]*(.045 if hero else .06)
    hem=np.exp(-((P[:,1]-.90)/.07)**2)*(d==2)*.012+(d==2)*.005+(d==3)*.004*(P[:,1]<.85); P+=N*hem[:,None]*[1,.3,1]
    V['p']=P; return V

SHAPES=dict(dead2=(.055,1.05),dead8=(.075,1.03),dead4=(.030,1.10),dead1=(-.008,.95),dead5=(.022,1.0),dead6=(.02,1.06),dead10=(0,1.07),brute=(.05,1.0))
BARE=dict(dead2=((1,1.16),(-1,1.10)),dead3=((1,1.30),),dead8=((-1,1.28),(1,1.05)),dead9=((1,1.20),(-1,1.27)),dead10=((1,1.02),),dead4=((-1,1.14),(1,1.14)),runner=((1,1.24),),dead1=((-1,1.06),))
def body(V,belly=0,wide=1):
    V=dict(V); P,w,d=V['p'].copy(),V['w'],V['d']%8; trunk=w[:,0]+w[:,1]; t=np.clip(trunk*1.4-.2,0,1)
    k=np.exp(-((P[:,1]-1.06)/.15)**2)*t; P[:,2]+=k*belly*np.clip((P[:,2]+.02)/.10,-.15,1); P[:,0]*=1+k*belly*1.6
    s=np.clip((P[:,1]-1.18)/.18,0,1)*np.clip((1.52-P[:,1])/.06,0,1)*t; P[:,0]*=1+(wide-1)*s; V['p']=P; return V
