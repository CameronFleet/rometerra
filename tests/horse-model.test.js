import test from 'node:test'
import assert from 'node:assert/strict'
import { smaller } from './old-map.js'
import { horse, horseFrames, seatedRider } from '../src/quests/arrival-film-view.js'
import { merge } from '../src/landmarks/aerarium-view.js'
import { horseLeg, horsePhase, seat } from '../src/people/horse-model.js'
import { staging } from '../src/quests/arrival-film.js'

const legs = [0, 1, 2, 3]
const close = (x, y) => assert.ok(Math.abs(x - y) < 1e-6, x + ' differs from ' + y)

test('both horse builds fit their budgets and keep the same vertices between poses', () => {
  for (const far of [false, true]) for (const cart of [false, true]) {
    const frames = horseFrames('dun', { far, cart, trot: !cart })
    const count = merge(horse('dun', { far, cart })).attributes.position.count
    assert.ok(far ? count / 3 >= 150 && count / 3 <= 250 : count / 3 >= 600 && count / 3 <= 1000)
    for (const pose of frames) assert.equal(merge(pose).attributes.position.count, count)
  }
})

test('walk lifts LH LF RH RF in order with three grounded soles and a backward hock', () => {
  const frames = horseFrames()
  assert.equal(frames.length, 8)
  frames.forEach((parts, i) => {
    const p = merge(parts).attributes.position
    for (const leg of legs) {
      const { x, z, lift, joint, fore } = horseLeg(i, leg)
      assert.equal(lift > 0.1, leg === Math.floor(i / 2))
      if (!fore && lift) assert.ok(joint < z && joint < -0.54)
      let sole = Infinity
      for (let j = 0; j < p.count; j++) {
        if (Math.abs(p.getX(j) - x) < 0.1 && Math.abs(p.getZ(j) - z) < 0.12) sole = Math.min(sole, p.getY(j))
      }
      close(sole, lift)
    }
  })
})

// (to a millionth of a metre: the film's places are rounded to 0.1 m on the bigger map, which leaves 0.00003 m)
test('a trot changes diagonals through suspension and supports track the staged distance', smaller, () => {
  const contacts = (i) => legs.filter((leg) => !horseLeg(i, leg, true).lift)
  assert.deepEqual(contacts(0), [0, 3])
  assert.deepEqual(contacts(4), [1, 2])
  for (const i of [3, 7]) assert.deepEqual(contacts(i), [])
  for (const [id, kind] of [['exodus', 'cart'], ['march', 'rider'], ['news', 'courier']]) {
    const trot = kind !== 'cart'
    const a = staging(id, 1)[kind][0], b = staging(id, 1.1)[kind][0]
    close(Math.hypot(b[0] - a[0], b[1] - a[1]), b[4] - a[4])
    for (let i = 0; i < 8; i++) for (const leg of legs) {
      const start = horseLeg(i, leg, trot), end = horseLeg((i + 1) % 8, leg, trot)
      if (!start.lift && !end.lift) close(horsePhase(start.z - end.z, trot), 1)
    }
  }
  assert.equal(staging('news', 8).courier[0][4], null)
})

test('the tunic meets the seat and both sandals hang outside the barrel', () => {
  const rider = seatedRider()
  const torso = merge([rider[0]])
  torso.computeBoundingBox()
  assert.ok(seat > 1.5 && seat < 1.6)
  assert.ok(torso.boundingBox.min.y < seat && torso.boundingBox.min.y > seat - 0.1)
  for (const side of [-1, 1]) {
    const shin = rider.find(([, , m]) => m.elements[12] * side > 0.4 && m.elements[13] < seat)
    const foot = merge([shin])
    foot.computeBoundingBox()
    assert.ok(foot.boundingBox.min.y < 1.2 && foot.boundingBox.min.y > 0.9)
  }
})
