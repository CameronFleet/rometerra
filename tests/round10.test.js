import test from 'node:test'
import assert from 'node:assert/strict'
import { smaller } from './old-map.js'
import { readFileSync } from 'node:fs'
import {
  fresh,
  restore,
  money,
  story,
  items,
  destination,
  progress,
  promotions,
  gather,
  finish,
} from '../src/game/game.js'
import { mission } from '../src/game/chronicle.js'
import { sites, turf, route, district } from '../src/city/world.js'
import { jobs, accept, deliver, available } from '../src/quests/jobs.js'
import { discard, pickup, expire, contents, stackable } from '../src/player/satchel.js'
import { dotColor } from '../src/map/map.js'
import { strike } from '../src/arena/brawl.js'
import { equip } from '../src/player/kit.js'
import { saveText } from './save-text.js'
const reload = (s) => restore(saveText(s), null)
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
test('miss, block, hit, crit and MAX are resolved on the attack roll before HP clamping', () => {
  const a = { accuracy: 10, hit: 6 },
    d = { defence: 10, block: 10 }
  for (const [dice, kind, damage] of [
    [[0, 0], 'miss', 0],
    [[0.99, 0, 0], 'block', 0],
    [[0.99, 0, 0.4, 0.3], 'hit', 2],
    [[0.99, 0, 0.8, 0.83], 'crit', 8],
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
test('one in twenty non-maximum hits crit without displacing natural MAX rolls', () => {
  const counts = { hit: 0, crit: 0, max: 0 }
  for (let i = 0; i < 2000; i++) {
    const result = {},
      dice = [0.9, 0, (i + 0.5) / 2000]
    const n = strike({ accuracy: 10, hit: 10 }, { defence: 1 }, () => dice.shift(), result)
    counts[result.kind]++
    assert.ok(n > 0 && n <= 12)
  }
  assert.deepEqual(counts, { hit: 1710, crit: 90, max: 200 })
})
test('skill progress resets on a level boundary and promotion events name all changed skills', () => {
  assert.deepEqual(progress(20), { lv: 2, earned: 0, required: 60, ratio: 0, left: 60 })
  assert.deepEqual(progress(596), { lv: 6, earned: 96, required: 220, left: 124, ratio: 96 / 220 })
  assert.equal(progress(193).earned, 13)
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

test('story, contract, dispatch and errand destinations resolve to their own neighbourhoods', smaller, () => {
  const quarters = {
    'Forum Romanum': 'flavia water rufus titus board saturn curia rostra works aemilia eques priest',
    Gardens: 'livia grain olives oven',
    'Salt Quay': 'nia',
    'Ripa Tiberis': 'fish', // 21 Dec: the jetty stands on the river now
    'Tiber bank': 'clay',
    'Campus Martius': 'flax',
    Subura: 'gaius kiln loom sacra',
    Aventinus: 'herbs aventine',
    Palatium: 'palatine',
    'Circus Flaminius': 'theatre',
    Capitoline: 'capitol',
    'Insula Tiberina': 'island',
    Velabrum: 'still',
    'Circus Maximus': 'circus',
  }
  const check = (s) => {
    const n = destination(s)
    assert.ok(quarters[district(n.x, n.z)]?.split(' ').includes(n.id), n.id)
  }
  for (const bag of [{}, Object.fromEntries(Object.keys(items).map((k) => [k, 50]))]) {
    const s = { ...fresh(), bag }
    for (s.watch.index = 0; s.watch.index < 96; s.watch.index++) {
      if (bag.bread) assert.equal(destination(s).id, mission(s).site)
      check(s)
    }
    s.track = 'main'
    for (s.step = 0; s.step < story.length; s.step++) check(s)
    for (const id of ['nia', 'rufus']) {
      s.track = id
      check(s)
      s.side[id] = 1
      check(s)
    }
    s.track = 'orders'
    for (s.orders = 0; s.orders < 5; s.orders++) check(s)
    for (const id of Object.keys(jobs)) {
      s.errand = id
      check(s)
    }
  }
})
test('each starter quarter has two or more low-level rivals and paid work', () => {
  for (const name of ['Subura', 'Velabrum', 'Salt Quay']) {
    const nearby = (n) => district(n.x, n.z) === name
    assert.ok(turf.filter((e) => e.level <= 5 && nearby(e)).length >= 2, name)
    assert.ok(
      Object.keys(jobs).some((id) => nearby(sites[id])),
      name,
    )
  }
})
