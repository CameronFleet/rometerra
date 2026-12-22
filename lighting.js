// M1 fix round (F4): cheap dusk and night looks for the city scene. Only colours and
// intensities change (sky, fog, sun, hemisphere): no new lights, no new shadows, so the
// cost is nil. Quest steps ask for one with `light: 'dusk' | 'night'` (or a whole quest
// with quest.light); lightFor() picks it, and the day look comes back afterwards.
// No DOM: Node-testable with three's classes.
import { Color } from 'three'
import { times } from './look.js'

export const presets = { dusk: times.dusk, night: times.night }
// The look a quest step wants (step.light, else the quest's), or 'day'.
export function lightFor(quest, step) {
  const name = step?.light ?? quest?.light
  return presets[name] ? name : 'day'
}
// rig: { scene, sun, hemi }. set(name) starts a short fade to that look ('day' or null
// restores the look the scene had when lighting() was called); tick(dt) runs it.
export function lighting({ scene, sun, hemi, heaven }, seconds = 1.2) {
  let lamp = 0 // 0 by day, 1 when the lamps are lit (landmark-view.js)
  const read = () => ({
    sky: scene.background.clone(),
    fog: scene.fog.color.clone(),
    sun: sun.color.clone(),
    sunI: sun.intensity,
    hemiSky: hemi.color.clone(),
    hemiGround: hemi.groundColor.clone(),
    hemiI: hemi.intensity,
    lamp,
    heaven: heaven?.userData.get(),
  })
  const day = read()
  let looks = null // a region's own three looks, or null for the city's
  const look = (name) => {
    const p = looks ? looks[name] : presets[name]
    if (!p) return day
    const c = (v) => new Color(v)
    return { sky: c(p.sky), fog: c(p.fog), sun: c(p.sun), sunI: p.sunI, hemiSky: c(p.hemiSky), hemiGround: c(p.hemiGround), hemiI: p.hemiI, lamp: p.lamp, heaven: heaven?.userData.of(p) }
  }
  const ease = (u) => u * u * (3 - 2 * u)
  let current = 'day',
    from = day,
    to = day,
    u = 1
  // A great building's room has a light of its own (great-view.js): laid over the city's by how far in he is. Colours
  // and strengths only: the sun never moves, so neither do the shadows. The sky stays as it is.
  let room = null, deep = 0, seen = null
  const LIT = ['sun', 'hemiSky', 'hemiGround'], STRONG = ['sunI', 'hemiI']
  const inner = () => {
    const p = room[current] || room.day
    return { ...Object.fromEntries(LIT.map((n) => [n, new Color(p[n])])), sunI: p.sunI, hemiI: p.hemiI }
  }
  function lay(dt) {
    if (!room) return
    const to = (seen.is === current ? seen : (seen = { is: current, from: seen.at ?? inner(), to: inner(), u: seen.at ? 0 : 1 }))
    to.u = Math.min(1, to.u + dt / seconds)
    to.at = Object.fromEntries([...LIT.map((n) => [n, to.from[n].clone().lerp(to.to[n], to.u)]), ...STRONG.map((n) => [n, to.from[n] + (to.to[n] - to.from[n]) * to.u])])
    const o = to.at
    sun.color.lerp(o.sun, deep)
    sun.intensity += (o.sunI - sun.intensity) * deep
    hemi.color.lerp(o.hemiSky, deep)
    hemi.groundColor.lerp(o.hemiGround, deep)
    hemi.intensity += (o.hemiI - hemi.intensity) * deep
  }
  function apply(k) {
    scene.background.copy(from.sky).lerp(to.sky, k)
    scene.fog.color.copy(from.fog).lerp(to.fog, k)
    sun.color.copy(from.sun).lerp(to.sun, k)
    sun.intensity = from.sunI + (to.sunI - from.sunI) * k
    hemi.color.copy(from.hemiSky).lerp(to.hemiSky, k)
    hemi.groundColor.copy(from.hemiGround).lerp(to.hemiGround, k)
    hemi.intensity = from.hemiI + (to.hemiI - from.hemiI) * k
    lamp = from.lamp + (to.lamp - from.lamp) * k
    heaven?.userData.blend(from.heaven, to.heaven, k)
  }
  return {
    get current() {
      return current
    },
    get lamp() {
      return lamp
    },
    set(name) {
      const next = presets[name] ? name : 'day'
      if (next === current) return false
      current = next
      if (room) apply(ease(u)) // the city's own light, without the room's
      from = read()
      to = look(next)
      u = 0
      return true
    },
    // Another place with looks of its own ({ day, dusk, night }), or null for home: no fade, the crossing's card covers it.
    place(own = null) {
      looks = own
      from = to = look(current)
      u = 1
      apply(1)
    },
    // The light of a room he is `k` of the way into (0: outside), or null.
    room(looks, k = 0) {
      const next = looks && k > 0.001 ? looks : null
      if (room && !next) apply(ease(u))
      if (room !== next) seen = {}
      room = next
      deep = k
    },
    tick(dt) {
      if (u < 1 || room) {
        u = Math.min(1, u + (dt || 0) / seconds)
        apply(ease(u))
      }
      lay(dt || 0)
    },
  }
}
