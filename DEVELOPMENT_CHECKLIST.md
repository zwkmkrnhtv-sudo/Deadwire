# Development checklist

## Characters (CHARACTERS.md) and what Onyx found (QA.md)
- [x] The nine worst bugs fixed, each with a test (0.62.1, 0.63)
- [x] Bandits and survivors rebuilt (0.64)
- [x] Companions rebuilt, and Seven (0.64)
- [x] One look for everybody, people who ease from one pose into the next (0.64)
- [x] The other bugs in QA.md, each with a test where one is possible (0.64)
- [ ] The Ram and the Howler still wear their older bodies' gear. Tried on a test computer without a graphics card, not on a real phone

## Arsenal and industry (ARSENAL.md)
- [x] Stage 1 (0.65): guns, attachments, condition, ammunition, aiming through a scope. Played on a test computer with mouse and touch, not on a real phone; sounds only checked by numbers
- [x] Stage 2 (0.66): wounds, medicine, water, crops, clothes, electric defenses. Played on a test computer with mouse and touch, not on a real phone
- [x] Stage 3 (0.67): production lines with machines, belts, depot and companions. Played on a test computer with mouse and touch, not on a real phone
- [x] Stage 4 (0.68): clearer menus, nothing lost or doubled. Played on a test computer with mouse and touch, not on a real phone

## Impact & immersion (IMPACT.md)
- [x] Stage 1, combat (0.54): hits that land where you see them, shoves, balance, falls, sounds, speed display. Not tried on a real device; sounds only checked by numbers
- [x] Stage 2, movement (0.55): planted feet, the infected's way around things, own pace, camera. Missing: the Ram and the Howler
- [x] Stage 3, graphics, camera, light (0.56): headlamp cone, fog banks, prints, dust, drifting leaves, coats and torn clothes, wide view past buildings
- [x] Stage 4, speed and playtests (0.57): light shapes far away, light shadows, programs built in the menu, bosses with planted feet. Open: a real phone
- [x] People who live in the world, and camps where you trade (0.58, PEOPLE.md 2 and 3)
- [x] World events (0.59, PEOPLE.md 4)
- [x] Exploring that helps the headquarters: plans, people who know where, visits (0.60, PEOPLE.md 5)
- [x] Shops you can tell apart by their shelves, trees with real foliage, a weathered survivor (0.61)
- [x] Water that moves, and halls and corners that are no longer bare (0.62)

## The new direction (DIRECTION.md, section 30)
- [x] Priority 1: changes since 0.15 checked, one-axe start locked by tests, new icon
- [x] Priority 2: everyday supplies, loot by place and container, working tools, wider recipes, what a thing is good for. Missing: a filter for big stores
- [x] Playtest of Dec 31 (0.19.1): title without the icon, solid furniture, visible doors, one room at a time, walking and sneaking. Bunkers still show the whole floor
- [x] Priority 3 (0.19): zombie control after the first horde, first companion, modification with visible modules, companions menu, teams, and the roles guard, gatherer, farmer, carrier and scout
- [ ] Still open from sections 15 to 17: direct control of one companion
- [x] Priority 4: moving the headquarters, claiming buildings, building anywhere, a radio that moves (0.20; not tried on a real device yet)
- [x] Playtest of Dec 31, 22:11 (0.21): line of sight in rooms, narrow doors for each kind of room, hinges, beating on doors, furniture and loot for every room. Not tried on a real device yet; the sounds were only checked in code, nobody has listened to them
- [x] PROPERTIES.md 1 (0.22): property details, boundaries, claiming, boundary posts for open land
- [x] PROPERTIES.md 2 (0.22): walls, doors, windows, floors and furniture of a claimed building can be removed, restored and replaced; paths, sight and saves follow. Not in it: the starter cabin, roofs, moving old furniture around (it can only be taken apart). Not tried on a real device
- [x] PROPERTIES.md 3 (0.23): rooms onto a claimed building, more land in three steps, open land with boundary posts, the starter cabin in Renovate. Not in it: more floors, opening the cabin's outer walls. Not tried on a real device
- [x] PROPERTIES.md 4 (0.24): five settlement technologies, headquarters, radio and hordes follow them
- [x] PROPERTIES.md 5 (0.24): the places menu, names, old saves. Every place has an id in `game.homes`
- [x] DIRECTION.md Priority 5, first part (0.25): poles, cables, lights, crusher, recycler, fabricator, assembler, control masts
- [x] PROPERTIES.md: settlement logistics, carriers between places
- [x] More floors on top of your own buildings (0.35). Small cabins and garages only once you cleared some room for the stairs
- [x] PROPERTIES.md: several places working at once (0.33 goods, 0.36 gathering; fields and machines already did)
- [ ] PROPERTIES.md later: opening the outer walls of the starter cabin
- [x] Priority 5: power, conveyors, machines, powered lights, larger groups through control masts, companions that repair (0.37)
- [ ] Priority 6: more places, vehicles, several settlements

