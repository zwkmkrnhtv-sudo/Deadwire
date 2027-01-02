# DEADWIRE: HORDE PROTOCOL: rules for the AI

Read this whole file before you change anything. Then read `DIRECTION.md`, `PROPERTIES.md`, `WORLD.md`, `PEOPLE.md`, `IMPACT.md`, `CHARACTERS.md` and `ARSENAL.md` (the newest, it comes first): the owner's own words, and the source of truth for what the game becomes.

## The game
A 3D browser survival game. Gather wood, stone and scrap to fortify and repair your house.
Time passes automatically. Defend against hordes every third night and survive as long as possible.
It is played mostly on a computer with keyboard and mouse. It must also work on a phone with touch.

The owner decides what the game becomes. They may be new to code, so explain in plain words, and leave
the jargon out.

## How to work
1. **One change at a time.** Do what was asked and nothing extra. If the request is big, do the smallest
   part that can be played, then say what the next part would be.
2. **Say what you'll do** in two or three sentences before a change that touches more than one file.
   If the request can be read two ways, ask one question first.
3. **Bugs: show it first.** Add a test to `tests.js` that fails because of the bug, then fix the bug, then
   see the test pass. If you can't make the bug happen, say so. Don't guess at a fix.
4. **Run `node tests.js` after every change.** Everything must be good. Never loosen or delete a test to
   get there, unless the owner changed that rule of the game on purpose.
5. **Then report in this order:** what changed, how to try it (which key, what to look for), and what you
   could not test yourself. You can't feel the controls or judge the look, so say what the owner should check.
6. In the cloud: one pull request for each change, with a title in plain words, so it can be undone alone.

## The files
There is no build step. The page runs as it is, and opens by double-click.

