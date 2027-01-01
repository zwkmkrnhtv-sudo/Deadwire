# gear.py : what people carry. Everything is laid on the clothes that were hung before it, so nothing floats.
from wear import *
import wear
def seam_(q,k,deep=.0016): tint_(q,k,(.42,.41,.40)); q['h'][:]-=k*deep
MASK,HOOD,ARMOR,HELMET,CAP,VEST,PACK,GUARDS,SCARF,BAG,TOOL=18,19,20,4,3,6,7,10,12,15,21
lin_=lambda h:np.array([((v/255)/12.92 if v/255<=.04045 else ((v/255+.055)/1.055)**2.4) for v in(h>>16&255,h>>8&255,h&255)])
def bandana(s,color,part=MASK,tris=400,high=.018,dye=6):        # cloth over nose and chin, tied behind
    ex,ey=s.eye[0],s.eye[1]; who=lambda P,w:(w[:,2]>.25)&(P[:,1]<ey-high+.030*S(-P[:,2],-.09,.02)*0)&(P[:,1]>ey-.155)&(P[:,2]>-.03)
    o=headwrap(s,'bandana',who,lambda p:.013+.004*S(ey-.07-p[1],0,.05),smooth=14,after=4); finer(o,1); bumpy(o,30,.006,5,(1,.5,1)); lip(o,.004); t=tree(o,s.body); k=strap('knot',[(.085*math.sin(a),ey-.035-.012*abs(math.sin(a)),.03+.10*math.cos(a)) for a in np.linspace(1.1,2*math.pi-1.1,12)],.030,tree(s.body),thick=.005,off=.003); kn=glue('knots',ball((0,ey-.042,-.062),(.016,.014,.012)),tube('e',[(0,ey-.04,-.066),(.012,ey-.08,-.072),(.02,ey-.12,-.066)],(.009,.012,.004),6),tube('e',[(0,ey-.04,-.066),(-.014,ey-.075,-.070),(-.026,ey-.105,-.062)],(.009,.011,.004),6)); o=glue('bandana',o,k,kn)
    def pat(q): u=q['pos']*95; d=S(np.sin(u[:,0])*np.sin(u[:,1])*np.cos(u[:,2]*.5),.45,.6); tint_(q,d*.5,(1.7,1.65,1.55))
    return s.add(o,'cotton',lin_(color),dye=dye,part=part,tris=tris,far=50,bone=2,draw=pat,sharp=1.2)
def gasmask(s,color=0x2a2b28,glass=0x6a6a52,part=MASK,single=False):
    ex,ey,ez=s.eye; who=lambda P,w:(w[:,2]>.5)&(P[:,2]>.075)&(P[:,1]<ey+.045)&(P[:,1]>ey-.112)&(np.abs(P[:,0])<.078)
    o=headwrap(s,'rubber',who,lambda p:.015+.012*S(.05-abs(p[0]),0,.04)*S(ey-.02-p[1],0,.03),smooth=18,after=5); lip(o,.006); t=tree(o); rings=[];lens=[]
    for sd in(1,-1):
        c,n=snap(t,(sd*(ex+.002),ey-.002,ez+.06)); n=unit(n*[.55,.2,1]); rings.append(rod(c-n*.004,c+n*.012,.027,.025,18)); lens.append(rod(c+n*.002,c+n*.0135,.0205,.0205,18,False))
    c,n=snap(t,(0,ey-.072,ez+.10)); n=unit(V3([0,-.25,1])); snout=[rod(c-n*.012,c+n*.020,.030,.026,18),rod(c+n*.018,c+n*.026,.021,.021,16)]; cans=[]
    for sd in((1,) if single else (1,-1)):
        q,m=snap(t,(sd*.052,ey-.072,ez+.05)); m=unit(V3([sd*.85,-.30,.45])); cans+= [rod(q-m*.006,q+m*.012,.016,.016,12),rod(q+m*.010,q+m*.040,.030,.030,20),rod(q+m*.038,q+m*.043,.024,.024,16)]
    b=tree(s.body); st=[strap('s',[(.092*math.sin(a),y+.01*math.cos(a),.03+.11*math.cos(a)) for a in np.linspace(.9,2*math.pi-.9,14)],.014,b,thick=.003,off=.004) for y in(ey+.018,ey-.050)]
    s.add(o,'rubber',lin_(color),part=part,tris=620,far=0,bone=2,sharp=1.3); s.add(glue('rims',*rings,*snout),'metal',lin_(0x55564e),part=part,tris=230,far=60,bone=2); s.add(glue('lens',*lens),'glass',lin_(glass),part=part,tris=60,far=16,bone=2); s.add(glue('cans',*cans),'paint',lin_(0x5b6148),part=part,tris=210,far=40,bone=2); s.add(glue('mstraps',*st),'rubber',lin_(0x1f1e1c),part=part,tris=90,far=0,bone=2,sharp=.7)
