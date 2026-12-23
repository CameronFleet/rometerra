// The Great Altar of Hercules in the cattle market: measures (the model reads them from here), floor, solid parts, viewpoints and quest spots. Metres; the middle of the lot (10 x 8.75) is the origin, front +z.
const { abs, floor, min, max, hypot } = Math
export const D = { cz: -0.75, X: 4.75, Z: 3.45, n: 4, rise: 0.1625, tread: 0.4, altar: { x: -1.25, z: -0.75, w: 1.55, d: 0.75, h: 1.5 }, god: { x: 2.35, z: -0.85, w: 1.3, h: 1.35, tall: 2.7 }, trader: [-1.0, 3.55], calf: [-2.75, 3.5], priest: [-1.25, 1.05] }
const A = D.altar, G = D.god
export function height(x, z) {
  const d = min(D.X - abs(x), D.Z - abs(z - D.cz))
  if (hypot(x - D.trader[0], z - D.trader[1]) < 0.8 || (abs(x - D.calf[0]) < 1.5 && abs(z - D.calf[1]) < 0.8) || hypot(x - D.priest[0], z - D.priest[1]) < 0.95) return null
  if (abs(abs(x) - 4.78) < 0.55 && min(abs(z - D.cz - 3.4), abs(z - D.cz + 3.4)) < 0.55) return null // the boundary stones
  if (d <= 0) return 0
  if ((abs(x - A.x) < A.w + 0.85 && abs(z - A.z) < A.d + 0.75) || (abs(x - G.x) < G.w / 2 + 0.55 && abs(z - G.z) < G.w / 2 + 0.55)) return null
  return D.rise * min(D.n, floor(d / D.tread) + 1)
}
const steps = Array.from({ length: D.n }, (_, i) => [0, D.cz, 2 * (D.X - i * D.tread), 2 * (D.Z - i * D.tread), 0, D.rise * (i + 1)])
const put = [{ piece: 'altar' }], people = [[2.6, 3.7, 3.0]]
export default {
  r: 14, outside: put, people, floor: () => 0,
  boxes: { altar: [...steps, [A.x, A.z, 2 * A.w + 0.7, 2 * A.d + 0.7, 0, 2.4], [G.x, G.z, G.w + 0.2, G.w + 0.2, 0, 4.8]] },
  views: [{ from: [0.35, 0.16, 1], aim: [0, 2.2, 0], fit: 7.5, wide: 15 }, { from: [-0.5, 0.18, -1], aim: [0, 2.2, 0], fit: 7.5, wide: 15 }, { from: [0.9, 0.2, 0.7], aim: [1.6, 3, -0.6], fit: 4.4, wide: 9 }],
  inside: {
    r: 15, put, ground: true, floor: height,
    views: [{ name: 'Before the altar', at: [0.6, 6.6], look: [0, 2.2, -0.8], fov: 62 }, { name: 'On the steps', at: [0.75, 1.3], look: [2.4, 2.6, -0.9], fov: 70 }],
    entrances: [{ name: 'From the market', at: [0, 5.4] }, { name: 'From the Via Aurelia', at: [0, -5.6] }],
    quests: [{ name: 'On the steps of the altar', at: [0.75, 1.3], why: 'People swear oaths here, and seal their bargains.' }],
    people: [[0.75, 1.3, 2.6]], light: { day: { lamp: 0.06 }, dusk: { lamp: 1.2 }, night: { lamp: 1.3 } },
  },
}
