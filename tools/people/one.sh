cd ~/work/people; python3 - <<'P'
import sys,pickle,json; sys.path.insert(0,'/root/work/people'); from bake import write
V,I,sheet,bumps=pickle.load(open('/tmp/deep_hero.pkl','rb')); json.dump(write('hero',V,I,sheet,bumps),open('/tmp/deep_hero.json.data','w'))
P
python3 put2.py ~/work/Deadwire/people.js dead1 dead2 dead3 dead4 dead5 dead6 dead7 dead8 dead9 dead10 runner brute | tail -1; ls -la ~/work/Deadwire/people.js
