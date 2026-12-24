// Five single arches over streets (tools/street/models/kit-arches.js, kit-view.js): Marcus Aurelius, Claudius, Diocletian, Tiberius, Drusus.
// Place, turn, the ground they close and the way through are art.js's own (archSites, closeUnder); the pieces are in true metres.
const ON = true // all the arches here at once
// One line for each: false gives the old drawing back.
export const on = {
  mark55: ON, // Arcus M. Aurelii
  mark59: ON, // Arcus Claudii
  mark60: ON, // Arcus Diocletiani
  mark65: ON, // Arcus Tiberii
  mark103: ON, // Arcus Drusi
}
export const takes = (mark) => !!on[mark.id]
// piece, r: half the way through, X: half the width, D: half the depth, p: where the vault springs, A: the top of the walls, top: [w, d, up to] of what stands there.
export const ARCHES = {
  mark55: { k: 'arch-marcus', r: 6.62, X: 12.4, D: 3.8, p: 7.4, A: 21.6, top: [7, 3.2, 27.6] },
  mark59: { k: 'arch-claudius', r: 6.15, X: 11.35, D: 3.5, p: 6.6, A: 19.4, top: [2.4, 2.4, 24.2] },
  mark60: { k: 'arch-diocletian', r: 2.42, X: 4.35, D: 1.4, p: 3.9, A: 9.4, top: [5.6, 1.4, 12.8] },
  mark65: { k: 'arch-tiberius', r: 4.45, X: 8.2, D: 2.45, p: 5.6, A: 14.4, top: [3, 1.6, 23.4] },
  mark103: { k: 'arch-drusus', r: 6.22, X: 11.9, D: 3.55, p: 6.8, A: 17.6, top: [6.4, 3.8, 28.6] },
}
// What stops the lens and a tap: [x, z, w, d, from, to]. The way through stays free up to the vault.
const boxes = ({ r, X, D, p, A, top: [w, d, t] }) => [
  ...[-1, 1].map((s) => [(s * (r + X)) / 2, 0, X - r, 2 * D, 0, p]),
  ...[-1, 1].map((s) => [(s * (r * 0.72 + X)) / 2, 0, X - r * 0.72, 2 * D, p, p + r * 0.7]),
  [0, 0, 2 * X, 2 * D, p + r, A], [0, 0, w, d, A, t],
]
export const places = (asked) => asked.map((o) => ({ id: o.id, name: o.id, mark: o.mark, x: o.x, z: o.z, yaw: o.yaw, parts: [{ k: ARCHES[o.id].k }], boxes: boxes(ARCHES[o.id]), thin: true }))
