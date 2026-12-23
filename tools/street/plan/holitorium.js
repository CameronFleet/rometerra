// The three temples in a row at the vegetable market (Forum Holitorium): the measures of each and what all three share: where the columns stand, the floor, what is solid.
// Metres. Each lot's middle is its own origin, y = 0 its floor, +z the front with the steps. The models read their numbers from here (kit/holitorium.js draws them).
const { abs, floor, max } = Math, SIDES = [1, -1]
const RISE = 0.1625, TREAD = 0.4
function measure(D) {
  D.rise = RISE; D.high = D.steps * RISE; D.foot = D.podium.front + (D.steps - 1) * TREAD; D.top = D.high + D.cols.h; D.eave = D.top + D.beams.high * 1.02
  D.ridge = D.eave + 0.2 + D.slope * (D.beams.x + D.out)
  const c = D.cols, seen = [], add = (x, z, kind) => seen.push({ x, z, kind }), last = c.xs.at(-1)
  c.zs.forEach((z, i) => { if (!i) c.xs.forEach((x) => add(x, z, 'front')); else if (i < c.porch || (c.back && i >= c.zs.length - c.back)) c.xs.forEach((x) => add(x, z, abs(x) === last || (i === c.zs.length - 1 && c.back) ? 'side' : 'inner')); else for (const s of SIDES) add(s * last, z, 'side') })
  D.stand = seen
  return D
}
const row = (from, to, n) => Array.from({ length: n }, (_, i) => from + ((to - from) * i) / (n - 1))
export const janus = measure({
  w: 10, d: 17.5, steps: 8, stair: 3.0, podium: { x: 4.45, back: -8.3, front: 5.65 },
  cols: { style: 'ionic', xs: row(-4, 4, 6), zs: row(5.05, -7.55, 8), porch: 3, back: 0, h: 5.7, r: 0.33 },
  room: { x: 2.45, front: 0.2, back: -8.05, door: { half: 0.95, high: 3.7 } }, beams: { x: 4.28, front: 5.33, back: -8.1, high: 1.15 }, slope: 0.36, out: 0.52,
})
export const juno = measure({
  w: 10.63, d: 20, steps: 12, stair: 3.5, podium: { x: 4.75, back: -9.55, front: 5.35 },
  cols: { style: 'ionic', xs: row(-4.25, 4.25, 6), zs: row(4.7, -8.95, 8), porch: 3, back: 2, h: 6.4, r: 0.37 },
  room: { x: 2.6, front: -1.0, back: -6.2, door: { half: 1.05, high: 4.1 } }, beams: { x: 4.56, front: 5.01, back: -9.26, high: 1.3 }, slope: 0.36, out: 0.55,
  statue: { half: 0.6, front: 9.3, high: 1.75 }, // the long pedestal in the middle of the steps
})
export const spes = measure({
  w: 8.13, d: 16.25, steps: 9, stair: 2.35, podium: { x: 3.5, back: -7.7, front: 4.6 },
  cols: { style: 'doric', xs: row(-3.1, 3.1, 6), zs: row(4.15, -7.25, 11), porch: 1, back: 1, h: 4.6, r: 0.29 },
  room: { x: 1.95, front: 1.6, back: -5.7, door: { half: 0.8, high: 3.2 } }, beams: { x: 3.34, front: 4.4, back: -7.5, high: 1.05 }, slope: 0.36, out: 0.44,
})
// Null where nobody can stand. things: stalls and people, [x, z, half width, half depth, height, foot].
export const height = (D, things) => (x, z) => {
  const ax = abs(x), P = D.podium, S = D.statue
  if (things.some(([a, c, w, d]) => abs(x - a) < w + 0.35 && abs(z - c) < d + 0.35)) return null
  if (z > D.foot + 0.01) return S && ax < S.half + 0.35 && z < S.front + 0.4 ? null : 0
  if (z > P.front) return ax < D.stair - 0.3 && !(S && ax < S.half + 0.35) ? D.high - RISE * (floor((z - P.front) / TREAD) + 1) : ax < P.x + 0.6 ? null : 0
  if (ax > P.x + 0.6 || z < P.back - 0.6) return 0
  if (ax > P.x - 0.35 || z < P.back + 0.35) return null
  if (ax < D.room.x + 0.4 && z < D.room.front + 0.4) return null
  return D.stand.some((q) => abs(q.x - x) < D.cols.r + 0.3 && abs(q.z - z) < D.cols.r + 0.3) ? null : D.high
}
export function solid(D, things) {
  const P = D.podium, c = D.cols, R = D.room, B = D.beams, S = D.statue, w = max(0.7, c.r * 2.6)
  return {
    temple: [[0, (P.front + P.back) / 2, 2 * P.x + 0.4, P.front - P.back, 0, D.high], ...SIDES.map((s) => [(s * (D.stair + P.x)) / 2, P.front + 0.6, P.x - D.stair, 1.2, 0, D.high]),
      ...D.stand.map((q) => [q.x, q.z, w, w, D.high, D.top]), [0, (R.front + R.back) / 2, 2 * R.x, R.front - R.back, D.high, D.top], ...(S ? [[0, (P.front + S.front) / 2, 2 * S.half, S.front - P.front, 0, S.high + 0.1], [0, S.front - 0.7, 0.9, 0.9, S.high, S.high + 2.7]] : [])],
    roof: [[0, (B.front + B.back) / 2, 2 * B.x, B.front - B.back, D.top, D.eave + 0.9]],
    market: things.map(([x, z, a, d, tall = 1.9, from = 0]) => [x, z, 2 * a, 2 * d, from, from + tall]),
  }
}
// The whole plan of one of them.
export const plan = (D, things, more) => ({
  r: 17, measures: D, walk: height(D, things), outside: ['temple', 'roof', 'market'].map((piece) => ({ piece })), boxes: solid(D, things), fade: { roof: ['roof'] }, doors: { temple: [[0, D.room.front]] }, floor: (u, v) => height(D, things)(u, v) ?? 0,
  views: [
    { from: [0.5, 0.17, 1], aim: [0, D.ridge * 0.47, 1], fit: 18, wide: 34 }, { from: [1, 0.12, 0.3], aim: [0, D.ridge * 0.47, 0], fit: 22, wide: 38 },
    { from: [-0.8, 0.45, -1], aim: [0, D.ridge * 0.45, 0], fit: 22, wide: 38 }, { from: [0.3, 0.1, 1], aim: [0, D.eave + 0.4, D.beams.front], fit: 9, wide: 17 },
  ],
  ...more,
})
