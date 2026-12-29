// Builds the city without a screen and prints how far above their floor those who always stand in and by the great
// buildings are drawn (tests/great.test.js). On a hill they once stood as high again as the hill.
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
const { floorAt } = await import('../src/landmarks/great.js')
const root = new T.Group()
city(root)
root.updateMatrixWorld(true)
const out = [], at = new T.Vector3()
const { greats, without } = await import('../src/landmarks/great.js')
const { elevation } = await import('../src/map/geography.js')
for (const o of greats) {
  if (!o.people?.length) continue
  // (up: on an upper floor, or in a building nobody enters, whose floor the game does not know)
  const g = root.getObjectByName(o.id), group = g.children.find((q) => q.isGroup && !q.isMesh && q.children.length === o.people.length)
  o.people.forEach(([u, v, , who, up], i) => {
    at.setFromMatrixPosition(group.children[i].matrixWorld)
    const p = without(o, u, v), floor = floorAt(o, u, v) || 0
    const under = Math.abs(floor) > 0.1 ? floor : elevation(p.x, p.z) - o.base // (outside, the ground may slope)
    const own = up > 0.1 && floor < 0.6 && !(floor > 0.1 && up < 1) ? up : 0
    out.push([o.id, who, u, v, +(at.y - o.base - under - own).toFixed(2)])
  })
}
console.log('FEET ' + JSON.stringify(out))
process.exit(0)
