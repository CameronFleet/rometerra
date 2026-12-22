// M2-W11 (streets): where the paved streets run, kept clear of the buildings, and which way a house
// faces. Pure geometry (no three.js, no DOM), imported by world.js (to reroute the streets round the
// landmarks before the houses are placed, then to turn each house to its street), by viae.js (the paved
// sections) and by the tests.
//
// Lots are oriented rectangles { x, z, w, d, yaw } in the game's convention (architecture.js globalPoint):
// local (u, v) is at world (x + u cos yaw + v sin yaw, z - u sin yaw + v cos yaw). A house's door is on
// its local +v face, so it looks along (sin yaw, cos yaw); yaw 0 faces +z, which is south.
import { SCALE, spots } from './extent.js'
import { roadNames, roads } from './geography.js'

// Widths in metres. carriage = the paved roadway (silex), side = raised
// footway (crepido) in town or a gravel verge (glarea) in the country,
// kerb = the kerbstones (margines) between them.
export const CLASSES = {
  artery: { carriage: 6.4, side: 2.3, kerb: 0.35, urban: true }, // main streets: Via Sacra, Via Lata, Argiletum...
  street: { carriage: 4.6, side: 1.5, kerb: 0.3, urban: true }, // ordinary vici and clivi
  lane: { carriage: 3, side: 0.9, kerb: 0.25, urban: true }, // narrow semitae and back lanes
  via: { carriage: 4.4, side: 2.8, kerb: 0.4, urban: false }, // consular roads beyond the built city
}
// Heights (m) of the paving above the ground. People and props standing on a
// footway are lifted by `lift()` so their feet are on the slabs.
export const HEIGHT = { crown: 0.05, kerb: 0.17, side: 0.14 }

