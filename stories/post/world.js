import { city } from './city.js'
import { locate } from './places.js'
import { current } from './rules.js'
import { door, doorway } from './scenes/door.js'
import { dialogue, street } from './scenes/round.js'
import { ring } from './fights/view.js'
import { first } from './fights/first.js'
import { family, before, reply } from './scenes/family.js'
import { shutters } from './scenes/shelter.js'
import { escort, nearby } from './escort.js'
import { loan } from './practice.js'
import { hands } from './hands.js'
import { free } from './props.js'

// The host owns navigation between stations. The preview compresses the long
// roads between them into cuts, keeping free movement on each local floor.
export function mount(ctx) {
  return city(ctx, localWorld)
}

// Short replies need a beat. Longer lines get the same reading speed as
// the opening film. Accumulate tenths so the last cue ends exactly on time.
export function exchange(rows) {
  let ticks = 0
  const lines = rows.map(([who, text]) => {
    const at = ticks / 10
    ticks += Math.max(16, Math.ceil(text.length * 10 / 14))
    return { who, text, at }
  })
  return { lines, seconds: ticks / 10 }
}

export function localWorld(ctx) {
  let a, set, fight, scene, work, travel, stopped = false
  let time = 0, place = '', generation = 0, retry = ctx.data.retry || {}
  let clear, late, pending, road, arrived, speech, loss
  const preview = !!ctx.preview
  const label = () => a.goal.text
  function draw(line = {}, actions = [], text = label()) {
    ctx.ui({ goal: text, ...line, actions })
  }
  function clean() {
    work?.dispose()
    work = speech = null
    clear?.()
    clear = null
    if (ctx.city) ctx.camera.release()
    road?.dispose()
    road = null
    if (set) free(set.root)
    set = null
    place = ''
  }
  function prompt() {
    if (a.id === 'walk') return draw({}, [], 'Tap the street to walk to Flavia · +16 Brawling XP')
    const mark = generation
    const id = arrived.flags.ask ? 'sign' : a.id
    const tell = (hint, line) => {
      if (loan(ctx.s, id)) line ??= ['Porter', 'Here. Use this.']
      line ??= id === 'map' ? dialogue.map[0] : id === 'hill' ? reply('hill')[0] : null
      draw(line ? { who: line[0], line: line[1] } : {}, [], hint)
    }
    work = hands(ctx, set, id, tell, choice => {
      if (stopped || mark !== generation) return
      if (arrived.flags.ask) {
        const r = ctx.act('sign', { choice })
        if (stopped) return
        if (!r.ok) return retryStep(prompt)
        clean()
        return enter(r.state)
      }
      const rows = ['map', 'hill'].includes(id) ? [] : late ? reply(id, choice, arrived.flags) : dialogue[id]
      if (id === 'shield' && loan(ctx.s, id)) return advance({ choice })
      if (ctx.city && rows?.length) {
        const { lines, seconds } = exchange(rows)
        const after = { lines, seconds, run(host, t) {
          if (stopped) return
          set.render(id, time + t, 1 / 60, 1, late ? choice : false)
          ctx.speaker(lines.findLast(l => l.at <= t).who)
        } }
        return advance({ choice }, after)
      }
      if (choice && late && !ctx.city) {
        const r = ctx.act(id, { choice })
        if (stopped) return
        if (!r.ok) return retryStep(prompt)
        pending = r.state
      }
      sequence(rows, () => pending ? enter(pending) : advance({ choice }))
    })
  }
  function walkTo(p, arrive) {
    if (arrive) p = { x: -1.19, z: .8 }
    const h = set.hero
    const pos = h.g.position
    const x = Math.max(-2.7, Math.min(2.7, p.x)), z = Math.max(-2.6, Math.min(3.3, p.z))
    h.g.rotation.y = Math.atan2(x - pos.x, z - pos.z)
    travel = { x, z, arrive }
  }
  function advance(evidence = {}, after) {
    if (stopped) return
    const r = ctx.act(a.id, evidence, after)
    if (stopped) return
    if (!r.ok) return retryStep(() => advance(evidence, after))
    if (ctx.city) return
    generation++
    enter(r.state)
  }
  // play may return void, or complete synchronously. While the host owns a
  // film, ordinary station ticks must not overwrite its pose or start it again.
  function play(film, mark, done) {
    const pending = {}
    scene = pending
    const handle = ctx.play(film, { onEnd() {
      if (stopped || generation !== mark || !scene) return
      scene = null
      done()
    } })
    if (scene === pending) {
      if (handle === false) {
        scene = null
        draw({}, [['Retry', () => {
          if (!stopped && generation === mark && !scene) play(film, mark, done)
        }]])
      } else scene = handle || pending
    }
  }
  function retryStep(again) {
    const mark = ++generation
    speech = () => {
      if (stopped || mark !== generation) return
      generation++
      speech = null
      if (again === prompt) {
        work?.dispose()
        work = null
      }
      again()
    }
    draw({ line: 'Still here. Try that again.' }, [['Retry', speech]])
  }
  function opening() {
    set = doorway(ctx)
    const n = ++generation
    const local = { ...door, run(host, t) { door.run({ doorPose: set.pose }, t) } }
    play(local, n, () => {
      clean()
      advance()
    })
  }
  function battle() {
    const n = ++generation
    const def = { ...first(retry.phase), at: locate(ctx, 'forum') }
    let live
    fight = ctx.fight(def, { ...retry, leaves: true, mount(host, options) {
      // The runtime remounts this definition after a loss, including a
      // loss to the second man in a bout begun against the first.
      if (ctx.city && retry.phase) Object.assign(def, first(retry.phase))
      if (loss) free(loss.root)
      loss = null
      const holdLoss = (root, frame) => {
        ctx.scene.add(root)
        loss = { root, frame }
      }
      live = ring({ ...ctx, scene: host.scene, holdLoss }, { ...options, ...retry })
      return live
    }, onEnd(result, details = {}) {
      if (stopped || generation !== n) return
      if (result === 'left' && live) details = live.b.retry
      if (result === 'won' && details.phase === 1 && details.dodged === true) {
        generation++
        fight?.dispose?.()
        fight = null
        advance({ result, phase: 1, dodged: true, hurt: details.hurt ?? true, ate: !!details.ate })
      } else {
        retry = { phase: details.phase || 0, losses: details.losses || 0,
          dodged: !!details.dodged, ate: !!details.ate, hurt: !!details.hurt }
        ctx.checkpoint?.({ retry })
        if (ctx.city) {
          loss?.frame()
          return // Retry and Leave belong to the shared ring.
        }
        const mark = ++generation
        const restart = () => {
          if (stopped || mark !== generation) return
          fight?.dispose?.()
          battle()
        }
        const leave = () => {
          if (stopped || generation !== mark) return
          const parked = ++generation
          fight?.dispose?.()
          fight = null
          ctx.camera?.release?.()
          draw({}, [['Continue', () => {
            if (!stopped && generation === parked) battle()
          }]], retry.phase ? 'Stop the runner' : 'Tap the thief')
        }
        if (result === 'left') return leave()
        draw({ who: 'Porter', line: 'Up you get. Take my shield.' }, [['Try again', restart], ['Leave', leave]], '')
      }
    } })
  }
  function sequence(rows, done) {
    const [first, ...rest] = rows || []
    if (!first) return done()
    const mark = ++generation
    speech = () => {
      if (stopped || mark !== generation) return
      generation++
      speech = null
      sequence(rest, done)
    }
    draw({ who: first[0], line: first[1] }, [['Continue', speech]], '')
  }
  function arrival(p) {
    const next = a.goal.place
    if (place !== next) {
      if (set) clean()
      place = next
      set = family(ctx, place, p.flags)
    }
    late = { u: 0, flags: p.flags }
    set.render(a.id, time, 0, 0)
    if (a.id === 'shutters') {
      const mark = ++generation
      const film = shutters(p.flags.witness !== 'keeper', t => {
        if (!stopped && generation === mark) set.render('shutters', t, 1 / 60, 1, null, t)
      })
      play(film, mark, () => advance())
    } else sequence(before[p.flags.ask ? 'sign' : a.id], prompt)
  }
  function enter(p) {
    work?.dispose()
    work = speech = null
    arrived = p
    a = current(p)
    ctx.onAction?.(a?.at ?? -1)
    travel = pending = late = null
    if (!a) {
      if (!ctx.complete) clean()
      ctx.camera.release?.()
      ctx.complete?.(p)
      return
    }
    const stop = a.goal.place
    if (!preview && !nearby(ctx, stop)) {
      clean()
      road = escort(ctx, stop, p)
      return
    }
    if (ctx.city) {
      const site = locate(ctx, stop)
      const { x, z } = a.id === 'door' ? site.front || site : site.court || site
      const r = a.id === 'snatch' ? 13 : site.court || stop === 'capitol' ? 9 : 4.1
      ctx.scene.userData.clearing = { x, z, r }
      clear = ctx.clearing({ x, z }, r)
    }
    if (p.flags.ask && ctx.city) {
      place = stop
      set = family(ctx, place, p.flags)
      late = true
      set.render(a.id, time, 0, 0)
      return sequence(before.sign, prompt)
    }
    if (a.at >= 140) return arrival(p)
    if (a.id === 'door') return opening()
    if (a.id === 'snatch') return battle()
    const next = preview && a.id === 'aisle' ? 'forum' : a.goal.place
    if (next !== place) {
      if (set) clean()
      place = next
      set = street(place, ctx)
      if (a.id !== 'walk') set.hero.g.position.set(-1.32, 0, 1.18)
    }
    set.render(a.id, time, 0, 0, false)
    prompt()
  }
  function tick(dt) {
    if (stopped) return
    time += dt
    if (road) {
      if (road.tick(time, dt)) {
        const state = road.state
        clean()
        generation++
        enter(state)
      }
      return
    }
    if (scene) return scene.tick?.(dt)
    if (fight) {
      const phase = fight.b?.phase
      fight.tick?.(dt)
      if (!stopped && phase === 0 && fight?.b?.phase === 1) ctx.checkpoint?.({ retry: fight.b.retry })
      return
    }
    if (!set?.render || !a) return
    // Walking away from a station returns everyone to the road. Cancel
    // its old callbacks, keeping any choice already accepted by the host.
    if (!preview && ctx.hero && !nearby(ctx, place)) {
      generation++
      clean()
      return enter(pending || arrived)
    }
    const progress = work?.progress || 0
    if (late) {
      set.render(a.id, time, dt, progress, work?.choice)
      work?.tick(dt, time)
      return
    }
    if (travel) {
      const p = set.hero.g.position
      const dx = travel.x - p.x, dz = travel.z - p.z
      const d = Math.hypot(dx, dz), reach = .04
      if (d <= reach) {
        const arrive = travel.arrive
        travel = null
        if (arrive) return advance()
      } else {
        const k = Math.min(1, dt * (travel.arrive ? .84 : 4.5) / d)
        p.x += k * dx
        p.z += k * dz
      }
    }
    set.render(a.id, time, dt, progress, !!travel)
    work?.tick(dt, time)
  }
  function tap(hit) {
    if (stopped || scene) return false
    if (fight) return fight.tap?.(hit)
    if (speech) {
      speech()
      return true
    }
    if (work) return work.tap(hit)
    if (!set || a?.id !== 'walk' || !hit.point) return false
    const p = ctx.city ? set.root.worldToLocal(hit.point.clone()) : hit.point
    const close = Math.hypot(p.x - set.target.x, p.z - set.target.z + .46) < 2.75
    if (close) walkTo(set.target, true)
    else walkTo(p, false)
  }
  function dispose() {
    if (stopped) return
    stopped = true
    generation++
    scene?.dispose?.()
    fight?.dispose?.()
    if (loss) free(loss.root)
    clean()
    ctx.camera.release?.()
  }
  enter(ctx.data)
  function leave() {
    if (stopped) return
    fight?.leave?.()
    dispose()
  }
  return { tick, tap, dispose, leave, actor: () => fight?.actor?.(), get combat() { return fight?.b } }
}
