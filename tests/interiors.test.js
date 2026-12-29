import test from 'node:test'
import assert from 'node:assert/strict'
import { smaller } from './old-map.js'
import { fresh, restore } from '../src/game/game.js'
import { shops, sites, venues, walkable, route } from '../src/city/world.js'
import { sightline, arrival, roomAt, roomName } from '../src/graphics/camera.js'

test('pre-masonry v2 courier beside a new basilica desk keeps the ledger and moves to usable floor', smaller, () => {
  const old = { ...fresh(), x: 53, z: -50, gold: 82, bag: { bread: 2 }, survey: ['colosseum'] }
  delete old.masonry
  assert.ok(!walkable(old.x, old.z))
  const s = restore(JSON.stringify(old), null)
  assert.ok(s && walkable(s.x, s.z))
  assert.equal(roomAt(s).kind, 'aemilia')
  assert.deepEqual(s, { ...old, x: s.x, z: s.z, masonry: 2 })
  assert.deepEqual(restore(JSON.stringify(s), null), s)
})
test('venues identify themselves and the sand connects to both arena entrances', smaller, () => {
  for (const [id, q] of Object.entries(venues)) assert.equal(roomAt(q)?.kind, id)
  for (const id of ['castrense', 'colosseum']) {
    const { x, z } = sites[id]
    assert.ok(walkable(x, z))
    const path = route(venues[id], { x, z })
    assert.deepEqual(path.at(-1), { x, z })
    assert.ok(path.every((p) => roomAt(p)?.kind === id))
  }
  assert.equal(roomName(roomAt(sites.colosseum)), 'Colosseum')
})

// (the bigger city's halls are turned with the Forum, and arrival() turns with them: 0 and a quarter turn are map 1's)
test('hall entrances follow their processional axes, shops are seen from the door, and old saves clear new columns', smaller, () => {
  const a = roomAt(venues.aemilia)
  assert.equal(arrival(a)[0], Math.PI / 2)
  assert.equal(arrival(roomAt(venues.curia))[0], 0)
  for (const home of shops) {
    const [axis] = arrival(home)
    assert.equal(axis, home.yaw || 0) // (a shop is seen from its door, its counter at the back)
  }
  const old = { ...fresh(), masonry: 1, x: a.x + 5, z: a.z + 5 }
  assert.ok(!walkable(old.x, old.z))
  const fixed = restore(JSON.stringify(old), null)
  assert.ok(walkable(fixed.x, fixed.z))
  assert.equal(roomAt(fixed), a)
})

test('lens clearance includes peripheral heads, passing carts and overhead views', () => {
  const p = { x: 0, z: 0 }
  const near = sightline(p, { x: 0, y: 2, z: 8 })
  assert.ok(near(0, 2))
  assert.ok(near(1.7, 7))
  assert.ok(near(3.7, 7, 2.5))
  assert.ok(!near(1, -2))
  assert.ok(!near(5, 7))
  assert.ok(!sightline(p, { x: 0, y: 14, z: 8 })(0, 6))
})

test('combat spacing clears shield reach and respects the underlying paving', async () => {
  const { separate } = await import('../src/graphics/animation.js')
  const { turf } = await import('../src/city/world.js')
  for (const e of turf) {
    for (const [dx, dz] of [
      [0, 0],
      [1, 0],
      [-1, 1],
      [0, -1],
    ]) {
      const p = { x: e.x + dx, z: e.z + dz }
      if (!walkable(p.x, p.z)) continue
      const next = separate(p, e, 2.14)
      assert.ok(Math.hypot(next.x - p.x, next.z - p.z) > 2.139, e.name)
      assert.ok(walkable(Math.round(next.x), Math.round(next.z)))
    }
    assert.equal(separate({ x: e.x + 4, z: e.z }, e, 2.14), e)
  }
})
