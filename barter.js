// What things are worth to people who have no money. 1 is about a handful of scrap wood.

const WORTH={
  wood:.4, stone:.3, fiber:.4, scrap:.6, ore:1, plank:1.2, block:1, steel:6, hide:2, circuit:8, gears:12, seed:.6, arrow:.4, box:4, patch:3, can:2,
  berry:.5, mushroom:.6, meat:1.5, steak:4, jerky:4.5, stew:8, egg:1, friedegg:3, food:3, ration:6.5, kit:9, bandage:4,
  nails:.4, bolts:.8, sheet:3, tube:2, glass:3, rope:3.5, tape:3, glue:3, lightbulb:3, cell:2.5, cable:2.5, fuse:4, motor:10, bearing:5, oil:5, filter:5, cloth:2, plastic:1.5, cleaner:3, fertilizer:3, feed:2, papers:6, manual:16, drive:14,
  mallet:8, saw:9, driver:7, wrench:9, pliers:8, shovel:9, sewing:10, pot:10, toolbox:36, sprinkler:10, axe:6, pick:7, pry:6, club:6, spear:9, bat:16, blade:18, hammer:34, bow:14, crossbow:40, hoe:10,
  jacket:8, vest:26, helmet:20, guards:16, boots:16, lampcap:16, pack:20, bigpack:45,
};
const worthOf=key=>WORTH[key]??0;        // what isn't in the list, nobody wants
