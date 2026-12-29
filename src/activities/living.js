// The kit buildings whose people really do their work: the ship-sheds, the counting hall, the Saepta, the Odeum and the Theatre
// of Balbus. Pure: which lots, who belongs there and on what ground (routines.js moves them, routines-view.js draws them).
//   living: [{ id, x, z, yaw, base, reach, list, ground }]   for folk.add in view.js
// More places come from files of their own, listed in MORE below: living-quay.js, living-shops.js. Each exports
//   places    { id: { list: () => [people], laid: height of its floor over the ground, ground(o, base), base(o) } }, the last two optional
//   routines  { name: routine }, added to ROUTINES (routines.js; what they share is in its `tools`)
//   things    (one, colours) => { one('jar', (m) => ...) }: what they hold (routines-view.js `things`)
// The marks in kit-porticoes.js and kit-theatres.js were the start of these lists; here they are placed to the hand's breadth.
//
// A place may say more than routines.js asks for:
//   stays     he works here for good: his place is behind a table, on a gangway or a row of seats, where nobody walks
//   on        [[x, y, z], ...]: the spots his tool goes to, by turns   desk: height of the table his tablet lies on
//   role      in a rehearsal: 'lyre', 'sing', 'time', 'act'            hears: the id of a performer he claps for
//   load      what a carrier brings: 'basket' or 'plank'               line: [[x, z, y], ...]: the round a line of voters walks
import { objects, walkable } from '../city/world.js'
import { elevation } from '../map/geography.js'
import { PLAN } from '../city/city-plan.js'
import { ROUTINES, THINGS } from '../people/routines.js'
import * as quay from './living-quay.js'
import * as shops from './living-shops.js'
import * as forum from './living-forum.js'
import * as baths from './living-baths.js'
import * as walks from './living-walks.js'
import * as games from './living-games.js'
import * as halls from './living-halls.js'
import * as fora from './living-fora.js'
import * as trade from './living-trade.js'
import * as homes from './living-homes.js'

const { sin, cos, PI, max, round } = Math
const RED = 0xc8402c, BLUE = 0x2f7391, GOLD = 0xe8a938, GREEN = 0x6f8a45, WINE = 0x8d2c3a, WOOL = 0xf3e6c4, HUES = [WOOL, GREEN, RED, BLUE, GOLD, WINE, 0xb5623a]
const man = (c, more) => ({ dress: 'tunic', c, ...more }), gown = (c = WOOL, more) => ({ dress: 'long', c, ...more })
const FLOOR = 0.16 // the kits' own floors lie this much over the ground (tools/street/models/kit-porticoes.js)
const both = [-1, 1]

// ---- The ship-sheds. A hull stands along each short side; s: which; along: metres from her middle.
const HULL = 2.1, SHIP = 41, HALF = 111.25 / 2
// Her side, d metres from the wall's edge, at height y: the lowest strakes, where a man on a stool gets at them.
const skin = (z, y) => { const t = (2 * z) / SHIP, w = (1 - Math.abs(t) ** 3.2) ** 0.7, keel = 0.95 + 1.2 * Math.abs(t) ** 7, k = (y - keel) / (4.5 - keel) / 0.36; return HULL + (0.1 + 0.56 * k) * w }
const seam = (s, z) => [-0.2, -0.1, 0, 0.1, 0.2].map((d) => { const y = 1.2 + 0.05 * d; return [s * (HALF - skin(z + d, y)), y, z + d] })
const navalia = () => [
  ...[[-1, 6.5, GOLD, 1], [-1, -6.8, BLUE], [1, -6.5, GOLD, 1], [1, 6.8, BLUE]].map(([s, z, c, first], i) => ({ id: 'navalia-caulk-' + [1, 2, 4, 5][i], x: s * 52.62, z, y: 0.36, yaw: (s * PI) / 2, does: 'caulk', stays: true, on: seam(s, z), look: man(c), first: !!first })),
  ...both.map((s, i) => ({ id: 'navalia-stoke-' + [3, 6][i], x: s * 52.4, z: 1.5, y: FLOOR, yaw: (s * PI) / 2, does: 'stoke', stays: true, on: [[s * 53.62, 1.56, 1.5], [s * 53.25, 0.42, 1.5]], look: man(WINE) })),
  // two pairs with a long saw, each in the middle of an empty slip
  ...[[-32.12, 11, GREEN, RED], [31.88, 4, BLUE, GOLD]].flatMap(([x, z, a, b], k) => both.map((s, i) => ({ id: `navalia-saw-${7 + 2 * k + i}`, x: x + s * 1.22, z, y: FLOOR, yaw: (-s * PI) / 2, does: 'saw', stays: true, with: `navalia-saw-${8 + 2 * k - i}`, look: man(i ? a : b), first: !k }))),
  // a windlass and its two men; those by the middle of the yard stand empty
  ...[-24.12, 23.88].flatMap((x, k) => both.map((s, i) => ({ id: `navalia-windlass-${11 + 2 * k + i}`, x: x + s * 0.42, z: -30.05, y: FLOOR, yaw: PI, does: 'windlass', stays: true, with: `navalia-windlass-${12 + 2 * k - i}`, on: [[x + s * 0.42, 1.05, -31]], look: man(HUES[2 + k + i]), first: !k }))),
  { id: 'navalia-carry-15', x: -16.1, z: 16, y: FLOOR, yaw: 0, does: 'carry', load: 'plank', path: [[-16.1, 16], [-16.1, -18]], look: man(GREEN) },
  { id: 'navalia-carry-16', x: 15.9, z: -14, y: FLOOR, yaw: 0, does: 'carry', load: 'plank', path: [[15.9, -14], [15.9, 20]], look: man(0xb5623a) },
  { id: 'navalia-sweep-17', x: 40, z: 20, y: FLOOR, yaw: 0, does: 'sweep', path: [[40, 20], [40, 6]], look: man(WINE) },
  { id: 'navalia-walk-18', x: -46, z: 20, y: FLOOR, yaw: 0, does: 'walk', path: [[-46, 20], [-46, -20], [-40, -22], [-40, 20]], look: gown() },
]

