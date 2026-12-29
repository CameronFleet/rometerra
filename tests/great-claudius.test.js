// The Temple of Claudius in the bigger city: both ways up from the south lead into the garden, he walks all over it and up the temple's
// steps, never off the edge, and is never shut in. The plain building and the four cliffs that stood there are gone.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { great, without, within, floorAt } = await import('../src/landmarks/great.js')
const { walkable, route, sites, venues } = await import('../src/city/world.js')
const { elevation } = await import('../src/map/geography.js')
const { fresh, restore } = await import('../src/game/game.js')
const { saveFile } = await import('../src/map/mapsave.js')
const { wallThings } = await import('../src/buildings/hill-kit.js')
const o = great.divusclaudius
const near = (u, v, r = 1.6) => { const p = without(o, u, v); let best = null; for (let x = Math.floor(p.x - r); x <= p.x + r; x++) for (let z = Math.floor(p.z - r); z <= p.z + r; z++) { const d = Math.hypot(x - p.x, z - p.z); if (walkable(x, z) && d <= r && (!best || d < best.d)) best = { x, z, d } } return best && { x: best.x, z: best.z } }
const steps = (a, b) => { if (a && b && a.x === b.x && a.z === b.z) return 1; const q = a && b && route(a, b); return q?.length && q.at(-1).x === b.x && q.at(-1).z === b.z ? q.length : 0 }
const start = near(0, 72, 4)
const high = (x, z) => { const [u, v] = within(o, x, z); return o.lot(u, v, 0) ? o.base + floorAt(o, u, v) : elevation(x, z) } // where his feet are
test('both ways up from the south, from the street straight into the garden', () => {
  assert.ok(start)
  for (const u of [0, 33]) { const n = steps(near(u, 66, 2.5), near(u, 58)); assert.ok(n && n < 40, `way at ${u}: ${n} steps`) }
})
test('the garden, the altar, the temple steps and the porch', () => {
  for (const [u, v] of [o.arrive, o.venue, [0, 40], [0, -34], [-40, -6], [-53, -20], [40, -14], [-24, -14], [-13, -14], [-54, 55], [54, -55]]) assert.ok(steps(start, near(u, v, 2)), `${u},${v}`)
  assert.ok(steps(start, near(-8, -14, 2)) && Math.abs(floorAt(o, -8, -12.14) - 2.6) < 0.05)
})
test('the site and the meeting place are on free ground', () => {
  for (const p of [sites.divusclaudius, venues.divusclaudius]) { const [u, v] = within(o, p.x, p.z); assert.ok(steps(start, near(u, v, 1.3)), `${u},${v}`) }
})
test('wherever he can stand in the garden he can get away again, and the edge is shut all round but for the ways up', () => {
  let n = 0
  for (let x = Math.floor(o.x - 88); x < o.x + 88; x++) for (let z = Math.floor(o.z - 88); z < o.z + 88; z++) {
    const [u, v] = within(o, x, z)
    if (!o.lot(u, v, 0) || !walkable(x, z)) continue
    n++; assert.ok(steps({ x, z }, start), `${u.toFixed(1)},${v.toFixed(1)}`)
    for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) if (walkable(x + a, z + b)) { const d = Math.abs(high(x + a, z + b) - high(x, z)); assert.ok(d < 1.5, `a drop of ${d.toFixed(1)} at ${u.toFixed(1)},${v.toFixed(1)}`) }
  }
  if (process.env.SAY) console.log('open cells', n)
})
test('a save made anywhere up there comes out on free ground close by', () => {
  for (let u = -57; u <= 57; u += 5.3) for (let v = -63; v <= 63; v += 5.3) {
    if (!o.lot(u, v, 0)) continue
    const p = without(o, u, v), s = Object.assign(fresh(), { x: Math.round(p.x), z: Math.round(p.z) }), back = restore(JSON.stringify(saveFile(s)))
    assert.ok(back && walkable(back.x, back.z) && Math.hypot(back.x - p.x, back.z - p.z) < 20, `${u},${v} -> ${back?.x},${back?.z}`)
    assert.ok(steps({ x: back.x, z: back.z }, start), `${u},${v} is shut in`)
  }
})
test('its own walls stand where the four cliffs were drawn', () => {
  const ids = new Set(wallThings().things.map((q) => q.box.id))
  for (const k of [68, 69, 70, 71]) assert.ok(!ids.has('rock-caelian-' + k), 'cliff ' + k)
  assert.ok(ids.has('wall-caelian-182') && ids.has('wall-caelian-189'))
})
