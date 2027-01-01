# kit.py : what the survivor can wear over the clothes. Part of make.py.
from sew import *
tone=lambda h,lo=.62:tuple(hex_(h)/lo)
skull=B[:13380][B[:13380,1]>1.55]; skull=skull[np.abs(skull[:,0])<.079]; mid=np.array([0,1.70,.0]); mid[2]=(skull[:,2].min()+skull[:,2].max()-.02)/2
def reach(d,cloud,at,cone=.94):       # how far a cloud of points goes in one direction
    q=cloud-at; l=np.linalg.norm(q,axis=1); c=q@d/l; near=c>cone; return (l*c)[near].max() if near.any() else .05
def dome(low_front,low_back,out,rows=9,cols=24):      # a shell that follows the head, down to a slanted rim
    pts=[]
    for i in range(rows):
        row=[]
        for j in range(cols+1):
            b=2*np.pi*j/cols; rim=low_front*(np.cos(b)*.5+.5)+low_back*(.5-np.cos(b)*.5); a=np.pi/2-(np.pi/2-rim)*(i/(rows-1)); d=np.array([np.cos(a)*np.sin(b),np.sin(a),np.cos(a)*np.cos(b)]); row.append(reach(d,skull,mid))
        pts.append(row)
    r=np.array(pts); r[:,-1]=r[:,0]; r=ndimage.gaussian_filter1d(ndimage.gaussian_filter1d(r,1,axis=0,mode='nearest'),1.6,axis=1,mode='wrap'); r[0]=r[0].mean(); r[:,-1]=r[:,0]
    q=np.zeros((rows,cols+1,3))
    for i in range(rows):
        for j in range(cols+1):
            b=2*np.pi*(j%cols)/cols; rim=low_front*(np.cos(b)*.5+.5)+low_back*(.5-np.cos(b)*.5); a=np.pi/2-(np.pi/2-rim)*(i/(rows-1)); q[i,j]=mid+np.array([np.cos(a)*np.sin(b),np.sin(a),np.cos(a)*np.cos(b)])*(r[i,j]+out)
    return q
panels=[(i/6,0,i/6,1) for i in range(1,6)]
# cap: six panels, a button, a bent bill and a sweat band
c=dome(.36,-.10,.013); s=Sew().grid(c,2); rim=c[-1]
bill=[]
for i in range(5):
    k=i/4; row=[]
    for j in range(11):
        a=(j/10-.5)*2.0; edge=mid+np.array([np.sin(a)*1,0,np.cos(a)*1])*0; j2=int(round((a/(2*np.pi))%1*24)); f=(a/(2*np.pi)%1)*24; lo=int(np.floor(f)); base=rim[lo%24]*(1-f+lo)+rim[(lo+1)%24]*(f-lo)
        far=k*.072*np.cos(a*.75)**.6; row.append(base+np.array([0,-.012*k-.05*(base[0]/.09)**2*k*.35,far]))
    bill.append(row)
s.grid(bill,2,flip=False); s.grid(np.array(bill)+[0,-.004,0],2,flip=True); s.lump(c[0,0]+[0,.002,0],(.008,.005,.008),2,1,n=5,m=8)
pieces.append(s.piece(cloth(256,1,.35,panels),dye=D['trim'],tint=(1/.62,)*3,part=P['cap'],sharp=1))
# helmet: painted steel with a rim and a chin strap
h=dome(.30,-.42,.032); lip=h[-1:]+(h[-1:]-mid)*[.10,0,.10]+[0,-.004,0]
pieces.append(Sew().grid(np.concatenate([h,lip]),2).piece(plain(.5,128),tint=tone(0x4d5444,.5),part=P['helmet'],rough=.5,sharp=1))
band=dome(.36,-.04,.036)[-3:-1]; pieces.append(Sew().grid(band,2).piece(cloth(128,1),tint=tone(0x3a3f35),part=P['helmet'],sharp=.6))
chin=[]; ears=[B[:13380][np.argmin(np.linalg.norm(B[:13380]-[x*.09,1.63,.03],axis=1))] for x in(1,-1)]
def wrapUnder(n=17,out=.006):
    path=[]
    for i in range(n):
        a=np.pi*(i/(n-1)); d=np.array([np.cos(a),-np.sin(a)*1.05,.12]); d/=np.linalg.norm(d); at=np.array([0,1.63,.045]); cl=B[:13380][(B[:13380,1]>1.5)]; path.append(at+d*(reach(d,cl,at,.965)+out))
    return path
