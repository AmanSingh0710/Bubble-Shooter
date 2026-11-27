export function scoreForShot(popped, fallen, combo) {
  if (!popped && !fallen) return 0;
  const matchScore = popped * 10 + Math.max(0, popped - 3) * 5;
  const fallScore = fallen * 20;
  const comboBonus = combo > 1 ? Math.min(combo, 8) * 25 : 0;
  return matchScore + fallScore + comboBonus;
}

export function levelBonus(shotsRemaining) {
  return 500 + Math.max(0, shotsRemaining) * 15;
}
