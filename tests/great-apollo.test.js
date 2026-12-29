// The Temple of Apollo Medicus in the bigger city: he gets round its front and sides, nobody stands on it, the quest's place and the vow's
// teacher are free and can be reached, and nobody who saved on its lot is left standing in a wall.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { great, without, floorAt } = await import('../src/landmarks/great.js')
const { walkable, route } = await import('../src/city/world.js')
const { fresh, restore } = await import('../src/game/game.js')
const { saveFile } = await import('../src/map/mapsave.js')
const { hearthPlaces } = await import('../quests/hearth.js')
const { teachers } = await import('../src/quests/vows.js')
const o = great.apollo
const own = (x, z) => [(x - o.x) * o.c - (z - o.z) * o.s, (x - o.x) * o.s + (z - o.z) * o.c]
const near = (u, v, r = 1.6) => { const p = without(o, u, v); let best = null; for (let x = Math.floor(p.x - r); x <= p.x + r; x++) for (let z = Math.floor(p.z - r); z <= p.z + r; z++) { const d = Math.hypot(x - p.x, z - p.z); if (walkable(x, z) && d <= r && (!best || d < best.d)) best = { x, z, d } } return best && { x: best.x, z: best.z } }
const steps = (a, b) => { const q = a && b && route(a, b); return q?.length && q.at(-1).x === b.x && q.at(-1).z === b.z ? q.length : 0 }
const start = near(0, 17, 3)
test('it stands on its own lot, in no other great building', () => {
  assert.ok(o); assert.deepEqual([o.w, o.d].map(Math.round), [14, 24])
  for (const p of Object.values(great)) if (p !== o) { const [u, v] = own(p.x, p.z); assert.ok(Math.hypot(u, v) > 14, p.id) }
})
test('the quest place, the teacher, the front and everybody there can be reached', () => {
  assert.ok(start)
  const quest = hearthPlaces['apollo-medicus'], teacher = teachers.find((t) => t.vow === 'apollo')
  for (const [name, p, r] of [['quest', quest, 1.6], ['teacher', teacher, 2]]) {
    const [u, v] = own(p.x, p.z); if (process.env.SAY) console.log(name, p.x, p.z, u.toFixed(1), v.toFixed(1))
    assert.ok(v > o.d / 2 && Math.abs(u) < 8 && v < o.d / 2 + 5, name + ' is not in the forecourt'); assert.ok(steps(start, near(u, v, r)), name)
  }
  for (const [name, [u, v], r] of [['front', o.arrive], ['venue', o.venue, 2], ...o.people.map((q) => ['somebody', q])]) assert.ok(steps(start, near(u, v, r)), name)
})
test('nobody gets up on it, and no open cell on the lot is a trap', () => {
  for (let x = Math.floor(o.x - 15); x < o.x + 15; x++) for (let z = Math.floor(o.z - 15); z < o.z + 15; z++) {
    const [u, v] = own(x, z); if (Math.abs(u) > o.w / 2 || Math.abs(v) > o.d / 2 || !walkable(x, z)) continue
    assert.equal(floorAt(o, u, v), 0); assert.ok(v > 11, `open at ${u.toFixed(1)},${v.toFixed(1)}`); assert.ok(steps({ x, z }, start), `${u.toFixed(1)},${v.toFixed(1)}`)
  }
})
test('a save made anywhere on the lot comes out on free ground close by', () => {
  for (let u = -o.w / 2; u <= o.w / 2; u += 1.7) for (let v = -o.d / 2; v <= o.d / 2; v += 1.7) {
    const p = without(o, u, v), s = Object.assign(fresh(), { x: Math.round(p.x), z: Math.round(p.z) }), back = restore(JSON.stringify(saveFile(s)))
    assert.ok(back && walkable(back.x, back.z) && Math.hypot(back.x - p.x, back.z - p.z) < 26, `${u},${v} -> ${back?.x},${back?.z}`)
    assert.ok(steps({ x: back.x, z: back.z }, start), `${u},${v} is shut in`)
  }
})
