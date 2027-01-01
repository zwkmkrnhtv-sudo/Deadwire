# Impact & immersion (Jan 1)

The owner's direction, in short. It comes before the rest of `PEOPLE.md`. "I would rather have fewer systems that feel polished, immersive and satisfying than more unfinished features." The reel it mentions could not be watched; the written description is what we go by.

1. **Graphics and camera:** better angled view, smooth following, zoom, clear indoors and outdoors. Believable terrain, vegetation, soft shadows, fog, sunrise, sunset, night. Better materials, doors, windows, interiors, proportions, clothes, infected. Nothing blocky or toy-like. Small movement everywhere: footprints, dust, debris, leaves, a convincing flashlight. Inspiration, never copied assets.
2. **Combat physics (first):** strikes connect. Reactions by direction, stagger, knockback, loss of balance, falls that follow the blow. Light, non-graphic fall physics: bodies meet ground, walls and things without flying, clipping or sticking. Each melee weapon has its own timing, weight, sound, reach and recovery. Ranged feels quick, with clear cues. Impact sounds, a little camera, dust, sparks, never gore, little shake. What you see and what counts agree: nothing through walls, no phantom hits. Keep the damage balance, or write down why not.
3. **Movement:** walking, running, sneaking, turning, aiming, stopping, without sliding. Infected find their way, attack visibly, react to you, don't move in step and don't stand in each other. Indoors: camera, doors and getting away feel natural.
4. **Speed:** 60 a second on capable PCs, a usable low mode on phones. Pools, few moving bodies, no work for settled ones. Measure frames, times, draws and memory in a real horde. Fix the FPS counter first.
5. **Working:** keep old saves, both modes, the axe start, crafting, building, companions, the world and the three-day horde. Onyx's findings are handled separately. Never remove features or loosen tests. Stages: combat, movement, graphics and light, speed and playtests. `node tests.js` after every change, new tests, keyboard, mouse and emulated touch. Say what can't be tested. No vehicles, no multiplayer yet.

## Where it stands

- [x] Stage 1: combat (0.54)
- [x] Stage 2: movement and the infected's way around things (0.55)
- [x] Stage 3: graphics, camera and light (0.56)
- [x] Stage 4: speed and playtests (0.57). Open: numbers from a real phone and a real graphics card