## The bigger world (WORLD.md)

- [x] Death settings, Normal and Hardcore, the death screen, old saves (0.48)
- [x] Front doors seen from inside, in every kind of building (0.48)
- [x] The world in kilometers: loading, regions, roads, towns, places to settle (0.49: 2 by 2 km)
- [x] The map: zoom, names, fog, distances, markers, road map (0.49)
- [x] Finds, technologies, signals and letters that only one region has (0.51)
- [~] Graphics toward a grounded look: infected, regions, fields, cloud shadows (0.50), items, furniture, ground, metal (0.52). People, roofs, walls, cars (0.53)
- [~] Long trips, hordes and companions across it, speed: walked and measured on a test computer (0.49). Not on a real phone
- [ ] Finds and technologies that only one region has
- [ ] Graphics, second look

## The overnight overhaul (OVERNIGHT.md, 0.26 to 0.47)

- [x] Graphics: light, materials, interiors, player, infected, companions' gear, outdoors, buildings, camera
- [x] Feel: weight in movement, gaits, doors, searching, what you gain, companions as a group
- [x] Horde: siren, own night light, voices, a report the morning after
- [x] Menus, title screen and bars in one look; icon checked (180, 192, 512, 48, 32, manifest)
- [x] Sound by place, ground, pace and weather, checked by numbers
- [ ] Played on a real phone and a real computer
- [ ] Sounds heard by a person

## The first plan, section by section

Every section of the owner's plan. `[x]` done and tested, `[~]` partly, `[ ]` not started. Updated with every version.

## Graphics (3 to 10)
- [x] 3 Direction: grounded, muted, orange accents
- [~] 4 Terrain: grass, dirt, gravel, leaves, stumps, hills, grid only while building.
- [~] 5 Models: ten kinds of trees, rocks, 14 kinds of buildings with rooms, up to three floors, cellars, stairs and roofs. Missing: factories, bridges
- [~] 6 Player: rounded body with a face, practical outfit, clothes that show, tool or weapon in hand. Missing: colors to choose in the menu
- [~] 7 Zombies: seven realistic bodies with torn, dirty clothes, three kinds. The Warden, the Ram and companions wear their own gear. More variants remain open
- [~] 8 Animation: joints, walking and running that match the ground, chopping, mining, picking, building, fighting with each weapon, falling. Missing: carrying, opening doors
- [x] 9 Light: moving sun, sunset, night, lamps, mist, clouds, rain, fog, storm
- [x] 10 Materials: wood, metal, stone, concrete, cloth with bumps; tone mapping; soft corners on High

## Camera and controls (11 to 13)
- [x] 11 Camera in its own file: smooth follow, zoom, turn, angle, sensitivity; trees and walls open up
- [x] 12 PC: WASD, mouse, sprint, hotkeys, menu keys, keys you can change
- [x] 13 Phone: stick, touch, two fingers, menus that fit. Not yet tried on a real iPhone by the builder

