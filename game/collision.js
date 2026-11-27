import { distance, gridPosition } from "./physics.js";

export function findCollision(projectile, bubbles, diameter) {
  for (const bubble of bubbles) {
    if (distance(projectile, bubble) <= diameter - 1) return bubble;
  }
  return null;
}

export function findNearestOpenCell(point, occupied, radius, width, columns, maxRows) {
  let best = null;
  let bestDistance = Infinity;
  for (let row = 0; row < maxRows; row += 1) {
    const rowColumns = row % 2 ? columns - 1 : columns;
    for (let col = 0; col < rowColumns; col += 1) {
      const key = `${row},${col}`;
      if (occupied.has(key)) continue;
      const position = gridPosition(row, col, radius, width, columns);
      const score = (position.x - point.x) ** 2 + (position.y - point.y) ** 2;
      if (score < bestDistance) {
        bestDistance = score;
        best = { row, col, key, ...position };
      }
    }
  }
  return best;
}

export function trajectorySegments(origin, direction, radius, width, height, maxBounces = 2) {
  const segments = [];
  let x = origin.x;
  let y = origin.y;
  let dx = direction.x;
  let dy = direction.y;
  for (let bounce = 0; bounce <= maxBounces; bounce += 1) {
    const tBottom = dy < 0 ? (radius - y) / dy : Infinity;
    const tLeft = dx < 0 ? (radius - x) / dx : Infinity;
    const tRight = dx > 0 ? (width - radius - x) / dx : Infinity;
    const t = Math.min(tBottom, tLeft, tRight);
    if (!Number.isFinite(t) || t <= 0) break;
    const end = { x: x + dx * t, y: y + dy * t };
    segments.push([ { x, y }, end ]);
    if (t === tBottom) break;
    x = end.x;
    y = end.y;
    dx *= -1;
  }
  return segments;
}