// [key, route on the plate | points, from m, to m, Latin name, English, class, kind, fact id]
// `null` names mean the stretch is paved but has no name we can source.
export const SPEC = [
  ['via-sacra', 'Via Sacra', 0, Infinity, 'Sacra Via', 'the Sacred Way', 'artery'],
  ['via-flaminia-urbs', 'Via Flaminia / Lata', 140, Infinity, 'Via Flaminia', 'across the Campus Martius (later “Via Lata”)', 'artery'],
  ['via-flaminia', 'Via Flaminia / Lata', 0, 140, 'Via Flaminia', 'the Flaminian Way, to Ariminum', 'via'],
  ['argiletum', 'Argiletum', 0, Infinity, 'Argiletum', 'from the Subura into the Forum', 'artery'],
  ['vicus-tuscus', 'Vicus Tuscus', 0, Infinity, 'Vicus Tuscus', 'the Etruscan Street', 'street'],
  ['vicus-iugarius', 'Vicus Iugarius', 0, Infinity, 'Vicus Iugarius', 'the street of Juno Juga', 'street'],
  ['subura', 'Subura', 0, 140, 'Subura', 'the street through the Subura', 'artery'],
  ['clivus-suburanus', 'Subura', 140, Infinity, 'Clivus Suburanus', 'the Subura slope, to the Esquiline gate', 'street'],
  ['alta-semita', 'Nomentana', 30, 690, 'Alta Semita', 'the High Path along the Quirinal', 'street'],
  ['via-nomentana', 'Nomentana', 690, Infinity, 'Via Nomentana', 'the road to Nomentum', 'via'],
  ['via-nomentana-in', 'Nomentana', 0, 30, null, null, 'street'],
  ['via-salaria', 'Salaria', 0, Infinity, 'Via Salaria', 'the Salt Road', 'via'],
  ['vicus-longus', 'Vicus Longus', 0, 702, 'Vicus Longus', 'the Long Street', 'street'],
  ['vicus-longus-out', 'Vicus Longus', 702, Infinity, null, null, 'via'],
  ['vicus-patricius', 'Vicus Patricius', 0, Infinity, 'Vicus Patricius', 'the Patricians’ Street', 'street'],
  ['via-tiburtina-in', 'Tiburtina', 0, 326, null, null, 'street'],
  ['via-tiburtina', 'Tiburtina', 326, Infinity, 'Via Tiburtina', 'the road to Tibur', 'via'],
  ['via-praenestina', 'Praenestina', 0, Infinity, 'Via Praenestina', 'the road to Praeneste', 'via'],
  ['via-praenestina-2', 'Praenestina vetus', 0, Infinity, 'Via Praenestina', 'the road to Praeneste', 'via'],
  ['via-labicana-in', 'Labicana', 0, 380, null, null, 'street'],
  ['via-labicana', 'Labicana', 380, Infinity, 'Via Labicana', 'the road to Labici', 'via'],
  ['via-appia-in', 'Appia', 0, 90, 'Via Appia', 'the Appian Way', 'artery'],
  ['via-appia', 'Appia', 90, Infinity, 'Via Appia', 'the Appian Way, queen of roads', 'via'],
  ['via-latina', 'Latina', 0, Infinity, 'Via Latina', 'the Latin Way', 'via'],
  ['via-ardeatina', 'Ardeatina', 0, Infinity, 'Via Ardeatina', 'the road to Ardea', 'via'],
  ['via-ostiensis', 'Ostiensis', 0, Infinity, 'Via Ostiensis', 'the road to Ostia', 'via'],
  ['via-aurelia', 'Aurelia', 0, Infinity, 'Via Aurelia', 'the Aurelian Way, up the coast', 'via'],
  ['via-aurelia-2', 'Aurelia vetus', 0, Infinity, 'Via Aurelia', 'the Aurelian Way, up the coast', 'via'],
  ['via-campana', 'Portuensis', 0, Infinity, 'Via Campana', 'the salt-flats road (later Via Portuensis)', 'via'],
  ['via-triumphalis', 'Triumphalis', 0, Infinity, null, null, 'via'],
  ['via-pinciana', 'Pinciana', 0, Infinity, null, null, 'via'],
  ['via-aurelia-nova', 'Aurelia nova', 0, Infinity, null, null, 'via'],
  ['via-asinaria', 'Asinaria', 0, Infinity, null, null, 'via'],
  ['clivus-scauri', 'Clivus Scauri', 0, 369, 'Clivus Scauri', 'the Scaurus slope, up the Caelian', 'street'],
  ['clivus-scauri-out', 'Clivus Scauri', 369, Infinity, null, null, 'via'],
  ['vicus-capitis-africae', 'Vicus Capitis Africae', 0, Infinity, null, null, 'lane'],
  ['vicus-pallacinae', 'Vicus Pallacinae', 0, Infinity, 'Vicus Pallacinae', 'the Pallacina street', 'street'],
  ['vicus-tiberinus', 'Vicus Tiberinus', 0, Infinity, null, null, 'street'],
  ['vicus-trans-tiberim', 'Vicus Trans Tiberim', 0, Infinity, null, null, 'lane'],
  ['vicus-portae', 'Vicus Portae', 0, Infinity, null, null, 'street'],
  ['clivus-publicius', 'Clivus Publicius', 0, Infinity, 'Clivus Publicius', 'the Publician slope, up the Aventine', 'street'],
  // Not printed on the plate: laid on open ground (tests/viae.test.js checks it is walkable).
  ['clivus-capitolinus', [[-46, -36], [-62, -36], [-80, -30], [-100, -26], [-112, -22]], 0, Infinity, 'Clivus Capitolinus', 'the Capitol slope', 'street'],
  ['via-nova', [[70, 40], [40, 52], [10, 58], [-20, 66], [-50, 76]], 0, Infinity, 'Nova Via', 'the New Street under the Palatine', 'lane'],
]

