// The Theatre of Marcellus in the bigger city: it stands on its lot, every way in is walked, every part is reached, everybody
// stands on its floor, and nobody who saved on the old theatre's ground is left standing in a wall.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const { great, within, without, floorAt, greatAt } = await import('../src/landmarks/great.js')
const { walkable, route, sites } = await import('../src/city/world.js')
const { far } = await import('../models/great-far.js')
const { readFile } = await import('node:fs/promises')
const { fresh, restore } = await import('../src/game/game.js')
const { saveFile } = await import('../src/map/mapsave.js')
const { PLAN } = await import('../src/city/city-plan.js')
const o = great.marcellus
const near = (u, v, r = 2.2) => { const p = without(o, u, v); let best = null; for (let x = Math.floor(p.x - r); x <= p.x + r; x++) for (let z = Math.floor(p.z - r); z <= p.z + r; z++) { const d = Math.hypot(x - p.x, z - p.z); if (walkable(x, z) && d <= r && (!best || d < best.d)) best = { x, z, d } } return best && { x: best.x, z: best.z } }
const path = (a, b) => { if (a && b && a.x === b.x && a.z === b.z) return []; const q = a && b && route(a, b), e = q?.at(-1); return e && e.x === b.x && e.z === b.z ? q : null }
const gate = near(0, 35, 3)
test('it stands on the plan’s lot, and nothing of it reaches over the edge', () => {
  const lot = PLAN.landmarks.find((q) => q.id === 'marcellus')
  assert.deepEqual([o.x, o.z, o.yaw, o.w, o.d], [lot.x, lot.z, lot.yaw, lot.w, lot.d])
  for (const parts of Object.values(far.marcellus.far)) for (const p of parts) assert.ok(p.low[0] > -o.w / 2 && p.high[0] < o.w / 2 && p.low[2] > -o.d / 2 && p.high[2] < o.d / 2)
})
test('all three ways in are open, and he walks from the river gate over the stage to the seats', () => {
  const from = path({ x: 0, z: 20 }, gate)
  assert.ok(from, 'from the Forum')
  for (const [name, a, b, most] of [['river gate', [0, 34], [0, 16], 30], ['stage to floor', [-3, 11.4], [0, 2.5], 30], ['middle stair', [0, 0], [0, -18.6], 30], ['east lane', [42, 6.8], [24, 6.8], 30], ['west lane', [-42, 6.8], [-24, 6.8], 30]]) {
    const q = path(near(...a), near(...b))
    assert.ok(q && q.length < most, `${name}: ${q?.length}`)
  }
})
test('every view, quest spot and person is reached from the street, and stands on the floor', () => {
  for (const [name, [u, v]] of [...o.plan.inside.views, ...o.plan.inside.quests].map((q) => [q.name, q.at]).concat(o.people.map((q) => ['somebody', q]))) assert.ok(path(gate, near(u, v)), `${name} ${u},${v}`)
  for (const [u, v] of o.people) assert.ok(o.height(u, v) !== null && Math.abs(floorAt(o, u, v)) < 0.02, `${u},${v}`)
  assert.ok(path(gate, near(0, 0)) && walkable(Math.round(sites.marcellus.x), Math.round(sites.marcellus.z)))
})
test('a save made anywhere on its lot comes out on free ground close by', () => {
  for (let u = -42; u <= 42; u += 4) for (let v = -33; v <= 33; v += 4) {
    const p = without(o, u, v), s = Object.assign(fresh(), { x: Math.round(p.x), z: Math.round(p.z) }), back = restore(JSON.stringify(saveFile(s)))
    assert.ok(back && walkable(back.x, back.z) && Math.hypot(back.x - p.x, back.z - p.z) < 25, `${u},${v} -> ${back?.x},${back?.z}`)
    assert.ok(path(gate, { x: back.x, z: back.z }), `${u},${v} is shut in`)
  }
})
test('it is light: under 36,000 triangles near, under 1,700 far', async () => {
  const count = async (k) => { const t = await readFile(new URL(`../models/great-marcellus-${k}.js`, import.meta.url), 'utf8'), a = t.indexOf('let parts = ') + 12; return JSON.parse(t.slice(a, t.indexOf('\n', a))).reduce((n, p) => n + p.count / 3, 0) }
  let n = 0
  for (const k of ['outer', 'house', 'seats', 'show']) n += await count(k)
  const low = Object.values(far.marcellus.far).flat().reduce((q, p) => q + p.count / 3, 0)
  console.log('triangles', n, low)
  assert.ok(n < 36000 && low < 1700)
})
