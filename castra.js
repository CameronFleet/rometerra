import { obelisk } from './campus.js'
// Local axes throughout. The second batch lifts away to reveal the courtyards.
export function draw(k, kind, w, d, front) {
  const {
    box: b,
    cyl: c,
    rock,
    statue,
    block,
    stone,
    ivory,
    trim,
    shadow,
    brick,
    red,
    wine,
    gold,
    wood,
    dark,
    leaf,
  } = k
  const X = w / 2,
    Z = d / 2,
    pi = Math.PI
  const blue = 0x25467c,
    teal = 0x167975,
    bronze = 0x48736a,
    ochre = 0xe39439
  const tile = 0xc94b2d,
    clay = 0xf18a52,
    ink = 0x382538,
    sand = 0xedbf83
  const sides = [-1, 1]
  function row(n, span, place) {
    for (let i = 0; i < n; i++) place(span * (i / (n - 1) - 0.5), i)
  }
  function paving(x, z, width, depth, color, layer = 0, angle = 0) {
    b(x, 0.052 + 0.012 * layer, z, width, 0.012, depth, color, 0, angle)
  }
  function star(x, z, r, color) {
    // C3: squares set corner to edge, each inside the last (two crossed squares left spikes at the corners).
    let side = r * 1.4
    ;[color, ivory, color, gold].forEach((tint, i) => {
      paving(x, z, side, side, tint, i + 2, i % 2 ? pi / 4 : 0)
      side *= i === 2 ? 0.5 : 0.69
    })
  }
  function column(x, y, z, h, r, paint) {
    b(x, y + 0.24, z, 3 * r, 0.48, 3 * r, trim)
    c(x, y + 0.62, z, 1.25 * r, 0.3, ivory)
    c(x, y + h / 2, z, r, h - 1.4, paint, 10, 0.8)
    c(x, y + h - 0.78, z, r, 0.24, gold)
    c(x, y + h - 0.48, z, r, 0.42, ivory, 8, 1.48)
    b(x, y + h - 0.13, z, 3 * r, 0.26, 3 * r, stone)
  }
  function idol(x, z, h, material = ivory, base = 0) {
    b(x, base + 0.2, z, 3.2, 0.4, 3.2, trim)
    b(x, base + 1, z, 2.6, 1.2, 2.6, teal)
    b(x, base + 1, z + 1.31, 1.5, 0.66, 0.08, gold)
    b(x, base + 1.76, z, 3, 0.32, 3, ivory)
    statue(x, base + 1.92, z, h, material)
  }
  function brazier(x, z) {
    c(x, 0.26, z, 0.92, 0.5, stone, 8, 0.74)
    c(x, 1, z, 0.42, 1.1, bronze)
    c(x, 1.74, z, 0.48, 0.56, gold, 10, 2)
    rock(x, 2.23, z, 0.68, 0.66, 0.65, clay)
    rock(x + 0.1, 2.51, z, 0.36, 0.73, 0.39, 0xffdf65, -0.22)
  }
  // Gilded sun with swept feathers, facing the processional way.
  function wings(x, y, z, r) {
    for (const s of sides)
      for (let i = 0; i < 3; i++)
        b(
          x + s * r * (1.8 - 0.24 * i),
          y + r * (0.8 - 0.55 * i),
          z,
          r * (3.3 - 0.6 * i),
          0.44 * r,
          0.24,
          i === 1 ? ochre : gold,
          s * 0.32,
        )
    c(x, y, z + 0.16, r, 0.32, gold, 12, 1, 0, 0, pi / 2)
    c(x, y, z + 0.35, 0.64 * r, 0.16, red, 10, 1, 0, 0, pi / 2)
  }
  function arch(x, y, z, r, depth) {
    for (let i = -5; i <= 5; i++) {
      const a = (i * pi) / 11
      b(x + r * Math.sin(a), y + r * Math.cos(a), z, r * 0.32, i ? 0.88 : 1.34, depth, i ? ivory : gold, -a)
    }
  }
  // Two tile planes with a rolled ridge and painted bargeboards.
  function roof(x, y, z, width, depth, rise, color = tile) {
    const a = Math.atan2(2 * rise, width),
      length = Math.hypot(width / 2, rise)
    for (const s of sides) {
      b(x + (s * width) / 4, y + rise / 2, z, length, 0.42, depth, color, -s * a)
      b(x + (s * width) / 4, y + rise / 2, z + depth / 2, length, 0.54, 0.32, ivory, -s * a)
    }
    b(x, y + rise, z, 0.56, 0.54, depth, clay)
  }
  function sanctuary(width, rear, porch, height) {
    const half = width / 2,
      mid = (rear + porch) / 2,
      len = porch - rear
    if (front) {
      for (const s of sides)
        for (const offset of [3.9, half - 1]) column(s * offset, 0, porch, height, 0.78, ivory)
      b(0, height + 0.48, mid, width + 0.6, 0.96, len + 2, stone)
      // Carved, painted soffit. Leave a border over the heads of the
      // outer columns so the coffer pattern stays clear of their abaci.
      const pitch = (width - 5) / 5
      b(0, height - 0.07, mid, width - 4, 0.16, len, blue)
      row(5, pitch * 4, (x, i) =>
        row(5, len - 5, (z, j) => {
          b(x, height - 0.18, mid + z, pitch - 0.34, 0.12, 3.57, gold)
          b(x, height - 0.25, mid + z, pitch - 0.67, 0.1, 3.25, (i + j) % 2 ? teal : wine)
          b(x, height - 0.36, mid + z, 1.4, 0.16, 1.4, gold, 0, pi / 4)
          c(x, height - 0.47, mid + z, 0.64, 0.16, ivory, 8)
          c(x, height - 0.57, mid + z, 0.33, 0.09, gold, 8)
        }),
      )
      for (const s of sides) b(s * (half - 2.2), height - 0.31, mid, 0.45, 0.62, len, ochre)

      b(0, height + 1.44, mid, width + 1, 0.98, len + 2.4, blue)
      row(17, width, (x, i) => b(x, height + 1.51, porch + 1.24, 0.56, 0.62, 0.28, i % 2 ? ivory : gold))
      b(0, height + 2.16, mid, width + 2, 0.52, len + 3, ivory)
      for (let i = 0; i < 9; i++)
        b(0, height + 2.63 + i * 0.46, porch + 0.63, width * (1 - i / 9), 0.47, 1.4, wine)
      wings(0, height + 3.9, porch + 1.42, 1.32)
      roof(0, height + 2.45, mid, width + 2.6, len + 3.6, 4.5)
      statue(0, height + 7.21, porch + 0.55, 3.6, gold)
      for (const s of sides) statue(s * half, height + 2.95, porch + 0.55, 2.8, bronze)
      return
    }
    paving(0, mid, width, len, stone)
    paving(0, mid, 6.6, len, gold, 1)
    paving(0, mid, 5.9, len, wine, 2)
    for (const s of sides) {
      paving(s * 7.7, mid, 0.35, len, teal, 1)
      row(7, len - 2, (t) => paving(s * 7.7, mid + t, 0.84, 0.84, gold, 2, pi / 4))
    }
    b(0, height / 2, rear, width, height, 1, red)
    b(0, height / 2, rear + 0.55, 8, height, 0.24, blue)
    if (height > 15) {
      for (const y of [13.26, 17.6]) {
        b(0, y, rear + 0.73, width - 6, 0.36, 1.04, gold)
        for (const s of sides) b(s * (half - 3.54), y, mid - 2, 0.8, 0.36, len - 4, gold)
      }
      for (const s of sides)
        for (let i = 0; i < 5; i++) {
          const z = rear + 2 + i * 3.65
          b(s * (half - 3.57), 14.8, z, 0.54, 4.59, 2.78, blue)
          b(s * (half - 3.91), 14.8, z, 0.31, 4.06, 2.23, 0xffdf96)
          b(s * (half - 4.1), 14.8, z, 0.17, 4.17, 0.2, ochre)
        }
    }
    idol(0, rear + 3, Math.min(10, height * 0.69), gold)
    block(0, rear + 3, 3.2, 3.2)
    for (const s of sides) {
      b(s * (half - 3.2), height / 2, mid - 2, 0.6, height, len - 4, stone)
      b(s * (half - 3.2), 1.6, mid - 2, 0.8, 3.2, len - 4, wine)
      row(5, len - 3.6, (z, i) => {
        column(s * (half - 1), 0, mid + z - 1.8, height, 0.72, ivory)
        if (i < 4) {
          b(s * (half - 3.2), height * 0.62, mid + z, 0.84, height * 0.48, 2.6, teal)
          b(s * (half - 3.2), height * 0.62, mid + z, 0.88, 1.15, 1.15, gold, 0, 0, pi / 4)
        }
      })
      block(s * (half - 2), mid - 2, 4, len - 4)
      column(s * 4.5, 0, rear + 1, height, 0.64, teal)
      brazier(s * 4.6, porch - 4)
      b(s * 4.9, 0.62, mid - 1, 2, 1.24, 2.4, trim)
      b(s * 4.9, 1.36, mid - 1, 2.3, 0.26, 2.7, ivory)
      for (let i = 0; i < 4; i++)
        rock(
          s * 4.9 + 0.49 * (i % 2),
          1.7,
          mid - 1.4 + 0.72 * Math.floor(i / 2),
          0.34,
          0.3,
          0.34,
          i % 2 ? red : gold,
        )
    }
  }

  if (kind === 'temple') {
    sanctuary(w - 4, -Z + 2, Z - 2, k.kind === 'saturn' ? 20 : 13)
    return
  }
  if (kind === 'imperialforum') {
    // B23: each forum has its own colours and one thing of its own in the middle of the court.
    const forum = { caesarforum: 'caesar', forumaugustus: 'augustus', peace: 'pacis' }[k.kind] || 'trajan'
    const [wall, panel, shaft, floor] = {
      caesar: [wine, blue, teal, red],
      augustus: [0x3c4456, 0xe3c27a, 0xd9b25c, 0x46506a],
      trajan: [0x6b3b2a, 0x8a4a5c, 0x86404e, 0x9a5a48],
      pacis: [0x3f6a4a, 0xe9dcc0, ivory, 0x6d8f5a],
    }[forum]
    sanctuary(w * 0.45, -Z + 3, -Z + 24, 13)
    for (const s of sides) {
      const x = s * (X - 5)
      if (front) {
        b(x, 9.4, 0, 10, 0.8, d, ivory)
        b(x, 10, 0, 10, 0.48, d, tile)
        b(s * (X / 2 + 2), 4.5, Z - 1, X - 4, 9, 2, red)
        row(5, X - 8, (t) => column(s * (X / 2 + 2) + t, 0, Z - 1, 9, 0.65, ivory))
        b(s * (X / 2 + 2), 9.6, Z - 1, X - 4, 1.2, 2, ivory)
        continue
      }
      b(x + s * 4.4, 4.5, 0, 1, 9, d, ochre)
      b(s * (X / 2 + 7), 4.5, -Z + 1, X - 14, 9, 2, stone)
      row(12, d - 6, (z, i) => {
        column(x - s * 4, 0, z, 9, 0.64, i % 3 ? ivory : shaft)
        b(x + s * 3.84, 4.4, z, 0.27, 7, 5, wall)
        b(x + s * 3.65, 4.4, z, 0.2, 5.8, 4, panel)
        if (i % 2) idol(x + s, z, 4.3)
        else b(x, 0.6, z, 3, 1.2, 4, trim)
      })
      for (const z of [-8, 22]) {
        const u = s * 15
        if (forum === 'pacis') {
          // Rose beds and a water channel, with only a kerb round them.
          b(u, 0.16, z, 7, 0.32, 13, ivory)
          b(u, 0.34, z, 6.2, 0.1, 12.2, 0x6b4a33)
          b(u, 0.4, z, 1, 0.06, 12.2, 0x4aa3b0)
          if (k.grow) for (const e of [-1, 1]) for (const f of [-1, 1]) k.grow('roses', u + e * 1.85, 0.3, z + f * 3, { yaw: Math.PI / 2, sx: 1.2, sy: 0.8, sz: 0.72 })
          else for (let i = 0; i < 22; i++) {
            const x1 = u + (i % 2 ? 1 : -1) * (1.3 + (i % 3) * 0.75),
              z1 = z - 5.4 + i * 0.51
            rock(x1, 0.68, z1, 0.5, 0.42, 0.5, leaf[i % 4])
            if (i % 3) rock(x1, 1.05, z1, 0.16, 0.15, 0.16, i % 2 ? red : ivory)
          }
          block(u, z, 6, 11)
          continue
        }
        b(u, 0.68, z, 6, 1.36, 11, ivory)
        b(u, 1.4, z, 5.2, 0.12, 10.2, teal)
        idol(u, z, 5, bronze, 1.46)
        block(u, z, 6, 11)
      }
      paving(s * 9, 10, 0.42, 58, floor, 1)
    }
    if (front) {
      arch(0, 5.4, Z - 1, 4.4, 2)
      b(0, 10.9, Z - 1.45, 16, 1.9, 2, blue)
      wings(0, 10.8, Z - 0.45, 0.82)
      for (const s of sides) statue(s * 6, 11.85, Z - 1, 4, gold)
    } else {
      paving(0, 0, w, d, trim, -1)
      row(7, 48, (z) => star(0, z + 11, 3.6, floor))
      const at = -11 // behind the place he comes to stand, before the temple's steps
      if (forum === 'caesar') {
        // Caesar's own horse, in bronze, before Venus.
        b(0, 0.9, 6 + at, 3, 1.8, 6, ivory)
        b(0, 1.9, 6 + at, 3.4, 0.24, 6.4, trim)
        rock(0, 4.5, 6 + at, 0.95, 0.95, 1.9, bronze)
        b(0, 5.6, 7.7 + at, 0.7, 2.1, 0.8, bronze, 0, 0, 0.5)
        b(0, 6.5, 8.5 + at, 0.6, 0.65, 1.5, bronze, 0, 0, 0.35)
        for (const [a, f] of [[-0.5, 7.2], [0.5, 7.4], [-0.5, 4.7], [0.5, 4.9]]) b(a, 3, f + at, 0.36, 2.2, 0.4, bronze)
        b(0, 4.6, 4 + at, 0.28, 1.8, 0.28, bronze, 0, 0, 0.4)
        c(0, 6.2, 5.9 + at, 0.62, 1.7, bronze, 9, 0.7)
        rock(0, 7.45, 5.9 + at, 0.42, 0.52, 0.42, bronze)
        b(0.75, 6.6, 6.5 + at, 0.24, 0.3, 1.4, bronze, 0, 0, -0.5)
        b(0, 6.2, 5.2 + at, 1.4, 1.8, 0.16, gold, 0, 0, 0.3)
      }
      if (forum === 'augustus') {
        // The four-horse chariot voted to the father of his country, reduced to its gilded car on a dark base.
        b(0, 0.9, 6 + at, 6, 1.8, 5, 0x46506a)
        b(0, 1.9, 6 + at, 6.4, 0.24, 5.4, 0xd9b25c)
        b(0, 3.1, 5 + at, 2.4, 1.7, 1.6, gold)
        for (const t of [-1.4, 1.4]) c(t, 2.8, 5 + at, 0.85, 0.24, 0xb98a3f, 14, 1, 0, 0, pi / 2)
        for (const t of [-1.8, -0.6, 0.6, 1.8]) {
          rock(t, 3.5, 7.4 + at, 0.42, 0.55, 1, gold)
          b(t, 4.3, 8.2 + at, 0.34, 1.2, 0.4, gold, 0, 0, 0.5)
          b(t, 4.8, 8.6 + at, 0.3, 0.34, 0.75, gold, 0, 0, 0.3)
        }
      }
      if (forum === 'trajan')
        for (const s of sides)
          for (const z of [2, 14]) {
            // Trophies of captured arms on posts.
            b(s * 6, 0.6, z, 1.6, 1.2, 1.6, trim)
            c(s * 6, 3, z, 0.18, 4, wood, 7)
            b(s * 6, 3.6, z, 2.2, 0.2, 0.2, wood)
            c(s * 6, 3.2, z, 0.6, 1.3, bronze, 9, 1.2)
            rock(s * 6, 5, z, 0.42, 0.42, 0.42, gold)
            for (const t of sides) c(s * 6 + t * 1.05, 3.1, z + 0.1, 0.62, 0.12, t > 0 ? red : 0x25467c, 6, 1, 0, 0, pi / 2)
          }
      for (const s of sides) {
        column(s * 12, 0, 33, 14, 1.1, brick)
        statue(s * 12, 14, 33, 4.8, gold)
      }
    }
    return
  }

  function standard(x, z, paint) {
    c(x, 0.37, z, 0.8, 0.74, trim)
    c(x, 4, z, 0.14, 8, bronze)
    b(x, 6.9, z, 3.5, 0.21, 0.21, gold)
    b(x, 5.3, z + 0.14, 2.7, 3.2, 0.14, paint)
    b(x, 3.73, z + 0.15, 2.74, 0.28, 0.21, gold)
    b(x, 5.32, z + 0.24, 1.05, 1.05, 0.14, gold, pi / 4)
    wings(x, 7.84, z, 0.55)
  }
  if (kind === 'fortress') {
    // Brick curtain with travertine string courses and projecting watch towers.
    function curtain(x, z, length, alongZ) {
      function band(t, y, l, h, depth, color) {
        b(x + (alongZ ? 0 : t), y, z + (alongZ ? t : 0), alongZ ? depth : l, h, alongZ ? l : depth, color)
      }
      band(0, 5, length, 10, 4, brick)
      band(0, 1, length, 2, 5, shadow)
      band(0, 7, length, 0.48, 4.4, trim)
      band(0, 10, length, 0.8, 4.8, stone)
      row(Math.round(length / 4), length - 3, (t) => band(t, 11.3, 2.3, 1.8, 4, brick))
    }
    function tower(x, z) {
      b(x, 7.5, z, 12, 15, 12, brick)
      b(x, 1, z, 13, 2, 13, shadow)
      for (const y of [9, 14.8]) b(x, y, z, 13, 0.8, 13, stone)
      for (const s of sides) {
        row(3, 8, (t) => {
          b(x + t, 12.1, z + s * 6, 0.86, 2.6, 0.16, ink)
          b(x + s * 6, 12.1, z + t, 0.16, 2.6, 0.86, ink)
          b(x + t, 16.2, z + s * 5, 2.1, 2, 2, red)
          b(x + s * 5, 16.2, z + t, 2, 2, 2.1, red)
        })
      }
      c(x, 18, z, 0.15, 6, dark)
      b(x + 1.6, 19.8, z, 3.2, 2.1, 0.14, wine)
      b(x + 1.6, 19.8, z, 0.96, 0.96, 0.21, gold, pi / 4)
    }
    const edge = Z - 7
    for (const s of sides) {
      const z = front ? edge : -edge
      curtain(s * (X / 2 + 2), z, X - 10, false)
      for (const x of [12, X / 2, X - 7]) tower(s * x, z)
      if (!front) {
        curtain(s * (X - 7), 0, 2 * edge, true)
        row(3, edge, (t) => tower(s * (X - 7), t))
      }
    }
    for (const s of sides) {
      const z = (front ? edge : -edge) + 6.13
      b(s * 12, 6.6, z, 5.2, 8.4, 0.22, wine)
      b(s * 12, 2.48, z, 5.3, 0.35, 0.31, gold)
      wings(s * 12, 7, z + 0.15, 0.72)
      b(s * 12, 5, z + 0.13, 1.32, 1.32, 0.2, gold, pi / 4)
    }
    arch(0, 6.8, front ? edge : -edge, 6.3, 6)
    b(0, 14.2, front ? edge : -edge, 14, 1.8, 7, stone)
    wings(0, 14.3, (front ? edge : -edge) + 3.53, 0.9)
    sanctuary(33, -76, -47, 11)
    if (front) return
    paving(0, 0, w - 12, d - 12, sand, -1)
    paving(0, 0, 13, d, trim)
    paving(0, 0, w - 18, 12, stone, 1)
    star(0, 0, 5.7, wine)
    for (const z of [-39, 12, 74]) star(0, z, 4, red)
    for (const s of sides) {
      for (const z of [-39, 12, 74]) standard(s * 9, z, red)
      idol(s * 16, -37, 7, bronze)
      block(s * 16, -37, 3.2, 3.2)
      // Paired barrack streets, open verandas and shield racks.
      for (const x of [s * 43, s * 72]) {
        for (const z of [-44, 44]) {
          b(x, 3.3, z, 16, 6.6, 62, stone)
          block(x, z, 16, 62)
          roof(x, 6.7, z, 22, 64, 3.3, Math.abs(x) > 50 ? brick : tile)
          b(x, 1.1, z, 16.3, 2.2, 62, wine)
          b(x, 6.47, z, 22, 0.5, 63, wood)
          row(8, 56, (t, i) => {
            const u = x - s * 8.2
            b(u, 2, z + t, 0.24, 4, 2.8, dark)
            b(u, 4.1, z + t, 0.5, 0.35, 3.5, ochre)
            b(x - s * 10, 3.2, z + t - 3, 0.5, 6.4, 0.5, wood)
            b(x + s * 8.1, 3.8, z + t, 0.22, 1.7, 2.2, ink)
            if (i % 2) {
              b(u - s * 0.4, 1.6, z + t - 2.8, 0.3, 2.5, 1.7, red)
              rock(u - s * 0.58, 1.6, z + t - 2.8, 0.33, 0.4, 0.4, gold)
              c(u - s * 0.3, 2, z + t - 3.8, 0.09, 4, wood)
              c(u - s * 0.3, 4.35, z + t - 3.8, 0.23, 0.75, bronze, 5, 0)
            }
          })
        }
      }
      // Mark out the practice lanes and stack spare pila at their heads.
      for (const u of [15, 27]) paving(s * u, 42, 0.27, 57, ivory)
      for (const z of [23, 36, 49, 62]) {
        paving(s * 21, z + 7, 12, 0.24, ivory)
        b(s * 29, 0.54, z, 1.6, 1.08, 5, dark)
        b(s * 29, 2.08, z, 0.45, 0.31, 5, wood)
        row(5, 4, (t) => {
          c(s * 29, 2.12, z + t, 0.1, 4.24, wood)
          c(s * 29, 4.65, z + t, 0.24, 0.83, bronze, 5, 0)
        })
        block(s * 29, z, 1.6, 5)
        const x = s * 21
        c(x, 1.9, z, 0.35, 3.8, dark)
        for (let i = 0; i < 3; i++)
          c(x, 2.85, z + i * 0.21, 1.62 - i * 0.51, 0.3, [wine, stone, red][i], 12, 1, 0, 0, pi / 2)
        block(x, z, 3, 1.2)
      }
      for (const z of [-25, -12]) {
        b(s * 19, 1.18, z, 8, 0.4, 3, wood)
        for (const t of sides) {
          b(s * 19 + t * 3, 0.55, z, 0.5, 1.1, 2.6, dark)
          b(s * 19, 0.52, z + t * 2.4, 8, 0.98, 0.85, wood)
          c(s * 19 + t * 2, 1.65, z, 0.43, 0.56, gold, 8, 0.7)
        }
        b(s * 19, 1.41, z, 2.7, 0.06, 2, ivory)
        block(s * 19, z, 8, 5.7)
      }
    }
    return
  }

  if (kind === 'warehouses') {
    function crate(x, y, z) {
      b(x, y + 1, z, 2, 2, 2, 0xb96d37)
      for (const t of sides) {
        b(x + t * 0.72, y + 1, z, 0.18, 2.07, 2.08, dark)
        b(x, y + 1, z + t * 0.72, 2.06, 2.1, 0.16, wood)
      }
      b(x, y + 1, z + 1, 2.52, 0.21, 0.14, ochre, pi / 4)
    }
    function jar(x, z, paint) {
      c(x, 0.49, z, 0.27, 0.87, brick, 8, 2.55)
      c(x, 1.21, z, 0.69, 0.58, clay, 8, 0.56)
      c(x, 1.63, z, 0.28, 0.42, paint)
      c(x, 1.87, z, 0.38, 0.16, ochre)
      for (const t of sides) rock(x + t * 0.46, 1.46, z, 0.17, 0.36, 0.13, paint, t * 0.47)
    }
    // Numbered by bands of pigment, each store opens on the common haulway.
    for (const s of sides) {
      const x = s * (X - 6.5)
      if (front) {
        b(x, 4, Z - 1, 12.8, 8, 1, brick)
        b(x, 4.5, Z - 0.45, 7, 4.2, 0.2, teal)
        wings(x, 4.5, Z - 0.45, 0.88)
        roof(x, 8, 0, 12.8, d - 0.5, 2.8, s > 0 ? tile : brick)
        row(21, d - 2, (z) => {
          for (const t of sides) b(x + t * 3.2, 9.5, z, 7, 0.28, 0.3, clay, -t * 0.412)
        })
        continue
      }
      b(s * (X - 0.63), 4, 0, 1, 8, d, stone)
      b(x, 4, -Z + 0.6, 12, 8, 1, brick)
      b(s * 5.6, 7.62, 0, 0.86, 0.78, d, wood)
      row(11, d - 2, (z) => {
        b(x, 4, z, 11, 8, 0.68, trim)
        b(s * 5.6, 4, z, 1, 8, 1, brick)
        b(s * 5.6, 1, z, 1.3, 2, 1.3, shadow)
        if (z < Z - 3 && z > -Z + 3) block(x, z, 12, 1)
      })
      row(10, (d - 2) * 0.9, (z, i) => {
        const paint = [wine, teal, ochre, blue][i % 4]
        b(s * (X - 1.2), 2, z, 0.25, 4, 19, paint)
        b(s * (X - 1.2), 6, z, 0.28, 1.7, 9, dark)
        row(5, 8, (t) => b(s * (X - 1.39), 6, z + t, 0.26, 2, 0.26, wood))
        b(s * 5.58, 6.4, z, 0.28, 1.7, 17, paint)
        row(6, 15, (t) => b(s * 5.58, 6.42, z + t, 0.33, 0.86, 0.86, gold, 0, 0, pi / 4))
        block(x, z - 3, 8, 9)
        for (let j = 0; j < 3; j++) {
          for (let l = 0; l < 3; l++) {
            const u = x + s * (j - 1) * 2.4,
              v = z - 5.6 + l * 2.5
            if (i % 3 === 0) {
              crate(u, 0, v)
              if (j > l) crate(u, 2.1, v)
            } else if (i % 3 === 1) jar(u, v, paint)
            else {
              rock(u, 0.81, v, 1.26, 0.94, 1.17, sand)
              rock(u, 1.7, v, 0.34, 0.36, 0.34, trim)
              if (j === 1) rock(u, 2.35, v, 1.2, 0.84, 1.12, stone)
            }
          }
        }
        // Hoist, drum, suspended rope and receiving pallet.
        const v = z + 5
        b(x, 2.9, v, 0.66, 5.8, 0.66, wood)
        b(x - s * 2.5, 5.6, v, 6, 0.5, 0.53, dark)
        b(x - s * 1.42, 4.23, v, 3.93, 0.3, 0.35, wood, (-s * pi) / 4)
        c(x, 2, v, 0.68, 1.7, bronze, 10, 1, 0, 0, pi / 2)
        c(x - s * 4.7, 3.94, v, 0.08, 3.4, ochre)
        rock(x - s * 4.7, 2.25, v, 0.24, 0.34, 0.24, bronze)
        row(4, 2.7, (t) => b(x - s * 3.5, 0.2, v + t, 3.6, 0.34, 0.72, wood))
      })
    }
    if (front) {
      arch(0, 4, Z - 1, 4.9, 1.6)
      b(0, 9.63, Z - 1, 15, 0.8, 1.8, stone)
    } else {
      paving(0, 0, w, d, sand)
      for (const s of sides) paving(2.8 * s, 0, 0.29, d, shadow, 1)
    }
    return
  }

  if (kind !== 'circus') return

  const bend = X - Z,
    start = -X + 11,
    opening = 5
  const factions = [red, teal, blue, ivory]
  // A bay's positive local z points towards the street. Taper the seating
  // around the eastern turn to keep the inner edge off the racecourse.
  function bay(x, z, angle, span, index, curved = false) {
    const sin = Math.sin(angle),
      cos = Math.cos(angle)
    const paint = factions[Math.floor(index / 3) % 4]
    function part(t, y, r, width, height, depth, color, pitch = 0) {
      b(x + t * cos + r * sin, y, z - t * sin + r * cos, width, height, depth, color, 0, angle, pitch)
    }
    function breadth(r) {
      return curved ? 2 * (r + 0.8) * Math.tan(span / 2) : span
    }
    // Radial edges keep adjacent curved treads and sails from overlapping.
    function panel(from, to, y, rise, height, color, left = -0.5, right = 0.5) {
      const corner = (r, edge) => {
        const t = 2 * r * Math.tan(span / 2) * edge
        return [x + t * cos + r * sin, z - t * sin + r * cos]
      }
      k.wedge(
        [corner(from, left), corner(from, right), corner(to, right), corner(to, left)],
        [y, y, y + rise, y + rise], height, color,
      )
    }
    const outer = Z - 0.8,
      width = breadth(outer)
    part(0, 4.9, outer - 0.6, width, 9.8, 1.2, brick)
    part(0, 0.62, outer, width, 1.24, 0.56, shadow)
    part(0, 6.65, outer, width, 0.52, 0.66, stone)
    part(0, 9.78, outer, width, 0.66, 0.72, ivory)
    for (const s of sides) {
      part(s * width * 0.24, 2.92, outer, width * 0.34, 4, 0.24, ink)
      part(s * width * 0.24, 4.98, outer, width * 0.25, 1, 0.26, ink)
      part(s * width * 0.24, 5.77, outer, 0.77, 0.81, 0.46, gold)
      part(s * width * 0.24, 8.15, outer, width * 0.26, 1.85, 0.24, wine)
      part(s * width * 0.24, 8.15, outer, 1, 1, 0.36, paint)
    }
    part(0, 3.4, outer, 0.8, 6, 0.84, trim)
    part(0, 1.1, 15.7, breadth(15.7), 2.2, 1.1, stone)
    part(0, 1.94, 15.25, breadth(15.25), 0.48, 0.5, paint)
    for (let j = 0; j < 8; j++) {
      const r = 16.66 + j * 1.36
      const height = 2.48 + j * 0.88
      const color = j === 3 ? ochre : j % 2 ? stone : trim
      if (curved) panel(r - 0.68, r + 0.68, 0, 0, height, color)
      else part(0, height / 2, r, span, height, 1.36, color)
    }
    // Follow the tread centres from the first row to the last.
    part(0, 5.56, 21.42, 1.15, 0.32, 12.6, ivory, -Math.atan2(0.88, 1.36))
    // Reefed sections between groups of coloured sails.
    if (index % 3 !== 2 && (front || Math.abs(x) > 16)) {
      for (const s of sides) {
        part(s * breadth(26) * 0.4, 11.9, 26.85, 0.24, 4.8, 0.24, dark)
        const color = s === 1 ? paint : sand
        if (curved) panel(20.1, 26.8, 11.24, 2.38, 0.22, color, Math.min(0, s / 2), Math.max(0, s / 2))
        else part(s * span / 4, 12.54, 23.45, span / 2, 0.21, 7.12, color, -0.34)
        const hem = curved ? 20.1 * Math.tan(span / 2) : span / 2
        part(s * hem / 2, 10.96, 20.11, hem, 0.9, 0.2, color)
      }
    }
  }
  const facing = front ? 0 : pi
  const clearance = front ? opening : 10.5 // north stands abut the imperial box
  for (const end of [start, bend]) {
    const count = 10,
      length = Math.abs(end) - clearance
    for (let i = 0; i < count; i++) {
      const x = Math.sign(end) * (clearance + ((i + 0.5) * length) / count)
      bay(x, 0, facing, length / count, i)
    }
  }
  for (let i = 0; i < 6; i++) {
    const a = ((i + 0.5) * pi) / 12
    bay(bend, 0, front ? a : pi - a, pi / 12, i, true)
  }
  if (front) {
    arch(0, 5.2, Z - 2, 5.33, 3.5)
    b(0, 11.47, Z - 2, 16, 1.8, 4, wine)
    wings(0, 11.49, Z - 0.35, 1.13)
    for (const s of sides) statue(s * 6, 12.37, Z - 2, 4.6, gold)
    return
  }

  paving(0, 0, w - 2 * Z, d, sand)
  paving((start - bend) / 2, 0, -bend - start, d, sand)
  // End the sand at the straightaway seam instead of overlaying a full disc.
  const rim = (j) => [bend + Z * Math.cos(j * pi / 24), Z * Math.sin(j * pi / 24)]
  for (let j = -12; j < 12; j += 2)
    k.wedge([[bend, 0], rim(j), rim(j + 1), rim(j + 2)], 0.046, 0.012, sand)
  for (const s of sides) {
    for (const r of [6, 13]) paving(0, s * r, 205, 0.16, ivory, 1)
    if (s < 0) block((start + bend) / 2, -21.8, bend - start, 13.5)
    else
      for (const end of [start, bend])
        block((end + Math.sign(end) * opening) / 2, 21.8, Math.abs(end) - opening, 13.5)
  }
  for (let i = -5; i <= 5; i++) {
    const a = (i * pi) / 11
    block(bend + 21 * Math.cos(a), 21 * Math.sin(a), 10, 9)
  }
  // Carceres, with a shallow stagger and bronze grille doors.
  row(10, 46, (z, i) => {
    const x = start - 4 - 0.004 * z * z
    b(x, 4.5, z, 7, 9, 5.15, brick)
    b(x + 3.5, 3.6, z, 0.3, 6.8, 4.5, dark)
    row(5, 3.8, (t) => b(x + 3.74, 3.5, z + t, 0.22, 6.9, 0.16, bronze))
    for (const y of [1.8, 5.4]) b(x + 3.87, y, z, 0.22, 0.29, 4.6, ochre)
    b(x + 3.65, 8, z, 0.4, 1.68, 4.7, factions[i % 4])
    b(x + 3.89, 8, z, 0.18, 0.87, 0.87, gold, 0, 0, pi / 4)
    b(x, 9.33, z, 8.1, 0.7, 5.18, stone)
    if (i % 2) statue(x, 9.68, z, 4.7, bronze)
  })
  block(-X + 5.5, 0, 11, 52)
  // Imperial box and couches above the north bank.
  b(0, 4.8, -21.8, 21, 9.6, 13, red)
  b(0, 9.8, -21.8, 22, 0.56, 13.3, ivory)
  b(0, 6.38, -15.22, 18, 4.6, 0.3, wine)
  wings(0, 6.2, -14.97, 2.24)
  for (const s of sides) {
    for (const z of [-26, -16]) column(s * 9, 10, z, 7, 0.67, ivory)
    b(s * 4, 10.65, -21, 6, 1.23, 3.6, gold)
    b(s * 4, 11.42, -21, 6, 0.52, 3.6, wine)
    b(s * 4, 12.15, -22.7, 6, 2, 0.62, wine)
    statue(s * 7, 10.08, -16.4, 4.6, gold)
  }
  b(0, 17.37, -21, 22, 0.8, 13, gold)
  roof(0, 17.83, -21, 23, 14.5, 3, wine)
  // Two separate euripi. Leave the central crossing open all the way through.
  const tip = bend - 12
  for (const s of sides) {
    const x = (s * (tip + opening)) / 2
    b(x, 0.61, 0, tip - opening, 1.22, 5.6, trim)
    b(x, 1.26, 0, tip - opening, 0.15, 5.5, 0x39aca9)
    block(x, 0, tip - opening, 6)
    for (const t of sides) {
      b(x, 1.38, t * 2.72, tip - opening, 0.48, 0.48, ivory)
      b(x, 0.85, t * 2.81, tip - opening, 0.33, 0.12, wine)
    }
    for (const t of [-1, 0, 1]) {
      const u = s * (tip - 1.6 - Math.abs(t) * 2.4),
        v = t * 1.59
      c(u, 1.88, v, 1.14, 1.12, bronze)
      c(u, 5.62, v, 1.09, 6.4, gold, 10, 0.1)
      rock(u, 8.92, v, 0.28, 0.28, 0.28, gold)
    }
    const ob = s * 31,
      h = s === 1 ? 24 : 18
    b(ob, 2.84, 0, 5, 3, 5, bronze)
    b(ob, 4.64, 0, 5.5, 0.6, 5.5, gold)
    obelisk(c, ob, 4.94, 0, h, 0xb44d38, gold, b, ochre)
    for (const u of [8, 19, 44, 82, 91]) idol(s * u, 0, 4.8, u % 2 ? ivory : bronze, 1.34)
    // Seven lap counters, eggs at one end and diving dolphins at the other.
    for (const u of [53, 73]) column(s * u, 1.34, 0, 5, 0.63, stone)
    b(s * 63, 6.74, 0, 23, 0.82, 2.5, blue)
    row(7, 19, (t) => {
      const u = s * 63 + t
      c(u, 7.39, 0, 0.58, 0.5, gold)
      if (s < 0) rock(u, 8.53, 0, 0.81, 1.17, 0.81, ivory)
      else {
        rock(u, 8.35, 0, 1.31, 0.64, 0.6, bronze, -0.38)
        rock(u + 1, 7.89, 0, 0.56, 0.21, 0.29, gold, -0.3)
        rock(u - 1.14, 8.85, 0, 0.32, 0.24, 0.92, bronze)
        rock(u - 0.26, 8.91, 0, 0.24, 0.54, 0.15, bronze, 0.48)
      }
    })
  }
}
