// Finds the footpath from every gate of the gardens (gardens.js) to the nearest street, over open ground, and writes garden-paths.js:   node tools/garden-paths.mjs
// Again whenever a gate, a lot or a street moves. A path keeps clear of houses, doors, lots, stairs, and of every place where somebody stands; it goes round a steep slope if it can.
import { writeFile } from 'node:fs/promises'
process.env.ROME_MAP = '2'
const { greats, without, within } = await import('../src/landmarks/great.js'), W = await import('../src/city/world.js'), { elevation } = await import('../src/map/geography.js'), { PLAN } = await import('../src/city/city-plan.js'), { toLocal } = await import('../src/city/streetplan.js'), { nearStair } = await import('../src/terrain/stairs.js')
const HALF = 1.2, REACH = 170, out = {}, places = Object.values(W.sites).filter((q) => q.type !== 'land'), doors = W.shops.map((o) => [o.x + (o.d / 2 + 1) * Math.sin(o.yaw || 0), o.z + (o.d / 2 + 1) * Math.cos(o.yaw || 0)])
const street = (x, z) => { const s = W.streetLines.nearestPoint(x, z, 3); return !!s && s.d < 0 }
for (const o of greats.filter((q) => q.kit)) {
  const lots = PLAN.landmarks.filter((q) => q.id !== o.id && Math.hypot(q.x - o.x, q.z - o.z) < REACH + 250), near = (list, m) => (x, z) => list.some((q) => Math.hypot((q.x ?? q[0]) - x, (q.z ?? q[1]) - z) < m), stood = near(places, 3), door = near(doors, 2.2)
  const memo = new Map(), open = (x, z) => { const k = x + ',' + z; if (!memo.has(k)) memo.set(k, (() => {
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.hypot(a, b) < 2.1 && !W.walkable(x + a, z + b)) return false
    const [u, v] = within(o, x, z); if (Math.abs(u) < o.plot[0] - 0.4 && Math.abs(v) < o.plot[1] - 0.4) return false
    return !stood(x, z) && !door(x, z) && !nearStair(x, z, 2.5) && !lots.some((q) => { const [u, v] = toLocal(q, x, z); return Math.abs(u) < q.w / 2 + 1.5 && Math.abs(v) < q.d / 2 + 1.5 })
  })()); return memo.get(k) }
  const gates = o.laid.pieces.filter((p) => p.k === 'gate').map((p) => [p.x, p.z, Math.abs(p.z) > o.plot[1] - 6 ? [0, Math.sign(p.z)] : [Math.sign(p.x), 0]])
  if (!gates.some(([, z]) => z > 0)) gates.push([o.laid.ways[0][0][0], o.laid.ways[0][0][1], [0, 1]])
  out[o.id] = []
  for (const [gx, gz, [du, dv]] of gates) {
    const edge = du ? [du * (o.plot[0] + 1), gz] : [gx, dv * (o.plot[1] + 1)], first = without(o, gx, gz), e = without(o, ...edge), start = [Math.round(e.x), Math.round(e.z)]
    let end = null, cost, from, steep
    for (steep of [0.7, 1.4]) { // (up a steep bank only where there is no other way)
    if (end) break
    cost = new Map([[start.join(), 0]]), from = new Map(); const heap = [[0, ...start]]
    while (heap.length) {
      let m = 0; for (let i = 1; i < heap.length; i++) if (heap[i][0] < heap[m][0]) m = i
      const [c, x, z] = heap[m]; heap[m] = heap[heap.length - 1]; heap.pop()
      if (c > cost.get(x + ',' + z)) continue
      if (street(x, z)) { end = [x, z]; break }
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
        if ((!a && !b) || Math.hypot(x + a - start[0], z + b - start[1]) > REACH) continue
        const X = x + a, Z = z + b, l = Math.hypot(a, b), up = Math.abs(elevation(X, Z) - elevation(x, z)) / l
        if (up > steep || (!open(X, Z) && !street(X, Z) && Math.hypot(X - start[0], Z - start[1]) > 3)) continue
        const n = c + l * (1 + 6 * up * up), k = X + ',' + Z
        if (n < (cost.get(k) ?? 1e9)) cost.set(k, n), from.set(k, [x, z]), heap.push([n, X, Z])
      }
    }
    }
    if (!end) { console.log(o.id, 'gate', gx, gz, 'NO WAY to a street within', REACH); continue }
    const line = [end]; while (from.has(line[0].join())) line.unshift(from.get(line[0].join()))
    // Straight wherever the straight line is open too, and no steeper.
    const clear = ([x, z], [X, Z]) => { const l = Math.hypot(X - x, Z - z), n = Math.ceil(l / 0.5); let was = elevation(x, z); for (let i = 1; i <= n; i++) { const p = x + ((X - x) * i) / n, q = z + ((Z - z) * i) / n, y = elevation(p, q); if (Math.abs(y - was) / (l / n) > steep * 0.8 || (!open(Math.round(p), Math.round(q)) && !street(Math.round(p), Math.round(q)) && Math.hypot(p - start[0], q - start[1]) > 3)) return false; was = y } return true }
    const pts = [line[0]]; for (let i = 0; i < line.length - 1;) { let j = Math.min(line.length - 1, i + 40); while (j > i + 1 && !clear(line[i], line[j])) j--; pts.push(line[j]); i = j }
    const path = [[first.x, first.z], ...pts].map((p) => p.map((v) => +v.toFixed(1))), long = path.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - path[i][0], p[1] - path[i][1]), 0)
    out[o.id].push(path); console.log(o.id, 'gate', gx, gz, Math.round(long) + ' m,', path.length, 'points, climbs', (elevation(...path.at(-1)) - elevation(...path[0])).toFixed(1))
  }
}
await writeFile(new URL('../models/garden-paths.js', import.meta.url), '// The footpaths from the gardens’ gates to the nearest street, in the city’s metres. Made by tools/garden-paths.mjs.\nexport const HALF = ' + HALF + ' // half a path’s width\nexport const paths = ' + JSON.stringify(out) + '\n')
