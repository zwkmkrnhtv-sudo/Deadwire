# puthero.py file : only the survivor again, everybody else in people.js stays as it is.
import sys,pickle,json; sys.path.insert(0,'/root/work/people'); from bake import write
V,I,sheet,bumps=pickle.load(open('/tmp/deep_hero.pkl','rb')); p=sys.argv[1]; s=open(p).read(); i=s.index('PEOPLE=')+7; j=s.rindex('}')+1; o=json.loads(s[i:j]); old=o['hero']; o['hero']=write('hero',V,I,sheet,bumps); print({k:(len(json.dumps(old[k])),len(json.dumps(o['hero'][k]))) for k in old}); open(p,'w').write(s[:i]+json.dumps(o,separators=(',',':'))+s[j:])
