// The Temple of Venus and Roma in the bigger city: all four flights are walked, both goddesses' doors are reached, everybody
// stands on the floor, and nobody who saved on the old plot is left standing in a wall.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { great, without, floorAt } = await import('../src/landmarks/great.js')
const { walkable, route } = await import('../src/city/world.js')
const { fresh, restore } = await import('../src/game/game.js')
const { saveFile } = await import('../src/map/mapsave.js')
const { D } = await import('../tools/street/plan/roma.js')
const o = great.roma
const near = (u, v, r = 1.6) => { const p = without(o, u, v); let best = null; for (let x = Math.floor(p.x - r); x <= p.x + r; x++) for (let z = Math.floor(p.z - r); z <= p.z + r; z++) { const d = Math.hypot(x - p.x, z - p.z); if (walkable(x, z) && d <= r && (!best || d < best.d)) best = { x, z, d } } return best && { x: best.x, z: best.z } }
const steps = (a, b) => { const q = a && b && route(a, b); return q?.length && q.at(-1).x === b.x && q.at(-1).z === b.z ? q.length : 0 }
const start = near(0, 29, 3)
test('every flight is walked straight up', () => {
  for (const [name, a, b] of [['Sacred Way', [0, 28.5], [0, 17]], ['Forum', [-39.5, 0], [-29.5, 0]], ['Colosseum', [39.5, 18.6], [29.5, 18.6]], ['Colosseum, far side', [39.5, -18.6], [29.5, -18.6]]]) {
    const n = steps(near(...a, 2.5), near(...b)); assert.ok(n && n < 26, `${name}: ${n} steps`)
  }
})
test('both doors, the walks, the altar and everybody on the lot are reached from the street', () => {
  const spots = [...o.plan.inside.quests.map((q) => [q.name, q.at]), ...o.people.map((q) => ['somebody', q]), ['Venus’ door', [19.6, 0]], ['behind the columns', [0, 10]], ['behind the columns', [0, -10]], ['colonnade', [12, 22]], ['colonnade', [-12, -22]], ['corner', [-29, -22]]]
  for (const [name, [u, v]] of spots) assert.ok(steps(start, near(u, v)), `${name} ${u},${v}`)
})
test('the floor under his feet is the drawn one', () => {
  for (const [u, v, y] of [[-30, 0, D.deck], [0, 17, D.deck], [30, 3, D.deck], [-24, 0, D.floor], [24, 0, D.floor], [10, 10, D.floor], [-38, 0, 0]]) assert.ok(Math.abs(floorAt(o, u, v) - y) < 0.01, `${u},${v}: ${floorAt(o, u, v)}`)
  let last = null // the ramps meet the floors: no jump of more than two steps in half a metre, but at a wall
  for (let u = -40; u < -22; u += 0.25) { const y = floorAt(o, u, 6); assert.ok(last === null || Math.abs(y - last) < 0.33, `${u}: ${last} to ${y}`); last = y }
  last = null; for (let v = 28; v > 9.5; v -= 0.25) { const y = floorAt(o, 0, v); assert.ok(last === null || Math.abs(y - last) < 0.33, `${v}: ${last} to ${y}`); last = y }
})
test('a save made anywhere on the lot comes out on free ground close by', () => {
  for (let u = -36; u <= 36; u += 4) for (let v = -24; v <= 24; v += 4) {
    const p = without(o, u, v), s = Object.assign(fresh(), { x: Math.round(p.x), z: Math.round(p.z) }), back = restore(JSON.stringify(saveFile(s)))
    assert.ok(back && walkable(back.x, back.z) && Math.hypot(back.x - p.x, back.z - p.z) < 25, `${u},${v} -> ${back?.x},${back?.z}`)
    assert.ok(steps({ x: back.x, z: back.z }, start), `${u},${v} is shut in`)
  }
})
