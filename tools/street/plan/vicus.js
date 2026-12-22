// The joined houses, their corners and row ends, the bases for sloping plots, a retaining wall, a gate and an arch. Metres, front at +z.
//
// JOINS. `plain`, `plainb`, `stair` and `plain3` have blind party walls on both sides, at u = +/-6.05: put centres 12.1 m apart (or half the sum of the two plots' widths).
//   `end` has its party wall on the left and its free, windowed side on the right; `flip` swaps them.
//   `corner` has party walls on the left and at the back, fronts at +z and +x. Its neighbour down the side street stands behind it, turned a quarter (yaw + PI / 2),
//   centre 6 + 6.05 m back. With `flip` the side front looks to -x and that neighbour turns the other way.
//   Fronts stand at v = 4.3, like the 9 m row units; the insula's row is at 4.4 and the thermopolium's at 4.0.
//   Eaves: 6.7 for two storeys, 9.45 for `plain3`. The roof steps there, and beside the insula's row (12.4). The lower roof always meets a blind wall.
//   A strip 6 cm wide reaches past our party lines to close the 5 cm the 9 m units leave free; it hides inside any other neighbour.
// SLOPES. A base's own ground is y = 0 and the house stands at its top, 0.65, 1.3, 1.95 or 2.6 up. Never stretch a base: it sinks into the bank.
//   The 0.65 m base has steps straight down to the street and suits any house listed. Higher ones have steps along the front, against the house, falling to the right:
//   no door may stand over them. `pairs` says which house may stand on which base and how each is turned; onSlope() reads it. Nothing else is allowed.
//   The higher bases are closed to walkers: a walk 1.7 m deep is lost on a 1 m grid. Visitors stand at the foot of the steps.
//   Homes on the higher bases take a `rail`; shops go without, so that the counter shows. Yard gates at the back are only to look at.
// RETAINING WALL. For the back or side of a single house plot only; terraces, ramps and public stairs are the `scalae` pieces. `retain` is 3.025 m long, bank behind it (-z), buttress on the low side: 3 make 9.1 m, 4 make 12.1. For other lengths let them overlap and
//   set every second one 6 cm back and 3 cm lower. Put its top at the upper ground and let the rest sink.
// JOINERS. `gate` and `arch` fill a gap of 4.6 m between two plots. Put them on the same line as the houses (same v); they reach 0.37 m into the walls on both sides.
// FLANKS. Things to hang on a blank party wall where a row ends or steps down. See `flanks` for the wall each one needs.
//   The wall is the piece's plane x = 0 and it grows to +x. On a unit: x = its half width + 0.01, z = the middle of its wall (`flankAt`), y = the unit's own ground, `flip` for the left side.
//   They stand up to 7 cm clear of the wall, over the patches the houses carry. Give a flank the tints of its unit: `flankwindows` shows wall plaster and shutters. One or two to a wall, never two that overlap. The wall must be free: no neighbour within 1.5 m.
// WASHING LINES. `line5`, `line65`, `line8` span 5, 6.5 and 8 m from wall to wall along x, y = the highest ground under it. Rope ends 5.3 up, no cloth under 3.6. Nothing solid.
//   Each end may sink up to 0.4 m into a wall or stop short by 5 cm. Keep the ends off windows and under the eaves (6.7 on two storeys).
const N = Math.PI
// high, deep: the wall it needs, above the unit's ground and along it; drop: how far the ground may fall below the unit's ground; out: how far it stands out; solid: closed to walkers.
export const flanks = {
  flankvine: { high: 5.6, deep: 6.8, drop: 1.3, out: 0.5, solid: false },
  flanknotice: { high: 4.7, deep: 5.8, drop: 9, out: 0.35, solid: false },
  flankwindows: { high: 6, deep: 5.4, drop: 9, out: 0.27, solid: false },
  flankstore: { high: 4.2, deep: 5.8, drop: 1.3, out: 1.2, solid: true },
}
// Where the flank hangs on each unit: [half width + 0.01, z of its middle].
export const flankAt = { plain: [6.06, 0.85], plainb: [6.06, 0.85], stair: [6.06, 0.85], plain3: [6.06, 0.85], 'taberna/fish': [4.51, 0.85], 'taberna/herbs': [4.51, 0.85], 'taberna/books': [4.51, 0.85], 'thermopolium/row': [4.51, -0.65],
  'insula/row': [6.01, -0.5], 'fullonica/row': Object.assign([4.51, 1.15], { not: ['flankvine', 'flanknotice'] }), 'bakery/row': Object.assign([4.51, 1.2], { not: ['flankvine'] }) }