## Backpack and equipment (14 to 16)
- [x] 14 24 slots, stacks, kinds, rarity, move, drop, split, sort, transfer; the rules are apart from the menu
- [x] 15 Six hotbar slots with picture, count and condition
- [~] 16 Six clothing places with something for each, and condition. Missing: quality levels

## Survival and gathering (17 to 21)
- [~] 17 Real items, no currency. 35 everyday supplies with uses, steel, circuit boards, hide. Missing: water
- [x] 18 Chopping in two blows, falling trees, mining, picking berries and mushrooms, salvage, hunting
- [~] 19 Health, hunger, stamina, difficulty. Missing: sleep
- [~] 20 Recipes, time, groups, a line of six, stations. Missing: more recipes and stations
- [x] 21 Crates of 18 slots, a shed of 48, an armory, house storage that grows, shared nearby

## Base building (22 to 27)
- [x] 22 House you can enter, bed, storage, bench space. Three upgrades that show, inside and out, up to a second floor with a workroom you fill yourself
- [~] 23 Menu by category with costs, needs and facts. Furniture is in. Missing: decoration
- [~] 24 Preview, valid or not, rotate, snap, cancel, remove, refund, repair, upgrade. House walls with windows and doors. Missing: stairs, fences
- [~] 25 Palisades, stone palisades, gate, six traps, turret, floodlight. A watchtower you climb. Missing: siren
- [~] 26 Durability, damage you can see, repair, upgrade; losing the house isn't the end
- [~] 27 Seeds, plots, growth, harvest. Greenhouse and rain tank. Missing: different crops

## Open world (28 to 33)
- [x] 28 2 by 2 kilometers, made piece by piece as you walk. Nine regions, two towns, three villages, industry, farms
- [~] 29 Thirteen old places including Site Twelve, Site Nine and Site Four
- [~] 30 Interiors: rooms, doors, stairs, 40 pieces of furniture, 15 kinds of things to search. A card door in Site Four. Missing: locked doors elsewhere
- [x] 31 Loot tables by place (14 lists) and container (11 kinds), other finds in every world
- [~] 32 Wandering infected near old places. Survivors and events since 0.58 and 0.59
- [x] 33 Explored surface, coverage percentage, radio leads, home, companions, eight named pins and optional tracking

## Infected and hordes (34 to 38)
- [~] 34 Roam, notice, group, attack walls. They find a gap or the weakest spot. Missing: hearing
- [~] 35 Walker, runner, brute, armored guard, climber, gas carrier
- [x] 36 Eight weapons with their own reach, speed and push; stun, knockback, luring, sound
- [x] 37 Every third day, countdown, warning, growing without end, recovery
- [~] 38 Site Twelve's Warden, Site Nine's Ram, Site Four's Howler and Site Thirty's Lurker (0.72), each with moves you can read. More to come

## Modified infected (39 to 45)
- [x] Site Twelve, follow-up signal, two documents, Warden, blueprint and return to the cabin radio
- [x] Workstation, containment modules, modification station and linked component storage
- [~] Walker and runner capture, eleven modules, up to five named companions by research and more with control masts, escort, guard, gathering, farming, repairs, carrying, scouting, condition, XP, persistent orders, three teams. Missing direct control
- [~] Wood and stone deliveries pause at full storage. Work goes on far away from you since 0.36

## Research, machines, power, automation (46 to 53)
- [~] 46 Technology menu with needs and costs. Settlement power and Production lines join the existing technologies, and a research tent makes them cheaper
- [~] 47 Research from the radio, rare parts and workstations. More branches planned
- [~] 48–49 Sawmill, smelter, smokehouse, component press, recipe selection and speed upgrades. No custom production queues yet
- [x] 50 Solar, fuel backup, battery storage, automatic local links and shortage handling for powered equipment
- [~] 51 Straight conveyors connect worker stores, machines and shelves. No corners, splitters or custom item filters
- [ ] 52 Worker robots
- [~] 53 Production overview shows grid use, storage, recipes, rates and worker assignments. No history yet

