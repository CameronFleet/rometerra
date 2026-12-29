import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { person } from '../art.js'
import { beast, bearerPair } from '../src/city/traffic-view.js'
import { pattern } from '../src/buildings/architecture.js'
import { obelisk } from '../src/minigames/campus.js'
import {
  animate, beastPose, hoofPose, soleHeight, strikePose, supportAngle, turn,
  walkPose, wheelAngle, wheelHeight,
} from '../src/graphics/animation.js'

const close = (x, y) => assert.ok(Math.abs(x - y) < 1e-6, x + ' differs from ' + y)
const { PI } = Math

test('square shafts start on their bases and share their top ring with the cap', () => {
  for (const [style, count, base] of [
    ['circus', 2, 4.94], ['smallcircus', 1, 1.51], ['mausoleum', 2, 1.4],
    ['hadrian', 2, 1.4], ['solarium', 1, 1.005],
  ]) {
    const cylinders = []
    const ignore = () => {}
    const kit = {
      cyl: (...args) => cylinders.push(args),
      statue: ignore, block: ignore, rock: ignore, box: ignore, wedge: ignore, leaf: [],
    }
    if (style === 'solarium') obelisk(kit.cyl, 0, base, 0, 18, 1, 2)
    else {
      const [draw, w, d] = pattern({ style })
      draw(kit, style, w, d, false)
    }
    const parts = cylinders.filter((part) => part[6] === 4)
    assert.equal(parts.length, count * 2)
    for (let i = 0; i < parts.length; i += 2) {
      const [x, y, z, r, h, , , taper, roll, yaw] = parts[i]
      const cap = parts[i + 1]
      close(y - h / 2, base)
      close(h / (r * Math.SQRT2), 9.5)
      assert.deepEqual([roll, yaw], [0, PI / 4])
      assert.deepEqual([cap[0], cap[2], ...cap.slice(7)], [x, z, 0, 0, PI / 4])
      close(cap[1] - cap[4] / 2, y + h / 2)
      close(cap[3], r * taper)
      close(cap[4], r * Math.SQRT2)
    }
  }
})

test('both edges of each diamond follow the inclined face on each side', () => {
  const marks = []
  obelisk(() => {}, 0, 0, 0, 24, 1, 2, (...args) => marks.push(args), 3)
  assert.equal(marks.length, 18)
  for (const [, y, z, size, , , , roll, yaw, pitch] of marks) {
    for (const side of [-1, 1]) {
      const tip = new T.Vector3(side * size / 2, side * size / 2, 0)
      tip.applyEuler(new T.Euler(pitch, yaw, roll, 'YXZ'))
      close(Math.abs(z + tip.z), (24 - (y + tip.y) * 0.32) / 19)
    }
  }
})

test('lateral walk lands LH LF RH RF with three supports and a single far pose', () => {
  for (const ox of [false, true]) {
    const step = ox ? PI / 6.8 : 0.28
    for (let beat = 0; beat < 8; beat++) {
      const phase = (beat + 0.1) * step * 3.4
      const pose = beastPose(phase, true, ox)
      const legs = [0, 1, 2, 3].map((leg) => hoofPose(pose, leg, ox))
      assert.equal(legs.filter((leg) => leg.lifted).length, 1)
      assert.equal(legs[(beat + 1) % 4].lifted, true)
      close(legs[beat % 4].forward, step)
      close(legs[(beat + 3) % 4].forward, 0)
      close(legs[(beat + 2) % 4].forward, -step)
      assert.equal(beastPose(phase, false, ox), 0)
    }
  }
})

test('the eight 110 ms side samples show all four mule beats at street speed', () => {
  for (const speed of [1.3, 1.5, 1.7]) {
    const poses = Array.from({ length: 8 }, (_, f) => beastPose(0.11 * f * speed * 3.4, true, false))
    assert.equal(new Set(poses).size, 4)
    assert.equal(new Set([poses[0], poses[2], poses[4]]).size, 3)
  }
})

