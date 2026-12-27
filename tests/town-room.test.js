// The arrays of a town (town-mesh.js) go no further than the versions that are here; the near ones make room, and nothing moves.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { room } from '../town-mesh.js'
import { Town } from '../town-batch.js'
import { plan, take } from '../models/hills-far.js'
import { take as takeNear } from '../models/hills-near.js'

test('the near versions make room for themselves: what was there stays in its place, and everything is drawn from the new arrays', () => {
  const kit = room(plan), first = take(), near = takeNear(), sum = (v, i) => Object.values(plan).reduce((n, m) => n + m[v][i], 0)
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
