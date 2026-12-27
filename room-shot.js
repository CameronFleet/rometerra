// The picture of a story's talk under a roof: where the lens stands so that whoever speaks can be seen, with Lucius beside him, and, where
// there is room for it, everybody else who has something to say. Asked once when a talk begins, and again only when somebody speaks whose
// face can't be seen from there (view.js `seek`). No DOM here.
import * as T from 'three'
import { firstWall, crosses, hides, HEAD } from './boom.js'
import { within } from './great.js'

export const ROOM = {
  ups: [0.3, 0.18, 0.46, 0.7], // how steeply it looks down
  turns: 24, // directions round them
  near: 2.7, // metres from any head
  far: 11, // no further from who speaks: a face 26 pixels high at least on a phone (storyrun's own measure)
  half: 0.36, // half a head with its hair, in metres
  clear: 0.12, // room beside a face that a wall or a leaf must leave
}
// The things a story has set down there, as boxes for `solids`, mesh by mesh, as they stand and are shown at this moment.
export function thingBoxes(groups) {
  const out = [], box = new T.Box3(), to = new T.Matrix4(), size = new T.Vector3(), mid = new T.Vector3()
  for (const g of groups) {
    if (!g.visible) continue
    g.updateWorldMatrix(true, true)
    const back = new T.Matrix4().copy(g.matrixWorld).invert(), yaw = g.rotation.y, c = Math.cos(yaw), s = Math.sin(yaw)
    g.traverseVisible((o) => {
      if (!o.isMesh || o.userData.smoke) return
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox()
      box.copy(o.geometry.boundingBox).applyMatrix4(to.multiplyMatrices(back, o.matrixWorld))
      box.getSize(size), box.getCenter(mid)
      if (box.max.y < 0.6) return
      out.push({ x: g.position.x + mid.x * c + mid.z * s, z: g.position.z - mid.x * s + mid.z * c, w: Math.max(size.x, 0.02), d: Math.max(size.z, 0.02), yaw, base: g.position.y, up: box.min.y, h: Math.max(box.max.y, box.min.y + 0.02) })
    })
  }
  return out
}
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)

// How far the line from `origin` (the eyes of somebody in there) towards `at`, `length` metres off, stays in the open: short of the walls of
// this building and of the houses round it, of its roofs, of the ground on which nobody can stand. feet: the height of the eyes over the floor.
export function reachIn(o, walls, blockers, origin, at, length) {
  // (And short of the houses round it: over the wall of a garden the lens would stand behind the neighbour's, which nothing fades.)
  let far = Math.min(firstWall(walls, origin, at), firstWall(blockers, origin, at)) * length
  // Out over the rows of seats, above the wall of the sand: as far as the first row that is higher than the lens.
  // And short of statues and lamps, which are known only as ground where nobody can stand.
  const house = o.id.startsWith('house-')
  let under = -9 // how far along the line was last under a roof
  for (let d = 0.8; d < far; d += 0.4) {
    const [u, v] = within(o, origin.x + ((at.x - origin.x) * d) / length, origin.z + ((at.z - origin.z) * d) / length), y = origin.y + ((at.y - origin.y) * d) / length - o.base
    if (o.bowl ? y < o.bowl(u, v, origin.y - o.base - 1.55) + 0.6 : y < (typeof o.low === 'function' ? o.low(u, v) : o.low) + origin.y - o.base - 1.55 && o.height(u, v) === null) far = d
    // In a house, short of its roofs and the beams under them as well, and of the outer wall of a covered room or walk, which goes up to its roof.
    if (house) {
      const roof = o.ceiling(u, v), indoors = o.room(u, v)
      if (roof < 20 ? y > roof - 0.8 && y < roof + 1 : !indoors && d - under < 1.3) far = Math.min(d, under + 0.5)
      if (indoors && roof < 20 && y < roof) under = d
    }
  }
  return far - 0.35
}

