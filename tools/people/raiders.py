from finish import *
from gear import *
import pickle,sys
R='macrodetails/'; U=R+'universal-'; EX='expression/units/caucasian/'
ANGRY={EX+'eyebrows-left-down':.8,EX+'eyebrows-right-down':.8,EX+'nose-compression':.35,EX+'mouth-compression':.35}
def jacketline(q,open_=True):
    ax=np.abs(q['x']); arm=ax>.19; y=q['y']; seam_(q,band_(np.abs(y-1.10),-1,.002)*arm*0)
def trouserline(q):          # side seams, fly, knee patches, a hem
    x,y,z=np.abs(q['x']),q['y'],q['z']; out=np.arctan2(z-.0,x-.10); seam_(q,np.clip(1-np.abs(z-.002)/.0028,0,1)*(x>.13)); seam_(q,np.clip(1-np.abs(q['x'])/.0028,0,1)*(y>.83)); k=band_(y,.41,.60,.003)*band_(x,.045,.155,.003)*(z>.02); tint_(q,k*.45,(.66,.64,.62)); e=np.clip(band_(y,.404,.411)+band_(y,.599,.606),0,1)*band_(x,.045,.155,.003)*(z>.02); seam_(q,e,.001)
    for sd in(1,): p=np.clip(1-np.abs((x-.085)-(.97-y)*.9)/.003,0,1)*(z>.05)*band_(y,.90,.97); seam_(q,p)
def hoodieline(q):
    ax=np.abs(q['x']); y=q['y']; z=q['z']; arm=ax>.185; cuff=arm*S(-y,-.945,-.94); hem=(~arm)*S(-y,-.985,-.98); rib=np.clip(cuff+hem,0,1); r_=np.sin(np.where(arm,np.arctan2(z+.0,ax-.22)*26,np.arctan2(q['x'],z)*90)); q['h'][:]+=rib*r_*.0010; tint_(q,rib*S(-r_,.1,.9)*.35,(.6,.6,.6)); seam_(q,np.clip(band_(np.abs(y-.9425),-1,.002)*arm+band_(np.abs(y-.9825),-1,.002)*(~arm),0,1),.001)
    seam_(q,np.clip(1-np.abs(ax-.176-.015*(y-1.3))/.0026,0,1)*(y>1.27)*.8); pk=(z>0)*(~arm)*band_(ax,-.01,.135,.002)*band_(y,1.00,1.145,.002); edge=np.clip(1-np.abs(ax-.100-.10*np.clip(1.06-y,-.05,.06))/.0028,0,1)*(z>0)*band_(y,1.0,1.145); seam_(q,edge); seam_(q,np.clip(1-np.abs(y-1.146)/.0028,0,1)*(z>0)*(ax<.09)*(~arm))
