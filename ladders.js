// M2-W4: crafting ladders to 20 (spec §7.3), Metalwork at the Velabrum forge, imports
// (§8.5), the XP/time rates for gathering and crafting, Titus's selling cap, dents and
// mending. Every number is M2-W1's (docs/PROGRESSION.md "Numbers for M2", data in
// docs/progression/recipes.csv, training.csv, gear-m2.csv) and lives in the tables below.
// Pure: no DOM.
import { level } from './xp.js'
import { equipment } from './kit.js'
import { tierOf, tierLevels } from './gear.js'

// ---- Recipes. key: [level, inputs, XP, seconds, first-make XP]. Existing recipes keep
// their keys and their levels 1–3 (the "1" rung); new rungs at 5, 10, 15 and 20. Kit
// (greaves, montefortino, pectorale, pugio, gladius, pilum, scutum, coolus, mail, the two
// subarmales) goes to the kit, not the bag.
export const LADDERS = {
  Weaving: {
    band: [1, { flax: 2 }, 2, 3, 20],
    cloth: [2, { flax: 3, herbs: 1 }, 3, 4, 40],
    sail: [3, { cloth: 1, band: 1, flax: 2 }, 4, 4.8, 60],
    felt: [5, { flax: 1, wool: 2 }, 5, 5, 100],
    redcloth: [10, { cloth: 1, madder: 2 }, 11, 6, 200],
    subarmalis: [15, { band: 2, felt: 2 }, 16, 6.2, 300],
    padded: [20, { redcloth: 1, felt: 2, band: 2 }, 18, 6.7, 400],
  },
  Medicine: {
    tonic: [1, { herbs: 2, water: 1 }, 2, 3, 20],
    salve: [2, { herbs: 2, olives: 2 }, 3, 4, 40],
    kit: [3, { salve: 1, band: 1, tonic: 1 }, 4, 4.8, 60],
    poultice: [5, { herbs: 1, grain: 1, water: 1 }, 5, 5, 100],
    antidote: [10, { herbs: 2, posca: 1, oil: 1 }, 8, 6, 200],
    dressing: [15, { band: 2, salve: 1, wine: 1 }, 12, 6.2, 300],
    case: [20, { kit: 1, antidote: 1, dressing: 1 }, 20, 6.7, 400],
  },
  Cooking: {
    bread: [1, { grain: 2, water: 1 }, 2, 3, 20],
    libum: [1, { grain: 1, herbs: 1 }, 2, 3, 20],
    stew: [2, { water: 1, fish: 1, olives: 1 }, 3, 4, 40],
    feast: [3, { bread: 1, stew: 1, olives: 1 }, 4, 4.8, 60],
    puls: [5, { grain: 2, oil: 1 }, 5, 5, 100],
    patina: [10, { fish: 2, garum: 1, herbs: 1 }, 8, 6, 200],
    ration: [15, { grain: 3, oil: 1 }, 9, 6.2, 300],
    savillum: [20, { grain: 2, honey: 1, cheese: 1 }, 11, 6.7, 400],
  },
  Pottery: {
    tablet: [1, { clay: 2 }, 2, 3, 20],
    lamp: [2, { clay: 2, olives: 1 }, 3, 4, 40],
    vase: [3, { clay: 3, water: 1, olives: 2 }, 4, 4.8, 60],
    amphora: [5, { clay: 4, water: 1 }, 5, 5, 100],
    lantern: [10, { clay: 3, oil: 1, band: 1 }, 8, 6, 200],
    mould: [15, { clay: 2, tablet: 1, olives: 1 }, 11, 6.2, 300],
    antefix: [20, { clay: 4, water: 1, madder: 1 }, 11, 6.7, 400],
  },
  // The Velabrum forge (the rivets moved here from the Subura kiln).
  Metalwork: {
    rivets: [1, { scrap: 2, clay: 1 }, 2, 3, 20],
    bronzebar: [1, { copper: 1, tin: 1, charcoal: 1 }, 4, 6, 20],
    fittings: [5, { bronzebar: 1, rivets: 1 }, 5, 5, 100],
    greaves: [10, { bronzebar: 3, fittings: 1 }, 30, 10, 200],
    montefortino: [10, { bronzebar: 3, fittings: 1, felt: 1 }, 30, 10, 200],
    pectorale: [10, { bronzebar: 4, fittings: 1 }, 36, 12, 200],
    ironbar: [15, { bloom: 1, charcoal: 2 }, 9, 6.2, 300],
    pugio: [20, { ironbar: 2, fittings: 1 }, 24, 10, 400],
    gladius: [20, { ironbar: 3, fittings: 2 }, 32, 13, 400],
    pilum: [20, { ironbar: 2, ash: 1 }, 20, 10, 400],
    scutum: [20, { ironbar: 1, ash: 3, felt: 2 }, 18, 10, 400],
    coolus: [20, { bronzebar: 3, fittings: 1, felt: 1 }, 30, 10, 400],
    mail: [20, { ironbar: 6, rivets: 6 }, 44, 18, 400],
  },
}
// Mending a dented piece at the forge (shown on the Metalwork 15 rung): Metalwork at the
// piece's tier level (at least 15) and one bar of its own metal; or Titus's smith for 5%
// of its price.
export const MEND = { level: 15, xp: 9, time: 6.2, titusShare: 0.05, titusMin: 16 }
export const bronzePieces = ['greaves', 'montefortino', 'pectorale', 'coolus', 'galea', 'bronze', 'imperial', 'parma']

