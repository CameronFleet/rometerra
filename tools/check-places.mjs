// Is every place on the bigger map somewhere he can stand? Against any plan folder:
//   ROME_MAP=2 node tools/check-places.mjs [~/rome-models/plan/v3.1.1] [--suggest]
// Each place must be on open ground, reachable on foot from the Forum, outside every building, inside the city; some must
// also be near something (RULES). Exit code 1 if any fails. --suggest prints the nearest spot that would pass.
import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { pathToFileURL } from 'node:url'
import { MAP } from '../src/map/extent.js'
import { water, onBridge, island, bounds } from '../src/map/geography.js'
import { sites, objects } from '../src/city/world.js'
import '../quests/index.js'
import { places } from '../src/game/registry.js'
import { clearings } from '../src/city/clearings.js'
import { shortcuts } from '../src/map/shortcuts.js'
import { courses } from '../src/player/courses.js'
import { teachers, arenaShrines } from '../src/quests/vows.js'
import { crossroads, temples } from '../src/player/pietas.js'
import { DENS } from '../src/people/berners.js'
import { QUAYS } from '../src/ostia/barge.js'
import { marsAltar } from '../src/arena/legion.js'
import { moves } from '../src/map/places-2.js'
import { toLocal, toWorld } from '../src/city/streetplan.js'
import { walkOf } from './walk-of.mjs'

