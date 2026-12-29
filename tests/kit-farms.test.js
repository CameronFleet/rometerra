// The working places, the Emporium and the camp (kit-farms.js): all stand, once, on their own lots; the ways through stay
// open; what is drawn agrees with the solid ground; and the kit keeps to its budget.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : /create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k in t ? t[k] : () => {}), set: (t, k, v) => ((t[k] = v), true) })
globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {}, width: 1, height: 1 }), body: { classList: { contains: () => false } }, fonts: { load: async () => {}, add() {} } }
const T = await import('three')
const { city } = await import('../art.js')
const { objects, walkable, nearest } = await import('../src/city/world.js')
const { plan } = await import('../models/kit-farms-far.js')
const { takes, OFF } = await import('../src/buildings/kit-farms.js')
const { gzipSync } = await import('node:zlib')
const { readFileSync } = await import('node:fs')
const IDS = ['fortress', 'emporium', 'northbenches', 'northturn', 'northmuster', 'northtargets', 'northviminal', 'northorchards', 'southwarehouses', 'southappia', 'southfarms', 'westjaniculum', 'westdyers', 'westkiln', 'westferry', 'westplain', 'westolives', 'westgrain', 'eastweavers', 'eastkilns', 'eastlamps', 'eastrelay', 'eastcartwright', 'eastshields', 'eastpress', 'eastgranary'].filter((id) => !OFF.includes(id)) // (switched off: the old drawing)
const LARGE = ['fortress', 'emporium'].filter((id) => !OFF.includes(id))
const scene = new T.Scene(), out = city(scene)
scene.updateMatrixWorld(true)
const of = (id) => out.picks.filter((m) => m.name === id)
test('all stand, can be tapped and can fade, and no old drawing is left', () => {
  for (const id of IDS) {
    assert.ok(takes({ id }), id)
    const taps = of(id)
    assert.ok(LARGE.includes(id) ? taps.length > 8 : taps.length === 1, `${id}: ${taps.length}`)
    assert.ok(taps.every((m) => m.userData.kit), id + ': the old drawing is still there')
    assert.ok(!out.cut.some((o) => o.k === id), id + ': the old drawing still fades')
    assert.ok(out.cut.terraces.some((o) => o.kit && o.k.startsWith(id)), id + ': it cannot fade')
  }
  assert.ok(!takes({ id: 'westvilla' }))
})
test('whoever looks a place up finds its middle', () => {
  for (const id of IDS) {
    const o = objects.find((q) => q.kind === id), m = of(id)[0]
    assert.ok(o, id)
    assert.ok(Math.hypot(m.position.x - o.x, m.position.z - o.z) < 0.6, id)
  }
})
test('a small place stays on its lot', () => {
  for (const id of IDS) if (!LARGE.includes(id)) {
    const o = objects.find((q) => q.kind === id), { parts } = of(id)[0].userData.kit
    for (const p of parts) {
      const [x0, , z0, x1, , z1] = plan[p.k].box
      assert.ok(Math.max(-x0, x1) <= o.width / 2 + 0.6 && Math.max(-z0, z1) <= o.depth / 2 + 0.6, `${id}: ${plan[p.k].box}`)
    }
  }
})
test('one can walk through the camp from gate to gate, and down the Emporium', () => {
  for (const [id, end, half] of [['fortress', 111, 5], ['emporium', 142, 4]]) {
    const o = objects.find((q) => q.kind === id), c = Math.cos(o.yaw), n = Math.sin(o.yaw)
    for (let v = -end; v <= end; v += 1) {
      let free = 0
      for (let u = -half; u <= half; u += 1) if (walkable(Math.round(o.x + u * c + v * n), Math.round(o.z - u * n + v * c))) free++
      if (id === 'emporium' && v < -end + 2) continue
      if (id === 'fortress' && v > -93 && v < -81) continue // the back wall of the shrine: one walks round it (next test)
      assert.ok(free >= half, `${id}: ${free} m wide at ${v}`)
    }
  }
})
test('the camp has a way round the shrine, from the front gate to the back gate', () => {
  const o = objects.find((q) => q.kind === 'fortress'), c = Math.cos(o.yaw), n = Math.sin(o.yaw)
  const open = (u, v) => walkable(Math.round(o.x + u * c + v * n), Math.round(o.z - u * n + v * c))
  const seen = new Set(['0,111']), next = [[0, 111]]
  while (next.length) {
    const [u, v] = next.pop()
    for (const [a, b] of [[u + 1, v], [u - 1, v], [u, v + 1], [u, v - 1]])
      if (Math.abs(a) < 60 && Math.abs(b) <= 111 && !seen.has(a + ',' + b) && open(a, b)) seen.add(a + ',' + b), next.push([a, b])
  }
  assert.ok(seen.has('0,-111'))
})
test('nothing low hangs in the ways through the gates', () => {
  for (const id of LARGE) for (const m of of(id)) {
    const k = m.userData.kit
    if (!/gate/.test(k.id)) continue
    for (const [x, , w, , from] of k.boxes) if (Math.abs(x) - w / 2 < 4.5) assert.ok(from >= 5, `${k.id}: ${from} m up`)
  }
})
test('triangles: a small place at most 9,000 near, 1,400 in the middle, 420 far off; a cut of a large one 5,200, 1,450 and 420', () => {
  const sum = (o, v) => o.parts.reduce((a, p) => a + plan[p.k][v][1] / 3, 0)
  for (const id of IDS) for (const m of of(id)) {
    const k = m.userData.kit, [a, b, c] = LARGE.includes(id) ? [5200, 1450, 420] : [9000, 1400, 420]
    assert.ok(sum(k, 'near') <= a && sum(k, 'mid') <= b && sum(k, 'far') <= c, `${k.id}: ${['near', 'mid', 'far'].map((v) => sum(k, v))}`)
  }
})
test('the whole kit is under 1 MB on the way to the phone', () => {
  const size = ['far', 'near'].reduce((a, q) => a + gzipSync(readFileSync(new URL(`../models/kit-farms-${q}.js`, import.meta.url))).length, 0)
  assert.ok(size < 1e6, `${size}`)
})
test('for the camera the camp is open ground, not a hall, and only its two gates keep the lens under their span', async () => {
  const { hallAt } = await import('../view.js'), { roomAt } = await import('../src/graphics/camera.js'), { venues } = await import('../src/city/world.js'), { boxesOf, kitOf } = await import('../src/buildings/kit-view.js')
  assert.equal(roomAt(venues.fortress).kind, 'fortress') // (crowds and names go by this one)
  assert.equal(hallAt(venues.fortress), undefined)
  assert.equal(roomAt(venues.ludus)?.style, 'ludus') // (nor is the gladiators' school with its seats: ludus.js)
  assert.equal(hallAt(venues.ludus), kitOf({ id: 'ludus' }) ? undefined : roomAt(venues.ludus))
  for (const [id, q] of Object.entries(venues)) if (!['fortress', 'ludus'].includes(id)) assert.equal(hallAt(q), roomAt(q), id)
  const wide = out.picks.map((m) => m.userData.kit).filter((k) => k?.wide)
  assert.deepEqual([...new Set(wide.map((k) => k.id))].sort(), ['fortress-gate-1', 'fortress-gate1'])
  for (const k of wide) assert.ok(boxesOf(k).every((b) => b.wide && b.thin && b.up > 5), k.id)
})
