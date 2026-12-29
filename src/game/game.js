import { resting, trailPaid, readReplay } from '../../stories/old.js'
import { LIVE, MAP } from '../map/extent.js'
import { openFile } from '../map/mapsave.js'
import { jobs } from '../quests/jobs.js'
import { equipment, newKit, validKit } from '../player/kit.js'
import { mission, dispatch } from './chronicle.js'
import { cleanLegion } from '../arena/legion.js'
import { cleanViae } from '../map/viacard.js'
import { unwall } from '../player/savespot.js' // 22 Dec: new walls never cost a save
import { unpackSave, layDown, regionOf } from '../map/regions.js'
import { unstow } from '../streaming/stow.js' // M3: things an older build does not know
import { sites, walkable, residents, nearest } from '../city/world.js'
import { level, progress, oratoryBonus } from '../player/xp.js' // M1: the new XP curve
import { isOpen, skillOpen } from '../buildings/gates.js' // M1: story gates and quest unlocks
import { SAVE_VERSION, v3Defaults, v3Keys, migrate, cleanV3 } from '../player/save-v3.js' // M1: save v3
import { LADDERS, GOODS, HEALING, IMPORTS, NODES, SALE, SELL, craftXp } from '../player/ladders.js' // M2: ladders to 20, Metalwork (M2-W1 numbers)
export { level, progress }
export { isOpen }
export const items = {
  glandes: ['Lead glandes', 1, 'Cast sling bullets. Buy by the dozen from Titus.'],
  // M1: from the Lemures of the Puticuli (lemures-data.js lootTable).
  beans: ['Black beans', 1, 'Beans of plenty for the Lemuria. An offering for a vow. Sold by Titus by the handful.'],
  rattle: ['Bronze rattle', 4, 'Clashed to send the dead away. Titus keeps a few; the pits give up others.'],
  oil: ['Olive oil', 1, 'A flask of pressed oil from Titus.'],
  wine: ['Diluted wine', 1, 'A ration from Titus.'],
  posca: ['Posca', 1, 'Vinegar and water from Titus.'],
  herbs: ['Mint', 3, 'Cut at the herb terrace on the Aventine.'],
  flax: ['Flax', 3, 'Pull in the Campus Martius.'],
  band: ['Linen band', 9, 'Weave in Subura.'],
  cloth: ['Dyed cloth', 18, 'Weave in Subura.'],
  sail: ['Sailcloth', 38, 'Weave in Subura.'],
  tonic: ['Mint tonic', 9, 'Brew at the herbalist. Restores 8 HP in a brawl.'],
  salve: ['Olive salve', 19, 'Blend at the herbalist. Restores 12 HP in a brawl.'],
  kit: ['Care kit', 36, 'Assemble at the herbalist. Restores 16 HP in a brawl.'],
  water: ['Spring water', 1, 'Draw at the Forum fountain.'],
  grain: ['Wheat', 2, 'Reap in the gardens. Keep some spelt wheat for the Vestals.'],
  olives: ['Olives', 3, 'Pick in the gardens.'],
  fish: ['River fish', 4, 'Cast a line on the Tiber pier.'],
  clay: ['Red clay', 2, 'Dig on the Tiber bank.'],
  bread: ['Flatbread', 9, 'Bake at the garden oven.'],
  stew: ['Fish stew', 18, 'Cook at the garden oven.'],
  tablet: ['Clay tablet', 7, 'Fire at the Subura kiln.'],
  lamp: ['Oil lamp', 16, 'Make at the Subura kiln.'],
  feast: ['Feast basket', 36, 'Prepare at the garden oven.'],
  vase: ['Painted vase', 34, 'Throw at the Subura kiln.'],
  // M1: an offering for a street shrine (Pietas), and the Metalwork placeholder.
  libum: ['Honey cake', 4, 'A little cake of spelt and honey for the household gods. Bake at the garden oven.'],
  scrap: ['Scrap bronze', 2, 'Broken hinges and old buckles. Titus sells it by the handful.'],
  rivets: ['Bronze rivets', 7, 'Cast at the Velabrum forge. Every armourer in Rome needs them.'],
  ...GOODS, // M2: imports, Metalwork and the new ladder goods (ladders.js)
}
// M2: the crafting ladders to level 20 live in ladders.js: [level, inputs, XP, seconds, first-make XP].
export const recipes = LADDERS
export const upgrades = {
  wraps: ['Boxer’s wraps', 165, 'Gain one extra point of brawl damage.'],
  pads: ['Quilted tunic', 245, 'Start each street with seven extra HP.'],
  basket: ['Reed panniers', 35, 'Gather four at a time instead of two.'],
  sandals: ['Winged sandals', 50, 'Travel 35% faster.'],
  cloak: ['Tyrian mantle', 90, 'Earn one extra denarius per fine craft sold to Titus.'],
}
export const skills = {
  Brawling: 'Fight or counter in the streets. Gain health every level and strength every third level.',
  Streetwise: 'Recover objectives and win street missions. Earn an extra denarius per level on each mission.',
  Scribing: 'Restore wax messages. Each level makes another hint free.',
  Weaving: 'Work the loom in Subura. Dyed cloth at 5, sailcloth and madder red at 10, woad blue at 15, the padded subarmalis at 20.',
  Medicine: 'Visit the herbalist. Salve at 5, care kits and antidotes at 10, poultices at 15, wound dressings at 20.',
  Harvest: 'Collect water, crops, clay and fish. Each level speeds gathering.',
  Cooking: 'Use the oven in the gardens. Stew at 5, feasts and puls at 10, fish patina at 15, road rations at 20.',
  Pottery: 'Use the kiln in Subura. Painted vases at 5, amphorae at 10, closed lanterns at 15, seal moulds at 20.',
  Oratory: 'Finish errands and contracts. Each level to 5 adds 10% to sale prices, then 1% a level.',
  // M1: four new skills (spec §7.1).
  Missile: 'Hit with a sling or a pilum from range. Slingers and throwers earn this instead of Brawling.',
  Pietas: 'Offer a lamp or a honey cake at a street shrine. Rites, omens and vows made before a fight.',
  Athletics: 'Run the streets on foot. A little for every stretch you run, more on longer runs.',
  Metalwork: 'Work the Velabrum forge. Smelt bronze from imported copper and tin, then fittings at 5, greaves and a parma at 10, iron at 15, the gladius, mail and Coolus helmet at 20.',
}
export function fresh() {
  return {
    version: SAVE_VERSION,
    ground: [],
    serial: 0,
    errand: '',
    rests: {},
    posts: [],
    bank: {},
    survey: [],
    atlas: 8,
    masonry: 2,
    helped: 0,
    asses: 0,
    played: 0,
    tips: 0,
    size: 'M',
    motion: 'auto',
    volume: 65,
    cityScale: 5,
    bath: { step: 0, inside: false, x: 0, z: 1 },
    heard: [],
    watch: { index: 0, turns: 0, trust: 0, decisions: [], board: null },
    x: 0,
    z: 3,
    gold: 12,
    bag: {},
    xp: Object.fromEntries(Object.keys(skills).map((k) => [k, 0])),
    gear: [],
    kit: newKit(),
    running: true,
    pin: '',
    meal: 0,
    laurel: 0,
    step: 0,
    choice: '',
    side: { nia: 0, rufus: 0 },
    orders: 0,
    track: 'watch',
    sound: true,
    ...v3Defaults(), // M1: quests, papers, dignitas, rep, calendar, vows, unlocks, flags
  }
}
// Keep the live state object used by the renderer and menus, but clear stale optional fields.
export function replaceSave(s, incoming) {
  for (const key of Object.keys(s)) delete s[key]
  for (const key of [
    ...Object.keys(fresh()),
    'test',
    'testSince',
    'tales',
    'focus',
    'parked',
    'radar',
    'mapZoom',
    'uiScale',
    'dock',
    'dockTab',
    'stick',
    'music', // the score: false when off, and its own loudness (music.js; optional)
    'musicVolume',
    'viae', // Round 14: named streets walked (optional)
    'intro',
    'untracked', // no quest followed in the street (quest-pill.js; optional)
    'contract', // whether he chose the public contract himself (contract.js; optional)
    'issued',
    'graduate',
    'unclePending',
    'legion', // Round 13: The Muster Line progress (optional)
    'later', // M3 (stow.js)
    'games', // bouts and races: records only (bout-record.js; optional)
    'maps', // places on a later map (mapsave.js)
    ...v3Keys, // M1: save v3 keys, the opening gate and reserved keys
  ])
    if (Object.hasOwn(incoming, key)) s[key] = incoming[key]
}
// What may lie on the ground: money, goods, or a single piece of kit.
const isDropped = ({ k, n }) =>
  typeof k === 'string' &&
  (k === 'coin' || Object.hasOwn(items, k) || ((Object.hasOwn(upgrades, k) || Object.hasOwn(equipment, k)) && n === 1))