// `not`: the flanks that don't fit there; every other unit takes all four. Both sides of a unit are alike.
//   fullonica/row: 6.2 m deep and only 4.4 high, except for the back 3 m, which reach 6.8. bakery/row: 6.2 m deep, so the vine's ends would hang past the corners.
//   horreum/oil is left out: a buttress 0.3 m thick in the middle of the wall, a tile course at 3.3 and two slit windows at 4.4 on both sides. None fits.
const sand = [0xe6c08c, 0xffffff, 0x7f3a2a], rose = [0xd99a7a, 0xf6e6dc, 0x2f7f8c], cream = [0xf0dcb4, 0xffffff, 0xb9812f], ochre = [0xdba858, 0xf2ddd0, 0x6f3038], pale = [0xf2e2c4, 0xf4e4d8, 0x5f7a4a], straw = [0xe9cfa6, 0xeedccc, 0x2f5f86], clay = [0xcf8f6a, 0xffffff, 0xd8b06a], blush = [0xe8b98c, 0xf2ddd0, 0x9a4a30]
export const STEP = 0.65, TREAD = 0.3, LANE = 1.55
export const WIDTHS = { 9: 9.1, 12: 12.1, 14: 14 }
// Which house may stand on which base: { width of the base, 1 to 4: how the base may be turned }. 0: base and house both flipped or both not. 1: only one of the two flipped.
// A number left out, or a house left out, is not allowed: a door, a counter or an open bay would stand over the steps, or a side door over the drop.
export const pairs = {
  plain: { width: 12, rail: true, 1: [0, 1], 2: [0], 3: [0], 4: [0] }, plainb: { width: 12, rail: true, 1: [0, 1], 2: [0], 3: [0], 4: [0] }, plain3: { width: 12, rail: true, 1: [0, 1], 2: [0], 3: [0], 4: [0] },
  end: { width: 12, rail: true, 1: [0, 1], 2: [0], 3: [0], 4: [0] }, corner: { width: 12, rail: true, side: true, 1: [0, 1], 2: [1], 3: [1], 4: [1] }, stair: { width: 12, 1: [0] },
  'insula/row': { width: 12, 1: [0, 1] }, 'thermopolium/row': { width: 9, 1: [0, 1] }, 'bakery/row': { width: 9, 1: [0, 1] }, 'fullonica/row': { width: 9, 1: [0, 1] }, 'workshop/row': { width: 9, 1: [0, 1] },
  'insula/balcony': { width: 14, 1: [0, 1], 2: [0], 3: [0] }, 'insula/tower': { width: 14, 1: [0, 1], 2: [0] }, 'insula/low': { width: 14, 1: [0, 1], 2: [1], 3: [1], 4: [1] }, 'insula/modest': { width: 14, 1: [0, 1], 2: [0], 3: [0], 4: [0] },
  'domus/atrium': { width: 14, 1: [0, 1], 2: [0], 3: [0], 4: [0] }, 'domus/garden': { width: 14, 1: [0, 1] }, 'bakery/yard': { width: 14, 1: [0, 1] }, 'fullonica/hall': { width: 14, 1: [0, 1] }, 'fullonica/court': { width: 14, 1: [0, 1] }, 'workshop/smithy': { width: 14, 1: [0, 1] }, 'workshop/potter': { width: 14, 1: [0, 1] },
}
// Where to put things on a sloping plot. house: a key of `pairs`; high, low: the highest and lowest ground on the plot; falls: the way the street runs down, seen from the
// street ('right' or 'left'); flip: the house's own flip, if it is settled (a corner, a row end). Returns { house: { y, flip }, base, rail, side } with a piece, y and flip in each,
// and `closed`: true on the higher bases, where nobody walks on the plot and the visitor stands at the foot of the steps (`doors` of the base, turned with the base),
// or null where there is no allowed pair: then level the plot, or put another house there. base is null when the ground is flat (under 5 cm).
export const onSlope = ({ house, high, low, falls = 'right', flip }) => {
  const drop = high - low, may = pairs[house]
  if (!may || drop > 4 * STEP + 0.001) return null
  if (drop < 0.05) return { house: { y: high, flip: !!flip }, base: null, rail: null, side: null, closed: false }
  const n = Math.max(1, Math.ceil((drop - 0.001) / STEP)), turns = may[n]
  if (!turns?.length) return null
  const down = falls === 'left', free = flip === undefined, turn = free || turns.includes(+(flip !== down)) ? null : turns[0]
  const base = turn === null ? down : flip !== !!turn, own = free ? base !== !!turns[0] : flip, at = { y: high, flip: base }
  return { house: { y: high, flip: own }, base: { piece: `base${may.width}_${n}`, y: high - n * STEP, flip: base },
    rail: may.rail && n > 1 ? { piece: `rail${may.width}_${n}`, ...at } : null, side: may.side && n > 1 ? { piece: 'railside', y: high, flip: own } : null, closed: n > 1 }
}
const flight = (w, n) => { const h = n * STEP, k = n * 3; return n === 1 ? { h, k, x0: w / 2 - 3.9, x1: w / 2 - 0.9 } : { h, k, from: w / 2 - 0.75 - TREAD * (k - 1), foot: w / 2 - 0.75 } }
// Walking, for a game with 1 m cells and no step height: 0.65 m bases are open like flat ground, and the house's own doors serve. The higher ones are closed whole.
export const closed = (piece) => /^base\d+_[234]$/.test(piece)
const climb = (w, n) => { const { h, k, x0, x1, from, foot } = flight(w, n)
  return (u, v) => { if (Math.abs(u) > w / 2 || Math.abs(v) > 6) return 0
    if (n === 1) return u > x0 && u < x1 && v > 6 - TREAD * (k - 1) ? h - (h * Math.ceil((v - 6 + TREAD * (k - 1)) / TREAD)) / k : h
    return v < 6 - LANE || u < from ? h : u >= foot ? 0 : h - (h * Math.ceil((u - from) / TREAD)) / k } }
