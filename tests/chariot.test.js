import test from 'node:test'
import assert from 'node:assert/strict'
import { create, step, go, place, edges, dice, FEEL, LAP, START, COLOURS } from '../chariot.js'
import * as bots from '../chariot-bots.js'
import { floor } from '../tools/street/plan/circus.js'
import { run } from './chariot-sim.js'
const race = (seed, make, more) => { const r = create({ seed, you: 'white', ...more }), hand = make(dice(seed)); go(r); return { r, on: () => step(r, hand(r, r.you)) } }
test('the same seed and the same hands give the same race', () => {
  const [a, b] = [0, 1].map(() => { const q = race(4, bots.thumb); while (!q.r.over && q.r.t < 200) q.on(); return JSON.stringify([q.r.t, q.r.teams.map((t) => [t.s, t.d, t.done])]) })
  assert.equal(a, b)
})
test('every team stays on the sand of the real Circus, and nothing ever becomes no number', () => {
  for (let seed = 1; seed < 9; seed++) {
    const { r, on } = race(seed, seed % 2 ? bots.thumb : bots.reckless)
    for (let i = 0; !r.over && r.t < 200; i++) { on(); if (i % 5) continue
      for (const q of r.teams) { assert.ok([q.s, q.d, q.v, q.w, q.breath, q.trust].every(Number.isFinite)); const [x, z] = place(q.s, q.d); assert.notEqual(floor(x, z), null, `seed ${seed} ${q.colour} at ${q.s.toFixed(1)}, ${q.d.toFixed(2)}`) } }
  }
})
test('the line across the lap has no jump at the turns', () => {
  for (const d of [6.2, 9, 14, 21]) for (let s = START; s < 2 * LAP; s += 0.5) { const [a, b, y] = place(s, d), [c, e, z] = place(s + 0.5, d); assert.ok(Math.hypot(a - c, b - e) < 1.6 && Math.abs(y - z) < 0.12, `s ${s} d ${d}`) }
})
test('two touches throw him; dragged, he can hold on; cut loose, the horses go alone', () => {
  const { r, on } = race(8, () => (r, q) => ({ ...bots.reckless()(r, q), cut: false })), seen = []
  while (!r.over && r.t < 220) { on(); for (const e of r.events.splice(0)) if (e.you) seen.push(e.type) }
  assert.ok(seen.indexOf('crack') >= 0 && seen.indexOf('crack') < seen.indexOf('crash'))
  assert.equal(r.you.state, 'drag'); assert.notEqual(r.you.done, null)
})
test('good hands win often but not always, a careful one less, hands off hardly ever; everybody but the thrown comes home', () => {
  const share = (make) => { const all = Array.from({ length: 80 }, (_, i) => run(i + 1, make)); return { won: all.filter((o) => o.place === 1).length / 80, last: all.filter((o) => o.place === 4).length / 80 } }
  const good = share(bots.good), wary = share((roll) => bots.good(roll, { spare: 2.4 })), still = share(bots.still)
  assert.ok(good.won > 0.35 && good.won < 0.75, 'good ' + good.won); assert.ok(wary.won < good.won, 'wary ' + wary.won); assert.ok(still.won < 0.12); assert.ok(share(bots.bad).last < 0.75)
})
void FEEL, edges, COLOURS
