import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, restore, pay, coins, retail, money, trade } from '../game.js'
import { posts, fee, charter, episodes, resolve } from '../civic.js'
import { sites, route } from '../world.js'
test('the twelve courier posts require skills, silver and a completed chapter', () => {
  const s = fresh()
  s.gold = 3000
  for (const [i, [, id, job, lv]] of posts.entries()) {
    assert.ok(sites[id] && route(s, sites[id]))
    assert.equal(charter(s, i), false)
    s.watch.index += 8
    s.watch.decisions.push(1)
    if (lv > 1) assert.equal(charter(s, i), false)
    s.xp[job] = 20 * (lv - 1) ** 2
    const before = s.gold
    assert.ok(charter(s, i))
    assert.equal(before - s.gold, fee(i))
    assert.equal(charter(s, i), false)
    if (i === 11) s.track = 'main'
    assert.deepEqual(restore(JSON.stringify(s), null), s)
  }
  s.posts.push(0)
  assert.equal(restore(JSON.stringify(s), null), null)
})
test('every event offers two outcomes and saves the award', () => {
  for (const i of episodes.keys()) {
    for (const pick of [0, 1]) {
      const s = fresh()
      s.helped = 2
      assert.ok(resolve(s, i, pick))
      assert.equal(s.helped, 3)
      assert.ok(s.xp[episodes[i][3]] >= 12)
      if (!pick) assert.equal(s.bag[episodes[i][4]], 1)
      assert.deepEqual(restore(JSON.stringify(s)), s)
    }
  }
})
test('money carries at sixteen asses and street sales cannot create a trading loop', () => {
  const s = fresh()
  assert.equal(coins(16), '1 denarius')
  assert.equal(retail(s, 'bread'), 2)
  assert.ok(!pay(s, -193))
  for (const k of ['bread', 'fish', 'olives', 'herbs', 'stew']) {
    const start = money(s)
    assert.ok(pay(s, -retail(s, k)))
    s.bag[k] = 1
    assert.ok(trade(s, k))
    assert.equal(money(s), start - 1)
  }
  assert.deepEqual([s.gold, s.asses], [11, 11])
})
