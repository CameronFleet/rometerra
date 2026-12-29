import * as T from 'three'
import { person, free } from './parts/props.js'
import { sites, walkable } from '../src/city/world.js'
import { journey } from '../src/map/roads.js'
import { thingBoxes } from '../src/buildings/room-shot.js'
const { RingGeometry, Mesh, MeshBasicMaterial, Group } = T

// The shared street player. A story with a street script is played in the real city: its people stand in the street as
// anybody else does, he walks up to them, taps, and they talk in the city's own speech panel. Nothing here holds the
// camera, clears the street, hides Lucius or touches the bars. The steps, the pay and the saves stay with the engine:
// one thing to do (a "beat") may settle several of them, one after another.
//
// Script (stories/<id>/street.js):
//   start    where a new player stands
//   people   { key: { name, look, size?, head? (in a helmet: [height, half its width] in metres, as drawn), wear?(figure), sheds?, pace?, city?, stays: (at, flags) => spot | 'with' | 'gone' | null } }
//            (in a fight he looks as he stood there; sheds: except for what he wears)
//   things   { key: { at: {x,z}, face?, stand?, tall?, parts: [{ draw(group), from?, until?, flame? }] } }
//   beats    [{ steps, who | thing, verb, goal, say?, near?, buttons?, work?, fight?, after?, proof?, item? }]
//            fight: a street fight (foes: the people who fight, default `who`; meet: they walk to another place for it, he goes there too; a talk can wait as well, for everybody in a list of keys); play(ctx, done, goal): a real game of its own
//            (a race, a bout on the sand), done(proof) when it is won, done(null) when it is lost or left; won: the proof the tests play it with
//   items    { key: { name, icon, from, until, about } }  what he carries for the story, from step position `from` up to `until`
//   end      the closing words on the page of the finished story, or flags => words
const { hypot, atan2, min, max, exp, sin, PI } = Math
const gap = (a, b) => hypot(a.x - b.x, a.z - b.z)
const value = (v, ...args) => typeof v === 'function' ? v(...args) : v
const SEEN = 80 // they stand there long before he can make them out
const AWAY = 45 // and nobody goes, or changes places, nearer than this

