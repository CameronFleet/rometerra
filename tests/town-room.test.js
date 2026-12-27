// The arrays of a town (town-mesh.js) go no further than the versions that are here; the near ones make room, and nothing moves.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { room } from '../town-mesh.js'
import { Town, chipLost } from '../town-batch.js'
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