test('each mule ankle ends inside its hoof and the bent knee has one shared outline', () => {
  const poses = beast(false)
  assert.equal(poses.length, 4)
  poses.forEach((geo, pose) => {
    const p = geo.attributes.position
    const vertices = Array.from({ length: p.count }, (_, i) => new T.Vector3().fromBufferAttribute(p, i))
    for (let leg = 0; leg < 4; leg++) {
      const x = leg < 2 ? 0.19 : -0.19
      const z = leg % 2 ? 0.44 : -0.44
      const { forward, height, lifted } = hoofPose(pose, leg, false)
      const slice = (y) => vertices.filter((v) => Math.abs(v.y - y) < 1e-6 &&
        Math.abs(v.x - x) < 0.09 && Math.abs(v.z - z) < 0.39)
      const hoof = new T.Box3().setFromPoints([...slice(height - 0.055), ...slice(height + 0.055)])
      close(hoof.min.y, lifted ? 0.16 : 0)
      close(hoof.getCenter(new T.Vector3()).z, z + forward)
      const ankle = slice(height)
      assert.ok(ankle.length && ankle.every((v) => hoof.containsPoint(v)))
      if (lifted) {
        const knee = slice(0.58)
        assert.equal(knee.length, 36)
        assert.equal(new Set(knee.map((v) => v.toArray().join(','))).size, 4)
      }
    }
  })
})

test('each baked bearer pair grips both poles throughout the stride', () => {
  const poses = bearerPair()
  assert.equal(poses.length, 3)
  for (const geo of poses) {
    const p = geo.attributes.position
    for (const side of [-1, 1]) {
      const grip = new T.Box3()
      for (let i = 0; i < p.count; i++) {
        const v = new T.Vector3().fromBufferAttribute(p, i)
        if (Math.abs(v.x - side * 0.49) < 0.16 && v.z > 0.3 && v.y > 1.32) grip.expandByPoint(v)
      }
      assert.ok(grip.containsPoint(new T.Vector3(side * 0.49, 1.49, 0.4)))
      assert.ok(grip.max.z + 1.43 < 3.94 / 2)
    }
  }
})

test('scaled pedestrians and cart attendants alternate evenly per metre', () => {
  for (const [rate, scale] of [[5.2, 0.86], [5.2, 0.96], [3.4, 1]]) {
    const phase = rate * scale * 0.613 * Math.sin(0.516)
    assert.deepEqual([0, 1, 2, 3, 4].map((i) => walkPose(i * phase, true, scale, rate)), [1, 0, 1, 2, 1])
    assert.equal(walkPose(phase, false, scale, rate), 1)
  }
})

test('wheel rotation cancels forward travel and the lowest rim vertex touches the street', () => {
  for (const [radius, sides] of [[0.62, 12], [0.5, 14], [0.32, 10]]) {
    const rim = new T.CylinderGeometry(radius, radius, 0.1, sides).rotateZ(PI / 2)
    for (const distance of [0, 0.123, 4.5, 90]) {
      const angle = wheelAngle(distance / 0.55, radius)
      close(angle * radius, distance)
      const bottom = new T.Vector3(0, -radius, 0).applyAxisAngle(new T.Vector3(1, 0, 0), 0.01)
      assert.ok(bottom.z < 0)
      const wheel = rim.clone().rotateX(angle)
      wheel.computeBoundingBox()
      close(wheel.boundingBox.min.y + wheelHeight(angle, radius, sides), 0)
    }
  }
})

test('the supporting heel or toe stays planted through a step', () => {
  for (const travel of [-0.44, -0.32, -0.1, 0, 0.1, 0.32, 0.44]) {
    const angle = supportAngle(travel)
    const edge = travel > 0 ? 0.2685 : -0.1465
    const foot = new T.Vector3(0, -0.645, edge).applyAxisAngle(new T.Vector3(1, 0, 0), angle)
    close(foot.y + soleHeight(angle), 0)
    close(foot.z + travel, edge)
  }
})

function actor() {
  const g = new T.Group()
  const rig = new T.Group()
  const body = new T.Group()
  g.add(rig)
  rig.add(body)
  const limbs = Array.from({ length: 4 }, () => new T.Group())
  const joints = limbs.map((limb, i) => {
    const joint = new T.Group()
    limb.add(joint)
    const parent = i % 2 ? rig : body
    parent.add(limb)
    return joint
  })
  return { g, rig, body, limbs, joints, main: true }
}

test('turn takes the short arc and marching rigs share a phase despite different origins', () => {
  const a = actor()
  a.g.rotation.y = PI - 0.1
  turn(a, -PI + 0.1, 0.04)
  assert.ok(a.g.rotation.y > PI - 0.1 && a.g.rotation.y < PI)
  for (const x of [1, 12]) {
    a.g.position.x = x
    animate(a, 0, 0.02, true, false, false, PI / 3)
    close(a.phase, PI / 3)
  }
})

