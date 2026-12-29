// The city built in steps (turns.js): the same as all at once, and the steps are really there.
import test from 'node:test'
import assert from 'node:assert/strict'
import { atOnce, inTurns } from '../src/streaming/turns.js'
function* work(out, n = 6) { for (let i = 0; i < n; i++) { out.push(i); const t = performance.now(); while (performance.now() - t < 4); yield } return out.length }
test('in turns: every step in order, the same answer, and the page gets its turns between', async () => {
  const frames = []
  globalThis.document = { hidden: false }
  globalThis.requestAnimationFrame = (f) => setTimeout(() => (frames.push(1), f()), 1)
  try {
    const a = [], b = []
    assert.equal(atOnce(work(a)), 6)
    assert.equal(await inTurns(work(b), 6), 6)
    assert.deepEqual(a, b)
    assert.ok(frames.length >= 2, String(frames.length))
    globalThis.document.hidden = true // (no frames in the background: it goes on all the same)
    frames.length = 0
    assert.equal(await inTurns(work([]), 6), 6)
    assert.equal(frames.length, 0)
    await assert.rejects(inTurns((function* () { yield; throw Error('no') })(), 0), /no/)
  } finally { delete globalThis.document; delete globalThis.requestAnimationFrame }
})
