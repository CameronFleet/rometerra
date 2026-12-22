// M3: what Ostia looks like. Loaded on the first trip (ostia.js `art`), built on every arrival and thrown away on
// leaving: view.js removes everything added to the scene here and frees whatever the city does not share.
// The spike's stand-in art (docs/BUILD-PLAN-M3.md W0): honest footprints and heights, plain walls and tiled roofs.
// W2 replaces the drawing, not the contract:
//   build({ scene, renderer }) -> { cut, actors, picks, update(p, t, dt, clearView), sun: { x, z } }
// scene: Ostia's own root group (not the whole scene). Add everything to it. Anything added later goes through
//   view.add(object, { x, z }), and is thrown away with the rest.
// cut: buildings and props that can fade, { g, mesh, x, z, w, d, h, k, shade, shell? }, as in art.js.
// actors: people to talk to, { id: { g, shade, ... } } as art.js person() makes them, g placed where they stand and
//   shade from spot(). An id with a place in this region in world.js `sites` stands there; any other stays where
//   build() put it.
// picks: tap boxes. sun: the middle of the area that gets shadows (186 m each way in x, 240 m in z).
// It is loaded once per visit to the game (regions.js artOf), so build() must not keep anything between trips.
import * as T from 'three'
import { kit, spot } from './art.js'
import { animate } from './animation.js'
import { CX, RIVER, COAST, STREETS, LOTS, WALLS, GATES, BARGE, WALL, ostia } from './ostia.js'
const { box, cyl, rock, batch, person, colours: c } = kit
const TILE = 0xb9583a,
  TILE_DARK = 0x9c4630
const wallTints = { horrea: [0xc99b72, 0xbf8f68], house: [0xe9cfa6, 0xdcb98c, 0xd9a981], shop: [0xe2bf8f, 0xcf9a72], temple: [0xf3e4c4] }

// A two-pitched roof along the lot's longer side, with tile ridges and overhanging eaves.
function roof(o, h, x = 0, z = 0) {
  const long = o.w >= o.d
  const span = (long ? o.d : o.w) + 1.4,
    len = (long ? o.w : o.d) + 1
  const rise = span * 0.2,
    slope = Math.hypot(span / 2, rise),
    a = Math.atan2(rise, span / 2)
  for (const s of [-1, 1]) {
    if (long) box(x, h + rise / 2, z + (s * span) / 4, len, 0.26, slope + 0.1, TILE, 0, 0, s * a)
    else box(x + (s * span) / 4, h + rise / 2, z, slope + 0.1, 0.26, len, TILE, -s * a)
  }
  if (long) box(x, h + rise + 0.08, z, len, 0.3, 0.5, TILE_DARK)
  else box(x, h + rise + 0.08, z, 0.5, 0.3, len, TILE_DARK)
  // The triangular ends, as three shrinking courses under the slopes.
  for (let i = 0; i < 3; i++) {
    const w = (span - 1.4) * (1 - (i + 0.5) / 3),
      y = h + (rise * (i + 0.5)) / 3
    if (long) box(x, y, z, len - 1.2, rise / 3, w, 0xd8b88d)
    else box(x, y, z, w, rise / 3, len - 1.2, 0xd8b88d)
  }
}
function lot(o, i) {
  const tints = wallTints[o.kind]
  const wall = tints[i % tints.length]
  if (o.kind === 'temple') {
    box(0, 0.6, 0, o.w, 1.2, o.d, c.stone)
    box(0, 1.2 + o.h / 2, -2.5, o.w - 3, o.h, o.d - 9, wall)
    for (let k = 0; k < 4; k++) cyl(-o.w / 2 + 1.6 + (k * (o.w - 3.2)) / 3, 1.2 + o.h / 2, o.d / 2 - 1.4, 0.55, o.h, c.ivory, 10, 0.86)
    box(0, 1.2 + o.h + 0.3, 0, o.w - 1, 0.6, o.d - 1, c.stone)
    for (let k = 0; k < 4; k++) box(0, 0.15 + k * 0.3, o.d / 2 + 0.2 - k * 0.3, o.w * 0.6, 0.3, 0.6, c.trim)
    return roof({ w: o.w - 1, d: o.d - 1 }, 1.8 + o.h)
  }
  box(0, o.h / 2, 0, o.w, o.h, o.d, wall)
  box(0, 0.45, 0, o.w + 0.12, 0.9, o.d + 0.12, 0xa8785a)
  for (const s of [-1, 1]) {
    const z = s * (o.d / 2 + 0.03)
    const doors = o.kind === 'horrea' ? 3 : o.kind === 'shop' ? 2 : 1
    for (let k = 0; k < doors; k++) {
      const x = ((k + 0.5) / doors - 0.5) * o.w
      const w = o.kind === 'house' ? 1.6 : 2.8
      box(x, 1.5, z, w, 3, 0.14, o.kind === 'shop' ? 0x3a241a : 0x6b3b22)
      box(x, 3.12, z, w + 0.7, 0.24, 0.3, c.wood)
    }
    const slits = Math.max(2, Math.floor(o.w / 4))
    for (let k = 0; k < slits; k++) box(((k + 0.5) / slits - 0.5) * o.w, o.h - 0.9, z, 0.7, 0.8, 0.1, 0x4a2c22)
  }
  roof(o, o.h)
}

