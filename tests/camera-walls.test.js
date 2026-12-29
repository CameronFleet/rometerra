// The city's walls written down as numbers (boom.js wallSteps) stop the lens and fade just as the boxes of solidSteps do.
import test from 'node:test'
import assert from 'node:assert/strict'
import { atOnce } from '../src/streaming/turns.js'
import { solids, wallSteps, solidAt, holders, reach, firstWall, settle, sightBlockers, crosses, raiseBoom, occluders } from '../src/graphics/boom.js'
import { homes } from '../src/buildings/houses.js'
import { elevation } from '../src/map/geography.js'
import { great } from '../src/landmarks/great.js'
import { cameraBoxes } from '../src/landmarks/landmark-view.js'
const all = [...homes.map((h, i) => ({ x: h.x, z: h.z, w: h.w, d: h.d, h: h.h ?? 7, yaw: h.yaw || 0, thin: i % 11 === 0, wide: i % 97 === 0, post: i % 13 === 0 })), ...Object.values(great).filter((o) => o.boxes && o.w).flatMap((o) => cameraBoxes(o, o))]
const old = solids(all, elevation), now = atOnce(wallSteps(all, elevation))
const plain = (v) => JSON.stringify(v, (k, q) => (k === 'ref' ? all.indexOf(q) : k === 'stamp' ? 0 : q))
test('every box is the same, in the same squares and the same order', () => {
  assert.ok(old.boxes.length > 5000)
  assert.deepEqual([...now.grid.keys()], [...old.grid.keys()])
  const same = (a, b) => { assert.equal(a.ref, b.ref); for (const k in b) if (k !== 'ref' && k !== 'stamp' && !Object.is(a[k], b[k])) assert.fail(k + ' ' + a[k] + ' ' + b[k]); assert.deepEqual(Object.keys(a), Object.keys(b)) }
  for (const [k, list] of old.grid) { const q = now.grid.get(k); assert.equal(q.length, list.length); list.forEach((b, i) => same(q[i], b)) }
  assert.equal(now.grid.get(-1e9), undefined)
  now.boxes().forEach((b, i) => same(b, old.boxes[i]))
  assert.deepEqual([...now.refs], [...new Set(old.boxes.map((b) => b.ref))])
  now.wide.forEach((b, i) => same(b, old.boxes.filter((o) => o.wide)[i]))
})
test('two thousand places of the lens, all over the city: what it asks is answered alike', () => {
  let seed = 7, hits = 0
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < 2000; i++) {
    const h = homes[Math.floor(r() * homes.length)], x = h.x + (r() - 0.5) * 30, z = h.z + (r() - 0.5) * 30, y = elevation(x, z) + 1.5, a = r() * 7, l = 5 + r() * 25, tilt = 0.1 + r()
    const from = { x, y, z }, eye = { x: x + Math.cos(a) * Math.cos(tilt) * l, y: y + Math.sin(tilt) * l, z: z + Math.sin(a) * Math.cos(tilt) * l }, t = r()
    const ask = (q) => [solidAt(q, eye.x, eye.y, eye.z), holders(q, x, y, z), reach(q, from, eye), firstWall(q, from, eye), settle(q, from, eye, t * reach(q, from, eye), 1), [...sightBlockers(q, eye, [from, { x, y: y + 0.5, z }])], [...occluders(q, eye, [from])], crosses(q, from, eye), raiseBoom(q, from, from, Math.cos(a), Math.sin(a), tilt, l)]
    const [p, q] = [ask(now), ask(old)]
    assert.ok(p[0]?.ref === q[0]?.ref && p[5].every((o, k) => o === q[5][k]) && p[6].every((o, k) => o === q[6][k]))
    if (q[5].length) hits++
    assert.equal(plain(p), plain(q), 'place ' + i)
  }
  assert.ok(hits > 300, hits + ' with something in the way')
})
