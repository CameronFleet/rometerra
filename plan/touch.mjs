// What stands round a landmark: footprint, facing, ground, and the clear distance to its neighbours on each side.   node plan/touch.mjs <id> ...
import * as K from './city.mjs'
const { turn, near, height } = K, COMPASS = ['south', 'south-east', 'east', 'north-east', 'north', 'north-west', 'west', 'south-west'], way = (a) => COMPASS[((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8]
const all = [...K.nextLands.map((o) => ({ n: o.kind, o })), ...K.plots.map((o) => ({ n: 'a house', o }))], solid = (o, x, z) => { const c = Math.cos(o.yaw), s = Math.sin(o.yaw), a = x - o.x, b = z - o.z; return Math.abs(a * c - b * s) < o.w / 2 && Math.abs(a * s + b * c) < o.d / 2 }
for (const id of process.argv.slice(2)) {
  const o = K.nextLands.find((q) => q.kind === id), L = all.filter((q) => q.o !== o && Math.hypot(q.o.x - o.x, q.o.z - o.z) < 260), S = K.lines.filter((l) => l.at.some((p) => Math.hypot(p[0] - o.x, p[1] - o.z) < 200))
  console.log(`${id}: ${o.w.toFixed(1)} x ${o.d.toFixed(1)} at (${o.x.toFixed(1)}, ${o.z.toFixed(1)}), yaw ${o.yaw.toFixed(4)}, front looks ${way(o.yaw)}, ground ${height(o.x, o.z).toFixed(1)}`)
  for (const [side, u, v, e, a] of [['front', 0, 1, o.w, 0], ['right', 1, 0, o.d, Math.PI / 2], ['back', 0, -1, o.w, Math.PI], ['left', -1, 0, o.d, -Math.PI / 2]]) {
    let best = [60, 'open ground']
    for (let k = -4; k <= 4; k++) for (let t = 0.5; t < best[0]; t += 0.5) { const [x, z] = turn(o, [u * (o.w / 2 + t) + (u ? 0 : (k / 8) * e * 0.98), v * (o.d / 2 + t) + (v ? 0 : (k / 8) * e * 0.98)]), h = L.find((q) => solid(q.o, x, z)) || S.find((l) => l.at.some((p, i) => i && near(x, z, l.at[i - 1], p)[0] < l.half)); if (h) { best = [t, h.n || 'street ' + h.key]; break } }
    console.log(`  ${side} (${way(o.yaw + a)}): ${best[0] >= 60 ? 'nothing within 60 m' : best[1] + ' at ' + best[0] + ' m'}`)
  }
}
