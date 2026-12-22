import test from 'node:test'
import assert from 'node:assert/strict'
import { Shelf, dotted, over, view } from '../stream.js'
import * as T from 'three'

// Big buildings take turns with the same GPU buffers. One that held directions (signed bytes) and now holds colours
// (unsigned) must be read as colours: read the old way, cream is black and the rest is neon (Janus, 22 December 2026).
const gl = { createBuffer: () => ({}), bindBuffer() {}, bufferData() {}, deleteBuffer() {}, getParameter: () => null, createVertexArray: () => ({}), isVertexArray: () => true, bindVertexArray() {} }
const COLOUR = 0x1401, DIRECTION = 0x1400
const parts = (order) => order.map((k) => [k, k === 'pos' ? 120000 : k === 'index' ? 60000 : 40000])
const read = (held) => { const g = view(Object.fromEntries(Object.entries(held).map(([k, q]) => [k, q.b])), 10000, 15000, { float: true }); return [g.attributes.color.data.type, g.attributes.normal.data.type] }

test('a buffer that changes hands between buildings is read as what it holds now', () => {
  const shelf = new Shelf(gl, 1e8), first = shelf.take(parts(['pos', 'color', 'normal', 'index']))
  assert.deepEqual(read(first), [COLOUR, DIRECTION])
  const colours = first.color.b
  shelf.give(first)
  shelf.frame += 10
  const second = shelf.take(parts(['pos', 'normal', 'color', 'index'])) // the other way round, as other sizes make it happen
  assert.equal(second.normal.b, colours, 'the test needs the two to have changed places')
  assert.deepEqual(read(second), [COLOUR, DIRECTION])
})

test('a building that starts to fade in the first frame after a jump ends its changing over', () => {
  const h = { mix: 0.3, of: { ghost: 1 }, mesh: { material: dotted(new T.MeshStandardMaterial()) } }
  assert.equal(over(h), false)
  h.mesh.material = h.mesh.material.clone() // (view.js ghost(), with no time passed: still counted as whole)
  assert.equal(over(h), true)
})
