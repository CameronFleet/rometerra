// How big should a square be, and how many pages must the pool hold? Every square of today's city made once, and the
// ring counted at every place Lucius can stand (on a 24 m grid inside the walls). node tests/stream/sizes.js 128
const size = process.argv[2] || 128
globalThis.location = { hostname: '127.0.0.1', search: (process.env.ROME_MAP === '2' ? '?map=2&' : '?') + 'stream=1&area=' + size }
const any = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 1 : any), apply: () => any, set: () => true })
globalThis.document = { createElement: () => ({ getContext: () => any, width: 1, height: 1 }) }
const T = await import('three'), { relief } = await import('../../src/terrain/landscape.js')
relief()
const { city } = await import('../../art.js'), { make, CORNERS, ENTRIES } = await import('../../src/streaming/stream-make.js'), { walkable } = await import('../../src/city/world.js'), { regionAt } = await import('../../src/map/geography.js')
const plan = city(new T.Scene()).watch.stream.plan, S = +size
let ms = [], kb = [], farKB = 0, farMs = 0, tris = 0
const planKB = plan.reduce((n, a) => n + a.ops.byteLength + a.yards.byteLength + a.ways.byteLength + a.lots.byteLength + a.trees.byteLength, 0) / 1024
for (let k = 0; k < 2; k++) for (const a of plan) {
  let t = performance.now(); const m = make({ ...a, size: S }); if (!k) { make({ ...a, size: S }, true); continue } // (once to warm up)
  ms.push(performance.now() - t)
  a.pages = m.pages.length; a.kb = m.pages.reduce((n, p) => n + p.buffer.byteLength, 0) / 1024; kb.push(a.kb); tris += m.pages.reduce((n, p) => n + p.entries / 3, 0)
  t = performance.now(); farKB += make({ ...a, size: S }, true).pages.reduce((n, p) => n + p.buffer.byteLength, 0) / 1024; farMs += performance.now() - t
}
const q = (l, p) => [...l].sort((a, b) => a - b)[Math.min(l.length - 1, Math.floor(l.length * p))].toFixed(1)
console.log(`squares of ${S} m: ${plan.length}, detail ${(kb.reduce((a, b) => a + b) / 1024).toFixed(1)} MB (${Math.round(tris / 1000)}k triangles), distant ${(farKB / 1024).toFixed(1)} MB, plan ${(planKB / 1024).toFixed(1)} MB`)
console.log(` one square KB median ${q(kb, 0.5)} 95th ${q(kb, 0.95)} most ${q(kb, 1)}; made in ms median ${q(ms, 0.5)} 95th ${q(ms, 0.95)} most ${q(ms, 1)}; all distant ones ${farMs.toFixed(0)} ms (node)`)
for (const r of [100, 150, 200]) {
  const n = [], pages = [], mb = []
  for (let x = -1000; x < 1000; x += 24) for (let z = -900; z < 900; z += 24) {
    if (!regionAt(x, z)) continue
    let c = 0, p = 0, b = 0
    for (const a of plan) if (Math.hypot(Math.max(0, a.x - x, x - a.x - S), Math.max(0, a.z - z, z - a.z - S)) < r) c++, (p += a.pages), (b += a.kb)
    n.push(c); pages.push(p); mb.push(b / 1024)
  }
  console.log(` within ${r} m: squares ${q(n, 0.5)} most ${q(n, 1)}; pages median ${q(pages, 0.5)} 99th ${q(pages, 0.99)} most ${q(pages, 1)} = ${((q(pages, 1) * (16 * CORNERS + 4 * ENTRIES)) / 1048576).toFixed(1)} MB of pool holding ${q(mb, 1)} MB`)
}
process.exit(0)
