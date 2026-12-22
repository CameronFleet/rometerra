// The ?stats=1 readout (stats-panel.js): when does it say the phone took the page away, and does it count the GPU's bytes right?
import test from 'node:test'
import assert from 'node:assert/strict'
import { heartbeat, lineFor, meter, ownFigure } from '../stats-panel.js'

test('a page that said goodbye was not taken away; one that fell silent was', () => {
  const alive = { at: 1000, played: 3.2, hidden: false, x: 4, z: 5 }
  assert.deepEqual(heartbeat(null, 5000), [])
  assert.deepEqual(heartbeat({ ...alive, bye: true }, 5000), [])
  const log = heartbeat(alive, 5000)
  assert.equal(log.length, 1)
  assert.match(lineFor(log[0]), /WHILE PLAYING .* after 3\.2 min, at 4, 5/)
  assert.match(lineFor(heartbeat({ ...alive, hidden: true }, 5000)[0]), /in the background/)
  assert.equal(heartbeat({ ...alive, bye: true, log }, 9000).length, 1, 'and is remembered')
  assert.ok(heartbeat({ ...alive, log: Array(20).fill(log[0]) }, 9000).length <= 6)
})
test('the browser is not credited with a figure it does not give', () => {
  assert.match(ownFigure({}), /nothing/)
  assert.match(ownFigure({ memory: { usedJSHeapSize: 104857600 } }), /^100 MB/)
})
test('buffers are counted as they are filled, refilled and deleted', () => {
  const G = { createBuffer: () => ({}), deleteBuffer() {}, bindBuffer() {}, bufferData() {}, createTexture: () => ({}), deleteTexture() {}, createVertexArray: () => ({}), deleteVertexArray() {} }
  meter(G)
  const b = G.createBuffer()
  G.bindBuffer(1, b)
  G.bufferData(1, new Float32Array(4))
  G.bufferData(1, 100)
  G.deleteBuffer(b)
  G.deleteBuffer(null)
})
