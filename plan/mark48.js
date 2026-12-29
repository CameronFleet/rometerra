// The four-way arch in the Velabrum, called the Arch of Janus: measures (the model reads them from here), floor, solid parts, viewpoints and quest spots. Metres; the middle of the lot (11.6 x 11.6, plan v3.5.12) is the origin, the lane runs through along z. About 0.87 of the real one.
const { abs, max, min, sqrt, hypot } = Math
export const D = { X: 5.15, r: 2.5, spring: 6.5, body: 10.9, cornice: 11.7, attic: { x: 4.55, top: 13.7 }, peak: 15.7, plinth: 1.15, niche: { us: [3.32, 4.02, 4.72], w: 0.5, h: 1.75, rows: [1.75, 5.55] }, string: 4.45 }
export const DROVER = [-1.62, 1.75]
export const height = (x, z) => { if (hypot(x - DROVER[0], z - DROVER[1]) < 0.85) return null; const a = abs(x), c = abs(z), e = D.X + 0.62; return a > e || c > e || a < D.r - 0.55 || c < D.r - 0.55 ? 0 : null }
const arch = [], m = (D.X + D.r) / 2, w = D.X - D.r + 0.3
for (const s of [1, -1]) for (const e of [1, -1]) arch.push([s * m, e * m, w, w, 0, D.spring])
for (let i = 0; i < 3; i++) { const y = D.spring + (D.r * i) / 3, x0 = sqrt(max(0, D.r ** 2 - ((D.r * (i + 1)) / 3) ** 2)), q = (D.X + x0) / 2; for (const s of [1, -1]) for (const e of [1, -1]) arch.push([s * q, e * q, D.X - x0, D.X - x0, y, D.spring + (D.r * (i + 1)) / 3]) }
arch.push([0, 0, 2 * D.X, 2 * D.X, D.spring + D.r, D.cornice], [0, 0, 2 * D.attic.x, 2 * D.attic.x, D.cornice, D.peak - 0.8])
const put = [{ piece: 'arch' }], people = [[0.9, 7.4, 2.9], [-7, 0.6, 1.4]]
export default {
  r: 20, outside: put, people, boxes: { arch }, floor: () => 0,
  views: [{ from: [0.62, 0.14, 1], aim: [0, 7.4, 0], fit: 14.5, wide: 26 }, { from: [0.03, 0.05, 1], aim: [0, 7.4, 0], fit: 12, wide: 22 }, { from: [1, 0.6, 0.7], aim: [0, 7.4, 0], fit: 16, wide: 28 }],
  inside: {
    r: 20, put, ground: true, floor: height,
    views: [{ name: 'From the Via Aurelia', at: [2.4, -13.5], look: [0, 6.6, 0], fov: 74 }, { name: 'Under the crossing', at: [0.6, 1.2], look: [-1.6, 8.2, -2.4], fov: 78 }],
    entrances: [{ name: 'Lane, south', at: [0, 7.4] }, { name: 'Lane, north', at: [0, -7.4] }, { name: 'East side', at: [7.4, 0] }, { name: 'West side', at: [-7.4, 0] }],
    quests: [{ name: 'Under the crossing', at: [0, 0], why: 'Out of the sun and the rain, with four ways to leave.' }],
    people: [[0.5, -1.9, 0.3]], light: { day: { lamp: 0.06 }, dusk: { lamp: 1.2 }, night: { lamp: 1.3 } },
  },
}
