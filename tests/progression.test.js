// M0 exit criteria (spec section 14): every capstone route reaches the capstone, no route needs more than 20 h of
// training, income stays ahead of sinks, and the curve is the agreed one. Also checks the slice numbers M1 uses.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  loadData,
  simulateAll,
  simulateRoute,
  simulateSlice,
  lemuresOdds,
  LEMURES_PROFILES,
  bossPity,
  combos,
  TOTAL,
  CAP,
  xpFor,
  levelOf,
  curveCsv,
  SERIES,
} from '../tools/progression-sim.js'

const data = loadData()
const results = simulateAll(data)
const BANDS = { Tiro: [300, 600], Miles: [1000, 2500], Optio: [3000, 6000], Centurio: [8000, 15000], Legatus: [20000, 40000] }

test('the quest table: 79 quests, spec Dignitas per series, XP inside the tier bands', () => {
  const spec = data.quests.filter((q) => q.series !== 'act1')
  assert.equal(spec.length, 79)
  assert.equal(new Set(data.quests.map((q) => q.id)).size, data.quests.length)
  const dig = {}
  for (const q of data.quests) dig[q.series] = (dig[q.series] || 0) + q.dignitas
  assert.deepEqual(dig, {
    act1: 13, ink: 18, cross: 15, hearth: 20, bread: 20, sand: 16, road: 19, silver: 13, dead: 23, ledger: 32, atellan: 8, stand: 25,
  })
  assert.equal(Object.values(dig).reduce((a, b) => a + b), 222)
  for (const q of data.quests) {
    for (const r of q.reqQuests) if (!/^(count:|four-series)/.test(r)) assert.ok(data.byId[r], q.id + ' needs ' + r)
    if (!BANDS[q.tier]) continue
    const total = Object.values(q.award).reduce((a, b) => a + b, 0)
    assert.ok(total >= BANDS[q.tier][0] && total <= BANDS[q.tier][1], `${q.id} ${q.tier} award ${total}`)
  }
})

test('the curve: 20(L-1)^2 to level 10, then +8.5% a level, cap 60 (~253k)', () => {
  for (let L = 1; L <= 10; L++) assert.equal(TOTAL[L], 20 * (L - 1) ** 2)
  for (let L = 12; L <= CAP; L++) {
    const ratio = (TOTAL[L] - TOTAL[L - 1]) / (TOTAL[L - 1] - TOTAL[L - 2])
    assert.ok(Math.abs(ratio - 1.085) < 0.004, 'level ' + L + ' ratio ' + ratio)
  }
  assert.ok(Math.abs(TOTAL[11] - TOTAL[10] - 340 * 1.085) < 1)
  assert.ok(TOTAL[60] > 252000 && TOTAL[60] < 255000, String(TOTAL[60]))
  assert.equal(levelOf(TOTAL[60] * 2), 60)
  assert.equal(levelOf(xpFor(37) - 1), 36)
  assert.equal(readFileSync(new URL('../docs/progression/curve.csv', import.meta.url), 'utf8'), curveCsv())
})

test('all 35 four-series routes reach and finish the capstone for every profile', () => {
  assert.equal(combos().length, 35)
  assert.equal(results.length, 105)
  for (const r of results) {
    assert.ok(r.ok && r.reachedCapstone, `${r.profile} ${r.chosen} stuck at ${r.stuck}`)
    assert.ok(r.dignitasAtCapstone >= 100)
  }
  for (const p of ['efficient', 'typical', 'low']) {
    const a = simulateRoute(data, Object.keys(SERIES), p, { all: true })
    assert.ok(a.ok, 'all quests: ' + a.stuck)
    assert.equal(a.dignitasEnd, 222)
  }
})

test('no route needs more than 20 h of training (at efficient and typical rates)', () => {
  for (const r of results.filter((r) => r.profile !== 'low')) assert.ok(r.trainHours <= 20, `${r.profile} ${r.chosen} ${r.trainHours}`)
})

