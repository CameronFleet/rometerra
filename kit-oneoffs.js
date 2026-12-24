// The Mundus, the Sessorium and the Naumachia of Augustus (tools/street/models/kit-oneoffs.js, kit-view.js). Lots, solid ground and
// taps are as before. In the Naumachia one walks everywhere but round the ships, on the seats and at the ends, as always: what he
// can wade through looks shallow. If its deep part is ever closed, that is world.js's to do; nothing here depends on it.
const ON = true // all of them here at once
// One line for each: false gives the old drawing back.
export const on = { mundus: ON, sessorium: ON, naumachia: ON }
export const takes = (o) => !!on[o.id]
const pi = Math.PI, both = [-1, 1]
// What stops the lens and a tap: [x, z, w, d, from, to], in the thing's own metres.
const BANK = [[0, 6.6, 40, 7, 0, 4.2], [0, -0.4, 40, 7, 0, 7.4], [0, -7, 40, 6.2, 0, 10.4]], GALLERY = [[0, 0, 30, 0.5, 0, 4.2], [0, 1.4, 30, 3.7, 4.2, 9.4]]
const SES = [...both.map((s) => [s * 15.4, -1.2, 1.3, 24.4, 0, 3.6]), ...both.map((s) => [s * 13.6, -1.2, 4.9, 24.4, 3.6, 9]), [0, -12.9, 32.2, 0.6, 0, 3.6], [0, -10.75, 32.2, 5.5, 3.6, 15.5]]
// Each part stands by itself, so that only what is in the way fades: [part, piece, x, z, turn, boxes, more].
const PARTS = {
  mundus: [['', 'mundus-lid', 0, 0, 0, [[0, 0, 3.2, 3.2, 0, 1.4]]]],
  sessorium: [['', 'sessorium-wings', 0, 0, 0, SES], ['-front', 'sessorium-front', 0, 0, 0, [[0, 12.4, 32.2, 2, 4.9, 9], ...both.map((s) => [s * 15.75, 12.3, 0.8, 1.8, 0, 4.9])]]],
  naumachia: [
    ['', 'nau-gate', 0, 51, 0, [...both.map((s) => [s * 10.15, 0, 6.9, 1.5, 0, 14]), [0, 0, 13.4, 1.5, 12.1, 14], [0, 0, 8, 1.4, 14, 19]]],
    ['-water', 'nau-water', 0, 0, 0, null],
    ...both.flatMap((s) => both.map((e) => [`-bank${s}${e}`, 'nau-bank', s * 67.5, -5.5 + e * 20, (-s * pi) / 2, BANK])),
    ...[-2, -1, 0, 1, 2].map((i) => [`-back${i}`, 'nau-gallery', i * 30, -52.2, 0, GALLERY]),
    ...both.flatMap((s) => [29, 59].map((u) => [`-front${s * u}`, 'nau-gallery', s * u, 52.2, pi, GALLERY])),
    ...both.map((s) => [`-tower${s}`, 'nau-tower', s * 69.3, 40.7, 0, [[0, 0, 16, 10.6, 0, 11.6], [0, 0, 8, 4, 11.6, 14.4]]]),
    ...both.map((s) => [`-column${s}`, 'nau-beaks', s * 14, 40.5, 0, [[0, 0, 2.6, 2.6, 0, 13.4]]]),
    // bows to the middle; red against blue
    ...both.flatMap((s) => [14.5, -23.5].map((z) => [`-ship${s}${z}`, 'nau-ship', s * 33.8, z, s > 0 ? pi : 0, [[0, 0, 25, 4.8, 0, 3.4], [1, 0, 2, 9.6, 4.8, 12.6]], { colours: [0xffffff, 0xffffff, s > 0 ? 0x3f7f9c : 0xc4513c] }])),
  ],
}
export const places = (asked) => asked.flatMap((o) => PARTS[o.id].map(([part, k, x, z, turn, boxes, more]) => {
  const yaw = o.yaw || 0, c = Math.cos(yaw), s = Math.sin(yaw)
  return { id: o.id + part, name: o.id, x: o.x + x * c + z * s, z: o.z - x * s + z * c, yaw: yaw + turn, parts: [{ k }], ...(boxes && { boxes, thin: true }), ...more }
}))
// Where people belong, for the figures that move, as in kit-bigbaths.js: metres and turn of the lot. Nothing is drawn for them here,
// and nobody is on the ships or by the Mundus.
const onBank = (n, side, z, row, look, more) => ({ id: 'naumachia-sit-' + n, building: 'naumachia', x: +(side * (58.6 + 1.933 * row)).toFixed(2), z, yaw: +((-side * pi) / 2).toFixed(2), y: +(1 + 0.9 * row).toFixed(2), does: 'sit', look, ...more })
export const people = [
  onBank(1, 1, 8, 2, { dress: 'tunic', c: 0xd9a441 }, { with: ['naumachia-sit-2'], first: true }),
  onBank(2, 1, 9.1, 2, { dress: 'long', c: 0x2f6f8c }, { with: ['naumachia-sit-1'] }),
  onBank(3, -1, -14, 3, { dress: 'tunic', c: 0xa8402f }, { first: true }),
  onBank(4, -1, 20, 5, { dress: 'tunic', c: 0x5f7a3a, hair: 0xb8b4aa }),
  { id: 'sessorium-tend-1', building: 'sessorium', x: 15.2, z: 3.6, yaw: -1.57, y: 8.72, does: 'tend', look: { dress: 'tunic', c: 0x5f7a3a }, first: true }, // roses; on the roof garden
]