| File | What is in it |
|---|---|
| `index.html`, `style.css` | The page, and how its bars, buttons and menus look |
| `settings.js` | Numbers: health, speeds, days and hordes, difficulty |
| `items.js` | Everything you can carry, and every recipe |
| `labels.js`, `itemart.js`, `homeart.js` | Printed labels (one picture, drawn by code), the detailed items, the detailed furniture. They load after `surfaces.js` or before `furniture.js`: keep the order in index.html |
| `supplies.js`, `supplylook.js` | Everyday supplies and tools, recipes that use them, what a thing is good for. Their pictures |
| `loot.js` | What lies where: a list for each kind of place and container |
| `pieces.js` | Everything you can build |
| `techs.js` | Everything you can learn |
| `atlas.js` | The big map: regions, roads, rivers, lakes, bridges. Numbers and names, no drawing |
| `towns.js` | Towns, villages and lonely places outside the heart, and the plans of their buildings |
| `world.js` | The land: hills, roads, old places, what grows where, walls you bump into |
| `inventory.js` | Backpack, clothes, storage, wear |
| `rules.js` | The day, the hordes, the hero, the zombies |
| `death.js`, `endscreen.js` | Dying: modes, penalties, coming back, statistics. Their screens, and the cards on New game |
| `exits.js` | How front doors look from inside, and the line that shows the way out |
| `walls.js` | Palisades that join up, house walls on edges, upgrades of the house |
| `places.js` | The farm, the town, the radio and its signals, things there is only one of, the way home |
| `blueprints.js` | Floor plans of all buildings as text: rooms, doors, stairs, things to search, furniture |
| `base.js` | Base footprints, machines, power networks, conveyors and the watchtower |
| `cabin.js` | Your cabin's four steps, and the plans of the last two |
| `floors.js` | How buildings work: walls, doors, stairs, floors, and how the infected find their way |
| `bunker.js` | Military bunkers: each one is a drawing in letters on a page of its own far below. Doors, power, ways, who waits there |
| `boss.js` | The bosses and their moves. The Ram |
| `bosscues.js` | What tells you that a boss is about to strike: dust, lamp, shadow, air, sounds. No marks on the floor |
| `howler.js` | Site Four's boss, its power for companions, and the guards' armor. A new boss is a file like this: a line in `SETTINGS.zombies` and one in `BOSSES` |
| `horde.js` | How a horde finds its way (a map of costs from the house outward), climbers and gas carriers |
| `hordelook.js` | What each kind of infected wears, and the blast |
| `saves.js`, `applyComfort` | The Comfort settings. Colors for good and bad come from `--good`, `--bad`, `--fine` in style.css and from `hueOf()` in the 3D world: never write a green or red of your own |
| `basewear.js` | How bare the ground gets around what you build. `baseWear()` is asked by `groundAt()`; `updateWear()` has the ground and the grass made again when `game.builds` changes. Nothing is saved |
| `overgrowth.js` | Weeds along streets and walls, creepers, leaves in the gutters. Only looks; worked out once per town and per house |
| `drover.js`, `droverlook.js` | The Drover, who leads every third big horde from the fifth on, its bell for your yard; and how they look and sound. It walks like the rest of the horde and has no `boss` mark of its own: ask `droverNow()`. Tests in `drovertests.js` |
| `shelter.js`, `shelterlook.js` | The shelter you dig yourself: rooms, air, digging, the hatch and who comes through it; and how it looks. For the rest of the game it is one more bunker, with a drawing that changes. Tests in `sheltertests.js` |
| `outposts.js`, `outpostlook.js` | The eight rich places, the outpost mast, what each place gives, who comes for it after a horde; and how they look. Tests in `outposttests.js` |
| `raiders.js` | How bandits fight: cover, guns, who strikes and who goes around you, when they give up. Tests in `raidertests.js` |
| `garrison.js`, `lockdown.js`, `garrisonlook.js` | Fort Callow: its buildings and layout; the armory lock, the beacon and the flights, armor and night goggles; how all of it looks and sounds. Tests in `garrisontests.js` |
| `lurker.js`, `lurkerlook.js` | Site Thirty's boss, the floodlights and its power for companions; how all of it looks and sounds. Tests in `darktests.js` |
| `howlerlook.js` | How Site Four, the Howler and the guards look. A new boss gets a line in `BOSS_LOOKS` |
| `friends.js` | What companions can do beyond the lab: Seven, underground, the Ram's power, the cage trap. Orders and work are in `rules.js`, modules in `build.js` |
| `under.js`, `companions.js` | What bunkers, bosses, friends and the cage look like |
| `crew.js` | The companions sign and the boss bar. The menu is `labHTML` in `teammenu.js` |
| `transport.js` | Companions that carry goods from one of your places to another (`sendGoods`, `roadStep`) |
| `teams.js` | How many companions you can lead (`LEAD`), teams, carriers (`haulStep`) and scouts (`sendScout`) |
| `stance.js` | Walking, running, sneaking and how far you are noticed (`noticeNow`) |
| `headquarters.js` | Where you live: `baseSpot()`, moving it (`moveBase`), and claiming buildings. Never write 0,0 for home, use `baseSpot()` or `HOME` |
| `properties.js` | Land: regions, how far a property reaches (`landOf`), where you may build (`whyNotLand`), facts about a building (`aboutHouse`) |
| `storeys.js` | Another floor on top of a claimed building, and where its stairs go (`stairSpot`, `raiseHouse`) |
| `renovate.js` | Changing a claimed building: `partAt`, `partOptions`, `changePart`, and the plan made from it (`ownPlan`). A new wall, window, door or floor is one line in the lists at its top |
| `renovatemenu.js`, `landlook.js` | The renovate panel, and the line where your land ends |
| `homesmenu.js` | The menu of your places (`homeFacts`) and moving from there |
| `hqmenu.js` | Headquarters and claiming in the menus |
| `sight.js` | What you can see inside a building (`inView`, `spotSeen`): straight lines on the floor plan |
| `darkness.js` | Draws that: a small picture of the floor that every surface looks itself up in |
| `rooms.js` | What each letter on a floor plan is (`ROOM_PLANS`), its name, door and loot (`ROOMS`). A new building needs a line here |
| `doorlook.js` | Door designs (`DOOR_STYLES`) and how doors swing (`swingOf`) |
| `furnishings.js`, `homelook.js` | Furniture you build, what a finished room gives (`ROOM_SETS`), and how it looks |
| `crewgear.js` | Which pieces of the companions' gear show for which module and job (`KIT`), and the photos for the menu. A new module needs a line in `RIGS`, one here and its piece in `tools/people/dead_ones.py` |
| `teammenu.js` | The companions menu and what its buttons do |
| `traps.js` | What each trap does |
| `guns.js` | Guns, their parts, ammunition, aiming, loading, noise, where they are found. No drawing |
| `health.js` | Wounds, infection, what food, water and medicine do, water from the shore, what you can sow, clothes you sew. No drawing |
| `guardworks.js` | The medical bench, purifier, alarm, electric fence, big battery, and what you learn for them. No drawing |
| `vehicles.js` | Cars: where they stand, what they lack, driving, crashing, passengers, fuel. No drawing |
| `carmodels.js`, `vehicleart.js`, `carmenu.js` | Their shapes; drawing, lamps, engine sound and gauges; the page under the hood |
| `industry.js` | Machines that work to order, belt lines, the goods depot, the drill, companions at machines, and what a machine is doing in words. No drawing |
| `craftmenu.js` | The crafting and building pages, search, the filter over your pack, and the page with all your goods |
| `losstests.js` | Thousands of random moves and saves where nothing may vanish or double |
| `industryart.js`, `plantmenu.js` | How machines and belts look and move, and the production page |
| `kitart.js`, `carehud.js` | How all of that looks, sounds and shows on the screen, and the page where you choose what to sow |
| `gunart.js`, `gunhud.js`, `gunmenu.js` | The models of guns and parts; sound, flash, cases, laser and rounds on the screen; the page where you change parts |
| `combat.js` | Blows, arrows, thrown things, what a hit does |
| `animals.js` | Deer, rabbits, boar: where they live, how they flee and fight |
| `camps.js` | Who lives where: the groups, camps (`pitch`), everybody's place by day and night (`LIVES`), and bands on the road (`BANDS`) |
| `folk.js` | What people do: waking when you are near, walking, fighting, bandits and their toll, standing, rumors |
| `encounters.js` | What you run into on the way: people in trouble, calls, empty camps, travellers, a trick. Rules only, drawn in `folkview.js` |
| `plans.js` | Plans: what is missing, where it can be found, who knows. Rules only |
| `plansmenu.js` | The flag beside an entry, the line under the goal, the page with your plans |
| `qatests.js` | Tests for bugs that players found, listed in QA.md |
| `planstests.js` | Tests for plans and the trader at the gate |
| `folktalk.js` | Everything they say, by kind, group and role |
| `barter.js` | What things are worth (`WORTH`), what each camp has (`WARES`), and a deal (`strikeDeal`) |
| `talkmenu.js` | The menu for talking, the market table and the toll |
| `folkview.js`, `folklook.js`, `camplook.js` | Drawing people, the camps' fires and the words over heads; how people move; models of tents, stalls and fences |
| `shopstock.js` | What stands on the shelves of each kind of shop, by the same list its boxes are filled from |
| `thinstuff.js` | Radiators, shoes, runners, paper and plaster: things nobody bumps into. Where they lie: `THIN_STUFF` in `dressing.js` |
| `goals.js` | The next thing to do, one line at a time |
| `build.js` | Building, gathering, farming, crafting, research |
| `state.js` | A game as text and back, and bringing old saves up to date |
| `models.js` | Tools and items as lists of simple shapes, and the builder that joins the shapes |
| `structures.js`, `architecture.js` | The pieces you build, crates and scrap; the house and the old places |
| `fort.js` | Palisades, house walls, traps and furniture: models and how they are drawn |
| `weapons.js` | How round and curved shapes are made (skin, lathe, sweep), and every weapon and hand tool |
| `fire.js` | Flames, their glow, sparks and smoke |
| `yard.js` | How the big base buildings look |
| `cabinlook.js` | How your cabin looks at each step |
| `cabinlife.js` | What stands and hangs in your cabin |
| `sitenine.js` | What fills the hall and the laboratory of Site Nine |
| `buildings.js` | How buildings look: walls, windows, roofs, signs, and what is hidden while you are in |
| `furniture.js` | Models of everything that stands in the rooms |
| `settlements.js` | Models of the farm, the town, the radio, hens and coop |
| `pit.js` | The leaf trap: a real hole in the ground, and who is in it |
| `gear.js` | Food, small finds, the campfire and the crows |
| `pictures.js` | Packed pictures of ground, wood, rust, stone, brick. Made by `tools/people/pictures.py`; never edit by hand |
| `people.js` | Packed shapes and pictures of the survivor and the infected. Made by `tools/people` (read its README.md); never edit by hand |
| `livingpeople.js` | The same for people who are still alive, Seven, and the gear companions wear. Loads last, after the title is up; never edit by hand |
| `surfaces.js` | Unpacks the pictures, and the materials that use them (wear, grime, mud) |
| `flora.js` | Trees, bushes, grass and rocks, with the leaf pictures |
| `landscape.js` | The ground, paths and small plants, and drawing many of one thing at once |
| `atmosphere.js` | Sun, moon, mist and film look, and the graphics settings |
| `body.js` | Smooth figures bent by bones, drawn as one crowd |
| `actors.js` | How the hero and the infected move, hold things and fall |
| `creatures.js` | The bodies and movement of the animals, and crows |
| `effects.js` | Chips, dust, falling trees, rain and weather |
| `camera.js`, `view.js` | The camera; the 3D view. They read the game and never change it |
| `sound.js` | All sound and music |
| `saves.js`, `title.js` | Keeping saves and settings; main menu, settings, pause |
| `radio.js` | The radio menu, and words for where things are |
| `worldmap.js` | The map: drag, pinch, wheel, fog, names, pins |
| `terrain.js` | The ground in tiles around you, asphalt, water, bridges |
| `townlook.js` | How the buildings and things of `towns.js` look |
| `menus.js`, `input.js` | Backpack, crafting, building, technology; keyboard, mouse and touch |
| `app.js` | Start, main loop, what buttons and events do |
| `tests.js`, `test.html`, `old-save.json` | The tests, and a save from 0.5 they open |
| `three.min.js` | Three.js 0.188.0, the 3D library. Never edit it |

