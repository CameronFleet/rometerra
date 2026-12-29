// People far off are drawn in one piece: the same corners and colours, in the same place, as their body, arms and legs.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { onlySeen } from '../src/game/thrift.js'
import { person, inOne, still } from '../art.js'
import { readFileSync } from 'node:fs'

const corners = (g) => {
  const out = []
  g.updateWorldMatrix(true, true)
  g.traverseVisible((m) => {
    if (!m.isMesh) return
    const { position: p, color: c } = m.geometry.attributes, I = m.geometry.index
    for (let i = 0, n = (I || p).count; i < n; i++) {
      const k = I ? I.getX(i) : i, v = new T.Vector3().fromBufferAttribute(p, k).applyMatrix4(m.matrixWorld)
      out.push([v.x, v.y, v.z, c.getX(k), c.getY(k), c.getZ(k)])
    }
  })
  return out
}
const pieces = (g) => { let n = 0; g.traverseVisible((m) => (n += !!m.isMesh)); return n }
test('someone far off is one piece, looks the same, and comes apart again when he is near', () => {
  for (const id of ['citizen', 'vendor', 'porter', 'eques', 'vestal']) {
    const a = person(id)
    a.g.position.set(12, 0.05, 7), (a.g.rotation.y = 0.8), (a.limbs[0].rotation.x = -1.1), (a.body.rotation.y = 0.2)
    const was = corners(a.g), n = pieces(a.g)
    still.budget = 1
    inOne(a, true)
    assert.equal(pieces(a.g), 1, id)
    const now = corners(a.g)
    assert.equal(now.length, was.length)
    was.forEach((q, i) => q.forEach((v, k) => assert.ok(Math.abs(v - now[i][k]) < (k < 3 ? 1e-4 : 0.005), `${id} ${i} ${k}: ${v} ${now[i][k]}`)))
    inOne(a, false)
    assert.equal(pieces(a.g), n)
  }
})
test('dogs, birds and the drops of the fountain are not each put in the scene', () => {
  const art = readFileSync(new URL('../art.js', import.meta.url), 'utf8'), beasts = art.slice(art.indexOf('beasts = new Map()'), art.indexOf('const vapour'))
  assert.ok(beasts.length > 1000 && !/scene\.add\(g\)/.test(beasts))
})
test('what is put away is placed again when it is shown, wherever its parents have gone meanwhile', () => {
  const scene = new T.Scene(), a = new T.Group(), b = new T.Group(), c = new T.Mesh(), fixed = new T.Mesh()
  scene.add(a), a.add(b), b.add(c, fixed)
  fixed.matrixAutoUpdate = b.matrixAutoUpdate = false
  scene.updateMatrixWorld(true)
  onlySeen(scene)
  b.visible = false
  a.position.x = 5, c.position.y = 2
  scene.updateMatrixWorld()
  assert.equal(c.matrixWorld.elements[12], 0)
  b.visible = true
  scene.updateMatrixWorld()
  assert.deepEqual([c.matrixWorld.elements[12], c.matrixWorld.elements[13], fixed.matrixWorld.elements[12]], [5, 2, 5])
  assert.equal(c.getWorldPosition(new T.Vector3()).x, 5)
})

test('something that comes into a building after it has faded once fades with it, and the picture goes on', async () => {
  const { fadeGroup } = await import('../src/game/thrift.js')
  const T = await import('three'), house = new T.Group(), mesh = () => new T.Mesh(new T.BoxGeometry(), new T.MeshBasicMaterial()), twin = (m) => { const t = new T.Mesh(m.geometry, new T.MeshBasicMaterial()); t.userData.depthTwin = true; m.add(t); return t }
  const wall = mesh(), late = mesh(), keeper = mesh(), shared = late.material
  keeper.userData.person = true
  house.add(wall, keeper)
  fadeGroup(house, 0.5, twin)
  fadeGroup(house, 1, twin)
  wall.add(late)
  fadeGroup(house, 0.2, twin)
  assert.equal(late.material.opacity, 0.2)
  assert.equal(late.userData.twin.visible, true)
  assert.notEqual(late.material, shared) // (others wear it too)
  assert.equal(shared.opacity, 1)
  fadeGroup(house, 1, twin)
  for (const m of [wall, late]) assert.deepEqual([m.material.opacity, m.material.transparent, m.material.depthWrite, m.userData.twin.visible], [1, false, true, false])
  assert.equal(keeper.material.opacity, 1)
  assert.equal(wall.children.length, 2) // (one twin, and only one)
})

test('someone in a building on a hill stays on its floor when the building has faded: the hill is not added twice', async () => {
  const { fadeGroup } = await import('../src/game/thrift.js'), { rigid } = (await import('../art.js')).kit
  const house = new T.Group(), him = new T.Mesh(new T.BoxGeometry(), rigid)
  assert.ok(rigid.defines.RIGID_BODY)
  house.add(him)
  for (const a of [0.5, 1]) fadeGroup(house, a, () => ({ visible: false }))
  assert.notEqual(him.material, rigid)
  assert.ok(him.material.defines.RIGID_BODY)
  assert.ok('STANDARD' in him.material.defines)
})
