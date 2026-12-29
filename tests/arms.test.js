import assert from 'node:assert/strict'
import test from 'node:test'
import { fresh, restore, consume, provision, trade, money, upgrades } from '../src/game/game.js'
import { approach, challenge, fighter, inReach, strike, tick } from '../src/arena/brawl.js'
import { equipment, equip } from '../src/player/kit.js'
import { contents, pack, doll } from '../src/player/satchel.js'
import { distance, turf, zones } from '../src/city/world.js'
import { saveText } from './save-text.js'

function fighterWith(...kit) {
  const s = fresh()
  s.kit.owned.push(...kit)
  kit.forEach((k) => assert.ok(equip(s.kit, k)))
  return s
}

test('weapon cadence and shield blocks apply to real rolls', () => {
  const rolls = [0.99, 0, 0.1]
  const guard = fighter(fighterWith('gladius', 'scutum'))
  assert.equal(
    strike(guard, guard, () => rolls.shift()),
    0,
  )
  for (const [weapon, speed] of [
    ['pugio', 2],
    ['gladius', 3],
    ['pilum', 4],
  ]) {
    const s = fighterWith(weapon)
    assert.ok(challenge(s, s, 0))
    const b = s.watch.board
    const attacks = []
    for (let i = 0; i < 9; i++) {
      if (tick(s, b.foes[0], 0, () => 0).some((e) => e.from === -1)) attacks.push(i)
      if (i === 0) assert.deepEqual(restore(saveText(s), null), s)
    }
    assert.deepEqual(
      attacks,
      Array.from({ length: Math.ceil(9 / speed) }, (_, i) => i * speed),
    )
    assert.match(
      doll(s, fighter(s), () => ''),
      new RegExp('Attack every ' + speed + ' ticks'),
    )
  }
})

test('ranged approaches stay in reach and a missed cast still spends shot', () => {
  for (const e of turf) {
    const zone = zones[Math.floor(e.key / 2)]
    const p = { x: zone.x, z: zone.z + 7 }
    const q = approach(p, e, 0, false, 7).point
    assert.ok(distance(q, e) > 0 && inReach(q, e, 7))
  }
  const s = fighterWith('sling')
  const base = fighter(s)
  s.bag.glandes = 1
  assert.equal(fighter(s).hit, base.hit + 2)
  assert.ok(challenge(s, s, 0))
  const e = s.watch.board.foes[0]
  const q = approach(s, e, 0, false, 7).point
  assert.ok(distance(q, e) > 1.6)
  assert.equal(tick(s, q, 0, () => 0)[0].damage, 0)
  assert.equal(s.bag.glandes, undefined)
  assert.deepEqual(fighter(s), base)
})

test('provisions heal and resale cannot print money', () => {
  for (const k of ['glandes', 'wine', 'posca', 'oil', 'bread']) {
    const s = fresh()
    const coins = money(s)
    assert.ok(provision(s, k))
    while (s.bag[k]) assert.ok(trade(s, k))
    assert.ok(money(s) < coins)
    assert.ok(provision(s, k))
    if (k !== 'glandes') assert.ok(consume(s, k))
    s.gold = s.asses = 0
    assert.equal(provision(s, k), false)
  }
})

test('a complete armoury overflows to bank without losing gear or equipped pieces', () => {
  const s = fresh()
  s.kit.owned = Object.keys(equipment)
  s.gear = Object.keys(upgrades)
  assert.ok(pack(s))
  assert.equal(contents(s).length, 30)
  assert.ok(contents(s).includes('linen'))
  assert.equal(s.kit.stored.length, s.kit.owned.length + s.gear.length + 1 - 30)
  assert.deepEqual(restore(saveText(s), null), s)
})