// A trial of another map (extent.js) has a slot of its own: it never reads or writes the ordinary save.
export const saveKey = 'via-sacra-1' + (MAP.version === LIVE ? '' : ':trial-map' + MAP.version)
const count = (n) => Number.isSafeInteger(n) && n >= 0
export function restore(raw, fallback = fresh()) {
  try {
    const s = openFile(JSON.parse(raw)) // the size of the city it was made in (mapsave.js)
    for (const key of Object.keys(s)) if (/^(skip|shortcut|pending.?jump|teleport)/i.test(key)) delete s[key]
    if (s.test !== true || !count(s.testSince)) {
      delete s.test
      delete s.testSince
    }
    if (s.radar != null && !count(s.radar)) delete s.radar
    if (s.mapZoom != null && !(Number.isFinite(s.mapZoom) && s.mapZoom >= 0.32 && s.mapZoom <= 2.6)) delete s.mapZoom
    // Round 12 desktop preferences: UI scale (90-150, 100 = Auto), docked panel and its tab.
    if (s.uiScale != null && !(Number.isFinite(s.uiScale) && s.uiScale >= 90 && s.uiScale <= 150)) delete s.uiScale
    if (s.dock != null && typeof s.dock !== 'boolean') delete s.dock
    if (s.dockTab != null && !['Inventory', 'Equipment', 'Skills', 'Journal'].includes(s.dockTab)) delete s.dockTab
    // Round 13: touch joystick on/off (absent = on for touch screens).
    if (s.stick != null && typeof s.stick !== 'boolean') delete s.stick
    if (s.music != null && typeof s.music !== 'boolean') delete s.music
    if (s.musicVolume != null && !(count(s.musicVolume) && s.musicVolume <= 100)) delete s.musicVolume
    if (s.untracked !== undefined && s.untracked !== true) delete s.untracked // (quest-pill.js)
    if (s.contract !== undefined && typeof s.contract !== 'boolean') delete s.contract // (contract.js)
    if (s.games !== undefined && (!s.games || typeof s.games !== 'object' || Array.isArray(s.games))) delete s.games // (each game sees to its own part)
    // Round 14: streets walked, by key (absent in older saves).
    if (s.viae !== undefined) {
      const v = cleanViae(s.viae)
      if (v) s.viae = v
      else delete s.viae
    }
    if (s.version === 1) {
      s.version = 2
      s.watch = fresh().watch
      s.xp = { ...fresh().xp, ...s.xp }
      for (const k of ['Missile', 'Pietas', 'Athletics', 'Metalwork']) delete s.xp[k]
      if (!walkable(s.x, s.z)) {
        s.x = 0
        s.z = 3
      }
    }
    // M1: v2 → v3 (new skills, no level lost, calendar and story gates), then
    // validate the new keys: a malformed one is reset, never the whole save.
    migrate(s)
    if (s.version === SAVE_VERSION) cleanV3(s)
    readReplay(s)
    // A gated storyline can't be tracked: follow the public contracts instead.
    if (s.track === 'main' ? !isOpen(s, 'grain') : s.track === 'watch' && !isOpen(s, 'feud')) s.track = 'orders'
    if (
      s.tales &&
      (!Array.isArray(s.tales) ||
        s.tales.length !== 3 ||
        !s.tales.every((n) => count(n) && n <= 3))
    )
      delete s.tales
    // Two visits completed the original version. Only new, unpaid returns need Prima.
    if (s.tales?.[0] === 2 && s.unclePending !== true) s.tales[0] = 3
    if (s.tales?.[0] !== 2) delete s.unclePending
    if (
      typeof s.focus !== 'string' ||
      !(
        /^(story[0-2]|bath|legion)$/.test(s.focus) ||
        (/^q:[a-z0-9-]+$/.test(s.focus) && s.quests?.[s.focus.slice(2)] && !s.quests[s.focus.slice(2)].done) ||
        (s.focus.startsWith('job') && Object.hasOwn(jobs, s.focus.slice(3)))
      )
    )
      delete s.focus
    if (!Object.hasOwn(jobs, s.parked)) delete s.parked
    // Round 13: optional legion drill progress. Missing in older saves; malformed values are dropped.
    if (s.legion !== undefined) {
      const legion = cleanLegion(s.legion)
      if (legion) s.legion = legion
      else delete s.legion
      // M2-W12: a drill won before M2 still opens the Vow to Mars at the Ara Martis.
      if (legion?.wins && Array.isArray(s.unlocks) && !s.unlocks.includes('vow-mars')) s.unlocks.push('vow-mars')
    }
    // Dropped things are freed from new walls at any age of save; Lucius and the rivals of older saves are moved by
    // the steps below.
    if (s.atlas === 8 && s.masonry === 2) unwall(s)
    else if (Array.isArray(s.ground)) unwall({ ground: s.ground })
    if (!count(s.intro) || s.intro >= 13) delete s.intro
    // 20 Dec (Cameron's Lv 12 save still showed "First Day in Rome 13/13"): a save that has moved on past the First
    // Day (any later quest begun or done) has finished its lessons; the strip clears and it graduates.
    if (s.intro !== undefined && s.quests && typeof s.quests === 'object' && Object.entries(s.quests).some(([k, v]) => k !== 'prologue' && !k.startsWith('st-') && v && (v.done || v.at > 0))) {
      delete s.intro
      s.graduate = true
    }
    for (const k of ['issued', 'graduate']) if (s[k] !== true) delete s[k]
    s.ground ??= []
    s.serial ??= 0
    s.errand ??= ''
    s.rests ??= {}
    if (
      !count(s.serial) ||
      !Array.isArray(s.ground) ||
      s.ground.length > 40 ||
      new Set(s.ground.map((q) => q.id)).size !== s.ground.length ||
      !s.ground.every(
        ({ id, k, n, x, z, at }) =>
          count(id) &&
          id <= s.serial &&
          Number.isInteger(x) &&
          Number.isInteger(z) &&
          walkable(x, z) &&
          count(at) &&
          at <= s.played &&
          count(n) &&
          n > 0 &&
          typeof k === 'string' &&
          (k === 'coin' ||
            Object.hasOwn(items, k) ||
            ((Object.hasOwn(upgrades, k) || Object.hasOwn(equipment, k)) && n === 1)),
      ) ||
      typeof s.errand !== 'string' ||
      (s.errand && !Object.hasOwn(jobs, s.errand)) ||
      typeof s.rests !== 'object' ||
      Array.isArray(s.rests) ||
      !Object.entries(s.rests).every(([k, v]) => Object.hasOwn(jobs, k) && count(v))
    )
      return fallback
    s.ground = s.ground.filter((q) => s.played - q.at < 1800)
    if (s.heard === undefined) {
      s.heard = []
      // A neighbour now occupies a formerly open save tile.
      if (Object.values(residents).some(([, x, z]) => s.x === x && s.z === z)) Object.assign(s, nearest(s))
    }
    for (const k of ['asses', 'played', 'tips', 'size', 'motion', 'volume']) s[k] ??= fresh()[k]
    if (
      !count(s.asses) ||
      s.asses > 15 ||
      !count(s.played) ||
      !count(s.tips) ||
      !['S', 'M', 'L'].includes(s.size) ||
      !['auto', 'on', 'off'].includes(s.motion) ||
      !count(s.volume) ||
      s.volume > 100
    )
      return fallback
    s.posts ??= []
    s.helped ??= 0
    if (
      !count(s.helped) ||
      !Array.isArray(s.posts) ||
      new Set(s.posts).size !== s.posts.length ||
      !s.posts.every((i) => count(i) && i < 12 && (i + 1) * 8 <= s.watch.index)
    )
      return fallback
    s.running ??= true
    s.pin ??= ''
    s.meal ??= 0
    s.laurel ??= 0
    if (
      typeof s.running !== 'boolean' ||
      typeof s.pin !== 'string' ||
      (s.pin && !Object.hasOwn(items, s.pin)) ||
      !count(s.meal) ||
      s.meal > 12 ||
      !count(s.laurel) ||
      s.laurel > 8
    )
      return fallback
    if (s.kit === undefined) s.kit = newKit()
    if (s.bath === undefined) s.bath = fresh().bath
    if (!s.cityScale) {
      s.cityScale = 5
      if (!Number.isInteger(s.x) || !Number.isInteger(s.z) || Math.abs(s.x) > 31 || Math.abs(s.z) > 42)
        return fallback
      const old = { x: s.x, z: s.z }
      const pos = nearest(s.bath.inside ? { x: 85, z: 35 + s.bath.z } : { x: s.x * 5, z: s.z * 5 })
      Object.assign(s, pos)
      for (const e of s.watch.board?.foes || [])
        Object.assign(e, nearest({ x: pos.x + e.x - old.x, z: pos.z + e.z - old.z }))
    }
    if (s.atlas == null) {
      if (
        !Number.isInteger(s.x) ||
        !Number.isInteger(s.z) ||
        s.x < -155 ||
        s.x > 120 ||
        s.z < -165 ||
        s.z > 210
      )
        return fallback
      Object.assign(s, nearest(s))
      for (const e of s.watch.board?.foes || []) Object.assign(e, nearest(e))
      s.atlas = 7
    }
    if (s.atlas === 7) {
      if (!Number.isInteger(s.x) || !Number.isInteger(s.z) || Math.abs(s.x) > 820 || Math.abs(s.z) > 750)
        return fallback
      Object.assign(s, nearest(s))
      for (const e of s.watch.board?.foes || []) Object.assign(e, nearest(e))
      s.atlas = 8
    }
    // A wall or furnishing may now occupy a previously open save tile.
    if (s.atlas === 8 && (s.masonry == null || s.masonry === 1)) {
      for (const pt of [s, ...(s.watch.board?.foes || [])]) {
        if (
          !Number.isInteger(pt.x) ||
          !Number.isInteger(pt.z) ||
          Math.abs(pt.x) > 1386 ||
          Math.abs(pt.z) > 1134
        )
          return fallback
        if (!walkable(pt.x, pt.z)) Object.assign(pt, nearest(pt))
      }
      s.masonry = 2
      unwall(s)
    }
    s.bank ??= {}
    s.survey ??= []
    if (
      s.atlas !== 8 ||
      Array.isArray(s.bank) ||
      typeof s.bank !== 'object' ||
      !Object.entries(s.bank).every(([k, v]) => Object.hasOwn(items, k) && count(v)) ||
      !Array.isArray(s.survey) ||
      !s.survey.every((id) => typeof id === 'string' && sites[id]?.ward) ||
      new Set(s.survey).size !== s.survey.length
    )
      return fallback
    const b = s.bath
    const w = s.watch
    if (
      s.version === SAVE_VERSION &&
      count(b.step) &&
      b.step <= 5 &&
      typeof b.inside === 'boolean' &&
      !(b.inside && w.board?.hp && w.board.foes?.some((e) => e.hp)) &&
      Number.isFinite(b.z) &&
      b.z >= -23 &&
      b.z <= 3 &&
      Number.isFinite(b.x) &&
      Math.abs(b.x) <= 1 &&
      Array.isArray(s.heard) &&
      s.heard.every((k) => typeof k === 'string' && Object.hasOwn(residents, k)) &&
      w &&
      count(w.index) &&
      w.index <= 96 &&
      count(w.turns) &&
      count(w.trust) &&
      Array.isArray(w.decisions) &&
      w.trust === w.decisions.filter((v) => v === 0).length &&
      w.decisions.length === Math.floor(w.index / 8) &&
      w.decisions.every((v) => v === 0 || v === 1) &&
      (!w.board || validBoard(w.board, dispatch(s))) &&
      Number.isInteger(s.x) &&
      Number.isInteger(s.z) &&
      walkable(s.x, s.z) &&
      [s.gold, s.step, s.orders, ...Object.keys(skills).map((k) => s.xp[k]), s.side.nia, s.side.rufus].every(
        count,
      ) &&
      s.step <= story.length &&
      s.side.nia <= 2 &&
      s.side.rufus <= 2 &&
      ['', 'flavia', 'rufus'].includes(s.choice) &&
      ['watch', 'main', 'nia', 'rufus', 'orders'].includes(s.track) &&
      Boolean(s.choice) === (s.step === story.length) &&
      task(s) &&
      typeof s.bag === 'object' &&
      Object.keys(s.xp).length === Object.keys(skills).length &&
      typeof s.sound === 'boolean' &&
      validKit(s.kit) &&
      Array.isArray(s.gear) &&
      new Set(s.gear).size === s.gear.length &&
      s.gear.every((k) => typeof k === 'string' && Object.hasOwn(upgrades, k)) &&
      !Array.isArray(s.bag) &&
      Object.entries(s.bag).every(([k, v]) => Object.hasOwn(items, k) && count(v))
    ) {
      const known = (table) => (k) => Object.hasOwn(table, k)
      unstow(s, {
        is: { item: known(items), upgrade: known(upgrades), kit: known(equipment), job: known(jobs), voice: known(residents), ward: (k) => Object.hasOwn(sites, k) && !!sites[k].ward },
        validKit,
        lay: (s, list) => layDown(s, unwall({ ground: list.map((q) => (regionOf(q) ? { ...q, ...nearest(q) } : { ...q })) }).ground, (q) => isDropped(q) && walkable(q.x, q.z)),
      })
      return unpackSave(s, isDropped) // M3: back to the region he saved in
    }
  } catch {}
  return fallback
}
export const total = (s) => Object.values(s.xp).reduce((a, b) => a + b, 0)
export const rank = (s) => level(total(s) / 3)
// Store change separately to preserve whole denarius saves and campaign payments.
export const money = (s) => s.gold * 16 + s.asses
export function pay(s, delta) {
  const balance = money(s) + delta
  if (balance < 0) return false
  s.gold = Math.floor(balance / 16)
  s.asses = balance % 16
  return true
}
export function coins(n) {
  const d = Math.floor(n / 16),
    a = n % 16
  return (
    [d ? d + (d === 1 ? ' denarius' : ' denarii') : '', a ? a + (a === 1 ? ' as' : ' asses') : '']
      .filter(Boolean)
      .join(' · ') || '0 asses'
  )
}
const market = {
  glandes: 1,
  oil: 4,
  wine: 5,
  posca: 2,
  bread: 1,
  stew: 4,
  water: 1,
  herbs: 2,
  flax: 2,
  fish: 3,
  olives: 2,
  grain: 2,
  clay: 2,
  scrap: 3,
  ...Object.fromEntries(Object.entries(IMPORTS).map(([k, [asses]]) => [k, Math.max(1, asses - 1)])), // M2: imports sell back at a loss
}
export const price = (s, k) =>
  Math.ceil((market[k] || SALE[k] || items[k][1] * 16) * (1 + oratoryBonus(level(s.xp.Oratory)))) + // M2: SALE (ladders.js)
  (s.gear.includes('cloak') && jobFor(k) && !market[k] ? 16 : 0)
