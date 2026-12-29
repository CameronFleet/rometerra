// M1: the XP curve for every skill (spec §7.2, M0 model docs/PROGRESSION.md).
// Levels 1-10 are exactly the old 20 × (L − 1)² curve; from level 11 each level
// costs 8.5% more than the one before: TOTAL[L] = round(1620 + Σ_{k=11..L}
// 340 × 1.085^(k−10)), which gives 253,715 at the cap, level 60. Pure: no DOM.
export const MAX_LEVEL = 60
const table = [0, 0] // table[L] = total XP needed for level L
{
  let sum = 1620
  for (let L = 2; L <= MAX_LEVEL; L++) {
    if (L <= 10) table[L] = 20 * (L - 1) ** 2
    else table[L] = Math.round((sum += 340 * 1.085 ** (L - 10)))
  }
}
export const xpFor = (L) => table[Math.max(1, Math.min(MAX_LEVEL, Math.floor(L)))]
export function level(xp) {
  if (!(xp > 0)) return 1
  let lo = 1,
    hi = MAX_LEVEL
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1
    if (table[mid] <= xp) lo = mid
    else hi = mid - 1
  }
  return lo
}
// Same shape as the old game.js progress(): the bar within the current level.
export function progress(xp) {
  const lv = level(xp),
    base = table[lv]
  const earned = xp - base
  if (lv === MAX_LEVEL) return { lv, earned, required: earned, left: 0, ratio: 1 }
  const next = table[lv + 1],
    required = next - base
  return { lv, earned, required, left: next - xp, ratio: earned / required }
}
// The old curve, kept only for migrating v2 saves (nobody loses a level).
export const legacyLevel = (xp) => 1 + Math.floor(Math.sqrt(Math.max(0, xp) / 20))
// Combat level shown over names: Brawling + ⌊Missile ÷ 4⌋ + ⌊Pietas ÷ 4⌋ (spec §7.1).
export const combatLevel = (s) =>
  level(s.xp.Brawling) + Math.floor(level(s.xp.Missile || 0) / 4) + Math.floor(level(s.xp.Pietas || 0) / 4)
// Oratory sale-price bonus: +10% per level to level 5, then +1% per level (max +95% at 60).
export const oratoryBonus = (lv) => (lv <= 5 ? (lv - 1) * 0.1 : 0.4 + (Math.min(lv, MAX_LEVEL) - 5) * 0.01)