pieces.append(Sew().strap(wrapUnder(),.016,2,.003,(0,0,1)).piece(cloth(64),tint=tone(0x2b2723),part=P['helmet'],sharp=.4))
# head lamp on a band
band=dome(.40,.06,.017)[-2:]; pieces.append(Sew().grid(band,2).piece(cloth(128),tint=tone(0x2b2f31),part=P['lamp'],sharp=.5))
front=band.mean(0)[0]; pieces.append(Sew().lump(front+[0,0,.014],(.026,.021,.017),2,.5).piece(plain(.5),tint=tone(0x22262a,.5),part=P['lamp'],rough=.5)); pieces.append(Sew().lump(front+[0,0,.03],(.016,.014,.004),2,.7).piece(plain(.9),tint=(2.4,2.1,1.5),part=P['lamp'],rough=.2))
# scarf: two loose turns and a hanging end
def ring(at,rx,rz,fat,tall,n=24,m=9,tilt=0,seed=0):
    pts=[]
    for i in range(m+1):
        a=2*np.pi*i/m; row=[]
        for j in range(n+1):
            b=2*np.pi*j/n; w=1+.22*np.sin(b*3+seed)+.16*np.sin(b*7+seed*2+a); row.append(np.array(at)+[np.sin(b)*(rx+np.cos(a)*fat*w),np.sin(a)*tall*w+np.cos(b)*tilt,np.cos(b)*(rz+np.cos(a)*fat*w)])
        pts.append(row)
    return pts
nk=B[:13380][(np.abs(B[:13380,1]-1.50)<.012)&(np.abs(B[:13380,0])<.09)]; nx,nz,nc=np.abs(nk[:,0]).max(),(nk[:,2].max()-nk[:,2].min())/2,(nk[:,2].max()+nk[:,2].min())/2
s=Sew().grid(ring([0,1.468,nc],nx+.034,nz+.034,.022,.026,tilt=-.022),(1,2,.25),flip=True).grid(ring([0,1.503,nc+.004],nx+.016,nz+.018,.018,.022,tilt=-.016,seed=2),(1,2,.4),flip=True)
end=[[.03+.004*np.sin(i),1.47-i*.026,.0] for i in range(8)]
allc=np.concatenate([q.P[np.unique(np.concatenate(q.F))] for q in pieces if q.part in(P['jacket'],P['shirt'])]); torso=allc[(np.abs(allc[:,0])<.17)&(allc[:,1]>.95)]
def bodyOut(x,y,side=1,margin=.004,r=.035):       # how far forward (or back) the clothes come at a spot
    d=np.hypot(torso[:,0]-x,torso[:,1]-y); n=d<r
    while not n.any(): r*=1.4; n=d<r
    return (torso[n,2]*side).max()*side+margin*side
