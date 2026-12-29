// The Baths of Diocletian in the bigger city: every gate can be walked, every place in the precinct reached, and not too much is drawn.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
process.env.ROME_MAP = '2'
const { great, within, without, greatAt } = await import('../src/landmarks/great.js')
const { walkable, route, sites } = await import('../src/city/world.js')
const { far } = await import('../models/great-far.js')
const { fresh, restore } = await import('../src/game/game.js')
const { saveFile } = await import('../src/map/mapsave.js')
const o = great.diocletian
const near = (u, v, r = 1.5) => { const p = without(o, u, v); let best = null; for (let x = Math.floor(p.x - r); x <= p.x + r; x++) for (let z = Math.floor(p.z - r); z <= p.z + r; z++) { const d = Math.hypot(x - p.x, z - p.z); if (walkable(x, z) && d <= r && (!best || d < best.d)) best = { x, z, d } } return best && { x: best.x, z: best.z } }
const way = (a, b) => { if (a.x === b.x && a.z === b.z) return true; const q = route(a, b)?.at(-1); return !!q && q.x === b.x && q.z === b.z }
const start = near(...o.arrive, 3)
test('every gate is walked straight through', () => {
  for (const w of o.plan.ways) {
    const [u, v] = w.at, k = Math.abs(v) < 1 ? [Math.sign(u), 0] : [0, Math.sign(v)], p = near(u + k[0] * 3, v + k[1] * 3, 2.5), q = near(u - k[0] * 20, v - k[1] * 20, 3), path = p && q && route(p, q)
    assert.ok(path?.length && path.at(-1).x === q.x && path.at(-1).z === q.z && path.length < 45, `${w.name}: ${JSON.stringify([p, q, path?.length])}`)
  }
})
test('every view, quest spot and person is reached from the great gate and from the Forum', () => {
  for (const [name, [u, v]] of [...o.plan.inside.views.map((q) => [q.name, q.at]), ...o.plan.inside.quests.map((q) => [q.name, q.at]), ...o.people.map((q) => ['somebody', q])]) { const p = near(u, v, 2.2); assert.ok(p && way(start, p), `${name} ${u},${v}`) }
  assert.ok(way({ x: 0, z: 3 }, start), 'from the Forum')
})
test('its name stands at the great gate, and the way there ends inside', () => {
  const [u, v] = within(o, sites.diocletian.x, sites.diocletian.z)
  assert.ok(Math.abs(u) < 1 && Math.abs(v - 101) < 1)
  const end = route(start, sites.diocletian).at(-1)
  assert.ok(greatAt(end.x, end.z) === o && o.room(...within(o, end.x, end.z)))
})
test('wherever he stands, less than 80,000 triangles are there to draw', async () => {
  const count = async (k) => { const t = await readFile(new URL(`../models/great-diocletian-${k}.js`, import.meta.url), 'utf8'), a = t.indexOf('let parts = ') + 12; return JSON.parse(t.slice(a, t.indexOf('\n', a))).reduce((n, p) => n + p.count / 3, 0) }
  const names = [...new Set([...Object.keys(o.draw), ...o.inners])], full = Object.fromEntries(await Promise.all(names.map(async (k) => [k, await count(k)]))), low = Object.fromEntries(Object.entries(far.diocletian.far).map(([k, l]) => [k, l.reduce((n, p) => n + p.count / 3, 0)]))
  let most = 0, at = null
  for (let u = -150; u <= 150; u += 2) for (let v = -150; v <= 150; v += 2) { const n = names.reduce((s, k) => s + (o.sees(k, u, v) ? full[k] : low[k] || 0), 0); if (n > most) (most = n), (at = [u, v]) }
  console.log('most triangles', Math.round(most), 'at', at)
  assert.ok(most < 80000, Math.round(most) + ' at ' + at)
})
test('a save made anywhere among the old baths comes out on free ground, inside or beside the lot', () => {
  for (let u = -108; u <= 108; u += 9) for (let v = -104; v <= 104; v += 8) {
    const p = without(o, u, v), s = Object.assign(fresh(), { x: Math.round(p.x), z: Math.round(p.z) }), back = restore(JSON.stringify(saveFile(s)))
    assert.ok(back && walkable(back.x, back.z) && Math.hypot(back.x - p.x, back.z - p.z) < 45, `${u},${v} -> ${back?.x},${back?.z}`)
    assert.ok(way({ x: back.x, z: back.z }, start), `${u},${v} is shut in`)
  }
})
