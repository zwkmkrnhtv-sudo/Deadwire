# Development checklist

Every section of the owner's plan. `[x]` done and tested, `[~]` partly, `[ ]` not started. Updated with every version.

## Graphics (3 to 10)
- [x] 3 Direction: grounded, muted, orange accents
- [~] 4 Terrain: grass, dirt, gravel, leaves, stumps, hills, grid only while building. Missing: asphalt
- [~] 5 Models: ten kinds of trees, rocks, six kinds of old buildings. Missing: more building kinds
- [~] 6 Player: practical outfit, tool in hand. Missing: better body, clothes that show, colors to choose
- [~] 7 Zombies: four outfits. Missing: better bodies, special kinds, modified looks
- [~] 8 Animation: walk, swing, flinch. Missing: joints, carrying, building, repairing, doors
- [~] 9 Light: moving sun, sunset, night, lamps, mist. Missing: weather
- [x] 10 Materials: wood, metal, stone, concrete, cloth with bumps; tone mapping; soft corners on High

## Camera and controls (11 to 13)
- [x] 11 Camera in its own file: smooth follow, zoom, turn, angle, sensitivity; trees and walls open up
- [x] 12 PC: WASD, mouse, sprint, hotkeys, menu keys, keys you can change
- [x] 13 Phone: stick, touch, two fingers, menus that fit. Not yet tried on a real iPhone by the builder

## Backpack and equipment (14 to 16)
- [x] 14 24 slots, stacks, kinds, rarity, move, drop, split, sort, transfer; the rules are apart from the menu
- [x] 15 Six hotbar slots with picture, count and condition
- [~] 16 Six clothing places and condition. Missing: things for head, legs, feet and accessory; quality levels

## Survival and gathering (17 to 21)
- [~] 17 Real items, no currency. Missing: refined metal, electronics, mechanical parts, water, research material
- [~] 18 Chopping, mining, picking, salvage, progress bar, sound, chips. Missing: several blows, falling trees
- [~] 19 Health, hunger, stamina, difficulty. Missing: sleep
- [~] 20 Recipes, time, groups, a line of six, stations. Missing: more recipes and stations
- [~] 21 Crates of 18 slots, house storage, shared nearby. Missing: larger kinds

## Base building (22 to 27)
- [~] 22 House you can enter, bed, storage, bench space. Missing: windows and rooms you can change, upgrades
- [~] 23 Menu by category with costs, needs and facts. Missing: furniture and decoration to fill it
- [~] 24 Preview, valid or not, rotate, snap, cancel, remove, refund, repair, upgrade. Missing: windows, stairs, fences
- [~] 25 Walls, stone walls, gate, spikes, turret, floodlight. Missing: barricades, watchtower, siren
- [~] 26 Durability, damage you can see, repair, upgrade; losing the house isn't the end
- [~] 27 Seeds, plots, growth, harvest. Missing: different crops, greenhouse, water

## Open world (28 to 33)
- [~] 28 304 by 304 metres, made in blocks as you walk. Missing: towns, industry, more regions
- [~] 29 Ten old places of six kinds
- [~] 30 Interiors with furniture. Missing: more rooms and containers
- [ ] 31 Loot tables
- [~] 32 Wandering infected near old places. Missing: survivors, events, signals
- [ ] 33 World map

## Infected and hordes (34 to 38)
- [~] 34 Roam, notice, group, attack walls. Missing: hearing, finding a way in
- [~] 35 Walker, runner, brute
- [~] 36 Knockback, flinch, sound. Missing: more gear
- [x] 37 Every third day, countdown, warning, growing without end, recovery
- [ ] 38 Special encounters and bosses

## Modified infected (39 to 45)
- [ ] Capture, laboratory, modules, roles, commands, experience, risk

## Research, machines, power, automation (46 to 53)
- [~] 46 Technology menu with needs and costs. Only three technologies work
- [ ] 47 to 53 Research materials, machines, electricity, belts, robots, production overview

## Vehicles and settlements (54 to 57)
- [ ] Vehicles, customization, second settlements, fast travel

## Screens (58 to 60)
- [x] 58 Clean playing screen with horde countdown
- [~] 59 Backpack, building, crafting, technology, settings. Missing: map, companions, manufacturing, settlement
- [x] 60 Main menu, icons, home screen app

## Story (61 to 63)
- [ ] 61 Documents and places that tell it
- [ ] 62 Optional objectives
- [~] 63 Stages: only the early game exists

## Technical (64 to 70)
- [x] 64 Saves: automatic, manual, six places, versions, backup, files
- [~] 65 One draw for many things, blocks of land, simpler far trees. Missing: a lighter AI for far crowds
- [x] 66 Low to Ultra, sharpness, shadows, distance, plants, frame limit
- [x] 67 Wind, footsteps, tools, building, enemies, warning, music, separate volumes, all made in code
- [x] 68 Nine rules and three presets
- [x] 69 Rules, lists, view and menus in separate files
- [ ] 70 Desktop package (much later)

## Known issues
- Not measured on a real phone. On a computer without a graphics chip, Medium draws about three times slower than version 0.4 did.
- Trees and rocks don't block you or the infected.
- The menus were checked by pressing every button in a simulated page, not by eye on every screen size.
