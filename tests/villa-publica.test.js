// The Villa Publica in the bigger city: its garden ways are open, the altar of Mars is reached through them, and it stays light.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
process.env.ROME_MAP = '2'
const { great, within, without } = await import('../src/landmarks/great.js')
const { walkable, route, nearest, objects } = await import('../src/city/world.js')
const { far } = await import('../models/great-far.js')
const { fresh, restore } = await import('../src/game/game.js')
const { saveFile } = await import('../src/map/mapsave.js')
const { PLAN } = await import('../src/city/city-plan.js')
const { teachers } = await import('../src/quests/vows.js')
const { roadPlaces } = await import('../quests/road.js')
const { viae } = await import('../src/map/viae.js')
const o = great.villa
const spot = (u, v) => { const p = without(o, u, v); return nearest({ x: Math.round(p.x), z: Math.round(p.z) }) }
const solid = (u, v, r) => o.boxes.some(([x, z, w, d, from]) => from < 2.2 && Math.abs(u - x) < w / 2 + r && Math.abs(v - z) < d / 2 + r)
const start = spot(...o.arrive)
test('it stands on the plan’s lot, and nothing of it reaches over the edge', () => {
  const lot = PLAN.landmarks.find((q) => q.id === 'villa')
  assert.deepEqual([o.x, o.z, o.yaw, o.w, o.d], [lot.x, lot.z, lot.yaw, lot.w, lot.d])
  for (const parts of Object.values(far.villa.far)) for (const p of parts) assert.ok(p.low[0] > -o.w / 2 && p.high[0] < o.w / 2 && p.low[2] > -o.d / 2 && p.high[2] < o.d / 2)
})
test('the plain court that stood for it is gone', () => {
  assert.equal(objects.find((q) => q.kind === 'villa').landmark, o)
})
test('both garden ways are at least 2.4 m wide and lead through', () => {
  for (const u of [-21, 21]) {
    for (let v = -15; v <= 15; v += 0.5) for (const off of [-1.2, 0, 1.2]) assert.ok(o.height(u + off, v) === 0, `${u + off}, ${v}`)
    const way = route(spot(u, 16), spot(u, -16))
    assert.ok(way.length > 20 && way.length < 48, 'steps through: ' + way.length)
  }
})
test('the altar of Mars is reached from the front, by the short way', () => {
  const s = roadPlaces['ara-martis'], ara = teachers.find((t) => t.id === 'ara-martis'), end = nearest({ x: Math.round(s.x), z: Math.round(s.z) }), way = route(start, end)
  assert.ok(within(o, ara.x, ara.z)[1] < -o.d / 2, 'it stands behind the lot')
  assert.ok(Math.hypot(end.x - s.x, end.z - s.z) < 2 && !solid(...within(o, s.x, s.z), 0.4), 'his place at the altar is free')
  assert.ok(way.length && way.length < 75, 'steps: ' + way.length)
  const inTheLot = way.map((p) => within(o, p.x, p.z)).filter(([, v]) => v < -5 && v > -13)
  assert.ok(inTheLot.length && inTheLot.every(([u]) => u > 18 && u < 24))
})
test('views, quest spots and people are reached and stand clear', () => {
  for (const [u, v] of [...o.plan.inside.views, ...o.plan.inside.quests].map((q) => q.at).concat(o.people)) {
    assert.ok(!solid(u, v, 0.3), `${u}, ${v}`)
    const to = spot(u, v)
    assert.ok((to.x === start.x && to.z === start.z) || route(start, to).length, `${u}, ${v}`)
  }
})
test('no street runs into it', () => {
  for (const via of viae) for (const s of via.segs) for (let t = 0; t <= s.l; t += 0.5) for (const off of [-via.half, 0, via.half]) {
    const [u, v] = within(o, s.x + s.dx * t - s.dz * off, s.z + s.dz * t + s.dx * off)
    assert.ok(!solid(u, v, 0), via.key)
  }
})
test('a save made anywhere on its lot comes out on free ground close by', () => {
  for (let u = -66; u <= 66; u += 3) for (let v = -14; v <= 14; v += 2) {
    const p = without(o, u, v), s = Object.assign(fresh(), { x: Math.round(p.x), z: Math.round(p.z) }), back = restore(JSON.stringify(saveFile(s)))
    assert.ok(back && walkable(back.x, back.z) && Math.hypot(back.x - p.x, back.z - p.z) < 16, `${u},${v} -> ${back?.x},${back?.z}`)
    assert.ok((back.x === start.x && back.z === start.z) || route({ x: back.x, z: back.z }, start).length, `${u},${v} is shut in`)
  }
})
test('it is light: 12,000 triangles near, 900 far', async () => {
  let n = 0
  for (const k of Object.keys(o.draw)) { const t = await readFile(new URL(`../models/great-villa-${k}.js`, import.meta.url), 'utf8'), a = t.indexOf('let parts = ') + 12; n += JSON.parse(t.slice(a, t.indexOf('\n', a))).reduce((q, p) => q + p.count / 3, 0) }
  assert.ok(n <= 12000 && Object.values(far.villa.far).flat().reduce((q, p) => q + p.count / 3, 0) <= 900, n)
})
