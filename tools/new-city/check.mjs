// Walks the converted city by the game's own rules (world.js on map 2): what can be reached from the Forum on foot?
//   ROME_MAP=2 node tools/new-city/check.mjs [--json]
// -> { plots: [{ n, why }] to leave out, faults: [{ what, id, ... }] that the plan or the game must mend }
const t0 = performance.now()
const { PLAN } = await import('../../src/city/city-plan.js')
if (!PLAN) throw new Error('ROME_MAP=2')
const W = await import('../../src/city/world.js')
const { toWorld, corners, overlap } = await import('../../src/city/streetplan.js')
const { bounds, elevation, gates, gateNames } = await import('../../src/map/geography.js')
const loaded = performance.now() - t0
const WIDE = bounds[1] - bounds[0] + 1, DEEP = bounds[3] - bounds[2] + 1, key = (x, z) => x - bounds[0] + WIDE * (z - bounds[2])
// Steps as route() takes them: eight ways, never across a blocked corner.
const met = new Uint8Array(WIDE * DEEP), queue = new Int32Array(WIDE * DEEP)
const start = W.nearest({ x: 0, z: 0 })
let n = 0, m = 0
met[key(start.x, start.z)] = 1
queue[m++] = key(start.x, start.z)
while (n < m) {
  const k = queue[n++], x = (k % WIDE) + bounds[0], z = Math.floor(k / WIDE) + bounds[2]
  for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) {
    if ((!a && !b) || !W.walkable(x + a, z + b) || (a && b && (!W.walkable(x + a, z) || !W.walkable(x, z + b)))) continue
    const q = key(x + a, z + b)
    if (!met[q]) (met[q] = 1), (queue[m++] = q)
  }
}
const reached = (x, z, r = 1.6) => {
  for (let i = Math.ceil(x - r); i <= x + r; i++) for (let j = Math.ceil(z - r); j <= z + r; j++)
    if (i >= bounds[0] && i <= bounds[1] && j >= bounds[2] && j <= bounds[3] && Math.hypot(i - x, j - z) <= r && met[key(i, j)]) return true
  return false
}
const plots = [], faults = [], round = (v) => Math.round(v * 10) / 10
const patches = [] // ground with no way in, cell by cell
for (const q of PLAN.plots) {
  const [x, z] = toWorld(q, 0, q.d / 2 + 1.2)
  let why = null
  if (!reached(x, z)) why = 'its door cannot be walked to'
  else if (W.opens(q) && !reached(...toWorld(q, 0, q.d / 2 - 2), 1)) why = 'its counter cannot be walked to'
  if (why) plots.push({ n: q.n, why, x: round(q.x), z: round(q.z), street: q.street })
}
for (const o of PLAN.landmarks) for (const [x, z] of o.ways) if (!reached(x, z, 3.5)) faults.push({ what: 'entrance', id: o.id, x: round(x), z: round(z) })
const drawn = new Set([...W.objects.map((o) => o.kind), ...Object.keys(W.sites)])
for (const o of PLAN.landmarks) if (!drawn.has(o.id)) faults.push({ what: 'landmark the game does not know', id: o.id })
for (const s of Object.values(W.sites)) if (!reached(s.x, s.z, (s.radius || 3) + 2)) faults.push({ what: 'site', id: s.id, x: s.x, z: s.z })
for (const o of PLAN.places) if (!reached(o.x, o.z, 2.5)) faults.push({ what: 'place', id: o.id, x: round(o.x), z: round(o.z) })
gates.forEach(([x, z], i) => reached(x, z, 9) || faults.push({ what: 'gate', id: gateNames[i], x, z }))
for (const r of PLAN.roads) {
  let blocked = 0, all = 0, first = null
  for (let i = 1; i < r.pts.length; i++) {
    const [ax, az] = r.pts[i - 1], [bx, bz] = r.pts[i], l = Math.hypot(bx - ax, bz - az)
    for (let t = 0; t < l; t += 2, all++) { const x = ax + ((bx - ax) * t) / l, z = az + ((bz - az) * t) / l; if (!reached(x, z, 1.5)) blocked++, (first ??= [round(x), round(z)]) }
  }
  if (blocked) faults.push({ what: 'road', id: r.key, blocked, of: all, x: first[0], z: first[1] })
}
// The game's own places (quests, courses, shrines, quays...), on the ground as it is really built.
const places = await import('../check-places.mjs')
const real = { ...places.groundOf(process.argv.slice(2).find((a) => !a.startsWith('-')) || (await import('node:os')).homedir() + '/rome-models/plan/v2') }
const paper = real.why
real.free = (x, z) => reached(Math.round(x), Math.round(z), 0.1)
real.why = (x, z) => (real.free(x, z) ? '' : paper(x, z) || 'blocked on the real ground')
// (Somebody who stands there takes up the spot himself: beside him will do.)
for (const b of places.check(real).bad) if (!(b.say === 'blocked on the real ground' && b.key.startsWith('site:') && reached(b.x, b.z, 2.3))) faults.push({ what: 'game place', id: b.key, x: round(b.x), z: round(b.z), say: b.say })
// A stair's ends: level wherever he can walk in the first two metres from them, round a corner too.
const { stairs, pointOn, onStair, slopeAt } = await import('../../src/terrain/stairs.js'), { lift } = await import('../../src/map/viae.js')
const feet = (x, z) => elevation(x, z) + lift(x, z)
for (const o of stairs) for (const end of [0, o.len]) {
  const q = pointOn(o, end ? end - 0.01 : 0), y = o.runs.at(end ? -1 : 0)[end ? 'y1' : 'y0'], dir = end ? 1 : -1, ways = []
  let worst = 0, open = 0, low = Infinity, high = -Infinity
  for (let i = Math.floor(q.x - 4); i <= q.x + 4; i++) for (let j = Math.floor(q.z - 4); j <= q.z + 4; j++) {
    const past = ((i - q.x) * q.dx + (j - q.z) * q.dz) * dir, side = Math.abs((j - q.z) * q.dx - (i - q.x) * q.dz)
    if (past < 0.3 || past > 2 || side > o.half || !met[key(i, j)]) continue
    const on = onStair(i, j)
    if (on && on.o !== o && on.s > 0.5 && on.s < on.o.len - 0.5) { ways.push(on.o.key); continue }
    open++
    worst = Math.max(worst, Math.abs(feet(i, j) - y))
    low = Math.min(low, feet(i, j) - y)
    high = Math.max(high, feet(i, j) - y)
  }
  if (ways.length) faults.push({ what: 'stair end', id: o.key, end: end ? 'top' : 'foot', x: round(q.x), z: round(q.z), say: 'under 2 m of landing before the steps of ' + ways[0] })
  if (!open && !ways.length) faults.push({ what: 'stair end', id: o.key, end: end ? 'top' : 'foot', x: round(q.x), z: round(q.z), say: 'no open ground past it' })
  else if (open && worst > 0.25) faults.push({ what: 'stair end', id: o.key, end: end ? 'top' : 'foot', x: round(q.x), z: round(q.z), say: worst.toFixed(2) + ' m from level', middle: +((low + high) / 2).toFixed(2) })
}
// Open ground that drops by more than 1.3 m in a metre: a cliff he could walk up. Streets are the only ground world.js leaves open so.
const cliffs = new Map(), edges = [] // (and the upper cell of each)
{
  const W = await import('../../src/city/world.js'), { bounds } = await import('../../src/map/geography.js')
  // (On a great building's own floor he stands on that, not on the slope under it: great.js closes its brink.)
  const { greatAt, within } = await import('../../src/landmarks/great.js'), floored = (x, z) => { const o = greatAt(x, z); return !!o && o.height(...within(o, x, z)) !== null }
  for (let x = Math.ceil(bounds[0]); x < bounds[1] - 1; x++) for (let z = Math.ceil(bounds[2]); z < bounds[3] - 1; z++) {
    if (!W.walkable(x, z) || floored(x, z)) continue
    const y = elevation(x, z)
    for (const [a, b] of [[1, 0], [0, 1]]) {
      const d = Math.abs(elevation(x + a, z + b) - y)
      if (d < 1.3 || !W.walkable(x + a, z + b) || floored(x + a, z + b)) continue
      if (onStair(x, z, 1) || onStair(x + a, z + b, 1)) {
        // Beside a stair the steps themselves make up most of it. What is left is closed at the side that is neither step nor street.
        const spare = [[x, z], [x + a, z + b]].filter(([u, v]) => !onStair(u, v, 0) && !((W.streetLines.nearestPoint(u, v, 8)?.d ?? 9) < -0.5))
        const step = (u, v) => slopeAt(u, v)?.y ?? elevation(u, v)
        if (spare.length && Math.abs(step(x + a, z + b) - step(x, z)) > 1.3) edges.push(spare.sort((p, q) => elevation(...p) - elevation(...q))[0])
        continue
      }
      const k = Math.round(x / 40) + ',' + Math.round(z / 40), e = cliffs.get(k) || cliffs.set(k, { metres: 0, drop: 0 }).get(k)
      e.metres++
      edges.push(elevation(x + a, z + b) > y ? [x + a, z + b] : [x, z])
      if (d > e.drop) Object.assign(e, { drop: +d.toFixed(1), x, z, street: W.streetLines.nearestPoint(x, z, 30)?.q.via.key })
    }
  }
}
// Ground nobody can get to (tests/cut-off.test.js): a yard, terrace or hilltop with no gate, stair or gap. world.js has closed it.
{
  const { cutOff, landmarkLots } = await import('../../src/city/world.js'), { near, water } = await import('../../src/map/geography.js'), { toLocal } = await import('../../src/city/streetplan.js')
  for (const { list, ...q } of cutOff(true)) if (q.cells >= 100 && !near(water, q.x, q.z, 40) && ![...landmarkLots, ...PLAN.plots].some((o) => toLocal(o, q.x, q.z).every((v, i) => Math.abs(v) <= [o.w, o.d][i] / 2 + 1))) faults.push({ what: 'no way in', ...q }), patches.push({ x: q.x, z: q.z, cells: list })
}
for (const e of [...cliffs.values()].sort((a, b) => b.drop - a.drop)) faults.push({ what: 'cliff on open ground', ...e })
let steepest = 0
for (const r of PLAN.roads) for (let i = 1; !r.stairs && i < r.pts.length; i++) { const l = Math.hypot(r.pts[i][0] - r.pts[i - 1][0], r.pts[i][1] - r.pts[i - 1][1]); if (l > 6) steepest = Math.max(steepest, Math.abs(elevation(...r.pts[i]) - elevation(...r.pts[i - 1])) / l) }
const summary = { loadMs: Math.round(loaded), reachedCells: m, shops: W.shops.length, objects: W.objects.length, steepest: +steepest.toFixed(3) }
const { contour } = await import('../../src/map/geography.js')
let sum = 0
for (const h of contour) sum = (sum * 31 + h) % 1000000007
let ground
if (process.argv.includes('--ground')) {
  const { pack } = await import('../../src/city/plan-code.js'), { GRID } = await import('../../src/map/extent.js'), w = GRID.width
  ground = pack(Array.from(contour, (h, i) => h - (i % w ? contour[i - 1] : 0) - (i >= w ? contour[i - w] : 0) + (i % w && i >= w ? contour[i - w - 1] : 0)))
}
if (process.argv.includes('--json')) console.log(JSON.stringify({ plots, faults, patches, edges, summary, sum, ground }))
else {
  console.log(summary, 'plots to leave out', plots.length)
  for (const f of faults) console.log(JSON.stringify(f))
}
