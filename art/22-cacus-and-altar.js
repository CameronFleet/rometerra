// The cattle thief wears a bull mask over a furnace mouth. One batch per moving part.
export function forgeGiant(scene) {
  const g = new T.Group(),
    body = new T.Group()
  scene.add(g)
  g.add(body)
  const iron = 0x342638,
    basalt = 0x231d2a,
    coal = 0x5d3030,
    brass = 0xe09436,
    red = 0xc1361a,
    fire = 0xff7615,
    hot = 0xffef82
  const arms = []
  for (const i of [-1, 1]) {
    rock(i * 0.72, 1.28, 0, 0.6, 1.34, 0.66, coal)
    box(i * 0.78, 0.39, 0.22, 1.16, 0.7, 1.6, iron)
    for (let j = 0; j < 3; j++) box(i * 0.78 + 0.32 * (j - 1), 0.33, 1, 0.24, 0.37, 0.31, brass)
    cyl(i * 0.75, 0.86, 0, 0.63, 0.24, brass, 8)
    rock(i * 0.7, 1.45, 0.52, 0.46, 0.52, 0.26, iron)
  }
  batch(g)
  body.position.y = 2
  cyl(0, 0.37, 0, 1.4, 0.98, red, 10, 0.81)
  cyl(0, 0.91, 0, 1.26, 0.38, iron)
  cyl(0, 1.11, 0, 1.29, 0.1, brass)
  box(0, 0.92, 1.24, 0.54, 0.54, 0.1, brass, pi / 4)
  rock(0, 1.83, 0, 1.85, 1.21, 1, coal)
  for (const i of [-1, 1]) {
    rock(i * 0.72, 2.12, 0.58, 0.91, 0.6, 0.62, iron)
    for (let j = 0; j < 3; j++)
      box(i * (0.42 + 0.15 * j), 1.38 + 0.2 * j, 1, 0.84, 0.085, 0.09, fire, i * 0.33)
    rock(i * 1.61, 2.3, 0, 0.97, 0.75, 1, iron)
    cyl(i * 1.72, 2.97, 0, 0.28, 0.94, brass, 6, 0.04, -i * 0.4)
    for (let j = 0; j < 3; j++) rock(i * (1.42 + j * 0.31), 2.34 - j * 0.14, 0.89, 0.12, 0.12, 0.13, brass)
  }
  rock(0, 3.28, 0, 1.14, 1.23, 1.06, basalt)
  for (const i of [-1, 1]) {
    // Swept ivory horns, with bronze collars.
    cyl(i * 1.19, 3.81, 0, 0.39, 1.21, 0xffdda1, 8, 0.68, -i * 1.18)
    cyl(i * 1.84, 4.48, 0, 0.27, 1.12, 0xfff1bc, 8, 0.01, -i * 0.32)
    cyl(i * 0.94, 3.71, 0, 0.435, 0.31, brass, 8, 1, -i * 1.18)
    box(i * 0.46, 3.46, 0.96, 0.66, 0.155, 0.18, hot, i * 0.26)
    box(i * 0.46, 3.69, 0.92, 1, 0.25, 0.32, brass, i * 0.29)
    box(i * 0.72, 3.04, 0.83, 0.3, 0.7, 0.28, red, -i * 0.29)
    cyl(i * 0.44, 2.72, 1.04, 0.115, 0.46, 0xffe6af, 6, 0.03)
  }
  box(0, 3.33, 1.11, 0.26, 0.91, 0.25, brass)
  box(0, 3.03, 1.09, 0.85, 0.28, 0.37, iron)
  box(0, 2.74, 1, 0.8, 0.24, 0.19, fire)
  for (let j = -2; j <= 2; j++) cyl(j * 0.22, 2.38, 1, 0.15, 0.69 - 0.12 * Math.abs(j), brass, 6, 0.04, pi)
  batch(body)
  for (const i of [-1, 1]) {
    rock(0, -0.75, 0, 0.61, 0.91, 0.65, coal)
    cyl(0, -1.51, 0, 0.68, 1.02, iron, 8, 0.79)
    for (const y of [-1.06, -1.76, -2]) cyl(0, y, 0, 0.72, 0.14, y === -1.76 ? fire : brass, 8)
    rock(0, -2.34, 0.08, 0.72, 0.69, 0.77, basalt)
    for (let j = -1; j < 2; j++) box(j * 0.36, -2.37, 0.62, 0.29, 0.57, 0.36, coal)
    arms.push(batch(body, i * 1.91, 2.2, 0))
  }
  return { g, body, arms, aimHeight: 3.2 }
}

// Fired tile and obsidian inlay. The altar is flush with the playable floor.
export function forgeFloor(root) {
  cyl(0, -0.06, 0, 12, 0.12, 0x874032, 48)
  cyl(0, 0.003, 0, 11.7, 0.012, 0x562d36, 48)
  for (let j = 0; j < 48; j++) {
    const a = (j * pi) / 24
    for (const r of [3, 10.9]) {
      const l = r === 3 ? 0.27 : 0.69
      box(Math.sin(a) * r, 0.014, Math.cos(a) * r, l, 0.016, l, j % 2 ? 0xffbc49 : 0xe76a2a, 0, a + pi / 4)
    }
    if (!(j % 3)) box(Math.sin(a) * 6.8, 0.012, Math.cos(a) * 6.8, 0.08, 0.015, 6.6, 0x9a5340, 0, a)
  }
  batch(root)
}
// Round 14: the low-poly toolkit for the road paving and traffic modules.
// Shear the box so both ends stay horizontal at a bent knee or a flat hoof.
function legSection(x, y, z, topY, topZ, width, depth, coat) {
  const start = pos.length
  box(x, 0, 0, width, 1, depth, coat)
  for (let i = start + 1; i < pos.length; i += 3) {
    const top = pos[i] > 0
    pos[i] = top ? topY : y
    pos[i + 1] += top ? topZ : z
  }
}
export const kit = { box, solid, tri, quad, loft, wheel, prism, statue, rock, cyl, yardHorse, legSection, vase, batch, person, rigid, material, spot, shade, colours: { stone, ivory, trim, shadow, brick, red, wine, gold, wood, dark, leaf } }
