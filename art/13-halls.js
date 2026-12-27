// The nave runs east-west. Two ranks carry the galleries and an open
// truss above each bay. Keep the centre bay clear opposite the doorway.
function basilica(w, d) {
  const blue = 0x174056,
    jade = 0x21736e
  const bays = [-15, -10, -5, -2.5, 2.5, 5, 10, 15]
  for (const side of [-1, 1]) {
    const z = side * 4.7
    for (const x of bays) {
      column(x, z, 0.09, 7, 0.52)
      cyl(x, 0.87, z, 0.56, 1.13, jade)
      cyl(x, 1.47, z, 0.57, 0.13, gold)
      column(x, z, 8.55, 6.3, 0.39)
      cyl(x, 8.89, z, 0.52, 0.33, gold)
      if (side < 0) continue
      for (const s of [-1, 1]) {
        box(x, 15.57, s * 2.36, 0.36, 0.43, 5.58, wood, 0, 0, s * 0.51)
        box(x, 15.04, s * 3.67, 0.46, 0.51, 1.9, trim)
      }
      box(x, 14.87, 0, 0.51, 0.48, 10.38, wood)
      box(x, 14.59, 0, 0.19, 0.08, 10.38, gold)
      box(x, 15.97, 0, 0.27, 2.14, 0.27, wood)
    }
    box(0, 7.87, side * 7.08, w, 1.29, 5.66, stone)
    box(0, 7.79, side * 4.19, w, 0.64, 0.24, wine)
    for (const y of [7.11, 7.41, 8.18, 8.48, 14.94]) {
      box(0, y, z, w, 0.18, 1.74, y === 7.41 || y === 8.18 ? gold : trim)
    }
    for (let i = -18; i <= 18; i++) {
      box(i, 9, z, 0.18, 0.95, 0.18, ivory)
      box(i, 7.77, side * 4.04, 0.31, 0.31, 0.1, gold, pi / 4)
    }
    box(0, 9.53, z, w, 0.16, 0.38, wood)
    box(0, 15.8, z, w, 1.35, 1.32, blue)
    for (let i = -4; i <= 4; i++) {
      const x = i * 4
      box(x, 11.55, side * (d / 2 - 0.5), 2.55, 4.7, 0.15, trim)
      box(x, 11.55, side * (d / 2 - 0.62), 2.11, 4.33, 0.15, 0xffdf94)
      for (const s of [-1, 0, 1]) box(x + s * 0.59, 11.55, side * (d / 2 - 0.72), 0.1, 4.33, 0.14, wood)
      box(x, 12, side * (d / 2 - 0.72), 2.25, 0.12, 0.14, wood)
    }
    // Mosaic runners and bronze grilles at the gallery ends.
    box(0, 0.106, side * 3.4, w - 0.8, 0.04, 0.46, blue)
    box(0, 0.107, side * 3.03, w - 0.8, 0.04, 0.12, trim)
    for (let j = -18; j <= 18; j++) box(j, 0.14, side * 3.4, 0.24, 0.025, 0.24, gold, 0, pi / 4)
    const end = side * (w / 2 - 0.59)
    box(end, 8, 0, 0.23, 15.9, 9.4, blue)
    for (let i = -3; i <= 3; i++) box(end - side * 0.2, 7.8, i * 1.38, 0.19, 14.7, 0.09, trim)
    for (const s of [-1, 1]) column(side * 17.85, s * 3.72, 0.1, 13.1, 0.54)
    for (const y of [7.26, 13.42]) box(side * 18.1, y, 0, 1.89, 0.35, 9.21, gold)
    cyl(side * 18.4, 10.28, 0, 2, 0.36, gold, 24, 1, pi / 2)
    cyl(side * 18.15, 10.28, 0, 1.68, 0.22, wine, 24, 1, pi / 2)
    for (let i = 0; i < 8; i++) box(side * 17.96, 10.28, 0, 0.2, 0.24, 2.91, gold, 0, 0, (i * pi) / 8)
    box(side * 16.7, 0.44, 0, 3, 0.8, 5.6, trim)
    box(side * 16.7, 0.91, 0, 2.85, 0.18, 5.24, ivory)
    // Turn the cult image inward from the short end of the hall.
    const first = placed()
    statue(0, 1, 0, 5.78, 0x43887d)
    const p = floats()
    for (let j = first; j < placed(); j += 3) {
      const u = p[j]
      p[j] = side * (16.9 - p[j + 2])
      p[j + 2] = side * u
    }
  }
}

