import { gridPosition, neighbors } from "./physics.js";

export function getConnectedGroup(grid, startKey, predicate = () => true) {
  const first = grid.get(startKey);
  if (!first || !predicate(first)) return [];
  const visited = new Set([startKey]);
  const queue = [first];
  for (let index = 0; index < queue.length; index += 1) {
    const bubble = queue[index];
    for (const [row, col] of neighbors(bubble.row, bubble.col)) {
      const key = `${row},${col}`;
      const next = grid.get(key);
      if (!visited.has(key) && next && predicate(next)) {
        visited.add(key);
        queue.push(next);
      }
    }
  }
  return queue;
}

export function findFloatingBubbles(grid) {
  const attached = new Set();
  for (const bubble of grid.values()) {
    if (bubble.row === 0) {
      for (const connected of getConnectedGroup(grid, bubble.key)) attached.add(connected.key);
    }
  }
  return [...grid.values()].filter((bubble) => !attached.has(bubble.key));
}

export function createBubble(row, col, color, radius, width, columns) {
  return {
    key: `${row},${col}`,
    row,
    col,
    color,
    ...gridPosition(row, col, radius, width, columns),
  };
}
