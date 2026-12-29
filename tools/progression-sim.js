// M0 progression model (spec section 14, milestone M0). No dependencies: reads docs/progression/*.csv and, for the
// M1 slice and the Lemures numbers, the game's own pure modules (game.js, brawl.js, kit.js, jobs.js, world.js).
//
//   node tools/progression-sim.js           summary tables (markdown)
//   node tools/progression-sim.js --json    everything as JSON
//
// What it models:
// - the new XP curve (20(L-1)^2 to 10, then +8.5% per level, cap 60) and the section 7.2 training rates;
// - 105 routes: 35 capstone routes (Ink and Wax + 4 of the 7 other series) x 3 player profiles (efficient, typical,
//   low). Each route plays Act I, Ink and Wax, the slice quests, its four series, any quest those need, enough
//   standalones for Dignitas 100, then the capstone. Before each quest it trains (at the profile's rate) whatever
//   the requirements and the boss advice call for;
// - money: quest purses and training income against travel, tolls, offerings, gear tiers, repairs and rent;
// - the M1 slice (beats 0-6) for a fresh player, with side play at the rates the code pays today.
import { readFileSync } from 'node:fs'

const DIR = new URL('../docs/progression/', import.meta.url)

// ---------------------------------------------------------------- CSV
export function parseCsv(text) {
  const rows = []
  let row = [],
    cell = '',
    quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"'
        i++
      } else if (c === '"') quoted = false
      else cell += c
    } else if (c === '"') quoted = true
    else if (c === ',') {
      row.push(cell)
      cell = ''
    } else if (c === '\n') {
      row.push(cell)
      rows.push(row)
      row = []
      cell = ''
    } else if (c !== '\r') cell += c
  }
  if (cell || row.length) rows.push([...row, cell])
  const [head, ...body] = rows.filter((r) => r.length > 1 || r[0])
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])))
}
export const readCsv = (name) => parseCsv(readFileSync(new URL(name, DIR), 'utf8'))
const pairs = (v) =>
  Object.fromEntries(
    (v || '')
      .split(';')
      .filter(Boolean)
      .map((p) => {
        const [k, n] = p.split(':')
        return [k, Number(n)]
      }),
  )

// ---------------------------------------------------------------- curve
export const CAP = 60
export const SKILLS = [
  'Brawling', 'Missile', 'Pietas', 'Athletics', 'Metalwork', 'Streetwise', 'Scribing', 'Oratory',
  'Harvest', 'Cooking', 'Medicine', 'Weaving', 'Pottery',
]
// TOTAL[L] = XP needed to reach level L. Levels 1-10 exactly as today; from 11 each level costs 8.5% more than the
// one before; rounded to whole XP.
export const TOTAL = (() => {
  const t = [0, 0]
  for (let L = 2; L <= CAP; L++)
    t[L] = L <= 10 ? 20 * (L - 1) ** 2 : Math.round(1620 + (340 * 1.085 * (1.085 ** (L - 10) - 1)) / 0.085)
  return t
})()
export const xpFor = (L) => TOTAL[Math.max(1, Math.min(CAP, L))]
export function levelOf(xp) {
  let L = 1
  while (L < CAP && xp >= TOTAL[L + 1]) L++
  return L
}
export const combatLevel = (lv) => lv.Brawling + Math.floor(lv.Missile / 4) + Math.floor(lv.Pietas / 4)
// Section 7.2: XP/h of the best training method by level band.
export const BANDS = [
  [1, 10, 2500],
  [10, 25, 4500],
  [25, 40, 7000],
  [40, 50, 10000],
  [50, 60, 12000],
]
const rateAt = (L) => (BANDS.find(([a, b]) => L >= a && L < b) || BANDS[BANDS.length - 1])[2]
// Hours of best-method training to go from `xp` to `target` XP.
export function trainHours(xp, target) {
  let h = 0
  while (xp < target) {
    const L = levelOf(xp),
      next = Math.min(target, L >= CAP ? target : TOTAL[L + 1])
    h += (next - xp) / rateAt(L)
    xp = next
  }
  return h
}
export function curveRows() {
  const rows = []
  for (let L = 1; L <= CAP; L++)
    rows.push({ level: L, total_xp: TOTAL[L], xp_for_level: L > 1 ? TOTAL[L] - TOTAL[L - 1] : 0, hours_from_1: +trainHours(0, TOTAL[L]).toFixed(2) })
  return rows
}

// ---------------------------------------------------------------- data
export function loadData() {
  const quests = readCsv('quests.csv').map((r, order) => ({
    ...r,
    order,
    day: Number(r.day),
    recollection: r.recollection === '1',
    reqQuests: r.req_quests.split(';').filter(Boolean),
    reqSkills: pairs(r.req_skills),
    reqCombat: Number(r.req_combat) || 0,
    reqDignitas: Number(r.req_dignitas) || 0,
    reqDay: Number(r.req_day) || 0,
    award: pairs(r.award_xp),
    inquest: pairs(r.inquest_xp),
    intros: r.intro.split(';').filter(Boolean),
    dignitas: Number(r.dignitas),
    denarii: Number(r.denarii),
    minLow: Number(r.min_low),
    minTypical: Number(r.min_typical),
  }))
  const byId = Object.fromEntries(quests.map((q) => [q.id, q]))
  const bosses = Object.fromEntries(readCsv('bosses.csv').map((b) => [b.id, b]))
  const gear = readCsv('gear-tiers.csv').map((g) => ({ ...g, tier: Number(g.tier), level: Number(g.level), cost: Number(g.buy_cost_d) || 0 }))
  const economy = readCsv('economy.csv')
  const vows = Object.fromEntries(readCsv('vows.csv').map((v) => [v.id, { ...v, level: Number(v.level) }]))
  return { quests, byId, bosses, gear, economy, vows }
}

export const SERIES = {
  cross: 'Crossroads',
  hearth: 'The Hearth',
  bread: 'Bread and Water',
  sand: 'Sand and Blood',
  road: 'The Long Road',
  silver: 'Silver Tongues',
  dead: 'The Painted Dead',
}
export function combos(keys = Object.keys(SERIES), k = 4) {
  const out = []
  const go = (start, pick) => {
    if (pick.length === k) return out.push(pick)
    for (let i = start; i < keys.length; i++) go(i + 1, [...pick, keys[i]])
  }
  go(0, [])
  return out
}
// The three player profiles. rate: share of the best training rate; pace: quest minutes; bossMargin: how far
// below a boss's advised combat level the player will go in; attempts: boss tries per kill (costs offerings).
export const PROFILES = {
  efficient: { rate: 1, pace: (q) => q.minLow, bossMargin: -8, attempts: 1, greedy: true },
  typical: { rate: 0.8, pace: (q) => q.minTypical, bossMargin: -5, attempts: 2, greedy: true },
  low: { rate: 0.6, pace: (q) => q.minTypical * 1.2, bossMargin: -2, attempts: 3, greedy: false },
}
const INTRO = { minor: [500, 10], good: [2000, 25], great: [6000, 40] }
const TRIPS = { none: 1, Tiro: 2, Miles: 4, Optio: 6, Centurio: 8, Legatus: 10 }
const MONTH = [0, 29, 57, 88, 117, 148, 177, 208, 237, 266, 297, 326]
const monthOf = (day) => MONTH.filter((m) => day > m).length
const CAPSTONE_SKILLS = { Scribing: 45, Streetwise: 45, Oratory: 40, Brawling: 40 }

function economyRates(economy) {
  const find = (k, s) => economy.find((r) => r.kind === k && r.source.startsWith(s))
  const band = (r, L) => Number(L < 20 ? r.early : L < 40 ? r.mid : r.late)
  const jobs = find('income', 'Odd jobs'),
    rivals = find('income', 'Rivals'),
    craft = find('income', 'Crafting'),
    offer = find('sink', 'Offerings while'),
    metal = find('sink', 'Imported metal'),
    travel = find('sink', 'Travel while')
  return {
    income(skill, L) {
      if (skill === 'Pietas') return 0
      if (['Brawling', 'Missile'].includes(skill)) return band(rivals, L)
      if (['Streetwise', 'Scribing', 'Oratory', 'Athletics'].includes(skill)) return band(jobs, L)
      return band(craft, L)
    },
    sink(skill, L) {
      return Number(travel.early) + (skill === 'Pietas' ? band(offer, L) : skill === 'Metalwork' ? band(metal, L) : 0)
    },
  }
}