// M2-W11: the Forum end of the town streets, re-laid by hand through the gaps between the monuments
// (the plate's lines ran straight through the Regia, the baths, Saturn, Castor, the Basilica Aemilia and
// the Templum Pacis). Each replaces the plate's polyline for that route; the rest of each line is the
// plate's own (and is rerouted round any lot automatically by plan()).
//  - Sacra Via: from the Vicus Capitis Africae between the Colosseum's and Claudius's platforms (the plate
//    ran it on to the Clivus Scauri, alongside that street), down from the Velia between the later Venus
//    and Roma platform and the Basilica of
//    Constantine, along the north side of the baths and past the Regia, across the north of the Forum
//    square under the Rostra, round the Temple of Saturn's flank to the foot of the Clivus Capitolinus.
//  - Argiletum: into the Forum between the Basilica Aemilia and the Templum Pacis (the Curia and the
//    Aemilia stand too close together here for the main street between them), meeting the Sacra Via.
//  - Subura: leaves the Argiletum at the corner of the Templum Pacis (the Argiletum led into the Subura).
//  - Vicus Tuscus: out of the Forum between Castor and the Basilica Iulia site, as it did.
//  - Vicus Iugarius: out of the Forum's west side between Saturn and the Basilica Iulia site.
//  - Via Flaminia (town end): between the Arx's Moneta and Caesar's forum, ending by the Curia.
//  - Nova Via: from behind the Atrium Vestae (as on the plate; a link north to the Sacra Via would turn a
//    right-angle corner a one-file roadway cannot pass carts on), under the Palatine, to the Vicus
//    Tuscus (where it ended, in the Velabrum; it stops short of the crossing, which the traffic has no
//    rule for).
export const LINES = {
  'Via Sacra': [[332, 163], [255, 172], [200, 135], [200, 83], [196, 40], [165, 8], [118, -12], [60, 0], [22, -4], [-22, -8], [-29, -33], [-45, -38]],
  Argiletum: [[24.4, -3.75], [30, -8], [67, -36], [67, -52], [85, -78], [120, -113], [296, -168]],
  Subura: (plate) => [[85, -78], [110, -92], ...plate.slice(1)],
  'Vicus Tuscus': [[1, 17], [1, 36], [-4, 47], [-36, 84], [-70, 144], [-55, 276]],
  'Vicus Iugarius': [[-20, 6], [-42, 6], [-100, 62], [-202, 147]],
  'Via Flaminia / Lata': (plate) => [...plate.slice(0, -1), [-46, -104], [-30, -62], [-30, -36]],
  'via-nova': [[68, 44], [40, 44], [10, 58], [-10.7, 63.5]],
}
// The hand-laid points and the distances along a route go with the city's size; the plate's own points already have.
if (SCALE !== 1) {
  for (const s of SPEC) {
    if (typeof s[1] !== 'string') s[1] = spots(s[1])
    s[2] *= SCALE
    s[3] *= SCALE
  }
  for (const [k, line] of Object.entries(LINES))
    LINES[k] = typeof line === 'function' ? (plate) => line(plate).map((p) => (plate.includes(p) ? p : spots([p])[0])) : spots(line)
}
export function slice(pts, from, to) {
  const out = []
  let s = 0
  for (let i = 1; i < pts.length; i++) {
    const [x, z] = pts[i - 1],
      [X, Z] = pts[i],
      l = Math.hypot(X - x, Z - z)
    const a = Math.max(from, s),
      b = Math.min(to, s + l)
    if (b > a) {
      const p = (t) => [x + ((X - x) * (t - s)) / l, z + ((Z - z) * (t - s)) / l]
      if (!out.length) out.push(p(a))
      out.push(p(b))
    }
    s += l
  }
  return out
}
const lengthOf = (pts) => pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0)
const halfOf = (cls) => CLASSES[cls].carriage / 2 + CLASSES[cls].kerb + CLASSES[cls].side

