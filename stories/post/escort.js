import * as T from 'three'
import { route } from '../../src/city/world.js'
import { locate } from './places.js'
import { figure, free } from './props.js'

export function nearby(ctx, stop) {
  const p = locate(ctx, stop)
  // Match gathering and workshop reach. A landmark radius can include the
  // entire building, so its scene uses the actual aisle or entrance instead.
  const reach = Math.max(2.4, Math.min(4.5, p.radius || 0))
  const close = point => Math.hypot(point.x - ctx.hero.x, point.z - ctx.hero.z) <= reach
  return close(p) || !!p.approach && close(p.approach)
}

// The city walks the companions behind Lucius. Felix runs in front to point.
export function escort(ctx, stop, state) {
  const root = new T.Group()
  root.name = 'post:escort'
  ctx.scene.add(root)
  const stops = []
  let boy
  function add(name, look, size) {
    const a = figure(root, look, 0, 0, 0, size)
    a.g.name = name
    if (name === 'felix') boy = a
    else stops.push(ctx.follow(a))
  }
  if (state.at >= 90) add('felix', 'runner:felix', .77)
  if (state.flags.witness && state.at >= 190) add('witness', state.flags.witness === 'keeper' ? 'porter:bathkeeper' : 'livia:prima', 1)
  if (state.flags.rescued && state.at >= 250) add('tenant', 'vendor:tenant', 1)
  let previous
  const dest = locate(ctx, stop)
  let ahead = [], lead = 0
  // Keep a short lead on the actual walking route. Reuse it until Lucius
  // turns off it. No straight-line pointing through a shop or courtyard.
  function guide(x, z, dt) {
    const distance = p => Math.hypot(p.x - x, p.z - z)
    while (ahead.length > 1 && distance(ahead[1]) < distance(ahead[0])) ahead.shift()
    if (!ahead.length || distance(ahead[0]) > 1.55) {
      ahead = [{ x, z }, ...route({ x, z }, dest.approach || { x: dest.x, z: dest.z }) || []]
      lead = 0
    }
    lead = Math.min(2, lead + dt * 3.7)
    const j = Math.min(ahead.length - 1, Math.floor(lead))
    const a = ahead[j], b = ahead[j + 1] || a
    const k = lead - j
    const p = { x: a.x + k * (b.x - a.x), z: a.z + k * (b.z - a.z) }
    if (distance(p) > 3.9) return null
    const to = ahead[j + 2] || b
    return { ...p, yaw: Math.atan2(to.x - p.x, to.z - p.z) }
  }
  function tick(t, dt) {
    if (nearby(ctx, stop)) return true
    const { x, z, yaw = 0 } = ctx.hero
    if (!boy) return false
    const p = guide(x, z, dt) || { x, z, yaw }
    const h = ctx.floor(p.x, p.z)
    const height = ctx.floor(x, z)
    if (h != null && (height == null || Math.abs(height - h) <= 1.2)) boy.g.position.set(p.x, h, p.z)
    else boy.g.position.set(x, height ?? 0, z)
    boy.g.rotation.y = p.yaw
    const moved = previous && Math.hypot(x - previous.x, z - previous.z) > .01
    boy.move(ctx.still ? 0 : t, dt, moved || lead < 2)
    previous = { x, z }
    boy.limbs[2].rotation.x = -1.61
    boy.joints[2].rotation.x = -.12
    return false
  }
  tick(0, 0)
  return { tick, state, dispose() {
    for (const stop of stops) stop()
    free(root)
  } }
}