// ---------------------------------------------------------------- one player
function player() {
  return { xp: Object.fromEntries(SKILLS.map((k) => [k, 0])), done: new Set(), dignitas: 0, day: 1, log: [] }
}
const lv = (p) => Object.fromEntries(SKILLS.map((k) => [k, levelOf(p.xp[k])]))
function seriesDone(data, p, key) {
  return data.quests.filter((q) => q.series === key).every((q) => p.done.has(q.id))
}
function questsMet(data, p, q, chosen) {
  return q.reqQuests.every((r) => {
    if (r === 'four-series') return chosen.every((k) => seriesDone(data, p, k))
    if (r.startsWith('count:')) {
      const [, key, n] = r.split(':')
      return data.quests.filter((x) => x.series === key && p.done.has(x.id)).length >= Number(n)
    }
    return p.done.has(r)
  })
}
// Skill targets for a quest: its requirements, the combat it asks for (hard) or a boss advises (soft).
function targets(data, p, q, prof) {
  const t = { ...q.reqSkills }
  let combat = q.reqCombat
  const boss = data.bosses[q.boss]
  const advised = Number(boss?.advised_combat)
  if (advised) combat = Math.max(combat, advised + prof.bossMargin)
  return { skills: t, combat }
}
// Training plan (skill -> target XP) to meet a quest's targets. Combat is raised with Brawling (one combat level
// per Brawling level is the cheapest way).
function plan(data, p, q, prof) {
  const { skills, combat } = targets(data, p, q, prof)
  const need = {}
  for (const [k, L] of Object.entries(skills)) if (p.xp[k] < xpFor(L)) need[k] = xpFor(L)
  const after = lv(p)
  for (const [k, x] of Object.entries(need)) after[k] = levelOf(x)
  if (combatLevel(after) < combat) {
    const b = combat - Math.floor(after.Missile / 4) - Math.floor(after.Pietas / 4)
    need.Brawling = Math.max(need.Brawling || 0, xpFor(b))
  }
  let hours = 0
  for (const [k, x] of Object.entries(need)) hours += trainHours(p.xp[k], x) / prof.rate
  return { need, hours }
}
function chooseIntro(p, kind, q) {
  const [xp, min] = INTRO[kind]
  const L = lv(p)
  // Pick a capstone skill that is still short (largest gap first), else the quest's own first skill, else the
  // highest skill that qualifies.
  const short = Object.entries(CAPSTONE_SKILLS)
    .filter(([k, t]) => L[k] >= min && L[k] < t)
    .sort((a, b) => b[1] - L[b[0]] - (a[1] - L[a[0]]))
  const own = Object.keys(q.award).find((k) => L[k] >= min)
  const any = SKILLS.filter((k) => L[k] >= min).sort((a, b) => L[b] - L[a])[0]
  const k = short[0]?.[0] || own || any
  return k ? [k, xp] : null
}

export function simulateRoute(data, chosen, profileName, { all = false } = {}) {
  const prof = PROFILES[profileName]
  const rates = economyRates(data.economy)
  const p = player()
  const money = { income: 0, sinks: 0, balance: 12, min: 12, bySink: {}, byIncome: {} }
  const earn = (k, d) => {
    money.income += d
    money.balance += d
    money.byIncome[k] = (money.byIncome[k] || 0) + d
  }
  const spend = (k, d) => {
    money.sinks += d
    money.balance -= d
    money.bySink[k] = (money.bySink[k] || 0) + d
    money.min = Math.min(money.min, money.balance)
  }
  // Gear tiers T1-T4 are bought once Brawling reaches the tier, as soon as the purse allows (the player waits for
  // drops and purses rather than borrowing); T5 and T6 come from rewards.
  const gearOwned = new Set([0])
  let gearWaits = 0
  const buyGear = () => {
    const b = levelOf(p.xp.Brawling)
    for (const g of data.gear)
      if (!gearOwned.has(g.tier) && g.level <= b && g.cost && g.tier <= 4) {
        if (money.balance < g.cost) {
          gearWaits++
          break
        }
        gearOwned.add(g.tier)
        spend('gear', g.cost)
      }
  }
  // The route: everything in Act I, Ink and Wax, the slice, the chosen series, their dependencies, the capstone.
  const want = new Set()
  const add = (id) => {
    if (want.has(id) || !data.byId[id]) return
    want.add(id)
    for (const r of data.byId[id].reqQuests) add(r)
  }
  for (const q of data.quests) {
    if (all || ['act1', 'ink', 'ledger', ...chosen].includes(q.series)) add(q.id)
  }
  add('3.3')
  add('3.4')
  for (const q of data.quests) if (q.series === 'ink') for (const r of q.reqQuests) add(r)
  const series = all ? Object.keys(SERIES) : chosen
  let questMin = 0,
    trainH = 0,
    dignitasAtCapstone = null,
    levelsAtCapstone = null,
    hoursAtCapstone = null,
    rentLevelMonth = null
  const trainedBy = {}
  const extras = []
  const doTrain = (need) => {
    for (const [k, x] of Object.entries(need)) {
      if (p.xp[k] >= x) continue
      let from = p.xp[k]
      // Walk the bands so money follows the level.
      while (from < x) {
        const L = levelOf(from),
          next = Math.min(x, L >= CAP ? x : TOTAL[L + 1])
        const h = (next - from) / rateAt(L) / prof.rate
        trainH += h
        trainedBy[k] = (trainedBy[k] || 0) + h
        earn('training', rates.income(k, L) * h)
        spend('training upkeep', rates.sink(k, L) * h)
        from = next
      }
      p.xp[k] = x
      buyGear()
    }
  }
  const available = (q) =>
    !p.done.has(q.id) && questsMet(data, p, q, series) && (!q.reqDay || p.day >= q.reqDay) && p.dignitas >= q.reqDignitas
  let guard = 0
  while (guard++ < 500) {
    const left = data.quests.filter((q) => want.has(q.id) && !p.done.has(q.id))
    if (!left.length) break
    let cands = left.filter(available)
    if (!cands.length) {
      // Usually Dignitas for the capstone: add the cheapest standalone or Atellan quest we can reach.
      const blocked = left.find((q) => p.dignitas < q.reqDignitas)
      const pool = data.quests.filter((q) => ['stand', 'atellan'].includes(q.series) && !want.has(q.id))
      if (!blocked || !pool.length) return { chosen, profile: profileName, ok: false, stuck: left.map((q) => q.id) }
      pool.forEach((q) => {
        // Reachable once its own quest requirements are met (else skip for now).
        q._cost = questsMet(data, p, q, series) ? plan(data, p, q, prof).hours * 60 + prof.pace(q) : Infinity
      })
      pool.sort((a, b) => a._cost / a.dignitas - b._cost / b.dignitas)
      if (!isFinite(pool[0]._cost)) return { chosen, profile: profileName, ok: false, stuck: left.map((q) => q.id) }
      want.add(pool[0].id)
      extras.push(pool[0].id)
      continue
    }
    let q
    if (prof.greedy) {
      cands.forEach((c) => (c._h = plan(data, p, c, prof).hours))
      cands.sort((a, b) => a._h - b._h || a.order - b.order)
      q = cands[0]
    } else q = cands.sort((a, b) => a.order - b.order)[0]
    const { need } = plan(data, p, q, prof)
    doTrain(need)
    if (q.id === '9.1') {
      dignitasAtCapstone = p.dignitas
      levelsAtCapstone = lv(p)
      hoursAtCapstone = questMin / 60 + trainH
    }
    // Play the quest.
    questMin += prof.pace(q)
    for (const [k, x] of Object.entries(q.inquest)) p.xp[k] += x
    for (const [k, x] of Object.entries(q.award)) p.xp[k] += x
    for (const kind of q.intros) {
      const pick = chooseIntro(p, kind, q)
      if (pick) p.xp[pick[0]] += pick[1]
    }
    for (const k of SKILLS) p.xp[k] = Math.min(p.xp[k], TOTAL[CAP])
    p.dignitas += q.dignitas
    p.done.add(q.id)
    earn('quest purses', q.denarii)
    spend('quest travel', 3 * TRIPS[q.tier])
    if (['Optio', 'Centurio', 'Legatus'].includes(q.tier)) spend('tolls and bribes', 15)
    if (q.boss) {
      spend('vow offerings', 7 * prof.attempts)
      spend('death fees', 5 * (prof.attempts - 1))
      if (levelOf(p.xp.Brawling) >= 30) spend('repairs', 40)
    }
    // The story calendar and rent on the Kalends.
    if (!q.recollection && q.day > p.day) {
      const before = monthOf(p.day)
      p.day = q.day
      if (p.done.has('1.8')) {
        if (rentLevelMonth === null) rentLevelMonth = before
        const months = monthOf(p.day) - rentLevelMonth
        for (let i = 0; i < months; i++) spend('rent', p.done.has('9.4') ? 60 : p.dignitas >= 60 ? 20 : 5)
        rentLevelMonth = monthOf(p.day)
      }
    }
    buyGear()
    p.log.push(q.id)
  }
  const end = lv(p)
  return {
    chosen,
    profile: profileName,
    ok: p.done.has('9.8'),
    reachedCapstone: dignitasAtCapstone !== null,
    quests: p.done.size,
    extras,
    questHours: questMin / 60,
    trainHours: trainH,
    totalHours: questMin / 60 + trainH,
    hoursAtCapstone,
    trainedBy,
    dignitasAtCapstone,
    dignitasEnd: p.dignitas,
    levelsAtCapstone,
    levels: end,
    totalLevel: SKILLS.reduce((a, k) => a + end[k], 0),
    combat: combatLevel(end),
    totalXp: SKILLS.reduce((a, k) => a + p.xp[k], 0),
    money,
    gearTiers: Math.max(...gearOwned),
    gearWaits,
    order: p.log,
  }
}

