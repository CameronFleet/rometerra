// The joined houses, their corners and row ends, the bases for sloping plots, a retaining wall, a gate and an arch. Metres, front at +z.
//
// JOINS. `plain`, `stair` and `plain3` have blind party walls on both sides, at u = +/-6.05: put centres 12.1 m apart (or half the sum of the two plots' widths).
//   `end` has its party wall on the left and its free, windowed side on the right; `flip` swaps them.
//   `corner` has party walls on the left and at the back, fronts at +z and +x. Its neighbour down the side street stands behind it, turned a quarter (yaw + PI / 2),
//   centre 6 + 6.05 m back. With `flip` the side front looks to -x and that neighbour turns the other way.
//   Fronts stand at v = 4.3, like the 9 m row units; the insula's row is at 4.4 and the thermopolium's at 4.0.
//   Eaves: 6.7 for two storeys, 9.45 for `plain3`. The roof steps there, and beside the insula's row (12.4). The lower roof always meets a blind wall.
//   A strip 6 cm wide reaches past our party lines to close the 5 cm the 9 m units leave free; it hides inside any other neighbour.
// SLOPES. A base's own ground is y = 0 and the house stands at its top, 0.65, 1.3, 1.95 or 2.6 up. onSlope() picks one. Never stretch a base: it sinks into the bank.
//   Its steps run down to the right; flip it so they run down the street, and flip the house so its door or counter is away from them.
//   A drop under 0.2 m needs no base. An odd width takes the next base up only where the plot has room for it.
// RETAINING WALL. `retain` is 3.025 m long, bank behind it (-z), buttress on the low side: 3 make 9.1 m, 4 make 12.1. For other lengths let them overlap and
//   set every second one 6 cm back and 3 cm lower. Put its top at the upper ground and let the rest sink.
// JOINERS. `gate` and `arch` fill a gap of 4.6 m between two plots. Put them on the same line as the houses (same v); they reach 0.37 m into the walls on both sides.
const N = Math.PI
const sand = [0xe6c08c, 0xffffff, 0x7f3a2a], rose = [0xd99a7a, 0xf6e6dc, 0x2f7f8c], cream = [0xf0dcb4, 0xffffff, 0xb9812f], ochre = [0xdba858, 0xf2ddd0, 0x6f3038], pale = [0xf2e2c4, 0xf4e4d8, 0x5f7a4a], straw = [0xe9cfa6, 0xeedccc, 0x2f5f86], clay = [0xcf8f6a, 0xffffff, 0xd8b06a], blush = [0xe8b98c, 0xf2ddd0, 0x9a4a30]
export const STEP = 0.65, TREAD = 0.3
export const WIDTHS = { 9: 9.1, 12: 12.1, 14: 14 }
// width: 9, 12 or 14; high, low: the highest and lowest ground on the plot. Returns where to put the base, and the height the house stands at.
export const onSlope = (width, high, low) => { const drop = high - low, n = Math.min(4, Math.ceil((drop - 0.02) / STEP)); return drop < 0.2 ? { piece: null, y: high, house: high } : { piece: `base${width}_${n}`, y: high - n * STEP, house: high } }
const flight = (w, n) => { const h = n * STEP, k = n * 3; return n === 1 ? { h, k, x0: w / 2 - 3.9, x1: w / 2 - 0.9 } : { h, k, from: w / 2 - 0.75 - TREAD * (k - 1), foot: w / 2 - 0.75 } }
const climb = (w, n) => { const { h, k, x0, x1, from, foot } = flight(w, n)
  return (u, v) => { if (Math.abs(u) > w / 2 || Math.abs(v) > 6) return 0
    if (n === 1) return u > x0 && u < x1 && v > 6 - TREAD * (k - 1) ? h - (h * Math.ceil((v - 6 + TREAD * (k - 1)) / TREAD)) / k : h
    return v < 5 || u < from ? h : u >= foot ? 0 : h - (h * Math.ceil((u - from) / TREAD)) / k } }
