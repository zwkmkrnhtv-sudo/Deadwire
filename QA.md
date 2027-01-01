# What Onyx found in 0.62

Onyx (ChatGPT) tested version 0.62 and wrote down 22 bugs on January 1. Each one is tried out first, then fixed, with a test in `qatests.js` or `tests.js` where a test can see it.

## Play and saves
- [x] Loading a save after beating a bandit pays you again (0.62.1)
- [x] Leaving a beaten bandit's area and coming back pays you again (0.62.1)
- [x] Deleting the save you are playing and quitting brings it back (0.63)
- [x] Switching weapons in the middle of a blow mixes damage and speed (0.63)
- [x] Taking back a spiked bat job repairs the club (0.63)
- [x] Arrows fly through trees and palisades (0.63)
- [x] Knockback does nothing inside the cabin (0.63)
- [x] The infected run past a survivor to get to you (0.63)
- [x] Bandits ask somebody with empty pockets for a toll of nothing (0.63)

## Menus, backpack and progress
- [x] The backpack can't be put on Ctrl (0.63)
- [x] Crafting two planks says one (0.63)
- [ ] Plans don't count a toolbox that lies at the headquarters
- [ ] "Show me" in the plans overwrites the name of your own waypoint
- [ ] A camp note read after changing worlds can show the wrong place
- [ ] Some radiators can't be picked in Renovate, and rugs have a wrong area

## Graphics and speed
- [ ] Bodies from after the save are still there when you load it
- [ ] So are footprints
- [ ] The headlamp shines below you on a watchtower
- [ ] Flat tar roofs can have see-through patches
- [ ] Low graphics keeps drawing too many footprints
- [ ] Some shader programs are still built while you play
- [ ] The speed display ignores stops longer than two seconds