export function simulateAll(data = loadData()) {
  const out = []
  for (const c of combos()) for (const prof of Object.keys(PROFILES)) out.push(simulateRoute(data, c, prof))
  return out
}

// ---------------------------------------------------------------- M1 slice
export const SLICE = ['TUT', '1.1', '3.3', '1.2', 'RUB', '1.3', '3.4']
// Side play after each beat, in minutes, for the "typical" player (none: straight through the story;
// keen: twice the typical amount).
export const SIDE = {
  TUT: { rivals: 4, jobs: 2 },
  '1.1': { witnesses: 2, jobs: 2 },
  '3.3': { rivals: 3 },
  '1.2': { jobs: 2 },
  RUB: { feud: 5 },
  '1.3': { rivals: 4 },
}
// A deterministic random stream (same generator as foes.js seeded()).
function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
let game = null
async function loadGame() {
  if (game) return game
  const [g, b, k, j, w, lem] = await Promise.all([
    import('../src/game/game.js'),
    import('../src/arena/brawl.js'),
    import('../src/player/kit.js'),
    import('../src/quests/jobs.js'),
    import('../src/city/world.js'),
    import('../src/arena/lemures-data.js'),
  ])
  game = { fresh: g.fresh, healing: g.healing, fighter: b.fighter, strike: b.strike, drop: k.drop, collect: k.collect, equipment: k.equipment, jobs: j.jobs, turf: w.turf, lem }
  return game
}
// Wear the best piece per slot (by a simple score).
function wearBest(G, s) {
  const score = (it) => (it.accuracy || 0) + (it.defence || 0) + 3 * (it.hit || 0) + (it.block || 0) / 2 + (it.max || 0)
  for (const id of s.kit.owned) {
    const it = G.equipment[id]
    if (id === 'sling') continue // melee player in the slice
    const cur = G.equipment[s.kit[it.slot]]
    if (!cur || score(it) > score(cur)) s.kit[it.slot] = id
  }
}
// One street rival fight, using field.js's numbers: rival stats by level and level gap, blows every 600 ms tick,
// Lucius on his weapon's cycle and the rival every 3 ticks; he starts every fight on full health (field.js engage).
// Returns seconds and whether he won.
function rivalFight(G, s, e, random) {
  const L = levelOf(s.xp.Brawling)
  const you = G.fighter(s)
  const gap = Math.max(0, e.level - L - 1)
  const max = 4 + 2 * e.level + gap * 3
  const foe = { hp: max, max, accuracy: 8 + e.level + gap * 4, defence: 5 + e.level + gap * 2, hit: 2 + Math.floor(e.level / 2) + gap * 2 }
  let hp = you.max,
    tick = 0
  while (foe.hp > 0 && hp > 0 && tick < 500) {
    tick++
    if ((tick - 1) % you.speed === 0) {
      const d = Math.min(foe.hp, G.strike(you, foe, random))
      foe.hp -= d
      s.xp.Brawling += 2 * d
    }
    if (foe.hp > 0 && tick % 3 === 0) hp -= Math.min(hp, G.strike(foe, you, random))
  }
  return { seconds: tick * 0.6, won: foe.hp <= 0 }
}
// Rival side play in real time. Each zone has two rivals (levels L and L+1, about 9 m apart; world.js turf) and a
// few street spots sit close to some zones (the Amphora yard by the Salt quay, the Subura lanes by the Subura). A
// collected purse puts its rival to rest for 30 s (kit.js collect), so he works a cluster: the strongest zone at or
// below his level plus every rival within `cluster` m of it that is at most one level above him, walking between
// them at Lucius's 4.2 m/s (2 s to engage, 2 s to pick up the purse), and waits when all of them are resting.
export const SIDE_RATES = { jobSeconds: 75, witnessSeconds: 60, feudStopSeconds: 75, walk: 4.2, engage: 2, collect: 2, rest: 30, lost: 20, cluster: 30 }
const ROADS = ['North road', 'Esquiline road']
function rivalCluster(G, L) {
  const home = G.turf
    .filter((x) => !x.street && !ROADS.includes(x.name) && x.level <= Math.max(1, L) && x.key % 2 === 0)
    .sort((a, b) => b.level - a.level)[0]
  const zone = { x: home.x + 4, z: home.z + 2, name: home.name }
  const near = G.turf.filter((x) => !ROADS.includes(x.name) && x.level <= Math.max(1, L) + 1 && Math.hypot(x.x - zone.x, x.z - zone.z) <= SIDE_RATES.cluster)
  return { zone, near }
}
function sidePlay(G, s, kind, minutes, random, tally) {
  let t = minutes * 60
  if (kind === 'rivals') {
    // A quest sits between two bouts of side play, so every rival is back by the start of each one.
    const R = SIDE_RATES
    const ready = {}
    let clock = 0,
      at = null
    while (clock < t) {
      const { zone, near } = rivalCluster(G, levelOf(s.xp.Brawling))
      if (!at || Math.hypot(at.x - zone.x, at.z - zone.z) > R.cluster + 10) {
        if (at) clock += Math.hypot(at.x - zone.x, at.z - zone.z) / R.walk
        at = { x: zone.x, z: zone.z }
      }
      const free = near
        .filter((e) => (ready[e.key] || 0) <= clock)
        .sort((a, b) => b.level - a.level || Math.hypot(a.x - at.x, a.z - at.z) - Math.hypot(b.x - at.x, b.z - at.z))
      if (!free.length) {
        const next = Math.min(...near.map((e) => ready[e.key] || 0))
        tally.waited += next - clock
        clock = next
        continue
      }
      const e = free[0]
      clock += Math.hypot(e.x - at.x, e.z - at.z) / R.walk + R.engage
      at = { x: e.x, z: e.z }
      const f = rivalFight(G, s, e, random)
      clock += f.seconds
      tally.fightSeconds += f.seconds
      if (f.won) {
        G.drop(s.kit, e, random)
        const before = s.gold
        G.collect(s, e, 0)
        delete s.kit.fallen[e.key]
        clock += R.collect
        ready[e.key] = clock + R.rest
        tally.kills++
        tally.gold += s.gold - before
        wearBest(G, s)
      } else {
        tally.losses++
        clock += R.lost
      }
    }
  } else if (kind === 'jobs') {
    const ids = Object.keys(G.jobs)
    while (t > 0) {
      const j = G.jobs[ids[tally.jobs++ % ids.length]]
      s.xp[j[3]] = (s.xp[j[3]] || 0) + 6
      s.gold += j[4]
      tally.gold += j[4]
      t -= SIDE_RATES.jobSeconds
    }
  } else if (kind === 'witnesses') {
    while (t > 0) {
      tally.witnesses++
      s.xp.Oratory += 8
      const d = 6 + (tally.witnesses % 4 === 0 ? 30 : 0)
      s.gold += d
      tally.gold += d
      t -= SIDE_RATES.witnessSeconds
    }
  } else if (kind === 'feud') {
    // streets.js: a street stop pays Streetwise 16 + 4 per objective (about 3) and Brawling 10 + 3 per blow
    // (about 5); two stops in eight are seal puzzles (Scribing 30, Streetwise 16). Pay ~ Streetwise level + 8.
    while (t > 0) {
      const puzzle = tally.feudStops % 8 === 3 || tally.feudStops % 8 === 7
      tally.feudStops++
      if (puzzle) {
        s.xp.Scribing += 30
        s.xp.Streetwise += 16
      } else {
        s.xp.Streetwise += 28
        s.xp.Brawling += 25
      }
      const d = levelOf(s.xp.Streetwise) + 8
      s.gold += d
      tally.gold += d
      t -= SIDE_RATES.feudStopSeconds
    }
  }
}
// side: 'none' | 'typical' | 'keen'. opts.crew: the Open Door crew choice, 'brawling' (fight Ursus: Brawling 150) or
// 'oratory' (talk them down: Oratory 150; ink-view.js red-crew). opts.train: extra minutes of rivals just before 3.4.
// opts.buy: a Titus item bought at the door of 3.4 if the purse allows (main.js buyKit has no level check).
export async function simulateSlice(data = loadData(), side = 'typical', seed = 7, { crew = 'brawling', train = 0, buy = null } = {}) {
  const G = await loadGame()
  const random = rng(seed)
  const s = G.fresh()
  for (const k of SKILLS) s.xp[k] = s.xp[k] || 0
  // The tutorial hands over a parma and two flatbreads (tutorial.js advanceLesson 'fight').
  s.kit.owned.push('parma')
  s.kit.shield = 'parma'
  s.bag.bread = 2
  const tally = { kills: 0, losses: 0, jobs: 0, witnesses: 0, feudStops: 0, gold: 0, waited: 0, fightSeconds: 0 }
  const beats = []
  let minutes = 0
  const snap = (id, when) => {
    const L = lv({ xp: s.xp })
    return {
      beat: id,
      when,
      minutes: Math.round(minutes),
      levels: L,
      combat: combatLevel(L),
      fighter: G.fighter(s),
      kit: Object.fromEntries(['weapon', 'armour', 'head', 'shield', 'hands', 'cape', 'legs', 'feet'].map((k) => [k, s.kit[k] || ''])),
      gold: s.gold,
      bag: { ...s.bag },
    }
  }
  const mult = side === 'none' ? 0 : side === 'keen' ? 2 : 1
  for (const id of SLICE) {
    const q = data.byId[id]
    // Requirements check at the door.
    const L = lv({ xp: s.xp })
    const unmet = Object.entries(q.reqSkills).filter(([k, n]) => L[k] < n)
    const at = snap(id, 'start')
    at.unmet = unmet
    if (id === '3.4') {
      // The rite comes first; its Pietas lands before the boss phase.
      at.pietasAtBoss = levelOf(s.xp.Pietas + (q.inquest.Pietas || 0))
      at.vowJupiter = at.pietasAtBoss >= data.vows.jupiter.level
    }
    if (id === '3.4' && train) {
      at.trained = train
      sidePlay(G, s, 'rivals', train, random, tally)
      minutes += train
      Object.assign(at, snap(id, 'start'), { unmet, pietasAtBoss: at.pietasAtBoss, vowJupiter: at.vowJupiter, trained: train })
    }
    if (id === '3.4' && buy && s.gold >= G.equipment[buy].cost) {
      s.gold -= G.equipment[buy].cost
      s.kit.owned.push(buy)
      s.kit[G.equipment[buy].slot] = buy
      Object.assign(at, snap(id, 'start'), { unmet, pietasAtBoss: at.pietasAtBoss, vowJupiter: at.vowJupiter, bought: buy })
    }
    beats.push(at)
    minutes += q.minTypical
    for (let [k, x] of Object.entries(q.inquest)) {
      if (id === '1.3' && k === 'Brawling' && crew === 'oratory') k = 'Oratory'
      s.xp[k] += x
    }
    for (const [k, x] of Object.entries(q.award)) s.xp[k] += x
    s.gold += q.denarii
    if (mult && SIDE[id])
      for (const [kind, m] of Object.entries(SIDE[id])) {
        sidePlay(G, s, kind, m * mult, random, tally)
        minutes += m * mult
      }
  }
  beats.push(snap('end', 'after 3.4'))
  return { side, crew, train, beats, tally, minutes, state: s }
}

