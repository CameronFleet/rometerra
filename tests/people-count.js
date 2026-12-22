// Builds the city without a screen and prints how many lanes people have (tests/people.test.js). ROME_MAP=1 or 2.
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
const T = await import('three')
const { city, laneCount } = await import('../art.js')
city(new T.Group())
console.log(laneCount())
process.exit(0)
