import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fresh, restore, money, destination, progress, promotions, gather, finish } from '../game.js'
import { sites, turf, route } from '../world.js'
import { jobs, accept, deliver, available } from '../jobs.js'
import { discard, pickup, expire, contents, stackable } from '../satchel.js'
import { dotColor } from '../map.js'
import { strike } from '../brawl.js'
import { equip } from '../kit.js'
const reload = (s) => restore(JSON.stringify(s), null)
test('a30406d fresh save gains empty ground and errand records, keeping the kit and progress', () => {
  const old = JSON.parse(readFileSync(new URL('./fixtures/a30406d.json', import.meta.url)))
  assert.deepEqual(reload(old), fresh())
  old.kit.owned.push('galea', 'gladius', 'parma', 'greaves', 'mail', 'sagum')
  for (const k of old.kit.owned) equip(old.kit, k)
  old.xp.Harvest = 827
  old.bag.glandes = 45
  const s = reload(old)
  assert.deepEqual(s.kit, old.kit)
  assert.equal(s.xp.Harvest, 827)
  assert.equal(s.bag.glandes, 45)
})
test('stacks coalesce locally, survive reload and can be collected only once', () => {
  const s = fresh()
  s.bag.bread = 5
  const q = discard(s, s, 'bread')
  discard(s, s, 'bread')
  discard(s, s, 'bread')
  discard(s, s, 'bread', true)
  assert.equal(q.n, 5)
  assert.equal(s.ground.length, 1)
  s.bag.bread = 2
  discard(s, { x: 1, z: 3 }, 'bread')
  const v = reload(s)
  assert.equal(v.ground.length, 2)
  assert.ok(pickup(v, q.id))
  assert.equal(v.bag.bread, 6)
  assert.ok(!pickup(v, q.id))
  assert.equal(v.ground.length, 1)
})
test('currency is conserved down to the as and ammo stacks', () => {
  const s = fresh()
  s.asses = 3
  const before = money(s)
  const q = discard(s, s, 'coin', true)
  assert.equal(money(s), 0)
  assert.equal(q.n, before)
  assert.ok(pickup(s, q.id))
  assert.equal(money(s), before)
  assert.ok(stackable('glandes'))
})
test('worn gear is removed before dropping, distinct goods occupy separate piles and slots', () => {
  const s = fresh()
  assert.ok(!stackable('gladius') && !stackable('galea'))
  const q = discard(s, s, 'tunic')
  assert.equal(s.kit.armour, '')
  assert.ok(!s.kit.owned.includes('tunic'))
  s.bag.vase = 2
  discard(s, s, 'vase')
  discard(s, s, 'vase')
  assert.equal(s.ground.length, 3)
  const v = reload(s)
  assert.ok(pickup(v, q.id))
  assert.ok(equip(v.kit, 'tunic'))
  assert.deepEqual(reload(v), v)
})
test('a full inventory rejects a new stack and leaves it on the floor', () => {
  const s = fresh()
  s.bag.bread = 3
  const q = discard(s, s, 'bread', true)
  s.bag.vase = 27
  assert.equal(contents(s).length, 30)
  assert.ok(!pickup(s, q.id))
  assert.equal(q.n, 3)
  s.bag.vase--
  s.bag.bread = 1
  assert.ok(pickup(s, q.id))
  assert.equal(s.bag.bread, 4)
})
test('ground storage evicts oldest first, expires on play time and validates saved piles', () => {
  const s = fresh()
  s.bag.vase = 41
  for (let i = 0; i < 41; i++) discard(s, s, 'vase')
  assert.equal(s.ground.length, 40)
  assert.equal(s.ground[0].id, 2)
  s.played = 1799
  expire(s)
  assert.equal(reload(s).ground.length, 40)
  const invalid = reload(s)
  invalid.ground[0].n = -1
  assert.equal(reload(invalid), null)
  s.played++
  assert.equal(reload(s).ground.length, 0)
  expire(s)
  assert.deepEqual(s.ground, [])
})
test('miss, block, hit and MAX are resolved on the attack roll before HP clamping', () => {
  const a = { accuracy: 10, hit: 6 },
    d = { defence: 10, block: 10 }
  for (const [dice, kind, damage] of [
    [[0, 0], 'miss', 0],
    [[0.99, 0, 0], 'block', 0],
    [[0.99, 0, 0.4, 0.3], 'hit', 2],
    [[0.99, 0, 0.8, 0.999], 'max', 6],
  ]) {
    const result = {}
    assert.equal(
      strike(a, d, () => dice.shift(), result),
      damage,
    )
    assert.equal(result.kind, kind)
  }
})
test('skill progress resets on a level boundary and promotion events name all changed skills', () => {
  assert.deepEqual(progress(20), { lv: 2, next: 80, ratio: 0, left: 60 })
  assert.equal(progress(50).ratio, 0.5)
  const s = fresh(),
    before = { ...s.xp }
  s.xp.Brawling = 19
  assert.deepEqual(promotions(before, s.xp), [])
  s.xp.Brawling++
  s.xp.Oratory = 80
  assert.deepEqual(promotions(before, s.xp), ['Brawling', 'Oratory'])
  assert.deepEqual(promotions(s.xp, s.xp), [])
})
test('radar keys match ambient people, contacts, merchants and every attackable rival', () => {
  assert.equal(dotColor({ x: 0, z: 1 }), 'white')
  for (const n of [sites.flavia, sites.priest, sites.titus, { type: 'shop' }])
    assert.equal(dotColor(n), 'yellow')
  for (const e of turf) assert.equal(dotColor(e), 'red')
  assert.equal(turf.filter((e) => e.street && e.level <= 5).length, 12)
})
test('guidance resolves the next unmet ingredient, workshop and hand-in, and protects quest items', () => {
  const s = fresh()
  s.track = 'main'
  assert.equal(destination(s), sites.flavia)
  finish(s, 'flavia', 'main')
  assert.equal(destination(s), sites.livia)
  finish(s, 'livia', 'main')
  assert.equal(destination(s), sites.grain)
  gather(s, 'grain')
  assert.equal(destination(s), sites.water)
  gather(s, 'water')
  assert.equal(destination(s), sites.oven)
  s.bag.bread = 1
  assert.equal(destination(s), sites.livia)
  assert.ok(!discard(s, s, 'bread'))
})
test('all odd jobs have reachable contacts, one payment, saved cooldowns and optional gathering', () => {
  for (const [id, [, to, , skill, pay, key]] of Object.entries(jobs)) {
    let s = fresh()
    assert.ok(route(s, sites[id]))
    assert.ok(accept(s, id))
    assert.ok(!accept(s, id))
    s = reload(s)
    if (key) {
      assert.equal(destination(s), sites[key])
      assert.ok(!deliver(s, to))
      gather(s, key)
    }
    assert.equal(destination(s), sites[to])
    const before = s.xp[skill],
      gold = s.gold
    assert.ok(deliver(s, to))
    assert.equal(s.gold, gold + pay)
    assert.equal(s.xp[skill], before + 6)
    assert.ok(!deliver(s, to))
    s = reload(s)
    assert.ok(!available(s, id))
    s.played += 90
    assert.ok(available(s, id))
  }
})
test('recovering a second copy of a sword takes its own slot, even with one already worn', () => {
  const s = fresh()
  s.kit.owned.push('gladius')
  const q = discard(s, s, 'gladius')
  s.kit.owned.push('gladius')
  equip(s.kit, 'gladius')
  assert.ok(pickup(s, q.id))
  assert.equal(contents(s).filter((k) => k === 'gladius').length, 2)
  const v = reload(s)
  v.kit.stored = ['gladius']
  assert.ok(reload(v))
  assert.equal(contents(v).filter((k) => k === 'gladius').length, 1)
  assert.ok(discard(s, s, 'gladius', false, true))
  assert.equal(s.kit.weapon, 'gladius')
})
