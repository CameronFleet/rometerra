// M3 trim, 22 Dec 2026: the city's meshes share corners (dense.js). Everything that reads their triangles must see the same ones.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import * as bench from '../src/streaming/dense.js'
import { drape } from '../src/terrain/drape.js'
import { index } from '../src/graphics/camera.js'

const shapes = [new T.BoxGeometry(), new T.DodecahedronGeometry(1), new T.CylinderGeometry(0.7, 1, 1, 12)]
const plain = (g) => (g.index ? g.toNonIndexed() : g).getAttribute('position').array
function build(shared) {
  bench.share(shared)
  shapes.forEach((g, i) => bench.part(bench.weld(plain(g)), i * 9, 1, 0, 6, 2, 5, new T.Color(0x884422), new T.Quaternion().setFromEuler(new T.Euler(0, i, 0))))
  bench.share(false)
  return bench.finish()
}
const corners = (g) => {
  const p = g.attributes.position
  return Array.from({ length: g.index.count }, (_, i) => [p.getX(g.index.getX(i)), p.getY(g.index.getX(i)), p.getZ(g.index.getX(i))]).flat()
}
test('shared corners draw the same triangles in the same order, with fewer corners', () => {
  const want = shapes.flatMap((g, i) => {
    const q = new T.Quaternion().setFromEuler(new T.Euler(0, i, 0)), p = plain(g), out = []
    for (let k = 0; k < p.length; k += 3) out.push(...new T.Vector3(p[k] * 6, p[k + 1] * 2, p[k + 2] * 5).applyQuaternion(q).add(new T.Vector3(i * 9, 1, 0)).toArray())
    return out
  })
  for (const shared of [false, true]) {
    const g = build(shared), got = corners(g)
    assert.equal(got.length, want.length)
    got.forEach((v, i) => assert.ok(Math.abs(v - want[i]) < 1e-5))
    assert.ok(g.attributes.position.count < want.length / 3 / (shared ? 3 : 1.3))
    const n = g.attributes.normal
    for (let i = 0; i < n.count; i++) assert.ok(Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) > 0.9, 'no empty normal')
  }
})
test('the indoor camera meets the same walls', () => {
  const g = build(true), flat = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(corners(g), 3))
  const a = index(new T.Mesh(g)), b = index(new T.Mesh(flat))
  assert.deepEqual([...a.v], [...b.v])
  assert.deepEqual([...a.grid], [...b.grid])
})
test('its own bounds and scale agree with three.js', () => {
  const g = build(false).scale(1.3, 0.8, 2), flat = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(g.attributes.position.array, 3))
  for (const q of [g, flat]) q.computeBoundingBox(), q.computeBoundingSphere()
  assert.deepEqual(g.boundingBox, flat.boundingBox)
  assert.ok(g.boundingSphere.center.distanceTo(flat.boundingSphere.center) < 1e-9 && Math.abs(g.boundingSphere.radius - flat.boundingSphere.radius) < 1e-9)
})
test('a floor over a dip splits alike with shared corners', () => {
  const ground = (x, z) => 2 * Math.exp(-(x * x + z * z) / 60)
  bench.part(bench.weld(plain(shapes[0])), 0, 0, 0, 40, 0.1, 40, new T.Color(1, 1, 1), null)
  const g = bench.finish(), flat = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(corners(g), 3))
  const [n, m] = [drape(new T.Mesh(g), ground), drape(new T.Mesh(flat), ground)]
  assert.ok(n > 10)
  assert.equal(n, m)
  assert.deepEqual(corners(g), [...flat.attributes.position.array])
})
