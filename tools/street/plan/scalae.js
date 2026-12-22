// Stairs, landings, cart ramps, terrace walls and cliffs for the hills. Metres.
//
// WHICH END IS LOW. In every piece the low side is the front (+z) and the high side the back (-z). y = 0 is the ground at the foot.
//   You climb towards -z: a stair's foot is at v = +depth / 2, its top at v = -depth / 2. A wall shows its face to +z and holds up the ground behind it.
//   Stairs, landings and ramps are centred on x = z = 0. A terrace wall has its FACE on z = 0 and reaches 1.8 back; a corner has its origin where the two faces cross.
// HOW TO CHAIN. chain(start, list) puts pieces end to end and returns what to draw. `joins` holds each piece's two ends.
//   Stairs and ramps run from the foot up; walls run from left to right as you look at their face.
//   A flight may follow a flight; a landing about every 12 steps. `foot3`, `foot5` go before a flight or landing: four steps, 0.65 up, wider towards the ground, open on three sides.
//   `open3`, `open5` have no side walls: only for a gap in a terrace wall, where the wall's caps stand against both sides.
//   `post` (one each side, at u = +/-(clear width / 2 + 0.2)) finishes a foot; `postLamp` has a lamp on it.
//   `turn3`, `turn5`, `cartCorner` and `cartTurn` go to the right on the way up; flip them to go left. `cartWay` is 5 m of level road.
// HEIGHTS. Everything rises in steps of 0.65, or 0.1625 a stair step. Paving lies 3 cm over the nominal height (`lift`), so ground at that height doesn't show through.
//   Stairs, `land` and `turn` reach 2.6 below their own y = 0, ramps 3.25, `open` 4.4, terrace walls 0.5. So a stair may stand free in front of a wall of 3.9 if it ends in an `open` landing;
//   any other landing may be at most 2.6 over the ground beside it. Beds under paving lie 1.5 cm over the nominal height; keep the ground lower all the same.
// WALKING. slope[piece](u, v): the smooth height to walk on. floor[piece](u, v): the real steps. They differ by 8 cm at most, and floor = foot + round(rise / 0.1625) * 0.1625.
//   Both give null off the piece. `lines` has the same as numbers: clear width, the middle line with heights, steps.
// WALLS. h is the height of the ground they hold up. A cap 1.8 deep, 0.16 higher than that ground, hides the bank behind the face. Nobody walks on it: `noWalk` holds these strips.
//   `pier_n` (1.0 wide) is the finished end, and covers a bend of up to 30 degrees, or a change of height (take the higher one). At a stair the wall simply ends at its outer side.
//   `parapet` pieces stand on any wall: put them at y = the wall's h; `parapetPost` covers the notch where they bend. `ledge` is a paved walk 1.6 deep behind the cap, for where the bank only comes up further back.
const N = Math.PI
export const size = { step: 0.65, riser: 0.1625, tread: 0.4, lift: 0.03, side: 0.4, rail: 0.65, cap: 1.8, lip: 0.16, foot: 0.5, deep: 2.6, rampDeep: 3.25, broad: 5, narrow: 3, landing: 2.4, cart: 4.6, corner: 6.6, turnDeep: 7.5, ledge: 1.6, cliff: 9.75, cliffWidth: 6, open: 4.4, steps: 4 }
const S = size
export const flights = Object.fromEntries([[3, 12], [3, 8], [5, 12], [5, 8]].map(([w, n]) => [`stair${w}_${n}`, { w, n, h: n * S.riser, d: n * S.tread }]))
export const landings = { land3: { w: 3, d: S.landing }, land5: { w: 5, d: S.landing }, open3: { w: 3, d: S.landing, open: true }, open5: { w: 5, d: S.landing, open: true }, turn3: { w: 3, d: 3, turn: true }, turn5: { w: 5, d: 5, turn: true } }
export const feet = { foot3: { w: 3 }, foot5: { w: 5 } } // depth 1.6, rise 0.65
export const ramps = { ramp8: { h: 1.3, d: 16.25 }, ramp8s: { h: 0.65, d: 8.125 }, ramp12: { h: 1.3, d: 1.3 / 0.12 }, ramp12s: { h: 0.65, d: 0.65 / 0.12 }, cartWay: { h: 0, d: 5 } }
export const cliffTop = (u) => { const t = Math.max(0, Math.min(1, (u + 3.4) / 6.2)); return S.cliff - (S.cliff + 0.6) * t * t * (3 - 2 * t) } // the brow of `cliffEnd`, which falls to the ground on its right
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
  map(feet, () => [[0, 0.8, 0], [0, -0.8, S.step, 0]]), { parapetPost: [[0, 0, 0], [0, 0, 0, 0]] },
  map(landings, ({ w, d, turn }) => [[0, d / 2, 0], turn ? [w / 2, 0, 0, -N / 2] : [0, -d / 2, 0, 0]]),
  { cartCorner: [[-(S.corner - S.cart) / 2, HC, 0], [HC, -(S.corner - S.cart) / 2, 0, -N / 2]], cartTurn: [[-LANE, HT, 0], [LANE, HT, 0, N]] },
  map(straight, ({ l }) => [[-l / 2, 0, 0], [l / 2, 0, 0, 0]]), Object.fromEntries(['parapet', 'ledge'].flatMap((k) => LONG.map((l) => [k + l, [[-l / 2, 0, 0], [l / 2, 0, 0, 0]]]))),
  each(['out'], () => [[-S.cap, 0, 0], [0, -S.cap, 0, N / 2]]), { parapetOut: [[-S.cap, 0, 0], [0, -S.cap, 0, N / 2]] },
  each(['in'], () => [[0, 0, 0], [0, 0, 0, -N / 2]]), { parapetIn: [[0, 0, 0], [0, 0, 0, -N / 2]] }, each(['pier'], () => [[0, 0, 0], [0, 0, 0, 0]]),
  Object.fromEntries(['cliffA', 'cliffB', 'cliffC', 'cliffEnd'].map((k) => [k, [[-3, 0, 0], [3, 0, 0, 0]]])),
)
// Climbing pieces are entered at the foot, flipped or not. All others run from left to right along u, so a flipped one is entered at its other end;
// a flipped corner then turns the same way as an unflipped one (`out` always away from you, `in` always towards you).
const climbs = (k) => k in flights || k in landings || k in ramps || k in feet || k.startsWith('cart')
// start: { x, z, y, yaw }. list: names, or [name, { flip, bend, tints }]. `bend` turns the line at a pier (radians, plus = away from you).
export function chain(start, list) {
  let { x = 0, z = 0, y = 0, yaw = 0 } = start
  const put = list.map((q) => {
    const [piece, o = {}] = [].concat(q), back = o.flip && !climbs(piece), [a, c] = back ? [...joins[piece]].reverse() : joins[piece], f = o.flip ? -1 : 1, bend = o.bend || 0
    const turn = joins[piece][1][3], spin = yaw + bend / 2 + (back ? turn : 0), C = Math.cos(spin), Z = Math.sin(spin), at = (u, v) => [u * f * C + v * Z, -u * f * Z + v * C]
    const p = at(a[0], a[1]), e = at(c[0], c[1]), X = x - p[0], W = z - p[1], one = { piece, x: X, z: W, y: y - a[2], yaw: spin, ...(o.flip && { flip: true }), ...(o.tints && { tints: o.tints }) }
    x = X + e[0]; z = W + e[1]; y += c[2] - a[2]; yaw += turn * (back ? 1 : f) + bend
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
// The foot of a stair: how far in from its edge a point is, in treads. Its lowest step is 1.4 wider than the stair on each side.
const inward = (w, u, v) => (Math.abs(v) > 0.8 + 1e-9 || Math.abs(u) > w / 2 + S.side + 1.6 + 1e-9 ? null : Math.min((0.8 - v) / S.tread, (w / 2 + S.side + 1.6 - Math.abs(u)) / S.tread))
export const slope = mix(level, map(feet, ({ w }) => (u, v) => { const t = inward(w, u, v); return t == null ? null : L + S.riser * Math.min(4, t) }), map(flights, ({ w, h, d }) => (u, v) => (on(u, v, w, d) ? L + h * (0.5 - v / d) : null)), map(ramps, ({ h, d }) => (u, v) => (on(u, v, S.cart, d) ? L + h * (0.5 - v / d) : null)))
const floor = mix(slope, map(feet, ({ w }) => (u, v) => { const t = inward(w, u, v); return t == null ? null : L + S.riser * Math.min(4, Math.floor(t + 0.5 + 1e-9)) }), map(flights, ({ w, n, d }) => (u, v) => (on(u, v, w, d) ? L + S.riser * Math.min(n, Math.floor((d / 2 - v) / S.tread + 0.5)) : null)))
const lines = mix(
  map(flights, ({ w, n, h, d }) => ({ width: w, steps: n, line: [[0, d / 2, 0], [0, -d / 2, h]] })), map(ramps, ({ h, d }) => ({ width: S.cart, grade: +(h / d).toFixed(3), line: [[0, d / 2, 0], [0, -d / 2, h]] })),
  map(feet, ({ w }) => ({ width: w, steps: 4, line: [[0, 0.8, 0], [0, -0.8, S.step]] })),
  map(landings, ({ w, d, turn }) => ({ width: w, landing: true, line: turn ? [[0, d / 2, 0], [0, 0, 0], [w / 2, 0, 0]] : [[0, d / 2, 0], [0, -d / 2, 0]] })),
  { cartCorner: { width: S.cart, landing: true, line: [[-1, HC, 0], [-1, -1, 0], [HC, -1, 0]] }, cartTurn: { width: S.cart, landing: true, line: [[-LANE, HT, 0], [-LANE, -0.6, 0], [0, -1.45, 0], [LANE, -0.6, 0], [LANE, HT, 0]] } })
// The height of the paving at a point of the world, for a list of placed pieces; null where there is none.
export const heightAt = (put, x, z, by = floor) => put.reduce((best, q) => {
  const fn = by[q.piece]; if (!fn) return best
  const C = Math.cos(q.yaw || 0), Z = Math.sin(q.yaw || 0), dx = x - (q.x || 0), dz = z - (q.z || 0), h = fn((dx * C - dz * Z) * (q.flip ? -1 : 1), dx * Z + dz * C)
  return h == null ? best : Math.max(best ?? -1e9, h + (q.y || 0))
}, null)
const stand = (put, list) => list.map(([x, z, yaw, y]) => [x, z, yaw, y ?? heightAt(put, x, z) ?? 0])
// ------------------------------------------------------------ solid parts: [u, v, width, depth, from, to, turn]
const sides = (w, h, d, deep, n) => Array.from({ length: n }, (_, i) => i).flatMap((i) => [-1, 1].map((s) => [s * (w / 2 + S.side / 2), d / 2 - (d * (i + 0.5)) / n, S.side, d / n, (h * i) / n - deep, (h * (i + 1)) / n + S.rail]))
const ends = (w, d) => [-1, 1].flatMap((s) => [-1, 1].map((t) => [s * (w / 2 + S.side / 2), t * (d / 2 - 0.28), 0.5, 0.5, -S.open, 0.95]))
const rockBox = (u, w, h) => (h <= -0.4 ? [] : h <= 2.5 ? [[u, -0.3, w, 5.4, -1, h]] : [[u, -0.3, w, 5.4, -1, 2.5], [u, -0.8, w, 4.4, 2.5, h]]) // out to 2.4 at the foot, 1.4 above
const boxes = mix(
  map(flights, ({ w, h, d, n }) => sides(w, h, d, S.deep, n / 4)), map(ramps, ({ h, d }) => sides(S.cart, h, d, S.rampDeep, Math.max(1, Math.round(h / 0.325)))),
  map(landings, ({ w, d, open, turn }) => turn ? [[0, -w / 2 - 0.2, w + 0.8, 0.4, -S.deep, S.rail], [-w / 2 - 0.2, 0, 0.4, w, -S.deep, S.rail], ...[[-1, 1], [1, 1], [1, -1]].map(([a, c]) => [a * (w / 2 + 0.2), c * (w / 2 + 0.2), 0.5, 0.5, -S.deep, 0.95])] : [...(open ? [] : sides(w, 0, d, S.deep, 1)), ...(open ? ends(w, d) : [-1, 1].map((s) => [s * (w / 2 + S.side / 2), 0, 0.5, 0.5, -S.deep, 0.95]))]),
  { post: [[0, 0, 0.5, 0.5, -S.foot, 0.95]], postLamp: [[0, 0, 0.5, 0.5, -S.foot, 1.1]] },
  { cartCorner: [[-HC - 0.2, 0, 0.4, S.corner, -S.rampDeep, S.rail], [0, -HC - 0.2, S.corner + 0.8, 0.4, -S.rampDeep, S.rail], [2.44, 2.44, 2.83, 0.4, -S.rampDeep, S.rail, N / 4], [1.25, 3, 0.54, 0.54, 0, 0.83], [3, 1.25, 0.54, 0.54, 0, 0.83]] },
  { cartTurn: [[0, -HT - 0.2, 4 * LANE, 0.4, -S.rampDeep, S.rail], ...[-1, 1].map((s) => [s * (2 * LANE - 0.2), 0, 0.4, S.turnDeep, -S.rampDeep, S.rail]), [0, HT - 0.5, 0.8, 1, -S.rampDeep, 1.05], [0, HT - 1.4, 0.54, 0.54, 0, 0.83]] },
  map(straight, ({ l, n }, k) => [[0, -S.cap / 2, l, S.cap, -S.foot, tall(n) + S.lip], ...(k.startsWith('drain') ? [[0, 0.23, 0.66, 0.46, Math.max(0.75, tall(n) * 0.42) - 0.1, Math.max(0.75, tall(n) * 0.42) + 0.5]] : [])]),
  each(['out'], (n) => [[-0.9, -0.9, S.cap, S.cap, -S.foot, tall(n) + S.lip]]), each(['in'], (n) => [[0.9, -0.9, S.cap, S.cap, -S.foot, tall(n) + S.lip], [0, 0, 0.7, 0.7, -S.foot, tall(n) + 0.35]]), each(['pier'], (n) => [[0, -0.86, 1, 2.08, -S.foot, tall(n) + 0.45]]),
  // Nobody stands on a cap, so a parapet closes its whole depth.
  Object.fromEntries(LONG.map((l) => ['parapet' + l, [[0, -0.9, l, S.cap, 0, 0.95]]])), { parapetOut: [[-0.9, -0.9, S.cap, S.cap, 0, 0.95]], parapetIn: [[0.9, -0.9, S.cap, S.cap, 0, 0.95]], parapetPost: [[0, -0.24, 0.6, 0.6, 0, 1.08]] },
  { shrine: [[0, -0.05, 1.7, 0.9, 0, 2.9], [0, 0.75, 0.62, 0.5, 0, 0.85]], fountain: [[0, 0, 2.2, 1.7, 0, 0.85], [0, -0.68, 2.2, 0.36, 0, 2.2], [-1.3, 0.55, 0.4, 0.4, 0, 0.54]], seat: [[0, 0, 2.2, 0.56, 0, 0.62]], stall: [[0, -0.05, 3.2, 1.7, 0, 2.9]] },
  { cliffA: rockBox(0, 6, S.cliff), cliffC: rockBox(0, 6, S.cliff), cliffB: [[-1.925, -0.3, 2.15, 5.4, -1, 2.5], [2.125, -0.3, 1.75, 5.4, -1, 2.5], [0.2, -0.54, 2.1, 4.92, -1, 2.5], [0, -0.8, 6, 4.4, 2.5, S.cliff]], cliffEnd: Array.from({ length: 8 }, (_, i) => -2.625 + 0.75 * i).flatMap((u) => rockBox(u, 0.75, cliffTop(u))) },
)
// Level strips nobody may stand on, though a step would reach them: [u, v, width, depth, height].
const strip = (u, v, w, d) => (n) => [[u, v, w, d, +(tall(n) + S.lip).toFixed(2)]]
export const noWalk = mix(map(straight, ({ l, n }) => strip(0, -0.9, l, S.cap)(n)), each(['out'], strip(-0.9, -0.9, S.cap, S.cap)), each(['in'], strip(0.9, -0.9, S.cap, S.cap)), each(['pier'], (n) => [[0, -0.86, 1, 2.08, +(tall(n) + 0.47).toFixed(2)]]))
// ------------------------------------------------------------ the gallery
const view = (from, aim, fit, wide) => ({ from, aim, fit, wide })
const long = [...chain({ z: 9.4 }, ['stair5_8', 'land5', 'stair5_12', 'open5']), ...[-1, 1].map((s) => ({ piece: 'post', x: s * 2.7, z: 9.4 }))]
const small = [...chain({ x: 11, z: 9 }, ['stair3_12', 'turn3', 'stair3_8', 'open3']), ...[-1, 1].map((s) => ({ piece: 'post', x: 11 + s * 1.7, z: 9 }))]

// The hillside: terraces 2.6, 6.5 and 9.1 high with their walls at z = 6, -8 and -22, each narrower than the one below. A broad stair up the middle, a cart ramp on the left, a rock on the right.
const posts = (x, z, y, w) => [-1, 1].map((s) => ({ piece: 'postLamp', x: x + s * (w / 2 + 0.2), z, y }))
const EDGE = [[-35.1, 24.7], [-24.7, 19.7], [-14.7, 14.7]], FACE = [6, -8, -22], UP = [0, 2.6, 6.5, 9.1], END = [-35.8, -34.8, -33.8]
export const hill = {
  terraces: [0, 1, 2].map((i) => ({ x0: EDGE[i][0] + 0.3, x1: EDGE[i][1] - 0.3, z0: FACE[i] - 0.3, z1: END[i], y: UP[i], h: UP[i + 1] })),
  lawns: [{ x0: -34, x1: -25, z0: 4, z1: -35, y: 2.6 }, { x0: 20, x1: 24, z0: 4, z1: -35, y: 2.6 }, { x0: -24, x1: -15, z0: -10, z1: -34, y: 6.5 }, { x0: 15, x1: 19, z0: -10, z1: -34, y: 6.5 }, { x0: -14, x1: 14, z0: -24, z1: -33, y: 9.1 }],
  rock: { x: 42, z: -4, w: 30 },
}
const RAMP = -10.6
const zigzag = (() => { const list = ['ramp12', 'cartTurn', 'ramp12', ['cartCorner', { flip: true }], 'cartWay'], e = chain({ yaw: N / 2 }, list.slice(0, 4)).end; return chain({ x: RAMP - e.x, z: 6 - e.z, yaw: N / 2 }, list) })()
const G = S.broad / 2 + S.side // half the gap a stair needs in a wall
const row = (i, left, right, mid) => [
  ...chain({ x: EDGE[i][0], z: END[i], y: UP[i], yaw: -N / 2 }, left), ...(mid ? chain({ x: RAMP + LANE, z: FACE[i], y: UP[i] }, mid) : []), ...chain({ x: G, z: FACE[i], y: UP[i] }, right)]
const terraces = [
  ...row(0, ['pier_2', 'rough20_2', 'rough20_2', 'out_2', 'wall20_2'], ['drain_2', 'vine_2', 'wall10_2', 'out_2', 'rough20_2', 'rough20_2', 'pier_2'], ['wall5_2']),
  ...row(1, ['pier_3', 'wall20_3', 'wall5_3', 'out_3', 'rough20_3'], ['niche_3', 'rough10_3', 'out_3', 'wall20_3', 'wall5_3', 'pier_3']),
  ...row(2, ['pier_2', 'wall10_2', 'out_2', 'wall10_2'], ['wall10_2', 'out_2', 'wall10_2', 'pier_2']),
  ...chain({ x: -12.9, z: -22, y: 9.1 }, ['parapet10']), ...chain({ x: G, z: -22, y: 9.1 }, ['parapet10']), ...[-12.9, G].flatMap((x) => chain({ x, z: -22, y: 9.1 }, ['ledge10'])),
]
const steps = [...chain({ z: 14.8 }, ['foot5', 'land5', 'stair5_12', 'open5']), ...posts(0, 13.2, 0.65, 5), ...[['stair5_12', -8, 2.6], ['stair5_8', -22, 6.5]].flatMap(([f, z, y]) => { const foot = z + 2 * flights[f].d + S.landing; return [...chain({ z: foot, y }, [f, 'land5', f, 'open5']), ...posts(0, foot, y, 5)] })]
const sand = [0xe6c08c, 0xffffff, 0x7f3a2a], rose = [0xd99a7a, 0xf6e6dc, 0x2f7f8c], cream = [0xf0dcb4, 0xffffff, 0xb9812f], ochre = [0xdba858, 0xf2ddd0, 0x6f3038], pale = [0xf2e2c4, 0xf4e4d8, 0x5f7a4a]
const houses = [['bakery', 'corner', 8.4, -1.9, 2.6, sand], ['insula', 'cottage', 18, -2.2, 2.6, rose], ['workshop', 'potter', -20.8, -1.9, 2.6, cream], ['insula', 'balcony', 10.6, -15.9, 6.5, ochre], ['insula', 'low', -10.6, -15.9, 6.5, pale], ['domus', 'atrium', 0, -32, 9.1, sand]].map(([of, piece, x, z, y, tints]) => ({ of, piece, x, z, y, tints }))
const rock = chain({ x: 27, z: hill.rock.z }, [['cliffEnd', { flip: true }], 'cliffB', 'cliffA', 'cliffC', 'cliffEnd'])
const extras = [{ piece: 'shrine', x: -5.4, z: 6.6 }, { piece: 'fountain', x: 15.4, z: 6.95 }, { piece: 'seat', x: 8.6, z: 6.38, tints: [0xffffff, 0xffffff, 0x2f7f8c] }, { piece: 'stall', x: G + 0.9, z: 11.2, yaw: N / 2, tints: [0xffffff, 0xffffff, 0xb5402c] }]
const cliffs = chain({ x: -15 }, [['cliffEnd', { flip: true }], 'cliffB', 'cliffA', 'cliffC', 'cliffEnd'])
export default {
  r: 12,
  views: [view([0.45, 0.32, 1], 1.4, 15, 30)],
  kinds: [
    { name: 'Stairs: broad with a landing, narrow with a turn', r: 18, put: [...long, ...small].map((q) => ({ ...q, x: q.x - 6 })), views: [view([0.35, 0.36, 1], [1, 1.2, 3], 20, 34), view([-0.05, 0.22, 1], [-6, 1.6, 4], 9, 20), view([0.9, 0.5, -0.5], [2, 1.4, 2], 20, 34)], people: [[-5, 11.2, 0.4], [-6.6, 4.9, N, 1.35], [4.4, 6, 0.3, 1.3]] },
    { name: 'Terrace walls, 1.3, 2.6 and 3.9 m', r: 22, put: [
      ...chain({ x: -17, z: 6 }, ['pier_1', 'wall5_1', 'wall10_1', ['pier_1', { bend: 0.35 }], 'rough5_1', 'out_1', 'rough5_1', 'pier_1']),
      ...chain({ x: -17, z: -4 }, ['pier_2', 'rough5_2', 'in_2', 'wall5_2', 'out_2', 'niche_2', 'drain_2', 'pier_2']), ...chain({ x: -17, z: -14 }, ['pier_3', 'wall10_3', 'rough10_3', 'niche_3', 'pier_3']),
      ...chain({ x: -17, z: -14, y: 3.9 }, ['parapet10']), ...chain({ x: -17, z: 6, y: 1.3 }, ['parapet5', 'parapet10', ['parapetPost', { bend: 0.35 }], 'parapet5']), ...chain({ x: -17, z: -4, y: 2.6 }, ['parapet5', 'parapetIn', 'parapet5', 'parapetOut', 'parapet5', 'parapet5'])],
      views: [view([0.2, 0.42, 1], [-3, 1.4, -3], 32, 44), view([0.35, 0.2, 1], [-12, 1.4, -3], 13, 26), view([0.3, 0.6, -1], [-3, 1, -3], 32, 44)], people: [[-10, 8, 0.3], [-13.6, 0.4, 2.6], [-2, -11, 0.4]] },
    { name: 'Cart ramps: 12% with a turn and a bend, 8%', r: 32, put: [...chain({ x: 6, z: 8, yaw: N / 2 }, ['ramp12', 'cartTurn', 'ramp12', ['cartCorner', { flip: true }], 'cartWay']), ...chain({ x: -16, z: 20, yaw: -N / 2 }, ['ramp8', 'cartWay']), { of: 'street', piece: 'oxcart', x: -13.6, z: 3.4, y: 1.33, yaw: -N / 2 }], views: [view([0.3, 0.6, 1], [-3, 1, 4], 40, 54), view([0.75, 0.3, 1], [0, 1.4, 6], 18, 34), view([-0.7, 0.4, 0.5], [-11, 1.4, 4], 22, 36)], people: [[-3, 9.2, 0.6, 1.1], [-14, 3, 0.6, 1.33]] },
    { name: 'For a landing: shrine, fountain, vine, stall', r: 14, put: [...chain({ x: -12.5 }, ['niche_2', 'vine_2', 'wall5_2', 'drain_2', 'vine_2']), { piece: 'shrine', x: -4.6, z: 0.6 }, { piece: 'fountain', x: 1, z: 0.95 }, { piece: 'seat', x: 3.9, z: 0.38, tints: [0xffffff, 0xffffff, 0x2f7f8c] }, { piece: 'stall', x: 7.6, z: 1, tints: [0xffffff, 0xffffff, 0xb5402c] }], views: [view([0.12, 0.3, 1], [-1, 1.2, 0], 17, 28), view([0.25, 0.2, 1], [-1.8, 1.2, 0.6], 8, 16), view([-0.3, 0.2, 1], [8, 1.2, 0.6], 8, 16)], people: [[-3.2, 2.6, -2.4], [2.6, 2.8, -2.6], [6.4, 3.2, 2.9]] },
    { name: 'Cliffs of rough tufa', r: 26, put: cliffs, views: [view([0.25, 0.24, 1], [0, 4, 0], 26, 42), view([-0.5, 0.12, 1], [-7, 3.4, 1], 14, 26)], people: [[-7, 5, 2.7], [3, 6, 0.4]] },
    { name: 'A hillside', r: 54, put: [{ piece: 'hill' }, ...terraces, ...steps, ...zigzag, ...houses, ...rock, ...extras, { of: 'street', piece: 'oxcart', x: -9.6, z: 15.6, yaw: N }],
      views: [view([0.16, 0.16, 1], [0, 5, -4], 34, 74), view([0.03, 0.42, -1], [0, 6, -12.5], 5, 16), view([0.05, 0.3, 1], [0, 2.6, 8.5], 9.5, 22), view([-0.7, 0.42, 1], [-14, 2.5, 4], 36, 62)],
      people: stand([...steps, ...zigzag], [[0.8, 16.6, 0.3, 0], [-1.2, 11.2, N], [1.4, 9, 0.2], [-1.5, 3.1, 0.5], [0.6, -2, N], [-1.4, -11, 0.4, 6.5], [1, -24.4, 0.2, 9.13], [6.4, 11, -1.6, 0], [-5, 9, 2.8, 0], [14.6, 9.4, 2.7, 0], [-11.4, 4, 0.4], [-24, 9.4, -1.2]]) },
  ],
  boxes, floor, lines, noWalk,
  doors: { fountain: [[0, 1.7]], shrine: [[0, 1.8]], stall: [[0, 1.7]] },
}
