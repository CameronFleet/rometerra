// M2-W4: crafting ladders to 20 (spec §7.3), Metalwork at the Velabrum forge, imported
// metals (§8.5) and the XP/time rates for gathering and crafting. Every number lives in
// the tables below so the model (docs/PROGRESSION.md "Numbers for M2") can swap them.
// Pure: no DOM.
import { level, xpFor } from './xp.js'

// ---- Rates. Gathering pays `gather.xp` per action; an action takes
// max(min, base − perLevel × Harvest level) seconds. A craft takes `craft.time`
// seconds and pays `craftXp[row]` for the ladder row of its recipe (a recipe may
// override it with a third element).
export const RATES = {
  gather: { xp: 10, base: 1.7, perLevel: 0.14, min: 0.55 },
  craft: { time: 1.15 },
  craftXp: { 1: 20, 5: 45, 10: 80, 15: 120, 20: 170 },
}
export const ROWS = [1, 5, 10, 15, 20]

// ---- The ladders. key: [level, cost, xp?]. Existing recipes keep their keys; the old
// levels 1/2/3 became 1/5/10, except the oil lamp and the honey cake, which stay at 1
// (the grain story and the shrines need them on the first day).
export const LADDERS = {
  Weaving: {
    band: [1, { flax: 2 }],
    cloth: [5, { flax: 3, herbs: 1 }],
    sail: [10, { cloth: 1, band: 1, flax: 2 }],
    madder: [10, { cloth: 1, rubia: 1, water: 1 }],
    woad: [15, { cloth: 1, isatis: 1, water: 1 }],
    subarmalis: [20, { cloth: 2, band: 2, flax: 3 }],
  },
  Medicine: {
    tonic: [1, { herbs: 2, water: 1 }],
    salve: [5, { herbs: 2, olives: 2 }],
    kit: [10, { salve: 1, band: 1, tonic: 1 }],
    antidote: [10, { herbs: 3, wine: 1 }],
    poultice: [15, { flax: 2, oil: 1, band: 1 }],
    dressing: [20, { band: 2, wine: 1, salve: 1 }],
  },
  Cooking: {
    bread: [1, { grain: 2, water: 1 }],
    libum: [1, { grain: 1, herbs: 1 }],
    stew: [5, { water: 1, fish: 1, olives: 1 }],
    feast: [10, { bread: 1, stew: 1, olives: 1 }],
    puls: [10, { grain: 2, water: 1, oil: 1 }],
    patina: [15, { fish: 2, garum: 1, herbs: 1 }],
    rations: [20, { bread: 2, olives: 2, posca: 1 }],
  },
  Pottery: {
    tablet: [1, { clay: 2 }],
    lamp: [1, { clay: 2, olives: 1 }],
    vase: [5, { clay: 3, water: 1, olives: 2 }],
    amphora: [10, { clay: 4, water: 1 }],
    lantern: [15, { lamp: 1, fittings: 1, band: 1 }],
    mould: [20, { clay: 2, tablet: 1, rivets: 1 }],
  },
  // The Velabrum forge. Equipment keys (greaves, parma, pugio, gladius, mail, pilum,
  // coolus) go to the kit, not the bag.
  Metalwork: {
    bronzebar: [1, { copper: 1, tin: 1 }],
    rivets: [1, { scrap: 2, clay: 1 }],
    fittings: [5, { bronzebar: 1, rivets: 1 }],
    greaves: [10, { bronzebar: 3, fittings: 1 }],
    parma: [10, { bronzebar: 1, fittings: 1, cloth: 1 }],
    rings: [15, { iron: 1 }],
    pilumhead: [15, { iron: 1 }],
    pugio: [15, { iron: 1, fittings: 1 }],
    gladius: [20, { iron: 2, fittings: 1 }],
    mail: [20, { rings: 6, band: 2, fittings: 1 }],
    pilum: [20, { pilumhead: 1, fittings: 1, rivets: 1 }],
    coolus: [20, { bronzebar: 3, fittings: 1 }],
  },
}
// Where each recipe stood before M2 (for old saves: whoever could make it still can).
export const OLD_LEVELS = {
  Weaving: { band: 1, cloth: 2, sail: 3 },
  Medicine: { tonic: 1, salve: 2, kit: 3 },
  Cooking: { bread: 1, stew: 2, feast: 3, libum: 1 },
  Pottery: { tablet: 1, lamp: 2, vase: 3 },
  Metalwork: { rivets: 1 },
}

