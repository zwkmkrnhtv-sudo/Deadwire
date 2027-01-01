# dead_ones.py : the infected. People who wore these clothes on the last day they were themselves.  dead_ones.py d1 : builds one
import sys; from raiders import *; import raiders
NF='nose/'; HOLLOW={EX+'eyebrows-left-down':.3,EX+'eyebrows-right-down':.3}
def infected(name,w,skin,tone,jaw=13,hands_=(30,42,24),iris=(.42,.42,.36),tall=1.80,hair=None,thick=.008,seed=1,arm=1.20,leg=.50,old=.6):
    b=Body({**{(k if '/' in k else (U+k if k.split('-')[0] in('male','female') else R+k)):v for k,v in w.items()},**HOLLOW},tall=tall,hands=hands_,jaw=jaw); s=Person(name,b); s.iris=iris; s.light=.66; s.lightfar=.75; s.size=768; s.seed=seed
    head(s,skin,tone,stubble=.3 if 'female' not in skin else 0,brow=(.07,.055,.04),grime=.9,old=old,tris=1000); q=s.pieces[-2]; face=q['draw']
    def sunken(q):
        face(q); x,y,z=np.abs(q['x']),q['y'],q['z']; ex,ey=s.eye[0],s.eye[1]; f=S(z,.04,.08); sock=np.clip(1-np.hypot((x-ex)/.030,(y-ey+.004)/.023),0,1)*f; tint_(q,np.clip(sock*1.7,0,1),(.30,.24,.23)); ch=np.clip(1-np.hypot((x-.052)/.022,(y-(ey-.062))/.034),0,1)*f; tint_(q,np.clip(ch*1.5,0,1),(.55,.48,.46)); q['h'][:]-=ch*.003+sock*.003
        m=np.clip(1-np.hypot(x/.040,(y-(ey-.098))/.040),0,1)*f; over_(q,S(m*(.6+.8*noise(q['pos']*[2,.6,1],55,seed)),.35,.62)*.85,(.030,.016,.012)); v=np.abs(noise(q['pos']*[1,.6,1],34,seed+5,3)-.5); tint_(q,np.clip(.022-v,0,.022)/.022*.55,(.55,.50,.56))
    q['draw']=sunken; hands(s,tone,y=arm); s.pieces[-1]['tris']=900; 
    o=skinpart(s,'shins',(b.W13[:,7:13].sum(1)>.5)&(b.P[:,1]<leg)&(b.P[:,1]>.07)); s.add(o,'skin',tone,tris=240,far=50,dirt=1.6); 
    if hair is not None: h=scalp(s,thick=thick,lumps=.03,seed=seed); s.add(h,'hair',hx(hair),dye=5,tris=330,far=80,bone=2,dirt=.8)
    return s
def rag(o,deep=.10,seed=1,f=16):      # hems hang in tatters
    P=points(o); arm=np.abs(P[:,0])>.19; low=np.zeros(len(P)); 
    for k in(0,1):
        for a in(True,False):
            m=(P[:,0]>0)==bool(k); m=m&(arm==a); 
            if m.any(): low[m]=P[m][:,1].min()
    ang=noise(np.c_[P[:,0],P[:,1]*.25,P[:,2]],f,seed,3); ang2=noise(np.c_[P[:,0],P[:,1]*.1,P[:,2]],f*3,seed+3,2); drop_idx(o,P[:,1]<low+deep*S(ang*.7+ang2*.3,.40,.72)); smoothrim(o,2); lip(o,.005); return o
def holes(seed,much=.0,hide=1.44):           # where the cloth is gone you see what is under it
    def d(q):
        n=noise(q['pos']*[1,1.5,1],15,seed,3)*.8+noise(q['pos'],4,seed+8,2)*.2; m=S(hide-q['y'],0,.04); a=S(n,.655-much,.69-much)*m; fray=S(n,.62-much,.655-much)*m; tint_(q,fray*(1-a),(1.25,1.2,1.15)); over_(q,a*.9,(.19,.155,.125)); q['h'][:]-=a*.004
    return d
def blotch(seed,k=1.):            # old stains, long dry
    def d(q):
        n=noise(q['pos'],8,seed+20,4); c=S(q['y'],1.0,1.35)*S(q['z'],0,.08); over_(q,S(n+.10*c,.60,.72)*.55*k,(.135,.095,.070)); g=S(noise(q['pos'],5,seed+30,3),.45,.75); tint_(q,g*.5*k,(.55,.50,.42))
    return d
def stripes(c,f=60,part=.0):
    def d(q): over_(q,S(np.sin(q['y']*f),part,part+.12)*.85,c)
    return d
def low_(s,tc,kind='denim',loose=.75,ragged=.14,low=.16,seed=1,boot=.13,bc=0x3a2e25,dr=None):
    tr=trousers(s,loose=loose,bunch=False,low=low,frames=26); rag(tr,ragged,seed); bt,la,cu=boots(s,high=boot if boot>.12 else .13,fat=.009); s.add(tr,kind,hx(tc),dye=3,tris=930,far=190,draw=both(trouserline,holes(seed+1),blotch(seed),*( [dr] if dr else [])),wear=1.5,dirt=1.6); s.add(bt,'leather',hx(bc),dye=4,tris=420,far=100,dirt=1.6); return tr
def up_(s,name,color,kind='cotton',dye=2,tris=1000,hem=.95,wrist=1.0,loose=.9,base=.014,open_=None,deep=.10,seed=1,dr=(),bites=True,frames=26,**k):
    o=top(s,name,hem=hem,wrist=wrist,loose=loose,base=base,open_=open_,rib=False,frames=frames,longer=k.pop('longer',1.07),**k); rag(o,deep,seed); s.add(o,kind,hx(color),dye=dye,tris=tris,far=int(tris*.2),draw=both(*dr,*([holes(seed)] if bites else []),blotch(seed+1)),wear=1.4,dirt=1.5,skirt=(.99,.66) if k.get('skirt') else None); return o
