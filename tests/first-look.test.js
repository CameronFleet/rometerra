// The first picture in portions (first-look.js): what is taken, in what order, how much at a time, and that nothing in the city is changed.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { firstLook, shadersBuilt, shadowOf, wanted, weigh, PORTION } from '../src/graphics/first-look.js'
const box = (x, o = {}, size = 1) => { const m = new T.Mesh(new T.BoxGeometry(size, size, size), new T.MeshLambertMaterial()); m.position.x = x; return Object.assign(m, o) }
const all = new T.Frustum(...Array.from({ length: 6 }, () => new T.Plane(new T.Vector3(0, 1, 0), 1e6))), none = { intersectsSphere: () => false }
function city() {
  const root = new T.Group(), house = box(10, { castShadow: true }), door = box(1, { castShadow: true })
  house.add(door)
  const far = box(900, { castShadow: true }), haze = box(800), put = box(5, { visible: false }), own = box(3), shy = box(4)
  own.onAfterRender = () => {}
  shy.material.visible = false
  root.add(far, haze, put, own, shy, house)
  root.updateMatrixWorld(true)
  return { root, house, door, far, haze }
}
const gl = { isContextLost: () => false }
function painter(q = {}) {
  let target = 'screen'
  const pages = [], asked = []
  return { pages, asked, getContext: () => gl, getRenderTarget: () => target, setRenderTarget: (t) => (target = t), compile: (p, c, s) => asked.push([p.children.length, s, s.fog]), render: (p) => { q.fail?.(); pages.push({ target, page: p, flags: p.children.map((o) => [o.frustumCulled, o.children.length]), bytes: p.children.reduce((n, o) => n + weigh(o.geometry), 0) }) }, target: () => target }
}
test('what is in sight or in the sun’s box, the nearest first; not what is hidden, unseen or drawn in its own way', () => {
  const { root, house, door, far, haze } = city(), at = { x: 0, z: 0 }
  assert.deepEqual(wanted(root, { sun: all, at, sight: 300 }).map((q) => q.o), [house, door, far])
  assert.deepEqual(wanted(root, { sun: none, at, sight: 300 }).map((q) => q.o), [house, door])
  assert.ok(wanted(root, { sun: none, at, sight: 1000 }).some((q) => q.o === haze))
})
test('each shape goes once, in small portions, and the city stays as it was', () => {
  const { root } = city(), scene = new T.Scene()
  scene.add(root)
  const fog = (scene.fog = new T.Fog(1))
  const one = new T.BoxGeometry(1, 1, 1, 40, 40, 4)
  for (let i = 0; i < 30; i++) root.add(Object.assign(new T.Mesh(i % 2 ? one : one.clone(), new T.MeshLambertMaterial()), { frustumCulled: i % 3 > 0 }))
  root.updateMatrixWorld(true)
  const look = () => { const l = []; scene.traverse((o) => l.push([o.uuid, o.parent?.uuid, o.visible, o.frustumCulled, o.children.length, o.material?.uuid])); return l }
  const before = look(), list = wanted(root, { sun: all, at: { x: 0, z: 0 }, sight: 300 }), r = painter()
  let steps = 0
  for (const _ of firstLook({ renderer: r, scene, camera: new T.PerspectiveCamera(), list })) steps++
  assert.deepEqual(look(), before)
  assert.equal(r.target(), 'screen')
  const sent = r.pages.flatMap((p) => p.page.children.map((o) => o.geometry))
  assert.equal(new Set(sent).size, sent.length)
  assert.equal(sent.length, new Set(list.map((q) => q.o.geometry)).size)
  assert.ok(r.pages.length > 3 && steps >= r.pages.length)
  assert.ok(r.pages.every((p) => p.target !== 'screen' && p.flags.every(([f, n]) => f === false && n === 0)))
  assert.ok(r.pages.every((p) => p.bytes < PORTION + weigh(one)))
  assert.ok(r.asked.length >= 1 && r.asked.every(([n, s, f]) => n === 1 && s === scene && f === null))
  assert.equal(scene.fog, fog)
})
test('a picture that fails leaves the city whole too', () => {
  const { root } = city(), scene = new T.Scene(), r = painter({ fail() { throw Error('lost') } })
  scene.add(root)
  const list = wanted(root, { sun: all, at: { x: 0, z: 0 }, sight: 300 })
  assert.throws(() => { for (const _ of firstLook({ renderer: r, scene, camera: new T.PerspectiveCamera(), list })); }, /lost/)
  assert.ok(list.every((q) => q.o.frustumCulled))
  assert.equal(r.target(), 'screen')
})
test('the shadow’s own surface: as three.js makes it', () => {
  const o = box(0), glass = box(0, { customDepthMaterial: new T.MeshDepthMaterial({ side: T.DoubleSide, polygonOffset: true }) })
  assert.equal(shadowOf(o).side, T.BackSide)
  o.material.shadowSide = T.DoubleSide
  assert.equal(shadowOf(o).side, T.DoubleSide)
  glass.customDepthMaterial.defines = { RIGID_BODY: 1 }
  const q = shadowOf(glass)
  assert.deepEqual([q.defines, q.polygonOffset, q === glass.customDepthMaterial], [{ RIGID_BODY: 1 }, true, false])
})
test('waits for the browser’s shaders, but not for ever', async () => {
  let left = 3
  const r = (ready) => ({ getContext: () => gl, info: { programs: [{ isReady: ready }] } })
  await shadersBuilt(r(() => --left < 0))
  assert.equal(left, -1)
  const from = performance.now()
  await shadersBuilt(r(() => false), 60)
  assert.ok(performance.now() - from < 1000)
})
