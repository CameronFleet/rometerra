import test from 'node:test'
import assert from 'node:assert/strict'
import { MOVES } from '../arena.js'
import '../bout.js'
import '../bout-net.js'
import { person } from '../art.js'
import { animate } from '../animation.js'
import { dressAs, baseKit } from '../gladiator-kit.js'
import { windUp, shapeOf } from '../gladiator-poses.js'

const joints = (a) => [a.body, a.limbs[0], a.joints[0], a.limbs[2], a.joints[2], a.weapon, a.rig]
const stand = (a) => joints(a).map((o) => [...o.quaternion.toArray(), ...o.position.toArray()].map((x) => x.toFixed(3)).join()).join('|')
const far = (a, b) => a.split(/[|,]/).reduce((n, x, i) => n + Math.abs(x - b.split(/[|,]/)[i]), 0)
const make = (type) => dressAs(person('arena', false, baseKit(type), true), type)

test('every blow is wound up early, held, let go as it lands, and leaves nothing behind', () => {
  const MEN = { gaul: ['longchop', 'greatsweep'], samnite: ['shieldrush', 'shortcut', 'shove'], murmillo: ['answer', 'drop', 'forward'], thraex: ['hook', 'leap'], secutor: ['hunt', 'headlong'], retiarius: ['cast', 'jab', 'skewer', 'thrust', 'spin'] }
  for (const [style, keys] of Object.entries(MEN)) for (const key of keys) {
    assert.ok(MOVES[key], key + ' is still a move')
    const a = make(style), t = { ...MOVES[key], key, start: 0, at: 2000 }, f = { tele: t, more: [], style }, at = {}
    for (let i = 0; i < 60; i++) animate(a, 1, 0.016, false, false, true)
    const guard = stand(a)
    for (let ms = 0; ms <= 3600; ms += 16) {
      if (ms > 950) t.thrown = true
      if (ms > 2000) f.tele = null
      animate(a, 1, 0.016, false, false, true)
      windUp(a, f, ms, 0.016, { eye: 0.3 })
      for (const at_ of [512, 896, 1040, 2000]) if (ms === at_) at[at_] = stand(a)
    }
    assert.ok(far(at[512], guard) > 2, `${style} ${key}: he shows it by half a second`)
    if (key !== 'cast') assert.ok(far(at[512], at[896]) < 0.6, `${style} ${key}: and holds it (${far(at[512], at[896])})`)
    assert.ok(far(at[key === 'cast' ? 1040 : 2000], at[896]) > 1, `${style} ${key}: then lets go (${far(at[key === 'cast' ? 1040 : 2000], at[896])})`)
    assert.equal(stand(a), guard, `${style} ${key}: and stands as before`)
  }
})

test('a feint looks like the hook until he drops it, and strikes nothing', () => {
  assert.equal(shapeOf({ key: 'feint' }), shapeOf({ key: 'hook' }))
  const a = make('thraex'), f = { tele: { key: 'feint', start: 0, at: 2000 }, more: [], style: 'thraex' }
  for (let i = 0; i < 60; i++) animate(a, 1, 0.016, false, false, true)
  const guard = stand(a)
  for (let ms = 0; ms < 1600; ms += 16) {
    if (ms > 850) f.tele = null
    animate(a, 1, 0.016, false, false, true)
    windUp(a, f, ms, 0.016)
    assert.ok(a.rig.position.z <= 0, 'he never comes forward')
  }
  assert.equal(stand(a), guard)
})

test('a blow nobody has named yet still gets a shape', () => {
  for (const sh of ['line', 'cone', 'circle', 'ring']) assert.ok(shapeOf({ key: 'later', sh }))
})
