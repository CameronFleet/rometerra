import test from 'node:test'
import assert from 'node:assert/strict'
import { smaller } from './old-map.js'
import { challenge, strike, tick, eat, approach } from '../src/arena/brawl.js'
import { fresh, restore } from '../src/game/game.js'
import { won, settle, retreat } from '../src/city/streets.js'
import { mission } from '../src/game/chronicle.js'
import { sites, route } from '../src/city/world.js'
import { saveText } from './save-text.js'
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
test('only in reach, timed hits, spare food and mid-fight save', smaller, () => {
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
  assert.deepEqual(restore(saveText(s)), s)
  b.foes[0].x = 3000
  assert.equal(restore(saveText(s), null), null)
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
        const q = approach(p, e, angle).point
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

test('v2 moves a save under a new neighbour, and preserves a bath clue and outstanding result', () => {
  const old = fresh()
  delete old.heard
  delete old.cityScale
  delete old.bath
  Object.assign(old, { x: 7, z: 6, gold: 84 })
  const s = restore(saveText(old))
  assert.equal(s.gold, 84)
  assert.ok(s.x !== 7 || s.z !== 6)
  assert.ok(challenge(s, s, 0.39))
  s.watch.board.foes.forEach((e) => (e.hp = 0))
  s.bath = { step: 2, inside: true, x: 0, z: -7 }
  s.heard = ['praetor', 'vestal']
  assert.deepEqual(restore(saveText(s)), s)
  s.bath.z = 100
  assert.equal(restore(saveText(s), null), null)
})

test('street withdrawal resumes safely after a knockout', () => {
  const s = fresh()
  challenge(s, s, 0.39)
  const b = s.watch.board
  b.hp = 1
  for (let i = 0; i < 2; i++) {
    const rolls = [0.99, 0, 0.99]
    tick(s, b.foes[0], -1, () => rolls.shift())
  }
  assert.equal(b.hp, 0)
  assert.equal(settle(s, 0), false)
  assert.ok(retreat(s))
  assert.equal(s.gold, 2)
  assert.ok(challenge(s, s, 0.39))
})