test('melee selection, block and recoil follow the contact frame', () => {
  const a = actor()
  const b = actor()
  b.g.position.z = 2
  strikePose(a, b, 0, false)
  assert.equal(a.action, 'punch')
  animate(b, 0, 0.21, false)
  assert.ok(b.limbs[2].rotation.x < -0.7)
  a.weapon = new T.Group()
  a.held = 'gladius'
  a.buckler = new T.Group()
  for (const action of ['slash', 'bash', 'slash', 'thrust']) {
    strikePose(a, b, 1, false)
    assert.equal(a.action, action)
    animate(a, 0, 0.22, false)
    assert.ok(a.rig.position.z > 0)
  }
  animate(b, 0, 0.2, false)
  close(b.rig.position.y, 0)
  animate(b, 0, 0.12, false)
  assert.ok(b.rig.position.y > 0)
})

test('hitsplats coincide with the striking surface reaching a facing opponent', () => {
  for (const [action, weapon, count, reach] of [
    ['punch', undefined, 0, 1.72], ['thrust', 'pugio', 0, 1.72],
    ['thrust', 'gladius', 0, 2.14], ['thrust', 'hasta', 0, 2.14],
    ['slash', 'gladius', 1, 2.14], ['bash', 'gladius', 2, 2.14],
  ]) {
    const a = person('hero', false, { weapon, shield: reach > 2 ? 'scutum' : undefined })
    const b = person('clodian')
    a.count = count
    b.g.position.z = reach
    const delay = strikePose(a, b, 1, false) / 1000
    assert.equal(a.action, action)
    assert.ok(delay < 0.6)
    close(b.impact, -delay)
    const point = (mesh, x, y, z) => a.g.worldToLocal(mesh.localToWorld(new T.Vector3(x, y, z)))
    function gap() {
      let hit
      if (action === 'punch') hit = point(a.joints[0], 0, -0.296, 0)
      else if (action === 'bash') hit = point(a.buckler, 0.515, 0, 0)
      else {
        a.weapon.geometry.computeBoundingBox()
        const tip = point(a.weapon, 0, 0, a.weapon.geometry.boundingBox.max.z)
        const blade = new T.Line3(point(a.weapon, 0, 0, 0.21), tip)
        hit = blade.closestPointToPoint(new T.Vector3(0, 1.2, reach), true, new T.Vector3())
      }
      return Math.hypot(hit.x, hit.z - reach) - (action === 'punch' ? 0.14 : 0)
    }
    animate(a, 0, delay - 0.025, false, false, true)
    assert.ok(gap() > 0.32, action)
    animate(a, 0, 0.025, false, false, true)
    assert.ok(gap() <= 0.32, action)
  }
})

test('missiles aim at the translated arena and land when the reaction starts', () => {
  for (const held of ['sling', 'pilum']) {
    const a = person('hero', false, { weapon: held })
    const b = actor()
    const root = new T.Group()
    root.position.set(41, 8, -6)
    root.add(b.g)
    b.aimHeight = 3.2
    const delay = strikePose(a, b, 1, false) / 1000
    assert.ok(delay < 0.6)
    close(delay, 0.54)
    close(delay, -b.impact)
    assert.deepEqual(a.destination.toArray(), [41, 11.2, -6])
    animate(a, 0, 0.31, false)
    assert.ok(a.missile.visible)
    a.g.position.x += 1
    a.g.rotation.y += 1
    animate(a, 0, delay - 0.311, false)
    const tip = new T.Vector3()
    if (held === 'pilum') {
      a.missile.geometry.computeBoundingBox()
      tip.z = a.missile.geometry.boundingBox.max.z
    }
    assert.ok(a.missile.localToWorld(tip).distanceTo(a.destination) < 0.25)
    animate(a, 0, 0.002, false)
    assert.equal(a.missile, null)
  }
})

test('idle breath leaves feet down, walking holds support and running adds flight', () => {
  const a = person('hero')
  function clearance(j) {
    const root = a.g.getWorldPosition(new T.Vector3())
    a.g.updateMatrixWorld(true)
    return new T.Box3().setFromObject(a.joints[j], true).min.y - root.y
  }
  animate(a, 0.4, 0.02, false)
  assert.ok(a.body.position.y > 0)
  close(clearance(1), 0)
  close(clearance(3), 0)
  for (const [speed, stride] of [[3, 1.76], [10, 3.49]]) {
    a.speed = speed
    a.phase = 0
    let contacts = 0, peak = 0
    for (let frame = 0; frame < 64; frame++) {
      a.g.position.z += stride / 64
      animate(a, 1, stride / (64 * speed), true)
      const low = Math.min(clearance(1), clearance(3))
      assert.ok(low > -1e-6)
      if (low < 1e-6) contacts++
      peak = Math.max(peak, low)
    }
    if (speed === 10) {
      assert.ok(contacts > 32)
      assert.ok(peak > 0.01 && peak < 0.035)
    } else assert.equal(contacts, 64)
    close(Math.sin(a.phase), 0)
  }
})
