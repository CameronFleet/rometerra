import test from 'node:test'
import assert from 'node:assert/strict'
import { smaller } from './old-map.js'
import { fresh, restore } from '../src/game/game.js'
import { pack, contents } from '../src/player/satchel.js'
import { equipment, slots, equip } from '../src/player/kit.js'
import { fighter } from '../src/arena/brawl.js'
import { nodes, sites, turf, districts, shops } from '../src/city/world.js'
test('full grid banks surplus single items without losing them on reload', () => {
  const s = fresh()
  s.bag = { water: 70, grain: 6, feast: 32 }
  assert.equal(pack(s), true)
  assert.equal(contents(s).length, 30)
  assert.deepEqual(s.bank, { feast: 7 })
  assert.equal(s.bag.water, 70)
  assert.deepEqual(restore(saveText(s), null), s)
})
test('all ten slots (nine and the M2 under-armour) modify combat and survive a reload', () => {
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
  assert.equal(Object.keys(slots).length, 10)
  assert.ok(fighter(s).defence > base.defence + 18)
  assert.deepEqual(restore(saveText(s), null), s)
})
test('new wards have distinct ids, destinations and a full combat ladder', () => {
  assert.equal(nodes.length, new Set(nodes.map((o) => o.id)).size)
  assert.ok(districts.length >= 39 && shops.length > 500)
  assert.ok(districts.every((d) => sites[d.id].ward && (d.draw || d.style)))
  assert.deepEqual(
    [...new Set(turf.map((e) => e.level))].sort((a, b) => a - b),
    Array.from({ length: 23 }, (_, i) => i + 1),
  )
})
import { island, water, decks, gates, onBridge, near } from '../src/map/geography.js'
import { walkable, route, gateSites } from '../src/city/world.js'
test('the Tiber blocks walkers, the seven deck axes and all sixteen gate thresholds remain open', smaller, () => {
  // 20 Dec: gates stand on their road's centre line (world.js gateSites); the road runs straight through.
  for (const g of gateSites)
    for (let k = -8; k <= 8; k += 2) {
      const x = Math.round(g.x + Math.sin(g.yaw) * k),
        z = Math.round(g.z + Math.cos(g.yaw) * k)
      assert.ok(walkable(x, z) || !g.road, [x, z].join())
    }
  for (const q of decks)
    for (let i = Math.ceil(-q.length / 2) + 1; i < q.length / 2; i++) {
      assert.ok(walkable(Math.round(q.x + i * q.dx), Math.round(q.z + i * q.dz)))
    }
  for (const q of water)
    for (let i = 0; i < q.l; i++) {
      const x = Math.round(q.x + i * q.dx),
        z = Math.round(q.z + i * q.dz)
      if (!onBridge(x, z) && Math.hypot(x - island[0], z - island[1]) > 42)
        assert.equal(walkable(x, z), false)
    }
  for (const id of ['westvilla', 'westplain', 'westjaniculum']) {
    const path = route({ x: 0, z: 3 }, sites[id])
    assert.ok(path.some(({ x, z }) => onBridge(x, z) && near(water, x, z, 8)))
  }
})
test('round six positions under new buildings move to paving without replacing the ledger', smaller, () => {
  const s = fresh()
  delete s.atlas
  delete s.bank
  delete s.survey
  s.x = 43
  s.z = 15
  s.gear = ['sandals', 'wraps']
  s.gold = 80
  s.bag = { water: 7, bread: 4 }
  s.xp.Harvest = 379
  assert.equal(walkable(s.x, s.z), false)
  const next = restore(saveText(s), null)
  assert.ok(walkable(next.x, next.z))
  assert.equal(next.atlas, 8)
  assert.deepEqual(next.bank, {})
  assert.deepEqual(next.survey, [])
  for (const k of ['gear', 'gold', 'bag', 'xp']) assert.deepEqual(next[k], s[k])
  for (const bad of [
    { bank: { fake: 1 } },
    { survey: ['westvilla', 'westvilla'] },
    { gear: ['sandals', 'sandals'] },
  ]) {
    assert.equal(restore(saveText({ ...next, ...bad }), null), null)
  }
})

import { objects, venues } from '../src/city/world.js'
import { globalPoint } from '../src/buildings/architecture.js'
import { elevation } from '../src/map/geography.js'
import { directory } from '../src/map/map.js'
import { saveText } from './save-text.js'
test('imperial foundations, approach tiles, markers and doors stay connected', smaller, () => {
  for (const o of objects.filter((o) => o.style)) {
    const h = elevation(o.x, o.z)
    for (const u of [-0.5, 0, 0.5])
      for (const v of [-0.5, 0, 0.5]) {
        const pt = globalPoint(o, u * o.w, v * o.d)
        assert.ok(Math.abs(h - elevation(pt.x, pt.z)) < 0.15, o.kind + ' slope')
      }
    const a = globalPoint(o, 0, o.d / 2 + 1.5)
    assert.ok(walkable(a.x, a.z), o.kind + ' doorstep')
    const path = route(a, sites[o.kind])
    assert.deepEqual(path.at(-1), venues[o.kind])
    assert.ok(path.length < o.d * 0.75 + 6, o.kind + ' detour')
  }
  for (const n of directory) {
    const path = route({ x: 0, z: 3 }, n)
    assert.ok(path, n.name)
    const { x, z } = path.at(-1) || { x: 0, z: 3 }
    assert.ok(Math.hypot(n.x - x, n.z - z) < 16, n.name)
  }
})

test('unworn prizes can stay at the bank without losing ownership', () => {
  const s = fresh()
  s.kit.owned.push('trident', 'imperial', 'eagle')
  s.kit.stored = ['trident', 'imperial']
  const restored = restore(saveText(s), null)
  assert.deepEqual(restored, s)
  assert.equal(equip(s.kit, 'trident'), false)
  assert.ok(!contents(s).includes('imperial'))
  assert.ok(contents(s).includes('eagle'))
  s.kit.stored.push('tunic')
  assert.equal(restore(saveText(s), null), null)
})
