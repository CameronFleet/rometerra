import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, restore } from '../game.js'
import { fighter } from '../brawl.js'
import { collect, drop, equip } from '../kit.js'
import { turf, route, walkable, zones } from '../world.js'

test('six walkable opponents, three tiers, persistent purses and both equipment slots', () => {
  for (const e of turf) {
    const s = fresh()
    const z = zones[Math.floor(e.key / 2)]
    assert.ok(walkable(e.x, e.z))
    assert.ok(route({ x: z.x, z: z.z + 7 }, e).length > 1)
    const base = fighter(s)
    drop(s.kit, e, () => 0.9)
    const game = restore(JSON.stringify(s), null)
    assert.ok(game)
    assert.ok(collect(game, e))
    assert.equal(collect(game, e), false)
    assert.ok(equip(game.kit, game.kit.owned[2]))
    assert.ok(fighter(game).defence > base.defence)
    drop(game.kit, e, () => 0.01)
    assert.equal(game.kit.fallen[e.key].rarity, 'Rare')
    collect(game, e)
    assert.ok(equip(game.kit, game.kit.owned[3]))
    assert.ok(fighter(game).hit > base.hit)
    drop(game.kit, e, () => 0.99)
    assert.equal(game.kit.fallen[e.key].rarity, 'Common')
    assert.deepEqual(restore(JSON.stringify(game)), game)
  }
})
test('earlier journeys receive starting kit and invalid items are rejected', () => {
  const s = fresh()
  delete s.kit
  delete s.cityScale
  s.gold = 123
  const v = restore(JSON.stringify(s), null)
  assert.equal(v.gold, 123)
  assert.equal(v.kit.weapon, 'linen')
  assert.equal(equip(v.kit, 'prize'), false)
  v.kit.owned.push('junk')
  assert.equal(restore(JSON.stringify(v), null), null)
})