const each = (fn) => Object.fromEntries(Object.entries(WIDTHS).flatMap(([k, w]) => [1, 2, 3, 4].map((n) => [`base${k}_${n}`, fn(w, n)])))
const rails = (fn) => Object.fromEntries(Object.entries(WIDTHS).flatMap(([k, w]) => [2, 3, 4].map((n) => [`rail${k}_${n}`, fn(w, n)])))
const one = (fit, aim, wide) => [{ from: [0.55, 0.34, 1], aim, fit, wide }, { from: [-0.3, 0.1, 1], aim: Math.min(aim, 3.4), fit: fit * 0.86, wide: wide * 0.8 }, { from: [-0.6, 0.6, -1], aim: aim * 0.8, fit, wide }]
const block = (x, z, w, d, to, from = 0) => [x, z, w, d, from, to]
const yard = (left, right, gate, k0, k1) => [...(left ? [block(-5.93, -4.28, 0.24, 3.35, 2.2)] : []), ...(right ? [block(right - 0.12, -4.28, 0.24, 3.35, 2.2)] : []), block((k0 + k1) / 2, -4.08, k1 - k0, 2.95, 3.4), block(0, -5.83, 12.1, 0.24, 2.2)]
const t = [sand, rose, cream, ochre, pale, straw, clay, blush]
// The sloping street: [house, x, highest ground, lowest, tint, flip]; its lowest ground is the gallery's flat yard, so here every base shows down to its foot.
const plots = [['corner', -24.2, 2.6, 0, 3, true], ['plain', -12.1, 2.6, 0, 0], ['plain3', 0, 1.95, 0, 2], ['plainb', 12.1, 1.3, 0, 5], ['stair', 24.2, 0.65, 0, 1]]
const slope = plots.flatMap(([house, x, high, low, i, flip]) => { const q = onSlope({ house, high, low, flip }); return [{ piece: house, x, ...q.house, tints: t[i] }, ...[q.base, q.rail, q.side].filter(Boolean).map((p) => ({ x, ...p }))] })
const walls = [['thermopolium', 'row', -21, STEP, clay, ['flankvine']], ['taberna', 'fish', -7, 0, sand, ['flanknotice']], [null, 'plain', 7, 0, cream, ['flankwindows']], [null, 'plain3', 21, 0, ochre, ['flankstore']]]
export default {
  r: 13,
  views: one(16.5, 3.8, 34),
  kinds: [
    { name: 'A plain house, two storeys', put: [{ piece: 'plain', tints: sand }], people: [[-2.9, 5.8, 0.4], [1.2, 6.6, -0.5]] },
    { name: 'The other plain house', put: [{ piece: 'plainb', tints: straw }], people: [[-0.6, 6, 0.4]] },
    { name: 'With its stairs outside', put: [{ piece: 'stair', tints: rose }], people: [[3.6, 6.2, 0.3]] },
    { name: 'A plain house, three storeys', put: [{ piece: 'plain3', tints: cream }], views: one(17, 5, 36), people: [[0.9, 6.2, 0.3]] },
    { name: 'A street corner', put: [{ piece: 'corner', tints: ochre }], views: [{ from: [0.8, 0.34, 1], aim: 3.6, fit: 17, wide: 34 }, { from: [0.15, 0.08, 1], aim: 2.6, fit: 11, wide: 24 }, { from: [-0.8, 0.75, -1], aim: 3, fit: 17, wide: 34 }], people: [[2.2, 6.2, 3.1], [6.2, 0.4, 1.6]] },
    { name: 'The end of a row', put: [{ piece: 'end', tints: pale }], views: [{ from: [0.9, 0.34, 1], aim: 3.6, fit: 17, wide: 34 }, { from: [0.1, 0.1, 1], aim: 3.4, fit: 14, wide: 28 }, { from: [0.7, 0.6, -1], aim: 3, fit: 17, wide: 34 }], people: [[-3, 6, 0.3], [7, 0.6, 1.5]] },
    { name: 'The bases, 0.65 to 2.6 m', r: 30, put: [...[1, 2, 3, 4].map((n) => ({ piece: `base9_${n}`, x: -21 + 10.6 * (n - 1), z: 8 })), { piece: 'base12_4', x: -14, z: -9 }, { piece: 'base14_3', x: 2, z: -9 }], views: [{ from: [0.4, 0.45, 1], aim: [-5, 0, 2], fit: 40, wide: 56 }, { from: [0.7, 0.35, 1], aim: [11, 1.2, 11], fit: 12, wide: 24 }], people: [[8.4, 12.6, 0, 2.6], [14, 15, -1.5]] },
    { name: 'Retaining wall', r: 9, put: [0, 1, 2, 3].map((i) => ({ piece: 'retain', x: -4.5375 + 3.025 * i })), views: [{ from: [0.5, 0.25, 1], aim: 1.2, fit: 13, wide: 24 }, { from: [-0.4, 0.6, -1], aim: 1.2, fit: 13, wide: 24 }], people: [[1.5, 2.4, 0.3]] },
    { name: 'A gate and an arch', r: 24, put: [{ piece: 'plain', x: -16.7, tints: sand }, { piece: 'gate', x: -8.35, tints: cream }, { piece: 'plain', x: 0, flip: true, tints: rose }, { piece: 'arch', x: 8.35, tints: pale }, { piece: 'plain3', x: 16.7, tints: ochre }], views: [{ from: [0.1, 0.2, 1], aim: [0, 3.2, 2], fit: 24, wide: 46 }, { from: [0.2, 0.06, 1], aim: [8.35, 3, 3], fit: 9, wide: 20 }, { from: [-0.2, 0.1, 1], aim: [-8.35, 2, 3], fit: 9, wide: 20 }, { from: [0.1, 0.8, -1], aim: [0, 3, 0], fit: 26, wide: 48 }], people: [[8.2, 1, 0.2], [-8.2, 6, 3]] },
    { name: 'A street of joined houses', r: 46, put: [
      { piece: 'end', x: -57.45, flip: true, tints: pale }, { piece: 'plain', x: -45.35, tints: sand }, { of: 'thermopolium', piece: 'row', x: -34.75, tints: rose }, { piece: 'plain3', x: -24.15, tints: cream }, { of: 'insula', piece: 'row', x: -12.05, tints: ochre }, { piece: 'plainb', x: 0.05, flip: true, tints: straw }, { piece: 'stair', x: 12.15, tints: blush }, { of: 'fullonica', piece: 'row', x: 22.75, tints: pale }, { piece: 'plainb', x: 33.35, tints: clay }, { piece: 'corner', x: 45.4, tints: sand },
      { piece: 'plain3', x: 45.4, z: -12.05, yaw: N / 2, tints: rose }, { piece: 'end', x: 45.4, z: -24.15, yaw: N / 2, tints: cream }],
      views: [{ from: [0.3, 0.2, 1], aim: [2, 4, 0], fit: 44, wide: 96 }, { from: [1, 0.3, 0.8], aim: [40, 3.5, -3], fit: 30, wide: 52 }, { from: [-0.2, 0.7, -1], aim: [0, 3, 0], fit: 46, wide: 100 }, { from: [-1, 0.14, 0.5], aim: [-24, 4, 2], fit: 24, wide: 50 }],
      people: [[-45, 7, 0.4], [-34.6, 6.4, 3], [-20, 7, 1.4], [0, 7.4, -1.5], [10, 7, 0.5], [22, 7.4, 3], [47.4, 6.6, 3.1], [52, -8, 1.6]] },
    { name: 'Down a slope', r: 42, put: [...slope, { piece: 'arch', x: 32.55, tints: sand }, { piece: 'base9_1', x: 39.4 }, { of: 'thermopolium', piece: 'row', x: 39.4, y: STEP, tints: clay }, { piece: 'gate', x: 46.25, tints: pale }, { piece: 'end', x: 54.6, tints: blush }],
      views: [{ from: [0.45, 0.22, 1], aim: [8, 3.6, 0], fit: 50, wide: 92 }, { from: [0.75, 0.25, 1], aim: [-9, 2.6, 4], fit: 17, wide: 34 }, { from: [1, 0.13, 0.55], aim: [6, 3.2, 3], fit: 22, wide: 44 }, { from: [-1, 0.25, 0.8], aim: [-25, 3.4, 1], fit: 19, wide: 40 }],
      people: [[-6.5, 6.7, 2.6], [5.6, 6.7, 3.4], [-1, 8.2, -1.4], [27.6, 5.1, 0.3, 0.65], [32.5, 2.2, 0.1], [39.4, 5.3, 3, 0.65]] },
    { name: 'Things for a blank side wall', r: 40, put: walls.flatMap(([of, piece, z, y, tints, hang]) => { const at = flankAt[of ? `${of}/${piece}` : piece]; return [...(y ? [{ piece: 'base9_1', x: -4.51, z }] : []), { ...(of ? { of } : {}), piece, x: -at[0], z, y, tints }, ...hang.map((h) => ({ piece: h, x: 0, z: z + at[1], y, tints }))] }),
      views: [{ from: [1, 0.1, 0.25], aim: [0, 3.4, 0], fit: 40, wide: 62 }, ...walls.map(([, , z]) => ({ from: [1, 0.1, 0.35], aim: [0, 3, z + 0.7], fit: 11, wide: 22 }))], people: [[2, -20, 1.6], [2.4, -5.5, 1.6], [2, 10, 1.6], [3, 25, 1.6]] },
    { name: 'Washing across a street', r: 24, put: [{ piece: 'plain', x: -6.05, z: -4, yaw: N / 2, tints: sand }, { piece: 'plainb', x: 9.05, z: -4, yaw: -N / 2, tints: rose }, { piece: 'line65', x: 1.5, z: -7.5, tints: [0xcf6a4a, 0xffffff, 0xe0b04a] }].concat([['line65', 1.5, -1, [0x6f9aa0, 0xffffff, 0xb5402c]], ['line5', 14, 8, clay], ['line8', 14, 11, [0xd98a5a, 0xffffff, 0x2f7f8c]]].map(([piece, x, z, tints]) => ({ piece, x, z, tints }))), views: [{ from: [0.1, 0.1, 1], aim: [2, 3.4, -4], fit: 16, wide: 34 }, { from: [0.2, 0.05, 1], aim: [14, 4.4, 9], fit: 9, wide: 18 }], people: [[1.6, 2, 0.2]] },
  ],
  signs: {
    // each on whitewash of its own, over the bars that stand for writing where signs aren't drawn
    flanknotice: [
      { text: 'GLADIATORVM·PARIA·XX', x: 0.12, y: 3.08, z: 0.76, w: 3.74, h: 0.44, yaw: N / 2, ink: '#a52a1c', ground: '#f7efd9' },
      { text: 'PVGNABVNT·IN·FORO', x: 0.12, y: 2.62, z: 1.05, w: 2.9, h: 0.27, yaw: N / 2, ink: '#3a2a24', ground: '#f7efd9' },
      { text: 'VENATIO·ERIT', x: 0.12, y: 2.18, z: 1.56, w: 2, h: 0.27, yaw: N / 2, ink: '#a52a1c', ground: '#f7efd9' },
      { text: 'L·OPPIVM\nAED·OVF', x: 0.12, y: 4.02, z: -1.5, w: 1.8, h: 0.68, yaw: N / 2, ink: '#a52a1c', ground: '#f7efd9' }],
    plain3: [{ text: 'CENACVLVM LOCATVR', x: -1.35, y: 3.1, z: 4.34, w: 1.6, h: 0.36, ink: '#8f2018', ground: '#f0dcb4' }] },
  boxes: {
    flankstore: [block(0.55, 0.2, 1.1, 4, 3)],
    plain: [block(0, 0.85, 12.1, 6.9, 8), ...yard(1, 0, -2, 2.3, 6.05), block(-5.15, 4.51, 1.4, 0.42, 0.52)],
    plainb: [block(0, 0.85, 12.1, 6.9, 8), ...yard(0, 6.05, 2.4, -6.05, -2.3), block(-1.6, 4.73, 2.8, 0.86, 5.1, 3.9)],
    stair: [block(0, 0.85, 12.1, 6.9, 8), ...yard(0, 6.05, 2.4, -6.05, -2.3), block(-1.9, 4.74, 4.9, 0.88, 3.2), block(1.55, 4.75, 1.6, 0.9, 5.1, 3.1)],
    plain3: [block(0, 0.85, 12.1, 6.9, 10.8), ...yard(1, 0, -2, 2.3, 6.05), block(-5.1, 4.51, 1.4, 0.42, 0.52), block(0, 4.46, 12.1, 0.32, 9.5, 6.5), block(0.5, 4.78, 2, 0.95, 5.1, 3.9)],
    end: [block(-0.175, 0.85, 11.75, 6.9, 8), ...yard(0, 5.7, 2.4, -6.05, -2.3), block(-5.2, 4.51, 1.4, 0.42, 0.52)],
    corner: [block(-0.85, 0.85, 10.3, 6.9, 8), block(0.85, -4.3, 6.9, 3.4, 8), block(-5.88, -4.3, 0.24, 3.4, 2.2), block(-4.18, -5.88, 3.16, 0.24, 2.2), block(2.2, 4.44, 0.72, 0.28, 1.1), block(4.78, 0.4, 0.95, 2.2, 5.1, 3.9)],
    // for the camera, not for walking (see `closed`); they stop 0.5 m short of the steps
    ...each((w, n) => { const { h, x0, x1, from } = flight(w, n), G = 0.5; return n === 1 ? [block(0, -0.8, w, 10.4, h), block((x0 - G - w / 2) / 2, 5.2, x0 - G + w / 2, 1.6, h), block((x1 + G + w / 2) / 2, 5.2, w / 2 - x1 - G, 1.6, h)] : [block(0, -LANE / 2, w, 12 - LANE, h), block((from - G - w / 2) / 2, 6 - LANE / 2, from - G + w / 2, LANE, h)] }),
    ...rails((w, n) => { const { from } = flight(w, n); return [block((from - w / 2) / 2, 5.93, from + w / 2, 0.09, 1)] }), railside: [block(5.93, 0, 0.09, 12, 1)],
    retain: [block(0, -0.2, 3.025, 0.9, 2.74), block(0, 0.5, 0.72, 0.7, 2.2)],
    gate: [block(-1.63, 3.7, 1.36, 0.5, 3.1), block(1.63, 3.7, 1.36, 0.5, 3.1)],
    arch: [block(-1.93, 2.45, 0.75, 2.6, 4.35), block(1.93, 2.45, 0.75, 2.6, 4.35), block(0, 2.45, 4.6, 2.6, 7, 4.35)],
  },
  doors: { ...Object.fromEntries(Object.entries(each((w, n) => (n > 1 ? [[w / 2 - 0.45, 6.6]] : null))).filter(([, d]) => d)), plain: [[-3.3, 5], [0.9, 5]], plainb: [[-1, 5], [-4.5, 5]], stair: [[3.4, 5]], plain3: [[0.6, 5], [-3.2, 5]], end: [[-3.4, 5], [0.9, 5]], corner: [[-0.55, 5], [5, 0.2], [5, -4.6]], gate: [[0, 5]], arch: [[0, 5]] }, // the upper door of `stair` is only to look at
  floor: each(climb), // the height above the base's own ground at (u, v); where the bank is higher, the bank wins
}
