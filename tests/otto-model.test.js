import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { DOG_BEAT, dogPose, pawPose } from '../src/graphics/animation.js'
import { bernerPoses, bernerTail } from '../src/people/berner-model.js'
import { ottoPoses, ottoTail, ottoTailMount, ottoMouth, stick } from '../src/people/otto-model.js'

const otto = ottoPoses(), berner = bernerPoses()
const near = [...otto.walk, otto.stand, otto.sit, ...otto.sniff]
const black = 0x1d1715, rust = 0xa8542a, white = 0xf4efe6, nose = 0x100e10
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + ' differs from ' + b)
const bounds = points => new T.Box3().setFromPoints(points)

function points(g, colour) {
  const { position, color } = g.attributes
  const tint = new T.Color(), result = []
  for (let i = 0; i < position.count; i++) {
    if (colour == null || tint.fromBufferAttribute(color, i).getHex() === colour)
      result.push(new T.Vector3().fromBufferAttribute(position, i))
  }
  return result
}

test('merged flat meshes with finite attributes, grounded at both levels of detail', () => {
  for (const g of [...near, otto.far, ottoTail(), stick()]) {
    assert.ok(g.isBufferGeometry)
    assert.equal(g.index, null)
    const { position, color, normal } = g.attributes
    assert.equal(position.count % 3, 0)
    for (const attribute of [position, color, normal]) {
      assert.equal(attribute.itemSize, 3)
      assert.equal(attribute.count, position.count)
      assert.ok(attribute.array.every(Number.isFinite))
    }
    if (near.includes(g) || g === otto.far) {
      assert.ok(position.count / 3 <= (g === otto.far ? 110 : 1100))
      close(bounds(points(g)).min.y, 0)
    }
  }
})

test('four white soles follow the game gait, swinging LF, RH, RF, LH in order', () => {
  assert.equal(otto.walk.length, 4)
  for (const g of near) {
    const frame = otto.walk.indexOf(g)
    const paws = points(g, white).filter(v => v.y < 0.21 && v.z < 0.54)
    const lifted = []
    for (let leg = 0; leg < 4; leg++) {
      const fore = leg % 2, folded = !fore && g === otto.sit
      const x = (leg < 2 ? 1 : -1) * (folded ? 0.15 : 0.105)
      const pose = frame < 0 ? { height: 0.04, forward: 0 } : pawPose(dogPose((frame + 0.5) * DOG_BEAT, true), leg)
      const z = folded ? 0.051 : (fore ? 0.25 : -0.275) + pose.forward
      const foot = bounds(paws.filter(v => Math.abs(v.x - x) < 0.07 && Math.abs(v.z - z) < 0.09))
      assert.ok(!foot.isEmpty())
      const centre = foot.getCenter(new T.Vector3())
      close(centre.x, x)
      close(centre.z, z)
      close(centre.y, pose.height)
      if (foot.min.y > 0.05) lifted.push(leg)
      else close(foot.min.y, 0)
    }
    assert.deepEqual(lifted, frame < 0 ? [] : [(frame + 1) % 4])
  }
})

test('black coat and rust legs, paired brows and cheeks, white blaze, whiskers and cross', () => {
  for (const g of [...near, otto.far]) {
    assert.ok(points(g, black).length > g.attributes.position.count * 0.3)
    const tan = points(g, rust), cream = points(g, white)
    assert.ok(tan.some(v => v.y < 0.31))
    assert.ok(cream.some(v => v.y === 0))
    if (g === otto.far || otto.sniff.includes(g)) continue
    const front = g === otto.sit ? 0.3 : 0.48
    assert.ok(cream.some(v => v.y > 0.89 && v.z > front && Math.abs(v.x) < 0.035))
    assert.ok(cream.some(v => v.z > front + 0.2 && v.y > 0.6))
    assert.ok(cream.some(v => v.y > 0.45 && v.y < 0.65 && v.z > 0.36))
    for (const s of [-1, 1]) {
      assert.ok(tan.some(v => v.x * s > 0.05 && v.y > 0.84 && v.z > front))
      assert.ok(tan.some(v => v.x * s > 0.07 && v.y > 0.68 && v.y < 0.82 && v.z > front))
      assert.ok(cream.some(v => v.x * s > 0.14 && v.y > 0.33 && v.y < 0.48 && v.z > 0.3))
    }
  }
})

