# build.sh : all infected again (about a minute), then into people.js
cd ~/work/people; (for g in "dead1 dead2 dead3" "dead4 dead5 dead6" "dead7 dead8 dead9" "dead10 runner brute"; do timeout 110 python3 deepall.py $g 2>&1 | tail -5 & done; wait); bash one.sh
