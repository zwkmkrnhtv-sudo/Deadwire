# DEADWIRE: HORDE PROTOCOL — master direction

The owner's own words, Dec 31, 2026. **This is the source of truth.** Where another file here says something else, this one wins.
Every word is kept. Long lists stand on one line to keep the file short.

Continue developing my existing game, DEADWIRE: HORDE PROTOCOL.
Repository: https://github.com/zwkmkrnhtv-sudo/Deadwire
Live game: https://zwkmkrnhtv-sudo.github.io/Deadwire/
Engine: Three.js.

I have now finalized the direction I want the game to take. Treat this document as the updated source of truth for the game's design. Where previous design documents contradict this one, prioritize this document.

## 1. Critical: audit and restore previous work
I recently used ChatGPT Codex to continue development, but it unintentionally changed some of the features you previously implemented.

Before adding anything new: Inspect the Git commit history. Identify the last stable version you developed. Compare that version against the current version. Identify unintended gameplay changes and regressions. Restore features that were incorrectly removed or modified. Preserve genuinely useful improvements made since your previous version. Create a backup branch before making major changes.

One specific regression is that the player now starts with all the weapons. I DO NOT WANT THIS.

Restore the original starting experience: The player begins inside the starter cabin. An axe is available inside the cabin. No additional weapons are automatically given to the player. A small amount of basic food is available. Other tools, equipment and weapons must be discovered, crafted or unlocked through progression.

Starting with advanced equipment ruins the feeling of survival and progression. Audit the rest of the game for similar unintended changes.

## 2. Finalized game identity
DEADWIRE should combine two primary inspirations.

**Welcome to ParadiZe:** Controlling zombies. Customizing zombie companions. Exploring the world alongside companions. Assigning zombies different roles. Using controlled zombies to support settlement defense. Watching companions and automated systems work together.

**HumanitZ:** Serious survival atmosphere. Isometric camera. Resource gathering. Detailed base construction. Scavenging everyday supplies. Crafting. Technology progression. Abandoned towns and buildings. Threatening infected. Grounded environments. Meaningful survival mechanics.

The game should essentially feel like a serious, atmospheric survival sandbox where the player gradually discovers the ability to control and modify infected creatures. Do not make the game excessively cartoonish, comedic or futuristic. The player should still feel vulnerable outside their settlement, especially during the early game. Zombie control should become the game's signature mechanic without removing the importance of survival.

## 3. Finalized design decisions
These decisions are now confirmed:
- Start at the original cabin.
- Unlock headquarters relocation later.
- Unlock zombie control after surviving the first major horde.
- Eventually allow controlling more than 20 zombies through gradual progression.
- Horde events should involve both the player and their companions.
- Survival difficulty should be balanced, similar to HumanitZ.
- Technology should focus on industrial machinery and mechanical zombie modifications.
- Exploration should reward ordinary supplies, rare equipment, blueprints and research discoveries.
- Major hordes occur every three in-game days by default.
- The game should support indefinite sandbox progression.

## 4. Core gameplay loop
The intended gameplay loop is: Wake up at the settlement. Check survival needs and the next horde countdown. Manage companions and settlement tasks. Decide what supplies or research materials are needed. Explore abandoned locations. Gather natural resources and scavenge supplies. Discover new technology and equipment. Return to the settlement. Craft items and expand the base. Improve and customize zombie companions. Prepare for the next horde. Survive alongside companions and settlement defenses. Repair, recover and continue progressing.

Every exploration trip should contribute toward something useful.

## 5. Starter house and headquarters relocation
Keep the original starter cabin and radio. The cabin provides direction during the early game and introduces the player to survival, construction and exploration. However, I do not want the player permanently restricted to this location. Implement a headquarters system.

**Early game:** The original cabin is the player's headquarters. The radio provides exploration objectives. The player can construct and expand around the cabin. The first major horde targets the original settlement.

**Later progression:** Unlock the ability to relocate the headquarters. Allow the player to establish a new headquarters at another suitable location. Allow the player to claim appropriate abandoned buildings. Allow entirely custom settlements to be constructed elsewhere. Allow the radio to be relocated or replaced by a functional communications station. Transfer active headquarters status to the new location. Preserve previously constructed buildings and stored items at the old settlement.

The player should eventually be able to live in: A forest cabin. A farmhouse. An abandoned warehouse. A town building. A custom-built settlement. An industrial facility.

The active headquarters should determine where major horde events occur. Prevent accidental headquarters relocation through a clear confirmation interface. The radio should remain important without permanently tying the player to the original cabin.

