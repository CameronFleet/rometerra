import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { noticeQueue, readSecs } from '../src/ui/notices.js'

const words = (n) => Array(n).fill('word').join(' ')
const note = (id, secs, log, more) => ({ id, secs, show: () => log.push('+' + id), hide: () => log.push('-' + id), ...more })
const run = (q, secs) => { for (let t = 0; t < secs; t += 0.1) q.tick(0.1) }

test('a long note stays 0.3 seconds a word, between 5.2 and 11', () => {
  assert.equal(readSecs('Temple of Vesta · Never let the fire go out'), 5.2)
  assert.ok(Math.abs(readSecs('Name · ' + words(29)) - 9) < 1e-9)
  assert.equal(readSecs(words(60)), 11)
})
test('it goes when he walks on, but not before 5.2 seconds', () => {
  const log = [], q = noticeQueue()
  let gone = false
  q.push(note('account', 11, log, { away: () => gone }))
  run(q, 6)
  assert.equal(q.current, 'account')
  gone = true
  run(q, 0.2)
  assert.equal(q.current, null)
  q.push(note('account', 11, log, { away: () => true }))
  run(q, 0.3)
  q.tick(4.5)
  assert.equal(q.current, 'account')
  run(q, 0.6)
  assert.equal(q.current, null)
})
test('a second long note takes its place at once, and what waits still comes', () => {
  const log = [], q = noticeQueue()
  q.push(note('account', 11, log))
  q.push(note('account', 11, log))
  assert.deepEqual(log, ['+account', '-account', '+account'])
  q.push(note('dispatch', 3.2, log))
  run(q, 3)
  assert.equal(q.current, 'dispatch')
})
test('main.js still knows the long one by 5200', () => {
  const js = readFileSync(new URL('../main.js', import.meta.url), 'utf8')
  assert.match(js, /secs: duration === 5200 \? readSecs\(msg\) : 0\.01/)
  assert.match(js, /toggle\('account', duration === 5200\)/)
})