// ---------------------------------------------------------------- the Lemures (boss 2), from the game's own fight
// No model of our own: each fight is lemures-data.js simulate(), the seeded bot that plays the real localLemures()
// (rite rhythm at the 1100 ms beat, 9 actions per banishing, grabs with their telegraphs, +1 HP per banishing, the
// chief on brawl.js strike()) with the hero from brawl.js fighter() and his Pietas at the boss, Vow to Jupiter made.
// The bot never eats, so these odds leave out his food (the household's 2 flatbreads and what he carries): a floor.
export const LEMURES_PROFILES = [
  { id: 'typical', side: 'typical', label: 'typical side play' },
  { id: 'keen', side: 'keen', label: 'keen side play' },
  { id: 'none', side: 'none', label: 'no side play' },
  { id: 'none+5', side: 'none', train: 5, label: 'no side play, 5 min of rivals first' },
  { id: 'none+10', side: 'none', train: 10, label: 'no side play, 10 min of rivals first' },
  { id: 'none+20', side: 'none', train: 20, label: 'no side play, 20 min of rivals first' },
  { id: 'oratory', side: 'none', crew: 'oratory', label: 'Oratory only (talks the crew down, no side play)' },
  { id: 'oratory+10', side: 'none', crew: 'oratory', train: 10, label: 'Oratory only, 10 min of rivals first' },
  { id: 'typical-oratory', side: 'typical', crew: 'oratory', label: 'typical side play, talks the crew down' },
  { id: 'typical+gladius', side: 'typical', buy: 'gladius', label: 'typical, buys the tier-3 gladius from Titus (420 d)' },
]
export async function lemuresPlayer(data, pr) {
  const r = await simulateSlice(data, pr.side, 7, { crew: pr.crew, train: pr.train, buy: pr.buy })
  const b = r.beats.find((x) => x.beat === '3.4')
  return { ...pr, combat: b.combat, levels: b.levels, pietas: b.pietasAtBoss, vow: b.vowJupiter, gold: b.gold, hero: b.fighter, bought: b.bought, minutes: b.minutes }
}
export async function lemuresOdds(data = loadData(), runs = 300, { skill = 'decent', profiles = LEMURES_PROFILES } = {}) {
  const G = await loadGame()
  const out = []
  for (const pr of profiles) {
    const p = await lemuresPlayer(data, pr)
    let wins = 0
    const ms = [],
      hp = []
    for (let i = 0; i < runs; i++) {
      const f = G.lem.simulate({ hero: p.hero, strike: G.strike, seed: 1 + i, skill: G.lem.players[skill], pietas: p.pietas, vow: p.vow ? 'jupiter' : null })
      if (f.won) {
        wins++
        ms.push(f.ms)
        hp.push(f.hp)
      }
    }
    ms.sort((a, b) => a - b)
    out.push({ ...p, skill, win: wins / runs, seconds: ms.length ? ms[ms.length >> 1] / 1000 : 0, hpLeft: hp.length ? hp.reduce((a, b) => a + b, 0) / hp.length : 0 })
  }
  return out
}
// Try chief numbers (lemures-data.js tune(), restored afterwards) against the slice players. Used only to recommend.
export async function lemuresTry(data, patch, runs = 200, ids = ['typical', 'none', 'none+10', 'oratory']) {
  const G = await loadGame()
  const keep = structuredClone(G.lem.lemures)
  G.lem.tune(patch)
  try {
    return await lemuresOdds(data, runs, { profiles: LEMURES_PROFILES.filter((p) => ids.includes(p.id)) })
  } finally {
    for (const k of Object.keys(keep)) G.lem.lemures[k] = keep[k]
  }
}

