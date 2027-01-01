# deepall.py name... : the last touch. Kits, sturdier shapes and baked shade on what hero.py and dead.py made.
import sys,pickle,json; from bake import *; from deep import *; from kits import *
for n in sys.argv[1:]:
    if n=='hero':
        z=np.load('/tmp/hero.npz'); V={k:z[k] for k in('p','n','uv','w','c','d','t')}; I=z['I']; z0=dict(V); V['m']=V['t']; import os
        if os.path.exists('/tmp/hero_thin.pkl'): V,I=pickle.load(open('/tmp/hero_thin.pkl','rb'))
        else:
            from dead import thin_by
            n={k:int((V['m'][I.reshape(-1,3)[:,0]]==k).sum()) for k in np.unique(V['m'])}; print(n); V,I=thin_by(V,I,{k:max(260,int(c*.56)) for k,c in n.items()}); pickle.dump((V,I),open('/tmp/hero_thin.pkl','wb'))
        V=shape_up(V,True)
        hip=np.array([.205,.93,-.02]); m=(V['t']==15)&(np.linalg.norm(V['p']-hip,axis=1)<.2)&(V['w'][:,0]>.9); V['p'][m]+=(V['p'][m]-hip)*.28+[.018,0,0]
        for part,k,c in((7,1.24,(1.5,.92,.62)),(8,1.16,(1.5,1.0,.62)),(6,1.0,(.50,.47,.55))):      # a pack you can see, a darker vest
            m=V['t']==part; q=V['p'][m]; z1=q[:,2].max(); bag=m&(V['p'][:,2]<-.10)&(V['p'][:,1]<1.56); b=V['p'][bag]; mid=np.array([0,1.25,b[:,2].max()]) if bag.any() else 0
            if k>1: V['p'][bag]+=(b-mid)*(k-1)
            V['c'][m]*=np.array(c)
        fore=(V['w'][:,4]>.5)|(V['w'][:,6]>.5); glove=(V['t']==0)&(V['d']==0)&fore; V['c'][glove]*=np.array([2.0,1.72,1.35])       # lighter gloves, and hands that can be left out while you hold something
        who=np.isin(V['t'],[0,1,5,13,14,15]); V2,s=deepen(V,I,who,1.25); import tailor; sheet=crisp(tailor.hero(z0,z['I'],z['sheet']),z['bumps'],np.ones(z['sheet'].shape[:2],bool),12,.5)
        pickle.dump((V2,I,sheet,z['bumps']),open('/tmp/deep_hero.pkl','wb')); out=[('',V2,I)]
    else:
        name,near,far,sheet,bumps=pickle.load(open(f'/tmp/dead_{n}.pkl','rb')); size=len(sheet); import tailor; near,far=[(body(v,*SHAPES.get(n,(0,1))),i) for v,i in(near,far)]; sheet=crisp(tailor.dead(near[0],near[1],sheet,bare=BARE.get(n,())),bumps,np.ones(sheet.shape[:2],bool),6,.9); im,bp=strip(size); sheet=np.concatenate([sheet,im]); bumps=np.concatenate([bumps,bp]); H=len(sheet); res=[]
        ref=shape_up(near[0])
        near_=near[0]
        for V,I in(near,far):
            far_=V is not near_; V=shape_up(V); V['uv']=V['uv']*[1,size/H]; d=Dress(ref); d.far=far_; KITS[n](d); d.V=V; V,I=d.sew(I,size,H); V2,s=deepen(V,I,None,1.25); res.append((V2,I))
        pickle.dump((name,res[0],res[1],sheet,bumps),open(f'/tmp/deep_{n}.pkl','wb')); out=[('_n',*res[0]),('_f',*res[1])]
    for k,v,i in out:
        json.dump(dict(p=v['p'].round(4).ravel().tolist(),n=v['n'].round(3).ravel().tolist(),uv=v['uv'].round(5).ravel().tolist(),c=v['c'].round(3).ravel().tolist(),d=(v['d']%8).tolist(),part=v['t'].tolist(),i=np.asarray(i).tolist()),open(f'/tmp/deep_{n}{k}.json','w')); Image.fromarray((np.clip(sheet,0,1)*255).round().astype('u1'),'RGBA').save(f'/tmp/deep_{n}{k}.png')
    print(n,[len(np.asarray(i))//3 for _,_,i in out],'shade',s.min().round(2),np.median(s).round(2))
