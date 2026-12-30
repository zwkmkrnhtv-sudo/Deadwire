from bake import *; import json,sys,os
R='macrodetails/'
w={R+'caucasian-male-young':.74,R+'caucasian-male-old':.26,R+'universal-male-young-maxmuscle-averageweight':.42,R+'universal-male-young-averagemuscle-minweight':.1,
  'chin/chin-width-incr':.2,'chin/chin-bones-incr':.2,'head/head-rectangular':.1,'eyebrows/eyebrows-trans-down':.15,'mouth/mouth-lowerlip-volume-decr':.2,'mouth/mouth-upperlip-volume-decr':.15,'cheek/l-cheek-volume-decr':.25,'cheek/r-cheek-volume-decr':.25,'neck/neck-scale-horiz-incr':.2}
p,M=person(w,tall=1.80,fingers=(40,58,30),thumb=(26,6,18))
P=dict(hair=1,cap=3,helmet=4,jacket=5,vest=6,pack=7,big=8,lamp=9,guards=10,trail=11,scarf=12,shirt=13,shoes=14)
D=dict(skin=1,coat=2,legs=3,boots=4,hair=5,trim=6)
def wear(name,**k):
    m,a,q,r,rw=fit(name,p); ww=np.clip((W[r]*rw[:,:,None]).sum(1),0,None); ww/=ww.sum(1,keepdims=True)
    F,U=polys(a['faceSizes'],a['faceVerts'],a['faceUVs']); return m,a,bend(q,ww,M),ww,F,U,a['uvs'].reshape(-1,2).astype(float)
def pick(F,U,uv,test):
    keep=[i for i,u in enumerate(U) if test(*uv[u].mean(0))]; return [F[i] for i in keep],[U[i] for i in keep]
pieces=[]; three=lambda w:w@MAP
F,U=polys([4]*13378,BASE['faceVerts'],BASE['faceUVs']); uv=BASE['uvs'].reshape(-1,2).astype(float); B=bend(p,W,M)
face=[i for i,f in enumerate(F) if max(f)<13380 and B[f][:,1].min()>1.40 and abs(B[f][:,0]).max()<.115]
skin=pic('skin_middleage_caucasian_male_bare.jpg')
def red(i): x,y=uv[U[i]].mean(0); c=skin[int((1-y)*2047),int(x*2047)]; return c[0]/(c[1]+.01)>1.75
face=[face[i] for isl in islands([F[i] for i in face],[U[i] for i in face]) if np.mean([red(face[i]) for i in isl])<.5 and len(isl)>40 for i in isl]
skin=pic('skin_middleage_caucasian_male_bare.jpg'); skin[...,:3]=np.clip(skin[...,:3]*[1.0,.97,.95],0,1)
S=level(skin,.42,mask=np.ones(skin.shape[:2],bool))
eye=joint(p,'eye.L____head'); mouth=bend(joint(p,'oris01____head')[None],W[np.argmin(np.linalg.norm(p[:13380]-joint(p,'oris01____head'),axis=1))][None],M)[0]; eyeY=B[np.argmin(np.linalg.norm(p[:13380]-eye,axis=1))][1]
print('eye',eyeY,'mouth',mouth,'top',B[:13380,1].max())
def grey(y,x,z):       # stubble: jaw, chin and lip, fading into the cheeks
    low=1/(1+np.exp((y-(mouth[1]+.012+np.abs(x)*.28))/.006)); up=1/(1+np.exp(-(y-(mouth[1]-.085))/.008)); lips=np.exp(-((x/.026)**2+((y-mouth[1])/.0085)**2)**2); front=1/(1+np.exp(-(z-.0)/.012)); return low*up*(1-lips)*front
beard=grey(B[:,1],B[:,0],B[:,2])[:,None]; tint=np.array([1/.42]*3)*(1-beard*np.array([[.5,.44,.38]]))
pieces.append(Piece(B,three(W),[F[i] for i in face],[U[i] for i in face],uv,S,None,.7,dye=D['skin'],tint=tint,rough=.52))
def fitted(name):
    m,a,q,ww,F,U,t=wear(name); return m,a,q,three(ww),F,U,t
def add(name,test=None,dye=0,lo=.5,to=None,**k):       # test: which islands, by the middle of their picture and body spots
    m,a,q,ww,F,U,t=fitted(name); f=k.pop('picture',None) or m['material']['diffuse']
    if test:
        keep=[]
        for isl in islands(F,U):
            if test(t[np.unique(np.concatenate([U[j] for j in isl]))].mean(0),q[np.unique(np.concatenate([F[j] for j in isl]))].mean(0)): keep+=isl
        F=[F[i] for i in keep];U=[U[i] for i in keep]
    c=pic(f); n=m.get('material',{}).get('normal')
    if lo:
        d=f.replace('.','_dye.'); g=pic(d) if os.path.exists(TEX+d) else c; H,Wd=g.shape[:2]; mask=np.zeros((H,Wd),bool)
        for u in U: x,y=t[u].mean(0); mask[min(H-1,int((1-y)*H)),min(Wd-1,int(x*Wd))]=True
        c=level(g,lo,mask&(g[...,3]>.5) if (mask&(g[...,3]>.5)).any() else None,keep=1.)
        k['tint']=np.array(to if to is not None else (1,1,1))/lo
    pieces.append(Piece(q,ww,F,U,t,c,pic(n,'RGB') if n else None,dye=dye,**k)); return pieces[-1]
def hex_(h): return lin(np.array([(h>>16&255)/255,(h>>8&255)/255,(h&255)/255]))
# hands: a lighter mesh is enough
m,a,q,r,rw=fit('body_male1591',p); ww=np.clip((W[r]*rw[:,:,None]).sum(1),0,None); ww/=ww.sum(1,keepdims=True); F,U=polys(a['faceSizes'],a['faceVerts'],a['faceUVs']); t=a['uvs'].reshape(-1,2).astype(float); hb=[i for i,b in enumerate(BONES) if b[:5]=='wrist' or b[:6] in('finger','metaca')]
hand=ww[:,hb].sum(1); keep=[i for i,f in enumerate(F) if hand[f].max()>.05]; Q=bend(q,ww,M)
from sew import cloth as cl_
gl=cl_(512,.2,.45,folds=.9)      # worn leather gloves
pieces.append(Piece(Q,three(ww),[F[i] for i in keep],[U[i] for i in keep],t,gl[0],gl[1][...,:3],.8,dye=0,tint=hex_(0x4b3d2f)/.62,rough=.8))
