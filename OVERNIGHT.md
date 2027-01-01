# The overnight overhaul (Dec 31, 2026)

What the owner asked for on the evening of Dec 31, shortened. It adds to `DIRECTION.md` and `PROPERTIES.md`.

**Why:** "The current graphics remind me too much of Granny." The game should look like an isometric survival game: detailed, grounded, semi-realistic low-poly, natural light and colors, readable rooms. Not a first-person horror game seen from above, not black, not plastic, not a cartoon.

**Order:** 1. graphics (player, infected, interiors, light, materials, camera, outdoors), 2. feel (animation, movement, interactions, indoor exploration, companions, building), 3. progression (scavenging, crafting, research, settlements, infected control), 4. polish (menus, sound, icon, speed, bugs).

**Rules that stay:** no restart, no undoing of good work, an axe-only start, a horde every three days, renovation, several homes, old saves, original assets only, no pretend menus, nothing called tested that wasn't.

**Wanted in pictures, before and after:** player, infected, forest, Millbrook, a home inside, an industrial inside, the starter cabin, night, a developed settlement.

## Checklist
- [x] Light and color: readable rooms, natural daylight, nights you can play
- [x] Materials without stretched or repeated textures
- [x] Interiors: bedrooms, living rooms, kitchens, bathrooms, garages, shops, clinic, warehouse, lab, diner, factory
- [x] Player: proportions, layered clothes, gear that sits right
- [x] Infected: different people, not one with other colors
- [x] Companions: gear that shows their job
- [x] Building outsides: roofs, gutters, trim, foundations
- [x] Outdoors: trees, undergrowth, ground, roads, a different mix for forest, town, farm and industry
- [x] Camera: distance, angle, walls and trees that fade, stairs
- [x] Animation: blending, turning, no sliding feet
- [x] Interactions, searching, building feedback
- [x] Companions, hordes
- [x] Menus, sound, icon, speed

## What is still weak (Jan 1)
- Nobody has played 0.26 to 0.47 on a real phone or computer. Speed was measured on a test computer, and the sounds were checked by numbers only, never by ear.
- Faces don't move, and free hands keep one shape.
- The first start loads about 7 MB. On a slow connection that takes a while.

## Decisions
- One page font, Barlow Condensed (Open Font License), for names, buttons and numbers. Longer text stays in the device's own font.
- Rooms you haven't opened stay without furniture, as the owner asked on Dec 31. They are dim now, not black.
- Nights are graded blue only where little light falls (`moonlit` in atmosphere.js), so lamps keep their warm color. Horde nights get a stronger moon and a rusty haze.

- People are finished in `tools/people`: `dead.py` and `hero.py` make them, `tailor.py` paints seams, cuffs and patches, `deepall.py` adds kits, sturdier hands and boots, and baked shade. Triangles are shared out by kind of thing (`thin_by`), never for the whole figure.
- Everything drawn with `instance` is left out when the camera can't see it. Something wider than 9 metres has to look for itself and use `setDown`.

- High and Ultra put the film look on in a last pass, Low and Medium in each material. Anything new in `CustomToneMapping` needs its uniforms in both places, and night pictures have to be checked on High and on Medium (`Q=Medium`).

## Next, in this order
1. What a playtest shows.
2. More places to explore.
