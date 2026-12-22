import { cofferedDome } from './campus.js'
// The great halls share a mason's kit. Dimensions below are spring heights,
// clear radii and half spans. The long axis runs from the gate to the natatio.
export function draw(k, kind, w, d, front) {
  const { box: b, cyl: c, rock, gold, ivory, stone, wood, brick, wine, shadow } = k
  const X = w / 2,
    Z = d / 2,
    pi = Math.PI,
    sides = [-1, 1]
  const { cos, sin } = Math
  const blue = 0x234572,
    jade = 0x19716c,
    cinnabar = 0xb33828,
    plum = 0x762e48
  const honey = 0xe8a343,
    black = 0x263440,
    foam = 0xb2f6df,
    water = 0x269ea9
  const small = kind === 'bath',
    short = kind === 'trajan'
  const [paint, inset, marble, tile, R, H] = {
    diocletian: [blue, cinnabar, 0x518878, 0xc45332, 17, 16],
    caracalla: [plum, jade, 0xb45138, 0x9f4129, 19, 18],
    constantine: [jade, plum, 0x474668, 0x367572, 14, 14],
    trajan: [cinnabar, blue, 0xc78542, 0xb9492d, 11, 11],
    titus: [honey, blue, 0x944736, 0xc96439, 13, 12],
    bath: [jade, cinnabar, 0xb46546, brick, 7, 7],
  }[kind]
  const row = (n, length, fn) => {
    for (let i = 0; i < n; i++) fn(((i + 0.5) / n - 0.5) * length, i)
  }
  function column(x, z, h, r, col = marble) {
    b(x, 0.32, z, 2.7 * r, 0.6, 2.7 * r, stone)
    c(x, 0.77, z, r * 1.24, 0.34, ivory, 12)
    c(x, h / 2, z, r, h - 1.7, col, 12, 0.84)
    c(x, h - 0.8, z, r * 0.91, 0.35, gold, 12, 1.4)
    b(x, h - 0.31, z, 2.8 * r, 0.62, 2.8 * r, ivory)
  }
  function effigy(x, z, h, y = 0.1) {
    b(x, y + 0.65, z, 2.45, 1.3, 2.45, paint)
    b(x, y + 1.4, z, 2.7, 0.24, 2.7, gold)
    k.statue(x, y + 1.52, z, h, ivory)
  }
  function arc(x, y, z, r, t, depth, n = 13, yaw = 0, color = ivory) {
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) * pi) / n,
        u = r * cos(a)
      b(
        x + u * cos(yaw),
        y + r * sin(a),
        z - u * sin(yaw),
        (((r + t * 0.5) * pi) / n) * 1.03,
        t,
        depth,
        i === (n - 1) / 2 ? gold : i % 2 ? color : stone,
        a - pi / 2,
        yaw,
      )
    }
  }
  // A shell of tangent tile courses, with transverse stone ribs and
  // tripartite glazed lunettes. Local u runs across the vault.
  function vault(x, z, r, len, h, yaw = 0) {
    const place = (u, y, v, a, m, l, col, angle = 0) =>
      b(x + u * cos(yaw) + v * sin(yaw), y, z - u * sin(yaw) + v * cos(yaw), a, m, l, col, angle, yaw)
    const n = small ? 11 : 23
    for (let i = 0; i < n; i++) {
      const a = (pi * (i + 0.5)) / n
      place(r * cos(a), h + r * sin(a), 0, ((r + 0.6) * pi) / n, 1, len, i % 3 ? tile : brick, a - pi / 2)
      if (!small)
        place(
          (r - 0.52) * cos(a),
          h + (r - 0.52) * sin(a),
          0,
          (r * pi) / n,
          0.12,
          len - 0.2,
          i % 4 === 3 ? gold : paint,
          a - pi / 2,
        )
    }
    for (const s of sides) {
      place(s * r, h, 0, 1.8, 0.75, len, ivory)
      // Open the inner lunettes into the rotunda.
      if (!small && rotunda && !yaw && r === R && s * z < 0) continue
      const v = s * (len / 2 - 0.35)
      arc(x + v * sin(yaw), h, z + v * cos(yaw), r, 1.3, 1.05, n, yaw)
      const count = small ? 7 : 21
      row(count, 2 * r, (u, i) => {
        const rise = Math.sqrt(r * r - u * u)
        place(u, h + rise / 2, v, (2 * r) / count + 0.04, rise, 0.32, i % 7 === 3 ? honey : 0x437b89)
      })
      for (const j of [-1, 0, 1]) {
        const rise = r * Math.sqrt(1 - j * j * 0.16)
        place(j * r * 0.4, h + rise / 2, v, 0.58, rise, 0.85, ivory)
      }
      place(0, h, v, r * 2, 0.75, 1.2, gold)
    }
    if (!small) {
      const bays = Math.max(2, Math.round(len / 12))
      for (let j = 0; j < bays; j++) {
        const v = len * ((j + 0.5) / bays - 0.5)
        for (let i = 3; i < n; i += 4) {
          const a = ((i + 0.5) * pi) / n
          const medallion = (off, w, col) =>
            place((r - off) * cos(a), h + (r - off) * sin(a), v, w, 0.17, w, col, a - pi / 2)
          medallion(0.65, 1.58, inset)
          medallion(0.75, 1.14, gold)
          medallion(0.85, 0.63, ivory)
        }
      }
      for (let i = 1; i < bays; i++) {
        const v = len * (i / bays - 0.5)
        arc(x + v * sin(yaw), h, z + v * cos(yaw), r, 1.65, 0.68, 19, yaw, marble)
      }
    }
  }
  function dome(x, z, r, y, n = 24) {
    // Hollow drum and ribbed shell. A stack of solid cylinders here
    // used to leave a flat disc where the ceiling should be.
    cofferedDome(k, x, z, r, y + 2.15, 0.88 * r, n, paint, tile)
    for (let i = 0; i < n; i++) {
      const a = (2 * pi * i) / n,
        b = (2 * pi * (i + 1)) / n
      function course(radius, base, height, color) {
        const point = (rad, angle) => [x + rad * sin(angle), z + rad * cos(angle)]
        k.wedge(
          [point(r - 0.52, a), point(r - 0.52, b), point(radius, b), point(radius, a)],
          y + base,
          height,
          color,
        )
      }
      course(r * 1.04, 0, 0.8, ivory)
      course(r, 0.8, 1.02, paint)
      course(r * 1.03, 1.82, 0.33, gold)
    }
    for (let i = 0; i < n; i++) {
      const a = (2 * pi * i) / n
      b(x + r * sin(a), y + 1.34, z + r * cos(a), 0.54, 0.54, 0.18, gold, pi / 4, a)
    }
  }
  function pool(x, z, width, depth) {
    k.block(x, z, width, depth)
    b(x, 0.35, z, width, 0.66, depth, blue)
    b(x, 0.71, z, width - 0.72, 0.16, depth - 0.72, water)
    for (const s of sides) {
      b(x + (s * (width - 0.7)) / 2, 0.9, z, 0.74, 0.43, depth, ivory)
      b(x, 0.9, z + (s * (depth - 0.7)) / 2, width, 0.43, 0.74, ivory)
      b(x + s * (width / 2 - 0.94), 0.797, z, 0.32, 0.016, depth - 1.6, jade)
    }
    row(small ? 8 : 36, depth - 2, (v, i) => {
      const u = sin(i * 13.7) * (width - 5) * 0.42
      b(x + u, 0.806, z + v, 1.3 + 0.68 * cos(i), 0.018, 0.13, i % 3 ? 0x6ddad2 : foam, 0, 0.12 * sin(i))
    })
  }
  function bench(x, z) {
    for (const s of sides) b(x + 1.65 * s, 0.54, z, 0.48, 0.96, 1.36, wood)
    b(x, 1.08, z, 4.8, 0.24, 1.6, stone)
    b(x + 0.6, 1.24, z, 2, 0.1, 1.66, inset)
    c(x + 1.28, 1.5, z, 0.24, 1.45, ivory, 10, 1, 0, 0, pi / 2)
  }
  function jar(x, z) {
    c(x, 0.77, z, 0.4, 1.42, brick, 10, 1.86)
    c(x, 1.74, z, 0.74, 0.54, honey, 10, 0.47)
    c(x, 2.08, z, 0.43, 0.2, paint)
    for (const s of sides) rock(x + s * 0.59, 1.78, z, 0.12, 0.46, 0.16, brick, -s * 0.45)
  }
  // Inlaid porphyry compass with interleaved rays
  function wheel(x, z, r) {
    c(x, 0.063, z, r, 0.03, paint, 32)
    c(x, 0.081, z, r * 0.91, 0.014, gold, 32)
    c(x, 0.094, z, r * 0.86, 0.014, ivory, 32)
    for (let i = 0; i < 16; i++) {
      const a = (i * pi) / 8
      b(
        x + r * 0.56 * sin(a),
        0.106,
        z + r * 0.56 * cos(a),
        r * 0.22,
        0.009,
        r * 0.48,
        i % 2 ? inset : marble,
        0,
        a + 0.34,
      )
    }
    c(x, 0.115, z, r * 0.34, 0.012, blue, 12)
    c(x, 0.124, z, r * 0.22, 0.008, gold, 8)
  }
  function gate(h) {
    const z = Z - 2.18
    for (const s of sides) {
      b(s * 4.85, h / 2, z, 2.2, h, 2, paint)
      column(s * 4.85, z + 1.12, h, 0.59)
    }
    arc(0, h, z, 4.84, 1.42, 2.48, 17)
    b(0, h + 4.97, z, 2, 1.74, 2.84, inset)
    c(0, h + 5, z + 1.46, 0.66, 0.18, gold, 12, 1, 0, 0, pi / 2)
  }
  if (small) {
    if (front) {
      gate(6)
      for (const s of sides) {
        b((s * (X + 5)) / 2, 3, Z - 2, X - 5, 6, 1.4, paint)
        b((s * (X + 5)) / 2, 6, Z - 2, X - 5, 0.48, 2, ivory)
        b((s * (X + R)) / 2, 6.33, 0, X - R, 0.68, d - 3, tile)
      }
      vault(0, 0, R, d - 4, H)
      return
    }
    b(0, 0.02, 0, w, 0.04, d, stone)
    b(0, 3, -Z + 1, w, 6, 1.5, inset)
    wheel(0, 0, 5)
    pool(0, -Z * 0.67, w * 0.6, 10)
    effigy(0, -Z + 3, 3.5)
    for (const s of sides) {
      b(s * (X - 1), 3, 0, 1.5, 6, d, paint)
      for (const y of [1.8, 5.8]) b(s * (X - 1), y, 0, 1.94, 0.28, d, ivory)
      row(6, d - 6, (z, i) => {
        column(s * R, z, H, 0.49)
        b(s * (X - 1.8), 3.8, z, 0.18, 3, 6, i % 2 ? inset : honey)
        b(s * (X - 2), 3.8, z, 0.3, 1.6, 1.6, gold, 0, 0, pi / 4)
      })
      b(s * R, H, 0, 1, 0.42, d - 4, stone)
      pool(s * X * 0.65, 0, 8, d * 0.32)
      for (const z of [15, 24, -16]) bench(s * X * 0.65, z)
      jar(s * 10, 20)
      effigy(s * 11, 29, 3)
    }
    return
  }

  const A = X - 8,
    L = 0.41 * Z,
    V = Math.min(15, Z * 0.29),
    M = (A + R) / 2
  const rotunda = kind === 'caracalla' || kind === 'constantine'
  const bays = short ? 4 : kind === 'titus' ? 6 : 8
  const wallH = short ? 7 : 9
  // Painted sea panels. Tangent and normal coordinates keep the fish
  // swimming in procession around all three sides of the court.
  function panel(x, z, a, width, i) {
    const mark = (u, y, v, l, h, col, tilt = 0) =>
      b(x + u * cos(a) + v * sin(a), y, z - u * sin(a) + v * cos(a), l, h, 0.075, col, tilt, a)
    const y = wallH * 0.55
    mark(0, y, 0, width, 4.8, gold)
    mark(0, y, 0.06, width - 0.34, 4.52, i % 2 ? paint : inset)
    for (const s of sides) {
      mark(s * (width / 2 - 0.61), y, 0.11, 0.12, 4.4, ivory)
      mark(s * (width / 2 - 1.22), y, 0.14, 0.64, 0.64, honey, pi / 4)
    }
    if (i % 2) {
      mark(0, y, 0.15, 2.54, 2.54, marble, pi / 4)
      mark(0, y, 0.21, 1.85, 1.85, gold, pi / 4)
      mark(0, y, 0.27, 1.44, 1.44, blue)
      mark(0, y, 0.33, 0.86, 0.86, ivory, pi / 4)
    } else {
      mark(0, y, 0.16, 2.38, 1.05, foam, 0.13)
      mark(1.19, y + 0.12, 0.2, 0.73, 0.73, foam, pi / 4)
      mark(1.14, y + 0.25, 0.26, 0.23, 0.23, black)
      for (const s of sides) {
        mark(-1.5, y - 0.18 + s * 0.36, 0.2, 1.4, 0.44, gold, -s * 0.6)
        mark(-0.34, y + s * 0.59, 0.2, 0.91, 0.37, honey, -s * 0.52)
      }
      for (let j = -1; j <= 1; j++) mark(j * 1.5, y - 1.41, 0.18, 1.25, 0.12, foam, j * 0.18)
    }
  }
  function wall(x, z, length, a) {
    for (const [y, h, t, col] of [
      [wallH / 2, wallH, 1.2, 0xe8ad77],
      [0.94, 1.88, 1.37, paint],
      [1.92, 0.2, 1.6, stone],
      [wallH - 0.6, 0.57, 1.6, inset],
      [wallH, 0.48, 1.94, ivory],
    ]) {
      b(x, y, z, length, h, t, col, 0, a)
    }
    const count = Math.round(length / 10)
    row(count, length, (u, i) => {
      const px = x + u * cos(a),
        pz = z - u * sin(a)
      panel(px + 0.64 * sin(a), pz + 0.64 * cos(a), a, length / count - 1, i)
      b(px - 0.62 * sin(a), wallH * 0.57, pz - 0.62 * cos(a), 3.8, 3.34, 0.16, shadow, 0, a)
      for (const j of [-1, 0, 1])
        b(
          px + j * cos(a) - 0.74 * sin(a),
          wallH * 0.57,
          pz - j * sin(a) - 0.74 * cos(a),
          0.18,
          3.5,
          0.23,
          stone,
          0,
          a,
        )
      b(px - 0.74 * sin(a), wallH * 0.57 - 1.73, pz - 0.74 * cos(a), 4.34, 0.32, 0.48, ivory, 0, a)
    })
  }
  if (front) {
    gate(wallH)
    for (const s of sides) {
      const span = X - 6,
        mid = s * (6 + span / 2)
      wall(mid, Z - 3.1, span, pi)
      b(mid, wallH + 0.54, Z - 4, span, 0.7, 7.5, tile)
      b(mid, wallH + 1, Z - 0.72, span, 0.32, 0.64, gold)
      const count = Math.round(span / 10)
      row(count, span, (u, i) => {
        const x = mid + u
        b(x, 4.6, Z - 2.43, span / count - 1.1, 7, 0.32, i % 2 ? paint : inset)
        b(x, 4.6, Z - 2.21, 4.15, 4.15, 0.17, gold, pi / 4)
        b(x, 4.6, Z - 2.1, 3.68, 3.68, 0.13, marble, pi / 4)
        c(x, 4.6, Z - 1.95, 1.49, 0.22, honey, 16, 1, 0, 0, pi / 2)
        c(x, 4.6, Z - 1.78, 1.16, 0.16, paint, 12, 1, 0, 0, pi / 2)
        column(x - (s * span) / count / 2, Z - 1.24, wallH, 0.67)
        if (i % 2 === 0) effigy(x, Z - 1.46, 4.8)
      })
      // Covered side promenades
      b(s * (X - 4), wallH + 0.37, -1, 7.7, 0.65, d - 3, tile)
      row(bays * 2, d - 4, (z) => b(s * (X - 4), wallH + 0.75, z - 1, 7.82, 0.19, 0.32, brick))
      if (kind === 'titus') dome(s * M, 0, V, 10)
      else vault(s * M, 0, V, A - R + 1, short ? 8 : 10, pi / 2)
      if (kind === 'diocletian' || kind === 'constantine')
        dome(s * M, 0.68 * Z, 10, wallH, kind === 'constantine' ? 8 : 20)
    }
    return
  }
  {
    if (kind === 'caracalla') {
      // Four open arches carry the high drum. The barrel roofs end at
      // the crossing, leaving the entire coffered shell clear from below.
      const radius = R + 3.5,
        spring = H + R
      dome(0, 0, radius, spring + 3, 32)
      for (let i = 0; i < 32; i++) {
        const a = (pi * i) / 16
        const rim = (r, y, l, h, t, color) => b(r * sin(a), y, r * cos(a), l, h, t, color, 0, a)
        rim(radius, spring + 1.5, 4.52, 3, 1.1, paint)
        rim(radius, spring, 4.62, 0.52, 1.75, ivory)
        rim(radius, spring + 0.4, 4.62, 0.23, 1.54, gold)
        rim(radius - 0.62, spring + 1.72, 3.14, 1.64, 0.22, jade)
        rim(radius - 0.79, spring + 1.7, 0.8, 0.81, 0.21, gold)
        if (i % 8 === 4) {
          column(radius * sin(a), radius * cos(a), H, 1.29, jade)
          rim(radius, (spring + H) / 2, 3.6, spring - H, 2.84, stone)
          rim(radius - 1.45, H + 9, 1.95, 15, 0.4, marble)
        }
      }
      const half = radius / Math.sqrt(2)
      for (const s of sides) {
        for (const axis of [0, pi / 2]) {
          const x = s * half * sin(axis),
            z = s * half * cos(axis)
          arc(x, H, z, half, 1.96, 2.8, 25, axis, ivory)
          arc(x, H, z, half - 0.87, 0.32, 2.94, 25, axis, gold)
          arc(x, H, z, half + 1.05, 0.38, 2.94, 25, axis, jade)
        }
        vault(0, (s * (L + R)) / 2, R, L - R, H)
      }
    } else if (rotunda) {
      const n = kind === 'constantine' ? 8 : 32
      dome(0, 0, R + 1, H + R + 0.8, n)
      // Clerestory above the four intersecting barrel vaults
      for (let i = 0; i < n; i++) {
        const a = ((i + 0.5) * 2 * pi) / n,
          r = (R + 1) * cos(pi / n),
          span = 2 * (R + 1) * sin(pi / n)
        b(r * sin(a), H + R / 2 + 0.4, r * cos(a), span + 0.08, R + 0.8, 1.2, marble, 0, a)
        b((r + 0.64) * sin(a), H + R * 0.56, (r + 0.64) * cos(a), span * 0.64, R * 0.54, 0.18, blue, 0, a)
        b((r + 0.8) * sin(a), H + R * 0.56, (r + 0.8) * cos(a), 0.28, R * 0.58, 0.24, gold, 0, a)
        for (const [h, col] of [
          [0.1, ivory],
          [0.84, gold],
          [R * 0.245, gold],
        ]) {
          b(r * sin(a), H + h, r * cos(a), span + 0.32, 0.38, 1.87, col, 0, a)
        }
        for (const s of sides) {
          const q = r + s * 0.71
          b(q * sin(a), H + R * 0.15, q * cos(a), 1.58, 1.58, 0.18, gold, pi / 4, a)
          b((q + s * 0.12) * sin(a), H + R * 0.15, (q + s * 0.12) * cos(a), 1.07, 1.07, 0.2, inset, pi / 4, a)
        }
        if (n === 32 && i % 8 === 4)
          column((R + 0.4) * sin((i * 2 * pi) / n), (R + 0.4) * cos((i * 2 * pi) / n), H, 1.03, jade)
      }
      for (const s of sides) vault(0, (s * (L + R * 0.65)) / 2, R, L - R * 0.65, H)
    } else vault(0, 0, R, 2 * L, H)
    if (kind === 'diocletian') {
      for (const s of sides) for (const t of sides) vault(s * (R + 7), (t * (L + V)) / 2, 6, L - V, 11)
    }
  }

  b(0, 0.015, 0, w, 0.03, d, 0xe3c498)
  b(0, 0.04, 0, 2 * R, 0.02, d, ivory)
  b(0, 0.043, 0, 2 * A, 0.024, 2 * V, stone)
  for (const s of sides) {
    for (const [offset, width, col] of [
      [0.5, 1, paint],
      [1.31, 0.36, gold],
      [2, 0.54, inset],
    ]) {
      b(s * (R - offset), 0.063, 0, width, 0.014, d, col)
      b(s * M, 0.066, s * (V - offset), A - R, 0.016, width, col)
      b(-s * M, 0.066, s * (V - offset), A - R, 0.016, width, col)
    }
    row(Math.floor(d / 2.5), d, (z) => b(s * (R - 1.36), 0.078, z, 0.86, 0.014, 0.86, black, 0, pi / 4))
  }
  // A running wave of dark and light tesserae on the processional way
  for (const s of sides) {
    const x = s * (R - 3.2)
    b(x, 0.072, 0, 1.72, 0.016, d, marble)
    row(Math.floor(d / 1.5), d - 1, (z, i) => {
      const direction = i % 2 ? 1 : -1
      b(x, 0.086, z, 0.27, 0.012, 1.93, ivory, 0, direction * 0.65)
      b(x + s * 0.51, 0.095, z, 0.36, 0.012, 0.36, i % 2 ? gold : paint, 0, pi / 4)
    })
  }
  wheel(0, 0, kind === 'caracalla' ? 5.7 : R * 0.76)
  wheel(0, 0.69 * Z, Math.min(0.2 * Z, R * 0.7))
  wall(0, 1 - Z, w - 2, 0)
  for (const s of sides) {
    wall(s * (X - 1), 0, d - 2, (-s * pi) / 2)
    if (kind === 'diocletian') {
      for (const t of sides)
        for (const offset of [1, 13]) {
          const x = s * (R + offset)
          column(x, t * L, 11, 0.83)
          column(x, t * V, 11, 0.83)
          b(x, 11, (t * (L + V)) / 2, 1.72, 0.72, L - V, stone)
        }
    }
    const step = (d - 8) / bays
    for (let i = 0; i <= bays; i++) {
      const z = (i - bays / 2) * step
      column(s * A, z, wallH, 0.72)
      if (i < bays) {
        b(s * A, wallH, z + step / 2, 1.54, 0.8, step, stone)
        if (Math.abs(z + step / 2) > V) {
          bench(s * (X - 4.62), z + step / 2)
          jar(s * A, z + step * 0.28)
        }
      }
    }
    // Twin bathing suites, with different hot and cold water treatments.
    const hot = s === 1
    const radius = Math.min(V - 2.1, (A - R) * 0.31)
    if ((hot && !short) || kind === 'constantine') {
      k.block(s * M, 0, radius * 1.64, radius * 1.64)
      for (const [y, r, col] of [
        [0.46, 1, marble],
        [0.92, 0.99, ivory],
        [0.99, 0.91, gold],
        [1.02, 0.86, hot ? 0x53bfae : water],
      ])
        c(s * M, y, 0, radius * r, y < 0.5 ? 0.86 : 0.14, col, 24)
      for (let i = 0; i < 22; i++) {
        const a = i * 2.4,
          r = radius * 0.73 * Math.sqrt(i / 22)
        b(s * M + r * sin(a), 1.11, r * cos(a), 1.24, 0.02, 0.13, foam, 0, a)
      }
    } else pool(s * M, 0, (A - R) * 0.66, V * 1.36)
    const wingH = short ? 8 : 10
    for (const t of sides) {
      const steps = Math.ceil((A - R) / 10)
      for (let i = 1; i < steps; i++) {
        const x = s * (R + ((A - R) * i) / steps)
        column(x, t * V, wingH, 0.76, hot ? cinnabar : jade)
        if (!short) bench(x, t * (V + 2.3))
      }
      b(s * M, wingH, t * V, A - R, 0.85, 1.65, ivory)
      b(s * M, wingH + 0.48, t * V, A - R, 0.23, 1.66, paint)
      effigy(s * (R + 3.4), t * (V - 2.9), 4.3)
    }
    for (let i = -2; i <= 2; i++) {
      const z = (i * L) / 2
      column(s * R, z, H, 1.1)
      if (i < 2) {
        // Gilded soffits beneath the nave entablature
        const rise = L / 4
        arc(s * R, H - rise - 0.6, z + rise, rise, 0.88, 1.48, 13, pi / 2)
        for (const t of sides) {
          const p = z + rise + t * (rise - 0.42)
          b(s * R, H - rise - 0.6, p, 2.34, 0.47, 1.53, gold)
        }
        b(s * R, H, z + L / 4, 2.24, 1, L / 2, ivory)
        b(s * R, H - 0.65, z + L / 4, 2.27, 0.36, L / 2, gold)
      }
    }
    if (kind === 'titus') {
      for (let i = 0; i < 10; i++) {
        const a = (i * pi) / 5
        column(s * M + V * sin(a), V * cos(a), 10, 0.68)
      }
    }
  }

  // The natatio and its stage wall. Water issues from gilded masks
  // in parabolic ribbons, each ending in a little crown of spray.
  const back = 5 - Z,
    depth = 0.43 * Z - 4,
    width = X * 1.03
  const spans = short ? 5 : 7,
    pitch = width / spans,
    spring = short ? 6 : 9
  pool(0, back + depth / 2, width, depth)
  row(spans, width, (x, i) => {
    const middle = i === (spans - 1) / 2
    const h = spring + pitch / 2 + 1
    b(x, h / 2, back - 1, pitch, h, 1.38, i % 2 ? paint : inset)
    b(x, spring * 0.55, back - 0.22, pitch * 0.73, spring * 0.91, 0.28, blue)
    arc(x, spring, back, pitch / 2, 0.87, 1.24, 11)
    b(x, h, back - 1, pitch, 0.55, 2.65, ivory)
    b(x, h + 0.4, back - 1, pitch, 0.26, 2.7, gold)
    column(x - pitch / 2, back, spring, 0.73, ivory)
    if (i === spans - 1) column(x + pitch / 2, back, spring, 0.73, ivory)
    if (middle || i % 2 === 0) {
      b(x, 2.2, back + 1, 3, 4.4, 2.7, marble)
      effigy(x, back + 1, middle ? 6 : 4.1, 4.4)
      if (middle) effigy(x, back - 1, 5, h + 0.54)
    }
    const start = middle || i % 2 === 0 ? 2.4 : 0.3
    c(x, 3.3, back + start, 1.02, 0.34, gold, 12, 1, 0, 0, pi / 2)
    rock(x, 3.28, back + start + 0.24, 0.71, 0.81, 0.45, honey)
    for (const s of sides) rock(x + s * 0.31, 3.53, back + start + 0.62, 0.09, 0.09, 0.08, black)
    const reach = Math.min(4, depth - start - 1.2)
    for (let j = 0; j < 9; j++) {
      const u = j / 9,
        v = (j + 1) / 9,
        dy = 2.32 * (v * v - u * u),
        dz = reach / 9
      b(
        x,
        3.12 - 1.16 * (u * u + v * v),
        back + start + 0.5 + (reach * (u + v)) / 2,
        0.29,
        0.24,
        Math.hypot(dy, dz) + 0.06,
        j % 3 ? 0x70ded7 : foam,
        0,
        0,
        Math.atan2(dy, dz),
      )
    }
    rock(x, 0.83, back + start + 0.5 + reach, 0.9, 0.29, 0.56, foam)
  })
  for (const s of sides) {
    const gardenX = (s * (A + width / 2)) / 2,
      gardenZ = -0.69 * Z
    const size = Math.min(A - width / 2 - 3, Z * 0.41)
    b(gardenX, 0.073, gardenZ, size, 0.058, size, jade)
    b(gardenX, 0.106, gardenZ, size - 0.68, 0.024, size - 0.68, 0x849449)
    for (const t of sides)
      for (const u of sides) {
        const x = gardenX + t * size * 0.32,
          z = gardenZ + u * size * 0.32
        if (k.grow) { k.grow('cypressA', x, 0.1, z, { yaw: x + z }); continue }
        c(x, 1.8, z, 0.38, 3.6, wood)
        for (let j = 0; j < 3; j++)
          rock(x, 4.2 + j * 2.05, z, 1.65 - j * 0.35, 3.26, 1.65 - j * 0.35, k.leaf[j])
      }
    effigy(gardenX, gardenZ, 4.6)
    // Palaestra, or a ring of columns around a plunge pool
    const z = 0.68 * Z,
      x = s * M
    if (kind === 'diocletian' || kind === 'constantine') {
      pool(x, z, 11, 11)
      for (let i = 0; i < 12; i++) {
        const a = (i * pi) / 6
        column(x + 9.62 * sin(a), z + 9.62 * cos(a), wallH, 0.63, ivory)
        b(
          x + 9.3 * sin(a + pi / 12),
          wallH,
          z + 9.3 * cos(a + pi / 12),
          5.18,
          0.54,
          1.1,
          paint,
          0,
          a + pi / 12,
        )
      }
      for (const t of sides) {
        bench(x + t * 13, z)
        jar(x + t * 13, z + 2)
      }
    } else {
      const dx = (A - R) * 0.74,
        dz = 0.43 * Z
      b(x, 0.065, z, dx, 0.05, dz, paint)
      b(x, 0.097, z, dx - 0.7, 0.02, dz - 0.7, 0xe8b76a)
      for (const t of sides) {
        bench(x + t * (dx / 2 - 3), z + dz * 0.32)
        jar(x + t * (dx / 2 - 1), z)
        c(x + t * dx * 0.29, 1.74, z - dz * 0.19, 0.44, 3.4, wood)
        c(x + t * dx * 0.29, 2.37, z - dz * 0.19, 0.65, 1.86, wine)
        for (const y of [1.65, 3.09]) c(x + t * dx * 0.29, y, z - dz * 0.19, 0.68, 0.14, honey)
      }
      wheel(x, z, Math.min(dz * 0.39, dx * 0.19))
    }
    effigy(s * (R - 3), L + 2, 5)
    for (const t of sides) jar(s * (R - 3) + t * 2, L + 2)
  }
}
