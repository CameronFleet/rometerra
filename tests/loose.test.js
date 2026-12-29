import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Loose, SLICE, giveBack, idlePieces } from '../src/graphics/loose.js'
const numbers = (seed) => () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
test('loose triangles come out as they went in, piece after piece, also from pieces used before', () => {
  for (const [seed, uvs, colour] of [[1, true, false], [2, false, true], [3, false, false], [4, true, true]]) {
    const rnd = numbers(seed), list = new Loose(), want = [[], [], []]
    for (let n = 0; n < SLICE * 1.7; n++) {
      const [a, b, c, d] = [0, 1, 2, 3].map(() => [rnd() * 900, rnd(), rnd() * 900]), uv = uvs ? [0, 1, 2, 3].map(() => [rnd(), rnd()]) : null, color = colour ? { r: rnd(), g: rnd(), b: rnd() } : null
      list.quad(a, b, c, d, uv, color)
      want[0].push(...a, ...b, ...c, ...a, ...c, ...d)
      if (uv) want[1].push(...uv[0], ...uv[1], ...uv[2], ...uv[0], ...uv[2], ...uv[3])
      if (color) for (let i = 0; i < 6; i++) want[2].push(color.r, color.g, color.b)
    }
    assert.deepEqual(list.whole(), want.map((q) => Float32Array.from(q)))
    assert.ok(list.pieces.every((p, i) => p.n === SLICE || i === list.pieces.length - 1))
    list.pieces.forEach(giveBack)
  }
})
test('what is kept for the next time has a limit', () => {
  const list = new Loose(), at = [0, 0, 0]
  for (let i = 0; i < (SLICE / 2) * 300; i++) list.quad(at, at, at, at)
  assert.equal(list.length, 300)
  list.pieces.forEach(giveBack)
  assert.equal(idlePieces(), 128)
})
