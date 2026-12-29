import { Object3D, Vector3 } from 'three'
import { animate } from '../src/graphics/animation.js'

const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const model = a => a.g || a
const sample = (a, b, f) => ({ x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f })

// A short queue of the leader's actual footsteps. Spend distance along
// segments, never a straight line towards a goal across a corner.
export function companions(ctx) {
  const members = new Map()
  let time = 0
  function follow(actor, { of = ctx.hero, gap = 1.25 } = {}) {
    const g = model(actor)
    if (!g?.isObject3D || !Number.isFinite(gap) || gap <= 0) return false
    members.get(g)?.stop()
    if (!g.parent) ctx.scene.add(g)
    // City's person() normally adds the road height in updateMatrix.
    // Here the world-space floor already includes the stairs and street.
    if (actor.rig && actor.limbs) g.updateMatrix = Object3D.prototype.updateMatrix
    // Two companions given the same place form a file instead of overlapping.
    for (const other of members.values())
      if (model(other.of) === model(of) && Math.abs(other.gap - gap) < .65) gap = other.gap + 1.25
    const path = [], point = new Vector3()
    let cursor = 0, yaw, last
    function stop() {
      if (members.get(g)?.stop === stop) members.delete(g)
    }
    function height(p) { return ctx.floor(p.x, p.z) }
    function clear(a, b) {
      const n = Math.ceil(distance(a, b) / .2)
      let y = a.y
      for (let i = 1; i <= n; i++) {
        const h = height(sample(a, b, i / n))
        if (h == null || Math.abs(h - y) > .85) return false
        y = h
      }
      return true
    }
    // On a reload, doorway or region cut, find a short, clear approach
    // behind the leader on this floor. No trail is written to the save.
    function join(head, angle) {
      path.length = 0
      cursor = 0
      for (const radius of [gap, gap * .65, .55]) {
        for (let i = 0; i < 16; i++) {
          const a = angle + Math.ceil(i / 2) * (i % 2 ? 1 : -1) * Math.PI / 8
          const foot = { x: head.x + Math.sin(a) * radius, z: head.z + Math.cos(a) * radius, d: 0 }
          if (!clear(head, foot)) continue
          foot.y = height(foot)
          head.d = radius
          path.push(foot, head)
          yaw = a + Math.PI
          return
        }
      }
      path.push(head)
    }
    function tick(dt) {
      const leader = model(of)
      const { x, z } = leader.isObject3D ? leader.getWorldPosition(point) : leader
      const head = { x, z, d: 0 }
      head.y = height(head)
      if (head.y == null) {
        path.length = 0
        return
      }
      const prev = path.at(-1), moved = prev ? distance(prev, head) : Infinity
      if (!prev || moved > 4 || Math.abs(head.y - prev.y) > 1.25 || !clear(prev, head)) {
        join(head, of.yaw ?? ((leader.rotation?.y ?? Math.PI) - Math.PI))
      } else if (moved > .015) {
        head.d = prev.d + moved
        path.push(head)
      }
      const back = path.at(-1).d - cursor - gap
      if (back > 0) cursor += Math.min(back, dt * (4.6 + back * 5))
      while (path.length > 1 && path[1].d <= cursor) path.shift()
      const [a, b] = path
      const at = b ? sample(a, b, (cursor - a.d) / (b.d - a.d)) : a
      const y = height(at)
      if (y == null) {
        path.length = 0
        return
      }
      const walk = !!last && distance(last, at) > .001
      if (b) yaw = Math.atan2(b.x - a.x, b.z - a.z)
      point.set(at.x, y, at.z)
      g.parent?.worldToLocal(point)
      g.position.copy(point)
      g.rotation.y = (yaw ?? 0) - (g.parent?.rotation.y || 0)
      last = at
      if (actor.move) actor.move(ctx.still ? 0 : time, dt, walk)
      else if (actor.limbs && actor.joints) animate(actor, time, dt, walk)
    }
    members.set(g, { tick, stop, of, gap })
    tick(0)
    return stop
  }
  return {
    follow,
    get active() { return members.size > 0 },
    tick(dt) {
      time += dt
      for (const member of members.values()) member.tick(dt)
    },
    clear() { members.clear() },
  }
}
