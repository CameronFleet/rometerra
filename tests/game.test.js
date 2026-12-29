import test from 'node:test'
import assert from 'node:assert/strict'
import { smaller } from './old-map.js'
import { nodes, walkable, route, distance, reach } from '../src/city/world.js'
import { fresh, craft, finish, gather, restore, trade, story, task } from '../src/game/game.js'
import { xpFor } from '../src/player/xp.js'
test('every pair of destinations connects without clipping corners', () => {
  for (const a of nodes) {
    const start = route(fresh(), a).at(-1) // (once for each a, not once for each pair)
    for (const b of nodes) {
      let p = start
      for (const q of route(p, b)) {
        assert.ok(
          distance(p, q) <= Math.SQRT2 && walkable(q.x, q.z) && walkable(p.x, q.z) && walkable(q.x, p.z),
        )
        p = q
      }
      assert.ok(distance(p, b) <= reach(b))
    }
  }
})
for (const ending of ['flavia', 'rufus'])
  test('ledger to ' + ending, () => {
    const s = fresh(),
      give = (n) => assert.ok(finish(s, n, 'main'))
    give('flavia')
    give('livia')
    assert.equal(finish(s, 'livia', 'main'), false)
    gather(s, 'water')
    for (const npc of ['livia', 'gaius']) {
      gather(s, 'grain')
      assert.ok(craft(s, 'Cooking', 'bread'))
      give(npc)
    }
    gather(s, 'clay')
    gather(s, 'olives')
    assert.equal(craft(s, 'Pottery', 'vase'), false) // M2: vases are Pottery 5; the lamp stays at 1
    assert.ok(craft(s, 'Pottery', 'tablet'))
    give('gaius')
    gather(s, 'clay')
    assert.ok(craft(s, 'Pottery', 'lamp'))
    give('nia')
    give(ending)
    assert.equal(s.step, story.length)
    assert.equal(s.choice, ending)
    assert.equal(finish(s, ending, 'main'), false)
    assert.deepEqual(restore(saveText(s)), s)
  })
