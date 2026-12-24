import test from 'node:test'
import assert from 'node:assert/strict'
import { create, step, go, place, edges, dice, FEEL, LAP, START, COLOURS, LEVEL } from '../chariot.js'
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
test('two touches throw him; he is back in within seconds; after the last turn he finishes on his stomach', () => {
  const back = []; let belly = 0
  for (let seed = 1; seed < 25; seed++) {
    const { r, on } = race(seed, bots.reckless); let fell = 0, cracked = 0
    while (!r.over && r.t < 200) { on(); for (const e of r.events.splice(0)) if (e.you) { if (e.type === 'crack') cracked++; if (e.type === 'crash') assert.ok(cracked), (fell = r.t); if (e.type === 'remount') back.push(r.t - fell) } }
    if (r.you.state === 'drag') belly++, assert.notEqual(r.you.done, null)
  }
  back.sort((a, b) => a - b); assert.ok(back.length > 15 && back[back.length >> 1] < 7, 'half of them within ' + back[back.length >> 1]); assert.ok(belly > 0)
})
// What the driving must be worth (the reviewers' numbers, 24 Dec; the full table: node tests/chariot-sim.js 400).
test('hands on the reins are worth it, and the hints agree with the good driver', () => {
  const n = 120, all = (make, more) => Array.from({ length: n }, (_, i) => run(i + 1, make, { level: LEVEL, ...more })), share = (list, f) => list.filter(f).length / n, won = (o) => o.place === 1, mean = (l) => l.reduce((a, b) => a + b, 0) / l.length
  for (const laps of [3, 2]) {
    const still = all(bots.still, { laps }), told = all(bots.hints, { laps }), good = all(bots.good, { laps })
    assert.ok(share(still, (o) => o.place === 4) >= 0.9); assert.ok(still.every((o) => o.home && !o.crash)); const late = mean(still.map((o) => o.behind)); assert.ok(late > 6 && late < 15, 'hands off ' + late)
    told.forEach((o, i) => assert.ok(o.time < still[i].time, 'race ' + (i + 1) + ': the hints beat nothing at all'))
    assert.ok(share(told, (o) => o.place < 4) >= 0.55); assert.ok(share(told, won) > 0.06 && share(told, won) < 0.27, 'hints ' + share(told, won)); assert.ok(share(good, won) > 0.42 && share(good, won) < 0.67, 'good ' + share(good, won))
  }
  assert.ok(share(all(bots.thumb), won) < 0.55)
  for (const k of ['up', 'down', 'left', 'halfleft', 'wall', 'bursts']) assert.ok(share(all(bots[k]), won) <= 0.05, k)
})
void FEEL, edges, COLOURS
