  // Round 13: drill phalerae, bronze discs on a leather harness over the chest.
  if (kit.cape === 'phalerae') {
    const z = plate ? 0.462 : 0.37
    if (!plate) for (const s of [-1, 1]) box(s * 0.16, 1.28, 0.33, 0.05, 0.5, 0.04, 0x5d2621, s * 0.35)
    for (const [x, y] of [[-0.15, 1.36], [0.15, 1.36], [0, 1.22], [-0.13, 1.08], [0.13, 1.08]]) {
      cyl(x, y, z, 0.07, 0.03, gold, 10, 1, 0, 0, pi / 2)
      cyl(x, y, z + 0.015, 0.035, 0.02, 0xc28339, 8, 1, 0, 0, pi / 2)
    }
  }
  if (kit.cape === 'cingulum') {
    cyl(0, 0.937, 0, 0.402, 0.178, 0x5d2621)
    for (let j = -3; j <= 3; j++) {
      box(j * 0.114, 0.933, 0.422 - j * j * 0.018, 0.092, 0.119, 0.061, gold)
      if (Math.abs(j) < 3) {
        box(j * 0.091, 0.689, 0.449 - j * j * 0.012, 0.077, 0.387, 0.065, wood)
        for (let k = 0; k < 3; k++)
          box(j * 0.091, 0.555 + k * 0.127, 0.486 - j * j * 0.012, 0.049, 0.046, 0.028, gold)
      }
    }
  }
  batch(body)
  let head
  if (flex) {
    pos = headPos
    colors = headColors
    for (let i = 1; i < pos.length; i += 3) pos[i] -= 1.52
    head = batch(body, 0, 1.52, 0)
    head.name = 'head'
  }
  if (kit.weapon === 'gladius' || kit.weapon === 'fulmen') {
    // Empty leather scabbard, suspended at the right hip with a brass chape.
    box(0, 0, -0.51, 0.105, 0.177, 1.02, 0x692e22)
    for (const z of [-0.03, -0.24, -0.91, -1.01]) box(0, 0, z, 0.135, 0.196, 0.058, gold)
    const sheath = batch(body, -0.524, 0.97, 0.06)
    sheath.name = 'scabbard'
    if (kit.weapon === 'gladius') {
      sheath.position.set(-0.394, 0.98, -0.052)
      sheath.scale.set(0.81, 0.86, 0.84)
      sheath.rotation.x = -1.35
    } else sheath.rotation.x = -0.72
  }
  let mantle
  if (main && shroud) {
    // A continuous pleated sheet. Split only the lower edge, with torn notches
    // of varying depths between the folds. Heights are measured from the ground.
    const hem = [0.52, 0.462, 0.481, 0.368, 0.324, 0.388, 0.415, 0.289, 0.246, 0.284, 0.386, 0.465, 0.418, 0.543, 0.582]
    const tears = { 2: 0.69, 5: 0.57, 7: 0.45, 10: 0.681, 13: 0.64 }
    const fold = (i, y) => {
      const u = (i - 7) / 7
      const drop = 1.48 - y
      // Tuck the top edge inside the collar even when the hood is unequipped.
      if (drop === 0) return [0.33 * u, 0, 0.143 + 0.082 * u * u]
      const ridge = i % 2 ? 0.016 : -0.018
      return [u * (0.392 + 0.127 * drop) + 0.036 * drop * drop, -drop,
        0.107 * u * u + ridge + 0.032 - 0.142 * drop]
    }
    const wool = new T.Color()
    function panel(a, b, c) {
      pos.push(...a, ...b, ...c)
      for (let i = 0; i < 3; i++) colors.push(wool.r, wool.g, wool.b)
    }
    for (let i = 0; i < hem.length - 1; i++) {
      wool.set(i % 2 ? 0xcddaf0 : 0xadbcd8)
      let left = fold(i, 1.48), right = fold(i + 1, 1.48)
      for (const y of [1.34, 0.79]) {
        const a = fold(i, y), b = fold(i + 1, y)
        panel(left, right, a)
        panel(a, right, b)
        left = a
        right = b
      }
      const a = fold(i, hem[i]), b = fold(i + 1, hem[i + 1])
      const l = tears[i] ? fold(i, tears[i]) : a
      const r = tears[i + 1] ? fold(i + 1, tears[i + 1]) : b
      panel(left, right, l)
      panel(l, right, r)
      if (tears[i]) {
        a[0] += 0.015
        panel(l, r, a)
      }
      if (tears[i + 1]) {
        b[0] -= 0.016
        panel(l, r, b)
      }
    }
    mantle = batch(body, 0, 1.48, -0.41)
  } else if (main && !kit.bare && (!plate || cloak || woven)) { // (bare: nothing on his back, in the water)
    const colour = woven ? (kit.cape === 'clinker' ? 0x321831 : 0x772670) : sash,
      h = woven ? 1.284 : 1.051
    if (own) lucius.cape(draw, colour, gold, h, woven ? { stripe: kit.cape === 'clinker' ? 0xff6413 : 0xba5599, border: gold } : { stripe: 0x549895 })
    else for (let j = -3; j <= 3; j++) {
      const z = 0.011 * j * j
      box(0.121 * j, -h * 0.5, z, 0.13, h, 0.09, colour)
      box(0.121 * j, 0.042 - h, z - 0.01, 0.128, 0.055, 0.094, gold)
      if (j % 2)
        box(0.121 * j, -h * 0.5, z - 0.05, 0.048, h - 0.16, 0.054, woven ? (kit.cape === 'clinker' ? 0xff6413 : 0xba5599) : 0x549895)
    }
    if (woven) {
      if (!own) for (const side of [-1, 1]) box(side * 0.41, -h * 0.5, 0.04, 0.048, h, 0.06, gold)
      box(0, -0.41, -0.11, 0.26, 0.26, 0.044, gold, 0, 0, pi / 4)
      box(0, -0.41, -0.14, 0.14, 0.14, 0.044, wine, 0, 0, pi / 4)
    }
    mantle = batch(body, 0, 1.48, -0.41)
  }
  const limbs = [],
    joints = []
  let weapon, buckler
  for (let s of [-1, 1]) {
    if (own) lucius.upper(draw, skin, cloth, bare)
    else rock(0, -0.125, 0, 0.177, 0.212, 0.201, cloth), cyl(0, -0.247, 0, 0.129, 0.238, skin, 8)
    const arm = flex || kit.bearer === s ? batch(body, s * 0.467, 1.385, 0) : null
    const y = arm ? 0 : -0.345
    const wrap = { gloves: 0x55322a, indigo: 0x313785, prize: gold, linen: ivory }[kit.weapon]
    if (!flex && (id === 'gellia' || (clerk && s < 0))) {
      // Bend the forearms around the basket or tablet.
      cyl(0, y - 0.102, 0.153, 0.115, 0.409, skin, 8, 0.9, 0, 0, -1.03)
      rock(0, y - 0.196, clerk ? 0.293 : 0.382, 0.139, 0.129, 0.148, skin)
    } else if (own && !kit.hands) lucius.fore(draw, y, s, skin, wrap || wood, { fist: wrap })
    else {
      cyl(0, y - 0.114, 0, 0.119, 0.267, skin, 8, 0.96)
      cyl(0, y - 0.171, 0, 0.136, 0.157, kit.hands ? 0x8b492b : wrap || wood, 8)
      if (kit.hands) for (const yy of [-0.245, -0.086]) cyl(0, yy, 0, 0.144, 0.035, gold, 8)
      rock(0, y - 0.296, 0, 0.146, 0.144, 0.151, wrap || skin)
    }
    if (s < 0 && !kit.carry && (levy || id === 'hilarus' || id === 'septimus')) {
      const h = levy ? 2.48 : id === 'hilarus' ? 1.92 : 1.33
      const grip = y - 0.296
      const middle = h / 2 - 0.65
      // Extend just the butt of the sentry's spear down to the sandals.
      const drop = levy ? 0.071 : 0
      cyl(-0.062 - (middle - drop / 2) * 0.126, grip + middle - drop / 2, 0.104, 0.052, h + drop, wood, 7, 1, 0.126)
      const x = -0.062 - (h - 0.65) * 0.126
      if (levy) {
        cyl(x, grip + h - 0.68, 0.104, 0.071, 0.19, 0x646375, 6, 1, 0.126)
        cyl(x - 0.022, grip + h - 0.47, 0.104, 0.117, 0.34, 0xc3cdda, 5, 0, 0.126)
      } else rock(x, grip + h - 0.66, 0.104, 0.09, 0.132, 0.09, 0x603323)
    }
    if (s > 0 && levy) {
      // A coarser cut of the same bowed boards, turned out from the left fist.
      box(0.083, y - 0.27, 0.17, 0.09, 0.11, 0.36, wood, 0, 0.45)
      const start = pos.length
      scutum(0xd59a46, 4)
      rock(0.41, 0, 0, 0.157, 0.185, 0.19, 0xa9b7bf)
      const v = new T.Vector3(), axis = new T.Vector3(0, 1, 0)
      for (let i = start; i < pos.length; i += 3) {
        v.fromArray(pos, i).multiplyScalar(0.88).applyAxisAngle(axis, 0.45 - pi / 2)
        v.x += 0.06
        v.y += y - 0.225
        v.z += 0.115
        v.toArray(pos, i)
      }
    }
    if (s > 0 && id === 'septimus') {
      const lamp = y - 0.636
      box(0.105, lamp + 0.225, 0.065, 0.052, 0.244, 0.05, dark)
      cyl(0.105, lamp, 0.065, 0.158, 0.31, 0xffc54b, 6)
      for (const side of [-1, 1]) {
        cyl(0.105, lamp + side * 0.16, 0.065, 0.19, 0.071, 0x66382b, 6)
        box(0.105 + side * 0.136, lamp, 0.124, 0.046, 0.32, 0.061, dark)
      }
    }
    if (s < 0 && kit.ring === 'lemring') {
      cyl(0, y - 0.313, 0, 0.15, 0.07, 0x494956, 8)
      rock(-0.114, y - 0.314, 0.107, 0.074, 0.098, 0.068, 0x1b1521, -0.56)
    } else if (kit.ring && s < 0) {
      cyl(0, y - 0.313, 0, 0.149, 0.068, gold, 8)
      rock(-0.115, y - 0.313, 0.094, 0.078, 0.076, 0.077, kit.ring === 'eagle' ? 0x235c72 : red)
    }
    if (arm) {
      if (own) draw.ball(0, 0, 0, 0.116, 0.12, 0.122, skin, 8, 4) // his elbow
      else if (flex) rock(0, 0, 0, 0.133, 0.139, 0.132, skin)
      const hand = batch(arm, 0, -0.345, 0)
      joints[limbs.length] = hand
      if (s < 0) weapon = armament(kit.weapon, hand)
      if (s > 0 && kit.shield) buckler = shield(kit.shield, hand)
    }
    limbs.push(arm || batch(body, s * (stout ? 0.534 : 0.43), 1.38, 0))
    cyl(0, -0.155, 0, 0.135, 0.324, skin, 8)
    const thigh = flex ? batch(rig, s * 0.178, 0.66, 0) : null
    const k = flex ? 0 : -0.298
    const sandals = own && !kit.feet && !bare
    if (sandals) lucius.shin(draw, k, skin, dark, wood)
    const shoe = id === 'rex' ? 0xa93229 : id === 'mettius' ? 0x573223 : kit.feet ? wood : skin
    if (!sandals) cyl(0, k - 0.129, 0, 0.122, 0.268, shoe, 8), box(0, k - 0.251, 0.056, 0.257, 0.131, 0.398, shoe), box(0, k - 0.315, 0.061, 0.271, 0.064, 0.415, bare ? skin : dark) // (gladiators: bare feet)
    if (id === 'mettius') cyl(0, k - 0.026, 0, 0.154, 0.106, wood, 8)
    else if (id !== 'rex' && !bare && !sandals)
      for (const z of [0.046, 0.155]) box(0, k - 0.229, z, 0.269, 0.141, 0.055, kit.feet ? trim : wood)
    if (kit.feet) box(0, k - 0.279, 0.211, 0.267, 0.084, 0.129, 0x613427)
    if (kit.legs) {
      cyl(0, k - 0.065, 0, 0.151, 0.269, 0xba7931, 8)
      box(0, k - 0.068, 0.142, 0.074, 0.268, 0.053, gold)
      rock(0, k + 0.039, 0.09, 0.14, 0.144, 0.108, gold)
    }
    if (flex) {
      if (own) draw.ball(0, 0.01, 0.004, 0.128, 0.13, 0.134, skin, 8, 4) // his knee
      else rock(0, 0.017, 0.012, 0.139, 0.133, 0.142, skin)
      joints.push(batch(thigh, 0, -0.298, 0))
    }
    limbs.push(thigh || batch(g, s * 0.178, 0.66, 0))
  }
  // Static portraits and the vaults bake the rig before its first animated frame.
  if (main && weapon && ['pilum', 'gladius', 'pugio'].includes(kit.weapon)) {
    limbs[0].rotation.set(-0.3, 0, -0.19)
    joints[0].rotation.x = -0.42
    weapon.rotation.set(kit.weapon === 'pilum' ? -0.54 : 0.14, -0.22, 0)
  }
  if (main && buckler && kit.shield === 'scutum') {
    limbs[2].rotation.set(-0.52, 0, 0.11)
    joints[2].rotation.x = -0.67
    buckler.quaternion.copy(limbs[2].quaternion).multiply(joints[2].quaternion).invert()
      .multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), -1.21))
  }
  g.scale.setScalar(main || id === 'arena' ? 1 : 0.92)
  g.traverse((m) => (m.castShadow = false))
  stand(g).userData.figure = true // (somebody, not a building: tools/stream-bake.js leaves him alone)
  return { g, body, head, rig, limbs, joints, weapon, buckler, mantle, held: kit.weapon, main }
}

