# packall.py folder : writes people.js and livingpeople.js from everybody who has been built (/tmp/new_NAME.pkl)
import sys,pickle,json,os,subprocess; from bake import write,shape_
G=sys.argv[1]
def old(f):
    s=subprocess.run(['git','-C',G,'show','origin/main:'+f],capture_output=True,text=True).stdout; i=s.index('{'); return json.loads(s[i:s.rindex('}')+1])
CACHE='/tmp/packed.pkl'; packed=pickle.load(open(CACHE,'rb')) if os.path.exists(CACHE) else {}
def one(n):
    f=f'/tmp/new_{n}.pkl'
    if not os.path.exists(f): return None
    t=os.path.getmtime(f)
    if packed.get(n,(0,))[0]!=t:
        _,(V,I),(Vf,If),sheet,bumps=pickle.load(open(f,'rb')); r=write(n,V,I,sheet,bumps,80,62); r['hung']=1
        if n!='hero': r['far']=shape_(Vf,If)
        packed[n]=(t,r)
    return packed[n][1]
A=old('people.js'); L=old('livingpeople.js'); first={}; later={}
for n in ['hero']+[f'dead{i}' for i in range(1,11)]+['runner','brute','deadguard']:
    r=one(n) or A.get(n)
    if r: first[n]=r
    if not os.path.exists(f'/tmp/new_{n}.pkl'): print('still old:',n)
for n in [f'folk{i}' for i in range(1,6)]+[f'raider{i}' for i in range(1,5)]+['seven','crewkit']:
    r=one(n) or L.get(n)
    if r: later[n]=r
    if not os.path.exists(f'/tmp/new_{n}.pkl'): print('still old:',n)
pickle.dump(packed,open(CACHE,'wb')); J=lambda d:json.dumps(d,separators=(',',':'))
head='shapes and pictures packed by tools/people. Bodies and faces come from MakeHuman\n// (CC0, see CREDITS.md). Clothes, hair and gear are our own: cut in Blender, hung on the body and baked down.\n'
open(G+'/people.js','w').write('// The survivor and the infected: '+head+'const PEOPLE=\n'+J(first)+';\n')
open(G+'/livingpeople.js','w').write('// People who are still alive, and what companions wear: '+head+'addFigures('+J(later)+');\n')
for f in('people.js','livingpeople.js'): print(f,os.path.getsize(G+'/'+f)//1024,'KB')
