// The Gardens of Domitia: nothing is known of their look. A quiet wood: a ring of laurels round a round lawn, pines beyond. All of it guessed. Sources: sources/domitia.md
const pi = Math.PI, { sin, cos, sqrt } = Math, X = 66.8, Z = 44.2
const disc = (k, R, step, layer) => Array.from({ length: Math.round((2 * R) / step) }, (_, i) => { const z = -R + step * (i + 0.5), w = sqrt(R * R - z * z); return [k, -w, w, z - step / 2, z + step / 2, layer] })
const ring = (n, f) => Array.from({ length: n }, (_, i) => f((i * 2 * pi) / n, i)).filter(Boolean)
// A gate stands back in a niche of the wall, 3 m deep, with a cypress at each side.
const niche = (x, z, s, D = 3, W = 7, c = 5) => [...[-1, 1].flatMap((e) => [['longwall', x + e * W, e * s > 0 ? z - s * D : z, x + e * W, e * s > 0 ? z : z - s * D], ['longwall', ...(s > 0 ? [Math.min(x + e * W, x + e * 3), z - D, Math.max(x + e * W, x + e * 3), z - D] : [Math.max(x + e * W, x + e * 3), z + D, Math.min(x + e * W, x + e * 3), z + D])], ['plant', 'cypressSlim', x + e * c, z - s * (D / 2 - 0.2), { s: 1.15 }]]), ['gate', x, z - s * D, s > 0 ? 0 : pi]]
export default {
  id: 'domitia', name: 'Gardens of Domitia', size: [135, 90],
  rows: [
    ['gravel', -2.2, 2.2, 18, 44.9], ['gravel', -2.2, 2.2, -44.9, -18], ['gravel', 18, 56, -2, 2], ['gravel', -56, -18, -2, 2], ...disc('gravel', 21.6, 0.9, 5), ...disc('lawn', 14.7, 0.98, 7),
    ...ring(20, (a) => (Math.min(...[0, 1, 2, 3, 4].map((q) => Math.abs(a - (q * pi) / 2))) < 0.13 ? null : (() => { const R = 14.6, t = 0.143; return ['boxhedge', sin(a - t) * R, cos(a - t) * R, sin(a + t) * R, cos(a + t) * R] })())),
    ...ring(24, (a, i) => (i % 6 === 0 ? null : ['hedge', sin(a - 0.115) * 22, cos(a - 0.115) * 22, sin(a + 0.115) * 22, cos(a + 0.115) * 22])),
    ['urn', 0, 0, 0, 1.6], ...ring(8, (a, i) => (i % 2 ? ['plant', 'roses', sin(a) * 6.4, cos(a) * 6.4, { yaw: a }] : null)), ...ring(8, (a, i) => (i % 2 ? null : ['plant', 'myrtleBed', sin(a) * 12, cos(a) * 12, { yaw: a, s: 0.9 }])).filter(([, , , z]) => z < 11), ...ring(4, (a) => ['bench', sin(a + pi / 4) * 11, cos(a + pi / 4) * 11, a + pi / 4 + pi]), ...[-1, 1].map((s) => ['seat', s * 53, 0, -s * pi / 2]),
    ['longwall', -X, Z, -7, Z], ['longwall', 7, Z, X, Z], ['longwall', -7, -Z, -X, -Z], ['longwall', X, -Z, 7, -Z], ['longwall', -X, -Z, -X, Z], ['longwall', X, Z, X, -Z], ...niche(0, Z, 1), ...niche(0, -Z, -1), ['footing', X, Z, X, -Z, 5.4], ['footing', X, -Z, 22, -Z, 5.4], ['footing', 40, Z, X, Z, 2.6], // (the ground outside falls away to the right and at the back right corner)
   
    ...[-1, 1].flatMap((s) => [['row', 'cypressA', s * 9, 25, s * 9, 39, 7], ['row', 'cypressA', s * 9, -39, s * 9, -25, 7], ['grove', ['pineA', 'pineB', 'pineA', 'laurel'], ...(s > 0 ? [10, 65] : [-65, -10]), -42.5, -23.5, 9.5], ['grove', ['laurel', 'pineSmallA', 'laurel', 'cypressB'], ...(s > 0 ? [10, 65] : [-65, -10]), 24, 42.5, 9.5], ['grove', ['laurel', 'holmA', 'pineA'], ...(s > 0 ? [26, 65] : [-65, -26]), -22, -5, 9.5], ['row', ['acanthus', 'myrtleBed'], s * 26, -3.8, s * 50, -3.8, 6, { yaw: 0 }]]),
    ['person', 'reader', -8.6, 9, 2.4], ['person', 'gardener', 28, 3.2, 3.4],
  ],
  ways: [[[0, 44.8], [0, 17.4], ...Array.from({ length: 17 }, (_, i) => [sin((i * pi) / 8) * 17.4, cos((i * pi) / 8) * 17.4])], [[0, -17.4], [0, -44.8]], [[17.4, 0], [49, 0]], [[-17.4, 0], [-49, 0]], [[0, 17.4], [0, 2.6]]],
}
