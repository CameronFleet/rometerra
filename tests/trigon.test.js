// Trigon's rules (trigon.js), played by the hundred by thumbs of different kinds.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createTrigon, tick, tap, coming, RULES, GRADES, gradeOf } from '../src/activities/trigon.js'
const dice = (n) => () => ((n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296)
const bell = (r) => (r() + r() + r() + r() - 2) * 0.87 // about one wide
// wild: how far off his moment is, in seconds; keen: does he send it straight back to a man who isn't ready
function play(grade, seed, { wild = 0.09, keen = 0.5, lapse = 0.02 } = {}) {
  const r = dice(seed), g = createTrigon({ grade, random: dice(seed + 77) }), log = [], plan = new Map()
  let close = 9
  for (let i = 0; i < 100 * 60 && !g.over; i++) {
    log.push(...tick(g, 1 / 60))
    const mine = g.balls.filter((b) => b.state === 'air' && b.to === 0).map((b) => b.till).sort((a, b) => a - b)
    if (mine.length > 1) close = Math.min(close, mine[1] - mine[0])
    const b = coming(g)
    if (!b) continue
    const k = b.id + ':' + b.at
    if (!plan.has(k)) plan.set(k, r() < lapse ? Infinity : b.till + wild * bell(r))
    if (g.t >= plan.get(k)) tap(g, r() < keen ? b.from : 3 - b.from)
  }
  return { ...g, log, close }
}
const share = (grade, how, n = 300) => { let won = 0, secs = 0, best = 0, lost = 0; for (let i = 0; i < n; i++) { const g = play(grade, i * 991 + 5, how); won += g.over === 'won'; lost += g.over === 'lost'; secs = Math.max(secs, g.t); best += g.best } return { won: won / n, lost: lost / n, secs, best: best / n } }
test('a game always ends, within its time, and says so once', () => {
  for (let i = 0; i < 200; i++) { const g = play(i % 4, i); assert.ok(g.over && g.t <= RULES.secs + 0.1); assert.equal(g.log.filter((e) => e.type === 'over').length, 1); assert.ok(g.drops.every((d) => d <= RULES.out)) }
})
test('never two balls into his hands at once', () => { for (let i = 0; i < 300; i++) assert.ok(play(i % 4, i, { wild: 0.05 }).close > 0.4) })
test('a new thumb wins about half his first games; a practised one goes on winning, not always', () => {
  const rows = {}
  for (const [name, how] of [['clumsy', { wild: 0.2, keen: 0.4, lapse: 0.08 }], ['new', { wild: 0.13, keen: 0.5, lapse: 0.04 }], ['good', { wild: 0.08, keen: 0.85, lapse: 0.015 }], ['nobody', { lapse: 1 }]]) rows[name] = GRADES.map((_, i) => share(i, how))
  for (const [k, l] of Object.entries(rows)) console.log(k.padEnd(8), l.map((q) => `${Math.round(q.won * 100)}/${Math.round(q.lost * 100)} run ${q.best.toFixed(0)}`).join('   '))
  assert.ok(rows.new[0].won > 0.4 && rows.new[0].won < 0.8)
  assert.ok(rows.good[0].won > 0.75 && rows.good[3].won > 0.35 && rows.good[3].won < 0.85)
  assert.ok(rows.clumsy[0].won < rows.new[0].won)
  assert.equal(rows.nobody[0].won, 0)
})
test('sending it straight back, hard, pays; tapping at everything doesn’t', () => {
  assert.ok(share(1, { keen: 1, wild: 0.08 }).won > share(1, { keen: 0, wild: 0.08 }).won)
  let won = 0
  for (let i = 0; i < 100; i++) { const g = createTrigon({ random: dice(i) }); for (let n = 0; n < 5000 && !g.over; n++) { tick(g, 1 / 60); if (n % 9 === 0) tap(g, 1) } won += g.over === 'won' }
  assert.ok(won < 10, 'mashing wins ' + won)
})
test('the others get better only as he wins', () => assert.deepEqual([0, 1, 2, 3, 6, 7, 99].map(gradeOf), [0, 1, 1, 2, 2, 3, 3]))
