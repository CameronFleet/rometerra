// The insides of the shops (room-kit.js): every kind has its own, nothing stands in the way or in the keeper, nothing is kept.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { readFileSync } from 'node:fs'
import { draw, furnish, strip, styleOf, unlike } from '../room-kit.js'
import { shops } from '../world.js'
import { publicFiles } from '../files.js'
const kindOf = (s) => s.item || s.name, kinds = new Map()
for (const s of shops) { const id = [kindOf(s), s.w, s.d, s.bay || 0].join(); if (!kinds.has(id)) kinds.set(id, s) }
const some = [...kinds.values(), { x: 3, z: 4, w: 12, d: 12, yaw: 0, name: 'Temple', item: null }]
const triangles = (part) => Array.from({ length: part.pos.length / 9 }, (_, i) => part.pos.slice(i * 9, i * 9 + 9))
test('every room is drawn, light enough, and inside its walls', () => {
  for (const s of some) {
    const { front, rear, kind } = draw(s), all = [...front.pos, ...rear.pos], id = [kindOf(s), s.w, s.d].join(' ')
    assert.equal(kind, kindOf(s), id)
    assert.ok(all.every(Number.isFinite), id)
    assert.ok(all.length / 9 < (s.w > 20 ? 4200 : 3500), `${id}: ${all.length / 9} triangles`)
    for (let i = 0; i < all.length; i += 3) if (Math.abs(all[i]) > s.w / 2 + 0.35 || Math.abs(all[i + 2]) > s.d / 2 + 0.4 || all[i + 1] < -0.01 || all[i + 1] > 4.95) assert.fail(`${id}: ${all.slice(i, i + 3)}`)
  }
})
test('what stands on the floor keeps to the places that are blocked, the tables and the foot of the walls', () => {
  for (const s of some) for (const t of triangles(draw(s).rear)) {
    const [x, y, z] = [0, 1, 2].map((k) => (t[k] + t[k + 3] + t[k + 6]) / 3)
    if (y < 0.12 || y > 2.2 || Math.abs(x) > s.w / 2 - 1.1 || z < -1.95) continue
    assert.ok(Math.abs(Math.abs(x) - 3.4) < 1.35 && z > -0.75 && z < 1.85, `${kindOf(s)} ${s.w}: ${[x, y, z].map((v) => v.toFixed(2))}`)
  }
})
test('nothing goes through the keeper or a guest', () => {
  for (const s of some) {
    const [x, y, z] = s.item ? [-2.15, 0.7, -3.46] : [1.42, 0.09, -1.72], who = [[x, y, z]]
    if (['Tavern', 'Insula'].includes(s.name)) who.push([-2.36, 0.08, 0.64])
    for (const t of triangles(draw(s).rear)) for (const [a, b, c] of who) for (const k of [0, 3, 6]) {
      if (t[k + 1] > b + 0.15 && t[k + 1] < b + 1.8 && Math.hypot(t[k] - a, t[k + 2] - c) < 0.2) assert.fail(`${kindOf(s)}: ${t.slice(k, k + 3).map((v) => v.toFixed(2))}`)
    }
  }
})
test('two shops of a kind differ, one shop never does', () => {
  for (const kind of new Set(shops.map(kindOf))) {
    const [a, b] = shops.filter((s) => kindOf(s) === kind)
    assert.deepEqual(draw(a), draw(a))
    if (b) assert.notDeepEqual(draw(a).rear.col, draw(b).rear.col)
  }
})
test('a room is furnished while he is in it, and the plain hull is back when he leaves', () => {
  const hull = [new T.BoxGeometry(), new T.BoxGeometry()], meshes = hull.map((g) => new T.Mesh(g)), twin = new T.Mesh(hull[1])
  twin.userData.depthTwin = true
  meshes[1].add(twin)
  furnish(meshes, some[0])
  let gone = 0
  for (const m of meshes) assert.ok(m.hull && m.geometry !== m.hull), m.geometry.addEventListener('dispose', () => gone++)
  assert.equal(twin.geometry, meshes[1].geometry)
  strip(meshes)
  strip(meshes)
  assert.deepEqual(meshes.map((m) => m.geometry), hull)
  assert.equal(twin.geometry, hull[1])
  assert.equal(gone, 2)
  for (const f of ['room-kit.js', 'room-goods.js']) assert.ok(publicFiles.has(f))
})
test('no two neighbours of a kind look alike: two of wall, foot, floor, counter and order of goods differ at least', () => {
  for (const s of shops) {
    let next = null, far = Infinity
    for (const o of shops) if (o !== s && kindOf(o) === kindOf(s)) { const q = Math.hypot(o.x - s.x, o.z - s.z); if (q < far) (far = q), (next = o) }
    if (next) assert.ok(unlike(styleOf(s), styleOf(next)) >= 2, `${kindOf(s)} at ${s.x}, ${s.z}`)
  }
  // ... and what is chosen is what is drawn: a shop with another style has other colours on the same spot.
  for (const kind of new Set(shops.map(kindOf))) { const s = shops.find((q) => kindOf(q) === kind); assert.equal(draw(s).style, styleOf(s)) }
})
test('a copied room stands as its shop does, however the first of its kind is turned', () => {
  for (const first of [0.4, -1.88, 3]) for (const yaw of [-2.2839, 0.5]) {
    const g = new T.Group()
    g.rotation.y = first
    const part = g.clone()
    part.rotation.set(0, yaw, 0)
    assert.ok(Math.abs(new T.Vector3(0, 0, 1).applyQuaternion(part.quaternion).x - Math.sin(yaw)) < 1e-9)
  }
  assert.match(readFileSync(new URL('../art.js', import.meta.url), 'utf8'), /part\.rotation\.set\(0, yaw, 0\)/)
})