def d1():     # an old man in a cardigan
    s=infected('dead1',{'caucasian-male-old':.8,'caucasian-male-young':.2,'male-old-minmuscle-minweight':.8,'male-old-averagemuscle-minweight':.2},'skin_old_caucasian_male_bare.jpg',(.36,.30,.23),hair=0x6a655c,seed=1); low_(s,0x4a4438,'wool',seed=1,bc=0x3a2a20)
    up_(s,'shirt',0x9a927f,dye=0,tris=330,hem=.97,base=.012,seed=2,deep=.04); up_(s,'coat',0x5f5a48,'wool',hem=.93,wrist=.96,base=.022,open_=.055,seed=3); return s
def d2():     # a heavy man in a striped shirt
    s=infected('dead2',{'african-male-young':.6,'african-male-old':.4,'male-young-averagemuscle-maxweight':1},'skin_middleage_african_male_bare.jpg',(.17,.125,.090),hair=0x17130f,thick=.005,seed=2); low_(s,0x3c4652,seed=5); up_(s,'shirt',0x6a6a5a,hem=.93,wrist=1.16,loose=1.1,base=.016,seed=6,dr=(stripes((.05,.05,.05)),)); return s
def d3():     # a young woman in a hooded jacket
    s=infected('dead3',{'asian-female-young':.7,'asian-female-old':.3,'female-young-averagemuscle-minweight':.8,'female-young-averagemuscle-averageweight':.2},'skin_middleage_asian_female_bare.jpg',(.38,.31,.24),hair=0x17120f,thick=.010,seed=3); low_(s,0x3f444c,seed=9,loose=.55)
    up_(s,'shirt',0x8f8778,dye=0,tris=300,hem=.98,base=.011,seed=10,deep=.05); up_(s,'coat',0x5a4a52,'fleece',hem=.95,wrist=.93,base=.020,open_=.030,seed=11); c=cowl(s,'hood',y=1.47,fat=.028,rolls=2); s.add(c,'fleece',hx(0x5a4a52),dye=2,tris=200,far=50,spread=3)
    pt=tube('tail',[(0,1.770,-.06),(.01,1.750,-.10),(.02,1.670,-.118),(.01,1.570,-.125)],[.018,.028,.022,.006],8); bumpy(pt,60,.02,2,(1,.3,1)); s.add(pt,'hair',hx(0x17120f),dye=5,tris=110,far=30,bone=2); return s
def hardhat(s,color=0x9a7a2a):
    ex,ey,_=s.eye; o=ball((0,ey+.052,.030),(.118,.098,.146),28,18,cutter=lambda m:m[1]<-.06); rib=tube('rb',[(0,ey+.052+.101*math.sin(a),.030+.150*math.cos(a)) for a in np.linspace(.25,math.pi-.25,16)],.009,6); br=[]; n=36
    for r,h in((1.0,.0),(1.13,-.008)):
        for i in range(n): a=i/n*2*math.pi; f=1+.13*max(0,math.cos(a))**2*(r>1); br.append([math.sin(a)*.118*r,ey+.046+h,.030+math.cos(a)*.146*r*f])
    b=turned(mesh('br',br,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)])); md=b.modifiers.new('s','SOLIDIFY'); md.thickness=.005; bakein(b); s.add(glue('hat',o,rib,b),'paint',hx(color),dye=6,part=CAP,tris=420,far=90,bone=2,wear=1.6)
def hivis(s,seed,color=0x9a6a22):
    def tape(q): y=q['y']; k=np.maximum(band_(y,1.10,1.15),band_(y,1.22,1.27)); k=np.maximum(k,band_(np.abs(q['x']),.095,.135)*(y>1.27)); over_(q,k*.9,(.42,.42,.38))
    o=top(s,'vest',hem=.98,neck=1.49,base=.026,loose=.8,wrist=9,longer=1.04,wider=.03,open_=.040,rib=False,cutout=lambda c:abs(c[0])>.178+.03*(c[1]<1.30),frames=20); rag(o,.07,seed); s.add(o,'nylon',hx(color),dye=6,tris=620,far=120,draw=both(tape,holes(seed),blotch(seed)),wear=1.3,dirt=1.7)
def d4():     # somebody from the building site
    s=infected('dead4',{'caucasian-male-old':.5,'caucasian-male-young':.5,'male-old-averagemuscle-averageweight':.6,'male-young-maxmuscle-averageweight':.4},'skin_middleage_caucasian_male_bare.jpg',(.37,.28,.20),hair=0x3a2c20,seed=4); low_(s,0x54503f,'canvas',seed=13,boot=.24,bc=0x5a4028); up_(s,'shirt',0x4a5660,hem=.95,wrist=.96,seed=14); hivis(s,15); hardhat(s); be,bu=belt(s,y=1.0); s.add(be,'leather',hx(0x35261a),tris=90,far=20,spread=2); return s