// Hours of solo kills (plus a minute to reset) until bad-luck protection guarantees a boss's rarest unique.
export function bossPity(data = loadData()) {
  return Object.values(data.bosses)
    .filter((b) => /:\d/.test(b.uniques))
    .map((b) => {
      const worst = Math.max(...Object.values(pairs(b.uniques)).filter(Number.isFinite))
      const kills = worst * Number(b.pity_factor)
      return { id: b.id, worst, kills, hours: (kills * (Number(b.solo_minutes) + 1)) / 60 }
    })
}

// ---------------------------------------------------------------- reports
const fmt = (n, d = 1) => (n === null || n === undefined ? '-' : Number(n).toFixed(d))
export function summarise(results) {
  const by = {}
  for (const r of results) (by[r.profile] ||= []).push(r)
  const out = {}
  for (const [k, rs] of Object.entries(by)) {
    const pick = (f) => rs.map(f)
    const stat = (xs) => ({ min: Math.min(...xs), max: Math.max(...xs), mean: xs.reduce((a, b) => a + b, 0) / xs.length })
    out[k] = {
      routes: rs.length,
      ok: rs.filter((r) => r.ok).length,
      questHours: stat(pick((r) => r.questHours)),
      trainHours: stat(pick((r) => r.trainHours)),
      totalHours: stat(pick((r) => r.totalHours)),
      dignitas: stat(pick((r) => r.dignitasAtCapstone)),
      combat: stat(pick((r) => r.combat)),
      totalLevel: stat(pick((r) => r.totalLevel)),
      income: stat(pick((r) => r.money.income)),
      sinks: stat(pick((r) => r.money.sinks)),
      minBalance: Math.min(...pick((r) => r.money.min)),
    }
  }
  return out
}
export async function report(data = loadData()) {
  const results = simulateAll(data)
  const all = Object.keys(PROFILES).map((p) => simulateRoute(data, Object.keys(SERIES), p, { all: true }))
  const slices = {}
  for (const side of ['none', 'typical', 'keen']) slices[side] = await simulateSlice(data, side)
  slices['oratory-only'] = await simulateSlice(data, 'none', 7, { crew: 'oratory' })
  const lemures = await lemuresOdds(data, 300)
  const weak = await lemuresOdds(data, 300, { skill: 'weakHands', profiles: LEMURES_PROFILES.filter((p) => ['typical', 'keen', 'none+10'].includes(p.id)) })
  lemures.push(...weak)
  return { results, summary: summarise(results), all, slices, lemures, pity: bossPity(data) }
}
function markdown(r) {
  const L = []
  L.push('## Summary by profile (35 routes each)\n')
  L.push('| Profile | Routes reaching 9.8 | Quest h | Training h (min-max) | Total h | Dignitas at 9.1 | Combat at end | Income d | Sinks d | Lowest balance |')
  L.push('|---|---|---|---|---|---|---|---|---|---|')
  for (const [k, s] of Object.entries(r.summary))
    L.push(`| ${k} | ${s.ok}/${s.routes} | ${fmt(s.questHours.min)}-${fmt(s.questHours.max)} | ${fmt(s.trainHours.min)}-${fmt(s.trainHours.max)} | ${fmt(s.totalHours.min)}-${fmt(s.totalHours.max)} | ${s.dignitas.min}-${s.dignitas.max} | ${s.combat.min}-${s.combat.max} | ${fmt(s.income.min, 0)}-${fmt(s.income.max, 0)} | ${fmt(s.sinks.min, 0)}-${fmt(s.sinks.max, 0)} | ${fmt(s.minBalance, 0)} |`)
  L.push('\n## Every route (typical profile)\n')
  L.push('| Series | Quest h | Train h | Total h | Dignitas at 9.1 | Extra quests for Dignitas | Scr/Str/Ora/Bra at 9.1 | Combat end | Income / sinks d |')
  L.push('|---|---|---|---|---|---|---|---|---|')
  for (const x of r.results.filter((x) => x.profile === 'typical')) {
    const c = x.levelsAtCapstone || {}
    L.push(`| ${x.chosen.join(' + ')} | ${fmt(x.questHours)} | ${fmt(x.trainHours)} | ${fmt(x.totalHours)} | ${x.dignitasAtCapstone} | ${x.extras.join(' ') || '-'} | ${c.Scribing}/${c.Streetwise}/${c.Oratory}/${c.Brawling} | ${x.combat} | ${fmt(x.money.income, 0)} / ${fmt(x.money.sinks, 0)} |`)
  }
  L.push('\n## All quests ("Dignitas cape")\n')
  for (const a of r.all) L.push(`- ${a.profile}: ${a.ok ? 'complete' : 'STUCK ' + a.stuck}, ${a.quests} quests, ${fmt(a.questHours)} h quests + ${fmt(a.trainHours)} h training = ${fmt(a.totalHours)} h, Dignitas ${a.dignitasEnd}, total level ${a.totalLevel}, combat ${a.combat}`)
  L.push('\n## The M1 slice\n')
  L.push('| Beat | Side play | Minutes in | Brawling | Pietas | Scribing | Streetwise | Oratory | Combat | Gold | Unmet |')
  L.push('|---|---|---|---|---|---|---|---|---|---|---|')
  for (const [side, sl] of Object.entries(r.slices))
    for (const b of sl.beats)
      L.push(`| ${b.beat} ${b.when} | ${side} | ${b.minutes} | ${b.levels.Brawling} | ${b.levels.Pietas} | ${b.levels.Scribing} | ${b.levels.Streetwise} | ${b.levels.Oratory} | ${b.combat} | ${b.gold} | ${(b.unmet || []).map((u) => u.join(' ')).join(', ') || '-'} |`)
  L.push('\n## Side play (rivals with the 30 s rest, walking between them)\n')
  for (const [side, sl] of Object.entries(r.slices)) {
    const t = sl.tally
    L.push(`- ${side}: ${t.kills} kills, ${t.losses} losses, ${fmt(t.fightSeconds / 60)} min fighting, ${fmt(t.waited / 60)} min waiting for rests, ${t.gold} d from side play`)
  }
  L.push('\n## The Lemures (lemures-data.js simulate(), Vow to Jupiter; win rate / median length / HP left on a win)\n')
  L.push('| Player | Hands | Combat | Brawling | Pietas | Acc / Def / Max hit / HP / Block | Gold | Win | Length | HP left |')
  L.push('|---|---|---|---|---|---|---|---|---|---|')
  for (const x of r.lemures) {
    const h = x.hero
    L.push(`| ${x.label}${x.buy && !x.bought ? ' (cannot afford)' : ''} | ${x.skill} | ${x.combat} | ${x.levels.Brawling} | ${x.pietas} | ${h.accuracy} / ${h.defence} / ${h.hit} / ${h.max} / ${h.block} | ${x.gold} | ${Math.round(x.win * 100)}% | ${fmt(x.seconds, 0)} s | ${fmt(x.hpLeft)} |`)
  }
  L.push('\n## Bad-luck protection (hours of solo kills to the rarest unique)\n')
  for (const b of r.pity) L.push(`- ${b.id}: 1/${b.worst}, guaranteed by kill ${b.kills}, ${fmt(b.hours)} h`)
  return L.join('\n')
}

