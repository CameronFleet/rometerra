import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, restore, pay, coins, retail, money, trade, items } from '../game.js'
import { posts, fee, charter, episodes, resolve, consolation } from '../civic.js'
import { games, info } from '../minigames.js'
import { sites, route } from '../world.js'
import { xpFor } from '../xp.js'
test('the twelve courier posts require skills, silver and a completed chapter', () => {
  const s = fresh()
  s.gold = 3000
  for (const [i, [, id, job, lv]] of posts.entries()) {
    assert.ok(sites[id] && route(s, sites[id]))
    assert.equal(charter(s, i), false)
    s.watch.index += 8
    s.watch.decisions.push(1)
    if (lv > 1) assert.equal(charter(s, i), false)
    s.xp[job] = xpFor(lv) // M1: thresholds come from xp.js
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
test('round 13: eight street events, each a different mini-game with a sourced fact', () => {
  assert.equal(episodes.length, 8)
  assert.equal(new Set(episodes.map((e) => e[7])).size, 8)
  for (const e of episodes) {
    assert.ok(games[e[7]], e[0])
    assert.ok(info[e[7]].fact && /\d/.test(info[e[7]].source), e[0])
    assert.ok(e[8] >= 0 && e[8] <= 5, 'one of the six staged sets')
    assert.ok(items[e[4]], e[4])
  }
  // The first six keep their skill and reward, so old balance holds.
  assert.deepEqual(
    episodes.slice(0, 6).map((e) => e[3] + ' ' + e[4]),
    ['Harvest grain', 'Pottery lamp', 'Scribing tablet', 'Streetwise band', 'Cooking stew', 'Oratory herbs'],
  )
  // A failed attempt gives a little XP, no goods and no helped count.
  const s = fresh()
  s.helped = 2
  const gold = s.gold
  assert.equal(consolation(s, 6), '+6 Harvest XP')
  assert.deepEqual([s.helped, s.gold, s.xp.Harvest, Object.keys(s.bag).length], [2, gold, 6, 0])
  assert.equal(consolation(s, 9), false)
  assert.deepEqual(restore(JSON.stringify(s)), s)
})
test('an old save from before round 13 still loads', () => {
  const s = fresh()
  s.helped = 5
  s.xp.Scribing = 80
  const old = JSON.parse(JSON.stringify(s))
  assert.deepEqual(restore(JSON.stringify(old)), s)
})
