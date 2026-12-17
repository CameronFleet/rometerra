import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, restore } from '../game.js'
import { pack, contents } from '../satchel.js'
import { equipment, slots, equip } from '../kit.js'
import { fighter } from '../brawl.js'
import { nodes, sites, turf, districts, shops } from '../world.js'
test('full grid banks surplus single items without losing them on reload', () => {
  const s = fresh()
  s.bag = { water: 70, grain: 6, feast: 32 }
  assert.equal(pack(s), true)
  assert.equal(contents(s).length, 30)
  assert.deepEqual(s.bank, { feast: 7 })
  assert.equal(s.bag.water, 70)
  assert.deepEqual(restore(JSON.stringify(s), null), s)
})
test('all nine slots modify combat and survive a reload', () => {
  const s = fresh(),
    base = fighter(s)
  for (const slot of Object.keys(slots)) {
    const k = Object.keys(equipment)
      .filter((k) => equipment[k].slot === slot)
      .at(-1)
    s.kit.owned.push(k)
    const prev = fighter(s)
    assert.ok(equip(s.kit, k))
    assert.notDeepEqual(fighter(s), prev)
  }
  assert.equal(Object.keys(slots).length, 9)
  assert.ok(fighter(s).defence > base.defence + 18)
  assert.deepEqual(restore(JSON.stringify(s), null), s)
})
test('new wards have distinct ids, destinations and a full combat ladder', () => {
  assert.equal(nodes.length, new Set(nodes.map((o) => o.id)).size)
  assert.ok(districts.length >= 39 && shops.length > 500)
  assert.ok(districts.every((d) => sites[d.id].ward && d.draw))
  assert.deepEqual(
    [...new Set(turf.map((e) => e.level))].sort((a, b) => a - b),
    Array.from({ length: 17 }, (_, i) => i + 1),
  )
})
