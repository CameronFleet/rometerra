import { Vector3 } from 'three'
import test from 'node:test'
import assert from 'node:assert/strict'
import { MOVES } from '../src/arena/arena.js'
import '../src/arena/bout.js'
import '../src/arena/bout-net.js'
import { person } from '../art.js'
import { animate } from '../src/graphics/animation.js'
import { dressAs, baseKit } from '../src/arena/gladiator-kit.js'
import { windUp, wheelAt, shapeOf } from '../src/arena/gladiator-poses.js'
import { lensSpeed, TURN, SOFT } from '../src/arena/bout-specials.js'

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
    if (a.windup.shape.path) assert.ok(far(at[512], at[896]) > 0.25, `${style} ${key}: he winds himself further and further up, and never stands like a statue (${far(at[512], at[896]).toFixed(2)})`)
    else if (key !== 'cast') assert.ok(far(at[512], at[896]) < 0.6, `${style} ${key}: and holds it (${far(at[512], at[896])})`)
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

test('the great sweep: once right round, and the blade goes past Lucius on the frame the red lands', () => {
  for (const aim of [-0.4, 0, 0.4]) {
    const a = make('gaul'), t = { ...MOVES.greatsweep, key: 'greatsweep', start: 0, at: 2000 }, f = { tele: t, more: [], style: 'gaul', open: 0 }, seen = [], v = new Vector3(), o = new Vector3()
    let was = 0, round = 0, x = 0
    for (let ms = 0; ms <= 5600; ms += 10) {
      if (ms >= 2000 && f.tele) (f.tele = null), (f.open = 4400)
      animate(a, 1, 0.01, false, false, true)
      windUp(a, f, ms, 0.01, { eye: 0.3, aim })
      const { phase } = a.windup
      if (seen.at(-1) !== phase) seen.push(phase)
      if (phase === 'strike') { if (was) round += Math.max(0, a.rig.rotation.y - was); was = a.rig.rotation.y }
      if (ms === 2000) {
        a.g.updateMatrixWorld(true)
        a.weapon.getWorldPosition(o), a.weapon.getWorldDirection(v)
        assert.ok(Math.abs(Math.atan2(v.x, v.z) - aim) < 0.3, 'aim ' + aim + ': it points ' + Math.atan2(v.x, v.z).toFixed(2))
        assert.ok(Math.abs(v.y) < 0.3, 'and level')
      }
      assert.ok(Math.abs(a.rig.position.x - x) < 0.08, 'he slides, he never jumps: ' + ms), (x = a.rig.position.x)
      if (ms === 4400) assert.ok(Math.abs(x) < 0.03, 'and is on his own ring when it is over')
      if (ms === 3200) assert.equal(phase, 'reel', 'off balance for as long as the opening lasts')
    }
    assert.deepEqual(seen, ['gather', 'hold', 'cock', 'strike', 'reel', ''])
    assert.ok(round > 6, 'all the way round: ' + round)
  }
  assert.ok(wheelAt(1999, 2000) <= wheelAt(2000, 2000) && Math.abs(wheelAt(2600, 2000) - 2 * Math.PI) < 1e-9)
})

test('along a line he is there as the red lands, on his feet, and the picture gives way to the rules without a jump', () => {
  for (const [style, key] of [['samnite', 'shieldrush'], ['samnite', 'shove'], ['thraex', 'leap'], ['secutor', 'hunt'], ['murmillo', 'forward']]) for (const len of [1.2, MOVES[key].r]) for (const wall of [false, true]) for (const pause of [0, 70]) {
    const a = make(style), at = 2000, t = { ...MOVES[key], key, start: 0, at }, f = { tele: t, more: [], style, open: 0, x: 0, z: 0 }, who = `${style} ${key} ${len}${wall ? ' by a wall' : ''}${pause ? ', with the pause' : ''}`
    let was = 0, top = 0, lag = 0, most = 0
    for (let ms = 0; ms <= 5200; ms += 10) {
      if (ms >= at && f.tele) (f.tele = null), (f.open = 4400)
      if (ms > at) f.z = Math.min(wall ? len * 0.85 : len, (len * (ms - at)) / 280) // (arena.js moves him only now)
      // (as bout-view.js has it: what is seen stands still for a moment and catches up, and the red has gone by then)
      const held = ms >= at && ms < at + pause, dt = held ? 0 : lag > 0 ? 0.014 : 0.01
      lag = held ? lag + 10 : Math.max(0, lag - 4)
      animate(a, 1, dt, false, false, true)
      windUp(a, f, ms - lag, dt, { eye: 0.4, far: f.tele ? len : 0 })
      const z = f.z + a.rig.position.z
      if (ms) assert.ok(Math.abs(z - was) < 0.42, `${who}: ${(z - was).toFixed(2)} m in a hundredth of a second at ${ms}`)
      if (ms > at - 300 && ms < at + 500) (most = Math.max(most, z)), assert.ok(wall || z > most - 0.05, `${who}: he never goes back along his run: ${(most - z).toFixed(2)} m at ${ms}`)
      was = z
      if (ms < at) top = Math.max(top, a.rig.position.y)
      if (ms === at) assert.ok(Math.abs(a.rig.position.z - len) < 0.4 && a.rig.position.y < 0.2, `${who}: there and down as it lands: ${a.rig.position.z.toFixed(2)}, ${a.rig.position.y.toFixed(2)} up`)
      if (ms === 4500) assert.ok(Math.abs(a.rig.position.z) < 0.1, who + ': and where the rules have him')
    }
    if (key === 'leap') assert.ok(top > 1.2, 'he flies')
  }
})

test('the lens goes half round at a pace he can follow: a soft start, never too fast, and it stops where it should', () => {
  for (const fps of [60, 30, 10]) for (const rate of [2.4, 11.4]) for (const way of [-1, 1]) {
    const dt = 1 / fps, to = 3 * way
    let yaw = 0, v = 0, was = 0
    for (let t = 0; t < 4; t += dt) {
      v = lensSpeed(v, to - yaw, rate, dt)
      const aimed = yaw + (v * dt) / (1 - Math.exp(-dt * rate)) // (what bout-view.js asks for)
      yaw += (aimed - yaw) * (1 - Math.exp(-dt * rate)) // (what view.js does with it)
      const speed = Math.abs(yaw - was) / dt
      assert.ok(speed <= TURN + 1e-6, `${fps} fps: ${speed.toFixed(1)} rad/s`)
      if (t === 0) assert.ok(speed <= SOFT * dt + 1e-6, 'a soft start')
      assert.ok(yaw * way <= 3 + 1e-6, 'not past it')
      was = yaw
    }
    assert.ok(Math.abs(yaw - to) < 0.02, `${fps} fps, ${rate}: all the way: ${yaw.toFixed(2)}`)
  }
})