The files from `settings.js` to `state.js` are the rules: no drawing, no sound, no page in them.

Keep these true:
- Plain scripts in the order of `index.html`. No `import`, no npm, no TypeScript, no framework, and nothing
  loaded from another website. With those, double-click stops working.
- Three.js is a global called `THREE`, version 0.188. Much example code online is for older versions: check
  names and light strengths against this one. The add-ons (OrbitControls, GLTFLoader) are not in the file.
- Files sit side by side, with no folders, so they can be uploaded from a phone. Start a new file only when
  one passes about 500 lines.
- New numbers go in `settings.js`, `items.js`, `pieces.js` or `techs.js`, never in the middle of the code.
- The rules move in steps of 1/60 second. Things that happen are announced with `happened("name", x, z)`;
  `view.js` and `app.js` turn that into effects and sound.

How the graphics fit together:
- A model part may end with a surface: `["box", color, size, spot, turn, "wood"]`. The makers in `structures.js`
  (`timber`, `steel`, `masonry`, `cement`, `tin`, `bricks`, `canvas`) do that for you.
- Everything repeated goes through `instance(...)` in `landscape.js`: one draw for all of one kind.
- Plants, stones and dirt from `COVER` are only for the eye. They never block anyone. Keep it that way.
- A new graphics idea needs a cheap version for Low and Medium. `LOOKS` in `atmosphere.js` holds those numbers.
- `options.quality` is Low, Medium, High or Ultra. "Auto" is the separate `options.auto`.

