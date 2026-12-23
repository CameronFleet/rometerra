// The Temple of Janus at the vegetable market: Ionic, columns on three sides and none behind, on a low podium. `temple`, `roof` (the god with two faces on the gable, a warship's bow in it), `market` (a stall and its seller).
import * as K from '../kit/forum.js'
import * as H from '../kit/holitorium.js'
import { janus as D } from '../gallery/plan/holitorium.js'
import { things } from '../gallery/plan/janus.js'
const { near, SIDES } = H, S = K.STONE, pi = Math.PI
const STUCCO = [1.08, 0.96, 0.7], IVORY = S.ivory, SEA = 0x2f6f86, GOLD = 0xe9ae4a, BEARD = 0xb97a2c, OXBLOOD = 0x8f3a2c
// One head with two bearded faces, 1 tall, on its neck.
function twoFaces(b) {
  const n = near(b) ? 8 : 5
  if (!b.level) { b.box(0, 0.3, 0, 0.95, 0.42, 0.5, GOLD, 'fblr'); b.lathe([[0.3, 0], [0.42, 0.72], [0, 1]], 4, GOLD); return }
  b.at(0, 0, 0, () => b.lathe([[0.36, 0, 0.7], [0.27, 0.12], [0.3, 0.34], [0.36, 0.62], [0.33, 0.84], [0, 1]], n, GOLD), 0, [0.9, 1, 0.8])
  b.at(0, 0, 0, () => b.lathe([[0.38, 0.7], [0.42, 0.78], [0.33, 0.85]], n, 0x7f9a3f), 0, [0.95, 1, 0.85]) // the wreath
  for (const s of SIDES) b.at(0, 0, 0, () => { // looking left and right, as on the coins: brow, nose and a full beard
    b.box(0, 0.62, 0.32, 0.4, 0.09, 0.14, BEARD, 'flrtd'); b.box(0, 0.44, 0.33, 0.11, 0.2, 0.2, GOLD, 'flrtd'); for (const e of SIDES) b.box(e * 0.13, 0.54, 0.31, 0.1, 0.07, 0.04, 0x4a2c20, 'flr')
    b.at(0, 0, 0.27, () => b.lathe([[0.07, 0.02, 0.8], [0.22, 0.2], [0.23, 0.36], [0.12, 0.44]], near(b) ? 7 : 4, BEARD))
  }, s > 0 ? pi / 2 : -pi / 2)
}
function picture(b) { // the bow of a warship breaking the waves: Duilius's victory at sea
  const L = b.level, y = 0.12, k = 0.95
  b.at(0, y, 0, () => {
    H.poly(b, [[-1.5, 0.12], [0.85, 0.12], [1.35, 0.42], [1.0, 1.0], [0.7, 0.62], [-1.5, 0.55]], 0.05, 0x9a5a34); if (!L) return
    H.poly(b, [[-1.5, 0.42], [0.8, 0.46], [0.72, 0.6], [-1.5, 0.55]], 0.09, GOLD); H.poly(b, [[0.85, 0.1], [1.85, 0.16], [1.85, 0.3], [1.1, 0.36]], 0.09, GOLD) // the ram
    if (near(b)) { b.at(0.62, 0.36, 0.1, () => b.lathe([[0.11, 0], [0, 0.03]], 7, IVORY, 0, 2 * pi), 0, 1, pi / 2); for (let i = 0; i < 5; i++) b.limb([-1.3 + i * 0.38, 0.4, 0.1], [-1.55 + i * 0.38, 0.0, 0.16], 0.025, 0.035, IVORY, 3, false) }
    for (let i = 0; i < 9; i++) { const x = -2.5 + i * 0.6; b.tri([x - 0.34, -0.06, 0.12], [x + 0.34, -0.06, 0.12], [x + 0.14, 0.2, 0.12], i % 2 ? IVORY : 0x8cc4cf) }
  }, 0, k)
}
export default {
  id: 'janus', kind: 'grand', name: 'Temple of Janus', sub: 'The god with two faces, at the vegetable market',
  notes: [
    { kind: 'known', text: 'Gaius Duilius built a temple to Janus at the vegetable market in the first war with Carthage. He won Rome’s first victory at sea. Tiberius dedicated it anew in AD 17.' },
    { kind: 'known', text: 'Three temples stood here side by side. Their columns are still built into the church of San Nicola in Carcere. Ours follow those later ruins: how they looked in 49 BC is not certain.' },
    { kind: 'likely', text: 'Which ruin was whose is disputed. Janus probably had the Ionic one nearest the theatre: six columns in front, none behind.' },
    { kind: 'likely', text: 'The columns are rough grey peperino. White stucco probably hid the stone.' },
    { kind: 'guessed', text: 'The golden head with two faces, the warship in the gable, all colours, and the stall with turnips and onions.' },
  ],
  pieces: {
    temple: { w: D.w, d: D.d, h: 12, versions: ['near', 'far'], cell: 0.3, reach: 8, draw: (b) => H.temple(b, D, { stone: STUCCO, base: S.peperino, trim: IVORY, wall: STUCCO, dado: SEA, door: 0x7a4a26, frame: GOLD, floor: S.travertine }) },
    roof: { versions: ['near', 'far'], cell: 0.3, reach: 8, draw: (b) => {
      H.roof(b, D, { stone: STUCCO, trim: IVORY, frieze: SEA, field: SEA, line: GOLD, leaves: GOLD, picture, teeth: 0.5 })
      b.at(0, D.ridge - 0.3, D.beams.front - 0.1, () => { b.box(0, 0, 0, 0.95, 0.75, 0.95, IVORY, 'fblrt'); b.at(0, 0.75, 0, () => twoFaces(b), 0, 1.75) })
      if (b.level) for (const s of SIDES) b.at(s * (D.beams.x + 0.1), D.eave + 0.15, D.beams.front, () => H.leafOn(b, 0.75, 0.95, { stone: IVORY, leafy: SEA }))
    } },
    market: { versions: ['near', 'far'], cell: 0.15, draw: (b) => {
      const [[x, z]] = things; b.at(x, 0, z, () => H.stall(b, [{ color: 0xe9dcc0, top: 0x9a5a8a, r: 0.1 }, { color: 0xc77a3a, top: 0xe0a552, r: 0.085 }, { color: 0x7f9a3f, top: 0xb9c86a, r: 0.11 }], OXBLOOD))
      if (b.level) { b.at(2.2, D.high, 3.95, () => K.person(b, { long: true, tunic: IVORY, cloak: SEA, hair: 0xb8aea0, staff: near(b) })) }
    } },
  },
}
