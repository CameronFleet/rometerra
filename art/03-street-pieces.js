function flag(g, x, y, z, w = 1.25, h = 2.55) {
  box(x, y, z, w + 0.44, 0.09, 0.11, gold)
  for (const s of [-1, 1]) rock(x + s * (w / 2 + 0.24), y, z, 0.105, 0.105, 0.105, gold)
  // Two cloths back to back, so SPQR reads the right way round from behind too.
  const m = new T.Mesh(plane, bannerMat)
  m.position.set(x, y - h / 2, z)
  m.scale.set(w, h, 1)
  m.castShadow = true
  const back = m.clone()
  back.rotation.y = pi
  back.castShadow = false
  g.add(m, back)
  for (let i = -3; i <= 3; i++)
    box(x + (i * w) / 7, y - h - 0.05, z, w / 7, 0.18, 0.05, i % 2 === 0 ? gold : red)
}
function column(x, z, y, h, r) {
  for (const [v, a, b, c] of [
    [0.12, 1.44, 0.24, stone],
    [0.3, 1.22, 0.15, ivory],
    [0.45, 1.11, 0.14, trim],
    [h - 0.5, 1.1, 0.14, trim],
    [h - 0.32, 1.29, 0.21, ivory],
    [h - 0.12, 1.5, 0.21, stone],
  ])
    cyl(x, y + v, z, r * a, b, c, 12)
  cyl(x, y + h / 2, z, r, h - 0.72, ivory, 16, 0.92)
  for (let i = 0; i < 12; i++) {
    const t = (i * pi) / 6
    cyl(x + Math.cos(t) * r * 0.92, y + h / 2, z + Math.sin(t) * r * 0.92, r * 0.09, h - 0.9, stone, 5)
  }
}
function roof(w, d, y) {
  const rise = w * 0.23,
    a = Math.atan(0.46)
  for (let s of [-1, 1]) {
    box((s * w) / 4, y + rise / 2, 0, w * 0.56, 0.28, d, brick, -s * a)
    for (let z = -d / 2; z < d / 2; z += 0.26)
      box(
        (s * w) / 4,
        y + rise / 2 + 0.14,
        z,
        w * 0.56,
        0.08,
        0.105,
        pick([0xe37c47, 0xc55230, 0xcf5935]),
        -s * a,
      )
  }
  // The gable ends: one smooth triangle on a low course (they were stepped blocks, and read as stairs).
  box(0, y - 0.13, 0, w - 0.1, 0.21, d - 0.45, stone)
  prism(0, y - 0.03, 0, w - 0.1, rise, d - 0.45, stone)
  box(0, y + rise + 0.16, 0, 0.27, 0.2, d + 0.18, 0xf18c53)
}
function temple(g) {
  for (let i = 0; i < 18; i++)
    box(0, (i + 0.5) / 12, -i * 0.063, 12 - i * 0.048, 0.084, 10 - i * 0.126, i % 2 ? stone : ivory)
  box(0, 4.2, -2.35, 9, 5.4, 5, 0xe9ba88)
  box(0, 3.78, 0.18, 3.2, 4.6, 0.2, wood)
  for (let i = -1; i <= 1; i++) box(i * 1.55, 3.8, 0.3, 0.09, 4.55, 0.12, gold)
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 2.16
    column(x, 2.1, 1.48, 5.55, 0.42)
    if (i === 0 || i === 5) for (let j = 1; j <= 3; j++) column(x, 2.1 - j * 2.2, 1.48, 5.55, 0.42)
  }
  for (let i = 0; i < 5; i++)
    box(
      0,
      7.12 + i * 0.18,
      -1.12,
      12.9 + (i % 2) * 0.45,
      0.19,
      7.95 + (i % 2) * 0.4,
      [trim, ivory, red, wine, stone][i],
    )
  for (let x = -6.3; x < 6.5; x += 0.38) box(x, 7.86, 3.1, 0.2, 0.23, 0.33, ivory)
  roof(14, 9, 8.2)
  for (let s of [-1, 1]) {
    box(s * 3.47, 9.79, 3.37, 7.8, 0.32, 0.4, ivory, -s * 0.431)
    flag(g, s * 4.32, 6.83, 2.62, 1.22, 3.55)
    for (let i = 0; i < 4; i++)
      rock(s * (1.2 + 0.86 * i), 9.16 - 0.13 * i, 3.26, 0.52, 0.68 - 0.12 * i, 0.26, trim)
  }
  cyl(0, 9.48, 3.39, 0.88, 0.2, trim, 24, 1, 0, 0, pi / 2)
  cyl(0, 9.48, 3.51, 0.68, 0.18, gold, 20, 1, 0, 0, pi / 2)
}
function house(w, d, v) {
  const h = [6, 7.6, 5.8][v]
  box(0, h / 2, 0, w, h, d, [0xe9a568, 0xefce93, 0xffdeb2][v])
  box(0, 0.72, 0, w + 0.05, 1.44, d + 0.05, [red, 0xb45236, 0x39817c][v])
  for (const y of [1.42, 3.44, h]) box(0, y, 0, w + 0.2, 0.18, d + 0.2, ivory)
  for (let s of [-1, 1]) {
    for (let i = -w / 2 + 1; i < w / 2; i += 2) {
      box(i, h - 1.5, (s * d) / 2, 0.88, 1.5, 0.12, dark)
      box(i, h - 2.26, s * (d / 2 + 0.06), 1.12, 0.17, 0.36, stone)
      for (let j = -1; j <= 1; j++) box(i + j * 0.28, h - 1.5, s * (d / 2 + 0.07), 0.06, 1.55, 0.09, wood)
    }
    for (let z = -d / 2 + 1; z < d / 2; z += 2) {
      box((s * w) / 2, h - 1.5, z, 0.12, 1.5, 0.88, dark)
      box(s * (w / 2 + 0.06), h - 2.26, z, 0.36, 0.17, 1.12, stone)
    }
    box(0, 1.55, (s * d) / 2, 2, 3.1, 0.21, wood)
    box(0, 3.1, (s * d) / 2, 2.5, 0.26, 0.6, stone)
  }
  roof(w + 0.85, d + 0.9, h + 0.24)
}
function arch(g) {
  for (let s of [0, 6]) {
    box(s, 3, 0, 1.85, 6, 3, stone)
    for (let y of [0.25, 0.65, 4.1, 5.9]) box(s, y, 0, 2.16, 0.32, 3.3, ivory)
    for (let x of [-0.72, 0.72]) column(s + x, 1.49, 0.5, 3.6, 0.18)
  }
  for (let i = 0; i <= 16; i++) {
    const t = (pi * i) / 16
    box(3 + 2.5 * Math.cos(t), 4 + 2.5 * Math.sin(t), 0, 0.51, 0.94, 3.11, i % 2 ? ivory : stone, t - pi / 2)
  }
  box(3, 7, 0, 8, 1.38, 3, stone)
  box(3, 7.74, 0, 8.5, 0.28, 3.43, ivory)
  box(3, 7.04, 1.53, 4, 0.74, 0.08, trim)
  for (let i = 0; i < 11; i++) box(1.5 + i * 0.3, 7, 1.59, 0.12, 0.35, 0.07, gold)
  for (let x of [0, 6]) flag(g, x, 5.77, 1.71, 0.96, 2.5)
}
function vase(x, y, z, r, col = brick) {
  cyl(x, y + 0.55 * r, z, 0.6 * r, 1.1 * r, col, 10, 1.65)
  cyl(x, y + 1.38 * r, z, r, 0.56 * r, col, 10, 0.67)
  cyl(x, y + 1.7 * r, z, 0.8 * r, 0.18 * r, shadow, 10)
  cyl(x, y + 1.8 * r, z, 0.65 * r, 0.04 * r, dark, 10)
  cyl(x, y + r, z, r, 0.16 * r, trim, 10)
}
function flowers() {
  vase(0, 0, 0, 0.5)
  const was = mute // (a kit's pot: nothing is drawn, and nothing planted)
  if (grow && !was) (mute = true), grow('bouquet', 0, 0.86, 0)
  for (let i = 0; i < 21; i++) {
    const a = rand() * tau,
      r = rand() * 0.54
    rock(r * Math.cos(a), 1, r * Math.sin(a), 0.24, rand() * 0.43 + 0.18, 0.25, pick(leaf), rand() - 0.5)
    rock(
      r * Math.cos(a),
      1.31 + rand() * 0.23,
      r * Math.sin(a),
      0.12,
      0.11,
      0.12,
      pick([0xf93525, 0xffb722, 0xff734b, 0xfff3cd]),
    )
  }
  mute = was
}
function tree(kind) {
  if (kind === 'cypress') {
    let h = 4 + rand() * 2
    cyl(0, 1, 0, 0.2, 2, wood)
    for (let i = 0; i < 5; i++) {
      let r = 0.82 - i * 0.115
      rock(
        0,
        1.65 + (i * h) / 5,
        0,
        r,
        h * 0.32,
        r,
        [0x193d32, 0x254c32, 0x2a5834, 0x406d36, 0x608538][i],
        0.05 * i,
        rand(),
      )
    }
  } else {
    const olive = kind === 'olives',
      h = olive ? 2 : 5 + rand()
    cyl(0, h / 2, 0, 0.33, h, wood, 8, 0.69, 0.07)
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        r = olive ? 1 : 2.45,
        x = r * Math.cos(a),
        z = r * Math.sin(a)
      cyl(x * 0.42, h, z * 0.42, 0.16, r * 1.3, wood, 7, 0.5, -0.98, -a)
      rock(
        x * 0.73,
        h + 0.7 + rand() * 0.72,
        z * 0.73,
        r * 0.82,
        r * 0.57,
        r * 0.8,
        pick(olive ? [0x849747, 0x637c41, 0xb7bb58] : leaf),
        rand() * 0.3,
        a,
      )
      if (olive)
        for (let j = 0; j < 6; j++)
          rock(x + rand() - 0.5, h + 0.35 + rand(), z + rand() - 0.5, 0.09, 0.14, 0.08, dark)
    }
  }
}
function stall(v) {
  const col = [red, 0x237c7a, 0xe18a24][v]
  for (let s of [-1, 1]) for (let t of [-1, 1]) cyl(s * 1.86, 1.64, t * 1.29, 0.078, 3.3 - t * 0.42, wood, 8)
  box(0, 1, 0, 4.1, 0.16, 2.55, wood)
  box(0, 0.51, 0, 3.84, 1, 2.36, col)
  for (let i = -5; i <= 5; i++) {
    let c = i % 2 ? col : ivory
    box(i * 0.41, 3.33, 0, 0.414, 0.088, 3.39, c, 0, 0, 0.24)
    box(i * 0.41, 2.77, 1.64, 0.414, 0.36, 0.09, c)
    rock(i * 0.41, 2.59, 1.64, 0.225, 0.17, 0.06, c)
  }
  for (let x of [-1.42, 0, 1.42]) {
    box(x, 1.13, 0.29, 1.24, 0.25, 1.63, 0xad6030)
    for (let j = 0; j < 24; j++)
      rock(
        x + rand() - 0.5,
        1.34 + rand() * 0.27,
        rand() * 1.28 - 0.35,
        0.159,
        0.16,
        0.16,
        pick(x < 0 ? [0xffb219, 0xff8923] : x > 0 ? [0x86ae35, 0xc3c94e] : [red, 0xeb3520]),
      )
  }
  vase(-1.6, 0, 1.51, 0.31)
}
function fountain() {
  box(0, 0.32, 0, 4.24, 0.62, 3.44, trim)
  box(0, 0.64, 0, 4, 0.08, 3.2, 0x279897)
  for (const d of [-1, 1]) {
    box(2 * d, 0.73, 0, 0.32, 0.48, 3.78, ivory)
    box(0, 0.73, d * 1.72, 3.72, 0.48, 0.34, stone)
  }
  box(0, 1.3, -1.68, 1.26, 1.84, 0.43, stone)
  box(0, 2.22, -1.68, 1.48, 0.16, 0.62, ivory)
  rock(0, 1.64, -1.41, 0.32, 0.32, 0.22, 0x947040)
  cyl(0, 1.58, -1.12, 0.092, 0.48, gold, 10, 1, 0, 0, pi / 2)
  cyl(0, 1.15, -0.89, 0.055, 0.88, 0x9ef5ed)
  for (let i = -4; i <= 4; i++) box(i * 0.37, 0.69, 0.64 * Math.sin(i), 0.25, 0.02, 0.055, 0xb3eae3)
}