// ---- Oriented rectangles and convex polygons.
export function corners({ x, z, w, d, yaw = 0 }, pad = 0, round = false) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    a = w / 2 + pad,
    b = d / 2 + pad
  // round: the outline `pad` out from the lot with its corners cut at 45 degrees (an octagon round the
  // rounded outline), so a street turning a corner is not pushed out by the square corner's diagonal.
  const k = pad * Math.tan(Math.PI / 8)
  const local = round && pad > 0
    ? [[-a, -(b - pad + k)], [-(a - pad + k), -b], [a - pad + k, -b], [a, -(b - pad + k)], [a, b - pad + k], [a - pad + k, b], [-(a - pad + k), b], [-a, b - pad + k]]
    : [[-a, -b], [a, -b], [a, b], [-a, b]]
  return local.map(([u, v]) => [x + u * c + v * s, z - u * s + v * c])
}
// Local (u, v) of a world point in a lot's frame.
export function toLocal(o, px, pz) {
  const c = Math.cos(o.yaw || 0),
    s = Math.sin(o.yaw || 0),
    dx = px - o.x,
    dz = pz - o.z
  return [dx * c - dz * s, dx * s + dz * c]
}
export function toWorld(o, u, v) {
  const c = Math.cos(o.yaw || 0),
    s = Math.sin(o.yaw || 0)
  return [o.x + u * c + v * s, o.z - u * s + v * c]
}
const cross = (ax, az, bx, bz) => ax * bz - az * bx
function area(poly) {
  let a = 0
  for (let i = 0; i < poly.length; i++) {
    const [x, z] = poly[i],
      [X, Z] = poly[(i + 1) % poly.length]
    a += x * Z - X * z
  }
  return a / 2
}
// Convex hull (monotone chain), counter-clockwise by the sign convention of area() > 0.
export function hull(points) {
  const p = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1])
  if (p.length < 3) return p
  const turn = (o, a, b) => cross(a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1])
  const lower = [],
    upper = []
  for (const q of p) {
    while (lower.length >= 2 && turn(lower.at(-2), lower.at(-1), q) <= 0) lower.pop()
    lower.push(q)
  }
  for (let i = p.length - 1; i >= 0; i--) {
    const q = p[i]
    while (upper.length >= 2 && turn(upper.at(-2), upper.at(-1), q) <= 0) upper.pop()
    upper.push(q)
  }
  return lower.slice(0, -1).concat(upper.slice(0, -1))
}
const ccw = (poly) => (area(poly) < 0 ? poly.slice().reverse() : poly)
export function insidePoly(poly, x, z) {
  // Convex, either winding.
  let sign = 0
  for (let i = 0; i < poly.length; i++) {
    const [ax, az] = poly[i],
      [bx, bz] = poly[(i + 1) % poly.length]
    const c = cross(bx - ax, bz - az, x - ax, z - az)
    if (Math.abs(c) < 1e-12) continue
    if (!sign) sign = Math.sign(c)
    else if (Math.sign(c) !== sign) return false
  }
  return true
}
// Cyrus-Beck: the part [t0, t1] of a→b inside a convex counter-clockwise polygon, with the edges it
// enters and leaves by, or null.
function clip(poly, ax, az, bx, bz) {
  let t0 = 0,
    t1 = 1,
    e0 = -1,
    e1 = -1
  const dx = bx - ax,
    dz = bz - az
  for (let i = 0; i < poly.length; i++) {
    const [px, pz] = poly[i],
      [qx, qz] = poly[(i + 1) % poly.length]
    // Inside is to the left of each edge (cross > 0).
    const num = cross(qx - px, qz - pz, ax - px, az - pz)
    const den = cross(qx - px, qz - pz, dx, dz)
    if (Math.abs(den) < 1e-12) {
      if (num < 0) return null
      continue
    }
    const t = -num / den
    if (den > 0) {
      if (t > t0) (t0 = t), (e0 = i)
    } else if (t < t1) (t1 = t), (e1 = i)
    if (t0 > t1) return null
  }
  return [t0, t1, e0, e1]
}
const segDist = (px, pz, ax, az, bx, bz) => {
  const dx = bx - ax,
    dz = bz - az,
    l = dx * dx + dz * dz
  const t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / l)) : 0
  return Math.hypot(px - ax - t * dx, pz - az - t * dz)
}
// Shortest distance between the segment a→b and a convex polygon (0 if they touch or overlap).
export function segPolyDistance(poly, ax, az, bx, bz) {
  if (clip(ccw(poly), ax, az, bx, bz)) return 0
  let best = Infinity
  for (let i = 0; i < poly.length; i++) {
    const [px, pz] = poly[i],
      [qx, qz] = poly[(i + 1) % poly.length]
    best = Math.min(best, segDist(px, pz, ax, az, bx, bz), segDist(ax, az, px, pz, qx, qz), segDist(bx, bz, px, pz, qx, qz))
  }
  return best
}
// Do two convex polygons overlap (separating axis)?
export function overlap(a, b) {
  for (const poly of [a, b])
    for (let i = 0; i < poly.length; i++) {
      const [px, pz] = poly[i],
        [qx, qz] = poly[(i + 1) % poly.length]
      const nx = -(qz - pz),
        nz = qx - px
      let amin = Infinity,
        amax = -Infinity,
        bmin = Infinity,
        bmax = -Infinity
      for (const [x, z] of a) {
        const t = x * nx + z * nz
        amin = Math.min(amin, t)
        amax = Math.max(amax, t)
      }
      for (const [x, z] of b) {
        const t = x * nx + z * nz
        bmin = Math.min(bmin, t)
        bmax = Math.max(bmax, t)
      }
      if (amax <= bmin || bmax <= amin) return false
    }
  return true
}

