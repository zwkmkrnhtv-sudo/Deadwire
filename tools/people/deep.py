# deep.py : paints depth into the finished people, so clothes read as layers from the height of the game's camera.
# Shade where one thing covers another (under the jacket, the arms, the chin), light on what faces the sky, and firmer folds.
import numpy as np; from scipy import ndimage
from bake import lin,srgb
def solid(P,I,step=.011):
    lo=P.min(0)-.12; n=np.ceil((P.max(0)+.12-lo)/step).astype(int)+1; G=np.zeros(n,bool); T=P[I.reshape(-1,3)]
    size=np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1); rnd=np.random.default_rng(1); many=np.clip(np.ceil(size/step**2*2.5),3,60).astype(int); t=np.repeat(np.arange(len(T)),many); a,b=rnd.random((2,len(t))); s=a+b>1; a[s],b[s]=1-a[s],1-b[s]
    q=T[t,0]*(1-a-b)[:,None]+T[t,1]*a[:,None]+T[t,2]*b[:,None]; i=((q-lo)/step).astype(int); G[i[:,0],i[:,1],i[:,2]]=True
    shut=ndimage.binary_closing(G,iterations=2); return ndimage.binary_fill_holes(shut)|G,lo,step
def covered(P,N,I):                    # 0 open sky, 1 deep in a corner
    G,lo,step=solid(P,I); G=G.astype(np.float32); out=np.zeros(len(P)); total=0
    for d,w in((.03,1.),(.06,1.1),(.11,.9)):
        B=ndimage.gaussian_filter(G,d*.55/step); at=(P+N*d-lo)/step; out+=w*ndimage.map_coordinates(B,at.T,order=1,mode='nearest'); total+=w
    return out/total
def deepen(V,I,who=None,strong=1.):    # who: the corners that stand in the way; the rest only gets shade
    P,N=V['p'],V['n'].copy(); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9; J=I if who is None else I.reshape(-1,3)[who[I.reshape(-1,3)].all(1)].ravel()
    c=covered(P,N,J); k=np.clip((c-.13)/.36,0,1); shade=1-.62*strong*k**.85
    sky=.90+.16*np.clip(N[:,1],0,1)-.10*np.clip(-N[:,1],0,1); low=.90+.10*np.clip((P[:,1]-.1)/.8,0,1)
    V=dict(V); V['c']=V['c']*(shade*sky*low)[:,None]*1.1; return V,shade
def crisp(sheet,bumps,cloth,wide=7,more=.75):        # firmer folds and seams. cloth: which pixels of the sheet
    L=lin(sheet[...,:3]); g=L.mean(-1); soft=ndimage.gaussian_filter(g,wide); k=(g+.02)/(soft+.02); k=np.clip(k,.35,2.4)**more
    out=np.where(cloth[...,None],np.clip(L*k[...,None],0,1),L); return np.dstack([srgb(out),sheet[...,3]]).astype(np.float32)
