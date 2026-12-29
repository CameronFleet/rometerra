// 22 Dec 2026: a save made where something has since been built still loads whole (it used to be thrown away).
import test from 'node:test'
import assert from 'node:assert/strict'
import { smaller } from './old-map.js'
import { shrines } from '../src/city/compita.js'
import { fresh, restore } from '../src/game/game.js'
import { savable, unwall, fresh as opened } from '../src/player/savespot.js'
import { walkable, nearest } from '../src/city/world.js'
import { beginner } from '../src/game/tutorial.js'

const save = (x, z, more = {}) => ({ ...fresh(), x, z, gold: 1800, ...more })
test('a save parked where a shrine now stands loads, moved to open ground, with everything in it', smaller, () => {
  let cells = 0
  for (const s of shrines)
    for (const [x, z] of s.cells) {
      cells++
      assert.ok(!walkable(x, z))
      const got = restore(JSON.stringify(save(x, z)), null)
      assert.ok(got, s.id + ' save refused')
      assert.equal(got.gold, 1800)
      assert.ok(walkable(got.x, got.z) && Math.hypot(got.x - x, got.z - z) < 6)
    }
  assert.ok(cells > 40)
})
test('a thing dropped there loads too', () => {
  const [x, z] = shrines[0].cells[0]
  const got = restore(JSON.stringify(save(0, 12, { serial: 1, played: 5, ground: [{ id: 1, k: 'coin', n: 3, x, z, at: 4 }] })), null)
  assert.ok(got)
  assert.equal(got.ground.length, 1)
  assert.ok(walkable(got.ground[0].x, got.ground[0].z))
})
test('older saves (before the last map changes) keep their dropped things too', () => {
  const [x, z] = shrines[0].cells[0]
  for (const age of [{ masonry: 1 }, { masonry: undefined }, { atlas: 7, masonry: 1 }]) {
    const got = restore(JSON.stringify(save(0, 12, { serial: 1, played: 5, ground: [{ id: 1, k: 'coin', n: 3, x, z, at: 4 }], ...age })), null)
    assert.ok(got, JSON.stringify(age))
    assert.equal(got.ground.length, 1)
    assert.equal(got.gold, 1800)
  }
})
test('nonsense places are still refused', () => {
  for (const [x, z] of [[1.5, 2], [99999, 0], ['a', 0]]) assert.equal(restore(JSON.stringify(save(x, z)), null), null)
})
test('what is written keeps off ground the build before this one could not stand on', () => {
  let n = 0
  for (let x = -400; x < 400; x++)
    for (let z = -400; z < 500; z++) {
      if (!opened(x, z)) continue
      n++
      const s = save(x, z),
        w = savable(s)
      assert.ok(!opened(w.x, w.z) && walkable(w.x, w.z), x + ',' + z)
      assert.equal(s.x, x, 'the live state is not moved')
      assert.equal(w.gold, 1800)
    }
  assert.ok(n > 300)
  const plain = save(0, 12)
  assert.equal(savable(plain), plain)
  assert.equal(unwall(save(0, 12)).x, 0)
  assert.ok(nearest({ x: 0, z: 12 }))
})
test('someone who skipped the lessons and has done work is not treated as a beginner', () => {
  assert.equal(beginner({ ...fresh(), opening: true, intro: 0 }), true)
  assert.equal(beginner({ ...fresh(), opening: true, intro: undefined, xp: { ...fresh().xp, Baking: 900 } }), false)
  for (const did of [{ orders: 5 }, { parked: 'bread' }, { rests: { bread: 9 } }]) assert.equal(beginner({ ...fresh(), opening: true, intro: undefined, ...did }), false)
})
