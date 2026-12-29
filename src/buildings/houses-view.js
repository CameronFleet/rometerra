// Draws the houses with shops (houses.js) through town-batch.js: the houses and what shows their trade, the painted
// boards, the shopkeepers behind the nearest counters. The near versions are fetched once the game is running.
// Inside a shop the room's own walls are seen (art.js taberna), furnished as he steps in (room-kit.js); from the street only the house.
import * as T from 'three'
import { homes, bridges, words, models, shrineHouses, props, washing } from './houses.js'
import { plan, take, near as fetchNear } from './house-kit.js'
import { passing } from '../streaming/put-down.js'
import { oneByOne } from '../streaming/packed.js'
import { room } from './town-mesh.js'
import { Town, Entry } from './town-batch.js'
import { hiddenFrom } from '../landmarks/great-view.js'
import { toWorld, toLocal } from '../city/streetplan.js'
import { elevation } from '../map/geography.js'
import { PLAN } from '../city/city-plan.js'
import { Squares } from '../city/squares.js'
import { atGate, sight } from '../graphics/detail.js'
import { furnish, strip } from './room-kit.js'
const flat = { visible: true } // these stand on their own shading: no soft spot under them
const [KEEPERS, KEPT] = PLAN ? [10, 95] : [4, 34] // shopkeepers seen from the street at a time, and how far off (metres)
let town = null,
  sheet = null,
  waiting = null,
  marks = [], // the word the neighbours chalk on every door at the end of the bath-house story (baths.js)
  chalked = false,
  chalkOn = null,
  roomsOf = () => null // a shop's inside, made the first time it is wanted on the bigger map
export const chalkHouses = (on) => (chalked = on)