// ---- The plan's own ground, a cell a metre ----
export function groundOf(dir) {
  const J = (f) => JSON.parse(readFileSync(dir + '/' + f + '.json', 'utf8'))
  const landmarks = J('landmarks'),
    plots = J('plots'),
    roads = J('roads')
  const [x0, x1, z0, z1] = bounds,
    W = x1 - x0 + 1,
    D = z1 - z0 + 1
  const what = new Uint16Array(W * D) // 0 open, 1 water, 2 a house, 3+ a landmark
  const cell = (x, z) => (x < x0 || x > x1 || z < z0 || z > z1 ? -1 : (z - z0) * W + x - x0)
  for (const q of water)
    for (let x = Math.floor(Math.min(q.x, q.X)) - 17; x <= Math.max(q.x, q.X) + 17; x++)
      for (let z = Math.floor(Math.min(q.z, q.Z)) - 17; z <= Math.max(q.z, q.Z) + 17; z++) {
        const k = cell(x, z)
        if (k < 0 || what[k]) continue
        const d = Math.max(0, Math.min(q.l, (x - q.x) * q.dx + (z - q.z) * q.dz))
        if ((q.x + d * q.dx - x) ** 2 + (q.z + d * q.dz - z) ** 2 < 256 && !onBridge(x, z) && ((x - island[0]) / 34) ** 2 + ((z - island[1] - (x - island[0]) * 0.45) / 14) ** 2 > 1) what[k] = 1
      }
  const fill = (o, n, pad) => {
    const c = Math.cos(o.yaw || 0),
      s = Math.sin(o.yaw || 0),
      r = Math.hypot(o.w, o.d) / 2 + 1
    for (let x = Math.floor(o.x - r); x <= o.x + r; x++)
      for (let z = Math.floor(o.z - r); z <= o.z + r; z++) {
        const a = x - o.x,
          b = z - o.z,
          k = cell(x, z)
        if (k >= 0 && Math.abs(a * c - b * s) <= o.w / 2 + pad && Math.abs(a * s + b * c) <= o.d / 2 + pad) what[k] = n
      }
  }
  for (const o of plots) fill(o, 2, 0.3)
  landmarks.forEach((o, i) => o.kind === 'terrace' || fill(o, 3 + i, 0.3)) // (a terrace is open ground)
  // Rock faces and terrace walls: lines nobody walks through (retaining.json, rock.json).
  const cliff = landmarks.length + 3
  for (const f of ['rock', 'retaining'])
    if (existsSync(dir + '/' + f + '.json'))
      for (const { pts } of J(f))
        for (let i = 1; i < pts.length; i++) {
          const [[a, b], [c, d]] = [pts[i - 1], pts[i]], n = Math.ceil(Math.hypot(c - a, d - b) * 2)
          for (let t = 0; t <= n; t++) for (const [u, v] of [[0, 0], [1, 0], [0, 1]]) { const k = cell(Math.round(a + ((c - a) * t) / n) + u, Math.round(b + ((d - b) * t) / n) + v); if (k >= 0 && !what[k]) what[k] = cliff }
        }
  // Planted or steep ground that is closed to walking (planting.json).
  if (existsSync(dir + '/planting.json'))
    for (const { poly, holes = [], closed } of J('planting')) {
      if (closed === false) continue
      const within = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c }
      const xs = poly.map((p) => p[0]), zs = poly.map((p) => p[1])
      for (let x = Math.ceil(Math.min(...xs)); x <= Math.max(...xs); x++) for (let z = Math.ceil(Math.min(...zs)); z <= Math.max(...zs); z++) { const k = cell(x, z); if (k >= 0 && !what[k] && within(poly, x, z) && !holes.some((h) => within(h, x, z))) what[k] = cliff + 1 }
    }
  // The height of the ground, metres.
  const hills = [...(existsSync(dir + '/hills-fine.json') ? J('hills-fine') : []), J('hills')]
  const high = (x, z) => {
    for (const h of hills) {
      const u = (x - h.origin[0]) / h.step, v = (z - h.origin[1]) / h.step, i = Math.floor(u), j = Math.floor(v)
      if (i < 0 || j < 0 || i >= h.columns - 1 || j >= h.rows - 1) continue
      const at = (a, b) => h.heights[(j + b) * h.columns + i + a], s = u - i, t = v - j
      return (at(0, 0) * (1 - s) + at(1, 0) * s) * (1 - t) + (at(0, 1) * (1 - s) + at(1, 1) * s) * t
    }
    return 0
  }
  // On foot from the Forum.
  const seen = new Uint8Array(W * D),
    stack = [cell(0, 4)]
  if (what[stack[0]]) throw Error('the Forum itself is built over')
  seen[stack[0]] = 1
  while (stack.length) {
    const k = stack.pop(),
      x = k % W
    for (const n of [x ? k - 1 : -1, x < W - 1 ? k + 1 : -1, k - W, k + W]) if (n >= 0 && n < what.length && !seen[n] && !what[n]) (seen[n] = 1), stack.push(n)
  }
  const at = (x, z) => cell(Math.round(x), Math.round(z))
  return {
    high,
    quests: existsSync(dir + '/quest-places.json') ? J('quest-places').places.map((q) => (moves['quest:' + q.id] ? { ...q, at: moves['quest:' + q.id].slice(0, 2) } : q)) : [],
    plots,
    landmarks: Object.fromEntries(landmarks.map((o) => [o.id, o])),
    inside: (x, z) => at(x, z) >= 0,
    free: (x, z) => at(x, z) >= 0 && !!seen[at(x, z)],
    why(x, z) {
      const k = at(x, z)
      if (k < 0) return 'outside the city'
      return what[k] === 1 ? 'in the river' : what[k] === 2 ? 'inside a house' : what[k] > 2 ? 'inside ' + (landmarks[what[k] - 3]?.id || (what[k] === cliff ? 'a rock face or terrace wall' : 'planted or steep ground')) : seen[k] ? '' : 'cannot be reached'
    },
    // Which street's paving runs under any part of a thing w by d, turned by yaw; '' if none.
    paved(o) {
      const c = Math.cos(o.yaw || 0),
        s = Math.sin(o.yaw || 0)
      for (const r of roads)
        for (let i = 1; i < r.pts.length; i++) {
          const [ax, az] = r.pts[i - 1],
            [bx, bz] = r.pts[i],
            l = Math.hypot(bx - ax, bz - az)
          if (Math.min(ax, bx) - 40 > o.x || Math.max(ax, bx) + 40 < o.x || Math.min(az, bz) - 40 > o.z || Math.max(az, bz) + 40 < o.z) continue
          for (let t = 0; t <= l; t += 0.5) {
            const a = ax + ((bx - ax) * t) / l - o.x,
              b = az + ((bz - az) * t) / l - o.z,
              u = Math.max(0, Math.abs(a * c - b * s) - o.w / 2),
              v = Math.max(0, Math.abs(a * s + b * c) - o.d / 2)
            if (Math.hypot(u, v) < r.half) return r.id
          }
        }
      return ''
    },
    // Metres to the water's edge.
    bank: (x, z) => water.reduce((best, q) => { const d = Math.max(0, Math.min(q.l, (x - q.x) * q.dx + (z - q.z) * q.dz)); return Math.min(best, Math.hypot(q.x + d * q.dx - x, q.z + d * q.dz - z)) }, Infinity) - 16,
  }
}

