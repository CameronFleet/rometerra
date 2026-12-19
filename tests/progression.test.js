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
