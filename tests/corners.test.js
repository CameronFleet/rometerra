// 22 Dec 2026: the bigger map's paving with shared corners (corners.js): the same triangles, in the same order.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { Corners } from '../src/city/corners.js'
import { bytes } from '../src/streaming/pack.js'
let seed = 3
const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
// A strip of quads as paving.js pushes them, each square two loose triangles; every third one a colour of its own.
function strip(n, { uv = true, color = false } = {}) {
  const g = new T.BufferGeometry(), pos = [], uvs = [], cols = []
  let y = 0
  for (let i = 0; i < n; i++) {
    const h = y + (rand() - 0.5) * 0.2, P = [[i, y, 0], [i, y, 3], [i + 1, h, 3], [i + 1, h, 0]]
    for (const k of [0, 1, 2, 0, 2, 3]) pos.push(...P[k]), uvs.push(P[k][0] / 3.4, P[k][2] / 3.4), cols.push(...(i % 3 ? [0.4, 0.31, 0.2] : [0.7, 0.6, 0.5]))
    y = h
  }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2))
  if (color) g.setAttribute('color', new T.Float32BufferAttribute(cols, 3))
  g.computeVertexNormals()
  return g
}
const parts = (g) => Object.fromEntries(['position', 'uv', 'color', 'normal'].map((k) => [k, g.attributes[k]?.array || new Float32Array(0)]))
// Corner by corner as it is drawn: places and texture places to the bit, normals and colours as pack.js's bytes.
function drawn(g) {
  const out = []
  const packed = { color: g.attributes.color && (g.attributes.color.data ? g.attributes.color : bytes(g.attributes.color.array, false)), normal: g.attributes.normal && (g.attributes.normal.data ? g.attributes.normal : bytes(g.attributes.normal.array, true)) }
  for (let i = 0; i < (g.index || g.attributes.position).count; i++) {
    const j = g.index ? g.index.getX(i) : i
    for (const a of [g.attributes.position, g.attributes.uv, packed.color, packed.normal]) if (a) for (let c = 0; c < a.itemSize; c++) out.push(a.getComponent(j, c))
  }
  return out
}
test('the same triangles in the same order, with a corner said once', () => {
  const c = new Corners(20480)
  for (const look of [{}, { uv: false, color: true }, { uv: false }]) {
    const g = strip(400, look)
    c.add(parts(g))
    const one = c.take()
    assert.deepEqual(drawn(one), drawn(g))
    assert.equal(one.index.count, 2400)
    assert.ok(one.attributes.position.count < 1700, 'shared: ' + one.attributes.position.count)
    assert.deepEqual(Object.keys(one.attributes).sort(), Object.keys(g.attributes).sort())
  }
})
test('several slices make one shape, and nothing of the last shape is left in the next', () => {
  const c = new Corners(20480), a = strip(50), b = strip(60)
  c.add(parts(a))
  c.add(parts(b))
  assert.deepEqual(drawn(c.take()), [...drawn(a), ...drawn(b)])
  c.add(parts(b))
  assert.deepEqual(drawn(c.take()), drawn(b))
  assert.throws(() => c.add(parts(strip(4000))), /no room/)
})
