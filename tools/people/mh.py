# Reads the MakeHuman data (CC0) and builds people from it.
import gzip,struct,json,numpy as np
import os; A=os.environ.get('MAKEHUMAN','./assets/')      # the MakeHuman data, see CREDITS.md
def pack(f):
    d=gzip.decompress(open(A+f,'rb').read()); m=struct.unpack('<I',d[4:8])[0]; j=json.loads(d[8:8+m]); o=8+m; o+=(-o)%4
    T={'Uint32Array':'<u4','Float32Array':'<f4','Uint8Array':'u1','Uint16Array':'<u2'}
    return j['meta'],{a['name']:np.frombuffer(d,T[a['type']],a['length'],o+a['offset']) for a in j['arrays']}
META,BASE=pack('base.pack')
P0=BASE['positions'].reshape(-1,3).astype(float)
TM,TT=pack('targets.pack')
def target(name):
    o,n,s=TM['targets'][name]; g=lambda k:(TT[k+'lo'][o:o+n].astype(int)|(TT[k+'hi'][o:o+n].astype(int)<<8)).astype(np.uint16).astype(np.int16).cumsum(dtype=np.int16)*s
    return np.cumsum(TT['idx'][o:o+n].astype(int)),np.stack([g('x'),g('y'),g('z')],1)
def morph(weights):
    p=P0.copy()
    for k,w in weights.items():
        i,d=target(k); np.add.at(p,i.astype(int),d*w)
    return p
def joint(p,n): return p[META['joints'][n]].mean(0)
def fit(name,p):
    m,a=pack('proxies/'+name+'.pack'); r=a['refs'].reshape(-1,3).astype(int); w=a['weights'].reshape(-1,3)
    s=np.array([abs(p[x[0],i]-p[x[1],i])/x[2] for i,x in enumerate(m['scale'])]) if m.get('scale') else np.ones(3)
    return m,a,(p[r]*w[:,:,None]).sum(1)+a['offsets'].reshape(-1,3)*s,r,w
BONES=[b['name'] for b in META['bones']]; PARENT={b['name']:b.get('parent') for b in META['bones']}
W=np.zeros((len(P0),len(BONES)),np.float32)
off=BASE['wOff'];
for v in range(len(P0)): W[v,BASE['wBone'][off[v]:off[v+1]]]=BASE['wVal'][off[v]:off[v+1]]
W/=W.sum(1,keepdims=True)
def polys(sizes,verts,uvs):
    F=[];U=[]
    for i,n in enumerate(int(x) for x in sizes):
        f=[int(x) for x in verts[i*4:i*4+n]];u=[int(x) for x in uvs[i*4:i*4+n]]
        if n==4 and f[3]==f[0]: f=f[:3];u=u[:3]
        F.append(f);U.append(u)
    return F,U
