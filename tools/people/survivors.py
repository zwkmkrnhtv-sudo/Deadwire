# survivors.py : the people who live in the camps and on the roads.  survivors.py f1 : builds one of them
import sys; from raiders import *; import raiders
CALM={}
def base(s,trs,sh,bt,la,cu,sc='canvas',tc=0x5a5648,uc=0x6b6252,bc=0x4a3626,draw=None,ud=0,skind='cotton'):
    s.add(trs,sc,hx(tc),dye=3,tris=950,draw=trouserline,wear=1.1); s.add(sh,skind,hx(uc),dye=ud,tris=1000,draw=draw); s.add(bt,'leather',hx(bc),dye=0,tris=600,far=120); s.add(la,'rope',hx(0x8d7f62),tris=110,far=0,sharp=.7); s.add(cu,'leather',hx(0x35281c),tris=90,far=0)
def bareneck(s,color,y=1.497,t=None,kind='cotton',dye=0,**k): c=collar(s,y=y,high=.040,t=t or s.tree(),**k); s.add(c,kind,hx(color),dye=dye,tris=120,far=30,spread=2)
def bib(s,t,color):       # the front of work trousers, with two straps over the shoulders
    o=panel('bib',(0,1.245,.15),.235,.270,t,thick=.007,face=(0,0,1),flap=False,puff=.05,n=11,round_=.1,off=.004); po=panel('bp',(0,1.285,.16),.125,.105,tree(o),thick=.007,face=(0,0,1),flap=True,puff=.3); st=[strap('bs',[(sd*.095,1.365,.13),(sd*.105,1.44,.09),(sd*.100,1.50,.0),(sd*.070,1.42,-.11),(sd*.03,1.28,-.15),(-sd*.05,1.10,-.15),(-sd*.09,1.02,-.13)],.042,t,thick=.005,off=.004) for sd in(1,-1)]; bk=[box((.030,.030,.006),snap(t,(sd*.095,1.362,.16),.012)[0],None,.003) for sd in(1,-1)]
    w=np.zeros((len(points(o)),13)); w[:,1]=.8; w[:,0]=.2; s.add(glue('bib',o,po,*st),'canvas',hx(color),dye=3,tris=420,far=90,spread=2); s.add(glue('bk',*bk),'metal',hx(0x8a8271),tris=40,far=0,bone=1)
def f1():        # the one who works: a checked flannel shirt with rolled sleeves, bib trousers, a tool belt
    b=Body({R+'caucasian-male-young':.7,R+'caucasian-male-old':.3,U+'male-young-averagemuscle-averageweight':.7,U+'male-young-maxmuscle-averageweight':.3},hands=(28,38,22)); s=Person('folk1',b); s.iris=(.10,.16,.20)
    head(s,'skin_middleage_caucasian_male_bare.jpg',(.43,.285,.20),beard=.8,stubble=1,brow=(.07,.045,.028),old=.35)
    tr=trousers(s,loose=1.0); bt,la,cu=boots(s); sh=top(s,'shirt',hem=.985,wrist=1.085,loose=.9,base=.015,rib=False,longer=1.08); lip(sh); t=s.tree(); base(s,tr,sh,bt,la,cu,tc=0x5f6a70,uc=0x7a3b2e,draw=both(plaid((.45,.40,.42),(1.7,1.5,1.2)),coatline),ud=2)
    sleeveroll(s,'rolls',1.095,t,'cotton',hx(0x7a3b2e),dye=2); hands(s,(.40,.265,.185),y=1.16); bareneck(s,0x7a3b2e,t=t,dye=2); bib(s,t,0x5f6a70); toolbelt(s,s.tree()); hair_(s,0x4a3321,.010); t2=s.tree(); flatcap(s,0x5a5344); beanie(s,0x4a4f42,part=HELMET); backpack(s,t=t2,color=0x5f5a42,roll=0x59493a,size=(.27,.32,.14)); 
    gl=gloves(s,y=.915,fat=.005); s.add(gl,'leather',hx(0x7a5a34),part=GUARDS,tris=560,far=90); bandana(s,0x6a6a5a,part=SCARF,low=True) if 'low' in bandana.__code__.co_varnames else None; kneepads(s,t2); return s
