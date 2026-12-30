# thin.py : fewer triangles, same look. Corners slide onto a neighbour where the surface is flattest;
# corners on the seams of the picture stay, so the picture keeps fitting.
import numpy as np, heapq
def thin(V,I,goal,keep=None,loose=False):
    P=V['p']; n=len(P); F=I.reshape(-1,3).copy(); alive=np.ones(len(F),bool)
    key={}; same=np.array([key.setdefault(tuple(np.round(p,5)),i) for i,p in enumerate(P)]); count=np.bincount(same,minlength=n)
    # picture seams and open edges are held; tiny pieces (hair strands) may go as a whole
    edges={}
    for f in F:
        for a,b in((f[0],f[1]),(f[1],f[2]),(f[2],f[0])): edges[(min(a,b),max(a,b))]=edges.get((min(a,b),max(a,b)),0)+1
    hold=(count[same]>1)&(not loose); rim=np.zeros(n,bool)
    for (a,b),c in edges.items():
        if c==1: rim[a]=rim[b]=True
    nb=[set() for _ in range(n)]; fs=[set() for _ in range(n)]
    for i,f in enumerate(F):
        for k in range(3): nb[f[k]]|={f[(k+1)%3],f[(k+2)%3]}; fs[f[k]].add(i)
    Q=np.zeros((n,4,4)); A,B,C=P[F[:,0]],P[F[:,1]],P[F[:,2]]; N=np.cross(B-A,C-A); L=np.linalg.norm(N,axis=1); N/=L[:,None]+1e-12; d=-(N*A).sum(1); pl=np.c_[N,d]; K=pl[:,:,None]*pl[:,None,:]*(L[:,None,None]+1e-9)
    for k in range(3): np.add.at(Q,F[:,k],K)
    for (a,b),c in edges.items():
        if c==1:
            f=next(iter(fs[a]&fs[b])); e=P[b]-P[a]; m=np.cross(e,N[f]); l=np.linalg.norm(m)+1e-12; m/=l; q=np.append(m,-m@P[a]); q=np.outer(q,q)*(e@e)*3; Q[a]+=q;Q[b]+=q
    Q*=(1+60*(P[:,1]>1.52)*(P[:,2]>.0)+5*(P[:,1]>1.5))[:,None,None]
    W=V.get('w'); uv=V['uv']; T=V['t']; D=V['d']
    def cost(a,b):                 # a moves onto b
        v=np.append(P[b],1); e=v@Q[a]@v; g=P[a]-P[b]; l=g@g
        return e+l*l*.02+l*(np.abs(W[a]-W[b]).sum()*.0012)+l*1e-6
    ok=lambda a,b:not hold[a] and T[a]==T[b] and D[a]==D[b] and (not rim[a] or (rim[b] and edges.get((min(a,b),max(a,b)),0)==1))
    heap=[]; stamp=np.zeros(n,int)
    def push(a):
        best=None
        for b in nb[a]:
            if ok(a,b):
                c=cost(a,b)
                if best is None or c<best[0]: best=(c,b)
        if best: heapq.heappush(heap,(best[0],a,best[1],stamp[a]))
    for a in range(n): push(a)
    left=len(F); weight=keep if keep is not None else None
    while left>goal and heap:
        c,a,b,s=heapq.heappop(heap)
        if s!=stamp[a] or b not in nb[a]: continue
        bad=False
        for i in fs[a]:
            f=F[i]
            if b in f: continue
            q=[P[b] if v==a else P[v] for v in f]; m=np.cross(q[1]-q[0],q[2]-q[0]); o=np.cross(P[f[1]]-P[f[0]],P[f[2]]-P[f[0]])
            if m@o<.2*np.linalg.norm(m)*np.linalg.norm(o): bad=True;break
        if bad: stamp[a]+=1; continue
        for i in list(fs[a]):
            f=F[i]
            if b in f:
                alive[i]=False; left-=1
                for v in f: fs[v].discard(i)
            else: f[f==a]=b; fs[b].add(i)
        Q[b]+=Q[a]
        if rim[a]:
            for v in nb[a]:
                if v!=b and edges.get((min(a,v),max(a,v)),0)==1: edges[(min(b,v),max(b,v))]=1
        for v in nb[a]:
            nb[v].discard(a)
            if v!=b: nb[v].add(b); nb[b].add(v)
        nb[a]=set(); stamp[a]+=1; fs[a]=set()
        for v in list(nb[b])+[b]: stamp[v]+=1; push(v)
    F=F[alive]; used=np.unique(F); new=np.full(n,-1); new[used]=np.arange(len(used)); return {k:v[used] for k,v in V.items()},new[F].ravel()