// ---- Rerouting a street round the buildings in its way.
// A street whose paved width (footways included, plus `margin`) would run into a lot bends round it,
// along the lot's outline on the shorter side. Lots closer together than the street is wide are taken
// as one block (their convex hull), so the street goes round the block, not between them. A street that
// ends inside a block stops at its edge. Returns the new polyline.
export function reroute(pts, half, obstacles, margin = 0.6) {
  const r = half + margin
  let line = pts.map((p) => [p[0], p[1]])
  // Only lots near this street matter.
  const xs = line.map((p) => p[0]),
    zs = line.map((p) => p[1])
  const box = [Math.min(...xs) - r - 200, Math.max(...xs) + r + 200, Math.min(...zs) - r - 200, Math.max(...zs) + r + 200]
  const near = obstacles.filter((o) => o.x > box[0] && o.x < box[1] && o.z > box[2] && o.z < box[3])
  // Each lot is tested on its own (a street may pass between two lots if the gap is wide enough). A
  // street that does run into one goes round its block: the lots near it (within `reach` metres) whose
  // widened outlines touch it or each other, taken together.
  const polys = near.map((o) => corners(o, r, true))
  const tests = polys.map((p) => ccw(p))
  const touching = polys.map(() => [])
  for (let i = 0; i < polys.length; i++)
    for (let j = i + 1; j < polys.length; j++)
      if (Math.hypot(near[i].x - near[j].x, near[i].z - near[j].z) < (Math.hypot(near[i].w, near[i].d) + Math.hypot(near[j].w, near[j].d)) / 2 + 2 * r && overlap(polys[i], polys[j]))
        touching[i].push(j), touching[j].push(i)
  const cache = new Map()
  const reach = 90
  function blockOf(k) {
    if (cache.has(k)) return cache.get(k)
    const ids = [k]
    for (let n = 0; n < ids.length; n++)
      for (const j of touching[ids[n]])
        if (!ids.includes(j) && Math.hypot(near[j].x - near[k].x, near[j].z - near[k].z) < reach) ids.push(j)
    const block = { ids, walk: ccw(hull(ids.flatMap((i) => corners(near[i], r + 0.15, true)))) }
    cache.set(k, block)
    return block
  }
  const pathLength = (p) => lengthOf(p)
  const added = new Set()
  for (let guard = 0; guard < 60; guard++) {
    // The first place the street enters a block.
    let hit = null
    for (let i = 0; i < line.length - 1 && !hit; i++) {
      const [ax, az] = line[i],
        [bx, bz] = line[i + 1]
      let best = null
      for (let k = 0; k < tests.length; k++) {
        const c = clip(tests[k], ax, az, bx, bz)
        if (c && c[1] - c[0] > 1e-6 && (!best || c[0] < best.t)) best = { t: c[0], b: blockOf(k) }
      }
      if (best) hit = { i, ...best }
    }
    if (!hit) break
    let { i, b } = hit
    const W = b.walk
    // Where it enters the walking outline (perhaps a leg or two before it meets the lot itself)...
    let enter = clip(W, line[i][0], line[i][1], line[i + 1][0], line[i + 1][1])
    while (enter && enter[2] < 0 && i > 0) {
      const c = clip(W, line[i - 1][0], line[i - 1][1], line[i][0], line[i][1])
      if (!c) break
      i--
      enter = c
    }
    if (!enter) break
    const [ax, az] = line[i],
      [bx, bz] = line[i + 1]
    let exit = null
    for (let j = i; j < line.length - 1; j++) {
      const c = clip(W, line[j][0], line[j][1], line[j + 1][0], line[j + 1][1])
      if (!c) {
        // A short leg wholly inside the outline cannot happen (the clip of j would cover it); stop.
        break
      }
      if (c[1] < 1 - 1e-9 && (j > i || c[1] > enter[0])) {
        exit = { j, t: c[1], e: c[3] }
        break
      }
    }
    const E = [ax + (bx - ax) * enter[0], az + (bz - az) * enter[0]]
    if (enter[2] < 0) {
      // Starts inside the block: start at its edge.
      if (!exit) return []
      const X = [line[exit.j][0] + (line[exit.j + 1][0] - line[exit.j][0]) * exit.t, line[exit.j][1] + (line[exit.j + 1][1] - line[exit.j][1]) * exit.t]
      line = [X, ...line.slice(exit.j + 1)]
      continue
    }
    if (!exit) {
      // Ends inside the block: stop at its edge.
      line = [...line.slice(0, i + 1), E]
      break
    }
    const X = [line[exit.j][0] + (line[exit.j + 1][0] - line[exit.j][0]) * exit.t, line[exit.j][1] + (line[exit.j + 1][1] - line[exit.j][1]) * exit.t]
    const n = W.length,
      ea = enter[2],
      eb = exit.e
    // Round one way (forward through the corners after the entry edge) or the other.
    const forward = [E],
      back = [E]
    if (ea !== eb) {
      for (let k = (ea + 1) % n; ; k = (k + 1) % n) {
        forward.push([W[k][0], W[k][1]])
        if (k === eb) break
      }
      for (let k = ea; ; k = (k - 1 + n) % n) {
        back.push([W[k][0], W[k][1]])
        if ((k - 1 + n) % n === eb) break
      }
    }
    forward.push(X)
    back.push(X)
    // Prefer the side that runs into no other block, then the shorter.
    const cost = (p) => {
      let crossings = 0
      for (let k = 0; k < p.length - 1; k++)
        for (let m = 0; m < tests.length; m++)
          if (!b.ids.includes(m) && clip(tests[m], p[k][0], p[k][1], p[k + 1][0], p[k + 1][1])) crossings++
      return crossings * 1e5 + pathLength(p)
    }
    const way = ea === eb ? forward : cost(forward) <= cost(back) ? forward : back
    for (const q of way) added.add(q)
    line = [...line.slice(0, i + 1), ...way, ...line.slice(exit.j + 1)]
    // Tidy: drop points closer than 5 cm.
    line = line.filter((p, k) => !k || Math.hypot(p[0] - line[k - 1][0], p[1] - line[k - 1][1]) > 0.05)
  }
  // Pull the new bends tight: drop a bend we added wherever the street can run straight past it clear
  // of every lot (the plate's own bends stay).
  const clear = (a, b) => tests.every((t) => {
    const c = clip(t, a[0], a[1], b[0], b[1])
    return !c || c[1] - c[0] < 1e-6
  })
  for (let again = true, guard = 0; again && guard < 20; guard++) {
    again = false
    for (let k = 1; k < line.length - 1; k++)
      if (added.has(line[k]) && clear(line[k - 1], line[k + 1])) {
        line.splice(k, 1)
        again = true
        k--
      }
  }
  return line
}

