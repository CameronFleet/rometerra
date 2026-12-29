import test from 'node:test'
import assert from 'node:assert/strict'
import { smaller } from './old-map.js'
import { nameProblem, tidyName, serverUrl, packPos, readSnapshot, sample, DELAY, lookOf, kitOf } from '../src/network/presence.js'
import { newKit } from '../src/player/kit.js'

test('Name prompt: blank plays alone, 2-16 letters, numbers and spaces', () => {
  assert.equal(nameProblem(''), null)
  assert.equal(nameProblem('   '), null)
  assert.equal(nameProblem('Marcus'), '')
  assert.equal(nameProblem(' Julia   Felix '), '')
  assert.equal(tidyName(' Julia   Felix '), 'Julia Felix')
  assert.match(nameProblem('A'), /2 to 16/)
  assert.match(nameProblem('x'.repeat(17)), /2 to 16/)
  assert.match(nameProblem('Zoë'), /letters, numbers/)
  assert.match(nameProblem('<b>hi</b>'), /letters, numbers/)
  assert.match(nameProblem('123'), /one letter/)
})
test('Server address: same host over https, nothing over plain http unless a loopback test asks', smaller, () => {
  assert.equal(serverUrl(new URL('https://rometerra.tirothepa.com/')), 'wss://rometerra.tirothepa.com/mp')
  assert.equal(serverUrl(new URL('http://127.0.0.1:4173/')), null)
  assert.equal(serverUrl(new URL('http://127.0.0.1:4173/?mp=ws://127.0.0.1:5591/mp')), 'ws://127.0.0.1:5591/mp')
  assert.equal(serverUrl(new URL('http://127.0.0.1:4173/?mp=wss://evil.example/mp')), null)
  assert.equal(serverUrl(new URL('https://rometerra.tirothepa.com/?mp=ws://evil.example:1/mp')), 'wss://rometerra.tirothepa.com/mp')
})
test('Positions pack into 7 bytes and snapshots read back to a tenth of a metre', () => {
  const b = packPos(-12.34, 56.78, Math.PI / 2, false)
  assert.equal(b.length, 7)
  assert.equal(b[0], 1)
  assert.equal(b[5], 64)
  assert.equal(packPos(0, 0, 0, true)[6], 2)
  // Build a server snapshot with two players.
  const s = new Uint8Array(2 + 16),
    v = new DataView(s.buffer)
  s[0] = 2
  s[1] = 2
  v.setUint16(2, 7, true), v.setInt16(4, -123, true), v.setInt16(6, 568, true), (s[8] = 128)
  v.setUint16(10, 65535, true), v.setInt16(12, 13860, true), v.setInt16(14, -11340, true)
  assert.deepEqual(readSnapshot(s.buffer), [
    { id: 7, x: -12.3, z: 56.8, yaw: Math.PI },
    { id: 65535, x: 1386, z: -1134, yaw: 0 },
  ])
  assert.deepEqual(readSnapshot(new Uint8Array([2, 5, 0]).buffer), [], 'a short frame reads nothing')
})
test('Others move smoothly: drawn 150 ms behind, between the updates either side', () => {
  const track = [
    { t: 1000, x: 0, z: 0, yaw: 0 },
    { t: 1100, x: 1, z: 0, yaw: 1 },
    { t: 1200, x: 2, z: 2, yaw: 2 },
  ]
  assert.deepEqual(sample(track, 1050 + DELAY), { x: 0.5, z: 0, yaw: 1 })
  assert.deepEqual(sample(track, 900), track[0])
  assert.deepEqual(sample(track, 5000), track[2], 'holds the last place when updates stop')
  assert.equal(sample([], 1000), null)
})
test('Kit travels as item ids and dresses the same slots', () => {
  const s = { kit: { ...newKit(), head: 'galea', shield: 'parma', cape: 'nonsense' } }
  assert.deepEqual(lookOf(s), ['galea', 'tunic', 'linen', 'parma'])
  assert.deepEqual(kitOf(['galea', 'tunic', 'linen', 'parma', 'bogus']), { head: 'galea', armour: 'tunic', weapon: 'linen', shield: 'parma' })
})
