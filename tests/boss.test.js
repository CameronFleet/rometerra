import test from 'node:test'
import assert from 'node:assert/strict'
import { arena, bounty } from '../boss-data.js'
import { walkable, route, sites } from '../world.js'
import { district } from '../geography.js'
import { fresh, restore } from '../game.js'
import { equip, totals } from '../kit.js'
test('Cacus has a clear arena and the fire pit connects to the Ara Maxima', () => {
  assert.equal(district(arena.x, arena.z), 'Aventinus')
  for (let x = -16; x <= 16; x++) for (let z = -16; z <= 16; z++) assert.ok(walkable(arena.x + x, arena.z + z))
  assert.ok(route(arena, sites.maxima).length > 0)
})
test('personal seeds always pay and rare kit survives a v2 round trip', () => {
  const counts = { fulmen: 0, clinker: 0 },
    s = fresh()
  for (let seed = 1; seed <= 10000; seed++) {
    const { gold, item } = bounty(seed)
    assert.equal(gold, 12)
    assert.equal(item, bounty(seed).item)
    if (item) counts[item]++
  }
  assert.ok(counts.fulmen > 200 && counts.fulmen < 300)
  assert.ok(counts.clinker > 900 && counts.clinker < 1100)
  for (const k of Object.keys(counts)) {
    s.kit.owned.push(k)
    assert.ok(equip(s.kit, k))
  }
  const loaded = restore(JSON.stringify(s), null)
  assert.equal(totals(loaded.kit).hit, 6)
  assert.equal(loaded.kit.cape, 'clinker')
})