def hair_(s,color,thick=.007): h=scalp(s,thick=thick); s.add(h,'hair',hx(color),dye=5,part=1,tris=300,far=70,bone=2,dirt=.3)
def r1():        # a toll taker: hoodie, a cut-off denim vest, a bandana, tires and road signs for armor
    b=Body({R+'caucasian-male-young':.6,R+'caucasian-male-old':.4,U+'male-young-averagemuscle-averageweight':1,**ANGRY,'nose/nose-hump-incr':.5,'head/head-rectangular':.4} if 0 else {R+'caucasian-male-young':.6,R+'caucasian-male-old':.4,U+'male-young-averagemuscle-averageweight':1,**ANGRY},hands=(34,46,28)); s=Person('raider1',b); s.iris=(.10,.13,.12)
    head(s,'skin_middleage_caucasian_male_bare.jpg',(.40,.255,.175),beard=.35,stubble=.8,brow=(.05,.035,.022),old=.5)
    tr=trousers(s,loose=.8); bt,la,cu=boots(s); ho=top(s,'hoodie',hem=.965,loose=.7,longer=1.09); lip(ho); t=s.tree()
    ve=top(s,'vest',hem=.995,neck=1.49,base=.027,loose=.8,wrist=9,longer=1.05,wider=.03,open_=.050,rib=False,cutout=lambda c:abs(c[0])>.178+.03*(c[1]<1.30),frames=22); lip(ve); t=s.tree()
    s.add(tr,'canvas',hx(0x7d7359),dye=3,tris=1050,draw=trouserline); s.add(ho,'fleece',hx(0x4a4640),dye=2,tris=1150,draw=hoodieline); s.add(bt,'leather',hx(0x4b3827),tris=600,far=120); s.add(la,'rope',hx(0x8d7f62),tris=120,far=0,sharp=.7); s.add(cu,'leather',hx(0x35281c),tris=90,far=0)
    def den(q): ax=np.abs(q['x']); y=q['y']; z=q['z']; seam_(q,np.clip(1-np.abs(y-1.355)/.0026,0,1)*(ax<.17)); seam_(q,np.clip(1-np.abs(ax-.095)/.0026,0,1)*(z>0)*(y<1.355)); fr=S(-np.abs(ax-.060),-.008,-.004)*(z>.0)*(y<1.5); tint_(q,fr*.3,(1.35,1.35,1.3))
    s.add(ve,'denim',hx(0x343b42),tris=620,draw=den,wear=1.3); cl=collar(s,y=1.50,high=.040,t=t); s.add(cl,'denim',hx(0x343b42),tris=120,far=30,spread=2)
    hd=cowl(s,'hooddown',y=1.475,fat=.026,rolls=2); s.add(hd,'fleece',hx(0x4a4640),dye=2,part=0,tris=260,far=60,spread=3)
    gl=gloves(s); s.add(gl,'leather',hx(0x3b2f25),tris=620,far=110,draw=lambda q:over_(q,S(-q['y'],-.800,-.795)*.0,(0,0,0)))
    be,bu=belt(s,y=.985,t=tree(tr)); s.add(be,'leather',hx(0x35261a),tris=100,far=24,spread=2); s.add(bu,'metal',hx(0x8a8271),tris=40,far=0,bone=0)
    pouches(s,.975,(1.15,2.35,-1.5),t); t2=s.tree(); pk=glue('cargo',*[panel('p',(sd*.2,.715,-.0),.150,.175,t2,face=(sd,0,.25)) for sd in(1,-1)]); s.add(pk,'canvas',hx(0x7d7359),dye=3,tris=200,far=40,spread=2)
    kneepads(s,t2); hair_(s,0x3a2c20); bandana(s,0x7a2f24); beanie(s,0x3a3c38); motorhelmet(s); goggles(s,part=HELMET,up=.062,t=tree(bpy.data.objects['helmet'])); tirepad(s,1,t=t2); signplate(s,t=t2,kind='stop'); backpack(s,t=t2,color=0x5a5840,roll=0x6a4a38)
    return s
def plaid(a,b,f=1.):
    def d(q):
        x=np.where(np.abs(q['x'])>.185,np.arctan2(q['z'],np.abs(q['x'])-.21)*.06,np.arctan2(q['x'],q['z'])*.15); y=q['y']; u=S(np.sin(x*150*f),-.1,.1); v=S(np.sin(y*150*f),-.1,.1); tint_(q,u*.5,a); tint_(q,v*.5,a); tint_(q,np.clip(1-np.abs(np.sin(x*75*f+.4))/.10,0,1)*.6,b); tint_(q,np.clip(1-np.abs(np.sin(y*75*f+.4))/.10,0,1)*.6,b)
    return d
def both(*fs):
    def d(q): [f(q) for f in fs]
    return d
def coatline(q):
    ax=np.abs(q['x']); y=q['y']; z=q['z']; arm=ax>.19; seam_(q,np.clip(1-np.abs(ax-.172-.02*(y-1.3))/.0026,0,1)*(y>1.28)); seam_(q,np.clip(1-np.abs(y-1.40)/.0026,0,1)*(z<0)*(~arm)); seam_(q,np.clip(1-np.abs(q['x'])/.0026,0,1)*(z<0)*(y<1.40)); cu=arm*band_(y,.90,.955); tint_(q,cu*.35,(.72,.70,.68)); seam_(q,np.clip(1-np.abs(y-.956)/.0026,0,1)*arm)
    for sd in(1,-1): p=q['x']*sd; e=np.maximum(np.abs(p-.115)/.052,np.abs(y-1.03)/.055); seam_(q,np.clip(1-np.abs(e-1)/.06,0,1)*(z>.03)*(~arm)*.9)
