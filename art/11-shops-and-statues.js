function theatre(g, scene, cut, picks) {
  for (let section = 0; section < 9; section++) {
    // The orchestra opens to the east. Each tier is made of individual stone wedges.
    for (let i = 0; i < 26; i++) {
      const r = 12.45 + i,
        h = 0.73 + i * 0.7
      for (let j = section * 6; j < (section + 1) * 6; j++) {
        const a = pi * ((j + 0.5) / 54 - 0.5)
        const x = 4 - r * Math.cos(a),
          z = r * Math.sin(a)
        box(x, h / 2, z, 1.04, h, r * 0.059, j % 9 === 4 ? trim : i % 4 === 0 ? ivory : stone, 0, a)
        if (j % 9 !== 4 && rand() < 0.23) {
          cyl(x, h + 0.46, z, 0.39, 0.9, pick([wine, stone, brick, ivory, 0x367371]), 7, 0.72)
          rock(x, h + 1.16, z, 0.29, 0.32, 0.29, j % 3 ? 0xc57b56 : 0x975032)
          rock(x, h + 1.34, z, 0.316, 0.22, 0.32, j % 4 ? dark : wood)
          for (const side of [-1, 1]) {
            const u = x + side * 0.34 * Math.sin(a),
              v = z + side * 0.34 * Math.cos(a)
            cyl(u, h + 0.61, v, 0.096, 0.44, 0xb26b42, 6)
          }
        }
      }
    }
    for (let i = 0; i <= 24; i++) {
      if (Math.min(8, Math.floor((i * 9) / 24)) !== section) continue
      const a = pi * (i / 24 - 0.5)
      const x = 4 - 37 * Math.cos(a),
        z = 37 * Math.sin(a)
      column(x, z, 18.2, 6, 0.39)
      box(x, 24.35, z, 3, 0.5, 5.1, brick, 0, a)
    }
    if (section === 4) {
      for (let i = -2; i <= 2; i++) column(-31, i * 2, 16.83, 11.77, 0.52)
      box(-32, 29, 0, 10, 0.86, 12, ivory)
      box(-32, 30, 0, 11, 1.2, 13, brick)
    }
    const bank = new T.Group()
    bank.position.copy(g.position)
    scene.add(bank)
    const bowl = batch(bank)
    bowl.geometry.scale(0.57, 0.77, 0.62)
    bowl.name = 'theatre'
    picks.push(bowl)
    bowl.geometry.computeBoundingBox()
    const bounds = bowl.geometry.boundingBox,
      center = bounds.getCenter(new T.Vector3()).add(g.position),
      size = bounds.getSize(new T.Vector3())
    cut.push({
      g: bank,
      k: 'theatre',
      x: center.x,
      z: center.z,
      w: size.x,
      d: size.z,
      h: size.y,
      mesh: bowl,
      shade: spot(scene, center.x, center.z, size.x, size.z),
    })
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const z = side * (10 + i * 6)
      column(13, z, 0, 12, 0.75)
      box(13, 12, z, 4, 0.7, 6.2, ivory)
      box(13, 12.65, z, 4.5, 0.6, 6.2, brick)
    }
  }
  box(21, 0.85, 0, 9, 1.7, 66, wood)
  box(24, 8, 0, 1, 16, 66, wine)
  for (let i = -7; i <= 7; i++) {
    column(19, i * 4.35, 1.7, 10, 0.59)
    column(20, i * 4.35, 12, 5, 0.36)
  }
  for (const y of [12, 17.3]) box(21, y, 0, 8, 0.62, 67, stone)
  const stage = new T.Group()
  stage.position.copy(g.position)
  scene.add(stage)
  const mesh = batch(stage)
  mesh.geometry.scale(0.57, 0.77, 0.62)
  cut.push({
    g: stage,
    k: 'stage',
    x: g.position.x + 12,
    z: g.position.z,
    w: 12,
    d: 42,
    h: 18,
    mesh,
    shade: spot(scene, g.position.x + 12, g.position.z, 10, 42),
  })
}
let casting = null, stallsSet = 0
const keepers = (shop) => (casting ??= castShops(allShops)).get(shop) ?? 0
// `rooms`: only what is inside (the house round it is drawn by houses-view.js). It is the room's hull: what the lens keeps out of,
// and the numbers the baked pieces go by. What is seen of it is drawn by room-kit.js while he is in it.
function taberna(g, shop, scene, cut, picks, rooms = false) {
  const { x, z, w, d, item } = shop
  const accent = { bread: brick, olives: 0x43775a, fish: 0x236583, herbs: wine }[item]
  const temple = shop.name === 'Temple',
    inn = shop.name === 'Tavern',
    flats = shop.name === 'Insula'
  const tint = accent ?? (temple ? wine : inn ? brick : flats ? 0x37636a : 0x325666)
  const front = new T.Group()
  front.position.copy(g.position)
  front.rotation.y = g.rotation.y
  scene.add(front)
  const base = flats ? 16.16 : 10.16
  const floors = plain(x) > 57 && plain(z) < 42 && !temple ? (flats ? 1 : 2) : 0
  if (!rooms) facade()
  // Street facade, awning and living quarters lift away at the threshold.
  function facade() {
  for (const side of [-1, 1]) {
    column(side * 2.34, d / 2 + 0.3, 0, 4.65, 0.31)
    vase(side * 3.23, 0, d / 2 + 0.56, 0.52)
  }
  box(0, 7.4, 0, w, 5.4, d, stone)
  for (const y of [4.7, 5.1, 10]) box(0, y, 0, w + 0.45, 0.23, d + 0.45, trim)
  for (let i = -2; i <= 2; i++) {
    box(2 * i, 7.55, d / 2, 0.96, 1.9, 0.1, dark)
    box(2 * i, 6.52, d / 2 + 0.11, 1.4, 0.16, 0.5, ivory)
    for (const side of [-1, 1]) box(i * 2 + side * 0.61, 7.55, d / 2 + 0.18, 0.34, 1.92, 0.22, wood)
  }
  // B24: the sides and back were bare plaster. Shuttered windows, a string course and a painted foot all round.
  for (const side of [-1, 1]) {
    for (let i = -1; i <= 1; i++) {
      box(side * (w / 2 + 0.02), 7.55, i * d * 0.29, 0.1, 1.7, 0.9, dark)
      box(side * (w / 2 + 0.1), 6.6, i * d * 0.29, 0.34, 0.16, 1.3, ivory)
      box(side * (w / 2 + 0.1), 7.55, i * d * 0.29 + (i || 1) * 0.62, 0.16, 1.74, 0.34, wood)
    }
    box(side * w * 0.27, 7.55, -d / 2 - 0.02, 0.96, 1.7, 0.1, dark)
    box(side * w * 0.27, 6.6, -d / 2 - 0.1, 1.4, 0.16, 0.34, ivory)
    for (const j of [-1, 1]) box(side * w * 0.27 + j * 0.62, 7.55, -d / 2 - 0.1, 0.34, 1.74, 0.16, wood)
  }
  if (temple) {
    for (const side of [-1, 1]) {
      column(side * 2.65, d / 2 + 0.81, 0, 9.4, 0.42)
      box(side * w * 0.25, 10.96, d / 2 + 0.77, w * 0.58, 0.38, 1, ivory, -side * 0.36)
    }
    box(0, 9.66, d / 2 + 0.75, w + 1, 0.56, 1.38, ivory)
    cyl(0, 10.76, d / 2 + 0.69, 0.68, 0.21, gold, 12, 1, 0, 0, pi / 2)
  } else if (flats) {
    box(0, 13, 0, w, 6, d, 0xe6ae78)
    for (let j = -2; j <= 2; j++) box(j * 1.63, 13, d / 2, 0.82, 1.8, 0.15, wood)
    box(0, 11.86, d / 2 + 0.68, w, 0.2, 1.65, wood)
    for (let i = 0; i < 13; i++) box(((i - 6) * w) / 13, 12.44, d / 2 + 1.42, 0.1, 1.17, 0.16, wood)
    box(0, 13, d / 2 + 1.42, w, 0.12, 0.16, wood)
  } else if (!item && !inn) {
    for (const side of [-1, 1]) flag(front, side * 3.1, 6.92, d / 2 + 0.53, 1.7, 3.25)
  } else
    for (let j = -4; j <= 4; j++) {
      const color = j % 2 ? ivory : tint
      box(j * 0.69, 4.33, d / 2 + 0.95, 0.7, 0.14, 2, color, 0, 0, 0.24)
      box(j * 0.69, 3.88, d / 2 + 1.91, 0.7, 0.52, 0.12, color)
    }
  sign(front, { INSVLA: 'FELICVLA', DOMVS: 'SALVE LVCRVM', AEDES: 'LARIBVS SACR' }[shop.sign] || shop.sign, 0, 5.81, d / 2 + 0.26, 4.6, 1.03)
  if (flats || inn || shop.item === 'herbs') {
    const lineY = flats ? 11.28 : 8.14
    for (let j = -3; j <= 3; j++) {
      const y = lineY + 0.048 * j * j
      box(j, y, d / 2 + 1.76, 1.05, 0.044, 0.05, wood, j * 0.09)
      if (j % 2) {
        const dye = j === -3 ? ivory : j === 1 ? wine : j === 3 ? 0xe29934 : 0x3c888b
        box(j, y - 0.67, d / 2 + 1.76, 0.97, 1.34, 0.064, dye, 0, 0, 0.07 * j)
        box(j, y - 1.17, d / 2 + 1.8, 0.99, 0.12, 0.12, trim, 0, 0, 0.07 * j)
      }
    }
  }
  for (let level = 0; level < floors; level++) {
    const h = base + level * 3.86
    box(0, h + 1.9, 0.36, w + 0.48, 3.87, d + 0.74, level ? 0xc08662 : 0xad6544)
    box(0, h + 0.16, 0.87, w + 0.82, 0.32, d + 1.9, wood)
    for (let j = -2; j <= 2; j++) {
      box(j * 1.85, h + 1.89, d / 2 + 0.77, 0.9, 1.64, 0.14, dark)
      box(j * 1.85, h + 1.12, d / 2 + 0.92, 1.24, 0.13, 0.52, trim)
    }
  }
  roof(w + 1, d + 2, base + floors * 3.86)
  const outside = batch(front)
  outside.userData.shop = shop
  picks.push(outside)
  }
  // The shop's inhabited floor has its own ceiling and door jambs.
  for (const side of [-1, 1]) {
    const from = (shop.bay || 0) + side * 2, to = (side * w) / 2, u = shop.bay ? (from + to) / 2 : side * (w / 4 + 1), wide = shop.bay ? Math.max(0.05, Math.abs(to - from)) : w / 2 - 2
    box(u, 2.35, d / 2, wide, 4.7, 0.62, stone)
    box(u, 0.65, d / 2, wide, 1.3, 0.66, tint)
  }
  box(0, 4.75, 0, w, 0.24, d, stone)
  for (let i = -1; i <= 1; i++) box(0, 4.55, i * d * 0.34, w, 0.25, 0.24, wood)
  const mesh = batch(front)
  mesh.userData.shop = shop
  picks.push(mesh)
  const yaw = shop.yaw || 0
  cut.push({
    g: front,
    k: 'taberna',
    mesh,
    door: true,
    x,
    z,
    w,
    d,
    yaw,
    h: base + 3 + floors * 3.86,
    shade: rooms ? { visible: true } : spot(scene, x + Math.sin(yaw) * (d / 2), z + Math.cos(yaw) * (d / 2), w, 1, yaw),
  })
  for (const side of [-1, 1]) {
    box((side * w) / 2, 2.4, 0, 0.48, 4.8, d, stone)
    box((side * w) / 2, 0.84, 0, 0.54, 1.68, d, tint)
  }
  box(0, 2.4, -d / 2, w, 4.8, 0.6, tint)
  box(0, 0.02, 0, w, 0.093, d, ivory)
  if (!item) {
    for (let j = -3; j <= 3; j++) box(j, 0.083, 1, 0.55, 0.03, 0.55, tint, 0, pi / 4)
    if (temple) {
      for (const side of [-1, 1]) {
        column(side * 3, -2.92, 0, 4.4, 0.37)
        vase(side * 2.4, 0, -2.54, 0.56)
      }
      box(0, 0.68, -2.95, 2.4, 1.36, 1.45, stone)
      box(0, 1.4, -2.95, 2.7, 0.2, 1.72, gold)
      statue(0, 1.5, -2.95, 2.5, ivory) // the god of the house, not a pawn
    } else {
      for (const side of [-1, 1]) {
        box(side * 2.54, 0.46, -2.95, 2.64, 0.92, 1.48, wood)
        box(side * 2.54, 0.98, -2.95, 2.79, 0.22, 1.58, inn ? trim : flats ? ivory : wine)
        if (inn) for (let j = -1; j < 2; j++) vase(side * 2.54 + j * 0.79, 1.1, -2.95, 0.31)
        else rock(side * 3.4, 1.19, -2.95, 0.54, 0.31, 0.66, stone)
      }
      if (!flats && !inn) {
        box(0, 0.13, -3, 1.94, 0.25, 1.7, trim)
        box(0, 0.26, -3, 1.7, 0.04, 1.46, 0x37a6a6)
      }
    }
  } else {
    box(0, 0.62, -2.8, w - 1, 1.24, 1.5, tint)
    box(0, 1.25, -2.8, w - 0.84, 0.23, 1.68, stone)
    for (let j = -4; j <= 4; j++) {
      if (item === 'bread') rock(j, 1.55, -2.62, 0.47, 0.23, 0.42, 0xdf9447)
      else if (item === 'fish') rock(j, 1.49, -2.71, 0.32, 0.16, 0.57, 0x78a5ad, 0, 0.35)
      else vase(j, 1.36, -2.7, 0.36, j % 2 ? brick : trim)
      box(j, 0.077, 1, 0.51, 0.012, 0.51, tint, 0, pi / 4)
    }
  }
  if (item === 'bread') {
    box(2.1, 1.69, -4.1, 2.6, 3.1, 1.2, brick)
    rock(2.1, 1.92, -3.45, 0.81, 0.89, 0.23, dark)
    for (let i = 0; i < 4; i++)
      rock(1.66 + i * 0.29, 1.67, -3.19, 0.18, 0.23 + i * 0.061, 0.22, i % 2 ? gold : red)
  }
  if (inn || flats || (!item && !temple)) {
    for (const x of [-3.4, 3.4]) {
      cyl(x, 0.41, 0.52, 0.51, 0.8, wood)
      cyl(x, 0.87, 0.52, 0.85, 0.15, trim)
      vase(x, 0.96, 0.52, 0.26, brick)
      box(x - 0.36, 0.975, 0.75, 0.39, 0.06, 0.36, ivory)
    }
  }
  const rear = batch(g)
  sign(g, shop.sign, 0, 3.66, -d / 2 + 0.35, 3.65, 0.84)
  const was = temple ? 'priest' : inn ? 'vendor' : flats ? 'fuller' : item ? 'citizen' : 'eques'
  const clerk = streetOn() && !temple ? keeper(shop.name, false, keepers(shop), was) : local(was)
  clerk.g.position.set(item ? -2.15 : 1.42, item ? 0.26 : 0.06, item ? -3.88 : -1.45)
  clerk.g.rotation.y = 0.46
  g.add(clerk.g)
  clerk.g.position.y = item ? 0.7 : 0.09
  clerk.g.position.z = item ? -3.46 : -1.72
  workers.push({ a: clerk, x, z, job: shop.name })
  // Body and limb nodes are addressed by name when cloning the template.
  clerk.body.name = 'torso'
  clerk.limbs.forEach((l, i) => (l.name = 'hand' + i))
  clerk.g.userData.person = shop.name
  if (inn || flats) {
    const guest = streetOn() ? keeper(shop.name, true, keepers(shop), inn ? 'veteran' : 'citizen') : local(inn ? 'veteran' : 'citizen')
    guest.g.position.set(-2.36, 0.08, 0.64)
    guest.g.rotation.y = -1.63
    g.add(guest.g)
    // (Known as somebody, and by his parts, like the keeper: his doubles used to be left out, stiff and with no ground under them.)
    guest.body.name = 'torso'
    guest.limbs.forEach((l, i) => (l.name = 'hand' + i))
    guest.g.userData.person = 'guest'
    workers.push({ a: guest, x, z, job: 'guest' })
  }
  if ((flats || inn) && !rooms) {
    sign(front, 'SATIS', -3, 2.12, d / 2 + 0.35, 1.51, 0.61, true)
    chalk.push(front.children.at(-1))
  }
  rear.userData.shop = shop
  picks.push(rear)
  cut.push({ g, k: 'taberna', x, z, w, d, yaw, h: 5, mesh: rear, shade: rooms ? { visible: true } : spot(scene, x, z, w, d, yaw), shell: true })
}
// Bronze dedicants, painted cult statues and gilded figures against the sky.
let statues = 0
function statue(x, y, z, h, c = 0x458171) {
  const n = h / 4
  const bead = (a, b, d, w, l, r, t, roll = 0) =>
    rock(x + a * n, y + b * n, z + d * n, w * n, l * n, r * n, t, roll)
  const slab = (a, b, d, w, l, r, t, roll = 0) =>
    box(x + a * n, y + b * n, z + d * n, w * n, l * n, r * n, t, roll)
  slab(0, 0.11, 0, 1.65, 0.22, 1.18, trim)
  slab(0, 0.25, 0, 1.35, 0.13, 1.09, gold)
  cyl(x, y + 1.04 * n, z, 0.64 * n, 1.47 * n, c, 9, 0.66)
  for (let i = -2; i <= 2; i++) slab(i * 0.197, 1, 0.51, 0.074, 1.22, 0.09, i ? c : gold, i * 0.059)
  bead(0, 2.17, 0, 0.64, 0.78, 0.44, c)
  slab(0, 2.22, 0.41, 1.26, 0.22, 0.15, c === gold ? red : gold, 0.66)
  bead(0, 3.23, 0, 0.38, 0.53, 0.37, c)
  bead(0, 3.58, -0.04, 0.46, 0.32, 0.405, c)
  slab(0, 3.49, 0.12, 0.84, 0.1, 0.67, gold)
  bead(0, 3.19, 0.37, 0.08, 0.12, 0.1, c)
  // B22: the same spear-carrier stood everywhere. Four poses, in turn round the city.
  // The great cult statues are gods, never a small winged Victory.
  const pose = h >= 4.5 ? [0, 3, 1][statues++ % 3] : statues++ % 4
  if (pose === 1) {
    // An orator in a toga: one arm raised, a scroll in the other hand.
    bead(0.8, 2.75, 0.1, 0.2, 0.6, 0.2, c, -0.75)
    bead(1.12, 3.25, 0.16, 0.15, 0.3, 0.15, c, -0.4)
    bead(-0.76, 2.2, 0.1, 0.22, 0.55, 0.22, c, -0.35)
    slab(-0.86, 1.78, 0.42, 0.14, 0.5, 0.14, gold, 0.5)
    slab(-0.2, 1.7, 0.4, 0.24, 1.9, 0.18, c, -0.45)
    return
  }
  if (pose === 2) {
    // Victory: two folded wings that rise behind the shoulders, and a wreath held out in one hand.
    for (const side of [-1, 1]) {
      bead(side * 0.62, 2.7, -0.42, 0.34, 0.95, 0.16, c, -side * 0.32)
      bead(side * 0.8, 2.15, -0.46, 0.28, 1.15, 0.13, c, -side * 0.12)
      bead(side * 0.6, 3.3, -0.4, 0.24, 0.4, 0.13, gold, -side * 0.5)
    }
    bead(-0.72, 2.2, 0.1, 0.2, 0.55, 0.2, c, -0.35)
    bead(0.78, 2.62, 0.16, 0.2, 0.55, 0.2, c, -0.8)
    for (let i = 0; i < 10; i++) bead(1.12 + Math.cos(i * 0.628) * 0.27, 3.12 + Math.sin(i * 0.628) * 0.27, 0.22, 0.13, 0.13, 0.1, gold)
    return
  }
  if (pose === 3) {
    // A god at ease: a cloak over the shoulder, a bowl in one hand, a short sceptre in the other.
    bead(0.74, 2.2, 0.08, 0.22, 0.58, 0.22, c, 0.5)
    slab(0.98, 1.72, 0.3, 0.08, 1.25, 0.08, gold, 0.2)
    bead(-0.74, 2.24, 0.1, 0.22, 0.5, 0.22, c, -0.55)
    bead(-0.96, 1.94, 0.42, 0.28, 0.1, 0.28, gold)
    slab(-0.42, 1.9, -0.3, 0.7, 2.1, 0.16, c === gold ? red : gold, 0.12)
    return
  }
  for (const side of [-1, 1]) {
    bead(side * 0.73, 2.32, 0, 0.23, 0.56, 0.22, c, side * 0.61)
    bead(side * 0.98, side > 0 ? 2.75 : 1.81, 0.06, 0.18, 0.54, 0.19, c, -0.21)
  }
  slab(1.08, 2.03, 0.08, 0.06, 3.71, 0.06, gold)
  bead(1.08, 3.93, 0.08, 0.135, 0.27, 0.135, gold)
}
