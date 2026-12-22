// As many people on the bigger map as on today's, and none taken from the busy quarters (art.js streetLife).
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { thinned } from '../art.js'
const root = new URL('..', import.meta.url).pathname
const count = (map) => Number(execFileSync(process.execPath, ['tests/people-count.js'], { cwd: root, env: { ...process.env, ROME_MAP: map }, encoding: 'utf8' }).trim().split('\n').at(-1))
test('the bigger city has no more people than today’s', () => {
  const now = count('1'),
    next = count('2')
  assert.ok(next <= now && next > now * 0.8, `${now} lanes today, ${next} on the bigger map`)
})
test('the busy quarters keep theirs; the rest thins evenly', () => {
  const outer = [[150, -80], [0, 150], [900, 0], [910, 0], [920, 0], [930, 0]]
  assert.deepEqual(thinned(outer, 2), [outer[2], outer[4]])
  assert.equal(thinned(outer, 99).length, 4)
  assert.deepEqual(thinned(outer, -5), [])
})
