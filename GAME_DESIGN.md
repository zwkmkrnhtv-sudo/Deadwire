# DEADWIRE: HORDE PROTOCOL — game design

**[DIRECTION.md](DIRECTION.md) is the source of truth** (the owner's words, Dec 31). This file is the short version plus how things work now. Where they differ, DIRECTION.md wins.

## Final decisions (Dec 31)
- A serious survival sandbox seen from above: grounded and dark, never silly or futuristic. You feel weak away from home, most of all early.
- Every game starts in the cabin with one axe on the table and a little food. No weapon is given. The rest is found, made or learned.
- A major horde comes every three days. The first one targets the cabin.
- Indoors you only see the room you are in; open a door to see behind it. Walking is the normal pace, running is loud, sneaking is quiet.
- Surviving the first horde opens the way to controlling the infected: a new signal, a research site, a blueprint, then your first companion. It has to feel earned.
- Later you can lead more than 20 companions, a few at a time, with research and buildings.
- You can see through one of them and steer it yourself (`guide.js`). Your own body stands still and stays vulnerable, pain brings you back, and the signal carries 24 metres above ground. Nothing of it is saved.
- Later the headquarters can move, and the radio with it. Hordes go to the active headquarters. The old place stays.
- Ordinary supplies matter (nails, tape, bulbs, tools). What you find depends on the place.
- Technology is industrial machines and mechanical frames. Blueprints and finds unlock it, not only heaps of scrap.
- The game has no end, except in Hardcore.
- Dying (Jan 1, WORLD.md): the world's mode says whether you come back (Normal, Hardcore), its penalty what you lose (nothing, the backpack, everything you carry and wear). Both are set when the world is made and have nothing to do with difficulty. The world itself never pays for a death.
- The world becomes kilometers wide, with regions that each look different and give you a reason to go.

**Changed by this:** zombie control comes after the first horde (before 0.19 it needed the town's amplifier first).

## Project REANIMATION — first playable loop

After the first horde the cabin radio picks up a transmission from Site Twelve. A search area leads to a surface relay and underground rooms. Defeating the Warden releases the blueprint lock. Decode the plans at home to start zombie research. A free containment module can accept a nearby ordinary infected over a fictional link. The workstation powers research and the modification station fits equipment. Three companions can escort, guard and deliver gathered materials. The first implementation keeps workers in the loaded world.

**Site Nine** comes next: a big bunker with the Ram. Each boss from here on leaves a power that becomes a module, and some bunkers hold a special companion like Seven.

## The core vision (the owner's words, retold, Dec 30)
- A survival game seen from above, with real exploring, a home you defend, and infected you learn to control.
- Almost mission based, but you explore on your own. A lead gives you a rough area, never a marker on the door. Later several leads are open at once, in any order.
- Many military bunkers are hidden across the map. In each one, scientists tried to make an infected friendly, with the same technology you will use. It failed, and what is left is very strong: the boss.
- From the fifth big horde on, a boss comes to you: the Drover leads every third one. Break its shield or get behind it, and take its bell for your yard.
- Beat a boss and you take its power home. There you research it and fit it to your own infected.
- Friendly infected are found in the military bunkers and labs. That research then unlocks a **capture trap**: a cage that catches ordinary ones alive. Those from bunkers and labs stay special and stronger.
- Other games may inspire how it feels. Their art, names and characters never go in.

**The radio** ties it together. A broken radio stands in the cabin. Fix it early, with parts from close by, and it picks up signals: a farm, a town, then a lab and the first bunker. Every place has its own look, danger and loot, and one key part that unlocks something real. The horde still comes every third day, so you have to be home in time. Coming late hurts, but it doesn't end the game.

**Bunkers** are built from the same rooms and doors, but each has its own boss, attacks you can read, and power. Ideas: a charger (ramming), a jumper (speed), an armored one (toughness). One great bunker comes before many. Scary, never gory.

**Site Thirty (0.72)** turns that around: the room is the weapon. In the dark the Lurker is nearly untouchable, so the fight is about when to burn a floodlight and where to stand, not about how hard you hit. A made-up player who uses the lamps wins with every weapon from a machete up; one who never touches them always loses.

**Fort Callow (0.73)** is a place you prepare for. The lock on its armory takes seventy seconds and everybody hears it, so the question is not whether you can open the door but what you bring to hold the room. A made-up player who only stands still holds it with the carbine and a vest, and mostly dies with an axe. The beacon then gives a reason to drive out there again after every big horde.

## The idea
An isometric survival sandbox. A lone survivor turns a small house into a fortified, powered, automated settlement, and learns to modify and command the infected.
Every third night a horde comes. There is no last day.

**The feeling:** always one useful thing to do next, little grinding, and a base that is clearly yours.

## The loop
Wake at home → check supplies and the horde countdown → explore, gather, search old places → come back, craft, build, research → get ready → survive the horde → repair and grow.

## Rules that don't change
- The horde comes every third day (a player can change it for their own game).
- Scrap is a material, never money. Kills and dawns pay nothing.
- The house is home. If it falls you dig yourself out and go on: nothing you built or stored is taken away.
- Building, backpack, crafting and technology are separate menus. The bottom of the screen is for equipment.
- Phones with touch and computers with keyboard and mouse both work, always.
- Old saves keep opening.
- No gore. Combat gear is made up for this world: pulses, signals, sparks.

## The look
Grounded, dark, dirty and realistic: mud, wet ground, rust, rot, dead leaves, a cold heavy sky. Clothes are stained and torn. Orange only for technology and warnings. No gore. The infected, loot, doors and traps must stay easy to spot from the playing height, by day and by night, also on a dim phone. Outside work is CC0 (the lettering: Open Font License) and listed in CREDITS.md.

Since 0.26 (OVERNIGHT.md): seen from above through a long lens, so buildings stand straight. Natural daylight, blue nights, warm light only near lamps. Every kind of room has its own paint, floor and furniture, about 20 things on each floor. People differ in body, clothes and gait. Menus are dark and industrial, with one narrow typeface, amber for headings, orange for what you can press and red only for the title and danger.

## The story so far (still open)
A private research group tried to restore damaged nerves with a signal. It failed, and spread. The infected still answer to signals: that is why hordes gather, and why you can learn to steer them. You were a field technician. Someone is still transmitting.

## Stages
1. **Early:** house, tools, wood and stone, walls, first horde.
2. **Middle:** farm, crafting stations, power, a laboratory, the first modified infected.
3. **Late:** machines, belts, workers and robots, vehicles, a second settlement.
4. **After that:** bigger hordes, rare places, large automated settlements. No ending.

## Cars (0.70)
A car is a reason to explore and a way to carry it home, not a weapon. It is found broken, and each part it lacks sends you somewhere. It costs fuel, and every metre is heard: what you save in time you pay with company. Numbers are in `CARS` and `DRIVE` in `vehicles.js`. A car is three circles for walls and trees, and a box for everybody on foot. Hitting the infected wears it, so a horde stops a car. What you put on it shows, and has a price: plates make it slower.

## The living (0.58)

52 people with names, in six camps and eight bands on the road. Nobody living ever dies: who goes down gets up, and beaten bandits stay away for some days. People are never targets of yours unless they attack.

- **A fight with them (0.74)** is a small puzzle: one or two press you, one is on the way around you, one shoots from cover and has to step out to do it. Warnings come first, always. Nobody has to be beaten to the last: a fallen leader or a hopeless moment ends it.
- **Standing:** every group has its own, 0 to 100: Stranger, Known here, Friend, One of us. It grows with deals, food, infected put down near them and bandits beaten, and only so much a day.
- **Trade:** no money. Every thing has a worth (`barter.js`), a stranger pays more, and each camp is short of something. Going back and forth never makes you richer at one table.
- **Bandits:** they ask first. The toll is a part of what you have most of, and never what is in your hands. Three companions behind you, and they run.

**On the way (0.59).** One encounter at a time, at least 120 m from home and 46 m from any place, from day 2, then most of a day of quiet. Help earns standing with the closest camp, never experience or advanced gear. Every empty camp leads on to another place.

**Plans (0.60).** A plan never says where something is that you could not know: only buildings you have seen, minus the boxes you have searched. Unknown ones you hear of from people. Visitors come only to a place where something is built, and bring a part of what the plan needs, never all of it for free.

## Finds only one region has (0.51)

`trails.js` lists one find per region with its building, technology, radio signal and letter. To add one: a line there, a technology in `techs.js` with `find:`, its number in `BONUS`, and the place in the rules that uses it. Tests check that it can be reached and that it works. The basics never depend on these.

## How the land and the infected look (0.50)

Each region in `atlas.js` has its own `grass` and `flowers`. Barrow Fields is cut into fields by `parcelAt`. The infected get blotchy skin, patchy hair, mud and stains in the shader (`FILTH` in `body.js`); `filth` is a number per person, 0 means clean. Companions and the player stay clean. Stains are dark brown and never graphic.

## The country (0.49)

2 by 2 kilometers. The old world is the heart, with a soft edge, and nine regions lie around it (`atlas.js`). Each has its own trees, soil and danger, and something the others don't have much of: wood and hides in Tallpine and Broadwood, research in Halden Heights, metal and machine parts in Graywater, food and seeds in Barrow Fields, household goods in Kesterfield, boats and rope in Arden Lakeland. Basics are found everywhere. Roads are wide enough for cars, which come later.

## Field map

The player can keep eight named pins per save. Direction and walking time are estimates. No route is guaranteed safe. The map stays unexplored until you visit the area. A horde warning temporarily overrides tracking.

## Buildings of your own

The plan is in [PROPERTIES.md](PROPERTIES.md), in the owner's words. Built so far: claiming a cleared building, furnishing it, living there, and changing it part by part.

`game.homes` holds every property by its name: land (`reach`), and what you changed. A part has a name that never changes: `0:3,2,E` is the east edge of square 3,2 on floor 0, `0:s4` the fourth piece of furniture there. `renovate.js` makes the building's own floor plan out of the blueprint and these changes, and everything else (walls you bump into, sight, paths, models) reads that plan. Squares you built on stand under `added` and can lie left of 0 or above it, so loop over `floor.squares`, or from `plan.i0`, `plan.j0` to `plan.w`, `plan.d`, never from 0. The cabin keeps its changes in `game.cabin`, for all its steps. A new kind of change belongs in `ownPlan`, nowhere else. Only the parts that look different get a new model.

## Supplies, tools and loot

`supplies.js` holds the things, their recipes and the tool rules. `loot.js` holds one weighted list for each kind of place, and one line for each kind of container: how many rolls, and which kinds fit in it. A container gives its few fixed things (`SETTINGS.yields`), rare gear (`SETTINGS.finds`), then its rolls. Loot in the rules setting changes the number of rolls. A tool in the pack or in storage close by counts, and a toolbox stands in for five. Two tests keep it honest: everything has a use and a source, and all tools can be made from what lies outside.

## Guns (0.65)

A gun is rare, loud and worth looking after. `guns.js` holds what each one does and what each part gives and takes; a part without a drawback isn't allowed. Ammunition is abstract: three kinds, and nails. Blades and bows stay the quiet, cheap way. A new player has none.

A wound is a reason to go home, never a death sentence: nothing in `health.js` can kill by itself, and the first remedies (cloth, herbs, a campfire) are there on day one. Effects of food and medicine are few, and each one is felt at once.

## Settlement industry

Generation and demand are local. Equipment within ten metres shares a grid. Solar feeds machines before charging banks. Stored power is used before wood. A shortage stops the press without wasting its inputs. Basic machines in older saves keep working without electricity. A component store lets companions feed a powered conveyor into a sawmill. Mechanical parts improve production speed. Belts follow their arrows around corners and can carry one thing only. A goods depot replaces belts close by, for a steady price in power. Machines work to order, so a base never turns all its steel into nails. A drill, a furnace without wood and a strong generator make a late base independent, and each of them needs something from far away first. A companion at a machine is always better than a machine alone.

## Outposts

The land gives more in eight places. An outpost is never a second headquarters: hordes don't come there, you don't wake up there. It is a place you hold because it saves work. What it yields has to be carried home, so it makes companions worth more. Losing one costs some goods and a repair, never the place itself and never your companions.

## The shelter

Going down is a choice, not an escape. The hatch holds for a while, and the horde still comes for the house above. The strong ones hear you down there. So a shelter is worth the most to somebody who also defends the yard: it keeps what you own out of reach, it feeds you, and it gives you a second line to fall back to.

## App identity

The home screen, browser tab and main menu share one cover: DEADWIRE in red, with the game's own infected around it. `tools/icon` makes it from the game's models. Give the files a new name when the picture changes, or phones keep the old one.

### Farm crews

Tend crops covers fields with centers within 12 m of where the order was issued. Supply seeds at the chosen component store. Plots use one seed and yield two meals. Greenhouses use three and yield nine. Workers wait between crops and need service as they wear down. Seed supply remains the player's responsibility.