def r2():        # the heavy one: a big man in a work coat and a welder's shield, tires on both shoulders
    b=Body({R+'african-male-young':.55,R+'caucasian-male-old':.45,U+'male-young-maxmuscle-averageweight':.65,U+'male-young-maxmuscle-maxweight':.35,**ANGRY},hands=(36,50,30)); s=Person('raider2',b); s.iris=(.05,.03,.02)
    head(s,'skin_middleage_african_male_bare.jpg',(.20,.115,.075),beard=.9,stubble=1,brow=(.02,.015,.012),old=.6)
    tr=trousers(s,loose=.95); bt,la,cu=boots(s,fat=.013); sh=top(s,'shirt',hem=.965,wrist=1.2,loose=.8,base=.013,rib=False,frames=24); lip(sh)
    co=top(s,'coat',hem=.915,base=.028,loose=1.1,open_=.062,rib=False,longer=1.07,frames=32,skirt=None,bendy=.9,mass=.5); lip(co,.012); t=s.tree(); cl=collar(s,y=1.505,high=.055,t=t,out=.022,gap=.5)
    s.add(tr,'denim',hx(0x3a4450),dye=3,tris=1050,draw=trouserline,wear=1.3); s.add(sh,'cotton',hx(0x8c8674),tris=420,far=90); s.add(co,'canvas',hx(0x6a4f33),dye=2,tris=1400,draw=coatline,wear=1.3); s.add(cl,'fleece',hx(0x4a3a2a),tris=130,far=34,spread=2); s.add(bt,'leather',hx(0x2f261e),tris=600,far=120); s.add(la,'rope',hx(0x6a5f4a),tris=110,far=0,sharp=.7); s.add(cu,'leather',hx(0x251d16),tris=90,far=0)
    gl=gloves(s,y=.945,fat=.005); s.add(gl,'leather',hx(0x6a4a2c),tris=620,far=120); be,bu=belt(s,y=.985,wide=.05,t=tree(tr,sh)); s.add(be,'leather',hx(0x2a1f16),tris=100,far=24,spread=2); s.add(bu,'metal',hx(0x8a8271),tris=40,far=0,bone=0)
    t2=s.tree(); hair_(s,0x1a1512,.005); weldmask(s); beanie(s,0x4a3a30); tirepad(s,1,t=t2,scale=1.12); tirepad(s,-1,t=t2,scale=1.12); signplate(s,t=t2,kind='hazard',size=(.28,.25),at=(0,1.25,.14)); kneepads(s,t2,kind='metal',color=0x6a665c); motorhelmet(s,0x3c4038,stripe=0x8a3a22); pouches(s,.965,(-1.2,1.3,2.3),t2); backpack(s,t=t2,color=0x4a4436,roll=0x3c4a42,size=(.29,.34,.15))
    return s
def r3():        # one of the Crows: a thin figure under a torn hooded cloak, gas mask, wrapped arms and legs
    b=Body({R+'caucasian-male-young':.8,R+'asian-male-young':.2,U+'male-young-averagemuscle-minweight':.75,U+'male-young-averagemuscle-averageweight':.25,**ANGRY},hands=(34,46,28)); s=Person('raider3',b); s.iris=(.16,.20,.22)
    head(s,'skin_young_caucasian_male_bare.jpg',(.42,.29,.21),stubble=.5,brow=(.03,.022,.016),grime=.8)
    tr=trousers(s,loose=.6); bt,la,cu=boots(s,high=.25); sh=top(s,'shirt',hem=.93,loose=.8,base=.014,longer=1.12); lip(sh); t=s.tree()
    s.add(tr,'canvas',hx(0x3a3a38),dye=3,tris=950,draw=trouserline); s.add(sh,'wool',hx(0x4a4844),dye=2,tris=1050,draw=hoodieline); s.add(bt,'leather',hx(0x2a241f),tris=560,far=110); s.add(la,'rope',hx(0x5f5646),tris=110,far=0,sharp=.7); s.add(cu,'leather',hx(0x221c17),tris=80,far=0)
    j_=joined('j',[sh,tr]); flat=(points(j_),faces(j_)); bpy.data.objects.remove(j_); wr=glue('wraps',*[wraps(s,i,1.10,.93,4,.034,flat,seed=i) for i in(4,6)],*[wraps(s,i,.46,.25,4,.046,flat,seed=i,r=.10) for i in(8,11)]); s.add(wr,'cotton',hx(0x6f6654),tris=560,far=90,spread=1,dirt=1.5)
    gl=gloves(s,fat=.003); s.add(gl,'leather',hx(0x241f1b),tris=600,far=110); be,bu=belt(s,y=1.0,t=t); s.add(be,'leather',hx(0x2f241a),tris=100,far=24,spread=2); s.add(bu,'metal',hx(0x77705f),tris=40,far=0,bone=0); pouches(s,.96,(1.2,-1.25,-2.1,2.2),t,color=0x352a1e)
    hair_(s,0x2a211a); gasmask(s); cloak(s,0x2e2d2c,low=.86); hd=hoodup(s,big=1.06); s.add(hd,'wool',lin_(0x2e2d2c),dye=2,part=HOOD,tris=420,far=100,spread=3,dirt=1.2); ck=cowl(s,'cowlc',y=1.485,fat=.030,rolls=2); s.add(ck,'wool',lin_(0x2e2d2c),dye=2,tris=260,far=60,spread=3); beanie(s,0x2c2b2a); quiver(s,s.tree()); bandana(s,0x3c3a36,part=SCARF); return s
