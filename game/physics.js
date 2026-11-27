export const COLORS = ["coral", "amber", "mint", "blue", "violet", "pink"];

export const COLOR_HEX = {
  coral: "#ff647c",
  amber: "#ffbf55",
  mint: "#55dfba",
  blue: "#61a8ff",
  violet: "#ac7bff",
  pink: "#fa79c9",
  rainbow: "#ffffff",
  fire: "#ff8c42",
  bomb: "#45415f",
};

export const ROW_HEIGHT_FACTOR = Math.sqrt(3);

export function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function circlesOverlap(a, b, diameter) {
  return distance(a, b) < diameter;
}

export function reflectAtWalls(x, vx, radius, width) {
  if (x < radius) return { x: radius + (radius - x), vx: Math.abs(vx) };
  if (x > width - radius) {
    return { x: width - radius - (x - (width - radius)), vx: -Math.abs(vx) };
  }
  return { x, vx };
}

export function gridPosition(row, col, radius, width, columns) {
  const diameter = radius * 2;
  const offset = row % 2 ? radius : 0;
  const gridWidth = (columns - 1) * diameter + diameter;
  const left = Math.max(radius, (width - gridWidth) / 2 + radius);
  return { x: left + col * diameter + offset, y: radius + row * radius * ROW_HEIGHT_FACTOR };
}

export function neighbors(row, col) {
  const diagonal = row % 2 === 0 ? [-1, 0] : [0, 1];
  return [
    [row, col - 1], [row, col + 1],
    [row - 1, col + diagonal[0]], [row - 1, col + diagonal[1]],
    [row + 1, col + diagonal[0]], [row + 1, col + diagonal[1]],
  ];
}
