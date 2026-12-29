// Where the arrow points: along the way he can really walk. The straight line to a place often ends at a wall, a stand or the river, and nobody
// walks him there any more (Cameron, 26 Dec 2026). Pure: tested in node.
import { lineClear, lookAhead } from '../player/movement.js'
const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const AHEAD = [16, 12, 8, 6, 4, 3, 2], // how far along the way he is shown: the furthest of these that he can walk to in a straight line
  JOIN = 14, // metres on, where a short way from beside it joins the way again
  OFF = 7 // metres beside the way before it is worked out anew
// open(x, z): is that metre free to walk?
export function wayfinder(journey, open) {
  let to = null, way = null, at = -1e9, patched = -1e9
  return {
    // A point some metres on along the way he is shown.
    join(p) { const on = way && beside(p, way) ; return on && lookAhead(on.at, way.slice(on.next), JOIN) },
    // Can he walk straight to where the way ends? (Beside somebody behind a counter or on a roof that is as near as he gets.)
    last(p) { const q = way?.at(-1) ; return !!q && lineClear(p, q, open) },
    // The point to make for, or null: he can walk straight to the place, or no way to be found.
    aim(p, goal, now) {
      if (far(p, goal) < 40 && lineClear(p, goal, open)) return (to = null) // (a way from before is forgotten, or he'd be sent back round the other side)
      const anew = () => {
        const steps = journey({ x: p.x, z: p.z }, goal)
        to = { x: goal.x, z: goal.z }
        way = steps?.length ? [{ x: p.x, z: p.z }, ...steps.map(({ x, z }) => ({ x, z }))] : null
        at = now
      }
      // (Somebody he follows moves all the time: not worked out at every step of theirs.)
      const moved = to ? far(to, goal) : Infinity
      if (moved > 40 || (moved > 2 && now - at > 800) || (!way && now - at > 5000)) anew()
      let on = way && beside(p, way)
      if (on && on.gap > OFF && now - at > 1200) anew(), (on = way && beside(p, way))
      if (!on) return null
      const ahead = (half) => {
        const rest = way.slice(on.next)
        for (const m of AHEAD) {
          const q = lookAhead(on.at, rest, m)
          if (far(p, q) > 1.2 && lineClear(p, q, open, half)) return q
        }
        return null
      }
      let q = ahead()
      if (!q && now - patched > 400) {
        // Nothing of it in plain reach: he has run past a corner. A short way from right here back into it.
        patched = now
        let k = on.next, from = on.at, left = JOIN
        while (k < way.length - 1 && far(from, way[k]) < left) (left -= far(from, way[k])), (from = way[k++])
        const join = lookAhead(from, [way[k]], left), steps = journey({ x: p.x, z: p.z }, join)
        if (steps?.length) (way = [{ x: p.x, z: p.z }, ...steps.map(({ x, z }) => ({ x, z })), ...way.slice(k)]), (on = beside(p, way)), (q = ahead())
      }
      // (The next corner, however near: what comes after it lies behind the wall he has yet to go round.)
      return q || ahead(0) || way.slice(on.next).find((q) => far(p, q) > 0.3) || goal
    },
  }
}
// Does the marker hang over the head of whoever he is to go to, or show the way at the edge? Over the head within CLOSE metres, but only once he can
// walk straight there: over a head behind a wall it sent him into the wall. Right beside them always, and wherever he can talk to them already.
// blocked(): is there still a way round to go? It is only asked, never searched for, here. At a corner it changes its mind after a moment, not in every frame.
export const CLOSE = 18, BESIDE = 5, MOMENT = 300
export function overHead() {
  let on = false, whose = null, since = null
  return (goal, d, blocked, now) => {
    const fresh = whose !== goal
    whose = goal
    if (d >= CLOSE) return (since = null), (on = false)
    if (d < Math.max(BESIDE, (goal.radius || 0) + 1.5) + (on && !fresh ? 1 : 0)) return (since = null), (on = true)
    const want = !blocked()
    if (fresh || want === on) return (since = null), (on = want)
    since ??= now
    if (now - since >= MOMENT) (since = null), (on = want)
    return on
  }
}
// The nearest point of the way, and the corner that comes after it; of two alike, the one further on.
function beside(p, way) {
  let best = { gap: Infinity }
  for (let i = 1; i < way.length; i++) {
    const a = way[i - 1], x = way[i].x - a.x, z = way[i].z - a.z, l = x * x + z * z
    const t = l ? Math.max(0, Math.min(1, ((p.x - a.x) * x + (p.z - a.z) * z) / l)) : 0
    const at = { x: a.x + x * t, z: a.z + z * t }, gap = far(p, at)
    if (gap < best.gap + 0.3) best = { gap, at, next: i }
  }
  return best
}
// His push on the stick, helped round a corner. Only when it runs into something, and only when it goes more or less where the arrow points: then
// he takes the few metres round it as he would on a tap on the street, for as long as he pushes that way. In the open his push is his own, and he
// is never taken against it. It is looked at in every frame, so it doesn't matter how slow the phone is, or how late he sees the arrow turn.
// wet(x, z): is that metre river? At the water's edge nobody is taken anywhere.
export function helper(journey, open, wet = () => false) {
  let route = null, first = null
  const along = (a, b) => a.x * b.x + a.z * b.z
  // What a push would run into within a metre and a half: 'river', 'wall' or ''.
  const block = (p, dir) => {
    if (lineClear(p, { x: p.x + dir.x * 1.5, z: p.z + dir.z * 1.5 }, open, 0.1)) return ''
    for (let m = 0.5; m <= 2.5; m += 0.5) { const x = Math.round(p.x + dir.x * m), z = Math.round(p.z + dir.z * m) ; if (!open(x, z)) return wet(x, z) ? 'river' : 'wall' }
    return 'wall'
  }
  // dir: his push, null when he lets go; to: where the arrow points now, null when nothing may help him (helps, below); join: some metres on along
  // the way (both from the wayfinder). The new spot after d metres, or null: then his own step counts.
  return (p, dir, d, to, join) => {
    if (!dir || !to || !join) return (route = null)
    const leg = (q) => { const l = far(p, q) || 1 ; return { x: (q.x - p.x) / l, z: (q.z - p.z) / l } }
    if (route) while (route.length && far(p, route[0]) < 0.05) route.shift()
    if (route && (!route.length || along(dir, first) < 0.5 || along(dir, leg(route[0])) < LIMIT)) route = null
    if (!route) {
      if (along(dir, leg(to)) < 0.5 || block(p, dir) !== 'wall') return null
      const steps = journey({ x: p.x, z: p.z }, join)
      if (!steps?.length || along(dir, leg(steps[0])) < LIMIT) return null
      ;(route = steps.map(({ x, z }) => ({ x, z }))), (first = dir)
    }
    let q = { x: p.x, z: p.z }
    while (d > 0 && route.length) {
      const l = far(q, route[0])
      if (l && along(dir, { x: (route[0].x - q.x) / l, z: (route[0].z - q.z) / l }) < LIMIT) break
      if (l <= d) (q = route.shift()), (d -= l)
      else (q = { x: q.x + ((route[0].x - q.x) * d) / l, z: q.z + ((route[0].z - q.z) * d) / l }), (d = 0)
    }
    return q.x === p.x && q.z === p.z ? null : { x: q.x, z: q.z }
  }
}
const LIMIT = 0 // he is never taken back against his push: straight to the side of it is as far as it goes
// Whether anything of this is for him now: not in a fight, a race or a game, not while his hands are busy with a puzzle or a scene, not in the baths,
// and not while he rides or is being carried off.
export const mayHelp = ({ fight, race, game, hands, bath, away } = {}) => !(fight || race || game || hands || bath || away)
// Which way on the picture he has to push to go from p to q: right and down, for a camera that looks along yaw. (Worked out flat: seen three metres on,
// a step up or a terrace's edge moves the spot on the picture, and the arrow pointed back down the stairs.)
export function pushed(p, q, yaw) {
  const l = far(p, q) || 1, x = (q.x - p.x) / l, z = (q.z - p.z) / l, c = Math.cos(yaw), s = Math.sin(yaw)
  return [x * c - z * s, (x * s + z * c) * 0.56] // (0.56: the ground lies flat in the picture)
}
