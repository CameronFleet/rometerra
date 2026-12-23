// Many races on the pure rules, for tuning: node tests/chariot-sim.js [races]
import { create, step, go, dice, DT, COLOURS } from '../chariot.js'
import * as bots from '../chariot-bots.js'
export function run(seed, make, options = {}) {
  const you = COLOURS[seed % 4], r = create({ seed, you, ...options }), hand = make(dice(seed + 9999))
  go(r)
  const out = { grades: {}, crack: 0, crash: 0, changes: 0, lastLap: false, wall: 0, laps: [], rivals: {} }
  let lead = null, since = 0, lapFrom = 0, before = null
  while (!r.over && r.t < 260) {
    step(r, hand(r, r.you))
    const first = [...r.teams].sort((a, b) => b.s - a.s)[0]
    if (first !== lead && r.t > 6) { if ((since += DT) > 0.35) (lead = first), out.changes++, (since = 0) } else since = 0
    if (before === null && r.teams.some((q) => q.s > r.end - 456 - 138)) before = [...r.teams].sort((a, b) => b.s - a.s).map((q) => q.colour)
    for (const e of r.events.splice(0)) {
      const k = e.you ? out : (out.rivals[e.colour] ??= { crack: 0, crash: 0, turns: 0, shaved: 0 })
      if (e.type === 'crack') k.crack++
      if (e.type === 'crash') k.crash++
      if (e.type === 'turn' && !e.you) k.turns++, (k.shaved += e.grade === 'shaved')
      if (e.type === 'turn' && e.you) out.grades[e.grade] = (out.grades[e.grade] || 0) + 1
      if (e.type === 'lap' && e.you) out.laps.push(e.t - lapFrom), (lapFrom = e.t)
      if (e.type === 'scrape' && e.you) out.wall++
    }
  }
  const q = r.you, times = r.teams.filter((o) => o.done !== null).map((o) => o.done).sort((a, b) => a - b)
  const inFront = r.teams.filter((o) => o !== q && o.done !== null && (q.done === null || o.done < q.done)).length
  Object.assign(out, { you, place: q.done === null ? r.teams.filter((o) => o !== q && o.state !== 'out').length + 1 : inFront + 1, home: q.done !== null, time: q.done === null ? null : q.done, state: q.state, margin: null, before: before?.indexOf(you) + 1, winner: r.teams.find((o) => o.done === times[0])?.colour })
  if (q.done !== null) { while (!r.teams.every((o) => o.done !== null || o.state === 'out') && r.t < 300) step(r, { lean: 0, pull: 0 }); const T = r.teams.filter((o) => o.done !== null).map((o) => o.done).sort((a, b) => a - b); out.margin = T[1] - T[0]; out.winner = r.teams.find((o) => o.done === T[0]).colour; out.behind = q.done - T[0] }
  return out
}
if (process.argv[1].endsWith('chariot-sim.js')) {
  const n = +process.argv[2] || 400, mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1), pc = (x) => Math.round(100 * x) + '%'
  const { rolls, ...hands } = bots, ladder = process.env.LADDER ? Object.fromEntries([0.1, 0.25, 0.4, 0.7, 1.1, 1.6, 2.4].map((k) => ['spare ' + k, (roll) => bots.good(roll, { spare: k })])) : hands
  for (const [name, make] of Object.entries(ladder)) {
    const all = Array.from({ length: n }, (_, i) => run(i + 1, make, { level: +(process.env.LEVEL || 1) })), g = {}
    for (const o of all) for (const k in o.grades) g[k] = (g[k] || 0) + o.grades[k]
    const turns = Object.values(g).reduce((a, b) => a + b, 0) || 1
    console.log(name.padEnd(8), 'places', [1, 2, 3, 4].map((p) => pc(all.filter((o) => o.place === p).length / n)).join('/'), '| time', mean(all.filter((o) => o.home).map((o) => o.time)).toFixed(1), '| home', pc(mean(all.map((o) => +o.home))),
      '| crack', mean(all.map((o) => o.crack)).toFixed(2), 'crash', pc(mean(all.map((o) => o.crash))), '| lead changes', mean(all.map((o) => o.changes)).toFixed(1), '| 1st-2nd', mean(all.filter((o) => o.margin != null).map((o) => o.margin)).toFixed(2) + 's', '| behind winner', mean(all.filter((o) => o.home).map((o) => o.behind)).toFixed(1) + 's',
      '| place moved in last lap', pc(mean(all.map((o) => +(o.before !== o.place)))), '| turns', Object.entries(g).map(([k, v]) => k + ' ' + pc(v / turns)).join(' '), 'wall', mean(all.map((o) => o.wall)).toFixed(1))
    if (name === 'thumb') { const R = {}, W = {}; for (const o of all) { W[o.winner] = (W[o.winner] || 0) + 1; for (const c in o.rivals) { const k = (R[c] ??= { crack: 0, crash: 0, turns: 0, shaved: 0, n: 0 }); k.n++; for (const j in o.rivals[c]) k[j] += o.rivals[c][j] } } console.log('   rivals:', Object.entries(R).map(([c, k]) => `${c} crack ${(k.crack / k.n).toFixed(2)} crash ${pc(k.crash / k.n)} shaved ${pc(k.shaved / k.turns)}`).join(' | '), 'laps', [0, 1, 2].map((i) => mean(all.map((o) => o.laps[i]).filter(Boolean)).toFixed(1)).join(' ')) }
  }
}
