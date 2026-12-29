// Stalls, statues, street fountains, shrines and workplaces (kit-street.js): each stands where the old one stood, once; what one could
// tap can still be tapped; no old drawing is left beside it; the stalls are all different and their keepers call what they sell.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : /create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : t[k] ?? (() => {})), set: (t, k, v) => ((t[k] = v), true) })
globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {}, width: 1, height: 1 }), body: { classList: { contains: () => false } }, fonts: { load: async () => {}, add() {} } }
const T = await import('three'), { city } = await import('../art.js'), { objects, sites, zones, walkable } = await import('../src/city/world.js'), { shrines } = await import('../src/landmarks/monuments.js'), { things } = await import('../src/city/marks.js'), { shrines: compita } = await import('../src/city/compita.js')
const { great } = await import('../src/landmarks/great.js')
const K = await import('../src/buildings/kit-street.js'), { plan } = await import('../models/kit-street-far.js'), { ROOM } = await import('../src/buildings/town-mesh.js').then((m) => ({ ROOM: m.room }))
const scene = new T.Scene(), out = city(scene), kits = out.cut.terraces.filter((o) => o.kit)
const at = (x, z, r = 0.6) => kits.filter((o) => Math.hypot(o.x - x, o.z - z) < r)
const KINDS = ['stall', 'argent', 'crates', 'pot', 'standard', 'water', 'sacra', 'island', 'loom', 'still', 'clay', 'fish', 'kiln', 'oven', 'forge', 'board', 'ash']
test('each of the city’s small things is drawn by the kit, once, and nothing old is left there', () => {
  let n = 0
  for (const o of objects) if (KINDS.includes(o.kind) && !o.landmark) {
    n++
    assert.equal(at(o.x, o.z, 0.1).filter((q) => q.k === o.kind).length, 1, `${o.kind} ${o.x}, ${o.z}`)
    if (sites[o.kind]) assert.equal(out.picks.filter((m) => m.name === o.kind).length, 1, o.kind + ' can be tapped')
  }
  assert.ok(n > 35, n)
  for (const k of [...KINDS, 'compitum', 'sign']) assert.ok(!out.cut.some((o) => o.k === k), k + ': an old one is still there')
  for (const q of compita) assert.equal(at(q.x, q.z, 0.1).length, 1, q.id)
  assert.equal(kits.filter((o) => o.k === 'zone').length, zones.filter((q) => !q.street).length)
})
test('every numbered place has its statue, fountain, shrine or stone, and a tap on it means that place', () => {
  const mine = shrines.filter((m) => things.get(m.id) || K.takes(m)).filter((m) => out.picks.some((p) => p.name === m.id && p.userData.kit?.parts[0].k.startsWith('street-')))
  assert.ok(mine.length >= 41, mine.length)
  for (const m of mine) assert.equal(out.picks.find((p) => p.name === m.id).userData.mark, m, m.name)
  assert.deepEqual(out.cut.filter((o) => /^mark/.test(o.k) && !great[o.k]).map((o) => o.k + ' ' + shrines.find((m) => m.id === o.k)?.name), [])
})
test('no two stalls are alike, and each keeper stands behind his own board', () => {
  const stalls = objects.filter((o) => o.kind === 'stall'), kinds = stalls.map((o) => K.stallAt(o.x, o.z))
  assert.equal(new Set(kinds).size, stalls.length)
  for (const [i, o] of stalls.entries()) assert.ok(Math.hypot(kinds[i][0] - o.x, kinds[i][1] - o.z) < 1, `${o.x}, ${o.z}`)
  for (const o of stalls) assert.ok(!walkable(Math.round(o.x), Math.round(o.z + K.KEEPER[1])))
  assert.equal(new Set(K.STALLS.map((q) => q[3])).size, K.STALLS.length)
})
test('a piece near by has at most 4,300 triangles, 1,400 in the middle, 380 far off', () => {
  for (const [id, m] of Object.entries(plan)) for (const [v, most] of [['near', 4300], ['mid', 1400], ['far', 380]]) assert.ok(m[v][1] / 3 <= most, `${id} ${v} ${m[v][1] / 3}`)
})
