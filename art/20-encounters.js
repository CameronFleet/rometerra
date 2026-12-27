// Small groups for chance encounters. The same set can be visited from any street.
export function tableaux(scene) {
  const stage = new T.Group()
  stage.visible = false
  scene.add(stage)
  const sets = []
  for (let i = 0; i < 6; i++) {
    const g = new T.Group()
    stage.add(g)
    const pale = 0xa3784a, both = [-1, 1], { sin, cos } = Math
    const wheel = (x, y, z, r, rx, rz) => { cyl(x, y, z, r, 0.07, dark, 12, 1, rz, 0, rx); cyl(x, y, z, r * 0.86, 0.09, wood, 12, 1, rz, 0, rx); cyl(x, y, z, r * 0.2, 0.2, trim, 7, 1, rz, 0, rx) }
    const bucket = (x, z, water) => { cyl(x, 0.16, z, 0.13, 0.32, wood, 8, 1.3); cyl(x, 0.2, z, 0.152, 0.04, dark, 8, 1.05); cyl(x, 0.325, z, 0.15, 0.01, water ? 0x4fb0c2 : dark, 8) }
    const flame = (x, y, z, s) => { cyl(x, y + 0.12 * s, z, 0.1 * s, 0.26 * s, 0xff8a24, 5, 0.1); cyl(x + 0.04 * s, y + 0.09 * s, z + 0.05 * s, 0.06 * s, 0.17 * s, 0xffd35a, 4, 0.1) }
    const sack = (x, y, z, a, c = 0xd9c08d) => { rock(x, y + 0.2, z, 0.3, 0.22, 0.26, c, 0, a); box(x, y + 0.43, z, 0.1, 0.1, 0.1, 0xc9a868, 0, a) }
    if (i === 0) { // the cart has gone down on one side; the grain has run out, a modius stands ready
      box(0, 0.5, -0.72, 1.5, 0.08, 0.95, wood, -0.3)
      for (const s of both) box(0.03, 0.63, -0.72 + s * 0.46, 1.5, 0.2, 0.05, brick, -0.3)
      for (let k = 0; k < 4; k++) box(-0.6 + k * 0.4, 0.72 - k * 0.12, -0.245, 0.06, 0.32, 0.04, wood, -0.3)
      wheel(-0.62, 0.42, -0.14, 0.42, pi / 2, 0)
      wheel(0.92, 0.08, 0.25, 0.42, 0.1, 0.05)
      box(0.5, 0.12, -0.2, 0.62, 0.08, 0.08, trim, 0.25, 0.4) // the split axle
      cyl(0.42, 0.16, 0.12, 0.62, 0.32, 0xe0b04a, 10, 0.12)
      cyl(0.1, 0.09, 0.42, 0.42, 0.18, 0xd2a03e, 9, 0.12)
      for (let k = 0; k < 9; k++) rock(sin(k * 2.2) * 0.72 + 0.2, 0.025, 0.35 + cos(k * 1.7) * 0.42, 0.05, 0.03, 0.05, 0xf0c868)
      cyl(-0.5, 0.17, 0.5, 0.2, 0.34, pale, 10, 0.95); cyl(-0.5, 0.32, 0.5, 0.205, 0.05, dark, 10); cyl(-0.5, 0.35, 0.5, 0.17, 0.02, 0xe0b04a, 10)
      sack(-0.35, 0.55, -0.72, 0.3); sack(0.95, 0, -0.5, -0.4)
    } else if (i === 1) { // the potter's table under the spear of the auction
      for (const s of both) for (const e of both) box(s * 0.68, 0.38, e * 0.32, 0.08, 0.76, 0.08, wood, s * 0.07)
      for (let k = 0; k < 3; k++) box(0, 0.79, (k - 1) * 0.29, 1.6, 0.06, 0.28, k % 2 ? pale : 0xb98a58)
      for (let k = 0; k < 5; k++) { const x = -0.62 + k * 0.17; cyl(x, 0.86, 0.26, 0.055, 0.07, 0xc8623a, 7, 1.25); box(x, 0.88, 0.35, 0.045, 0.035, 0.09, 0xc8623a) } // lamps
      for (const [x, z, s, c] of [[-0.5, -0.15, 1, brick], [-0.12, -0.2, 1.25, 0xd08a5a], [0.28, -0.12, 0.95, 0x3a3430], [0.6, -0.18, 1.1, brick]]) { cyl(x, 0.82 + 0.1 * s, z, 0.07 * s, 0.2 * s, c, 8, 1.8); cyl(x, 0.82 + 0.26 * s, z, 0.126 * s, 0.12 * s, c, 8, 0.45); cyl(x, 0.82 + 0.36 * s, z, 0.055 * s, 0.09 * s, c, 8, 1.35) }
      for (let k = 0; k < 4; k++) cyl(0.5, 0.84 + k * 0.035, 0.22, 0.1, 0.035, k % 2 ? 0xb0432a : 0xc8623a, 9, 1.35)
      cyl(0.98, 1.35, -0.5, 0.026, 2.7, pale, 6); cyl(0.98, 2.82, -0.5, 0.06, 0.32, 0x9aa0a4, 4, 0.05); cyl(0.98, 2.66, -0.5, 0.04, 0.08, gold, 6)
      box(0.98, 2.3, -0.36, 0.03, 0.42, 0.26, wine)
      vase(-0.95, 0, -0.45, 0.3, brick)
    } else if (i === 2) { // the herald's board; the letter lies by the gutter
      for (const s of both) { box(s * 0.78, 1.3, -0.3, 0.12, 2.6, 0.12, wood); cyl(s * 0.78, 0.08, -0.3, 0.2, 0.16, stone, 7, 0.8) }
      box(0, 1.72, -0.3, 1.46, 1.16, 0.07, ivory)
      for (const y of [1.12, 2.32]) box(0, y, -0.3, 1.66, 0.09, 0.12, red)
      prism(0, 2.6, -0.3, 1.9, 0.34, 0.42, 0xb5533a)
      for (let k = 0; k < 7; k++) box((k % 3) * -0.03, 2.14 - k * 0.14, -0.255, [1.1, 1.16, 0.94, 1.12, 1.04, 1.14, 0.6][k], 0.035, 0.012, k ? 0x4a3830 : red)
      box(0.15, 0.02, 0.45, 1.5, 0.04, 0.3, 0x7a7268) // gutter
      cyl(0.1, 0.13, 0.42, 0.05, 0.42, 0xf3e4c0, 8, 1, pi / 2, 0.35); cyl(0.1, 0.13, 0.42, 0.056, 0.05, wine, 8, 1, pi / 2, 0.35)
      cyl(-0.45, 0.17, 0.02, 0.22, 0.34, stone, 7, 0.9)
    } else if (i === 3) { // a handcart rolled across the gap, the purse and its coins on the paving
      box(0, 0.6, -0.55, 1.5, 0.08, 0.8, wood)
      for (const s of both) { box(0, 0.75, -0.55 + s * 0.38, 1.5, 0.24, 0.05, pale); wheel(0, 0.34, -0.55 + s * 0.5, 0.34, pi / 2, 0); box(-0.95, 0.68, -0.55 + s * 0.32, 0.8, 0.055, 0.055, pale, 0.16) }
      box(0.72, 0.75, -0.55, 0.05, 0.24, 0.76, pale)
      for (let k = 0; k < 7; k++) rock(-0.45 + (k % 4) * 0.3, 0.78 + (k > 3 ? 0.17 : 0), -0.6 + (k % 2) * 0.2, 0.17, 0.15, 0.17, [0x7f9a48, 0x6a8a3c, 0x94ad5a][k % 3])
      rock(0.25, 0.1, 0.35, 0.16, 0.11, 0.13, 0x7a4a2c, 0, 0.5); cyl(0.4, 0.11, 0.42, 0.05, 0.12, 0x7a4a2c, 7, 1.6, -1.2)
      for (let k = 0; k < 11; k++) cyl(0.35 + sin(k * 2.4) * 0.06 * k, 0.018 + (k % 3) * 0.008, 0.55 + cos(k * 2.4) * 0.045 * k, 0.045, 0.014, k % 3 ? 0xc9ccd0 : gold, 8)
    } else if (i === 4) { // the awning has caught: poles, a burnt cloth, buckets
      for (const s of both) { cyl(s * 0.85, 1.15, -0.65, 0.045, 2.3, wood, 6); cyl(s * 0.85, 0.95, 0.15, 0.04, 1.9, wood, 6) }
      for (let k = 0; k < 6; k++) { const x = -0.85 + k * 0.34, burnt = k > 2; if (k === 4) continue; box(x, burnt ? 2.16 : 2.06, burnt ? -0.5 : -0.25, 0.33, 0.035, burnt ? 0.4 : 0.92, burnt ? 0x2f2824 : k % 2 ? ivory : brick, 0, 0, 0.45) }
      for (const [x, y, z, s] of [[0.2, 2, -0.3, 1.5], [0.5, 2.15, -0.5, 1.9], [0.82, 2, -0.35, 1.4], [0.36, 1.92, -0.1, 0.9]]) flame(x, y, z, s)
      box(0, 0.62, -0.5, 1.5, 0.07, 0.5, pale); for (const s of both) box(s * 0.62, 0.3, -0.5, 0.09, 0.6, 0.42, wood)
      for (let k = 0; k < 4; k++) { cyl(-0.5 + k * 0.33, 0.7, -0.5, 0.14, 0.09, 0xc98a4a, 9, 0.8) }
      bucket(-0.55, 0.42, true); bucket(-0.18, 0.55, true); bucket(0.5, 0.45, false)
      cyl(0.18, 0.012, 0.4, 0.4, 0.02, 0x7fb8c0, 9)
    } else { // the bier: a couch on poles under its pall, a wreath, two torches
      for (const s of both) { box(s * 0.36, 0.72, -0.25, 0.07, 0.07, 2.1, wood); for (const e of both) cyl(s * 0.36, 0.36, -0.25 + e * 0.72, 0.045, 0.72, trim, 6, 1.3) }
      box(0, 0.79, -0.25, 0.84, 0.1, 1.7, wine)
      for (const s of both) for (let k = 0; k < 7; k++) box(s * (0.43 + (k % 2) * 0.025), 0.6, -0.97 + k * 0.24, 0.04, 0.4, 0.235, k % 2 ? 0x7a2333 : wine)
      for (let k = 0; k < 4; k++) box((k - 1.5) * 0.21, 0.6, 0.61 + (k % 2) * 0.02, 0.205, 0.4, 0.04, k % 2 ? 0x7a2333 : wine)
      for (const s of both) box(s * 0.37, 0.85, -0.25, 0.08, 0.03, 1.72, gold)
      vase(0, 0.84, -0.6, 0.3, ivory)
      for (let k = 0; k < 12; k++) { const a = (k / 12) * tau; rock(sin(a) * 0.23, 0.88, 0.12 + cos(a) * 0.23, 0.075, 0.05, 0.075, k % 3 ? 0x5f7f3a : 0xe9dcc0) }
      for (const s of both) { cyl(s * 0.78, 0.8, -1.05, 0.035, 1.6, wood, 6, 1.5); cyl(s * 0.78, 1.62, -1.05, 0.06, 0.12, dark, 7, 1.4); flame(s * 0.78, 1.66, -1.05, 1.2) }
    }
    const prop = batch(g)
    const cast = [
      ['porter', 'livia'],
      ['gaius', 'vendor'],
      ['eques', 'runner'],
      ['soldier', 'citizen'],
      ['livia', 'porter'],
      ['priest', 'flavia'],
    ][i].map((id, j) => {
      const a = person(id)
      g.add(a.g)
      a.g.position.set(j ? 1.35 : -1.35, 0.1, 0)
      a.g.rotation.y = j ? -1.13 : 1.13
      return a
    })
    sets.push({ g, cast, prop })
  }
  let active
  return {
    stage(q, i) {
      stage.visible = !!q
      if (!q) return
      stage.position.set(q.x, 0.04, q.z)
      active = sets[i]
      sets.forEach((set) => (set.g.visible = set === active))
    },
    animate(t, intercept) {
      if (stage.visible) {
        active.prop.visible = !intercept(stage.position.x, stage.position.z, 1.5)
        active.cast.forEach((a, j) => {
          a.g.visible = !intercept(stage.position.x + a.g.position.x, stage.position.z)
          a.body.rotation.x = 0.19 + 0.21 * Math.sin(t * 2 + j * 3)
          a.limbs[j * 2].rotation.x = -1.3 + 0.54 * Math.sin(t * 3 + j)
        })
      }
    },
  }
}

