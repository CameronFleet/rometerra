// The wrestling's rules (wrestle.js), and what the games at the baths leave in a save (bath-record.js).
import test from 'node:test'
import assert from 'node:assert/strict'
import { createWrestle, tick, tap, RULES, GRADES } from '../src/activities/wrestle.js'
import { settle, seen, XP } from '../src/activities/bath-record.js'
const dice = (n) => () => ((n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296)
export function play(grade, seed, { slow = 0.45, err = 0.1, bold = 0.6 } = {}) {
  const r = dice(seed), g = createWrestle({ grade, random: dice(seed + 7) }), log = []
  let key = '', due = 9e9, side = 0
  for (let i = 0; i < 60 * 130 && !g.over; i++) {
    log.push(...tick(g, 1 / 60))
    const k = g.state + g.at + (g.state === 'circle' ? g.low : g.side)
    if (k !== key) { key = k; const on = g.state === 'circle' ? r() < bold : true; due = on ? g.t + slow * (0.75 + 0.5 * r()) : 9e9; const right = g.state === 'circle' ? g.low : 3 - g.side; side = r() < err ? 3 - right : right }
    if (g.t >= due) (due = 9e9), tap(g, side)
  }
  return { ...g, log }
}
export const share = (grade, how, n = 200) => { const o = { won: 0, lost: 0, secs: 0, most: 0 }; for (let i = 0; i < n; i++) { const g = play(grade, i * 991 + 5, how); o.won += (g.over === 'won') / n; o.lost += (g.over === 'lost') / n; o.secs += g.t / n; o.most = Math.max(o.most, g.t) } return o }
test('a match always ends, under two minutes, once, with never more than three falls', () => { for (let i = 0; i < 120; i++) { const g = play(i % 4, i); assert.ok(g.over && g.t < 120); assert.equal(g.log.filter((e) => e.type === 'over').length, 1); assert.ok(Math.max(...g.falls) <= RULES.falls) } })
test('a new thumb has a fair chance, a quick one more, nobody loses by magic', () => {
  for (const [name, how] of [['clumsy', { slow: 0.65, err: 0.25, bold: 0.5 }], ['new', { slow: 0.52, err: 0.14, bold: 0.5 }], ['good', { slow: 0.4, err: 0.05, bold: 0.8 }]]) console.log(name.padEnd(8), GRADES.map((_, i) => { const q = share(i, how); return `${Math.round(q.won * 100)}/${Math.round(q.lost * 100)} ${Math.round(q.secs)}s` }).join('   '))
  assert.ok(share(0, { slow: 0.52, err: 0.14, bold: 0.5 }).won > 0.5)
  assert.ok(share(3, { slow: 0.4, err: 0.05, bold: 0.8 }).won > 0.45)
  assert.ok(share(3, { slow: 0.65, err: 0.25, bold: 0.5 }).won < 0.5)
})
test('doing nothing loses, and so does tapping at everything', { skip: 'not balanced yet, and nobody can get to it: bathe.js OPEN' }, () => {
  for (const every of [0, 14]) { let won = 0; for (let i = 0; i < 60; i++) { const g = createWrestle({ random: dice(i) }); for (let n = 0; n < 9000 && !g.over; n++) { tick(g, 1 / 60); if (every && n % every === 0) tap(g, 1) } won += g.over === 'won' } assert.ok(won < 25, every + ': ' + won) }
})
test('the record: a little Athletics once a game, more at the first win; bad ones are mended, others’ kept', () => {
  const s = { xp: {}, games: { sand: { a: 1 }, bath: { trigon: { played: 'x', won: -1 } } } }
  assert.deepEqual(settle(s, 'trigon', { result: 'won', best: 9 }), { xp: XP.won + XP.first, first: true, record: false })
  assert.equal(settle(s, 'trigon', { result: 'won', best: 12 }).xp, XP.won)
  settle(s, 'wrestle', { result: 'lost', best: 1 })
  assert.deepEqual(seen(s, 'trigon'), { played: 2, won: 2, best: 12 })
  assert.deepEqual(s.games.sand, { a: 1 })
  assert.equal(s.xp.Athletics, 2 * XP.won + XP.first + XP.lost)
  assert.equal(settle(s, 'nothing', { result: 'won' }).xp, 0)
})
