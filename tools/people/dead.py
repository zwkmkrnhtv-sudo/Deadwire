# dead.py : the infected. One body, one outfit and one sheet of pictures for each kind; near and far shapes.
from bake import *; from thin import thin; import os,sys,json
R_='macrodetails/'; three=lambda w:w@MAP; rnd=np.random.default_rng(3)
D=dict(skin=1,coat=2,legs=3,boots=4,hair=5,trim=6)
hex_=lambda h:lin(np.array([(h>>16&255)/255,(h>>8&255)/255,(h&255)/255]))
def chain(b):
    while b: yield b; b=PARENT[b]
def noise3(q,f,seed=0,oct=3):          # smooth noise in the room, so stains run across seams
    out=0;w=1
    for o in range(oct):
        x=q*f*2**o+seed*17.3; i=np.floor(x).astype(int); t=x-i; t=t*t*(3-2*t); v=0
        for a in(0,1):
            for b in(0,1):
                for c in(0,1):
                    h=(i[...,0]+a)*374761393+(i[...,1]+b)*668265263+(i[...,2]+c)*2147483647+seed*1274126177; h=(h^(h>>13))*1274126177; h=((h^(h>>16))&0xffff)/65535
                    v=v+h*np.where(a,t[...,0],1-t[...,0])*np.where(b,t[...,1],1-t[...,1])*np.where(c,t[...,2],1-t[...,2])
        out=out+v*w; w*=.5
    return out/(2-2**(1-oct))
def spots(V,I,size):                   # for every pixel of the sheet: where on the body it lies
    pos=np.full((size,size,3),np.nan,np.float32); uv=V['uv']*size
    for a,b,c in I.reshape(-1,3):
        A,B_,C=uv[a],uv[b],uv[c]; lo=np.floor(np.minimum(np.minimum(A,B_),C)-1).astype(int).clip(0,size-1); hi=np.ceil(np.maximum(np.maximum(A,B_),C)+1).astype(int).clip(0,size-1); den=(B_[1]-C[1])*(A[0]-C[0])+(C[0]-B_[0])*(A[1]-C[1])
        if abs(den)<1e-9: continue
        x,y=np.meshgrid(np.arange(lo[0],hi[0]+1)+.5,np.arange(lo[1],hi[1]+1)+.5); u=((B_[1]-C[1])*(x-C[0])+(C[0]-B_[0])*(y-C[1]))/den; v=((C[1]-A[1])*(x-C[0])+(A[0]-C[0])*(y-C[1]))/den; w=1-u-v; m=(u>-.12)&(v>-.12)&(w>-.12)
        q=u[...,None]*V['p'][a]+v[...,None]*V['p'][b]+w[...,None]*V['p'][c]; s=pos[lo[1]:hi[1]+1,lo[0]:hi[0]+1]; s[m]=q[m]
    hole=np.isnan(pos[...,0]); idx=ndimage.distance_transform_edt(hole,return_distances=False,return_indices=True); return pos[idx[0],idx[1]]
def thin_by(V,I,goals,loose=False):      # each kind of thing gets its own number of triangles, so hair and teeth don't eat up the clothes
    f=I.reshape(-1,3); Vs=[];Is=[];o=0
    for k,goal in goals.items():
        g=f[V['m'][f[:,0]]==k]
        if not len(g) or not goal: continue
        u=np.unique(g); new=np.zeros(len(V['p']),int); new[u]=np.arange(len(u)); v={a:b[u] for a,b in V.items()}; i=new[g].ravel()
        if len(g)>goal: v,i=thin(v,i,goal,loose=loose)
        Vs.append(v); Is.append(i+o); o+=len(v['p'])
    return {a:np.concatenate([v[a] for v in Vs]) for a in Vs[0]},np.concatenate(Is)