def d5():     # he came from the office
    s=infected('dead5',{'caucasian-male-old':1,'male-old-minmuscle-averageweight':1},'skin_old_caucasian_male_bare.jpg',(.39,.32,.25),hair=0x8a857a,thick=.006,seed=5); low_(s,0x3a3a3c,'wool',seed=17,bc=0x1f1a17); up_(s,'shirt',0xa8a294,dye=0,tris=330,hem=.98,base=.012,seed=18,deep=.03); up_(s,'coat',0x42444a,'wool',hem=.92,wrist=.92,base=.022,open_=.050,seed=19,deep=.06,dr=(coatline,))
    t=s.tree(); c=collar(s,y=1.497,high=.040,t=t); s.add(c,'cotton',hx(0xa8a294),tris=100,far=24,spread=2); tb=strap('tie',[(.012,1.475,.11),(.02,1.38,.15),(.0,1.25,.17),(-.03,1.12,.17)],.050,t,thick=.005,off=.004,taper=lambda u:.55+.5*u); s.add(tb,'nylon',hx(0x6a2c28),dye=6,tris=70,far=16,spread=2); return s
def d6():     # a man in a quilted waistcoat
    s=infected('dead6',{'caucasian-male-old':.5,'caucasian-male-young':.5,'male-old-averagemuscle-averageweight':.9,'male-old-averagemuscle-maxweight':.1},'skin_middleage_caucasian_male_bare.jpg',(.36,.27,.20),hair=0x4a3626,thick=.010,seed=6); low_(s,0x4a5058,seed=21); up_(s,'shirt',0x6a4a3a,dye=0,hem=.94,wrist=.95,tris=800,seed=22,dr=(plaid((.5,.48,.45),(1.5,1.4,1.2)),))
    def quilt(q): k=np.abs(((q['y']*12)%1)-.5); q['h'][:]+=-(S(-k,-.06,0))*.006; tint_(q,S(-k,-.025,0),(.45,.45,.45))
    o=top(s,'vest',hem=.97,neck=1.50,base=.034,loose=.9,wrist=9,longer=1.03,wider=.03,open_=.050,rib=False,cutout=lambda c:abs(c[0])>.180+.03*(c[1]<1.30),frames=20); rag(o,.05,23); s.add(o,'nylon',hx(0x4a5648),dye=2,tris=620,far=120,draw=both(quilt,holes(23),blotch(23)),dirt=1.5); beard(s,0x4a3626,.010); return s
def d7():     # an old woman in a long coat
    s=infected('dead7',{'caucasian-female-old':.8,'caucasian-female-young':.2,'female-old-averagemuscle-averageweight':.9,'female-old-averagemuscle-minweight':.1},'skin_old_caucasian_female_bare.jpg',(.40,.33,.27),hair=0x8f8a80,thick=.016,seed=7); low_(s,0x4a4248,'wool',seed=25); up_(s,'shirt',0x7f7a68,dye=0,tris=300,hem=.98,base=.012,seed=26,deep=.03)
    up_(s,'coat',0x6a5348,'wool',hem=1.02,wrist=.95,base=.024,open_=.060,seed=27,deep=.12,longer=1.04,frames=36,tris=1300,skirt=(.66,.05,11,1.07,.95)); return s
def d8():     # a big man in a checked shirt and a cap
    s=infected('dead8',{'caucasian-male-old':.6,'caucasian-male-young':.4,'male-old-averagemuscle-maxweight':1},'skin_middleage_caucasian_male_bare.jpg',(.39,.28,.21),hair=0x3a2c20,thick=.005,seed=8); low_(s,0x46505c,seed=29); up_(s,'under',0xa49c88,dye=0,tris=300,hem=.96,base=.012,seed=30,deep=.03,frames=20); up_(s,'shirt',0x7a3b2e,hem=.90,wrist=1.0,base=.022,loose=1.1,open_=.075,seed=31,dr=(plaid((.4,.36,.36),(1.7,1.5,1.2)),)); flatcap(s,0x4a5344); beard(s,0x3a2c20,.008); return s
def d9():     # a woman in a blouse, a jacket tied around her hips
    s=infected('dead9',{'african-female-young':.7,'african-female-old':.3,'female-young-averagemuscle-averageweight':1},'skin_middleage_african_female_bare.jpg',(.175,.125,.092),hair=0x14100d,thick=.016,seed=9); low_(s,0x3c444c,seed=33,loose=.6,low=.30,ragged=.20); up_(s,'shirt',0x8a6a5a,hem=.95,wrist=1.12,loose=1.0,base=.016,seed=34); t=s.tree()
    a=strap('jk',[(.20*math.sin(a),1.015-.03*math.cos(a),.16*math.cos(a)) for a in np.linspace(0,2*math.pi,24,endpoint=False)],.07,s.torso(),thick=.014,closed=True,off=.003,round_=True); bumpy(a,24,.02,4); j=[tube('sl',[(sd*.02,1.0,.17),(sd*.05,.90,.17),(sd*.06,.76,.165)],[.022,.028,.024],8) for sd in(1,-1)]; s.add(glue('tied',a,*j),'denim',hx(0x4a5058),dye=6,tris=260,far=60,bone=0); bun(s,0x14100d,up=.06); return s
def d10():    # a student in a hooded sweater, still wearing the bag
    s=infected('dead10',{'asian-male-young':.8,'asian-male-old':.2,'male-young-averagemuscle-averageweight':.6,'male-young-averagemuscle-minweight':.4},'skin_middleage_asian_male_bare.jpg',(.36,.28,.21),hair=0x14110e,thick=.014,seed=10); low_(s,0x35383c,'canvas',seed=37,loose=.9); up_(s,'coat',0x4f5d68,'fleece',hem=.94,wrist=.92,loose=1.1,base=.020,seed=38,dr=(hoodieline,)); c=cowl(s,'hood',y=1.475,fat=.032,rolls=2); s.add(c,'fleece',hx(0x4f5d68),dye=2,tris=220,far=50,spread=3); backpack(s,part=CAP,color=0x5a4438,size=(.25,.34,.12)); return s
