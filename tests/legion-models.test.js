import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {
  sides, soldierGeometry, marchLegs, shieldGeometry, shieldPoses, pilumGeometry,
  targetGeometry, soldierRig, centurionRig, optioRig, drillKit,
} from '../src/arena/legion-models.js'
import { animate, strikePose, gesturePose, throwPilumPose, shieldPose } from '../src/graphics/animation.js'

const close = (x, y, eps = 1e-6) => assert.ok(Math.abs(x - y) < eps, x + ' differs from ' + y)
const box = g => new T.Box3().setFromBufferAttribute(g.attributes.position)
const hero = () => soldierRig('hero', 1)
const point = (node, x, y, z) => node.localToWorld(new T.Vector3(x, y, z))
const grip = (a, i) => point(a.joints[i], 0, -0.298, 0)
const centre = node => point(node, 0, 0, 0)

function checkGeometry(g) {
  assert.ok(g.isBufferGeometry && !g.index)
  const { position, color, normal } = g.attributes
  assert.equal(position.count % 3, 0)
  for (const attribute of [position, color, normal]) {
    assert.equal(attribute.count, position.count)
    assert.ok(attribute.array.every(Number.isFinite))
  }
}

test('non-indexed ranks, equipment and target have metre-scale bounds', () => {
  for (const side of Object.values(sides)) {
    const near = soldierGeometry(side, 'near'), far = soldierGeometry(side, 'far')
    const shield = shieldGeometry(side)
    for (const g of [near, far, shield]) checkGeometry(g)
    assert.ok(far.attributes.position.count / 3 < 60)
    for (const man of [near, far]) {
      close(box(man).min.y, 0)
      close(box(man).max.y, 1.85, 0.02)
      assert.ok(box(man).max.z < 0.4)
    }
    const bounds = box(shield)
    close(bounds.max.x, 0.38)
    close(bounds.min.y, -0.61)
    close(bounds.max.y, 0.61)
    assert.ok(bounds.max.z > 0.26 && bounds.min.z < -0.05)
  }
  const pilum = pilumGeometry(), target = targetGeometry()
  checkGeometry(pilum)
  checkGeometry(target)
  close(box(pilum).max.z, 1.5225)
  close(box(pilum).min.z, -0.85)
  close(box(target).min.y, 0)
  close(box(target).max.y, 1.82)
  assert.equal(drillKit.head, 'montefortino')
})

test('rig bounds, draw budgets, side colours and sword hips', () => {
  const a = hero(), b = soldierRig('milonian', -1), c = centurionRig(), o = optioRig()
  for (const rig of [a, b, c, o]) {
    let calls = 0
    rig.g.traverse(node => {
      if (!node.isMesh) return
      calls++
      checkGeometry(node.geometry)
      assert.equal(node.material.defines.RIGID_BODY, 1)
    })
    assert.ok(calls <= 4)
    const bounds = new T.Box3().setFromObject(rig.g, true)
    close(bounds.min.y, 0)
    if (!rig.drill.role) close(bounds.max.y, 1.85, 0.01)
    assert.equal(rig.drill.holster.p.x > 0, rig === c)
  }
  assert.deepEqual(b.buckler.geometry.attributes.color.array, shieldGeometry(sides.theirs).attributes.color.array)
  assert.notDeepEqual(a.buckler.geometry.attributes.color.array, b.buckler.geometry.attributes.color.array)
  assert.equal(c.held, 'vitis')
  assert.equal(o.held, 'hastile')
  assert.ok(box(o.weapon.geometry).max.z > 1.2)
  gesturePose(c, 1)
  close(grip(c, 0).distanceTo(centre(c.weapon)), 0)
  assert.ok(point(c.weapon, 0, 0, 0.85).z > 1.4)
})

test('one leading range marches in step, sole edges stay planted and standing restores the buffer', () => {
  const a = hero(), g = soldierGeometry(1)
  const pos = g.attributes.position, rest = pos.array.slice()
  const { legs } = g.userData
  const feet = []
  for (let j = 0; j < legs.length; j += 3) if (legs[j + 1] < 0.001) feet.push(j)
  assert.ok(feet.length > 0)
  for (let i = 0; i < 128; i++) {
    const phase = i * Math.PI / 64
    animate(a, 0, 1 / 60, true, false, false, phase)
    marchLegs(g, phase)
    const version = pos.version
    marchLegs(g, phase)
    assert.equal(version, pos.version)
    assert.deepEqual(pos.updateRanges, [{ start: 0, count: legs.length }])
    let lowest = Infinity
    for (const j of feet) {
      const side = Math.sign(legs[j])
      const ankle = a.joints[side > 0 ? 3 : 1]
      const v = point(ankle, legs[j] - side * 0.121, -0.44, legs[j + 2])
      close(v.y, pos.array[j + 1])
      close(v.z, pos.array[j + 2])
      lowest = Math.min(lowest, v.y)
      if (side * Math.cos(phase) > 0 && side * Math.sin(phase) * legs[j + 2] > 0) {
        close(v.y, 0)
        close(v.z + side * Math.asin(Math.sin(phase)) * 1.76 / (2 * Math.PI), legs[j + 2])
      }
    }
    close(lowest, 0)
    assert.deepEqual(pos.array.subarray(legs.length), rest.subarray(legs.length))
  }
  marchLegs(g)
  assert.deepEqual(pos.array, rest)
})