// A lens that puts what it looks at in the middle of the free part of the screen. free: { x, y, w, h } in pixels of a screen W x H.
export function poser(lens, free, W, H) {
  const k = Math.tan((lens.fov * Math.PI) / 360), v = new T.Vector3()
  return {
    tall: k * (free.h / H), wide: k * lens.aspect * (free.w / W), // half of what it sees there, a metre off
    pose(eye, aim) {
      lens.position.copy(eye)
      lens.lookAt(aim.x, aim.y, aim.z)
      const c = lens.projectionMatrix.elements, x = ((free.x + free.w / 2) / W) * 2 - 1 + c[8], y = 1 - ((free.y + free.h / 2) / H) * 2 + c[9]
      lens.rotateX(-Math.atan(y * k))
      lens.rotateY(Math.atan(x * k * lens.aspect))
      lens.updateMatrixWorld(true)
    },
    // Where a point is in that part: 0 to 1 across and down; `px`: pixels a metre is high there.
    at(q) {
      v.set(q.x, q.y, q.z).applyMatrix4(lens.matrixWorldInverse)
      if (v.z > -0.3) return null
      const px = H / (2 * k * -v.z)
      v.applyMatrix4(lens.projectionMatrix)
      return { x: (((v.x + 1) / 2) * W - free.x) / free.w, y: (((1 - v.y) / 2) * H - free.y) / free.h, px, w: free.w, h: free.h }
    },
  }
}

// Everything a place is judged by. o: the building; walls, leaves, things: solids of its own, and of the story; blockers: the houses round it.
// all: everybody who stands about, { x, z, y: the floor, size?, hero? }, Lucius among them.
export function judge({ o, walls, leaves, things, blockers, all }) {
  const face = (q) => ({ x: q.x, y: q.y + HEAD.face * (q.size ?? 1), z: q.z })
  const at = { x: 0, y: 0, z: 0 }, from = { x: 0, y: 0, z: 0 }
  const solid = (a, b, pad) => crosses(walls, a, b, pad) || crosses(blockers, a, b, pad) || (!!leaves && crosses(leaves, a, b, pad)) || (!!things && crosses(things, a, b, pad))
  // Nothing of the building between the lens and him, and nobody's head before his face (Lucius himself is seen from behind as a rule).
  function seen(eye, q) {
    const f = face(q), eyes = Object.assign(from, { x: q.x, y: q.y + 1.55, z: q.z }), far = gap(eye, eyes), k = (far + 0.36) / far
    if (!q.hero) for (const p of all) if (p !== q && Math.hypot(p.x - q.x, p.z - q.z) > 0.3 && hides(eye, f, p)) return false
    at.x = eyes.x + (eye.x - eyes.x) * k, at.y = eyes.y + (eye.y - eyes.y) * k, at.z = eyes.z + (eye.z - eyes.z) * k
    return reachIn(o, walls, blockers, eyes, at, far + 0.36) > far - 0.02 && !solid(eye, f, ROOM.clear)
  }
  // Can the lens go there on this line without a wall, a column, a leaf or a head in its way?
  function open(a, b) {
    if (solid(a, b, 0.15)) return false
    const dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1
    return !all.some((q) => {
      const t = Math.max(0, Math.min(1, ((q.x - a.x) * dx + (q.z - a.z) * dz) / l2)), y = a.y + (b.y - a.y) * t
      return y < q.y + (q.head?.[0] ?? (q.hero ? HEAD.hero.top : HEAD.top) * (q.size ?? 1)) + 0.15 && Math.hypot(a.x + dx * t - q.x, a.z + dz * t - q.z) < 0.7
    })
  }
  // Nobody right before the lens, though he hides no face: a giant fills the picture from far off.
  const clear = (eye) => !all.some((q) => Math.hypot(q.x - eye.x, q.z - eye.z) < (q.head && q.size > 1.2 ? 2.4 * q.size : 1.4) && eye.y < q.y + (q.head?.[0] ?? HEAD.top * (q.size ?? 1)) + 0.7)
  return { face, seen, open, clear }
}
// How far his head with what he wears on it reaches to each side of his face, and over it.
const sideOf = (q) => Math.max(ROOM.half, q?.head?.[1] ?? 0), overOf = (q) => Math.max(ROOM.half, q?.head ? q.head[0] - HEAD.face * (q.size ?? 1) : 0)
// Is he in the free part of the picture, not at its edge and not too small?
export const inside = (q, small = 0, who = null) => {
  if (!q) return false
  const w = (sideOf(who) * q.px + 14) / q.w, h = (ROOM.half * q.px) / q.h, over = (overOf(who) * q.px) / q.h
  return q.x > w && q.x < 1 - w && q.y > over * 0.8 && q.y < 1 - h && q.px >= small
}
// Between two places: straight, or (c: the middle of the talk) round it.
export function along(a, b, c, k, out) {
  out.x = a.x + (b.x - a.x) * k, out.y = a.y + (b.y - a.y) * k, out.z = a.z + (b.z - a.z) * k
  if (!c) return out
  const from = Math.atan2(a.x - c.x, a.z - c.z), way = from + wrap(Math.atan2(b.x - c.x, b.z - c.z) - from) * k
  const r = Math.hypot(a.x - c.x, a.z - c.z) * (1 - k) + Math.hypot(b.x - c.x, b.z - c.z) * k
  return (out.x = c.x + Math.sin(way) * r), (out.z = c.z + Math.cos(way) * r), out
}
// How it gets there: 'straight', 'round', or 'cut' where both ways are barred.
export function wayTo(open, a, b, c) {
  if (open(a, b)) return 'straight'
  let q = a
  for (let i = 1; i <= 8; i++) {
    const r = along(a, b, c, i / 8, {})
    if (!open(q, r)) return 'cut'
    q = r
  }
  return 'round'
}

