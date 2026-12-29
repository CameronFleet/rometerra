import * as T from 'three'
import { approach } from './thresholds.js'
import { places } from './places.js'
import { loan } from './practice.js'
import { healing } from '../../src/game/game.js'
import { current } from './rules.js'
import { neighbourhood, chooseView, positionEye } from './sight.js'

export function clearShot(world, own, aim, eye, targets) {
  const floor = aim.y - 1
  const blocked = neighbourhood(world, own, new T.Vector3(aim.x, floor, aim.z))
  const view = chooseView(blocked, aim, eye, floor, targets, 1)
  return positionEye(aim, eye.clone(), view).sub(aim)
}

// One immutable context per token. The engine keeps the position private
// while intro is present, and keeps choices in the quest, not in slot.data.
export function city(host, mount) {
  const q = host.s.quests['st-post']
  const flags = { ...q.flags, ...host.data.post }
  flags.witness ||= flags.sign
  flags.rescued ||= flags.rescue
  const data = { ...host.data, at: host.data.at ?? q.at, flags }
  const step = current(data)
  const { scene } = host
  scene.name = 'post:visit'
  scene.userData.at = step.at
  const anchors = Object.fromEntries(Object.entries(places).map(([key, p]) =>
    [key, { ...(approach(key, p)), radius: 2.4 }]))
  const anchor = anchors[step.goal.place]
  let local, framed = false, last = '', closed = false
  let blocked, pose, setup, angle, clearTo
  // The camera can stand well beyond the hands, especially in portrait.
  // Keep one clearing for the visit and grow it only when the lens moves out.
  function clearing(at, radius) {
    let release = host.clearing(at, radius)
    if (!['map','wheat','share','oil'].includes(step.id) && step.goal.place !== 'loom') return release
    clearTo = eye => {
      const reach = Math.ceil(Math.hypot(eye.x - at.x, eye.z - at.z) + 1.5)
      if (reach <= radius) return
      release()
      radius = reach
      scene.userData.clearing.r = radius
      release = host.clearing(at, radius)
    }
    return () => { clearTo = null; release() }
  }
  const camera = {
    hold: host.camera.hold,
    release() {
      pose = setup = blocked = edges = null
      framed = false
      host.camera.release()
    },
  }
  function frame(x, y, z, span, tilt, root = scene.children[0]) {
    if (root && !closed) pose = { x, y, z, span, tilt, root }
  }
  const aspectRatio = () => (globalThis.innerWidth || 390) / (globalThis.innerHeight || 844)
  // On the phone the picture is only as wide as the people and the things to touch: nothing is gained from the street beside them.
  // It only ever widens within one scene, when a hand or something to touch goes further out, so it never sways.
  let edges
  function closer(root, targets, widest, scene) {
    if (edges?.scene !== scene) edges = { scene, from: Infinity, to: -Infinity }
    let { from, to } = edges
    for (const at of targets) {
      const { x } = root.worldToLocal(at.clone())
      from = Math.min(from, x)
      to = Math.max(to, x)
    }
    for (const [x] of root.userData.subjects || []) (from = Math.min(from, x)), (to = Math.max(to, x))
    // (Flavia stays in the picture at her own table, also while she says nothing.)
    const host = step.goal.place === 'forum' && root.children.find(o => o.visible && o.userData.postActor === 'flavia')
    if (host) (from = Math.min(from, host.position.x)), (to = Math.max(to, host.position.x))
    Object.assign(edges, { from, to })
    return from > to ? null : { x: (from + to) / 2, width: Math.min(widest, Math.max(3.3, to - from + 1.5)) }
  }
  // Compose once after the actors, hands and speaker have their final poses.
  function compose() {
    if (!pose || closed) return
    const { x, y, z, span, tilt, root } = pose
    const aim = root.localToWorld(new T.Vector3(x, y, z))
    const aspect = aspectRatio()
    // On a wide screen the garden and the portico would stretch two
    // rooms across. Follow the work on the bench and the run up the steps.
    const close = aspect > 1 && [110, 120].includes(step.at)
    let width = close ? 5.1 : span
    const portrait = aspect < .8
    const targets = [], labels = []
    root.traverseVisible(o => {
      if (o.userData.postActor === 'hero' || step.id === 'shield' && o.name === 'flavia' || o.userData.speaking || speaker && o.userData.postActor === speaker.toLowerCase()) {
        targets.push(o.localToWorld(new T.Vector3(0, 1.3, 0)))
        labels.push(o.name)
      }
      if (o.name.startsWith('touch:')) {
        targets.push(o.getWorldPosition(new T.Vector3()))
        labels.push(o.name)
      }
    })
    if (step.at === 20) targets.push(root.localToWorld(new T.Vector3(.91, 0, -.42)))
    const near = portrait && !['baths', 'loom'].includes(step.goal.place) && step.id !== 'run' && closer(root, targets, width, [Math.round(span), root.userData.setup].join('/'))
    if (near) aim.copy(root.localToWorld(new T.Vector3(near.x, y, z)))
    if (near) width = near.width
    const range = width * Math.max(1 / aspect, 1.02) / (2 * Math.tan(49 * Math.PI / 360)) + 1.1
    const eye = aim.clone().add(new T.Vector3(0, range * Math.sin(tilt), range * Math.cos(tilt)).applyQuaternion(root.quaternion))
    if (aspect < .8) aim.y -= range * .035
    const key = [aspect, Math.round(span), root.userData.setup, speaker, ...labels].join('/')
    if (key !== setup) {
      for (const p of root.userData.subjects || []) targets.push(root.localToWorld(new T.Vector3(...p)))
      if (!ctx.portraitBath && step.goal.place !== 'loom') blocked ??= neighbourhood(scene.parent?.parent, scene, root.position)
      angle = chooseView(blocked, aim, eye, root.position.y, targets, aspect, step.goal.place)
      setup = key
    }
    positionEye(aim, eye, angle)
    clearTo?.(eye)
    if (step.id === 'lamp' || step.id === 'shield' || ['baths', 'loom'].includes(step.goal.place)) {
      // Face the rings squarely to the lens. Scale the picking
      // sphere with its rim so the whole lit area takes a thumb tap.
      const back = eye.clone().sub(aim).normalize()
      const pixel = 2 * Math.tan(angle.fov * Math.PI / 360) / (globalThis.innerHeight || 844)
      root.traverseVisible(o => {
        if (!o.name.startsWith('touch:')) return
        const centre = o.getWorldPosition(new T.Vector3())
        const depth = eye.clone().sub(centre).dot(back)
        o.lookAt(centre.add(back))
        o.scale.setScalar(Math.max(1, 50 * pixel * depth / .76))
      })
    }
    framed = true
    host.camera.hold(eye, aim, 0, { fov: angle.fov, hideHero: true })
  }
  const films = new WeakMap()
  function film(shot) {
    if (!shot) return
    if (films.has(shot)) return films.get(shot)
    const wrapped = { ...shot, run(host, t) {
      shot.run(host, t)
      speaker = shot.lines?.findLast(l => l.at <= t)?.who
      compose()
    } }
    films.set(shot, wrapped)
    return wrapped
  }
  let speaker, resetCast
  function groupTalk() {
    const root = scene.children[0]
    if (!root || !speaker) return
    const cast = root.children.filter(o => o.visible && o.userData.postActor)
    const hero = cast.find(o => o.userData.postActor === 'hero')
    const name = { Lucius: 'hero', Bathkeeper: 'keeper', Prima: 'prima', Porter: 'porter' }[speaker] || speaker.toLowerCase()
    const who = cast.find(o => o.name === name || o.userData.postActor === name) ||
      (['keeper','prima'].includes(name) && cast.find(o => o.name === 'witness'))
    if (!who || !hero) return
    const poses = cast.map(o => [o, o.position.clone(), o.rotation.y])
    resetCast = () => {
      for (const [o, p, yaw] of poses) {
        o.position.copy(p)
        o.rotation.y = yaw
        delete o.userData.speaking
      }
    }
    who.userData.speaking = true
    if (who !== hero) who.rotation.y = Math.atan2(hero.position.x - who.position.x, hero.position.z - who.position.z)
    let free = who === hero ? 2 : 1, back = 0
    for (const o of cast) {
      if (o === who || o === hero || o.position.distanceTo(who.position) > 3) continue
      if (free-- > 0) continue
      const side = who.position.x > 0 ? -1 : 1
      o.position.set(side * (3.15 + .71 * (back % 2)), 0, -2.8 - Math.floor(back++ / 2))
      o.rotation.y = side * .69
    }
  }
  function ui({ goal, who, line, actions = [] }) {
    speaker = actions[0]?.[0] === 'Continue' ? who : null
    const hint = line || goal || step.goal.text
    const [verb, fn] = actions[0] || ['Hint', null]
    const key = [who, verb, hint].join('/')
    if (closed || last === key && !fn) return
    last = key
    host.prompt(verb, fn, { who, text: hint, kind: fn ? 'speech' : undefined })
  }
  let post = host.data.post || {}
  function save(patch) {
    const next = { ...post, ...patch }
    if (!host.checkpoint({ post: next })) return false
    post = next
    return true
  }
  const ctx = {
    ...host, data, camera, clearing, city: true, places: anchors, frame, ui,
    get portraitBath() { return step.goal.place === 'baths' && aspectRatio() < .8 },
    play: (shot, options) => host.play(film(shot), options),
    speaker(name) {
      resetCast?.()
      speaker = name
      groupTalk()
    },
    checkpoint: ({ retry }) => retry && host.checkpoint({ retry, post: host.data.post || {} }),
    act(id, evidence = {}, after) {
      if (flags.ask && id === 'sign') {
        if (!save({ ask: false, witness: evidence.choice })) return { ok: false }
        Object.assign(flags, { ask: false, witness: evidence.choice })
        return { ok: true, state: data }
      }
      const proof = { ...evidence, worked: true }
      if (id === 'snatch') {
        proof.status = evidence.result
        proof.checkpoint = { post: { hurt: evidence.hurt, ate: evidence.ate } }
      }
      if (id === 'meal' && evidence.choice === 'eat' && host.s.meal < healing.bread)
        proof.effects = loan(host.s, id) ? [host.give('bread'), host.eat()] : [host.eat()]
      if (id === 'shield' && !loan(host.s, id)) proof.effects = [host.equip('parma')]
      return host.commit(id, proof, film(after))
    },
  }
  const auto = step.id === 'meal' && (flags.ate || !flags.hurt || host.s.meal >= healing.bread) ? 'save' :
    step.id === 'sign' && flags.witness ? (flags.witness === 'keeper' ? 'keeper' : 'heir') :
      (step.id === 'shield' && flags.equipped) || (['rescue', 'bucket'].includes(step.id) && flags.rescued)
  host.prompt('Hint', null, { text: step.goal.text })
  // Imports resolve between draws. The last lens can still be looking
  // at the thief. Publish the street and letter only in the frame that
  // composes their first shot, after Lucius has reached the approach.
  const street = ['walk', 'letter', 'shield'].includes(step.id)
  if (!auto && !street) local = mount(ctx)
  compose()

  function dispose() {
    if (closed) return
    closed = true
    local?.dispose()
    camera.release()
  }
  return {
    hands: true,
    tick(dt) {
      if (closed) return
      if (auto) {
        if (Math.hypot(host.hero.x - anchor.x, host.hero.z - anchor.z) <= 2.4)
          ctx.act(step.id, typeof auto === 'string' ? { choice: auto } : {})
        return
      }
      if (!local) {
        if (Math.hypot(host.hero.x - anchor.x, host.hero.z - anchor.z) > anchor.radius) return
        local = mount(ctx)
      }
      resetCast?.()
      resetCast = null
      local.tick(dt)
      if (!closed) groupTalk()
      compose()
    },
    tap(hit) {
      if (closed || !local) return false
      const held = framed
      local.tap(hit)
      return held
    },
    leave: dispose, dispose,
  }
}
