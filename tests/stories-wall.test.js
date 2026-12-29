import test from 'node:test'
import assert from 'node:assert/strict'
import { createBout, man, boutTick } from '../src/arena/bout.js'
import { stopHold } from '../src/arena/bout-view.js'

test('only a deliberate hold on Lucius in the same unlocked free bout stops it', () => {
  const p = { x: 0, z: 0 }
  const b = createBout({ man: man('segomar', 'Segomar', 'gaul'), style: 'samnite', centre: p, spot: { x: 0, z: -2 } })
  boutTick(b, 0, p)
  const fight = { kind: 'bout', mode: 'fight', opts: {}, b }
  const point = [195, 422, .8]
  const ctx = { s: { unlocks: [] }, p, view: { screen: () => point } }
  const press = (patch = {}) => stopHold({ ...fight, ...patch }, ctx, 195, 422)
  assert.equal(press(), undefined)
  ctx.s.unlocks.push('wall:free-bouts')
  for (const patch of [{ opts: { quest: true } }, { kind: 'spar' }, { mode: 'walk' }])
    assert.equal(press(patch), undefined)
  assert.equal(stopHold(fight, ctx, 216, 422), undefined)
  point[2] = -1
  assert.equal(press(), undefined)
  point[2] = .8
  for (const ms of [0, 100, 469]) assert.equal(press()(b, 195, 422, ms), false)
  assert.equal(press()({}, 195, 422, 600), false)
  assert.equal(press()(b, 220, 422, 600), false)
  const hold = press()
  point[0] += 50
  assert.equal(hold(b, 195, 422, 600), false)
  point[0] -= 50
  assert.ok(!b.gaveUp && !b.result)
  assert.ok(press()(b, 195, 422, 470))
  assert.equal(b.gaveUp, true)
  assert.equal(boutTick(b, 0, p).filter(e => e.type === 'over').length, 1)
  assert.equal(hold(b, 195, 422, 490), false)
})
