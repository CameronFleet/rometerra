import test from 'node:test'
import assert from 'node:assert/strict'
import { wayfinder } from '../way.js'
import { step as stickStep } from '../desktop.js'
const go = (p, q, m) => { const d = Math.hypot(q.x - p.x, q.z - p.z); return d <= m ? { ...q } : { x: p.x + ((q.x - p.x) * m) / d, z: p.z + ((q.z - p.z) * m) / d } }
test('round a wall the arrow leads to its end first, then to the place', () => {
  // A wall between him and the place; the way goes round its west end.
  let asked = 0
  const w = wayfinder(() => (asked++, [{ x: -40, z: 0 }, { x: -40, z: 40 }, { x: 0, z: 40 }]), (x, z) => z !== 20 || x < -38), goal = { x: 0, z: 40 }
  let p = { x: 0, z: 0 }, now = 0, turned = 0
  for (let i = 0; i < 400 && Math.hypot(p.x - goal.x, p.z - goal.z) > 3; i++) {
    const to = w.aim(p, goal, (now += 100))
    if (to) turned++
    if (i === 0) assert.ok(to && to.x <= -4 && Math.abs(to.z) < 1, 'west along the wall first')
    p = go(p, to || goal, 0.9)
  }
  assert.ok(Math.hypot(p.x, p.z - 40) <= 3, 'he arrives by following it: ' + JSON.stringify(p))
  assert.ok(turned > 20); assert.ok(asked <= 12, 'the way is not worked out all the time: ' + asked)
})
test('a straight way needs no detour; near the place, and without a way, the place itself is shown', () => {
  const w = wayfinder((a, b) => [b], () => true), goal = { x: 100, z: 0 }
  const a = w.aim({ x: 0, z: 0 }, goal, 0)
  assert.ok(a.x > 0 && a.z === 0)
  assert.equal(wayfinder(() => [{ x: 0, z: 50 }, { x: 5, z: 0 }], () => true).aim({ x: 0, z: 0 }, { x: 5, z: 0 }, 0), null)
  assert.equal(wayfinder(() => null).aim({ x: 0, z: 0 }, goal, 0), null)
})
test('the real city: following the arrow alone leads to every place of every story', async () => {
  globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} }
  globalThis.location ??= { hostname: 'localhost', search: '?map=' + (process.env.ROME_MAP || 2), href: 'http://localhost/' }
  const { journey } = await import('../roads.js'), { walkable } = await import('../world.js'), { on } = await import('../stories/switch.js'), { worldOf } = await import('../barge.js')
  const lost = []
  let walks = 0, tries = 0
  const places = []
  for (const id of Object.keys(on)) {
    const { story } = await import('../stories/' + id + '/story.js')
    let a = story.places[story.start.place]
    for (const step of story.actions) {
      const b = story.places[step.goal.place]
      if (b === a || worldOf(a) !== worldOf(b)) { a = b; continue }
      const w = wayfinder((p, q) => journey(p, q, 0.39), walkable), all = Math.hypot(a.x - b.x, a.z - b.z)
      let p = { x: a.x, z: a.z }, now = 0
      walks++
      // (He sees the arrow a moment late, and runs a good step before he looks again.)
      let seen = b, stood = p, side = 1, aside = 0
      for (let i = 0; i < 4000 && Math.hypot(p.x - b.x, p.z - b.z) > (b.radius ?? 1.5) + 0.3; i++) {
        const q = seen
        seen = w.aim(p, b, (now += 150)) || b
        // (Two seconds in one place are counted. Nobody helps him out here.)
        if (i % 14 === 13) { if (Math.hypot(p.x - stood.x, p.z - stood.z) < 4 && Math.hypot(p.x - b.x, p.z - b.z) > 5) (aside = +(process.env.WAY_ASIDE ?? 0)), (side = -side), tries++, places.push(id + ' ' + step.id + ' at ' + Math.round(p.x) + ',' + Math.round(p.z)); stood = p }
        const h = Math.atan2(q.x - p.x, q.z - p.z) + (aside-- > 0 ? side * 1.2 : 0)
        // (The same step as the stick's: against a wall he slides along it. Close by he goes slowly.)
        p = { ...p, ...stickStep(p, { x: Math.sin(h), z: Math.cos(h) }, Math.hypot(p.x - b.x, p.z - b.z) < 5 ? 0.6 : +(process.env.WAY_STEP ?? 1.5), walkable) }
      }
      const left = Math.hypot(p.x - b.x, p.z - b.z)
      if (left > (b.radius ?? 1.5) + 0.3) lost.push(id + ' ' + step.id + ': ' + Math.round(left) + ' of ' + Math.round(all) + ' m left at ' + Math.round(p.x) + ',' + Math.round(p.z))
      a = b
    }
  }
  console.log(walks + ' walks by the arrow alone, ' + tries + ' times held up by a wall ' + places.join('; '))
  assert.deepEqual(lost, [])
  assert.ok(tries < 4, 'held up too often: ' + tries)
})
