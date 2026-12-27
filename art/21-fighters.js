// Street-sized silhouettes share the metalwork and pigment of the worn kit.
export function foundObject(k) {
  const g = new T.Group()
  cyl(0, 0.01, 0, 0.56, 0.024, 0x874923, 24)
  cyl(0, 0.03, 0, 0.53, 0.022, gold, 24)
  cyl(0, 0.05, 0, 0.48, 0.022, 0x463338, 24)
  batch(g)
  const weapon = armament(k, g)
  if (weapon) {
    const pole = ['pilum', 'hasta', 'trident'].includes(k)
    weapon.position.set(pole ? -0.38 : -0.46, 0.2, -0.17)
    weapon.rotation.y = 1.12
    weapon.rotation.z = 0.52
    weapon.scale.set(pole ? 0.93 : 1.7, 1, pole ? 0.64 : 1.03)
    if (['pilum', 'gladius', 'pugio'].includes(k)) {
      // Seat the lowest edge on the plinth after turning the weapon.
      weapon.position.y = 0
      weapon.position.y = 0.061 - new T.Box3().setFromObject(weapon, true).min.y
    }
  } else if (k === 'parma' || k === 'scutum') {
    const board = shield(k, g)
    board.rotation.z = 1.57
    board.position.set(0, k === 'scutum' ? 0.085 : 0.12, 0)
    board.scale.setScalar(0.64)
  } else {
    if (k === 'coin') {
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 4 - i; j++)
          cyl(
            0.24 * Math.cos(i * 2.1),
            0.11 + j * 0.083,
            0.24 * Math.sin(i * 2.1),
            0.21,
            0.074,
            j % 2 ? 0xffda65 : gold,
          )
    } else if (k === 'beans') {
      cyl(0, 0.14, 0, 0.27, 0.16, 0xc28042, 9, 1.41)
      for (let i = 0; i < 6; i++)
        rock(0.22 * Math.cos(i), 0.24, 0.22 * Math.sin(i), 0.126, 0.105, 0.102, 0x282031, 0.3, -i)
      rock(0, 0.33, 0, 0.157, 0.111, 0.11, 0x392839, 0.38)
    } else if (k === 'rattle') {
      cyl(0, 0.256, 0, 0.074, 0.39, wood, 7)
      cyl(0, 0.425, 0, 0.154, 0.078, gold, 8)
      rock(0, 0.626, 0, 0.302, 0.308, 0.297, 0xb87632)
      cyl(0, 0.619, 0, 0.29, 0.059, gold, 10)
      for (const s of [-1, 1]) box(s * 0.092, 0.747, 0.231, 0.043, 0.134, 0.034, dark, -0.24 * s)
    } else if (k === 'libum') {
      rock(0, 0.232, 0, 0.464, 0.214, 0.437, 0xc77637)
      cyl(0, 0.377, 0, 0.34, 0.093, 0xffb937, 9, 0.87)
      for (const s of [-1, 1]) rock(s * 0.105, 0.44, 0, 0.181, 0.044, 0.076, leaf[1], 0, s * 0.62)
    } else if (k === 'scrap') {
      box(0, 0.133, 0, 0.642, 0.134, 0.274, 0xb47437, 0, 0.64)
      box(0, 0.253, 0, 0.556, 0.129, 0.229, 0xd18c48, 0, -0.67)
      cyl(0.11, 0.339, 0.168, 0.081, 0.414, 0x618976, 7, 1, 1.47, -0.63)
    } else if (k === 'rivets') {
      for (const x of [-0.23, 0, 0.23]) {
        const z = x ? -0.122 : 0.184
        cyl(x, 0.235, z, 0.067, 0.35, 0xab632d, 7)
        cyl(x, 0.448, z, 0.156, 0.107, 0xe6a742, 8, 0.77)
      }
    } else if (['copper', 'tin', 'ironbar', 'bronzebar'].includes(k)) {
      // M2: imported bars and the forge's bronze ingots, stacked crosswise.
      const c = { copper: 0xd0703f, tin: 0xd6dbe0, ironbar: 0x6f7c88, bronzebar: 0xe2a447 }[k]
      for (let i = 0; i < 3; i++) {
        const up = i === 2
        box(up ? 0 : (i - 0.5) * 0.3, up ? 0.27 : 0.11, 0, up ? 0.62 : 0.26, 0.16, up ? 0.26 : 0.6, c)
      }
    } else if (k === 'bloom' || k === 'charcoal') {
      for (let i = 0; i < (k === 'bloom' ? 1 : 6); i++)
        rock(k === 'bloom' ? 0 : 0.22 * Math.cos(i), k === 'bloom' ? 0.24 : 0.12, k === 'bloom' ? 0 : 0.22 * Math.sin(i),
          k === 'bloom' ? 0.36 : 0.13, k === 'bloom' ? 0.26 : 0.11, k === 'bloom' ? 0.32 : 0.12, k === 'bloom' ? 0x5f5a58 : 0x2e2a2c, i)
    } else if (k === 'fittings') {
      for (const s of [-1, 1]) box(s * 0.18, 0.14, 0, 0.06, 0.18, 0.4, 0xe2a447)
      for (const z of [-0.18, 0.18]) box(0, 0.14, z, 0.42, 0.18, 0.06, 0xe2a447)
      box(0, 0.16, 0, 0.05, 0.05, 0.5, 0xa5652a)
      cyl(0.36, 0.1, 0.2, 0.08, 0.12, gold, 8)
    } else if (k === 'ash') {
      for (let i = 0; i < 3; i++) cyl(-0.2 + i * 0.2, 0.12 + (i % 2) * 0.16, 0, 0.1, 0.8, 0xc9a77a, 7, 1, 0, 0, pi / 2)
    } else if (k === 'wool' || k === 'cheese' || k === 'honey') {
      if (k === 'wool') for (let i = 0; i < 4; i++) rock(0.18 * Math.cos(i * 1.6), 0.2, 0.18 * Math.sin(i * 1.6), 0.2, 0.17, 0.2, 0xefe6d2)
      else if (k === 'cheese') cyl(0, 0.14, 0, 0.32, 0.24, 0xf1d98a, 12)
      else {
        rock(0, 0.24, 0, 0.26, 0.24, 0.26, 0xe0a42e)
        cyl(0, 0.46, 0, 0.12, 0.08, wood, 8)
      }
    } else if (k === 'mail') {
      hamata(10)
      cyl(0, 0.96, 0, 0.359, 0.144, wood)
      box(0, 0.98, 0.35, 0.16, 0.12, 0.04, gold)
      for (let i = 1; i < pos.length; i += 3) pos[i] -= 0.47
    } else if (k === 'coolus') {
      shape('skullcap', () => new T.SphereGeometry(1, 12, 4, 0, tau, 0, pi / 2),
        0, 0.2, 0, 0.39, 0.37, 0.39, 0xc98a3c)
      cyl(0, 0.2, 0, 0.4, 0.05, 0xeab45a, 12)
      box(0, 0.18, -0.4, 0.58, 0.035, 0.28, 0xc98a3c, 0, 0, -0.1)
      cyl(0, 0.6, 0, 0.045, 0.07, 0xeab45a, 8)
      for (const s of [-1, 1]) box(s * 0.32, 0.13, 0.13, 0.035, 0.14, 0.21, 0xc98a3c, 0, -s * 0.42)
    } else if (k === 'amphora' || k === 'garum' || k === 'antidote') {
      const c = { amphora: brick, garum: 0x9a5a2c, antidote: 0x5b8a3b }[k] // M2
      const tall = k === 'amphora' ? 1.4 : 0.8
      rock(0, 0.42 * tall, 0, 0.3, 0.34 * tall, 0.3, c)
      cyl(0, 0.82 * tall, 0, 0.1, 0.22 * tall, c, 8)
      cyl(0, 0.08, 0, 0.04, 0.16, c, 6, 3)
      if (k === 'amphora') for (const s of [-1, 1]) box(s * 0.2, 1.05, 0, 0.06, 0.3, 0.07, c, s * 0.3)
      cyl(0, 0.94 * tall, 0, 0.12, 0.05, gold, 8)
    } else if (k === 'lantern') {
      cyl(0, 0.36, 0, 0.26, 0.58, 0xf0c779, 8)
      for (const y of [0.06, 0.66]) cyl(0, y, 0, 0.3, 0.06, 0xb07832, 8)
      for (let i = 0; i < 4; i++) box(0.27 * Math.cos(i * pi / 2), 0.36, 0.27 * Math.sin(i * pi / 2), 0.04, 0.6, 0.04, 0xb07832)
      rock(0, 0.36, 0, 0.09, 0.15, 0.09, 0xff9a2e)
      shape('ring', () => new T.TorusGeometry(1, 0.28, 4, 10), 0, 0.82, 0, 0.09, 0.09, 0.09, 0xb07832)
    } else if (k === 'antefix') {
      box(0, 0.3, 0, 0.5, 0.6, 0.1, 0xc4602f)
      cyl(0, 0.6, 0, 0.25, 0.1, 0xc4602f, 10, 1, 0, 0, pi / 2)
      rock(0, 0.42, 0.07, 0.12, 0.12, 0.04, gold)
    } else if (k === 'mould') {
      box(0, 0.12, 0, 0.62, 0.22, 0.48, brick)
      cyl(0, 0.24, 0, 0.15, 0.03, 0x9c4223, 12)
      rock(0, 0.25, 0, 0.07, 0.02, 0.07, gold)
    } else if (k === 'phalerae') {
      for (const s of [-1, 1]) box(s * 0.196, 0.427, 0, 0.105, 0.728, 0.092, dark)
      for (const y of [0.217, 0.578]) box(0, y, 0, 0.431, 0.093, 0.085, wood)
      for (const [x, y] of [[-0.196, 0.578], [0.196, 0.578], [0, 0.397], [-0.196, 0.217], [0.196, 0.217]])
        cyl(x, y, 0.082, 0.14, 0.109, gold, 8, 0.7, 0, 0, pi / 2)
    } else if (k === 'montefortino' || k === 'leathercap') {
      const helmet = k === 'montefortino'
      const y = helmet ? 0.374 : 0.111
      shape('skullcap', () => new T.SphereGeometry(1, 12, 4, 0, tau, 0, pi / 2),
        0, y, 0, 0.39, helmet ? 0.333 : 0.264, 0.39, helmet ? 0xc1843a : 0x845032)
      cyl(0, y, 0, 0.401, 0.074, helmet ? 0xe5a94b : 0x583122)
      if (helmet) {
        cyl(0, 0.74, 0, 0.07, 0.13, gold, 8, 1.42)
        box(0, 0.34, -0.33, 0.54, 0.062, 0.31, 0xc98c40, 0, 0, -0.27)
        for (const s of [-1, 1])
          box(s * 0.288, 0.218, 0.196, 0.23, 0.31, 0.081, 0xd19743, 0, s * 0.93)
      }
    } else if (k === 'pectorale') {
      for (const s of [-1, 1]) {
        box(s * 0.214, 0.452, 0, 0.095, 0.59, 0.277, 0x613422, -s * 0.15)
        box(s * 0.202, 0.669, 0, 0.144, 0.145, 0.31, 0x923b32, -s * 0.15)
      }
      box(0, 0.349, 0.158, 0.577, 0.577, 0.1, 0xf5b74d)
      box(0, 0.349, 0.215, 0.467, 0.467, 0.042, 0xb46b2b)
      cyl(0, 0.349, 0.261, 0.134, 0.095, 0xeaa446, 8, 0.62, 0, 0, pi / 2)
    } else if (k === 'lemhood') {
      rock(0, 0.464, -0.033, 0.47, 0.438, 0.45, 0xb9c8e2)
      rock(0, 0.371, 0.194, 0.311, 0.332, 0.22, 0x40465c)
      for (const s of [-1, 1]) {
        box(s * 0.312, 0.324, 0.14, 0.163, 0.508, 0.498, 0xb9c8e2, 0.234 * s)
        box(s * 0.145, 0.607, 0.283, 0.348, 0.114, 0.227, 0xd8e2f2, -s * 0.392)
      }
    } else if (k === 'lemshroud') {
      const lengths = [0.63, 0.46, 0.735, 0.551, 0.675]
      for (let j = -2; j <= 2; j++) {
        const h = lengths[j + 2]
        box(j * 0.14, 0.802 - h / 2, 0.022 * j * j, 0.16, h, 0.16, j % 2 ? 0xb9c8e2 : 0xd8e2f2, j * 0.083)
      }
      rock(0, 0.76, 0, 0.437, 0.132, 0.226, 0xb9c8e2)
      rock(-0.193, 0.739, 0.188, 0.083, 0.09, 0.058, 0x48536c)
    } else if (k === 'lemring') {
      shape('beanRing', () => new T.TorusGeometry(0.285, 0.074, 5, 12), 0, 0.363, 0, 1, 1, 1, 0x545669, 0, 0, -0.39)
      rock(0, 0.637, -0.06, 0.163, 0.135, 0.113, 0x1b1521, -0.52)
    } else if (k === 'galea' || k === 'cap') {
      const metal = k === 'cap' ? 0x875436 : gold
      cyl(0, 0.33, 0, 0.36, 0.36, metal, 10, 0.7)
      cyl(0, 0.2, 0, 0.41, 0.07, metal)
      if (k === 'galea') {
        for (const side of [-1, 1]) box(0.29 * side, 0.18, 0.12, 0.1, 0.29, 0.24, gold)
        for (let j = -2; j <= 2; j++)
          box(0, 0.61 - 0.025 * j * j, j * 0.145, 0.12, 0.22, 0.16, j % 2 ? red : wine)
      }
    } else if (
      ['boots', 'greaves', 'guards', 'sandals', 'gloves', 'prize', 'wraps', 'indigo', 'linen'].includes(k)
    ) {
      const c = {
        greaves: gold,
        guards: 0xac593c,
        prize: gold,
        linen: ivory,
        indigo: 0x38428f,
        boots: dark,
        gloves: wood,
        sandals: 0xd78640,
        wraps: red,
      }[k]
      for (const side of [-1, 1]) {
        const h = k === 'greaves' ? 0.58 : 0.3
        cyl(side * 0.21, h / 2 + 0.08, 0, 0.15, h, c, 8, 1.16)
        cyl(side * 0.21, h + 0.08, 0, 0.18, 0.052, gold, 8)
        if (['gloves', 'prize'].includes(k)) rock(side * 0.096, 0.29, 0.12, 0.084, 0.11, 0.095, c)
        if (['guards', 'wraps', 'linen', 'indigo'].includes(k))
          box(side * 0.21, 0.24, 0.146, 0.22, 0.055, 0.023, ivory, side * 0.54)
        if (['boots', 'sandals'].includes(k)) box(side * 0.21, 0.09, 0.09, 0.32, 0.07, 0.55, dark)
        if (k !== 'greaves' && k !== 'guards') box(side * 0.21, 0.14, 0.12, 0.29, 0.16, 0.48, c)
      }
    } else if (
      ['bronze', 'imperial', 'vest', 'hide', 'tunic', 'pads', 'clinker', 'sagum', 'cloak', 'subarmalis', 'padded'].includes(k)
    ) {
      const c = {
        subarmalis: 0xe9dcc0,
        padded: 0xb43226,
        imperial: gold,
        clinker: 0xff6413, sagum: wine,
        cloak: 0x7f406b,
        tunic: ivory,
        hide: wood,
        vest: 0xa38b76,
        bronze: 0xb86e32,
        pads: 0x5d7062,
      }[k]
      box(0, 0.42, 0, 0.56, 0.66, 0.36, c)
      box(0, 0.64, 0, 0.87, 0.24, 0.36, c)
      box(0, 0.31, 0, 0.58, 0.09, 0.38, wood)
      box(0, 0.31, 0.21, 0.13, 0.1, 0.05, gold)
      cyl(0, 0.75, 0, 0.13, 0.05, dark)
    } else if (k === 'signet' || k === 'eagle' || k === 'cingulum') {
      cyl(0, 0.2, 0, 0.35, 0.19, k === 'cingulum' ? wood : gold)
      cyl(0, 0.3, 0, 0.26, 0.02, dark)
      rock(0, 0.29, 0.3, 0.16, 0.11, 0.11, k === 'signet' ? red : gold)
    } else if (k === 'fish') {
      rock(0, 0.2, 0, 0.36, 0.16, 0.18, 0x72b9c1)
      rock(0.35, 0.22, 0, 0.12, 0.19, 0.07, 0x286b88)
      rock(-0.18, 0.23, 0.15, 0.04, 0.046, 0.04, dark)
    } else if (['grain', 'flax', 'herbs', 'madder', 'myrtle'].includes(k)) {
      for (let j = -2; j <= 2; j++) {
        box(j * 0.09, 0.32, 0, 0.045, 0.55, 0.05, leaf[0])
        rock(
          j * 0.09,
          0.57 - 0.034 * j * j,
          0,
          0.075,
          0.17,
          0.09,
          k === 'grain' ? gold : k === 'flax' ? 0x969cf1 : k === 'madder' ? 0xa2392a : k === 'myrtle' ? 0xf4f1e6 : leaf[j + 2],
        )
      }
      box(0, 0.29, 0, 0.46, 0.08, 0.1, wood)
    } else if (k === 'puls' || k === 'patina' || k === 'savillum') {
      cyl(0, 0.13, 0, 0.42, 0.14, k === 'patina' ? 0xc86a3a : brick, 12, 1.3)
      cyl(0, 0.21, 0, 0.47, 0.03, k === 'puls' ? 0xefd9a3 : k === 'savillum' ? 0xe8b04a : 0xf59423, 12)
      if (k === 'patina') rock(0, 0.27, 0, 0.3, 0.09, 0.12, 0x72b9c1)
    } else if (k === 'stew') {
      cyl(0, 0.28, 0, 0.29, 0.36, brick, 12, 1.55)
      cyl(0, 0.46, 0, 0.39, 0.04, 0xf59423)
      for (let i = -1; i <= 1; i++) rock(0.18 * i, 0.51, 0.09 * i, 0.09, 0.06, 0.09, leaf[0])
    } else if (['feast', 'basket', 'olives', 'ration'].includes(k)) {
      cyl(0, 0.27, 0, 0.31, 0.39, 0xc78642, 10, 1.41)
      for (let i = 0; i < 3; i++) cyl(0, 0.14 + 0.14 * i, 0, 0.36 + i * 0.05, 0.04, 0x7a4928)
      for (const side of [-1, 1]) box(side * 0.32, 0.55, 0, 0.06, 0.45, 0.06, wood)
      box(0, 0.78, 0, 0.67, 0.07, 0.08, wood)
      if (k !== 'basket')
        for (let i = 0; i < 8; i++)
          rock(
            Math.cos(i) * 0.27,
            0.47,
            Math.sin(i) * 0.27,
            0.14,
            0.13,
            0.13,
            k === 'olives' ? leaf[i % 4] : i % 2 ? gold : red,
          )
    } else if (k === 'tablet' || k === 'clay') {
      if (k === 'tablet') {
        box(0, 0.37, 0, 0.72, 0.6, 0.12, brick)
        for (let i = 0; i < 3; i++) box(-0.04, 0.23 + i * 0.15, 0.071, 0.4 + 0.08 * i, 0.052, 0.02, wood)
        rock(0.21, 0.25, 0.09, 0.13, 0.13, 0.06, wine)
      } else {
        rock(0, 0.23, 0, 0.46, 0.23, 0.38, brick)
        rock(-0.08, 0.44, 0.04, 0.28, 0.19, 0.23, 0xe88754)
      }
    } else if (k === 'lamp') {
      rock(0, 0.22, 0, 0.36, 0.19, 0.33, brick)
      box(0.33, 0.25, 0, 0.4, 0.18, 0.22, 0xed9e4d)
      rock(0.46, 0.47, 0, 0.095, 0.22, 0.093, gold)
      rock(0.46, 0.42, 0.05, 0.08, 0.13, 0.07, ivory)
    } else if (['band', 'cloth', 'sail', 'kit', 'redcloth', 'felt', 'poultice', 'dressing', 'case'].includes(k)) {
      const dye = { cloth: 0x634491, redcloth: 0xb43226, felt: 0x8f7f6a, poultice: 0xc99b5f }[k] || ivory
      for (let i = 0; i < (['band', 'poultice', 'dressing', 'felt'].includes(k) ? 1 : 3); i++) {
        cyl(0, 0.19 + 0.22 * i, 0, 0.14, 0.77, dye, 10, 1, pi / 2)
        for (const side of [-1, 1])
          cyl(side * 0.23, 0.19 + 0.22 * i, 0, 0.15, 0.08, k === 'kit' ? 0x308372 : gold, 10, 1, pi / 2)
      }
    } else if (k === 'bread') {
      rock(0, 0.24, 0, 0.48, 0.23, 0.44, 0xe79535)
      for (let i = -1; i <= 1; i++) box(i * 0.17, 0.45 - Math.abs(i) * 0.036, 0, 0.06, 0.04, 0.42, 0xffde87)
    } else if (['water', 'wine', 'posca', 'oil', 'tonic', 'salve', 'vase'].includes(k)) {
      const glaze = {
        water: 0x1cc8df,
        wine,
        oil: 0x78852b,
        posca: 0xcf5025,
        tonic: 0x398a79,
        salve: 0xffcf78,
        vase: brick,
      }[k]
      if (k === 'water' || k === 'vase') {
        for (const side of k === 'vase' ? [-1, 1] : [1]) {
          box(0.31 * side, 0.68, 0, 0.35, 0.09, 0.11, gold)
          box(0.45 * side, 0.5, 0, 0.09, 0.41, 0.11, glaze)
          box(0.35 * side, 0.33, 0, 0.25, 0.09, 0.11, glaze)
        }
      }
      rock(0, 0.36, 0, 0.32, 0.35, 0.32, glaze)
      cyl(0, 0.67, 0, 0.137, 0.28, glaze)
      cyl(0, 0.8, 0, 0.164, 0.075, gold)
      cyl(0, 0.35, 0, 0.32, 0.092, ivory)
    } else if (k === 'glandes') {
      for (let i = 0; i < 6; i++)
        rock(0.27 * Math.cos(i), 0.2, 0.27 * Math.sin(i), 0.115, 0.16, 0.115, 0xb2ccdf)
    }
    batch(g)
  }
  if (k === 'water') g.scale.setScalar(1.42)
  if (k === 'salve') g.scale.set(1.24, 0.65, 1.24)
  if (k === 'tonic') g.scale.set(0.83, 1.12, 0.83)
  return stand(g)
}