def make(name,weights,outfit,shoes,hair,skin,body='body_male1591',seed=1,near=5200,far=1150,size=768,jaw=13,ragged=1.,hands=(30,42,24),split=None,extra=None,eyes='eyes_ice.png',hairlook=(.55,.55,.55),bare=0,flat=False,print_=None,alive=False):
    p,M=person(weights,fingers=hands,thumb=(16,4,14))
    j=BONES.index('jaw'); h=(M[j]@np.append(joint(p,'jaw____head'),1))[:3]; J=at(turn([1,0,0],jaw),h,h)
    kids=[i for i,b in enumerate(BONES) if (lambda b:any(x=='jaw' for x in iter(chain(b))))(b)]
    for i in kids: M[i]=J@M[i]
    pieces=[]
    def fitted(n):
        m,a,q,r,rw=fit(n,p); ww=np.clip((W[r]*rw[:,:,None]).sum(1),0,None); ww/=ww.sum(1,keepdims=True); F,U=polys(a['faceSizes'],a['faceVerts'],a['faceUVs']); return m,a,bend(q,ww,M),ww,F,U,a['uvs'].reshape(-1,2).astype(float)
    def add(n,test=None,dye=0,lo=.5,to=(1,1,1),picture=None,part=0,shrink=0,tag='cloth',solid=False,**k):
        m,a,q,ww,F,U,t=fitted(n)
        if test:
            keep=[]
            for isl in islands(F,U):
                if test(t[np.unique(np.concatenate([U[j] for j in isl]))].mean(0),q[np.unique(np.concatenate([F[j] for j in isl]))].mean(0)): keep+=isl
            F=[F[i] for i in keep];U=[U[i] for i in keep]
        f=picture or m['material']['diffuse']; c=pic(f); d=f.replace('.','_dye.'); g=pic(d) if lo and os.path.exists(TEX+d) else c; nm=m.get('material',{}).get('normal')
        if lo:
            H,Wd=g.shape[:2]; mask=np.zeros((H,Wd),bool)
            for u in U: x,y=t[u].mean(0); mask[min(H-1,max(0,int((1-y)*H))),min(Wd-1,max(0,int(x*Wd)))]=True
            mask&=g[...,3]>.5; c=level(g,lo,mask if mask.any() else None,keep=1.); k['tint']=np.array(to)/lo
        q=q.copy()
        if shrink:
            N=np.zeros_like(q)
            for f_ in F:
                v=np.cross(q[f_[1]]-q[f_[0]],q[f_[2]]-q[f_[0]])
                for x in f_: N[x]+=v
            q-=N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12)*shrink*(1-np.clip((q[:,1:2]-1.5)/.05,0,1))*(np.abs(q[:,1:2]-.83)>.1)
        P_=Piece(q,three(ww),F,U,t,c,pic(nm,'RGB') if nm else None,dye=dye,part=part,**k); P_.tag=tag; pieces.append(P_); return P_
    s_=pic(skin); S=level(s_,.42,mask=np.ones(s_.shape[:2],bool),keep=.45)
    m,a,q,ww,F,U,t=fitted(body); 
    B_=add(body,lo=0,picture=skin,dye=D['skin'],tag='skin',sharp=.30*1024/1024,rough=.6,shrink=.007); B_.color=S; B_.tint=(1/.42,)*3
    headF=set(i for i,f in enumerate(B_.F) if B_.P[f][:,1].mean()>1.5); import copy; 
    def shows(f): x,y,z=B_.P[f].mean(0); return abs(x)>.165 or y<.72 or (y>1.10 and z<-.01) or y>1.38       # only the skin that a sleeve, a leg or a tear can show
    ok_=[i for i,f in enumerate(B_.F) if i not in headF and shows(f)]; B_.U=[B_.U[i] for i in ok_]; B_.F=[B_.F[i] for i in ok_]
    F,U=polys([4]*13378,BASE['faceVerts'],BASE['faceUVs']); uv=BASE['uvs'].reshape(-1,2).astype(float); Bp=bend(p,W,M); sel=[i for i,f in enumerate(F) if max(f)<13380 and Bp[f][:,1].min()>1.46 and abs(Bp[f][:,0]).max()<.12]
    H_=copy.copy(B_); H_.P=Bp; H_.w=three(W); H_.F=[F[i] for i in sel]; H_.U=[U[i] for i in sel]; H_.uv=uv; H_.sharp=.5; pieces.append(H_)
    e=add('eyes_low-poly',lo=0,picture=eyes,sharp=.12,rough=.2,tag='eyes'); e.glow=not alive
    if not alive: e.color=np.dstack([np.clip(e.color[...,:3]*.5+np.array([.42,.42,.33]),0,1),np.ones(e.color.shape[:2])]).astype(np.float32)
    # a dark throat and teeth, so the open mouth has an inside
    mp=(M[BONES.index('head')]@np.append(joint(p,'oris01____head'),1))[:3]; tp=[]
    from sew import Sew,plain
    pieces.append(Sew().lump(mp+[0,-.010,-.034],(.026,.022,.026),2,1,n=6,m=9).piece(plain(.02,32),tint=(.25,.12,.1),sharp=.5)); pieces[-1].tag='eyes'
    q_=add('teeth_teeth_base',lo=0,picture='teeth_teeth_base.png',sharp=.12,rough=.4,tag='eyes'); q_.tint=(.62,.55,.38)
    if split:
        top=add(outfit,split,dye=D['coat'],sharp=.40)
        if flat: n_=top.color.shape[0]; k_=rnd.random((n_,n_)); top.color=np.dstack([srgb(np.clip(.5*(1+(ndimage.gaussian_filter(k_,1.2)-.5)*.9),0,1))]*3+[np.ones((n_,n_))]).astype(np.float32); top.relief=1.6
        add(outfit,lambda t,b:not split(t,b),dye=D['legs'],sharp=.34)
    else: add(outfit,dye=D['coat'],sharp=.40)
    if shoes: add(shoes,dye=D['boots'],lo=.4,sharp=.22,rough=.7,tag='shoe')
    if hair: add(hair,dye=D['hair'],lo=.35,to=hairlook,two=True,sharp=.34,rough=.8,tag='hair')
    if hair and alive:
        h_=pieces[-1]; c_=h_.P.mean(0); v_=h_.P-(c_*[0,1,1]+[0,.0,0]); h_.P=h_.P+v_/(np.linalg.norm(v_,axis=1,keepdims=True)+1e-9)*.0055      # clear of the scalp
    if extra: extra(pieces,p,M,fitted)
    for q in pieces: q.mark={'cloth':1,'skin':2,'eyes':3,'shoe':4,'hair':5,'kit':6}[getattr(q,'tag','kit')]
    marks=[]; import bake as bk; old=bk.Piece
    V,I,sheet,bumps=bake(pieces,size,pad=3); V['g']=np.zeros(len(V['p']),int)
    # which piece each corner came from: bake keeps the order of the pieces
    n=0; order=[]
    for q in pieces: order+= [q]*len({(v,t_,)+tuple(q.spot[i][4:]) for i,(f,u) in enumerate(zip(q.F,q.U)) for v,t_ in zip(f,u)})
    V['m']=np.array([q.mark for q in order]); assert len(order)==len(V['p']),(len(order),len(V['p'])); V['g']=np.array([1 if getattr(q,'glow',False) else 0 for q in order])
    pos=spots(V,I,size); mk=np.zeros((size,size),int); uvp=np.clip((V['uv']*size).astype(int),0,size-1); mk[uvp[:,1],uvp[:,0]]=V['m']; idx=ndimage.distance_transform_edt(mk==0,return_distances=False,return_indices=True); mk=mk[idx[0],idx[1]]
    c=lin(sheet[...,:3]); al=sheet[...,3].copy(); fine=noise3(pos,60,seed); big=noise3(pos,9,seed+1,4); mid=noise3(pos,24,seed+2,3)
    eye=(M[BONES.index('head')]@np.append(joint(p,'eye.L____head'),1))[:3]; mouth=(M[BONES.index('head')]@np.append(joint(p,'oris01____head'),1))[:3]; s01=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
    sk=mk==2; blot=s01(.5,.68,big)[...,None]; vein=(np.exp(-((noise3(pos,16,seed+5,2)-.5)/.012)**2)*s01(.42,.6,mid))[...,None]
    dskin=np.minimum(np.linalg.norm(pos-eye,axis=-1),np.linalg.norm(pos-eye*[-1,1,1],axis=-1)); sock=np.exp(-(dskin/.024)**2)[...,None]; dm=np.linalg.norm((pos-mouth+[0,.02,0])*[1,.8,1],axis=-1); lips=(np.exp(-(dm/.036)**2)*(.55+.6*mid))[...,None]
    cs=c*(1-blot*np.array([.42,.34,.30]))*(1-vein*np.array([.38,.30,.12]))*(1-sock*np.array([.40,.46,.42]))*(1-lips*np.array([.45,.62,.62]))*(.86+.3*fine[...,None]);
    if alive: cs=c*(1-sock*.10)*(.93+.14*fine[...,None])*(1-.10*blot)
    hid=(np.abs(pos[...,0])<.165)&(pos[...,1]<1.40)|(pos[...,1]<.80); grub=np.clip(s01(1.12,.86,pos[...,1])*(np.abs(pos[...,0])>.165)*(.45+.7*mid)+s01(.5,.7,big)*.35,0,1)*~hid
    cs=cs*np.where(hid,.42,1)[...,None]*(1-grub[...,None]*(.25 if alive else 1)*np.array([.42,.50,.58])); c=np.where(sk[...,None],cs,c)
    top=(mk==1)&(pos[...,1]>.93)
    if print_:
        X=pos[...,0]+pos[...,2]*.6; Y=pos[...,1]; fr=lambda v,a:((v%1)<a).astype(float); sleeve=np.abs(pos[...,0])>.185; k=np.ones(pos.shape[:2]); 
        if print_=='plaid': k=1.25-.42*fr(X*11,.42)-.42*fr(Y*10,.42)+.22*fr(X*11+.55,.09)+.22*fr(Y*10+.55,.09)
        if print_=='bands': k=np.where((np.abs(Y-1.05)<.028)|(np.abs(Y-1.20)<.028),2.6,1.35)
        if print_=='sleeves': k=np.where(sleeve,1.75,.8)
        if print_=='stripes': k=1.25-.6*fr(Y*13,.5)
        if print_=='front': k=np.where((np.abs(pos[...,0])<.075)&(pos[...,2]>0)&(Y>1.02),1.9,.85)
        c=np.where(top[...,None],c*np.clip(k,.3,2.6)[...,None],c)
    cl=(mk==1)|(mk==4)|(mk==6); dirt=(.45 if alive else 1)*np.clip(s01(.42,.72,big)*.6+s01(.55,.0,pos[...,1])*.5+(mid-.5)*.5,0,1)[...,None]; stain=(.30 if alive else 1)*(s01(.58,.72,noise3(pos,9,seed+9,4))*s01(.3,.9,pos[...,1])*.85)[...,None]
    cc=c*(1-dirt*np.array([.42,.50,.60]))*(1-stain*np.array([.55,.62,.68]))*(.88+.24*fine[...,None]); c=np.where(cl[...,None],cc,c)
    # tears: long slits and frayed ends
    x,y,z=pos[...,0],pos[...,1],pos[...,2]; arm=np.abs(x)>.17; fray=(noise3(pos*[1,.25,1],55,seed+3,2)-.5)*.10*ragged
    hem=np.where(arm,s01(0,.004,y-(.90+.05*(seed%3))-fray*1.6),s01(0,.004,y-.115-fray*.8)); slit=noise3(pos*[1,.22,1]+(noise3(pos,40,seed+8,2)-.5)[...,None]*.02,26,seed+7,2); where_=np.where(arm|(y<.68)|((y>1.12)&(z<-.02)),1.,0.); cut=.80-.035*ragged; torn=s01(cut,cut+.012,slit)*where_; rim=s01(cut-.05,cut,slit)[...,None]*where_[...,None]
    if ragged: al=np.where(mk==1,al*np.minimum(hem,1-torn),al); c=np.where((mk==1)[...,None],c*(1-.55*rim),c)
    sheet=np.dstack([srgb(np.clip(c,0,1)),al]).astype(np.float32)
    for i,pc in enumerate(pieces): pass
    V['d']=V['d']+8*V['g']; marks_=V['m']; keepkeys=('p','n','uv','w','c','d','t'); V={k:V[k] for k in keepkeys}; print(name,len(V['p']),len(I)//3)
    V['m']=marks_; import pickle; pickle.dump((V,I),open('/tmp/full_'+name+'.pkl','wb')); Vn,In=thin_by(V,I,{1:3200,2:1500,3:120,4:340,5:850,6:300})
    # from far away nobody sees the skin under the clothes
    f=In.reshape(-1,3); y=Vn['p'][f][:,:,1].mean(1); x=np.abs(Vn['p'][f][:,:,0]).mean(1); under=(Vn['m'][f[:,0]]==2)&(y<1.40)&~(x>.165)&~(y<bare); In2=f[~under&(Vn['m'][f[:,0]]!=3)|((Vn['m'][f[:,0]]==3)&(Vn['d'][f[:,0]]>=8))].ravel()
    u=np.unique(In2); new=np.zeros(len(Vn['p']),int); new[u]=np.arange(len(u)); Vf,If=thin_by({k:v[u] for k,v in Vn.items()},new[In2],{1:900,2:300,3:14,4:110,5:230,6:110},loose=True); print(' near',len(In)//3,'far',len(If)//3); return name,(Vn,In),(Vf,If),sheet,bumps

def hat(pieces,p,M,fitted):            # a hard hat with a rim
    from sew import Sew,plain
    h=pieces[1]; q=h.P[np.unique(np.concatenate(h.F))]; q=q[q[:,1]>1.6]; mid=np.array([0,q[:,1].max()-.105,(q[:,2].max()+q[:,2].min())/2]); rx=np.abs(q[:,0]).max()*.98+.02; rz=(q[:,2].max()-q[:,2].min())/2+.012; ry=q[:,1].max()-mid[1]+.014; g=[]
    for i in range(6): a=i/5*np.pi/2; g.append([mid+np.array([np.sin(a)*np.sin(b)*rx,np.cos(a)*ry*(1+.03*np.exp(-(np.sin(b)*np.sin(a)*4)**2)),np.sin(a)*np.cos(b)*rz]) for b in np.linspace(0,2*np.pi,17)])
    g.append([mid+np.array([np.sin(b)*(rx+.016),-.004,np.cos(b)*(rz+.014+.03*max(0,np.cos(b))**2)]) for b in np.linspace(0,2*np.pi,17)])
    pieces.append(Sew().grid(g,2).piece(plain(.5,96),dye=D['trim'],tint=(2,2,2),rough=.5,sharp=1)); pieces[-1].tag='kit'
def cap(pieces,p,M,fitted):            # a worn cap with a bill
    from sew import Sew,cloth
    h=pieces[1]; q=h.P[np.unique(np.concatenate(h.F))]; q=q[q[:,1]>1.6]; mid=np.array([0,q[:,1].max()-.095,(q[:,2].max()+q[:,2].min())/2]); rx=np.abs(q[:,0]).max()+.012; rz=(q[:,2].max()-q[:,2].min())/2+.010; ry=q[:,1].max()-mid[1]+.012; g=[]
    for i in range(6): a=i/5*np.pi/2; g.append([mid+np.array([np.sin(a)**.7*np.sin(b)*rx,np.cos(a)*ry-.02*(np.cos(b)<0)*(-np.cos(b))*np.sin(a)**2,np.sin(a)**.7*np.cos(b)*rz]) for b in np.linspace(0,2*np.pi,17)])
    bill=[[mid+np.array([np.sin(a)*rx*1.0,-.004-.02*k-.018*np.sin(a)**2*k*3,np.cos(a)*rz+k*.075*np.cos(a)]) for a in np.linspace(-1.05,1.05,9)] for k in(0,.5,1)]
    pieces.append(Sew().grid(g,2).grid(bill,2).grid(np.array(bill)+[0,-.004,0],2,flip=True).piece(cloth(128,1,.4),dye=D['trim'],tint=(1.7,1.7,1.7),rough=.9,sharp=1)); pieces[-1].tag='kit'
def hood(pieces,p,M,fitted):           # a hood lying on the back
    from sew import Sew,cloth
    s=Sew(); s.lump([0,1.45,-.125],(.125,.085,.06),1,.62,n=9,m=16,sag=.05); s.lump([0,1.505,-.04],(.108,.034,.105),1,.7,n=7,m=16,sag=.04)
    pieces.append(s.piece(cloth(128,1,.4,folds=1.2),dye=D['coat'],tint=(1.5,1.5,1.5),rough=.95,sharp=1)); pieces[-1].tag='kit'
def pack(pieces,p,M,fitted):           # still wearing the bag they left home with
    from sew import Sew,cloth
    s=Sew(); s.lump([0,1.24,-.165],(.135,.175,.075),1,.42,n=11,m=16,sag=.05); s.lump([0,1.15,-.235],(.10,.07,.03),1,.42,n=7,m=12,sag=.04)
    for x in(.1,-.1): s.strap([[x,1.10,.165],[x,1.25,.19],[x,1.36,.16],[x*.95,1.47,.05],[x*.95,1.475,-.05],[x,1.36,-.13]],.045,1,.01,(1,0,0))
    pieces.append(s.piece(cloth(256,1.2,.4,[(.25,0,.25,1),(.75,0,.75,1)],folds=.7),dye=D['trim'],tint=(1.5,1.5,1.5),rough=.95,sharp=1)); pieces[-1].tag='kit'
U_='universal-'; up=lambda t,b:b[1]>.95
KINDS=dict(
 dead1=dict(weights={R_+'caucasian-male-old':.8,R_+'caucasian-male-young':.2,R_+U_+'male-old-minmuscle-minweight':.8},outfit='outfit_male_casualsuit03',shoes='shoes_shoes04',hair='hair_short01',skin='skin_old_caucasian_male_bare.jpg',split=up,seed=1),
 dead2=dict(weights={R_+'african-male-young':.6,R_+'african-male-old':.4,R_+U_+'male-young-averagemuscle-maxweight':.75},outfit='outfit_male_casualsuit06',flat=True,print_='stripes',shoes='shoes_shoes02',hair=None,skin='skin_middleage_african_male_bare.jpg',split=up,seed=2),
 dead3=dict(weights={R_+'asian-female-young':.6,R_+'asian-female-old':.4,R_+U_+'female-young-averagemuscle-minweight':.6},outfit='outfit_female_casualsuit01',flat=True,shoes='shoes_shoes05',hair='hair_ponytail01',skin='skin_middleage_asian_female_bare.jpg',body='body_female1605',split=up,seed=3),
 dead4=dict(weights={R_+'caucasian-male-old':.5,R_+'caucasian-male-young':.5,R_+U_+'male-old-averagemuscle-averageweight':1},outfit='outfit_male_worksuit01',shoes='shoes_shoes01',hair=None,skin='skin_middleage_caucasian_male_bare.jpg',split=lambda t,b:.40<t[0]<.68 and t[1]>.6,seed=4,extra=hat,print_='bands'),
 dead5=dict(weights={R_+'caucasian-male-old':1,R_+U_+'male-old-minmuscle-averageweight':1},outfit='outfit_male_elegantsuit01',shoes='shoes_shoes04',hair='hair_short04',skin='skin_old_caucasian_male_bare.jpg',split=up,seed=5,ragged=.7),
 dead6=dict(weights={R_+'caucasian-male-old':.6,R_+'caucasian-male-young':.4,R_+U_+'male-old-averagemuscle-averageweight':.9},outfit='outfit_male_casualsuit05',shoes='shoes_shoes02',hair='hair_short02',skin='skin_middleage_caucasian_male_bare.jpg',split=up,seed=8,ragged=.8),
 dead7=dict(weights={R_+'caucasian-female-old':.6,R_+'caucasian-female-young':.4,R_+U_+'female-old-averagemuscle-averageweight':.8},outfit='outfit_female_casualsuit01',flat=True,print_='front',shoes='shoes_shoes05',hair='hair_bob01',skin='skin_old_caucasian_female_bare.jpg',body='body_female1605',split=up,seed=9,ragged=.8),
 dead8=dict(weights={R_+'caucasian-male-old':.7,R_+'caucasian-male-young':.3,R_+U_+'male-old-minmuscle-maxweight':1.0},outfit='outfit_male_casualsuit01',print_='plaid',shoes='shoes_shoes01',hair=None,skin='skin_middleage_caucasian_male_bare.jpg',split=up,seed=10,extra=cap),
 dead9=dict(weights={R_+'african-female-young':.7,R_+'african-female-old':.3,R_+U_+'female-young-averagemuscle-averageweight':.8},outfit='outfit_female_casualsuit01',flat=True,print_='sleeves',shoes='shoes_shoes02',hair='hair_ponytail01',skin='skin_middleage_african_female_bare.jpg',body='body_female1605',split=up,seed=11,extra=pack),
 dead10=dict(weights={R_+'asian-male-young':.7,R_+'asian-male-old':.3,R_+U_+'male-young-averagemuscle-averageweight':.8},outfit='outfit_male_casualsuit01',flat=True,shoes='shoes_shoes02',hair='hair_short02',skin='skin_middleage_asian_male_bare.jpg',split=up,seed=12,extra=hood),
 runner=dict(weights={R_+'caucasian-male-young':1,R_+U_+'male-young-minmuscle-minweight':1},outfit='outfit_male_casualsuit04',flat=True,shoes='shoes_shoes02',hair='hair_short03',skin='skin_young_caucasian_male_bare.jpg',split=up,seed=6,ragged=1.5,jaw=17),
 brute=dict(weights={R_+'caucasian-male-young':.5,R_+'african-male-old':.5,R_+U_+'male-young-maxmuscle-maxweight':1.1},outfit='outfit_male_casualsuit06',flat=True,shoes='shoes_shoes02',hair=None,skin='skin_old_african_male_bare.jpg',split=up,seed=7,ragged=2.2,jaw=16,hands=(34,46,26)))
if __name__=='__main__':
    n=sys.argv[1]; import pickle; r=make(n,**KINDS[n]); pickle.dump(r,open('/tmp/dead_'+n+'.pkl','wb')); name,(V,I),(Vf,If),sheet,b=r
    for k,v,i in(('n',V,I),('f',Vf,If)):
        json.dump(dict(p=v['p'].round(4).ravel().tolist(),n=v['n'].round(3).ravel().tolist(),uv=v['uv'].round(5).ravel().tolist(),c=v['c'].round(3).ravel().tolist(),d=(v['d']%8).tolist(),part=v['t'].tolist(),i=i.tolist()),open(f'/tmp/{n}_{k}.json','w')); Image.fromarray((np.clip(sheet,0,1)*255).round().astype('u1'),'RGBA').save(f'/tmp/{n}_{k}.png')