def f2():        # the one who keeps watch: a field jacket, a chest rig, hair tied back
    b=Body({R+'african-female-young':.55,R+'caucasian-female-young':.45,U+'female-young-maxmuscle-averageweight':.5,U+'female-young-averagemuscle-averageweight':.5},hands=(30,40,24)); s=Person('folk2',b); s.iris=(.07,.045,.025)
    head(s,'skin_young_african_female_bare.jpg',(.255,.150,.098),brow=(.020,.015,.012),grime=.35)
    tr=trousers(s,loose=.7); bt,la,cu=boots(s,high=.27); sh=top(s,'shirt',hem=.985,loose=.5,base=.011,rib=False,frames=20); lip(sh); co=top(s,'coat',hem=.945,base=.023,loose=.8,open_=.030,rib=False,longer=1.07,frames=30,bendy=.7); lip(co,.010); t=s.tree()
    s.add(tr,'canvas',hx(0x54503f),dye=3,tris=900,draw=trouserline); s.add(sh,'cotton',hx(0x9a927e),tris=300,far=60); s.add(co,'canvas',hx(0x59603f),dye=2,tris=1250,draw=coatline,wear=1.2); s.add(bt,'leather',hx(0x3a2e24),tris=580,far=120); s.add(la,'rope',hx(0x6a5f4a),tris=110,far=0,sharp=.7); s.add(cu,'leather',hx(0x2c221a),tris=80,far=0); bareneck(s,0x59603f,y=1.50,t=t,kind='canvas',dye=2,out=.020)
    hands(s,(.24,.14,.092),y=.935); be,bu=belt(s,y=.995,t=t); s.add(be,'leather',hx(0x35281c),tris=100,far=24,spread=2); s.add(bu,'metal',hx(0x8a8271),tris=40,far=0,bone=0); hair_(s,0x17120f,.011)
    pt=tube('tail',[(0,1.795,-.055),(0,1.805,-.098),(.004,1.760,-.128),(.010,1.680,-.135),(.014,1.600,-.128),(.010,1.550,-.122)],[.016,.030,.034,.030,.022,.008],10); bumpy(pt,60,.018,2,(1,.3,1)); s.add(pt,'hair',hx(0x17120f),dye=5,part=1,tris=150,far=36,bone=2,dirt=.2)
    t2=s.tree(); rig=[panel('m',(x,1.185,.16),.078,.125,t2,thick=.032,face=(x*2.2,0,1),flap=True) for x in(-.095,0,.095)]+[strap('rb',[(.18*math.sin(a),1.19,.15*math.cos(a)) for a in np.linspace(0,2*math.pi,24,endpoint=False)],.060,s.torso(),thick=.006,off=.003,closed=True)]+[strap('rs',[(sd*.085,1.25,.14),(sd*.105,1.42,.10),(sd*.105,1.50,.0),(sd*.085,1.40,-.12),(sd*.06,1.22,-.15)],.046,t2,thick=.007,off=.003) for sd in(1,-1)]; s.add(glue('rig',*rig),'nylon',hx(0x6a5c40),part=VEST,tris=620,far=130,spread=2)
    flatcap(s,0x4f5540); beanie(s,0x5a4338,part=HELMET); t3=s.tree(); backpack(s,t=t2,color=0x4c5240,roll=0x6d5f46,size=(.25,.33,.14)); sc=cowl(s,'scarf',y=1.50,r=(.092,.098),fat=.030,rolls=3); s.add(sc,'wool',hx(0x8a6f45),dye=6,part=SCARF,tris=280,far=70,spread=3); kneepads(s,t2); quiver(s,t2); return s
def f3():        # the one who trades: an old man in a quilted parka under a pack as big as he is
    b=Body({R+'caucasian-male-old':.8,R+'asian-male-old':.2,U+'male-old-averagemuscle-averageweight':.6,U+'male-old-averagemuscle-maxweight':.4},hands=(30,40,24)); s=Person('folk3',b); s.iris=(.16,.22,.26)
    head(s,'skin_old_caucasian_male_bare.jpg',(.45,.305,.225),beard=1,stubble=1,brow=(.42,.40,.37),old=1)
    tr=trousers(s,loose=1.05); bt,la,cu=boots(s); sh=top(s,'shirt',hem=.975,loose=.7,base=.013,rib=False,frames=20); lip(sh); co=top(s,'coat',hem=.90,base=.036,loose=1.2,open_=.045,rib=False,longer=1.07,frames=34,bendy=1.3); lip(co,.014); t=s.tree()
    def quilt(q): k=np.abs(((q['y']*13.5)%1)-.5); arm=np.abs(q['x'])>.19; q['h'][:]+=-(S(-k,-.06,0))*.006; seam_(q,S(-k,-.020,0)*.9)
    s.add(tr,'wool',hx(0x4a4238),dye=3,tris=900,draw=trouserline); s.add(sh,'wool',hx(0x6a5f4c),tris=360,far=70); s.add(co,'nylon',hx(0x4a5a5c),dye=2,tris=1350,draw=quilt,wear=1.2); s.add(bt,'leather',hx(0x4a3626),tris=600,far=120); s.add(la,'rope',hx(0x8d7f62),tris=110,far=0,sharp=.7); s.add(cu,'leather',hx(0x35281c),tris=90,far=0)
    c=collar(s,y=1.505,high=.060,t=t,out=.028,gap=.5); s.add(c,'fur',hx(0x8a7a60),tris=170,far=40,spread=2); hands(s,(.43,.29,.215),y=.935); hair_(s,0xa09a8e,.009); t2=s.tree()
    beard(s,0x9a9486)
    backpack(s,t=t2,color=0x6a5238,roll=0x7a3f30,size=(.34,.46,.20),pots=True,y=1.20); beanie(s,0x8a4a30); flatcap(s,0x4f483a,part=HELMET); sc=cowl(s,'scarf',y=1.515,r=(.098,.104),fat=.034,rolls=3,seed=3); s.add(sc,'wool',hx(0x7a3f34),dye=6,part=SCARF,tris=280,far=70,spread=3); satchel(s,t2,color=0x5a4630); glasses(s); gl=gloves(s,y=.935,fat=.006); s.add(gl,'wool',hx(0x5a5448),part=GUARDS,tris=460,far=80); return s
