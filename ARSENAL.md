# Arsenal and industry

The owner's plan of January 1, 2027. It comes after the character overhaul (CHARACTERS.md) is finished and checked.
The goal: exploring, customizing guns, crafting, industry and growing the base become one system, with the depth of a
serious survival game and Deadwire's own controllable infected and automated settlements.

## Weapons and customization
Expand the firearms there are; don't replace combat that works.
- [x] A varied choice of pistols, shotguns, rifles and other made-up guns that fit a grounded world.
- [x] Attachments you can see and swap: sights, scopes, magazines, lights, grips, suppressors, lasers.
- [x] A screen to inspect and customize a weapon that shows the real model with what is on it.
- [x] Every attachment has advantages and disadvantages that matter.
- [x] Weapon condition, repairs and fitting ammunition.
- [x] Aiming through a scope moves the view further out. The view from above and quick controls stay.
- [x] Better animations, sound and light for guns.
- Never extra weapons at the start. The axe-only start stays.

Done in 0.65. Still open: bandits don't carry guns, and nobody has heard the sounds by ear or tried it on a real phone.

## Crafting and research
Look at which kinds of survival crafting HumanitZ has, then make our own where they have a purpose: tools and building
supplies; medicine and treatment of infection; clothes, backpacks and protection; farming, cooking and clean water;
electronics, electrical equipment and stored power; workshop machines; made-up weapon parts, ammunition and repair kits;
companion equipment and modules.
- [x] Medicine and treatment, clean water and cooking, farming with a choice, clothes you make yourself, electric defenses and big batteries, a medic's bag for companions (0.66).
- Abstract game recipes, research and rare blueprints. Never real instructions for making weapons, never another game's assets.
- Every new item has a useful role. No dozens of pointless materials.

## Industry
- [x] Mill, mixer, ammunition press, drill, arc furnace, oil generator, goods depot, belts with corners and sorting, work to order, the machinist's kit, a production page (0.67).
- Early: scavenging, a simple workbench, wood and stone.
- Middle: metal, special workstations, electronics, mechanical parts, better repairs, simple automation.
- Late: powered machines, made-up gunsmithing, advanced parts, production chains, storage networks, companions with special jobs.
- Companions gather, carry and deliver to machines with the jobs they have. Improve the automation there is; no second system.
- Production stays right across saving and loading.
- The rarest equipment needs exploring, research, trade or hard encounters.

## Menus and inventory
- [x] All of this section (0.68): pictures, search, what is missing and where it is, one page for all your goods, thousands of random moves as a test.
- Ingredients, what is missing, what is in storage, which research unlocks it and how production is going.
- Which attachment fits which gun is clear. Condition and amounts are always right.
- Storage, belts and machines work together.
- Nothing vanishes or doubles when crafting, cancelling, moving things or loading.

## Later, only on the roadmap
- **Bosses:** 5 to 10 unique ones in research facilities, military laboratories and bunkers. Movement, sound and animation
  tell you what comes, not red marks. Two or three attacks each, and a reward of their own.
- **Exploring:** about five distinct towns, one or two big military bases, abandoned laboratories, dark bunkers. Night
  vision and flashlights matter there. Each has its own loot and a reason to come back.
- **Vehicles:** an update of their own: repair, building, customizing, storage, armor, garages, fuel, companions as
  passengers. Late armored pickups with made-up mounted equipment that companions run.
- **More bases and bunkers:** expensive late research. One headquarters and a few outposts for mining, farming and making
  things. Companions carry goods and defend. Bunkers with storage, laboratories, power and air, which strong infected can
  break into in the end. Big hordes stay on the headquarters.

## Quality
One stage at a time. `node tests.js` after every stage, with new tests for crafting, attachments, moving items, power,
automation and old saves. Real play, not only code. Old saves, Hardcore, normal death settings, companions, moving the
headquarters and the three-day horde stay. Show real pictures of the customizing screen, upgraded weapons, workstations and
a working production line. Say exactly what is done, tested and unfinished. No rush toward 1.0.
