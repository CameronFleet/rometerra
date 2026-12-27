// Roof removed. The changing benches and pools flank a clear central passage.
export function balneum(scene) {
  const jade = 0x267977
  for (let i = 0; i < 4; i++) {
    const z = -7 * i,
      accent = [wine, jade, 0xb57936, 0xb93e21][i]
    box(0, -0.27, z, 9, 0.5, 7, shadow)
    for (let j = -8; j <= 8; j++)
      for (let k = 0; k < 14; k++) {
        const edge = Math.abs(j) === 8 || k === 0 || k === 13
        const c = edge ? accent : pick([0xe9c597, 0xffdfa5, 0xf7d6a3, stone])
        box(j * 0.5, 0, z + k * 0.5 - 3.25, 0.484, 0.08, 0.484, c)
      }
    for (let j = 0; j < 16; j++) {
      const a = (tau * j) / 16
      box(
        0.95 * Math.cos(a),
        0.052,
        z + 0.95 * Math.sin(a),
        0.25,
        0.02,
        0.25,
        j % 2 ? accent : dark,
        0,
        pi / 4 + a,
      )
    }
    cyl(0, 0.054, z, 0.61, 0.025, accent, 8)
    box(0, 0.075, z, 0.62, 0.02, 0.62, ivory, 0, pi / 4)
    box(0, 0.092, z, 0.32, 0.02, 0.32, accent)
    for (const side of [-1, 1]) {
      const x = side * 2.8
      box(side * 4.32, 1.5, z, 0.22, 3, 7, accent)
      for (let y of [0.29, 1.33, 2.88]) box(side * 4.18, y, z, 0.13, 0.15, 7, stone)
      for (let j = -1; j <= 1; j++) {
        box(side * 4.17, 2.1, z + 2 * j, 0.14, 1.18, 1.74, trim)
        box(side * 4.15, 2.1, z + 2 * j, 0.15, 1.06, 1.62, accent)
        box(side * 4.13, 2.1, z + 2 * j, 0.16, 0.33, 0.33, ivory, 0, 0, pi / 4)
      }
      box(x, 0.68, z - 3.5, 2.96, 1.34, 0.25, accent)
      box(x, 1.37, z - 3.5, 3.04, 0.19, 0.36, stone)

      for (let j = 0; j < 5; j++)
        box(side * (1.95 + j * 0.44), 1.02, z - 3.35, 0.26, 0.26, 0.039, stone, pi / 4)
      if (i === 0) {
        box(x, 0.57, z, 1.55, 0.18, 4.82, wood)
        for (let j = -1; j <= 1; j++) {
          box(x, 0.33, z + 2 * j, 1.28, 0.61, 0.16, wood)
          box(side * 3.51, 2.19, z + 1.45 * j, 1.11, 0.1, 0.13, wood)
          const linen = pick([stone, jade, brick, ivory])
          box(side * 3.14, 1.53, z + 1.45 * j, 0.16, 1.35, 0.91, linen)
          box(side * 3.13, 1.02, z + 1.45 * j, 0.18, 0.08, 0.94, gold)
          box(side * 2.34, 0.71, z + 1.45 * j, 0.56, 0.14, 0.77, ivory)
        }
      } else if (i === 2) {
        for (let j of [-1, 1]) {
          box(x, 0.4, z + j * 1.91, 1.49, 0.78, 0.95, trim)
          box(x, 0.83, z + j * 1.91, 1.62, 0.15, 1.06, stone)
          vase(x, 0.92, z + j * 1.91, 0.28, jade)
          vase(x - side * 0.36, 0.92, z + j * 1.91 + 0.2, 0.18, brick)
        }
        cyl(x, 0.44, z, 0.49, 0.86, shadow, 10, 0.68)
        cyl(x, 0.91, z, 0.56, 0.28, 0x88492f, 12, 1.36)
        for (let j = -2; j <= 2; j++)
          rock(x + j * 0.19, 1.1, z + Math.sin(j) * 0.22, 0.19, 0.19, 0.19, j % 2 ? red : gold)
      } else {
        const water = i === 1 ? 0x187baa : 0xc48c57
        const base = i === 1 ? 0.12 : 0.71
        box(x, base / 2, z, 2.54, base, 4.87, trim)
        box(x, base, z, 2.52, 0.08, 4.86, water)
        for (let j of [-1, 1]) {
          box(x + 1.22 * j, base + 0.07, z, 0.24, 0.25, 5.15, stone)
          box(x, base + 0.07, z + j * 2.42, 2.2, 0.25, 0.31, stone)
        }
        for (let j = 0; j < 29; j++)
          box(
            x + rand() * 1.39 - 0.7,
            base + 0.05,
            z + rand() * 4.34 - 2.17,
            0.1 + rand() * 0.6,
            0.014,
            0.047,
            pick(i === 1 ? [0x96e4da, 0x4599a6, ivory] : [0xffcc83, ivory, trim]),
          )
        cyl(x, 1.09, z - 2.49, 0.22, 0.52, gold)
      }
    }
  }
  box(0, 1.4, -24.8, 8.5, 2.85, 0.4, red)
  for (let j = -2; j <= 2; j++) box(j * 1.6, 1.8, -24.48, 0.96, 0.96, 0.14, 0xffcd68, pi / 4)
  box(0, 0.06, 3.52, 8.5, 0.12, 0.35, stone)
  const shell = batch(scene)
  shell.castShadow = false
  const mist = surface((ctx, n) => {
    const g = ctx.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2)
    g.addColorStop(0, '#fff6de')
    g.addColorStop(1, '#fff6de00')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, n, n)
  })
  const steam = new T.Group()
  scene.add(steam)
  for (const x of [-2.7, -1.69, 1.69, 2.7])
    for (let j = 0; j < 8; j++) {
      const puff = new T.Sprite(
        new T.SpriteMaterial({ map: mist, color: 0xfff4d9, transparent: true, depthWrite: false }),
      )
      puff.position.set(x + rand() - 0.5, 1, -23 + j * 0.54)
      steam.add(puff)
    }
  return steam
}
// Barrel vault in independent bays. Cut the near bay back to its spring line.
export function vaults(scene) {
  const wing = new T.Group()
  scene.add(wing)
  wing.position.x = 85
  scene = wing
  const bays = [],
    guests = [],
    lights = []
  for (let i = 0; i < 4; i++) {
    const z = bathOrigin.z - i * 7,
      accent = [0x883b28, 0x096478, 0xd88327, 0xa2321b][i]
    const group = new T.Group()
    scene.add(group)
    for (let side of [-1, 1]) {
      for (let j = -5; j <= 5; j++) {
        const a = (j * pi) / 11
        box(
          side * 8.54 + 3.52 * Math.sin(a),
          5.8 + 3.52 * Math.cos(a),
          3.26,
          1.06,
          0.61,
          0.86,
          j % 2 ? trim : stone,
          -a,
        )
      }
      column(side * 12, 3.32, 0.11, 6, 0.52)
      box(side * 8.6, 9.34, 0, 7.9, 0.36, 7, accent)
      box(side * 8.6, 9.01, 0, 7.96, 0.37, 7, trim)
      column(side * 4.55, 3.32, 0.12, 6.4, 0.48)
      for (let j = 0; j < 4; j++) cyl(side * 4.55, 0.98 + j * 0.32, 3.32, 0.51, 0.12, accent)
      box(side * 4.55, 6.49, 0, 1.28, 0.34, 7, trim)
      box(side * 4.55, 6.74, 0, 1.52, 0.15, 7, ivory)
      for (let k = -2; k <= 2; k++) box(side * 4.55, 6.26, k * 1.34, 0.21, 0.25, 0.24, gold)
    }
    // Radiating brick courses, painted coffers and a central band of daylight.
    for (let j = -12; j <= 12; j++) {
      const a = (j * Math.PI) / 25
      const voussoir = (r, t, w, h, d, c) => box(r * Math.sin(a), 6.65 + r * Math.cos(a), t, w, h, d, c, -a)
      voussoir(4.66, 0, 0.613, 0.42, 7, j % 2 ? stone : ivory)
      voussoir(4.59, 3.34, 0.574, 0.7, 0.42, j % 2 ? stone : trim)
      voussoir(4.52, 3.59, 0.34, 0.31, 0.12, j % 2 ? accent : gold)
      voussoir(4.46, -3.22, 0.58, 0.57, 0.68, j % 2 ? trim : ivory)
      for (const t of [-1.84, 0.29, 2.42]) {
        voussoir(4.398, t, 0.49, 0.11, 1.89, j === 0 ? gold : accent)
        voussoir(4.33, t, 0.35, 0.052, 1.54, j === 0 ? ivory : trim)
        voussoir(4.295, t, 0.18, 0.04, 0.19, gold)
      }
    }
    batch(group, 0, 0, z).castShadow = false
    bays.push({ group, z })
    for (const side of [-1, 1]) {
      for (let j = -1; j <= 1; j++) {
        if ((j === side && i !== 1) || (!j && i === 2)) continue
        const a = person(i === 0 ? (j ? 'porter' : 'citizen') : j ? 'arena' : side > 0 ? 'fuller' : 'citizen')
        const x = side * (i === 0 ? 5.7 : i === 2 ? 5.53 : 5.51 + Math.abs(j) * 1.24)
        const y = i === 1 ? -0.9 : i === 3 ? -0.18 : 0.14
        a.g.position.set(x, y, z + j * 1.41)
        a.g.rotation.y = -side * (1.35 + j * 0.58)
        scene.add(a.g)
        guests.push({ a, y, i, j })
      }
    }
    const shaft = new T.Mesh(
      new T.CylinderGeometry(0.42, 1.62, 10, 16, 1, true),
      new T.MeshBasicMaterial({
        color: 0xffedac,
        transparent: true,
        opacity: 0.104,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    )
    shaft.rotation.z = -0.29
    shaft.position.set(-0.55, 5, z)
    scene.add(shaft)
    lights.push(shaft)
    if (i >= 2) {
      const lamp = new T.Sprite(
        new T.SpriteMaterial({
          map: shade,
          color: i === 2 ? 0xff9933 : 0xff6e30,
          transparent: true,
          opacity: 0.19,
          blending: T.AdditiveBlending,
          depthWrite: false,
        }),
      )
      lamp.scale.set(16, 7, 1)
      lamp.position.set(0, 2.1, z)
      scene.add(lamp)
      lights.push(lamp)
    }
  }
  for (const side of [-1, 1]) {
    box(side * 8.49, 7.55, 11.28, 8.22, 9.1, 0.23, 0x8c3422)
    for (let n = 0; n < 4; n++) box(side * (5.61 + n * 1.98), 6.29, 11.48, 1.58, 4.86, 0.23, trim)
  }
  box(0, 16.9, 10.99, 29, 12, 0.22, 0xab6746)
  for (let j = -4; j <= 4; j++) {
    box(j * 3, 14.57, 11.17, 2.62, 6.5, 0.32, 0x215960)
    box(j * 3, 14.26, 11.36, 1.48, 1.48, 0.11, trim, pi / 4)
    box(j * 3, 14.26, 11.44, 1.21, 1.21, 0.1, 0x873322, pi / 4)
  }
  box(0, 11.23, 11.31, 29, 0.39, 0.5, stone)
  box(0, 10.97, 11.34, 29, 0.14, 0.52, gold)
  box(0, 6.38, 11.32, 8.12, 0.42, 0.34, gold)
  // Sunlit lunette above the hot bath.
  for (let j = -10; j <= 10; j++) {
    const h = Math.sqrt(14.4 - (j * 0.355) ** 2)
    box(j * 0.355, 6.45 + h / 2, 11.24, 0.328, h, 0.12, 0xffdf92)
    box(j * 0.355, 6.45 + h, 11.38, 0.35, 0.24, 0.19, gold)
  }
  const endWall = batch(scene)
  endWall.castShadow = false
  function animateBays(t, indoor, intercept) {
    endWall.visible = indoor
    for (const { group, z } of bays) {
      group.visible = indoor
    }
    for (const l of lights) l.visible = indoor
    for (const { a, y, i, j } of guests) {
      a.g.visible = indoor && !intercept(wing.position.x + a.g.position.x, a.g.position.z)
      if (!indoor) continue
      const f = t * 1.64 + i + j * 3 + a.g.position.x
      a.g.position.y = y + (i % 2 ? 0.065 * Math.sin(f) : 0)
      a.body.rotation.y = 0.32 * Math.sin(f * 0.42)
      a.limbs[0].rotation.x = -1.24 + Math.cos(f) * 0.66
      a.limbs[2].rotation.x = -1.04 + Math.sin(f) * 0.43
    }
  }
  animateBays.bays = [
    ...bays.map(({ group, z }) => ({ mesh: group.children[0], x: bathOrigin.x, z, w: 26, d: 7, bay: true })),
    { mesh: endWall, x: bathOrigin.x, z: bathOrigin.z - 24, w: 29, d: 1, bay: true },
  ]
  return animateBays
}

