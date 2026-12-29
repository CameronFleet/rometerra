import assert from 'node:assert/strict'
import { smaller } from './old-map.js'
import test from 'node:test'
import { fresh, restore, consume, visitHome, gather, items, trade, source } from '../src/game/game.js'
import { fighter, challenge } from '../src/arena/brawl.js'
import { shops, objects, sites } from '../src/city/world.js'
import { saveText } from './save-text.js'
test('homes, temple and inn exchanges consume stock only on success', smaller, () => {
  const s = fresh()
  assert.ok(shops.length > objects.filter((q) => q.kind === 'house').length * 0.8)
  for (const home of ['Temple', 'Domus', 'Insula', 'Tavern']) assert.ok(shops.some((q) => q.name === home))
  assert.ok(visitHome(s, 'Tavern'))
  assert.deepEqual([s.gold, s.asses], [11, 11])
  s.gold = s.asses = 0
  assert.ok(!visitHome(s, 'Tavern'))
  const base = fighter(s).max
  consume(s, 'stew')
  assert.equal(fighter(s).max, base + 7)
  assert.ok(challenge(s, s, 0))
  assert.equal(s.watch.board.max, base + 7)
  assert.equal(s.meal, 0)
  Object.assign(s.bag, { band: 1, lamp: 2, vase: 1 })
  assert.ok(visitHome(s, 'Domus'))
  assert.ok(visitHome(s, 'Insula'))
  assert.equal(s.gold, 52)
  assert.equal(s.xp.Oratory, 12)
  assert.ok(visitHome(s, 'Temple'))
  assert.ok(!visitHome(s, 'Temple'))
  assert.deepEqual(s.bag, { lamp: 1 })
  const next = restore(saveText(s), null)
  for (let i = 0; i < 9; i++) gather(next, 'water')
  assert.equal(next.bag.water, 26)
  assert.equal(next.laurel, 0)
})
test('every item can be obtained and traded, food heals up to the cap', () => {
  const s = fresh()
  for (const key of Object.keys(items)) {
    assert.ok(sites[source(key)], key)
    s.bag[key] = 1
    assert.ok(trade(s, key))
  }
  s.bag.feast = 2
  const fight = { hp: 1, you: { max: 9 } }
  assert.ok(consume(s, 'feast', fight))
  assert.equal(fight.hp, 9)
  assert.ok(!consume(s, 'feast', fight))
  assert.equal(s.bag.feast, 1)
})
test('round four saves migrate and quick slot ids are checked', () => {
  const s = fresh()
  for (const k of ['pin', 'meal', 'laurel', 'running']) delete s[k]
  assert.deepEqual(restore(saveText(s), null), fresh())
  s.pin = 'unknown'
  assert.equal(restore(saveText(s), null), null)
})
test('the mantle earns a premium on crafted goods only', () => {
  const s = fresh()
  s.gold = 90
  s.bag = { clay: 1, lamp: 1 }
  assert.ok(trade(s, 'cloak'))
  assert.ok(trade(s, 'clay'))
  assert.equal(s.asses, 2)
  assert.ok(trade(s, 'lamp'))
  // M2 (M2-W1 sale table): a lamp sells for 12 asses, plus the mantle's denarius.
  assert.deepEqual([s.gold, s.asses], [1, 14])
})