// ---------------------------------------------------------------- M2: training rates, ladders, the Ink and Wax path
// Everything below is the M2 model (docs/BUILD-PLAN-M2.md, work package W1). Data: recipes.csv (the crafting ladders
// to 20), training.csv (gathering nodes, imports and the training methods of the non-crafting skills), gear-m2.csv
// (tiers 0-3, every piece), shortcuts.csv, and the M2 rows of quests.csv.
//
//   node tools/progression-sim.js --m2      the M2 tables (markdown)
export const M2_BANDS = [
  [1, 10, 2500],
  [10, 25, 4500],
  [25, 40, 7000],
]
export const bandTarget = (L) => (M2_BANDS.find(([a, b]) => L >= a && L < b) || M2_BANDS[M2_BANDS.length - 1])[2]
// Share of the clock spent in actions when training with materials to hand (restocking, the walk to the bench).
export const EFF = 0.9
// Gathering gets 2% faster a level up to level 11 (spec: "each level speeds gathering"), then stays.
export const gatherSeconds = (base, L) => base * (1 - 0.02 * Math.min(Math.max(1, L) - 1, 10))
// Today's code, for the before/after table: main.js startWork (gather max(0.55, 1.7 - 0.14 L) s for 10 Harvest XP;
// every craft 1.15 s for 20 x recipe level), game.js visitHome (a lamp 30 Pietas XP, a tap), training.js (720 XP/h).
export const TODAY = { gather: (L) => Math.max(0.55, 1.7 - 0.14 * L), gatherXp: 10, craft: 1.15, craftXp: (lv) => 20 * lv }
const num = (v) => (v === '' || v === undefined || v === null ? null : Number(v))
export function loadM2() {
  const recipes = readCsv('recipes.csv').map((r) => ({
    ...r,
    level: Number(r.level),
    oldLevel: num(r.old_level),
    inputs: pairs(r.inputs),
    seconds: Number(r.seconds),
    xp: Number(r.xp),
    firstXp: num(r.first_xp),
    sellAs: num(r.sell_as),
    heals: num(r.heals),
  }))
  const training = readCsv('training.csv').map((r) => ({ ...r, level: Number(r.level), seconds: num(r.seconds), xp: num(r.xp), perLevel: num(r.xp_per_level) || 0, costAs: num(r.cost_as) || 0 }))
  const byKey = Object.fromEntries(recipes.map((r) => [r.key, r]))
  const nodes = Object.fromEntries(training.filter((t) => t.kind === 'gather').map((t) => [t.key, t]))
  const imports = Object.fromEntries(training.filter((t) => t.kind === 'import').map((t) => [t.key, t]))
  const methods = training.filter((t) => t.kind === 'method')
  const gear = readCsv('gear-m2.csv').map((g) => ({ ...g, tier: Number(g.tier), level: Number(g.level), titus: num(g.titus_d) }))
  const shortcuts = readCsv('shortcuts.csv').map((s) => ({ ...s, athletics: Number(s.athletics), firstXp: Number(s.first_xp), useXp: Number(s.use_xp) }))
  return { recipes, byKey, nodes, imports, methods, gear, shortcuts }
}
export const CRAFTS = ['Weaving', 'Medicine', 'Cooking', 'Pottery', 'Metalwork']
// One make of a recipe with everything it needs. sameSkill: only the recipe's own skill's intermediates are made
// (and pay XP); other skills' products, gathered goods and imports are "to hand". full: every recipe input is made
// too (for the self-sufficient loop). Returns seconds, xp by skill, bought cost (asses) and gathered goods.
export function makeChain(m, key, { full = false } = {}) {
  const r = m.byKey[key]
  const out = { seconds: r.seconds, xp: { [r.skill]: r.xp }, costAs: 0, gathered: {} }
  for (const [k, n] of Object.entries(r.inputs)) {
    const sub = m.byKey[k]
    if (sub && (full || sub.skill === r.skill)) {
      const c = makeChain(m, k, { full })
      out.seconds += n * c.seconds
      for (const [s, x] of Object.entries(c.xp)) out.xp[s] = (out.xp[s] || 0) + n * x
      out.costAs += n * c.costAs
      for (const [g, x] of Object.entries(c.gathered)) out.gathered[g] = (out.gathered[g] || 0) + n * x
    } else if (sub) {
      out.costAs += 0 // another skill's product, made in its own training
    } else if (m.imports[k]) out.costAs += n * m.imports[k].costAs
    else if (m.nodes[k]) out.gathered[k] = (out.gathered[k] || 0) + n
    else throw new Error('unknown input ' + k + ' in ' + key)
  }
  return out
}
// XP/h of one recipe made over and over with its own skill's intermediates, materials to hand (the best method).
export function craftRate(m, key) {
  const c = makeChain(m, key)
  const r = m.byKey[key]
  return { xpPerHour: (3600 * EFF * c.xp[r.skill]) / c.seconds, makesPerHour: (3600 * EFF) / c.seconds, costPerHour: ((3600 * EFF) / c.seconds) * (c.costAs / 16), chain: c }
}
// The self-sufficient loop: gather every gathered input (yield 2 a gather) and make every intermediate, at Harvest hl.
export function loopRate(m, key, hl = 10) {
  const c = makeChain(m, key, { full: true })
  const r = m.byKey[key]
  let seconds = c.seconds,
    harvest = 0
  for (const [g, n] of Object.entries(c.gathered)) {
    seconds += (n / 2) * gatherSeconds(Number(m.nodes[g].seconds), hl)
    harvest += (n / 2) * Number(m.nodes[g].xp)
  }
  const per = (3600 * EFF) / seconds
  return {
    xpPerHour: per * c.xp[r.skill],
    harvestPerHour: per * harvest,
    makesPerHour: per,
    costPerHour: (per * c.costAs) / 16,
    incomePerHour: r.sellAs ? (per * (r.sellAs - c.costAs)) / 16 : null,
    // With the proposed demand cap: Titus pays the listed price for the first DEMAND of a good in any hour, 1 as after.
    cappedIncomePerHour: r.sellAs ? (Math.min(per, DEMAND) * r.sellAs + Math.max(0, per - DEMAND) - per * c.costAs) / 16 : null,
  }
}
export const DEMAND = 20
const EXCLUDE = new Set(['shortcut', 'feud', 'seals']) // finite or incidental: never a training method
// Best training method for a skill at level L. opts.proposed: include the proposed (not yet built) methods.
export function bestMethod(m, skill, L, { proposed = true } = {}) {
  let best = { xpPerHour: 0, method: 'none' }
  const take = (xpPerHour, method) => xpPerHour > best.xpPerHour && (best = { xpPerHour, method })
  if (CRAFTS.includes(skill)) for (const r of m.recipes) if (r.skill === skill && r.level <= L) take(craftRate(m, r.key).xpPerHour, r.key)
  if (skill === 'Harvest') for (const n of Object.values(m.nodes)) if (n.level <= L) take((3600 * EFF * n.xp) / gatherSeconds(n.seconds, L), n.key)
  for (const t of m.methods)
    if (t.skill === skill && t.level <= L && !EXCLUDE.has(t.key) && (proposed || t.status !== 'proposed'))
      take(t.key === 'running' ? 720 : (3600 * EFF * (t.xp + t.perLevel * (L - t.level))) / t.seconds, t.key)
  return best
}
// Today's best rate (the gathering loop and crafting loop as the code pays now), for the before/after table.
export function todayRate(m, skill, L) {
  if (skill === 'Harvest') return (3600 * EFF * TODAY.gatherXp) / TODAY.gather(L)
  if (skill === 'Pietas') return (3600 * EFF * 30) / (1.5 + TODAY.craft + TODAY.gather(L) * 1.5) // lamp loop: gather 3 goods, fire, offer
  if (skill === 'Athletics') return 720
  if (!CRAFTS.includes(skill)) return null
  let best = 0
  for (const r of m.recipes)
    if (r.skill === skill && r.status === 'existing' && r.oldLevel <= L) {
      const c = makeChain(m, r.key, { full: true })
      const makes = Object.values(c.xp).length // crafts in the chain (rough: one per skill touched)
      let s = TODAY.craft * Math.max(1, makes)
      for (const [g, n] of Object.entries(c.gathered)) s += (n / 2) * TODAY.gather(L)
      best = Math.max(best, (3600 * EFF * TODAY.craftXp(r.oldLevel)) / s)
    }
  return best
}
// Mean best XP/h over a band of levels [a, b).
export function bandRate(m, skill, a, b, opts) {
  let s = 0
  for (let L = a; L < b; L++) s += bestMethod(m, skill, L, opts).xpPerHour
  return s / (b - a)
}
// Hours of best-method training from xp to target at `share` of the best rate; rates(L) overrides the method.
export function m2TrainHours(m, skill, xp, target, share = 1, { rates = null, proposed = true } = {}) {
  let h = 0
  while (xp < target) {
    const L = levelOf(xp),
      next = Math.min(target, L >= CAP ? target : TOTAL[L + 1])
    const r = (rates?.(L) ?? bestMethod(m, skill, L, { proposed }).xpPerHour) * share
    if (!(r > 0)) return Infinity
    h += (next - xp) / r
    xp = next
  }
  return h
}