test('shield grip follows the left hand through the roof and boss push', () => {
  const a = hero()
  for (const kind of ['up', 'push']) {
    for (let i = 0; i <= 20; i++) {
      animate(a, 0, 0.01, false, false, true)
      shieldPose(a, kind, i / 20)
      close(grip(a, 2).distanceTo(centre(a.buckler)), 0)
      close(grip(a, 0).distanceTo(centre(a.weapon)), 0)
    }
    close(a.buckler.position.distanceTo(shieldPoses[kind].p), 0)
    if (kind === 'up') assert.ok(point(a.buckler, 0, 0, 0.27).y > 2.2)
    else assert.ok(point(a.buckler, 0, 0, 0.27).z > 1.08)
  }
})

test('pilum leaves the right fist at release, follows through and recovers', () => {
  const a = hero(), target = new T.Vector3(1, 1.2, 18)
  a.g.position.set(4, 0, -8)
  a.g.rotation.y = Math.PI
  const release = throwPilumPose(a, 0, target)
  close(release.delay, 0.285)
  for (const t of [0.17, 0.28, release.delay, 0.409, 0.62]) {
    animate(a, t, 0.01, false)
    assert.equal(throwPilumPose(a, t, target), release)
    if (t < 0.62) close(grip(a, 0).distanceTo(centre(a.weapon)), 0)
    if (t === 0.17) assert.ok(a.weapon.position.z < -0.3)
    if (t === release.delay) close(grip(a, 0).distanceTo(a.g.localToWorld(release.hand.clone())), 0)
    if (t === 0.409) assert.ok(a.weapon.position.z > release.hand.z)
    assert.equal(a.weapon.visible, t < release.delay)
  }
  assert.equal(a.weapon.geometry, a.drill.blade)
})

test('both sparring partners make contact on cue, then the receiver recoils', () => {
  for (const reverse of [false, true]) for (const gap of [1.3, 1.52, 1.78]) {
    const a = reverse ? optioRig() : hero(), b = reverse ? hero() : optioRig()
    b.g.position.z = gap
    b.g.rotation.y = Math.PI
    for (const [i, delay] of [225, 235, 215].entries()) {
      a.count = i
      assert.equal(strikePose(a, b, 1, false), delay)
      const tip = () => i === 2 ? point(a.buckler, 0, 0, box(a.buckler.geometry).max.z)
        : point(a.weapon, 0, 0, box(a.weapon.geometry).max.z)
      for (const q of [a, b]) animate(q, 0, delay / 1000 - 0.04, false, false, true)
      assert.ok(tip().distanceTo(new T.Vector3(0, 1.2, gap)) > 0.22)
      for (const q of [a, b]) animate(q, 0, 0.04, false, false, true)
      close(tip().x, 0, 0.002)
      close(tip().z, gap - 0.19, 0.002)
      close(grip(a, 0).distanceTo(centre(a.weapon)), 0)
      close(grip(a, 2).distanceTo(centre(a.buckler)), 0)
      close(b.impact, 0)
      animate(b, 0, 0.14, false, false, true)
      assert.ok(b.body.rotation.x < -0.1)
      for (const q of [a, b]) animate(q, 0, 0.48, false, false, true)
      close(a.rig.position.z, 0)
      close(b.body.rotation.x, 0)
    }
  }
})

test('a blocked thrust meets the raised boss and a marching roof stays in the fist', () => {
  const a = hero(), b = optioRig()
  b.g.position.z = 1.6
  b.g.rotation.y = Math.PI
  const delay = strikePose(a, b, 0) / 1000
  for (const q of [a, b]) animate(q, 0, delay, false, false, true)
  const tip = point(a.weapon, 0, 0, box(a.weapon.geometry).max.z)
  const boss = point(b.buckler, 0, 0, box(b.buckler.geometry).max.z)
  assert.ok(tip.distanceTo(boss) < 0.025)
  for (let i = 0; i < 48; i++) {
    animate(b, 0, 0.4, true, false, false, i * Math.PI / 24)
    shieldPose(b, 'up', 1)
    close(grip(b, 2).distanceTo(centre(b.buckler)), 0)
  }
})
