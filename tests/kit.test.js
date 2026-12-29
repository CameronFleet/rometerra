import test from 'node:test'
import assert from 'node:assert/strict'
import { smaller } from './old-map.js'
import { fresh, restore } from '../src/game/game.js'
import { fighter } from '../src/arena/brawl.js'
import { collect, drop, equip } from '../src/player/kit.js'
import { turf, route, walkable, zones } from '../src/city/world.js'

test('twenty-four walkable opponents, twelve tiers and persistent purses', smaller, () => {
  for (const e of turf) {
    const s = fresh()
    const z = zones[Math.floor(e.key / 2)]
    assert.ok(walkable(e.x, e.z))
    assert.ok(route({ x: z.x, z: z.z + 7 }, e).length > 1)
    const base = fighter(s)
    drop(s.kit, e, () => 0.9)
    const game = restore(saveText(s), null)
    assert.ok(game)
    assert.ok(collect(game, e))
    assert.equal(collect(game, e), false)
    assert.equal(game.bag.bread, 1)
    assert.ok(equip(game.kit, game.kit.owned[2]))
    assert.ok(fighter(game).defence > base.defence)
    drop(game.kit, e, () => 0.01)
    assert.equal(game.kit.fallen[e.key].rarity, 'Rare')
    collect(game, e)
    assert.ok(equip(game.kit, game.kit.owned[3]))
    const rare = fighter(game)
    assert.ok(rare.hit > base.hit || rare.accuracy > base.accuracy || rare.max > base.max)
    drop(game.kit, e, () => 0.99)
    assert.equal(game.kit.fallen[e.key].rarity, 'Common')
    assert.equal(game.kit.fallen[e.key].bread, false)
    assert.equal(game.bag.bread, 2)
    assert.deepEqual(restore(saveText(game)), game)
  }
})
test('earlier journeys receive starting kit and invalid items are rejected', () => {
  const s = fresh()
  delete s.kit
  delete s.cityScale
  s.gold = 123
  const v = restore(saveText(s), null)
  assert.equal(v.gold, 123)
  assert.equal(v.kit.weapon, 'linen')
  assert.equal(equip(v.kit, 'prize'), false)
  v.kit.owned.push('junk')
  assert.equal(restore(saveText(v), null), null)
})
import { shops, shopAt, venues, sites } from '../src/city/world.js'
import { toLocal } from '../src/city/streetplan.js'
import { saveText } from './save-text.js'
test('striped doorways and public porticos connect to actual interior tiles', smaller, () => {
  const start = fresh()
  for (const q of shops) {
    const path = route(start, q)
    // M2-W11: each house is turned to its street; its door is on its own +v face.
    assert.ok(
      path.some((pt) => pt.x === q.x && pt.z === q.z) &&
        path.some((pt) => {
          const [u, v] = toLocal(q, pt.x, pt.z)
          return v >= q.d / 2 && Math.abs(u) < 2
        }),
    )
    assert.equal(shopAt(path.at(-1)), q)
  }
  for (const [id, v] of Object.entries(venues)) {
    const path = route(start, sites[id])
    assert.deepEqual(path.at(-1), { x: v.x, z: v.z })
    if (v.door) assert.ok(path.some((pt) => pt.z === v.door && Math.abs(pt.x - v.x) <= 2))
  }
})