def goggles(s,part=HELMET,up=.0,lens=0x5a4022,band_=0x4a3a28,t=None):
    ex,ey,ez=s.eye; t=t or s.tree(); b=strap('gs',[(.10*math.sin(a),ey+.004+up+.012*math.cos(a),.03+.125*math.cos(a)) for a in np.linspace(.55,2*math.pi-.55,18)],.022,t,thick=.004,off=.002); cups=[];gl=[]
    for sd in(1,-1):
        c,n=snap(t,(sd*(ex+.003),ey+up,ez+.08)); n=unit(n*[.5,.35,1]); cups.append(rod(c-n*.006,c+n*.018,.030,.027,18)); gl.append(rod(c+n*.008,c+n*.0195,.0215,.0215,18,False))
    br=snap(t,(0,ey+up,ez+.09),.008)[0]; cups.append(box((.022,.010,.010),br)); s.add(b,'leather',lin_(band_),part=part,tris=70,far=0,bone=2,sharp=.8); s.add(glue('cups',*cups),'leather',lin_(0x2c2620),part=part,tris=190,far=40,bone=2); s.add(glue('gl',*gl),'glass',lin_(lens),part=part,tris=50,far=16,bone=2)
def motorhelmet(s,color=0x7a3226,part=HELMET,stripe=0xc9b98c,face=False):       # an open helmet with a scratched shell
    c=(0,1.690,.040); o=ball(c,(.118,.140,.142),28,20,cutter=lambda m:(m[1]<-.52) or (m[2]>.32+.25*max(0,-m[1]) and m[1]<.40)); finer(o,1); lip(o,.014); t=tree(o); e=[]
    rim=strap('rim',[(.118*math.sin(a),1.690+.140*.33,.040+.142*math.cos(a)) for a in np.linspace(-1.15,1.15,16)],.016,t,thick=.007,off=-.001); pk=ball((0,1.735,.160),(.082,.010,.050),18,8); 
    def paint_(q):
        over_(q,band_(np.abs(q['x']),.016,.030,.002)*S(q['y'],1.70,1.71)*.9,lin_(stripe)); sc=noise(q['pos']*[1,6,1],45,8,2); over_(q,S(sc,.70,.73)*.8,(.42,.41,.39)); 
    s.add(glue('helmet',o,rim,pk),'paint',lin_(color),part=part,tris=430,far=90,bone=2,draw=paint_,sharp=1.2,wear=1.3); s.add(strap('chin',[(.085,1.66,.06),(.075,1.60,.075),(.035,1.563,.11),(0,1.556,.118),(-.035,1.563,.11),(-.075,1.60,.075),(-.085,1.66,.06)],.016,tree(s.body),off=.004),'leather',lin_(0x2c241c),part=part,tris=50,far=0,bone=2)
def beanie(s,color,part=CAP,dye=6,high=.0,roll=True,tris=260):
    ey=s.eye[1]; who=lambda P,w:(w[:,2]>.5)&(P[:,1]>ey+.034-.030*S(-P[:,2],-.06,.03)+high)
    o=headwrap(s,'beanie',who,lambda p:.012+.010*S(p[1],1.74,1.80),smooth=14,after=4); push_out(o,tree(s.body),.017); finer(o,1); bumpy(o,26,.006,4); lip(o,.006); objs=[o]; t=tree(s.body)
    if roll: objs.append(strap('roll',[(.11*math.sin(a),ey+.050-.030*(1-math.cos(a))/2+high,.03+.13*math.cos(a)) for a in np.linspace(0,2*math.pi,26,endpoint=False)],.040,t,thick=.013,off=.006,closed=True))
    def rib(q): a=np.arctan2(q['x'],q['z']-.03); r_=np.sin(a*58); q['h'][:]+=r_*.0012; tint_(q,S(-r_,.2,1)*.35,(.62,.6,.58))
    return s.add(glue('beanie',*objs),'wool',lin_(color),dye=dye,part=part,tris=tris,far=60,bone=2,draw=rib,sharp=1.1)
