import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, restore, pay, coins, retail, money, trade, items } from '../src/game/game.js'
import { posts, fee, charter, episodes, resolve, consolation, eventSpot } from '../src/city/civic.js'
import { games, info } from '../src/minigames/minigames.js'
import { sites, route, walkable } from '../src/city/world.js'
import { roomAt } from '../src/graphics/camera.js'
import { landmarks, landmarkAt } from '../src/landmarks/landmarks.js'
import { xpFor } from '../src/player/xp.js'
import { saveText } from './save-text.js'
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
    assert.deepEqual(restore(saveText(s), null), s)
  }
  s.posts.push(0)
  assert.equal(restore(saveText(s), null), null)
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
      assert.deepEqual(restore(saveText(s)), s)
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
  assert.deepEqual(restore(saveText(s)), s)
})
test('an old save from before round 13 still loads', () => {
  const s = fresh()
  s.helped = 5
  s.xp.Scribing = 80
  const old = JSON.parse(JSON.stringify(s))
  assert.deepEqual(restore(saveText(old)), s)
})
test('street events keep to the streets: never on the arena’s sand, in its passages or inside a building', () => {
  let indoors = 0, sand = 0, open = 0
  for (let x = -900; x <= 1100; x++)
    for (let z = -900; z <= 900; z++) {
      if (!walkable(x, z)) continue
      const room = roomAt({ x, z })
      if (room || landmarkAt(x, z)) {
        indoors++
        if (room?.kind === 'colosseum') sand++
        assert.equal(eventSpot({ x, z }), false, `inside ${room?.kind || room?.name || 'a temple'} at ${x}, ${z}`)
      } else if (eventSpot({ x, z })) open++
    }
  assert.ok(sand > 1000 && indoors > 50000 && open > 100000, [sand, indoors, open].join())
  const o = sites.colosseum
  for (let a = 0; a < 6.28; a += 0.05) for (let r = 0; r <= 30; r++) assert.ok(!eventSpot({ x: Math.round(o.x + r * Math.cos(a)), z: Math.round(o.z + r * Math.sin(a)) }), 'the arena, ' + r + ' m from its middle')
  for (const q of landmarks) assert.ok(!eventSpot({ x: Math.round(q.x), z: Math.round(q.z) }))
  // The Forum and the streets round it still have theirs.
  let found = 0
  for (let x = -20; x <= 20; x += 2) for (let z = -5; z <= 25; z += 2) found += eventSpot({ x, z })
  assert.ok(found > 100, found + ' spots in the Forum')
})
