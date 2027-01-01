# hero_new.py : the survivor. One body with everything you can put on; the game shows the pieces you wear.
import sys; from survivors import *; from dead_ones import *; import raiders
HAIR_,JACKET,BIG,LAMP,TRAIL,SHIRT,HANDL,HANDR=1,5,8,9,11,13,16,17; RESP,CLOAK_,COAT,TBELT=18,19,20,21
def half(o,side):                      # only the left or the right one
    c=o.copy(); c.data=o.data.copy(); bpy.context.scene.collection.objects.link(c); drop_idx(c,points(c)[:,0]*side<0); return c
def headlamp(s):
    ex,ey,_=s.eye; t=tree(s.body); y=ey+.062; b=strap('lb',[(.11*math.sin(a),y+.010*math.cos(a),.03+.135*math.cos(a)) for a in np.linspace(0,2*math.pi,28,endpoint=False)],.024,t,thick=.004,off=.030,closed=True); z=snap(t,(0,y+.010,.3),.036)[0]
    s.add(b,'nylon',hx(0x33362f),part=LAMP,tris=150,far=40,bone=2); s.add(glue('lamp',box((.052,.038,.026),z,None,.006),rod(z+[0,0,.010],z+[0,0,.024],.016,.018,14)),'rubber',hx(0x24262a),part=LAMP,tris=130,far=30,bone=2); s.add(rod(z+[0,0,.022],z+[0,0,.0265],.0145,.0145,14),'glass',(.85,.84,.72),part=LAMP,tris=40,far=0,bone=2,dirt=0)
def steelhelmet(s,part=HELMET):
    ex,ey,_=s.eye; o=ball((0,ey+.050,.030),(.122,.112,.148),28,20,cutter=lambda m:m[1]<-.10-.20*max(0,-m[2])); P=points(o); k=S(ey+.060-P[:,1],0,.03); P[:,[0,2]]*=(1+.07*k)[:,None]; setpoints(o,P); push_out(o,tree(s.body),.022); finer(o,1); bumpy(o,16,.005,3); lip(o,.007); t=tree(o)
    bd=strap('bd',[(.126*math.sin(a),ey+.062,.030+.152*math.cos(a)) for a in np.linspace(0,2*math.pi,30,endpoint=False)],.020,t,thick=.003,off=.001,closed=True)
    def worn(q): over_(q,S(noise(q['pos']*[1,2,1],38,5,3),.66,.70)*.75,(.20,.19,.175))
    s.add(o,'paint',hx(0x4a4f3c),part=part,tris=420,far=90,bone=2,wear=1.6,draw=worn); s.add(bd,'canvas',hx(0x5f563f),part=part,tris=110,far=0,bone=2)
    s.add(strap('ch',[(.090,1.655,.045),(.078,1.60,.070),(.036,1.563,.108),(0,1.556,.117),(-.036,1.563,.108),(-.078,1.60,.070),(-.090,1.655,.045)],.015,tree(s.body),off=.004),'leather',hx(0x2c241c),part=part,tris=50,far=0,bone=2)
def ballcap(s):           # a worn cap with a soft crown and a bent bill
    ex,ey,_=s.eye; who=lambda P,w:(w[:,2]>.5)&(P[:,1]>ey+.046-.022*S(-P[:,2],-.05,.05))
    o=headwrap(s,'cap0',who,lambda p:.013+.012*S(p[1],1.73,1.78)*S(p[2],-.05,.08),smooth=16,after=5); finer(o,1); bumpy(o,20,.006,3); lip(o,.005); P=[];n=17; Q=points(o); ang=np.arctan2(Q[:,0],Q[:,2]-.03); rim=[]
    for i in range(n):            # the bill grows out of the front edge of the crown
        a=(i/(n-1)*2-1)*1.05; m=np.abs(ang-a)<.10; q=Q[m]; low=q[:,1].min(); rim.append(q[q[:,1]<low+.010].mean(0))
    rim=ndimage.gaussian_filter1d(np.array(rim),2,axis=0,mode='nearest')
    for j,k in enumerate((0,.33,.66,1.)):
        for i in range(n): a=(i/(n-1)*2-1)*1.05; c=max(0,math.cos(a*1.35))**.6; P.append(rim[i]+[math.sin(a)*.006*k,.004-.022*k-.010*k*a*a,.078*k*c-.006*(1-k)])
    v=turned(mesh('bill',P,[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(3) for i in range(n-1)])); md=v.modifiers.new('s','SOLIDIFY'); md.thickness=.005; bakein(v); finer(v,1); top_=points(o)[:,1].max()
    def parts(q): a=np.arctan2(q['x'],q['z']-.03); seam_(q,np.clip(1-np.abs(np.sin(a*3))/.05,0,1)*(q['y']>ey+.055)*.6,.0008)
    s.add(glue('cap',o,v,ball((0,top_,.020),(.007,.004,.007),8,5)),'canvas',hx(0x6a5a44),dye=6,part=CAP,tris=420,far=90,bone=2,draw=parts,wear=1.5)
