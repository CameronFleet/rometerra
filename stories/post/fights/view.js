import * as T from 'three'
import { strikePose } from '../../../src/graphics/animation.js'
import { station } from '../places.js'
import { bout, sidestep } from './first.js'
import { prop, basket, bag, free, figure, rock, sleeve } from '../props.js'

// Frame the two bodies in profile. During a throw keep the warned line
// fixed and include both far corners, the landing and a thumb's clearance
// above the caption. Fit in camera space so the near shoulder counts too.
export function duelCamera(ctx, root, b, food) {
  const w = globalThis.innerWidth || 390, h = globalThis.innerHeight || 844
  const fov = 43, half = Math.tan(fov * Math.PI / 360), aspect = w / h
  const { me, foe } = b, t = foe.tele
  const landing = root.userData.landing = sidestep(b)
  const tilt = t ? .64 : .26
  const dx = me.x - foe.x, dz = me.z - foe.z
  let angle = Math.atan2(-dz, dx)
  // Put the length of the throw into the depth of a portrait screen.
  const last = root.userData.bearing ?? 0
  if (t) {
    // The safe tile must be on the near side. A ray to the other side
    // would hit the thief or Lucius before it reached the paving.
    if (root.userData.cast !== t.start) {
      root.userData.cast = t.start
      const cross = landing && (landing.x - me.x) * Math.cos(t.a) - (landing.z - me.z) * Math.sin(t.a)
      angle = t.a + (cross > 0 ? 1 : -1) * (Math.PI / 2 + (aspect < .8 ? .83 : .16))
    } else angle = last
  } else {
    root.userData.cast = null
    angle += Math.round((last - angle) / Math.PI) * Math.PI
  }
  root.userData.bearing = angle
  const side = new T.Vector3(Math.cos(angle), 0, -Math.sin(angle))
  const out = new T.Vector3(Math.sin(angle) * Math.cos(tilt), Math.sin(tilt), Math.cos(angle) * Math.cos(tilt))
  const up = new T.Vector3().crossVectors(out, side)
  const aim = new T.Vector3((me.x + foe.x) / 2, 1.22, (me.z + foe.z) / 2)
  const horizontal = half * aspect * .96, top = half * .91
  const bottom = half * Math.max(.26, 1 - 2 * (h < 500 ? 117 : 144) / h)
  let left = Infinity, right = -Infinity, high = -Infinity, low = Infinity
  function fit({ x, z }, y, pad, vertical = .08) {
    const d = new T.Vector3(x, y, z).sub(aim)
    const u = d.dot(side), v = d.dot(up), depth = d.dot(out)
    left = Math.min(left, u - pad - horizontal * depth)
    right = Math.max(right, u + pad + horizontal * depth)
    low = Math.min(low, v - vertical - bottom * depth)
    high = Math.max(high, v + vertical + top * depth)
  }
  for (const p of [me, foe]) {
    fit(p, 0, .45)
    fit(p, 1.3, .65)
    fit(p, 2.54, .55)
  }
  if (t) {
    for (const end of [0, t.r]) for (const edge of [-t.w / 2, t.w / 2]) {
      fit({ x: t.x + Math.sin(t.a) * end + Math.cos(t.a) * edge,
        z: t.z + Math.cos(t.a) * end - Math.sin(t.a) * edge }, 0, .16, .18)
    }
    if (landing) fit(landing, 0, .49, .51)
  }
  if (b.hungry && food) fit(food, food.y, .52, .28)
  const range = Math.max(5.7, (right - left) / (2 * horizontal), (high - low) / (top + bottom))
  aim.addScaledVector(side, (left + right) / 2)
  aim.addScaledVector(up, (high + low + (bottom - top) * range) / 2)
  const eye = aim.clone().addScaledVector(out, range)
  root.localToWorld(eye)
  root.localToWorld(aim)
  ctx.camera.hold(eye, aim, 0, { fov, hideHero: true })
}

