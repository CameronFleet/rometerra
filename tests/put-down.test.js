// Closed for good inside another page's world, Rome's big arrays and canvases go at once; otherwise nothing is touched.
import test from 'node:test'
import assert from 'node:assert/strict'
import { forGood, ledger, passing, putDown } from '../src/streaming/put-down.js'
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
test('a passing picture is painted when it is asked for, empty once it is sent, and painted again if need be', () => {
  let painted = 0
  const el = { width: 1, height: 1, getContext: () => ({}) }, map = passing(8, 4, () => painted++, el), size = () => [map.image.width, map.image.height]
  assert.deepEqual([el.width, painted], [0, 0])
  assert.deepEqual([size(), size(), painted], [[8, 4], [8, 4], 1])
  map.onUpdate(map) // (three.js has sent it)
  assert.deepEqual([el.width, el.height], [0, 0])
  assert.deepEqual([size(), painted], [[8, 4], 2]) // the graphics were taken away: once more
  const was = map.version
  map.onUpdate(map)
  map.again()
  assert.ok(map.version > was)
  assert.deepEqual([size(), painted], [[8, 4], 3])
  map.onUpdate(map)
  const mesh = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ map }))
  putDown(new T.Scene().add(mesh))
  assert.equal(painted, 3, 'closing Rome paints nothing')
})

test('the ledger: what was made and not yet deleted is deleted in one go, once', () => {
  const live = new Set(), gl = { calls: 0 }
  for (const k of ['Buffer', 'Texture', 'Program']) { gl['create' + k] = function () { assert.equal(this, gl); const o = {}; live.add(o); return o }; gl['delete' + k] = function (o) { assert.equal(this, gl); live.delete(o) } }
  const takeBack = ledger(gl), a = gl.createBuffer(), b = gl.createTexture()
  gl.createProgram()
  gl.deleteBuffer(a)
  assert.ok(live.has(b))
  assert.equal(takeBack(), 2)
  assert.equal(live.size, 0)
  assert.equal(takeBack(), 0)
})
