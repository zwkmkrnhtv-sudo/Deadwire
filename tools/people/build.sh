#!/bin/bash
# q.sh : builds everybody named, three at a time. Done ones in /tmp/q.txt
cd "$(dirname "$0")"; : > /tmp/q.txt; run(){ f=raiders.py; case $1 in f*) f=survivors.py;; d*|c*) f=dead_ones.py;; h*) f=hero.py;; esac; OMP_NUM_THREADS=2 timeout 1200 ${PYTHON:-python3} $f $1 > /tmp/l_$1 2>&1; python3 -c "
from PIL import Image
a=[Image.open(f'/tmp/p_$1_{i}.png').convert('RGB') for i in(1,2,3)];s=Image.new('RGB',(2100,1000));[s.paste(x,(i*700,0)) for i,x in enumerate(a)];s.resize((1575,750),3).save('/tmp/p_$1.png')" 2>/dev/null; echo "$1 $(grep -v '^Fra\|Saved\|^ *$\|Time\|Warn\|Info\|hung' /tmp/l_$1 | tail -2 | tr '\n' ' ' | cut -c1-200)" >> /tmp/q.txt; }
export -f run; printf '%s\n' "$@" | xargs -P 3 -I{} bash -c 'run {}'; echo ALL >> /tmp/q.txt
