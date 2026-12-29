// The Porta Fontinalis and the Porta Capena on the bigger map: the road and its people go through, those who stand by a
// gate stand clear of it, and a save made on the lot comes out on free ground.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { great, greats, within, without } = await import('../src/landmarks/great.js')
const { walkable, route, nearest, sites } = await import('../src/city/world.js')
const { viae } = await import('../src/map/viae.js')
const { shrines } = await import('../src/landmarks/monuments.js')
const { archSites } = await import('../art.js')
const gates = { mark138: ['via-flaminia-urbs'], mark129: ['via-appia', 'via-appia-in'] }
const solid = (o, u, v, r) => o.boxes.some(([x, z, w, d, from]) => from < 2.2 && Math.abs(u - x) < w / 2 + r && Math.abs(v - z) < d / 2 + r)
for (const [id, roads] of Object.entries(gates)) {
  const o = great[id]
  test(id + ': its road is clear to both kerbs, and one can walk through', () => {
    for (const key of roads) for (const via of viae.filter((v) => v.key === key)) for (const s of via.segs) for (let t = 0; t <= s.l; t += 0.5) for (const off of [-via.half, 0, via.half]) {
      const [u, v] = within(o, s.x + s.dx * t - s.dz * off, s.z + s.dz * t + s.dx * off)
      if (Math.abs(v) < 6 && Math.abs(u) < 14) assert.ok(!solid(o, u, v, 0.3), `${key} at ${u.toFixed(1)}, ${v.toFixed(1)}`)
    }
    const spot = (u, v) => { const p = without(o, u, v); return nearest({ x: Math.round(p.x), z: Math.round(p.z) }) }
    const a = spot(0, -12), b = spot(0, 12), way = route(a, b)
    assert.ok(way.length > 10 && way.length < 45, 'steps through: ' + way.length)
  })
  test(id + ': no other street runs into it', () => {
    const hit = new Set()
    for (const via of viae) for (const s of via.segs) for (let t = 0; t <= s.l; t += 0.5) for (const off of [-via.half, 0, via.half]) {
      const [u, v] = within(o, s.x + s.dx * t - s.dz * off, s.z + s.dz * t + s.dx * off)
      if (solid(o, u, v, 0)) hit.add(via.key)
    }
    assert.deepEqual([...hit], [])
  })
  test(id + ': a save on the lot comes out near by, on free ground', () => {
    for (let u = -14; u <= 14; u += 2) for (let v = -4; v <= 4; v += 2) {
      const p = without(o, u, v), q = nearest({ x: Math.round(p.x), z: Math.round(p.z) }), i = within(o, q.x, q.z)
      assert.ok(walkable(q.x, q.z) && Math.hypot(q.x - p.x, q.z - p.z) < 16, `${u}, ${v}: ${JSON.stringify(q)}`)
      assert.ok(!solid(o, ...i, 0), `${u}, ${v} comes out in the stone`)
    }
  })
  test(id + ': the plain arch has made way for it', () => {
    const mark = shrines.find((m) => m.id === id)
    assert.equal(mark.landmark, o)
    assert.ok(!archSites.has(id))
    assert.ok(walkable(Math.round(mark.x), Math.round(mark.z)))
  })
}
test('those who stand at the Porta Fontinalis stand clear of it, and can be reached', () => {
  for (const id of ['septimus', 'levy-gate', 'eros-desk']) {
    const s = sites[id]
    if (!s) continue
    const [u, v] = within(great.mark138, s.x, s.z)
    assert.ok(!solid(great.mark138, u, v, 0.8), id)
    const way = route(nearest({ x: -76, z: -150 }), nearest({ x: Math.round(s.x), z: Math.round(s.z) }))
    assert.ok(way.length, id)
  }
})
test('their people stand on free ground, not in the road\'s way of anything solid', () => {
  for (const id in gates) for (const [u, v] of great[id].people) assert.ok(!solid(great[id], u, v, 0.4), `${id} ${u}, ${v}`)
  assert.equal(greats.filter((o) => o.id in gates).length, 2)
})
