# Puts the cover together: sky, far horde, middle group, the title, the front row. All original: the figures are the game's own.
from PIL import Image,ImageDraw,ImageFilter,ImageChops,ImageEnhance
import numpy as np,sys
S=1024; rng=np.random.default_rng(7)
def noise(oct,seed):
    r=np.random.default_rng(seed); out=np.zeros((S,S)); amp=1; tot=0
    for o in oct:
        a=Image.fromarray((r.random((o,o))*255).astype('uint8')).resize((S,S),Image.BICUBIC); out+=amp*np.asarray(a)/255.; tot+=amp; amp*=.55
    return out/tot
yy,xx=np.mgrid[0:S,0:S]/S
# sky: near black, a dull red glow behind the horde
sm=noise([4,8,16,32,64],3)
g=np.exp(-(((xx-.5)/.55)**2+((yy-.36)/.30)**2))
sky=np.stack([14+150*g*(.45+.8*sm),12+52*g*(.4+.8*sm),14+38*g*(.4+.8*sm)],-1)
img=Image.fromarray(np.clip(sky,0,255).astype('uint8')).convert('RGBA')
def layer(name,scale,dx,dy,bright=1,tint=(1,1,1),haze=None,contrast=1.):
    a=Image.open(f'/tmp/ic_{name}.png'); n=int(S*scale); a=a.resize((n,n),Image.LANCZOS)
    c=np.asarray(a).astype(float); rgb=((c[...,:3]/255.)**contrast)*np.array(tint)*bright*255
    if haze: k,h=haze; rgb=rgb*(1-k)+np.array(h)*k
    c=np.dstack([np.clip(rgb,0,255),c[...,3]]).astype('uint8'); out=Image.new('RGBA',(S,S)); out.paste(Image.fromarray(c),(int((S-n)/2+dx),int((S-n)/2+dy))); return out
def fog(y0,y1,col,k,seed):
    f=noise([3,6,12,24,48],seed); m=np.clip((yy-y0)/(y1-y0),0,1)*np.clip(f*1.7-.25,0,1)*k
    return Image.fromarray(np.dstack([np.full((S,S,3),col),m*255]).astype('uint8'))
img.alpha_composite(layer('far',1.55,0,-10,.6,(1,.72,.62),(.38,(74,30,24))))
img.alpha_composite(fog(.2,.62,(96,42,32),.55,5))
mid=layer('mid',1.3,0,0,1.12,(1,.93,.88),(.06,(60,30,26)),1.12)
img.alpha_composite(mid)
img.alpha_composite(fog(.42,.66,(24,14,14),1.0,8))
# the title: own heavy block letters
L={'D':[[(0,0),(.62,0),(1,.2),(1,.8),(.62,1),(0,1)],[(.33,.2),(.56,.2),(.67,.3),(.67,.7),(.56,.8),(.33,.8)]],
'E':[[(0,0),(1,0),(1,.21),(.35,.21),(.35,.39),(.86,.39),(.86,.6),(.35,.6),(.35,.79),(1,.79),(1,1),(0,1)]],
'A':[[(.27,0),(.73,0),(1,1),(.66,1),(.61,.8),(.39,.8),(.34,1),(0,1)],[(.5,.22),(.565,.6),(.435,.6)]],
'W':[[(0,0),(.25,0),(.32,.62),(.4,.12),(.6,.12),(.68,.62),(.75,0),(1,0),(.85,1),(.59,1),(.5,.5),(.41,1),(.15,1)]],
'I':[[(0,0),(1,0),(1,1),(0,1)]],
'R':[[(0,0),(.66,0),(.98,.15),(.98,.48),(.76,.6),(1,1),(.63,1),(.45,.64),(.35,.64),(.35,1),(0,1)],[(.35,.2),(.55,.2),(.64,.26),(.64,.4),(.55,.45),(.35,.45)]]}
WID={'D':1,'E':.84,'A':1.1,'W':1.5,'I':.36,'R':1.02}
def word(t,x0,x1,y0,y1):
    k=4; m=Image.new('L',(S*k//2,S*k//2)); d=ImageDraw.Draw(m); f=k/2; gap=.085; tot=sum(WID[c] for c in t)+gap*(len(t)-1); u=(x1-x0)/tot; x=x0
    for c in t:
        for i,p in enumerate(L[c]): d.polygon([((x+a*WID[c]*u)*f,(y0+b*(y1-y0))*f) for a,b in p],fill=255 if i==0 else 0)
        x+=(WID[c]+gap)*u
    return m.resize((S,S),Image.LANCZOS)
Y=float(sys.argv[2]) if len(sys.argv)>2 else 440
H=200
mask=ImageChops.lighter(word('DEAD',62,962,Y,Y+H),word('WIRE',62,962,Y+H+24,Y+H*2+24))
m=np.asarray(mask)/255.
grit=noise([90,180,360],21); big=noise([10,20,40,80],22)
wear=np.clip((grit*.6+big*.4-.335)*16,0,1)                       # chips out of the paint
face=m*(.12+.88*wear)
t=(yy*S-Y)/(H*2+24); red=np.stack([232-62*t,24-10*t,18-6*t],-1)*(.82+.36*big[...,None])
sh=mask.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(16))
img.alpha_composite(Image.merge('RGBA',[Image.new('L',(S,S),6)]*3+[sh.point(lambda v:int(v*.93))]))
base=Image.fromarray(np.dstack([np.full((S,S,3),(46,7,6)),m*255]).astype('uint8')); img.alpha_composite(base)
img.alpha_composite(Image.fromarray(np.dstack([np.clip(red,0,255),face*255]).astype('uint8')))
edge=ImageChops.subtract(mask,ImageChops.offset(mask,0,5)); img.alpha_composite(Image.merge('RGBA',[Image.new('L',(S,S),255),Image.new('L',(S,S),120),Image.new('L',(S,S),90),edge.point(lambda v:int(v*.5))]))
# front row
fr=layer('front',1.0,0,0,1,(1,1,1))
def front(name,scale,dx,dy):
    a=layer(name,scale,dx,dy,1.18,(1,.95,.9),None,1.15); al=a.getchannel('A'); s=al.filter(ImageFilter.GaussianBlur(14)); img.alpha_composite(Image.merge('RGBA',[Image.new('L',(S,S),4)]*3+[s.point(lambda v:int(v*.75))])); img.alpha_composite(a)
front('front',1.16,0,590)
v=np.clip(1.12-.95*(((xx-.5)/.72)**2+((yy-.5)/.74)**2)**1.4,.25,1)*np.clip(1.0-.55*np.clip((yy-.86)/.14,0,1),0,1)
o=np.asarray(img.convert('RGB')).astype(float)*v[...,None]; o+= (rng.random((S,S,1))-.5)*9
Image.fromarray(np.clip(o,0,255).astype('uint8')).save(sys.argv[1])
