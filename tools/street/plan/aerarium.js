// The Aerarium, the vaults under the Temple of Saturn: measures (the model reads them from here too), where you can walk, what is solid, viewpoints and quest spots.
// Metres, in the game's own frame: x across, the doors at z = 0, opening inwards, the vaults towards -z, the Forum at z > 0. All on one floor.
const { abs, hypot } = Math, SIDES = [1, -1]
// The numbers of the game's aerarium.js.
export const VAULT = {
  at: [5.6, 14.9], // where this frame's origin lies in the temple's (gallery/plan/saturn.js, `treasury`)
  door: { half: 1.3, high: 3.3 }, vestibule: [-2.4, 2.4, -4, 0], corridor: [-2, 2, -21, -4], spring: 3, low: 2.1,
  bays: [{ id: 'gold', name: 'First bay', r: [-8.5, -2, -11, -5] }, { id: 'silver', name: 'Second bay', r: [2, 8.5, -11, -5] }, { id: 'reserve', name: 'Third bay', r: [-8.5, -2, -19, -12.5] }, { id: 'decrees', name: 'The decrees', r: [2, 8.5, -19, -12.5] }],
  oil: [-1.6, 1.6, -24, -21], way: 0.7, wayHigh: 2.1, // half the opening to the oil store, and its height
  wall: 0.25, // the walls of the bays are half a metre thick and stand on the lines above, so each room is this much smaller
  standards: [-19.6, -20.4],
  drain: { x: -4.4, z: -15.6, r: 0.42 }, lamps: [[-1.6, -2.4], [1.7, -8], [-1.7, -15.5], [0, -22.6]],
  chest: [-6.9, -9.65], table: { x: -1.5, z: -3.2, w: 0.9, d: 1.3 }, scales: [1.44, -3.4], piles: [[-4.2, -9.3, 30], [4.2, -7.2, 30], [4.2, -9.3, 30], [6.3, -7.2, 14]], sacks: [-7.2, -18.2, 0.44], // sacks: the first of five by five, and how far apart
}
// Where the quest hides things and where people stand (the game's own numbers, for checking).
export const SPOTS = {
  hiding: { decrees: [6.4, -16.2], oil: [0.9, -23.1], sacks: [-6.8, -17.6], dust: [-8, -13.4], plate: [-6.9, -9.8], tunic: [0.6, -5.6] },
  stands: [[1.25, -4.6], [-0.6, -6.6], [-3.1, -14.3], [-1.1, -7.4], [-3.75, -14.8], [-1.05, -4.3], [-1.6, -6], [-4.3, -15.45], [0.7, -8.8], [5, -14.8], [-6.4, -17.2], [-4.7, -15.6], [-1.75, -1.6], [1.8, -1.4], [1.4, -11.6], [-1.4, -12]],
}
// ---- where you can walk. Null where nobody can stand.
const V = VAULT
const within = (x, z, [a, c, d, e], g = 0) => x > a + g && x < c - g && z > d + g && z < e - g, near = (x, z, [a, c], r) => hypot(x - a, z - c) < r
export function vaults(x, z) {
  if (z > -0.6) return z > 4 || (z > 1.2 ? abs(x) > 4 : abs(x) > V.door.half - 0.3) ? null : 0
  if (V.lamps.some((q) => near(x, z, q, 0.45))) return null
  if (z > V.vestibule[2]) return x > -1.0 && x < (z > -1.45 ? 1.0 : 1.12) ? 0 : null
  const inBay = V.bays.some(({ id, r }) => {
    if (!within(x, z, [r[0] < 0 ? r[0] + 1.35 : 1.5, r[0] < 0 ? -1.5 : r[1] - (id === 'silver' ? 3.2 : 1.6), r[2] + 1.05, r[3] - 1.05])) return false
    if (id === 'gold' && abs(x - V.chest[0]) < 1.0 && z < V.chest[1] + 0.75) return false
    if (id === 'reserve' && ((x < -5.0 && z < -16.1) || near(x, z, [V.drain.x, V.drain.z], 0.75))) return false
    return !V.piles.some(([a, c]) => abs(x - a) < 1.2 && abs(z - c) < 1.2)
  })
  if (inBay) return 0
  if (z > V.corridor[2] + 0.45) return abs(x) < (z > -4.6 ? 1.1 : 1.55) ? 0 : null
  return null // the priests' store: you look in through its low door
}
// ---- solid parts: [u, v, width, depth, from, to]
const boxes = { vault: [], fittings: [], treasure: [] }
{
  for (const s of SIDES) {
    boxes.vault.push([s * 5.6, 0.4, 8.6, 0.8, 0, 4.2], [s * 5.7, -2.6, 6.6, 5.3, 0, 4.2], [s * 5.4, -11.75, 6.8, 2, 0, 4.2], [s * 5.4, -20, 6.8, 2.5, 0, 4.2], [s * 8.8, -12, 1.1, 24, 0, 5], [s * 1.9, -22.7, 0.6, 3.4, 0, 3], [s * (V.way + 1.6) / 2 , -21, 1.6 - V.way + 0.4, 0.5, 0, 5])
    boxes.fittings.push([s * 7.9, -8, 0.7, 5.6, 0, 1.9], [s * 5.3, -5.45, 4.8, 0.7, 0, 1.6], [s * 5.3, -10.55, 4.8, 0.7, 0, 1.6], [s * 7.9, -15.75, 0.7, 6.2, 0, 2.1])
  }
  boxes.vault.push([0, -24.2, 4, 0.4, 0, 3]); boxes.fittings.push([5.2, -12.8, 4.8, 0.5, 0, 2.1], [5.2, -18.7, 4.8, 0.5, 0, 2.1], [V.table.x, V.table.z, V.table.w, V.table.d, 0, 0.9], [...V.chest, 1.24, 0.8, 0, 1.4], ...V.lamps.map((q) => [...q, 0.4, 0.4, 0, 1.8]))
  for (const [x, z] of V.piles) boxes.treasure.push([x, z, 1.75, 1.75, 0, 1.2]); boxes.treasure.push([-6.32, -17.32, 2.3, 2.3, 0, 0.5])
}
const put = ['vault', 'vaulting', 'fittings', 'treasure', 'open', 'daylight'].map((piece) => ({ piece }))
export default {
  r: 30,
  vault: V, spots: SPOTS, boxes, floor: (u, v) => vaults(u, v) ?? 0,
  // From above, with the vaults lifted off: the plan of the hiding game.
  outside: ['vault', 'fittings', 'treasure', 'open'].map((piece) => ({ piece })),
  views: [{ from: [0.12, 1, 0.55], aim: [0, 0, -12], fit: 22, wide: 34 }, { from: [0.02, 0.75, -1], aim: [0, 0, -13], fit: 22, wide: 34 }],
  inside: {
    r: 28, put, floor: vaults, people: [[1.35, -10.9, -2.4], [6.9, -15.4, 1.5]],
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
      day: { sunFrom: [6, 30, 34], sunAt: [0, 1, -8], sunReach: 28, sunI: 0.35, hemiSky: 0xfff0dc, hemiGround: 0xd0b596, hemiI: 1.75, lamp: 0.5, fogNear: 60 },
      dusk: { sunFrom: [6, 30, 34], sunAt: [0, 1, -8], sunReach: 28, sunI: 0.15, hemiSky: 0xffe2c4, hemiGround: 0xb08e72, hemiI: 1.4, lamp: 0.65, fogNear: 60 },
      night: { sunFrom: [6, 30, 34], sunAt: [0, 1, -8], sunReach: 28, sunI: 0.12, hemiSky: 0xffdcba, hemiGround: 0xa08268, hemiI: 1.3, lamp: 0.68, fogNear: 60 },
    },
  },
}
