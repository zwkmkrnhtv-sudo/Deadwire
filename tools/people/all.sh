cd ~/work/people; all=(dead1 dead2 dead3 dead4 dead5 dead6 dead7 dead8 dead9 dead10 runner brute)
[ "$1" = thin ] && { for i in 0 1 2 3; do timeout 280 python3 rethin.py ${all[@]:$((i*3)):3} & done; wait; }
for i in 0 1 2 3; do timeout 110 python3 deepall.py ${all[@]:$((i*3)):3} & done; timeout 110 python3 deepall.py hero & wait
python3 - <<'P'
import sys,pickle,json; sys.path.insert(0,'/root/work/people'); from bake import write
V,I,sheet,bumps=pickle.load(open('/tmp/deep_hero.pkl','rb')); json.dump(write('hero',V,I,sheet,bumps),open('/tmp/deep_hero.json.data','w'))
P
python3 put2.py ~/work/Deadwire/people.js ${all[@]} | tail -2; ls -la ~/work/Deadwire/people.js
