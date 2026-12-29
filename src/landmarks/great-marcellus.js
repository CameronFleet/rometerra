// The Theatre of Marcellus, as great.js takes its buildings. Measures, floor and walls are the model's own plan.
// Its ways in stand open: the lane beside the stage at both ends, and the river gate, through the porch and the royal door on to the stage.
import marcellus, { T, own, stairY, height as floor } from '../../tools/street/plan/marcellus.js'
const { abs, hypot, floor: down, min, max } = Math
const S = T.stage, H = T.house, Y = T.terrace, L = T.seats1, U = T.seats2, W = T.walk
const wall = (X, Z) => hypot(X / Y.half, min(0, Z - Y.z) / Y.deep)
// Its ground: the round, the stage building with its halls, and the terrace to the river.
const lot = (u, v, r = 0) => { const [X, Z] = own(u, v), a = abs(X); return Z > 0 ? hypot(X, Z) < T.R + 0.7 + r : a < 39.8 + r && Z > T.hall.z1 - 3.2 - r ? true : a < Y.half + 0.4 + r && Z > Y.z - (Y.deep + 0.4 + r) && wall(X, Z) < 1.03 + r / Y.deep }
const straight = (from, z, dir) => { const k = ((z - from) * dir) / S.tread; return max(0, S.y - 0.17 * max(0, k + 0.5)) } // a line through the middle of the treads
export const theatres = {
  marcellus: {
    name: 'Theatre of Marcellus',
    airy: true, // nothing to shut: open to the sky, and it takes no other building's turn
    plan: marcellus,
    plot: [40.6, 31.25],
    lot,
    height: (u, v) => (abs(u) > 41 || abs(v) > 32 ? 0 : floor(u, v)),
    slope: (u, v) => {
      if (floor(u, v) === null) return null
      const [X, Z] = own(u, v), a = abs(X)
      if (Z > 0.4 && a < T.stair && hypot(X, Z) < W[0]) return hypot(X, Z) > L.r - 1.4 ? min(W[2], max(0, ((hypot(X, Z) - (L.r - 1.2)) / T.deep) * T.rise)) : null
      if (abs(a - S.stairs) < S.wide && Z > S.front && Z < S.front + S.n * S.tread) return straight(S.front, Z, 1)
      return a < H.door + 0.2 && Z < H.back - 0.4 && Z > H.back - 0.4 - S.n * S.tread ? straight(H.back - 0.4, Z, -1) : null
    },
    room: (u, v) => { const [X, Z] = own(u, v); return Z > 0 ? hypot(X, Z) < T.gallery.wall : Z > H.back && abs(X) < (Z > S.front ? T.R - 1 : S.half) },
    into: () => 0,
    gate: () => false,
    steps: [],
    venue: [0, 2.5], // before the stage
    heart: [0, 0],
    arrive: [0, 35],
    front: [3, 36],
    ceiling: (u, v) => {
      const [X, Z] = own(u, v), a = abs(X)
      if (Z < H.back) return a < T.porch.xs[2] + 0.4 && Z > T.porch.z - 0.4 ? T.porch.high : 99
      if (Z < S.back && a < H.half) return S.y + H.high
      if (Z < 0.2 && Z > -T.aditus - 0.4 && a > T.R - 1.3) return 4.2
      return hypot(X, Z) > T.gallery.r && Z > 0 ? T.gallery.y + T.gallery.order : 99
    },
    low: 0,
    // How high the rows stand, for the lens behind him.
    bowl: (u, v, his) => {
      const [X, Z] = own(u, v), r = hypot(X, Z)
      // Before the seats only what is really high stops it (walls, halls, temples: the boxes; here the columns of the stage wall and
      // the stage's ends). Not every strip where nobody can stand: a stair's edge, a player or a pier would pull it to his head.
      if (Z < (abs(X) > 9 ? -0.4 : 0)) return Z < S.front && Z > H.back && (Z < S.back + 2 || abs(X) > S.half - 0.5) && floor(u, v) === null ? his + 2.4 : 0
      if (abs(X) < T.stair && r < W[0]) return stairY(r)
      if (r < L.r) return 0
      if (r < W[0]) return L.y + T.rise * down((r - L.r) / T.deep)
      return r < W[1] ? W[2] : r < T.gallery.r ? U.y + T.rise * down((r - U.r) / T.deep) : r < T.gallery.wall ? T.gallery.y : r < T.R + 0.7 ? 99 : 0
    },
    outer: 'outer',
    inner: ['seats', 'show'],
    doors: {},
    draw: { outer: 110, house: 110, seats: 45, show: 45 },
    court: true,
    sooner: 45,
    people: [[-9.2, -34.4, 0.3, 'citizen'], [7.6, -35.2, -0.5, 'vendor'], [-6.2, 3.2, 2.7, 'eques'], [2.6, 33.4, 2.9, 'scribe']],
  },
}