// ---- The counting hall. Tables along both ends, mats on the floor of every bay, a clerk's stool by four of the front columns.
const table = (s, z) => [0.45, -0.45].map((d) => [s * 78.1, 1.2, z + s * d])
const diribitorium = () => [
  ...[[-29.25, 0.55], [-9.25, 0.3], [10.75, 0.55], [30.75, 0.3]].map(([x, yaw], i) => ({ id: 'diribitorium-write-' + (i + 1), x, z: 23.18, y: 0.66, yaw: PI + yaw, does: 'write', stays: true, look: man(WOOL), first: i === 1 || i === 2 })),
  ...[[-1, 10.9, BLUE], [-1, -5.6, GOLD], [1, -10.9, BLUE], [1, 5.6, GOLD]].map(([s, z, c], i) => ({ id: 'diribitorium-count-' + (5 + i), x: s * 78.85, z, y: FLOOR, yaw: (-s * PI) / 2, does: 'count', stays: true, on: table(s, z), look: man(c) })),
  // on the mats: one counts, one keeps the tally
  ...[-55.6, -15.6, 24.4, 64.4].flatMap((x, i) => [
    { id: 'diribitorium-count-' + (9 + i), x: x + 0.1, z: 7.2, y: FLOOR + 0.05, yaw: PI, does: 'count', stays: true, low: true, on: [[x - 0.35, 0.36, 6.66], [x + 0.55, 0.36, 6.66]], look: man([RED, BLUE, GOLD, GREEN][i]), first: i === 1 },
    { id: 'diribitorium-write-' + (15 + i), x: x + 2.35, z: 6.3, y: FLOOR, yaw: -PI / 2, does: 'write', stays: true, stands: true, look: man([WOOL, GREEN, GOLD, WINE][i]), first: i === 1 },
  ]),
  ...[-45.4, 14.6].map((x, i) => ({ id: 'diribitorium-count-' + (19 + i), x: x - 0.1, z: -3.3, y: FLOOR + 0.05, yaw: PI, does: 'count', stays: true, low: true, on: [[x - 0.55, 0.36, -3.85], [x + 0.35, 0.36, -3.85]], look: man([WINE, 0xb5623a][i]) })),
  ...[-35.6, 4.4, 44.4].flatMap((x, i) => [
    { id: 'diribitorium-count-' + (31 + i), x: x + 0.1, z: 7.2, y: FLOOR + 0.05, yaw: PI, does: 'count', stays: true, low: true, on: [[x - 0.35, 0.36, 6.66], [x + 0.55, 0.36, 6.66]], look: man([GOLD, WINE, BLUE][i]) },
    { id: 'diribitorium-write-' + (41 + i), x: x + 2.35, z: 6.3, y: FLOOR, yaw: -PI / 2, does: 'write', stays: true, stands: true, look: man([RED, WOOL, GREEN][i]) },
  ]),
  ...[-25.4, -5.4, 34.6, 54.6].map((x, i) => ({ id: 'diribitorium-count-' + (51 + i), x: x - 0.1, z: -3.3, y: FLOOR + 0.05, yaw: PI, does: 'count', stays: true, low: true, on: [[x - 0.55, 0.36, -3.85], [x + 0.35, 0.36, -3.85]], look: man([GREEN, RED, GOLD, BLUE][i]) })),
  // baskets full of tablets, from the front to the tables
  ...[[-32, 20, -74, 0, GREEN], [-12, 20, -36, -14, RED], [14, 20, 40, -15, BLUE], [34, 20, 74, -1, GOLD]].map(([a, b, c, d, hue], i) => ({ id: 'diribitorium-carry-' + (21 + i), x: a, z: b, y: FLOOR, yaw: PI, does: 'carry', load: 'basket', path: [[a, b], [c, d]], look: man(hue) })),
  ...[[30, -10, 54, -10], [-30, -16, -62, -16], [-6, 15, 8, 15]].map(([a, b, c, d], i) => ({ id: 'diribitorium-sweep-' + [13, 25, 26][i], x: a, z: b, y: FLOOR, yaw: PI / 2, does: 'sweep', path: [[a, b], [c, d]], look: man([WINE, BLUE, GREEN][i]) })),
  { id: 'diribitorium-walk-14', x: -40, z: 12, y: FLOOR, yaw: -PI / 2, does: 'walk', path: [[-40, 12], [0, 11], [40, 12]], look: gown() },
]

