// Round 13: the shared-rival table, loot dice and telegraph shapes the game shares with the multiplayer server.
import test from 'node:test'
import assert from 'node:assert/strict'
import { smaller } from './old-map.js' // (the bigger map has a list of its own: mp2-places.test.js)
import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { foeTable, seeded, hostile, aggression, inShape, foeId, keyOf, statsOf, isNight, WILD } from '../src/arena/foes.js'
import { turf } from '../src/city/world.js'
import { drop } from '../src/player/kit.js'

test('every rival has a row; ids round-trip; wild turf is outside the walls', () => {
  const t = foeTable()
  assert.equal(t.length, turf.length)
  for (const e of turf) assert.equal(keyOf(foeId(e.key)), e.key)
  assert.ok(WILD.every((n) => turf.some((e) => e.name === n)))
  assert.equal(aggression(turf.find((e) => e.name === 'Salt quay')), '')
  assert.equal(aggression(turf.find((e) => e.name === 'North road')), 'wild')
  assert.equal(aggression(turf.find((e) => e.name === 'Subura')), 'night')
})
test('the Subura turns hostile only at night, Rome time', () => {
  const sub = turf.find((e) => e.name === 'Subura')
  assert.equal(hostile(sub, Date.UTC(2026, 11, 19, 12)), false)
  assert.equal(hostile(sub, Date.UTC(2026, 11, 19, 21)), true)
  assert.equal(isNight(Date.UTC(2026, 11, 19, 4)), true)
})
const server = homedir() + '/little-stalling-server/server/rome-mp/turf.json'
test('the server copy of the rival table matches world.js (re-export with tools/export-foes.js)', { skip: smaller.skip || !existsSync(server) }, () => {
  assert.deepEqual(JSON.parse(readFileSync(server, 'utf8')), JSON.parse(JSON.stringify(foeTable())))
})
test('loot dice: the same seed gives the same purse, different seeds differ', () => {
  const r1 = seeded(12345),
    r2 = seeded(12345)
  for (let i = 0; i < 5; i++) assert.equal(r1(), r2())
  const purse = (seed) => {
    const k = { wins: 3, fallen: {} }
    drop(k, turf[4], seeded(seed))
    return JSON.stringify(k.fallen[4])
  }
  assert.equal(purse(7), purse(7))
  assert.ok(new Set([1, 2, 3, 4, 5, 6, 7, 8].map(purse)).size > 1)
})
test('telegraph shapes: circle, ring, cone, line', () => {
  assert.equal(inShape({ sh: 'circle', x: 0, z: 0, r: 3 }, 2, 2), true)
  assert.equal(inShape({ sh: 'ring', x: 0, z: 0, r: 8, r2: 5 }, 0, 2), false)
  assert.equal(inShape({ sh: 'cone', x: 0, z: 0, r: 10, a: 0, w: 1 }, 0, 5), true)
  assert.equal(inShape({ sh: 'line', x: 0, z: 0, r: 20, a: Math.PI / 2, w: 2 }, 10, 0.5), true)
})
test('the numbers we send when engaging are the fighter numbers, in order', () => {
  assert.deepEqual(statsOf({ accuracy: 20, defence: 15, hit: 5, speed: 3, reach: 1.6, block: 0, max: 30 }), [20, 15, 5, 3, 1.6, 0, 30])
})