def run_():   # young, thin and fast
    s=infected('runner',{'caucasian-male-young':1,'male-young-minmuscle-minweight':.7,'male-young-averagemuscle-minweight':.3},'skin_young_caucasian_male_bare.jpg',(.40,.30,.23),jaw=17,hair=0x2a2018,thick=.007,seed=11,leg=.60); low_(s,0x35383a,'nylon',seed=41,loose=.6,low=.34,ragged=.24,dr=lambda q:over_(q,band_(np.arctan2(np.abs(q['x'])-.09,q['z']+.0),1.25,1.75,.05)*(q['y']>.2)*.8,(.45,.43,.40))); up_(s,'shirt',0x6a5a4a,hem=.97,wrist=1.20,loose=.6,base=.011,seed=42,deep=.16); return s
def big_():   # the big one: everything he wears is too small
    s=infected('brute',{'caucasian-male-young':.5,'african-male-old':.5,'male-young-maxmuscle-maxweight':1.15},'skin_old_african_male_bare.jpg',(.27,.20,.15),jaw=14,hands_=(34,46,26),seed=12,arm=1.30,leg=.60); low_(s,0x46423a,'canvas',seed=45,loose=.6,low=.30,ragged=.22,boot=.20,bc=0x2c2420); up_(s,'shirt',0x6a5a4c,hem=.98,wrist=1.24,loose=.4,base=.011,seed=46,deep=.18); t=s.tree()
    nb=skinpart(s,'neckbase',(s.b.P[:,1]>1.475)&(s.b.P[:,1]<1.60)&(np.abs(s.b.P[:,0])<.24)); Q=points(nb); Q=Q-normals(Q,faces(nb))*.006; setpoints(nb,Q); s.add(nb,'skin',(.15,.108,.080),tris=150,far=30,dirt=1.5)
    t=s.torso()
    ap=panel('apron',(0,1.02,.25),.40,.66,t,thick=.007,face=(0,0,1),flap=False,puff=.05,n=19,round_=.1,off=.005); st=[strap('a',[(.30*math.sin(a),1.06,.27*math.cos(a)) for a in np.linspace(0,2*math.pi,26,endpoint=False)],.040,t,off=.003,closed=True)]+[strap('b',[(sd*.14,1.33,.24),(sd*.13,1.45,.14),(sd*.10,1.52,.0),(0,1.38,-.20)],.040,t,off=.003) for sd in(1,-1)]
    s.add(glue('apron',ap,*st),'leather',hx(0x4a3020),noarm=True,tris=560,far=130,spread=4,skirt=(1.0,.66),draw=blotch(47),dirt=1.6,wear=1.5); wr=glue('wraps',*[wraps(s,i,1.06,.93,4,.045,(points(s.body),faces(s.body)),seed=i,r=.12) for i in(4,6)]); s.add(wr,'cotton',hx(0x7a705c),tris=420,far=80,spread=1,dirt=1.8); s.light=.9; s.size=1024; return s
# ---- what companions wear. One kit that fits everybody: each piece is shown or not.
LINK,DRIVE,FRAME,GRIP,WORK,SENSOR,SCOUT,HAULER,CARGO,GUARD,TEAM=0,1,3,4,5,6,7,8,9,10,11
IRON,ZINC,LEATHER_,WEB=0x4a4c49,0x6c6e6e,0x3a2b1e,0x75603a
def bolts(s,spots,t,part,bone=1,r=.009): s.add(glue('bolts',*[ball(snap(t,p,.002)[0],(r,r,r*.8),8,5) for p in spots]),'metal',hx(0x8a8880),part=part,tris=14*len(spots),far=0,bone=bone,dirt=.5)
def light_(s,at,part,bone,r=.012): s.add(ball(at,(r,r,r),10,6),'glass',(.5,.5,.5),dye=6,part=part,tris=36,far=16,bone=bone,glow=1,dirt=0); s.pieces[-1]['draw']=lambda q:over_(q,np.ones(len(q['x'])),(.5,.5,.5))
def limbplate(s,t,limb,sd,y0,y1,out,wide,part,bone,name='bar',thick=.008):      # a steel bar along the outside of a limb
    a=np.array(JOINTS[limb][:3]); b=np.array(JOINTS[limb+1][:3]); pts=[]
    for y in np.linspace(y0,y1,9): c=a+(b-a)*((a[1]-y)/(a[1]-b[1])); pts.append(c+[sd*out,0,0])
    return strap(name,pts,wide,t,thick=thick,off=.006,smooth=4)
def ringband(s,t,limb,y,wide,part,bone,r=.10,thick=.007):
    a=np.array(JOINTS[limb][:3]); b=np.array(JOINTS[limb+1][:3]) if limb in(3,5,7,8,10,11) else a+[0,-.262,.012]; c=a+(b-a)*((a[1]-y)/(a[1]-b[1])); return strap('rb',[c+[r*math.sin(k),.004*math.sin(k*2+y*9),r*math.cos(k)] for k in np.linspace(0,2*math.pi,16,endpoint=False)],wide,t,thick=thick,off=.003,closed=True,smooth=3)