export const provisions = { glandes: 12, posca: 1, wine: 1, oil: 1, bread: 1, beans: 6, rattle: 1, scrap: 2 } // M1: beans and rattles for vows (also Lemures loot); scrap bronze for Metalwork
// M2: imports (wool, garum, honey, cheese, copper, tin, charcoal, iron bloom) at a fixed
// retail price in asses each (ladders.js IMPORTS), a few at a time.
export const imports = Object.fromEntries(Object.entries(IMPORTS).map(([k, [, n]]) => [k, n]))
export const importPrice = (k) => IMPORTS[k]?.[0]
export function provision(s, k) {
  const n = Object.hasOwn(provisions, k) ? provisions[k] : imports[k]
  const each = Object.hasOwn(provisions, k) ? retail(s, k) : importPrice(k)
  if (!Number.isInteger(n) || !pay(s, -n * each)) return false
  add(s, k, n)
  return true
}
export const retail = (s, k) => price(s, k) + 1
export const has = (s, cost) => Object.entries(cost).every(([k, n]) => (s.bag[k] || 0) >= n)
export const list = (cost) =>
  Object.entries(cost)
    .map(([k, n]) => n + ' × ' + items[k][0])
    .join(' · ')
// M2: a display name for any recipe output (goods or a piece of kit).
export const named = (k) => items[k]?.[0] || equipment[k]?.name || k
export function add(s, k, n) {
  s.bag[k] = (s.bag[k] || 0) + n
  if (!s.bag[k]) delete s.bag[k]
}
function spend(s, cost) {
  for (const [k, v] of Object.entries(cost)) add(s, k, -v)
}
export function gather(s, key) {
  const [need = 1, , xp = 2] = NODES[key] || [] // M2: nodes table (ladders.js)
  if (level(s.xp.Harvest) < need) return false
  const n = (s.gear.includes('basket') ? 4 : 2) + Number(s.laurel > 0)
  if (s.laurel) s.laurel--
  add(s, key, n)
  s.xp.Harvest += xp
  return '+' + n + ' ' + items[key][0] + '  ·  +' + xp + ' Harvest XP'
}
export function craft(s, job, key) {
  if (!recipes[job]?.[key]) job = jobFor(key) // M1: Metalwork is worked at the kiln
  if (!job) return false
  const recipe = recipes[job][key],
    [lv, cost] = recipe
  if (!has(s, cost) || level(s.xp[job]) < lv) return false
  spend(s, cost)
  if (equipment[key]) s.kit.owned.push(key) // M2: forged kit goes to the kit
  else add(s, key, 1)
  // M2: the first make of each recipe pays its lesson (first-make XP), then the recipe's XP.
  const first = !s.made?.includes(key)
  if (first) (s.made ??= []).push(key)
  const xp = craftXp(recipe, first)
  s.xp[job] += xp
  return named(key) + '  ·  +' + xp + ' ' + job + ' XP'
}
export function trade(s, k, now = Date.now()) {
  if (Object.hasOwn(upgrades, k)) {
    const [name, cost] = upgrades[k]
    if (s.gold < cost || s.gear.includes(k)) return false
    s.gear.push(k)
    s.gold -= cost
    return name + ' equipped'
  }
  if (!s.bag[k]) return false
  const n = salePrice(s, k, now)
  add(s, k, -1)
  pay(s, n)
  tally(s, k, now)
  return 'Sold ' + items[k][0] + (n < price(s, k) ? ' · Titus has enough of these this hour' : '')
}
// M2 (PM decision a): the listed price for the first 20 of each good in a real hour, then 1 as.
// s.sales[k] = [sold, window start in ms]; the window restarts after an hour.
const saleWindow = (s, k, now) => {
  const w = s.sales?.[k]
  return w && now - w[1] < SELL.window && now >= w[1] ? w : null
}
export const salePrice = (s, k, now = Date.now()) =>
  (saleWindow(s, k, now)?.[0] || 0) >= SELL.perHour ? SELL.after : price(s, k)