## Vehicles and settlements (54 to 57)
- [~] Vehicles (0.70, 0.71): three cars with repair, fuel, crashes, trunks, passengers, four things to put on, and a bolt thrower that a companion works. Missing: building one, garages
- [ ] Second settlements, fast travel

## Screens (58 to 60)
- [x] 58 Clean playing screen with horde countdown
- [~] 59 Backpack, building, crafting, technology, map, radio, settings. Companion management opens from Tech and Map. Missing manufacturing and settlement screens
- [x] 60 Cover from the game's own infected with the full name, main menu, icons, home screen app

## Story (61 to 63)
- [~] 61 Site Twelve records and the repeating call
- [~] 62 Fifty-one goals with an arrow and a distance. Missing: several open at once
- [~] 63 Stages: only the early game exists

## Technical (64 to 70)
- [x] 64 Saves: automatic, manual, six places, versions, backup, files
- [~] 65 One draw for many things, blocks of land, simpler far trees. Missing: a lighter AI for far crowds
- [x] 66 Low to Ultra, sharpness, shadows, distance, plants, frame limit
- [x] 67 Wind, footsteps, tools, building, enemies, warning, music, separate volumes, all made in code
- [x] 68 Nine rules and three presets
- [x] 69 Rules, lists, view and menus in separate files
- [ ] 70 Desktop package (much later)

## Playtest of Dec 30
- [x] Food: berries, mushrooms, deer, rabbits, boar, campfire
- [x] Better player and zombie models
- [x] Start with one tool, found in the house
- [x] No blaster; you make your own weapons
- [x] Turrets behind research
- [x] Palisade walls, and separate normal walls for a house
- [x] Traps: stakes, barbed wire, jaw trap, swinging log, fire trench, leaf trap
- [x] The radio, its leads, a farm and a town (never tried on a real phone yet)
- [x] The first military bunker with a boss whose power you take home (Site Nine and the Ram), after the Warden at Site Twelve
- [x] Gravel roads, street ends, streets that meet the main road (0.81)
- [x] Title picture with a crowd that is never saved (0.83)
- [x] Faded paint on cars and metal, natural bushes, leaves and firs (0.82)
- [x] Ground that wears down around a base, rough palisades, old steel (0.80)
- [x] Comfort settings and a loading bar (0.79). Open: reading aloud, a controller
- [x] Towns that look left alone for months: weeds, creepers, leaves, streaks of rust, worn floors (0.78)
- [x] A boss that leads the big hordes, with a shield, four moves and its own reward: the Drover (0.77)
- [x] Boss attacks you read from movement and sound, without red marks; marks as an option (0.69)
- [x] A military base with a reason to come back: Fort Callow, its armory, night goggles and supply flights (0.73)
- [x] One headquarters and a few outposts on rich places, with goods carried home (0.75)
- [x] A shelter you dig yourself, which strong infected can breach (0.76)
- [~] More bunkers and labs, each with its own boss and power: Site Nine, Site Four and Site Thirty (0.72). More to come
- [x] A cage trap that catches the infected alive, unlocked by bunker research
- [~] Zombie control: link, modification station, eleven modules, wood, stone and farm workers, builders that repair, carriers, scouts, teams

## Known issues
- Not measured on a real phone. On a computer without a graphics chip, Medium draws about three times slower than version 0.4 did.
- Trunks, ore and rocks block walking. Companions use local detours but may need an open door or help through dense defenses.
- Production controls were checked in Chromium, including simulated touch layouts. Physical Safari testing is still needed.
- Early machinery, lights and research stations remain independent of power. Conveyor lines currently run straight.