def hero():
    b=Body({R+'caucasian-male-young':.74,R+'caucasian-male-old':.26,U+'male-young-maxmuscle-averageweight':.42,U+'male-young-averagemuscle-averageweight':.48,U+'male-young-averagemuscle-minweight':.1,'chin/chin-width-incr':.2,'chin/chin-bones-incr':.2,'head/head-rectangular':.1,'eyebrows/eyebrows-trans-down':.15},hands=(34,46,28)); s=Person('hero',b); s.iris=(.10,.13,.12); s.light=1.; s.lightfar=1.
    head(s,'skin_middleage_caucasian_male_bare.jpg',(.42,.275,.19),beard=.25,stubble=.85,brow=(.055,.038,.024),old=.25,grime=.35)
    tr=trousers(s,loose=.85); bt,la,cu=boots(s,high=.25); un=top(s,'under',hem=.985,wrist=9,loose=.4,base=.010,rib=False,frames=18); lip(un,.005); sk=tree(s.body,tr,un)
    sh=top(s,'shirt',hem=.945,wrist=1.085,loose=.9,base=.019,open_=.030,rib=False,longer=1.08,frames=30); lip(sh,.008); s.under.remove(sh)
    ja=top(s,'jacket',hem=.925,wrist=.905,loose=1.0,base=.026,open_=.040,rib=False,longer=1.08,frames=34,bendy=.8); lip(ja,.011); s.under.remove(ja)
    s.layer(sh); ts=s.tree(); s.under.remove(sh); s.layer(ja); t=s.tree()
    s.add(tr,'canvas',hx(0x6d6149),dye=3,tris=1100,draw=trouserline,wear=1.2); s.add(un,'cotton',hx(0x8f8a7c),tris=300,far=60,draw=blotch_(3)); s.add(sh,'cotton',hx(0x6b5238),dye=2,part=SHIRT,tris=1150,far=210,draw=plaid((.58,.56,.54),(1.5,1.4,1.2)))
    s.add(ja,'canvas',hx(0x5b5a40),dye=2,part=JACKET,tris=1350,far=260,draw=coatline,wear=1.4); s.add(bt,'leather',hx(0x3a2e25),dye=4,tris=640,far=120); s.add(la,'rope',hx(0x8d7f62),tris=120,far=0,sharp=.7); s.add(cu,'leather',hx(0x2c221a),tris=90,far=0)
    c=collar(s,y=1.498,high=.042,t=ts,out=.018); s.add(c,'cotton',hx(0x6b5238),dye=2,part=SHIRT,tris=130,far=30,spread=2); c=collar(s,'jcol',y=1.500,high=.052,t=t,out=.022,gap=.5); s.add(c,'canvas',hx(0x4a4334),dye=2,part=JACKET,tris=140,far=34,spread=2)
    for sd in(1,-1):
        P_=s.under; 
    ro=[ringroll(s,sh,i) for i in(1,-1)]; s.add(glue('rolls',*ro),'cotton',hx(0x6b5238),dye=2,part=SHIRT,tris=240,far=50,spread=1)
    pk=glue('chestpk',*[panel('cp',(sd*.095,1.335,.15),.105,.115,t,thick=.012,face=(sd*.25,0,1)) for sd in(1,-1)],*[panel('hp',(sd*.115,1.03,.15),.125,.125,t,thick=.014,face=(sd*.4,0,1)) for sd in(1,-1)]); s.add(pk,'canvas',hx(0x5b5a40),dye=2,part=JACKET,tris=330,far=60,spread=2)
    pk=glue('shirtpk',panel('sp',(.085,1.335,.15),.095,.105,ts,thick=.007,face=(.2,0,1))); s.add(pk,'cotton',hx(0x6b5238),dye=2,part=SHIRT,tris=70,far=0,spread=2)
    cg=glue('cargo',*[panel('p',(sd*.2,.715,.0),.155,.18,tree(tr),face=(sd,0,.25)) for sd in(1,-1)]); s.add(cg,'canvas',hx(0x6d6149),dye=3,tris=210,far=44,spread=2); s.cargo=cg
    be,bu=belt(s,y=.992,t=tree(tr,un)); s.add(be,'leather',hx(0x3a2b1e),tris=100,far=24,spread=2); s.add(bu,'metal',hx(0x8a8271),tris=40,far=0,bone=0)
    fo=skinpart(s,'forearms',(b.W13[:,3:7].sum(1)>.5)&(b.P[:,1]<1.17)&(b.P[:,1]>.915)); s.add(fo,'skin',(.40,.265,.185),dye=1,tris=260,far=50,part=SHIRT)
    gl=gloves(s,y=.945,fat=.005)
    for sd,p in((1,HANDL),(-1,HANDR)): s.add(half(gl,sd),'leather',hx(0x66503a),part=p,tris=420,far=70)
    hair_(s,0x3a2a1e,.012); h=scalp(s,'sides',thick=.008); drop(h,lambda c:c[1]>s.eye[1]+.075); 
    for p in(CAP,HELMET): s.add(h if p==CAP else half2(h),'hair',hx(0x3a2a1e),dye=5,part=p,tris=150,far=36,bone=2,dirt=.3)
    ballcap(s); steelhelmet(s); headlamp(s); t2=t
    sc=cowl(s,'scarf',y=1.502,r=(.093,.099),fat=.028,rolls=3,seed=2); s.add(sc,'wool',hx(0x7d4a30),dye=6,part=SCARF,tris=300,far=70,spread=3)
    # a plate carrier with pouches
    pl=[panel('front',(0,1.30,.2),.27,.27,t2,thick=.026,face=(0,0,1),flap=False,puff=.25,n=9,round_=.16,off=.004),panel('back',(0,1.30,-.2),.28,.30,t2,thick=.024,face=(0,0,-1),flap=False,puff=.2,n=9,round_=.16,off=.004)]; tp=tree(ja,*pl)
    pl+=[panel('mp',(x,1.215,.25),.072,.115,tp,thick=.030,face=(x*1.5,0,1),flap=True) for x in(-.085,0,.085)]+[strap('sh',[(sd*.095,1.42,.15),(sd*.105,1.50,.02),(sd*.095,1.43,-.13)],.062,t2,thick=.012,off=.004) for sd in(1,-1)]+[strap('cb',[(.22*math.sin(a),1.225,.18*math.cos(a)) for a in np.linspace(0,2*math.pi,26,endpoint=False)],.085,s.torso(),thick=.008,off=.004,closed=True)]
    def web(q): seam_(q,np.clip(1-np.abs(np.sin(q['y']*105))/.10,0,1)*(np.abs(q['x'])<.15)*.5,.0012)
    s.add(glue('carrier',*pl),'nylon',hx(0x55563f),part=VEST,tris=980,far=180,spread=2,draw=web,wear=1.2)
    backpack(s,t=t2,color=0x5f5a42,roll=0x6d5f46,size=(.27,.37,.15)); backpack(s,t=t2,part=BIG,color=0x4f5440,roll=0x7a5a3a,size=(.34,.48,.20),pots=True,y=1.23); satchel(s,t2,color=0x5b4a34)
    kneepads(s,t2); pl=[panel('shin',(sd*.11,.34,.16),.105,.23,tree(tr),thick=.014,face=(sd*.15,0,1),flap=False,puff=.35,n=7,round_=.3,off=.004) for sd in(1,-1)]; s.add(glue('shins',*pl),'rubber',hx(0x33322c),part=GUARDS,tris=220,far=50,spread=2)
    flat=(points(tr),faces(tr)); gs=[]
    for i in(8,11): gs.append(wraps(s,i,.33,.12,4,.045,flat,seed=i,r=.12))
    s.add(glue('gaiters',*gs),'canvas',hx(0x6a5f48),part=TRAIL,tris=460,far=90,spread=1,dirt=1.5)
    more(s,t2); return s
