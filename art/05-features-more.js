    case 'island':
      cyl(0, 0.26, 0, 1.8, 0.46, stone)
      for (let j = 0; j < 8; j++)
        column(1.25 * Math.cos((j * pi) / 4), 1.25 * Math.sin((j * pi) / 4), 0.5, 2.64, 0.135)
      cyl(0, 3.43, 0, 1.8, 0.7, brick, 16, 0.1)
      break
    case 'herbs':
    case 'flax':
      box(0, 0.09, 0, 3, 0.12, 2, 0x665336)
      for (let i = 0; i < 93; i++) {
        const x = rand() * 2.8 - 1.4,
          z = rand() * 1.9 - 0.95,
          h = 0.4 + rand() * 0.52
        rock(x, h * 0.5, z, 0.143, h * 0.55, 0.14, pick(leaf))
        rock(x, h, z, 0.115, 0.12, 0.11, k === 'herbs' ? 0xd05a97 : 0x779bee)
      }
      break
    case 'still':
      flowers()
      vase(0.72, 0, 0, 0.45)
      vase(-0.71, 0, 0.2, 0.52)
      break
    case 'loom':
      for (const x of [-1, 1]) box(x, 1.5, 0, 0.13, 3, 0.16, wood)
      for (const y of [0.55, 2.84]) box(0, y, 0, 2.36, 0.18, 0.16, wood)
      for (let i = -6; i <= 6; i++) box(i * 0.14, 1.7, 0, 0.128, 2, 0.075, i % 3 ? ivory : 0x227679)
      break
    case 'arch':
      arch(g)
      break
    case 'temple':
      temple(g)
      break
    case 'house':
      house(w, d, v)
      const j = Math.abs(o.x + o.z)
      sign(g, ['VINVM', 'PANIS', 'OLEVM', 'TABERNA', 'FVLLO'][j % 5], 0, 3.84, d / 2 + 0.18, 3.6, 0.74)
      if (w >= 9)
        sign(g, ['MILO', 'CLODI', 'AVE', 'FELIX'][j % 4], -w * 0.28, 2.1, d / 2 + 0.06, 2.45, 0.63, true)
      break
    case 'basilica':
      house(w, d, 1)
      for (let z = -5; z <= 5; z += 2) column(2.56, z, 0, 4, 0.3)
      box(2.68, 4, 0, 1, 0.36, 12, stone)
      break
    case 'pine':
    case 'cypress':
    case 'olives':
      tree(k)
      break
    case 'standard':
      cyl(0, 2.36, 0, 0.067, 4.72, wood)
      cyl(0, 0.25, 0, 0.32, 0.5, trim)
      rock(0, 4.88, 0, 0.16, 0.29, 0.16, gold)
      flag(g, 0, 4.52, 0.1)
      break
    case 'statue':
      box(0, 0.89, 0, 1.45, 1.76, 1.45, stone)
      for (let y of [0.16, 1.77]) box(0, y, 0, 1.78, 0.32, 1.78, ivory)
      cyl(0, 2.96, 0, 0.6, 2.09, stone, 8, 0.63)
      rock(0, 4.36, 0, 0.35, 0.46, 0.37, ivory)
      rock(0.52, 3.83, 0, 0.63, 0.21, 0.2, stone, 0.51)
      rock(-0.42, 3.37, 0, 0.28, 0.78, 0.36, ivory, 0.12)
      break
    case 'pot':
      flowers()
      break
    case 'stall':
      stall(v)
      break
    case 'water':
      fountain()
      break
    case 'grain':
      box(0, 0.06, 0, 4, 0.1, 2.5, 0x896233)
      for (let i = 0; i < 180; i++) {
        let x = rand() * 4 - 2,
          z = rand() * 2.5 - 1.25,
          h = 0.69 + rand() * 0.55
        box(x, h / 2, z, 0.048, h, 0.045, 0xcba042)
        rock(x, h, z, 0.085, 0.29, 0.085, pick([0xe6a832, 0xffd450, 0xffe781]), rand() - 0.5)
      }
      break
    case 'fish':
      // A6: a jetty out over the river, on posts (-x is the water).
      for (let i = 0; i < 16; i++) box(1 - i * 0.62, 0.3, 0, 0.56, 0.12, 2.4, i % 3 ? 0x8a6040 : 0x7d5638)
      for (const z of [-1.05, 1.05]) {
        box(-3.6, 0.2, z, 9.8, 0.14, 0.16, 0x5c3d29)
        for (const x of [0.8, -2.3, -5.3, -8.2]) {
          cyl(x, 0.45, z, 0.13, 1.7, 0x5c3d29, 7)
          cyl(x, 1.32, z, 0.17, 0.1, 0xb48c5e, 7)
        }
      }
      box(-3.7, 1.05, -1.05, 9, 0.05, 0.05, 0xd0b48a) // a rope along one side
      vase(-1, 0.36, 0.62, 0.3)
      cyl(-3, 0.52, 0.6, 0.34, 0.32, 0xb98d52, 9, 1.15) // the day's catch in a basket
      for (let i = 0; i < 5; i++) rock(-3 + (i - 2) * 0.1, 0.72, 0.6 + ((i * 7) % 3 - 1) * 0.1, 0.09, 0.05, 0.2, 0x9fb7c2, 0, i)
      for (let i = 0; i < 6; i++) box(-6 + i * 0.4, 0.95, -0.95, 0.03, 0.75, 0.03, 0xc7b08a, 0.3 * ((i % 2) - 0.5)) // nets drying
      box(-5, 1.0, -0.98, 2.4, 0.6, 0.02, 0xa8926d)
      break
    case 'clay':
      for (let i = 0; i < 34; i++)
        rock(
          rand() * 2.7 - 1.35,
          0.18,
          rand() * 1.74 - 0.87,
          0.44,
          rand() * 0.62,
          0.42,
          pick([shadow, brick, 0xb34c2a]),
        )
      break
    case 'crates':
      for (let i = 0; i < 3; i++) {
        const x = i === 0 ? -0.5 : 0.5,
          y = i > 1 ? 1.57 : 0.53
        box(x, y, 0, 0.99, 1, 1, 0xad6837)
        for (let j of [-0.4, 0.4]) box(x, y + j, 0, 1.07, 0.15, 1.08, wood)
        box(x, y, 0.51, 0.1, 1.28, 0.05, trim, 0.73)
      }
      break
    case 'kiln':
    case 'oven': {
      const kiln = k === 'kiln'
      cyl(0, 0.58, 0, 1.36, 1.15, trim)
      rock(0, 1.18, 0, 1.42, 1.28, 1.42, kiln ? brick : stone)
      cyl(0, 2.33, 0, 0.46, 1.13, shadow, 8, 0.82)
      cyl(0, 2.93, 0, 0.5, 0.21, brick)
      box(0, 1.15, 1.33, 1.37, 0.85, 0.16, dark)
      for (let i = 0; i < 13; i++)
        rock(rand() - 0.5, 0.97, 1.46, 0.14, rand() * 0.54, 0.14, pick([0xff5a1a, 0xffd451]))
      for (let i = 0; i < 3; i++) vase(-1.29, 0, i * 0.57, 0.33)
      break
    }
    case 'madder':
      // M2: dye beds, low leafy rows with the red roots dug out and drying.
      box(0, 0.09, 0, 3, 0.12, 2, 0x665336)
      for (let i = -3; i <= 3; i++)
        for (const z of [-0.55, 0, 0.55]) rock(i * 0.4, 0.3, z, 0.17, 0.26, 0.16, leaf[(i + 3) % 4])
      for (let i = -2; i <= 2; i++) box(i * 0.5, 0.2, 0.95, 0.4, 0.05, 0.08, 0xa2392a, 0, 0.3 * i)
      break
    case 'myrtle':
      // M2: a clump of dark myrtle bushes with white flowers.
      for (const [x, z, r] of [[-0.6, 0, 0.7], [0.5, -0.3, 0.8], [0.2, 0.6, 0.6]]) {
        cyl(x, 0.3, z, 0.08, 0.6, wood, 6)
        rock(x, 0.6 + r * 0.6, z, r, r * 0.9, r, 0x3f5a32)
        rock(x + 0.2, 0.7 + r, z + 0.2, 0.1, 0.1, 0.1, ivory)
      }
      break
    case 'ash':
      // M2: split ash logs stacked between two stakes.
      for (const x of [-1.4, 1.4]) box(x, 0.6, 0, 0.12, 1.2, 0.12, wood)
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 4 - j; i++) cyl(-0.75 + i * 0.5 + j * 0.25, 0.22 + j * 0.4, 0, 0.2, 2.4, i % 2 ? 0xc9a77a : 0xb08a5e, 7, 1, 0, 0, pi / 2)
      break
    case 'forge': {
      // M2-W4: the Velabrum forge. A brick hearth under a hood with glowing coals, a pair
      // of leather bellows feeding it, an iron anvil on an oak stump with hammer and tongs,
      // a quench trough and a few bars waiting. No random draws (the city's sequence).
      const iron = 0x4a4f58
      box(-0.85, 0.45, -0.25, 1.45, 0.9, 1.35, brick)
      box(-0.85, 0.92, -0.25, 1.5, 0.06, 1.4, trim)
      box(-0.85, 0.97, -0.25, 1.1, 0.06, 1.0, 0x3a2a2a)
      for (const [x, z, c] of [[-1.1, -0.4, 0xff5a1a], [-0.8, -0.1, 0xffd451], [-0.6, -0.45, 0xff7a1a], [-1.0, 0.05, 0xff9a2e], [-0.7, 0.1, 0xff5a1a]])
        rock(x, 1.02, z, 0.13, 0.07, 0.13, c)
      // Four piers meet the corners of the square hood.
      cyl(-0.85, 1.95, -0.35, 0.87, 0.95, brick, 4, 0.36, 0, pi / 4)
      cyl(-0.85, 2.75, -0.35, 0.2, 0.75, shadow, 6)
      for (const x of [-1.43, -0.27]) for (const z of [-0.86, 0.2])
        box(x, 1.22, z, 0.12, 0.54, 0.12, trim)
      // Rest the bellows on a trestle and run the tuyere into the coal bed.
      for (const z of [-0.58, 0.08]) box(-1.95, 0.345, z, 0.44, 0.69, 0.09, wood)
      box(-1.95, 0.715, -0.25, 0.5, 0.05, 0.85, wood)
      box(-1.95, 1, -0.25, 0.5, 0.05, 0.85, wood)
      box(-1.95, 0.86, -0.25, 0.46, 0.25, 0.72, 0x613222)
      cyl(-1.53, 0.946, -0.25, 0.065, 0.56, iron, 6, 0.6, -1.19)
      box(-1.95, 1.065, 0.29, 0.07, 0.07, 0.5, wood, 0, 0, -0.34)
      // A broad face over a narrow waist. The horn tapers away from the stump.
      cyl(0.75, 0.32, 0.2, 0.34, 0.64, wood, 8)
      box(0.75, 0.68, 0.2, 0.48, 0.08, 0.36, iron)
      box(0.75, 0.8, 0.2, 0.34, 0.16, 0.22, iron)
      box(0.75, 0.95, 0.2, 0.62, 0.14, 0.32, iron)
      cyl(1.2, 0.95, 0.2, 0.08, 0.3, iron, 6, 0.1, -pi / 2)
      box(0.59, 1.05, 0.2, 0.07, 0.06, 0.46, wood, 0, 0.5)
      box(0.65, 1.07, 0.31, 0.16, 0.1, 0.1, iron, 0, 0.5)
      for (const s of [-1, 1]) box(0.9, 1.039 + s * 0.004, 0.15, 0.035, 0.03, 0.5, 0x252532, 0, s * 0.25)
      // The bars lean into the lip, clear of the water.
      box(1.45, 0.28, -0.7, 0.55, 0.56, 1.05, wood)
      box(1.45, 0.56, -0.7, 0.45, 0.03, 0.95, 0x3d7f8f)
      for (let i = 0; i < 3; i++) box(1.112, 0.433, -0.95 + i * 0.12, 0.05, 0.9, 0.05, iron, -0.3)
      break
    }
    case 'board':
      for (let x of [-0.67, 0.67]) box(x, 1, 0, 0.13, 2, 0.14, wood)
      box(0, 1.56, 0, 1.81, 1.15, 0.16, wood)
      for (let x of [-0.4, 0, 0.4]) box(x, 1.55, 0.12, 0.32, 0.63, 0.03, ivory, x * 0.34)
      box(0, 2.16, 0, 1.94, 0.17, 0.37, brick)
      break
  }
}
