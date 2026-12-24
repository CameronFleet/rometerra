// Part 2 of great-room.test.js, in a file of its own so that they run side by side: the walk itself is there.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
const walk = (limit, how = '1') => JSON.parse(execFileSync(process.execPath, [new URL('great-room.test.js', import.meta.url).pathname], { env: { ...process.env, ROME_MAP: '2', GREAT_ROOM: how, NODE_TEST_CONTEXT: '', ...(limit && { GREAT_HELD: '' + limit }) }, maxBuffer: 1e8, timeout: 240000 }).toString().match(/ROOM (.*)/)[1])
const check = ({ stops, bare, ends, over }) => {
  assert.ok(stops > 80, stops + ' stops')
  assert.deepEqual(bare, [], 'in their distant version close by')
  assert.deepEqual(ends, [], 'coming and going on one spot')
  assert.ok(over <= 0, over + ' MB beyond the allowance')
}
test('the same when there is far too little for all: the farthest give way', () => {
  const q = walk(24)
  check(q)
  assert.ok(q.gave > 0, 'nobody had to')
})