export function build({ scene }) {
  const cut = [],
    actors = {},
    picks = []
  const [, x1, , z1] = ostia.bounds
  // Ground, sand, paving, quay: one mesh.
  const gx = CX + COAST
  box((gx + x1 + 350) / 2, -0.34, (RIVER.bank + z1 + 350) / 2, x1 + 350 - gx, 0.6, z1 + 350 - RIVER.bank, 0xa9b06c)
  box((gx + x1 + 350) / 2, -0.34, RIVER.top - 175, x1 + 350 - gx, 0.6, 350, 0x98a662)
  box(gx + 19, -0.03, (RIVER.bank + z1 + 350) / 2, 38, 0.08, z1 + 350 - RIVER.bank, 0xe5cf9c)
  box(CX + (WALL.x0 + WALL.x1) / 2, -0.03, (RIVER.bank + WALL.z1) / 2, WALL.x1 - WALL.x0, 0.08, WALL.z1 - RIVER.bank, 0xd8bb90)
  STREETS.forEach((q, i) => {
    const dx = q.x1 - q.x0,
      dz = q.z1 - q.z0
    const long = Math.abs(dx) > Math.abs(dz)
    const mx = CX + (q.x0 + q.x1) / 2,
      mz = (q.z0 + q.z1) / 2,
      l = Math.max(Math.abs(dx), Math.abs(dz)) + (i ? 0 : 1)
    box(mx, 0.02 + i * 0.002, mz, long ? l : q.w, 0.06, long ? q.w : l, 0x9a9087)
  })
  // The quay's stone edge and mooring posts.
  box(CX + 10, -0.3, RIVER.bank + 0.6, 300, 0.9, 1.4, c.stone)
  for (let i = -130; i <= 150; i += 14) cyl(CX + i, 0.5, RIVER.bank + 1.4, 0.24, 1, c.wood, 7)
  const ground = batch(scene)
  ground.castShadow = false
  // River and sea.
  box((gx + x1 + 350) / 2, -0.62, (RIVER.top + RIVER.bank) / 2, x1 + 350 - gx, 0.3, RIVER.bank - RIVER.top, 0x5d9a86)
  box(gx - 300, -0.6, 0, 600, 0.3, 1100, 0x2f8a99)
  batch(scene).castShadow = false
  // Buildings: one group each, so one in the way can fade (view.js ghost).
  const flat = { visible: true }
  const solid = (o, h, k, draw) => {
    const g = new T.Group()
    g.position.set(o.x, 0, o.z)
    draw()
    const mesh = batch(g)
    scene.add(g)
    cut.push({ g, mesh, x: o.x, z: o.z, w: o.w, d: o.d, h, k, shell: true, shade: flat })
  }
  LOTS.forEach((o, i) => solid(o, o.h + 3, 'ostia-' + o.kind, () => lot(o, i)))
  WALLS.forEach((o) =>
    solid(o, 7, 'ostia-wall', () => {
      box(0, 3, 0, o.w, 6, o.d, 0xc4a37c)
      const n = Math.floor(Math.max(o.w, o.d) / 2.6)
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.5) / n - 0.5) * Math.max(o.w, o.d)
        box(o.w > o.d ? u : 0, 6.5, o.w > o.d ? 0 : u, o.w > o.d ? 1.4 : o.w, 1, o.w > o.d ? o.d : 1.4, c.trim)
      }
    }),
  )
  // Gate towers and arches over the streets.
  for (const q of GATES) {
    const z = q.along === 'z'
    for (const s of [-1, 1]) box(q.x + (z ? 0 : s * 8.2), 4.5, q.z + (z ? s * 8.2 : 0), 5, 9, 5, 0xc9a67c)
    box(q.x, 7.4, q.z, z ? 4 : 12, 2.6, z ? 12 : 4, c.trim)
  }
  batch(scene)
  // The barge that brought him: a broad river hull with a mast for the tow rope.
  const barge = new T.Group()
  barge.position.set(BARGE.x, -0.3, BARGE.z)
  box(0, 0.4, 0, 15, 0.9, 4.4, 0x7a4a2b)
  for (const s of [-1, 1]) {
    box(0, 1, s * 2.2, 15.4, 0.5, 0.3, 0x5b3520)
    box(s * 8, 0.8, 0, 1.6, 1, 3, 0x6d4026, s * 0.35)
  }
  cyl(-2, 3, 0, 0.14, 5, c.wood, 7)
  for (let i = 0; i < 9; i++) rock(2 + (i % 5) * 1.05, 1.15 + (i > 4 ? 0.6 : 0), (i % 3) - 1, 0.55, 0.42, 0.45, 0xd8bf8c)
  batch(barge)
  scene.add(barge)
  // Seagoing ships lie off the bar; they cannot come up to a quay.
  for (const [x, z, y] of [[-262, -150, 0.3], [-300, -40, -0.2], [-285, 70, 0.1]]) {
    const g = new T.Group()
    g.position.set(CX + x, -0.6, z)
    g.rotation.y = y
    for (let i = 0; i < 7; i++) box(-9 + i * 3, 1.2 + Math.abs(i - 3) * 0.16, 0, 3.1, 2.6, 6.4 - Math.abs(i - 3) * 1.1, 0x74452a)
    cyl(0, 7, 0, 0.26, 12, c.wood, 7)
    box(0, 11, 0, 0.3, 0.3, 11, c.wood)
    box(0.2, 7.8, 0, 0.12, 5.6, 9.6, 0xefe0bd)
    batch(g)
    scene.add(g)
  }
  // A few people, enough to weigh the animated cost.
  const people = [
    ['porter', -20, -100], ['porter', -8, -103], ['fuller', 40, -99], ['vendor', -30, 5], ['eques', 14, -4], ['porter', 88, -50], ['veteran', -170, 6], ['vendor', 60, 4],
  ].map(([id, x, z], i) => {
    const a = person(id)
    a.g.position.set(CX + x, 0.07, z)
    a.g.rotation.y = i * 1.7
    a.shade = spot(scene, CX + x, z, 1.4, 1.1)
    scene.add(a.g)
    return a
  })
  return {
    cut,
    actors,
    picks,
    sun: { x: CX, z: -10 },
    update(p, t, dt) {
      barge.position.y = -0.3 + 0.05 * Math.sin(t * 1.3)
      for (const [i, a] of people.entries()) {
        const near = Math.hypot(p.x - a.g.position.x, p.z - a.g.position.z) < 90
        a.g.visible = a.shade.visible = near
        if (near) animate(a, t + i, dt, false)
      }
    },
  }
}