// Intersect the edges with planes 1 cm apart and trace the upper outline
// in profile. Interior triangles can't add waves to the measured surface.
function back(g) {
  const p = g.attributes.position
  return Array.from({ length: 46 }, (_, k) => {
    const z = (k - 32) / 100
    let height = 0
    for (let i = 0; i < p.count; i++) {
      const j = i % 3 === 2 ? i - 2 : i + 1
      const t = (z - p.getZ(i)) / (p.getZ(j) - p.getZ(i))
      if (t >= 0 && t <= 1) height = Math.max(height, T.MathUtils.lerp(p.getY(i), p.getY(j), t))
    }
    return height
  })
}

test('the coat has a wavier outline than the Berner at a similar shoulder height', () => {
  const variation = ys => ys.slice(1).reduce((sum, y, i) => sum + Math.abs(y - ys[i]), 0)
  for (const g of [otto.stand, ...otto.walk, ...otto.sniff]) {
    const heights = back(g)
    assert.ok(Math.max(...heights) < 0.74 && Math.min(...heights) > 0.63)
    assert.ok(variation(heights) > variation(back(berner.stand)) + 0.07)
  }
})

test('haunches settle on the ground and both sniff frames keep the nose just clear', () => {
  const haunch = g => bounds(points(g, black).filter(v => v.z < -0.15)).min.y
  close(haunch(otto.sit), 0)
  assert.ok(haunch(otto.stand) > 0.29)
  assert.equal(otto.sniff.length, 2)
  const heights = otto.sniff.map(g => bounds(points(g, nose)).min.y)
  assert.ok(heights.every(y => y > 0 && y < 0.08))
  assert.ok(Math.abs(heights[0] - heights[1]) > 0.015)
})

test('separate high curling plume with a white tip, baked into the far mesh only', () => {
  const tail = ottoTail(), plume = bounds(points(tail)), tip = bounds(points(tail, white))
  close(plume.max.z, 0)
  assert.ok(plume.max.x > bounds(points(bernerTail())).max.x)
  assert.ok(tip.max.y > 0.4 && tip.max.z > plume.min.z + 0.25)
  for (const g of near) assert.ok(bounds(points(g)).min.z > -0.58)
  assert.ok(points(otto.far, white).some(v => v.y > 0.8 && v.z < -0.55))
  for (const name of ['stand', 'walk', 'sniff', 'sit']) {
    const { x, y, z, lift } = ottoTailMount[name]
    const mounted = tail.clone().rotateX(lift).translate(x, y, z)
    assert.ok(bounds(points(mounted)).min.y >= 0)
    assert.ok(bounds(points(mounted, white)).max.y > y + 0.26)
  }
})

test('forked stick lies flat across X and meets the muzzle just behind the nose', () => {
  const branch = bounds(points(stick()))
  close(branch.min.x, -branch.max.x)
  assert.ok(branch.max.x >= 0.25 && branch.max.x <= 0.3)
  assert.ok(branch.min.y >= -0.03 && branch.max.y <= 0.03)
  assert.ok(branch.max.z > 0.05 && branch.max.z < 0.11)
  for (const name of ['stand', 'walk', 'sit', 'sniff']) {
    const { x, y, z } = ottoMouth[name]
    close(x, 0)
    assert.ok(y + branch.min.y > 0)
    for (const g of [otto[name]].flat()) {
      const snout = bounds(points(g, nose))
      assert.ok(z > (name === 'sit' ? 0.4 : 0.58) && z < snout.max.z)
      assert.ok(snout.max.z - z < 0.15)
      const bite = new T.Vector3(x, y, z)
      assert.ok(points(g, white).some(v => v.distanceTo(bite) < 0.045))
    }
  }
})
