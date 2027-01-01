# Character overhaul

The owner's words from January 1, 2027. They lead the work on people until they are done.

"I have seen actual pictures of the bandits and the player's companions in-game, and I am not happy with their models. They need a complete visual overhaul. I want the characters to look like they belong in a serious, semi-realistic survival game inspired by HumanitZ, not a cheap mobile game."

1. **Bandits and survivors.** Believable proportions, detailed faces, proper hands, natural clothing, better silhouettes. Bandits look like people who have fought for months: worn jackets, hoodies, cargo pants, boots, backpacks, masks, helmets, practical gear. Different clothes, faces, body types and equipment. Real folds, dirt, faded colors, worn metal and leather. Weapons and gear sit against the body and never float. Groups can be told apart without looking like identical armies. Traders, doctors, workers and bandits look distinct. Better standing, walking, running, aiming, talking and fighting.
2. **Controlled zombies.** Infected people who were upgraded and given a job: control collars, strong harnesses, metal braces, protective armor, packs and mounts for tools. Different by job and by what is installed: workers carry and gather, defenders are armored, scouts are light. Seven looks like nobody else. No big robot parts, bright neon, boxy bodies, cartoon proportions or twins. You know your own at once in a horde, and their gear moves with them.
3. **One look.** You, bandits, survivors, companions and infected share proportions, materials, light, animation and scale. Own work or suitable licenses; never HumanitZ models.
4. **Quality and stability.** No other big system in this update. Everything that works stays: progress, old saves, companions, crafting, building, the axe-only start, the three-day hordes. Shared materials, light meshes, levels of detail. Tested close up and from the normal camera, by day, at night, indoors and in hordes.

Before it is finished: pictures from the game, before and after, of the player, a group of bandits, a group of upgraded companions, ordinary infected, and all of them together in a horde.

"I would rather have fewer incredible-looking character models than dozens of unfinished ones. Take your time, make the improvements substantial, and do not call it finished just because the code runs."

## Where it stands (0.64)
Done: everybody in `people.js` and `livingpeople.js` comes from `tools/people` (see its README): one body shape per person at 1.80 m, clothes hung on it in Blender, gear that takes its bones from the cloth below it. Sizes differ in the game only.
Open: faces barely move, hair is one solid shape, hands hold things but fingers do not move one by one.