def f4():        # the one who cooks and grows things: a long knitted cardigan, an apron, a headscarf
    b=Body({R+'caucasian-female-old':.75,R+'caucasian-female-young':.25,U+'female-old-averagemuscle-averageweight':.7,U+'female-old-averagemuscle-maxweight':.3},hands=(28,38,22)); s=Person('folk4',b); s.iris=(.12,.17,.14)
    head(s,'skin_old_caucasian_female_bare.jpg',(.47,.325,.245),brow=(.30,.27,.24),old=.8,grime=.3)
    tr=trousers(s,loose=.9); bt,la,cu=boots(s,high=.24); sh=top(s,'shirt',hem=.975,loose=.6,base=.012,rib=False,frames=20); lip(sh); ap=coatskirt(s,low=.62,y=1.02,flare=.03,open_=.0,name='apron0',frames=36) if 0 else None
    co=top(s,'coat',hem=1.02,base=.024,loose=.9,open_=.060,rib=False,longer=1.04,frames=44,bendy=.6,skirt=(.70,.05,12,1.07,.95)); lip(co,.011); t=s.tree()
    def knit(q): a=np.where(np.abs(q['x'])>.19,np.arctan2(q['z'],np.abs(q['x'])-.21)*.06,np.arctan2(q['x'],q['z'])*.16); r_=np.sin(a*520+np.sin(q['y']*600)*.8); q['h'][:]+=r_*.0011; tint_(q,S(-r_,.2,1)*.30,(.66,.64,.62)); 
    s.add(tr,'denim',hx(0x46505c),dye=3,tris=900,draw=trouserline); s.add(sh,'cotton',hx(0xa89a80),tris=420,far=80); s.add(co,'wool',hx(0x7a5a46),dye=2,tris=1450,far=290,skirt=(.99,.66),draw=knit,wear=1.2); s.add(bt,'leather',hx(0x4a3a2c),tris=560,far=110); s.add(la,'rope',hx(0x8d7f62),tris=100,far=0,sharp=.7); s.add(cu,'leather',hx(0x35281c),tris=80,far=0); hands(s,(.45,.31,.235),y=.935)
    hair_(s,0x8f877a,.012); bun(s,0x8f877a); t2=s.tree()
    apr=panel('apron',(0,.90,.17),.30,.50,t2,thick=.006,face=(0,0,1),flap=False,puff=.05,n=17,round_=.08,off=.004); ab=strap('ab',[(.20*math.sin(a),1.085,.165*math.cos(a)) for a in np.linspace(0,2*math.pi,24,endpoint=False)],.030,s.torso(),thick=.005,off=.003,closed=True); pk=panel('apk',(.0,.95,.20),.19,.12,tree(apr),thick=.006,face=(0,0,1),flap=False,puff=.3)
    s.add(glue('apron',apr,ab,pk),'canvas',hx(0x8a8068),part=VEST,tris=420,far=90,skirt=(1.05,.70),spread=4,dirt=1.5)
    bandana(s,0x8a5a3a,part=CAP,over=True) if 'over' in bandana.__code__.co_varnames else scarfhead(s); brimhat(s,0x9a8458,part=HELMET,brim=.105,crown=.075,kind='rope'); sc=cowl(s,'shawl',y=1.495,r=(.100,.104),fat=.034,rolls=2,seed=5); s.add(sc,'wool',hx(0x6a7264),dye=6,part=SCARF,tris=260,far=60,spread=3); satchel(s,t2,color=0x7a6a4a); glasses(s); return s
