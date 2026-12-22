import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { regions, regionAt, regionOf, regionWalkable, regionNearest, packSave, unpackSave, closeCells, reopen, artOf } from '../regions.js'
import { STREETS, LOTS, CX } from '../ostia.js'
import { walkable, nearest, route, sites } from '../world.js'
import { bounds, elevation, district } from '../geography.js'
import { fresh, restore } from '../game.js'
import { drape } from '../drape.js'
import { bytes, packGeometry, packScene, setTree, treeBytes, MIN } from '../pack.js'
const { ostia } = regions

test('a region stands clear of the city, inside what multiplayer can send', () => {
  for (const r of Object.values(regions)) {
    assert.ok(r.bounds[0] > bounds[1] + 265, 'further than the fog from the city')
    assert.ok(Math.max(...r.bounds.map(Math.abs)) < 3276)
    assert.equal(regionAt(r.arrival.x, r.arrival.z), r)
    assert.ok(regionWalkable(r, r.arrival.x, r.arrival.z))
    assert.equal(regionOf(r.city), null)
    assert.ok(walkable(r.city.x, r.city.z))
  }
  assert.equal(regionAt(0, 3), null)
  assert.equal(elevation(CX, 0), 0)
  assert.match(district(CX, 0), /Ostia/)
})
test('every street in Ostia is open end to end and leads to the next place', () => {
  for (const q of STREETS) {
    const ends = [[q.x0, q.z0], [q.x1, q.z1]].map(([x, z]) => ({ x: CX + x, z }))
    for (const e of ends) {
      assert.ok(regionWalkable(ostia, e.x, e.z), q.name + ' end is open')
      assert.ok(route(ostia.arrival, e), q.name + ' can be reached')
    }
    const n = Math.max(Math.abs(q.x1 - q.x0), Math.abs(q.z1 - q.z0))
    for (let i = 0; i <= n; i++)
      assert.ok(regionWalkable(ostia, Math.round(CX + q.x0 + ((q.x1 - q.x0) * i) / n), Math.round(q.z0 + ((q.z1 - q.z0) * i) / n)), q.name + ' at ' + i)
  }
})
test('no building stands in a street or on another', () => {
  const boxes = LOTS.map((o) => [o.x - o.w / 2, o.x + o.w / 2, o.z - o.d / 2, o.z + o.d / 2])
  const over = (a, b) => a[0] < b[1] && b[0] < a[1] && a[2] < b[3] && b[2] < a[3]
  boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => assert.ok(!over(a, b), 'lots overlap at ' + a)))
  for (const q of STREETS) {
    const h = q.w / 2,
      along = q.x0 !== q.x1
    const s = [CX + Math.min(q.x0, q.x1) - (along ? 0 : h), CX + Math.max(q.x0, q.x1) + (along ? 0 : h), Math.min(q.z0, q.z1) - (along ? h : 0), Math.max(q.z0, q.z1) + (along ? h : 0)]
    for (const a of boxes) assert.ok(!over(a, s), q.name + ' runs through a building at ' + a.map(Math.round))
  }
})
test('there is no walking between Rome and a region, and the city routes as before', () => {
  assert.equal(route({ x: 0, z: 3 }, ostia.arrival), null)
  assert.equal(route(ostia.arrival, sites.oven || { x: 0, z: 3 }), null)
  assert.ok(route({ x: 0, z: 3 }, { x: -150, z: 90 }).length)
  assert.deepEqual(nearest({ x: 99999, z: 99999 }).x <= bounds[1], true)
})
test('nearest finds open ground from the river and from inside a house', () => {
  for (const q of [{ x: CX, z: -200 }, { x: LOTS[3].x, z: LOTS[3].z }]) {
    const n = regionNearest(ostia, q)
    assert.ok(regionWalkable(ostia, n.x, n.z))
  }
  const shut = closeCells(ostia, CX, 0, 3, 3)
  assert.equal(shut.length, 9)
  assert.ok(!walkable(CX, 0))
  reopen(ostia, shut)
  assert.ok(walkable(CX, 0))
})
test('a save made in Ostia comes back there, and an older build opens it at the quay', () => {
  const s = { ...fresh(), x: CX, z: 0, serial: 3, played: 9 }
  s.ground = [{ id: 1, k: 'bread', n: 1, x: 0, z: 3, at: 1 }, { id: 2, k: 'coin', n: 5, x: CX + 1, z: 0, at: 2 }]
  const out = JSON.parse(JSON.stringify(packSave(s)))
  // What an older restore() checks: city ground only.
  assert.ok(Math.abs(out.x) < 1386 && walkable(out.x, out.z) && !regionOf(out))
  assert.ok(out.ground.every((q) => !regionOf(q)))
  assert.deepEqual(out.region, { id: 'ostia', x: CX, z: 0, ground: [s.ground[1]] })
  assert.deepEqual(restore(JSON.stringify(out), null), s)
  assert.equal(s.x, CX, 'the live save is not changed')
  // A city save says nothing about regions, but remembers what he dropped in one.
  assert.equal('region' in packSave(fresh()), false)
  const home = packSave({ ...s, x: 0, z: 3 })
  assert.deepEqual([home.x, home.region.id, home.region.ground.length], [0, undefined, 1])
})
test('a damaged region key costs the player nothing', () => {
  const base = { ...fresh(), gold: 77 }
  for (const region of [null, 5, 'x', [], { id: 'atlantis', x: 1, z: 1 }, { id: '__proto__', x: 1, z: 1 }, { id: 'ostia', x: 'a', z: null }, { id: 'ostia', x: 1e9, z: -1e9 }, { ground: [null, 1, { id: 1 }] }, { ground: [{ id: 1, k: 'nonsense', n: 1, x: CX, z: 0, at: 0 }] }]) {
    const s = restore(JSON.stringify({ ...base, region }), null)
    assert.equal(s?.gold, 77, JSON.stringify(region))
    assert.ok(walkable(s.x, s.z))
    assert.equal(s.ground.length, 0)
  }
  assert.equal(unpackSave({ ground: [] }).region, undefined)
})
test('a place in a region left behind by an older build does not undo what was played since', () => {
  const s = { ...fresh(), x: CX, z: 0, serial: 3, played: 9 }
  s.ground = [{ id: 2, k: 'coin', n: 5, x: CX + 1, z: 0, at: 2 }]
  const old = { ...JSON.parse(JSON.stringify(packSave(s))), x: 0, z: 3, gold: 90, played: 60 } // that build walked on and saved
  const got = restore(JSON.stringify(old), null)
  assert.deepEqual([got.x, got.z, got.gold], [0, 3, 90])
  assert.equal(got.ground.length, 1, 'what he dropped in Ostia still lies there')
  assert.equal(restore(JSON.stringify({ ...old, ...ostia.city }), null).x, CX, 'not moved: he is still in Ostia')
})
test('dropped things come back oldest first, without those that lay there half an hour', () => {
  const drop = (id, at, x) => ({ id, k: 'bread', n: 1, x, z: x ? 0 : 3, at })
  const s = { ...fresh(), serial: 99, played: 5000 }
  s.ground = [drop(1, 4000, 0), drop(2, 4900, 0)]
  const load = (s) => restore(JSON.stringify(s), null)
  const got = load({ ...s, region: { ground: [drop(3, 3100, CX), drop(4, 4500, CX), drop(5, 4950, CX)] } })
  assert.deepEqual(got.ground.map((q) => q.id), [1, 4, 2, 5])
  // Forty at most, and the newest are the ones kept.
  const many = { ...s, ground: Array.from({ length: 30 }, (_, i) => drop(i + 1, 4000 + i, 0)), region: { ground: Array.from({ length: 30 }, (_, i) => drop(i + 40, 4100 + i, CX)) } }
  const kept = load(many).ground
  assert.deepEqual([kept.length, kept[0].id, kept.at(-1).id], [40, 21, 69])
})
test('a region that would not load is remembered until he walks on', () => {
  const kept = { id: 'ostia', x: CX, z: 0 }
  const s = { ...fresh(), ...ostia.city }
  assert.deepEqual(packSave(s, kept).region, kept)
  assert.equal(packSave({ ...s, x: 0, z: 3 }, kept).region, undefined)
  assert.equal(packSave(s).region, undefined)
})
test('the art: one download, a time limit, another try under a new address, the first answer wins', async () => {
  const asked = [],
    answer = []
  const def = { name: 'X', art: (q) => (asked.push(q), new Promise((r) => answer.push(r))) }
  const hung = artOf(def, 20)
  await assert.rejects(hung, /no answer/)
  const again = artOf(def, 1000)
  assert.deepEqual(asked, ['', '?try=2'])
  answer[0]('late but good')
  assert.equal(await again, 'late but good')
  answer[1]('other')
  assert.equal(await artOf(def), 'late but good')
  assert.equal(asked.length, 2)
  let ok = false
  const flaky = { name: 'Y', art: async () => { if (!ok) throw Error('offline'); return 'art' } }
  await assert.rejects(artOf(flaky), /^Error: Failed to load Y$/)
  ok = true
  assert.equal(await artOf(flaky), 'art')
})
test('packed vertices read back as they were', () => {
  const src = [1, -1, 0, 0.6, -0.8, 0, 0, 0, 1]
  const n = bytes(new Float32Array(src), true)
  src.forEach((v, i) => assert.ok(Math.abs([n.getX, n.getY, n.getZ][i % 3].call(n, Math.floor(i / 3)) - v) < 0.005))
  const col = bytes(new Float32Array([0, 0.5, 1, 0.21, 1.2, 0.9]), false)
  assert.ok(Math.abs(col.getY(0) - 0.5) < 0.003 && col.getZ(0) === 1 && col.getY(1) === 1)
})
test('a vertex keeps its tree in the spare bytes, also when the ground under it is split', () => {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 0, 0, 40, 40, 0, 0, 0, 3, 0, 0, 3, 1, 1, 3, 0], 3))
  for (const k of ['normal', 'color']) g.setAttribute(k, new T.Float32BufferAttribute(new Float32Array(18).fill(0.5), 3))
  packGeometry(g, 0)
  setTree(g, 3, 6, 700)
  assert.ok(drape(new T.Mesh(g), (x) => Math.sin(x / 5)) > 0)
  treeBytes(g)
  const { position: p, treeLow: a, treeHigh: b, color } = g.attributes
  let crown = 0
  for (let i = 0; i < p.count; i++) {
    const n = a.getX(i) + 256 * b.getX(i)
    assert.equal(n, p.getY(i) === 3 ? 700 : 0)
    if (n) crown++
    assert.ok(Math.abs(color.getX(i) - 0.5) < 0.005)
  }
  assert.equal(crown, 3)
  assert.equal(a.data, color.data, 'no arrays of their own')
})
test('only big static meshes are packed, once each, and positions are untouched', () => {
  const root = new T.Group()
  const make = (n) => {
    const g = new T.BufferGeometry()
    for (const k of ['position', 'normal', 'color']) g.setAttribute(k, new T.Float32BufferAttribute(new Float32Array(n * 3).fill(0.5), 3))
    return g
  }
  const big = make(MIN),
    small = make(9)
  root.add(new T.Mesh(big), new T.Mesh(big), new T.Mesh(small))
  const p = big.attributes.position
  assert.ok(packScene(root) > 0)
  assert.equal(big.attributes.position, p)
  assert.ok(big.attributes.color.isInterleavedBufferAttribute)
  assert.ok(!small.attributes.color.isInterleavedBufferAttribute)
  assert.equal(packScene(root), 0)
})