export function ring(ctx, opts) {
  const b = bout(ctx.s, opts)
  const { root } = station(ctx, 'forum', 'fight')
  const hero = figure(root, 'hero', 0, 1.5, Math.PI)
  const man = figure(root, 'fuller:cutpurse', 0, -1.7)
  sleeve(man)
  const runner = figure(root, 'runner', 1.8, -1.7)
  sleeve(runner)
  const porter = figure(root, 'porter:salt', 2.85, -2.8, -.55)
  const load = prop(root, basket)
  const post = prop(root, bag)
  post.name = 'satchel'
  const meal = prop(root, () => {
    rock(0, 0, 0, .48, .16, .43, 0xe69732)
    for (let i = -1; i < 2; i++) rock(i * .18, .13, 0, .035, .027, .24, 0xffdf7c)
  })
  const offer = new T.Mesh(new T.RingGeometry(.52, .59, 32), new T.MeshBasicMaterial({ color: 0xffe080, side: T.DoubleSide }))
  root.add(offer)
  let bite = -1
  const grip = new T.Vector3()
  const contacts = []
  let hp = [1, 1]
  const fruit = prop(root, () => rock(0, 0, 0, .21, .2, .2, 0xffa122))
  const shards = Array.from({ length: 6 }, () => prop(root, () => rock(0, 0, 0, .091, .056, .12, 0xff9d32)))
  let spill = null
  const warning = new T.Group()
  warning.name = 'throw lane'
  root.add(warning)
  const strip = (colour, opacity) => {
    const m = new T.Mesh(new T.BoxGeometry(1, .016, 1),
      new T.MeshBasicMaterial({ color: colour, transparent: true, opacity }))
    warning.add(m)
    return m
  }
  const base = strip(0xb41719, .62), fill = strip(0xff4923, .82)
  const edges = [-1, 1].map(() => strip(0xffe7ac, 1))
  const halo = new T.Mesh(new T.RingGeometry(.73, .83, 40), new T.MeshBasicMaterial({ color: 0xffcd3b }))
  halo.rotation.x = -Math.PI / 2
  root.add(halo)
  let clock = 0, lift = b.phase ? 1 : 0, leap = -1, stage = b.phase
  const foe = () => b.phase ? runner : man
  function paint(dt) {
    const f = b.foe, a = foe(), t = f.tele
    const { x, z } = b.me
    const centre = Math.min(.83, Math.max(-.83, (x + f.x) * .5))
    const wide = t || b.hungry || Math.abs(x - f.x) > 4
    if (!ctx.city) ctx.frame(wide ? 0 : centre, wide ? .87 : .76, wide ? -.24 : .31, wide ? 8.54 : 6.57, wide ? .58 : .54, root)
    // Label the poses and the visible warning without exposing arena inputs.
    hero.g.userData.attacking = b.q.you.fight >= 0
    hero.g.userData.ate = b.ate
    warning.userData.start = t?.start
    a.g.userData.falling = !!b.dropping
    hero.g.position.set(x, 0, z)
    hero.g.rotation.y = Math.atan2(f.x - x, f.z - z)
    hero.buckler.visible = b.loan || !!ctx.s.kit.shield
    a.g.position.set(f.x, 0, f.z)
    a.g.rotation.y = b.begun ? Math.atan2(x - f.x, z - f.z) : -.19
    runner.g.visible = !!b.phase
    if (b.phase) {
      man.g.position.set(-3.15, 0, -3.6)
      man.rig.position.y = -.36
      man.joints[1].rotation.x = 1.45
      man.body.rotation.x = .44
    }
    hero.move(clock, dt, b.walking, false, b.begun)
    a.move(clock, dt, b.begun && !t && !b.dropping, false, b.begun)
    // The arena rolls on the round. Hold the displayed health and sound
    // for the same contact frame as the borrowed street pose.
    for (const c of contacts) {
      c.left -= dt
      if (c.left <= 0) {
        hp[c.side] = c.hp
        ctx.sound(c.damage ? 'hit' : 'miss')
      }
    }
    while (contacts[0]?.left <= 0) contacts.shift()
    if (leap >= 0 && leap < .52 && !ctx.still) {
      const u = leap / .52
      hero.rig.position.y += .38 * Math.sin(Math.PI * u) - .14 * Math.cos(2 * Math.PI * u)
      hero.limbs[1].rotation.x -= .82 * Math.sin(Math.PI * u)
      hero.joints[3].rotation.x += .81 * Math.sin(Math.PI * u)
      leap += dt
    }
    if (b.dodged || b.phase) lift = Math.min(1, lift + dt * .74)
    porter.g.position.x = 2.05 + lift * 1.19
    if (ctx.city && b.hungry) {
      const bearing = Math.atan2(z - f.z, x - f.x)
      porter.g.position.x = x + 1.54 * Math.cos(bearing) + .32
      porter.g.position.z = z + 1.54 * Math.sin(bearing) - .74
    } else porter.g.position.z = -2.8
    porter.move(clock, dt, lift > 0 && lift < 1)
    porter.limbs[0].rotation.x = porter.limbs[2].rotation.x = -1.15
    load.position.set(porter.g.position.x - .32, .06 + .7 * Math.min(1, lift * 4), porter.g.position.z + .74)
    const fall = Math.min(1, Math.max(0, (b.dropping - 230) / 465))
    a.limbs[2].rotation.x = -1.16 - (b.begun || ctx.still ? 0 : .43 * Math.sin(clock * 3))
    a.joints[2].rotation.x = -.88
    if (fall) {
      a.rig.position.y = -.42 * fall
      a.body.rotation.x = .45 * fall
    }
    grip.set(0, -.29, 0)
    root.worldToLocal(a.joints[2].localToWorld(grip))
    post.position.set(grip.x + .38 * fall, .33 + (grip.y - .96) * (1 - fall * fall), grip.z + .44 * fall)
    post.rotation.z = -.14 + .28 * fall
    post.rotation.x = -.33 * fall
    const liftBread = Math.min(1, Math.max(0, bite * 2.4))
    meal.visible = b.hungry || bite >= 0 && bite < .62
    meal.name = b.hungry ? 'touch:Bread' : ''
    meal.position.copy(load.position)
    meal.position.y += 1.25
    meal.position.lerp(new T.Vector3(x, 1.61, z), liftBread)
    if (bite >= 0) bite += dt
    offer.visible = b.hungry && !t
    offer.position.copy(meal.position)
    offer.rotation.x = -.58
    halo.visible = !t
    halo.position.set(f.x, .04, f.z)
    fruit.visible = false
    warning.visible = !!t
    if (b.begun && !t && f.next > b.q.t && f.next - b.q.t < 420) {
      const wind = 1 - (f.next - b.q.t) / 420
      a.limbs[0].rotation.x = -2.32 * wind
      a.joints[0].rotation.x = -1.15 * wind
    }
    if (t) {
      const u = (b.q.t - t.start) / t.ms
      // The throw travels down the fixed line. The collision still comes
      // from arena, using that same shape when the warning has filled.
      if (!b.phase) {
        fruit.visible = true
        const v = Math.min(1, Math.max(0, (u - .78) / .22))
        const range = Math.max(1, Math.min(t.r, (x - t.x) * Math.sin(t.a) + (z - t.z) * Math.cos(t.a)))
        const travel = v * range
        fruit.position.set(t.x + Math.sin(t.a) * travel - .48 * (1 - v),
          1.93 + .46 * Math.sin(v * Math.PI) - .81 * v * v, t.z + Math.cos(t.a) * travel)
      }
      warning.position.set(t.x, .038, t.z)
      warning.rotation.y = t.a
      base.scale.set(t.w, 1, t.r)
      base.position.z = t.r / 2
      fill.scale.set(t.w, 1, t.r * u)
      fill.position.set(0, .02, t.r * u / 2)
      edges.forEach((e, i) => {
        e.scale.set(.075, 1, t.r)
        e.position.set((i - .5) * t.w, .04, t.r / 2)
      })
      a.limbs[0].rotation.x = -2.32 - .42 * u + Math.max(0, (u - .75) * 6)
      a.joints[0].rotation.x = -1.15
      a.body.rotation.y = .53 * (1 - u)
    }
    for (const [i, piece] of shards.entries()) {
      const age = spill ? clock - spill.time : 1
      piece.visible = age < .83
      if (piece.visible) piece.position.set(spill.x + Math.cos(i) * age,
        .07 + Math.max(0, age * (2.9 - age * 6)), spill.z + Math.sin(i) * age)
    }
    if (ctx.city) duelCamera(ctx, root, b, meal.position)
    ctx.ui({ goal: b.hint, hp: [...hp], name: f.name })
  }
  paint(0)
  return {
    b, hero, actor: foe,
    tick(dt) {
      if (b.outcome) return
      clock += dt
      const events = b.tick(dt * 1000)
      for (const e of events) {
        if (e.type === 'tele') ctx.sound('snap')
        if (e.type === 'fx' && b.phase === stage) {
          const [a, d] = e.from === -1 ? [hero, foe()] : [foe(), hero]
          const left = strikePose(a, d, e.dmg, false) / 1000
          const side = Number(e.from === -1)
          const target = side ? b.foe : b.q.you
          contacts.push({ side, left: (e.lunge ? .215 : left), hp: target.hp / target.max, damage: e.dmg })
          if (e.lunge) {
            leap = 0
            a.action = 'bash'
          }
        }
        if (e.type === 'runner') {
          hp = [1, 1]
          if (ctx.city) ctx.checkpoint({ retry: b.retry })
        }
        if (e.type === 'boom') {
          if (!b.phase) spill = { ...fruit.position, time: clock }
          if (e.hit) {
            hp[0] = b.q.you.hp / b.q.you.max
            ctx.sound('hit')
          }
          foe().action = 'punch'
          foe().elapsed = .12
          if (e.hit) hero.impact = 0
        }
      }
      stage = b.phase
      if (!b.outcome) paint(dt)
    },
    tap(hit) {
      let part = hit.object
      while (part?.parent && part.parent !== root) part = part.parent
      if (b.hungry && (part === load || part === porter.g) || part === meal || part === offer || hit.target === 'bread') {
        if (b.eat()) {
          hp[0] = b.q.you.hp / b.q.you.max
          bite = 0
          ctx.sound('tap')
        }
      } else if (part === foe().g || part === post || part === halo || hit.target === 'foe') b.tap()
      else if (hit.point) b.tap(root.worldToLocal(new T.Vector3(hit.point.x, hit.point.y ?? 0, hit.point.z)))
    },
    leave: b.leave,
    dispose() {
      if (b.outcome !== 'lost' || !ctx.holdLoss) return free(root)
      // The host retires the ring before showing Retry. Keep the tableau
      // alone in the visit, with no live arena or hit targets.
      warning.visible = halo.visible = offer.visible = meal.visible = false
      meal.name = ''
      hero.body.rotation.x = .6
      ctx.holdLoss(root, () => duelCamera(ctx, root, { me: b.me, foe: { x: b.foe.x, z: b.foe.z } }))
    },
  }
}