## 6. Early-game progression
The first few in-game days should introduce the player to the world naturally.

**Day 1:** Discover the axe inside the cabin. Gather wood and stone. Find food. Explore nearby locations. Discover basic crafting. Begin repairing the radio.

**Day 2:** Search abandoned buildings. Find useful supplies. Improve the cabin. Discover more crafting recipes. Prepare the settlement.

**Day 3:** Receive a major horde warning. Complete final preparations. Experience the first major horde.

**After surviving the first horde:** Receive a new mysterious radio signal. Discover a research-related location. Begin unlocking zombie control technology.

Do not make these days excessively scripted. They should represent a natural progression path rather than mandatory timed objectives. The player should retain sandbox freedom.

## 7. Exploration and everyday scavenging
Exploration needs to be much more meaningful. I do not want the world to contain only generic scrap, wood, stone and rare research components. Introduce ordinary supplies that make abandoned buildings worth searching.

- **Construction supplies:** Nails. Screws. Bolts. Wooden planks. Metal sheets. Brackets. Adhesive. Rope. Duct tape.
- **Electrical supplies:** Light bulbs. Batteries. Copper wire. Fuses. Switches. Circuit boards. Electrical cables. Small motors.
- **Tools:** Hammer. Screwdriver. Wrench. Pliers. Saw. Shovel. Crowbar. Toolbox.
- **Household supplies:** Cloth. Containers. Cooking utensils. Cleaning supplies. Plastic. Glass. Sewing supplies.
- **Industrial supplies:** Bearings. Gears. Mechanical components. Metal tubing. Electronic modules. Machine parts. Lubricant. Filters.
- **Agricultural supplies:** Seeds. Fertilizer. Watering cans. Gardening tools. Animal feed.
- **Medical supplies:** Bandages. Basic first-aid supplies. Medical kits.
- **Research supplies:** Research documents. Data storage devices. Blueprints. Experimental components. Fictional neural interface components.

Give these items useful purposes in crafting, construction, repairs, manufacturing or research. Do not introduce dozens of items that have no actual use.

## 8. Location-specific loot
Different locations should contain different types of supplies.
- **Houses:** Food. Clothing. Household items. Light bulbs. Batteries. Basic tools.
- **Garages:** Tools. Mechanical components. Metal. Fasteners. Repair supplies.
- **Hardware stores:** Nails. Screws. Construction materials. Electrical supplies. Tools.
- **Clinics:** Medical supplies. First-aid equipment.
- **Farms:** Seeds. Food. Gardening equipment. Agricultural supplies.
- **Factories:** Industrial components. Motors. Machinery parts. Manufacturing blueprints.
- **Research facilities:** Rare technology. Research documents. Fictional experimental equipment. Zombie modification components.

Create data-driven loot tables based on building type and container type. Searching a hardware store should feel meaningfully different from searching a house. Use randomized loot so exploration remains interesting between different playthroughs.

## 9. Tools and crafting requirements
Tools should have meaningful uses beyond being collectible items. Examples: Hammers are required for certain construction recipes. Screwdrivers are required for certain electronic repairs. Wrenches are required for mechanical maintenance. Saws allow wood processing. Toolboxes enable more advanced crafting recipes.

Tools should generally be reusable rather than consumed every time they are used. Some tools may gradually lose condition. Avoid excessive realism or frustrating micromanagement. Basic construction should remain accessible. Advanced construction and manufacturing should require more specialized equipment.

## 10. Inventory and item management
Preserve the existing inventory system. Improve it to accommodate the expanded variety of supplies.

Include: Clear item icons. Item descriptions. Stack quantities. Item categories. Rarity. Condition where appropriate. Sorting. Storage transfers. Equipment slots. Search or filtering if necessary.

Make it easy to understand why an item is useful. Show relevant crafting recipes or technology requirements when inspecting an item. Avoid making the player carry dozens of tiny components without reasonable storage options. Add larger storage containers as progression continues.

## 11. Serious survival atmosphere
The game should remain grounded and atmospheric.

**Preserve and improve:** Dark, weathered environments. Abandoned towns. Detailed interiors. Rain and fog. Natural lighting. Nighttime atmosphere. Realistic-looking clothing. Environmental storytelling. Threatening infected silhouettes.

**Avoid:** Bright cartoonish zombies. Comedic animations that undermine the atmosphere. Excessive futuristic neon lighting. Plastic-looking environments. Excessively simple character models.

The player should feel safer inside a developed settlement than while exploring an abandoned building at night. Maintain non-graphic visual feedback.

