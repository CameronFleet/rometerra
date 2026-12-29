// The Baths of Titus in the bigger city: they take the plain building's place, the stair is climbed from the Colosseum, nobody is shut in, and they stay light.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
process.env.ROME_MAP = '2'
const { great, within, without } = await import('../src/landmarks/great.js')
const { walkable, route, sites, objects } = await import('../src/city/world.js')
const { far } = await import('../models/great-far.js')
const { fresh, restore } = await import('../src/game/game.js')
const { saveFile } = await import('../src/map/mapsave.js')
const { PLAN } = await import('../src/city/city-plan.js')
const o = great.tituspool
const near = (u, v, r = 1.5) => { const p = without(o, u, v); let best = null; for (let x = Math.floor(p.x - r); x <= p.x + r; x++) for (let z = Math.floor(p.z - r); z <= p.z + r; z++) { const d = Math.hypot(x - p.x, z - p.z); if (walkable(x, z) && d <= r && (!best || d < best.d)) best = { x, z, d } } return best && { x: best.x, z: best.z } }
const path = (a, b) => { if (a && b && a.x === b.x && a.z === b.z) return []; const q = a && b && route(a, b), e = q?.at(-1); return e && e.x === b.x && e.z === b.z ? q : null }
const foot = near(...o.heart)
test('they stand on the plan’s lot, reach over no edge, and the plain building is gone', () => {
  const lot = PLAN.landmarks.find((q) => q.id === 'tituspool')
  assert.deepEqual([o.x, o.z, o.yaw, o.w, o.d], [lot.x, lot.z, lot.yaw, lot.w, lot.d])
  for (const parts of Object.values(far.tituspool.far)) for (const p of parts) assert.ok(p.low[0] > -o.w / 2 && p.high[0] < o.w / 2 && p.low[2] > -o.d / 2 && p.high[2] < o.d / 2)
  assert.deepEqual(objects.filter((q) => q.kind === 'tituspool').map((q) => q.landmark), [o])
})
test('from the Colosseum up the hill and the great stair to the shut doors', () => {
  const up = path(near(-0.5, 66, 3), foot)
  assert.ok(up && up.length < 45, 'the hill: ' + up?.length)
  for (const u of [-5, 0, 5]) { const q = path(foot, near(u, 32)); assert.ok(q && q.length < 16, `${u}: ${q?.length}`) }
  assert.ok(path({ x: 0, z: 20 }, foot), 'from the Forum')
  for (const [u, v] of o.people) assert.ok(path(foot, near(u, v, 2)) && o.height(u, v) !== null, `somebody ${u},${v}`)
})
test('nobody walks behind the wall, and a save made anywhere on the lot comes out on free ground', () => {
  for (let u = -40; u <= 40; u += 4) for (let v = -39; v <= 39; v += 3) {
    const p = without(o, u, v), x = Math.round(p.x), z = Math.round(p.z), [a, b] = within(o, x, z)
    if (Math.abs(a) < 37 && b > -36 && b < 30.5) assert.ok(!walkable(x, z), `${a},${b} is open`)
    const back = restore(JSON.stringify(saveFile(Object.assign(fresh(), { x, z }))))
    assert.ok(back && walkable(back.x, back.z) && path({ x: back.x, z: back.z }, foot), `${u},${v} -> ${back?.x},${back?.z}`)
  }
})
test('they are light: under 18,000 triangles near, under 1,200 far', async () => {
  let n = 0
  for (const k of Object.keys(o.draw)) { const t = await readFile(new URL(`../models/great-tituspool-${k}.js`, import.meta.url), 'utf8'), a = t.indexOf('let parts = ') + 12; n += JSON.parse(t.slice(a, t.indexOf('\n', a))).reduce((q, p) => q + p.count / 3, 0) }
  assert.ok(n < 18000 && Object.values(far.tituspool.far).flat().reduce((q, p) => q + p.count / 3, 0) < 1200, n)
})