// Drop tallies and rests older than the hour, so the save stays small.
function prune(s, now) {
  for (const [k, [, t]] of Object.entries(s.sales || {})) if (now - t >= SELL.window || now < t) delete s.sales[k]
}
function tally(s, k, now) {
  const w = saleWindow(s, k, now)
  prune(s, now)
  s.sales ??= {}
  s.sales[k] = w ? [w[0] + 1, w[1]] : [1, now]
}
// One use per `gap` ms for a key (the Domus, each Insula): true if allowed now (and stamped).
function rested(s, key, gap, now) {
  const t = s.sales?.[key]?.[1]
  if (t !== undefined && now - t < gap && now >= t) return false
  prune(s, now)
  ;(s.sales ??= {})[key] = [1, now]
  return true
}
export const story = [
  [
    'flavia',
    'A City Divided',
    'Speak to Flavia in the Forum',
    'Pompey went south with most of the Senate. They left me a list of mouths to feed. Find Livia. Ask how much flour she has.',
    'I’ll find the baker.',
  ],
  [
    'livia',
    'A City Divided',
    'Find Livia in the gardens',
    'Cut wheat here. Draw water at the Forum fountain. Bake a flatbread at my oven and I’ll show you why the grain stopped coming.',
    'I’ll bake a loaf.',
  ],
  [
    'livia',
    'Bread for Rome',
    'Bring Livia a flatbread',
    'That dolphin on the sack means our grain went to a private wharf. Gaius made the seal. Take him a loaf in Subura. Bread helps him talk.',
    'Share the bread.',
    { bread: 1 },
    15,
  ],
  [
    'gaius',
    'Bread for Rome',
    'Take a flatbread to Gaius',
    'I made that dolphin for a senator’s bathhouse. Let me eat first. I’ll check the seal against my old moulds.',
    'Hand over the loaf.',
    { bread: 1 },
    15,
  ],
  [
    'gaius',
    'The Dolphin Seal',
    'Bring Gaius a clay tablet',
    'Every nick in the tail matches. Find Nysa at the Salt Quay. Bring an oil lamp. She’ll need it to read this.',
    'Take the impression.',
    { tablet: 1 },
    20,
  ],
  [
    'nia',
    'The Dolphin Seal',
    'Bring Nysa an oil lamp',
    'Six barges, all paid from the treasury. Give Flavia the ledger to post in the Forum or let Rufus bargain for the grain in private.',
    'Take the ledger.',
    { lamp: 1 },
    25,
  ],
  [
    'flavia',
    'The Price of Silence',
    'Give the ledger to Flavia or Rufus',
    'Give me the book and I’ll nail a copy to every column from here to the Senate. Even a man with six barges can’t bribe a whole street.',
    'Publish the names.',
    {},
    45,
  ],
]
export const privateEnding = [
  'rufus',
  'The Price of Silence',
  'Trade the ledger to Rufus',
  'Pompey needs friends. That senator needs silence. I can get the grain back by nightfall, and a purse for you. The names stay between us.',
  'Make the bargain.',
  {},
  75,
]
export const sides = {
  nia: [
    'A Light for Home',
    'My brother rows the late crossing. Two oil lamps would keep him off the shoals. There’s a kiln in Subura.',
    'He’ll see those flames all the way from the bend. My thanks, friend.',
    { lamp: 2 },
    48,
  ],
  rufus: [
    'A Long Road South',
    'I ride to catch Pompey. Two bowls of fish stew might persuade the stable boys to part with a fresh horse.',
    'They’ve given me a fine bay. If Cicero asks, tell him even the horses are leaving Rome.',
    { stew: 2 },
    55,
  ],
}
const contracts = [{ bread: 2 }, { tablet: 2 }, { lamp: 1, stew: 1 }, { vase: 1 }, { feast: 1 }]
export function order(s) {
  const cost = contracts[s.orders % contracts.length]
  return [
    'board',
    'Public contract ' + (s.orders + 1),
    'Deliver goods to the notice board',
    'The city pays a premium for local work. Leave the order with the clerk at the board.',
    'Deliver goods.',
    cost,
    Math.ceil(Object.entries(cost).reduce((t, [k, v]) => t + items[k][1] * v, 0) * 1.8),
  ]
}
function instalment(s, id, row, at) {
  if (!row || !trailPaid(s, id, at)) return row
  const copy = [...row]
  copy[6] = 0
  return copy
}
export function task(s, id = s.track) {
  if ((id === 'main' || id === 'nia' || id === 'rufus') && resting(s, id)) return arguments.length === 1 ? order(s) : undefined
  // M1: the grain story and The Feud are closed until the opening quests open them.
  if ((id === 'main' && !isOpen(s, 'grain')) || (id === 'watch' && !isOpen(s, 'feud'))) return
  if (id === 'watch') {
    const m = mission(s)
    if (!m && arguments.length === 1 && resting(s, 'feud')) return order(s)
    return m
      ? [m.site, m.c[0], m.name + ' · ' + sites[m.site].name, m.c[2], 'Enter', m.need, m.pay]
      : undefined
  }
  if (id === 'main') return instalment(s, id, story[s.step], s.step)
  if (id === 'orders') return order(s)
  const [title, ask, thanks, cost, gold] = sides[id]
  if (s.side[id] === 2) return
  const name = sites[id].name
  return s.side[id]
    ? instalment(s, id, [id, title, 'Deliver to ' + name, thanks, 'Hand over goods.', cost, gold], s.side[id])
    : [id, title, 'Speak to ' + name, ask, 'I’ll help.']
}
export function options(s, npc) {
  const rows = []
  const grain = task(s, 'main')
  if (grain?.[0] === npc) rows.push(['main', grain])
  if (npc === 'rufus' && s.step === 6 && grain) rows.push(['main', instalment(s, 'main', privateEnding, 6)])
  if (sides[npc] && task(s, npc)) rows.push([npc, task(s, npc)])
  if (npc === 'board') rows.push(['orders', order(s)])
  return rows
}
export function finish(s, npc, id) {
  const t = options(s, npc).find(([key]) => key === id)?.[1]
  if (!t || !has(s, t[5] || {})) return false
  const paid = trailPaid(s, id, id === 'main' ? s.step : s.side[id])
  spend(s, t[5] || {})
  if (id === 'main') {
    s.step++
    if (s.step === story.length) s.choice = npc
  } else if (id === 'orders') s.orders++
  else s.side[id]++
  s.gold += t[6] || 0
  if (!paid) s.xp.Oratory += t[6] ? 20 : 5
  s.track = task(s, id) ? id : task(s, 'watch') ? 'watch' : task(s, 'main') ? 'main' : 'orders'
  if (paid) return 'Already paid'
  return (t[6] ? 'Delivery complete · +' + t[6] + ' denarii · +20' : '+5') + ' Oratory XP'
}
export function ending(s) {
  return s.choice === 'rufus'
    ? 'At dusk the barges return. A senator keeps his name, Rufus keeps his bargain, and you keep a purse heavy enough to hear at every step.'
    : 'By noon a crowd is reading the ledger aloud. By dusk the first barge is unloading. Tomorrow, for once, the bakers will open before the moneylenders.'
}

