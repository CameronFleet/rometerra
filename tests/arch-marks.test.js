// Every arch and old gate of the bigger map: its name on the map and its marker are at the arch that is really drawn, and the
// way there ends on open ground before it, not under a pier (monuments.js BESIDE is the one source of where the moved ones stand).
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : /create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k in t ? t[k] : () => {}), set: (t, k, v) => ((t[k] = v), true) })
globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {}, width: 1, height: 1 }), body: { classList: { contains: () => false } }, fonts: { load: async () => {}, add() {} } }
const T = await import('three')
const { city, archSites, inPier } = await import('../art.js')
const { shrines, BESIDE } = await import('../src/landmarks/monuments.js')
const { nearest, route, seal, walkable } = await import('../src/city/world.js')
const { catalogue, directory } = await import('../src/map/map.js')
const { rest, small } = await import('../src/map/atlas-names.js')
const { fresh } = await import('../src/game/game.js')
const scene = new T.Scene(), drawn = new Map(), standing = new Map()
city(scene)
seal()
scene.updateMatrixWorld(true)
scene.traverse((o) => { const m = o.isMesh && o.userData.mark; if (m && !m.landmark) standing.set(m.id, { x: o.matrixWorld.elements[12], z: o.matrixWorld.elements[14] }); if (m && /Arcus|Porta |Septizodium/.test(m.name)) drawn.set(m.id, { m, x: o.matrixWorld.elements[12], z: o.matrixWorld.elements[14] }) })
const off = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
test('names and markers are at the arches', () => {
  assert.ok(drawn.size > 20 && Object.keys(BESIDE).every((id) => drawn.has(id)))
  const list = catalogue({ state: fresh(), goal: 'flavia' }), names = rest(list)
  for (const { m, ...at } of drawn.values()) {
    assert.ok(off(m, at) < 3, `${m.name}: its mark is ${off(m, at).toFixed(1)} m from the arch`)
    const i = directory.findIndex((q) => q.name === m.name), e = list.find((q) => q.key === 'locate:' + i)
    assert.ok(e && off(e, at) < 3, m.name + ': its marker on the map')
    const n = /^Porta /.test(m.name) ? names.find((q) => q.id === e.key) : small.find((q) => q.mark === m)
    assert.ok(n && off(n, at) < 3, m.name + ': its name on the painted map')
    assert.deepEqual(directory[i].arrive, m.arrive, m.name)
  }
})
test('no symbol on the painted map for an arch or temple that is not there', () => {
  assert.deepEqual(small.filter((q) => q.mark.gone).map((q) => q.name), [])
  for (const q of small) if (drawn.has(q.mark.id)) assert.equal(q.kind, 'arch', q.name)
})
test('every small thing with a symbol and a name on the painted map really stands there, and the card leads to it', () => {
  const names = rest(catalogue({ state: fresh(), goal: 'flavia' }))
  for (const q of small) {
    const at = standing.get(q.mark.id), n = names.find((e) => e.id === 'shrine:' + q.mark.id)
    assert.ok(at && off(q, at) < 2, q.name + ': nothing stands there')
    if (n) assert.ok(off(n, at) < 2 && off(n.e.n, at) < 2, q.name + ': its name and its card')
  }
})
test('one is sent to open ground before the arch, and gets there', () => {
  for (const { m, ...at } of drawn.values()) {
    const o = archSites.get(m.id), to = nearest(m.arrive || m), start = nearest({ x: 0, z: 12 })
    assert.ok(walkable(to.x, to.z) && off(to, at) < (o ? 12 : 15), `${m.name}: ${off(to, at).toFixed(1)} m off`)
    if (o) {
      assert.ok(m.arrive && off(to, m.arrive) < 1.5, m.name + ': the spot itself is open')
      for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) assert.ok(!inPier(m, o, to.x + a, to.z + b), m.name + ': under a pier')
      assert.ok(Math.abs((to.x - o.x) * Math.sin(o.yaw) + (to.z - o.z) * Math.cos(o.yaw)) > 1.65 * o.scale + 1, m.name + ': before it, not in it')
    }
    assert.ok(route(start, { ...m, type: 'mark' })?.length > 1, m.name + ': a way there')
  }
})
