import test from 'node:test'
import assert from 'node:assert/strict'
import { Shelf, dotted, over, view } from '../src/streaming/stream.js'
import * as T from 'three'

// Big buildings take turns with the same GPU buffers. One that held directions (signed bytes) and now holds colours
// (unsigned) must be read as colours: read the old way, cream is black and the rest is neon (Janus, 22 December 2026).
const gl = { createBuffer: () => ({}), bindBuffer() {}, bufferData() {}, deleteBuffer() {}, getParameter: () => null, createVertexArray: () => ({}), isContextLost: () => false, canvas: { addEventListener() {} }, isVertexArray: () => true, bindVertexArray() {} }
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

test('leaving Rome takes the ground out of the picture before anything is drawn again, and coming back asks for it anew', async () => {
  const { createStream } = await import('../src/streaming/stream.js'), asked = [], root = new T.Group(), scene = new T.Scene(), was = globalThis.Worker, place = globalThis.location, one = new T.MeshStandardMaterial()
  let worker
  globalThis.Worker = class { constructor() { worker = this } postMessage(m) { asked.push(m) } }
  globalThis.location ??= { search: '' }
  one.onBeforeCompile = () => {}
  try {
    scene.add(root)
    const canvas = { addEventListener() {} }, raw = { ...gl, bufferSubData() {} }, few = () => new Uint8Array(4), camera = new T.PerspectiveCamera()
    const s = createStream({ root, scene, camera, renderer: { getContext: () => raw, domElement: canvas }, material: one, cut: [], watch: { stream: { canopy: (m) => m.clone(), plan: [{ id: 1, x: 0, z: 0, ops: few(), yards: few(), ways: few(), lots: few(), trees: few() }] } } })
    assert.equal(worker, undefined) // (it starts once the first picture is there)
    s.hire()
    const far = () => worker.onmessage({ data: { ms: 1, far: [{ id: 1, unit: [1, 1, 1], mid: [0, 0, 0], pages: [{ corners: 3, entries: 3, buffer: new ArrayBuffer(16 * 3 + 4 * 3) }] }] } })
    const ground = () => root.children.filter((m) => m.name.startsWith('stream-')).map((m) => m.name)
    const wants = () => asked.filter((m) => m.far).length, spot = { x: 5000, z: 5000 } // (far from every square: only the distant ground)
    worker.onmessage({ data: { ready: true } })
    far()
    s.update(spot, camera, 0.02)
    assert.equal(s.state().stage, 'ready')
    assert.ok(ground().includes('stream-far') && ground().includes('stream-near'))
    s.park()
    assert.deepEqual(ground(), [])
    assert.equal(s.approach(spot), false) // back: the card stays ...
    assert.equal(wants(), 2)
    assert.ok(!ground().includes('stream-far'))
    far()
    s.approach(spot)
    assert.ok(ground().includes('stream-far')) // ... till the ground has come
    assert.equal(s.approach(spot), true)
    assert.equal(s.state().stage, 'ready')
  } finally {
    globalThis.Worker = was
    if (!place) delete globalThis.location
  }
})
test('our own vertex array is made once and again after the graphics were taken away, and nobody is asked whether it lives', () => {
  let made = 0, lose = null
  const own = { ...gl, createVertexArray: () => (made++, {}), isVertexArray() { throw Error('Chrome waits for that') }, canvas: { addEventListener: (k, f) => k === 'webglcontextlost' && (lose = f) } }
  const shelf = new Shelf(own, 1e9), some = () => shelf.take(parts(['pos', 'color', 'normal', 'index']))
  for (let i = 0; i < 4; i++) some()
  assert.equal(made, 1)
  lose()
  for (let i = 0; i < 4; i++) some()
  assert.equal(made, 2)
})
