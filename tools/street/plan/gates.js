// Shared by the plans of the old wall's gates (kit/gates.js draws them): the arch's curve, and what is solid. No three.js here.
const { sin, cos, asin, sqrt, min } = Math
// The arch's circle; at(t, q) is the point q metres outside it, t from -1 (left springing) to 1.
export function arcOf({ r, spring, rise }) {
  const R = (r * r + rise * rise) / (2 * rise), y = spring + rise - R, a = asin(min(1, r / R))
  return { R, y, a, at: (t, q = 0) => [(R + q) * sin(a * t), y + (R + q) * cos(a * t)], half: (v, q = 0) => { const h = (R + q) ** 2 - (v - y) ** 2; return h > 0 ? sqrt(h) : 0 } }
}
// What is solid of it, for the camera and the walker: [x, z, w, d, from, to].
export function gateBoxes(D, steps = 5) {
  const A = arcOf(D), z = (D.z0 + D.z1) / 2, d = D.z1 - D.z0, list = []
  for (const [a, c] of [[D.xl, -D.r], [D.r, D.xr]]) list.push([(a + c) / 2, z, c - a, d, 0, D.spring])
  for (let i = 0; i < steps; i++) { const y0 = D.spring + (D.rise * i) / steps, y1 = D.spring + (D.rise * (i + 1)) / steps, h = A.half(y1); for (const [a, c] of [[D.xl, -h], [h, D.xr]]) list.push([(a + c) / 2, z, c - a, d, y0, y1]) }
  list.push([(D.xl + D.xr) / 2, z, D.xr - D.xl, d, D.spring + D.rise, D.top])
  return list
}
