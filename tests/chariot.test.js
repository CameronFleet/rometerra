import test from 'node:test'
import assert from 'node:assert/strict'
import { create, step, go, place, edges, dice, FEEL, LAP, START, COLOURS, LEVEL, tutor, part } from '../chariot.js'
import * as bots from '../chariot-bots.js'
import { floor, hands } from '../tools/street/plan/circus.js'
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
      for (const q of r.teams) { assert.ok([q.s, q.d, q.v, q.w, q.breath, q.trust].every(Number.isFinite)); const [x, z] = place(q.s, q.d); if (hands.every(([a, b]) => Math.hypot(a - x, b - z) > 1)) assert.notEqual(floor(x, z), null, // (the men with rakes jump clear)
        `seed ${seed} ${q.colour} at ${q.s.toFixed(1)}, ${q.d.toFixed(2)}`) } }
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
// What the driving must be worth (the PM's numbers, 24 Dec), for hands that have only the screen; the full table: node tests/chariot-sim.js 400.
// A driver of one gesture, for the tests: what he does where. Returns the race and all that was said.
const drives = (seed, f, more = {}) => { const r = create({ seed, you: 'white' }), said = []; Object.assign(r, more); go(r); while (!r.over && r.t < 200) { const m = tutor(r, r.you); step(r, f(r, r.you, m)); for (const e of r.events.splice(0)) said.push(e) } return { r, said } }
test('a thumb left down after the post holds nobody back, and the pill asks for a run until it comes', () => {
  for (const knows of [false, true]) { let slow = 0, silent = 0
    drives(5, (r, q, m) => { const p = part(q.s); if (q.s > 60 && !p.arc && p.to > 70 && p.to < 170 && q.turn > 0 && q.state === 'drive') { if (q.gait === -1 || q.v < 13) slow++; if (m.say !== 'free') silent++ } return { lean: p.arc ? -0.5 : 0, pull: -1, on: true } }, { knows })
    assert.ok(slow < 30, 'held for ' + slow); assert.ok(silent < 60, 'silent for ' + silent) }
})
test('who does what the pills say never wears or breaks a wheel, however hard he leans', () => {
  for (let seed = 1; seed < 40; seed++) for (const knows of [false, true]) { const { said } = drives(seed, (r, q, m) => (m.say === 'hold' ? { lean: 0, pull: -1, on: true } : ['lean', 'in'].includes(m.say) ? { lean: -1, pull: 0, on: true } : { lean: 0, pull: m.say === 'free' || m.say === 'now' ? 1 : 0, on: true }), { knows }); assert.ok(!said.some((e) => e.you && (e.type === 'crack' || e.type === 'crash') && !['clip', 'wreck', 'shove'].includes(e.why)), 'seed ' + seed) }
})
test('the pills are worth following, practice more, and hands off nothing', () => {
  const n = 150, all = (make) => Array.from({ length: n }, (_, i) => run(i + 1, make, { level: LEVEL, you: 'white' })), share = (list, f) => list.filter(f).length / n, won = (o) => o.place === 1, mean = (l) => l.reduce((a, b) => a + b, 0) / l.length
  const still = all(bots.still), slow = all(bots.read450), quick = all(bots.read250), able = all(bots.practised)
  assert.ok(share(still, (o) => o.place === 4) >= 0.97 && /* (now and then a rival is wrecked) */ still.every((o) => o.home && !o.crash)); assert.ok(mean(still.map((o) => o.behind)) > 12)
  assert.ok(share(slow, (o) => o.place === 4) < 0.3, 'last ' + share(slow, (o) => o.place === 4)); assert.ok(share(quick, won) > 0.2 && share(quick, won) < 0.5, 'quick ' + share(quick, won)); assert.ok(share(quick, (o) => o.place < 3) > 0.5)
  assert.ok(share(able, won) > 0.48 && share(able, won) < 0.72, 'practised ' + share(able, won))
  for (const o of [...slow, ...quick]) assert.ok(o.pills <= 17, 'pills ' + o.pills)
  for (const k of ['up', 'down', 'left', 'halfleft', 'wall', 'bursts']) assert.ok(share(all(bots[k]), won) <= 0.05, k)
})
test('a pill stands for a second and does not come back within two', () => {
  for (let i = 1; i < 60; i++) { const { r, on } = race(i, bots.read250); while (!r.over && r.t < 200) on(); const a = r.tutor.all
    a.forEach(([t, say, side], k) => { const next = a[k + 1]; if (next && say !== 'spare' && next[1] !== 'spare') assert.ok(next[0] - t > 0.85, `race ${i}: ${say} at ${t}, ${next[1]} at ${next[0]}`); const back = a.slice(k + 1).find((q) => q[1] === say); if (back && say !== 'spare') assert.ok(back[0] - t > 1.9, `race ${i}: ${say} at ${t} and ${back[0]}`) }) }
})
void FEEL, edges, COLOURS
