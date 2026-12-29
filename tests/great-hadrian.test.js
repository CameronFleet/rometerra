// The Mausoleum of Hadrian in the bigger city: gate, door, ramp and tomb room are walked, the lens stays under the vaults,
// little enough is drawn for a phone, and nobody who saved among the old tomb's walls is left standing in a new one.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
process.env.ROME_MAP = '2'
const { great, within, without, shut, barred, floorAt } = await import('../src/landmarks/great.js')
const { walkable, route, sites } = await import('../src/city/world.js')
const { far } = await import('../models/great-far.js')
const { fresh, restore } = await import('../src/game/game.js')
const { saveFile } = await import('../src/map/mapsave.js')
const { D, HIGH, back } = await import('../tools/street/plan/hadrian.js')
const o = great.hadrian
const near = (u, v, r = 1.5) => { const p = without(o, u, v); let best = null; for (let x = Math.floor(p.x - r); x <= p.x + r; x++) for (let z = Math.floor(p.z - r); z <= p.z + r; z++) { const d = Math.hypot(x - p.x, z - p.z); if (walkable(x, z) && d <= r && (!best || d < best.d)) best = { x, z, d } } return best && { x: best.x, z: best.z } }
const path = (a, b) => { const q = route(a, b); return q?.length && q.at(-1).x === b.x && q.at(-1).z === b.z ? q : null }
const start = near(0, 60, 4)
test('it stands where the plan has it, its marker at the peacock gate and its height at the chariot', () => {
  assert.deepEqual([o.x, o.z, o.yaw, o.w, o.d], [-935, -680, 0.0873, 56.25, 56.25])
  const [u, v] = within(o, sites.hadrian.x, sites.hadrian.z)
  assert.ok(Math.abs(u) < 1 && v > 28 && v < 32 && walkable(Math.round(sites.hadrian.x), Math.round(sites.hadrian.z)), `${u},${v}`)
  assert.ok(o.h > 34 && o.h < 35)
})
test('from the bridge through gate and door, up the ramp, to the tomb room: every view, quest spot and person', () => {
  assert.ok(start)
  for (const [name, [u, v]] of [...o.plan.inside.views.map((q) => [q.name, q.at]), ...o.plan.inside.quests.map((q) => [q.name, q.at]), ...o.people.map((q) => [q[3], q]), ['hall', o.venue], ['tomb', back(0, -2)]]) {
    const p = near(u, v, 1.6), q = p && path(start, p)
    assert.ok(q, `${name} ${u},${v}`)
    if (name !== 'tomb') continue
    // Up the ramp, not through a wall: the floor under him rises by no more than a step from one metre to the next.
    const h = q.map((c) => floorAt(o, ...within(o, c.x, c.z)))
    assert.ok(Math.abs(h.at(-1) - HIGH) < 0.01 && h.every((n, i) => !i || Math.abs(n - h[i - 1]) < 0.6), JSON.stringify(h))
    assert.ok(q.length > 50, q.length + ' steps')
  }
})
test('the lens has a ceiling over it wherever he can stand inside, and is never let over or into a wall', () => {
  const walls = Object.values(o.plan.boxes).flat().filter((b) => b[5] > 12)
  const walled = (u, v) => walls.some(([x, z, w, d, , , turn = 0]) => { const a = u - x, b = v - z, c = Math.cos(turn), s = Math.sin(turn); return Math.abs(a * c - b * s) < w / 2 && Math.abs(a * s + b * c) < d / 2 })
  let shut = 0
  for (let u = -26; u <= 26; u += 0.25) for (let v = -26; v <= 26; v += 0.25) {
    if (!o.room(u, v)) continue
    if (walled(u, v)) { assert.ok(o.low(u, v) > 20, `in the wall: ${u},${v}`); shut++ }
    if (o.height(u, v) === null) continue
    const up = o.ceiling(u, v) - o.height(u, v)
    assert.ok(o.room(u, v) && up > 2.6 && up < 4.7, `${u},${v}: ${up}`)
  }
  assert.ok(shut > 100)
  // Walls as high as the drum: beside a lower one the lens once rose over the ramp and lost him.
  assert.ok([...o.plan.boxes.ramp].every((b) => b[5] > 12))
})
test('while its rooms are not here the door is shut, and the step outside is free', () => {
  shut.add('hadrian')
  for (const at of o.steps) assert.ok(!o.gate(...at) && near(...at), String(at))
  assert.ok(barred(without(o, 0, 28), without(o, 0, 25)))
  shut.delete('hadrian')
})
test('all of it together is less than 25,000 triangles', async () => {
  const count = async (k) => { const t = await readFile(new URL(`../models/great-hadrian-${k}.js`, import.meta.url), 'utf8'), a = t.indexOf('let parts = ') + 12; return JSON.parse(t.slice(a, t.indexOf('\n', a))).reduce((n, p) => n + p.count / 3, 0) }
  const all = (await Promise.all(['tomb', 'fence', 'shut', 'rooms', 'ramp', 'urns', 'mass', 'sunlight', 'shafts'].map(count))).reduce((a, b) => a + b), low = Object.values(far.hadrian.far).flat().reduce((n, p) => n + p.count / 3, 0)
  assert.ok(all < 25000 && low < 1400, `${all} and ${low}`)
})
test('a save made anywhere on the lot comes out on free ground, with a way to the bridge', () => {
  for (let u = -30; u <= 30; u += 3) for (let v = -30; v <= 33; v += 3) {
    const p = without(o, u, v), s = Object.assign(fresh(), { x: Math.round(p.x), z: Math.round(p.z) }), q = restore(JSON.stringify(saveFile(s)))
    assert.ok(q && walkable(q.x, q.z) && Math.hypot(q.x - p.x, q.z - p.z) < 25, `${u},${v} -> ${q?.x},${q?.z}`)
    assert.ok(path({ x: q.x, z: q.z }, start), `${u},${v} is shut in`)
  }
})