// Hours and imports (denarii) to take a skill from level `from` to `to` with the best method at each level.
export function ladderCost(m, skill, from = 1, to = 20) {
  let hours = 0,
    denarii = 0
  for (let L = from; L < to; L++) {
    const b = bestMethod(m, skill, L)
    const h = (TOTAL[L + 1] - TOTAL[L]) / b.xpPerHour
    hours += h
    if (m.byKey[b.method]) denarii += craftRate(m, b.method).costPerHour * h
  }
  return { skill, hours, denarii }
}

// Brawling from the real rivals (field.js numbers, kit.js drops, the 30 s rest), from the end-of-M1 state: XP/h
// at each level from where he stands to `to`. Wears the best of what drops (no purchases).
export async function rivalLadder(data = loadData(), { side = 'typical', to = 22, seed = 11 } = {}) {
  const G = await loadGame()
  const sl = await simulateSlice(data, side)
  const s = structuredClone(sl.state)
  const random = rng(seed)
  const tally = { kills: 0, losses: 0, jobs: 0, witnesses: 0, feudStops: 0, gold: 0, waited: 0, fightSeconds: 0 }
  const rates = {}
  let minutes = 0
  while (levelOf(s.xp.Brawling) < to && minutes < 2000) {
    const L = levelOf(s.xp.Brawling),
      x0 = s.xp.Brawling
    sidePlay(G, s, 'rivals', 2, random, tally)
    minutes += 2
    const per = ((s.xp.Brawling - x0) / 2) * 60
    rates[L] = rates[L] ? (rates[L] + per) / 2 : per
  }
  return { rates, minutes, gold: tally.gold, kills: tally.kills, losses: tally.losses, goldPerHour: (tally.gold / minutes) * 60, kit: Object.fromEntries(['weapon', 'armour', 'head', 'shield', 'hands', 'cape', 'legs', 'feet'].map((k) => [k, s.kit[k] || ''])) }
}