def more(s,t):           # what you can sew yourself: a respirator, a tool belt, a long leather coat and a torn cloak
    toolbelt(s,t,part=TBELT); respirator(s,RESP)
    kept=list(s.under); s.under=[o for o in s.under if o.name.split('.')[0] not in('shirt','jacket')]+[s.cargo]
    co=top(s,'coat',hem=1.02,base=.030,loose=.85,open_=.050,rib=False,longer=1.04,frames=46,bendy=1.1,mass=.6,damp=9,skirt=(.56,.075,16,1.07,.95)); lip(co,.010); s.under.remove(co) if co in s.under else None; tc=tree(co)
    s.add(co,'leather',hx(0x4a3322),part=COAT,tris=1500,far=300,skirt=(.99,.64),draw=coatline,wear=1.5,dirt=.9); cl=collar(s,'ccol',y=1.505,high=.066,t=tc,out=.026,gap=.46); s.add(cl,'leather',hx(0x4a3322),part=COAT,tris=150,far=40,spread=2)
    be,bu=belt(s,y=1.05,wide=.050,t=tc); s.add(be,'leather',hx(0x2c1d13),part=COAT,tris=100,far=24,spread=2); s.add(bu,'metal',hx(0x9a8a62),part=COAT,tris=40,far=0,bone=0)
    s.under=kept; cloak(s,0x4d5238,part=CLOAK_,low=.90,dye=0); camo(s.pieces[-1]); hk=cowl(s,'cowlh',y=1.49,fat=.032,rolls=2,seed=5); s.add(hk,'wool',lin_(0x4d5238),part=CLOAK_,tris=260,far=60,spread=3); camo(s.pieces[-1])
