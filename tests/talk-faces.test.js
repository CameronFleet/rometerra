// Whose face is hidden in a story's talk: heads as big as they are drawn (boom.js, view.js faceSeen).
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { HEAD, TALK, hides, solids, twoShot } from '../src/graphics/boom.js'

const face = (x, z, size = 1) => ({ x, y: HEAD.face * size, z })
// The old rule: another head within 0.42 m of the line, all of them 1.85 m up.
const old = (eye, q, o) => {
  const d = { x: q.x - eye.x, y: 1.85 - eye.y, z: q.z - eye.z }, l = Math.hypot(d.x, d.y, d.z), t = ((o.x - eye.x) * d.x + (1.85 - eye.y) * d.y + (o.z - eye.z) * d.z) / l / l
  return Math.hypot(eye.x + d.x * t - o.x, eye.y + d.y * t - 1.85, eye.z + d.z * t - o.z) < 0.42
}

test('Corax behind Lucius on the watch at Saturn: the line passes 0.6 m over the middle of his head, and he is hidden all the same', () => {
  const eye = { x: -38.16, y: 4.49, z: -0.69 }, corax = { x: -41.5, z: -9 }
  for (const [x, z] of [[-40.6, -6.9], [-40.9, -7], [-41, -7]]) {
    assert.equal(old(eye, corax, { x, z }), false)
    assert.equal(hides(eye, face(corax.x, corax.z), { x, y: 0, z, hero: true }), true)
  }
  // Seen in the browser at the back of him too: 12 m off, over Lucius on the west side of Corax.
  assert.equal(hides({ x: -55.21, y: 6.08, z: -9.08 }, face(corax.x, corax.z), { x: -44, y: 0, z: -9, hero: true }), true)
  assert.equal(hides(eye, face(corax.x, corax.z), { x: -39.4, y: 0, z: -7.4, hero: true }), false, 'a step to the side he is seen')
})
test('a child hides less than a man, and is hidden sooner', () => {
  const eye = { x: 0, y: 3, z: 6 }, man = face(0, 0), before = (size) => ({ x: 0, y: 0, z: 2, size })
  assert.equal(hides(eye, man, before(1)), true)
  assert.equal(hides(eye, man, before(0.64)), false, 'the lens looks over a boy')
  assert.equal(hides(eye, man, before(1.4)), true)
  const high = { x: 0, y: 5, z: 6 }
  assert.equal(hides(high, man, { x: 0, y: 0, z: 2, hero: true }), false)
  assert.equal(hides(high, face(0, 0, 0.64), { x: 0, y: 0, z: 2, hero: true }), true, 'a boy behind Lucius')
  assert.equal(hides(eye, man, { x: 0, y: -1.5, z: 2 }), false, 'somebody further down the steps')
})
test('neither himself nor anybody behind him or behind the lens is in the way', () => {
  const eye = { x: 0, y: 1.8, z: 6 }
  for (const z of [0, -2, 6, 8]) assert.equal(hides(eye, face(0, 0), { x: 0, y: 0, z }), false, 'z ' + z)
})
test('where everybody stands in the way there is still a picture', () => {
  const frame = (eye) => Object.assign((q) => {
    // (a plain lens: 42 degrees, straight at the pair)
    const way = { x: -eye.x, y: 1.7 - eye.y, z: 1 - eye.z }, l = Math.hypot(way.x, way.y, way.z), flat = Math.hypot(way.x, way.z)
    const d = { x: q.x - eye.x, y: q.y - eye.y, z: q.z - eye.z }, far = (d.x * way.x + d.y * way.y + d.z * way.z) / l, k = Math.tan(0.3665)
    const across = (-d.x * way.z + d.z * way.x) / flat, up = d.y * (flat / l) - ((d.x * way.x + d.z * way.z) / flat) * (way.y / l)
    return far <= 0 ? { x: -9, y: -9 } : { x: 0.5 + across / far / k / 2, y: 0.5 - up / far / k / 2 }
  }, { ratio: 1 })
  const ring = Array.from({ length: 24 }, (_, i) => ({ x: Math.sin(i * 0.262) * 2.6, z: 1 + Math.cos(i * 0.262) * 2.6 }))
  assert.ok(twoShot(solids([]), { x: 0, y: 1.85, z: 2 }, { x: 0, y: 1.85, z: 0 }, { frame, others: ring }))
})
test('the lens turns once at most for each speaker, and has somewhere to go where no angle is found', () => {
  const view = readFileSync(new URL('../view.js', import.meta.url), 'utf8'), street = readFileSync(new URL('../stories/street.js', import.meta.url), 'utf8')
  assert.equal(view.match(/lookRound\(/g).length, 2, 'asked only when somebody else begins to speak')
  assert.match(view, /if \(same && at === 'story'\) return key && lookRound\(key, p\), true/)
  assert.match(view, /if \(!solved\) stepNearer\(p\)/)
  assert.equal(view.match(/faceSeen\(/g).length, 3, 'only a story’s talks ask, out of doors and under a roof')
  assert.match(street, /size: spec\(k\)\.size \?\? 1/)
  assert.match(street, /size: spec\(a\.key\)\.size \?\? 1, shown/)
})
test('a giant in his helmet: he hides as much as he is drawn, and is asked for his own size', () => {
  const eye = { x: 0, y: 5, z: 6 }, giant = { x: 0.65, y: 0, z: 2, size: 1.4 }
  assert.equal(hides(eye, face(0, 0), giant), false)
  assert.equal(hides(eye, face(0, 0), { ...giant, head: [3.5, 0.7] }), true)
  assert.equal(hides(eye, face(0, 0), { ...giant, x: 0.75, head: [3.5, 0.7] }), false)
  const lens = (tight) => () => (q) => (q.x > tight ? { x: 1.2, y: 0.5 } : { x: 0.2 + q.z * 0.3, y: 0.5 })
  const a = { x: 0, y: 1.85, z: 2 }, b = { x: 0, y: 2.5, z: 0 }
  assert.ok(twoShot(solids([]), a, b, { frame: lens(0.1) }))
  assert.equal(twoShot(solids([]), a, { ...b, side: 0.7 }, { frame: lens(0.1) }), null, 'his shoulder pieces and helmet inside the picture as well')
  const wall = readFileSync(new URL('../stories/wall/street.js', import.meta.url), 'utf8')
  assert.equal(wall.match(/head: \[3\.5, \.7\]/g).length, 2)
})

test('room for the shoulders: the same picture from a little further back, never another one', () => {
  // (a phone held upright: the free part above the panel)
  const frame = (eye) => Object.assign((q) => {
    const way = { x: -eye.x, y: 1.65 - eye.y, z: -eye.z }, l = Math.hypot(way.x, way.y, way.z), flat = Math.hypot(way.x, way.z)
    const d = { x: q.x - eye.x, y: q.y - eye.y, z: q.z - eye.z }, far = (d.x * way.x + d.y * way.y + d.z * way.z) / l
    const across = (-d.x * way.z + d.z * way.x) / flat, up = d.y * (flat / l) - ((d.x * way.x + d.z * way.z) / flat) * (way.y / l)
    return far <= 0 ? { x: -9, y: -9 } : { x: 0.5 + across / far / 0.355, y: 0.5 - up / far / 0.339 }
  }, { ratio: 373 / 390 })
  const was = TALK.side
  let back = 0
  try {
    for (let i = 0; i < 60; i++) {
      const w = i * 0.7, r = 1 + (i % 6) * 0.5, a = { x: Math.sin(w) * r, y: 1.85, z: Math.cos(w) * r }, b = { x: -a.x, y: 1.85, z: -a.z }
      const others = Array.from({ length: i % 5 }, (_, k) => ({ x: Math.sin(i * 2.3 + k * 1.9) * 3.2, z: Math.cos(i * 2.3 + k * 1.9) * 3.2 }))
      TALK.side = 0
      const old = twoShot(solids([]), a, b, { frame, others, yaw: 0.14 })
      TALK.side = was
      const now = twoShot(solids([]), a, b, { frame, others, yaw: 0.14 })
      if (!old) { assert.equal(now, null); continue }
      assert.deepEqual([now.off, now.tilt], [old.off, old.tilt], 'from the same side')
      assert.ok(now.length >= old.length && now.length <= old.length * TALK.back.at(-1) + 1e-9 && now.before <= old.before, i + ': ' + old.length + ' to ' + now.length)
      if (now.length > old.length) back++, assert.ok(now.length <= TALK.far)
    }
  } finally { TALK.side = was }
  assert.ok(back > 5, 'and it does step back: ' + back)
})