// The M2 path from the end of M1. Story content in M2 (story-date order): Ink and Wax 1.4-1.8, The Hearth 3.1-3.2,
// The Muster Line (needed by 1.7), the grain story and the twelve Feud chapters (Act I, open after the slice).
export const M2_PATH = ['3.1', 'F1', '6.1', 'G', 'F2', 'F3', '1.4', 'F4', 'F5', '1.5', 'F6', '3.2', 'F7', 'F8', 'F9', 'F10', '1.6', 'F11', 'F12', '1.7', '1.8']
// If the two proposed training methods (copy desk, auctions) are not built, these gates replace the spec's.
export const FALLBACK_GATES = { '1.6': { Scribing: 16 }, '1.7': { Scribing: 22, Streetwise: 24 } }
export const M2_SERIES = ['1.4', '1.5', '1.6', '1.7', '1.8', '3.1', '3.2', '6.1']
// rate: share of the best training rate; side: minutes of side play per quest minute (half rivals, half odd jobs
// and street events); run: share of quest and side minutes spent running (Athletics trickle, 12 XP/min at most).
export const M2_PROFILES = {
  efficient: { rate: 1, pace: (q) => q.minLow, side: 0, run: 0.5 },
  typical: { rate: 0.8, pace: (q) => q.minTypical, side: 0.15, run: 0.4 },
  low: { rate: 0.6, pace: (q) => q.minTypical * 1.2, side: 0.1, run: 0.3 },
}
// The Eight Addresses (F3 story flow, not in quests.csv): Streetwise 5 x 40 + 200, about 20 minutes.
const EIGHT = { xp: { Streetwise: 400 }, minutes: 20 }
export async function simulateM2(data = loadData(), m = loadM2(), profileName = 'typical', opts = {}) {
  const { feud = true, feudAwards = true, proposed = true, brawl = null, gates = {}, start = 'typical' } = opts
  const prof = M2_PROFILES[profileName]
  const sl = await simulateSlice(data, start)
  const xp = { ...sl.state.xp }
  for (const k of SKILLS) xp[k] = xp[k] || 0
  for (const [k, x] of Object.entries(EIGHT.xp)) xp[k] += x
  const L = (k) => levelOf(xp[k])
  const rivals = brawl || ((lv) => bandTarget(lv) * 1.2)
  let gold = sl.state.gold
  const t = { quest: 0, series: 0, feud: 0, side: 0, train: 0 },
    trained = {},
    beats = []
  const path = M2_PATH.filter((id) => feud || !/^F([2-9]|1\d)$/.test(id))
  const gateOf = (q) => ({ ...q.reqSkills, ...(gates[q.id] || {}) })
  // An introduction (spec 7.4: minor 500 XP for a skill at 10, good 2,000 at 25, great 6,000 at 40) goes to the
  // skill furthest short of a gate still ahead, else the quest's own skill; if no skill is high enough it is held
  // (a letter of introduction kept until one is) and not counted here.
  const intro = (q, i) => {
    const [amount, min] = INTRO[q.intros[i]]
    const ahead = path.slice(path.indexOf(q.id) + 1).map((id) => gateOf(data.byId[id]))
    let best = null
    for (const g of ahead) for (const [k, n] of Object.entries(g)) if (L(k) >= min && xp[k] < xpFor(n) && (!best || xpFor(n) - xp[k] > best[1])) best = [k, xpFor(n) - xp[k]]
    const k = best?.[0] || Object.keys(q.award).find((s) => L(s) >= min)
    if (!k) return 'held'
    xp[k] += amount
    return k
  }
  const side = (minutes) => {
    if (!minutes) return
    t.side += minutes
    xp.Brawling += (rivals(L('Brawling')) * minutes) / 2 / 60
    for (const [k, share] of [['Streetwise', 0.4], ['Oratory', 0.3], ['Scribing', 0.3]]) xp[k] += (600 * share * minutes) / 2 / 60
    gold += (60 * minutes) / 60
    xp.Athletics += 12 * prof.run * minutes
  }
  for (const id of path) {
    const q = data.byId[id]
    // Train whatever the gates still ask for.
    const unmet = {}
    for (const [k, n] of Object.entries(gateOf(q))) {
      if (xp[k] >= xpFor(n)) continue
      const h = m2TrainHours(m, k, xp[k], xpFor(n), prof.rate, { proposed, rates: k === 'Brawling' ? rivals : null })
      unmet[k] = { from: L(k), to: n, hours: h }
      t.train += h * 60
      trained[k] = (trained[k] || 0) + h
      xp[k] = xpFor(n)
    }
    const at = { id, levels: Object.fromEntries(SKILLS.map((k) => [k, L(k)])), unmet, minutesIn: Math.round(t.quest + t.side + t.train + sl.minutes + EIGHT.minutes), gold: Math.round(gold) }
    beats.push(at)
    const min = prof.pace(q)
    t.quest += min
    if (M2_SERIES.includes(id)) t.series += min
    else t.feud += min
    for (const [k, x] of Object.entries(q.inquest)) xp[k] += x
    if (!/^F/.test(id) || feudAwards) for (const [k, x] of Object.entries(q.award)) xp[k] += x
    at.intro = q.intros.map((_, i) => intro(q, i))
    xp.Athletics += 12 * prof.run * min
    gold += q.denarii
    side(min * prof.side)
  }
  const end = Object.fromEntries(SKILLS.map((k) => [k, L(k)]))
  const total = t.quest + t.side + t.train
  return { profile: profileName, opts, beats, end, xp, gold: Math.round(gold), minutes: t, trained, total, trainShare: t.train / total, seriesHours: t.series / 60, hours: total / 60, startMinutes: sl.minutes + EIGHT.minutes }
}
// Hours of Athletics training (laps, then the Campus course) from the M2 end level to each shortcut.
export function shortcutHours(m, xpNow, share = 0.8) {
  return m.shortcuts.map((s) => ({ ...s, hours: m2TrainHours(m, 'Athletics', xpNow, xpFor(s.athletics), share) }))
}
// Every crafting/gathering/training skill: best-method XP/h by band, today and proposed.
export function m2RateTable(m) {
  const rows = []
  for (const skill of [...CRAFTS, 'Harvest', 'Athletics', 'Pietas', 'Scribing', 'Oratory', 'Streetwise']) {
    const row = { skill }
    for (const [a, b] of [
      [1, 10],
      [10, 20],
      [20, 25],
    ]) {
      row[`${a}-${b}`] = Math.round(bandRate(m, skill, a, b))
      let s = 0,
        n = 0
      for (let L = a; L < b; L++) {
        const r = todayRate(m, skill, L)
        if (r !== null) (s += r), n++
      }
      row[`today ${a}-${b}`] = n ? Math.round(s / n) : null
    }
    rows.push(row)
  }
  return rows
}
export async function m2Report(data = loadData(), m = loadM2()) {
  const ladder = await rivalLadder(data, { to: 24 })
  const brawl = (lv) => ladder.rates[lv] ?? ladder.rates[Math.max(...Object.keys(ladder.rates).map(Number))]
  const runs = {}
  for (const p of Object.keys(M2_PROFILES)) runs[p] = await simulateM2(data, m, p, { brawl })
  const variants = {
    'typical, no copy desk': await simulateM2(data, m, 'typical', { brawl, proposed: false }),
    'typical, no Feud chapter awards': await simulateM2(data, m, 'typical', { brawl, feudAwards: false }),
    'typical, skips Feud ch. 2-12': await simulateM2(data, m, 'typical', { brawl, feud: false }),
    'typical, 1.7 Scribing 26 (option)': await simulateM2(data, m, 'typical', { brawl, gates: { '1.7': { Scribing: 26 } } }),
    'typical, no new methods, fallback gates (1.6 Scribing 16; 1.7 Scribing 22, Streetwise 24)': await simulateM2(data, m, 'typical', { brawl, proposed: false, gates: FALLBACK_GATES }),
    'efficient, no new methods, fallback gates': await simulateM2(data, m, 'efficient', { brawl, proposed: false, gates: FALLBACK_GATES }),
  }
  const rates = m2RateTable(m)
  const recipes = m.recipes.map((r) => {
    const c = craftRate(m, r.key),
      l = loopRate(m, r.key)
    return { ...r, xpPerHour: Math.round(c.xpPerHour), costPerHour: Math.round(c.costPerHour), loopXp: Math.round(l.xpPerHour), loopHarvest: Math.round(l.harvestPerHour), income: l.incomePerHour === null ? null : Math.round(l.incomePerHour), capped: l.cappedIncomePerHour === null ? null : Math.round(l.cappedIncomePerHour), chainCostAs: c.chain.costAs }
  })
  const shortcuts = Object.fromEntries(Object.entries(runs).map(([p, r]) => [p, shortcutHours(m, r.xp.Athletics, M2_PROFILES[p].rate)]))
  const ladders = [...CRAFTS, 'Harvest', 'Athletics', 'Pietas', 'Scribing'].map((k) => ladderCost(m, k))
  return { ladder, runs, variants, rates, recipes, shortcuts, ladders }
}
function m2Markdown(r) {
  const L = []
  L.push('## Best-method XP/h by band (proposed; today in brackets)\n')
  L.push('| Skill | 1-10 | 10-20 | 20-25 |')
  L.push('|---|---|---|---|')
  for (const x of r.rates) L.push(`| ${x.skill} | ${x['1-10']}${x['today 1-10'] ? ' (' + x['today 1-10'] + ')' : ''} | ${x['10-20']}${x['today 10-20'] ? ' (' + x['today 10-20'] + ')' : ''} | ${x['20-25']} |`)
  L.push('\n## Level 1 to 20 with the best method (hours at 100%, imports bought)\n')
  for (const x of r.ladders) L.push(`- ${x.skill}: ${fmt(x.hours)} h, ${fmt(x.denarii, 0)} d of imports`)
  L.push('\n## Recipes: XP/h with materials to hand, cost of imports per hour, the self-sufficient loop\n')
  L.push('| Skill | Recipe | Level | Seconds | XP | XP/h | Imports d/h | Loop XP/h (+Harvest) | Loop income d/h (capped) |')
  L.push('|---|---|---|---|---|---|---|---|---|')
  for (const x of r.recipes) L.push(`| ${x.skill} | ${x.name} | ${x.level} | ${x.seconds} | ${x.xp} | ${x.xpPerHour} | ${x.costPerHour} | ${x.loopXp} (+${x.loopHarvest}) | ${x.income ?? '-'}${x.capped !== null ? ' (' + x.capped + ')' : ''} |`)
  L.push('\n## Brawling on the real rivals from the end of M1 (XP/h by level)\n')
  L.push(Object.entries(r.ladder.rates).map(([k, v]) => `${k}: ${Math.round(v)}`).join(' · ') + ` · ${r.ladder.minutes} min to 24, ${r.ladder.kills} kills, ${r.ladder.losses} losses, ${Math.round(r.ladder.goldPerHour)} d/h`)
  const run = (name, x) => {
    L.push(`\n### ${name}: ${fmt(x.hours)} h (quests ${fmt(x.minutes.quest / 60)} h, of which series ${fmt(x.seriesHours)} h; side play ${fmt(x.minutes.side / 60)} h; training ${fmt(x.minutes.train / 60)} h = ${Math.round(x.trainShare * 100)}%)\n`)
    L.push('Trained: ' + (Object.entries(x.trained).map(([k, h]) => `${k} ${fmt(h * 60, 0)} min`).join(', ') || 'nothing') + ` · gold at the end ${x.gold} d\n`)
    L.push('| Quest | Min in | Bra | Pie | Ath | Scr | Str | Ora | Har | Coo | Trained before | Intro to |')
    L.push('|---|---|---|---|---|---|---|---|---|---|---|---|')
    for (const b of x.beats) {
      const v = b.levels
      L.push(`| ${b.id} | ${b.minutesIn} | ${v.Brawling} | ${v.Pietas} | ${v.Athletics} | ${v.Scribing} | ${v.Streetwise} | ${v.Oratory} | ${v.Harvest} | ${v.Cooking} | ${Object.entries(b.unmet).map(([k, u]) => `${k} ${u.from}->${u.to} ${fmt(u.hours * 60, 0)} min`).join(', ') || '-'} | ${b.intro.join(', ') || '-'} |`)
    }
    const e = x.end
    L.push(`| end | | ${e.Brawling} | ${e.Pietas} | ${e.Athletics} | ${e.Scribing} | ${e.Streetwise} | ${e.Oratory} | ${e.Harvest} | ${e.Cooking} | | |`)
  }
  L.push('\n## The M2 path')
  for (const [k, x] of Object.entries(r.runs)) run(k, x)
  for (const [k, x] of Object.entries(r.variants)) run(k, x)
  L.push('\n## Shortcuts: hours of Athletics training from the M2 end level\n')
  L.push('| Shortcut | Athletics | ' + Object.keys(r.shortcuts).join(' | ') + ' |')
  L.push('|---|---|' + Object.keys(r.shortcuts).map(() => '---').join('|') + '|')
  const first = Object.values(r.shortcuts)[0]
  first.forEach((s, i) => L.push(`| ${s.name} | ${s.athletics} | ` + Object.values(r.shortcuts).map((a) => fmt(a[i].hours * 60, 0) + ' min').join(' | ') + ' |'))
  return L.join('\n')
}

export function curveCsv() {
  const rows = curveRows()
  return ['level,total_xp,xp_for_level,hours_from_1', ...rows.map((r) => [r.level, r.total_xp, r.xp_for_level, r.hours_from_1.toFixed(2)].join(','))].join('\n') + '\n'
}

if (import.meta.url === `file://${process.argv[1]}`) {
  if (process.argv.includes('--curve')) {
    const { writeFileSync } = await import('node:fs')
    writeFileSync(new URL('curve.csv', DIR), curveCsv())
  }
  if (process.argv.includes('--m2')) {
    const r = await m2Report()
    console.log(process.argv.includes('--json') ? JSON.stringify(r, null, 1) : m2Markdown(r))
    process.exit(0)
  }
  const r = await report()
  if (process.argv.includes('--json')) {
    for (const s of Object.values(r.slices)) delete s.state
    console.log(JSON.stringify(r, null, 1))
  } else console.log(markdown(r))
}