test('income stays ahead of sinks on every route', () => {
  for (const r of results) {
    assert.ok(r.money.income >= r.money.sinks, `${r.profile} ${r.chosen}`)
    assert.ok(r.money.min >= 0, `${r.profile} ${r.chosen} dips to ${r.money.min}`)
    assert.ok(r.gearTiers >= 4, 'buys up to the Noric tier')
  }
})

test('bad-luck protection keeps every boss unique under 20 h of kills', () => {
  for (const b of bossPity(data)) assert.ok(b.hours <= 20, b.id)
})

test('the M1 slice: requirements met without grinding, Vow to Jupiter usable at the Lemures', async () => {
  for (const side of ['none', 'typical']) {
    const r = await simulateSlice(data, side)
    for (const b of r.beats) assert.deepEqual(b.unmet || [], [], `${side} ${b.beat}`)
    const lem = r.beats.find((b) => b.beat === '3.4')
    assert.ok(lem.vowJupiter, side + ' can make the Vow to Jupiter')
  }
  const typical = await simulateSlice(data, 'typical')
  assert.ok(typical.minutes <= 180, 'slice fits in about two and a half hours')
})

test('the Lemures on the game simulate(): typical wins, no side play is a gate after 10 min of rivals, not a wall', async () => {
  const want = ['typical', 'none+10', 'oratory']
  const odds = Object.fromEntries((await lemuresOdds(data, 120, { profiles: LEMURES_PROFILES.filter((p) => want.includes(p.id)) })).map((x) => [x.id, x]))
  assert.ok(odds.typical.win >= 0.97, 'typical ' + odds.typical.win)
  assert.ok(odds.typical.seconds >= 60 && odds.typical.seconds <= 180, 'length ' + odds.typical.seconds)
  assert.ok(odds['none+10'].win >= 0.5, 'no side play + 10 min ' + odds['none+10'].win)
  assert.ok(odds.oratory.combat < 8, 'the Oratory-only player arrives under the advised combat 8')
})

test('rival side play respects the 30 s rest: no more kills than the rivals in reach can give', async () => {
  const r = await simulateSlice(data, 'keen')
  // Keen side play has 22 min of rivals; at most ~4 rivals in a cluster, each back 30 s after its purse.
  assert.ok(r.tally.kills <= 22 * 2 * 4, 'kills ' + r.tally.kills)
  assert.ok(r.tally.waited > 0, 'he waits for rivals at some point')
})

// ---------------------------------------------------------------- M2 (docs/BUILD-PLAN-M2.md, W1): the numbers for
// the ladders, the training rates and the Ink and Wax path from the end of M1.
import {
  loadM2,
  bestMethod,
  bandRate,
  craftRate,
  makeChain,
  ladderCost,
  rivalLadder,
  simulateM2,
  shortcutHours,
  CRAFTS,
  FALLBACK_GATES,
  M2_PROFILES,
} from '../tools/progression-sim.js'

const m2 = loadM2()

test('M2 ladders: every crafting skill has a recipe at 1, 5, 10, 15 and 20, each useful, inputs all resolvable', () => {
  for (const skill of CRAFTS) {
    const rs = m2.recipes.filter((r) => r.skill === skill)
    for (const L of [1, 5, 10, 15, 20]) assert.ok(rs.some((r) => r.level === L), `${skill} has a recipe at ${L}`)
    for (const r of rs) {
      assert.ok(r.use.length > 8, `${r.key} says what it is for`)
      assert.ok(r.seconds >= 3 && r.seconds <= 18 && r.xp > 0, r.key)
      makeChain(m2, r.key, { full: true }) // throws on an unknown input
    }
  }
  // Existing recipes keep their keys and their levels (the grain story needs a lamp and a stew early).
  const today = { band: 1, cloth: 2, sail: 3, tonic: 1, salve: 2, kit: 3, bread: 1, stew: 2, feast: 3, libum: 1, tablet: 1, lamp: 2, vase: 3, rivets: 1 }
  for (const [k, L] of Object.entries(today)) assert.equal(m2.byKey[k]?.level, L, k)
  // The spec's named uses (section 7.3 and the brief): food heals more, lanterns, under-armour, amphorae, seal
  // moulds, bronze to iron kit.
  const heal = (k) => m2.byKey[k].heals
  assert.ok(heal('savillum') > heal('feast') && heal('case') > heal('kit'))
  for (const k of ['lantern', 'subarmalis', 'padded', 'amphora', 'mould', 'bronzebar', 'ironbar', 'mend']) assert.ok(m2.byKey[k], k)
  for (const k of ['pugio', 'gladius', 'pilum', 'scutum', 'coolus', 'mail']) assert.equal(m2.byKey[k].level, 20, k)
})

