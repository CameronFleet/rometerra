// Builds the city without a screen, puts him in a hall and prints how far above the floor its strollers are drawn (tests/great.test.js).
const ctx = new Proxy({}, {
  get: (t, k) =>
    k === 'measureText' ? () => ({ width: 10 })
    : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) })
    : k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h })
    : k in t ? t[k] : () => ({ addColorStop() {} }),
  set: (t, k, v) => ((t[k] = v), true),
})
const element = () => ({ getContext: () => ctx, style: {}, width: 0, height: 0, addEventListener() {} })
Object.assign(globalThis, { document: { createElement: element, createElementNS: element }, window: globalThis, innerWidth: 390, innerHeight: 660, matchMedia: () => ({ matches: false, addEventListener() {} }) })
// The same people every time: how many are in the hall at one moment is chance otherwise.
let seed = 1
Math.random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const T = await import('three')
const { city } = await import('../art.js')
const { great, without, within, floorAt } = await import('../src/landmarks/great.js')
const root = new T.Group(), { life } = city(root), o = great.ulpia, p = without(o, 0, -3)
const feet = []
const m = new T.Matrix4(), at = new T.Vector3(), size = new T.Vector3(), turn = new T.Quaternion(), box = new T.Box3(), low = new Map()
// At four moments, ten seconds apart: now and then only a few are in the nave.
for (let k = 0; k < 4; k++) {
 for (let i = 0; i < 200; i++) life.update(p, (k * 200 + i) * 0.05, 0.05, false, false, () => false)
 low.clear()
 root.traverse((q) => {
  if (!q.isInstancedMesh || !q.count || q.instanceMatrix.usage !== T.DynamicDrawUsage || q.count > 380) return
  q.geometry.computeBoundingBox()
  for (let i = 0; i < q.count; i++) {
    q.getMatrixAt(i, m)
    box.copy(q.geometry.boundingBox).applyMatrix4(m)
    m.decompose(at, turn, size)
    const who = life.pool.list.filter((w) => w.active).sort((a, b) => Math.hypot(a.px - at.x, a.pz - at.z) - Math.hypot(b.px - at.x, b.pz - at.z))[0]
    if (!who || Math.hypot(who.px - at.x, who.pz - at.z) > 0.6) continue // (farther off it is somebody else’s)
    const [u, v] = within(o, who.px, who.pz)
    if (Math.abs(u) < 36 && v > -8 && v < 3) low.set(who, [Math.min(low.get(who)?.[0] ?? 9, box.min.y - o.base - floorAt(o, u, v)), (low.get(who)?.[1] || 0) + (/^passers/.test(q.name) ? 5 : 1)]) // (folk-crowd.js: the whole of him in one piece)
  }
 })
 // (One who steps aside for another is drawn beside his own way: an arm of his may be near it, and his legs not.)
 feet.push(...[...low.values()].filter(([, pieces]) => pieces > 2).map(([n]) => +n.toFixed(2)))
}
console.log(JSON.stringify(feet))
process.exit(0)
