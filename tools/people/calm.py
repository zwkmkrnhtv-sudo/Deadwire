# calm.py : takes the fine noise out of the ground pictures, so things that stand on it are easy to see.
import json,base64,io,sys,re; import numpy as np; from PIL import Image; from scipy import ndimage
p='/home/claude/deadwire/pictures.js'; s=open(p).read(); i=s.index('PICTURES=')+9; j=s.rindex('}')+1; o=json.loads(s[i:j])
gf=lambda a,k:np.stack([ndimage.gaussian_filter(a[...,c],k,mode='wrap') for c in range(3)],-1)
for name,fine,mid in(('grass',.42,.8),('dirt',.42,.85),('gravel',.5,.8),('litter',.6,.9)):
    a=np.asarray(Image.open(io.BytesIO(base64.b64decode(o[name][0]))).convert('RGB')).astype(float); b=gf(a,5); c=gf(a,34); m=a.mean((0,1))
    d=a-b; d=np.where(d>0,d*fine*.8,d*fine); e=m+(c-m)*1.25+(b-c)*mid+d
    f=io.BytesIO(); Image.fromarray(np.clip(e,0,255).round().astype('u1')).save(f,'WEBP',quality=72 if name!='grass' else 64,method=6); n=base64.b64encode(f.getvalue()).decode(); print(name,len(o[name][0])//1024,len(n)//1024,a.std().round(1),e.std().round(1)); o[name][0]=n
open(p,'w').write(s[:i]+json.dumps(o,separators=(',',':'))+s[j:])
