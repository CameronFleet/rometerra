// M1: the gear ladder (spec §8.2). Every kit item sits on a tier; each tier has a
// level, in Brawling (or Missile for missile weapons). Existing kit keeps working:
// a requirement above the player's level is shown as a warning, never a block.
// Pure: no DOM.
import { equipment } from './kit.js'
import { level } from './xp.js'
export const tierLevels = [1, 5, 10, 20, 30, 40, 50]
export const tierNames = [
  'Wool, linen, wood',
  'Leather and hide',
  'Bronze and wrought iron',
  'Iron',
  'Noric steel',
  'Hispanic steel',
  'Corinthian bronze',
]
// 'U' = boss unique (level 30). Spec: felt vest and cap → T0; hide jerkin, dock gloves
// → T1; bronze greaves, painted parma, crested galea → T2; lorica hamata, gladius,
// pilum, oval scutum, iron pugio → T3; Praetorian cuirass, arena trident, eagle signet
// → T4 ("officer's"); Cacus's mantle and Vulcan's fang → uniques. The rest by material.
export const tiers = {
  linen: 0,
  tunic: 0,
  rudis: 0, // M2: the wooden practice sword and the club (spec §8.2 tier 0)
  fustis: 0,
  subarmalis: 1, // M2: padded linen under-armour (Weaving 20)
  vest: 0,
  cap: 0,
  sagum: 0,
  gloves: 1,
  indigo: 1,
  hide: 1,
  prize: 1,
  boots: 1,
  guards: 1,
  cingulum: 1,
  sling: 1,
  leathercap: 1,
  greaves: 2,
  parma: 2,
  galea: 2,
  bronze: 2,
  hasta: 2,
  signet: 2,
  phalerae: 2,
  montefortino: 2,
  pectorale: 2,
  mail: 3,
  gladius: 3,
  pilum: 3,
  scutum: 3,
  pugio: 3,
  coolus: 3, // M2: the Coolus helmet completes the tier-3 iron set
  imperial: 4,
  trident: 4,
  eagle: 4,
  clinker: 'U',
  fulmen: 'U',
  // Shroud of the Lemures (boss uniques, W5).
  lemhood: 'U',
  lemshroud: 'U',
  lemring: 'U',
}
// Uniques default to level 30; the slice's Lemures set is tuned for the slice player (M0: combat ~8).
export const uniqueLevels = { lemhood: 8, lemshroud: 8, lemring: 8 } // M0 check: story-only players reach Brawling ~8 at the Lemures
export const tierOf = (id) => tiers[id] ?? 0
export function requirement(id) {
  const t = tierOf(id)
  const skill = equipment[id]?.missile ? 'Missile' : 'Brawling'
  return { tier: t, skill, level: t === 'U' ? (uniqueLevels[id] ?? 30) : tierLevels[t] }
}
export const meets = (s, id) => {
  const r = requirement(id)
  return level(s.xp[r.skill] || 0) >= r.level
}
// The level is a recommendation (spec §8.2: warnings, not blocks), and the note says so.
// With the save: whether Lucius is there yet; without: that anyone can wear it.
export function tierNote(id, s = null) {
  const r = requirement(id)
  const fit = !s ? 'wear it at any level' : meets(s, id) ? 'your level' : 'you can wear it now'
  return (r.tier === 'U' ? 'Unique' : 'Tier ' + r.tier) + ' · suits ' + r.skill + ' ' + r.level + ' · ' + fit
}
// Worn pieces above the player's level (shown in Equipment; never blocked).
export function warnings(s) {
  return Object.values(s.kit || {})
    .filter((id) => typeof id === 'string' && equipment[id] && !meets(s, id))
    .filter((id, i, a) => a.indexOf(id) === i)
    .map((id) => {
      const r = requirement(id)
      return equipment[id].name + ' suits ' + r.skill + ' ' + r.level + ' · you can still wear it'
    })
}

// M2: the player's tier in a skill (the highest tier whose level he has) and Titus's
// stock rule: he sells up to one tier above it. Uniques are never sold.
export function playerTier(s, skill = 'Brawling') {
  const lv = level(s.xp?.[skill] || 0)
  let t = 0
  tierLevels.forEach((need, i) => lv >= need && (t = i))
  return t
}
export function onSale(s, id) {
  const r = requirement(id)
  return !!equipment[id]?.cost && r.tier !== 'U' && r.tier <= playerTier(s, r.skill) + 1
}
// The outfitter's rows: every piece with a price, in tier order, sold or greyed.
export function outfitter(s) {
  return Object.entries(equipment)
    .filter(([, e]) => e.cost)
    .map(([id, e]) => {
      const r = requirement(id)
      return { id, item: e, tier: r.tier, sale: onSale(s, id), note: 'Suits ' + r.skill + ' ' + r.level }
    })
    .sort((a, b) => a.tier - b.tier || a.item.cost - b.item.cost)
}