for e in end: e[2]=max(bodyOut(e[0],e[1],1,.01),.085)
s.strap(end,.075,1,.012,(1,0,.1)); pieces.append(s.piece(cloth(256,1.4,.3,folds=1.1),dye=D['trim'],tint=(1/.62,)*3,part=P['scarf'],sharp=1))
# straps over the shoulders that follow the clothes
def over(x,lowF,lowB,out=.008,lean=.0):
    path=[]; tops=allc[(np.abs(allc[:,0]-x)<.02)&(allc[:,1]>1.3)&(np.abs(allc[:,2])<.05)]; top=tops[:,1].max()
    for y in np.linspace(lowF,top-.05,8): path.append([x+lean*(top-y),y,bodyOut(x+lean*(top-y),y,1,out)])
    f=np.array(path[-1]); back=[[x+lean*(top-y),y,bodyOut(x+lean*(top-y),y,-1,out)] for y in np.linspace(top-.05,lowB,8)]; b=np.array(back[0]); c=(f+b)/2; c[1]=top-.05
    for z in np.linspace(f[2],b[2],9)[1:-1]:
        n=allc[(np.abs(allc[:,0]-x)<.028)&(np.abs(allc[:,2]-z)<.03)&(allc[:,1]>1.3)]; path.append([x,(n[:,1].max() if len(n) else top-.02)+out*.8,z])
    q=np.array(path+back); q[1:-1]=(q[:-2]+q[1:-1]*2+q[2:])/4; return q
# plate vest: front and back plates, pouches, straps and side bands
def plate(side,x0,y0,y1,out,rows=9,cols=11,thick=.022):
    outer=[]
    for i in range(rows):
        v=i/(rows-1); row=[]
        for j in range(cols):
            u=j/(cols-1)*2-1; y=y1+(y0-y1)*v; w=x0*(1-.22*max(0,1-v*3.4)); e=(1-abs(u)**5)*(1-abs(v*2-1)**7); row.append([u*w*side,y,bodyOut(u*w*side*.8,y,side,out+thick*e,.05)])
        outer.append(row)
    return outer
s=Sew(); 
for side in(1,-1): s.grid(plate(side,.155,1.07,1.40,.008),1)
for x in(.1,-.1): s.strap(over(x,1.36,1.34,.016),.05,1,.008,(1,0,0))
pieces.append(s.piece(cloth(256,1.6,.35,[(0,k/6,1,k/6) for k in range(1,6)],folds=.15),tint=tone(0x4a5040),part=P['vest'],sharp=1.1))
s=Sew()
for x in(-.1,0,.1): z=bodyOut(x,1.12,1,.05); s.lump([x,1.125,z],(.043,.062,.024),1,.42)
s.lump([.09,1.31,bodyOut(.09,1.31,1,.045)],(.045,.035,.016),1,.42)
pieces.append(s.piece(cloth(128,1.6,.35,[(0,.42,1,.42)]),tint=tone(0x6d6248),part=P['vest'],sharp=.9))
# packs
def pack_(part,color,flapc,half,at,extra):
    s=Sew(); s.lump(at,half,1,.38,n=13,m=20,sag=.035); pieces.append(s.piece(cloth(256,1.2,.4,[(.25,0,.25,1),(.75,0,.75,1),(0,.3,1,.3)],folds=.6),tint=tone(color),part=part,sharp=1.1))
    s=Sew(); s.lump(np.array(at)+[0,half[1]*.86,-.004],(half[0]*1.04,half[1]*.26,half[2]*1.07),1,.42,n=9,m=20,sag=.03); s.lump(np.array(at)+[0,-half[1]*.38,-half[2]*1.02],(half[0]*.68,half[1]*.42,.038),1,.4,n=9,m=14,sag=.03); pieces.append(s.piece(cloth(256,1.2,.35,[(0,.5,1,.5)],folds=.5),tint=tone(flapc),part=part,sharp=.9))
    s=Sew()
    for x in(.095,-.095): s.strap(over(x,1.12,1.18,.012,0.02*np.sign(x)),.042,1,.009,(1,0,0))
    for x in(.06,-.06): s.strap([[x,at[1]+half[1]*k,at[2]-half[2]*(1.12 if abs(k)<.95 else .9)] for k in(1.05,.8,.55,.3,.0)],.02,1,.004,(1,0,0))
    pieces.append(s.piece(cloth(128,1.5,.3),tint=tone(0x3a352b),part=part,sharp=.7)); extra()