How saves work:
- The whole `game` is saved as text, except what `packGame` in `state.js` leaves out. Keep `game` plain: numbers,
  text, lists, Maps and Sets. No functions, no meshes, and no two places that point at the same thing.
- A new field needs nothing more: an old save gets the value from `newGame`. If you change the shape of
  something that exists, raise `STATE_VERSION` and add a step to `UPGRADES`. Never drop an older step.

To add a building: draw it in `blueprints.js`, give it a look in `HOUSE_LOOKS` in `buildings.js`, and put it on the map in `places.js` or
`SITES`. The tests walk through it and tell you which room or thing can't be reached.

An upper floor is kept 1024 metres (`PAGE`) further east for each storey, so nothing up there can touch anything below by accident. Use
`flatX(x)` for where something is seen, `levelOf(x)` for its floor, `elevation(x,z)` for its height and `landHeight` for the bare ground.

To add a piece to build: one line in `pieces.js`, one model with the same name in `structures.js`. The menu and the
picture come by themselves. Add what it does in `build.js`, and a test. An item is one line in `items.js` and a model.

To check the menus where there is no 3D, open the page with `#menus` at the end of the address.
When you change files, raise `?v=` in `index.html` and `test.html`, or browsers keep the old ones.

## What makes it good
- **Feel comes first.** Moving, aiming and hitting must feel right before there is more of anything. A key
  answers on the very next frame. Every hit gets a sound, a puff or a shake.
