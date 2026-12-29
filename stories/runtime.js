import * as T from 'three'
import { regionOf } from '../src/map/regions.js'
import { person, crowdGround } from '../art.js'
import { elevation } from '../src/map/geography.js'
import { distance, nearest, walkable } from '../src/city/world.js'
import { startArena } from '../src/arena/arena-view.js'
import { companions } from './follow.js'
import { street } from './street.js'
import { ring, report } from './ring.js'
import { playable, hasWages } from './old.js'
import { goods } from './store.js'
import { context } from './ctx.js'
import { legacy as oldDone } from './line.js'
import { registerStories, current, finished, follow, checkpoint, act, skip, replay, replaying, playing, waiting } from './engine.js'

// The build validates the full registry. The shipped game only imports enabled slots.
export async function load(host, switches, specs) {
  return runtime(host, registerStories(specs ?? await playable(switches)), switches)
}

const cues = { hit: 'hit', miss: 'miss', snap: 'tap', tap: 'tap', coin: 'coin', door: 'hit', water: 'miss', fire: 'tap' }
const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
// A verb on an object describes the gesture. It never authorises a button.
const speech = verb => /^(talk|ask|say|speak|tell|discuss|reply|listen|answer|greet|thank)\b/i.test(verb)
const allowed = (verb, kind) => ['speech', 'leave', 'menu'].includes(kind) || speech(verb) || verb === 'Leave'
const point = v => Array.isArray(v) ? [...v] : [v.x, v.y, v.z]
const floor = (x, z) => Number.isFinite(x) && Number.isFinite(z) && walkable(Math.round(x), Math.round(z)) ? elevation(x, z) : null

// Keep the underlying routes intact. Each passer has a stable viewing
// position until the clearing is released, including under the film lens.
export function clearing({ x, z }, radius, open = crowdGround) {
  const watchers = new WeakMap()
  function watch(actor, u, v) {
    if (watchers.has(actor)) return watchers.get(actor)
    if (Math.hypot(u - x, v - z) >= radius) return null
    const base = Math.atan2(u - x, v - z)
    for (let i = 0; i < 16; i++) {
      const a = base + Math.ceil(i / 2) * (i % 2 ? 1 : -1) * Math.PI / 8
      const X = x + Math.sin(a) * (radius + .45), Z = z + Math.cos(a) * (radius + .45)
      if (!open(Math.round(X), Math.round(Z))) continue
      const place = { x: X, z: Z, yaw: a + Math.PI }
      watchers.set(actor, place)
      return place
    }
    return false
  }
  return { x, z, r: radius, watch }
}

