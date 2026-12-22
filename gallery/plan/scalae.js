// Stairs, landings, cart ramps, terrace walls and cliffs for the hills. Metres.
//
// WHICH END IS LOW. In every piece the low side is the front (+z) and the high side the back (-z). y = 0 is the ground at the foot.
//   You climb towards -z: a stair's foot is at v = +depth / 2, its top at v = -depth / 2. A wall shows its face to +z and holds up the ground behind it.
//   Stairs, landings and ramps are centred on x = z = 0. A terrace wall has its FACE on z = 0 and reaches 1.8 back; a corner has its origin where the two faces cross.
// HOW TO CHAIN. chain(start, list) puts pieces end to end and returns what to draw. `joins` holds each piece's two ends.
//   Stairs and ramps run from the foot up; walls run from left to right as you look at their face.
//   A flight may follow a flight; a landing about every 12 steps. `post` (one each side, at u = +/-(clear width / 2 + 0.2)) finishes a foot.
//   `turn3`, `turn5`, `cartCorner` and `cartTurn` go to the right on the way up; flip them to go left.
// HEIGHTS. Everything rises in steps of 0.65, or 0.1625 a stair step. Paving lies 3 cm over the nominal height (`lift`), so ground at that height doesn't show through.
//   Sides of stairs reach 2.6 below their foot, those of ramps 3.25, terrace walls 0.5: enough to stand free in front of a wall of 3.9.
// WALKING. slope[piece](u, v): the smooth height to walk on. floor[piece](u, v): the real steps. They differ by 8 cm at most, and floor = foot + round(rise / 0.1625) * 0.1625.
//   Both give null off the piece. `lines` has the same as numbers: clear width, the middle line with heights, steps.
// WALLS. h is the height of the ground they hold up. A cap 1.8 deep, 0.16 higher than that ground, hides the bank behind the face. Nobody walks on it.
//   `pier_n` (1.0 wide) is the finished end, and covers a bend of up to 30 degrees, or a change of height (take the higher one). At a stair the wall simply ends at its outer side.
//   `parapet` pieces stand on any wall: put them at y = the wall's h. `ledge` is a paved walk 1.6 deep behind the cap, for where the bank only comes up further back.
const N = Math.PI
export const size = { step: 0.65, riser: 0.1625, tread: 0.4, lift: 0.03, side: 0.4, rail: 0.65, cap: 1.8, lip: 0.16, foot: 0.5, deep: 2.6, rampDeep: 3.25, broad: 5, narrow: 3, landing: 2.4, cart: 4.6, corner: 6.6, turnDeep: 7.5, ledge: 1.6, cliff: 9.75, cliffWidth: 6 }
const S = size
export const flights = Object.fromEntries([[3, 12], [3, 8], [5, 12], [5, 8]].map(([w, n]) => [`stair${w}_${n}`, { w, n, h: n * S.riser, d: n * S.tread }]))
export const landings = { land3: { w: 3, d: S.landing }, land5: { w: 5, d: S.landing }, open3: { w: 3, d: S.landing, open: true }, open5: { w: 5, d: S.landing, open: true }, turn3: { w: 3, d: 3, turn: true }, turn5: { w: 5, d: 5, turn: true } }
export const ramps = { ramp8: { h: 1.3, d: 16.25 }, ramp8s: { h: 0.65, d: 8.125 }, ramp12: { h: 1.3, d: 1.3 / 0.12 }, ramp12s: { h: 0.65, d: 0.65 / 0.12 } }
export const tall = (n) => +(1.3 * n).toFixed(2)
export const LONG = [5, 10, 20], HIGH = [1, 2, 3]
const map = (o, fn) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, fn(v, k)]))
const mix = (...l) => Object.assign({}, ...l)
const each = (names, fn) => Object.fromEntries(names.flatMap((k) => HIGH.map((n) => [`${k}_${n}`, fn(n, k)])))
export const straight = mix(...['wall', 'rough'].map((k) => each(LONG.map((l) => k + l), (n, q) => ({ l: +q.slice(k.length), n }))), each(['drain'], (n) => ({ l: 5, n })), { niche_2: { l: 5, n: 2 }, niche_3: { l: 5, n: 3 }, vine_2: { l: 5, n: 2 }, vine_3: { l: 5, n: 3 } })
const HC = S.corner / 2, HT = S.turnDeep / 2, LANE = S.cart / 2 + S.side // half a ramp's full width

