import { getConnectedGroup, findFloatingBubbles } from "./bubbleGrid.js";

export function resolveMatch(grid, key, color, matchColor = color) {
  const group = getConnectedGroup(
    grid,
    key,
    (bubble) => bubble.color === matchColor || bubble.color === "rainbow",
  );
  const matched = group.length >= 3 ? group : [];
  for (const bubble of matched) grid.delete(bubble.key);
  const floating = matched.length ? findFloatingBubbles(grid) : [];
  for (const bubble of floating) grid.delete(bubble.key);
  return { matched, floating };
}
