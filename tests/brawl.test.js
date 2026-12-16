import test from 'node:test'
import assert from 'node:assert/strict'
import { challenge, strike, tick, eat } from '../brawl.js'
import { fresh, restore } from '../game.js'
import { won, settle } from '../streets.js'
import { mission } from '../chronicle.js'
import { sites, route } from '../world.js'
test('defender wins ties, hit includes the ceiling, misses are zero', () => {
  const a = { accuracy: 8, defence: 8, hit: 6 }
  assert.equal(
    strike(a, a, () => 0.5),
    0,
  )
  const rolls = [0.99, 0, 0.99]
  assert.equal(
    strike(a, a, () => rolls.shift()),
    6,
  )
})
test('only in reach, timed hits, spare food and mid-fight save', () => {
  const s = fresh()
  challenge(s, s, 0)
  const b = s.watch.board
  assert.deepEqual(tick(s, s, 0), [])
  const p = b.foes[0]
  const rolls = [0.99, 0, 0.99]
  assert.equal(tick(s, p, 0, () => rolls.shift())[0].damage, 4)
  assert.equal(tick(s, p, 0, () => 0)[0].damage, 0)
  assert.equal(tick(s, p, 0).length, 0)
  assert.equal(s.xp.Brawling, 4)
  b.hp -= 5
  s.bag.bread = 1
  assert.ok(eat(s))
  assert.equal(b.hp, b.max - 1)
  assert.deepEqual(restore(JSON.stringify(s)), s)
  b.foes[0].x = 100
  assert.equal(restore(JSON.stringify(s), null), null)
})
test('two reachable rivals at every combat stop, either approach, one reward', () => {
  for (let index = 0; index < 96; index++)
    for (const angle of [0, 0.39, 1.6, 3, 4.8]) {
      const s = fresh()
      s.watch.index = index
      const m = mission(s)
      if (m.puzzle) continue
      s.bag = { ...m.need }
      const p = route(s, sites[m.site], angle).at(-1) || s
      assert.ok(challenge(s, p, angle), index + ' ' + angle)
      const b = s.watch.board
      for (const [i, e] of b.foes.entries()) {
        const q = route(p, e).at(-2) || p
        while (e.hp && b.hp && b.turn < 500) {
          const rolls = b.cooldown <= 1 ? [0.99, 0, 0.99] : []
          tick(s, q, i, () => rolls.shift() || 0)
        }
      }
      assert.ok(won(b))
      assert.ok(settle(s, 0))
      assert.ok(!settle(s, 0))
    }
})
