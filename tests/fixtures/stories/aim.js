// Test clock only. Wait at each decision for a real tap. No arena commands,
// forced damage, input events or changes to the outcome.
import { Vector3 } from 'three'
import { safeSpot } from '../../../src/arena/arena.js'
import { inShape } from '../../../src/arena/foes.js'

const dodged = new WeakSet()
export function aim(world, w, h) {
  const { q, f, me } = world.fight
  function project(target, y, kind) {
    const v = new Vector3(target.x, y, target.z).project(world.camera)
    return { x: Math.round((1 + v.x) * w / 2), y: Math.round((1 - v.y) * h / 2), kind, phase: q.phase }
  }
  for (let i = 0; i < 150; i++) {
    if (world.fight.ended) return { kind: q.status }
    const t = f.tele
    if (world.fight.food && q.you.hp < q.you.max * 0.64 && q.t - q.you.eatAt >= 1800) return { kind: 'eat' }
    if (!t && q.you.fight < 0 && !f.chain && !f.dash) return project(f, 0.86, 'attack')
    if (t && !dodged.has(t) && q.t - t.start >= 500 && inShape(t, me.x, me.z)) {
      // Ask for reachable paving that a thumb can actually hit. The arena
      // camera can pull in between attacks and the footer covers the centre.
      const open = (x, z) => {
        if (!q.open(x, z)) return false
        const p = project({ x, z }, 0, 'walk')
        return p.x >= 10 && p.x <= w - 10 && p.y >= 90 && p.y <= h - 10 &&
          (Math.abs(p.x - w/2) > 215 || p.y < h - 120)
      }
      const to = safeSpot({ ...q, open }, me, { react: 0 })
      if (to) { dodged.add(t); return project(to, 0, 'walk') }
    }
    world.tick(0.06)
  }
  return null
}