- **Every control works, every time.** Test the real key or button, not only the code behind it. After a
  change to controls, check keyboard, mouse and touch.
- **Nobody gets stuck.** Zombies and the hero never end up inside a wall, and every night can end.
- **Smooth: 60 frames a second.** F shows the speed and the number of draws. Keep it under 300 draws in a big
  fight. Build a thing with many parts as one model, use meshes again instead of making new ones, and put a
  limit on anything that can pile up.
- **Phones have little memory.** Prefer models made of shapes to big picture files.
- **Few words on screen.** A picture, or three words at most, on a button. Keep the playing screen clean: details go in menus.
- **Original art and names.** Everything is made in code or comes from a source in `CREDITS.md` that allows it (CC0; the lettering is under the Open Font License). No characters, names, logos, music or pictures from
  other games, films or shows.
- **Not gory.** Zombies fall and fade. No blood.

## Private things
This repository and its web page can be seen by anyone. Never put in real names, a school, a town, a photo,
an email address, a phone number, a password or a key. If the owner asks for one of these, remind them.
That goes for commits too: use a GitHub `noreply` address as the author, never a personal one.

## What to build next
`ROADMAP.md` has the milestones in order. `DEVELOPMENT_CHECKLIST.md` says for every part of the owner's plan what is
done, half done or missing. `GAME_DESIGN.md` is the plan in short. `CHANGELOG.md` is what players read.
Update the last three in the same change, and never tick something that isn't finished.

## Decisions
- PC is the primary target. Keep iPhone testing usable.
The owner's choices, newest first. Add a line when they decide something, so it isn't asked again.

- Every game starts with one axe on the cabin's table and a little food. Never put tools or weapons into a new game, not even for testing. `tests.js` checks it.
- The icon shows the full name DEADWIRE in red with the game's own infected around it.
- 0.13 joined Site Nine with Project REANIMATION: there is one companion system (`game.crew`), one menu for it, and new bosses give modules.
- Project REANIMATION builds on the 0.12 cabin and Millbrook. Discover control through Site Twelve and the radio, then build a laboratory. Keep companions persistent and modification non-graphic.
- v0.6: from here on the owner's master plan is in GAME_DESIGN.md. The horde stays every third day, scrap stays a material, the house stays home, building, backpack and technology stay separate menus, and the bottom of the screen is for equipment. PC becomes the main platform later; phones must keep working.
- v0.5 is a graphics overhaul: grounded, semi-realistic low-poly in an abandoned world. Muted forest greens, weathered browns, concrete greys, charcoal, and orange only for technology and warnings. Phones start on Medium, computers on High. The building grid shows only while building. No rules of the game changed. Better characters and animations come in later updates.
- v0.4 prioritizes a grounded low-poly world, an accessible home and local saves. Preserve the manual checkpoint separately from the autosave.
- v0.3 keeps three-day hordes and uses 24 backpack slots plus six hotbar slots. Keep mobile portrait and landscape controls usable.
- v0.2 uses the house as home. Reserve the beacon for optional future research. No currency rewards for kills or dawn.
- DEADWIRE: HORDE PROTOCOL — Build. Survive. Adapt. Control.
- Working story, still open to change. A former field technician starts alone after a failed experiment to restore nerve function spreads an infection. The infected respond to electronic signals. The beacon can command modified infected but attracts wild hordes. Who is still transmitting?
- Grounded, low-poly industrial look with improvised gear. Olive #515B3B, concrete #777D7E, charcoal #292D30, weathered brown #80634B, amber #D79A36 and blue #529FAE. Olive jacket, cargo pants, utility pack, gloves and boots. Aim for overgrown days, orange sunsets and foggy floodlit nights.
- Long-term goal. Grow from a lone survivor into a settlement leader. Capture and modify infected as workers, guards and scouts, command squads or control one directly. Explore, automate factories and test the settlement against larger hordes. Single-player first.
- Web page and Three.js, not Godot: it runs from a link and needs nothing installed.
