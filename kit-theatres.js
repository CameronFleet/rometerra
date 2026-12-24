// The Theatre of Balbus and the Odeum of Domitian (tools/street/models/kit-theatres.js, kit-view.js). Lots, solid ground, ways in, names
// and taps are as before: one walks through the gate and at both open sides, over the stage and the round floor. The Odeum has a roof
// now: a thing of its own, so that it fades when it comes between the lens and him, as the Diribitorium's does.
const ON = true // all of them here at once
// One line for each: false gives the old drawing back.
export const on = { balbus: ON, odeum: ON }
export const takes = (o) => !!on[o.id]
// From the middle of the round floor at (0, 5): R the outer wall, r the first row, k how much flatter it is to the back; mid: how high
// the lower half of the rows reaches, tall: the outer half with its wall.
const ROUND = { balbus: { R: 27.3, r: 12.2, k: 0.83, mid: 4.2, tall: 12.6 }, odeum: { R: 24.2, r: 11.2, k: 0.96, mid: 3.7, tall: 11.4 } }
// What stops the lens and a tap: [x, z, w, d, from, to]. The rows in strips from side to side, the round floor left free.
function rows({ R, r, k, mid, tall }) {
  const out = [], n = 8, half = (q, v) => (v >= q * k ? 0 : q * Math.sqrt(1 - (v / (q * k)) ** 2)), split = (R + r) / 2
  for (let i = 0; i < n; i++) {
    const v0 = (R * k * i) / n, v1 = (R * k * (i + 1)) / n, d = v1 - v0, z = 5 - (v0 + v1) / 2, a = half(r, v0), b = half(split, v0), c = half(R, (v0 + v1) / 2)
    for (const [from, to, h] of [[a, b, mid], [b, c, tall]]) if (to - from > 0.3) out.push(...(from ? [-1, 1].map((s) => [(s * (from + to)) / 2, z, to - from, d, 0, h]) : [[0, z, 2 * to, d, 0, h]]))
  }
  return out
}
const two = (x, z, w, d, from, to) => [[x, z, w, d, from, to], [-x, z, w, d, from, to]]
const PARTS = {
  balbus: [
    ['', 'balbus-seats', rows(ROUND.balbus)],
    ['-stage', 'balbus-stage', [...two(18.1, 16, 18.2, 1.4, 0, 13), ...two(7.35, 16.3, 3.3, 0.9, 0, 13.2), [0, 16.3, 11.4, 0.9, 11.3, 13.2], ...two(11.2, 15.45, 4.8, 1.2, 0, 9), [0, 16.1, 7.6, 2.4, 13.2, 17]]],
  ],
  odeum: [
    ['', 'odeum-seats', [...rows(ROUND.odeum), ...two(23.75, 10, 0.9, 10.4, 8.6, 11.4), ...two(20.5, 9, 2.6, 2, 0, 6.7)]],
    ['-stage', 'odeum-stage', [...two(18.7, 16.6, 11.2, 2.8, 0, 11.4), ...two(9.4, 16.6, 3, 2.8, 0, 11.4), ...two(5.5, 17.3, 4.9, 1.6, 0, 11.4), [0, 17.3, 6.2, 1.6, 8.3, 11.4]]],
    ['-roof', 'odeum-roof', [[0, 0, 48, 38, 11.5, 13.5], [0, 2, 32, 33, 13.5, 16], [0, 7, 14, 24, 16, 18.6]]],
  ],
}
// Where people belong, for the figures that move, as in kit-bigbaths.js: metres and turn of the lot. Nothing is drawn for them here.
// They listen from the rows. at: which row, and where along it (from 0 at the right end to 1 at the left).
const listener = (building, n, row, at, look, more) => {
  const { r, k } = ROUND[building], a = Math.PI * (0.5 + at), [deep, y, rise] = building === 'balbus' ? [1.475, 1.3, 0.95] : [1.425, 1.2, 0.8], q = r + deep * row + 0.55
  return { id: `${building}-sit-${n}`, building, x: +(q * Math.sin(a)).toFixed(2), z: +(5 + q * k * Math.cos(a)).toFixed(2), yaw: +(a - Math.PI).toFixed(2), y: +(y + rise * row).toFixed(2), does: 'sit', look, ...more }
}
export const people = [
  listener('balbus', 1, 1, 0.3, { dress: 'tunic', c: 0xd9a441 }, { with: ['balbus-sit-2'], first: true }),
  listener('balbus', 2, 1, 0.33, { dress: 'long', c: 0x2f6f8c }, { with: ['balbus-sit-1'] }),
  listener('balbus', 3, 3, 0.62, { dress: 'tunic', c: 0xa8402f }, { first: true }),
  listener('balbus', 4, 5, 0.45, { dress: 'long', c: 0x5f7a3a, hair: 0xb8b4aa }),
  listener('odeum', 1, 0, 0.42, { dress: 'long', c: 0x7a2333 }, { with: ['odeum-sit-2'], first: true }),
  listener('odeum', 2, 0, 0.46, { dress: 'tunic', c: 0xf4ead2 }, { with: ['odeum-sit-1'] }),
  listener('odeum', 3, 2, 0.7, { dress: 'tunic', c: 0x5f7a3a }, { first: true }),
  listener('odeum', 4, 4, 0.2, { dress: 'tunic', c: 0x2f6f8c, hair: 0xb8b4aa }),
]
export const places = (asked) => asked.flatMap((o) => PARTS[o.id].map(([part, k, boxes]) => ({ id: o.id + part, name: o.id, x: o.x, z: o.z, yaw: o.yaw, parts: [{ k }], boxes, thin: true })))
