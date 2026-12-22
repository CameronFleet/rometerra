// A square shaft has a circumradius of width / sqrt(2). Turn about Y,
// leaving the axis vertical, and start the cap exactly at the top ring.
export function obelisk(cyl, x, base, z, h, stone, gold, box, ochre) {
  const width = h / 9.5
  const radius = width / Math.SQRT2
  const taper = 0.68
  const yaw = Math.PI / 4
  cyl(x, base + h / 2, z, radius, h, stone, 4, taper, 0, yaw)
  cyl(x, base + h + width / 2, z, radius * taper, width, gold, 4, 0, 0, yaw)
  if (!box) return
  const pitch = Math.atan((width * (1 - taper)) / (2 * h))
  for (let i = 0; i < 9; i++) {
    const u = 0.06 + i * 0.11
    const face = width * (1 - u * (1 - taper)) / 2
    for (const side of [-1, 1])
      box(x, base + h * u, z + side * face, 0.76, 0.76, 0.08, ochre, yaw, 0, -side * pitch)
  }
}

// Campus Martius and the gardens across the Tiber. Angles run from south to east.
export function draw(k, kind, w, d, front) {
  const { box: b, cyl: c, rock, ivory, stone, trim, brick, red, wine, gold, wood, dark, leaf } = k
  const blue = 0x24476c,
    teal = 0x217877,
    bronze = 0x93602e,
    saffron = 0xf49a33
  const jade = 0x427370,
    rose = 0xbb5148,
    water = 0x38acb8,
    foam = 0x94e0d4
  const { PI: pi, sin, cos, tan } = Math
  const X = w / 2,
    Z = d / 2,
    signs = [-1, 1]

  // A tangent bay, with local u along the cornice and v outward.
  function bay(x, z, a = 0) {
    const px = (u, v) => x + u * cos(a) + v * sin(a)
    const pz = (u, v) => z - u * sin(a) + v * cos(a)
    function slab(u, y, v, width, height, depth, color, roll = 0, pitch = 0) {
      b(px(u, v), y, pz(u, v), width, height, depth, color, roll, a, pitch)
    }
    function arch(y, radius, v, depth, color) {
      for (let j = -4; j <= 4; j++) {
        const t = (j * pi) / 9
        slab(
          radius * sin(t),
          y + radius * cos(t),
          v,
          radius * 0.37,
          j ? 0.43 : 0.67,
          depth,
          j ? color : gold,
          -t,
        )
      }
    }
    function pillar(u, y, v, h, r, color) {
      column(px(u, v), y, pz(u, v), h, r, color)
    }
    function idol(u, y, v, h, color = ivory) {
      slab(u, y + 0.46, v, h * 0.52, 0.92, h * 0.52, blue)
      slab(u, y + 0.97, v, h * 0.6, 0.15, h * 0.6, gold)
      k.statue(px(u, v), y + 1.05, pz(u, v), h, color)
    }
    return { slab, arch, pillar, idol }
  }
  function column(x, y, z, h, r, color) {
    c(x, y + 0.19, z, r * 1.4, 0.38, ivory)
    c(x, y + h / 2, z, r, h - 0.55, color, 10, 0.84)
    c(x, y + h - 0.55, z, r, 0.18, gold)
    c(x, y + h - 0.23, z, r, 0.46, ivory, 8, 1.48)
  }
  function tree(x, y, z, h, pine = false) {
    if (k.grow) return k.grow(pine ? 'pineSmallA' : h > 6 ? 'cypressB' : 'cypressSlim', x, y, z, { s: h / (pine ? 8.6 : h > 6 ? 7.6 : 6.2), yaw: x + z })
    c(x, y + h * 0.31, z, h * 0.044, h * 0.62, wood, 7, 0.68)
    if (pine) {
      rock(x, y + h * 0.77, z, h * 0.39, h * 0.22, h * 0.36, leaf[3])
      rock(x + h * 0.1, y + h * 0.87, z, h * 0.31, h * 0.17, h * 0.31, leaf[1])
    } else {
      rock(x, y + h * 0.52, z, h * 0.145, h * 0.39, h * 0.145, leaf[3])
      c(x, y + h * 0.81, z, h * 0.118, h * 0.48, leaf[1], 7, 0.05)
    }
  }
  function roundel(x, z, r) {
    for (const [i, color] of [wine, gold, blue, ivory, teal].entries())
      c(x, 0.044 + i * 0.007, z, r * [1, 0.94, 0.9, 0.76, 0.71][i], 0.07, color, 32)
    for (let j = 0; j < 12; j++) {
      const a = (j * pi) / 6
      b(
        x + r * 0.45 * sin(a),
        0.107,
        z + r * 0.45 * cos(a),
        r * 0.21,
        0.013,
        r * 0.21,
        j % 2 ? gold : ivory,
        0,
        a + pi / 4,
      )
    }
    c(x, 0.107, z, r * 0.26, 0.024, gold, 12)
  }
  function gate(z, h, span) {
    const { slab, arch, pillar } = bay(0, z)
    for (const s of signs) {
      slab((s * (span + 2.8)) / 2, h / 2, 0, span - 2.8, h, 1.2, stone)
      pillar(s * 3.35, 0, 0.76, h, 0.42, rose)
      slab((s * (span + 3.6)) / 2, h * 0.53, 0.63, span - 4.1, h * 0.61, 0.12, blue)
      slab((s * (span + 3.6)) / 2, h * 0.53, 0.72, 1.2, 1.2, 0.14, gold, pi / 4)
    }
    arch(h - 3, 2.85, 0, 1.55, ivory)
    slab(0, h + 0.22, 0, span * 2 + 0.4, 0.5, 2.3, wine)
    slab(0, h + 0.6, 0, span * 2 + 0.8, 0.28, 2.6, ivory)
  }

  if (kind === 'pantheon' || kind === 'hadrian' || kind === 'mausoleum') {
    const temple = kind === 'pantheon',
      square = kind === 'hadrian'
    const R = X - 1.35,
      z = temple ? -Z + X : 0,
      h = temple ? 17 : square ? 9 : 7
    if (!front) {
      if (square) b(0, 0.028, 0, w, 0.055, d, trim)
      else c(0, 0.028, z, R + 1, 0.055, trim, 48)
      roundel(0, z, R * 0.44)
      for (const s of signs) {
        b(s * 2.46, 0.075, (Z + z) / 2, 0.23, 0.022, Z - z, blue)
        b(s * 2.7, 0.075, (Z + z) / 2, 0.15, 0.022, Z - z, gold)
      }
      for (let j = 0; j < 24; j++) {
        const a = (j * pi) / 12
        if (cos(a) > 0.94) continue
        const { slab } = bay((R - 5) * sin(a), z + (R - 5) * cos(a), a + pi / 4)
        slab(0, 0.069, 0, 2, 0.024, 2, ivory)
        slab(0, 0.086, 0, 1.45, 0.016, 1.45, j % 2 ? jade : wine)
      }
    }
    const n = 32,
      step = (2 * pi) / n
    for (let j = 0; j < n; j++) {
      const a = j * step
      if (cos(a) > 0.38 !== front) continue
      const { slab, pillar, idol, arch } = bay(R * sin(a), z + R * cos(a), a)
      const span = 2 * R * tan(step / 2)
      const opening = j === 0 || (!temple && !square && (j === 1 || j === 31))
      if (!opening) {
        const cut = j === 1 || j === 31 ? Math.max(0, 3.05 - span / 2) : 0
        const shift = ((j === 1 ? 1 : -1) * cut) / 2
        slab(shift, h / 2, 0, span + 0.19 - cut, h, 1.5, temple ? brick : stone)
        slab(shift, h * 0.45, -0.78, span - 0.14 - cut, h * 0.77, 0.18, j % 2 ? rose : blue)
        if (temple) {
          slab(0, h * 0.85, -1.25, span + 0.22, 0.91, 1.42, ivory)
          slab(0, h * 0.89, -1.21, span + 0.33, 0.34, 1.7, gold)
          slab(0, h * 0.92, -1.15, span + 0.25, 0.74, 1.18, teal)
        }
        if (j % 2 === 0) {
          pillar(0, 0, -1.3, h * 0.82, 0.44, j % 4 ? ivory : jade)
          if (!square) slab(0, h * 0.46, 0.85, 0.47, h * 0.92, 0.44, trim)
        } else if (j % 4 === 3 && cos(a) < 0.8) {
          // A projecting aedicula. Recess the statue between columns
          // and carry the arch on the same spring line as their capitals.
          const spring = temple ? 6.9 : 4.84
          slab(0, spring / 2, -0.98, 3.26, spring, 0.24, teal)
          slab(0, 0.33, -1.92, 3.96, 0.66, 2.45, wine)
          slab(0, 0.7, -1.92, 4, 0.19, 2.65, gold)
          for (const s of signs) {
            pillar(s * 1.46, 0.8, -2.67, spring - 0.8, 0.31, ivory)
            slab(s * 1.46, spring - 0.16, -1.95, 0.86, 0.32, 2.03, ivory)
          }
          idol(0, 0.8, -1.98, temple ? 4.65 : 2.54)
          arch(spring, 1.46, -1.98, 2.18, ivory)
          slab(0, spring + 2, -1.86, 3.89, 0.3, 2.27, gold)
          slab(0, spring + 2.26, -1.86, 4.02, 0.23, 2.4, ivory)
        }
        slab(shift, 0.53, 0, span + 0.23 - cut, 1.06, 1.95, trim)
      }
      slab(0, h - 0.96, 0, span + 0.24, 0.6, 1.95, wine)
      slab(0, h - 0.49, 0, span + 0.25, 0.28, 2.1, gold)
      slab(0, h - 0.12, 0, span + 0.27, 0.46, 2.42, ivory)
    }
    if (temple) {
      if (front) {
        // The rotunda has a real opening, five rows of 28 coffers and
        // a bronze collar. The drum and dome have the same clear rise.
        cofferedDome(k, 0, z, R, h, h, 28, blue, jade)
        gate(z + R, 11, 6)
        b(0, 13.92, z + R, 6.3, 4.48, 1.5, brick)
        b(0, 13.88, z + R - 0.86, 5.85, 3.68, 0.24, blue)
        c(0, 13.88, z + R - 1.09, 1.5, 0.24, gold, 16, 1, 0, 0, pi / 2)
        b(0, 11.75, 20.4, 27, 1.5, 8.8, ivory)
        b(0, 11.75, 24.85, 26, 0.84, 0.19, wine)
        for (let i = -12; i <= 12; i++) {
          const rise = 4.25 - 0.32 * Math.abs(i)
          b(i, 12.5 + rise / 2, 20.4, 1.01, rise, 8.7, rose)
          b(i, 11.75, 24.93, 0.27, 0.42, 0.12, gold)
        }
        for (const s of signs) {
          b(s * 6.7, 14.75, 20, 14.1, 0.55, 10, brick, -s * 0.31)
          b(s * 6.7, 14.7, 24.83, 14.2, 0.42, 0.32, ivory, -s * 0.31)
        }
        c(0, 14.2, 24.85, 1.42, 0.28, gold, 16, 1, 0, 0, pi / 2)
        k.statue(0, 17.05, 20, 3.6, gold)
      } else {
        b(0, 0.03, 20, 27, 0.06, 10, stone)
        for (const s of signs)
          for (const x of [3.6, 6.4, 9.45, 12.5]) {
            column(s * x, 0, 23.4, 11, 0.69, blue)
            if (x > 6) column(s * x, 0, 19.6, 11, 0.65, rose)
          }
      }
    } else {
      if (square) {
        for (let j = 0; j < 4; j++) {
          if ((j === 0) !== front) continue
          const a = (j * pi) / 2,
            { slab, pillar, idol } = bay(21 * sin(a), 21 * cos(a), a)
          for (let i = -5; i <= 5; i++) {
            if (!j && Math.abs(i) <= 1) continue
            const u = i * 3.9
            slab(u, 4, 0, 4, 8, 1.1, stone)
            slab(u, 4, 0.56, 2.94, 5, 0.14, trim)
            pillar(u, 0, 0.47, 8, 0.34, ivory)
          }
          slab(0, 8.45, 0, 43.9, 1, 2, wine)
          slab(0, 9, 0, 44, 0.32, 2, ivory)
          for (const s of signs) idol(12 * s, 9.16, -0.15, 3.4)
        }
      }
      if (front) {
        gate(Z - 1.5, h, 6)
        if (square) b(0, h + 0.25, 0, w, 0.5, d, stone)
        else c(0, h + 0.25, 0, R + 1, 0.5, stone, 40)
        for (let i = 0; i < 2; i++) {
          const r = R * (0.89 - i * 0.28),
            y = h + 0.5 + i * 5
          c(0, y + 2, 0, r, 4, i ? stone : trim, 40, square ? 1 : 0.83)
          c(0, y + 4, 0, r * (square ? 1.02 : 0.86), 0.52, ivory, 40)
          c(0, y + 4.6, 0, r * (square ? 1 : 0.85), 0.8, k.grow ? 0x94aa62 : leaf[1], 40, 0.92)
          for (let j = 0; j < 20; j++) {
            const a = (j * pi) / 10
            if (square) column(r * sin(a), y, r * cos(a), 4, 0.36, j % 2 ? rose : ivory)
            if (j % 2 === 0) tree(r * 0.79 * sin(a), y + 5, r * 0.79 * cos(a), 4 + i)
          }
        }
        c(0, h + 12, 0, 3.4, 3, blue, 12, 0.8)
        c(0, h + 13.6, 0, 3, 0.4, gold)
        k.statue(0, h + 13.8, 0, square ? 7 : 5, gold)
      } else
        for (const s of signs) {
          const x = s * (square ? 8 : 6)
          b(x, 0.7, Z - 5, 2.6, 1.4, 2.6, blue)
          obelisk(c, x, 1.4, Z - 5, 10, rose, gold)
          k.block(x, Z - 5, 2.6, 2.6)
        }
    }
    return
  }

  // Seat rows rise outwards. Radial bays widen with the radius of each tread.
  function stand(x, z, a, span, depth, rows, index, curve = 0) {
    const { slab, pillar, arch } = bay(x, z, a)
    const rise = 0.79,
      h = rows * rise,
      step = depth / rows
    const width = (v) => span * (curve ? 1 + v / curve : 1)
    const aisle = index % 4 === 0,
      paint = index % 2 ? red : saffron
    for (let i = 0; i < rows; i++) {
      const v = (i - rows + 0.5) * step,
        y = rise * (i + 1),
        W = width(v + step / 2)
      slab(0, y / 2, v, W + 0.045, y, step + 0.025, aisle ? trim : i % 3 ? stone : ivory)
      if (aisle) slab(0, y - 0.21, v - step * 0.49, W * 0.58, 0.43, step * 0.54, ivory)
      else slab(0, y + 0.045, v + 0.14, W * 0.73, 0.1, step * 0.54, i % 3 ? paint : blue)
    }
    slab(0, h * 0.5, 0, span + 0.06, h, 0.8, brick)
    slab(0, h * 0.34, 0.416, span * 0.66, h * 0.68, 0.07, wine)
    slab(0, h * 0.29, 0.48, span * 0.51, h * 0.58, 0.08, dark)
    arch(h * 0.57, span * 0.29, 0.55, 0.36, stone)
    pillar(-span * 0.46, 0, 0.47, h, 0.32, ivory)
    slab(0, h, 0, span + 0.21, 0.43, 1.58, ivory)
    slab(0, h + 0.37, 0, span + 0.16, 0.32, 1.28, blue)
    if (index % 4 !== 0) {
      slab(0, h + 2.4, -0.36, 0.17, 4.3, 0.17, wood)
      slab(0, h + 4.1, -2.48, span + 0.05, 0.14, 5.28, index % 2 ? rose : ivory, 0, 0.16)
      slab(0, h + 4.16, -5.04, width(-4.8), 0.68, 0.14, paint)
      slab(0, h + 3.27, -2.37, 0.14, 0.15, 5, bronze, 0, 0.53)
    }
  }
  if (kind === 'theatre') {
    const radius = X - 1.32,
      center = 5
    if (!front) {
      roundel(0, center, 8.3)
      for (let i = 0; i < 18; i++) {
        const a = pi / 2 + ((i + 0.5) * pi) / 18
        stand(radius * sin(a), center + radius * cos(a), a, 2 * radius * tan(pi / 36), 13, 10, i, radius)
        for (const r of [radius - 3, radius - 8.5]) k.block(r * sin(a), center + r * cos(a), 5.5, 5.5)
      }
      for (const s of signs) {
        b(s * 12, 0.052, 10, 18, 0.1, 5, wood)
        for (let i = 0; i < 6; i++) b(s * (4 + i * 3), 0.11, 10, 0.11, 0.012, 5, gold)
        bay(0, 0).idol(s * 19, 0, 8.7, 4, gold)
      }
    } else {
      gate(17, 10, 6)
      for (const s of signs) {
        for (let j = 0; j < 4; j++) {
          const x = s * (8.2 + 4.4 * j)
          for (let level = 0; level < 2; level++) {
            const y = level * 6,
              { slab, pillar, idol } = bay(x, 16.8)
            slab(0, y + 3, 0, 4.45, 6, 1, level ? rose : blue)
            slab(0, y + 2.8, -0.54, 3, 4.7, 0.19, wine)
            pillar(s * 1.91, y, -1.54, 5.65, 0.43, ivory)
            pillar(s * 1.91, y, 1, 5.65, 0.38, trim)
            idol(0, y, -1.3, 3.1, level ? gold : ivory)
            slab(0, y + 5.76, 0, 4.48, 0.5, 4.9, stone)
            slab(0, y + 5.45, 0, 4.43, 0.2, 4.65, gold)
          }
          b(x, 12.25, 16.8, 4.45, 0.48, 5.3, brick)
        }
      }
    }
    return
  }

  if (kind === 'stadium' || kind === 'smallcircus') {
    const race = kind === 'smallcircus',
      R = X - 1.28,
      end = -Z + X
    const length = Z - 4 - end,
      count = Math.round(length / 5),
      span = length / count
    const depth = race ? 7 : 9
    if (!front) {
      b(0, 0.023, 0, 2 * R, 0.046, d - 5, 0xe8b56f)
      for (let j = 0; j < 14; j++) {
        const a = pi / 2 + ((j + 0.5) * pi) / 14
        stand(R * sin(a), end + R * cos(a), a, 2 * R * tan(pi / 28), depth, 7, j, R)
        const r = R - depth / 2
        k.block(r * sin(a), end + r * cos(a), depth * 0.8, depth * 0.8)
      }
      for (const s of signs) {
        for (let j = 0; j < count; j++) stand(s * R, end + (j + 0.5) * span, (s * pi) / 2, span, depth, 7, j)
        k.block(s * (R - depth / 2), end + length / 2, depth, length)
        for (const offset of [0, 0.55])
          b(s * (R - depth - 1 - offset), 0.064, end + length / 2, 0.18, 0.032, length, ivory)
        const { idol } = bay(0, 0)
        idol(s * 6, 0, Z - 10, 4, gold)
      }
      if (race) {
        b(0, 0.64, -31, 3.9, 1.28, 50, blue)
        b(0, 1.34, -31, 4.3, 0.2, 50.4, ivory)
        b(0, 1.46, -31, 3.6, 0.1, 49, water)
        k.block(0, -31, 4.3, 50.4)
        obelisk(c, 0, 1.51, -31, 17, rose, gold)
        for (const s of signs) {
          for (let j = -1; j <= 1; j++) {
            const z = -31 + s * (22 + j * 1.6)
            c(0, 3.6, z, 0.78, 4.3, brick, 10, 0.09)
            rock(0, 5.86, z, 0.32, 0.32, 0.32, gold)
          }
          for (let j = 0; j < 7; j++) {
            const z = -31 + s * (5 + j * 2)
            c(0, 2.48, z, 0.16, 2, bronze)
            rock(0, 3.8, z, 0.53, 0.78, 0.53, j % 2 ? ivory : gold)
          }
        }
      } else {
        roundel(0, end, 7)
        for (const z of [-28, 35]) b(0, 0.072, z, 20, 0.025, 0.26, ivory)
        for (let j = -3; j <= 3; j++) b(j * 2.5, 0.072, 3, 0.09, 0.022, 61, trim)
      }
    } else {
      gate(Z - 2, 9, 6)
      for (const s of signs)
        for (let j = 0; j < 3; j++) {
          const span = (X - 6) / 3,
            x = s * (6 + span * (j + 0.5))
          const { slab, pillar, arch } = bay(x, Z - 2)
          slab(0, 3, 0, span, 6, 0.72, rose)
          slab(0, 1.95, 0.41, span * 0.64, 3.9, 0.16, wood)
          arch(3.8, span * 0.32, 0.56, 0.48, ivory)
          pillar(s * (span / 2 - 0.6), 0, 0.57, 6, 0.36, stone)
          slab(0, 6.2, 0, span, 0.55, 4, brick)
        }
    }
    return
  }

  function gallery(x, z, a, length, count, color) {
    const { slab, pillar } = bay(x, z, a),
      span = length / count
    slab(0, 3, 1.1, length, 6, 0.52, color)
    slab(0, 0.64, 1.1, length, 1.28, 0.65, trim)
    slab(0, 6, 0, length, 0.46, 3.1, ivory)
    slab(0, 6.5, 0, length, 0.58, 3.55, brick)
    for (let j = 0; j < count; j++) {
      const u = (j + 0.5) * span - length / 2
      pillar(u, 0, -1.1, 5.84, 0.38, stone)
      slab(u, 3.4, 0.8, span * 0.72, 3.6, 0.14, wine)
      slab(u, 3.4, 0.69, 1.45, 1.45, 0.14, gold, pi / 4)
      slab(u, 3.4, 0.6, 1.1, 1.1, 0.15, teal, pi / 4)
      slab(u, 6.89, 0, 0.26, 0.28, 3.58, rose)
    }
  }
  if (kind === 'naumachia') {
    if (front) {
      gate(Z - 2, 10, 6)
      for (const s of signs) gallery(s * 19.25, Z - 2, 0, 26.5, 6, teal)
      return
    }
    gallery(0, -Z + 2, pi, w - 4, 14, blue)
    b(0, 0.032, 0, w, 0.064, d, stone)
    b(0, 0.074, -4, 49, 0.04, 59, water)
    b(0, 0.099, 16, 7, 0.035, 46, trim)
    k.block(0, -20.25, 7, 26.5)
    for (let i = 0; i < 23; i++) b(0, 0.119, -6 + i * 2, 6.92, 0.015, 1.88, wood)
    for (const s of signs) {
      for (let j = 0; j < 14; j++) stand(33 * s, -32.5 + 5 * j, (s * pi) / 2, 5, 7, 6, j)
      k.block(s * 29.5, 0, 7, 70)
      k.block(s * 14, -4, 21, 59)
      b(s * 24.85, 0.36, -4, 0.7, 0.72, 60, teal)
      for (let i = 0; i <= 10; i++) {
        c(s * 3.27, 0.6, -6 + 4 * i, 0.23, 1.2, bronze)
        c(s * 3.27, 1.23, -6 + 4 * i, 0.32, 0.17, gold)
      }
      bay(0, 0).idol(s * 6, 0, 30, 5)
      for (let i = 0; i < 48; i++) {
        const x = 5 + ((i * 7.67) % 18),
          z = -32 + ((i * 13.47) % 56)
        b(s * x, 0.102, z, 0.45 + (i % 5) * 0.35, 0.012, 0.18, i % 3 ? foam : ivory, 0, 0.15 * sin(i))
      }
      // Opposed triremes with raised sterns, bronze rams and banks of oars.
      for (let j = 0; j < 2; j++) {
        const x = 14 * s,
          z = -18 + 28 * j,
          paint = s > 0 ? red : blue
        const { slab } = bay(x, z, s > 0 ? 0.13 : pi + 0.13)
        slab(0, 0.82, 0, 4.45, 1.46, 16, wood)
        slab(0, 1.61, 0, 4.8, 0.2, 16, trim)
        for (const side of signs) {
          for (let i = 0; i < 4; i++) {
            slab(0, 1.06 + i * 0.34, side * (8.5 + i), 4 - i * 0.96, 1.9, 1.08, paint)
            slab(0, 2.08 + i * 0.34, side * (8.5 + i), 4.1 - i * 0.96, 0.17, 1.1, gold)
          }
          slab(side * 2.3, 1.99, 0, 0.25, 0.76, 16, paint)
          slab(side * 2.3, 2.41, 0, 0.31, 0.12, 16, gold)
          for (let i = -6; i <= 6; i++) {
            slab(side * 4.28, 0.86, i, 5.1, 0.13, 0.14, wood, -side * 0.3)
            slab(side * 6.56, 0.18, i, 1, 0.16, 0.4, bronze, -side * 0.15)
            slab(side * 2.46, 2.02, i, 0.15, 0.65, 0.65, i % 2 ? gold : ivory, pi / 4)
          }
        }
        slab(0, 0.46, 11, 0.64, 0.6, 4.8, bronze)
        slab(0, 7, 0, 0.31, 11, 0.31, wood)
        slab(0, 11.5, 0, 10, 0.27, 0.27, wood)
        for (let i = -4; i <= 4; i++) slab(i, 8.45, 0.23, 1.01, 6, 0.16, i % 2 ? ivory : paint, 0, -0.075)
        slab(0, 8.5, 0.49, 2, 2, 0.16, gold, pi / 4)
        slab(1.35, 12.25, 0, 2.7, 0.68, 0.14, paint)
        slab(0, 3, -6, 3.7, 2.6, 3, paint)
        slab(0, 4.42, -6, 4, 0.26, 3.5, gold)
      }
    }
    return
  }

  if (kind === 'horti') {
    if (front) {
      gate(Z - 1.55, 7, 6)
      for (const s of signs) {
        if (k.grow) for (let j = 0; j < 8; j++) k.grow('hedge', s * (8.1 + j * 4.25), 0.1, Z - 1, { sx: 1.07 })
        else b(s * 23, 1.1, Z - 1, 34, 2, 1.5, leaf[3])
        for (let j = 0; j < 6; j++) tree(s * (9 + j * 5.6), 0, Z - 2, 5 + (j % 3))
      }
      return
    }
    b(0, 0.024, 0, w, 0.048, d, k.grow ? 0x94aa62 : leaf[2])
    b(0, 0.052, 0, 9, 0.025, d, stone)
    b(0, 0.069, 0, w, 0.024, 8, trim)
    for (const z of [-17, 0, 17]) roundel(0, z, 4)
    gallery(0, -Z + 2, pi, w - 4, 16, rose)
    for (const s of signs) {
      gallery(s * (X - 2), 0, (s * pi) / 2, d - 6, 10, teal)
      for (let i = 0; i < 7; i++) tree(s * 32, 0, 6.7 * (i - 3), 8 + (i % 3), i % 2 === 0)
      for (const t of signs) {
        const x = s * 18,
          z = t * 13
        b(x, 0.056, z, 23, 0.03, 17, trim)
        b(x, 0.078, z, 22, 0.024, 16, k.grow ? 0x8fa45c : leaf[1])
        for (const side of signs) {
          if (k.grow) { for (const j of [-1, 0, 1]) k.grow('roses', x + side * 8, 0.08, z + j * 5, { yaw: pi / 2 }); continue }
          b(x + side * 8, 0.44, z, 3, 0.82, 15, leaf[3])
          for (let i = -6; i <= 6; i++) {
            rock(x + side * 8, 0.95, z + i, 1.38, 0.61, 0.81, leaf[i % 2 ? 1 : 0])
            for (let j = -1; j <= 1; j++)
              rock(
                x + side * 8 + j,
                1.48 - 0.16 * Math.abs(j),
                z + i,
                0.26,
                0.24,
                0.27,
                [rose, ivory, saffron][(i + 7 + j) % 3],
              )
          }
          k.block(x + side * 8, z, 3, 15)
          bay(x, z).idol(side * 4.7, 0, -t * 6, 2.8)
          // Marble couches with bolsters and a small serving table.
          b(x, 0.49, z + side * 6, 5, 0.84, 1.4, stone)
          b(x, 0.99, z + side * 6, 5, 0.22, 1.44, t > 0 ? wine : blue)
          for (const u of signs) b(x + u * 2.14, 1.25, z + side * 6, 0.53, 0.48, 1.4, gold)
          c(x, 0.47, z + side * 4.54, 0.24, 0.94, bronze)
          c(x, 1, z + side * 4.54, 0.76, 0.14, ivory)
          c(x, 1.25, z + side * 4.54, 0.23, 0.4, rose, 8, 1.8)
        }
        k.block(x, z, 7, 7)
        c(x, 0.38, z, 3.72, 0.72, ivory, 24)
        c(x, 0.76, z, 3.52, 0.08, teal, 24)
        c(x, 0.81, z, 3.35, 0.04, water, 24)
        c(x, 1.76, z, 0.66, 2, jade)
        c(x, 2.88, z, 0.67, 0.66, stone, 16, 2.7)
        c(x, 3.24, z, 1.68, 0.08, foam, 16)
        k.statue(x, 3.29, z, 3.6, gold)
        for (let i = 0; i < 8; i++) {
          const a = (i * pi) / 4
          b(x + 1.96 * sin(a), 2, z + 1.96 * cos(a), 0.15, 2.42, 0.14, foam, 0, a, 0.18)
        }
      }
    }
  }
}

