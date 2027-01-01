from hero import *; import json,sys
add('eyes_low-poly',None,lo=0,picture='eyes_brown.png',sharp=.16,rough=.15); 
c=pieces[-1].color; c[...,:3]=np.clip(c[...,:3]*.93,0,1); c[...,3]=1
add('eyebrows_eyebrow001',dye=D['hair'],lo=0,picture='eyebrows_eyebrow001.png',two=True,sharp=.3); pieces[-1].color[...,:3]=.55; pieces[-1].tint=np.array([1.6]*3)
# shirt, trousers with a belt
shirt=lambda t,b:b[1]>.97
add('outfit_male_casualsuit01',shirt,lo=.5,to=hex_(0x7d776a),part=P['shirt'],sharp=.62)
add('outfit_male_casualsuit01',lambda t,b:b[1]<.9,dye=D['legs'],lo=.5,sharp=.62)
stripes=[(.75,.40),(.11,.80),(.63,.85),(.9,.6)]
inner=lambda t:min(np.hypot(t[0]-a,t[1]-b) for a,b in stripes)<.075
add('outfit_male_casualsuit05',lambda t,b:b[1]>.83 and not inner(t),dye=D['coat'],lo=.5,part=P['jacket'],sharp=.72)
add('outfit_male_casualsuit05',lambda t,b:b[1]>.9 and inner(t),lo=.5,to=hex_(0x7d776a)*1.0,part=P['jacket'],sharp=.5)
c=pieces[-1].color; g=c[...,:3]; pieces[-1].color=np.dstack([np.clip(.735+(g-.735)*.16,0,1),c[...,3:]]).astype(np.float32)
add('shoes_shoes02',dye=D['boots'],lo=.4,sharp=.45,rough=.6)
add('hair_short01',dye=D['hair'],lo=.35,to=(.8,.8,.8),part=P['hair'],two=True,sharp=.6,rough=.7)
hairP=pieces[-1]
import copy      # the hair below a hat stays in view
low=[i for i,f in enumerate(hairP.F) if hairP.P[f][:,1].mean()<1.722]; under=copy.copy(hairP); under.F=[hairP.F[i] for i in low]; under.U=[hairP.U[i] for i in low]; under.part=0
low=set(low); hairP.F,hairP.U=[f for i,f in enumerate(hairP.F) if i not in low],[f for i,f in enumerate(hairP.U) if i not in low]; pieces.append(under); hairP=copy.copy(hairP); hairP.P=np.concatenate([hairP.P])
exec(open('/root/work/people/kit.py').read())
def soil_(V,I,sheet,bumps):          # mud, sweat and months without a wash
    from dead import spots,noise3
    n=len(sheet); pos=spots(V,I,n); mk=np.full((n,n),-1); at_=np.clip((V['uv']*n).astype(int),0,n-1); mk[at_[:,1],at_[:,0]]=V['d']*32+V['t']; idx=ndimage.distance_transform_edt(mk<0,return_distances=False,return_indices=True); mk=mk[idx[0],idx[1]]; d,t=mk//32,mk%32
    c=lin(sheet[...,:3]); s01=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1)); y=pos[...,1]; big=noise3(pos,8,3,4); mid=noise3(pos,26,5,3); fine=noise3(pos,90,7,2)
    wear=(d!=1)&(d!=5); mud=np.clip((s01(.72,.05,y+(mid-.5)*.6)*1.15+(d==2)*s01(1.02,.84,y+(mid-.5)*.2)*.6)+s01(.47,.68,big)*.85+(np.abs(y-.5)<.1)*s01(.4,.7,mid)*.5,0,1); stain=s01(.56,.7,noise3(pos,11,9,4))*.95; dull=.80+.34*fine
    k=(1-mud[...,None]*np.array([.52,.58,.66]))*(1-stain[...,None]*np.array([.36,.40,.42]))*dull[...,None]; c=np.where(wear[...,None],c*k,c)
    sh=t==P['shirt']                     # a checked flannel shirt, washed out: wide bands both ways, a thin line beside them
    ax=np.abs(pos[...,0]); arm_=s01(.19,.23,ax-(1.45-y)*.03); u=np.where(arm_>.5,np.hypot(ax-.2,(1.4-y))*1.0,np.arctan2(pos[...,0],pos[...,2]+.02)*.17); v=np.where(arm_>.5,pos[...,2],y); wob=(mid-.5)*.012
    band=lambda q,per,w:np.clip((w/2-np.abs(((q+wob)/per)%1-.5)*per)/.003+.5,0,1); g1=band(v,.088,.040); g2=band(u,.088,.040); l1=band(v+.044,.088,.006); l2=band(u+.044,.088,.006)
    cloth_=np.array([.150,.088,.048])*(.75+.5*fine[...,None]); dark=np.array([.030,.028,.030]); k2=(g1*.62+g2*.62)[...,None]; pl=cloth_*(1-np.clip(k2,0,1)*.80)+dark*np.clip(k2,0,1)*.45; pl=pl+np.array([.17,.13,.075])*np.maximum(l1,l2)[...,None]*.55
    pl*=(1-.45*mud[...,None])*(.86+.28*big[...,None]); light=np.clip(c.mean(-1,keepdims=True)/np.median(c[sh].mean(-1)),.45,1.6)**.55; c=np.where(sh[...,None],pl*light/(hex_(0x7d776a)/.5),c)
    face=d==1; smut=s01(.52,.74,noise3(pos,20,13,4))[...,None]*.55; c=np.where(face[...,None],c*(1-smut*np.array([.45,.50,.52]))*(.9+.2*mid[...,None]),c)
    # weathered skin: tanned, redder on nose and cheeks, eyes in shadow, and a week of stubble on the jaw
    skin=face[...,None]; px,pz=np.abs(pos[...,0]),pos[...,2]; tan=np.array([.80,.62,.48]); ruddy=(np.exp(-((y-1.648)/.022)**2-(px/.055)**2)*s01(.1,.16,pz))[...,None]
    lips=np.exp(-((y-1.607)/.007)**2-(px/.022)**2)*s01(.14,.155,pz); jaw=s01(1.622,1.600,y+(mid-.5)*.012)*s01(1.50,1.545,y)*s01(-.01,.045,pz); side=s01(1.66,1.60,y)*s01(.045,.062,px)*s01(-.01,.02,pz)*s01(1.50,1.545,y); hairs=np.clip(np.maximum(jaw,side*.9)*(1-lips)*(.55+.75*fine),0,1)[...,None]
    eyes_=(np.exp(-((y-1.683)/.012)**2-((px-.034)/.020)**2))[...,None]; f=c*tan*(1-.22*ruddy*np.array([0,.55,.6])); f=f*(1-.30*eyes_); f=f*(1-hairs*.62)+np.array([.040,.028,.020])*hairs*.45; f=f*(1+lips[...,None]*np.array([.05,-.22,-.2])); c=np.where(skin,f,c)
    bumps[...,2]=np.where(wear,np.maximum(bumps[...,2],.93-.35*0),bumps[...,2]); bumps[...,:2]=np.where((wear)[...,None],.5+(bumps[...,:2]-.5)*.75+((np.random.default_rng(1).random((n,n,1))-.5)*.05),bumps[...,:2])
    return np.dstack([srgb(np.clip(c,0,1)),sheet[...,3]]).astype(np.float32),bumps
def preview(out):       # the packed figure, for look.cjs
    V,I,sheet,bumps=bake(pieces,2048); sheet,bumps=soil_(V,I,sheet,bumps)
    json.dump(dict(p=V['p'].round(4).ravel().tolist(),n=V['n'].round(3).ravel().tolist(),uv=V['uv'].round(5).ravel().tolist(),c=V['c'].round(3).ravel().tolist(),d=V['d'].tolist(),part=V['t'].tolist(),i=I.tolist()),open(out+'.json','w'))
    Image.fromarray((np.clip(sheet,0,1)*255).round().astype('u1'),'RGBA').save(out+'.png'); np.savez('/tmp/hero.npz',sheet=sheet,bumps=bumps,I=I,**V); return V,I,sheet,bumps
if __name__=='__main__':
    V,I,sheet,bumps=preview('/tmp/hero'); r=write('hero',V,I,sheet,bumps); json.dump(r,open('/tmp/hero.data.json','w'))
