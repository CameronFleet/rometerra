// The new plants (tools/street/models/horti.js, baked into hills-far.js) everywhere in the bigger city that is not a planted
// hill: the city's makers (art.js, landscape.js and the great plots) say what grows where, and hill-view.js draws it all in one
// go with the hills'. Pure: no three.js. On map 1 `grow` is null, and the makers draw what they always did.
//   grow(k, x, y, z, { s, sx, sy, sz, yaw })   in the frame of the plot being drawn; rootIn() then puts it in the city
//   plant(k, x, y, z, { ... })                 at once, at a true height
import { PLAN } from '../city/city-plan.js'
import { elevation } from '../map/geography.js'
const roll = (x, z, n = 0) => { const v = Math.sin(x * 127.1 + z * 311.7 + n * 74.7) * 43758.5453; return v - Math.floor(v) }
export const planted = []
let fresh = []
export const plant = (k, x, y, z, { s = 1, sx = 1, sy = 1, sz = 1, yaw = 0 } = {}) => planted.push({ k, x, y, z, yaw, sx: s * sx, sy: s * sy, sz: s * sz })
export const grow = PLAN ? (k, x, y, z, how) => fresh.push([k, x, y, z, how]) : null
export const clearPlants = () => (planted.length = fresh.length = 0)
// at: where the plot stands ({ x, y, z, yaw }); size: how it was stretched; level: it stands level, at its middle's height.
export function rootIn({ x: X, y: Y = 0, z: Z, yaw: turn = 0 }, [a, b, c] = [1, 1, 1], level = false) {
  const cos = Math.cos(turn), sin = Math.sin(turn), up = Math.min(b, 1.15)
  for (const [k, u, y, v, { s = 1, yaw = 0, ...how } = {}] of fresh) {
    const x = X + u * a * cos + v * c * sin, z = Z - u * a * sin + v * c * cos
    plant(k, x, Y + y * b + (level ? elevation(X, Z) : elevation(x, z)), z, { ...how, s: s * up, yaw: yaw + turn })
  }
  fresh = []
}
// ---- Trees in the open ground. They stand in groves: one 90 m square is mostly pines, another olives or fruit.
const TALL = { pineSmallA: 8.6, pineSmallB: 7.7, cypressA: 10, cypressB: 7.6, cypressSlim: 6.2, oliveA: 4.7, oliveB: 4.4, holmA: 8.3, holmB: 9.3, plane: 11.2, fig: 4.6, pomegranate: 4.6 }
const GROVES = [['pineSmallA', 'pineSmallB', 'holmA', 'pineSmallA'], ['oliveA', 'oliveB', 'oliveA', 'fig'], ['holmA', 'holmB', 'plane', 'pineSmallB'], ['fig', 'pomegranate', 'oliveB', 'plane']]
// h: how tall the tree there was, so that it stays near that.
export function tree(x, z, h, slim) {
  const list = slim ? ['cypressA', 'cypressB', h > 8.5 ? 'cypressA' : 'cypressSlim'] : GROVES[Math.floor(roll(Math.floor(x / 90), Math.floor(z / 90), 1) * GROVES.length)]
  const k = list[Math.floor(roll(x, z, 2) * list.length)], s = Math.max(0.8, Math.min(1.25, h / TALL[k])) * (0.94 + roll(x, z, 3) * 0.12)
  plant(k, x, elevation(x, z) - 0.08, z, { s, yaw: roll(x, z, 4) * 6.283 })
}
// One by a house or in the open, of a kind that is grown for its fruit (yards.js).
export function fruitTree(x, z) {
  const k = ['fig', 'pomegranate', 'oliveA', 'oliveB'][Math.floor(roll(x, z, 2) * 4)]
  plant(k, x, elevation(x, z) - 0.08, z, { s: 0.85 + roll(x, z, 3) * 0.2, yaw: roll(x, z, 4) * 6.283 })
}
// ---- A garden plot behind its low walls (yards.js): beds of cabbages, or beans on canes.
export function garden({ x: X, z: Z, yaw, w, d }) {
  const kind = Math.floor(roll(X, Z, 5) * 3), cos = Math.cos(yaw), sin = Math.sin(yaw)
  const put = (k, u, v, how) => { const x = X + u * cos + v * sin, z = Z - u * sin + v * cos; plant(k, x, elevation(x, z) - 0.04, z, { ...how, yaw }) }
  const s = Math.min(1, (d - 1.3) / 3.9), half = (w - 1) / 4
  if (kind === 1) for (const u of [-1, 0, 1]) put('beans', u * half * 1.35, 0.1, { s, sy: 0.85 })
  else { put('cabbages', -half, 0.1, { s, sx: half / 1.95 }); kind ? (put('beans', half * 0.55, 0.1, { s, sy: 0.85 }), put('beans', half * 1.5, 0.1, { s, sy: 0.85 })) : put('cabbages', half, 0.1, { s, sx: half / 1.95, yaw }) }
}
// ---- A bed of the market gardens, 5 by 1.65: a row of vines, beans, or lettuces and flowers for garlands.
export function bed(x, z) {
  const v = roll(x, z, 6), y = elevation(x, z)
  if (v < 0.18) plant('vines', x, y, z)
  else if (v < 0.36) plant('beans', x, y - 0.05, z, { yaw: Math.PI / 2, sy: 0.8, sz: 1.25 })
  else plant('lettuces', x, y, z, { yaw: v < 0.68 ? 0 : Math.PI })
}
// ---- A clump in the open: grass mostly, flowers and low bushes among it (sprouts.js draws them with the ground).
export function tuft(sprout, x, z) {
  const v = roll(x, z, 7)
  sprout(v < 0.52 ? 'grass' : v < 0.72 ? 'flowers' : 'shrub', x, 0, z, 0.8 + roll(x, z, 8) * 0.35, roll(x, z, 9) * 6.283)
}