// The two ends of each piece: [u, v, y, turn]. `turn` is added to the yaw of what follows.
export const joins = mix(
  map(flights, ({ h, d }) => [[0, d / 2, 0], [0, -d / 2, h, 0]]), map(ramps, ({ h, d }) => [[0, d / 2, 0], [0, -d / 2, h, 0]]),
  map(landings, ({ w, d, turn }) => [[0, d / 2, 0], turn ? [w / 2, 0, 0, -N / 2] : [0, -d / 2, 0, 0]]),
  { cartCorner: [[-(S.corner - S.cart) / 2, HC, 0], [HC, -(S.corner - S.cart) / 2, 0, -N / 2]], cartTurn: [[-LANE, HT, 0], [LANE, HT, 0, N]] },
  map(straight, ({ l }) => [[-l / 2, 0, 0], [l / 2, 0, 0, 0]]), Object.fromEntries(['parapet', 'ledge'].flatMap((k) => LONG.map((l) => [k + l, [[-l / 2, 0, 0], [l / 2, 0, 0, 0]]]))),
  each(['out'], () => [[-S.cap, 0, 0], [0, -S.cap, 0, N / 2]]), { parapetOut: [[-S.cap, 0, 0], [0, -S.cap, 0, N / 2]] },
  each(['in'], () => [[0, 0, 0], [0, 0, 0, -N / 2]]), { parapetIn: [[0, 0, 0], [0, 0, 0, -N / 2]] }, each(['pier'], () => [[0, 0, 0], [0, 0, 0, 0]]),
  Object.fromEntries(['cliffA', 'cliffB', 'cliffC', 'cliffEnd'].map((k) => [k, [[-3, 0, 0], [3, 0, 0, 0]]])),
)
// start: { x, z, y, yaw }. list: names, or [name, { flip, bend, tints }]. `bend` turns the line at a pier (radians, plus = away from you).
export function chain(start, list) {
  let { x = 0, z = 0, y = 0, yaw = 0 } = start
  const put = list.map((q) => {
    const [piece, o = {}] = [].concat(q), [a, c] = joins[piece], f = o.flip ? -1 : 1, bend = o.bend || 0
    const spin = yaw + bend / 2, C = Math.cos(spin), Z = Math.sin(spin), at = (u, v) => [u * f * C + v * Z, -u * f * Z + v * C]
    const p = at(a[0], a[1]), e = at(c[0], c[1]), X = x - p[0], W = z - p[1], one = { piece, x: X, z: W, y: y - a[2], yaw: spin, ...(o.flip && { flip: true }), ...(o.tints && { tints: o.tints }) }
    x = X + e[0]; z = W + e[1]; y += c[2] - a[2]; yaw += c[3] * f + bend
    return one
  })
  put.end = { x, z, y, yaw }
  return put
}
// ------------------------------------------------------------ walking
const on = (u, v, w, d) => Math.abs(u) <= w / 2 + 1e-9 && Math.abs(v) <= d / 2 + 1e-9
const L = S.lift
const cut = (u, v) => !on(u, v, S.corner, S.corner) || u + v > S.cart // the chamfer inside the bend
const level = mix(map(landings, ({ w, d }) => (u, v) => (on(u, v, w, d) ? L : null)), { cartCorner: (u, v) => (cut(u, v) ? null : L), cartTurn: (u, v) => (on(u, v, 2 * S.cart + 2 * S.side, S.turnDeep) && !(Math.abs(u) < S.side && v > HT - 1) ? L : null) },
  Object.fromEntries(LONG.map((l) => ['ledge' + l, (u, v) => (Math.abs(u) <= l / 2 && v <= -S.cap && v >= -S.cap - S.ledge ? L : null)])))
