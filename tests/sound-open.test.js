// When the sound is opened (audio.js): behind the loading screen in Chrome, else at the first tap, and never while it is off.
import test from 'node:test'
import assert from 'node:assert/strict'
let made = 0, resumed = 0
const param = () => ({ value: 0, setTargetAtTime() {} })
class AudioContext {
  constructor() { made++; this.state = 'suspended'; this.sampleRate = 8; this.currentTime = 0; this.destination = {} }
  createGain() { return { gain: param(), connect: (o) => o } }
  createBuffer(_, n) { return { getChannelData: () => new Float32Array(n) } }
  resume() { resumed++; this.state = 'running'; return Promise.resolve() }
}
const { score } = await import('../src/audio/audio.js')
function open({ sound = true, chrome = true, verse } = {}) {
  made = resumed = 0
  const on = {}
  globalThis.window = { AudioContext }
  globalThis.AudioContext = AudioContext
  globalThis.document = { hidden: false, addEventListener: (k, f) => (on[k] = f) }
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: chrome ? { userAgentData: {} } : {} })
  globalThis.verse = verse
  const s = { sound, volume: 50 }
  return { s, it: score(s), tap: () => on.pointerdown() }
}
test('Chrome: opened while loading, only taken at the tap, and nothing plays before', () => {
  const { it, tap } = open()
  it.prepare(), it.prepare()
  assert.deepEqual([made, resumed, it.tap(), it.music()], [1, 0, null, null])
  tap()
  assert.deepEqual([made, resumed], [1, 1])
  assert.ok(it.tap() && it.music())
  tap()
  assert.deepEqual([made, resumed], [1, 1])
})
test('elsewhere, and inside another world, it is opened at the first tap as before', () => {
  for (const o of [{ chrome: false }, { verse: {} }]) {
    const { it, tap } = open(o)
    it.prepare()
    assert.equal(made, 0)
    tap()
    assert.deepEqual([made, resumed], [1, 1])
  }
})
test('sound off: none is opened, until he switches it on', () => {
  const { s, it, tap } = open({ sound: false })
  it.prepare(), tap(), it.mix()
  assert.equal(made, 0)
  s.sound = true
  it.mix()
  assert.deepEqual([made, resumed], [1, 1])
})
