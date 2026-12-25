import * as T from 'three'
import { regionOf } from '../regions.js'
import { person } from '../art.js'
import { elevation } from '../geography.js'
import { distance, nearest, walkable } from '../world.js'
import { startArena } from '../arena-view.js'
import { context } from './ctx.js'
import { registerStories, current, finished, follow, checkpoint, act } from './engine.js'

// The build validates the full registry. The shipped game only imports enabled slots.
export async function load(host, switches) {
  const specs = await Promise.all(Object.keys(switches).filter(k => switches[k]).map(async id => {
    const { story } = await import('./' + id + '/story.js')
    if (story?.id !== id) throw Error('Wrong story in ' + id)
    return story
  }))
  return runtime(host, registerStories(specs))
}

const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const point = v => Array.isArray(v) ? [...v] : [v.x, v.y, v.z]
const floor = (x, z) => Number.isFinite(x) && Number.isFinite(z) && walkable(Math.round(x), Math.round(z)) ? elevation(x, z) : null

// One action owns one world. Every callback, including one from a late import,
// belongs to that visit and the token it started with.
export function runtime(host, stories) {
  const { s, p, view, save, hud, notify, travel, source } = host
  const contacts = [], pins = host.mapExtras || []
  const ground = (x, z) => floor(x, z) == null ? null : (view.floor?.(x, z) ?? elevation(x, z))
  let visit, shot, film, bout, pending
  const root = new T.Group()
  const local = at => regionOf(at) === (view.region ?? null)
  const place = (spec, key) => {
    const at = spec.places[key]
    if (!Number.isFinite(at?.x) || !Number.isFinite(at?.z)) throw Error('No street position for ' + key)
    return { ...nearest(at), name: at.name || spec.name, radius: at.radius ?? 1.5 }
  }
  for (const spec of stories) {
    if (finished(s, spec.id)) continue
    const at = place(spec, spec.start.place)
    const actor = spec.actors[spec.start.contact]
    const { g } = person(actor.model || 'porter')
    const name = actor.name || spec.name
    const pin = { ...at, id: 'story:' + spec.id, type: 'quest', name: escape(name), sub: escape(spec.name), act: 'storyContact ' + spec.id }
    pins.push(pin)
    contacts.push({ spec, at, g, name, pin })
  }
  const near = at => local(at) && distance(p, at) <= at.radius + 1.5
  const visible = () => !!visit && !bout
  function removePin(c) {
    const i = pins.indexOf(c.pin)
    if (i >= 0) pins.splice(i, 1)
  }
  function contact(id) {
    const c = contacts.find(c => c.spec.id === id && c.g.visible)
    if (!c || bout || film) return false
    function offer() {
      if (!near(c.at) || !c.g.visible || bout || film) return
      host.close()
      const verb = current(s, id) ? 'Resume' : 'Talk'
      host.display('quest', escape(c.spec.name), '<p>' + escape(c.name) + '</p>' +
        host.actions(host.btn(verb, 'storyStart ' + id, true)))
    }
    if (near(c.at)) offer()
    else travel({ ...c.at, type: 'talk', id: c.spec.start.contact, arrival: offer })
    return true
  }
  function start(id) {
    const c = contacts.find(c => c.spec.id === id && c.g.visible)
    if (!c || bout || film || !near(c.at)) return false
    host.close()
    if (!follow(s, id, current(s, id) ? null : source())) {
      notify('Could not protect this save. Story paused.')
      return false
    }
    save()
    select(c)
    return true
  }
  function release() {
    const old = visit
    // Leaving can fire callbacks synchronously. Retire their token first.
    visit = pending = film = shot = null
    if (old?.contact.g.visible && !pins.includes(old.contact.pin)) pins.push(old.contact.pin)
    old?.world?.leave?.()
    if (bout) {
      const fight = bout
      bout = null
      fight.stop()
      fight.end('left')
    }
    old?.world?.dispose()
    old?.ctx?.scene.removeFromParent()
  }
  function select(contact) {
    release()
    if (!contact) return hud()
    const { spec } = contact, { id } = spec
    removePin(contact) // the tracked marker now owns this place
    const step = current(s, id)
    const at = place(spec, step.goal.place)
    const v = visit = { contact, step, at, verb: step.goal.verb, text: step.goal.text }
    // The real goal remains available to leg() and the barge on either bank.
    // Build its world only after the right scenery has arrived.
    if (!local(at)) return hud()
    const { token, data: { followed, ...data } } = s.receipts.stories.slots[id]
    const live = () => visit === v && local(at) && s.receipts?.stories?.slots[id]?.token === token
    function perform(action, evidence) {
      if (!live() || !near(at) && step.type !== 'fight') return { ok: false, stale: true }
      const result = act(s, id, action, token, evidence)
      if (result.ok) {
        // The existing tutorial exit owns graduation and its normal save.
        if (id === 'post' && step.exitOpening && s.intro != null) host.exitOpening()
        else save()
        if (result.next) select(contact)
        else {
          contact.g.visible = false
          select(null)
        }
      }
      return result
    }
    const camera = {
      hold(pos, look, seconds) {
        if (live()) shot = { eye: point(pos), aim: point(look), left: seconds || Infinity }
      },
      release() { if (live()) shot = null },
    }
    const ctx = v.ctx = context({
      ...host, camera, data, act: perform,
      floor: (x, z) => live() && local({ x, z }) ? ground(x, z) : null,
      prompt(verb, fn) {
        if (!live()) return
        v.verb = verb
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
        return true
      },
      fight(def, { onEnd }) {
        if (!live() || bout || film || !def) return false
        const fight = bout = { end: onEnd }
        fight.stop = (host.startArena || startArena)(def, {
          story: id + ':' + step.id,
          onEnd(status) {
            if (bout !== fight) return
            bout = null
            onEnd(status)
            hud()
          },
        })
        hud()
        return true
      },
    })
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
    }).catch(error => {
      console.warn(error)
      if (live()) {
        release()
        notify('Could not load this part. Speak to the contact to retry.')
        hud()
      }
    })
  }
  function play(dt, skip = false) {
    const f = film
    const { scene, onEnd } = f
    f.t = skip ? scene.seconds : Math.min(scene.seconds, f.t + dt)
    scene.run(visit.ctx, f.t)
    if (film !== f) return
    const line = scene.lines.findLast(l => l.at <= f.t) ?? null
    if (line !== f.line) {
      f.line = line
      hud()
    }
    if (f.t === scene.seconds) {
      film = shot = null
      onEnd()
      hud()
    }
  }
  function advance() {
    if (!visible()) return false
    if (film) { play(0, true); return true }
    const v = visit
    if (!near(v.at)) {
      // Use Rome's conversation distance so Lucius stops beside the speaker.
      const talk = v.step.type === 'talk' ? { id: v.contact.spec.start.contact, type: 'talk' } : {}
      travel({ ...v.at, ...talk, arrival: () => {
        // A barge trip remounts the visit before resuming this walk.
        const here = visit
        if (here?.contact !== v.contact || here.step !== v.step || !near(v.at)) return
        hud()
        if (here.step.type === 'reach') here.ready?.then(() => {
          if (here === visit && near(here.at)) advance()
        })
      } })
    } else if (v.world) v.run()
    return true
  }
  function tap(x, y) {
    if (bout || !root.parent) return false
    if (film) return true
    if (visit?.world?.tap && near(visit.at)) {
      const ray = new T.Raycaster()
      ray.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), view.camera)
      const hit = ray.intersectObject(visit.ctx.scene)[0]
      if (hit && visit.world.tap(hit) !== false) return true
    }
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
    release()
    root.removeFromParent()
    root.clear()
  }
  function arrive() {
    if (root.parent || host.crossing?.()) return
    view.rootAt().add(root)
    for (const { g, at } of contacts) if (g.visible && local(at)) {
      g.position.set(at.x, ground(at.x, at.z), at.z)
      root.add(g)
    }
    const active = contacts.find(c => current(s, c.spec.id) && s.receipts.stories.slots[c.spec.id].data.followed === true)
    if (active) select(active)
  }
  arrive()
  return {
    depart, arrive,
    get ready() { return visit?.ready },
    get goal() { return visible() ? visit.at : null },
    get shot() { return visible() ? shot : null },
    get line() {
      if (!visible()) return null
      return film ? [film.line?.who || visit.contact.spec.name, film.line?.text || '', 'Skip'] :
        [visit.contact.spec.name, visit.text, !near(visit.at) ? 'Go' : visit.world ? visit.verb : '…']
    },
    strip(el, button) {
      const line = this.line
      if (!line) return
      el.querySelector('strong').textContent = line[0]
      el.querySelector('span').textContent = line[1]
      button.textContent = line[2]
      button.title = line[1]
    },
    choice(key) {
      const choose = pending
      pending = null
      host.close()
      choose?.(key)
    },
    contact, start, advance, tap,
    frame(dt) {
      if (!visible()) return
      for (const { g, at } of contacts) if (g.parent === root) g.rotation.y = Math.atan2(p.x - at.x, p.z - at.z)
      if (shot && (shot.left -= dt) <= 0) shot = null
      if (film) play(dt)
      else {
        const here = near(visit.at)
        if (here !== visit.here) {
          visit.here = here
          hud()
        }
        visit.world?.tick?.(dt)
      }
    },
    pause() {
      if (!visit || !follow(s, null)) return
      release()
      save()
      hud()
    },
    dispose() {
      depart()
      for (const c of contacts) {
        removePin(c)
        c.g.traverse(m => m.geometry?.dispose())
      }
    },
  }
}