// ---- The Saepta: under the roof of each long side runs a gangway to a basket. s: the side; m: the middle of that bay.
// A line goes up it, one after another, down again into the court and round to its end. u: along the side, towards the basket.
const pens = (s, m) => (u, d, y = FLOOR) => [s * (18.125 - d), +(m + s * u).toFixed(2), y]
const voters = (s, m, n, from) => {
  const p = pens(s, m), line = [p(1.3, 1.7, 1.07), p(1.45, 3.1), p(-0.6, 3.5), p(-7.4, 3.5), p(-7.9, 1.75), p(-2.6, 1.7, 0.2), p(0.3, 1.7, 1.05)]
  return Array.from({ length: n }, (_, i) => { const [x, z, y] = pens(s, m)(1.3 - 0.95 * i, 1.7, i === 0 ? 1.07 : max(FLOOR, 1.07 - 0.29 * 0.95 * i)); return { id: `northvote-vote-${from + i}`, x, z, y, yaw: s > 0 ? 0 : PI, does: 'vote', stays: true, with: i ? `northvote-vote-${from}` : undefined, line, look: man(HUES[(i + s + 7 + from) % 7]), first: i < 3 } })
}
const northvote = () => [
  ...[[-1, -33], [-1, 33], [1, -33], [1, 33]].map(([s, m], i) => { const [x, z] = pens(s, m)(4.1, 1.7); return { id: 'northvote-write-' + [1, 2, 7, 8][i], x, z, y: 0.66, yaw: s > 0 ? PI : 0, does: 'write', stays: true, desk: 1.08, look: man(WOOL), first: i === 1 } }),
  ...voters(-1, 33, 7, 21), ...voters(1, 55, 7, 31), ...voters(-1, -11, 6, 61), ...voters(1, -33, 6, 71), // (citizens: men)
  // the next in their lanes
  ...[62, 63.1, 64.3, 65.3, 66.5].map((z, i) => ({ id: 'northvote-wait-' + (41 + i), x: -6.4 + 0.12 * (i % 2), z, y: FLOOR, yaw: PI, does: 'wait', stays: true, look: man(HUES[(i + 2) % 7]) })),
  ...[38, 39.2, 40.2, 41.4].map((z, i) => ({ id: 'northvote-wait-' + (51 + i), x: 6.4 - 0.12 * (i % 2), z, y: FLOOR, yaw: PI, does: 'wait', stays: true, look: man(HUES[(i + 4) % 7]) })),
  { id: 'northvote-walk-13', x: 0.2, z: 40, y: FLOOR, yaw: PI, does: 'walk', path: [[0.2, 40], [0.2, -60]], look: gown() },
  { id: 'northvote-walk-14', x: -9.6, z: -60, y: FLOOR, yaw: 0, does: 'walk', path: [[-9.6, -60], [-9.6, 30]], look: man(BLUE) },
  { id: 'northvote-sweep-15', x: 10.8, z: 74, y: FLOOR, yaw: PI, does: 'sweep', path: [[10.8, 74], [10.8, 64]], look: man(WINE) },
]

