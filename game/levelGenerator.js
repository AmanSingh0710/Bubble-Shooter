import { COLORS } from "./physics.js";

export function levelDifficulty(level) {
  if (level === 1) return "Easy";
  if (level <= 10) return "Beginner";
  if (level <= 25) return "Normal";
  if (level <= 50) return "Intermediate";
  if (level <= 75) return "Hard";
  return "Expert";
}

function randomSeed(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

export function generateLevel(level, columns, options = {}) {
  const random = randomSeed(level * 7919 + 103);
  const colors = COLORS.slice(0, Math.min(3 + Math.floor((level - 1) / 14), COLORS.length));
  const rows = Math.min(3 + Math.floor((level + 1) / 3), 10);
  const challenge = options.mode === "challenge";
  const bubbles = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < columns - (row % 2); col += 1) {
      if (random() < Math.max(0.06, 0.2 - level * 0.001)) continue;
      let colorIndex = Math.floor(random() * colors.length);
      if (challenge && row % 2 === 0) colorIndex = (col + level) % colors.length;
      bubbles.push({ row, col, color: colors[colorIndex] });
    }
  }
  return {
    bubbles,
    colors,
    target: 900 + level * 125,
    shots: challenge ? Math.max(12, 38 - Math.floor(level / 3)) : Math.max(25, 70 - Math.floor(level / 2)),
    rows,
  };
}

export function getDailyLevel(date = new Date()) {
  return generateLevel(getDailyLevelNumber(date), 10, { mode: "challenge" });
}

export function getDailyLevelNumber(date = new Date()) {
  const key = Number(`${date.getUTCFullYear()}${date.getUTCMonth() + 1}${date.getUTCDate()}`);
  return (key % 100) + 1;
}
