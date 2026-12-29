// The insides of the shops (room-kit.js): every kind has its own, nothing stands in the way or in the keeper, nothing is kept.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { readFileSync } from 'node:fs'
import { draw, furnish, strip, styleOf, unlike, before } from '../src/buildings/room-kit.js'
import { shops, shopAt, walkable, route } from '../src/city/world.js'
import { toWorld, toLocal } from '../src/city/streetplan.js'
import { holePlanes } from '../src/terrain/paving.js'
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
test('a tap on the counter, the back wall or the ceiling goes to the counter, never out of the shop', () => {
  let asked = 0
  for (const s of kinds.values()) {
    const at = (u, y, v) => { const [x, z] = toWorld(s, u, v); return { x, y, z } }
    assert.equal(before(s, at(0, 0.09, 1)), null, 'the floor is his own to choose')
    for (const [u, y, v] of [[0, 1.2, -2], [-2.5, 1, -2.1], [2.5, 1, -2.1], [0, 3, -s.d / 2 + 0.3], [s.w / 2 - 0.3, 2, -4], [0, 4.4, 0], [-s.w / 2 + 0.3, 2, 1]]) {
      const q = before(s, at(u, y, v)), id = `${kindOf(s)} ${s.w} ${s.d}: ${[u, y, v]}`
      assert.ok(q && walkable(q.x, q.z) && shopAt(q) === s, id)
      const [a, b] = toLocal(s, q.x, q.z)
      assert.ok(b >= -2, id)
      if (v < -1.5 && Math.abs(u) < 3) assert.ok(b < 0.3 && Math.abs(a - u) < 2.3, `${id} -> ${a.toFixed(1)}, ${b.toFixed(1)}`)
      const middle = before(s, at(0, 4.4, 1.5))
      assert.ok(route(middle, q)?.length < 30, id + ' cannot be walked to')
      asked++
    }
  }
  assert.ok(asked > 100)
  assert.match(readFileSync(new URL('../view.js', import.meta.url), 'utf8'), /return before\(q, hit\.point\) \|\| paving\(x, y\)/)
  assert.match(readFileSync(new URL('../view.js', import.meta.url), 'utf8'), /o\.userData\.shop === room && !o\.material\.visible\) return \[\]/, 'the box round the house takes no taps from within')
  assert.match(readFileSync(new URL('../main.js', import.meta.url), 'utf8'), /if \(own && shopAt\(n\) !== own\) continue/, 'a finger is not drawn to somebody behind the wall')
})
test('the paving has its hole exactly where the shop is', () => {
  const planes = [0, 1, 2, 3].map(() => new T.Plane())
  for (const s of some.slice(0, 12)) {
    holePlanes(s, planes)
    const gone = (u, v) => { const [x, z] = toWorld(s, u, v); return planes.every((p) => p.distanceToPoint(new T.Vector3(x, 0.1, z)) < 0) }
    const X = s.w / 2, Z = s.d / 2
    for (const [u, v] of [[0, 0], [X - 0.1, Z - 0.1], [0.1 - X, 0.1 - Z], [X - 0.1, 0.1 - Z]]) assert.ok(gone(u, v))
    for (const [u, v] of [[X + 0.1, 0], [-X - 0.1, 0], [0, Z + 0.1], [0, -Z - 0.1]]) assert.ok(!gone(u, v))
  }
})
test('on a phone the shop button stands beside the stick, whatever its words', () => {
  assert.match(readFileSync(new URL('../styles/phone.css', import.meta.url), 'utf8'), /has\(#stick:not\(\[hidden\]\)\) #counter \{\n  left: calc\(max\(10px, env\(safe-area-inset-left\)\) \+ 120px\);/)
})