test('M2 rates: best methods sit on the section 7.2 bands (2,500 at 1-10, 4,500 at 10-25), far below today', () => {
  for (const skill of [...CRAFTS, 'Harvest', 'Athletics', 'Pietas', 'Scribing']) {
    const early = bandRate(m2, skill, 1, 10),
      mid = bandRate(m2, skill, 10, 20)
    assert.ok(early >= 2100 && early <= 3200, `${skill} 1-10 ${early}`)
    assert.ok(mid >= 3900 && mid <= 5200, `${skill} 10-20 ${mid}`)
    for (let L = 1; L < 25; L++) {
      const r = bestMethod(m2, skill, L).xpPerHour
      assert.ok(r <= (L < 10 ? 2500 : 4500) * 1.35, `${skill} ${L}: ${r}`)
    }
    // Level 20 in about the spec's 1.9 h of focused training.
    const c = ladderCost(m2, skill)
    assert.ok(c.hours >= 1.5 && c.hours <= 2.2, `${skill} to 20: ${c.hours} h`)
  }
  // Metalwork runs on bought metal: a real sink, but within a mid-game purse.
  const metal = ladderCost(m2, 'Metalwork')
  assert.ok(metal.denarii >= 200 && metal.denarii <= 700, 'Metalwork 1-20 costs ' + metal.denarii)
  // Forging your own iron kit is the payoff: metal for the six tier-3 pieces costs a fraction of Titus's prices.
  const metalAs = ['pugio', 'gladius', 'pilum', 'scutum', 'coolus', 'mail'].reduce((a, k) => a + makeChain(m2, k, { full: true }).costAs, 0)
  const titus = m2.gear.filter((g) => g.tier === 3 && g.titus).reduce((a, g) => a + g.titus, 0)
  assert.ok(metalAs / 16 < titus / 20, `iron set ${metalAs / 16} d of metal vs ${titus} d at Titus`)
  assert.ok(craftRate(m2, 'gladius').xpPerHour > 0)
})

test('M2 gear: tiers 0-3 cover every piece, the full iron set is tier 3 at Brawling 20 with a price and a recipe', () => {
  const iron = ['mail', 'gladius', 'pugio', 'pilum', 'scutum', 'coolus']
  for (const id of iron) {
    const g = m2.gear.find((x) => x.id === id)
    assert.ok(g, id)
    assert.equal(g.tier, 3)
    assert.equal(g.level, 20)
    assert.ok(g.titus > 0 && g.recipe, id + ' has a Titus price and a Metalwork recipe')
  }
  const levels = { 0: 1, 1: 5, 2: 10, 3: 20 }
  for (const g of m2.gear) assert.equal(g.level, levels[g.tier], g.id)
  // Every tier 0-3 item in gear.js is in the table.
  const tiers = JSON.parse(readFileSync(new URL('../src/player/gear.js', import.meta.url), 'utf8').match(/export const tiers = ({[\s\S]*?})\n/)[1].replace(/(\w+):/g, '"$1":').replace(/'U'/g, '"U"').replace(/\/\/.*\n/g, '\n').replace(/,(\s*})/, '$1'))
  for (const [id, t] of Object.entries(tiers)) if (t !== 'U' && t <= 3) assert.ok(m2.gear.some((g) => g.id === id && g.tier === t), id)
})

