import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { DOG_BEAT, dogPose, pawPose, tailWag } from '../src/graphics/animation.js'
import { bernerPoses, bernerTail, tailMount, milkCart, cartLayout } from '../src/people/berner-model.js'

const dog = bernerPoses()
const near = [...dog.walk, dog.stand, ...dog.sniff, dog.sit]
const black = 0x1d1715, rust = 0xa8542a, white = 0xf4efe6
const close = (x, y) => assert.ok(Math.abs(x - y) < 1e-6, x + ' differs from ' + y)

function points(g, colour) {
  const { position, color } = g.attributes
  const tint = new T.Color()
  const result = []
  for (let i = 0; i < position.count; i++) {
    if (colour == null || tint.fromBufferAttribute(color, i).getHex() === colour)
      result.push(new T.Vector3().fromBufferAttribute(position, i))
  }
  return result
}

const bounds = vertices => new T.Box3().setFromPoints(vertices)

test('land LH LF RH RF, sliding three supports back by one beat per step', () => {
  assert.ok(DOG_BEAT >= 0.18 && DOG_BEAT <= 0.24)
  for (let i = 0; i < 12; i++) {
    const distance = (i + 0.01) * DOG_BEAT
    const p = dogPose(distance, true)
    assert.equal(p, i % 4)
    assert.equal(dogPose(distance, false), 0)
    const paws = [0, 1, 2, 3].map(leg => pawPose(p, leg))
    assert.equal(paws.filter(paw => paw.lifted).length, 1)
    assert.equal(paws[(p + 1) % 4].lifted, true)
    for (let beat = 0; beat < 3; beat++)
      close(paws[(p - beat) & 3].forward, (1 - beat) * DOG_BEAT)
  }
})

test('the four baked white soles follow pawPose and only the swing clears ground', () => {
  assert.equal(dog.walk.length, 4)
  dog.walk.forEach((g, p) => {
    const paws = points(g, white).filter(v => v.y < 0.2)
    for (let leg = 0; leg < 4; leg++) {
      const { height, forward, lifted } = pawPose(p, leg)
      const x = leg < 2 ? 0.105 : -0.105
      const z = (leg % 2 ? 0.25 : -0.275) + forward
      const foot = bounds(paws.filter(v => Math.abs(v.x - x) < 0.07 && Math.abs(v.z - z) < 0.09))
      assert.ok(!foot.isEmpty())
      const centre = foot.getCenter(new T.Vector3())
      close(centre.x, x)
      close(centre.z, z)
      close(centre.y, height)
      if (lifted) assert.ok(foot.min.y > 0.05)
      else close(foot.min.y, 0)
    }
  })
})

test('one flat coloured mesh per pose, grounded and within budget', () => {
  for (const g of [...near, dog.far, bernerTail(), milkCart()]) {
    assert.ok(g.isBufferGeometry)
    assert.equal(g.index, null)
    const { position, normal, color } = g.attributes
    for (const a of [position, normal, color]) {
      assert.equal(a.itemSize, 3)
      assert.equal(a.count, position.count)
      assert.ok(a.array.every(Number.isFinite))
    }
    if (near.includes(g) || g === dog.far) {
      assert.ok(position.count / 3 <= (g === dog.far ? 90 : 700))
      assert.ok(Math.abs(bounds(points(g)).min.y) < 0.01)
    }
  }
  const body = bounds(points(dog.stand, black).filter(v => Math.abs(v.z) < 0.15))
  assert.ok(body.max.y > 0.67 && body.max.y < 0.73)
})

test('black coat, rust stockings and brows, white blaze, muzzle and cross', () => {
  for (const g of near) {
    assert.ok(points(g, black).length > g.attributes.position.count * 0.35)
    assert.ok(points(g, rust).filter(v => v.y < 0.31).length >= 60)
  }
  for (const g of [...dog.walk, dog.stand, dog.sit]) {
    const front = g === dog.sit ? 0.3 : 0.48
    const markings = points(g, white)
    assert.ok(markings.some(v => v.y > 0.88 && v.z > front && Math.abs(v.x) < 0.03))
    assert.ok(markings.some(v => v.y > 0.6 && v.z > front + 0.2))
    assert.ok(markings.some(v => v.y > 0.5 && v.y < 0.65 && v.z > 0.36))
    for (const s of [-1, 1]) {
      assert.ok(markings.some(v => v.x * s > 0.14 && v.y > 0.3 && v.y < 0.43 && v.z > 0.3))
      assert.ok(points(g, rust).some(v => v.x * s > 0.05 && v.y > 0.84 && v.z > front))
    }
  }
})

test('two low sniff heights, seated haunch on the ground and head up', () => {
  assert.equal(dog.sniff.length, 2)
  const noses = dog.sniff.map(g => bounds(points(g, 0x100e10)).min.y)
  assert.ok(noses.every(y => y > 0 && y < 0.08))
  assert.ok(Math.abs(noses[0] - noses[1]) > 0.015)
  const haunch = g => bounds(points(g, black).filter(v => v.z < -0.15)).min.y
  close(haunch(dog.sit), 0)
  assert.ok(haunch(dog.stand) > 0.25)
  assert.ok(bounds(points(dog.sit, white)).max.y > 0.89)
})

test('the tail hangs back, has a white tip and rests on the ground when seated', () => {
  const tail = bernerTail()
  close(bounds(points(tail)).max.z, 0)
  assert.ok(bounds(points(tail, white)).min.z < -0.48)
  for (const [pose, m] of Object.entries(tailMount)) {
    const mounted = tail.clone().rotateX(m.lift).translate(m.x, m.y, m.z)
    const ground = bounds(points(mounted)).min.y
    if (pose === 'sit') assert.ok(Math.abs(ground) < 0.01)
    else assert.ok(ground > 0.05)
  }
})

test('wag speed and amplitude follow mood', () => {
  for (const [mood, amplitude, hz] of [
    ['happy', 0.6, 3], ['walk', 0.25, 1.5], ['sit', 0.18, 0.75], ['sniff', 0.12, 0.75],
  ]) {
    for (let i = 0; i < 300; i++) assert.ok(Math.abs(tailWag(i / 60, mood)) <= amplitude)
    close(tailWag(0.25 / hz, mood), amplitude)
    close(tailWag(0.75 / hz, mood), -amplitude)
  }
})

test('cart matches the small wheels and carries two open crocks of milk above the deck', () => {
  const cart = milkCart()
  const { wheelX, wheelZ, wheelRadius, wheelY, nose, length, width } = cartLayout
  close(wheelRadius, 0.32)
  close(wheelY, wheelRadius)
  close(width, 2 * (wheelX + 0.05))
  close(length, nose - bounds(points(cart)).min.z)
  assert.ok(Math.abs(bounds(points(dog.stand)).max.z - nose) < 0.01)
  const milk = points(cart, 0xffffff).filter(v => v.y > 0.8)
  for (const s of [-1, 1]) {
    const mouth = bounds(milk.filter(v => (v.z - wheelZ) * s > 0))
    assert.ok(mouth.max.x - mouth.min.x > 0.23 && mouth.max.z - mouth.min.z > 0.23)
  }
})
