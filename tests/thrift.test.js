// 22 Dec 2026: what the city holds in memory (thrift.js). Shapes that came out alike use one geometry, and what he has left
// behind leaves the GPU, without a corner moving or a copy going while it can still be drawn.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { shareShapes, keeper, GAP } from '../thrift.js'
import { free, resized } from '../memory.js'
import * as bench from '../dense.js'

const box = (w = 1, tint = 1) => {
  const g = new T.BoxGeometry(w, 1, 1)
  g.setAttribute('color', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Uint8Array(96).fill(tint), 4), 3, 0, true))
  return g
}
test('shapes that are exactly alike use one geometry; the rest share only the arrays they have in common', () => {
  const root = new T.Group()
  const [a, b, wide, red, lifted, moving, tagged] = [box(), box(), box(2), box(1, 9), box(), box(), box()].map((g) => (root.add(new T.Mesh(g)), root.children.at(-1)))
  lifted.geometry.computeBoundingSphere()
  lifted.geometry.boundingSphere.radius += 14 // as the landscape's do, for the hills
  moving.geometry.attributes.position.setUsage(T.DynamicDrawUsage)
  tagged.geometry.userData.edited = true
  const before = root.children.map((m) => [...m.geometry.attributes.position.array, ...m.geometry.index.array, ...m.geometry.attributes.color.data.array])
  assert.ok(shareShapes(root) > 0)
  assert.equal(a.geometry, b.geometry)
  for (const m of [wide, red, lifted, moving, tagged]) assert.notEqual(m.geometry, a.geometry)
  assert.equal(red.geometry.attributes.position.array, a.geometry.attributes.position.array)
  assert.notEqual(red.geometry.attributes.position, a.geometry.attributes.position)
  assert.notEqual(tagged.geometry.attributes.position.array, a.geometry.attributes.position.array)
  assert.deepEqual(root.children.map((m) => [...m.geometry.attributes.position.array, ...m.geometry.index.array, ...m.geometry.attributes.color.data.array]), before)
})
test('a copy goes only past the drawing distance and the gap, and only when nobody near uses the shape', () => {
  const root = new T.Group(), camera = new T.PerspectiveCamera(34, 0.6, 0.1, 382)
  const house = new T.Group(), near = new T.Mesh(box()), far = new T.Mesh(near.geometry), own = new T.Mesh(box(3)), tile = new T.Mesh(box(4)), crowd = new T.InstancedMesh(box(5), undefined, 1)
  house.add(own, far)
  house.position.x = 1000
  tile.position.x = 1000
  root.add(near, house, tile, crowd)
  root.updateMatrixWorld(true)
  const gone = [], k = keeper(root, [{ g: house }])
  for (const [n, m] of Object.entries({ near, own, tile, crowd })) m.geometry.addEventListener('dispose', () => gone.push(n))
  const stand = (x) => { gone.length = 0; camera.position.x = x; k.update({ x, z: 0 }, camera, 246); return gone.sort().join() }
  assert.equal(stand(0), 'own,tile')
  assert.equal(stand(0), '', 'once is enough')
  assert.equal(stand(1000), '', 'the shape near him is used there too')
  assert.equal(stand(1000 - 246 - GAP + 5), '', 'still inside the gap')
  assert.equal(stand(1000 - 246 - GAP - 5), 'near,own', 'the house, hidden from there; the ground is drawn further')
  k.again()
  assert.equal(stand(0), 'own,tile')
})
test('a very big shape stays on the GPU: sending it again would take one long frame', () => {
  const root = new T.Group(), camera = new T.PerspectiveCamera(34, 0.6, 0.1, 382), big = new T.BufferGeometry()
  big.setAttribute('position', new T.BufferAttribute(new Float32Array(3 << 20), 3)) // 12 MB
  root.add(new T.Mesh(big), new T.Mesh(box()))
  root.updateMatrixWorld(true)
  assert.deepEqual(keeper(root, []).list.map((q) => q.g), [root.children[1].geometry])
})
test('a big array can be let go at once, or made longer with its numbers kept', () => {
  const a = new Float32Array([1, 2, 3])
  assert.deepEqual([...resized(a, 5)], [1, 2, 3, 0, 0])
  assert.deepEqual([...resized(new Uint16Array([7, 8, 9]), 2)], [7, 8])
  const part = new Uint8Array(new ArrayBuffer(8), 2, 4)
  free(part, null)
  assert.equal(part.length, 4, 'not one that is only a part of something')
})
test("of two alike, only the bench's own arrays are let go; a shape made elsewhere may still be held", () => {
  const made = () => { bench.part(bench.weld(new Float32Array([0, 0, 0, 0, 0, 1, 1, 0, 0])), 0, 0, 0, 1, 1, 1, { r: 1, g: 1, b: 1 }); const g = bench.finish(); g.userData = {}; return g }
  const root = new T.Group(), list = [made(), made(), box(), box()]
  for (const g of list) root.add(new T.Mesh(g))
  const numbers = [...list[0].attributes.position.array]
  shareShapes(root)
  assert.equal(root.children[1].geometry, list[0])
  assert.deepEqual([...list[0].attributes.position.array], numbers)
  assert.equal(list[3].attributes.position.array.length, 72)
  if (ArrayBuffer.prototype.transfer) assert.equal(list[1].attributes.position.array.length, 0)
})
