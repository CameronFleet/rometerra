// The bridges and the aqueducts as kit-bridges.js places them: the arches the sources give, decks the player can cross, piers off
// the streets, arches that end on a pier.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { places, about, crossings } = await import('../src/buildings/kit-bridges.js')
const { plan } = await import('../models/kit-bridges-far.js')
const { decks, bridgeNames, elevation } = await import('../src/map/geography.js')
const { route, nearest } = await import('../src/city/world.js')
const { roadwayAt } = await import('../src/map/viae.js')
await import('../art.js')
const things = places(), aqua = things.filter((o) => o.aqueduct)
test('each bridge over open water has its own number of arches', () => {
  decks.forEach((q, i) => {
    const mine = things.filter((o) => !o.aqueduct && Math.hypot(o.x - q.x, o.z - q.z) < q.length / 2 + 1 && o.parts.some((p) => /span|railed|timber/.test(p.k))), how = about[bridgeNames[i]]
    if (!crossings(q).length) return assert.equal(bridgeNames[i], 'Cestius')
    how.timber ? assert.ok(mine.length > 4) : assert.equal(mine.length, how.arches, bridgeNames[i])
  })
  for (const o of things) for (const p of o.parts) assert.ok(plan[p.k], p.k)
})
test('one crosses every bridge', () => {
  for (const q of decks) {
    const end = (s) => nearest({ x: Math.round(q.x + (s * q.dx * q.length) / 2), z: Math.round(q.z + (s * q.dz * q.length) / 2) }), way = route(end(-1), end(1))
    assert.ok(way.length > 20 && way.length < q.length * 2, way.length + ' steps')
  }
})
test('no pier stands in a street, and every arch ends on one', () => {
  for (const o of aqua) {
    const p = o.parts[0]
    assert.ok(!roadwayAt(p.x, p.z), `${p.x.toFixed(0)}, ${p.z.toFixed(0)}`)
    assert.ok(Math.abs(p.y - elevation(p.x, p.z)) < 0.01)
    const s = o.parts[1]
    if (!s) continue
    const e = [2 * s.x - p.x, 2 * s.z - p.z]
    assert.ok(aqua.some((q) => Math.hypot(q.parts[0].x - e[0], q.parts[0].z - e[1]) < 0.1), 'an arch without a pier at ' + e)
  }
})
test('what it may cost', () => {
  const tris = (v) => aqua.reduce((a, o) => Math.max(a, o.parts.reduce((b, p) => b + plan[p.k][v][1] / 3, 0)), 0)
  assert.ok(tris('near') < 400 && tris('mid') < 200 && tris('far') < 80)
  assert.ok(things.length < 200)
})
