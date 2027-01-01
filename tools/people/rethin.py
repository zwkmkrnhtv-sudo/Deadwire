# rethin.py name... : new near and far shapes from the full ones
import sys,pickle; from dead import *
for name in sys.argv[1:]:
    V,I=pickle.load(open('/tmp/full_'+name+'.pkl','rb')); old=pickle.load(open('/tmp/dead_'+name+'.pkl','rb'))
    Vn,In=thin_by(V,I,{1:3200,2:1500,3:120,4:340,5:850,6:300})
    f=In.reshape(-1,3); y=Vn['p'][f][:,:,1].mean(1); x=np.abs(Vn['p'][f][:,:,0]).mean(1); under=(Vn['m'][f[:,0]]==2)&(y<1.40)&~(x>.165); In2=f[~under&(Vn['m'][f[:,0]]!=3)|((Vn['m'][f[:,0]]==3)&(Vn['d'][f[:,0]]>=8))].ravel()
    u=np.unique(In2); new=np.zeros(len(Vn['p']),int); new[u]=np.arange(len(u)); Vf,If=thin_by({k:v[u] for k,v in Vn.items()},new[In2],{1:900,2:340,3:14,4:110,5:280,6:110},loose=True)
    print(name,len(In)//3,len(If)//3); pickle.dump((name,(Vn,In),(Vf,If),old[3],old[4]),open('/tmp/dead_'+name+'.pkl','wb'))