// In steps, a place at each: the best ones first, so that the first that will do is taken. people: [Lucius, who speaks, the others who will].
// from: where the lens stands now. Gives { eye, aim, way, round, people: how many of them it shows } or null.
export function* roomShot({ people, from, view, see }) {
  const [hero, who, ...others] = people, sets = others.length ? [people, ...(others.length > 1 ? [[hero, who, others[0]]] : []), [hero, who]] : [people]
  const behind = Math.atan2(hero.x - who.x, hero.z - who.z)
  let spare = null
  for (const set of sets) {
    const heads = set.map((q) => ({ x: q.x, y: q.y + 1.68 * (q.size ?? 1), z: q.z, side: sideOf(q), over: overOf(q), near: ROOM.near * Math.max(1, q.size ?? 1) })), n = heads.length
    const mid = (k) => (Math.min(...heads.map((q) => q[k])) + Math.max(...heads.map((q) => q[k]))) / 2, c = { x: mid('x'), y: mid('y') - 0.12, z: mid('z') }
    const now = Math.atan2(from.x - c.x, from.z - c.z), list = []
    for (let i = 0; i < ROOM.turns; i++) {
      const way = behind + ((i + 0.5) * 2 * Math.PI) / ROOM.turns, off = Math.abs(wrap(way - behind))
      if (off > 2.1) continue // (from behind whoever speaks)
      for (const up of ROOM.ups) {
        const s = Math.sin(way), t = Math.cos(way), su = Math.sin(up), cu = Math.cos(up)
        let left = 9, right = -9, long = 0
        const local = heads.map((q) => {
          const x = q.x - c.x, y = q.y - c.y, z = q.z - c.z, a = x * t - z * s
          left = Math.min(left, a), right = Math.max(right, a)
          return [a, y * cu - (x * s + z * t) * su, y * su + (x * s + z * t) * cu, q]
        }), side = (left + right) / 2
        // As near as all of them fit in, and no nearer to anybody than it may come.
        for (const [a, b, d, q] of local) long = Math.max(long, d + (Math.abs(a - side) + q.side * 1.15) / view.wide, d + Math.max(Math.abs(b) + ROOM.half * 1.3, b + q.over * 1.1) / view.tall, d + Math.sqrt(Math.max(0, q.near ** 2 - (a - side) ** 2 - b * b)))
        if (long - local[1][2] > ROOM.far) continue
        const apart = Math.min(...local.slice(1).map((q, j) => Math.min(...local.filter((_, m) => m !== j + 1).map((p) => Math.abs(p[0] - q[0])))))
        const cost = Math.abs(wrap(way - now)) * 0.45 + Math.abs(off - 0.8) * 1.2 + Math.max(0, off - 1.5) * 2 + Math.abs(up - 0.3) * 2.2 + Math.max(0, long - 4.5) * 0.18 + Math.max(0, 0.85 - apart) * 2
        list.push({ cost, long, aim: { x: c.x + t * side, y: c.y, z: c.z - s * side }, dir: [s * cu, su, t * cu] })
      }
    }
    list.sort((a, b) => a.cost - b.cost)
    for (const { long, aim, dir } of list) {
      yield
      for (const more of [1, 1.1, 1.2]) { // (its axis is tipped for the panel: now and then a little further off)
        const eye = { x: aim.x + dir[0] * long * more, y: aim.y + dir[1] * long * more, z: aim.z + dir[2] * long * more }
        view.pose(eye, aim)
        if (!heads.every((q, i) => inside(view.at(q), 0, set[i]))) continue
        if (see.clear(eye) && set.every((q) => see.seen(eye, q))) {
          const way = wayTo(see.open, from, eye, c), shot = { eye, aim, way, round: way === 'round' ? c : null, people: n }
          if (way !== 'cut') return shot
          spare ||= shot
        }
        break
      }
    }
    if (spare) return spare
  }
  return null
}
