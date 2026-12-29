// Easter egg: Otto, the Bernedoodle who visits Lucius (otto.js).
import test from 'node:test'
import assert from 'node:assert/strict'
import { otto, ottoPose, OTTO } from '../src/people/otto.js'
import { avoidList } from '../src/people/berners.js'
import { sites, walkable, shopAt } from '../src/city/world.js'
import '../quests/index.js'
import { places } from '../src/game/registry.js'

const seeded = (n) => () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646
const open = (x, z) => walkable(Math.round(x), Math.round(z)) && !shopAt({ x, z })
const avoid = avoidList(sites, places)
const make = (seed = 3) => otto({ open, avoid, rand: seeded(seed) })
// Run for `secs` with Lucius at p (moving it with `walk(t)` if given).
function run(dog, p, secs, opts = {}, walk) {
  const events = []
  for (let t = 0; t < secs; t += 0.1) {
    if (walk) walk(p, t)
    events.push(...dog.step(0.1, p, opts))
  }
  return events
}

test('his first visit comes soon after the start, then he leaves and comes back minutes later', () => {
  const dog = make()
  const p = { x: 24, z: 8 }
  assert.equal(dog.o.state, 'home')
  assert.equal(dog.o.name, 'Ottonius Lanatus Maximus')
  const first = run(dog, p, OTTO.first[1] + 1)
  assert.ok(first.includes('arrive') && dog.o.visible, dog.o.state)
  const stay = []
  let stayed = 0
  for (; stayed < OTTO.stay[1] + 30 && !stay.includes('gone'); stayed += 0.1) stay.push(...dog.step(0.1, p))
  assert.ok(stay.includes('leave') && stay.includes('gone'), stay.join(','))
  assert.ok(stayed >= OTTO.stay[0], 'stays a few minutes: ' + stayed)
  assert.equal(dog.o.state, 'home')
  assert.ok(dog.o.clock >= OTTO.gap[0], 'minutes apart: ' + dog.o.clock)
  const again = run(dog, p, OTTO.gap[1] + 1)
  assert.ok(again.includes('arrive'))
  assert.equal(dog.o.visits, 2)
})

test('he trots up, follows a walking Lucius and sits when he stops', () => {
  const dog = make(5)
  const p = { x: 24, z: 8 }
  dog.visit(p)
  assert.equal(dog.o.state, 'approach')
  run(dog, p, 12)
  assert.equal(dog.o.state, 'sit')
  assert.ok(Math.hypot(dog.o.x - p.x, dog.o.z - p.z) < 3.2)
  // Lucius walks east along the Forum: Otto follows, never on top of him.
  let near = 0
  run(dog, p, 6, {}, (p, t) => {
    p.x = 24 + t * 1.4
    const d = Math.hypot(dog.o.x - p.x, dog.o.z - p.z)
    if (t > 2) assert.ok(d < 5 && d > 0.5, 'follows at ' + d.toFixed(2))
    near++
  })
  assert.ok(near > 0)
  assert.notEqual(dog.o.state, 'sit')
  run(dog, p, 3)
  assert.equal(dog.o.state, 'sit')
  assert.equal(ottoPose(dog.o).pose, 'sit')
})

test('petting makes him happy, only when he is out and near', () => {
  const dog = make(7)
  const p = { x: 24, z: 8 }
  assert.equal(dog.pet(p), false)
  dog.visit(p)
  run(dog, p, 12)
  assert.equal(dog.pet(p), true)
  assert.ok(dog.o.happy > 0 && dog.o.pets === 1)
  assert.equal(ottoPose(dog.o).wag, 'happy')
  assert.equal(dog.pet({ x: p.x + 40, z: p.z }), false)
})

test('he brings a stick and drops it at Lucius\'s feet', () => {
  const dog = make(9)
  const p = { x: 30, z: 8 } // clear of the M2 avoid circle at (24, 4)
  dog.visit(p)
  run(dog, p, 10)
  assert.ok(dog.fetch(p))
  let held = false
  const events = []
  for (let t = 0; t < 15 && !events.includes('drop'); t += 0.1) {
    events.push(...dog.step(0.1, p))
    held ||= dog.o.holding
  }
  assert.ok(held, 'carried it')
  assert.ok(events.includes('drop'))
  assert.ok(dog.o.stick && Math.hypot(dog.o.stick.x - p.x, dog.o.stick.z - p.z) < 1.4, JSON.stringify(dog.o.stick))
  // And on his own, every so often, while Lucius stands about.
  const dog2 = make(13)
  dog2.visit(p)
  const own = run(dog2, p, OTTO.stick[1] * 4) // a few tries: some stick spots are blocked by M2 props
  assert.ok(own.includes('drop'), own.join(','))
})

test('fights, bosses, mini-games and interiors: he waits out of sight, then comes back', () => {
  const dog = make(11)
  const p = { x: 24, z: 8 }
  dog.visit(p)
  run(dog, p, 8)
  run(dog, p, 5, { away: true })
  assert.equal(dog.o.state, 'wait')
  assert.equal(dog.o.visible, false)
  assert.equal(dog.pet(p), false)
  run(dog, p, 0.2)
  assert.equal(dog.o.state, 'approach')
  // No visit starts during a fight.
  const home = make(12)
  run(home, p, 60, { away: true })
  assert.equal(home.o.state, 'home')
})

test('in the flight mood he stays home', () => {
  const dog = make(15)
  const p = { x: 24, z: 8 }
  dog.visit(p)
  run(dog, p, 3, { flight: true })
  assert.equal(dog.o.state, 'home')
  run(dog, p, 600, { flight: true })
  assert.equal(dog.o.state, 'home')
})

test('he keeps clear of walls and of the people Lucius talks to', () => {
  const dog = make(17)
  const f = sites.flavia
  const p = { x: f.x + 1, z: f.z + 0.5 } // talking to Flavia
  dog.visit(p)
  for (let t = 0; t < 40; t += 0.1) {
    dog.step(0.1, p)
    if (dog.o.state === 'follow' || dog.o.state === 'sit') {
      assert.ok(open(dog.o.x, dog.o.z), dog.o.x + ',' + dog.o.z)
      for (const q of avoid) assert.ok(Math.hypot(q.x - dog.o.x, q.z - dog.o.z) >= q.r - 0.05, 'on a spot ' + q.x + ',' + q.z)
    }
  }
})