// ---- The two theatres. at: which row, and where along it, from 0 at the right end to 1 at the left (kit-theatres.js).
const ROWS = { balbus: { r: 12.2, k: 0.83, deep: 1.475, y: 1.3, rise: 0.95 }, odeum: { r: 11.2, k: 0.96, deep: 1.425, y: 1.2, rise: 0.8 } }
export function seat(id, row, at) { const { r, k, deep, y, rise } = ROWS[id], a = PI * (0.5 + at), q = r + deep * row + 0.3; return { x: +(q * sin(a)).toFixed(2), z: +(5 + q * k * cos(a)).toFixed(2), yaw: +(a - PI).toFixed(2), y: +(y + rise * row).toFixed(2) } }
const GREY = { hair: 0xb8b4aa }
const audience = (id, hears, list) => list.map(([row, at, look, first], i) => ({ id: `${id}-sit-${i + 1}`, ...seat(id, row, at), does: 'sit', stays: true, hears, look: { ...look, dress: 'tunic' }, // (a gown sticks out like a pipe on who sits)
  first: !!first }))
// (The city's own visitors stand 2.5 and 4.2 m to either side of a building's middle, up to z 7: the players keep in front of them.)
const stage = (id, list) => list.map(([role, x, z, yaw, look], i) => ({ id: `${id}-rehearse-${i + 1}`, x, z, y: 0.09, yaw, does: 'rehearse', stays: true, role, with: i ? `${id}-rehearse-1` : undefined, look, first: true }))
const odeum = () => [
  ...stage('odeum', [['sing', -0.9, 10.4, PI, gown(0x7a2333)], ['lyre', 0.9, 10.8, PI + 0.2, gown(GOLD)], ['time', 3, 11.3, PI + 0.7, man(WOOL)], ['lyre', -2.7, 11.3, PI - 0.5, gown(BLUE)]]),
  ...audience('odeum', 'odeum-rehearse-1', [[0, 0.42, gown(0x7a2333), 1], [0, 0.46, man(0xf4ead2), 1], [2, 0.7, man(0x5f7a3a), 1], [4, 0.2, man(BLUE, GREY)], [0, 0.66, gown(WOOL)], [1, 0.36, man(GOLD)], [1, 0.56, gown(0x9fc0c4), 1], [1, 0.6, man(RED)], [3, 0.44, gown(GREEN, GREY)], [3, 0.48, man(WOOL)], [2, 0.28, gown(WINE)]]),
]
const balbus = () => [
  ...stage('balbus', [['act', -1.7, 11, PI / 2 + 0.5, gown(RED)], ['act', 1.6, 11.2, -PI / 2 - 0.5, gown(BLUE)], ['time', 4.6, 10.2, -2.2, man(WOOL, GREY)], ['lyre', -4.6, 12, 2.6, man(GOLD)]]),
  ...audience('balbus', 'balbus-rehearse-1', [[1, 0.3, man(0xd9a441), 1], [1, 0.33, gown(0x2f6f8c)], [3, 0.62, man(0xa8402f), 1], [5, 0.45, gown(0x5f7a3a, GREY)], [0, 0.57, gown(WOOL), 1], [0, 0.61, man(GREEN)], [0, 0.4, man(WINE), 1], [2, 0.5, gown(0xd98a7a)], [2, 0.54, man(BLUE)], [4, 0.36, man(GOLD)]]),
]

// ---- The lots themselves, as the city holds them, and the ground there: the game's own whole metres, so that nobody of these
// people walks where Lucius can't. Worked out when somebody first comes near (routines-view.js).
const MORE = [quay, shops, forum, baths, walks, games, halls, fora, trade, homes]
const PLACES = Object.assign({ navalia: { list: navalia }, diribitorium: { list: diribitorium }, northvote: { list: northvote }, odeum: { list: odeum, laid: 0.09 }, balbus: { list: balbus, laid: 0.09 } }, ...MORE.map((m) => m.places))
for (const m of MORE) Object.assign(ROUTINES, m.routines), THINGS.push(m.things)
export const groundOf = (o, base, laid) => {
  const c = cos(o.yaw || 0), s = sin(o.yaw || 0), X = (u, v) => o.x + u * c + v * s, Z = (u, v) => o.z + v * c - u * s
  return { open: (u, v) => walkable(round(X(u, v)), round(Z(u, v))), floor: (u, v) => max(laid, elevation(X(u, v), Z(u, v)) - base + 0.09) }
}
export const living = Object.entries(PLACES).flatMap(([id, { list, laid = FLOOR, ground = (o, base) => groundOf(o, base, laid), base: height = (o) => elevation(o.x, o.z) }]) => {
  const o = PLAN && objects.find((q) => q.kind === id)
  if (!o) return [] // (on the first, small map these buildings are smaller and drawn another way: nobody there)
  const base = height(o)
  return [{ id, x: o.x, z: o.z, yaw: o.yaw || 0, base, reach: max(o.w, o.d) / 2 + 1, list: list(), ground: () => ground(o, base) }]
})
