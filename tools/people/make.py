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
def preview(out):       # the packed figure, for look.cjs
    V,I,sheet,bumps=bake(pieces,2048)
    json.dump(dict(p=V['p'].round(4).ravel().tolist(),n=V['n'].round(3).ravel().tolist(),uv=V['uv'].round(5).ravel().tolist(),c=V['c'].round(3).ravel().tolist(),d=V['d'].tolist(),part=V['t'].tolist(),i=I.tolist()),open(out+'.json','w'))
    Image.fromarray((np.clip(sheet,0,1)*255).round().astype('u1'),'RGBA').save(out+'.png'); np.savez('/tmp/hero.npz',sheet=sheet,bumps=bumps,I=I,**V); return V,I,sheet,bumps
if __name__=='__main__':
    V,I,sheet,bumps=preview('/tmp/hero'); r=write('hero',V,I,sheet,bumps); open('/home/claude/deadwire/people.js','w').write('// The people: shapes and pictures packed by tools/people. Their bodies, faces and clothes come from\n// MakeHuman, which gave them to everyone (CC0, see CREDITS.md). The hats, packs and guards are our own.\nconst PEOPLE={\n  hero:'+json.dumps(r,separators=(',',':'))+',\n};\n')