def kit():
    b=Body({U+'male-young-averagemuscle-averageweight':.8,U+'male-young-averagemuscle-maxweight':.2,R+'caucasian-male-young':1},hands=(30,42,24)); s=Person('crewkit',b); s.light=.8; s.eye=(b.joint('eye.L')+b.joint('eye.R')*[-1,1,1])/2; s.size=1024
    tr=trousers(s,loose=.75,frames=20); sh=top(s,'shirt',hem=.95,loose=.8,base=.024,frames=22); t=s.tree(); flat=(points(tr),faces(tr)); arms=(points(sh),faces(sh)); bt=tree(s.body); ex,ey,ez=s.eye
    # the collar, the box on the back that talks to it, the harness
    co=[around('col',[(lambda a,y=y,k=k:(.083*k,y-.028*math.cos(a),.088*k,-.002)) for y,k in((1.497,1.06),(1.500,1.13),(1.530,1.13),(1.534,1.04))],36)]; s.add(glue('collar',*[turned(o) for o in co]),'metal',hx(IRON),tris=300,far=90,w=None,bone=1,wear=1.5); s.add(around('pad',[(lambda a,y=y,k=k:(.081*k,y-.028*math.cos(a),.086*k,-.002)) for y,k in((1.486,1.10),(1.492,1.17),(1.499,1.10))],30),'leather',hx(LEATHER_),tris=120,far=0,bone=1)
    hinge=[box((.022,.040,.026),(sd*.096,1.515,.0),None,.004) for sd in(1,-1)]+[box((.034,.040,.020),(0,1.486,.100),None,.004)]; s.add(glue('hinge',*hinge),'metal',hx(ZINC),tris=120,far=0,bone=1)
    bk=snap(t,(0,1.40,-.3),.0,.5)[0]; z=bk[2]-.030; s.add(glue('module',box((.135,.165,.050),(0,1.385,z),None,.010),box((.095,.050,.020),(0,1.425,z-.030),None,.004),rod((.045,1.465,z),(.045,1.50,z),.008,.008,8),*[rod((-.040+.027*i,1.345,z-.026),(-.040+.027*i,1.345,z-.034),.009,.009,10) for i in range(4)]),'paint',hx(0x5a5f48),tris=300,far=60,bone=1,wear=1.5)
    s.add(tube('aer',[(.045,1.49,z),(.046,1.60,z-.01),(.05,1.72,z-.03)],[.004,.003,.002],5),'metal',hx(0x2a2a28),tris=40,far=12,bone=1); light_(s,(-.040,1.428,z-.043),LINK,1,.011); light_(s,(0,1.502,.112),LINK,1,.009)
    cab=tube('cable',[(-.05,1.46,z),(-.07,1.52,z+.01),(-.085,1.60,-.06),(-.090,1.67,-.02),(-.086,ey+.030,.035)],.0065,6); s.add(cab,'rubber',hx(0x1f1f1e),tris=100,far=0,spread=2)
    hb=strap('band',[(.10*math.sin(a),ey+.050+.006*math.cos(a),.03+.125*math.cos(a)) for a in np.linspace(0,2*math.pi,26,endpoint=False)],.026,bt,thick=.005,off=.010,closed=True); s.add(hb,'leather',hx(LEATHER_),tris=150,far=40,bone=2); s.add(glue('temple',*[box((.014,.040,.046),snap(bt,(sd*.11,ey+.048,.040),.014)[0],None,.004) for sd in(1,-1)]),'metal',hx(ZINC),tris=80,far=20,bone=2)
    web=[strap('h1',[(sd*.045,1.235,.19),(sd*.085,1.35,.16),(sd*.115,1.46,.08),(sd*.118,1.50,-.01),(sd*.095,1.42,-.13),(sd*.05,1.30,-.17),(0,1.22,-.17)],.046,t,thick=.007,off=.004) for sd in(1,-1)]+[strap('h2',[(0,1.22,.19),(sd*.0,1.10,.17),(0,1.0,.16)],.046,t,thick=.007,off=.004) for sd in(0,)]+[strap('h3',[(.20*math.sin(a),1.225,.01+.17*math.cos(a)) for a in np.linspace(0,2*math.pi,24,endpoint=False)],.040,s.torso(),thick=.007,off=.004,closed=True)]+[strap('h4',[(.20*math.sin(a),1.005,.01+.17*math.cos(a)) for a in np.linspace(0,2*math.pi,24,endpoint=False)],.050,t,thick=.007,off=.005,closed=True),strap('h5',[(0,1.22,-.19),(0,1.10,-.17),(0,1.01,-.16)],.046,t,thick=.007,off=.004)]
    def tape(q): k=np.abs(((q['x']*.0+q['y']*9)%1)-.5); over_(q,(q['y']>1.30)*S(-np.abs(np.abs(q['x'])-.100),-.060,-.058)*(np.abs(((q['y']+q['z'])*11)%1-.5)<.28)*.45,(.25,.24,.20))
    s.add(glue('harness',*web),'nylon',hx(WEB),noarm=True,tris=760,far=200,spread=2,draw=tape,wear=1.4); g=snap(t,(0,1.232,.3),.010,.5)[0]; s.add(glue('ring',tube('r',[g+[.026*math.cos(a),.026*math.sin(a),0] for a in np.linspace(0,2*math.pi,16)],.005,6),box((.05,.045,.012),snap(t,(0,1.005,.3),.012,.5)[0],None,.004)),'metal',hx(ZINC),tris=130,far=20,bone=1)
    # legs that carry more and walk faster: bars, joints and a spring at the knee
    for sd,th in((1,7),(-1,10)):
        u=[limbplate(s,t,th,sd*e,.84,.55,.085,.030,DRIVE,th) for e in(1,)]+[limbplate(s,t,th,-sd,.76,.55,.075,.026,DRIVE,th)]; s.add(glue('tb',*u),'metal',hx(IRON),part=DRIVE,tris=130,far=40,bone=th,wear=1.5)
        tt=side_of(flat,sd,True); s.add(glue('tc',*[ringband(s,tt,th,y,.045,DRIVE,th,.11) for y in(.80,.62)]),'leather',hx(LEATHER_),part=DRIVE,tris=170,far=44,bone=th)
        l=[limbplate(s,t,th+1,sd,.44,.17,.070,.028,DRIVE,th+1),limbplate(s,t,th+1,-sd,.44,.17,.060,.024,DRIVE,th+1)]; s.add(glue('sb',*l),'metal',hx(IRON),part=DRIVE,tris=130,far=40,bone=th+1,wear=1.5); s.add(glue('sc',*[ringband(s,tt,th+1,y,.040,DRIVE,th+1,.10) for y in(.40,.22)]),'leather',hx(LEATHER_),part=DRIVE,tris=170,far=40,bone=th+1)
        k=snap(tt,(sd*.24,.495,.0),.010,.3)[0]; n2=snap(tt,(sd*.01,.495,.0),.006,.2)[0]; s.add(glue('joint',rod(k-[sd*.004,0,0],k+[sd*.024,0,0],.036,.032,16),rod(k+[sd*.022,0,0],k+[sd*.032,0,0],.014,.014,8)),'metal',hx(ZINC),part=DRIVE,tris=120,far=34,bone=th+1,wear=1.3)
        a,c=k+[sd*.020,.24,-.030],k+[sd*.022,.015,-.040]; s.add(glue('spring',rod(a,c,.008,.008,8),rod(a+(c-a)*.45,c+(a-c)*.12,.016,.016,10)),'metal',hx(0x6a5a30),part=DRIVE,tris=80,far=20,bone=th)
    # armor from doors, drums and tires
    def plate(name,at,w,h,face,part,col,bone=1,puff=.25,th=.008,draw=None): o=panel(name,at,w,h,t,thick=th,face=face,flap=False,puff=puff,n=9,round_=.18,off=.016); bumpy(o,15,.010,4); s.add(o,'paint',hx(col),part=part,tris=150,far=44,bone=bone,wear=.95,dirt=1.3,draw=draw); return o
    def warn(q): k=S(np.sin((q['x']+q['y'])*75),-.05,.05); over_(q,k*(q['y']>1.385)*(q['z']>0)*.55,(.20,.145,.045))
    p1=plate('chest',(0,1.335,.2),.300,.200,(0,0,1),FRAME,0x4d5350,draw=warn); p2=plate('belly',(0,1.135,.2),.265,.150,(0,0,1),FRAME,0x5a4a3c); p3=plate('back',(0,1.15,-.2),.300,.240,(0,0,-1),FRAME,0x4d5350); tp=tree(p1,p2); bolts(s,[(sd*.120,y,.25) for sd in(1,-1) for y in(1.405,1.270)]+[(sd*.105,1.175,.25) for sd in(1,-1)],tp,FRAME)
    tirepad(s,1,part=FRAME,t=t,scale=1.18); tirepad(s,-1,part=FRAME,t=t,scale=1.18); s.add(glue('side',*[tie('sd',(sd*.14,1.30,.16),(sd*.15,1.24,-.15),.036,t,off=.006) for sd in(1,-1)]),'leather',hx(LEATHER_),part=FRAME,tris=90,far=0,spread=2)
    # a guard keeps a cage in front of the face
    motorhelmet(s,0x55584c,part=GUARD,stripe=0x8a6a2c); th_=tree(bpy.data.objects['helmet']); bars=[tube('v',[(x,ey+.055,.030+.150*math.cos(x*7.5)),(x*1.04,ey-.01,.050+.155*math.cos(x*7.5)),(x*1.02,ey-.105,.035+.145*math.cos(x*7.5))],.0045,5) for x in(-.07,-.035,0,.035,.07)]+[tube('h',[(.098*math.sin(a),y,.040+.158*math.cos(a)) for a in np.linspace(-1.15,1.15,12)],.0045,5) for y in(ey+.052,ey-.030,ey-.102)]; s.add(glue('cage',*bars),'metal',hx(0x3a3a38),part=GUARD,tris=420,far=60,bone=2)
    # the gripping arm
    e=np.array(JOINTS[6][:3]); fb=tree(tr,sh,s.body); sp=[strap('sp',[e+[-.05,0,.0]+np.array([0,-.28,.010])*u+[-.012*u,0,0] for u in np.linspace(-.05,1,8)],.040,fb,thick=.009,off=.010),]; s.add(glue('splint',*sp,rod(e+[-.066,-.02,-.02],e+[-.070,-.20,-.015],.013,.013,10),rod(e+[-.070,-.19,-.015],e+[-.068,-.30,-.005],.008,.008,8)),'metal',hx(IRON),part=GRIP,tris=200,far=50,bone=6,wear=1.5)
    s.add(glue('gc',*[strap('g',[e+np.array([0,-.28,.010])*u+[.075*math.sin(k),0,.075*math.cos(k)] for k in np.linspace(0,2*math.pi,14,endpoint=False)],.034,fb,thick=.007,off=.003,closed=True,smooth=3) for u in(.12,.72)]),'leather',hx(LEATHER_),part=GRIP,tris=150,far=30,bone=6)
    hk=e+[-.060,-.33,.0]; s.add(glue('hook',tube('hk',[hk+[0,.05,0],hk+[0,-.03,0],hk+[.004,-.105,.012],hk+[.012,-.135,.050],hk+[.018,-.110,.085]],[.010,.010,.009,.008,.003],8),box((.010,.085,.030),hk+[-.004,-.01,-.030],None,.003)),'metal',hx(ZINC),part=GRIP,tris=170,far=44,bone=6,wear=1.3)
    # who works: leather apron, belt with tools, gloves, kneepads
    a1=panel('apron',(0,.90,.17),.34,.46,t,thick=.006,face=(0,0,1),flap=False,puff=.05,n=15,round_=.1,off=.008); s.add(glue('apr',a1,strap('ab',[(.20*math.sin(a),1.055,.01+.17*math.cos(a)) for a in np.linspace(0,2*math.pi,24,endpoint=False)],.040,s.torso(),off=.006,closed=True)),'leather',hx(0x6a4528),noarm=True,part=WORK,tris=330,far=90,spread=4,skirt=(1.0,.66),dirt=1.4,wear=1.4); pouches(s,.96,(1.25,-1.25,2.2,-2.1),t,size=(.095,.115),color=0x5a4028,part=WORK,thick=.045); h=snap(t,(.26,.95,-.02),.030)[0]
    s.add(glue('hammer',rod(h+[0,-.17,0],h+[0,.07,0],.011,.011,8),box((.030,.030,.095),h+[0,.075,0],None,.006)),'metal',hx(0x55504a),part=WORK,tris=80,far=20,bone=0); gl=gloves(s,y=.93,fat=.008); s.add(gl,'leather',hx(0x5f4a2c),part=WORK,tris=560,far=110,wear=1.3); kneepads(s,t,part=WORK)
    # one that looks around: a night scope over one eye, an ear piece
    c=np.array([ex,ey,ez+.02]); s.add(glue('scope',rod(c+[0,0,.0],c+[0,-.004,.075],.021,.023,14),rod(c+[0,-.004,.070],c+[0,-.005,.088],.028,.028,16),box((.030,.050,.020),c+[0,.045,.018],None,.004),rod((-.088,ey-.004,.012),(-.112,ey-.004,.012),.034,.030,16)),'paint',hx(0x35382f),part=SENSOR,tris=300,far=70,bone=2); s.add(rod(c+[0,-.005,.086],c+[0,-.005,.090],.021,.021,14),'glass',hx(0x7a4a20),part=SENSOR,tris=30,far=10,bone=2)
    s.add(glue('straps',strap('o',[(.085*math.cos(a),ey+.050+.105*math.sin(a),.030) for a in np.linspace(.1,math.pi-.1,14)],.020,bt,off=.016),tube('mic',[(-.10,ey-.02,.02),(-.085,ey-.065,.085),(-.045,ey-.085,.125)],.0045,6)),'rubber',hx(0x242422),part=SENSOR,tris=130,far=0,bone=2)
    # a scout is light: a short torn cape, binoculars, a tall aerial with a rag, a map case
    cloak(s,0x59604a,part=SCOUT,low=1.10,dye=0); t3=s.tree(); gz=snap(t3,(0,1.21,.3),.030,.5)[0]; s.add(glue('bino',*[rod(gz+[sd*.030,.045,0],gz+[sd*.034,-.045,.006],.021,.027,12) for sd in(1,-1)],box((.03,.03,.02),gz,None,.004)),'rubber',hx(0x2a2b28),part=SCOUT,tris=170,far=40,bone=1); s.add(tie('bs',(.03,1.25,.17),(.10,1.50,.02),.016,t3,off=.003),'leather',hx(LEATHER_),part=SCOUT,tris=40,far=0,spread=2)
    zz=snap(t3,(-.10,1.36,-.35),.02,.5)[0]; s.add(tube('whip',[zz,zz+[-.01,.35,-.03],zz+[-.03,.72,-.10]],[.006,.004,.002],5),'metal',hx(0x2a2a28),part=SCOUT,tris=40,far=14,bone=1); s.add(panel('rag',zz+[-.045,.62,-.085],.09,.05,t3,thick=.003,face=(0,0,-1),flap=False,puff=0,n=5) if 0 else box((.085,.045,.004),zz+[-.070,.64,-.085],None,.001),'cotton',hx(0x9a5a2c),part=SCOUT,tris=24,far=10,bone=1); satchel(s,t3,part=SCOUT,side=1,size=(.20,.17,.055),color=0x6a5638)
    # who carries: a frame on the back with a crate, a can and a roll
    bz=min(snap(t,(x,y,-.35),0,.5)[0][2] for x in(-.1,0,.1) for y in(1.1,1.25,1.36)); f=[tube('f',[(sd*.155,.98,bz-.03),(sd*.160,1.30,bz-.035),(sd*.155,1.66,bz-.045)],.011,8) for sd in(1,-1)]+[tube('c',[(-.155,y,bz-.035),(.155,y,bz-.035)],.009,8) for y in(1.0,1.20,1.45,1.655)]+[tube('sh',[(sd*.14,.985,bz-.03),(sd*.14,.975,bz-.26)],.010,8) for sd in(1,-1)]; s.add(glue('pf',*f),'metal',hx(0x6a6c68),part=HAULER,tris=360,far=90,bone=1,wear=1.4)
    sl=[box((.33,.058,.014),(0,1.02+.067*i,bz-.275),None,.003) for i in range(4)]+[box((.014,.058,.20),(sd*.158,1.02+.067*i,bz-.165),None,.003) for i in range(4) for sd in(1,-1)]+[box((.33,.012,.215),(0,.995,bz-.165),None,.002),box((.030,.262,.030),(.145,1.12,bz-.255),None,.003),box((.030,.262,.030),(-.145,1.12,bz-.255),None,.003)]
    def wood(q): g=noise(np.c_[q['pos'][:,0]*.12,q['pos'][:,1],q['pos'][:,2]*.12],160,3,2); tint_(q,S(g,.3,.7)*.5,(.55,.5,.45))
    s.add(glue('crate',*sl),'rope',hx(0x7a6244),part=HAULER,tris=420,far=110,bone=1,draw=wood); ro=rod((-.17,1.60,bz-.13),(.17,1.60,bz-.13),.075,.075,18); bumpy(ro,20,.014,3); s.add(ro,'canvas',hx(0x59604a),part=HAULER,tris=150,far=40,bone=1); cn=box((.17,.22,.105),(.045,1.395,bz-.125),None,.018); can_=glue('can',cn,rod((.0,1.505,bz-.125),(.0,1.525,bz-.125),.018,.018,10),tube('cg',[(.03,1.50,bz-.125),(.03,1.535,bz-.125),(.10,1.535,bz-.125),(.10,1.50,bz-.125)],.008,6)); s.add(can_,'paint',hx(0x6a3226),part=HAULER,tris=190,far=50,bone=1,wear=1.6)
    lk=strap('lash',[(-.06,1.30,bz-.29),(-.065,1.56,bz-.24),(-.06,1.68,bz-.14),(-.06,1.63,bz-.05)],.030,tree(ro,can_),off=.003); s.add(glue('sl2',lk,*[strap('ps',[(sd*.085,1.40,bz),(sd*.115,1.49,-.05),(sd*.118,1.47,.07),(sd*.12,1.30,.16),(sd*.15,1.12,.10),(sd*.13,1.05,-.10)],.052,t,thick=.012,off=.012) for sd in(1,-1)]),'canvas',hx(0x4a4030),part=HAULER,tris=300,far=70,spread=2)
    backpack(s,part=CARGO,t=t,color=0x59604a,roll=0x7a5a3a,size=(.31,.40,.17)); s.add(ringband(s,side_of(arms,1,False),3,1.28,.052,TEAM,3,.09),'cotton',hx(0x808080),dye=2,part=TEAM,tris=80,far=30,bone=3); s.add(ringband(s,side_of(arms,-1,False),5,1.28,.052,TEAM,5,.09),'cotton',hx(0x808080),dye=2,part=TEAM,tris=80,far=30,bone=5); return s
