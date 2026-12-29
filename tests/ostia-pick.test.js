// Ostia's near and far versions: nothing goes to and fro while he stands there and people walk past.
import test from 'node:test'
import assert from 'node:assert/strict'
import { choose, forCrowd, WAIT } from '../src/ostia/ostia-pick.js'
const roll = (n) => { const v = Math.sin(n * 91.7) * 43758.5453; return v - Math.floor(v) }
const street = () => Array.from({ length: 60 }, (_, i) => ({ id: i, d: 6 + i * 3, extra: 900 + roll(i) * 9000 }))
function play(frames, eye) {
  const list = street(), changes = new Map()
  let held = 0, most = 0
  for (let f = 0; f < frames; f++) {
    const people = Math.round(35600 + 2500 * roll(Math.floor(f / 50)))
    held = forCrowd(held, people)
    for (const q of list) (q.key = Math.abs(q.d - eye(f)) + 4), (q.was = q.want)
    const left = choose([...list], 98000 - held, f / 60, f === 0)
    most = Math.max(most, 98000 - held - left)
    if (f) for (const q of list) if (q.want !== q.was) changes.set(q.id, [...(changes.get(q.id) || []), f / 60])
  }
  return { list, changes, most, held }
}
test('standing still, with people coming and going, nothing changes', () => {
  const { list, changes } = play(3600, () => 0)
  assert.ok(list.filter((q) => q.want).length > 5, 'the nearest are near')
  assert.equal(changes.size, 0)
})
test('walking on, things change as he passes, but none back within moments', () => {
  const { changes, most, held } = play(3600, (f) => f / 60)
  assert.ok(changes.size > 5)
  for (const [id, times] of changes) for (let i = 1; i < times.length; i++) assert.ok(times[i] - times[i - 1] >= WAIT, id + ' ' + times)
  assert.ok(most <= 98000 - held + 20000, 'the limit holds, but for what is just leaving: ' + most)
})
test('the share set aside for the crowd holds still while a few come and go', () => {
  let held = 0, moves = 0
  for (let i = 0; i < 500; i++) { const was = held; held = forCrowd(held, 35600 + 2500 * roll(i)); if (held !== was) moves++ }
  assert.ok(moves <= 2, moves + ' moves')
  assert.ok(forCrowd(held, 20000) < held, 'a real change is taken up')
})
test('running up to a thing that has just gone far, he finds it near', () => {
  const list = [{ key: 60, extra: 5000 }, { key: 20, extra: 5000 }]
  choose([...list], 40000, 0, true)
  choose([...list], 7000, 20, false)
  assert.equal(list[0].want, false, 'no room for both')
  list[0].key = 8
  choose([...list], 40000, 23, false)
  assert.equal(list[0].want, true)
})