export function validBoard(b, m) {
  if (b.foes) {
    const health = (e) =>
      count(e.max) && e.max > 0 && count(e.hp) && e.hp <= e.max && count(e.cooldown) && e.cooldown <= 4
    return (
      m &&
      !m.puzzle &&
      count(b.turn) &&
      health(b) &&
      Array.isArray(b.foes) &&
      b.foes.length === 2 &&
      b.foes.every(
        (e) =>
          health(e) &&
          [0, 1].includes(e.side) &&
          Number.isInteger(e.x) &&
          Number.isInteger(e.z) &&
          walkable(e.x, e.z),
      )
    )
  }
  if (!m || !count(b.turn) || !count(b.at) || b.at > 41) return false
  const positions = (arr) => Array.isArray(arr) && arr.every((p) => count(p) && p < 42)
  if (typeof b.log !== 'string' || /[<>]/.test(b.log)) return false
  if (b.last && (!positions([b.last.p]) || !count(b.last.value) || b.last.value > 15)) return false
  if (m.puzzle)
    return (
      positions(b.tiles) && b.tiles.length === 42 && b.tiles.every((v) => v >= 1 && v <= 15) && count(b.hints)
    )
  return (
    !b.tiles &&
    [b.walls, b.traps, b.goals].every(positions) &&
    [b.hp, b.max, b.focus, b.exit].every(count) &&
    Array.isArray(b.enemies) &&
    b.enemies.every(
      (e) => positions([e.p]) && count(e.hp) && [0, 1].includes(e.side) && [2, 3].includes(e.speed),
    )
  )
}
export const workshop = { Cooking: 'oven', Pottery: 'kiln', Weaving: 'loom', Medicine: 'still', Metalwork: 'forge' } // M2: the Velabrum forge
export const jobFor = (k) => Object.keys(recipes).find((job) => recipes[job][k])
export const source = (k) =>
  (Object.hasOwn(provisions, k) || Object.hasOwn(imports, k)) && k !== 'bread'
    ? 'titus'
    : Object.values(sites).find((n) => n.job === k)?.id || workshop[jobFor(k)]
