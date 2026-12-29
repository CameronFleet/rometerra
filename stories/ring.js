import { Group } from 'three'
import { createQuestFight } from '../src/arena/arena.js'
import { fighter, strike } from '../src/arena/brawl.js'
import { vowModifiers } from '../src/quests/vows.js'

export function report(q, extra = {}) {
  return {
    ...extra,
    phase: extra.phase ?? q?.phase ?? 0,
    dodged: extra.dodged ?? (q?.stats?.opens > 0),
    hurt: extra.hurt ?? (q?.stats?.taken > 0),
    ate: extra.ate ?? (q?.you?.eatAt >= 0),
  }
}

// The story owns the arena's movement and poses. Use the same rolls and
// protection as the street when it asks for an arena on its own paving.
export function ring(ctx, def, { mount, onEnd, phase = 0, ...options }) {
  const scene = new Group()
  ctx.scene.add(scene)
  let world, closed = false, arena, early
  function create(settings = {}) {
    return arena = createQuestFight(def, {
      centre: ctx.hero, hero: fighter(ctx.s), phase,
      scale: damage => damage * vowModifiers(ctx.s).damage.close,
      strike(a, d, random) {
        const roll = {}
        const dmg = strike({ accuracy: a.acc, hit: a.hit }, { defence: d.def, block: d.block }, random, roll)
        return { dmg, kind: roll.kind || 'miss' }
      },
      ...settings,
    })
  }
  function end(status, extra) {
    if (closed) return
    if (!world) {
      early ??= [status, extra]
      return
    }
    closed = true
    const result = report(world.q || world.fight?.q || world.b?.q || arena, extra)
    try {
      if (status === 'left') world.leave?.()
    } finally {
      try { world.dispose?.() } finally {
        scene.removeFromParent()
        onEnd(status, result)
      }
    }
  }
  const opts = { ...options, phase, def, create, onEnd: end }
  // Keep the live phone and reduced-motion getters across a resize.
  const local = Object.defineProperties({}, Object.getOwnPropertyDescriptors(ctx))
  Object.assign(local, opts, { scene, tap: null })
  try {
    world = mount(local, opts)
    if (!world || typeof world.then === 'function') throw Error('Expected a synchronous ring mount')
  } catch (error) {
    closed = true
    scene.removeFromParent()
    throw error
  }
  if (early) end(...early)
  return {
    scene,
    get health() {
      const q = world.q || world.fight?.q || world.b?.q || arena
      return q?.you ? [q.you, ...q.foes].map(a => a.hp + ' / ' + a.max).join('  ·  ') : ''
    },
    tick(dt) { if (!closed) world.tick?.(dt) },
    tap(hit) { if (!closed) (local.tap || world.tap)?.call(world, hit) },
    leave() { end('left') },
  }
}