def tirepad(s,side,part=ARMOR,t=None,scale=1.):           # a shoulder guard cut from a tire
    t=t or s.tree(); a0=V3([side*.190,1.448,-.005]); n=12; m=7; P=[]
    for i in range(n):
        u=i/(n-1)*2-1
        for j in range(m): v=j/(m-1)*2-1; th=(.18+.62*(u+1)/2)*math.pi/2*1.35-.10; r=.098*scale; P.append(a0+np.array([side*(math.sin(th)*r*1.06-.030),math.cos(th)*r*.98-.045,v*.082*scale*(1-.10*u*u)]))
    o=turned(mesh('tire',P,[(i*m+j,i*m+j+1,(i+1)*m+j+1,(i+1)*m+j) for i in range(n-1) for j in range(m-1)])); md=o.modifiers.new('s','SOLIDIFY'); md.thickness=.014; md.offset=1; bakein(o); finer(o,1); turned(o)
    def tread(q): u=q['z']*62; w_=q['y']*75+np.abs(np.sin(u*.5))*1.5; g=S(np.sin(w_),.55,.8); q['h'][:]-=g*.006; tint_(q,g*.75,(.35,.34,.33)); tint_(q,S(np.abs(q['z']+.005),.070,.073)*.5,(1.5,1.45,1.4))
    w=s.weights(o,3 if side>0 else 5); w[:,1]=.45; w[:,3 if side>0 else 5]=.55; s.add(o,'rubber',lin_(0x34332f),part=part,tris=190,far=46,w=w,draw=tread,wear=1.4); b=tie('tb',(side*.13,1.50,.07),(side*.235,1.36,.055),.022,t,off=.004); c=tie('tb',(side*.13,1.50,-.06),(side*.235,1.36,-.055),.022,t,off=.004); s.add(glue('tbs',b,c),'leather',lin_(0x3a2b1d),part=part,tris=50,far=0,spread=2)