## 12. Survival balance
Survival should be meaningful without becoming annoying. Maintain: Health. Hunger. Stamina. Food gathering. Farming. Cooking. Rest and recovery. Consider hydration and sleep later if they genuinely improve gameplay.

Do not make survival meters deplete excessively quickly. The player should be able to spend a reasonable amount of time exploring without constantly needing to eat or return home. Preserve adjustable difficulty settings.

## 13. Zombie control unlock
Zombie control should become available after surviving the first major horde. Use the existing radio progression system to introduce it. The player receives a signal leading toward an abandoned research facility.

The facility should contain: Research equipment. Fictional containment areas. Abandoned computers. Environmental storytelling. Research documents. A unique infected encounter. A fictional control technology blueprint.

Recovering the blueprint begins the zombie research technology branch. The player must then establish the necessary research equipment at their settlement. Do not give the player fully upgraded companions immediately. The first controllable zombie should feel like an important achievement.

## 14. Zombie research and modification
Introduce a modular, fictional zombie modification system. Captured infected are represented as game entities that can be transferred into fictional research equipment. Use an abstract, non-graphic modification interface.

Allow players to install fictional modules that affect: Movement. Carrying capacity. Durability. Work efficiency. Sensors. Communication. Role specialization.

Modified zombies should have visible mechanical attachments. Use grounded industrial designs: Weathered metal. Mechanical frames. Practical harnesses. Equipment packs. Cargo attachments. Small indicator lights. Avoid excessively futuristic designs. Each zombie should remain recognizable as an individual.

## 15. Companion roles
Allow controlled zombies to specialize into different roles.
- **Exploration companions:** Follow the player. Carry supplies. Navigate buildings. Assist during fictional encounters.
- **Workers:** Gather wood. Gather stone. Collect designated resources. Deliver supplies to storage.
- **Agricultural workers:** Maintain crops. Harvest food. Transport agricultural supplies.
- **Transport workers:** Move materials between storage and production stations. Deliver requested items.
- **Industrial workers:** Assist manufacturing. Supply machines. Collect finished products.
- **Settlement defenders:** Remain within assigned settlement areas. Respond to fictional horde events. Work alongside existing game defenses.
- **Scouts:** Discover nearby locations. Report environmental conditions. Identify interesting points of interest.

Each role should require appropriate research or equipment. Do not make every zombie equally capable at every task.

## 16. Companion management
Create a dedicated companion management interface.

Allow the player to: Name individual zombies. View their appearance. View condition. Inspect installed modules. Assign roles. View inventories. Assign work areas. Change commands. Locate companions. Manage groups.

Initial commands: Follow. Wait. Return home. Gather. Transport. Guard. Cancel task.

Eventually support direct control of individual fictional companions. Make companion management intuitive on both PC and mobile.

## 17. Controlled zombie progression
I eventually want to control more than 20 zombies. However, this should require substantial progression.

Suggested progression: Early control: 1 companion. Developing research: 2–3 companions. Established settlement: 5–8 companions. Advanced research: 10–15 companions. Industrial settlement: 20 or more companions. These numbers are suggested balancing targets, not rigid requirements.

Use fictional control capacity, research upgrades and settlement infrastructure to determine how many companions the player can manage. Avoid arbitrary restrictions once the player has developed the necessary technology. Introduce group management before the player reaches large companion counts. Optimize AI so large settlements remain playable.

## 18. Horde events
Major hordes every three in-game days are one of my favorite features. Preserve this system. Horde events should gradually evolve throughout progression.

**Early game:** The player relies on basic equipment and simple structures. The settlement feels vulnerable.

**Mid game:** The player has several controlled zombies. Companions and settlement systems contribute to survival. Preparation becomes more important.

**Late game:** The player manages a developed settlement with many controlled zombies and automated game defenses. Large groups of infected approach the settlement. The player participates alongside their companions.

I want to experience the satisfaction of watching a settlement I spent hours developing come alive during a horde event. The player should be able to participate directly or observe their companions and existing defensive systems responding. Do not make the player completely irrelevant during late-game events. Hordes should remain challenging and entertaining.

Include: Advance warnings. A clear countdown. Escalating difficulty. Atmospheric sound and lighting. Readable enemy behavior. Non-graphic physics reactions. Recovery periods.

Keep all combat and defense mechanics abstract and specific to the fictional game.

## 19. Base building freedom
Continue improving the existing construction system. Allow players to construct settlements with their own layouts.