// Each course is a ring of trapezoidal facets. Interpolate on the chords
// rather than interpolating angles, so neighbouring blocks share edges.
// The interior of each coffer is set back into the shell. The hole at the
// crown goes all the way through, including the projecting bronze lip.
export function cofferedDome(k, x, z, r, h, rise, n, paint, tile) {
  const { cos, sin, PI } = Math
  const rows = r > 14 ? 5 : 3
  const turn = (2 * PI) / n
  const cap = 1.36,
    lip = r * cos(cap),
    top = h + rise * sin(cap)
  for (let i = 0; i < n; i++) {
    const a = i * turn,
      b = (i + 1) * turn
    function slab(inner, outer, y1, y2, thick, color, u = 0, v = 1) {
      const p = (rad, t) => [
        x + rad * (sin(a) + (sin(b) - sin(a)) * t),
        z + rad * (cos(a) + (cos(b) - cos(a)) * t),
      ]
      k.wedge([p(inner, u), p(inner, v), p(outer, v), p(outer, u)], [y1, y1, y2, y2], thick, color)
    }
    for (let j = 0; j < rows; j++) {
      const lo = (cap * j) / rows,
        hi = (cap * (j + 1)) / rows
      const outer = r * cos(lo),
        inner = r * cos(hi)
      const y1 = h + rise * sin(hi),
        y2 = h + rise * sin(lo)
      // A fine bronze fillet runs along each cream transverse rib.
      const R = (t) => outer + (inner - outer) * t,
        Y = (t) => y2 + (y1 - y2) * t
      slab(inner, outer, y1, y2, 0.54, tile)
      slab(inner, outer, y1 - 0.07, y2 - 0.07, 0.09, paint)
      slab(R(0.12), outer, Y(0.12) - 0.48, y2 - 0.48, 0.45, k.ivory)
      slab(R(0.075), R(0.045), Y(0.075) - 0.52, Y(0.045) - 0.52, 0.05, k.gold)
      slab(inner, R(0.12), y1 - 0.44, Y(0.12) - 0.44, 0.4, k.stone, 0, 0.135)
      slab(inner, R(0.12), y1 - 0.48, Y(0.12) - 0.48, 0.06, k.gold, 0.049, 0.086)
      // Small gilded bosses, shrinking toward the oculus.
      const mid = 0.565,
        width = 0.078
      slab(
        R(mid + width),
        R(mid - width),
        Y(mid + width) - 0.22,
        Y(mid - width) - 0.22,
        0.17,
        k.gold,
        mid - width,
        mid + width,
      )
    }
    slab(lip - 0.28, lip + 0.28, top - 0.34, top - 0.34, 1.04, k.gold)
    slab(lip + 0.27, lip + 0.74, top - 0.51, top - 0.65, 0.41, k.ivory)
  }
}