// ---- New goods: [name, value in denarii, description]. Merged into game.js `items`.
export const GOODS = {
  // Imports, bought from Titus (Rome had no mines: §8.5).
  copper: ['Copper ingot', 4, 'Cyprian copper, shipped up the Tiber from Ostia. Titus sells it by the bar.'],
  tin: ['Tin ingot', 6, 'Tin from the far west, by way of Massilia and Ostia. Titus sells it by the bar.'],
  iron: ['Iron bar', 10, 'Elban iron, smelted at Populonia and shipped in through Ostia. Titus sells it by the bar.'],
  rubia: ['Madder root', 2, 'Dried madder root for a red dye. Titus sells it by the bundle.'],
  isatis: ['Woad leaves', 2, 'Crushed woad leaves for a blue dye. Titus sells it by the bundle.'],
  garum: ['Garum', 2, 'Fish sauce in a little jar, from Pompeii or Spain. Titus keeps a shelf of it.'],
  // Metalwork.
  bronzebar: ['Bronze ingot', 9, 'Copper and tin melted together in the crucible at the Velabrum forge.'],
  fittings: ['Bronze fittings', 14, 'Buckles, hinges and strap ends. Every piece of kit needs them. Forged at the Velabrum.'],
  rings: ['Mail rings', 16, 'Iron wire cut and closed into rings. A mail shirt takes thousands. Forged at the Velabrum.'],
  pilumhead: ['Pilum head', 18, 'A long, thin iron shank with a small hard point. It punches through a shield and sticks there.'],
  // Weaving.
  madder: ['Madder-red cloth', 30, 'Cloth dyed red with madder root, the colour of a soldier’s tunic. Woven in Subura.'],
  woad: ['Woad-blue cloth', 34, 'Cloth dyed blue with woad. Fullers and dyers pay well for it. Woven in Subura.'],
  // Medicine.
  antidote: ['Antidote', 30, 'Rue steeped in wine. Restores 10 HP in a brawl, and draws out poison where a bite or a cup has done harm.'],
  poultice: ['Linseed poultice', 40, 'Ground linseed and oil in a linen band. Restores 20 HP in a brawl.'],
  dressing: ['Wound dressing', 52, 'Linen, wine to wash the wound and salve to seal it. Restores 24 HP in a brawl.'],
  // Cooking.
  puls: ['Puls', 12, 'Spelt porridge with a little oil, the food Rome grew up on. Restores 10 HP in a brawl.'],
  patina: ['Fish patina', 30, 'Fish baked with garum and herbs. Restores 15 HP in a brawl.'],
  rations: ['Road rations', 40, 'Hard bread, olives and a flask of posca, packed for the road. Restores 18 HP in a brawl.'],
  // Pottery.
  amphora: ['Amphora', 30, 'A tall storage jar for wine, oil or grain. Merchants at Ostia will want them.'],
  lantern: ['Closed lantern', 46, 'A lamp in a bronze frame behind thin horn panes. It does not blow out in a draught or underground.'],
  mould: ['Seal mould', 52, 'A fired clay mould for casting seals. A careful hand could copy any signet with it.'],
}
// Heals in a brawl (merged into game.js `healing`).
export const HEALING = { antidote: 10, poultice: 20, dressing: 24, puls: 10, patina: 15, rations: 18 }
// Extra uses later work can read: lanterns burn longer in dark places (hook for the
// Aerarium vaults and underground quests), antidotes cure poison (boss hook),
// amphorae are wanted for Ostia contracts (hook), seal moulds for forgeries (hook).
export const USES = {
  lantern: { light: 3 },
  lamp: { light: 1, offering: true },
  libum: { offering: true },
  antidote: { cures: 'poison' },
  amphora: { contract: 'ostia' },
  mould: { forgery: true },
}
// Imports at Titus: [price in asses, units per purchase]. Iron is the bottom of the
// spec's 10–120 d a bar (§8.5): the gear ladder runs on bought metal.
export const IMPORTS = {
  copper: [64, 1],
  tin: [96, 1],
  iron: [160, 1],
  rubia: [24, 1],
  isatis: [24, 1],
  garum: [32, 1],
}

// ---- Helpers.
export const craftXp = (recipe) => recipe[2] ?? RATES.craftXp[recipe[0]] ?? 20 * recipe[0]
export const gatherTime = (harvestLevel) =>
  Math.max(RATES.gather.min, RATES.gather.base - RATES.gather.perLevel * harvestLevel)
// The ladder of one skill, row by row: [{ level, open, recipes: [key, …] }].
export function ladder(s, job) {
  const lv = level(s.xp[job] || 0)
  const rows = {}
  for (const [k, [need]] of Object.entries(LADDERS[job] || {})) (rows[need] ??= []).push(k)
  return Object.keys(rows)
    .map(Number)
    .sort((a, b) => a - b)
    .map((need) => ({ level: need, open: lv >= need, recipes: rows[need] }))
}

// ---- Old saves. A save made before the ladders (no `ladder` key) keeps every recipe it
// could make: a crafting skill whose old level reached a recipe is topped up to that
// recipe's new level. Levels only ever go up. Returns the skills raised.
export const LADDER_VERSION = 1
export function upgradeLadders(s) {
  const raised = []
  if (s.ladder === LADDER_VERSION) return raised
  for (const [job, old] of Object.entries(OLD_LEVELS)) {
    const xp = s.xp?.[job]
    if (!Number.isSafeInteger(xp) || xp < 0) continue
    const lv = level(xp)
    let need = 1
    for (const [k, was] of Object.entries(old)) if (lv >= was) need = Math.max(need, LADDERS[job][k]?.[0] ?? 1)
    if (lv < need) {
      s.xp[job] = xpFor(need)
      raised.push(job)
    }
  }
  s.ladder = LADDER_VERSION
  return raised
}
