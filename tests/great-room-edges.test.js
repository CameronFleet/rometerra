// Part 3 of great-room.test.js, in a file of its own so that they run side by side: the walk itself is there.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
const walk = (limit, how = '1') => JSON.parse(execFileSync(process.execPath, [new URL('great-room.test.js', import.meta.url).pathname], { env: { ...process.env, ROME_MAP: '2', GREAT_ROOM: how, NODE_TEST_CONTEXT: '', ...(limit && { GREAT_HELD: '' + limit }) }, maxBuffer: 1e8, timeout: 240000 }).toString().match(/ROOM (.*)/)[1])
test('walking to and fro over the edge of a great building’s plot changes nothing around him twice', () => {
  const { places, turns } = walk(0, 'edges')
  assert.ok(places > 60, places + ' edges')
  assert.deepEqual(turns, [], 'coming and going')
})