bz=bodyOut(0,1.25,-1,0,.08)
def bedroll():
    s=Sew(); pts=[]
    for i in range(12):
        x=-.21+.42*i/11; r=.056*(1+.05*np.sin(i*2.1)); pts.append([[x,1.0+np.sin(a)*r,bz-.10-np.cos(a)*r] for a in np.linspace(0,2*np.pi,13)])
    s.grid(pts,1,flip=True)
    for e,f in((0,0),(11,1)): c=np.mean(pts[e][:-1],0); s.grid([[c]*13,pts[e]],1,flip=bool(f)==False)
    pieces.append(s.piece(cloth(128,1,.3,[(0,.3,1,.3),(0,.7,1,.7)]),tint=tone(0x8a7c58),part=P['big'],sharp=.9))
    s=Sew(); [s.lump([x,1.15,bz-.09],(.035,.10,.06),1,.42,sag=.03) for x in(.185,-.185)]; pieces.append(s.piece(cloth(128,1.2,.35,[(0,.7,1,.7)]),tint=tone(0x5c6449),part=P['big'],sharp=.8))
pack_(P['pack'],0x6b5a40,0x57502f,(.145,.19,.075),[0,1.24,bz-.08],lambda:None)
pack_(P['big'],0x4e5640,0x3f4634,(.155,.245,.092),[0,1.29,bz-.098],bedroll)
# knee guards and tall boots
legs=np.concatenate([q.P for q in pieces if q.dye==D['legs'] and q.part==0])
def around(cx,cz,y,side,a0,a1,out,n=9):       # an arc round a leg
    q=legs[(np.sign(legs[:,0])==side)&(np.abs(legs[:,1]-y)<.03)]; at=np.array([cx,y,cz]); row=[]
    for a in np.linspace(a0,a1,n): d=np.array([np.sin(a),0,np.cos(a)]); r=(q-at)[:,[0,2]]@d[[0,2]]; c=r/np.linalg.norm((q-at)[:,[0,2]],axis=1); row.append(at+d*(r[c>.93].max()+out))
    return row
s=Sew(); t=Sew(); b2=Sew()
for side in(1,-1):
    k=0 if side==1 else 3; shin=8+k; thigh=7+k
    s.grid([around(side*.1,.0,y,side,-1.0,1.0,o) for y,o in((.60,.004),(.585,.02),(.53,.032),(.47,.032),(.42,.02),(.405,.004))],shin)
    s.grid([around(side*.1,-.01,y,side,-.9,.9,o) for y,o in((.385,.004),(.37,.016),(.25,.018),(.2,.016),(.185,.004))],shin)
    for y in(.55,.45,.3): t.grid([around(side*.1,0,y+d,side,-np.pi,np.pi,.007,17) for d in(.011,-.011)],shin)
    b2.grid([around(side*.101,-.012,y,side,-np.pi,np.pi,o,17) for y,o in((.27,.006),(.262,.012),(.18,.012),(.105,.010))],shin)
pieces.append(s.piece(plain(.5,96),tint=tone(0x4a4f49,.5),part=P['guards'],rough=.5)); pieces.append(t.piece(cloth(64),tint=tone(0x2b2723),part=P['guards'],sharp=.4))
pieces.append(b2.piece(cloth(128,.5,.5,[(0,.2,1,.2),(.5,0,.5,1)],folds=.5),tint=tone(0x5a4330),part=P['trail'],rough=.65))

