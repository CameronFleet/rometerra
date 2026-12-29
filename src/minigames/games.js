// Local elevations. A bay's positive depth always points out from the court.
const pi = Math.PI,
  tau = 2 * pi
const sides = [-1, 1]
const lapis = 0x294779,
  sea = 0x167578,
  bronze = 0x98612e,
  sand = 0xeab46b
const rose = 0xc44935,
  saffron = 0xf49b30,
  pool = 0x58c6c4,
  ink = 0x362535

export function draw(k, kind, w, d, front) {
  const { box, cyl, rock, stone, ivory, trim, shadow, brick, red, wine, gold, wood, dark } = k
  const W = w / 2,
    D = d / 2
  function frame(x, z, a, span) {
    const c = Math.cos(a),
      s = Math.sin(a)
    const X = (u, v) => x + u * c + v * s
    const Z = (u, v) => z - u * s + v * c
    const b = (u, y, v, l, h, t, color, r = 0, p = 0) => box(X(u, v), y, Z(u, v), l, h, t, color, r, a, p)
    return { X, Z, b, a, span }
  }
  // Join successive points on the ellipse. The slope of a chord differs
  // from the polar angle, especially at the ends of the long axis.
  function oval(rx, rz, i, n) {
    const t = (tau * i) / n,
      m = pi / n
    const x = rx * Math.sin(t),
      z = rz * Math.cos(t)
    const dx = rx * Math.cos(t),
      dz = rz * Math.sin(t)
    return frame(x * Math.cos(m), z * Math.cos(m), Math.atan2(dz, dx), 2 * Math.sin(m) * Math.hypot(dx, dz))
  }
  function column(x, z, y, h, r, color) {
    cyl(x, y + 0.22, z, r * 1.44, 0.44, ivory, 8)
    cyl(x, y + h / 2, z, r, h - 0.7, color, 10, 0.83)
    cyl(x, y + h - 0.69, z, r, 0.21, gold, 10)
    cyl(x, y + h - 0.32, z, r * 1.04, 0.64, ivory, 8, 1.45)
  }
  function roundel(f, u, y, v, r, color, facing = 1) {
    const disc = (off, size, c) =>
      cyl(f.X(u, v + facing * off), y, f.Z(u, v + facing * off), size, 0.14, c, 12, 1, 0, f.a, pi / 2)
    disc(0, r, gold)
    disc(0.09, r * 0.8, color)
    disc(0.18, r * 0.32, gold)
  }
  function arch(f, y, h, r, depth, color) {
    const { b, span } = f
    const spring = y + h - r - 0.83
    for (const s of sides) {
      const width = span / 2 - r
      b(s * (span / 2 - width / 2), y + h / 2, 0, width + 0.08, h, depth, color)
      b(s * (r + width / 2), spring, 0, width + 0.28, 0.28, depth + 0.32, ivory)
      // Spandrels behind the individual voussoirs
      for (let j = 0; j < 5; j++) {
        const x = (r * (j + 0.5)) / 5
        const top = Math.sqrt(r * r - x * x) + spring
        b(s * x, (top + y + h) / 2, 0, r / 5 + 0.02, y + h - top, depth, color)
      }
    }
    for (let j = -5; j <= 5; j++) {
      const t = (j * pi) / 11,
        R = r + 0.22
      b(
        R * Math.sin(t),
        spring + R * Math.cos(t),
        0,
        R * 0.308,
        j === 0 ? 0.81 : 0.59,
        depth + (j === 0 ? 0.55 : 0.24),
        j === 0 ? trim : j % 2 ? stone : ivory,
        -t,
      )
    }
  }
  // Identical angular boundaries on both sides of every joint. The entry
  // cut is measured across x, so even the innermost row clears the passage.
  function arcBand(i, n, x, z, X, Z, y, h, color, portal = false) {
    function point(j, rx, rz) {
      const a = (tau * j) / n
      let u = rx * Math.sin(a)
      if (portal && (j === 0.5 || j === n - 0.5)) u = Math.sign(u) * 2.65
      return [u, rz * Math.cos(a)]
    }
    k.wedge(
      [point(i - 0.5, x, z), point(i + 0.5, x, z), point(i + 0.5, X, Z), point(i - 0.5, X, Z)],
      y,
      h,
      color,
    )
  }
  function sandFloor(rx, rz, n) {
    for (let i = 0; i < n; i++) arcBand(i, n, 0.03, 0.03, rx, rz, 0, 0.07, sand)
    cyl(0, 0.036, 0, 0.04, 0.072, sand, 8)
  }
  function colosseum() {
    const n = 44
    if (!front) {
      sandFloor(27, 19, n)
      // Flush bronze trapdoors reveal the shadows of the lifts below.
      for (const s of sides) {
        box(s * 8, 0.081, -6, 3.6, 0.04, 2.4, bronze)
        box(s * 8, 0.103, -6, 3.26, 0.013, 2.07, ink)
        for (let j = -4; j <= 4; j++) box(s * 8 + j * 0.36, 0.12, -6, 0.15, 0.03, 2.1, wood)
        for (const t of sides) box(s * 8, 0.147, -6 + t * 0.69, 3.35, 0.043, 0.14, gold)
      }
      // Raked bands in the sand and the white starting marks.
      for (let i = 0; i < n; i++) {
        const track = oval(24, 16, i, n)
        track.b(0, 0.082, 0, track.span + 0.04, 0.016, 0.34, 0xd79a53)
        track.b(0, 0.083, -0.52, track.span + 0.04, 0.017, 0.12, 0xffda8b)
      }
      for (const s of sides) {
        box(s * 12, 0.086, 0, 0.24, 0.023, 7, ivory)
        for (const t of sides) box(s * 11.31, 0.09, t * 3.5, 1.62, 0.023, 0.24, ivory)
      }
    } else {
      // The sand spills over a paved processional way.
      box(0, 0.018, 30, 5.37, 0.087, 23.5, trim)
      for (let j = 0; j < 12; j++)
        box(0, 0.071, 19.43 + j * 1.93, 4.36, 0.016, 1.82, j % 2 ? stone : 0xf0c999)
      for (const s of sides) {
        box(s * 2.23, 0.077, 30, 0.17, 0.022, 23.48, bronze)
        box(s * 2.94, 2.98, 29.5, 0.74, 5.96, 21, shadow)
        box(s * 2.84, 1.12, 29.5, 0.66, 2.24, 21, wine)
        for (let j = 0; j < 4; j++) {
          box(s * 2.96, 3, 23 + j * 5, 0.87, 6, 0.62, trim)
          box(s * 2.65, 3.89, 23 + j * 5, 0.16, 1.64, 0.76, bronze)
          box(s * 2.41, 4.05, 23 + j * 5, 0.54, 0.27, 0.68, gold)
          cyl(s * 2.27, 4.62, 23 + j * 5, 0.31, 0.95, saffron, 6, 0.12)
          box(s * 2.96, 5.65, 23 + j * 5, 0.96, 0.48, 0.92, ivory)
        }
      }
      box(0, 6.13, 31, 7, 0.38, 18, wood)
      for (let j = 0; j < 4; j++) {
        box(0, 5.72, 23 + j * 5, 5.8, 0.5, 0.63, trim)
        box(0, 5.48, 23 + j * 5, 5.76, 0.14, 0.8, ivory)
      }
    }
    for (let i = 0; i < n; i++) {
      const facing = Math.cos((i * tau) / n) > 0.22
      const f = oval(W - 1.3, D - 1.3, i, n)
      const { b, X, Z, span } = f
      const hue = [red, lapis, sea, wine][Math.floor(i / 2) % 4]
      if (facing !== front) continue
      // Rigging between the mast-heads and the inner cable. Sails to
      // the west are furled, leaving a view of clear sky from the sand.
      const raised = i >= 29 && i < 35
      const sail = i % 2 ? 0xffedbf : i % 4 ? 0xe15e39 : saffron
      // A continuous ring carries the striped inner canopy and its pendants.
      arcBand(i, n, 16, 11.5, 34, 24, [25.2, 25.2, 27.6, 27.6], 0.14, sail)
      arcBand(i, n, 15.93, 11.43, 16.2, 11.7, 24.62, 0.58, i % 2 ? wine : lapis)
      arcBand(i, n, 15.9, 11.4, 16.25, 11.75, 24.49, 0.13, gold)
      const post = oval(16, 11.5, i, n)
      post.b(0, 24.32, 0, 0.09, 1.46, 0.09, bronze)
      post.b(0, 23.59, 0, 0.24, 0.24, 0.24, gold)
      const seam = (tau * (i - 0.5)) / n,
        a = 18 * Math.sin(seam),
        seamZ = 12.5 * Math.cos(seam)
      box(
        25 * Math.sin(seam),
        26.4,
        17.75 * Math.cos(seam),
        0.13,
        0.13,
        Math.hypot(a, seamZ, 2.4),
        bronze,
        0,
        Math.atan2(a, seamZ),
        -Math.atan2(2.4, Math.hypot(a, seamZ)),
      )
      if (!raised) {
        arcBand(i, n, 34, 24, 43, 32, [27.6, 27.6, 28.7, 28.7], 0.14, sail)
        arcBand(i, n, 43, 32, 52.7, 40.7, [28.7, 28.7, 31.4, 31.4], 0.14, sail)
        arcBand(i, n, 34, 24, 34.17, 24.17, 26.84, 0.76, i % 2 ? trim : hue)
        arcBand(i, n, 33.99, 23.99, 34.18, 24.18, 26.83, 0.14, gold)
      } else arcBand(i, n, 49, 37, 52.7, 40.7, [30, 30, 31.4, 31.4], 0.28, sail)
      const angle = (tau * (i - 0.5)) / n
      const dx = 18.7 * Math.sin(angle),
        dz = 16.7 * Math.cos(angle)
      box(
        43.35 * Math.sin(angle),
        29.77,
        32.35 * Math.cos(angle),
        0.11,
        0.12,
        Math.hypot(dx, dz, 4.44),
        bronze,
        0,
        Math.atan2(dx, dz),
        -Math.atan2(4.44, Math.hypot(dx, dz)),
      )
      arcBand(i, n, 33.87, 23.87, 34.03, 24.03, 27.46, 0.22, bronze)
      for (let level = 0; level < 3; level++) {
        const y = level * 7.4
        arch(f, y, 7.12, span * (level ? 0.342 : 0.365), 1.54, level === 1 ? stone : 0xefd3a6)
        const u = -span / 2
        b(u, y + 0.48, 0.75, 1.22, 0.96, 1.12, trim)
        column(X(u, 0.84), Z(u, 0.84), y + 0.91, 5.79, 0.46, level === 2 ? ivory : stone)
        b(0, y + 6.8, 0, span + 0.24, 0.37, 2.42, trim)
        b(0, y + 7.16, 0, span + 0.34, 0.38, 2.96, ivory)
        b(0, y + 7.39, 0.98, span + 0.26, 0.1, 0.68, bronze)
        if (level || i !== 0) {
          b(0, y + 3.5, -2.26, span + 0.4, 7.1, 0.62, level ? wine : dark)
          b(0, y + 0.35, -0.91, span, 0.7, 2.66, shadow)
          if (level && (i + level) % 4 === 0) {
            k.statue(X(0, -0.53), y + 0.7, Z(0, -0.53), 4.28, ivory)
          } else if (level) {
            b(0, y + 3.68, -1.68, span * 0.44, 4.88, 0.25, hue)
            b(0, y + 1.52, -1.5, span * 0.44, 0.23, 0.16, gold)
            roundel(f, 0, y + 3.45, -1.45, 1.02, bronze)
          } else {
            for (let j = -2; j <= 2; j++) b(j * 0.68, 2.42, -1.13, 0.16, 4.6, 0.2, wood)
            b(0, 2, -1, span * 0.74, 0.22, 0.22, bronze)
          }
        }
      }
      b(0, 24.88, 0, span + 0.12, 5.45, 1.7, stone)
      b(-span / 2, 24.93, 0.92, 0.88, 5.32, 0.46, ivory)
      b(0, 27.45, 0, span + 0.36, 0.54, 2.65, ivory)
      b(0, 26.96, 0.88, span + 0.18, 0.28, 0.37, trim)
      if (i % 2) {
        b(0, 24.9, 0.86, 2.55, 3.12, 0.19, trim)
        b(0, 24.9, 0.98, 2.13, 2.74, 0.13, ink)
        b(0, 23.46, 1.1, 2.8, 0.26, 0.48, ivory)
      } else roundel(f, 0, 24.86, 0.91, 1.45, bronze)
      b(-span / 2, 28.75, 0, 0.26, 7.4, 0.26, wood)
      b(-span / 2, 32.53, 0, 0.38, 0.36, 0.38, gold)
      b(-span / 2 + 1, 31.86, 0, 2, 0.93, 0.1, hue)
      const wall = oval(26.8, 18.8, i, n)
      if (i) {
        arcBand(i, n, 26.6, 18.6, 27.8, 19.8, 0, 3.55, wine, true)
        arcBand(i, n, 26.42, 18.42, 27.8, 19.8, 0, 0.63, trim, true)
        arcBand(i, n, 26.34, 18.34, 27.85, 19.85, 3.24, 0.38, ivory, true)
        arcBand(i, n, 26.51, 18.51, 27.8, 19.8, 2.92, 0.16, gold, true)
        if (i % 11 === 0) {
          wall.b(0, 1.55, -0.44, 3.35, 3.1, 0.25, ink)
          for (let j = -3; j <= 3; j++) wall.b(j * 0.47, 1.49, -0.66, 0.12, 2.98, 0.16, bronze)
          for (const s of sides) wall.b(s * 1.68, 1.61, -0.65, 0.34, 3.22, 0.6, trim)
          wall.b(0, 2.12, -0.78, 3.64, 0.19, 0.16, gold)
        } else if (!(i % 2)) roundel(wall, 0, 1.77, -0.42, 0.76, red, -1)
      }
      // Praecinctiones divide the cavea into three banks. Narrow access
      // stairs and vaulted vomitoria replace the seats in their own bays.
      for (let j = 0; j < 15; j++) {
        if (!i && j < 3) continue
        const rx = 27.8 + j * 1.35,
          rz = 19.8 + j * 1.08
        const g = oval(rx + 0.675, rz + 0.54, i, n)
        const dais = Math.abs(i - 22) <= 1 && j < 5
        const gate = i % 4 === 0 && j >= 7 && j < 10
        const stair = i % 4 === 2
        const y = 3.62 + 1.09 * (dais ? 4 : gate ? 9 : j)
        const passage = j < 3
        const base = i ? 0 : 6.32
        arcBand(
          i,
          n,
          rx,
          rz,
          rx + 1.35,
          rz + 1.08,
          base,
          y - base - 0.22,
          dais || j % 5 === 0 ? wine : 0xcb9365,
          passage,
        )
        arcBand(
          i,
          n,
          rx,
          rz,
          rx + 1.35,
          rz + 1.08,
          y - 0.22,
          0.22,
          stair ? rose : j % 5 === 0 ? gold : ivory,
          passage,
        )
        if (gate && j === 7) {
          const t = oval(rx, rz, i, n)
          t.b(0, y - 1.69, -0.09, 3, 3.08, 0.17, ink)
          for (const s of sides) t.b(1.54 * s, y - 1.64, -0.16, 0.34, 3.02, 0.42, trim)
          t.b(0, y - 0.18, -0.17, 3.7, 0.34, 0.56, gold)
        }
        if (stair || gate || dais) continue
        for (let a = -1; a <= 1; a++) {
          const seed = (i * 17 + j * 31 + a * 11 + 27) % 103
          if (seed % 7 === 0 || (passage && (i === 1 || i === n - 1) && a !== 0)) continue
          const u = a * g.span * 0.3 + (j % 2 ? 0.12 : -0.12) + 0.04 * ((seed % 5) - 2)
          const skin = [0xbc754f, 0x8d4832, 0xe7a674][seed % 3]
          const rise = ((seed % 5) - 2) * 0.078
          g.b(
            u,
            y + 0.45 + rise / 2,
            0,
            0.66,
            0.86 + rise,
            0.5,
            [ivory, lapis, sea, red, trim, rose, saffron, ivory][seed % 8],
          )
          g.b(u, y + 0.84 + rise, 0, 0.9, 0.18, 0.46, [ivory, lapis, sea, red, trim, rose, saffron, ivory][seed % 8]) // shoulders
          g.b(u, y + 1.13 + rise, -0.06, 0.4, 0.42, 0.4, skin)
          if (seed % 4 === 0) {
            const side = seed % 8 === 0 ? -1 : 1
            g.b(u + 0.53 * side, y + 1.05 + rise, -0.13, 0.2, 1, 0.22, skin, -0.38 * side)
          } else if (seed % 3 === 0) g.b(u, y + 0.56 + rise, -0.33, 0.94, 0.24, 0.19, ivory, -0.44)

          g.b(u, y + 1.36 + rise, -0.02, 0.46, 0.16, 0.46, seed % 3 ? ink : wood)
        }
      }
      const gallery = oval(49.1, 36.9, i, n)
      arcBand(i, n, 48.05, 36, 51.4, 39, i ? 0 : 6.32, i ? 19.18 : 12.86, stone)
      arch(gallery, 19.18, 7.6, gallery.span * 0.365, 1.15, stone)
      gallery.b(0, 26.97, 0, gallery.span + 0.23, 0.48, 1.98, ivory)
      gallery.b(0, 26.58, -0.62, gallery.span + 0.18, 0.29, 0.42, gold)
      b(0, 24, -1.08, span + 0.15, 3.75, 0.58, hue)
      b(0, 22.4, -1.48, span + 0.12, 0.25, 0.4, gold)
      if (i === 22) {
        for (const s of sides) {
          column(s * 4.45, -20.85, 7.98, 6, 0.47, sea)
          column(s * 4.45, -23.05, 7.98, 6, 0.47, sea)
          k.statue(s * 3.2, 7.98, -20.3, 3.5, gold)
        }
        // The pulvinar carries the imperial aquila and flanking standards.
        box(0, 5.82, -19.09, 11.77, 4.24, 0.91, lapis)
        for (const s of sides) {
          box(0, 5.83 + s * 1.98, -18.58, 11.86, 0.24, 0.22, gold)
          box(s * 4.48, 5.88, -18.57, 1.93, 3.54, 0.28, red)
          box(s * 4.48, 5.88, -18.38, 1.09, 1.09, 0.22, gold, pi / 4)
          box(s * 4.48, 5.88, -18.2, 0.62, 0.62, 0.23, wine, pi / 4)
          for (let j = 0; j < 4; j++)
            box(s * (1.64 - j * 0.19), 6.56 - j * 0.36, -18.5, 2.69 - j * 0.44, 0.34, 0.3, gold, s * 0.35)
          box(s * 0.35, 5.05, -18.26, 0.41, 1.53, 0.34, saffron, s * 0.56)
        }
        cyl(0, 5.94, -18.31, 0.33, 1.78, gold, 8, 1.67)
        box(0, 6.93, -18.27, 0.68, 0.71, 0.67, gold)
        box(0.48, 6.9, -18.19, 0.49, 0.24, 0.54, saffron, -0.22)
        box(0, 14.26, -22, 12, 0.58, 6, red)
        for (let j = -5; j <= 5; j++) box(j, 14.37, -18.92, 0.42, 0.39, 0.23, j % 2 ? saffron : ivory, pi / 4)
        box(0, 14, -18.97, 12.1, 0.25, 0.29, gold)
        throne(0, 7.98, -21)
      }
    }
  }
  function castrense() {
    const n = 16
    if (!front) sandFloor(10, 14, 14)
    for (let i = 0; i < n; i++) {
      if (Math.cos((tau * i) / n) > 0.25 !== front) continue
      const f = oval(W - 1, D - 1, i, n)
      const { span, b } = f
      if (!i) arch(f, 0, 7, 2.62, 1.15, brick)
      else {
        b(0, 4, 0, span + 0.22, 8, 1.29, brick)
        b(0, 3, 0.69, 3.44, 4.85, 0.15, wine)
        cyl(f.X(0, 0.71), 5.38, f.Z(0, 0.71), 1.72, 0.17, wine, 12, 1, 0, f.a, pi / 2)
        b(0, 0.6, 0.79, 4, 0.44, 0.66, trim)
        if (i % 4 === 0) k.statue(f.X(0, 1), 0.82, f.Z(0, 1), 4.9, stone)
        else roundel(f, 0, 4.45, 0.93, 1.12, i % 2 ? sea : red)
        for (let j = 0; j < 5; j++) {
          const rx = 8.85 + j * 1.29,
            rz = 13.35 + j * 1.29
          const h = 2.28 + j * 1.07
          arcBand(i, n, rx, rz, rx + 1.29, rz + 1.29, 0, h, j === 0 ? wine : shadow, true)
          arcBand(i, n, rx, rz, rx + 1.29, rz + 1.29, h, 0.23, stone, true)
        }
      }
      const angle = ((i - 0.5) * tau) / n
      column((W - 0.32) * Math.sin(angle), (D - 0.32) * Math.cos(angle), 0, 7.34, 0.42, trim)
      b(0, 7.61, 0, span + 0.46, 0.62, 2.04, stone)
      b(0, 8.12, 0, span + 0.42, 0.48, 1.66, rose)
      b(0, 8.46, 0, span + 0.5, 0.21, 1.96, ivory)
    }
  }
  function ludus() {
    if (front) {
      arch(frame(0, D - 1, 0, 9), 0, 7, 2.84, 1.33, stone)
      for (const s of sides) {
        box(s * 12.75, 3, D - 1, 16.5, 6, 1.36, brick)
        for (let j = 0; j < 3; j++) {
          const x = s * (7.5 + j * 5)
          box(x, 3.7, D - 0.29, 2.38, 2.97, 0.25, wine)
          roundel(frame(x, D - 0.1, 0, 3), 0, 3.85, 0, 0.88, j === 1 ? sea : red)
        }
        box(s * 18.3, 6.34, 0, 5.41, 0.52, d, rose, s * 0.15)
      }
      box(0, 6.32, D - 1.4, w, 0.65, 2.8, red)
      box(0, 7, D - 1, 10, 0.53, 2, trim)
      box(0, 6.72, -12, w, 0.59, 6, brick, 0, 0, 0.17)
      return
    }
    box(0, 0.018, 0, w, 0.036, d, trim)
    sandFloor(13, 8, 24)
    box(0, 3.06, -14.5, w, 6.12, 1, brick)
    for (let i = -3; i <= 3; i++) {
      const x = i * 5.1
      box(x, 2.21, -13.91, 3.66, 4.42, 0.24, dark)
      for (let j = -1; j <= 1; j++) box(x + j * 0.91, 2.18, -13.72, 0.16, 4.36, 0.17, bronze)
      box(x, 4.55, -13.75, 4, 0.36, 0.62, stone)
      column(x, -9.58, 0, 6.04, 0.38, stone)
    }
    box(0, 6.05, -9.58, w, 0.49, 1, wine)
    for (const s of sides) {
      box(s * 20.5, 3, 0, 1, 6, d, brick)
      box(s * 16, 5.89, 0, 0.82, 0.45, d, wood)
      k.block(s * 18, 0, 5.6, 24)
      for (let j = -1; j <= 2; j++) {
        const z = 5 * j
        column(s * 16, z, 0, 5.7, 0.38, stone)
        // Bunks, rolled bolsters and folded cloaks
        box(s * 18, 0.49, z, 3.45, 0.83, 1.83, wood)
        box(s * 18, 0.99, z, 3.44, 0.28, 1.84, ivory)
        box(s * 19.27, 1.24, z, 0.64, 0.34, 1.52, stone)
        box(s * 17, 1.15, z, 1.16, 0.15, 1.87, j % 2 ? lapis : red)
        const x = s * 12
        box(x, 0.32, z, 1.31, 0.64, 1.27, dark)
        cyl(x, 1.85, z, 0.24, 3.51, wood, 8)
        cyl(x, 2.18, z, 0.55, 1.67, sand, 8, 0.82)
        for (const y of [1.53, 2.72]) cyl(x, y, z, 0.56, 0.17, wine, 8)
        k.block(x, z, 1.25, 1.25)
      }
      // Racks of practice swords and shields facing the sand
      const x = s * 7.54
      box(x, 0.55, -7.59, 5, 1.1, 0.91, wood)
      for (let j = -2; j <= 2; j++) {
        box(x + j, 1.53, -7.59, 0.2, 2.65, 0.19, trim, -0.13)
        box(x + j + 0.12, 2.26, -7.59, 0.73, 0.17, 0.23, bronze)
        box(x + j, 0.85, -6.98, 0.96, 1.59, 0.24, j % 2 ? red : sea)
        box(x + j, 0.85, -6.82, 0.52, 0.52, 0.16, gold, pi / 4)
      }
      k.block(x, -7.42, 5, 1.55)
      k.statue(s * 5, 0, 11, 4.4, bronze)
    }
  }
  function throne(x, y, z) {
    box(x, y + 0.58, z, 2.46, 1.16, 1.98, bronze)
    box(x, y + 1.23, z, 2.51, 0.33, 2, wine)
    box(x, y + 2, z - 0.9, 2.67, 3.96, 0.28, gold)
    box(x, y + 2.55, z - 0.7, 2.21, 2.35, 0.18, red)
    for (const s of sides) {
      box(x + s * 1.16, y + 1.52, z, 0.32, 1.11, 2.03, gold)
      rock(x + s * 1.16, y + 2.1, z + 0.9, 0.28, 0.32, 0.32, gold)
    }
    roundel(frame(x, z, 0, 3), 0, y + 3, -0.56, 0.55, lapis)
  }
  function residence(sun) {
    const paint = sun ? sea : wine,
      accent = sun ? saffron : lapis
    const hall = 13 - D,
      wing = W - 16,
      end = D - 5
    function mosaic(x, z, l, t, c) {
      box(x, 0.065, z, l, 0.026, t, c)
      box(x, 0.082, z, l - 0.52, 0.016, t - 0.52, gold)
      box(x, 0.097, z, l - 0.76, 0.012, t - 0.76, ivory)
      const r = Math.min(l, t) * 0.29
      for (let i = 0; i < 2; i++)
        box(x, 0.108 + i * 0.006, z, r * 2, 0.005, r * 2, i ? paint : c, (i * pi) / 4)
      cyl(x, 0.121, z, r * 0.69, 0.006, gold, 12)
      cyl(x, 0.126, z, r * 0.48, 0.003, c, 8)
    }
    function couch(x, z, c) {
      for (const s of sides) {
        box(x + 2 * s, 0.43, z, 0.32, 0.86, 1.82, bronze)
        box(x + 2 * s, 1.28, z, 0.57, 0.69, 1.88, gold)
        rock(x + 1.67 * s, 1.43, z, 0.51, 0.41, 0.83, ivory)
      }
      box(x, 0.83, z, 4.78, 0.31, 2, wood)
      box(x, 1.1, z, 4.7, 0.37, 2.01, c)
      box(x, 1.31, z, 1.65, 0.08, 2.09, stone)
    }
    function feast(x, z) {
      cyl(x, 0.62, z, 0.78, 1.24, bronze, 8, 0.48)
      cyl(x, 1.27, z, 1.74, 0.23, ivory, 12)
      cyl(x, 1.46, z, 0.81, 0.18, gold, 10, 1.25)
      for (let i = 0; i < 7; i++)
        rock(
          x + 0.59 * Math.sin(i * 2),
          1.67 + i * 0.023,
          z + 0.59 * Math.cos(i * 2),
          0.24,
          0.25,
          0.24,
          [wine, saffron, k.leaf[1]][i % 3],
        )
      for (const s of sides) {
        cyl(x + s * 1.28, 1.57, z, 0.14, 0.36, bronze, 8, 0.62)
        cyl(x + s * 1.28, 1.88, z, 0.17, 0.36, gold, 8, 1.63)
      }
    }
    function cypress(x, z, h) {
      cyl(x, 0.66, z, 1.08, 1.32, brick, 8, 1.32)
      cyl(x, 1.33, z, 1.54, 0.32, trim, 8)
      if (k.grow) return k.grow('cypressB', x, 1.45, z, { s: (h + 0.55) / 7.6, yaw: x + z })
      cyl(x, 2.2, z, 0.29, 2, wood, 7)
      rock(x, 2 + h * 0.38, z, 1.48, h * 0.43, 1.48, k.leaf[3])
      rock(x, 2 + h * 0.63, z, 1.11, h * 0.37, 1.09, k.leaf[1])
    }
    function basin(x, z, l, t) {
      box(x, 0.39, z, l, 0.78, t, trim)
      box(x, 0.82, z, l + 0.22, 0.25, t + 0.22, ivory)
      box(x, 0.96, z, l - 0.73, 0.08, t - 0.73, pool)
      for (const s of sides) {
        box(x + s * (l / 2 - 0.14), 1, z, 0.39, 0.32, t, stone)
        box(x, 1, z + s * (t / 2 - 0.14), l, 0.32, 0.39, stone)
      }
      for (let i = 0; i < 12; i++) {
        const a = (tau * i) / 12
        rock(x + l * 0.35 * Math.sin(a), 1, z + t * 0.35 * Math.cos(a), 0.45, 0.045, 0.26, 0xb1ebe2)
      }
      cyl(x, 1.99, z, 0.92, 2, ivory, 10, 0.62)
      cyl(x, 3, z, 0.79, 0.88, bronze, 12, 3)
      cyl(x, 3.47, z, 2.27, 0.11, pool, 12)
      for (let i = 0; i < 6; i++) {
        const a = (i * pi) / 3
        cyl(x + 2.38 * Math.sin(a), 2.15, z + 2.38 * Math.cos(a), 0.09, 2.44, 0x91e6ec, 6)
      }
      cyl(x, 3.63, z, 1, 0.35, gold, 8)
      k.statue(x, 3.8, z, 3.9, ivory)
      k.block(x, z, l, t)
    }
    // A painted dado, framed panels and alternating bronze and marble bust niches.
    function fresco(f, h, count) {
      const { b, span } = f,
        step = span / count
      b(0, h / 2, 0, span, h, 1, stone)
      b(0, 1, 0.54, span, 2, 0.22, ink)
      b(0, 2, 0.66, span, 0.19, 0.29, gold)
      b(0, h - 0.9, 0.55, span, 1.33, 0.24, paint)
      b(0, h - 0.23, 0.38, span + 0.2, 0.46, 1.83, ivory)
      for (let j = 0; j < count; j++) {
        const x = (j + 0.5 - count / 2) * step,
          y = h / 2 + 0.24
        b(x, y, 0.56, step - 0.36, h - 4, 0.18, j % 2 ? rose : paint)
        b(x, y, 0.69, step * 0.71, h - 4.8, 0.14, gold)
        b(x, y, 0.78, step * 0.67, h - 5.13, 0.11, j % 2 ? wine : lapis)
        b(x, y, 0.88, 1.58, 1.58, 0.11, j % 2 ? accent : sea, pi / 4)
        roundel(f, x, y, 0.99, 0.64, bronze)
        b(x, h - 0.88, 0.72, 0.69, 0.69, 0.17, gold, pi / 4)
      }
    }
    function portico(f, h, n, color) {
      const { b, X, Z, span } = f
      b(0, h + 0.28, 0, span + 1.4, 0.67, 1.78, ivory)
      b(0, h + 0.97, 0, span + 1.3, 0.86, 1.55, paint)
      b(0, h + 1.51, 0, span + 1.51, 0.24, 1.98, gold)
      for (let i = 0; i <= n; i++) {
        const u = span * (i / n - 0.5)
        column(X(u, 0), Z(u, 0), 0, h, 0.63, color)
        b(u, h + 0.98, 0.81, 0.59, 0.59, 0.18, gold, pi / 4)
        b(u, h + 0.98, -0.81, 0.59, 0.59, 0.18, gold, pi / 4)
      }
    }
    function pediment(z, y, width, depth) {
      const slope = 0.31,
        half = width / 2
      for (const s of sides) {
        box((s * half) / 2, y + (slope * half) / 2, z, half * 1.06, 0.67, depth, brick, -s * Math.atan(slope))
        box(
          (s * half) / 2,
          y + (slope * half) / 2,
          z + depth / 2,
          half * 1.06,
          0.61,
          0.63,
          ivory,
          -s * Math.atan(slope),
        )
        for (let j = 0; j < 10; j++) {
          const h = slope * half * (1 - j / 10)
          box((s * half * (j + 0.5)) / 10, y + h / 2, z, half / 10 + 0.01, h, depth - 0.43, paint)
        }
      }
      box(0, y, z, width, 0.55, depth + 0.44, ivory)
      box(0, y + slope * half + 0.24, z, 0.81, 0.57, depth + 0.25, gold)
      roundel(frame(0, z + depth / 2, 0, width), 0, y + half * 0.132, 0, half * 0.11, bronze)
    }
    if (front) {
      // Gatehouse and flanking garden loggias
      arch(frame(0, D - 1.8, 0, 12), 0, 10, 3.72, 2.13, stone)
      portico(frame(0, D - 1, 0, 15), 10, 1, paint)
      pediment(D - 4, 11.63, 18, 7)
      for (const s of sides) {
        const length = W - 6.5
        portico(frame(s * (6 + length / 2), D - 2, 0, length), 8, 8, stone)
        box(s * (6 + length / 2), 9.93, D - 3.16, length, 0.67, 6.32, brick)
        box(s * (W - 8), 10.29, 0, 16, 0.72, d, sun ? gold : brick, -s * 0.09)
        box(s * (W - 8), 10.67, 0, 0.57, 0.66, d, rose)
        box((s * (wing + 14)) / 2, 12.92, hall - 1, wing - 14, 0.86, 24, brick)
      }
      if (sun) {
        // Faceted gilded vault with an open crown of eight windows
        cyl(0, 16.73, hall, 13.97, 3.52, gold, 8, 0.88, 0, pi / 8)
        cyl(0, 19.94, hall, 12.34, 3.02, saffron, 8, 0.69, 0, pi / 8)
        cyl(0, 22.38, hall, 8.6, 2, gold, 8, 0.55, 0, pi / 8)
        for (let j = 0; j < 8; j++) {
          const a = (j * pi) / 4
          cyl(4 * Math.sin(a), 24.55, hall + 4 * Math.cos(a), 0.34, 2.54, ivory, 8)
        }
        cyl(0, 26, hall, 5, 0.6, bronze, 8)
        cyl(0, 26.94, hall, 4.91, 1.4, gold, 8, 0.22)
        rock(0, 28.23, hall, 1, 1, 1, gold)
      } else {
        pediment(hall, 16.63, 32, 26)
        for (const s of sides) {
          // A horizontal plinth spans the sloped tiles beneath each statue.
          box(s * 12, 18.13, hall + 11, 1.9, 0.94, 1.44, trim)
          k.statue(s * 12, 18.6, hall + 11, 4.34, ivory)
        }
      }
      return
    }
    box(0, 0.025, 0, w, 0.05, d, stone)
    fresco(frame(0, 0.6 - D, 0, w), 11, 19)
    const approach = hall + 11
    box(0, 0.064, (D + hall) / 2, 6, 0.026, D - hall, paint)
    for (const s of sides) {
      box(s * 2.69, 0.084, (D + hall) / 2, 0.22, 0.016, D - hall, gold)
      for (let j = 0; j < 14; j++) {
        const z = hall + ((D - hall) * (j + 0.5)) / 14
        box(s * 2.25, 0.102, z, 0.45, 0.018, 0.45, ivory, 0, pi / 4)
      }
      fresco(frame(s * (W - 0.6), 0, (-s * pi) / 2, d), 9, 13)
      portico(frame(s * wing, 0, (-s * pi) / 2, d - 4), 9, 10, sun ? ivory : trim)
      const side = s * (W - 8)
      // Private dining rooms, divided by painted screens
      for (let j = 0; j < 4; j++) {
        const depth = (d - 10) / 4,
          z = (j - 1.5) * depth
        mosaic(side, z, 12, depth - 2, j % 2 ? lapis : wine)
        couch(side, z - 3, j % 2 ? red : sea)
        feast(side, z + 0.36)
        k.block(side, z - 1, 5.1, 6.28)
        if (j !== 3) {
          box(side, 3.5, z + depth / 2, 12, 7, 0.72, paint)
          box(side, 7, z + depth / 2, 12.28, 0.43, 1, trim)
          k.block(side, z + depth / 2, 12, 0.72)
        }
        cypress(side + s * 4.1, z + 3, 4.71)
      }
      const length = wing - 14,
        x = s * (14 + length / 2)
      portico(frame(x, hall + 9, 0, length), 11, 4, ivory)
      mosaic(x, hall, length - 1, 17, accent)
      couch(x, hall - 3, paint)
      feast(x, hall)
      k.block(x, hall - 1, 5, 6.2)
      for (const sign of sides) {
        const u = x + sign * (length / 2 - 3)
        cyl(u, 1, hall, 1.74, 2, trim, 8)
        cyl(u, 2.1, hall, 1.95, 0.38, gold, 8)
        k.statue(u, 2.29, hall, 5.6, stone)
        k.block(u, hall, 3.5, 3.5)
      }
      const garden = (approach + end) / 2,
        size = end - approach
      const bx = s * (wing * 0.48)
      mosaic(bx, garden, wing * 0.61, size * 0.79, accent)
      basin(bx, garden, sun ? 18 : 10, sun ? 10 : 24)
      for (let j = 0; j < 5; j++) {
        const z = approach + 4 + (j * (size - 8)) / 4
        cypress(s * (wing - 4), z, 6 + (j % 2) * 2.6)
        k.block(s * (wing - 4), z, 2.72, 2.72)
      }
      for (const t of sides) {
        const z = garden + t * (size * 0.395 - 2)
        couch(bx, z, paint)
        k.block(bx, z, 4.9, 2.12)
        for (const sign of sides) {
          const u = bx + sign * 6.6
          cyl(u, 0.79, z, 1.26, 1.58, bronze, 8)
          k.statue(u, 1.58, z, 4.5, ivory)
          k.block(u, z, 2.4, 2.4)
        }
      }
    }
    mosaic(0, hall, 22, 21, lapis)
    if (sun) {
      for (let i = 0; i < 8; i++) {
        const g = oval(13.48, 13.48, i, 8)
        if (i >= 3 && i <= 5) fresco(frame(g.X(0, 0), g.Z(0, 0), g.a + pi, g.span), 13, 2)
        const u = -g.span / 2
        column(g.X(u, 0), g.Z(u, 0), 0, 13.7, 0.85, sea)
        g.b(0, 14.38, 0, g.span + 0.54, 1.42, 1.61, ivory)
        g.b(0, 14.39, 0, g.span + 0.54, 0.54, 1.74, gold)
      }
    } else {
      portico(frame(0, hall + 11, 0, 28), 15, 5, rose)
      for (const s of sides) portico(frame(s * 14, hall, (-s * pi) / 2, 22), 15, 3, stone)
      fresco(frame(0, hall - 10.6, 0, 28), 16, 5)
    }
    for (let j = 0; j < 3; j++)
      box(0, 0.26 + j * 0.49, hall - 4, 13 - j * 1.48, 0.51, 7 - j, j === 1 ? trim : ivory)
    k.block(0, hall - 4, 13, 7)
    throne(0, 1.5, hall - 4)
    for (const s of sides) {
      k.statue(s * 4, 1.5, hall - 4, 5.62, gold)
      const x = s * 8
      couch(x, hall + 3, wine)
      k.block(x, hall + 3, 4.9, 2.12)
    }
  }
  switch (kind) {
    case 'colosseum':
      return colosseum()
    case 'castrense':
      return castrense()
    case 'ludus':
      return ludus()
    case 'aurea':
      return residence(true)
    case 'palace':
      return residence(false)
  }
}
