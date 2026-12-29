// A save made by this version, in and after the water and after the games, read by an older one:  node tests/bath-old.js <folder of the older game>
// (or OLD=<folder> node --test tests/bath-old.js)
process.env.ROME_MAP = '2'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
const old = (f) => import(pathToFileURL(resolve((process.env.OLD || process.argv[2]), f)).href)
const [A, M, G, W] = await Promise.all(['../game.js', '../mapsave.js', '../great.js', '../world.js'].map((f) => import(f)))
const [a, w, m] = await Promise.all(['game.js', 'world.js', 'mapsave.js'].map(old))
const { settle } = await import('../src/activities/bath-record.js')
const o = G.great.caracalla, at = W.nearest(G.without(o, 0, -48.6)), s = Object.assign(A.fresh(), { ...at, meal: 6 })
settle(s, 'trigon', { result: 'won', best: 9 })
settle(s, 'wrestle', { result: 'lost' })
const got = a.restore(JSON.stringify(M.saveFile(s)))
assert.ok(got, 'the older game refuses the save')
assert.ok(w.walkable(Math.round(got.x), Math.round(got.z)), 'no ground there in the older game')
assert.equal(got.meal, 6)
assert.equal(got.xp.Athletics, s.xp.Athletics)
assert.deepEqual(got.games?.bath, s.games.bath)
const again = A.restore(JSON.stringify(m.saveFile(got)))
assert.deepEqual(again.games.bath, s.games.bath)
// And from every metre that is open only in this version: the older one puts him on open ground close by.
let far = 0
for (const [x, z] of (await import('./bath-opened.js')).opened) {
  assert.ok(W.walkable(x, z))
  const back = a.restore(JSON.stringify(M.saveFile({ ...s, x, z })))
  assert.ok(back && w.walkable(back.x, back.z), `${x},${z} in the older game`)
  far = Math.max(far, Math.hypot(back.x - x, back.z - z))
}
assert.ok(far < 9, 'moved ' + far)
console.log('from the new ground, moved at most', far.toFixed(1), 'm')
console.log('older game reads it, keeps it, and gives it back whole', JSON.stringify({ x: got.x, z: got.z, meal: got.meal, bath: got.games.bath }))
