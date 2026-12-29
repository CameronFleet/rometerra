// The size of the city, said once: which map this build draws, how far its positions are spread, where it stops and
// how its heights are kept. Pure, and imports nothing, so everything may read it.
//
// Map 1 is the city every live build has had. Map 2 is the bigger one: every position in the city multiplied by 1.25
// about (0, 0), while people, doors, plots, street widths and buildings stay full size. LIVE below says which
// one players have (docs/BIGGER-ROME.md: how to go back). The other is only for this computer: ?map=1, or ROME_MAP=1 in node
// (npm test runs on LIVE, then once more on map 1 for the files with tests that are only about that one: tests/old-map.js).
//
// Limits: Rome inside x = +/-1,780; interiors at x 1,800 to 2,060; Ostia from x = 2,124; nothing past 3,276 m, because
// online positions are 16-bit tenths of a metre.
export const LIVE = 2

const define = (version, scale, edge, up) => {
  // Heights: one sample every `pitch` metres on the plan's own grid (1.5 m a printed pixel at map 1); column `col` and
  // row `row` stand on x = 0 and z = 0. `up` counts to a metre; two bytes each, and at most 2,048 counts, which a
  // half-float texture holds exactly (landscape.js).
  const pitch = 1.5,
    col = 924 * scale,
    row = 756 * scale
  return Object.freeze({
    version,
    scale,
    // Whole metres he may stand on: x from, x to, z from, z to.
    bounds: Object.freeze([[-1386, Math.ceil], [1374, Math.floor], [-1134, Math.ceil], [1060, Math.floor]].map(([n, whole]) => whole(n * scale))),
    edge, // anything east of this is outside Rome (regions.js)
    grid: Object.freeze({ width: Math.round(1840 * scale) + 1, height: Math.ceil(1463 * scale) + 1, pitch, col, row, up, step: 1 / up, top: 2048 / up }),
  })
}
export const MAPS = Object.freeze({
  1: define(1, 1, 1400, 10),
  2: define(2, 1.25, 1780, 50),
})
function asked() {
  if (typeof location !== 'undefined')
    return /^(127\.0\.0\.1|localhost|\[::1\])$/.test(location.hostname) ? new URLSearchParams(location.search).get('map') : null
  return typeof process !== 'undefined' ? process.env?.ROME_MAP : null
}
export const MAP = MAPS[asked()] || MAPS[LIVE]
export const SCALE = MAP.scale
export const GRID = MAP.grid

// A position in the city, written in map 1's metres, on the map this build draws. Whole metres stay whole, because a
// person or a quest place stands on a cell. Only for positions: never a size, a radius or an offset from something.
export const city =
  SCALE === 1
    ? (n) => n
    : (n) => {
        if (!Number.isFinite(n)) return n
        const v = n * SCALE
        return Number.isInteger(n) ? Math.round(v) : Math.round(v * 10) / 10
      }
export const spots = SCALE === 1 ? (list) => list : (list) => list.map(([x, z, ...rest]) => [city(x), city(z), ...rest])
// The same for a thing with x and z: changes it and hands it back.
export function settle(o) {
  if (SCALE !== 1) {
    o.x = city(o.x)
    o.z = city(o.z)
  }
  return o
}
// And back: a point on this map in map 1's metres, for comparing with numbers written for map 1.
export const plain = (n) => n / SCALE
