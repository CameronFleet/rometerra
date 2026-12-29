// Many races on the pure rules, for tuning: node tests/chariot-sim.js [races]
import { create, step, go, dice, DT, COLOURS } from '../src/racing/chariot.js'
import { LEVEL, part } from '../src/racing/chariot.js'
import * as bots from '../src/racing/chariot-bots.js'
export function run(seed, make, options = {}) {
  const you = options.you || COLOURS[seed % 4], r = create({ seed, you, ...options }), hand = make(dice(seed + 9999))
  go(r)
  const out = { grades: {}, crack: 0, crash: 0, changes: 0, lastLap: false, wall: 0, laps: [], pills: 0, fight: 0, alone: 0, rivals: {}, idle: 0, idleShare: 0 }
  let bare = 0, longer = 0, seconds = 0
  let lead = null, since = 0, lapFrom = 0, before = null
  while (!r.over && r.t < 260) {
    step(r, hand(r, r.you))
    // Seconds on a straight with nothing to decide: nobody near, nothing in the way, no post coming.
    { const q = r.you, p = part(q.s); if (q.state === 'drive' && q.s > 0) { seconds += DT; const busy = p.arc || p.to < 45 || q.fling > 0 || r.teams.some((o) => o !== q && Math.abs(o.s - q.s) < 24) || r.things.some((w) => w.s + w.long > q.s && w.s - q.s < 62) || q.s > r.end - 200; bare = busy ? 0 : bare + DT; if (bare > 4) longer += DT; out.idle = Math.max(out.idle, bare) } }
    if (r.you.s > r.end - 110 && !out.seen) (out.seen = 1), (out.fight = +r.teams.some((o) => o !== r.you && Math.abs(o.s - r.you.s) < 13))
    { const q = r.you, f = Math.max(-99, ...r.teams.filter((o) => o !== q && o.s > q.s + 1).map((o) => q.s - o.s)); if (q.s > 0 && q.done === null && f < -45) out.alone += DT; if (q.s > 0 && q.done === null && f === -99) out.led = (out.led || 0) + DT }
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
  out.idleShare = longer / seconds; out.pills = r.tutor?.n || 0
  const q = r.you, times = r.teams.filter((o) => o.done !== null).map((o) => o.done).sort((a, b) => a - b)
  const inFront = r.teams.filter((o) => o !== q && o.done !== null && (q.done === null || o.done < q.done)).length
  Object.assign(out, { you, place: q.done === null ? r.teams.filter((o) => o !== q && o.state !== 'out').length + 1 : inFront + 1, home: q.done !== null, time: q.done === null ? null : q.done, state: q.state, margin: null, before: before?.indexOf(you) + 1, winner: r.teams.find((o) => o.done === times[0])?.colour })
  if (q.done !== null) { while (!r.teams.every((o) => o.done !== null || o.state === 'out') && r.t < 300) step(r, { lean: 0, pull: 0 }); const T = r.teams.filter((o) => o.done !== null).map((o) => o.done).sort((a, b) => a - b); out.margin = T[1] - T[0]; out.winner = r.teams.find((o) => o.done === T[0]).colour; out.behind = q.done - T[0] }
  return out
}
if (process.argv[1].endsWith('chariot-sim.js')) {
  const n = +process.argv[2] || 400, mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1), pc = (x) => Math.round(100 * x) + '%'
  const level = +(process.env.LEVEL || LEVEL), laps = +(process.env.LAPS || 2), only = process.env.ONLY?.split(',')
  const list = process.env.LADDER ? Object.fromEntries([0.05, 0.14, 0.25, 0.4, 0.55, 0.8, 1.2, 1.8, 2.6].map((k) => ['gap ' + k, (roll) => bots.good(roll, { spare: k })])) : Object.fromEntries((only || bots.names).map((k) => [k, bots[k]]))
  console.log(n + ' races, ' + laps + ' laps, rivals ' + level)
  for (const [name, make] of Object.entries(list)) {
    const all = Array.from({ length: n }, (_, i) => run(i + 1, make, { level, laps, you: process.env.YOU || 'white' })), g = {}, home = all.filter((o) => o.home)
    for (const o of all) for (const k in o.grades) g[k] = (g[k] || 0) + o.grades[k]
    const turns = Object.values(g).reduce((a, b) => a + b, 0) || 1
    console.log(name.padEnd(9), 'places', [1, 2, 3, 4].map((p) => pc(all.filter((o) => o.place === p).length / n)).join('/').padEnd(16), 'time', mean(home.map((o) => o.time)).toFixed(1), 'behind', mean(home.map((o) => o.behind)).toFixed(1), 'crack', mean(all.map((o) => o.crack)).toFixed(2), 'crash', mean(all.map((o) => o.crash)).toFixed(2),
      '| nobody in view ahead', mean(all.map((o) => (o.alone + (o.led || 0) * 0) / (o.time || 60) * 100)).toFixed(0) + '% leads ' + mean(all.map((o) => (o.led || 0) / (o.time || 60) * 100)).toFixed(0) + '%', '| crashed in', pc(all.filter((o) => o.crash).length / n), 'fight', pc(mean(all.map((o) => o.fight))), 'pills', mean(all.map((o) => o.pills)).toFixed(0) + '/' + Math.max(...all.map((o) => o.pills)), 'lead changes', mean(all.map((o) => o.changes)).toFixed(1), '|', Object.entries(g).map(([k, v]) => k + ' ' + pc(v / turns)).join(' '), '|', Object.entries(all.reduce((m, o) => ((m[o.winner] = (m[o.winner] || 0) + 1), m), {})).map(([k, v]) => k[0] + pc(v / n)).join(' '))
  }
}
