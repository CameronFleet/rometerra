import { seal, walk, directions, won } from '../src/city/streets.js'
export function move(s) {
  const b = s.watch.board
  if (b.tiles) {
    const sol = seal(973 + s.watch.index * 173).tiles
    return b.tiles.findIndex((v, i) => sol[i] !== v)
  }
  const adjacent = b.enemies.filter((e) => directions(b.at).includes(e.p))
  if (adjacent.length > 1) return b.focus >= 3 ? 'rally' : 'brace'
  if (adjacent.length) return b.focus >= 3 ? 'rally' : adjacent[0].p
  const target = b.goals[0] ?? (b.clear ? b.enemies[0]?.p : null) ?? b.exit
  return walk(b.at, target, b.walls)[0]
}
// Find a screen point where hovering the 3D view shows a tip matching `re`
// (e.g. /Spring water/), clear of rival labels. The camera and scenery change
// between rounds and round 13 rivals roam the Forum (a click within 32 px of
// one starts a fight before any building is considered), so tests look the
// target up instead of tapping fixed pixels. Hover is simulated with mouse
// pointer events on the canvas, so it works in touch contexts too.
export async function spot(page, re, step = 10) {
  return page.evaluate(
    ([src, flags, step]) => {
      const re = new RegExp(src, flags)
      const canvas = document.querySelector('#world'),
        tip = document.querySelector('#tip')
      const rivals = [...document.querySelectorAll('#turf > div')].slice(0, -1).filter((el) => !el.hidden)
      const clear = (x, y) =>
        rivals.every((el) => {
          const r = el.getBoundingClientRect()
          const inside = x >= r.left - 12 && x <= r.right + 12 && y >= r.top - 12 && y <= r.bottom + 12
          return !inside && Math.hypot(x - (r.left + 59), y - (r.top + 46)) > 60
        })
      const covered = (x, y) => document.elementFromPoint(x, y) !== canvas
      const hits = []
      for (let y = step; y < innerHeight; y += step)
        for (let x = step; x < innerWidth; x += step) {
          if (covered(x, y)) continue
          canvas.dispatchEvent(new PointerEvent('pointermove', { clientX: x, clientY: y, pointerType: 'mouse', pointerId: 99, bubbles: true }))
          if (tip.style.display === 'block' && re.test(tip.textContent) && clear(x, y)) hits.push([x, y])
        }
      canvas.dispatchEvent(new PointerEvent('pointerleave', { pointerId: 99 }))
      tip.style.display = 'none'
      if (!hits.length) return null
      // The middle of the target: the hit with the most hit neighbours.
      const score = ([x, y]) => hits.filter(([u, v]) => Math.abs(u - x) <= step * 2 && Math.abs(v - y) <= step * 2).length
      return hits.reduce((a, b) => (score(b) > score(a) ? b : a))
    },
    [re.source, re.flags, step],
  )
}
