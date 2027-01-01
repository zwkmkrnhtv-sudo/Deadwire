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
- [x] Plans don't count a toolbox that lies at the headquarters (0.64)
- [x] "Show me" in the plans overwrites the name of your own waypoint (0.64)
- [x] A camp note read after changing worlds can show the wrong place (0.64)
- [x] Some radiators can't be picked in Renovate, and rugs have a wrong area (0.64)

## Graphics and speed
- [x] Bodies from after the save are still there when you load it (0.64)
- [x] So are footprints (0.64)
- [x] The headlamp shines below you on a watchtower (0.64)
- [x] Flat tar roofs can have see-through patches (0.64)
- [x] Low graphics keeps drawing too many footprints (0.64)
- [x] Some shader programs are still built while you play (0.64)
- [x] The speed display ignores stops longer than two seconds (0.64)

# What Onyx found in 0.64

- [x] Moving or sorting a nearly broken hammer during a blow keeps it from wearing out (0.65.1)
- [x] Arrows and aiming go through the cabin's closed door and side wall (0.65.1)
- [x] A beaten medic causes errors again and again when getting up (0.65.1)
- [x] A beaten medic stands up and heals you right after loading a save (0.65.1)