// ---- Everything that has a place ----
// stand: he or somebody stands on the very spot. beside: the thing itself takes up ground; he stands within `r` of it.
// thing: a building or a workplace the plan does not know: all its ground must be free of houses, water and paving.
const ON_PURPOSE = { 'site:water': 'the fountain stands in the open Forum', 'site:sacra': 'it is the street itself', 'site:fish': 'the jetty runs out over the river' }
export function listPlaces(known = {}) {
  const out = []
  const add = (key, p, kind, r = 0) => {
    const o = key.startsWith('site:') && kind !== 'stand' && objects.find((o) => o.kind === p.id)
    out.push({ key, x: p.x, z: p.z, kind, r, ...(o && !ON_PURPOSE[key] && { size: { x: o.x, z: o.z, w: o.width || o.w, d: o.depth || o.d, yaw: o.yaw } }) })
  }
  for (const p of Object.values(sites)) {
    if (p.type === 'land') {
      if (!known[p.id]) add('site:' + p.id, p, p.id === 'sacra' || !objects.some((o) => o.kind === p.id) ? 'stand' : 'thing') // (the plan's own landmarks are its business)
      continue
    }
    const thing = ['gather', 'craft', 'orders'].includes(p.type)
    add('site:' + p.id, p, thing ? 'beside' : 'stand', thing ? (p.radius || 3) : 0)
  }
  for (const [id, p] of Object.entries(places)) add('place:' + id, p, 'stand')
  for (const c of shortcuts) c.line.forEach(([x, z], i, all) => (i === 0 || i === all.length - 1) && add('shortcut:' + c.id + ':' + (i ? 'to' : 'from'), { x, z }, 'stand'))
  for (const [id, c] of Object.entries(courses)) {
    add('course:' + id + ':start', c.start, id === 'circus' ? 'track' : 'stand')
    c.gates.forEach((g, i) => {
      add('course:' + id + ':' + i, g, id === 'circus' ? 'track' : 'stand')
      g.swim?.forEach(([x, z], j, all) => add('swim:' + id + ':' + i + ':' + j, { x, z }, j && j < all.length - 1 ? 'swim' : 'stand'))
    })
  }
  for (const t of teachers) add('teacher:' + t.id, t, 'beside', 5)
  for (const t of arenaShrines) add('shrine:' + t.id, t, 'beside', 4)
  for (const t of crossroads) add('compitum:' + t.id, t, 'beside', 4)
  for (const t of temples) add('rite:' + t.id, t, 'beside', 5)
  for (const t of DENS) add('den:' + t.id, t, 'beside', t.r)
  add('quay:barge', QUAYS.rome, 'stand')
  add('quay:man', QUAYS.rome.man, 'stand')
  add('altar:mars', marsAltar, 'beside', 5)
  return out
}
// Rooms: these people are indoors, so the plan's outline of the building is no obstacle.
const INDOORS = { 'site:rex': 'aquila-domus', 'site:aquila': 'aquila-domus', 'place:sand-school': 'ludus' } // (games: the school's open yard; all of it can be walked, tests below)
// ---- Room for the new quests (the plan's quest-places.json: id, at, and r, box or plot) ----
// STAND: this many people must fit there, a stride and a half apart, instead of the whole circle being clear.
const STAND = { 'castor-steps': 6 },
  LEVEL = 1.5 // metres of rise across the whole space
