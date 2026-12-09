const assert = require("assert");
global.window = {};
require("./levels.js");

for (const lvl of window.GAME_LEVELS) {
  const b = lvl.bridge;
  for (const t of lvl.tiles) {
    assert(t.x >= b.x && t.x + t.w <= b.gateX, `Tile out of X bounds: ${t.id}`);
    assert(t.y >= b.y + 12 && t.y + t.h <= b.y + b.h - 12, `Tile out of Y bounds: ${t.id}`);
    for (const o of lvl.obstacles) {
      const overlap = t.x < o.x + o.w && t.x + t.w > o.x && t.y < o.y + o.h && t.y + t.h > o.y;
      assert(!overlap, `Tile ${t.id} overlaps static obstacle`);
    }
    for (const h of lvl.dynamicHazards) {
      const overlap = t.x < h.x + h.w && t.x + t.w > h.x && t.y < h.y + h.h && t.y + t.h > h.y;
      assert(!overlap, `Tile ${t.id} overlaps dynamic hazard`);
    }
  }
  for (const tgt of lvl.targets) {
    const vals = lvl.tiles.filter((t) => t.targetId === tgt.id).map((t) => t.value);
    let solutions = 0;
    for (let mask = 1; mask < (1 << vals.length); mask++) {
      let sum = 0;
      for (let i = 0; i < vals.length; i++) if (mask & (1 << i)) sum += vals[i];
      if (sum === tgt.value) solutions++;
    }
    assert(solutions > 0, `Level ${lvl.id} ${tgt.label} has no valid subset`);
    console.log(`Level ${lvl.id} ${tgt.label}: target=${tgt.value}, solutions=${solutions}`);
  }
}
console.log("All level checks passed!");