def camo(piece):         # patches of earth and dry grass, dyed by hand
    old=piece.get('draw')
    def d(q):
        if old: old(q)
        over_(q,S(noise(q['pos'],9,31,3),.54,.60)*.8,(.085,.060,.036)); over_(q,S(noise(q['pos'],12,77,3),.60,.66)*.75,(.24,.21,.11)); tint_(q,S(noise(q['pos'],40,5,2),.5,.7)*.3,(.6,.6,.55))
    piece['draw']=d
def respirator(s,part):  # a half mask over nose and mouth, with a filter on each side
    ex,ey,ez=s.eye; who=lambda P,w:(w[:,2]>.5)&(P[:,2]>.085)&(P[:,1]<ey-.030)&(P[:,1]>ey-.108)&(np.abs(P[:,0])<.050)
    o=headwrap(s,'halfmask',who,lambda p:.014+.012*S(.045-abs(p[0]),0,.04),smooth=16,after=5); lip(o,.006); t=tree(o); cans=[]
    c,n=snap(t,(0,ey-.072,ez+.10)); n=unit(V3([0,-.25,1])); cans.append(rod(c-n*.010,c+n*.014,.021,.019,16))
    for sd in(1,-1):
        q,m=snap(t,(sd*.046,ey-.072,ez+.05)); m=unit(V3([sd*.9,-.20,.45])); cans+=[rod(q-m*.008,q+m*.010,.016,.016,12),rod(q+m*.008,q+m*.030,.031,.031,20),rod(q+m*.028,q+m*.033,.025,.025,16)]
    b=tree(s.body); st=[strap('rs',[(.092*math.sin(a),y+.01*math.cos(a),.03+.11*math.cos(a)) for a in np.linspace(.8,2*math.pi-.8,14)],.013,b,thick=.003,off=.004) for y in(ey-.020,ey-.074)]
    s.add(o,'rubber',hx(0x35383a),part=part,tris=340,far=60,bone=2,sharp=1.3); s.add(glue('rcans',*cans),'paint',hx(0x6a3b32),part=part,tris=260,far=50,bone=2); s.add(glue('rstraps',*st),'rubber',hx(0x1f1e1c),part=part,tris=90,far=0,bone=2,sharp=.7)
