// Three boats on the river: the ferryman's own, which stays, and two that carry goods up from the sea (the one with the grain comes
// back when the ledger is settled). Drawn plank by plank from sections
// along the hull: keel, bilge, a painted strake, the rail; bow to +z.
export function boats(scene) {
  const fleet = [], { sin, cos, abs, min } = Math
  const tri = (a, b, c, col) => solid([a, c, b].map(([x, y, z]) => [x, z, y]), col)
  const quad = (a, b, c, d, col) => (tri(a, b, c, col), tri(a, c, d, col))
  const both = (a, b, c, d, col) => (quad(a, b, c, d, col), quad(d, c, b, a, col))
  const beam = (a, b, r, col, n = 5) => { // a round spar from a to b
    const v = new T.Vector3(...b).sub(new T.Vector3(...a)), l = v.length(), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.divideScalar(l)), 'YXZ')
    cyl((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, r, l, col, n, 0.85, e.z, e.y, e.x)
  }
  const jar = (x, y, z, col) => { cyl(x, y + 0.13, z, 0.05, 0.26, col, 6, 3.4); cyl(x, y + 0.38, z, 0.17, 0.24, col, 6, 0.45); cyl(x, y + 0.6, z, 0.07, 0.22, col, 6, 1.2) }
  for (let i = 0; i < 3; i++) {
    const hull = new T.Group(), cargo = i > 0, N = 12, wide = cargo ? 1.36 : 1.16, paint = [0x1f6f74, 0xa8322a, 0xc98a2c][i]
    scene.add(hull)
    const at = (k) => { // one section: the points from keel to rail outside, then down inside
      const t = (k / N) * 2 - 1, b = wide * (1 - abs(t) ** 2.7) + 0.05 * (1 - abs(t)), up = t * t, z = t * 3.45, rail = 0.78 + 0.5 * up * up + (t > 0 ? 0.14 : 0.3) * up ** 3
      return [[0, -0.3 + 0.62 * up ** 3, z * 0.95], [b * 0.7, -0.12 + 0.55 * up ** 3, z * 0.97], [b * 0.96, rail - 0.36, z], [b, rail - 0.12, z], [b * 1.04, rail, z], [b * 0.9, rail, z], [b * 0.68, 0.2 + 0.7 * up ** 3, z * 0.96], [0, 0.18 + 0.7 * up ** 3, z * 0.96]]
    }
    const skin = [0x3b2a22, 0x7d4e30, paint, 0xe2b36a, 0xe2b36a, 0x8a5a38, 0x9a6a42]
    for (let k = 0; k < N; k++) {
      const p = at(k), q = at(k + 1), flip = ([x, y, z]) => [-x, y, z]
      for (let j = 0; j < 7; j++) {
        const c = j === 6 && k % 2 ? 0x8c5e3a : skin[j]
        quad(p[j], p[j + 1], q[j + 1], q[j], c)
        quad(...[q[j], q[j + 1], p[j + 1], p[j]].map(flip), c)
      }
      if (k && k % 2 === 0) for (const s of [-1, 1]) beam([s * p[6][0], p[6][1], p[6][2]], [s * p[5][0] * 0.98, p[5][1] - 0.03, p[5][2]], 0.045, 0x6a4028, 4) // ribs
    }
    // Stem and stern: a post at the bow with an eye on either side, a stern that curls over like a goose's neck.
    beam([0, 0.2, 3.28], [0, 1.62, 3.62], 0.09, wood)
    const neck = [[0, 0.3, -3.28], [0, 1.4, -3.62], [0, 1.95, -3.5], [0, 2.2, -3.16], [0, 2.1, -2.86]]
    for (let k = 1; k < neck.length; k++) beam(neck[k - 1], neck[k], 0.11 - k * 0.014, k > 2 ? 0xe2b36a : wood, 6)
    for (const s of [-1, 1]) {
      const eye = wide * (1 - 0.8 ** 2.7) + 0.02 // (where the painted strake is at z 2.76)
      cyl(s * eye, 0.86, 2.77, 0.13, 0.03, ivory, 9, 1, 0, s * 0.95, pi / 2)
      cyl(s * (eye + 0.012), 0.86, 2.78, 0.06, 0.03, dark, 7, 1, 0, s * 0.95, pi / 2)
      beam([s * (wide * 0.72), 1.35, -2.45], [s * (wide * 1.02), -0.25, -3.05], 0.05, 0x9a6a42) // the two steering oars
      box(s * wide * 1.0, -0.1, -3, 0.06, 0.62, 0.3, 0x9a6a42, 0, 0, 0.35)
    }
    beam([-wide * 0.95, 1.2, -2.4], [wide * 0.95, 1.2, -2.4], 0.06, wood)
    // What it carries.
    if (cargo) {
      box(0, 0.3, 0.1, 1.7, 0.06, 3.5, 0xc9a070)
      if (i === 1) {
        for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) jar((c - 1.5) * 0.4, 0.34, 1.5 - r * 0.42 + (c % 2) * 0.08, [brick, 0xd08a5a, 0xb5653f][(r + c) % 3])
        for (let c = 0; c < 3; c++) jar((c - 1) * 0.42, 0.92, 0.55 - c * 0.3, [0xd08a5a, brick, 0xb5653f][c])
      } else {
        for (const [x, y, z, a] of [[-0.4, 0.55, 1.3, 0.2], [0.42, 0.55, 1.2, -0.2], [-0.42, 0.55, 0.4, -0.1], [0.4, 0.55, 0.3, 0.15], [0, 0.95, 0.85, 0.5]]) rock(x, y, z, 0.42, 0.26, 0.34, 0xe0bf86, 0, a)
        for (const [x, z, h] of [[-0.42, -0.65, 0.62], [0.42, -0.7, 0.5]]) { box(x, 0.33 + h / 2, z, 0.68, h, 0.62, 0xa3784a); for (const y of [0.2, 0.75]) box(x, 0.33 + h * y, z, 0.71, 0.06, 0.65, 0x6a4028) }
      }
    } else {
      for (const z of [-1.5, 0.35, 1.6]) box(0, 0.62, z, 1.95 - abs(z) * 0.22, 0.08, 0.34, 0xa3784a)
      vase(0.32, 0.24, 1.05, 0.3, brick)
      cyl(-0.32, 0.4, 0.95, 0.3, 0.3, 0xc8a05e, 8, 1.25) // a basket, a net thrown down, two oars
      for (let k = 0; k < 6; k++) rock(-0.1 + sin(k * 1.1) * 0.24, 0.32, -0.55 + cos(k * 1.1) * 0.26, 0.2, 0.12, 0.2, k % 2 ? 0x8f9f8a : 0x7a8a76)
      for (const s of [-1, 1]) { beam([s * 0.72, 0.72, -1.6], [s * 0.66, 0.78, 1.7], 0.035, 0xc9a070, 4); box(s * 0.655, 0.785, 2, 0.17, 0.03, 0.62, 0xc9a070) }
    }
    // Mast, yard and a square sail, full of wind, sewn from strips.
    const mz = -0.95, top = cargo ? 4.15 : 3.75, half = cargo ? 1.45 : 1.2, low = cargo ? 1.75 : 1.55
    cyl(0, top / 2 + 0.3, mz, 0.085, top, wood, 7, 0.7)
    beam([-half - 0.15, top - 0.25, mz + 0.08], [half + 0.15, top - 0.25, mz + 0.08], 0.055, wood)
    const C = 7, R = 4, sail = (c, r) => { const u = c / C, v = r / R; return [(u - 0.5) * 2 * half * (1 - 0.05 * sin(v * pi)), top - 0.3 - (top - low) * v + 0.08 * cos((u - 0.5) * pi) * (r === R ? 1 : 0), mz + 0.12 + 0.62 * sin(min(1, v * 0.62 + 0.08) * pi) * (0.35 + 0.65 * cos((u - 0.5) * pi)) + (c % 2 ? 0.05 : 0)] }
    for (let c = 0; c < C; c++) for (let r = 0; r < R; r++) both(sail(c, r + 1), sail(c + 1, r + 1), sail(c + 1, r), sail(c, r), c % 2 ? 0xf3e7cb : [0x1f8086, 0xb5382c, 0xd99a35][i])
    for (const s of [-1, 1]) {
      beam([0, top + 0.1, mz], [s * wide * 0.95, 0.85, mz - 0.5], 0.018, 0xb89a5a, 3)
      const [x, y, z] = sail(s > 0 ? C : 0, R)
      beam([x, y, z], [s * wide * 0.72, 1.05, -2.2], 0.015, 0xb89a5a, 3)
    }
    beam([0, top + 0.1, mz], [0, 1.55, 3.55], 0.018, 0xb89a5a, 3)
    batch(hull)
    hull.scale.setScalar(i ? 2.2 : 1.8)
    // (on the bigger map the bank runs across where the small one lay: it floats beside it, along the bank)
    const off = PLAN && !i
    hull.userData.yaw = i ? 0.08 : off ? 0.75 : 0.38
    hull.position.set(metre([-229, -236, -250][i]) - (off ? 8.5 : 0), 0, metre([126, 198, 290][i]))
    fleet.push(hull)
  }
  return fleet
}