// The paved sections: each plate route (or laid line) rerouted round `obstacles` once, then cut into
// its named sections. A split point (e.g. the Subura becoming the Clivus Suburanus) is carried to the
// nearest point of the new line.
// The bigger city's streets come as they are to be laid (city-plan.js): nothing is rerouted. Those with a name keep it.
export function laid(roads) {
  return roads.map(({ key, cls, half, carts, stairs, pts, y }) => {
    const spec = SPEC.find((q) => q[0] === key),
      c = CLASSES[cls],
      k = half / halfOf(cls)
    return { key, id: key, route: typeof spec?.[1] === 'string' ? spec[1] : null, name: spec?.[4] ?? null, english: spec?.[5] ?? null, cls, pts, y, stairs, half, extra: { ...spec?.[7], carts, half, y, ...(stairs?.length === 1 && stairs[0][0] === 0 && stairs[0][1] === pts.length - 1 ? { stairs: true } : {}), ...(k === 1 ? {} : { carriage: c.carriage * k, side: c.side * k, kerb: c.kerb * k }) } }
  })
}
export function plan(obstacles = [], margin = 0.6) {
  const out = []
  const byRoute = new Map()
  for (const spec of SPEC) {
    const route = spec[1]
    const id = typeof route === 'string' ? route : spec[0]
    if (!byRoute.has(id)) byRoute.set(id, [])
    byRoute.get(id).push(spec)
  }
  for (const [id, specs] of byRoute) {
    const route = specs[0][1]
    const plate = typeof route === 'string' ? roads[roadNames.indexOf(route)] : route
    if (!plate) throw new Error('unknown route ' + route)
    const source = typeof LINES[id] === 'function' ? LINES[id](plate) : LINES[id] || plate
    const half = Math.max(...specs.map((s) => halfOf(s[6])))
    const line = obstacles.length ? reroute(source, half, obstacles, margin) : source.map((p) => [p[0], p[1]])
    const total = lengthOf(plate)
    // Carry each split to the new line.
    const along = (m) => {
      if (m <= 0) return 0
      if (m >= total || !line.length) return Infinity
      const [px, pz] = slice(plate, m, m + 1e-6)[0] || plate.at(-1)
      let best = Infinity,
        at = 0,
        s = 0
      for (let i = 1; i < line.length; i++) {
        const [x, z] = line[i - 1],
          [X, Z] = line[i],
          l = Math.hypot(X - x, Z - z)
        const t = l ? Math.max(0, Math.min(1, ((px - x) * (X - x) + (pz - z) * (Z - z)) / (l * l))) : 0
        const d = Math.hypot(x + (X - x) * t - px, z + (Z - z) * t - pz)
        if (d < best) (best = d), (at = s + t * l)
        s += l
      }
      return at
    }
    for (const [key, , from, to, name, english, cls, extra] of specs) {
      const pts = line.length ? slice(line, along(from), along(to)) : []
      out.push({ key, route: typeof route === 'string' ? route : null, name, english, cls, pts, extra, id })
    }
  }
  // Keep SPEC order.
  return SPEC.map(([key]) => out.find((s) => s.key === key))
}