def guard():     # a soldier of the site, still in armor
    s=infected('deadguard',{'caucasian-male-young':.5,'african-male-young':.5,'male-young-maxmuscle-averageweight':.5,'male-young-averagemuscle-averageweight':.5},'skin_middleage_caucasian_male_bare.jpg',(.33,.255,.19),hair=0x1c1814,thick=.005,seed=90,leg=.20); s.light=.85; low_(s,0x4d5640,'canvas',seed=91,loose=.85,low=.15,ragged=.05,boot=.25,bc=0x241f1b)
    up_(s,'coat',0x4d5640,'canvas',hem=.94,wrist=.92,base=.020,seed=92,deep=.05,dr=(coatline,)); t2=s.tree()
    pl=[panel('front',(0,1.30,.2),.28,.28,t2,thick=.030,face=(0,0,1),flap=False,puff=.25,n=9,round_=.16,off=.004),panel('back',(0,1.30,-.2),.29,.31,t2,thick=.026,face=(0,0,-1),flap=False,puff=.2,n=9,round_=.16,off=.004)]; tp=tree(t_(s),*pl)
    pl+=[panel('mp',(x,1.205,.25),.075,.12,tp,thick=.032,face=(x*1.5,0,1),flap=True) for x in(-.085,0,.085)]+[strap('sh',[(sd*.095,1.42,.15),(sd*.105,1.50,.02),(sd*.095,1.43,-.13)],.064,t2,thick=.013,off=.004) for sd in(1,-1)]+[strap('cb',[(.22*math.sin(a),1.225,.18*math.cos(a)) for a in np.linspace(0,2*math.pi,26,endpoint=False)],.090,s.torso(),thick=.009,off=.004,closed=True)]
    def web(q): seam_(q,np.clip(1-np.abs(np.sin(q['y']*105))/.10,0,1)*(np.abs(q['x'])<.15)*.5,.0012); blotch(93)(q)
    s.add(glue('carrier',*pl),'nylon',hx(0x3f4234),tris=900,far=170,spread=2,draw=web,wear=1.4,dirt=1.6); steelhelmet(s,part=0); kneepads(s,t2,part=0)
    be,bu=belt(s,y=.985,t=t2); s.add(be,'leather',hx(0x2a241e),tris=100,far=24,spread=2); pouches(s,.965,(1.2,-1.3,2.5),t2,color=0x3f4234); return s
def t_(s): return s.under[-1]
def half2(o): c=o.copy(); c.data=o.data.copy(); bpy.context.scene.collection.objects.link(c); return c
def blotch_(seed):
    def d(q): tint_(q,S(noise(q['pos'],8,seed,3),.5,.7)*.45,(.6,.55,.48))
    return d
def ringroll(s,sh,sd):                # the sleeve, rolled up above the wrist
    P=points(sh); m=(P[:,0]*sd>.19); q=P[m]; low=q[:,1].min(); r=q[q[:,1]<low+.02]; c=r.mean(0); t=tree(sh); return strap('rl',[(c[0]+.07*math.sin(a),low+.016,c[2]+.07*math.cos(a)) for a in np.linspace(0,2*math.pi,18,endpoint=False)],.044,t,thick=.010,off=.003,closed=True,round_=True,smooth=3)
raiders.hero=hero; raiders.hguard=guard; raiders.HIDE['hero']=(JACKET,VEST,BIG,PACK,LAMP,HELMET,GUARDS,TRAIL)
if __name__=='__main__': [go(n) for n in sys.argv[1:]]
