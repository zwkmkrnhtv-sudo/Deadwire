# stuff.py : what things are made of. Color, roughness and small relief for every pixel, from where it lies, how shaded and how worn it is.
import numpy as np
from wear import noise,S
def mix(a,b,t): t=np.asarray(t)[:,None] if np.ndim(t) else t; return a*(1-t)+b*t
BARE=np.array([.30,.29,.28]); RUST=np.array([.20,.085,.035]); MUD=np.array([.105,.078,.052])
def cover(p,pos,ao,cav,im,per):
    k=p['kind']; n=len(pos); base=np.array(p['color'],float); dye=p['dye']>0; seed=p.get('seed',hash(p['o'].name)%97); big=noise(pos,7,seed); mid=noise(pos,24,seed+1); small=noise(pos,90,seed+2,2); edge=np.clip(-cav,0,1); deep=np.clip(cav,0,1); wear=p['wear']; dirt=p['dirt']
    c=np.tile(base,(n,1)) if im is None else im*base; h=np.zeros(n); r=np.full(n,.92); al=np.ones(n); mul=np.ones((n,3))
    if k in('cotton','fleece','canvas','denim','wool','nylon'):
        strong=dict(cotton=.5,fleece=.45,canvas=.9,denim=1.1,wool=.6,nylon=.4)[k]*wear
        c=c*(1+.30*(big-.5)+.22*(mid-.5)+.30*(small-.5)*(1.3 if k in('wool','denim','canvas') else .7))[:,None]
        c=mix(c,c*1.55+.018,np.clip(edge*1.5*strong*(.4+mid)+S(big,.62,.85)*.28*strong,0,.8))             # rubbed pale where it folds and on top
        h=(small-.5)*.0009*(1.6 if k in('wool','canvas') else 1); r=.93-.25*(k=='nylon')
    elif k=='leather':
        c=c*(1+.5*(mid-.5)+.3*(small-.5))[:,None]; c=mix(c,c*1.9+np.array([.05,.035,.022]),np.clip(edge*1.7*wear*(.3+mid)+S(small*.6+mid*.4,.60,.74)*.35*wear,0,.85)); cr=np.abs(noise(pos,60,seed+5,2)-.5); h=-np.clip(.05-cr,0,.05)*.012; c*=(1-.35*np.clip(.04-cr,0,.04)/.04)[:,None]; r=.62+.25*mid
    elif k=='rubber': c=c*(1+.35*(mid-.5))[:,None]; c=mix(c,MUD*1.3,S(mid,.55,.8)*.5*dirt); r=.8
    elif k in('metal','paint'):
        c=c*(1+.25*(mid-.5)+.18*(small-.5))[:,None]
        if k=='paint': chip=S(edge*1.3*wear+noise(pos,42,seed+6)*.75,.72,.80); c=mix(c,BARE*(.6+.5*small)[:,None],chip); h=-chip*.0008
        rust=S(noise(pos,17,seed+7)+deep*.25+(small-.5)*.25,.60,.78)*wear; c=mix(c,RUST*(.5+1.1*small)[:,None],rust*.85); r=np.where(rust>.4,.92,.42+.25*mid); h=h+rust*(small-.5)*.001
    elif k=='glass': r=np.full(n,.12); c=c*(1+.5*(big-.5))[:,None]; c=mix(c,MUD,S(mid,.5,.8)*.35)
    elif k=='skin':
        c=c*(1+.22*(mid-.5)+.10*(small-.5))[:,None]; r=.60+.15*mid; h=(small-.5)*.0004
    elif k=='hair': s_=noise(pos*[1,.25,1],120,seed+3,2); c=c*(.55+.9*s_)[:,None]; r=np.full(n,.7); h=(s_-.5)*.002
    elif k=='fur': s_=noise(pos,110,seed+3,2); c=c*(.45+1.1*s_)[:,None]; h=(s_-.5)*.004
    elif k=='rope': w_=np.sin((pos[:,0]+pos[:,1]*1.3+pos[:,2])*700); c=c*(.8+.25*w_)[:,None]; h=w_*.0007
    if p['draw']: 
        ctx=dict(x=pos[:,0],y=pos[:,1],z=pos[:,2],c=c,h=h,r=r,al=al,big=big,mid=mid,small=small,pos=pos,edge=edge,deep=deep); p['draw'](ctx); c,h,r,al=ctx['c'],ctx['h'],ctx['r'],ctx['al']
    # dirt: in every crease, mud from the ground up, and old stains
    if k not in('glass',):
        y=pos[:,1]; c=mix(c,(c*.35+MUD*.25) if not dye else c*np.array([.52,.44,.36]),np.clip(deep*1.5,0,1)*.65*dirt)
        mud=S(.62+(big-.5)*.5-y,0,.62)*dirt; c=mix(c,MUD*(.6+.9*small)[:,None] if not dye else c*np.array([.50,.42,.33])+.02,mud*(.72 if k!='skin' else .2)); 
        st=S(noise(pos*[1,.6,1],9,seed+9),.62,.72)*.45*dirt; c=mix(c,c*np.array([.62,.55,.48]),st)
    sh=np.clip(.30+.78*ao**1.15,0,1.06); c=c*sh[:,None]*(1-.25*deep[:,None])
    return np.clip(c,0,1),np.broadcast_to(np.clip(r,.05,1),(n,)).copy(),h,al
def band(x,a,b,soft=.002): return np.clip((x-a)/soft,0,1)*np.clip((b-x)/soft,0,1)
def line(x,at,wide=.0035): return np.clip(1-np.abs(x-at)/wide,0,1)
def tint(q,k,f): q['c']=q['c']*(1-np.asarray(k)[:,None]*(1-np.array(f)))
def over(q,k,color): k=np.asarray(k)[:,None]; q['c']=q['c']*(1-k)+np.array(color)*k
def seam(q,k,deep=.0016): tint(q,k,(.45,.44,.43)); q['h']=q['h']-k*deep