// One action owns one world. Every callback, including one from a late import,
// belongs to that visit and the token it started with.
export function runtime(host, stories, switches = {}) {
  const { s, p, view, save, hud, notify, travel, source } = host
  const contacts = [], pins = host.mapExtras || []
  const ground = (x, z) => floor(x, z) == null ? null : (view.floor?.(x, z) ?? elevation(x, z))
  let visit, shot, film, bout, pending
  let held, linger = 0 // the last lens, for the moment in which one step hands over to the next at the same place (or where the saved step takes him: `ridden`)
  const root = new T.Group()
  const local = at => regionOf(at) === (view.region ?? null)
  const place = (spec, key) => {
    const at = spec.places[key]
    if (!Number.isFinite(at?.x) || !Number.isFinite(at?.z)) throw Error('No street position for ' + key)
    return { ...nearest(at), name: at.name || spec.name, radius: at.radius ?? 1.5, ...(at.house && { house: at.house }) }
  }
  let opening = s.intro !== undefined
  for (const spec of stories) {
    const done = finished(s, spec.id)
    if (done && spec.id === 'post') continue
    const at = spec.street ? { ...spec.street.start, name: spec.name, radius: 1.5 } : place(spec, spec.start.place)
    const actor = spec.actors[spec.start.contact]
    // (A story in the street is started by the very person who stands there in it.)
    const opener = spec.street?.start.who, one = opener && spec.street.people[opener]
    const { g } = spec.street && !one ? { g: new T.Group() } : person(one?.look || actor.model || 'porter')
    if (one) g.rotation.y = spec.street.start.yaw ?? 0
    if (one?.size) g.scale.multiplyScalar(one.size)
    g.updateMatrix = T.Object3D.prototype.updateMatrix // ground() already includes the street height
    const name = actor.name || spec.name
    const pin = { ...at, id: 'story:' + spec.id, type: 'quest', name: escape(actor.label || name), sub: escape(spec.name), act: 'storyContact ' + spec.id }
    g.visible = !done && !waiting(s, spec.id)
    if (g.visible) pins.push(pin)
    contacts.push({ spec, at, g, name, pin })
  }
  const slot = id => s.receipts?.stories?.slots?.[id]
  function tracked() {
    const id = !opening && replaying(s)
    return contacts.find(c => !waiting(s, c.spec.id) && (id ? c.spec.id === id :
      slot(c.spec.id)?.data?.followed === true && !finished(s, c.spec.id)))
  }
  function show(c) {
    c.g.visible = true
    if (!local(c.at) || c.g.parent === root) return
    c.g.position.set(c.at.x, ground(c.at.x, c.at.z), c.at.z)
    root.add(c.g)
  }
  // First Day can also end outside the runtime, in the old lessons.
  function graduated() {
    if (!opening || s.intro !== undefined) return false
    opening = false
    for (const c of contacts) {
      if (c.spec.id === 'post' || finished(s, c.spec.id)) continue
      show(c)
      pins.push(c.pin)
    }
    return true
  }
  // The people of a story played in the street belong to the story, not to one step of it: they stand there before he comes and stay when he goes.
  const troupes = new Map()
  let bill = null // whose people the speech panel's names mean
  function troupe(spec) {
    let t = troupes.get(spec.id)
    if (!t) troupes.set(spec.id, (t = street(spec.street, { p, view, root, host, ground: (x, z) => local({ x, z }) ? ground(x, z) : null, still: () => !!globalThis.document?.body.classList.contains('still') })))
    return t
  }
  const seen = id => {
    const run = playing(s, id), step = current(s, id)
    return { at: step?.at ?? Infinity, flags: specOf(id).street.flags(run?.quests?.['st-' + id]?.flags, run?.receipts?.stories?.slots?.[id]?.data) }
  }
  const specOf = id => contacts.find(c => c.spec.id === id).spec
  const onStreet = () => !!visit?.contact.spec.street
  // (Also while the last words of a finished story are said: then no step is on any more, but they all still stand there.)
  view.storyCast?.(Object.defineProperties(name => bill?.spot(name), { here: { get: () => !!onStreet() }, all: { get: () => bill?.cast ?? [] }, props: { get: () => bill?.props ?? [] } }))
  const near = at => local(at) && distance(p, at) <= at.radius + 1.5
  const visible = () => !!visit && (!bout || !!bout.custom)
  const hands = () => !bout && !onStreet() && !!visit && !visit.button && near(visit.at) &&
    (visit.spoken || ['object', 'count', 'choose'].includes(visit.step.type) ||
      visit.world?.hands === true || visit.people?.active)
  function removePin(c) {
    const i = pins.indexOf(c.pin)
    if (i >= 0) pins.splice(i, 1)
  }
  function contact(id) {
    const c = contacts.find(c => c.spec.id === id && c.g.visible)
    if (!c || waiting(s, id) || bout || film) return false
    function offer() {
      if (!near(c.at) || !c.g.visible || bout || film) return
      host.close()
      if (c.spec.street) return void (start(id) && onStreet() && near(visit.at) && visit.world.go())
      const verb = current(s, id) ? 'Resume' : 'Talk'
      host.display('quest', escape(c.spec.name), '<p>' + escape(c.name) + '</p>' +
        (c.spec.start.line ? '<p>' + escape(c.spec.start.line) + '</p>' : '') +
        host.actions(host.btn(verb, 'storyStart ' + id, true)))
    }
    if (near(c.at)) offer()
    else travel({ ...c.at, type: 'talk', id: c.spec.start.contact, arrival: offer })
    return true
  }
  // A story he follows before its first Talk: the pin and the arrow show the contact, and nothing has begun. Older builds keep s.aim and don't read it.
  const aimed = () => visit || !s.aim ? null : contacts.find(c => c.spec.id === s.aim && c.g.visible && !waiting(s, s.aim) && !slot(s.aim))
  let aimNear = false
  function track(id) {
    const c = contacts.find(c => c.spec.id === id && c.g.visible)
    if (!c || waiting(s, id) || bout || film) return false
    if (visit?.contact === c || aimed() === c) return host.picked?.(), save(), host.close(), hud(), true
    if (current(s, id)) return start(id, true)
    if (visit) pause()
    s.aim = id
    host.picked?.() // (he follows something again, and it is this)
    save()
    host.close()
    hud()
    return true
  }
  // (at: a journey that begins with it starts where its first scene is, not at the contact.)
  function start(id, at = false) {
    const c = contacts.find(c => c.spec.id === id && c.g.visible)
    if (!c || waiting(s, id) || bout || film || !at && !near(c.at)) return false
    host.close()
    // The lessons may be over while the prologue still keeps the barge shut.
    if (c.spec.canStart && !guard(c, () => c.spec.canStart(s), false)) {
      notify('Finish the First Day to open the barge route.')
      return false
    }
    if (!follow(s, id, s.receipts?.stories?.slots?.[id] ? null : source())) {
      notify('Could not protect this save. Story paused.')
      return false
    }
    delete s.aim
    host.picked?.()
    save()
    if (current(s, id)) select(c)
    else moveOn(c, {})
    return true
  }
  // Retire all callbacks before cleanup. Even a broken leave or dispose
  // must let the city take the next frame and leave the last save playable.
  function fault(v, error) {
    if (!v || v.failed) return
    v.failed = true
    console.warn(error)
    if (visit !== v) return
    release()
    try { notify('Story paused. Speak to the contact to retry.') } catch {}
    hud()
  }
  function guard(v, fn, fallback) {
    try {
      const result = fn()
      if (result?.then) result.catch(error => fault(v, error))
      return result
    } catch (error) {
      fault(v, error)
      return fallback
    }
  }
  // A finished story can dress its street without owning the camera or input.
  // The entry itself reserves the place during import and cancels late arrivals.
  const revisits = stories.filter(spec => spec.revisit).map(({ id, places, revisit }) =>
    ({ id, at: places[id + ':' + revisit.place], load: revisit.load }))
  function dropRevisit(site) {
    const v = site.live
    if (!v) return
    site.live = null
    guard(v, () => v.scene?.removeFromParent())
    guard(v, () => v.world?.dispose?.())
  }
  function revisitNearby() {
    if (!revisits.length) return
    const busy = visit || bout || !root.parent || host.inFight?.()
    for (const site of revisits) {
      const { id, at } = site
      if (busy || switches[id] === false || !at || !local(at) || !s.quests?.['st-' + id]?.done || distance(p, at) >= 24) {
        dropRevisit(site)
        continue
      }
      if (site.live || distance(p, at) > 16) continue
      const v = site.live = {}
      guard(v, async () => {
        const module = await site.load()
        if (site.live !== v) return
        const ctx = context({ s, p, view, floor: ground })
        v.scene = ctx.scene
        v.world = await module.revisit(ctx)
        if (site.live !== v) return v.world?.dispose?.()
        root.add(v.scene)
      })
    }
  }
  function release() {
    const old = visit
    // Leaving can fire callbacks synchronously. Retire their token first.
    visit = pending = film = shot = null
    if (old?.contact.spec.street) troupe(old.contact.spec).leave()
    if (old && finished(s, old.contact.spec.id)) old.contact.g.visible = false
    if (old?.contact.g.visible && !pins.includes(old.contact.pin)) pins.push(old.contact.pin)
    if (old?.at.house) guard(old, () => view.fillSeats?.(old.at.house[0]))
    old?.people?.clear()
    guard(old, () => old?.clear?.())
    guard(old, () => old?.world?.leave?.())
    if (bout) {
      const fight = bout
      if (fight.custom) guard(old, () => fight.ring?.leave())
      else {
        bout = null
        guard(old, () => fight.stop())
        guard(old, () => fight.end('left', report()))
      }
    }
    guard(old, () => old?.world?.dispose())
    old?.ctx?.scene.removeFromParent()
  }
  function finish(c, result, after) {
    save()
    if (after && visit?.contact === c) {
      const scene = after.run ? after : { seconds: after.seconds ?? 3,
        lines: [{ at: 0, who: after.who, text: after.text }], run() {} }
      film = { scene, t: 0, line: null, closing: visit, onEnd: () => moveOn(c, result) }
      host.stop()
      play(0)
      return hud()
    }
    moveOn(c, result)
  }
  function moveOn(c, result) {
    if (!result.next) {
      if (c.spec.street) {
        const page = () => host.finale?.(c.spec, earned(c.spec), typeof c.spec.street.end === 'function' ? c.spec.street.end(seen(c.spec.id).flags) : c.spec.street.end)
        troupe(c.spec).finish(Infinity, result.skipped ? null : page)
      }
      c.g.visible = false
      removePin(c)
    }
    const opened = graduated()
    if (opened && !result.next) {
      release()
      resume()
      hud()
    } else if (visit?.contact === c) select(result.next ? c : tracked(), !!result.next)
    else hud()
    if (result.rejoined) notify("From here it's new")
    if (result.exitOpening) host.exitOpening?.()
  }
  // All the story paid him, for the page of the finished quest.
  function earned(spec) {
    const sum = { gold: 0, xp: {}, items: {}, kit: [], unlocks: [], papers: [] }, paid = s.receipts?.stories?.paid || {}
    for (const a of spec.actions) for (const g of [a.award, ...a.awards || []]) {
      if (!g || !paid[spec.id + ':' + g.key]) continue
      const { key, choice, ...award } = g, due = spec.purse ? spec.purse(s, key, award) : award
      sum.gold += due.denarii || 0
      for (const k of ['xp', 'items']) for (const [name, n] of Object.entries(due[k] || {})) sum[k][name] = (sum[k][name] || 0) + n
      for (const k of ['kit', 'papers']) sum[k].push(...due[k] || [])
    }
    return sum
  }
  const skippable = c => c?.spec.skip && !visit?.retry && !replaying(s) && current(s, c.spec.id) && !bout && !film
  const legacy = spec => oldDone(s, spec)
  const canReplay = spec => spec.id !== 'post' && !replaying(s) && !bout && !film && (slot(spec.id) || legacy(spec))
  function replayStory(id, token) {
    const c = contacts.find(c => c.spec.id === id)
    if (!c || waiting(s, id) || !canReplay(c.spec)) return false
    if (token === undefined) {
      host.stop()
      host.display('quest', escape(c.spec.name), "<p>Play it again from the start? You keep everything you've earned.</p>" +
        host.actions(host.btn('Cancel', 'close') + host.btn('Play from the start', 'storyReplay ' + id + ' ' + (slot(id)?.token ?? -1), true)))
      return true
    }
    host.close()
    if (!replay(s, id, Number(token), slot(id) ? null : source())) {
      notify('Could not start the replay.')
      return false
    }
    host.picked?.()
    save()
    if (current(s, id)) select(c)
    else moveOn(c, {})
    return true
  }
  function skipStory(id, token) {
    const c = contacts.find(c => c.spec.id === id)
    if (!skippable(c)) return false
    if (token === undefined) {
      host.stop()
      host.display('quest', escape(c.spec.name), '<p>Skip the rest of this story?</p>' +
        host.actions(host.btn('Keep playing', 'close', true) +
          host.btn('Skip story', 'storySkip ' + id + ' ' + s.receipts.stories.slots[id].token)))
      return true
    }
    const result = guard(visit, () => skip(s, id, Number(token)), { ok: false })
    host.close()
    if (result.ok) finish(c, { ...result, skipped: true })
    else notify('Could not skip this story.')
    return result.ok
  }
  function select(contact, movingOn = false) {
    release()
    if (!contact) return hud()
    revisits.forEach(dropRevisit)
    const { spec } = contact, { id } = spec
    show(contact)
    removePin(contact) // the tracked marker now owns this place
    const step = current(s, id)
    const cast = spec.street && troupe(spec)
    if (cast) bill = cast
    const at = cast ? cast.at(step, seen(id)) : place(spec, step.goal.place)
    const v = visit = { contact, step, at, verb: cast ? cast.beat.verb : step.goal.verb, text: cast ? cast.beat.goal : step.goal.text }
    v.button = step.type === 'talk' && speech(v.verb) || step.type === 'scene' ||
      step.type === 'choose' && step.menu === true || v.verb === 'Leave'
    // Keep the last touch clear even after the tracker changes to Go.
    if (movingOn && !cast && !near(at)) v.walkFrom = { x: p.x, z: p.z }
    if (at.house) guard(v, () => view.fillSeats?.(...at.house)) // [building, how full]: this scene needs its audience
    // The real goal remains available to leg() and the barge on either bank.
    // Build its world only after the right scenery has arrived.
    if (!local(at)) return hud()
    const run = playing(s, id)
    const { token, data: { followed, ...data } } = run.receipts.stories.slots[id]
    const live = () => visit === v && local(at) && (replaying(s) === id ? s.receipts.storyReplay.slot : slot(id))?.token === token
    function perform(action, evidence, after) {
      if (!live() || !cast && !near(at) && step.type !== 'fight') return { ok: false, stale: true }
      const result = act(s, id, action, token, evidence)
      if (result.ok) finish(contact, result, after)
      return result
    }
    const camera = {
      hold(pos, look, seconds, { fov = 49, hideHero = false } = {}) {
        if (live() || film?.closing === v) shot = { eye: point(pos), aim: point(look), left: seconds || Infinity, fov, pov: hideHero }
      },
      release() { if (live() || film?.closing === v) shot = null },
    }
    const ctx = v.ctx = context({
      ...host, s: run, camera, data, act: perform,
      say(who, text) {
        if (!live()) return
        // A world can speak in mount, before it has returned its hands flag.
        if (!film && !bout && !v.button && near(at)) {
          v.spoken = true
          v.who = who
          v.text = text
          return hud()
        }
        if (host.say) return host.say(who, text)
        return host.notify([who, text].filter(Boolean).join(' · '))
      },
      sound(value, duration) {
        if (!live()) return
        const values = Array.isArray(value) ? value : [value]
        if (values.length && values.every(Number.isFinite)) return host.sound?.(values, duration)
        for (const key of values)
          if (typeof key === 'string' && Object.hasOwn(cues, key)) host.sound?.(cues[key])
      },
      floor: (x, z) => live() && local({ x, z }) ? ground(x, z) : null,
      clearing(at, radius) {
        if (!live() || !Number.isFinite(at?.x) || !Number.isFinite(at.z) || !Number.isFinite(radius) || radius <= 0) return false
        v.clear?.()
        const circle = clearing(at, radius, view.region ? walkable : crowdGround)
        view.storyClearing?.(circle, p)
        const stop = v.clear = () => {
          if (v.clear !== stop) return
          v.clear = null
          view.storyClearing?.(null, p)
        }
        return stop
      },
      prompt(verb, fn, { who, text, kind } = {}) {
        if (!live()) return
        v.who = who
        v.text = text || step.goal.text
        v.button = typeof fn === 'function' && allowed(verb, kind)
        v.verb = verb
        if (typeof fn === 'function' && /^(retry|try again)$/i.test(verb)) v.retry = fn
        v.run = fn
        hud()
      },
      checkpoint(value) {
        if (!live() || !checkpoint(s, id, value)) return false
        save()
        return true
      },
      play(scene, { onEnd }) {
        if (!live() || film || bout || !scene?.run) return false
        film = { scene, onEnd, t: 0, line: null }
        host.stop()
        play(0)
        hud()
        return true
      },
      fight(def, { mount, onEnd, commit, after, ...options }) {
        if (!live() || bout || film || !def || typeof onEnd !== 'function') return false
        v.retry = null
        const fight = bout = { end: onEnd, custom: !!mount }
        const end = (status, extra, q) => {
          if (bout !== fight) return
          bout = shot = null
          guard(v, () => {
            const stats = report(q, extra), men = q?.foes?.map(({ x, z, yaw }) => ({ x, z, yaw }))
            if (status === 'won' && (commit || after)) {
              const evidence = { ...stats, ...(commit === true ? {} : commit), status }
              const result = perform(step.id, evidence, after)
              return onEnd(status, stats, result)
            }
            if (status === 'lost' && options.retry !== false && live()) {
              v.retry = () => ctx.fight(def, { ...options, mount, onEnd, commit, after, phase: stats.phase })
              host.stop()
            }
            return onEnd(status, stats, null, men)
          })
          // (leaves: outside this fight there is nothing to do at its place, so leaving it leaves the story, with Go to come back.)
          if (status === 'left' && options.leaves) queueMicrotask(() => visit === v && !bout && pause())
          hud()
        }
        try {
          if (mount) {
            host.stop()
            fight.ring = ring(ctx, def, { ...options, mount, onEnd: end })
          } else {
            fight.stop = (host.startArena || startArena)(def, { ...(cast && options), story: id + ':' + step.id, phase: options.phase, onEnd: end })
          }
        } catch (error) {
          fault(v, error)
          end('left')
          return false
        }
        hud()
        return true
      },
    })
    for (const key of ['sound', 'say', 'prompt', 'play', 'fight', 'act', 'checkpoint']) {
      const fn = ctx[key]
      ctx[key] = (...args) => guard(v, () => fn(...args), key === 'act' ? { ok: false } : false)
    }
    ctx.commit = ctx.act
    Object.assign(ctx, goods(s))
    v.people = companions(ctx)
    ctx.follow = (actor, options) => live() && v.people.follow(actor, options)
    if (cast) {
      v.world = cast
      cast.enter(step, ctx, seen(id))
      return hud()
    }
    root.add(ctx.scene)
    v.run = () => {
      if (step.type === 'choose') {
        pending = choice => perform(step.id, { choice })
        const buttons = step.options.map(option => {
          const key = option.id ?? option
          return host.btn(escape(option.label || key), 'storyChoice ' + key)
        })
        return host.display('quest', escape(step.goal.text), host.actions(buttons.join('')))
      }
      if (step.type === 'scene') return ctx.play(step.scene, { onEnd: () => perform(step.id) })
      if (step.type === 'fight') return ctx.fight(step.fight, { onEnd: status => perform(step.id, { status }) })
      return perform(step.id)
    }
    hud()
    v.ready = Promise.resolve().then(() => spec.world()).then(module => {
      if (!live()) return
      const world = module.mount(ctx)
      if (!live()) return world.dispose()
      v.world = world
      hud()
    }).catch(error => fault(v, error))
  }
  function play(dt, skip = false) {
    const f = film
    const { scene, onEnd } = f
    f.t = skip ? scene.seconds : Math.min(scene.seconds, f.t + dt)
    scene.run(visit.ctx, f.t)
    if (film !== f) return
    const line = scene.lines?.findLast(l => l.at <= f.t) ?? null
    if (line !== f.line) {
      f.line = line
      hud()
    }
    if (f.t === scene.seconds) {
      film = shot = null
      guard(visit, onEnd)
      hud()
    }
  }
  function advance() {
    if (!visible()) return !!aimed() && contact(aimed().spec.id)
    if (onStreet() && !bout?.custom) return near(visit.at) ? visit.world?.go() : walkOn(visit), true
    if (bout?.ring) { bout.ring.leave(); return true }
    if (film) { guard(visit, () => play(0, true)); return true }
    const v = visit
    if (v.retry) {
      const retry = v.retry
      v.retry = null
      guard(v, retry)
      hud()
      return true
    }
    if (!near(v.at)) {
      // Use Rome's conversation distance so Lucius stops beside the speaker. He walks every metre himself (Cameron, 26 Dec 2026).
      walkOn(v)
    } else if (v.world) {
      if (v.button) guard(v, () => v.run())
      else v.ctx.say(v.who || v.contact.spec.name, v.text)
    }
    return true
  }
  function walkOn(v) {
    if (v.contact.spec.street) return travel({ ...(v.world?.approach() ?? v.at), arrival: () => v.world && visit?.world === v.world && near(visit.at) && visit.world.go() }) // (across the river there is no world yet)
    const talk = v.step.type === 'talk' ? { id: v.contact.spec.start.contact, type: 'talk' } : {}
    travel({ ...v.at, ...talk, arrival: () => {
      // A barge trip remounts the visit before resuming this walk.
      const here = visit
      if (here?.contact !== v.contact || here.step !== v.step || !near(v.at)) return
      hud()
      reached(here)
    } })
  }
  // A step that is only a way there is done when he gets there, however he came.
  function reached(v) {
    if (v.step.type === 'reach') v.ready?.then(() => {
      if (v === visit && near(v.at)) v.ctx.act(v.step.id)
    })
  }
  const pick = (x, y) => guard(visit, () => cast(x, y))
  function cast(x, y) {
    if (!root.parent || !visit?.world || visit.retry || film || bout && !bout.ring) return
    const { ctx, world } = visit
    // On a walk, only the reachable find can claim street input.
    const find = !bout && world.road && world.find
    if (!bout && !ctx.tap && !world.tap) return
    if (!bout && (world.road ? !find : !near(visit.at))) return
    const camera = view.drawnCamera || view.camera
    if (!camera) return
    const canvas = view.renderer.domElement
    const { left, top, width, height } = canvas.getBoundingClientRect?.() ||
      { left: 0, top: 0, width: canvas.clientWidth, height: canvas.clientHeight }
    const ray = new T.Raycaster()
    ray.setFromCamera(new T.Vector2((x - left) / width * 2 - 1, 1 - (y - top) / height * 2), camera)
    const scene = bout?.ring?.scene || ctx.scene
    scene.updateWorldMatrix(true, true)
    const hit = ray.intersectObject(find || scene).find(({ object }) => {
      for (let o = object; o; o = o.parent) if (!o.visible) return false
      return true
    })
    if (!hit && bout?.ring) {
      const plane = new T.Plane(new T.Vector3(0, 1, 0), -(ground(p.x, p.z) ?? 0))
      const point = ray.ray.intersectPlane(plane, new T.Vector3())
      if (point) return { hit: { point, object: null }, ray }
    }
    return { hit, ray }
  }
  function dispatch(hit) {
    if (bout?.ring) {
      guard(visit, () => bout.ring.tap(hit))
      return true
    }
    const { ctx, world } = visit
    visit.touched = true
    return guard(visit, () => ctx.tap ? ctx.tap(hit) : world.tap(hit), true) !== false
  }
  // Claim a single pointer only over a real story object. Capture its point
  // before it moves, and retire the gesture with the visit that received it.
  function press(x, y) {
    const from = pick(x, y)?.hit
    if (!from) return
    const owner = visit, fight = bout
    // A world with a drag of its own also sees the finger on its way, in viewport pixels.
    const move = !fight && owner.world?.drag && ((x, y) => { if (visit === owner && !bout && !film) guard(owner, () => owner.world.drag({ x, y })) })
    return Object.assign((x, y, drag, seconds) => {
      if (visit !== owner || fight !== bout) return true
      const end = pick(x, y)
      if (!end) return true
      const hit = end.hit || (drag ? { object: null } : { ...from })
      if (drag) {
        hit.dragFrom = from.point.clone()
        hit.dragObject = from.object
        if (!end.hit) {
          const plane = new T.Plane(new T.Vector3(0, 1, 0), -from.point.y)
          hit.point = end.ray.ray.intersectPlane(plane, new T.Vector3())
          if (!hit.point) {
            // Above the horizon, project through the release at the start's depth.
            plane.setFromNormalAndCoplanarPoint(end.ray.camera.getWorldDirection(new T.Vector3()), from.point)
            hit.point = end.ray.ray.intersectPlane(plane, new T.Vector3())
            if (!hit.point) return true
          }
        }
      }
      if (seconds >= .47) hit.held = seconds
      return dispatch(hit)
    }, move && { move })
  }
  function tap(x, y) {
    if (bout && !bout.ring || !root.parent) return false
    if (film || visit?.retry) return true
    if (onStreet() && !bout) {
      if (visit.world?.touched(x, y)) return advance()
      if (!visit.world?.held) return greet(x, y)
      visit.world.hold(null) // (it does nothing there; the tap itself does what it always does)
      return false
    }
    const hit = pick(x, y)?.hit
    if (hit && dispatch(hit)) return true
    if (shot || bout) return true
    return greet(x, y)
  }
  // Whoever has a story to tell.
  function greet(x, y) {
    for (const c of contacts) {
      if (c.g.parent !== root || !c.g.visible || distance(p, c.at) > 30) continue
      const [u, v, depth] = view.screen(c.at, 1)
      if (depth < 0 || depth > 1 || Math.hypot(x - u, y - v) > 28) continue
      return visit?.contact === c ? advance() : contact(c.spec.id)
    }
    return false
  }
  // Detach before view.enter frees the old root, including on a failed trip.
  function depart() {
    for (const t of troupes.values()) {
      t.clear()
      for (const site in t.doubles) view.showActor?.(site, true)
    }
    view.storyRoom?.(null)
    revisits.forEach(dropRevisit)
    release()
    root.removeFromParent()
    root.clear()
  }
  function arrive() {
    if (root.parent || host.crossing?.()) return
    view.rootAt().add(root)
    for (const c of contacts) if (c.g.visible) show(c)
    resume()
    revisitNearby()
  }
  function pause() {
    if (aimed()) return delete s.aim, save(), hud()
    if (!visit || !follow(s, null)) return
    save()
    select(tracked())
  }
  function resume() {
    const active = tracked()
    if (!active) return
    const { id } = active.spec
    if (replaying(s) !== id && hasWages(id)) {
      if (!follow(s, id)) return notify('Could not reconcile this save. Story paused.')
      save()
    }
    if (current(s, id)) select(active)
    else if (finished(s, id)) moveOn(active, {})
  }
  arrive()
  globalThis.__story = () => ({ goal: visit?.at && { x: visit.at.x, z: visit.at.z }, near: !!visit && near(visit.at), step: visit?.step.id, fight: !!bout, cast: bill?.cast, lens: view.how }) // test hook
  return {
    depart, arrive,
    get ready() { return visit?.ready },
    get atGoal() { return visible() && near(visit.at) },
    // Played in the street: the city's own bars, stick and camera stay throughout.
    get street() { return onStreet() },
    meets(site) { return onStreet() && !bout && !!visit.world?.who(site) },
    people(dt) {
      if (!root.parent) return
      // The people of a story not yet begun stand round whoever starts it.
      for (const { spec } of contacts) if (spec.street?.start.who && !slot(spec.id) && !waiting(s, spec.id) && !finished(s, spec.id) &&
        local(spec.street.start) && distance(p, spec.street.start) < 80) troupe(spec).know({ at: spec.actions[0].at, flags: {} })
      for (const [id, t] of troupes) {
        if (current(s, id)) t.know(seen(id))
        guard(visit, () => t.tick(dt))
      }
      // (One and the same person: as soon as the cast has him, the stand-in is not drawn. He can still be tapped.)
      for (const c of contacts) if (c.spec.street?.start.who) for (const o of c.g.children) o.visible = !troupes.get(c.spec.id)?.has(c.spec.street.start.who)
      if (onStreet() && visit.world && !bout) Object.assign(visit.at, visit.world.goal()) // (people walk: the arrow goes with them)
      view.storyRoom?.([...troupes.values()].map(t => t.room).find(Boolean) || null)
      for (const t of troupes.values()) for (const [site, away] of Object.entries(t.doubles)) view.showActor?.(site, !away)
    },
    get goal() { return visible() || onStreet() ? visit.at : aimed()?.at || null },
    // The step he is on, and whether somebody comes along or the way itself is the step (litters.js).
    get trip() { return visit ? { story: visit.contact.spec.id, step: visit.step.id, led: !!(visit.world?.road || visit.people?.active) } : null },
    get said() { const c = aimed(); return visible() ? [visit.contact.spec.name, visit.text] : c ? [c.spec.name, 'Find ' + c.name] : null },
    get holdNotices() {
      return !!(this.presentation || visit?.walkFrom || visit && !visit.world && near(visit.at))
    },
    get filming() { return !!film },
    get settling() { return !!bill?.settling },
    get presentation() {
      if (film) return !film.closing && !visit.touched && hands() ? 'hands' : 'scene'
      if (onStreet() && !bout?.custom) return ''
      if (bout) return bout.custom ? 'ring' : 'street'
      if (visit?.retry) return 'retry'
      return (visit?.world || visit?.spoken) && hands() ? 'hands' : ''
    },
    get health() { return guard(visit, () => bout?.ring?.health, '') },
    get ring() { return bout?.ring },
    get shot() { return visible() ? shot || (linger > 0 && !bout && held.visit !== visit && (held.visit.at === visit.at && near(visit.at) || visit.ctx?.data.ridden) ? held.shot : null) : null },
    get line() {
      const c = aimed()
      if (c) return [c.spec.name, 'Find ' + c.name, near(c.at) ? 'Talk' : 'Go']
      if (onStreet() && !bout?.custom) return [visit.contact.spec.name, visit.text, near(visit.at) ? visit.verb : 'Go']
      if (!visible()) return null
      if (visit.retry && !film && !bout) return ['', '', 'Retry']
      if (bout?.ring) return [visit.who || visit.contact.spec.name, visit.text, 'Leave']
      if (film && !film.line?.text?.trim()) return ['', '', '']
      return film ? [film.line.who || visit.contact.spec.name, film.line.text, 'Skip'] :
        [visit.who || visit.contact.spec.name, visit.text, !near(visit.at) ? 'Go' : !visit.world ? '…' : visit.button ? visit.verb : 'Hint']
    },
    strip(el, button) {
      const line = this.line
      if (!line) return
      el.querySelector('strong').textContent = line[0]
      el.querySelector('span').textContent = line[1]
      button.textContent = line[2]
      button.title = line[1]
    },
    asks(done) { pending = done },
    choice(key) {
      const choose = pending
      pending = null
      host.close()
      choose?.(key)
    },
    contact, start, track, advance, tap, press, skipStory, replayStory,
    get skipId() { return skippable(visit?.contact) ? visit.contact.spec.id : null },
    // What he carries for the story he is on, and the one he is about to use.
    get items() { return onStreet() ? visit.world?.items || [] : [] },
    hold(key) { return onStreet() ? (visit.world?.hold(key), visit.world?.held) : null },
    // The city's own work is done at the place of the step; whether a place of the city is the place of the step.
    did(n) { return onStreet() && !bout && !!visit.world?.did(n) },
    serves(n) { return onStreet() && !bout && n?.type !== 'gather' && Number.isFinite(n?.x) && !!visit.world?.here(n) },
    // Its lines for the Quests page (journal.js): each story once, also where its old version was finished.
    rows() {
      const out = []
      for (const c of contacts) {
        const { spec } = c, { id } = spec
        if (waiting(s, id)) continue
        const again = canReplay(spec), done = finished(s, id), replay = replaying(s) === id, begun = !!slot(id) && !done
        const now = visit?.contact === c || !visit && aimed() === c, old = !replay && !done && !begun && legacy(spec)
        if (!replay && !done && !old && !begun && !c.g.visible) continue
        const step = begun && current(s, id), at = now && visit ? visit.at : step ? place(spec, step.goal.place) : c.at
        out.push({ id: 'st-' + id, name: spec.name, replaces: spec.replaces, now, old,
          status: replay || begun ? 'active' : done || old ? 'done' : 'ready',
          step: replay ? 'You’re playing it again.' : now && visit ? visit.text : step ? step.goal.text : spec.start.tease || c.name,
          at: local(at) ? at : null,
          act: replay ? now ? 'close' : 'storyLeave' : done || old ? again ? 'storyReplay ' + id : '' : 'storyTrack ' + id,
          more: replay ? [['Leave replay', 'storyLeave']] : done || old ? [] :
            [skippable(c) && ['Skip', 'storySkip ' + id], begun && again && ['Start again', 'storyReplay ' + id]].filter(Boolean) })
      }
      return out
    },
    frame(dt) {
      if (graduated() && !visit) resume()
      revisitNearby()
      const c = aimed(), by = !!c && near(c.at)
      if (by !== aimNear) (aimNear = by), hud() // (Go, or Talk)
      if (!visible()) return
      if (onStreet() && !bout?.custom) { // (a ring of its own has a clock of its own)
        const at = visit.world?.goal?.()
        if (at) Object.assign(visit.at, at)
        const here = near(visit.at)
        if (here !== visit.here) (visit.here = here), hud()
        return
      }
      for (const { g, at } of contacts) if (g.parent === root) g.rotation.y = Math.atan2(p.x - at.x, p.z - at.z)
      if (shot && (shot.left -= dt) <= 0) shot = null
      if (shot) (held = { shot, visit }), (linger = 0.35)
      else if (linger > 0) linger -= dt
      if (bout?.ring) guard(visit, () => bout.ring.tick(dt))
      else if (film) guard(visit, () => play(dt))
      else if (visit.retry) return
      else {
        const here = near(visit.at)
        const walked = visit.walkFrom && (here || distance(p, visit.walkFrom) > .2)
        if (here !== visit.here || walked) {
          const came = here && visit.here === false
          if (walked) visit.walkFrom = null
          visit.here = here
          hud()
          if (came) reached(visit)
        }
        const v = visit, following = v.people?.active
        guard(v, () => {
          v.people?.tick(dt)
          return v.world?.tick?.(dt)
        })
        if (visit === v && following !== v.people?.active) hud()
      }
    },
    pause,
    dispose() {
      depart()
      for (const c of contacts) {
        removePin(c)
        c.g.traverse(m => m.geometry?.dispose())
      }
    },
  }
}
