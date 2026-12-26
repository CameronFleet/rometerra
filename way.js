// Where the arrow points: along the way he can really walk. The straight line to a place often ends at a wall, a stand or the river, and nobody
// walks him there any more (Cameron, 26 Dec 2026). Pure: tested in node.
import { lineClear, lookAhead } from './movement.js'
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
      return q || ahead(0) || way.slice(on.next).find((q) => far(p, q) > 1.2) || goal
    },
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
// he takes the few metres round it as he would on a tap on the street, for as long as he pushes on. In the open his push is his own. It is looked
// at in every frame, so it doesn't matter how slow the phone is, or how late he sees the arrow turn.
export function helper(journey, open) {
  let route = null, first = null
  const along = (a, b) => a.x * b.x + a.z * b.z
  // dir: his push; to: where the arrow points now; join: some metres on along the way (both from the wayfinder). The new spot after d metres, or null.
  return (p, dir, d, to, join) => {
    const leg = (q) => { const l = far(p, q) || 1 ; return { x: (q.x - p.x) / l, z: (q.z - p.z) / l } }
    if (route) while (route.length && far(p, route[0]) < 0.05) route.shift()
    if (route && (!route.length || !to || (along(dir, first) < 0.2 && along(dir, leg(route[0])) < 0.2))) route = null
    if (!route) {
      if (!to || along(dir, leg(to)) < 0.2 || lineClear(p, { x: p.x + dir.x * 1.5, z: p.z + dir.z * 1.5 }, open, 0.1)) return null
      const steps = journey({ x: p.x, z: p.z }, join)
      if (!steps?.length) return null
      ;(route = steps.map(({ x, z }) => ({ x, z }))), (first = dir)
    }
    let q = { x: p.x, z: p.z }
    while (d > 0 && route.length) {
      const l = far(q, route[0])
      if (l <= d) (q = route.shift()), (d -= l)
      else (q = { x: q.x + ((route[0].x - q.x) * d) / l, z: q.z + ((route[0].z - q.z) * d) / l }), (d = 0)
    }
    return { x: q.x, z: q.z }
  }
}
