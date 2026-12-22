// The bigger map's ground and paving, square by square: what each costs, and how much is held round every place he can
// stand (at the loading distance, and at most: everything not yet let go). ROME_MAP=2 node tests/stream/laid.js
globalThis.location = { hostname: '127.0.0.1', search: '?map=2' }
const any = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 1 : any), apply: () => any, set: () => true })
globalThis.document = { createElement: () => ({ getContext: () => any, width: 1, height: 1 }) }
const T = await import('three'), land = await import('../../landscape.js'); land.relief()
const { city } = await import('../../art.js'), { paving, frontsOf } = await import('../../paving.js'), { homes } = await import('../../houses.js'), { walkable } = await import('../../world.js'), { drain } = await import('../../laying.js')
const scene = new T.Scene(); city(scene)
const road = paving(scene, { fronts: frontsOf(homes) }), q = (l, p) => [...l].sort((a, b) => a - b)[Math.min(l.length - 1, Math.floor(l.length * p))]
for (const [name, l, options] of [['ground', land.groundLaying, [[460, 750], [420, 500], [330, 400]]], ['paving', road.laying, [[420, 700], [420, 500], [330, 400]]]]) {
  let ms = [], total = 0, big = 0
  for (const s of l.squares) { const t = performance.now(), r = drain(l.make(s.key)); ms.push(performance.now() - t); s.mb = r.meshes.reduce((n, m) => n + Object.values(m.geometry.attributes).reduce((a, k) => a + (k.data || k).array.byteLength, 0) + (m.geometry.index?.array.byteLength || 0), 0) / 1048576; total += s.mb; big = Math.max(big, s.mb); l.drop(s.key) }
  console.log(name, l.squares.length, 'squares', total.toFixed(1), 'MB, biggest', big.toFixed(2), 'MB, ms median', q(ms, 0.5).toFixed(1), 'most', q(ms, 1).toFixed(0))
  for (const [near, gone] of options) {
    const a = [], b = []
    for (let x = -1700; x < 1700; x += 30) for (let z = -1400; z < 1300; z += 30) { if (!walkable(x, z)) continue; let n = 0, m = 0; for (const s of l.squares) { const d = l.away(s, { x, z }); if (d < near) n += s.mb; if (d < gone) m += s.mb } a.push(n); b.push(m) }
    console.log(`  load ${near} drop ${gone}: held median ${q(a, 0.5).toFixed(1)} most ${q(a, 1).toFixed(1)} MB; with what he left behind, at most ${q(b, 1).toFixed(1)} MB`)
  }
}
process.exit(0)
