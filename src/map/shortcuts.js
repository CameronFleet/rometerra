// M2 (W3): Athletics shortcuts inside the walls (spec §4.4, §11.5). Data-driven: each has two
// ends joined by a line Lucius climbs, swims or runs along (`line`, world metres; the first and
// last points are walkable ground, the ones between may cross walls, roofs or the river),
// a requirement (Athletics level and quests done) and a kind for the animation. Locked ones
// show on the map with a lock and their requirement. Unlocked ones are taken from the map or
// on foot at either end, and the Go/walk planner uses them when they save enough. Pure: no DOM.
import { MAP, SCALE } from './extent.js'
import { placed } from '../city/city-turn.js'
import { moved } from './places-2.js'
import { TUNE } from '../player/tuning.js'
import { level } from '../player/xp.js'
import { fulfilled as questDone, knownAs } from '../quests/quests.js'
import { text } from '../../quests/text-ink2.js'

// Ids as W1's docs/progression/shortcuts.csv; names and lines from W2 (quests/text-ink2.js
// text.shortcuts: `line` when crossing it, `locked` on the map while it is shut).
const T = text.shortcuts
const row = (id, key, kind, athletics, saves, line, quests) => ({ id, key, kind, athletics, saves, line, ...(quests ? { quests } : {}), name: T[key].name, text: T[key].line, lockedText: T[key].locked })
export const shortcuts = [
  row('velabrum-gap', 'velabrum', 'gap', 6, MAP.version > 1 ? 'Vicus Iugarius ↔ Forum Boarium' : 'Forum ↔ Forum Boarium', [[-71, 53], [-83, 88], [-95, 121]]),
  row('subura-roofs-west', 'suburaWest', 'roofs', 15, 'Argiletum ↔ Subura centre', [[53, -90], [115, -50]]),
  row('basilica-scaffold', 'basilica', 'scaffold', 18, 'Across the Forum’s south side', [[-21, 33], [-15, 6]]),
  row('swim-tiber', 'tiber', 'swim', 20, 'Campus Martius ↔ Transtiberim', [[-460, 28], [-460, 61], [-460, 94]]),
  row('aventine-stair', 'aventine', 'stair', 22, MAP.version > 1 ? 'Riverside ↔ Aventine' : 'Circus ↔ Aventine fire pit', [[-98, 272], [-140, 284], [-181, 295]]),
  row('tarpeian-descent', 'tarpeian', 'rope', 25, 'Capitol ↔ Forum Holitorium', [[-145, -28], [-168, -19], [-192, -10]], ['open-door']),
  row('subura-roofs-east', 'suburaEast', 'roofs', 30, 'Subura ↔ Esquiline gate', [[238, -18], [400, -127], [560, -236]]),
]
for (const c of shortcuts) {
  c.line = c.line.map(([x, z]) => placed(x, z))
  for (const [i, end] of [[0, 'from'], [c.line.length - 1, 'to']]) {
    const to = moved('shortcut:' + c.id + ':' + end)
    if (to) c.line[i] = [to.x, to.z]
  }
  // Between two ends that were moved, the middle is half-way (the jump of the Velabrum gap, between two houses: world.js).
  if (c.line.length === 3 && ['from', 'to'].every((end) => moved('shortcut:' + c.id + ':' + end))) c.line[1] = [0, 1].map((i) => Math.round((c.line[0][i] + c.line[2][i]) / 2))
}
export const byId = (id) => shortcuts.find((c) => c.id === id)
// Quest names for the requirement text (only the ones shortcuts need).
export const questNames = { 'open-door': 'Ink and Wax 3: The Open Door' }
const pt = ([x, z]) => ({ x, z })
export const ends = (c) => [pt(c.line[0]), pt(c.line.at(-1))]
export const length = (line) => line.slice(1).reduce((d, q, i) => d + Math.hypot(q[0] - line[i][0], q[1] - line[i][1]), 0)
// Seconds to take it (TUNE.shortcuts.speed by kind).
export const seconds = (c) => length(c.line) / (TUNE.shortcuts.speed[c.kind] || 6)
// What is missing ([] when open): [{ kind: 'athletics'|'quest', need, text }].
export function missing(s, c) {
  const out = []
  const lv = level(s?.xp?.Athletics || 0)
  if (lv < c.athletics) out.push({ kind: 'athletics', need: c.athletics, text: 'Athletics ' + c.athletics })
  for (const q of c.quests || []) if (!questDone(s, q)) out.push({ kind: 'quest', need: q, text: knownAs(q) || questNames[q] || q })
  return out
}
// The locked line names the quest as the Journal does.
export const lockedText = (c) => (c.quests || []).reduce((t, q) => (knownAs(q) ? t.replace((questNames[q] || '').split(': ').at(-1) || q, knownAs(q)) : t), c.lockedText)
export const open = (s, c) => missing(s, c).length === 0
export const requirement = (c) => ['Athletics ' + c.athletics, ...(c.quests || []).map((q) => knownAs(q) || questNames[q] || q)].join(' + ')
// The line from end `from` (0 or 1) to the other end, as points.
export const directed = (c, from = 0) => (from ? [...c.line].reverse() : c.line).map(pt)
// The end of a shortcut Lucius is standing at (within r metres): { c, from } or null.
export function at(p, r = 3.5, list = shortcuts) {
  for (const c of list) {
    const [a, b] = ends(c)
    if (Math.hypot(p.x - a.x, p.z - a.z) <= r) return { c, from: 0 }
    if (Math.hypot(p.x - b.x, p.z - b.z) <= r) return { c, from: 1 }
  }
  return null
}
const len = (start, path) => {
  let d = 0,
    q = start
  for (const r of path) {
    d += Math.hypot(r.x - q.x, r.z - q.z)
    q = r
  }
  return d
}
// A route that uses the best open shortcut, or null when walking is as good.
// walk(a, dest) returns walking steps from a to dest (roads.js journey), or null.
// Costs are in metres at the walking planner's speed: a shortcut costs its seconds at
// TUNE.shortcuts walking-equivalent pace (`metresPerSecond`, about a run). The returned path is
// [...walk to the near end, { x, z, via: id, from, line }, ...walk on]; the via point is the far
// end, and main.js hands it to the traversal. opts.only: take this shortcut whatever it saves.
export function plan(s, start, dest, walk, { only = null, metresPerSecond = 11, minSave = 12, exact = 2 } = {}) {
  const list = only ? [byId(only)].filter(Boolean) : shortcuts.filter((c) => open(s, c))
  if (!list.length || !dest || !Number.isFinite(dest.x)) return null
  const base = only ? null : walk(start, dest)
  const baseLen = base ? len(start, base) : Infinity
  const straight = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
  // Cheap estimates first (straight lines are a lower bound on walking), then exact legs for the best few.
  const options = []
  for (const c of list)
    for (const from of [0, 1]) {
      const line = directed(c, from)
      const a = line[0],
        b = line.at(-1)
      const cost = seconds(c) * metresPerSecond
      const guess = straight(start, a) + cost + straight(b, dest)
      if (only || guess < baseLen - minSave) options.push({ c, from, line, a, b, cost, guess })
    }
  options.sort((x, y) => x.guess - y.guess)
  let best = null
  for (const o of options.slice(0, only ? 2 : exact)) {
    const near = straight(start, o.a) < 0.75 ? [] : walk(start, o.a)
    if (!near) continue
    const on = straight(o.b, dest) < 0.75 && !(dest.id || dest.arrival || dest.inspect) ? [] : walk(o.b, dest)
    if (!on) continue
    const total = len(start, near) + o.cost + len(o.b, on)
    if (total < (best?.total ?? (only ? Infinity : baseLen - minSave))) best = { ...o, near, on, total }
  }
  if (!best) return null
  const head = best.near.length ? best.near : []
  if (!head.length || Math.hypot(head.at(-1).x - best.a.x, head.at(-1).z - best.a.z) > 0.01) head.push({ x: best.a.x, z: best.a.z })
  return {
    id: best.c.id,
    saved: Math.round(baseLen - best.total),
    path: [...head, { x: best.b.x, z: best.b.z, via: best.c.id, from: best.from, line: best.line }, ...best.on],
  }
}
// Athletics XP for a crossing (W1): the first pays 10 x its level once, later ones 8. Marks it crossed.
export function crossingXp(s, c) {
  const a = (s.athletics ??= {})
  const crossed = (a.crossed ??= [])
  if (crossed.includes(c.id)) return TUNE.shortcuts.xp
  crossed.push(c.id)
  return TUNE.shortcuts.firstXpPerLevel * c.athletics
}
// The height of Lucius above the ground along a shortcut (u = 0..1), for the animation.
export function lift(kind, u) {
  const arc = Math.sin(Math.PI * Math.max(0, Math.min(1, u)))
  const ramp = Math.min(1, u * 6, (1 - u) * 6) // up quickly, along, down quickly
  if (kind === 'swim') return -1.05 * Math.min(1, u * 10, (1 - u) * 10)
  if (kind === 'roofs') return 7.5 * ramp
  if (kind === 'scaffold') return 11 * arc
  if (kind === 'climb') return 5 * arc
  if (kind === 'gap') return 0.7 * arc
  if (kind === 'rope') return 1.2 * arc
  return 0 // stairs follow the ground
}
// The point u (0..1) along a line of points, by distance.
export function along(line, u) {
  const total = length(line.map((q) => [q.x, q.z]))
  let left = Math.max(0, Math.min(1, u)) * total
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1],
      b = line[i],
      d = Math.hypot(b.x - a.x, b.z - a.z)
    if (left <= d || i === line.length - 1) {
      const k = d ? Math.min(1, left / d) : 1
      return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k }
    }
    left -= d
  }
  return { ...line.at(-1) }
}