test('side quests, rotating orders, upgrades and invalid saves', () => {
  const s = fresh()
  assert.ok(finish(s, 'nia', 'nia'))
  s.bag.lamp = 2
  assert.ok(finish(s, 'nia', 'nia'))
  assert.equal(task(s, 'nia'), undefined)
  assert.ok(trade(s, 'basket'))
  assert.equal(trade(s, 'basket'), false)
  gather(s, 'grain')
  assert.equal(s.bag.grain, 4)
  s.bag.bread = 2
  assert.ok(finish(s, 'board', 'orders'))
  assert.deepEqual(task(s)[5], { tablet: 2 })
  assert.deepEqual(restore('{'), fresh())
  s.gold = -1
  assert.deepEqual(restore(saveText(s)), fresh())
})
test('speakers can be approached at all orbit angles', () => {
  for (const a of nodes.filter((n) => ['talk', 'trade'].includes(n.type)))
    for (let i = 0; i < 72; i++)
      assert.ok(route(fresh(), a, (i * Math.PI) / 36), a.name + ' at ' + i * 5 + ' degrees')
})
test('a working citizen can learn all recipes, complete both errands and cycle the board', () => {
  const s = fresh()
  for (const k of ['water', 'grain', 'olives', 'clay', 'fish']) for (let i = 0; i < 12; i++) gather(s, k)
  // M2: the ladders put stew and vases at 5 and feasts at 10 (ladders.js): train there first.
  s.xp.Cooking = xpFor(10)
  s.xp.Pottery = xpFor(5)
  for (const [job, items] of Object.entries({
    Cooking: ['bread', 'bread', 'bread', 'stew', 'stew', 'stew', 'stew', 'feast'],
    Pottery: ['tablet', 'tablet', 'lamp', 'lamp', 'lamp', 'vase'],
  }))
    for (const k of items) assert.ok(craft(s, job, k), k)
  for (const npc of ['nia', 'rufus']) {
    assert.ok(finish(s, npc, npc))
    assert.ok(finish(s, npc, npc))
    assert.equal(finish(s, npc, npc), false)
  }
  const first = task(s, 'orders')[5]
  for (let i = 0; i < 5; i++) assert.ok(finish(s, 'board', 'orders'))
  assert.deepEqual(task(s)[5], first)
  for (const k of ['basket', 'sandals', 'cloak']) assert.ok(trade(s, k))
  assert.deepEqual(restore(saveText(s)), s)
})
test('insufficient supplies never spend money, items or XP', () => {
  const s = fresh()
  gather(s, 'grain')
  const before = structuredClone(s)
  assert.equal(trade(s, 'cloak'), false)
  assert.equal(craft(s, 'Cooking', 'bread'), false)
  assert.equal(finish(s, 'board', 'orders'), false)
  assert.deepEqual(s, before)
  assert.ok(trade(s, 'grain'))
  assert.equal(s.bag.grain, 1)
  assert.deepEqual([s.gold, s.asses], [12, 2])
})
test('corrupt locations and finished quest trackers recover on load', smaller, () => {
  for (const patch of [
    { x: 3000, z: 2 },
    { step: story.length, choice: 'rufus', track: 'main' },
    { side: { nia: 2, rufus: 1 }, track: 'nia' },
    { bag: '' },
  ])
    assert.deepEqual(restore(saveText({ ...fresh(), gold: 100, ...patch })), fresh())
})
import { turn, start, retreat, won, settle, connected } from '../src/city/streets.js'
import { mission } from '../src/game/chronicle.js'
import { saveText } from './save-text.js'
test('v1 migration retains the ledger, gear, coins and experience', () => {
  const old = {
    ...fresh(),
    step: 3,
    gold: 162,
    bag: { clay: 3 },
    gear: ['cloak'],
    track: 'main',
    version: 1,
    xp: { Harvest: 90, Cooking: 60, Oratory: 20, Pottery: 0 },
  }
  delete old.watch
  const next = restore(saveText(old))
  assert.equal(next.gold, 162)
  assert.equal(next.step, 3)
  assert.equal(next.xp.Harvest, 90)
  assert.equal(next.xp.Brawling, 0)
  assert.ok(next.gear.includes('cloak'))
  assert.equal(next.watch.index, 0)
})
test('street rules reject invalid actions, resolve defeat and allow retries', () => {
  const s = fresh()
  assert.ok(start(s))
  assert.equal(start(s), false)
  assert.equal(turn(s, 2), false)
  assert.equal(turn(s, 'heal'), false)
  assert.equal(settle(s, 0), false)
  const b = s.watch.board
  b.hp = 1
  assert.ok(turn(s, 32))
  assert.equal(b.hp, 0)
  assert.equal(turn(s, 'brace'), false)
  assert.ok(retreat(s))
  assert.equal(s.gold, 2)
  assert.ok(start(s))
  assert.equal(turn(s, 'pay'), false)
  s.gold = 12
  assert.ok(turn(s, 'pay'))
  assert.equal(s.gold, 0)
  assert.ok(turn(s, 'brace'))
  assert.ok(turn(s, 'rally'))
})
test('wax rotates, undo restores, hints solve, handoff spends supplies only once', () => {
  const s = fresh()
  s.watch.index = 3
  assert.equal(start(s), false)
  s.bag = { ...mission(s).need }
  assert.ok(start(s))
  const b = s.watch.board
  const original = b.tiles.slice()
  turn(s, 1)
  turn(s, 'undo')
  assert.deepEqual(b.tiles, original)
  for (let i = 0; i < 42 && !won(b); i++) assert.ok(turn(s, 'hint'))
  assert.equal(connected(b).size, 42)
  assert.ok(settle(s, 0))
  assert.deepEqual(s.bag, {})
  assert.equal(settle(s, 0), false)
})