const each = (fn) => Object.fromEntries(Object.entries(WIDTHS).flatMap(([k, w]) => [1, 2, 3, 4].map((n) => [`base${k}_${n}`, fn(w, n)])))
const one = (fit, aim, wide) => [{ from: [0.55, 0.34, 1], aim, fit, wide }, { from: [-0.3, 0.1, 1], aim: Math.min(aim, 3.4), fit: fit * 0.86, wide: wide * 0.8 }, { from: [-0.6, 0.6, -1], aim: aim * 0.8, fit, wide }]
const block = (x, z, w, d, to, from = 0) => [x, z, w, d, from, to]
const yard = (left, right, gate, k0, k1) => [...(left ? [block(-5.93, -4.28, 0.24, 3.35, 2.2)] : []), ...(right ? [block(right - 0.12, -4.28, 0.24, 3.35, 2.2)] : []), block((k0 + k1) / 2, -4.08, k1 - k0, 2.95, 3.4), block(0, -5.83, 12.1, 0.24, 2.2)]
const t = [sand, rose, cream, ochre, pale, straw, clay, blush]
const slopes = [[4, 'plain', 0, 4], [3, 'stair', 12.1, 1], [2, 'plain3', 24.2, 2]] // [height in steps, house, x, tint]
export default {
  r: 13,
  views: one(16.5, 3.8, 34),
  kinds: [
    { name: 'A plain house, two storeys', put: [{ piece: 'plain', tints: sand }], people: [[-2.9, 5.8, 0.4], [1.2, 6.6, -0.5]] },
    { name: 'With its stairs outside', put: [{ piece: 'stair', tints: rose }], people: [[3.6, 6.2, 0.3]] },
    { name: 'A plain house, three storeys', put: [{ piece: 'plain3', tints: cream }], views: one(17, 5, 36), people: [[2.6, 6.2, 0.3]] },
    { name: 'A street corner', put: [{ piece: 'corner', tints: ochre }], views: [{ from: [0.8, 0.34, 1], aim: 3.6, fit: 17, wide: 34 }, { from: [0.15, 0.08, 1], aim: 2.6, fit: 11, wide: 24 }, { from: [-0.8, 0.75, -1], aim: 3, fit: 17, wide: 34 }], people: [[1.9, 6.4, 3.1], [6.2, 0.4, 1.6]] },
    { name: 'The end of a row', put: [{ piece: 'end', tints: pale }], views: [{ from: [0.9, 0.34, 1], aim: 3.6, fit: 17, wide: 34 }, { from: [0.1, 0.1, 1], aim: 3.4, fit: 14, wide: 28 }, { from: [0.7, 0.6, -1], aim: 3, fit: 17, wide: 34 }], people: [[-3, 6, 0.3], [7, 0.6, 1.5]] },
    { name: 'The bases, 0.65 to 2.6 m', r: 30, put: [...[1, 2, 3, 4].map((n) => ({ piece: `base9_${n}`, x: -21 + 10.6 * (n - 1), z: 8 })), { piece: 'base12_4', x: -14, z: -9 }, { piece: 'base14_3', x: 2, z: -9 }], views: [{ from: [0.4, 0.45, 1], aim: [-5, 0, 2], fit: 40, wide: 56 }, { from: [0.7, 0.35, 1], aim: [11, 1.2, 11], fit: 12, wide: 24 }], people: [[8.4, 12.6, 0, 2.6], [14, 15, -1.5]] },
    { name: 'Retaining wall', r: 9, put: [0, 1, 2, 3].map((i) => ({ piece: 'retain', x: -4.5375 + 3.025 * i })), views: [{ from: [0.5, 0.25, 1], aim: 1.2, fit: 13, wide: 24 }, { from: [-0.4, 0.6, -1], aim: 1.2, fit: 13, wide: 24 }], people: [[1.5, 2.4, 0.3]] },
    { name: 'A gate and an arch', r: 24, put: [{ piece: 'plain', x: -16.7, tints: sand }, { piece: 'gate', x: -8.35, tints: cream }, { piece: 'plain', x: 0, flip: true, tints: rose }, { piece: 'arch', x: 8.35, tints: pale }, { piece: 'plain3', x: 16.7, tints: ochre }], views: [{ from: [0.1, 0.2, 1], aim: [0, 3.2, 2], fit: 24, wide: 46 }, { from: [0.2, 0.06, 1], aim: [8.35, 3, 3], fit: 9, wide: 20 }, { from: [-0.2, 0.1, 1], aim: [-8.35, 2, 3], fit: 9, wide: 20 }, { from: [0.1, 0.8, -1], aim: [0, 3, 0], fit: 26, wide: 48 }], people: [[8.2, 1, 0.2], [-8.2, 6, 3]] },
    { name: 'A street of joined houses', r: 46, put: [
      { piece: 'end', x: -57.45, flip: true, tints: pale }, { piece: 'plain', x: -45.35, tints: sand }, { of: 'thermopolium', piece: 'row', x: -34.75, tints: rose }, { piece: 'plain3', x: -24.15, tints: cream }, { of: 'insula', piece: 'row', x: -12.05, tints: ochre }, { piece: 'plain', x: 0.05, flip: true, tints: straw }, { piece: 'stair', x: 12.15, tints: blush }, { of: 'fullonica', piece: 'row', x: 22.75, tints: pale }, { piece: 'plain', x: 33.35, tints: clay }, { piece: 'corner', x: 45.4, tints: sand },
      { piece: 'plain3', x: 45.4, z: -12.05, yaw: N / 2, tints: rose }, { piece: 'end', x: 45.4, z: -24.15, yaw: N / 2, tints: cream }],
      views: [{ from: [0.3, 0.2, 1], aim: [2, 4, 0], fit: 44, wide: 96 }, { from: [1, 0.3, 0.8], aim: [40, 3.5, -3], fit: 30, wide: 52 }, { from: [-0.2, 0.7, -1], aim: [0, 3, 0], fit: 46, wide: 100 }, { from: [-1, 0.14, 0.5], aim: [-24, 4, 2], fit: 24, wide: 50 }],
      people: [[-45, 7, 0.4], [-34.6, 6.4, 3], [-20, 7, 1.4], [0, 7.4, -1.5], [10, 7, 0.5], [22, 7.4, 3], [47.4, 6.6, 3.1], [52, -8, 1.6]] },
    { name: 'Down a slope', r: 36, put: [...slopes.flatMap(([n, piece, x, i]) => [{ piece: `base12_${n}`, x }, { piece, x, y: n * STEP, tints: t[i] }]),
      { piece: 'end', x: -12.1, flip: true, y: 2.6, tints: blush }, { piece: 'base12_4', x: -12.1 }, { piece: 'arch', x: 32.55, tints: sand }, { piece: 'base9_1', x: 39.4 }, { of: 'thermopolium', piece: 'row', x: 39.4, y: STEP, flip: true, tints: clay }, { piece: 'gate', x: 46.25, tints: pale }, { piece: 'plain', x: 54.6, tints: sand }, ...[0, 1, 2, 3].map((i) => ({ piece: 'retain', x: -4.54 + 3.025 * i, z: -7.4, yaw: N }))],
      views: [{ from: [0.45, 0.22, 1], aim: [17, 3.6, 0], fit: 50, wide: 82 }, { from: [0.75, 0.2, 1], aim: [3, 2.4, 4], fit: 17, wide: 34 }, { from: [1, 0.13, 0.55], aim: [16, 3.2, 3], fit: 22, wide: 44 }, { from: [0.2, 0.7, -1], aim: [18, 2, 0], fit: 50, wide: 80 }],
      people: [[-3, 5.4, 0.4, 2.6], [3.35, 5.5, 1.5, 1.52], [8, 7.6, -1.4], [21, 5.2, 0.3, 1.3], [32.5, 2.2, 0.1], [40, 7.2, 3]] },
  ],
  signs: { plain3: [{ text: 'CENACVLVM LOCATVR', x: -1.25, y: 3.0, z: 4.34, w: 1.7, h: 0.36, ink: '#8f2018', ground: '#f0dcb4' }] },
  boxes: {
    plain: [block(0, 0.85, 12.1, 6.9, 8), ...yard(1, 0, -2, 2.3, 6.05), block(-0.9, 4.62, 1.9, 0.44, 0.52)],
    stair: [block(0, 0.85, 12.1, 6.9, 8), ...yard(0, 6.05, 2.4, -6.05, -2.3), block(-1.9, 4.82, 4.9, 1.04, 3.2), block(1.55, 4.83, 1.6, 1.05, 5.1, 3.1)],
    plain3: [block(0, 0.85, 12.1, 6.9, 10.8), ...yard(1, 0, -2, 2.3, 6.05), block(0.4, 4.62, 1.5, 0.44, 0.52), block(0, 4.46, 12.1, 0.32, 9.5, 6.5), block(0.5, 4.78, 2, 0.95, 5.1, 3.9)],
    end: [block(-0.175, 0.85, 11.75, 6.9, 8), ...yard(0, 5.7, 2.4, -6.05, -2.3), block(1.2, 4.62, 1.9, 0.44, 0.52)],
    corner: [block(-0.85, 0.85, 10.3, 6.9, 8), block(0.85, -4.3, 6.9, 3.4, 8), block(-5.88, -4.3, 0.24, 3.4, 2.2), block(-4.18, -5.88, 3.16, 0.24, 2.2), block(1.9, 4.92, 0.72, 0.56, 1), block(4.78, 0.4, 0.95, 2.2, 5.1, 3.9)],
    ...each((w, n) => { const { h, x0, x1, from } = flight(w, n); return n === 1 ? [block(0, -0.3, w, 11.4, h), block((x0 - w / 2) / 2, 5.7, x0 + w / 2, 0.6, h), block((x1 + w / 2) / 2, 5.7, w / 2 - x1, 0.6, h)] : [block(0, -0.5, w, 11, h), block((from - w / 2) / 2, 5.5, from + w / 2, 1, h), block((from - w / 2) / 2, 5.85, from + w / 2, 0.28, h + 0.52, h)] }),
    retain: [block(0, -0.2, 3.025, 0.9, 2.74), block(0, 0.5, 0.72, 0.7, 2.2)],
    gate: [block(-1.8, 3.7, 1.02, 0.5, 3.1), block(1.8, 3.7, 1.02, 0.5, 3.1)],
    arch: [block(-1.93, 2.45, 0.75, 2.6, 4.35), block(1.93, 2.45, 0.75, 2.6, 4.35), block(0, 2.45, 4.6, 2.6, 7, 4.35)],
  },
  doors: { plain: [[-3.3, 5], [4.3, 5]], stair: [[3.4, 5]], plain3: [[2.7, 5], [-4.4, 5]], end: [[-3.4, 5], [6.6, -0.05]], corner: [[-3.2, 5], [5, 0.2], [5, -4.6]], gate: [[0, 5]], arch: [[0, 5]] },
  floor: each(climb), // the height above the base's own ground at (u, v); where the bank is higher, the bank wins
}
