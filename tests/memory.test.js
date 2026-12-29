// 22 Dec 2026: what the memory work (thrift.js, world.js, pack.js) must not lose, checked on the whole built city.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import * as T from 'three'
process.env.ROME_MAP = '1' // (the walks below were written down on the first map)
const { route, nearest } = await import('../src/city/world.js')
await import('../src/buildings/yards.js')
const { city } = await import('../art.js'), { relief } = await import('../src/terrain/landscape.js'), { keeper } = await import('../src/game/thrift.js')

globalThis.innerWidth ??= 393
// A canvas that swallows whatever is drawn on it: only the shapes matter here.
const any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 1 : any), apply: () => any, set: () => true })
globalThis.document ??= { createElement: () => ({ getContext: () => any, width: 1, height: 1 }) }
relief()
const root = new T.Scene(),
  { cut } = city(root)
const arrays = (g) => [...Object.values(g.attributes), g.index].filter(Boolean).map((a) => (a.data || a).array)

test('the painted boards, whose corners move, are nobody else\'s', () => {
  let boards = null
  root.traverse((o) => o.name === 'boards' && (boards = o))
  assert.ok(boards.geometry.userData.edited, 'thrift.js shares any shape without a mark of its own')
  root.traverse((o) => {
    if (o === boards || !o.geometry) return
    assert.notEqual(o.geometry, boards.geometry)
    assert.ok(!arrays(o.geometry).includes(boards.geometry.attributes.position.array))
  })
})
test('every shape of the city still has its arrays, and none is let go that crowds or traffic use', () => {
  const list = keeper(root, cut).list
  assert.ok(list.length > 1000)
  root.traverse((o) => {
    if (o.geometry?.attributes.position?.count) for (const a of arrays(o.geometry)) assert.ok(a.length, (o.name || o.type) + ' lost an array')
    if (o.isInstancedMesh || o.isBatchedMesh) assert.ok(!list.some((q) => q.g === o.geometry))
  })
})
test('a tree reads its own number, as the shader does', () => {
  const src = readFileSync(new URL('../src/terrain/landscape.js', import.meta.url), 'utf8')
  assert.ok(src.includes('int tree=int(treeLow.w*255.+.5)+256*int(treeHigh.w*127.+.5);'))
  const seen = new Set()
  root.traverse((o) => {
    const { treeLow: a, treeHigh: b } = o.geometry?.attributes || {}
    if (!a) return
    for (const q of [a, b]) assert.deepEqual([q.itemSize, q.offset, q.normalized], [4, 0, true])
    const one = o.geometry.attributes
    for (let i = 0; i < a.count; i++) {
      const n = Math.floor(a.getW(i) * 255 + 0.5) + 256 * Math.floor(b.getW(i) * 127 + 0.5)
      assert.equal(n, one.color.data.array[4 * i + 3] + 256 * one.normal.data.array[4 * i + 3])
      if (n) seen.add(n)
    }
  })
  assert.ok(seen.size > 1000, seen.size + ' trees')
  assert.equal(Math.max(...seen), seen.size, 'numbered from 1 without a gap')
})
// Which of several equal ways he takes depends on the order of each street piece's neighbours. Written down from the
// build before the walking grid was made smaller (0be6067 and 2479a72 agree).
test('the same walks as before, step for step', () => {
  const walks = [[0, 3, 360, 330], [-90, -430, 0, 12], [560, -120, -420, 200], [205, 440, 300, -480], [-150, 90, 150, -60], [-150, 420, 620, -300]]
  const way = walks.map(([a, b, c, d]) => route(nearest({ x: a, z: b }), nearest({ x: c, z: d })).map((q) => q.x + ',' + q.z).join(' '))
  assert.deepEqual(way.map((w) => [w.split(' ').length, createHash('md5').update(w).digest('hex').slice(0, 8)]), WALKS)
})
const WALKS = [[576, '6bd406c8'], [500, '500af576'], [1253, 'ee808045'], [986, '803a4b1c'], [396, 'babf492a'], [1292, '1709c5b5']]
