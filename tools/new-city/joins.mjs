// Streets, lanes and stairs that stop in the open with nothing there: and whether each could go on to the next street
// over open, fairly level ground, three metres wide all the way.
//   ROME_MAP=2 node tools/new-city/joins.mjs            each such end, and how far it is by foot to the next street, if there is a way
//   ROME_MAP=2 node tools/new-city/joins.mjs --json     the same for the converter
// What ends at something is left alone: a front door before it, a great building or its way in, a quest place, a shrine, a
// gate, a paved square, or the edge of the map.
const W = await import('../../src/city/world.js'), { PLAN } = await import('../../src/city/city-plan.js')
const { elevation, gates } = await import('../../src/map/geography.js'), { shrines } = await import('../../src/city/compita.js')
const MOST = 80, STEEP = 0.16 // steps; metres up to a metre along
const key = (x, z) => (x + 4096) * 8192 + z + 4096, roads = PLAN.roads, on = new Map()
const lay = (pts, half, n) => {
  for (let i = 1; i < pts.length; i++) {
    const [p, q] = pts[i - 1], [u, v] = pts[i], l = Math.hypot(u - p, v - q) || 1, R = Math.ceil(half)
    for (let s = 0; s <= l; s += 0.7) for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) {
      if (a * a + b * b > half * half) continue
      const k = key(Math.round(p + ((u - p) * s) / l + a), Math.round(q + ((v - q) * s) / l + b))
      if (!on.has(k)) on.set(k, new Set())
      on.get(k).add(n)
    }
  }
}
roads.forEach((r, n) => lay(r.pts, r.half, n))
const lots = PLAN.landmarks.map((o) => ({ ...o, c: Math.cos(o.yaw), s: Math.sin(o.yaw) }))
const outside = (o, x, z) => { const a = x - o.x, b = z - o.z; return Math.hypot(Math.max(0, Math.abs(a * o.c - b * o.s) - o.w / 2), Math.max(0, Math.abs(a * o.s + b * o.c) - o.d / 2)) }
const houses = W.objects.filter((o) => o.plot).map((o) => [o.x + (o.depth / 2) * Math.sin(o.yaw), o.z + (o.depth / 2) * Math.cos(o.yaw)])
const free = (x, z) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (!W.walkable(x + a, z + b)) return false; return !lots.some((o) => Math.abs(o.x - x) < o.w + o.d && outside(o, x, z) < 1) }
const other = (x, z, n) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const m of on.get(key(x + a, z + b)) || []) if (m !== n) return m; return null }
const doors = PLAN.landmarks.flatMap((o) => o.ways), arrives = (x, z) => doors.some(([a, b]) => Math.hypot(a - x, b - z) < 2.5)
// (A stair may go on to the next one's end.)
const meets = (m, x, z) => !roads[m]?.stairs || [roads[m].pts[0], roads[m].pts.at(-1)].some(([a, b]) => Math.hypot(a - x, b - z) < 2)
const [x0, x1, z0, z1] = W.bounds
const ends = roads.flatMap((r, n) => [0, r.pts.length - 1].map((i) => ({ r, n, i }))).sort((a, b) => !!b.r.stairs - !!a.r.stairs)
const out = []
for (const { r, n, i } of ends) {
  const [ex, ez] = r.pts[i], [bx, bz] = r.pts[i ? i - 1 : 1], l = Math.hypot(ex - bx, ez - bz) || 1, dx = (ex - bx) / l, dz = (ez - bz) / l
  const x = Math.round(ex), z = Math.round(ez)
  if (other(x, z, n) !== null) continue
  const by = (list, most) => list.some(([a, b]) => Math.hypot(a - ex, b - ez) < most)
  if (Math.min(x - x0, x1 - x, z - z0, z1 - z) < 45 || by(gates, 20) || by(shrines.map((s) => [s.x, s.z]), 8) || by(Object.values(W.sites).map((s) => [s.x, s.z]), 8)) continue
  if (r.stairs ? arrives(ex, ez) : lots.some((o) => outside(o, ex, ez) < 9)) continue
  if (!r.stairs && houses.some(([a, b]) => Math.hypot(a - ex, b - ez) < 8 && (a - ex) * dx + (b - ez) * dz > 0.5)) continue
  const from = new Map([[key(x, z), null]])
  let now = [[x, z]], hit = null
  for (let d = 1; d <= MOST && now.length && !hit; d++) {
    const next = []
    for (const [a, b] of now) {
      for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const c = a + p, f = b + q, k = key(c, f)
        if (r.stairs && !from.has(k) && W.walkable(c, f) && arrives(c, f)) { from.set(k, [a, b]); hit = [c, f]; break }
        if (from.has(k) || !W.walkable(c, f) || (d > 2 && !free(c, f) && other(c, f, n) === null) || Math.abs(elevation(c, f) - elevation(a, b)) > (d > 2 ? STEEP : 0.4)) continue
        const own = on.get(k)
        if (d > 4 && own?.has(n)) continue
        from.set(k, [a, b])
        const to = own && [...own].find((m) => m !== n)
        if (to !== undefined && meets(to, c, f)) { hit = [c, f]; break }
        next.push([c, f])
      }
      if (hit) break
    }
    now = next
  }
  let far = 0
  for (let c = hit; c; c = from.get(key(...c))) far++
  out.push({ id: r.key, end: i ? 'end' : 'start', x, z, ...(hit ? { next: far - 1 } : { room: from.size }) })
}
if (process.argv.includes('--json')) process.stdout.write(JSON.stringify(out) + '\n')
else {
  console.log('ends in the open with nothing there:', out.length, '; with a way on, three metres wide, to the next street:', out.filter((q) => q.next).length)
  for (const q of out) console.log('  ', q.id, q.end, q.x, q.z, q.next ? q.next + ' steps to the next street' : 'no way on; ' + q.room + ' cells of room')
}