export const slope = mix(level, map(flights, ({ w, h, d }) => (u, v) => (on(u, v, w, d) ? L + h * (0.5 - v / d) : null)), map(ramps, ({ h, d }) => (u, v) => (on(u, v, S.cart, d) ? L + h * (0.5 - v / d) : null)))
const floor = mix(slope, map(flights, ({ w, n, d }) => (u, v) => (on(u, v, w, d) ? L + S.riser * Math.min(n, Math.floor((d / 2 - v) / S.tread + 0.5)) : null)))
const lines = mix(
  map(flights, ({ w, n, h, d }) => ({ width: w, steps: n, line: [[0, d / 2, 0], [0, -d / 2, h]] })), map(ramps, ({ h, d }) => ({ width: S.cart, grade: +(h / d).toFixed(3), line: [[0, d / 2, 0], [0, -d / 2, h]] })),
  map(landings, ({ w, d, turn }) => ({ width: w, landing: true, line: turn ? [[0, d / 2, 0], [0, 0, 0], [w / 2, 0, 0]] : [[0, d / 2, 0], [0, -d / 2, 0]] })),
  { cartCorner: { width: S.cart, landing: true, line: [[-1, HC, 0], [-1, -1, 0], [HC, -1, 0]] }, cartTurn: { width: S.cart, landing: true, line: [[-LANE, HT, 0], [-LANE, -0.6, 0], [0, -1.45, 0], [LANE, -0.6, 0], [LANE, HT, 0]] } })
// ------------------------------------------------------------ solid parts: [u, v, width, depth, from, to, turn]
const sides = (w, h, d, deep, n) => Array.from({ length: n }, (_, i) => i).flatMap((i) => [-1, 1].map((s) => [s * (w / 2 + S.side / 2), d / 2 - (d * (i + 0.5)) / n, S.side, d / n, (h * i) / n - deep, (h * (i + 1)) / n + S.rail]))
const ends = (w, d) => [-1, 1].flatMap((s) => [-1, 1].map((t) => [s * (w / 2 + S.side / 2), t * (d / 2 - 0.25), 0.5, 0.5, -S.deep, 0.95]))
const boxes = mix(
  map(flights, ({ w, h, d, n }) => sides(w, h, d, S.deep, n / 4)), map(ramps, ({ h, d }) => sides(S.cart, h, d, S.rampDeep, Math.round(h / 0.325))),
  map(landings, ({ w, d, open, turn }) => turn ? [[0, -w / 2 - 0.2, w + 0.8, 0.4, -S.deep, S.rail], [-w / 2 - 0.2, 0, 0.4, w, -S.deep, S.rail], ...[[-1, 1], [1, 1], [1, -1]].map(([a, c]) => [a * (w / 2 + 0.2), c * (w / 2 + 0.2), 0.5, 0.5, -S.deep, 0.95])] : [...(open ? [] : sides(w, 0, d, S.deep, 1)), ...(open ? ends(w, d) : [-1, 1].map((s) => [s * (w / 2 + S.side / 2), 0, 0.5, 0.5, -S.deep, 0.95]))]),
  { post: [[0, 0, 0.5, 0.5, -S.foot, 0.95]] },
  { cartCorner: [[-HC - 0.2, 0, 0.4, S.corner, -S.rampDeep, S.rail], [0, -HC - 0.2, S.corner + 0.8, 0.4, -S.rampDeep, S.rail], [2.44, 2.44, 2.83, 0.4, -S.rampDeep, S.rail, N / 4]] },
  { cartTurn: [[0, -HT - 0.2, 4 * LANE, 0.4, -S.rampDeep, S.rail], ...[-1, 1].map((s) => [s * (2 * LANE - 0.2), 0, 0.4, S.turnDeep, -S.rampDeep, S.rail]), [0, HT - 0.5, 0.8, 1, -S.rampDeep, 1.05]] },
  map(straight, ({ l, n }) => [[0, -S.cap / 2, l, S.cap, -S.foot, tall(n) + S.lip]]),
  each(['out'], (n) => [[-0.9, -0.9, S.cap, S.cap, -S.foot, tall(n) + S.lip]]), each(['in'], (n) => [[0.9, -0.9, S.cap, S.cap, -S.foot, tall(n) + S.lip], [0, 0, 0.7, 0.7, -S.foot, tall(n) + 0.35]]), each(['pier'], (n) => [[0, -0.86, 1, 2.08, -S.foot, tall(n) + 0.45]]),
  Object.fromEntries(LONG.map((l) => ['parapet' + l, [[0, -0.24, l, 0.4, 0, 0.95]]])), { parapetOut: [[-0.9, -0.24, 1.8, 0.4, 0, 0.95], [-0.24, -0.9, 0.4, 1.8, 0, 0.95]], parapetIn: [[0.2, -0.2, 0.5, 0.5, 0, 1.05]] },
  { shrine: [[0, -0.05, 1.7, 0.9, 0, 2.9], [0, 0.75, 0.62, 0.5, 0, 0.85]], fountain: [[0, 0, 2.2, 1.7, 0, 0.85], [0, -0.68, 2.2, 0.36, 0, 2.2]], stall: [[0, -0.05, 3.2, 1.7, 0, 2.9]] },
  Object.fromEntries(['cliffA', 'cliffB', 'cliffC', 'cliffEnd'].map((k) => [k, [[k === 'cliffEnd' ? -0.9 : 0, -1.2, k === 'cliffEnd' ? 4.2 : 6, 3, -1, k === 'cliffEnd' ? 7 : S.cliff]]])),
)
// ------------------------------------------------------------ the gallery
const view = (from, aim, fit, wide) => ({ from, aim, fit, wide })
const long = [...chain({ z: 9.4 }, ['stair5_8', 'land5', 'stair5_12', 'open5']), ...[-1, 1].map((s) => ({ piece: 'post', x: s * 2.7, z: 9.4 }))]
const small = [...chain({ x: 11, z: 9 }, ['stair3_12', 'turn3', 'stair3_8', 'open3']), ...[-1, 1].map((s) => ({ piece: 'post', x: 11 + s * 1.7, z: 9 }))]