export function questRoom(g, q) {
  const [x, z] = q.at
  if (q.plot) {
    const o = g.plots.find((p) => p.id === q.plot)
    return !o ? 'the plan has no plot ' + q.plot : Math.hypot(o.x - x, o.z - z) > 1 ? 'the plot ' + q.plot + ' is somewhere else' : o.front !== 'street' && !(o.front === 'lane' && o.street) ? 'its door is not on a street or lane' : ''
  }
  const spots = []
  if (q.r) for (let u = -q.r; u <= q.r; u += 0.5) for (let v = -q.r; v <= q.r; v += 0.5) u * u + v * v <= q.r * q.r && spots.push([x + u, z + v])
  if (q.box) for (let u = -0.5; u <= 0.5; u += 0.5 / q.box[0]) for (let v = -0.5; v <= 0.5; v += 0.5 / q.box[1]) spots.push(toWorld({ x, z, yaw: q.yaw || 0 }, u * q.box[0], v * q.box[1]))
  if (!spots.length) return 'says nothing of the space it needs'
  if (STAND[q.id]) {
    const at = []
    for (const p of spots) if (g.free(...p) && at.every((o) => Math.hypot(o[0] - p[0], o[1] - p[1]) >= 1.5)) at.push(p)
    return at.length >= STAND[q.id] ? '' : `room for ${at.length} only`
  }
  const shut = spots.find((p) => !g.free(...p))
  if (shut) return `not clear: ${g.why(...shut)} at (${shut.map((n) => n.toFixed(1)).join(', ')})`
  const h = spots.map((p) => g.high(...p)), rise = Math.max(...h) - Math.min(...h)
  return rise > LEVEL ? `not level: ${rise.toFixed(1)} m of rise` : ''
}
const near = (a, b, d) => (P) => (Math.hypot(P[a].x - P[b].x, P[a].z - P[b].z) <= d ? '' : `more than ${d} m from ${b}`)
// What else must hold, by key.
export const RULES = {
  'site:clay': (P, g) => (g.bank(P['site:clay'].x, P['site:clay'].z) <= 6 ? '' : 'not on the Tiber bank (' + g.bank(P['site:clay'].x, P['site:clay'].z).toFixed(0) + ' m from the water)'),
  'site:fish': (P, g) => (Math.abs(g.bank(P['site:fish'].x, P['site:fish'].z)) <= 6 ? '' : 'not at the water’s edge'),
  'quay:barge': (P, g) => (g.bank(P['quay:barge'].x, P['quay:barge'].z) <= 10 ? '' : 'the quay is not by the water'),
  'place:sublician-bank': (P, g) => (g.bank(P['place:sublician-bank'].x, P['place:sublician-bank'].z) <= 20 ? '' : 'not by the river'),
  'site:looter': near('site:looter', 'place:house-subura', 20),
  'site:murrius': near('site:murrius', 'place:house-subura', 20),
  // In front of the steps and in sight of them: before the door, at most 14 m out and no wider than the temple.
  'site:aquila-saturn': (P, g) => {
    const o = g.landmarks.saturn,
      p = P['site:aquila-saturn'],
      c = Math.cos(o.yaw),
      s = Math.sin(o.yaw),
      u = (p.x - o.x) * c - (p.z - o.z) * s,
      v = (p.x - o.x) * s + (p.z - o.z) * c - o.d / 2
    return v > 0.5 && v <= 14 && Math.abs(u) <= o.w / 2 + 3 ? '' : 'not before the steps of the Temple of Saturn'
  },
}
export function check(g) {
  const list = listPlaces(g.landmarks),
    P = Object.fromEntries(list.map((p) => [p.key, p])),
    bad = []
  // Aquila's household lives where the plan keeps a plot for it.
  const lot = g.plots.find((o) => /Aquila/.test(o.keep || '')),
    want = moves['lot:aquila-domus']
  if (!lot) bad.push({ key: 'lot:aquila-domus', x: want[0], z: want[1], say: 'the plan keeps no plot for Aquila’s house' })
  else {
    if (Math.hypot(lot.x - want[0], lot.z - want[1]) > 0.5) bad.push({ key: 'lot:aquila-domus', x: want[0], z: want[1], say: `the plan’s plot is at (${lot.x}, ${lot.z})` })
    const [x, z] = toWorld(lot, 2.4, lot.d / 2 + 1.3) // Hilarus, by its door (world.js)
    Object.assign(P['site:hilarus'], { x: Math.round(x), z: Math.round(z) })
  }
  // The clearings go with the places they are for.
  for (const [x, z, r, name] of clearings) if (P[name] && Math.hypot(P[name].x - x, P[name].z - z) > r - 1) bad.push({ key: 'clearing for ' + name, x, z, say: `the place itself is at (${P[name].x}, ${P[name].z})` })
  // A shortcut has to be shorter than the walk.
  for (const c of shortcuts) {
    const [a, b] = ['from', 'to'].map((end) => P['shortcut:' + c.id + ':' + end])
    if (!g.free(a.x, a.z) || !g.free(b.x, b.z)) continue
    const saves = walkOf(g.free, a, b) - Math.hypot(b.x - a.x, b.z - a.z)
    g.saves = { ...g.saves, [c.id]: Math.round(saves) }
    if (saves <= 20) bad.push({ ...a, key: 'shortcut:' + c.id, say: `saves only ${Math.round(saves)} m of walking` })
  }
  for (const p of list) {
    if (INDOORS[p.key]) continue
    let say = ''
    if (p.size) {
      const o = p.size
      for (let u = -0.5; u <= 0.5 && !say; u += Math.min(0.25, 1 / o.w)) for (let v = -0.5; v <= 0.5 && !say; v += Math.min(0.25, 1 / o.d)) {
        const [x, z] = toWorld(o, u * o.w, v * o.d),
          w = g.why(x, z)
        if (/inside|outside|river/.test(w)) say = 'partly ' + w
      }
      const road = g.paved(o)
      if (!say && road) say = 'on the paving of ' + road
    }
    if (say) {
    } else if (p.kind === 'thing') {
    } else if (p.kind === 'stand') say = g.why(p.x, p.z)
    else if (p.kind === 'swim') say = g.why(p.x, p.z) === 'in the river' || g.free(p.x, p.z) ? '' : g.why(p.x, p.z)
    else if (p.kind === 'track') {
      const o = g.landmarks.circus,
        c = Math.cos(o.yaw),
        s = Math.sin(o.yaw)
      say = Math.abs((p.x - o.x) * c - (p.z - o.z) * s) < o.w / 2 - 4 && Math.abs((p.x - o.x) * s + (p.z - o.z) * c) < o.d / 2 - 4 ? '' : 'off the Circus track'
    } else {
      const w = g.why(p.x, p.z)
      let ok = false
      for (let a = 0; a < 24 && !ok; a++) for (const r of [p.r, p.r * 0.75]) ok ||= g.free(p.x + r * Math.cos(a / 3.82), p.z + r * Math.sin(a / 3.82))
      say = /inside|outside/.test(w) ? w : ok ? '' : 'nowhere to stand beside it'
    }
    say ||= RULES[p.key]?.(P, g) || ''
    if (say) bad.push({ ...p, say })
  }
  for (const q of g.quests) {
    const say = questRoom(g, q)
    if (say) bad.push({ key: 'quest:' + q.id, x: q.at[0], z: q.at[1], say })
  }
  for (const key of Object.keys(moves)) if (!P[key] && !g.quests.some((q) => 'quest:' + q.id === key) && key !== 'lot:aquila-domus') bad.push({ key, x: moves[key][0], z: moves[key][1], say: 'in places-2.js, but there is no such place' })
  for (const [key, m] of Object.entries(moves)) if (!(typeof m[2] === 'string' && m[2].length > 8)) bad.push({ key, x: m[0], z: m[1], say: 'in places-2.js without a reason' })
  return { list, bad }
}
export function suggest(g, p, ok = () => true) {
  for (let r = 0; r < 160; r++)
    for (let a = 0; a < Math.max(1, r * 7); a++) {
      const x = Math.round(p.x + r * Math.cos(a / (r + 0.01) / 1.115)),
        z = Math.round(p.z + r * Math.sin(a / (r + 0.01) / 1.115))
      // With a little room round it.
      if ([[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]].every(([u, v]) => g.free(x + u, z + v)) && ok({ x, z })) return { x, z, off: r }
    }
  return null
}
// The same for a thing: all its ground, clear of the paving, of the other things and of the spots people stand on.
export function suggestThing(g, p, list) {
  const others = list.filter((q) => q.key !== p.key && Math.hypot(q.x - p.x, q.z - p.z) < 120)
  const fits = (x, z) => {
    const o = { ...p.size, x, z, w: p.size.w + 1, d: p.size.d + 1 }
    for (let u = -0.5; u <= 0.5; u += Math.min(0.25, 1 / o.w)) for (let v = -0.5; v <= 0.5; v += Math.min(0.25, 1 / o.d)) if (g.why(...toWorld(o, u * o.w, v * o.d))) return false
    for (const q of others) {
      const [u, v] = toLocal(o, q.x, q.z)
      const pad = q.size ? Math.min(q.size.w, q.size.d) / 2 + 1 : 1
      if (Math.abs(u) < o.w / 2 + pad && Math.abs(v) < o.d / 2 + pad) return false
    }
    return !g.paved({ ...p.size, x, z })
  }
  for (let r = 0; r < 120; r++)
    for (let a = 0; a < Math.max(1, r * 6); a++) {
      const x = Math.round(p.size.x + r * Math.cos((a / Math.max(1, r * 6)) * 6.2832)),
        z = Math.round(p.size.z + r * Math.sin((a / Math.max(1, r * 6)) * 6.2832))
      if (fits(x, z)) return { x, z, off: r }
    }
  return null
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (MAP.version !== 2) throw Error('run this with ROME_MAP=2')
  const dir = process.argv.slice(2).find((a) => !a.startsWith('-')) || homedir() + '/rome-models/plan/v3.4.2'
  const g = groundOf(dir),
    { list, bad } = check(g)
  for (const b of bad) {
    const to = process.argv.includes('--suggest') && (b.size && /paving|partly/.test(b.say) ? suggestThing(g, b, list) : suggest(g, b, (q) => !RULES[b.key] || !RULES[b.key]({ ...Object.fromEntries(list.map((p) => [p.key, p])), [b.key]: q }, g)))
    console.log(`${b.key} (${b.x}, ${b.z}): ${b.say}` + (to ? `; nearest that would do (${to.x}, ${to.z}), ${to.off} m away` : ''))
  }
  console.log('metres saved by the shortcuts:', JSON.stringify(g.saves))
  console.log(`${list.length} places and ${g.quests.length} of the new quests against ${dir}: ${bad.length} to settle, ${Object.keys(moves).length} moved by places-2.js`)
  process.exitCode = bad.length ? 1 : 0
}
