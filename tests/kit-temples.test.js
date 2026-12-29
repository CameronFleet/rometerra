// The kit of the temples (kit-temples.js): all 28 stand, each looks different from the next, whoever is sent to one comes to stand
// before it, and nobody is left on closed ground.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : /create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k in t ? t[k] : () => {}), set: (t, k, v) => ((t[k] = v), true) })
globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {}, width: 1, height: 1 }), body: { classList: { contains: () => false } }, fonts: { load: async () => {}, add() {} } }
const T = await import('three')
const { walkable, seal, nearest, route } = await import('../src/city/world.js')
const before = new Map(), key = (x, z) => x + ',' + z
for (let x = -700; x <= 900; x++) for (let z = -800; z <= 1300; z++) if (walkable(x, z)) before.set(key(x, z), 1)
const { city } = await import('../art.js')
const { TEMPLES, LARGE, OPEN, partsOf } = await import('../src/buildings/kit-temples.js')
const { plan } = await import('../models/kit-temples-far.js')
const { shrines } = await import('../src/landmarks/monuments.js')
const { things } = await import('../src/city/marks.js')
const scene = new T.Scene(), out = city(scene)
seal()
const small = Object.keys(TEMPLES), large = Object.keys(LARGE), at = (id) => { const m = shrines.find((m) => m.id === id); return things.get(id) ?? m }

test('28 temples, each once, each can be tapped and can fade; nothing of the old drawing is left', () => {
  assert.equal(small.length + large.length, 28)
  for (const id of [...small, ...large]) {
    const taps = out.picks.filter((m) => m.name === id)
    assert.equal(taps.length, 1, id)
    assert.ok(taps[0].userData.kit, id)
    if (id in TEMPLES) assert.equal(taps[0].userData.mark?.id, id)
    assert.ok(!out.cut.some((o) => o.k === id), id)
  }
})
test('every piece exists, and no two of the small ones are alike', () => {
  const sum = (parts, v) => parts.reduce((a, p) => (assert.ok(plan[p.k], p.k), a + plan[p.k][v][1] / 3), 0), seen = new Set()
  for (const id of small) {
    const [form, columns, sign, , colours, more] = TEMPLES[id], look = [form, sign, colours.join(), JSON.stringify(more)].join('|')
    assert.ok(!seen.has(look), id); seen.add(look)
    assert.ok(sum(partsOf(id), 'near') <= 4000, `${id} near ${sum(partsOf(id), 'near')}`)
    assert.ok(sum(partsOf(id), 'mid') <= 1100, `${id} mid ${sum(partsOf(id), 'mid')}`)
    assert.ok(sum(partsOf(id), 'far') <= 290, `${id} far ${sum(partsOf(id), 'far')}`)
  }
  for (const id of large) assert.ok(sum(LARGE[id].parts, 'near') <= 9000, id)
})
test('whoever is sent to a small temple comes to stand before it, by the streets', () => {
  for (const id of small) {
    const m = shrines.find((m) => m.id === id), dest = { ...m, type: 'mark' }, end = nearest(dest.arrive || dest), way = route(nearest({ x: 135, z: -80 }), dest)
    assert.ok(way.length, id + ': no way there')
    const last = way.at(-1), p = at(id)
    assert.ok(Math.hypot(last.x - end.x, last.z - end.z) < 1.5, id)
    if (!OPEN.has(id)) assert.ok(last.z - p.z >= 3 && Math.abs(last.x - p.x) < 3, `${id}: he stops at ${last.x - p.x}, ${last.z - p.z}`)
  }
})
test('a save on ground that is closed now comes out close by, on ground that leads to the streets', () => {
  let shut = 0
  for (const id of small) {
    const p = at(id)
    for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) {
      const x = Math.round(p.x) + i, z = Math.round(p.z) + j
      if (!before.has(key(x, z)) || walkable(x, z)) continue
      shut++
      assert.ok(!OPEN.has(id), id + ' was to stay open')
      const q = nearest({ x, z })
      assert.ok(Math.hypot(q.x - x, q.z - z) <= 6, `${id}: ${x},${z} comes out at ${q.x},${q.z}`)
      if ((i + j) % 4 === 0) assert.ok(route(q, { type: 'mark', x: 135, z: -80 }).length, `${id}: no way out from ${q.x},${q.z}`)
    }
  }
  assert.ok(shut > 200, String(shut))
})