# satchel: a worn canvas bag on the left hip, its strap across the chest and the back
x0,x1=-.115,.185; f=[[x0+(x1-x0)*t,1.40-(1.40-.98)*t,bodyOut(x0+(x1-x0)*t,1.40-(1.40-.98)*t,1,.008)] for t in np.linspace(0,1,9)][::-1]
bk=[[x0+(x1-x0)*t,1.40-(1.40-.98)*t,bodyOut(x0+(x1-x0)*t,1.40-(1.40-.98)*t,-1,.008)] for t in np.linspace(0,1,9)]
near=allc[(np.abs(allc[:,0]-x0)<.03)&(allc[:,1]>1.3)]; top=[]
for z in np.linspace(f[-1][2],bk[0][2],7)[1:-1]: q=near[np.abs(near[:,2]-z)<.035]; top.append([x0,(q[:,1].max() if len(q) else 1.45)+.007,z])
path=np.array(f+top+bk); path[1:-1]=(path[:-2]+path[1:-1]*2+path[2:])/4
hip=[.205,.93,-.02]; path=np.concatenate([[[hip[0]-.005,hip[1]+.05,hip[2]+.09]],path,[[hip[0]-.005,hip[1]+.05,hip[2]-.09]]])
def low(q): return (1,0,float(np.clip((1.12-q[1])/.12,0,1))) if q[1]<1.12 else 1
pieces.append(Sew().strap(path,.036,low,.006,(.55,.85,.0)).piece(cloth(128,1.5,.4),tint=tone(0x5a4c36),part=15,sharp=.7))
s=Sew().lump(hip,(.045,.095,.125),0,.4,n=9,m=16,sag=.04).lump([hip[0]+.012,hip[1]+.03,hip[2]],(.042,.07,.13),0,.42,n=7,m=16,sag=.03)
pieces.append(s.piece(cloth(256,1.4,.5,[(0,.3,1,.3)],folds=.8),tint=tone(0x5f5238),part=15,sharp=1.))

# cargo pockets on both thighs, patches on the knees, and boots laced over the trousers
s=Sew(); t=Sew(); g=Sew(); l=Sew()
for side in(1,-1):
    k=0 if side==1 else 3; thigh=7+k; shin=8+k
    for y0,y1,o in((.77,.615,.02),):
        rows=[]
        for v,out in((0,.002),(.03,o),(.25,o+.004),(.3,o-.004),(.34,o+.003),(.9,o+.006),(1,.003)): A_=around(side*.1,.0,y0+(y1-y0)*v,side,side*.75,side*2.05,out,9); B_2=around(side*.1,.0,y0+(y1-y0)*v,side,side*.72,side*2.08,.0,9); rows.append([b if j in(0,8) else a for j,(a,b) in enumerate(zip(A_,B_2))])
        s.grid(rows if side>0 else [r[::-1] for r in rows],thigh,flip=side<0)
    rows=[[b if j in(0,len(q)-1) else a for j,(a,b) in enumerate(zip(q,around(side*.1,0,y,side,-.95,.95,-.001)))] for y,o in((.575,.0),(.56,.006),(.50,.008),(.44,.006),(.425,.0)) for q in [around(side*.1,0,y,side,-.95,.95,o)]]; t.grid(rows,shin)
    g.grid([around(side*.101,-.012,y,side,-np.pi,np.pi,o,17) for y,o in((.265,-.002),(.258,.010),(.235,.011),(.225,.007),(.19,.0085),(.16,.0085),(.13,.009),(.105,.009),(.085,.003))],shin)
    for y in(.24,.205,.17,.135): l.grid([around(side*.101,-.012,y+d,side,-.42,.42,o,5) for d,o in((.006,.008),(0,.013),(-.006,.008))],shin)
pieces.append(s.piece(cloth(256,1.4,.35,[(0,.3,1,.3),(.04,0,.04,1),(.96,0,.96,1)],folds=.5),dye=D['legs'],tint=(1/.58,)*3,sharp=1.1))
pieces.append(t.piece(cloth(128,1.6,.3,[(.05,0,.05,1),(.95,0,.95,1)]),dye=D['legs'],tint=(1/.8,)*3,sharp=1.))
pieces.append(g.piece(cloth(128,.4,.5,[(0,.2,1,.2)],folds=.4),dye=D['boots'],tint=(1/.55,)*3,rough=.6,sharp=1)); pieces.append(l.piece(cloth(64),tint=tone(0x9a8a68),sharp=.6))
