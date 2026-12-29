// The ?stats=1 readout (stats-panel.js): when does it say the phone took the page away, and does it count the GPU's bytes right?
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { device, heartbeat, lineFor, meter, ownFigure, report } from '../src/ui/stats-panel.js'

test('a page that said goodbye was not taken away; one that fell silent was', () => {
  const alive = { at: 1000, played: 3.2, hidden: false, x: 4, z: 5 }
  assert.deepEqual(heartbeat(null, 5000), [])
  assert.deepEqual(heartbeat({ ...alive, bye: true }, 5000), [])
  const log = heartbeat(alive, 5000)
  assert.equal(log.length, 1)
  assert.match(lineFor(log[0]), /WHILE PLAYING .* after 3\.2 min, at 4, 5/)
  assert.match(lineFor(heartbeat({ ...alive, hidden: true }, 5000)[0]), /in the background/)
  assert.equal(heartbeat({ ...alive, bye: true, log }, 9000).length, 1, 'and is remembered')
  assert.ok(heartbeat({ ...alive, log: Array(20).fill(log[0]) }, 9000).length <= 6)
})
test('the browser is not credited with a figure it does not give', () => {
  assert.match(ownFigure({}), /nothing/)
  assert.match(ownFigure({ memory: { usedJSHeapSize: 104857600 } }), /^100 MB/)
})
test('buffers are counted as they are filled, refilled and deleted', () => {
  const G = { createBuffer: () => ({}), deleteBuffer() {}, bindBuffer() {}, bufferData() {}, createTexture: () => ({}), deleteTexture() {}, createVertexArray: () => ({}), deleteVertexArray() {} }
  const live = meter(G)
  const [a, b] = [G.createBuffer(), G.createBuffer()]
  G.bindBuffer(1, a)
  G.bufferData(1, new Float32Array(4))
  assert.equal(live.sum, 16)
  G.bindBuffer(1, b)
  G.bufferData(1, 100)
  assert.equal(live.sum, 116)
  G.bufferData(1, 40)
  assert.equal(live.sum, 56, 'filled again: the new size counts, not both')
  G.deleteBuffer(b)
  G.deleteBuffer(b)
  G.deleteBuffer(null)
  assert.deepEqual([live.sum, live.most, live.bytes.size], [16, 116, 1])
  const t = G.createTexture()
  G.createTexture()
  G.deleteTexture(t)
  G.deleteVertexArray(G.createVertexArray())
  assert.deepEqual([live.textures.size, live.arrays.size], [1, 0])
})

test('the report says when each part was done, what was sent, and whether it was a first visit', () => {
  const marks = [['scripts and city numbers', 1900], ['ready', 6000]], file = (startTime, transferSize) => ({ startTime, transferSize })
  const gaps = [[500, 30], [5900, 850], [8100, 120], [14000, 60]]
  const cold = report({ marks, gaps, begun: 8000, seen: 8120, city: 1200, sound: 310, files: [file(100, 1048576), file(200, 1048576), file(7000, 2097152)] })
  assert.match(cold, /1\.9 s  scripts and city numbers\n6\.0 s  ready/)
  assert.match(cold, /city numbers alone: 1\.2 s/)
  assert.match(cold, /until ready: 2, sent 2\.0 MB; in all 3, sent 4\.0 MB/)
  assert.match(cold, /while loading: longest 850 ms, 1 over 50/)
  assert.match(cold, /first 5 s after the tap: longest 120 ms/)
  assert.match(cold, /5 to 20 s after the tap: longest 60 ms/)
  assert.match(cold, /tap on Begin at 8\.0 s, the city drawn 120 ms later/)
  assert.match(cold, /\nfirst visit/)
  assert.match(cold, /the longest after the tap: 120 ms at 0\.1 s, 60 ms at 6\.0 s\nopening the sound: 310 ms/)
  assert.match(report({ marks, gaps, files: [file(100, 0), file(200, 0), file(300, 900)] }), /NOT a first visit[^]*not begun yet/)
})
test('the device: what an iPhone tells, and that it does not name its connection', () => {
  const G = { rome: { build: 'abc' }, screen: { width: 393, height: 852 }, innerWidth: 393, innerHeight: 659, devicePixelRatio: 3, navigator: { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.2 Mobile/15E148 Safari/604.1' } }
  assert.equal(device(G), 'build abc\niPhone, says iOS 18.7, Safari 26.2\nscreen 393 x 852 at 3, window 393 x 659\nconnection: this browser does not say')
  assert.match(device({ ...G, navigator: { userAgent: 'Android', connection: { effectiveType: '4g', downlink: 9 } } }), /Android\n[^]*connection: 4g, 9 Mbit/)
})
test('without the link there is no panel, and nothing is asked of it', () => {
  // `stats` is false then, not missing: false?.mark() stops the whole start.
  const main = readFileSync(new URL('../main.js', import.meta.url), 'utf8')
  for (const l of main.split('\n').filter((l) => /\bstats\??\./.test(l))) assert.match(l, /^\s*if \(stats\) /, l)
})