// ---- Gathering nodes: [Harvest level, base seconds, XP]. Time = base × (1 − 0.02 ×
// min(Harvest − 1, 10)). Yield is unchanged (2; 4 with the panniers; +1 with a Laurel).
export const NODES = {
  water: [1, 2.8, 2],
  grain: [1, 2.8, 2],
  olives: [1, 2.8, 2],
  herbs: [1, 2.8, 2],
  flax: [1, 2.8, 2],
  clay: [1, 2.8, 2],
  fish: [1, 3.6, 3],
  madder: [10, 3.6, 4],
  myrtle: [15, 4, 5],
  ash: [20, 4.4, 6],
}
export function gatherTime(key, harvestLevel) {
  const base = NODES[key]?.[1] ?? 2.8
  return Math.round(base * (1 - 0.02 * Math.min(Math.max(harvestLevel, 1) - 1, 10)) * 100) / 100
}

// ---- New goods: [name, value in denarii (contracts), description]. Merged into game.js
// `items`; their price at Titus is SALE (asses).
export const GOODS = {
  // Gathered.
  madder: ['Madder root', 1, 'Dug from the dye beds in the market gardens (Harvest 10). The common Roman red.'],
  myrtle: ['Myrtle', 1, 'Cut on the Aventine slope above the Circus (Harvest 15). Sacred to Venus: wreaths for a temple rite.'],
  ash: ['Ash wood', 1, 'Cut on the Janiculum slopes (Harvest 20). Pilum shafts and scutum boards.'],
  // Imports, sold by Titus.
  wool: ['Raw wool', 1, 'Greasy raw wool. Titus sells it a handful at a time.'],
  garum: ['Garum', 1, 'Fish sauce in a little jar, from Spain or Pompeii. Titus keeps a shelf of it.'],
  honey: ['Honey', 1, 'A small pot of honey. Titus sells it.'],
  cheese: ['Sheep’s cheese', 1, 'A round of hard sheep’s cheese. Titus sells it.'],
  copper: ['Copper cake', 1, 'A small cake of Cyprian copper, shipped in through Ostia. Rome has no mines.'],
  tin: ['Tin', 1, 'A little tin, brought by sea: one part in ten of the bronze.'],
  charcoal: ['Charcoal', 1, 'Charcoal for the forge. Titus sells it by the basket.'],
  bloom: ['Iron bloom', 1, 'A spongy lump of Elban iron, smelted at Populonia. Hammer it into a bar at the forge.'],
  // Made.
  felt: ['Wool felt', 1, 'Pressed wool felt: linings for helmets and shields, and under-armour. Made at the loom.'],
  redcloth: ['Madder-red cloth', 3, 'Cloth dyed red with madder root, the colour of a soldier’s cloak. A strong trade good.'],
  poultice: ['Barley poultice', 1, 'Spelt, mint and water, bound warm on a bruise. Restores 10 HP in a brawl.'],
  antidote: ['Antidote', 2, 'Mint steeped in posca with oil. Cures poison and restores 6 HP.'],
  dressing: ['Wound dressing', 3, 'Linen washed in wine, with salve. Restores 22 HP in a brawl.'],
  case: ['Physician’s case', 9, 'A care kit, an antidote and a dressing in one case. Restores 30 HP and cures poison.'],
  puls: ['Puls', 1, 'Spelt porridge with oil, the food Rome grew up on. Restores 9 HP in a brawl.'],
  patina: ['Fish in garum', 2, 'River fish baked with garum and mint. Restores 14 HP in a brawl.'],
  ration: ['Hard-baked bread', 2, 'Soldiers’ bread baked hard for the road: +40 stamina on an expedition. Restores 6 HP.'],
  savillum: ['Savillum', 3, 'Cato’s cheese-and-honey cake. Restores 18 HP; counts as two offerings at a temple rite.'],
  amphora: ['Amphora', 1, 'A tall storage jar for wine, oil or garum. Contracts and the Ostia merchants want them.'],
  lantern: ['Closed lantern', 2, 'A lamp with a closed clay body. It does not go out underground.'],
  mould: ['Seal mould', 3, 'A fired mould for seals: one free hint on a seal or cipher puzzle (used up).'],
  antefix: ['Painted antefix', 6, 'A painted terracotta roof ornament. The Domus patron pays well for one.'],
  bronzebar: ['Bronze bar', 1, 'Copper and tin smelted with charcoal at the Velabrum forge.'],
  fittings: ['Bronze fittings', 1, 'Buckles and hinges for every forged piece. Made at the Velabrum forge.'],
  ironbar: ['Iron bar', 1, 'A bloom hammered into wrought iron at the Velabrum forge: tier-3 kit and mending.'],
}
// Titus's price for made and gathered goods, in asses (before the Oratory bonus).
export const SALE = {
  band: 6, cloth: 14, sail: 30, felt: 14, redcloth: 40, tonic: 6, salve: 14, kit: 40, poultice: 10, antidote: 30,
  dressing: 50, case: 140, bread: 4, libum: 5, stew: 10, feast: 30, puls: 10, patina: 36, ration: 24, savillum: 48,
  tablet: 5, lamp: 12, vase: 30, amphora: 16, lantern: 36, mould: 40, antefix: 90, rivets: 6, bronzebar: 10,
  fittings: 16, ironbar: 8, madder: 3, myrtle: 4, ash: 4,
}
export const HEALING = { poultice: 10, antidote: 6, dressing: 22, case: 30, puls: 9, patina: 14, ration: 6, savillum: 18 }
// Hooks later work reads: lanterns stay lit underground (1.7, the Cloaca), antidotes cure
// poison (bosses), rations give stamina on an expedition card, moulds a puzzle hint,
// savillum counts double at a temple rite, amphorae and antefixes for contracts and the Domus.
export const USES = {
  lantern: { light: 'underground' },
  lamp: { light: 'lamp', offering: true },
  libum: { offering: true },
  antidote: { cures: 'poison' },
  case: { cures: 'poison' },
  ration: { stamina: 40 },
  mould: { hint: 1 },
  savillum: { offering: 2 },
  myrtle: { offering: true },
  amphora: { contract: 'ostia' },
  antefix: { domus: true },
}
// Imports at Titus: [retail asses each, units a purchase].
export const IMPORTS = {
  wool: [2, 4],
  garum: [6, 1],
  honey: [3, 1],
  cheese: [4, 1],
  copper: [4, 1],
  tin: [3, 1],
  charcoal: [1, 4],
  bloom: [5, 1],
}

