// The arrays of a town (town-mesh.js) go no further than the versions that are here; the near ones make room, and nothing moves.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { room } from '../src/buildings/town-mesh.js'
import { Town, chipLost } from '../src/buildings/town-batch.js'
import { plan, take } from '../models/hills-far.js'
import { take as takeNear } from '../models/hills-near.js'
let farAgain, nearAgain

test('the near versions make room for themselves: what was there stays in its place, and everything is drawn from the new arrays', () => {
  const kit = room(plan), first = take(), near = takeNear(), sum = (v, i) => Object.values(plan).reduce((n, m) => n + m[v][i], 0)
  farAgain = first, nearAgain = near
  kit.fill('far', first.far)
  assert.equal(kit.pos.length, 4 * sum('far', 0))
  kit.fill('mid', first.mid)
  assert.equal(kit.index.length, sum('far', 1) + sum('mid', 1))
  const was = { pos: kit.pos, normal: kit.normal, tint: kit.tint, index: kit.index }, k = Object.keys(plan)[0]
  const thing = { x: 0, y: 0, z: 0, r: 5, tint: [1, 2, 3], parts: [{ k, x: 0, z: 0, sx: 1, sy: 1, sz: 1 }] }
  const town = new Town({ root: new T.Group(), kit, things: [thing], rigid: true, dots: 2 }), slice = town.slice(k, 1), gone = []
  town.whole.addEventListener('dispose', () => gone.push('whole')), slice.addEventListener('dispose', () => gone.push('slice'))
  town.fill('near', near)
  assert.equal(kit.index.length, sum('far', 1) + sum('mid', 1) + sum('near', 1))
  for (const a in was) assert.deepEqual(kit[a].subarray(0, was[a].length), was[a], a)
  assert.deepEqual(gone.sort(), ['slice', 'whole']) // (the old arrays leave the graphics chip)
  for (const g of [town.whole, slice, town.batch.geometry]) {
    assert.equal(g.index.array, kit.index)
    assert.equal(g.attributes.position.array, kit.pos)
    assert.equal(g.attributes.paint.array, kit.tint)
  }
  const { index, attributes } = town
  town.fill('near', {})
  assert.equal(town.index, index)
  assert.equal(attributes.position.version, town.attributes.position.version)
  assert.ok(index.version > 0) // (all is here already: only sent again)
})

test('once the fine versions are on the chip the page keeps only those of the start; when the chip loses them they are sent for again', () => {
  const kit = room(plan), near = nearAgain, k = Object.keys(plan)[0]
  kit.fill('far', farAgain.far), kit.fill('mid', farAgain.mid)
  const start = { pos: kit.pos, normal: kit.normal, tint: kit.tint, index: kit.index }, short = kit.index.length
  const thing = { x: 0, y: 0, z: 0, r: 5, tint: [1, 2, 3], parts: [{ k, x: 0, z: 0, sx: 1, sy: 1, sz: 1 }] }
  const town = new Town({ root: new T.Group(), kit, things: [thing], rigid: true, dots: 2, name: 'again' })
  assert.equal(town.wants(), false)
  town.fill('near', near)
  const all = [town.attributes.position, town.attributes.normal, town.attributes.paint, town.index], full = all.map((a) => a.array.slice()), counts = all.map((a) => a.count)
  chipLost()
  assert.equal(town.wants(), false) // (the page still has everything)
  for (const a of all) a.onUploadCallback()
  assert.equal(kit.index.length, short)
  all.forEach((a, i) => (assert.equal(a.count, counts[i]), assert.ok(a.array.length < full[i].length)))
  for (const a in start) assert.deepEqual(kit[a], start[a], a)
  assert.equal(town.wants(), false)
  town.know(thing), town.set(thing, 2)
  town.whole.dispose() // (Rome was left)
  assert.equal(town.wants(), true)
  assert.equal(town.wants(), false)
  assert.equal(thing.level, 1)
  assert.equal(town.ready, 1)
  assert.equal(town.index.count, short)
  assert.equal(town.batch.geometry.index, town.index)
  town.fill('near', near)
  assert.equal(town.ready, 2)
  assert.deepEqual([...Object.values(town.attributes), town.index].map((a) => a.array), full)
})

test('a town that has only a few models in full: what is here is as it was baked, the others are drawn from afar, and what stays is kept', () => {
  const kit = room(plan), all = room(plan), ids = Object.keys(plan).filter((k) => plan[k].mid[1] && plan[k].near[1]), [a, b, c] = ids
  const packed = { mid: farAgain.mid, near: nearAgain }
  kit.fill('far', farAgain.far)
  for (const v of ['far', 'mid']) all.fill(v, farAgain[v])
  all.fill('near', nearAgain)
  const thing = (k, x) => ({ x, y: 0, z: 0, r: 5, tint: [1, 2, 3], parts: [{ k, x, z: 0, sx: 1, sy: 1, sz: 1 }] })
  const things = [thing(a, 0), thing(b, 20), thing(c, 40)], town = new Town({ root: new T.Group(), kit, things, rigid: true, dots: 2, name: 'few', part: true })
  // Every corner of a version, in the order it is drawn.
  const drawn = (q, k, v) => { const [first, n] = q.models[k][v], out = []; for (let i = first; i < first + n; i++) for (const key of ['pos', 'normal', 'tint']) out.push(...q[key].subarray(q.index[i] * 4, q.index[i] * 4 + 4)); return out }
  const right = (mid, near) => {
    for (const k of [a, b, c]) {
      assert.deepEqual(drawn(kit, k, 'far'), drawn(all, k, 'far'))
      assert.deepEqual(drawn(kit, k, 'mid'), drawn(all, k, mid.includes(k) ? 'mid' : 'far'), k)
      assert.deepEqual(drawn(kit, k, 'near'), drawn(all, k, near.includes(k) ? 'near' : mid.includes(k) ? 'mid' : 'far'), k)
      for (const [i, v] of ['far', 'mid', 'near'].entries()) { const g = town.batch._geometryInfo[town.batch.ids[k] + i]; assert.deepEqual([g.start, g.count], kit.models[k][v]) }
    }
  }
  for (const o of things) town.know(o)
  assert.deepEqual(things.map((o) => o.best), [0, 0, 0])
  const slice = town.slice(a, 2)
  const came = []
  town.some({ mid: new Set([a, b]), near: new Set([a]) }, packed, (m) => came.push(Object.keys(m).sort()))
  right([a, b], [a])
  assert.deepEqual(things.map((o) => o.best), [2, 1, 0])
  assert.deepEqual([slice.drawRange.start, slice.drawRange.count], kit.models[a].near)
  town.set(things[0], 2)
  // On he goes: b stays and comes in full, c is new, a is left behind. Only what is new is asked for.
  town.some({ mid: new Set([b, c]), near: new Set([b]) }, { mid: { [c]: packed.mid[c] }, near: { [b]: packed.near[b] } }, (m) => came.push(Object.keys(m).sort()))
  right([b, c], [b])
  assert.equal(things[0].level, 0)
  assert.deepEqual(came, [[a, b].sort(), [b, c].sort()])
  chipLost()
  assert.equal(town.wants(), false) // (the page has all that is drawn)
})
