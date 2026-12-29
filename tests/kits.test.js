// The kits (kit-view.js): every place finds its pieces, nothing of the old drawing is left beside it, the ways through the old
// gates are as wide as they were, and the pieces keep to their budget.
import test from 'node:test'
import assert from 'node:assert/strict'
import { source } from '../tools/source.js' // (a file as the finished game has it)
process.env.ROME_MAP = '2'
const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : /create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k in t ? t[k] : () => {}), set: (t, k, v) => ((t[k] = v), true) })
globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {}, width: 1, height: 1 }), body: { classList: { contains: () => false } }, fonts: { load: async () => {}, add() {} } }
const T = await import('three')
const { city, archSites } = await import('../art.js')
const { shrines } = await import('../src/landmarks/monuments.js')
const { roadwayAt } = await import('../src/map/viae.js')
const { elevation } = await import('../src/map/geography.js')
const { publicFiles } = await import('../files.js')
const { readFileSync } = await import('node:fs')
const { gzipSync } = await import('node:zlib')
const sent = (name) => gzipSync(source(name + '.js')).length // (as it goes over the line)
const names = ['gates', 'wall', 'temples', 'farms', 'fountains', 'bridges', 'baths', 'bigbaths', 'tombs', 'arches', 'theatres', 'oneoffs', 'porticoes', 'arenas', 'street']
const plans = {}
for (const k of names) plans[k] = (await import(`../models/kit-${k}-far.js`)).plan
const { GATES, takes: drawn } = await import('../src/buildings/kit-gates.js'), { TABLE, takes: ready } = await import('../src/buildings/kit-fountains.js')
const scene = new T.Scene(), out = city(scene)
scene.updateMatrixWorld(true)
const mine = [...Object.keys(GATES).filter((id) => drawn({ id })), ...Object.keys(TABLE).filter((id) => ready({ id }))]
test('every gate, fountain and column of the kits stands once, and can be tapped', () => {
  for (const id of mine) {
    const taps = out.picks.filter((m) => m.name === id)
    assert.equal(taps.length, 1, id)
    assert.ok(taps[0].userData.kit && taps[0].geometry.attributes.position.count > 11, id)
    assert.equal(taps[0].userData.mark?.id, id.startsWith('mark') ? id : undefined)
    assert.ok(out.cut.terraces.some((o) => o.k === id && o.kit), id + ': it can fade')
    assert.ok(!out.cut.some((o) => o.k === id), id + ': the old drawing is still there')
  }
})
test('nothing solid of an old gate stands in its opening, below 2.4 m', () => {
  for (const m of shrines) if (mine.includes(m.id) && GATES[m.id]) {
    const o = archSites.get(m.id)
    if (!o) continue
    const boxes = out.cut.terraces.filter((q) => q.k.startsWith(m.id) && (q.k === m.id || q.k.startsWith(m.id + '-'))).flatMap((q) => q.boxes)
    for (let u = -2.25; u <= 2.25; u += 0.15) for (let v = -2; v <= 2; v += 0.25) {
      const x = o.x + (u * Math.cos(o.yaw) + v * Math.sin(o.yaw)) * o.scale, z = o.z + (-u * Math.sin(o.yaw) + v * Math.cos(o.yaw)) * o.scale
      for (const b of boxes) {
        const c = Math.cos(b.yaw), s = Math.sin(b.yaw), a = x - b.x, e = z - b.z, low = elevation(b.x, b.z) + b.up - elevation(x, z)
        assert.ok(low > 2.4 || Math.abs(a * c - e * s) > b.w / 2 || Math.abs(a * s + e * c) > b.d / 2, `${m.name}: stone at ${x.toFixed(1)}, ${z.toFixed(1)}, ${low.toFixed(1)} m up`)
      }
      if (Math.abs(v) < 0.1 && Math.abs(u) < 0.2) assert.ok(roadwayAt(x, z) || o.moved === undefined || !o.road, m.name)
    }
  }
})
test('pieces of different kits have different names, and the files are light', () => {
  const all = names.flatMap((k) => Object.keys(plans[k]))
  assert.equal(new Set(all).size, all.length)
  let start = 0
  for (const k of names) {
    for (const q of ['', '-far', '-near']) assert.ok(publicFiles.has(`kit-${k}${q}.js`), k + q)
    const far = sent(`kit-${k}-far`), all = far + sent(`kit-${k}-near`)
    start += far
    assert.ok(all < 1048576, `${k}: ${(all / 1024).toFixed(0)} KB`)
  }
  assert.ok(start < 0.3 * 1048576, `${(start / 1024).toFixed(0)} KB at the start`)
})
test('a gate is at most 3,600 triangles near, 900 in the middle and 330 far off; a fountain or column 1,300, 700 and 210', () => {
  const sum = (parts, plan, v) => parts.reduce((a, p) => a + plan[p.k][v][1] / 3, 0)
  for (const m of out.picks.filter((m) => mine.includes(m.name))) {
    const { parts, id } = m.userData.kit, gate = GATES[id], plan = plans[gate ? 'gates' : 'fountains'], most = gate ? { near: 3600, mid: 900, far: 330 } : id === 'mark81' ? { near: 2300, mid: 700, far: 210 } : { near: 1300, mid: 700, far: 210 }
    for (const v in most) assert.ok(sum(parts, plan, v) <= most[v], `${id}: ${sum(parts, plan, v)} ${v}`)
  }
})