let ladder = null
const brawl = async () => {
  ladder ||= await rivalLadder(data, { to: 24 })
  return (lv) => ladder.rates[lv] ?? ladder.rates[Math.max(...Object.keys(ladder.rates).map(Number))]
}

test('M2 path: Ink and Wax to 1.8 with the spec gates, series in 5-6 h typical, training at most 30% of the time', async () => {
  const b = await brawl()
  for (const p of Object.keys(M2_PROFILES)) {
    const r = await simulateM2(data, m2, p, { brawl: b })
    assert.ok(Number.isFinite(r.hours), p)
    assert.ok(r.trainShare <= 0.3, `${p} trains ${Math.round(r.trainShare * 100)}%`)
    // No single wall: at most ~75 min of training before any one quest (typical and efficient).
    if (p !== 'low') for (const beat of r.beats) assert.ok(Object.values(beat.unmet).reduce((a, u) => a + u.hours, 0) <= 1.25, `${p} before ${beat.id}`)
    // Spec gates are the ones played (no override).
    const g17 = r.beats.find((x) => x.id === '1.7')
    assert.ok(g17.levels.Scribing >= 28 && g17.levels.Streetwise >= 25 && g17.levels.Brawling >= 20, p + ' meets 1.7')
    assert.ok(r.beats.find((x) => x.id === '1.5').levels.Oratory >= 12)
    assert.ok(r.beats.find((x) => x.id === '1.6').levels.Scribing >= 20)
    if (p === 'typical') assert.ok(r.seriesHours >= 4.5 && r.seriesHours <= 6.5, 'series ' + r.seriesHours)
  }
})

test('M2 path without the proposed methods: the fallback gates keep it under 30% training', async () => {
  const b = await brawl()
  for (const p of ['efficient', 'typical']) {
    const r = await simulateM2(data, m2, p, { brawl: b, proposed: false, gates: FALLBACK_GATES })
    assert.ok(r.trainShare <= 0.3, `${p} ${r.trainShare}`)
  }
  // And with the spec gates it would be a wall: the reason for the copy desk and the auctions.
  const wall = await simulateM2(data, m2, 'typical', { brawl: b, proposed: false })
  assert.ok(wall.trainShare > 0.5)
})

test('M2 vows and Pietas: Mars usable from the start of M2, Apollo after Mola Salsa, without training Pietas', async () => {
  const b = await brawl()
  for (const p of Object.keys(M2_PROFILES)) {
    const r = await simulateM2(data, m2, p, { brawl: b })
    assert.ok(r.beats[0].levels.Pietas >= data.vows.mars.level)
    assert.ok(r.beats.find((x) => x.id === '1.6').levels.Pietas >= data.vows.apollo.level, p + ' Apollo after 3.2')
    assert.ok(!r.trained.Pietas)
  }
  for (const v of ['mars', 'apollo']) assert.ok(data.vows[v].offering_d >= 1 && data.vows[v].offering_d <= 6)
})

test('M2 shortcuts: Velabrum gap (6, W10: the cheapest one is reached by the end of M2) reached in M2 by everyone, the rest are goals of an hour or so, none a wall', async () => {
  const b = await brawl()
  for (const p of Object.keys(M2_PROFILES)) {
    const r = await simulateM2(data, m2, p, { brawl: b })
    const s = shortcutHours(m2, r.xp.Athletics, M2_PROFILES[p].rate)
    assert.equal(s[0].athletics, 6)
    assert.equal(s[0].hours, 0, p + ' has Athletics 6 by the end of M2')
    assert.ok(s.find((x) => x.athletics === 20).hours <= 1.5, p + ' Swim the Tiber within ~1.5 h of laps and course')
    assert.deepEqual(s.map((x) => x.athletics), [6, 15, 18, 20, 22, 25, 30])
  }
})
