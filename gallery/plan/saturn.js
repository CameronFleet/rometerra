// The Temple of Saturn, Rome's treasury: its measures (the model reads them from here too), where you can walk, what is solid, viewpoints and quest spots.
// Metres. Outside: the middle of the lot (18 x 32) is the origin, front = +z (steps), +x is the long side towards the open square and the Rostra.
// The treasury (`inside`) is a scene of its own in the game's own frame for it: x across, the doors at z = 0, opening inwards, the vaults towards -z, the Forum at z > 0.
// VAULT.at says where that frame's origin lies outside: the middle of the doorway in the right-hand block of the podium's front.
const { abs, floor, hypot, PI: pi } = Math
const SIDES = [1, -1], range = (n) => Array.from({ length: n }, (_, i) => i)
export const D = {
  w: 18, d: 32, X: 9, Z: 16, rise: 0.1625, tread: 0.4,
  podium: { x: 8.3, back: -15.3, front: 3.1, high: 5.2 }, // 32 steps up
  fore: { front: 14.9, high: 4.225 }, // the two blocks beside the stair, 26 steps up
  stair: { half: 2.75, lower: 26, upper: 6, landing: 0.8 }, // a third of the front's width
  cols: { xs: [-7.35, -4.55, -1.75, 1.75, 4.55, 7.35], z: 2.3, gap: 2.8, deep: 2, h: 8.2, r: 0.5 },
  room: { x: 7.7, front: -6.1, back: -14.8, thick: 0.75, door: { half: 1.5, high: 5.7 } }, // the god's room; you look in, you don't go in
  beams: { x: 7.78, front: 2.73, back: -14.88, high: 1.55 }, slope: 0.36, out: 0.73,
  door: { x: 5.6, half: 1.3, high: 3.3 }, // the treasury
  board: { u: -11.2, w: 5.6, v: 1.05, h: 2.15 }, // the notice board, on the long side: u counts towards the back
  scales: { x: 6.0, z: 10.6 }, urn: { x: -5.6, z: 9.6 }, bowls: [[-3.75, 13.9], [3.75, 13.9]],
  statue: { z: -12.4 },
}
const P = D.podium, F = D.fore, S = D.stair
D.top = P.front + D.tread * (S.upper - 1) + S.landing // the face of the lower flight's top riser
D.foot = D.top + D.tread * (S.lower - 1)
D.eave = P.high + D.cols.h + D.beams.high * 1.02
D.ridge = D.eave + 0.2 + D.slope * (D.beams.x + D.out)
// The treasury's plan, in its own frame (the game's aerarium.js, its numbers).
export const VAULT = {
  at: [D.door.x, F.front],
  door: { half: 1.3, high: 3.3 }, vestibule: [-2.4, 2.4, -4, 0], corridor: [-2, 2, -21, -4], spring: 3, low: 2.1,
  bays: [{ id: 'gold', name: 'First bay', r: [-8.5, -2, -11, -5] }, { id: 'silver', name: 'Second bay', r: [2, 8.5, -11, -5] }, { id: 'reserve', name: 'Third bay', r: [-8.5, -2, -19, -12.5] }, { id: 'decrees', name: 'The decrees', r: [2, 8.5, -19, -12.5] }],
  oil: [-1.6, 1.6, -24, -21], way: 0.7, // half the opening to the oil store
  drain: { x: -4.4, z: -15.6, r: 0.42 }, lamps: [[-1.6, -2.4], [1.7, -8], [-1.7, -15.5], [0, -22.6]],
  chest: [-6.9, -9.65], table: { x: -1.5, z: -3.2, w: 0.9, d: 1.3 }, scales: [1.44, -3.4], piles: [[-4.2, -9.3, 30], [4.2, -7.2, 30], [4.2, -9.3, 30], [6.3, -7.2, 14]], sacks: [-7.2, -18.2, 0.44], // sacks: the first of five by five, and how far apart
}
// Where the quest hides things and where people stand (the game's own numbers, for checking).
export const SPOTS = {
  hiding: { decrees: [6.4, -16.2], oil: [0.9, -23.1], sacks: [-6.8, -17.6], dust: [-8, -13.4], plate: [-6.9, -9.8], tunic: [0.6, -5.6] },
  stands: [[1.25, -4.6], [-0.6, -6.6], [-3.1, -14.3], [-1.1, -7.4], [-3.75, -14.8], [-1.05, -4.3], [-1.6, -6], [-4.3, -15.45], [0.7, -8.8], [5, -14.8], [-6.4, -17.2], [-4.7, -15.6], [-1.75, -1.6], [1.8, -1.4], [1.4, -11.6], [-1.4, -12]],
}
// ---- outside: the steps and the porch. Null where nobody can stand.
export function steps(x, z) {
  const ax = abs(x)
  if (z >= F.front + 0.4 && !(ax < S.half && z < D.foot + D.tread)) return z > D.Z + 0.1 || ax > S.half + 0.5 ? (z > F.front + 0.75 ? 0 : null) : null
  if (z > D.top - 0.001) return ax < S.half - 0.35 ? F.high - D.rise * Math.max(0, floor((z - D.top) / D.tread + 1)) : ax > P.x + 0.7 ? 0 : null
  if (z > P.front) { if (ax > S.half - 0.35) return ax > P.x + 0.7 ? 0 : null; const k = floor((z - P.front) / D.tread) + 1; return k > S.upper ? F.high : P.high - D.rise * k }
  if (z > P.back - 0.7 && ax < P.x + 0.7) { // the porch, a strip kept clear along its edges
    if (z < D.room.front + 0.4 || ax > 6.5) return null
    if (z > P.front - 1.5 && ax > S.half - 0.35) return null
    return D.cols.xs.some((c) => hypot(x - c, z - D.cols.z) < D.cols.r + 0.25) ? null : P.high
  }
  return 0
}
// ---- the vaults, all on one floor
const V = VAULT, within = (x, z, [a, c, d, e], g = 0) => x > a + g && x < c - g && z > d + g && z < e - g, near = (x, z, [a, c], r) => hypot(x - a, z - c) < r
export function vaults(x, z) {
  if (z > -0.6) return z > 4 || (z > 0.6 ? abs(x) > 4 : abs(x) > V.door.half - 0.3) ? null : 0
  if (V.lamps.some((q) => near(x, z, q, 0.45))) return null
  if (z > V.vestibule[2]) return x > -1.0 && x < 1.12 ? 0 : null
  const inBay = V.bays.some(({ id, r }) => {
    if (!within(x, z, [r[0] < 0 ? r[0] + 1.35 : 1.5, r[0] < 0 ? -1.5 : r[1] - (id === 'silver' ? 3.2 : 1.6), r[2] + 1.05, r[3] - 1.05])) return false
    if (id === 'gold' && abs(x - V.chest[0]) < 1.0 && z < V.chest[1] + 0.75) return false
    if (id === 'reserve' && ((x < -5.0 && z < -16.1) || near(x, z, [V.drain.x, V.drain.z], 0.75))) return false
    return !V.piles.some(([a, c]) => abs(x - a) < 1.2 && abs(z - c) < 1.2)
  })
  if (inBay) return 0
  if (z > V.corridor[2] + 0.45) return abs(x) < (z > -4.6 ? 1.1 : 1.55) && !(abs(z + 11.75) < 0.7 && abs(x) > 1.35) ? 0 : null
  return null // the priests' store: you look in through its low door
}
// ---- solid parts: [u, v, width, depth, from, to]
const boxes = { podium: [], temple: [], roof: [], things: [], people: [], shut: [], vault: [], fittings: [], treasure: [] }
{
  const mid = (P.front + P.back) / 2, t = D.door, w = P.x - S.half
  boxes.podium.push([0, mid, 2 * P.x + 0.6, P.front - P.back + 0.6, 0, P.high], [-(P.x + S.half) / 2, (F.front + P.front) / 2, w, F.front - P.front, 0, F.high])
  boxes.podium.push([(P.x + S.half) / 2, (F.front - 1 + P.front) / 2, w, F.front - 1 - P.front, 0, F.high]) // behind the doorway
  boxes.podium.push([(S.half + t.x - t.half) / 2, F.front - 0.5, t.x - t.half - S.half, 1, 0, F.high], [(P.x + t.x + t.half) / 2, F.front - 0.5, P.x - t.x - t.half, 1, 0, F.high], [t.x, F.front - 0.5, 2 * t.half, 1, t.high, F.high])
  boxes.shut.push([t.x, F.front - 0.5, 2 * t.half, 0.4, 0, t.high])
  const c = D.cols; for (const x of c.xs) boxes.temple.push([x, c.z, 1.25, 1.25, P.high, P.high + c.h]); for (const s of SIDES) for (const i of range(c.deep)) boxes.temple.push([s * 7.35, c.z - c.gap * (i + 1), 1.25, 1.25, P.high, P.high + c.h])
  const R = D.room, B = D.beams; boxes.temple.push([0, (R.front + R.back) / 2, 2 * R.x, R.front - R.back, P.high, P.high + c.h]); boxes.roof.push([0, (B.front + B.back) / 2, 2 * B.x, B.front - B.back, P.high + c.h, D.eave + 1.6])
  boxes.things.push([D.scales.x, D.scales.z, 1.0, 1.0, F.high, F.high + 3.3], [D.urn.x, D.urn.z, 1.8, 1.8, F.high, F.high + 3.2], ...D.bowls.map(([x, z]) => [x, z, 1.1, 1.1, F.high, F.high + 1.4]))
  for (const x of [3.75, 7.45]) boxes.people.push([x, 15.6, 0.8, 0.6, 0, 2.2])
  // the treasury, in its own frame
  for (const s of SIDES) {
    boxes.vault.push([s * 5.6, 0.4, 8.6, 0.8, 0, 4.2], [s * 5.7, -2.25, 6.6, 4.5, 0, 4.2], [s * 5.4, -11.75, 6.8, 1.5, 0, 4.2], [s * 5.4, -20.25, 6.8, 2.5, 0, 4.2], [s * 8.9, -12, 0.8, 24, 0, 5], [s * 1.9, -22.7, 0.6, 3.4, 0, 3], [s * (V.way + 1.6) / 2 , -21, 1.6 - V.way + 0.4, 0.5, 0, 5])
    boxes.fittings.push([s * 7.9, -8, 0.7, 5.6, 0, 1.9], [s * 5.3, -5.45, 4.8, 0.7, 0, 1.6], [s * 5.3, -10.55, 4.8, 0.7, 0, 1.6], [s * 7.9, -15.75, 0.7, 6.2, 0, 2.1])
  }
  boxes.vault.push([0, -24.2, 4, 0.4, 0, 3]); boxes.fittings.push([5.2, -12.8, 4.8, 0.5, 0, 2.1], [5.2, -18.7, 4.8, 0.5, 0, 2.1], [V.table.x, V.table.z, V.table.w, V.table.d, 0, 0.9], [...V.chest, 1.24, 0.8, 0, 1.4], ...V.lamps.map((q) => [...q, 0.4, 0.4, 0, 1.8]))
  for (const [x, z] of V.piles) boxes.treasure.push([x, z, 1.75, 1.75, 0, 1.2]); boxes.treasure.push([-6.32, -17.32, 2.3, 2.3, 0, 0.5])
}
const outside = ['podium', 'temple', 'roof', 'tablets', 'things', 'people', 'cella', 'shut'].map((piece) => ({ piece }))
const within2 = ['vault', 'vaulting', 'fittings', 'treasure', 'open', 'daylight'].map((piece) => ({ piece }))
const people = [ // about the foot of the podium: readers before the board, a clerk's callers, idlers
  [10.6, 11.9, -1.7], [10.9, 10.2, -1.45], [12.3, 11.1, -1.5], [10.5, 4.6, -1.6], [11.3, -2.6, -1.35], [10.5, -8.8, -1.8], [9.6, 18.9, -2.4], [-1.1, 12.1, 3.1, 4.225 - 0.1625 * 17], [0.9, 17.8, 3.0], [-6.3, 18.4, 2.6], [1.2, 0.9, 0.3, 5.2],
]
export default {
  r: 26,
  // Where the treasury's frame lies outside, for cutscenes that show its door from the Forum: a point [x, z] of that frame with z > 0 is [x + at[0], z + at[1]] here.
  vault: V, spots: SPOTS,
  views: [
    { from: [1, 0.2, 0.62], aim: [2, 7.4, 1.5], fit: 33, wide: 58 }, { from: [1, 0.1, 0.02], aim: [4, 7.6, 0], fit: 37, wide: 64 }, { from: [0.12, 0.12, 1], aim: [0.6, 7.6, 6], fit: 24, wide: 50 },
    { from: [0.55, 0.1, 1], aim: [6.6, 3.0, 13], fit: 10.5, wide: 22 }, { from: [-1, 0.45, -0.75], aim: [0, 7, -1], fit: 38, wide: 72 },
  ],
  outside, people, boxes,
  fade: { roof: ['roof'] },
  doors: { podium: [[D.door.x, F.front]], temple: [[0, D.room.front]] },
  floor: (u, v) => steps(u, v) ?? 0, steps,
  signs: { tablets: [
    { text: 'AB AERARIO', x: P.x + 0.2, y: 2.83, z: -D.board.u, w: 2.7, h: 0.3, yaw: pi / 2, ink: '#a5281c' },
    { text: 'QVI AERARIO DEBENT', x: -5.5, y: 2.72, z: F.front + 0.2, w: 2.2, h: 0.22, ink: '#a5281c' },
  ] },
  inside: {
    r: 28, put: within2, floor: vaults, people: [[1.35, -10.9, -2.4], [6.9, -15.4, 1.5]],
    fade: { lid: ['vaulting'] }, // lift the vaults off to look down on the plan (the hiding game)
    views: [
      { name: 'Down the vaults', at: [0.5, -1.4], look: [-0.5, 1.6, -13], fov: 84 },
      { name: 'The gold', at: [-1.2, -6.6], look: [-7.2, 1.0, -9], fov: 84 },
      { name: 'The Senate’s decrees', at: [1.2, -13.9], look: [7.4, 1.4, -17], fov: 84 },
      { name: 'The third bay', at: [-1.2, -13.8], look: [-5.6, 0.6, -17.2], fov: 86 },
      { name: 'Back to the doors', at: [-0.3, -10], look: [0.2, 1.7, 0], fov: 80 },
    ],
    entrances: [{ name: 'The bronze doors, from the Forum', at: [0, 1.2] }],
    quests: [
      { name: 'Behind the decrees', at: [6.2, -16.2], why: 'Two hundred years of laws in boxes. Nobody would miss one more tablet here, and nobody would find it either.' },
      { name: 'The priests’ oil', at: [0.5, -20.2], why: 'Oil for the god: his statue was kept full of it. A dry ledger would come out of a jar ruined, but safe.' },
      { name: 'Among the sacks', at: [-4.6, -17.2], why: 'Twenty-five places and twenty-four sacks. The dust in the empty place is even, so it has been gone for a while.' },
      { name: 'The shelf in the dust', at: [-6.8, -14.0], why: 'The old gold. Fingers leave marks here that a lamp shows up.' },
      { name: 'The chest of plate', at: [-6.7, -8.4], why: 'Silver cups from old wars, entered by the piece. The last clerk miscounted, or somebody wanted him to.' },
      { name: 'In the corridor', at: [0.6, -5.6], why: 'Between the lamp and the doors: whoever stands here hears every word from the Forum.' },
      { name: 'The drain', at: [-3.5, -15.3], why: 'A grating over a tunnel older than the temple. It leads to the great sewer, and out.' },
    ],
    light: {
      day: { sunFrom: [6, 30, 34], sunAt: [0, 1, -8], sunReach: 28, sunI: 0.35, hemiSky: 0xffe2b8, hemiGround: 0xc08a5c, hemiI: 1.75, lamp: 0.75, fogNear: 60 },
      dusk: { sunFrom: [6, 30, 34], sunAt: [0, 1, -8], sunReach: 28, sunI: 0.15, hemiSky: 0xffd2a0, hemiGround: 0x9a6a48, hemiI: 1.45, lamp: 0.85, fogNear: 60 },
      night: { sunFrom: [6, 30, 34], sunAt: [0, 1, -8], sunReach: 28, sunI: 0.12, hemiSky: 0xffcc98, hemiGround: 0x8a5e42, hemiI: 1.35, lamp: 0.85, fogNear: 60 },
    },
  },
}
