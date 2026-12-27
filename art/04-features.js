function feature(g, o) {
  const { kind: k, w, d, variant: v } = o
  switch (k) {
    case 'juturna':
      fountain()
      break
    case 'mundus':
    case 'maxima':
      for (let i = 0; i < 4; i++)
        cyl(0, 0.24 + i * 0.35, 0, w * (0.48 - i * 0.06), 0.45, i % 2 ? trim : stone, 8)
      if (k === 'maxima') for (let i = -1; i <= 1; i++) rock(i, 1.7, 0, 0.52, 0.72, 0.38, i ? red : gold)
      break
    case 'castor':
    case 'moneta':
    case 'records':
    case 'consentes':
    case 'concord':
    case 'atrium':
    case 'publica': {
      const h = k === 'records' ? 14 : k === 'castor' ? 10 : k === 'atrium' ? 6 : 8
      for (let i = 0; i < 5; i++) box(0, i * 0.21 + 0.11, 0, w - i * 0.31, 0.22, d - i * 0.28, stone)
      box(0, h / 2 + 1, -1.7, w - 2, h, d - 5, k === 'atrium' ? wine : stone)
      const n = Math.floor(w / 3)
      for (let i = 0; i <= n; i++) {
        const x = (w - 2.3) * (i / n - 0.5)
        column(x, d / 2 - 1, 1, h, 0.44)
        box(x, h * 0.49 + 1, d / 2 - 4.13, 1.7, h * 0.64, 0.33, wood)
        if (k === 'records') box(x, h * 0.91 + 1, d / 2 - 4.12, 1.32, 1.7, 0.35, dark)
      }
      box(0, h + 1.02, 0, w, 0.72, d, trim)
      box(0, h + 1.5, 0, w, 0.28, d, wine)
      roof(w, d, h + 1.66)
      break
    }
    case 'vesta':
      cyl(0, 0.55, 0, 5.9, 1.1, stone, 24)
      cyl(0, 4.2, 0, 3.24, 6.5, ivory, 24)
      box(0, 2.99, 3.24, 2.1, 4, 0.14, wood)
      for (let j = 0; j < 16; j++) {
        let a = (j * pi) / 8 + 0.19
        column(4.78 * Math.sin(a), 4.78 * Math.cos(a), 1, 6.3, 0.34)
      }
      cyl(0, 7.5, 0, 5.5, 0.71, trim, 24)
      cyl(0, 9, 0, 5.94, 2.6, brick, 24, 0.16)
      cyl(0, 10.45, 0, 1, 0.42, gold)
      break
    case 'regia':
      box(0, 3, -1, 15, 6, 9, ivory)
      for (let i = -3; i <= 3; i++) column(i * 2.29, 4.6, 0, 6, 0.42)
      for (let i of [-5, 0, 5]) box(i, 2, 3.55, 2.44, 4, 0.3, wood)
      box(0, 6, 0, 16, 0.65, 11, wine)
      roof(16, 12, 6.4)
      break
    case 'argent':
      stall(1)
      box(0, 1, 2.2, 7, 2, 1.32, wood)
      for (let i = -4; i <= 4; i++) cyl(i * 0.66, 2.14, 2.15, 0.25, 0.26, gold)
      sign(g, 'ARGENTVM', 0, 4.3, 1.9, 6, 1.15)
      break
    case 'porticus':
      for (const side of [-1, 1]) {
        for (let i = -9; i <= 9; i++) column(i * 3.14, side * 23, 0, 8, 0.52)
        for (let i = -6; i <= 6; i++) column(side * 28, i * 3.22, 0, 8, 0.52)
        box(0, 8.2, side * 23, 60, 0.7, 6, brick)
        box(side * 28, 8.2, 0, 5, 0.7, 46, brick)
        for (let i = -2; i <= 2; i++) {
          if (grow) { grow('plane', i * 9, 0, side * 14, { s: 0.85, yaw: i + side }); continue }
          cyl(i * 9, 3, side * 14, 0.31, 6, wood)
          rock(i * 9, 6, side * 14, 3, 3.45, 3, leaf[1])
        }
      }
      box(0, 0.22, 0, 33, 0.45, 9, stone)
      box(0, 0.46, 0, 32, 0.08, 8, 0x3a9b98)
      break
    case 'saturn':
      temple(g)
      break
    case 'curia':
      house(5.5, 5, 0)
      for (let i = -2; i <= 2; i++) box(0, 0.15 * (3 - i), 2.6 - 0.15 * i, 5.7, 0.26, 1.1, stone)
      for (let x of [-2, 2]) flag(g, x, 5, 2.63, 1, 2.6)
      break
    case 'rostra':
      // B20: the speakers' platform. A curved front of tufa hung with six bronze ship's rams, a rail and steps behind.
      for (let i = -4; i <= 4; i++) {
        const a = i * 0.2,
          x = Math.sin(a) * 2.35,
          z = Math.cos(a) * 2.35 - 1.5
        box(x, 0.62, z - 0.5, 0.5, 1.24, 1, i % 2 ? 0xcfc3a4 : 0xc3b692, 0, a)
        box(x, 0.1, z - 0.46, 0.52, 0.2, 1.06, trim, 0, a)
        box(x, 1.2, z - 0.46, 0.52, 0.1, 1.08, ivory, 0, a)
        if (i < 4) {
          const m = a + 0.1,
            u = Math.sin(m) * 2.3,
            v = Math.cos(m) * 2.3 - 1.5
          box(u, 1.66, v, 0.5, 0.045, 0.045, gold, 0, m) // the rail
          cyl(u, 1.44, v, 0.028, 0.46, gold, 6)
        }
      }
      box(0, 0.6, -0.35, 3.2, 1.2, 1.3, 0xc3b692)
      box(0, 1.2, -0.35, 3.3, 0.1, 1.4, ivory)
      for (let i = 0; i < 5; i++) box(0, 0.12 + i * 0.24, -1.6 + i * 0.13, 1.5, 0.24, 0.3, i % 2 ? trim : stone)
      for (const i of [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5]) {
        const a = i * 0.27,
          x = Math.sin(a) * 2.45,
          z = Math.cos(a) * 2.45 - 1.5
        box(x, 0.72, z, 0.2, 0.26, 0.5, 0x8d6a35, 0, a) // the ram's stock...
        for (const y of [-0.1, 0, 0.1]) box(x + Math.sin(a) * 0.32, 0.72 + y, z + Math.cos(a) * 0.32, 0.26 - Math.abs(y), 0.05, 0.34, 0xb98a3f, 0, a) // ...and its three bronze blades
      }
      break
    case 'aemilia':
    case 'works':
      box(0, 0.22, 0, w, 0.45, d, stone)
      for (let x = -3; x <= 3; x += 1.5) {
        if (k === 'aemilia') column(x, 1.4, 0.45, 4, 0.27)
        else {
          box(x, 1.6, 0, 0.14, 3.2, 0.14, wood)
          cyl(x, 0.87, 1, 0.33, 0.86, ivory)
        }
      }
      if (k === 'aemilia') {
        box(0, 2.54, -0.87, w, 4.21, 2.18, stone)
        box(0, 4.65, 0, w + 0.5, 0.52, 4.36, ivory)
        roof(8.44, 4.5, 4.9)
      } else for (let y of [1, 2, 3]) box(0, y, 0, w, 0.12, 0.23, wood)
      break
    case 'sacra':
      cyl(0, 1, 0, 0.44, 2, ivory)
      rock(0, 2.19, 0, 0.46, 0.39, 0.46, gold)
      break
    case 'capitol':
    case 'palatine':
    case 'aventine': {
      const h = k === 'capitol' ? 4.7 : 3.4
      for (let i = 0; i < 6; i++)
        box(
          0,
          (h * (i + 0.5)) / 6,
          0,
          w + 0.5 - i * 0.38,
          h / 6,
          d + 0.18 - i * 0.38,
          i === 5 ? 0x849747 : i % 2 ? trim : 0xb88658,
        )
      for (let i = 0; i < 32; i++)
        box(0, (h * (i + 0.5)) / 32, d / 2 + 0.325 - i * 0.026, 2, h / 32, 0.138, i % 2 ? ivory : stone)
      const width = Math.min(w - 1, 6)
      box(0, h + 1.86, -0.9, width, 3.72, 2, stone)
      for (let x of [-0.44, -0.15, 0.15, 0.44]) column(x * width, 1, h, 3.7, 0.23)
      roof(width + 0.5, 4.7, h + 3.79)
      box(0, h + 1.47, 0.14, 1.63, 2.95, 0.19, wood)
      for (let side of [-1, 1]) {
        if (k === 'capitol') flag(g, side * 1.48, h + 3.67, 1.4, 0.87, 2.21)
        else {
          box(side * 2.1, h + 1.85, 0.14, 0.84, 1.39, 0.19, dark)
          box(side * 2.1, h + 1.13, 0.24, 1, 0.21, 0.41, brick)
          if (k === 'palatine') box(side * 3.52, h + 1, -0.2, 1.11, 2, 2.1, 0xd37148)
        }
      }
      for (let x of [-1, 1]) rock(x * (w / 2 - 0.8), h + 1.22, 1, 0.68, 2, 0.73, 0x3d6839)
      break
    }
    case 'circus':
      box(0, 0.07, 0, 29, 0.12, 8, 0xedbc70)
      box(0, 0.3, 0, 20, 0.44, 0.76, trim)
      for (let team of [-1, 1]) {
        const start = placed()
        const x = team * 4,
          z = team * 1.81
        for (let lane of [-0.38, 0.38]) {
          yardHorse(x, 0, z + lane, lane < 0 ? 'bay' : 'chestnut', team)
        }
        const bx = x - 1.68 * team
        box(bx, 0.68, z, 1, 0.65, 1.25, team === 1 ? red : 0x296c89)
        for (let j of [-1, 1]) cyl(bx, 0.58, z + j * 0.67, 0.44, 0.12, wood, 12, 1, 0, 0, pi / 2)
        rock(bx, 1.27, z, 0.28, 0.57, 0.29, ivory)
        rock(bx, 1.87, z, 0.24, 0.24, 0.24, wood)
        // Preserve the size of people and teams on a much longer track.
        const p = floats()
        for (let i = start; i < placed(); i += 3) {
          p[i] = team * 1.5 + (p[i] - x) * 0.29
          p[i + 1] = 0.13 + p[i + 1] * 0.29
          p[i + 2] = z + (p[i + 2] - z) * 0.29
        }
      }
      for (let side of [-1, 1]) {
        for (let j = 0; j < 5; j++)
          box(0, 0.34 + j * 0.43, side * (3.1 + j * 0.35), 24, 0.36, 0.49, j % 2 ? wood : 0xb37446)
        for (let i = -11; i < 12; i += 2) {
          box(i, 1, 4.47 * side, 0.16, 2, 0.19, wood)
          for (let j = 0; j < 8; j++) {
            const x = i + j * 0.244
            rock(x, 2.33, side * 4.37, 0.097, 0.168, 0.096, [red, stone, 0x257873, gold][(i * j + 67) % 4])
            rock(x, 2.55, side * 4.37, 0.077, 0.085, 0.075, [wood, trim, shadow][(i + j + 45) % 3])
          }
        }
        for (let j = -1; j <= 1; j++)
          cyl(side * (9.4 + j * 0.53), 1.29, 0, 0.31, 1.6, j ? brick : ivory, 10, 0.18)
        for (let j = 0; j < 13; j++) {
          const a = (pi * j) / 12
          box(
            side * (12 + 2.9 * Math.sin(a)),
            0.61,
            3.3 * Math.cos(a),
            0.4,
            1.2,
            0.89,
            wood,
            0,
            side * (a - pi / 2),
          )
        }
      }
      for (let i = -3; i <= 3; i++) rock(i * 0.7, 1, 0, 0.26, 0.4, 0.26, gold)
      break