function senate(d) {
  const z = -d / 2
  box(0, 7.66, z + 0.95, 8.5, 14.9, 0.33, 0x1e455c)
  for (const side of [-1, 1]) {
    column(side * 4.42, z + 1.76, 0.11, 12.04, 0.55)
    for (let i = 0; i < 3; i++) {
      const x = side * (4.48 + 1.35 * i)
      box(x, 0.39 + i * 0.12, 0, 1, 0.69 + i * 0.24, 14, wood)
      box(x, 0.77 + i * 0.24, 0, 1.19, 0.1, 14, trim)
      for (let j = -3; j <= 3; j++) box(x, 0.86 + i * 0.24, j * 1.97, 0.81, 0.13, 1.68, wine)
    }
    for (let i = 0; i < 4; i++) column(side * 3.54, z + 1.4 + i * 0.61, 0, 2.64 - i * 0.31, 0.21)
  }
  box(0, 12.4, z + 1.5, 11, 0.5, 2, trim)
  box(0, 12.72, z + 1.5, 11.5, 0.19, 2, gold)
  for (let i = 0; i < 3; i++) box(0, 0.23 + i * 0.34, z + 2, 8.5 - i * 0.45, 0.43, 4.82 - i * 0.71, stone)
  statue(0, 1.12, z + 2.48, 7.16, gold)
  cyl(0, 8.3, z + 1.26, 2.47, 0.16, trim, 32, 1, 0, 0, pi / 2)
  cyl(0, 8.3, z + 1.38, 2.14, 0.15, wine, 32, 1, 0, 0, pi / 2)
  for (let j = -4; j <= 4; j++) box(0, 0.087, j * 1.72, 1.21, 0.04, 1.21, j % 2 ? wine : trim, 0, pi / 4)
}

