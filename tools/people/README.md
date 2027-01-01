# How the people are made

Everybody in `people.js` and `livingpeople.js` comes from these scripts. They run outside the game, in Python with `bpy`
(Blender as a library), `numpy`, `scipy` and `Pillow`, and need the MakeHuman data named in CREDITS.md (`MAKEHUMAN=folder/`).

1. `mh.py`, `pose.py`, `lib.py`: a body with its bones, standing as the game stands it. All bodies are 1.80 m tall, so that arms and legs bend in the right place. The game makes them shorter or taller.
2. `wear.py`: clothes are cut from the surface of the body, made wider and hung on it with a cloth simulation. Straps, pockets and plates are laid on what hangs there, so nothing floats. Each cloth remembers the bones it was cut for.
3. `gear.py`: masks, hats, packs, armor, belts.
4. `raiders.py`, `survivors.py`, `dead_ones.py`, `hero.py`: who wears what. The companions' gear and Seven are in `dead_ones.py`, the armored guard in `hero.py`.
5. `stuff.py`, `finish.py`: how much light reaches each spot, wear on edges, dirt in creases, then a light shape and one sheet of color and folds.
6. `build.sh r1 f2 d3 dkit hero` builds people (about two minutes each), `pack.py folder` writes the two files for the game.

`part` is the piece of clothing a shape belongs to (`PARTS` in `body.js`, `KIT` in `crewgear.js`), `dye` the color the game gives it (`DYE` in `body.js`).
`pictures.py` paints the ground, wood and stone in `pictures.js`.
