import test from 'node:test'
import assert from 'node:assert/strict'
import { listeners, theatres, FREE } from '../src/people/seated.js'
import { stations } from '../src/activities/lend.js'
import { seat, living } from '../src/activities/living.js'

test('a few dozen listeners in each theatre, apart from one another, the living ones, the stairs and the lens behind Lucius', () => {
  for (const id of theatres) {
    const list = listeners(id), taken = living.find((o) => o.id === id)?.list.filter((q) => q.does === 'sit') || []
    assert.ok(list.length >= 35 && list.length <= 110, `${id}: ${list.length}`)
    for (const [i, p] of list.entries()) {
      assert.ok(!taken.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 0.8), id)
      assert.ok(!list.some((q, j) => j > i && Math.abs(q.y - p.y) < 0.1 && Math.hypot(q.x - p.x, q.z - p.z) < 0.6), id)
      for (const at of FREE[id]) for (let row = 1; row < 7; row++) { const s = seat(id, row, at); assert.ok(Math.hypot(s.x - p.x, s.z - p.z) > 1.7 || Math.abs(s.y - p.y) > 0.1) }
    }
    assert.deepEqual(stations.filter((q) => q.lot === id).map((q) => +q.id.split('-').at(-1)), FREE[id]) // (the same places as in lend.js)
  }
})