function publicHall(g, o, scene, cut, picks) {
  const { x, z, width: w, depth: d, kind: k } = o
  const bath = k === 'baths',
    nave = k === 'aemilia',
    h = bath ? 11 : nave ? 18 : 16,
    accent = bath ? 0x196563 : wine
  const front = new T.Group()
  front.position.set(x, 0, z)
  scene.add(front)
  for (const side of [-1, 1]) {
    column(side * 3.25, d / 2 + 0.65, 0, h - 1, 0.55)
    column(side * (w / 2 - 1.5), d / 2 + 0.65, 0, h - 1, 0.55)
    flag(front, side * 6, h - 2, d / 2 + 0.63, 2.3, 4.7)
    vase(side * 4.65, 0, d / 2 + 0.97, 0.91)
  }

  box(0, 6.1, d / 2 + 0.6, 7.7, 0.52, 1.6, trim)
  box(0, h - 0.64, d / 2, w + 1, 0.8, 3, ivory)
  // Keep the sloped tiles and their infill entirely above the flat soffit.
  if (k === 'curia') box(0, h + 0.54, 0, w + 0.84, 1.12, d + 1, trim)
  roof(w + 2, d + 3, h + (k === 'curia' ? 1.18 : 0))
  const outside = batch(front)
  outside.castShadow = false
  outside.name = k
  picks.push(outside)
  sign(front, bath ? 'BALNEVM' : k === 'curia' ? 'CVRIA' : 'AEMILIA', 0, 7.5, d / 2 + 0.57, 7.6, 1.58)
  for (const side of [-1, 1]) {
    box(side * (w / 4 + 1.25), h / 2, d / 2, (w - 5) / 2, h, 1, stone)
    box(side * (w / 4 + 1.25), 1.2, d / 2, (w - 5) / 2, 2.4, 1.1, accent)
  }
  box(0, (6 + h) / 2, d / 2, 5, h - 6, 1, stone)
  if (!bath) {
    // A painted timber soffit, with inset rosettes and a continuous entablature.
    const n = Math.round(w / 4),
      m = Math.round(d / 4)
    box(0, h, 0, w, 0.48, d, 0x213b4d)
    for (let i = 0; i <= n; i++) {
      const u = (i / n - 0.5) * w
      box(u, h - 0.47, 0, 0.32, 0.55, d, wood)
      box(u, h - 0.76, 0, 0.17, 0.05, d, gold)
      if (i < n)
        for (let j = 0; j < m; j++) {
          const x = u + w / n / 2,
            z = ((j + 0.5) / m - 0.5) * d
          box(x, h - 0.27, z, w / n - 0.8, 0.12, d / m - 0.8, wine)
          cyl(x, h - 0.39, z, 0.68, 0.19, trim, 8)
          cyl(x, h - 0.53, z, 0.42, 0.15, gold, 8)
        }
    }
    for (let i = 0; i <= m; i++) box(0, h - 0.43, (i / m - 0.5) * d, w, 0.53, 0.31, trim)
    for (const side of [-1, 1]) {
      if (nave) continue
      const u = side * (w / 2 - 4)
      box(u, h - 1, 0, 1.86, 1.4, d, accent)
      box(u, h - 1.6, 0, 2, 0.28, d, trim)
      for (let z = -d / 2 + 2; z < d / 2; z += 2) box(u, h - 0.89, z, 1.91, 0.68, 0.68, gold, 0, 0, pi / 4)
      statue(side * 7.8, 0.1, -d / 2 + 1.8, 5.4, 0x52857b)
    }
  }

  const mesh = batch(front)
  mesh.castShadow = false
  mesh.name = k
  mesh.userData.hall = o
  picks.push(mesh)
  cut.push({
    g: front,
    k,
    x,
    z,
    w,
    d,
    h: h + 6,
    shade: spot(scene, x, z + d / 2, w, 3),
    mesh,
    door: true,
  })
  for (const side of [-1, 1]) {
    box((side * w) / 2, h / 2, 0, 0.86, h, d, stone)
    box((side * w) / 2, 1, 0, 0.94, 2, d, accent)
    if (!bath && !nave)
      for (let j = -d / 2 + 3; j < d / 2; j += 4) column(side * (w / 2 - 4), j, 0, h - 1, 0.68)
    for (let j = -d / 2 + 2; j < d / 2; j += 4) {
      box(side * (w / 2 - 0.5), 4, j, 0.2, 6, 3.6, accent)
      box(side * (w / 2 - 0.63), 4, j, 0.09, 2, 2, gold, 0, 0, pi / 4)
    }
  }
  box(0, h / 2, -d / 2, w, h, 1, stone)
  for (let i = -2; i <= 2; i++) {
    box(i * 4, 5, -d / 2 + 0.6, 3.7, 9, 0.32, accent)
    box(i * 4, 5, -d / 2 + 0.85, 2, 2, 0.2, trim, pi / 4)
  }
  if (nave) basilica(w, d)
  else if (!bath) senate(d)
  if (!bath) {
    box(0, 0.026, 0, w, 0.078, d, stone)
    if (nave)
      for (let i = -8; i <= 8; i++)
        for (let j = -1; j <= 1; j++)
          box(i * 1.85, 0.074, j * 1.85, 1.13, 0.012, 1.13, (i + j) % 2 ? accent : trim, 0, pi / 4, 0)
    if (!nave)
      for (const side of [-1, 1])
        for (let j = -d / 2 + 3; j < d / 2; j += 4) {
          box(side * (w / 2 - 4), 0.55, j, 2, 1.1, 3.5, wood)
          vase(side * (w / 2 - 4), 1.11, j, 0.4)
        }
  }
  if (!bath) {
    for (const side of [-1, 1])
      for (let j = -1; j <= 1; j++) {
        if (nave && j) continue
        const sx = side * (w / 2 - 6),
          sz = j * 4
        box(sx, 0.6, sz, 2.86, 1.16, 1.18, wood)
        box(sx, 1.2, sz, 3, 0.11, 1.29, stone)
        box(sx, 1.29, sz, 1.11, 0.04, 0.75, ivory)
        for (let k = 0; k < 3; k++) cyl(sx + 0.8 + k * 0.13, 1.36, sz, 0.086, 0.87, trim, 8, 1, 0, 0, pi / 2)
      }
  }
  const rear = batch(g)
  if (nave)
    for (const side of [-1, 1]) {
      for (const x of [-12, 8]) {
        const a = local(x < 0 ? 'eques' : 'citizen')
        a.g.position.set(x, 8.57, side * 5.42)
        a.g.rotation.y = side > 0 ? pi : 0
        g.add(a.g)
      }
    }
  if (!bath)
    for (const side of [-1, 1])
      for (let j = -1; j <= 1; j++) {
        const a = local(j ? 'citizen' : 'eques')
        a.g.position.set(side * (w / 2 - 6), 0.1, j * (nave ? 3 : 4) - 0.88)
        g.add(a.g)
        workers.push({ a, x, z, job: 'scribe' })
      }
  rear.userData.hall = o
  rear.name = k
  picks.push(rear)
  cut.push({ g, k, x, z, w, d, h, mesh: rear, shade: spot(scene, x, z, w, d), shell: true })
  if (!bath) return
  // The small bath house: this hall is drawn only round its rooms, while he is in them (kit-baths.js draws the outside).
  const board = new T.Group(), parts = cut.slice(-2)
  if (!bathHall(parts, board)) return
  board.position.set(x, 0, z)
  scene.add(board)
  sign(board, 'BALNEVM', 0, 4.32, d / 2 + 0.02, 3.7, 0.75)
  for (const q of parts) (q.indoor = true), (q.shade.visible = false)
  for (const m of front.children) if (m !== mesh) m.visible = false // (its roof and its old board)
}

const workers = [],
  chalk = []
// For each old plant that stands alone: the new one, how tall it was, how tall the new one is.
const NEW = { pine: ['pineSmallA', 8.4, 8.6], cypress: ['cypressB', 7.2, 7.6], olives: ['oliveA', 4.2, 4.7], herbs: ['herbs', 1, 1], flax: ['flax', 1, 1], madder: ['madder', 0.6, 0.6], myrtle: ['myrtleBed', 1.9, 1.9], grain: ['wheat', 1.3, 1.3] }
export const city = (scene) => atOnce(citySteps(scene))
// The same in steps (turns.js).
export function* citySteps(scene) {
  dense = true
  try {
    return yield* build(scene)
  } finally {
    dense = false
    bench.share(false)
    bench.clear()
    welded.clear()
  }
}
