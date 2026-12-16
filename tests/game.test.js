import test from 'node:test'
import assert from 'node:assert/strict'
import { nodes, walkable, route, distance, reach } from '../world.js'
import { fresh, craft, finish, gather, restore, trade, story, task } from '../game.js'
test('every pair of destinations connects without clipping corners', () => {
  for (const a of nodes)
    for (const b of nodes) {
      let p = route(fresh(), a).at(-1)
      for (const q of route(p, b)) {
        assert.ok(
          distance(p, q) <= Math.SQRT2 && walkable(q.x, q.z) && walkable(p.x, q.z) && walkable(q.x, p.z),
        )
        p = q
      }
      assert.ok(distance(p, b) <= reach(b))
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
    assert.equal(craft(s, 'Pottery', 'lamp'), false)
    assert.ok(craft(s, 'Pottery', 'tablet'))
    give('gaius')
    gather(s, 'clay')
    assert.ok(craft(s, 'Pottery', 'lamp'))
    give('nia')
    give(ending)
    assert.equal(s.step, story.length)
    assert.equal(s.choice, ending)
    assert.equal(finish(s, ending, 'main'), false)
    assert.deepEqual(restore(JSON.stringify(s)), s)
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
  assert.deepEqual(restore(JSON.stringify(s)), fresh())
})
test('speakers can be approached at all orbit angles', () => {
  for (const a of nodes.filter((n) => ['talk', 'trade'].includes(n.type)))
    for (let i = 0; i < 72; i++)
      assert.ok(route(fresh(), a, (i * Math.PI) / 36), a.name + ' at ' + i * 5 + ' degrees')
})
test('a working citizen can learn all recipes, complete both errands and cycle the board', () => {
  const s = fresh()
  for (const k of ['water', 'grain', 'olives', 'clay', 'fish']) for (let i = 0; i < 12; i++) gather(s, k)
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
  assert.deepEqual(restore(JSON.stringify(s)), s)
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
  assert.equal(s.gold, 14)
})
test('corrupt locations and finished quest trackers recover on load', () => {
  for (const patch of [
    { x: 100, z: 2 },
    { step: story.length, choice: 'rufus', track: 'main' },
    { side: { nia: 2, rufus: 1 }, track: 'nia' },
    { bag: '' },
  ]) assert.deepEqual(restore(JSON.stringify({ ...fresh(), gold: 100, ...patch })), fresh())
})
