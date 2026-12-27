  if (id === 'rex') {
    // Keep the broad tunic stripe visible above the fold of the toga.
    cyl(0, 0.68, 0, 0.466, 0.98, ivory, 10, 0.9)
    box(-0.155, 1.24, 0, 0.161, 0.46, 0.793, sash)
    rock(0.016, 1.005, 0.29, 0.61, 0.19, 0.24, stone, 0.44)
    rock(0.024, 1.084, 0.295, 0.61, 0.132, 0.238, ivory, 0.44)
    rock(0.372, 1.13, 0, 0.267, 0.58, 0.493, ivory, -0.14)
    rock(0, 1.04, -0.27, 0.564, 0.274, 0.23, stone, 0.44)
  }
  if (['praetor', 'priest', 'veteran', 'eques'].includes(id)) {
    // Curved fall of wool across the chest, with a deep fold at the left shoulder.
    const edge = id === 'praetor' ? 0x742346 : 0xe1bb89
    cyl(0, 0.68, 0, 0.448, 0.94, ivory, 12, 0.91)
    for (let i = 0; i < 3; i++) {
      rock(-0.04, 1.14 - i * 0.15, 0.22, 0.565, 0.202, 0.278, i === 2 ? edge : ivory, 0.39)
      rock(-0.04, 1.15 - i * 0.15, 0.252, 0.55, 0.169, 0.27, i === 1 ? 0xedd3ae : stone, 0.39)
    }
    rock(0.36, 1.14, 0, 0.21, 0.61, 0.46, ivory, -0.13)
    box(0.47, 0.97, 0.32, 0.085, 1.02, 0.115, edge, -0.11)
    if (id === 'eques') for (const x of [-0.18, 0.18]) box(x, 1.39, 0.337, 0.04, 0.32, 0.043, sash)
  }
  if (veiled) {
    shape('skullcap', () => new T.SphereGeometry(1, 12, 4, 0, tau, 0, pi / 2),
      0, 2.17, -0.032, 0.516, 0.335, 0.515, ivory)
    rock(0, 1.8, -0.3, 0.534, 0.62, 0.29, stone)
    for (let side of [-1, 1]) box(0.44 * side, 1.839, 0.03, 0.17, 0.73, 0.44, ivory, 0.12 * side)
    if (id === 'priest') cyl(0, 2.104, -0.032, 0.515, 0.15, ivory, 12)
    if (id === 'vestal') {
      // A wool fillet under the purple-edged veil, with two long white ties.
      cyl(0, 2.1, 0, 0.514, 0.14, ivory, 12)
      cyl(0, 2.19, 0, 0.52, 0.046, sash, 12)
      for (const side of [-1, 1]) {
        box(0.44 * side, 1.82, 0.268, 0.166, 0.74, 0.05, sash, 0.12 * side)
        box(0.39 * side, 1.702, 0.319, 0.073, 0.79, 0.06, ivory, 0.08 * side)
        box(0.19 * side, 1.395, 0.364, 0.39, 0.13, 0.093, ivory, 0.24 * side, 0.29 * side)
      }
      rock(0, 1.39, 0.455, 0.09, 0.1, 0.045, gold)
    }
  }
  if (id === 'soldier') {
    cyl(0, 1.23, 0, 0.378, 0.42, 0x716861, 12)
    for (let i = 0; i < 4; i++) cyl(0, 1.12 + i * 0.077, 0, 0.382, 0.029, 0xa59c87)
    box(0, 0.98, -0.38, 0.87, 1.12, 0.12, wine, 0, 0, 0.15)
    neckStart = pos.length
    cyl(0, 2.15, 0, 0.5, 0.32, 0xa77d39, 14, 0.79)
    cyl(0, 2.02, 0, 0.53, 0.073, gold)
    rock(0, 2.36, 0, 0.1, 0.14, 0.1, 0x865323)
    collectHead()
  }
  if (id === 'arena') {
    cyl(0, 1.26, 0, 0.39, 0.49, skin, 10, 1.15)
    cyl(0, 0.95, 0, 0.41, 0.21, wood)
    for (let i = -2; i <= 2; i++) box(i * 0.116, 0.96, 0.41 - i * i * 0.016, 0.06, 0.06, 0.04, gold)
  }
  if (id === 'vendor') {
    cyl(0, 1.02, 0.59, 0.405, 0.24, wood, 12, 1.24)
    for (let i = -2; i <= 2; i++) rock(i * 0.14, 1.16, 0.61, 0.1, 0.13, 0.11, i % 2 ? 0x733743 : 0x939b41)
  }
  if ((main && kit.armour === 'tunic' && kit.cape !== 'cingulum') || id === 'porter' || id === 'runner') {
    box(0.12, 1.19, 0.37, 0.114, 0.83, 0.06, wood, -0.75)
    box(-0.22, 0.88, 0.42, 0.49, 0.39, 0.22, 0x965131)
    box(-0.22, 0.99, 0.54, 0.51, 0.14, 0.035, 0xb97443)
    if (id === 'porter') vase(0, 0.83, -0.54, 0.31)
  }
  neckStart = pos.length
  if (id === 'clodian' || id === 'milonian') {
    cyl(0, 2.08, 0, 0.48, 0.13, cloth, 12)
    rock(0.42, 2, -0.15, 0.11, 0.21, 0.1, cloth, 0.3)
    if (id === 'milonian') rock(0, 1.6, 0.24, 0.36, 0.35, 0.26, hair)
  }
  if (helmet || kit.head === 'leathercap' || id === 'mettius') {
    const rider = id === 'mettius'
    const r = helmet ? 0.505 : 0.464
    shape('skullcap', () => new T.SphereGeometry(1, 12, 4, 0, tau, 0, pi / 2),
      0, 2.04, 0, r, helmet ? 0.421 : 0.31, r, helmet ? 0xc1843a : rider ? 0xc18b53 : 0x845032)
    cyl(0, 2.04, 0, rider ? 0.708 : r + 0.013, 0.078, helmet ? 0xe5a94b : rider ? 0xc18b53 : 0x583122, 12)
    if (helmet) {
      // Crest button, sloping nape flange and hinged cheek pieces.
      cyl(0, 2.5, 0, 0.084, 0.148, 0xb77834, 8, 1.39)
      cyl(0, 2.576, 0, 0.114, 0.045, 0xf4b955, 8, 0.77)
      shape('nape', () => new T.CylinderGeometry(0.87, 1, 1, 10),
        0, 2.001, -0.318, 0.448, 0.08, 0.349, 0xc98c40, 0, 0, -0.27)
      // One flat plate per temple. Lay out the bosses in the plane of the plate.
      const cheek = () => {
        const outline = new T.Shape()
        outline.moveTo(-0.14, 0.2)
        outline.lineTo(0.14, 0.2)
        outline.lineTo(0.14, -0.04)
        outline.lineTo(0.081, -0.17)
        outline.lineTo(0, -0.203)
        outline.lineTo(-0.081, -0.17)
        outline.lineTo(-0.14, -0.04)
        return new T.ExtrudeGeometry(outline, { depth: 0.038, bevelEnabled: false }).translate(0, 0, -0.019)
      }
      const boss = () => new T.SphereGeometry(1, 8, 2, 0, tau, 0, pi / 2)
      const angle = 1.1, nx = Math.sin(angle), nz = Math.cos(angle)
      for (const s of [-1, 1]) {
        shape('cheek', cheek, s * 0.384, 1.809, 0.196, 1, 1, 1, 0xba7732, 0, s * angle)
        box(s * 0.389, 1.986, 0.199, 0.258, 0.053, 0.057, 0xe5a94b, 0, s * angle)
        for (const [u, y] of [[-0.069, 1.867], [0.069, 1.867], [0, 1.729]])
          shape('cheekBoss', boss, s * (0.384 + 0.019 * nx + u * nz), y, 0.196 + 0.019 * nz - u * nx,
            0.062, 0.014, 0.062, 0xedac49, 0, s * angle, pi / 2)
      }
    }
  } else if (hood) {
    // Fold the cloth back from the brow, leaving the eyes in the opening.
    const wool = id === 'looter' ? 0x39343a : 0xb9c8e2
    const edge = id === 'looter' ? 0x594944 : 0xd8e2f2
    const arches = [
      [[0.28, 1.42, 0.28], [0.27, 1.83, 0.29], [0.19, 2, 0.34], [0, 2.05, 0.36]],
      [[0.36, 1.36, 0.43], [0.31, 1.86, 0.44], [0.21, 2.04, 0.47], [0, 2.12, 0.5]],
      ...(id === 'looter' ? [
        [[0.57, 1.41, 0.29], [0.47, 1.93, 0.33], [0.32, 2.22, 0.36], [0, 2.36, 0.4]],
        [[0.62, 1.4, -0.08], [0.54, 1.94, -0.05], [0.39, 2.33, -0.07], [0, 2.51, -0.11]],
        [[0.43, 1.38, -0.38], [0.42, 1.9, -0.39], [0.29, 2.27, -0.4], [0, 2.37, -0.48]],
        [[0, 1.35, -0.5], [0, 1.88, -0.55], [0, 2.22, -0.54], [0, 2.32, -0.52]],
      ] : [
        // Round the crown over the skull and flare the cloth out at the shoulders.
        [[0.54, 1.39, 0.27], [0.439, 1.85, 0.31], [0.3, 2.14, 0.35], [0, 2.27, 0.37]],
        [[0.628, 1.38, -0.061], [0.479, 1.78, -0.02], [0.357, 2.204, 0], [0, 2.352, 0.031]],
        [[0.449, 1.352, -0.429], [0.349, 1.746, -0.327], [0.271, 2.112, -0.311], [0, 2.286, -0.242]],
        [[0, 1.268, -0.552], [0, 1.72, -0.447], [0, 2.063, -0.402]],
      ]),
    ]
    for (let i = 1; i < arches.length; i++) {
      const a = arches[i - 1], b = arches[i]
      const tint = new T.Color(i === 2 ? edge : wool)
      for (let j = 0; j < 3; j++) {
        // The last panel closes in a single triangle at the back of the crown.
        const panel = b[j + 1] ? [a[j], b[j], b[j + 1], a[j], b[j + 1], a[j + 1]] : [a[j], b[j], a[j + 1]]
        for (const s of [-1, 1])
          for (const [x, y, z] of panel) {
            pos.push(s * x, y, z)
            colors.push(tint.r, tint.g, tint.b)
          }
      }
    }
  } else if (coolus) {
    // M2: Coolus (Mannheim type): a low, round bronze bowl with a crest knob, a brow
    // band, a broad flat neck guard straight out at the back and small cheek pieces.
    const bronze = 0xb8782f,
      bright = 0xe2a84c
    shape('skullcap', () => new T.SphereGeometry(1, 12, 4, 0, tau, 0, pi / 2),
      0, 1.98, 0, 0.49, 0.43, 0.49, bronze)
    cyl(0, 1.985, 0, 0.5, 0.055, bright, 12)
    box(0, 2.0, 0.47, 0.44, 0.045, 0.05, bright, 0, 0, 0.35)
    box(0, 1.95, -0.52, 0.66, 0.035, 0.3, bronze, 0, 0, -0.22)
    box(0, 1.915, -0.67, 0.66, 0.045, 0.035, bright)
    cyl(0, 2.45, 0, 0.055, 0.12, bright, 8)
    rock(0, 2.53, 0, 0.07, 0.06, 0.07, bright)
    for (const s of [-1, 1]) {
      box(s * 0.405, 1.8, 0.16, 0.045, 0.34, 0.27, bronze, 0, -s * 0.42)
      rock(s * 0.41, 1.84, 0.2, 0.04, 0.04, 0.04, bright)
    }
  } else if (kit.head && kit.head !== 'bare') { // (bare: no hair and no helmet, for gladiator-kit.js)
    const helm = kit.head === 'galea'
    cyl(0, 2.209, 0, 0.54, 0.443, helm ? 0xa6642e : red, 14, 0.78)
    cyl(0, 2.01, 0, 0.567, 0.08, helm ? gold : ivory)
    if (helm) {
      rock(0, 2.39, -0.041, 0.421, 0.113, 0.431, gold)
      for (let j = -4; j <= 4; j++)
        box(
          0,
          2.57 - 0.01 * j * j,
          j * 0.125 - 0.062,
          0.156,
          0.346,
          0.134,
          j % 2 ? wine : red,
          0,
          0,
          -j * 0.157,
        )
      for (const s of [-1, 1]) {
        box(s * 0.381, 1.79, 0.249, 0.114, 0.436, 0.212, 0xc48a41, 0, -s * 0.476)
        rock(s * 0.422, 1.88, 0.277, 0.061, 0.063, 0.072, gold)
      }
    }
  }
  collectHead()
  if (plate) {
    rock(0, 1.397, 0, 0.463, 0.118, 0.384, shroud ? sash : cloth)
    for (const s of [-1, 1]) {
      box(s * 0.218, 1.426, 0, 0.094, 0.091, 0.75, 0x613422)
      box(s * 0.202, 1.364, 0.379, 0.094, 0.213, 0.09, 0x613422, -s * 0.23)
      box(s * 0.176, 1.225, -0.329, 0.094, 0.484, 0.091, 0x613422, -s * 0.23)
    }
    box(0, 1.225, 0.395, 0.444, 0.444, 0.076, 0xf5b74d)
    box(0, 1.225, 0.435, 0.366, 0.366, 0.032, 0xb46b2b)
    if (kit.cape !== 'phalerae') cyl(0, 1.225, 0.463, 0.112, 0.07, 0xeaa446, 8, 0.62, 0, 0, pi / 2)
  }
  if (kit.armour === 'mail') hamata()
  if (kit.armour === 'imperial' || kit.armour === 'bronze') {
    for (const s of [-1, 1])
      rock(s * 0.181, 1.303, 0.27, 0.245, 0.182, 0.247, kit.armour === 'imperial' ? gold : 0xc28339)
    if (kit.armour === 'imperial')
      for (let j = -3; j <= 3; j++)
        box(0.127 * j, 0.69, 0.402 - 0.02 * j * j, 0.102, 0.408, 0.078, j % 2 ? wine : gold)
  }
  const woven = kit.cape === 'sagum' || kit.cape === 'clinker'
  if (woven) {
    // Folded wool sweeps across the collar to a pin on the right shoulder.
    for (const side of [-1, 1]) rock(side * 0.338, 1.467, 0.025, 0.269, 0.157, 0.465, 0x792d77)
    box(0, 1.39, 0.425, 0.71, 0.164, 0.087, 0x983480, 0, 0, 0.13)
    rock(-0.291, 1.408, 0.495, 0.124, 0.124, 0.058, gold)
    rock(-0.291, 1.408, 0.548, 0.063, 0.063, 0.033, 0x912250)
  }
