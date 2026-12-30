from mh import *
JOINTS=[[0,.95,0,-1],[0,1.08,0,0],[0,1.53,0,1],[.186,1.425,-.008,1],[.224,1.142,-.016,3],[-.186,1.425,-.008,1],[-.224,1.142,-.016,5],[.095,.9,0,0],[.1,.49,.005,7],[.102,.1,-.01,8],[-.095,.9,0,0],[-.1,.49,.005,10],[-.102,.1,-.01,11]]
unit=lambda v:v/np.linalg.norm(v)
def align(a,b):
    a,b=unit(a),unit(b); v=np.cross(a,b); c=a@b; K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+K+K@K/(1+c)
def turn(axis,deg):
    k=unit(np.array(axis,float)); t=np.radians(deg); K=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]); return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
def frame(y,z): y=unit(y); z=unit(z-y*(z@y)); return np.stack([np.cross(y,z),y,z],1)
def at(R,h,to): M=np.eye(4); M[:3,:3]=R; M[:3,3]=np.array(to)-R@h; return M
def our(b):
    s='L' if b.endswith('.L') else 'R'; k=0 if s=='L' else 1; n=b.split('.')[0]
    if n in('root','pelvis','spine05','spine04'): return {0:1}
    if n=='spine03': return {0:.35,1:.65}
    if n[:5]=='spine' or n in('clavicle','shoulder01','breast'): return {1:1}
    if n=='neck01': return {1:.75,2:.25}
    if n=='neck02': return {1:.35,2:.65}
    if n[:8]=='upperarm': return {3+2*k:1}
    if n[:8]=='lowerarm' or n in('wrist',) or n[:6] in('finger','metaca'): return {4+2*k:1}
    if n[:8]=='upperleg': return {7+3*k:1}
    if n[:8]=='lowerleg': return {8+3*k:1}
    if n=='foot' or n[:3]=='toe': return {9+3*k:1}
    return {2:1}
MAP=np.zeros((len(BONES),13))
for i,b in enumerate(BONES):
    for k,v in our(b).items(): MAP[i,k]=v
def person(weights,tall=1.80,fingers=(52,72,40),thumb=(30,20,25),spread=0,shoulders=1):
    p=morph(weights); body=np.unique(BASE['faceVerts'][:0]); feet=p[:13380,1].min(); k=tall/(p[:13380,1].max()-feet)
    p=(p-[0,feet,0])*k; p[:,2]-=.0
    J=lambda n:joint(p,n)
    zc=J('upperleg01.L____head')[2]; p[:,2]-=zc
    G={}
    order=[]; left=list(BONES)
    while left:
        for b in list(left):
            if PARENT[b] is None or PARENT[b] in order: order.append(b); left.remove(b)
    for b in order:
        G[b]=G[PARENT[b]] if PARENT[b] else np.eye(4)
        n,_,s=b.partition('.'); side=1 if s=='L' else -1; k2=0 if s=='L' else 1; h=J(b+'____head')
        t=lambda i:np.array(JOINTS[i][:3])
        def limb(i,j,a,c):         # bone from a to c lands on our joints i to j
            A,C=J(a),J(c); to=t(j)-t(i); R=align(C-A,to); d=unit(C-A); S=np.eye(3)+(np.linalg.norm(to)/np.linalg.norm(C-A)-1)*np.outer(d,d); return R,S,A
        if n in('clavicle','shoulder01'):
            to=t(3+2*k2); A=J('upperarm01.'+s+'____head'); M=np.eye(4); M[:3,3]=(to-A)*(.35 if n=='clavicle' else .8); G[b]=M
        elif n=='upperarm01': R,S,A=limb(3+2*k2,4+2*k2,b+'____head','lowerarm01.'+s+'____head'); G[b]=at(R@S,A,t(3+2*k2))
        elif n in('lowerarm01','lowerarm02','wrist'):
            A,C=J('lowerarm01.'+s+'____head'),J('wrist.'+s+'____head'); wrist=t(4+2*k2)+[side*.006,-.262,.012]; d=C-A; to=wrist-t(4+2*k2); R=align(d,to)
            u=unit(d); S=np.eye(3)+(np.linalg.norm(to)/np.linalg.norm(d)-1)*np.outer(u,u)
            H0=frame(J('finger3-1.'+s+'____head')-C,J('finger2-1.'+s+'____head')-J('finger5-1.'+s+'____head')); H1=frame(np.array([side*-.05,-1,.06]),np.array([-side*.12,0,1])); Rh=H1@H0.T
            # half of the hand's twist runs through the forearm
            q=Rh@R.T; ang=np.degrees(np.arctan2((q@frame(to,np.array([0,0,1.]))[:,2])@frame(to,np.array([0,0,1.]))[:,0],(q@frame(to,np.array([0,0,1.]))[:,2])@frame(to,np.array([0,0,1.]))[:,2]))
            if n=='lowerarm01': G[b]=at(R@S,A,t(4+2*k2))
            elif n=='lowerarm02': G[b]=at(turn(unit(to),ang*.55)@R@S,A,t(4+2*k2))
            else: G[b]=at(Rh,C,wrist)
        elif n[:6]=='finger':
            f,j=int(n[6]),int(n[8]); M=G[PARENT[b]]; hp=(M@np.append(h,1))[:3]
            if f==1: R=turn([0,1,0],-side*[thumb[0],0,0][j-1])@turn([0,0,1],-side*[thumb[1],thumb[2],thumb[2]][j-1])@turn([1,0,0],[14,0,0][j-1]*0)
            else: R=turn([-side*.0,0,1],-side*fingers[j-1]*(1+.05*(f-3)))
            G[b]=at(R,hp,hp)@M
        elif n=='upperleg01': R,S,A=limb(7+3*k2,8+3*k2,b+'____head','lowerleg01.'+s+'____head'); G[b]=at(R@S,A,t(7+3*k2))
        elif n=='pelvis': pass
        elif n=='lowerleg01': R,S,A=limb(8+3*k2,9+3*k2,b+'____head','foot.'+s+'____head'); G[b]=at(R@S,A,t(8+3*k2))
        elif n=='foot': A=J(b+'____head'); G[b]=at(turn([0,1,0],-side*6),A,[t(9+3*k2)[0],A[1],t(9+3*k2)[2]])
    M=np.stack([G[b] for b in BONES])
    return p,M
def bend(p,w,M): return np.einsum('vb,bij,vj->vi',w,M[:,:3,:],np.c_[p,np.ones(len(p))])
