// The Portico of Octavia in the bigger city: gate, side arches and colonnade are walked, every place is reached, and it stays light.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
process.env.ROME_MAP = '2'
const { great, within, without, greatAt } = await import('../src/landmarks/great.js')
const { walkable, route, sites } = await import('../src/city/world.js')
const { far } = await import('../models/great-far.js')
const { fresh, restore } = await import('../src/game/game.js')
const { saveFile } = await import('../src/map/mapsave.js')
const { PLAN } = await import('../src/city/city-plan.js')
const o = great.octavia
const near = (u, v, r = 1.6) => { const p = without(o, u, v); let best = null; for (let x = Math.floor(p.x - r); x <= p.x + r; x++) for (let z = Math.floor(p.z - r); z <= p.z + r; z++) { const d = Math.hypot(x - p.x, z - p.z); if (walkable(x, z) && d <= r && (!best || d < best.d)) best = { x, z, d } } return best && { x: best.x, z: best.z } }
const path = (a, b) => { if (a && b && a.x === b.x && a.z === b.z) return []; const q = a && b && route(a, b), e = q?.at(-1); return e && e.x === b.x && e.z === b.z ? q : null }
const start = near(...o.arrive, 3)
test('it stands on the plan’s lot, and nothing of it reaches over the edge', () => {
  const lot = PLAN.landmarks.find((q) => q.id === 'octavia')
  assert.deepEqual([o.x, o.z, o.yaw, o.w, o.d], [lot.x, lot.z, lot.yaw, lot.w, lot.d])
  for (const parts of Object.values(far.octavia.far)) for (const p of parts) assert.ok(p.low[0] > -o.w / 2 && p.high[0] < o.w / 2 && p.low[2] > -o.d / 2 && p.high[2] <= o.d / 2 + 0.01)
})
test('through the gate, by its side arches, and all the way round under the roof', () => {
  assert.ok(path({ x: 0, z: 20 }, start), 'from the Forum')
  const round = [[0, 25], [0, 17.1], [-9, 17.1], [-17.5, 17], [-17.5, 0], [-17.5, -19.4], [0, -19.4], [17.5, -19.4], [17.5, 0], [17.5, 17], [9, 17.1], [0, 17.1], [0, 10.5]]
  for (let i = 1; i < round.length; i++) { const q = path(near(...round[i - 1]), near(...round[i])), d = Math.hypot(round[i][0] - round[i - 1][0], round[i][1] - round[i - 1][1]); assert.ok(q && q.length < d * 1.5 + 6, `${round[i - 1]} to ${round[i]}: ${q?.length}`) }
})
test('every view, quest spot, person and temple porch is reached, and its name leads into the court', () => {
  for (const [name, [u, v]] of [...o.plan.inside.views, ...o.plan.inside.quests].map((q) => [q.name, q.at]).concat(o.people.map((q) => ['somebody', q]), [['Jupiter’s porch', [8.7, 0.6]], ['Juno’s porch', [-8.7, 0.6]]])) assert.ok(path(start, near(u, v)), `${name} ${u},${v}`)
  const end = route(start, sites.octavia).at(-1)
  assert.ok(greatAt(end.x, end.z) === o && o.room(...within(o, end.x, end.z)))
})
test('a save made anywhere on its lot comes out on free ground close by', () => {
  for (let u = -22; u <= 22; u += 2) for (let v = -24; v <= 24; v += 2) {
    const p = without(o, u, v), s = Object.assign(fresh(), { x: Math.round(p.x), z: Math.round(p.z) }), back = restore(JSON.stringify(saveFile(s)))
    assert.ok(back && walkable(back.x, back.z) && Math.hypot(back.x - p.x, back.z - p.z) < 15, `${u},${v} -> ${back?.x},${back?.z}`)
    assert.ok(path({ x: back.x, z: back.z }, start), `${u},${v} is shut in`)
  }
})
test('it is light: 14,000 triangles near, under 1,000 far', async () => {
  let n = 0
  for (const k of Object.keys(o.draw)) { const t = await readFile(new URL(`../models/great-octavia-${k}.js`, import.meta.url), 'utf8'), a = t.indexOf('let parts = ') + 12; n += JSON.parse(t.slice(a, t.indexOf('\n', a))).reduce((q, p) => q + p.count / 3, 0) }
  assert.ok(n <= 14000 && Object.values(far.octavia.far).flat().reduce((q, p) => q + p.count / 3, 0) < 1000, n)
})
