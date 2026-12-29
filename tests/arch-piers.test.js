// The plain arches and gates over the bigger map's streets (art.js archSites): both piers stand beside every roadway and clear
// of the houses, nobody walks through the stone, one can walk through the arch, and a save made under a pier comes out near by.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { walkable, route, nearest, seal, turf, shops, sites } = await import('../src/city/world.js')
const { roadwayAt } = await import('../src/map/viae.js')
const { padAt } = await import('../src/map/junctions.js')
const { shrines } = await import('../src/landmarks/monuments.js')
const { homes } = await import('../src/buildings/houses.js')
const before = new Set() // (what was open there before the arches were set up)
const box = (f) => { for (let x = -950; x <= 1100; x++) for (let z = -1010; z <= 1250; z++) f(x, z) }
box((x, z) => walkable(x, z) && before.add(x * 4096 + z))
const { archSites, inPier, pierOf } = await import('../art.js')
seal()
const arches = shrines.filter((m) => archSites.get(m.id)).map((m) => ({ m, o: archSites.get(m.id) }))
const at = (o, u, v) => ({ x: o.x + u * Math.cos(o.yaw) + v * Math.sin(o.yaw), z: o.z - u * Math.sin(o.yaw) + v * Math.cos(o.yaw) })
const inHouse = ({ x, z }) => homes.some((h) => Math.hypot(h.x - x, h.z - z) < 20 && h.boxes.some((b) => { const c = Math.cos(b.yaw || 0), s = Math.sin(b.yaw || 0), a = x - b.x, e = z - b.z; return Math.abs(a * c - e * s) < b.w / 2 && Math.abs(a * s + e * c) < b.d / 2 }))
test('piers beside every roadway, and not in a house', () => {
  assert.ok(arches.length > 14)
  const bad = []
  for (const { m, o } of arches) {
    const [out, w, d] = pierOf(m)
    let road = 0, crossing = 0, house = 0, all = 0
    for (const side of [-1, 1]) for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const p = at(o, (side * out + (i / 8) * w) * o.scale, (j / 8) * d * o.scale); all++; if (roadwayAt(p.x, p.z)) road++; else if (padAt(p.x, p.z, 0)) crossing++; if (inHouse(p)) house++ }
    if (road || crossing > all * 0.03 || house > all * 0.05) bad.push(`${m.name}: ${road} in a roadway, ${crossing} on a crossing, ${house} in a house, of ${all}`)
  }
  assert.deepEqual(bad, [])
})
test('the ground under a pier is closed, the roadway stays open, and one can walk through', () => {
  for (const { m, o } of arches) {
    const r = Math.ceil(6 * o.scale)
    for (let x = Math.round(o.x) - r; x <= o.x + r; x++) for (let z = Math.round(o.z) - r; z <= o.z + r; z++) {
      if (inPier(m, o, x, z)) assert.ok(!walkable(x, z), `${m.name}: open stone at ${x}, ${z}`)
      if (roadwayAt(x, z) && before.has(x * 4096 + z)) assert.ok(walkable(x, z), `${m.name}: the roadway is shut at ${x}, ${z}`)
    }
    const a = at(o, 0, -4 * o.scale), b = at(o, 0, 4 * o.scale), from = nearest({ x: Math.round(a.x), z: Math.round(a.z) }), to = nearest({ x: Math.round(b.x), z: Math.round(b.z) }), way = route(from, to)
    assert.ok(way.length > 1 && way.length < 16 * o.scale, `${m.name}: ${way.length} steps through`)
  }
})
test('no opponent, shop door or place to go to is under a pier or beside it with no room', () => {
  const bad = []
  for (const { m, o } of arches) for (const [k, q] of [...turf.map((q) => [q.name, q]), ...shops.map((q) => [q.name, q]), ...Object.entries(sites).flatMap(([k, q]) => [[k, q], [k, q.arrive]])]) if (q)
    for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (inPier(m, o, q.x + a, q.z + b)) { bad.push(`${k} at ${q.x}, ${q.z}: ${m.name}`); break }
  assert.deepEqual(bad, [])
})
test('a save made anywhere round an arch comes out on free ground near by, joined to the Forum', () => {
  const key = (x, z) => x * 4096 + z, start = nearest({ x: 0, z: 12 }), joined = new Set([key(start.x, start.z)]), todo = [[start.x, start.z]]
  while (todo.length) { const [x, z] = todo.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(x + a, z + b); if (!joined.has(k) && walkable(x + a, z + b)) joined.add(k), todo.push([x + a, z + b]) } }
  let n = 0, shut = 0, far = 0
  for (const { m, o } of arches) for (const c of [o, m]) {
    const r = Math.ceil(9 * o.scale)
    for (let x = Math.round(c.x) - r; x <= c.x + r; x++) for (let z = Math.round(c.z) - r; z <= c.z + r; z++) {
      if (!before.has(key(x, z))) continue
      const q = nearest({ x, z })
      n++
      if (!walkable(x, z)) shut++, (far = Math.max(far, Math.hypot(q.x - x, q.z - z)))
      assert.ok(walkable(q.x, q.z) && joined.has(key(q.x, q.z)), `${m.name}: from ${x}, ${z} to ${q.x}, ${q.z}`)
    }
  }
  console.log(`${n} places, ${shut} of them closed now, furthest set aside ${far.toFixed(1)} m`)
  assert.ok(shut > 100 && far < 8)
})