Support: Foundations. Floors. Walls. Windows. Doors. Gates. Roofs. Stairs. Furniture. Storage. Lighting. Farming areas. Workshops. Research rooms. Industrial areas.

Building should feel similar to a serious survival sandbox. Preserve: Placement previews. Rotation. Snapping. Repairing. Upgrading. Structure durability. Categorized construction menus.

Avoid making buildings purely decorative. Most important structures should provide useful functionality.

## 20. Technology and research
Expand the existing technology menu into a meaningful progression system.

Categories: Survival. Construction. Agriculture. Crafting. Electricity. Mechanical engineering. Zombie control. Zombie modification. Manufacturing. Automation. Transportation.

Technology should require combinations of: Discovered blueprints. Research materials. Ordinary supplies. Specialized equipment. Previous technologies. Appropriate workstations.

Avoid unlocking everything simply by collecting generic resources. Exploration should remain important throughout technological progression.

## 21. Electricity
Introduce grounded settlement electricity.

Support: Generators. Batteries. Solar panels. Electrical connections. Power production. Power consumption. Energy storage.

Electrical supplies found during exploration should become useful. For example, light bulbs and wiring can be required for settlement lighting recipes. Represent electricity through intuitive fictional game systems rather than real-world wiring procedures.

Eventually power: Lights. Research equipment. Modification stations. Manufacturing machinery. Automated storage systems. Advanced settlement equipment.

## 22. Manufacturing
The late game should gradually become industrial. Introduce: Sawmills. Stone processors. Metal processing machines. Recycling machines. Component fabricators. Assembly stations.

Each machine should have: Input materials. Output materials. Processing time. Recipe selection. Storage capacity. Power requirements where appropriate.

The player should be able to establish meaningful production chains. Ordinary supplies discovered during exploration should eventually become manufacturable through advanced progression.

## 23. Automation
Controlled zombies should play an important role in settlement automation. The player should eventually be able to assign zombies to: Resource gathering. Storage transportation. Farming. Manufacturing assistance. Settlement maintenance.

Later, introduce grounded industrial robots where appropriate. Automation should reward the player for developing infrastructure. The player should retain control over settlement layout, production priorities and companion assignments. Do not turn the entire game into an idle simulator. Exploration and personal progression should remain worthwhile.

## 24. World expansion
Preserve Millbrook, Hollow Farm and the existing locations. Continue expanding the world with meaningful areas rather than empty terrain.

Potential locations: Additional towns. Hardware stores. Industrial districts. Warehouses. Factories. Farms. Research facilities. Remote cabins. Underground laboratories. Abandoned fictional military facilities.

Every major location should have a purpose. Some should provide everyday supplies, while others provide unique equipment or research discoveries. Maintain functional building interiors, doors, stairs and multiple floors.

## 25. Camera and graphics
Preserve the HumanitZ-inspired isometric camera. Improve where necessary: Camera smoothing. Zoom. Rotation. Object transparency. Roof hiding. Indoor visibility. Character readability.

Continue improving graphics without sacrificing the existing atmosphere. Prioritize: Detailed character models. Natural movement. Environmental textures. Building interiors. Weather. Lighting. Mechanical companion attachments. Detailed industrial equipment.

Do not undo the graphics improvements you previously implemented.

## 26. Important: new Home Screen app icon
The current iPhone Home Screen icon is incorrect. It appears as a plain white letter D on a dark charcoal background. I want a proper custom DEADWIRE game icon.

Design requirements: Dark, atmospheric background. Large red DEADWIRE title. Several zombies surrounding the title. A crowd of infected suggesting an approaching horde. Use the appearance of zombies from our actual game. Grounded, serious survival aesthetic. Strong contrast. Recognizable at small iPhone Home Screen sizes. No generic letter D. No cartoonish artwork. No graphic gore.

The icon should feel like an actual survival game cover compressed into a square app icon. Make DEADWIRE readable without overcrowding the design. Create the artwork using the game's own models or original artwork consistent with those models. If possible, render the actual zombie models from the game into a dedicated icon composition.

Generate appropriate icon sizes, including: 180 × 180 Apple touch icon. 192 × 192 web app icon. 512 × 512 web app icon. Browser favicon sizes.

Update: Apple touch icon references. Web app manifest. Favicon references. Relevant HTML metadata. Any cached icon assets.

Use versioned icon filenames where necessary to prevent the browser from continuing to use the old icon. Verify that the correct icon is referenced by the deployed game. Explain if I need to remove and re-add the existing Home Screen shortcut to refresh the icon.

