// Easter egg: Bernese mountain dogs roaming (berners.js) and pulling milk carts (traffic.js).
import test from 'node:test'
import assert from 'node:assert/strict'
import { DENS, avoidList, clearLine, roamers, bernerQuota } from '../src/people/berners.js'
import { network, traffic, CAPS, KINDS, WHEELED } from '../src/city/traffic.js'
import { sites, walkable, shopAt } from '../src/city/world.js'
import '../quests/index.js'
import { places } from '../src/game/registry.js'

const seeded = (n) => () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646
const open = (x, z) => walkable(Math.round(x), Math.round(z)) && !shopAt({ x, z })
const avoid = avoidList(sites, places)

test('every home patch has a dog on open ground, clear of quest people and places', () => {
  const pack = roamers({ open, avoid, rand: seeded(7) })
  assert.equal(pack.dogs.length, DENS.length)
  assert.ok(DENS.length >= 6 && DENS.length <= 10)
  for (const d of pack.dogs) {
    assert.ok(open(d.x, d.z), d.id)
    for (const q of avoid) assert.ok(Math.hypot(q.x - d.x, q.z - d.z) >= q.r, d.id + ' by ' + q.x + ',' + q.z)
  }
  assert.ok(avoid.some((q) => q.x === sites.flavia.x && q.z === sites.flavia.z), 'Flavia is kept clear')
})

test('dogs wander, sniff and sit inside their patch, never through walls or onto quest spots', () => {
  const pack = roamers({ open, avoid, rand: seeded(11) })
  const seen = new Set()
  let walked = 0
  for (let i = 0; i < 3000; i++) {
    pack.step(1 / 10, null)
    for (const d of pack.dogs) {
      seen.add(d.state)
      assert.ok(open(d.x, d.z), d.id + ' ' + d.x.toFixed(2) + ',' + d.z.toFixed(2))
      assert.ok(Math.hypot(d.x - d.den.x, d.z - d.den.z) <= d.den.r + 9.5, d.id + ' strayed')
      for (const q of avoid) assert.ok(Math.hypot(q.x - d.x, q.z - d.z) >= q.r - 0.01, d.id + ' on a spot')
    }
  }
  for (const d of pack.dogs) walked += d.walked
  for (const s of ['walk', 'sniff', 'sit', 'stand']) assert.ok(seen.has(s), s)
  assert.ok(walked > 100, 'they move: ' + walked)
})

test('a dog looks up and wags when Lucius comes close, and waits rather than walk into him', () => {
  const pack = roamers({ open, avoid, rand: seeded(3) })
  const d = pack.dogs[0]
  d.state = 'sit'
  d.clock = 5
  pack.step(0.1, { x: d.x + 1.5, z: d.z })
  assert.ok(d.happy > 0)
  d.state = 'walk'
  d.to = { x: d.x + 3, z: d.z }
  d.v = 0
  const x0 = d.x
  for (let i = 0; i < 10; i++) pack.step(0.1, { x: d.x + 1, z: d.z })
  assert.ok(d.x - x0 < 0.05, 'held back')
})

test('the city in flight keeps most dogs indoors, as the crowd', () => {
  const pack = roamers({ open, avoid, rand: seeded(5) })
  const out = () => pack.dogs.filter(pack.out).length
  assert.equal(out(), pack.dogs.length)
  pack.density = 0.35
  assert.ok(out() >= 2 && out() <= Math.ceil(pack.dogs.length * 0.4), String(out()))
  pack.density = 1
  assert.equal(out(), pack.dogs.length)
})

test('clearLine refuses a line through a wall', () => {
  const wall = (x) => x < 2 || x > 3
  assert.ok(clearLine(wall, 0, 0, 1.5, 0))
  assert.ok(!clearLine(wall, 0, 0, 5, 0))
})

test('two to four milk carts in town (one in flight), keeping left with the rest of the traffic', () => {
  assert.equal(bernerQuota(1, 9), 3)
  assert.equal(bernerQuota(1, 3), 2)
  assert.equal(bernerQuota(1, 1), 1)
  assert.equal(bernerQuota(0.35, 3), 1)
  assert.equal(bernerQuota(0, 9), 0)
  assert.ok(WHEELED.includes('bernercart') && !KINDS.bernercart.foot)
  const net = network()
  const sim = traffic({ net, caps: CAPS.phone, rand: seeded(9) })
  const p = { x: 70, z: 22 }
  let most = 0
  for (let i = 0; i < 600; i++) {
    sim.step(1 / 10, p, { hour: 11 })
    const n = sim.agents.filter((a) => a.kind === 'bernercart').length
    most = Math.max(most, n)
    assert.ok(n <= 4, 'at most four: ' + n)
  }
  assert.ok(most >= 2, 'at least two: ' + most)
  for (const a of sim.agents.filter((a) => a.kind === 'bernercart')) {
    assert.equal(a.run.type === 'foot', false)
    assert.ok(a.run.urban)
  }
  sim.density = 0.35
  for (let i = 0; i < 30; i++) sim.step(1 / 10, p, { hour: 11 })
  assert.ok(sim.agents.filter((a) => a.kind === 'bernercart').length <= 1)
})