// Identify a real next action, including training for recipes above the player's level.
export function nextSupply(s, cost) {
  for (const [k, n] of Object.entries(cost)) {
    if ((s.bag[k] || 0) >= n) continue
    const job = jobFor(k)
    if (!job) return [source(k), k]
    const [lv, parts] = recipes[job][k]
    if (level(s.xp[job]) < lv) {
      const basic = Object.keys(recipes[job])[0]
      return nextSupply(s, recipes[job][basic][1]) || [workshop[job], basic, 'Train ' + job]
    }
    return nextSupply(s, parts) || [workshop[job], k]
  }
}

export const healing = {
  bread: 4,
  stew: 7,
  feast: 12,
  tonic: 8,
  salve: 12,
  kit: 16,
  posca: 3,
  wine: 6,
  oil: 5,
  ...HEALING, // M2: the ladder foods and medicines
}
export function spare(s, k) {
  return (s.bag[k] || 0) > (mission(s)?.need?.[k] || 0)
}
export function consume(s, k, battle) {
  if (!healing[k] || !spare(s, k)) return false
  if (battle) {
    if (!battle.hp || battle.hp >= battle.you.max) return false
    const n = Math.min(battle.you.max - battle.hp, healing[k])
    battle.hp += n
    add(s, k, -1)
    return '+' + n + ' HP'
  }
  const bonus = Math.min(12, healing[k])
  if (s.meal >= bonus) return false
  s.meal = bonus
  add(s, k, -1)
  return '+' + bonus + ' HP for your next brawl'
}
export function visitHome(s, name, place = '', now = Date.now()) {
  if (name === 'Tavern') {
    if (!pay(s, -retail(s, 'stew'))) return false
    add(s, 'stew', 1)
    return 'Fish stew · −' + coins(retail(s, 'stew'))
  }
  // M1: Pietas. Once learned, a lamp or a honey cake at the shrine trains it.
  if (name === 'Temple' && skillOpen(s, 'Pietas') && (spare(s, 'lamp') || spare(s, 'libum'))) {
    const k = spare(s, 'lamp') ? 'lamp' : 'libum',
      xp = k === 'lamp' ? 30 : 15
    add(s, k, -1)
    s.xp.Pietas += xp
    const laurel = k === 'lamp' && !s.laurel
    if (laurel) s.laurel = 8
    return items[k][0] + ' offered · +' + xp + ' Pietas XP' + (laurel ? ' · Laurel token' : '')
  }
  if (name === 'Temple' && spare(s, 'lamp') && !s.laurel) {
    add(s, 'lamp', -1)
    s.laurel = 8
    return 'Laurel token · +1 on the next eight harvests'
  }
  // M2 (PM decision b): each Insula takes one band every 2 minutes.
  if (name === 'Insula' && spare(s, 'band') && rested(s, 'insula' + (place ? '-' + place : ''), SELL.insula, now)) {
    add(s, 'band', -1)
    s.xp.Oratory += 12
    return 'The tenants thank you · +12 Oratory XP'
  }
  // M2 (PM decision a): the Domus takes one piece every 30 minutes; a painted antefix pays more.
  if (name === 'Domus' && (spare(s, 'antefix') || spare(s, 'vase')) && rested(s, 'domus', SELL.domus, now)) {
    const k = spare(s, 'antefix') ? 'antefix' : 'vase',
      d = k === 'antefix' ? 80 : 52
    add(s, k, -1)
    s.gold += d
    return 'The patron pays ' + d + ' denarii'
  }
  return false
}

export const promotions = (before, after) =>
  Object.keys(skills).filter((k) => level(after[k]) > level(before[k]))
export function destination(s) {
  if (s.errand) {
    const j = jobs[s.errand]
    return sites[j[5] && !s.bag[j[5]] ? j[5] : j[1]]
  }
  const t = task(s) || order(s)
  return sites[nextSupply(s, t[5] || {})?.[0] || t[0]]
}
