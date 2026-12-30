# DEADWIRE: HORDE PROTOCOL: rules for the AI

Read this whole file before you change anything.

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
| `index.html` | The page: bars, buttons, title screen, and their styles |
| `settings.js` | Every number: costs, health, speeds, the list of nights |
| `rules.js` | The rules. No drawing, no sound, no keyboard in here |
| `models.js` | Tools and items as lists of simple shapes, and the builder that joins the shapes |
| `world.js` | Regions, house collision, local interactions, equipment, crafting and survival |
| `structures.js`, `architecture.js` | The pieces you build, crates and scrap; the house and the old places |
| `surfaces.js` | Wood, rust, stone, brick: small pictures painted in code, and the materials that use them |
| `flora.js` | Trees, bushes, grass and rocks, with the leaf pictures |
| `landscape.js` | The ground, paths and small plants, and drawing many of one thing at once |
| `atmosphere.js` | Sun, moon, mist and film look, and the Low, Medium and High graphics settings |
| `actors.js` | Animated characters |
| `saves.js` | Versioned IndexedDB saves and user settings |
| `view.js` | The 3D view: camera, light, effects. It reads the game and never changes it |
| `menus.js` | Building categories, technology, inventory, crafting and hotbar |
| `app.js` | Start, main loop, buttons, keyboard, mouse, touch, sound |
| `tests.js`, `test.html` | The tests |
| `three.min.js` | Three.js 0.188.0, the 3D library. Never edit it |

Keep these true:
- Plain scripts in the order of `index.html`. No `import`, no npm, no TypeScript, no framework, and nothing
  loaded from another website. With those, double-click stops working.
- Three.js is a global called `THREE`, version 0.188. Much example code online is for older versions: check
  names and light strengths against this one. The add-ons (OrbitControls, GLTFLoader) are not in the file.
- Files sit side by side, with no folders, so they can be uploaded from a phone. Start a new file only when
  one passes about 500 lines.
- New numbers go in `settings.js`, never in the middle of the code.
- The rules move in steps of 1/60 second. Things that happen are announced with `happened("name", x, z)`;
  `view.js` and `app.js` turn that into effects and sound.

How the graphics fit together:
- A model part may end with a surface: `["box", color, size, spot, turn, "wood"]`. The makers in `structures.js`
  (`timber`, `steel`, `masonry`, `cement`, `tin`, `bricks`, `canvas`) do that for you.
- Everything repeated goes through `instance(...)` in `landscape.js`: one draw for all of one kind.
- Plants, stones and dirt from `COVER` are only for the eye. They never block anyone. Keep it that way.
- A new graphics idea needs a cheap version for Low and Medium. `LOOKS` in `atmosphere.js` holds those numbers.
- Saves keep `options.quality` as Low, Medium or High. "Auto" is the separate `options.auto`.

To add a piece to build: one line in `pieces` in `settings.js`, one model with the same name in `structures.js`.
List it under BUILD in menus.js for its button and picture. Add what it does in `rules.js`, and a test.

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
- **Few words on screen.** A picture, or three words at most, on a button. No menu that scrolls.
- **Original art and names.** Everything is made in code. No characters, names, logos, music or pictures from
  other games, films or shows.
- **Cartoon, not gory.** Zombies pop into green cubes.

## Private things
This repository and its web page can be seen by anyone. Never put in real names, a school, a town, a photo,
an email address, a phone number, a password or a key. If the owner asks for one of these, remind them.

## What to build next
In this order, because each step can be played and helps the next one. Tick it off in the same change.

- [x] 1. **Make it yours:** a new name, colors, and the look of the hero (`index.html`, `models.js`)
- [ ] 2. **Better feel:** a small kick when shooting, zombies knocked back a little, a flash on a hit
- [x] 3. **A gate** that opens and closes for passage
- [ ] 4. **Upgrades:** click a wall or turret to make it stronger, twice, and see the difference
- [x] 5. **Scrap to collect:** piles out in the yard, so there is a reason to leave the base by day
- [ ] 6. **A new zombie** that does something different: jumps walls, or spits at turrets
- [x] 7. **Saving:** carry on after closing the page
- [ ] 8. **More nights and a boss,** with a best score
- [x] 9. **A bigger map** with places to explore
- [ ] 10. **Two players.** Hard: leave it until the rest is solid

## Decisions
The owner's choices, newest first. Add a line when they decide something, so it isn't asked again.

- v0.5 is a graphics overhaul: grounded, semi-realistic low-poly in an abandoned world. Muted forest greens, weathered browns, concrete greys, charcoal, and orange only for technology and warnings. Phones start on Medium, computers on High. The building grid shows only while building. No rules of the game changed. Better characters and animations come in later updates.
- v0.4 prioritizes a grounded low-poly world, an accessible home and local saves. Preserve the manual checkpoint separately from the autosave.
- v0.3 keeps three-day hordes and uses 24 backpack slots plus six hotbar slots. Keep mobile portrait and landscape controls usable.
- v0.2 uses the house as home. Reserve the beacon for optional future research. No currency rewards for kills or dawn.
- DEADWIRE: HORDE PROTOCOL — Build. Survive. Adapt. Control.
- Working story, still open to change. A former field technician starts alone after a failed experiment to restore nerve function spreads an infection. The infected respond to electronic signals. The beacon can command modified infected but attracts wild hordes. Who is still transmitting?
- Grounded, low-poly industrial look with improvised gear. Olive #515B3B, concrete #777D7E, charcoal #292D30, weathered brown #80634B, amber #D79A36 and blue #529FAE. Olive jacket, cargo pants, utility pack, gloves and boots. Aim for overgrown days, orange sunsets and foggy floodlit nights.
- Long-term goal. Grow from a lone survivor into a settlement leader. Capture and modify infected as workers, guards and scouts, command squads or control one directly. Explore, automate factories and test the settlement against larger hordes. Single-player first.
- Web page and Three.js, not Godot: it runs from a link and needs nothing installed.
