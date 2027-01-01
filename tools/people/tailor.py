# tailor.py : seams, cuffs, hems, pockets and patches painted on the clothes, and softer dirt, so each piece has an edge.
import numpy as np; from scipy import ndimage; from bake import lin,srgb
def spots(V,I,n):
    from dead import spots as s; return s(V,I,n)
band=lambda x,a,b,soft=.003:np.clip((x-a)/soft,0,1)*np.clip((b-x)/soft,0,1)
def marks(V,n):                 # which piece each pixel of the sheet belongs to
    m=np.full((n,n),-1); at=np.clip((V['uv']*n).astype(int),0,n-1); m[at[:,1],at[:,0]]=V['d']*32+V['t']; i=ndimage.distance_transform_edt(m<0,return_distances=False,return_indices=True); m=m[i[0],i[1]]; return m//32,m%32
def even(c,who,wide=36,much=.6):              # the big blotches fade, the small folds stay
    g=c.mean(-1); w=who.astype(float); soft=(ndimage.gaussian_filter(g*w,wide)+1e-4)/(ndimage.gaussian_filter(w,wide)+1e-3); mean=g[who].mean(); k=np.clip(mean/(soft+1e-3),.6,1.9)**much
    return np.where(who[...,None],c*k[...,None],c)
def hero(V,I,sheet):
    n=sheet.shape[0]; pos=spots(V,I,n); d,t=marks(V,n); c=lin(sheet[...,:3]); x,y,z=pos[...,0],pos[...,1],pos[...,2]; ax=np.abs(x)
    coat=(t==5)&(d==2); legs=(t==0)&(d==3); shirt=t==13; boots=d==4
    for who,much in((coat,.72),(legs,.72),(shirt,.5)): c=even(c,who,much=much)
    def paint(who,k,f): 
        nonlocal c; c=c*(1-(who*k)[...,None]*(1-np.array(f)))
    arm=ax>.19-.02*(y<1.0); D=(.30,.31,.33); L=(1.5,1.45,1.35); S=(.35,.35,.35)
    paint(coat&arm,band(y,.7,.915),D); paint(coat&arm,band(y,.915,.923),L)
    paint(coat&~arm,band(y,.7,.890),D); paint(coat&~arm,band(y,.890,.897),L)
    paint(coat,band(y,1.475,1.483),S); paint(coat,band(y,1.483,1.7),(.74,.76,.78)); paint(coat&~arm&(z<0),band(ax,-1,.005),S)
    paint(coat&arm,band(y,1.10,1.21)*band(z,-.2,-.005),(.55,.5,.44))                           # elbow patches
    knee=band(y,.45,.60)*band(z,.012,1); paint(legs,knee,(.52,.5,.48)); edge=(band(y,.444,.452)+band(y,.597,.605))*band(z,.012,1); paint(legs,np.clip(edge,0,1),L)
    pocket=band(y,.66,.80)*band(ax,.135,1)*band(z,-.06,.05); paint(legs,pocket,(.66,.65,.63)); paint(legs,band(y,.765,.773)*band(ax,.135,1)*band(z,-.06,.05),S)
    paint(legs,band(y,-1,.275),(.5,.48,.46)); paint(boots,band(y,-1,.022),(2.2,1.9,1.5))
    return np.dstack([srgb(np.clip(c,0,1)),sheet[...,3]]).astype(np.float32)
def dead(V,I,sheet,seed=1,bare=()):     # the infected: same seams, more wear
    n=sheet.shape[0]; pos=spots(V,I,n); d,t=marks(V,n); c=lin(sheet[...,:3]); x,y,z=pos[...,0],pos[...,1],pos[...,2]; ax=np.abs(x); coat=d==2; legs=d==3
    for who in(coat,legs):
        if who.sum()>200: c=even(c,who,wide=15,much=.5)
    def paint(who,k,f):
        nonlocal c; c=c*(1-(who*k)[...,None]*(1-np.array(f)))
    arm=ax>.185; D=(.45,.44,.43); S=(.38,.37,.36); soft=.006; yl=y[coat&~arm]; low=np.percentile(yl,2) if len(yl) else .9
    paint(coat&~arm,band(y,low+.035,low+.045,soft),S); paint(coat&~arm,band(y,0,low+.035,soft),(.72,.70,.68))
    paint(coat,band(y,1.47,1.48,soft),S); paint(coat&~arm&(z<0),band(ax,-1,.006,soft),S); paint(coat&arm,band(y,.7,.935,soft),D)
    paint(coat&~arm&(z>0),band(y,1.275,1.285,soft)*band(ax,.045,.125,soft),S)
    paint(legs,band(y,.43,.60,.02)*band(z,.0,1,.01),(.55,.50,.45)); paint(legs,band(y,.77,.78,soft)*band(ax,.08,.2,soft)*band(z,-.02,1),S); paint(legs,band(ax,.158,.168,soft)*band(z,-.03,.03),S); paint(legs,band(y,-1,.20,.03),(.55,.50,.46))
    al=sheet[...,3].copy()
    from dead import noise3
    for side,high in bare:          # a sleeve torn off: the arm below it is bare, and the edge is frayed
        edge=y-high-(noise3(pos*[1,.3,1],50,int(high*100),2)-.5)*.10; on=coat&(x*side>.17); al=np.where(on,np.minimum(al,np.clip(edge/.004,0,1)),al); c=np.where((on&(edge<.018))[...,None],c*.55,c)
    return np.dstack([srgb(np.clip(c,0,1)),al]).astype(np.float32)