def signplate(s,part=ARMOR,t=None,kind='stop',at=(0,1.27,.14),size=(.25,.27)):       # a road sign beaten into a breastplate
    t=t or s.tree(); n=11; g=np.linspace(-1,1,n); c=V3(at); P=[]; top=[]
    for v in g:
        for u in g:
            q=c+[u*size[0]/2,v*size[1]/2,0]; h,m,_,_=t.ray_cast(Vector((q[0]*.9,q[1],.5)),Vector((0,0,-1)),.6); top.append(h[2] if h else 0)
    Z=np.array(top).reshape(n,n); Z=ndimage.maximum_filter(Z,5); Z=ndimage.gaussian_filter(Z,2.0)+.012
    def inside(u,v): return abs(u)+abs(v)<1.50
    for j,v in enumerate(g):
        for i,u in enumerate(g): k=min(1,1.50/max(1e-6,abs(u)+abs(v))); P.append([c[0]+u*k*size[0]/2,c[1]+v*k*size[1]/2,Z[j,i]-.02*(abs(u)**3)])
    o=turned(mesh('sign',P,[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(n-1) for i in range(n-1)])); bumpy(o,14,.010,6); md=o.modifiers.new('s','SOLIDIFY'); md.thickness=.005; md.offset=0; bakein(o); finer(o,1)
    def face(q):
        u=(q['x']-c[0])/size[0]*2; v=(q['y']-c[1])/size[1]*2; d=np.maximum(np.maximum(np.abs(u),np.abs(v)),(np.abs(u)+np.abs(v))/1.5); f=q['z']>0
        if kind=='stop': over_(q,(d>.86)*.9,(.62,.60,.55)); over_(q,band_(v,-.14,.14,.02)*(np.abs(u)<.62)*.9,(.66,.64,.58))
        elif kind=='hazard': k=S(np.sin((u+v)*9),-.05,.05); over_(q,k*.92,(.035,.033,.03))
        elif kind=='arrow': over_(q,((np.abs(u)<.12)&(v<.35)|(np.abs(u)<(.7-v)*.9)&(v>.25)&(v<.7))*.92,(.04,.038,.035)); over_(q,(d>.90)*.9,(.04,.038,.035))
        sc=noise(q['pos']*[1,3,1],55,3,2); rust=S(noise(q['pos'],22,4)+.25*S(d,.7,1),.58,.74); over_(q,S(sc,.70,.73)*.7,(.34,.33,.31)); over_(q,rust*.9,(.16,.065,.028)); q['r'][:]=.5+.4*rust
    w=np.zeros((len(points(o)),13)); w[:,1]=1; s.add(o,'paint',lin_(dict(stop=0x8f2a20,hazard=0xb98a24,arrow=0xb5872a)[kind]),part=part,tris=230,far=56,w=w,draw=face,sharp=1.3); st=[tie('a',(sd*.09,1.385,.13),(sd*.12,1.50,-.02),.030,t,off=.003) for sd in(1,-1)]+[tie('b',(sd*.12,1.20,.13),(sd*.17,1.18,-.03),.030,t,off=.003) for sd in(1,-1)]; s.add(glue('ss',*st),'leather',lin_(0x3f2e1f),part=part,tris=110,far=0,spread=2); bo=[ball((c[0]+u*size[0]*.36,c[1]+v*size[1]*.36,np.interp(0,[0],[Z[n//2+int(v*3),n//2+int(u*3)]])+.006),(.009,.009,.006),8,6) for u,v in((1,1),(-1,1),(1,-1),(-1,-1))]; s.add(glue('bolts',*bo),'metal',lin_(0x6a665e),part=part,tris=60,far=0,bone=1)
def backpack(s,part=PACK,color=0x5b5a42,dark=0x3a352a,size=(.27,.36,.15),roll=0x6b5a44,t=None,pots=False,y=1.22,dye=0):
    t=t or s.tree(); w_,h_,d_=size; back=min(snap(t,(x,yy,-.35),0,.5)[0][2] for x in(-.05,.05) for yy in(1.12,1.25,1.36)); z=back-d_/2+.006; bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.subdivide_edges(bm,edges=list(bm.edges),cuts=7,use_grid_fill=True)
    for v in bm.verts:
        x,yy,zz=v.co; k=1-.16*abs(x*2)**3*abs(zz*2)**2; v.co=Vector((x*w_*(1+.10*(0.5-yy))*k,yy*h_,zz*d_*(1+.22*(.35-yy))*(1-.10*abs(x*2)**2)))
    o=done(bm,(0,y,z)); finer(o,1); P=calm(relax(points(o),faces(o),7,.5),faces(o),2); setpoints(o,P); bumpy(o,11,.022,7); bumpy(o,34,.006,8); bt=tree(o); ob=[o]
    lid=panel('lid',(0,y+h_*.42,z-d_*.10),w_*.94,d_*1.05,bt,thick=.020,face=(0,1,-.28),flap=False,up=(0,0,1),puff=.3); pk=panel('fp',(0,y-h_*.14,z-d_*.5),w_*.66,h_*.42,bt,thick=.030,face=(0,0,-1),puff=.4); sd_=[panel('sp',(sd*w_*.5,y-h_*.16,z),d_*.66,h_*.44,bt,thick=.030,face=(sd,0,0),puff=.5) for sd in(1,-1)]
    s.add(glue('pack',o,lid,pk,*sd_),'canvas',lin_(color),part=part,tris=620,far=120,bone=1,dye=dye,wear=1.2)
    st=[strap('ps',[(sd*.085,y+h_*.40,back-.01),(sd*.095,1.475,-.05),(sd*.100,1.50,.0),(sd*.105,1.46,.07),(sd*.115,1.34,.13),(sd*.135,1.20,.11),(sd*.165,1.10,.02),(sd*.13,y-h_*.36,back)],.040,t,thick=.009,off=.002) for sd in(1,-1)]; st+= [strap('v',[(sd*w_*.27,y+h_*.47,z-d_*.05),(sd*w_*.27,y+h_*.40,z-d_*.55),(sd*w_*.27,y+h_*.05,z-d_*.62)],.020,bt,thick=.004,off=.018) for sd in(1,-1)]
    s.add(glue('pstraps',*st),'canvas',lin_(dark),part=part,tris=300,far=50,spread=2)
    if roll:
        r=tube('roll',[(-w_*.60,y+h_*.62,z+.01),(w_*.60,y+h_*.62,z+.01)],.058,14); bumpy(r,26,.010,3)
        def spiral(q): d=np.hypot(q['y']-(y+h_*.62),q['z']-(z+.01)); e=S(np.abs(q['x']),w_*.585,w_*.59); tint_(q,e*S(np.sin(d*520),.1,.5)*.6,(.4,.38,.36))
        s.add(r,'wool',lin_(roll),part=part,tris=90,far=30,bone=1,draw=spiral); s.add(glue('rs',*[strap('rs',[(sd*w_*.34,y+h_*.62+.07*math.cos(a),z+.01+.07*math.sin(a)) for a in np.linspace(0,2*math.pi,12,endpoint=False)],.018,tree(r),closed=True,thick=.004) for sd in(1,-1)]),'leather',lin_(0x3a2b1d),part=part,tris=60,far=0,bone=1)
    if pots:
        p=[ball((w_*.62,y-.02,z-.03),(.060,.050,.060),16,10,cutter=lambda m:m[1]>.5)]; s.add(glue('pots',*p),'metal',lin_(0x5d5a54),part=part,tris=110,far=24,bone=1)
def pouches(s,y,angles,t,size=(.075,.085),color=0x4a3c2a,part=0,bone=None,kind='leather',thick=.030):
    ob=[panel('po',(.20*math.sin(a),y,.01+.17*math.cos(a)),size[0],size[1],t,thick=thick,face=(math.sin(a),0,math.cos(a)),puff=.3) for a in angles]; return s.add(glue('pouches',*ob),kind,lin_(color),part=part,tris=70*len(angles),far=10*len(angles),bone=bone,spread=2)
def kneepads(s,t,part=GUARDS,color=0x2f2d2a,both=(1,-1),kind='rubber'):
    for sd in both:
        c=V3([sd*.100,.505,.07]); o=panel('kp',c,.115,.150,t,thick=.024,face=(sd*.10,0,1),flap=False,puff=.55,round_=.5); i=8 if sd>0 else 11; A_=np.linspace(0,2*math.pi,14,endpoint=False); st=[strap('ks',[(c[0]+.085*math.sin(a),yy,.01+.085*math.cos(a)) for a in A_],.022,t,closed=True,thick=.004,off=.001) for yy in(.535,.470)]
        w=np.zeros((len(points(o)),13)); w[:,i-1]=.45; w[:,i]=.55; s.add(o,kind,lin_(color),part=part,tris=90,far=22,w=w); s.add(glue('ks',*st),'canvas',lin_(0x2c261e),part=part,tris=90,far=0,spread=1)

def weldmask(s,part=MASK,up=False):       # a welder's shield with a narrow window
    ex,ey,ez=s.eye; n=17; m=15; P=[]
    for j in range(m):
        v=j/(m-1); y=ey+.095-v*.235; w=.112*(1-.34*max(0,v-.45)**1.3*1.6); 
        for i in range(n): a=(i/(n-1)*2-1)*1.32; P.append([math.sin(a)*w,y,.052+math.cos(a)*(.118-.018*max(0,v-.6))+.012*math.sin(v*math.pi)])
    o=turned(mesh('shield',P,[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(m-1) for i in range(n-1)])); md=o.modifiers.new('s','SOLIDIFY'); md.thickness=.006; md.offset=0; bakein(o); finer(o,1); t=tree(o); fr=panel('win',(0,ey+.006,.25),.108,.052,t,thick=.012,face=(0,0,1),flap=False,puff=.1,round_=.1)
    def face(q):
        y=q['y']; k=band_(np.abs(q['x']),-1,.040)*band_(y,ey-.011,ey+.022)*(q['z']>.12); over_(q,k,(.012,.014,.010)); q['r'][:]=np.where(k>.5,.12,q['r']); sc=noise(q['pos']*[1,2.5,1],60,4,2); over_(q,S(sc,.69,.73)*.8*(1-k),(.36,.35,.33))
        for sd,x0 in((1,.055),(-1,.055)): g=np.clip(1-np.abs((q['x']*sd-x0)-(y-(ey-.06))*.35)/.006,0,1)*band_(y,ey-.115,ey-.030)*(q['z']>.05); over_(q,g*.85*(.4+noise(q['pos'],60,8)),(.52,.48,.40))
    s.add(glue('shield',o,fr),'paint',lin_(0x3b3f3a),part=part,tris=300,far=70,bone=2,draw=face,sharp=1.3,wear=1.4); b=tree(s.body); s.add(glue('ws',strap('w',[(.098*math.sin(a),ey+.050-.01*math.cos(a),.03+.118*math.cos(a)) for a in np.linspace(.9,2*math.pi-.9,14)],.022,b,off=.005),strap('w',[(.10*math.cos(a),1.70+.12*math.sin(a),.03) for a in np.linspace(.15,math.pi-.15,12)],.020,b,off=.005)),'leather',lin_(0x2c231a),part=part,tris=80,far=0,bone=2)
def cloak(s,color,part=0,low=.78,hoodon=True,tatter=True,dye=2,kind='wool'):       # a torn cloak that lies on the shoulders
    t=s.tree(); n=46; rings=15; P=[]
    for j in range(rings):
        v=j/(rings-1)
        for i in range(n):
            a=i/n*2*math.pi; r=.085+.20*v**.62; y=1.525-.03*v-(1.52-low)*max(0,v-.28)**1.25*1.3; P.append([math.sin(a)*r*1.18,max(y,low),math.cos(a)*r*.92+.0])
    F=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(rings-1) for i in range(n)]; o=turned(mesh('cloak',P,F)); drop(o,lambda c:c[2]>0 and abs(c[0]-.045*(1.5-c[1])*2)<.012+.16*max(0,1.42-c[1])); P=points(o); lift=P.copy()
    for i,p in enumerate(P):
        c,m,_,d=t.find_nearest(Vector(p),.3)
        if c is not None and (Vector(p)-c).dot(m)<.02: lift[i]=np.array(c+m*.02)
    setpoints(o,lift); finer(o,1); q=points(o); q0=q.copy(); q0[:,1]=(q0[:,1]-1.5)*1.04+1.5; hang(o,s.under,frames=46,wider=.05,rest=q0,pin=S(q[:,1],1.505,1.525),bendy=.5,mass=.5,damp=8); finer(o,1)
    if tatter:
        rn=noise(points(o)*[1,0,1],18,5,2); 
        P=points(o); ang=np.arctan2(P[:,0],P[:,2]); edge=P[:,1]; lowest=low+.02; cutl=lowest+.16*S(noise(np.c_[np.sin(ang),np.cos(ang),ang*0],6,3,3),.42,.75); ok=P[:,1]>cutl; drop_idx(o,~ok)
    lip(o,.005); s.layer(o); w=s.weights(o,None,10); w[:,1]+= .6*S(1.3-points(o)[:,1],0,.3)*1; w/=w.sum(1,keepdims=True)
    def frayed(q): tint_(q,S(noise(q['pos']*[1,.3,1],40,9,2),.55,.7)*S(1.05-q['y'],0,.25)*.5,(.55,.52,.48))
    s.add(o,kind,lin_(color),dye=dye,part=part,tris=900,far=210,w=w,draw=frayed,dirt=1.3); return o
def drop_idx(o,bad):
    P=points(o); bones=getw(o); F=[f for f in faces(o) if not any(bad[i] for i in f)]; use=sorted({i for f in F for i in f}); new={v:i for i,v in enumerate(use)}; m=bpy.data.meshes.new(o.name); m.from_pydata([tuple(P[i]) for i in use],[],[tuple(new[i] for i in f) for f in F]); m.polygons.foreach_set('use_smooth',[True]*len(m.polygons)); o.data=m
    if bones is not None: putw(o,bones[use])
def satchel(s,t,color=0x5b4a34,part=BAG,side=-1,cross=False,size=(.25,.20,.085),y=.93,kind='canvas'):
    c=V3([side*(.245+size[2]/2),y,.015]); bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.subdivide_edges(bm,edges=list(bm.edges),cuts=5,use_grid_fill=True)
    for v in bm.verts: x,yy,zz=v.co; v.co=Vector((x*size[2]*(1+.25*(.3-yy)),yy*size[1],zz*size[0]*(1+.10*(.2-yy))))
    o=done(bm,c); finer(o,1); P=calm(relax(points(o),faces(o),6,.5),faces(o),2); setpoints(o,P); bumpy(o,14,.016,4); bt=tree(o); fl=panel('fl',c+[side*size[2]*.5,.035,0],size[0]*.98,size[1]*.72,bt,thick=.010,face=(side,0,0),flap=False,puff=.1)
    def mark(q):
        if cross: u=q['z']-c[2]; v=q['y']-(c[1]+.03); k=(((np.abs(u)<.016)&(np.abs(v)<.048))|((np.abs(v)<.016)&(np.abs(u)<.048)))*(q['x']*side>c[0]*side+.02); over_(q,(np.hypot(u,v)<.068)*(q['x']*side>c[0]*side+.02)*.85,(.50,.48,.42)); over_(q,k*.9,(.045,.20,.085))
    w=np.zeros((1,13)); s.add(glue('satchel',o,fl),kind,lin_(color),part=part,tris=300,far=70,bone=0,draw=mark); b=strap('bs',[(side*.235,y+.10,.05),(side*.16,1.14,.13),(0,1.30,.16),(-side*.09,1.44,.10),(-side*.105,1.50,.0),(-side*.08,1.44,-.09),(0,1.28,-.14),(side*.14,1.12,-.10),(side*.235,y+.10,-.03)],.034,t,thick=.005,off=.003); s.add(b,'canvas',lin_(0x3a2e20),part=part,tris=170,far=36,spread=2)
def quiver(s,t,part=BAG):
    a,b=V3([.10,1.06,-.17]),V3([-.11,1.50,-.20]); d=unit(b-a); ob=[rod(a,b,.046,.056,16)]; ar=[]
    for i in range(7): k=i*2.4; p=b+np.cross(d,[0,0,1])*.022*math.sin(k)+np.array([0,0,.022*math.cos(k)]); e=p+d*(.13+.03*math.sin(i*5)); ar.append(rod(p-d*.05,e,.0035,.0035,5,False)); ar.append(box((.004,.045,.020),e-d*.03,frame(d,V3([math.sin(k),0,math.cos(k)])),0))
    s.add(glue('quiver',*ob),'leather',lin_(0x4a3322),part=part,tris=90,far=30,bone=1); s.add(glue('arrows',*ar),'wool',lin_(0x8a7c62),part=part,tris=150,far=20,bone=1,dirt=.4); s.add(strap('qs',[(-.10,1.47,-.11),(-.10,1.50,.0),(-.07,1.42,.11),(.05,1.25,.16),(.16,1.10,.09),(.15,1.06,-.08)],.032,t,off=.003),'leather',lin_(0x35261a),part=part,tris=110,far=24,spread=2)
def brimhat(s,color,part=CAP,brim=.085,crown=.085,kind='leather',dye=0,droop=.018):
    ex,ey,_=s.eye; y=ey+.055; n=40; P=[]; pr=[(0,crown+.004),(.45,crown+.006),(.78,crown),(.93,crown*.80),(1.0,crown*.35),(1.03,.004),(1.10,-.002)]+[(1.10+brim/.10*k,-.002+.006*k-droop*k*k) for k in(.3,.6,.9,1.0)]
    for r,h in pr:
        for i in range(n): a=i/n*2*math.pi; P.append([math.sin(a)*.098*r,y+h-.012*(-math.cos(a))*.6+(.014*abs(math.sin(a))**2*max(0,r-1.1)*3),.033+math.cos(a)*.120*(r if r<1.1 else 1.10+(r-1.10)*.85)])
    o=turned(mesh('hat',P,[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(pr)-1) for i in range(n)])); md=o.modifiers.new('s','SOLIDIFY'); md.thickness=.004; md.offset=0; P=points(o); q=P.copy(); setpoints(o,P); push_out(o,tree(s.body),.021); d=points(o); k=S(P[:,1],y-.004,y+.006); setpoints(o,P+(d-P)*k[:,None]); bakein(o); finer(o,1); bumpy(o,16,.010,6); b=strap('hb',[(.105*math.sin(a),y+.016+.007*math.cos(a),.033+.128*math.cos(a)) for a in np.linspace(0,2*math.pi,24,endpoint=False)],.020,tree(o),closed=True,thick=.002,off=.001); s.add(o,kind,lin_(color),part=part,tris=420,far=90,bone=2,dye=dye); s.add(b,'leather',lin_(0x2a2018),part=part,tris=50,far=0,bone=2)
def flatcap(s,color,part=CAP,dye=6,bill=True):
    ex,ey,_=s.eye; o=ball((0,ey+.068,.030),(.108,.062,.136),26,14,cutter=lambda m:m[1]<-.30); push_out(o,tree(s.body),.021); finer(o,1); bumpy(o,18,.008,3); lip(o,.006); ob=[o]
    if bill:
        P=[];n=15
        for j,k in enumerate((0,.5,1.)):
            for i in range(n): a=(i/(n-1)*2-1)*.95; P.append([math.sin(a)*(.100+.010*k),ey+.050-.016*k,.030+math.cos(a)*(.128+.062*k*math.cos(a)**.5)])
        v=turned(mesh('bill',P,[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(2) for i in range(n-1)])); md=v.modifiers.new('s','SOLIDIFY'); md.thickness=.006; bakein(v); finer(v,1); ob.append(v)
    def parts(q): a=np.arctan2(q['x'],q['z']-.03); seam_(q,np.clip(1-np.abs(np.sin(a*3))/.05,0,1)*(q['y']>ey+.07)*.6,.0008)
    s.add(glue('cap',*ob),'canvas',lin_(color),dye=dye,part=part,tris=260,far=60,bone=2,draw=parts)
def glasses(s,part=MASK):
    ex,ey,ez=s.eye; ob=[];g=[]
    for sd in(1,-1):
        c=V3([sd*ex,ey-.002,ez+.026]); ob.append(tube('g',[c+[.021*math.cos(a),.017*math.sin(a),-.003*abs(math.cos(a))] for a in np.linspace(0,2*math.pi,18)],.0018,5)); ob.append(tube('a',[(sd*(ex+.021),ey+.002,ez+.022),(sd*.078,ey+.004,ez-.02),(sd*.084,ey-.002,.025)],.0016,5))
    ob.append(tube('b',[(ex-.020,ey+.004,ez+.028),(0,ey+.009,ez+.032),(-ex+.020,ey+.004,ez+.028)],.0018,5)); s.add(glue('glasses',*ob),'metal',lin_(0x35322e),part=part,tris=170,far=0,bone=2,sharp=.6,dirt=0)
def sleeveroll(s,name,y,t,kind,color,dye=2,wide=.045):
    ob=[]
    for i,sd in((3,1),(5,-1)):
        a=np.array(JOINTS[i][:3]);b=np.array(JOINTS[i+1][:3]); c=a+(b-a)*((a[1]-y)/(a[1]-b[1])) if y>b[1] else b+np.array([sd*.006,-.262,.012])*((b[1]-y)/.262); ob.append(strap('sr',[c+[.085*math.sin(k),.006*math.sin(k*2),.085*math.cos(k)] for k in np.linspace(0,2*math.pi,18,endpoint=False)],wide,t,closed=True,thick=.010,off=.002,round_=True))
    o=glue(name,*ob); bumpy(o,38,.007,5); return s.add(o,kind,color,dye=dye,tris=130,far=30,spread=1)
def toolbelt(s,t,part=0):
    be,bu=belt(s,y=.985,wide=.050,t=t); s.add(be,'leather',lin_(0x4a3422),part=part,tris=110,far=26,spread=2); s.add(bu,'metal',lin_(0x8a8271),part=part,tris=36,far=0,bone=0); pouches(s,.935,(1.35,-1.3,-2.0),t,size=(.105,.125),color=0x5a4028,part=part,thick=.040); c=snap(t,(.20,.93,-.06),.03)[0]
    s.add(glue('hammer',rod(c+[0,-.17,0],c+[0,.07,0],.011,.011,8),box((.030,.030,.095),c+[0,.075,0],None,.006)),'metal',lin_(0x55504a),part=part,tris=70,far=14,bone=0)

def beard(s,color,long=.014):       # grows from the jaw, leaves the mouth free
    ex,ey,_=s.eye
    def who(P,w): x,y,z=np.abs(P[:,0]),P[:,1],P[:,2]; lip_=(x<.027)&(np.abs(y-(ey-.073))<.0085); return (w[:,2]>.3)&(y<ey-.050-.25*np.clip(x-.035,0,.1)*(z>.06)+.6*np.clip(.075-z,0,.05))&(y>ey-.140)&(z>.018)&~lip_&~((x<.014)&(y>ey-.056))
    o=headwrap(s,'beard',who,lambda p:long+.010*S(ey-.095-p[1],0,.03),smooth=6,after=2); finer(o,2); bumpy(o,75,.018,3,(1,.35,1)); bumpy(o,26,.016,5,(1,.5,1)); lip(o,.008); s.add(o,'hair',lin_(color),dye=5,part=1,tris=230,far=60,bone=2,dirt=.3)
def bun(s,color,up=.058,back=.13,size=(.044,.042,.038)):
    c,n=snap(tree(s.body),(0,s.eye[1]+up,-back)); o=ball(c+n*size[2]*.75,size,18,12); bumpy(o,46,.02,2); s.add(o,'hair',lin_(color),dye=5,part=1,tris=80,far=24,bone=2,dirt=.2)
