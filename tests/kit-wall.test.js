// The outer wall and its gates as kit-wall.js places them: roads stay clear, one walks through every gate, the wall has no gaps
// but those the game leaves, and what is drawn stands on ground the game closes.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { places, forms } = await import('../src/buildings/kit-wall.js')
const { plan } = await import('../models/kit-wall-far.js')
const { gateSites, walkable, route, nearest, GATE } = await import('../src/city/world.js')
const { gateNames, elevation, onBridge } = await import('../src/map/geography.js')
const { viae, roadwayAt } = await import('../src/map/viae.js')
await import('../art.js') // (the walls at the arches)
const things = places(), gates = things.filter((o) => o.gate)
const inPart = (p, x, z, r = 0) => {
  const b = plan[p.k].box, c = Math.cos(p.yaw), s = Math.sin(p.yaw), u = (x - p.x) * c - (z - p.z) * s, v = (x - p.x) * s + (z - p.z) * c
  return u > b[0] * p.sx - r && u < b[3] * p.sx + r && v > b[2] * p.sz - r && v < b[5] * p.sz + r ? [u, v] : null
}
test('sixteen gates, each with a form of its own list', () => {
  assert.deepEqual(gates.map((o) => o.gate), gateNames)
  assert.deepEqual(Object.keys(forms).sort(), [...gateNames].sort())
  for (const o of things) for (const p of o.parts) assert.ok(plan[p.k], p.k)
})
test('the roads go through the gates and nowhere through the stone', () => {
  gateSites.forEach((g, i) => {
    for (const via of viae) for (const s of via.segs) for (let t = 0; t <= s.l; t += 0.5) for (const off of [1.6 - via.half, 0, via.half - 1.6]) { // (the carriageway: where a road bends right at a gate, its footway touches a pier)
      const x = s.x + s.dx * t - s.dz * off, z = s.z + s.dz * t + s.dx * off
      if (Math.hypot(x - g.x, z - g.z) > 14 * g.scale) continue
      if (gateNames[i] === 'Praenestina' && via.key === 'via-praenestina' && off) continue // (it bends right before this gate: its edge has always cut the pier's corner)
      for (const p of gates[i].parts) { const at = inPart(p, x, z); if (at && Math.abs(at[1]) < 3 * g.scale) assert.ok(/gate/.test(p.k) && Math.abs(at[0]) < (GATE.open / 2) * g.scale + 0.05, `${gateNames[i]}: ${p.k} at ${at.map((v) => v.toFixed(1))}`) }
    }
  })
})
test('one walks through every gate, from one side to the other', () => {
  gateSites.forEach((g, i) => {
    const at = (d) => nearest({ x: Math.round(g.x + Math.sin(g.yaw) * d), z: Math.round(g.z + Math.cos(g.yaw) * d) }), a = at(-13), b = at(13), way = route(a, b)
    assert.ok(way.length > 10 && way.length < 60, `${gateNames[i]}: ${way.length} steps`)
  })
})
test('towers and steps stand on closed ground, but for a metre at some corners', () => {
  const open = new Set()
  for (const o of things) for (const p of o.parts) {
    if (!/tower|steps/.test(p.k)) continue
    const b = plan[p.k].box, c = Math.cos(p.yaw), s = Math.sin(p.yaw)
    for (let u = b[0] + 0.4; u <= b[3] - 0.3; u += 0.5) for (let v = b[2] + 0.4; v <= b[5] - 0.4; v += 0.5) { const x = Math.round(p.x + u * c + v * s), z = Math.round(p.z - u * s + v * c); if (walkable(x, z)) open.add(x + ',' + z); assert.ok(!roadwayAt(x, z), p.k + ' in a road at ' + x + ',' + z) }
  }
  assert.ok(open.size < 130, 'open cells: ' + open.size)
})
test('stretches keep their own length', () => {
  for (const o of things) if (!o.gate) assert.ok(o.parts[0].sx > 0.4 && o.parts[0].sx < 1.4, `${o.x.toFixed(0)}, ${o.z.toFixed(0)}: ${o.parts[0].k} ${o.parts[0].sx}`)
})
test('the wall runs on without gaps: every end meets a stretch, a gate, a tower, water or a road', () => {
  const ends = things.filter((o) => !o.gate).flatMap((o) => { const p = o.parts[0], l = (plan[p.k].box[3] * p.sx), c = Math.cos(p.yaw), s = -Math.sin(p.yaw); return [-1, 1].map((k) => ({ o, x: p.x + c * l * k, z: p.z + s * l * k, y: p.y + (p.lean || 0) * l * k })) })
  const loose = ends.filter((e) => !ends.some((f) => f.o !== e.o && Math.hypot(f.x - e.x, f.z - e.z) < 2.6) && !gateSites.some((g) => Math.abs(Math.hypot(g.x - e.x, g.z - e.z) - GATE.pier * g.scale) < 2.5))
  const bare = loose.filter((e) => !things.some((o) => o.parts.some((p) => /tower/.test(p.k) && Math.hypot(p.x - e.x, p.z - e.z) < 5)))
  assert.ok(bare.length <= 8, bare.map((e) => `${e.x.toFixed(0)},${e.z.toFixed(0)}`).join(' '))
  for (const e of ends) assert.ok(Math.abs(e.y - elevation(e.x, e.z)) < 0.25, `floats at ${e.x.toFixed(0)}, ${e.z.toFixed(0)}: ${(e.y - elevation(e.x, e.z)).toFixed(2)}`)
})
test('what it may cost', () => {
  const tris = (o, v) => o.parts.reduce((a, p) => a + plan[p.k][v][1] / 3, 0)
  for (const o of gates) assert.ok(tris(o, 'near') < 3800 && tris(o, 'mid') < 850 && tris(o, 'far') < 250, `${o.gate}: ${['near', 'mid', 'far'].map((v) => tris(o, v))}`)
  assert.ok(things.length < 1560)
})
