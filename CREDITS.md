# Credits and licenses

Outside work in this game. Everything else (code, rules, models, painted pictures, sounds) is made for Deadwire.

| What | Where from | License |
|---|---|---|
| Three.js (`three.min.js`) | https://threejs.org | MIT |
| Bodies, faces and skin pictures in `people.js` and `livingpeople.js` | MakeHuman, http://www.makehumancommunity.org, released by Data Collection AB, Joel Palmius and Jonas Hauquier. Read from the npm package `ara3d-data` 1.4.0 | CC0 1.0 (public domain) |
| Lettering: Barlow Condensed (`barlow-500.woff2`, `barlow-700.woff2`) | The Barlow Project Authors, https://github.com/jpt/barlow, from the npm package `@fontsource/barlow-condensed` 6.0.2 | SIL Open Font License 1.1, text in `barlow-license.txt` |

- Clothes, hair, hats, masks, bags, armor and the companions' gear are our own, cut and hung with the scripts in `tools/people`.
- `pictures.js` is painted by `tools/people/pictures.py` from noise and drawn blades, stones and leaves. No photo is used.
- The scripts in `tools/people` rebuild `people.js` and `livingpeople.js`. They need the MakeHuman data above and Blender's Python library (`bpy`), which are not in this repository. Nothing from Blender is in the game.
- CC0 1.0: https://creativecommons.org/publicdomain/zero/1.0/
- Add a line here for anything new from outside, with its license, before it goes in.

- The cover (cover-*.png) is drawn from the game's own models by the scripts in `tools/icon`. Its letters are made for this game.

The four earlier icon concepts (icon-*.png, no longer used) were generated for DEADWIRE using OpenAI image generation.