// ---- The painted boards: one picture with every wording, one mesh for them all.
const CHALK = 'SATIS', WORDS = [...words, CHALK]
const W = 1024, ROW = 80, COLS = 2, ROWS = Math.ceil(WORDS.length / COLS)
// Below them the words painted on the bigger city's own models and hangings: each wording once, half the picture wide.
const painted = new Map(), signed = [...homes, ...shrineHouses].filter((h) => h.signs?.length), wording = (g) => [g.text, g.w, g.h, g.ink, g.ground].join()
let H = ROW * ROWS
{
  const down = [H, H]
  for (const g of signed.flatMap((h) => h.signs)) {
    if (painted.has(wording(g))) continue
    const high = Math.min(480, Math.max(24, Math.round((512 * g.h) / g.w))), wide = Math.round(Math.min(512, (high * g.w) / g.h)), side = down[0] <= down[1] ? 0 : 1
    painted.set(wording(g), { g, x: side * 512, y: down[side], w: wide, h: high })
    down[side] += high + 6
  }
  H = Math.max(...down)
}
const INK = '#ffe3a6'
function paint(c) {
  c.clearRect(0, 0, W, H)
  c.fillStyle = INK
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = '600 52px Cinzel, Georgia, serif'
  WORDS.forEach((w, i) => {
    if (w === CHALK) (c.fillStyle = '#fff7dc'), (c.font = 'italic bold 70px Georgia')
    c.fillText(w, ((i % COLS) + 0.5) * (W / COLS), (Math.floor(i / COLS) + 0.5) * ROW + 2, W / COLS - 24)
  })
  for (const { g, x, y, w, h } of painted.values()) {
    if (g.ground) (c.fillStyle = g.ground), c.fillRect(x, y, w, h)
    const lines = g.text.split('\n'), tall = h / lines.length
    c.fillStyle = g.ink
    c.font = '600 ' + Math.round(tall * 0.74) + 'px Cinzel, Georgia, serif'
    lines.forEach((t, i) => c.fillText(t, x + w / 2, y + (i + 0.54) * tall, w * 0.94))
  }
}
function lettering() {
  let map = null
  if (typeof document !== 'undefined') {
    map = passing(W, H, paint)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    document.fonts?.load('600 52px Cinzel').then(() => map.again(), () => {})
  }
  return new T.MeshStandardMaterial({ map, alphaTest: 0.4, roughness: 1, emissiveMap: map, emissive: 0 })
}
const BOARDS = { high: [3.26, 0.905, 2.7, 0.46], low: [2.88, 0.435, 2.9, 0.48] } // y, off the wall, width, height (trades.mjs)
const boardAt = (h) => (h.trade === 'shrine' ? [2.88, 0.825, 2.9, 0.44] : BOARDS[h.board])
// The four corners of a house's board (or of the word chalked on its street door), and where its words are in the picture.
function letters(h, chalk = false) {
  const [y, out, w, tall] = chalk ? [1.62, 0.09, 1.15, 0.36] : boardAt(h),
    side = chalk ? h.door[0] : h.over || 0,
    z = (chalk ? h.door[1] : h.front) + out * h.sz,
    i = WORDS.indexOf(chalk ? CHALK : h.text)
  const at = [], uv = []
  for (const [u, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const [a, b] = toWorld(h, side + (u * w) / 2, z)
    at.push(a, y + (h.up || 0) + (t * tall) / 2 + (PLAN ? elevation(h.x, h.z) - elevation(a, b) : 0), b) // (the hills lift a board, not its house)
    uv.push(((i % COLS) + 0.5 + u * 0.49) / COLS, 1 - ((Math.floor(i / COLS) + 0.5 - t * 0.46) * ROW) / H)
  }
  return { at, uv }
}
// ... and of words painted on a wall: at its place in the world, facing `yaw`, its height above the house's own ground.
function lettersOn(h, g) {
  const q = painted.get(wording(g)), base = elevation(h.x, h.z), at = [], uv = []
  for (const [u, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const x = g.at[0] + (Math.cos(g.yaw) * u * g.w) / 2 + Math.sin(g.yaw) * 0.015, z = g.at[1] - (Math.sin(g.yaw) * u * g.w) / 2 + Math.cos(g.yaw) * 0.015
    at.push(x, g.y + (t * g.h) / 2 + base - elevation(x, z), z)
    uv.push((q.x + ((u + 1) / 2) * q.w) / W, 1 - (q.y + ((1 - t) / 2) * q.h) / H)
  }
  return { at, uv, yaw: g.yaw }
}
// All the words of a house as one: { at, uv, yaws }, four corners to each.
function lettersOf(h) {
  const all = [...(h.text ? [letters(h)] : []), ...(h.signs || []).map((g) => lettersOn(h, g))]
  return all.length ? { at: all.flatMap((q) => q.at), uv: all.flatMap((q) => q.uv), yaws: all.map((q) => q.yaw ?? h.yaw) } : null
}
const facing = (h) => (h.letters.yaws || [h.yaw]).flatMap((a) => [0, 1, 2, 3].flatMap(() => [Math.sin(a), 0, Math.cos(a)]))
const corners = (n) => Array.from({ length: n / 4 }, (_, i) => [0, 1, 2, 0, 2, 3].map((k) => i * 4 + k)).flat()
function boards(root, list) {
  const pos = [], uv = [], normal = []
  for (const h of list) {
    const q = h.letters
    h.slot = pos.length
    pos.push(...q.at)
    uv.push(...q.uv)
    normal.push(...facing(h))
  }
  const index = corners(pos.length / 3)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  g.userData.edited = true // (showBoard moves its corners: thrift.js leaves it alone)
  const m = new T.Mesh(g, lettering())
  m.receiveShadow = true
  m.frustumCulled = false
  m.name = 'boards'
  root.add(m)
  return m
}
// A board of its own while its house fades, or none while he is inside.
function showBoard(h, on) {
  if (h.boardOn === on) return
  h.boardOn = on
  const p = sheet.geometry.attributes.position
  const { at } = h.letters
  for (let i = 0; i < at.length; i++) p.array[h.slot + i] = on ? at[i] : i % 3 === 1 ? -50 : at[i % 3]
  p.addUpdateRange(h.slot, at.length)
  p.needsUpdate = true
}
function soloBoard(h) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(h.letters.at, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(facing(h), 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(h.letters.uv, 2))
  g.setIndex(corners(h.letters.at.length / 3))
  const m = new T.Mesh(g, sheet.material)
  m.frustumCulled = false
  m.renderOrder = 1
  return m
}

class HouseEntry extends Entry {
  constructor(h) {
    super('house', h.k, { x: h.x, z: h.z, w: h.boxes[0]?.w || 1, d: h.boxes[0]?.d || 1, h: h.height, yaw: h.yaw }, h.above ? [...h.boxes, ...h.above] : h.boxes, null, null)
    this.house = h
    this.box = null
  }
  // What is drawn beyond the walls (eaves, balconies, awnings): a lens in there would see nothing else (view.js lensInside).
  get bounds() {
    if (this.box) return this.box
    const h = this.house, lift = elevation(h.x, h.z), box = (this.box = new T.Box3())
    if (h.shop !== undefined)
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const [x, z] = toWorld(h, (u * h.w) / 2, (v * h.d) / 2)
        for (const y of [0, h.height + 1]) box.expandByPoint(new T.Vector3(x, y + lift, z))
      }
    return box
  }
  wake() {
    const { g, house: h } = this
    h.group = g
    if (!g.parent) town.root.add(g)
    town.wake(h)
    if (h.letters && !h.own) g.add((h.own = soloBoard(h)))
  }
}
HouseEntry.prototype.shade = flat
// scene: Rome's root. cut, picks: as in art.js. rooms: Map of shop -> [its two entries in cut: the front's inside, the room]
export function* buildHouses(scene, cut, picks, rooms) {
  const kit = room(plan),
    first = take()
  kit.fill('far', first.far)
  kit.fill('mid', first.mid)
  const solid = new T.MeshBasicMaterial({ visible: false }),
    cube = new T.BoxGeometry(1, 1, 1)
  yield
  const list = [...homes, ...bridges, ...shrineHouses, ...props, ...washing],
    many = !!PLAN // the bigger city: nothing is put in the scene for a house until it is wanted
  for (const h of list) {
    // On the bigger map a house stands level on the ground at its middle: the hills would bend its walls and roof.
    const base = many ? elevation(h.x, h.z) : 0
    h.y = h.height / 2 + base
    if (many) for (const p of h.parts) p.y = (p.y0 ??= p.y || 0) + base
    h.r = Math.hypot(h.w ? h.w * 0.55 : h.long / 2, h.d ? h.d * 0.55 : 1, h.height / 2 + 1.5)
    const lift = elevation(h.x, h.z)
    h.entry = new HouseEntry(h)
    if (!many) scene.add((h.group = h.entry.g))
    if (h.boxes.length && !many) cut.push(h.entry)
    if (h.shop) {
      const m = new T.Mesh(cube, solid)
      // (On the bigger map as high as its eaves: above them a box has corners where the roof slopes away, and they took taps.)
      const high = many ? Math.min(h.height, Math.max(...models[h.k].eaves)) : h.height
      m.scale.set(h.w * 0.9, high, h.d * 0.8)
      m.position.set(h.x, high / 2 + (many ? lift : 0), h.z)
      m.rotation.y = h.yaw
      m.userData.shop = h.shop
      m.fades = h.entry
      // (Something tapped need not be drawn: it only has to know where it is.)
      if (many) m.updateMatrixWorld(), (m.matrixAutoUpdate = false)
      else scene.add(m)
      picks.push(m)
      h.shopped = true
    }
  }
  roomsOf = (h) => (h.shopped ? (h.rooms ??= rooms.get(h.shop)) : null)
  if (!many) for (const h of homes) roomsOf(h)
  yield
  // The houses as things that fade, by square (view.js).
  if (many) cut.houses = new Squares([...list.filter((h) => h.boxes.length).map((h) => h.entry), ...(cut.terraces || [])])
  for (const h of [...homes, ...signed]) h.letters ??= lettersOf(h)
  marks = homes.filter((h) => h.trade === 'tavern' || h.trade === 'insula').map((h) => ({ of: h, yaw: h.yaw, letters: letters(h, true) }))
  const worded = [...new Set([...homes, ...signed])].filter((h) => h.letters)
  for (const h of worded) h.boardOn = true // (as they are made)
  chalkOn = null
  yield
  sheet = boards(scene, [...worded, ...marks])
  yield
  town = new Town({ root: scene, kit, things: list, name: 'houses', rigid: !!PLAN, ...(PLAN && FINE) })
  waiting = null
}
// Someone behind the counter, seen from the street: the shop's own clerk, brought forward (his place inside is kept).
function keeper(h, out) {
  const room = h.rooms[1].g
  h.clerk ??= room.children.find((m) => m.userData.person)
  if (!h.clerk) return
  h.clerk.home ??= h.clerk.position.clone()
  if (out && h.seller) h.clerk.position.set(h.seller[0], 0.1, h.seller[1])
  else if (out) h.clerk.position.set(-0.5 * h.sx * (h.flip ? -1 : 1), 0.1, h.front - 1.2 * h.sz)
  else h.clerk.position.copy(h.clerk.home)
  h.clerk.rotation.y = out ? 0 : 0.46
}
function enter(h, inside) {
  const [front, back] = roomsOf(h), walls = [front.mesh, back.mesh]
  inside ? furnish(walls, h.shop) : strip(walls)
  front.g.visible = back.g.visible = inside
  for (const m of back.g.children) m.visible = inside
  if (inside) keeper(h, false)
  h.hidden = inside
  if (inside) within = h
  else if (within === h) within = null
}
let within = null // the house he is in, whose room is furnished
const near = []
// The bigger map: in full as far down a street as one can tell the difference, and never the far version short of the haze.
const FINE = { near: { most: 80, reach: 170 }, mid: { reach: 300 }, triangles: 520000, sights: true, dots: 60 }
// Once a frame, just before the city is drawn. inside: the shop he is in, if any.
// haze: how far off nothing more can be seen.
export function updateHouses(camera, now, dt, lamp, inside, still, haze = 400) {
  if (!town) return
  // The near versions are sent for in the game's first frames, and again if that failed.
  if (town.wants()) (waiting = null)
  if (!atGate()) waiting ??= setTimeout(() =>
    oneByOne(() => fetchNear()
      .then((m) => {
        const packed = m.take()
        if (packed) town.fill('near', packed)
      })
      .catch(() => setTimeout(() => (waiting = null), 20000))), 900)
  if (within && within.shop !== inside) enter(within, false) // (also when he is suddenly far away)
  near.length = 0
  town.out = Math.min(haze, sight.out)
  const round = PLAN ? town.squares.near(camera.position.x, camera.position.z, 120, 'close') : town.things
  for (const h of round) {
    if (!h.entry) continue
    h.faded = (h.entry.ghost ?? 1) < 0.999
    if (h.shopped && (h.shop === inside) !== !!h.hidden) enter(h, h.shop === inside)
    if (h.letters) {
      showBoard(h, !h.faded && !h.hidden)
      if (h.own) h.own.visible = h.faded && !h.hidden
    }
  }
  if (chalked || chalkOn !== false) for (const m of marks) showBoard(m, chalked && !m.of.faded && !m.of.hidden)
  chalkOn = chalked
  town.behind = PLAN && hiddenFrom(camera.position)
  town.update(camera, now, dt, lamp, still)
  sheet.material.emissive.setRGB(0.32 * lamp, 0.16 * lamp, 0.06 * lamp)
  // Shopkeepers at the nearest counters he can see from the front.
  for (const h of round) {
    if (!h.shopped || h.hidden || h.board !== 'high') continue
    const ok = !inside && h.seen && h.away < KEPT * (h.kept ? 1.1 : 1) && toLocal(h, camera.position.x, camera.position.z)[1] > h.front && !h.faded
    if (ok) near.push(h)
    else if (h.kept) leave(h)
  }
  near.sort((a, b) => a.away - b.away)
  let made = 0
  near.forEach((h, i) => {
    if (i >= KEEPERS) return h.kept && leave(h)
    if (h.kept || (!h.rooms && PLAN && made++)) return // (a shop's inside is made the first time: one a frame)
    h.kept = true
    roomsOf(h)
    keeper(h, true)
    h.rooms[1].g.visible = true
    for (const m of h.rooms[1].g.children) m.visible = m === h.clerk
  })
}
function leave(h) {
  h.kept = false
  h.rooms[1].g.visible = false
  keeper(h, false)
}
export const housesState = () => town && { ...town.drawn, all: homes.length, full: town.ready === 2, lamp: town.lamp, keepers: near.length }
// tests/street-shots.js: how far off the near and the middle versions are used (78 and 130 m).
export const tuneHouses = (near, mid) => town && ((town.near.reach = near), (town.mid.reach = mid))
// A house on its own, as it is once it fades, and its board, for ready.js: [mesh, does it fade].
export const houseKinds = () => (town ? [[town.alone(), true], [soloBoard(homes.find((h) => h.letters)), true]] : [])
