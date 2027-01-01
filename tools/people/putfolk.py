# putfolk.py out : gathers the living into livingpeople.js
import sys,pickle,json; from bake import *
out={}
for n in ['folk1','folk2','folk3','folk4','raider1','raider2']:
    name,(V,I),(Vf,If),sheet,bumps=pickle.load(open('/tmp/deep_'+n+'.pkl','rb')); r=write(name,V,I,sheet,bumps,78,60); r['far']=shape_(Vf,If); out[n]=r
open(sys.argv[1],'w').write('// People who are still alive: shapes and pictures packed by tools/people, like people.js. Bodies, faces and clothes\n// come from MakeHuman (CC0, see CREDITS.md). Packs, hats, scarves and guards are our own.\naddFigures('+json.dumps(out,separators=(',',':'))+');\n')
