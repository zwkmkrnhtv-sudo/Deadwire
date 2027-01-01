# put.py : gathers everybody into people.js. First run make.py, dead.py for each kind and deepall.py.
import sys,pickle,json; sys.path.insert(0,'.'); from bake import *; from scipy import ndimage as nd
out={'hero':json.load(open('/tmp/deep_hero.json.data'))}
for n in sys.argv[2:]:
    name,(V,I),(Vf,If),sheet,bumps=pickle.load(open('/tmp/deep_'+n+'.pkl','rb')); r=write(name,V,I,sheet,bumps,78,60); far=shape_(Vf,If); r['far']=far; out[n]=r
open(sys.argv[1],'w').write('// The people: shapes and pictures packed by tools/people. Bodies, faces and clothes come from MakeHuman,\n// which gave them to everyone (CC0, see CREDITS.md). Dirt, tears, hats, packs and guards are our own.\nconst PEOPLE='+json.dumps(out,separators=(',',':'))+';\n')