def r4():        # who leads them: a long leather coat, a scarf, a wide hat
    b=Body({R+'caucasian-male-old':.75,R+'caucasian-male-young':.25,U+'male-old-averagemuscle-averageweight':.6,U+'male-young-averagemuscle-averageweight':.4,**ANGRY},hands=(34,46,28)); s=Person('raider4',b); s.iris=(.20,.26,.28)
    head(s,'skin_old_caucasian_male_bare.jpg',(.40,.275,.20),beard=.75,stubble=1,brow=(.16,.14,.12),old=1); tr=trousers(s,loose=.9); bt,la,cu=boots(s,high=.29); sh=top(s,'shirt',hem=.93,loose=.8,base=.013); lip(sh)
    co=top(s,'coat',hem=1.02,base=.026,loose=.8,open_=.050,rib=False,longer=1.04,frames=46,bendy=1.1,mass=.6,damp=9,skirt=(.52,.075,16,1.07,.95)); lip(co,.010); t=s.tree(); cl=collar(s,y=1.505,high=.070,t=t,out=.026,gap=.46)
    s.add(tr,'canvas',hx(0x3f3a33),dye=3,tris=900,draw=trouserline); s.add(sh,'cotton',hx(0x57524a),tris=460,far=90); s.add(co,'leather',hx(0x3d2c20),dye=2,tris=1650,far=330,skirt=(.99,.60),draw=coatline,wear=1.4,dirt=.9); s.add(cl,'leather',hx(0x3d2c20),dye=2,tris=150,far=40,spread=2); s.add(bt,'leather',hx(0x2b2119),tris=600,far=120); s.add(la,'rope',hx(0x5a4f3c),tris=110,far=0,sharp=.7); s.add(cu,'leather',hx(0x221a13),tris=90,far=0)
    gl=gloves(s); s.add(gl,'leather',hx(0x2a211a),tris=620,far=120); be,bu=belt(s,y=1.05,wide=.052); s.add(be,'leather',hx(0x2a1d13),tris=100,far=24,spread=2); s.add(bu,'metal',hx(0x9a8a62),tris=40,far=0,bone=0)
    t2=s.tree(); sc=cowl(s,'scarf',y=1.515,r=(.100,.105),fat=.036,rolls=3); s.add(sc,'wool',hx(0x6b2c22),dye=6,part=SCARF,tris=300,far=70,spread=3); brimhat(s,0x33281e); hair=scalp(s,thick=.010); s.add(hair,'hair',hx(0x4d463d),dye=5,part=1,tris=380,far=80,bone=2,dirt=.3); tirepad(s,1,t=t2,scale=1.05); gasmask(s,single=True); signplate(s,t=t2,kind='arrow',size=(.21,.21),at=(0,1.28,.14))
    bd=strap('bandolier',[(-.12,1.49,-.03),(-.10,1.46,.08),(0,1.30,.16),(.13,1.13,.12),(.19,1.05,.0),(.13,1.12,-.11),(0,1.30,-.15),(-.10,1.46,-.09),(-.12,1.49,-.03)],.052,t2,thick=.006,off=.004); pp=[]
    tb=tree(bd)
    for k in range(7): u=k/6; c=snap(tb,V3([-.085,1.44,.13])*(1-u)+V3([.13,1.14,.15])*u,.006)[0]; pp.append(rod(c+[.012,.020,.0],c+[-.012,-.022,.0],.0085,.0085,8))
    s.add(bd,'leather',hx(0x3a2817),part=TOOL,tris=170,far=40,spread=2); s.add(glue('tubes',*pp),'metal',hx(0x8a6a35),part=TOOL,tris=170,far=20,bone=1); return s
def go(name,pic=True):
    fresh(); t=time.time(); s=globals()[name](); print(name,'made',round(time.time()-t),flush=True)
    if pic: preview(s,f'/tmp/p_{name}_',hide=tuple(HIDE.get(name,())))
    r=finish(s); pickle.dump((s.name,*r),open(f'/tmp/new_{s.name}.pkl','wb')); print('saved',s.name,flush=True)
HIDE=dict(r1=(CAP,))
if __name__=='__main__':
    for n in sys.argv[1:]: go(n)