def seven():     # the one who was there first: a coverall with a number on it, a leather mask, white hair
    s=infected('seven',{'caucasian-male-young':.5,'asian-male-young':.5,'male-young-averagemuscle-averageweight':.5,'male-young-averagemuscle-minweight':.5},'skin_young_caucasian_male_bare.jpg',(.46,.38,.31),jaw=0,hair=0xb8b2a4,thick=.011,seed=70,old=.1); s.light=.85; s.size=1024; s.iris=(.30,.55,.62)
    tr=trousers(s,loose=.9,low=.235); bt,la,cu=boots(s,high=.27); o=top(s,'shirt',hem=.985,wrist=1.10,loose=1.0,base=.017,rib=False,frames=28,longer=1.06); rag(o,.05,71)
    def seven_(q):
        u,v=q['x'],q['y']; f=np.sign(q['z']); cx=.075 if 0 else 0; x=u*f; a=(np.abs(v-1.385)<.014)&(np.abs(x)<.060); d=(np.abs((x-.046)-(v-1.385)*.42)<.0155)&(v<1.392)&(v>1.215); k=(a|d)*(np.abs(u)<.10)*(noise(q['pos'],60,5)>.36); over_(q,k*.88,(.035,.04,.045)); seam_(q,np.clip(1-np.abs(u)/.0025,0,1)*(q['z']>0)*(v<1.2)); seam_(q,np.clip(1-np.abs(v-1.06)/.004,0,1))
    s.add(tr,'canvas',hx(0x6f8087),dye=3,tris=950,draw=both(trouserline,holes(72,-.02),blotch(72,.5)),wear=1.4); s.add(o,'canvas',hx(0x6f8087),dye=2,tris=1000,draw=both(seven_,holes(73,-.03,1.18),blotch(73,.4)),wear=1.4); s.add(bt,'leather',hx(0x3a2e25),dye=4,tris=560,far=110); s.add(la,'rope',hx(0x8d7f62),tris=100,far=0,sharp=.7); s.add(cu,'leather',hx(0x2c221a),tris=80,far=0); t=s.tree(); c=collar(s,y=1.497,high=.045,t=t); s.add(c,'canvas',hx(0x6f8087),dye=2,tris=120,far=30,spread=2)
    ex,ey,ez=s.eye; m=headwrap(s,'muzzle',lambda P,w:(w[:,2]>.5)&(P[:,2]>.055)&(P[:,1]<ey-.030-.25*np.clip(np.abs(P[:,0])-.02,0,.1))&(P[:,1]>ey-.125),lambda p:.016,smooth=12,after=4); finer(m,1); lip(m,.006); mt=tree(m); g,n=snap(mt,(0,ey-.072,ez+.10)); n=unit(V3([0,-.15,1])); s.add(m,'leather',hx(0x5a3a22),tris=420,far=70,bone=2,wear=1.5); s.add(glue('grille',rod(g-n*.006,g+n*.014,.029,.027,18),*[box((.038,.004,.006),g+n*.016+[0,y,0],None,.001) for y in(-.012,-.004,.004,.012)]),'metal',hx(0x8a7a50),tris=170,far=30,bone=2); b_=tree(s.body); s.add(strap('ms',[(.095*math.sin(a),ey-.060+.022*math.cos(a)*(-1),.03+.11*math.cos(a)) for a in np.linspace(.9,2*math.pi-.9,16)],.018,b_,thick=.004,off=.006),'leather',hx(0x3a2618),tris=90,far=0,bone=2)
    wr=wraps(s,4,1.07,.94,4,.036,(points(s.body),faces(s.body)),r=.09); s.add(wr,'cotton',hx(0xa39a84),tris=230,far=50,bone=4,dirt=1.3); return s
M_={'d1':d1,'d2':d2,'d3':d3,'d4':d4,'d5':d5,'d6':d6,'d7':d7,'d8':d8,'d9':d9,'d10':d10,'drun':run_,'dbig':big_,'dkit':kit,'dseven':seven}
for k,v in M_.items(): setattr(raiders,k,v)
if __name__=='__main__': [go(n) for n in sys.argv[1:]]
