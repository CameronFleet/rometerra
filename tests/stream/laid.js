// The bigger map's ground and paving, square by square: what each costs, and how much is held round every place he can
// stand (at the loading distance, and at most: everything not yet let go). ROME_MAP=2 node tests/stream/laid.js
globalThis.location = { hostname: '127.0.0.1', search: '?map=2' }
const any = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 1 : any), apply: () => any, set: () => true })
globalThis.document = { createElement: () => ({ getContext: () => any, width: 1, height: 1 }) }
const T = await import('three'), land = await import('../../src/terrain/landscape.js'); land.relief()
const { city } = await import('../../art.js'), { paving, frontsOf } = await import('../../src/terrain/paving.js'), { homes } = await import('../../src/buildings/houses.js'), { walkable } = await import('../../src/city/world.js'), { drain } = await import('../../src/city/laying.js')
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
// The loader's own rule (stream.js): past load + 80 it goes only when more than 24 MB is held.
{
  const all = [land.groundLaying, road.laying], n = []
  let over = 0, spots = 0
  for (let x = -1700; x < 1700; x += 30) for (let z = -1400; z < 1300; z += 30) {
    if (!walkable(x, z)) continue
    let near = 0, far = 0
    for (const l of all) for (const s of l.squares) { const d = l.away(s, { x, z }); if (d < l.load + 80) near += s.mb; if (d < l.gone) far += s.mb }
    spots++; if (far > 24) over++
    n.push(Math.max(near, Math.min(far, 24)))
  }
  console.log('both, by the loader\'s rule: held median', q(n, 0.5).toFixed(1), '95th', q(n, 0.95).toFixed(1), 'most', q(n, 1).toFixed(1), 'MB; places where it may lay a square twice', Math.round((100 * over) / spots) + '%')
}
process.exit(0)
