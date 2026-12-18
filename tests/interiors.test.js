import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, restore } from '../game.js'
import { sites, venues, walkable, route } from '../world.js'
import { roomAt, roomName } from '../camera.js'

test('pre-masonry v2 courier beside a new basilica desk keeps the ledger and moves to usable floor', () => {
  const old = { ...fresh(), x: 53, z: -50, gold: 82, bag: { bread: 2 }, survey: ['colosseum'] }
  delete old.masonry
  assert.ok(!walkable(old.x, old.z))
  const s = restore(JSON.stringify(old), null)
  assert.ok(s && walkable(s.x, s.z))
  assert.equal(roomAt(s).kind, 'aemilia')
  assert.deepEqual(s, { ...old, x: s.x, z: s.z, masonry: 1 })
  assert.deepEqual(restore(JSON.stringify(s), null), s)
})
test('venues identify themselves and the sand connects to both arena entrances', () => {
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
