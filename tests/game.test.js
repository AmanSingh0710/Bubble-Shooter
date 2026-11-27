import test from "node:test";
import assert from "node:assert/strict";
import { circlesOverlap, distance, neighbors, reflectAtWalls } from "../game/physics.js";
import { findFloatingBubbles, getConnectedGroup } from "../game/bubbleGrid.js";
import { resolveMatch } from "../game/matching.js";
import { generateLevel, getDailyLevelNumber, levelDifficulty } from "../game/levelGenerator.js";
import { scoreForShot, levelBonus } from "../game/scoring.js";

test("circle collision and wall reflection use bubble radius boundaries", () => {
  assert.equal(distance({ x: 0, y: 0 }, { x: 3, y: 4 }), 5);
  assert.equal(circlesOverlap({ x: 0, y: 0 }, { x: 19, y: 0 }, 20), true);
  assert.deepEqual(reflectAtWalls(2, -4, 10, 100), { x: 18, vx: 4 });
  assert.deepEqual(reflectAtWalls(98, 4, 10, 100), { x: 82, vx: -4 });
});

test("hex rows have six neighbors and preserve left-right connectivity", () => {
  assert.equal(neighbors(4, 4).length, 6);
  assert.equal(neighbors(4, 4).some(([row, col]) => row === 4 && col === 3), true);
  assert.equal(neighbors(5, 4).length, 6);
});

test("three connected matching bubbles pop and unsupported bubbles fall", () => {
  const grid = new Map([
    ["0,0", { key: "0,0", row: 0, col: 0, color: "coral" }],
    ["0,1", { key: "0,1", row: 0, col: 1, color: "coral" }],
    ["1,0", { key: "1,0", row: 1, col: 0, color: "coral" }],
    ["3,2", { key: "3,2", row: 3, col: 2, color: "blue" }],
  ]);
  const outcome = resolveMatch(grid, "1,0", "coral");
  assert.equal(outcome.matched.length, 3);
  assert.equal(outcome.floating.length, 1);
  assert.equal(grid.size, 0);
});

test("groups stay connected and unpopped clusters remain attached to the ceiling", () => {
  const grid = new Map([
    ["0,0", { key: "0,0", row: 0, col: 0, color: "mint" }],
    ["1,0", { key: "1,0", row: 1, col: 0, color: "mint" }],
    ["3,3", { key: "3,3", row: 3, col: 3, color: "mint" }],
  ]);
  assert.equal(getConnectedGroup(grid, "0,0").length, 2);
  assert.deepEqual(findFloatingBubbles(grid).map((bubble) => bubble.key), ["3,3"]);
});

test("level generation is stable, scalable, and maps the 100-level difficulty bands", () => {
  assert.deepEqual(generateLevel(42, 10), generateLevel(42, 10));
  assert.notDeepEqual(generateLevel(42, 10).bubbles, generateLevel(43, 10).bubbles);
  for (let level = 1; level <= 100; level += 1) {
    const generated = generateLevel(level, 10);
    assert.ok(generated.bubbles.length > 0);
    assert.ok(generated.shots > 0);
  }
  assert.equal(levelDifficulty(1), "Easy");
  assert.equal(levelDifficulty(10), "Beginner");
  assert.equal(levelDifficulty(25), "Normal");
  assert.equal(levelDifficulty(50), "Intermediate");
  assert.equal(levelDifficulty(75), "Hard");
  assert.equal(levelDifficulty(100), "Expert");
  assert.ok(getDailyLevelNumber(new Date(2026, 0, 1)) >= 1);
});

test("scores reward matches, falling bubbles, streaks, and remaining shots", () => {
  assert.equal(scoreForShot(3, 0, 1), 30);
  assert.ok(scoreForShot(5, 2, 3) > scoreForShot(3, 0, 1));
  assert.equal(levelBonus(4), 560);
});