## 27. User interface
Maintain a clean gameplay HUD. Keep: Health. Stamina. Hunger. Current day and time. Horde countdown. Equipment hotbar. Contextual interaction prompts.

Maintain separate menus for: Inventory. Building. Crafting. Technology. Map. Settings.

Add menus as systems become functional: Companions. Research. Manufacturing. Settlement management.

Avoid showing locked or unfinished interfaces as though they are functional. Keep mobile menus readable and easy to navigate.

## 28. Save compatibility
Preserve existing saves wherever possible. Integrate new systems into the save architecture.

Save: Headquarters location. Radio location and progression. Inventory. Equipment. Buildings. Storage. Research. Companions. Installed modules. Companion names. Companion inventories. Worker assignments. Manufacturing. Electricity. World exploration. Horde progression.

Use versioned save migrations. Do not silently delete existing saves. Test saving and loading before releasing major updates.

## 29. Performance and technical quality
The game should eventually support: Large settlements. More than 20 controlled zombies. Large fictional horde events. Multiple production machines. Detailed environments. Large explorable regions.

Optimize using: Instanced meshes. Shared materials. Shared geometry. Object pooling. Chunk loading. Spatial partitioning. Efficient AI updates. Level-of-detail systems. Reduced simulation detail for distant entities.

Investigate the previously documented issues: Missing tree and rock collision. Performance reductions after graphical improvements. Navigation around buildings. Mobile interface responsiveness.

Preserve mobile Safari compatibility for now. PC will eventually become the primary platform.

## 30. Development priority order
Do not attempt to implement everything simultaneously.
- **Priority 1, restoration:** Audit Codex regressions. Restore axe-only starting equipment. Restore intended early-game progression. Preserve previous graphics and gameplay improvements. Fix the Home Screen icon.
- **Priority 2, exploration and survival:** Everyday scavenging items. Location-specific loot. Functional tools. Expanded crafting requirements. Inventory improvements.
- **Priority 3, signature gameplay:** Post-first-horde research discovery. Zombie control. First functional companion. Companion modification. Companion management. Basic worker roles.
- **Priority 4, settlement freedom:** Headquarters relocation. Claimable buildings. Building anywhere. Relocatable radio.
- **Priority 5, industrial progression:** Electricity. Manufacturing. Research expansion. Worker automation. Larger companion groups.
- **Priority 6, long-term expansion:** Additional locations. More advanced companions. Larger settlements. Vehicles. Multiple settlements. Additional polish.

Complete stable milestones in dependency order. Adjust implementation order when technically necessary, but do not change the confirmed design direction without explaining why.

## 31. Development workflow
Before starting: Inspect the current repository. Read existing documentation. Review Git history. Create a backup branch. Identify completed, partial and missing features.

During development: Preserve existing functional systems. Use modular, data-driven code. Test each major change. Fix regressions before adding more systems. Commit stable milestones. Keep documentation updated.

Maintain: GAME_DESIGN.md, ROADMAP.md, DEVELOPMENT_CHECKLIST.md, CHANGELOG.md. Record the finalized design decisions from this document. Do not mark unfinished systems as completed.

## 32. Testing and deployment
Test: Starting a new game with only the intended starting supplies. Finding the axe inside the cabin. Existing save compatibility. Resource gathering. Inventory. Crafting. Building. Radio progression. The three-day horde cycle. New loot items and their uses. New companion systems as implemented. PC controls. Mobile controls. Correct app icon references.

Preserve the existing GitHub Pages deployment. Live game: https://zwkmkrnhtv-sudo.github.io/Deadwire/
Only merge stable, tested changes into main.

## 33. Final report
After completing the available development work, report: Regressions discovered. Regressions fixed. Features restored. Features added. Graphics improvements. Home Screen icon status. Tests performed. Performance results where available. Remaining bugs. Unfinished systems. Recommended next milestone. Commit and deployment status.

Do not claim to have tested something you could not actually test.

## Final objective
DEADWIRE should become a serious, atmospheric zombie survival sandbox combining the survival, exploration, technology and base building of HumanitZ with the controllable zombie gameplay of Welcome to ParadiZe.

The player starts with almost nothing in a small cabin. Through exploration, scavenging, research and construction, they gradually develop a settlement, discover zombie control technology, customize companions, establish industrial production and eventually manage more than 20 controlled zombies.

One of the most satisfying moments should be standing inside a settlement that the player personally designed, watching their companions and automated game systems respond to a massive fictional horde while the player participates alongside them.

Everything should feel earned through progression. This is the finalized direction of DEADWIRE.
