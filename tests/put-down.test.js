// Closed for good inside another page's world, Rome's big arrays and canvases go at once; otherwise nothing is touched.
import test from 'node:test'
import assert from 'node:assert/strict'
import { forGood, putDown } from '../put-down.js'
const T = await import('three')
test('every array and canvas once, whoever shares it', () => {
  const scene = new T.Scene(), g = new T.BoxGeometry(), mesh = new T.Mesh(g, new T.MeshBasicMaterial()), many = new T.InstancedMesh(g, new T.MeshBasicMaterial(), 5)
  const canvas = { width: 64, height: 32, getContext() {} }, photo = { width: 9, height: 9 }
  mesh.material.map = new T.Texture(canvas); many.material.map = new T.Texture(photo)
  const inter = new T.InterleavedBuffer(new Float32Array(60), 6), both = new T.BufferGeometry()
  both.setAttribute('position', new T.InterleavedBufferAttribute(inter, 3, 0)); both.setAttribute('normal', new T.InterleavedBufferAttribute(inter, 3, 3))
  scene.add(mesh, many, new T.Mesh(both, [mesh.material, new T.MeshBasicMaterial()]))
  const own = Object.values(g.attributes).concat(g.index), sum = own.reduce((n, a) => n + a.array.byteLength, 0) + many.instanceMatrix.array.byteLength + 240 + 64 * 32 * 4
  assert.equal(putDown(scene), sum)
  for (const a of [...own, many.instanceMatrix, inter]) assert.equal(a.array.length, 0)
  assert.equal(canvas.width, 0); assert.equal(photo.width, 9)
  assert.equal(putDown(scene), 0, 'a second time there is nothing left')
})
test('only inside a world, and only when the page does not come back', () => {
  assert.equal(forGood({ persisted: false }, null), false)
  assert.equal(forGood({ persisted: true }, {}), false)
  assert.equal(forGood({ persisted: false }, {}), true)
})