export default {
  r: 12,
  views: [view([0.45, 0.32, 1], 1.4, 15, 30)],
  kinds: [
    { name: 'Stairs: broad with a landing, narrow with a turn', r: 18, put: [...long, ...small].map((q) => ({ ...q, x: q.x - 6 })), views: [view([0.35, 0.36, 1], [1, 1.2, 3], 20, 34), view([-0.05, 0.22, 1], [-6, 1.6, 4], 9, 20), view([0.9, 0.5, -0.5], [2, 1.4, 2], 20, 34)], people: [[-5, 11.2, 0.4], [-6.6, 4.9, N, 1.35], [4.4, 6, 0.3, 1.3]] },
    { name: 'Terrace walls, 1.3, 2.6 and 3.9 m', r: 22, put: [
      ...chain({ x: -17, z: 6 }, ['pier_1', 'wall5_1', 'wall10_1', ['pier_1', { bend: 0.35 }], 'rough5_1', 'out_1', 'rough5_1', 'pier_1']),
      ...chain({ x: -17, z: -4 }, ['pier_2', 'rough5_2', 'in_2', 'wall5_2', 'out_2', 'niche_2', 'drain_2', 'pier_2']), ...chain({ x: -17, z: -14 }, ['pier_3', 'wall10_3', 'rough10_3', 'niche_3', 'pier_3']),
      ...chain({ x: -17, z: -14, y: 3.9 }, ['parapet10', 'parapet10', 'parapet5'])],
      views: [view([0.2, 0.42, 1], [-3, 1.4, -3], 32, 44), view([0.35, 0.2, 1], [-12, 1.4, -3], 13, 26), view([0.3, 0.6, -1], [-3, 1, -3], 32, 44)], people: [[-10, 8, 0.3], [-13.6, 0.4, 2.6], [-2, -11, 0.4]] },
  ],
  boxes, floor, lines,
  doors: { fountain: [[0, 1.7]], shrine: [[0, 1.8]], stall: [[0, 1.7]] },
}
