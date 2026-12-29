// The Temple of the Deified Trajan in the bigger city: it takes the plain temple's place, its steps and porch are walked,
// and nobody who saved on the lot is left standing in a wall.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { great, without, floorAt } = await import('../src/landmarks/great.js')
const { objects, walkable, route, nearest } = await import('../src/city/world.js')
const { fresh, restore } = await import('../src/game/game.js')
const { saveFile } = await import('../src/map/mapsave.js')
const { D } = await import('../tools/street/plan/divi.js')
const o = great.divi
const near = (u, v) => nearest(without(o, u, v))
const reached = (a, b) => (a.x === b.x && a.z === b.z) || (() => { const w = route(a, b); return !!w?.length && w.at(-1).x === b.x && w.at(-1).z === b.z })()
test('only the new temple stands on the lot', () => {
  const own = objects.filter((q) => q.kind === 'divi')
  assert.equal(own.length, 1)
  assert.ok(own[0].landmark.great)
})
test('steps and porch are reached from every side', () => {
  for (let i = 0; i < 12; i++) assert.ok(reached(near(26 * Math.cos((i * Math.PI) / 6), 26 * Math.sin((i * Math.PI) / 6)), near(...o.venue)), `side ${i}`)
  for (const [u, v] of o.people) assert.ok(reached(near(0, 19), near(u, v)), `${u},${v}`)
  assert.ok(Math.abs(floorAt(o, ...o.venue) - D.high) < 0.01)
})
test('a save made anywhere on the lot comes out on free ground close by', () => {
  for (let u = -16; u <= 16; u += 4) for (let v = -17; v <= 17; v += 4) {
    const p = without(o, u, v), back = restore(JSON.stringify(saveFile(Object.assign(fresh(), { x: Math.round(p.x), z: Math.round(p.z) }))))
    assert.ok(back && walkable(back.x, back.z) && Math.hypot(back.x - p.x, back.z - p.z) < 25, `${u},${v}`)
    assert.ok(reached({ x: back.x, z: back.z }, near(0, 19)), `${u},${v} is shut in`)
  }
})