export function street(script, { p, view, root, ground, host, still = () => false }) {
  const people = new Map(), things = new Map(), doubles = {}
  let space = null
  const trail = [] // his last footsteps: { x, z, d }
  let held = null // the thing out of his bag he is about to use
  let time = 0, state = null, queue = null, ctx = null, step = null, called = '', ring, fighting = false
  const flags = () => state?.flags || {}
  const beatOf = id => script.beats.find(b => b.steps.includes(id))
  const spec = key => script.people[key]
  const stay = key => value(spec(key).stays, state.at, flags())
  const open = (x, z) => walkable(Math.round(x), Math.round(z)) && ground(x, z) != null

  // --- where they stand ---------------------------------------------------------------------------------------------
  function dress(fig, { wear, size, sheds }, fights) {
    if (!fights || !sheds) wear?.(fig)
    if (size) fig.g.scale.multiplyScalar(size)
  }
  function put(key, x, z, yaw = 0) {
    let a = people.get(key)
    if (!a) {
      const fig = person(root, spec(key).look, x, z)
      dress(fig, spec(key))
      const shade = new Mesh(new T.CircleGeometry(.55, 16), new MeshBasicMaterial({ color: 0x573325, transparent: true, opacity: .22, depthWrite: false }))
      shade.rotation.x = -PI / 2
      shade.position.y = .03
      fig.g.add(shade)
      people.set(key, (a = { key, fig, x, z, yaw, seed: people.size * 1.7 }))
    }
    Object.assign(a, { x, z, yaw })
    a.fig.g.position.set(x, ground(x, z) ?? 0, z)
    a.fig.g.rotation.y = yaw
    return a
  }
  function drop(a) {
    people.delete(a.key)
    free(a.fig.g)
  }
  const facing = spot => spot.yaw ?? atan2((spot.look?.x ?? p.x) - spot.x, (spot.look?.z ?? p.z) - spot.z)
  // Behind him on open paving, for somebody who comes along after a reload or a crossing.
  function behind(i) {
    const back = (view.faces ?? 0) + PI
    for (const r of [1.8 + i * .9, 1.4, 2.4]) for (const turn of [0, .5, -.5, 1, -1, 1.5, -1.5]) {
      const q = { x: p.x + sin(back + turn) * r, z: p.z + Math.cos(back + turn) * r }
      if (open(q.x, q.z)) return q
    }
    return { x: p.x, z: p.z }
  }
  function walk(a, to, speed, dt) {
    const d = gap(a, to)
    if (d < .03) return false
    const k = min(1, speed * dt / d)
    const turn = atan2(to.x - a.x, to.z - a.z) - a.yaw
    a.x += (to.x - a.x) * k
    a.z += (to.z - a.z) * k
    if (d > .12) a.yaw += atan2(sin(turn), Math.cos(turn)) * (1 - exp(-dt * 11))
    return true
  }
  function face(a, to, dt) {
    const turn = atan2(to.x - a.x, to.z - a.z) - a.yaw
    a.yaw += atan2(sin(turn), Math.cos(turn)) * (1 - exp(-dt * 7))
  }
  function footsteps() {
    const last = trail.at(-1)
    if (!last) return void trail.push({ x: p.x, z: p.z, d: 0 })
    const d = gap(last, p)
    if (d > 6) { // carried across the river, or put down somewhere
      trail.length = 0
      trail.push({ x: p.x, z: p.z, d: 0 })
      for (const a of people.values()) if (a.with) a.with = null
      return true
    }
    if (d > .2) trail.push({ x: p.x, z: p.z, d: last.d + d })
    while (trail.length > 2 && trail.at(-1).d - trail[1].d > 34) trail.shift()
  }
  function along(at) {
    let i = trail.length - 1
    while (i > 0 && trail[i - 1].d > at) i--
    const b = trail[i], a = trail[i - 1]
    if (!a || at >= b.d) return b
    const k = max(0, (at - a.d) / (b.d - a.d || 1))
    return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k }
  }
  // Someone who comes along walks in his footsteps, each a little further back.
  function company(a, i, dt) {
    const head = trail.at(-1).d, back = 1.7 + i * 1.05
    if (a.with == null) {
      if (gap(a, p) > 26) {
        const q = behind(i)
        a.x = q.x, a.z = q.z
      }
      let best = Infinity
      a.with = head - back
      for (const q of trail) if (gap(a, q) < best) (best = gap(a, q)), (a.with = q.d)
    }
    const to = max(a.with, head - back)
    a.with += min(to - a.with, (2.4 + (to - a.with) * 2.2) * dt)
    a.with = max(a.with, trail[0].d)
    const at = along(a.with), d = gap(a, at)
    if (gap(at, p) < 1.2) { // (his footsteps cross where he stands, after a fight above all: a step aside, never into him)
      const near = gap(a, p)
      if (near > 1.9) return walk(a, at, 2.4 + d * 3.2, dt)
      if (near >= 1.3) return false
      const way = near > .05 ? atan2(a.x - p.x, a.z - p.z) : a.yaw + PI + i
      for (const turn of [0, .6, -.6, 1.2, -1.2, 2, -2, PI]) {
        const q = { x: p.x + sin(way + turn) * 1.6, z: p.z + Math.cos(way + turn) * 1.6 }
        if (open(q.x, q.z)) return walk(a, q, 2.4, dt)
      }
      return false
    }
    return d > .18 && walk(a, at, 2.4 + d * 3.2, dt)
  }
  function stands(a, spot, dt) {
    a.with = null
    const d = gap(a, spot)
    if (d < .25) { a.path = null; return false }
    if (d > 70 || a.path === false) { // too far to go on foot: he changes places when nobody is by
      if (gap(a, p) > AWAY && gap(spot, p) > AWAY) put(a.key, spot.x, spot.z, facing(spot))
      return false
    }
    a.path ||= journey(a, spot, 0)?.map(({ x, z }) => ({ x, z })) || false
    if (!a.path) return false
    while (a.path.length && gap(a, a.path[0]) < .3) a.path.shift()
    return walk(a, a.path[0] || spot, spec(a.key).pace ?? 3, dt)
  }
  // He runs for it, and is only gone once he is out of sight.
  function flees(a, dt) {
    if (gap(a, p) > AWAY) return drop(a), true
    if (!a.path) {
      for (let i = 0; i < 12 && !a.path?.length; i++) {
        const way = atan2(a.x - p.x, a.z - p.z) + Math.ceil(i / 2) * (i % 2 ? 1 : -1) * .5
        const to = { x: Math.round(a.x + sin(way) * 60), z: Math.round(a.z + Math.cos(way) * 60) }
        if (open(to.x, to.z)) a.path = journey(a, to, 0)?.map(({ x, z }) => ({ x, z }))
      }
      a.path ||= []
    }
    while (a.path.length && gap(a, a.path[0]) < .3) a.path.shift()
    return a.path.length ? walk(a, a.path[0], 6.2, dt) : false
  }
  function populate(dt) {
    if (page && !queue && gap(page, p) > 1.2) turn()
    if (staying && gap(staying, p) > 1.2) staying = null // (he has gone on without waiting for the end)
    let i = 0, made = 0
    for (const key of Object.keys(script.people)) {
      const q = spec(key)
      if (q.city) continue
      const want = staying?.who.has(key) ? staying.who.get(key) : state.done && people.has(key) ? people.get(key).last : stay(key)
      let a = people.get(key)
      if (!want) { if (a && gap(a, p) > AWAY) drop(a); continue }
      if (a && q.instead && gap(a, p) > SEEN * 1.3) { drop(a); continue } // (she is in one place at a time)
      if (!a) {
        if (want === 'gone' || state.done || made) continue
        const spot = want === 'with' ? behind(i) : want
        if (gap(spot, p) > SEEN) continue
        a = put(key, spot.x, spot.z, facing(spot))
        made++ // one a frame: nobody costs him a stutter
      }
      a.last = want
      if (a.fight) { a.fig.g.visible = false; continue }
      a.fig.g.visible = true
      if (state.done && gap(a, p) > AWAY * 1.4) { drop(a); continue }
      let moving
      if (want === 'gone') { moving = flees(a, dt); if (!people.has(key)) continue }
      else if (want === 'with' && !state.done) moving = company(a, i, dt)
      else moving = want === 'with' ? false : stands(a, want, dt)
      if (want === 'with') i++
      if (!moving && want !== 'gone' && gap(a, p) < 7) face(a, p, dt)
      const y = ground(a.x, a.z)
      a.fig.g.position.set(a.x, y ?? a.fig.g.position.y, a.z)
      a.fig.g.rotation.y = a.yaw
      a.fig.move((still() ? 0 : time) + a.seed, dt, moving)
    }
  }
  // The crowd leaves room for a fight before he comes, and closes up slowly afterwards.
  function widen(dt) {
    const beat = step && beatOf(step.id), want = !state.done && beat?.room
    if (want && !space) space = { ...want }
    else if (!want && space && (space.r -= dt * 1.2) < .05) space = null
    // Whoever stands somewhere else for the story is not at the usual place meanwhile; both are far out of sight of each other.
    for (const [key, q] of Object.entries(script.people)) if (q.instead) doubles[q.instead] = people.has(key)
  }
  // --- things to lay a hand on -------------------------------------------------------------------------------------
  function furnish() {
    for (const [key, q] of Object.entries(script.things || {})) {
      let t = things.get(key)
      if (!q.parts) continue
      if (!t) {
        if (state.done || gap(q.at, p) > SEEN) continue
        const g = new Group()
        g.name = 'street:' + key
        g.position.set(q.at.x, ground(q.at.x, q.at.z) ?? 0, q.at.z)
        g.rotation.y = q.at.yaw || 0
        t = { g, parts: q.parts.map(part => {
          const o = new Group()
          part.draw(o)
          g.add(o)
          return { ...part, o }
        }) }
        root.add(g)
        things.set(key, t)
      } else if (state.done && gap(q.at, p) > AWAY * 1.4) {
        free(t.g)
        things.delete(key)
        continue
      }
      for (const part of t.parts) {
        part.o.visible = state.at >= (part.from ?? 0) && state.at < (part.until ?? Infinity)
        // Flames lick up and lean, each in its own time; smoke goes up and thins out.
        if (part.flame && !still()) part.o.children.forEach((c, i) => {
          const f = c.userData.flame ||= { y: c.scale.y, at: c.position.y, x: c.position.x }
          if (c.userData.smoke) {
            const k = (time * .35 + i * .37) % 1
            c.position.y = f.at + k * 2.6
            c.position.x = f.x + sin(time + i) * .2 * k
            c.scale.setScalar(.5 + k * 1.2)
            c.material.opacity = .42 * (1 - k)
          } else {
            c.scale.y = f.y * (1 + .22 * sin(time * 9 + i * 2.3) + .1 * sin(time * 17 + i))
            c.rotation.z = .13 * sin(time * 5 + i * 1.7)
          }
        })
      }
    }
    const beat = step && beatOf(step.id), at = beat?.thing && !fighting && !state.done && goal()
    if (!at) { if (ring) ring.visible = false; return }
    if (!ring) {
      ring = new Mesh(new RingGeometry(.62, .8, 32), new MeshBasicMaterial({ color: 0xffc64a, transparent: true, opacity: .85, depthWrite: false }))
      ring.rotation.x = -PI / 2
      root.add(ring)
    }
    ring.visible = gap(at, p) < 40
    ring.position.set(at.x, (ground(at.x, at.z) ?? 0) + .07, at.z)
    if (!still()) ring.scale.setScalar(1 + .06 * sin(time * 3.2))
  }
  // --- the thing to do now -----------------------------------------------------------------------------------------
  let staying = null // the people of the closing lines, where they stood before the step moved on: { x, z, who }
  function spotOf(key) {
    const q = spec(key)
    if (!q) return null
    if (q.city) return { x: sites[q.city].x, z: sites[q.city].z, site: q.city }
    const a = people.get(key), s = state && (staying?.who.get(key) ?? stay(key))
    // (On his way to a place far off he is looked for there: he changes places while nobody sees him.)
    if (a && !(s && typeof s === 'object' && gap(a, s) > 70)) return { x: a.x, z: a.z }
    return s && typeof s === 'object' ? { x: s.x, z: s.z } : null
  }
  // (Two of that name, one of them the city's own a few streets off: the nearer one.)
  const named = name => Object.keys(script.people).filter(k => spec(k).name === name && (people.has(k) || spec(k).city))
    .map(k => [k, spotOf(k)]).sort((a, b) => (a[1] ? gap(a[1], p) : 1e9) - (b[1] ? gap(b[1], p) : 1e9))[0]?.[0]
  function goal() {
    const beat = step && beatOf(step.id)
    if (!beat) return null
    const to = beat.meet && !fighting && stay(beat.who), at = to?.x != null ? to : beat.who ? spotOf(beat.who) : script.things[beat.thing].at
    const name = beat.who ? spec(beat.who).name : beat.place || ''
    return { x: at?.x ?? p.x, z: at?.z ?? p.z, name: beat.place || name, radius: beat.thing ? script.things[beat.thing].reach ?? 1.6 : 1.7, type: 'talk',
      tall: beat.who ? 2.55 * (spec(beat.who).size ?? 1) + .35 : script.things[beat.thing].tall ?? 2.2, over: beat.thing && script.things[beat.thing].face }
  }
  // Where he stops: a step short of whoever he talks to, on the side he comes from; on the ring itself where something stands behind it.
  function approach() {
    const beat = step && beatOf(step.id), at = goal()
    if (!at) return null
    const { radius, name } = at, thing = beat.thing && script.things[beat.thing]
    if (thing?.stand) return { ...thing.stand, radius, name } // (beside it, so that he doesn't hide what he works on)
    if (thing?.face && !thing.parts) return at
    const way = atan2(p.x - at.x, p.z - at.z), r = beat.who ? 2.1 : 1.15
    for (let i = 0; i < 16; i++) {
      const a = way + Math.ceil(i / 2) * (i % 2 ? 1 : -1) * PI / 8
      const q = { x: at.x + sin(a) * r, z: at.z + Math.cos(a) * r }
      if (open(q.x, q.z)) return { ...q, radius, name }
    }
    return at
  }
  // Settle the steps of a beat in their order. Each one mounts the next, which comes back here.
  function drain() {
    if (!queue || !ctx) return false
    const at = queue.beat.steps.indexOf(step?.id)
    if (at < 0) return false
    const { beat, key } = queue
    const proof = value(beat.proof?.[step.id], key, ctx, flags()) || {}
    const now = step
    if (!ctx.commit(now.id, { worked: true, ...proof })?.ok && step === now) {
      queue = null
      host.notify('That didn’t take. Try again.')
    }
    return true
  }
  function settle(beat, key) {
    const before = new Map([...people].filter(([, a]) => gap(a, p) < 12).map(([k, a]) => [k, a.last]))
    // (After a fight they are not where they stood before it: who still has something to say says it there, and doesn't walk off meanwhile.)
    for (const [k, last] of before) if (last?.x != null) before.set(k, { ...last, x: people.get(k).x, z: people.get(k).z })
    queue = { beat, key }
    drain()
    queue = null
    const last = page
    const rows = value(beat.after, key, flags())
    // (The step has moved on, but whoever still has something to say says it before he goes.)
    const say = rows && !beat.aloud ? new Set(rows.map(q => q[0])) : null
    const stay = say && [...before].filter(([k]) => say.has(spec(k).name))
    if (stay?.length) staying = { x: p.x, z: p.z, who: new Map(stay) }
    if (last && rows?.length) return speech(beat, rows, [['Continue', 'close']], turn) // (the page of the finished quest waits for the last words)
    if (last) return turn()
    if (rows?.length) {
      if (beat.aloud) host.notify(rows[0].join(' · '), 6000)
      else return speech(beat, rows, [['Continue', 'close']], () => { staying = null; if (beat.on) go() })
    }
    if (beat.on) go()
  }
  // The page of the finished quest, once: when the last talk is shut, or he has walked away from it.
  let page = null
  function turn() {
    const show = page?.show
    page = staying = null
    show?.()
  }
  function speech(beat, rows, buttons, done) {
    // (Beaten men have gone by the closing lines: whoever does speak.)
    const who = spec(beat.who)?.name, name = rows.some(r => r[0] === who) ? who : rows.find(r => r[0] !== 'Lucius')?.[0] || who
    // (`role`: what stands under the name, where the city has somebody else of that name.)
    const roles = Object.fromEntries(Object.keys(script.people).map(spec).filter(q => q.role).map(q => [q.name, q.role]))
    host.speech(rows, { name, roles, title: script.name, buttons, done })
  }
  function labour(beat) {
    host.work({ ...goal(), label: beat.work.label, seconds: beat.work.seconds, talk: !!(beat.say && beat.after && !beat.aloud), done: () => settle(beat) })
  }
  // They are still on their way to where they fight (meet): it begins when they are there, or he has waited long enough.
  let waits = null
  const coming = beat => (Array.isArray(beat.meet) ? beat.meet : beat.foes || [beat.who]).some(k => { const a = people.get(k), to = stay(k); return a && to?.x != null && gap(a, to) > 1 })
  function meeting(dt) {
    if (!waits) return
    const { beat } = waits
    if (fighting || !step || beatOf(step.id) !== beat || gap(goal(), p) > goal().radius + 3) return void (waits = null)
    if (coming(beat) && (waits.left -= dt) > 0) return
    waits = null
    beat.fight ? battle(beat) : go(true, true)
  }
  // A fight in the street, by the city's own rules, where they stand.
  function battle(beat) {
    const men = (beat.foes || [beat.who]).map(k => people.get(k)).filter(Boolean), a = men[0]
    if (!a || fighting) return
    fighting = true
    for (const m of men) m.fight = true
    const back = () => { for (const m of men) m.fight = false; fighting = false }
    const ok = ctx.fight(value(beat.fight, flags()), { retry: false, quiet: true, title: beat.goal, start: beat.start, spots: men.map(m => ({ x: m.x, z: m.z })),
      dress(fig, i) { if (men[i]) dress(fig, spec(men[i].key), true) },
      onEnd(status, stats, _, ended) {
        back()
        men.forEach((m, i) => ended?.[i] && Object.assign(m, ended[i], { path: null }))
        if (status === 'won') return settle(beat, stats)
        host.notify(value(beat.lost, status), 6000)
      } })
    if (!ok) back()
  }
  // One of the city's real games (a race, a bout on the sand).
  function game(beat) {
    if (fighting) return
    fighting = true
    const on = step, done = proof => {
      if (step !== on || !fighting) return
      fighting = false
      if (proof) settle(beat, proof)
      else if (beat.lost) host.notify(value(beat.lost), 6000)
    }
    if (host.trial) return done(beat.won || { status: 'won' }) // (tests/street-stories.test.js: played without a picture)
    if (beat.play(ctx, done, goal()) === false) fighting = false
  }
  function go(there = false, waited = false) {
    const beat = step && beatOf(step.id)
    if (!beat || fighting) return false
    if (gap(goal(), p) > goal().radius + 1.5) return false
    // The last steps up to it he takes by himself, so that his hands are where the work is.
    const by = approach()
    if (!there && !beat.fight && gap(by, p) > (beat.thing ? .9 : .6)) {
      host.travel({ ...by, type: undefined, arrival: () => step && beatOf(step.id) === beat && go(true) })
      return true
    }
    const fits = [beat.item].flat().filter(k => carried().includes(k)), wrong = held && fits.length && !fits.includes(held) && held
    hold(null)
    if (wrong) return host.notify('Not the ' + lower(script.items[wrong].name) + '. Try the ' + lower(script.items[fits[0]].name) + '.', 4000), true
    if (beat.meet && !waited && coming(beat)) {
      if (!waits) waits = { beat, left: 8 }, host.notify(spec(beat.who).name + ' is on his way.', 2500)
      return true
    }
    if (beat.fight) return battle(beat), true
    const rows = value(beat.say, flags(), ctx)
    if (rows?.length) {
      const buttons = value(beat.buttons, flags(), ctx) || [['Continue', 'on']]
      speech(beat, rows, buttons, key => beat.play ? game(beat) : beat.work ? labour(beat) : settle(beat, key))
    } else if (beat.play) game(beat)
    else labour(beat)
    return true
  }
  // --- what he carries for the story -------------------------------------------------------------------------------
  const lower = t => t[0].toLowerCase() + t.slice(1)
  const carried = () => !state || state.done ? [] : Object.keys(script.items || {}).filter(k => {
    const q = script.items[k]
    return state.at >= (q.from ?? 0) && state.at < (q.until ?? Infinity) && (!q.when || q.when(flags()))
  })
  function hold(key) {
    held = key && carried().includes(key) ? key : null
    host.inHand?.(held && script.items[held])
  }
  // The city's own work at the place of the step (water drawn, wheat cut) is the step's work.
  function did(at) {
    const beat = step && beatOf(step.id)
    if (!beat?.work || !beat.thing || beat.say || fighting || !here(at)) return false
    settle(beat)
    return true
  }
  const here = at => {
    const beat = step && beatOf(step.id), q = beat?.thing && script.things[beat.thing]
    return !!q && min(gap(at, q.at), gap(at, q.face || q.at)) < 5.5
  }
  function shout() {
    const beat = step && beatOf(step.id)
    if (!beat?.near || called === beat.steps[0] || gap(goal(), p) > (beat.within ?? 15)) return
    called = beat.steps[0]
    host.notify(value(beat.near, flags()).join(' · '), 6000)
  }
  return {
    script, goal, go, approach, did, here, hold,
    get held() { return held },
    get items() { return carried().map(key => ({ key, ...script.items[key] })) },
    // Somebody of the cast stands there already (the one who starts the story, runtime.js).
    has(key) { return people.has(key) },
    // Where the step is to be done; asked before it is entered.
    at(next, seen) {
      step = next
      state = seen
      return goal()
    },
    get beat() { return step && beatOf(step.id) },
    get fighting() { return fighting },
    get settling() { return !!queue },
    // The engine's step he is on. No world is built or thrown away between two of them.
    enter(next, visit, seen) {
      step = next
      ctx = visit
      state = seen
      if (queue) drain()
      else if (beatOf(step.id)?.first === step.id) { // (a step that was only a film)
        queue = { beat: { steps: [step.id] } }
        drain()
        queue = null
      }
    },
    leave() { ctx = step = null; if (fighting) for (const a of people.values()) a.fight = false; fighting = false },
    finish(at, show) {
      hold(null)
      if (state) state = { ...state, at, done: true }
      step = ctx = null
      if (!show) return
      page = { show, x: p.x, z: p.z }
      if (!queue) turn() // (nobody has anything left to say: a skipped story, an old one)
    },
    know(seen) { state = seen },
    spot(name) { const k = named(name), q = k && spotOf(k); return q ? { ...q, size: spec(k).size ?? 1, head: spec(k).head, yaw: people.get(k)?.yaw } : null },
    who(site) { const b = step && beatOf(step.id); return !!b?.who && spec(b.who).city === site },
    touched(x, y) {
      const beat = step && beatOf(step.id)
      if (!beat || fighting) return false
      const at = goal()
      if (gap(at, p) > 40) return false
      for (const q of at.over ? [at, at.over] : [at]) for (const up of beat.who ? [1.5, .9, .3] : [1.4, .8, .2]) {
        const [u, v, depth] = view.screen(q, up)
        if (depth > 0 && depth < 1 && hypot(x - u, y - v) < 34) return true
      }
      return false
    },
    tick(dt) {
      if (!state) return
      time += dt
      footsteps()
      populate(dt)
      furnish()
      widen(dt)
      if (step) shout()
      meeting(dt)
    },
    clear() {
      for (const a of [...people.values()]) drop(a)
      for (const t of things.values()) free(t.g)
      if (ring) (ring.geometry.dispose(), ring.material.dispose(), ring.removeFromParent())
      ring = null
      things.clear()
      space = null
      for (const site in doubles) doubles[site] = false
      trail.length = 0
      step = ctx = state = queue = staying = waits = null
    },
    dispose() {}, // (a step ends; the people stay)
    get room() { return space },
    doubles,
    get empty() { return !people.size && !things.size },
    // What it has set down there (room-shot.js).
    get props() { return thingBoxes([...things.values()].map(t => t.g)) },
    get cast() { return [...people.values()].map(a => ({ key: a.key, x: a.x, z: a.z, size: spec(a.key).size ?? 1, shown: a.fig.g.visible, head: spec(a.key).head, yaw: a.yaw })) },
  }
}