def scarfhead(s):       # a cloth tied over the hair
    ey=s.eye[1]; o=headwrap(s,'kerchief',lambda P,w:(w[:,2]>.5)&(P[:,1]>ey+.045-.125*S(-P[:,2],-.055,.05)),lambda p:.019,smooth=10,after=4); finer(o,1); bumpy(o,22,.012,4); lip(o,.006); k=glue('k',ball((0,ey-.060,-.082),(.020,.016,.016),12,8),tube('k1',[(0,ey-.06,-.09),(.02,ey-.10,-.112),(.026,ey-.155,-.105)],[.010,.016,.006],6),tube('k2',[(0,ey-.06,-.09),(-.018,ey-.11,-.110),(-.012,ey-.165,-.100)],[.010,.015,.005],6))
    def dots(q): u=np.sin(q['x']*190)*np.sin(q['y']*190)*np.sin(q['z']*190); over_(q,S(u,.50,.62)*.8,(.55,.48,.36))
    s.add(glue('ker',o,k),'cotton',hx(0x8a4a36),dye=6,part=CAP,tris=280,far=60,bone=2,draw=dots)
def f5():        # the doctor: a long stained coat that was white once, a bag with a green cross
    b=Body({R+'african-female-young':.5,R+'african-female-old':.5,U+'female-young-averagemuscle-averageweight':1},hands=(28,38,22)); s=Person('folk5',b); s.iris=(.05,.032,.02)
    head(s,'skin_middleage_african_female_bare.jpg',(.19,.112,.075),brow=(.018,.014,.012),grime=.2,old=.35)
    tr=trousers(s,loose=.8); bt,la,cu=boots(s,high=.24); sh=top(s,'shirt',hem=.96,loose=1.0,base=.016,longer=1.06); lip(sh); co=top(s,'coat',hem=1.02,base=.022,loose=.8,open_=.052,rib=False,longer=1.04,wrist=.94,frames=46,bendy=.9,skirt=(.60,.06,14,1.07,.95)); lip(co,.008); t=s.tree()
    def stains(q): n=noise(q['pos'],9,3); over_(q,S(n,.60,.72)*.45*S(1.2-q['y'],0,.6),(.20,.14,.085)); coatline(q)
    s.add(tr,'canvas',hx(0x4a5050),dye=3,tris=850,draw=trouserline); s.add(sh,'wool',hx(0x4c6a62),dye=2,tris=520,far=100); s.add(co,'cotton',hx(0xb3ab96),tris=1500,far=300,skirt=(.99,.62),draw=stains,wear=1.1,dirt=1.3); s.add(bt,'leather',hx(0x3a2e24),tris=560,far=110); s.add(la,'rope',hx(0x8d7f62),tris=100,far=0,sharp=.7); s.add(cu,'leather',hx(0x35281c),tris=80,far=0); bareneck(s,0xb3ab96,y=1.495,t=t)
    hands(s,(.18,.106,.072),y=.935); hair_(s,0x15110f,.013); bun(s,0x15110f,up=.075,back=.12,size=(.052,.048,.046)); t2=s.tree(); satchel(s,t2,color=0x6a5a3e,cross=True,size=(.27,.21,.10)); glasses(s)
    st=tube('steth',[(.075,1.51,-.03),(.082,1.47,.085),(.050,1.36,.150),(.012,1.28,.165),(-.02,1.30,.165),(-.055,1.38,.145),(-.082,1.47,.085),(-.075,1.51,-.03)],.0055,6); P=points(st)
    for i,p in enumerate(P):
        h=t2.ray_cast(Vector(p+[0,0,.1]),Vector((0,0,-1)),.2)[0] if p[2]>.03 else None
        if h is not None and p[2]<h[2]+.004: P[i][2]=h[2]+.005
    setpoints(st,P); s.add(glue('st',st,ball((-.02,1.245,.172),(.017,.017,.007),12,8)),'rubber',hx(0x2a2d2e),part=TOOL,tris=170,far=30,spread=2); sc=cowl(s,'scarf',y=1.50,r=(.092,.098),fat=.028,rolls=3,seed=7); s.add(sc,'cotton',hx(0x5a7a5a),dye=6,part=SCARF,tris=260,far=60,spread=3); gl=gloves(s,y=.94,fat=.002); s.add(gl,'rubber',hx(0x5f7f86),part=GUARDS,tris=460,far=80); return s
raiders.HIDE.update(f1=(HELMET,GUARDS,SCARF),f2=(HELMET,SCARF,BAG),f3=(HELMET,GUARDS,MASK),f4=(HELMET,SCARF,MASK),f5=(GUARDS,))
for k in('f1','f2','f3','f4','f5'): setattr(raiders,k,globals()[k])
if __name__=='__main__': [go(n) for n in sys.argv[1:]]