// ---- Which way a house faces.
// A spatial hash of street segments for nearest-street queries.
export function streetIndex(sections, cell = 32) {
  const grid = new Map(),
    key = (i, j) => i * 65536 + j
  const segs = []
  for (const v of sections) {
    const half = v.half ?? halfOf(v.cls)
    for (let i = 1; i < v.pts.length; i++) {
      const [x, z] = v.pts[i - 1],
        [X, Z] = v.pts[i],
        l = Math.hypot(X - x, Z - z)
      if (l < 0.01) continue
      const q = { x, z, X, Z, l, dx: (X - x) / l, dz: (Z - z) / l, half, via: v }
      segs.push(q)
      for (let a = Math.floor((Math.min(x, X) - half) / cell); a <= Math.floor((Math.max(x, X) + half) / cell); a++)
        for (let b = Math.floor((Math.min(z, Z) - half) / cell); b <= Math.floor((Math.max(z, Z) + half) / cell); b++) {
          const k = key(a, b)
          if (!grid.has(k)) grid.set(k, [])
          grid.get(k).push(q)
        }
    }
  }
  // Segments within `r` of (x, z).
  function around(x, z, r) {
    const seen = new Set()
    for (let a = Math.floor((x - r) / cell); a <= Math.floor((x + r) / cell); a++)
      for (let b = Math.floor((z - r) / cell); b <= Math.floor((z + r) / cell); b++)
        for (const q of grid.get(key(a, b)) || []) seen.add(q)
    return seen
  }
  // The nearest point on any street centre line within r: { d, x, z, q } or null.
  let best = null,
    least = Infinity,
    at = 0
  function look(x, z, r) {
    // (Asked half a million times as the city loads: nothing made, and a strip met twice changes nothing.)
    best = null
    least = Infinity
    at = 0
    const i1 = Math.floor((x + r) / cell),
      j1 = Math.floor((z + r) / cell)
    for (let i = Math.floor((x - r) / cell); i <= i1; i++)
      for (let j = Math.floor((z - r) / cell); j <= j1; j++) {
        const list = grid.get(key(i, j))
        if (!list) continue
        for (let n = 0; n < list.length; n++) {
          const q = list[n],
            t = Math.max(0, Math.min(q.l, (x - q.x) * q.dx + (z - q.z) * q.dz)),
            a = x - (q.x + q.dx * t),
            b = z - (q.z + q.dz * t)
          if (Math.sqrt(a * a + b * b) - q.half > least + 1e-6) continue // (hypot is exact to the last digit, but slow)
          const d = Math.hypot(a, b) - q.half
          if (d < least) (least = d), (best = q), (at = t)
        }
      }
  }
  // How far off that is, or `none`: for those who ask no more.
  function nearestDistance(x, z, r, none) {
    look(x, z, r)
    return best ? least : none
  }
  function nearestPoint(x, z, r = 120) {
    look(x, z, r)
    return best && { d: least, x: best.x + best.dx * at, z: best.z + best.dz * at, q: best, t: at }
  }
  // Does a lot keep `gap` metres clear of every paved strip (footways included)?
  function clear(lot, gap = 0.6) {
    const poly = corners(lot)
    const r = Math.hypot(lot.w, lot.d) / 2
    for (const q of around(lot.x, lot.z, r + 12)) {
      // (The lot lies within r of its middle: a strip further off than that needs no closer look.)
      if (segDist(lot.x, lot.z, q.x, q.z, q.X, q.Z) > r + q.half + gap + 0.01) continue
      if (segPolyDistance(poly, q.x, q.z, q.X, q.Z) < q.half + gap) return false
    }
    return true
  }
  return { segs, around, nearestPoint, nearestDistance, clear }
}
// The yaw that turns a lot's door (+v) towards a street: square to the street's line (so the frontage
// runs along it), on the side the lot stands, plus a small deterministic wobble so a row of houses is not
// ruled straight. Plazas: { x, z, w, d } open squares a house may face instead, if nearer.
export function frontYaw(index, x, z, plazas = [], wobble = 0.05) {
  const p = index.nearestPoint(x, z, 160)
  let best = p ? { d: p.d, fx: p.x - x, fz: p.z - z, q: p.q } : null
  for (const o of plazas) {
    // Nearest point of the plaza's rectangle.
    const px = Math.max(o.x - o.w / 2, Math.min(o.x + o.w / 2, x)),
      pz = Math.max(o.z - o.d / 2, Math.min(o.z + o.d / 2, z))
    const d = Math.hypot(px - x, pz - z)
    if (d > 0.01 && (!best || d < best.d)) best = { d, fx: px - x, fz: pz - z }
  }
  if (!best) return null
  let fx = best.fx,
    fz = best.fz
  if (best.q) {
    // Square to the street: its normal, on the house's side.
    const nx = -best.q.dz,
      nz = best.q.dx
    const side = Math.sign(fx * nx + fz * nz) || 1
    const sx = nx * side,
      sz = nz * side
    // Past a street's end (or round a corner) the normal can point away from it: then face the point itself.
    const len = Math.hypot(fx, fz) || 1
    if ((sx * fx + sz * fz) / len > Math.cos(0.5)) (fx = sx), (fz = sz)
  }
  const h = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453
  return Math.atan2(fx, fz) + (h - Math.floor(h) - 0.5) * 2 * wobble
}