// ---- Selling (PM decisions a, b): Titus pays the listed price for the first 20 of each
// good in any real hour, then 1 as. The Domus takes one piece per 30 minutes; each Insula
// one linen band per 2 minutes.
export const SELL = { perHour: 20, window: 3600e3, after: 1, domus: 30 * 60e3, insula: 2 * 60e3 }

// ---- Helpers.
// XP for one make: the first make of a recipe pays its lesson (first-make XP) instead.
export const craftXp = (recipe, first = false) => (first ? Math.max(recipe[4] || 0, recipe[2]) : recipe[2])
export const craftTime = (recipe) => recipe[3] || 3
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

// ---- Dents (the repairs). Losing a fight dents the body armour worn, if it is tier 2 or
// 3: −50% of its defence until mended.
export function dent(kit) {
  const id = kit.armour
  const t = tierOf(id)
  if (!id || !equipment[id] || !(t === 2 || t === 3) || kit.dents?.includes(id)) return ''
  ;(kit.dents ??= []).push(id)
  return id
}
export const dented = (kit, id) => !!kit.dents?.includes(id)
export const mendBar = (id) => (bronzePieces.includes(id) ? 'bronzebar' : 'ironbar')
export const mendLevel = (id) => Math.max(MEND.level, tierLevels[tierOf(id)] || 0)
export const smithFee = (id) => Math.max(MEND.titusMin, Math.round((equipment[id]?.cost || 200) * 16 * MEND.titusShare))
export function undent(kit, id) {
  kit.dents = (kit.dents || []).filter((k) => k !== id)
  if (!kit.dents.length) delete kit.dents
}
// Mend at the forge: a message, or false.
export function mend(s, id) {
  if (!dented(s.kit, id)) return false
  const bar = mendBar(id)
  if (level(s.xp.Metalwork) < mendLevel(id) || !(s.bag[bar] > 0)) return false
  if (!--s.bag[bar]) delete s.bag[bar]
  undent(s.kit, id)
  s.xp.Metalwork += MEND.xp
  return equipment[id].name + ' mended · +' + MEND.xp + ' Metalwork XP'
}
