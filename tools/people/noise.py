# noise.py : smooth noise in the room, so stains and folds run across seams
import numpy as np
def noise3(q,f,seed=0,oct=3):          # smooth noise in the room, so stains run across seams
    out=0;w=1
    for o in range(oct):
        x=q*f*2**o+seed*17.3; i=np.floor(x).astype(int); t=x-i; t=t*t*(3-2*t); v=0
        for a in(0,1):
            for b in(0,1):
                for c in(0,1):
                    h=(i[...,0]+a)*374761393+(i[...,1]+b)*668265263+(i[...,2]+c)*2147483647+seed*1274126177; h=(h^(h>>13))*1274126177; h=((h^(h>>16))&0xffff)/65535
                    v=v+h*np.where(a,t[...,0],1-t[...,0])*np.where(b,t[...,1],1-t[...,1])*np.where(c,t[...,2],1-t[...,2])
        out=out+v*w; w*=.5
    return out/(2-2**(1-oct))
