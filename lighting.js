// M1 fix round (F4): cheap dusk and night looks for the city scene. Only colours and
// intensities change (sky, fog, sun, hemisphere): no new lights, no new shadows, so the
// cost is nil. Quest steps ask for one with `light: 'dusk' | 'night'` (or a whole quest
// with quest.light); lightFor() picks it, and the day look comes back afterwards.
// No DOM: Node-testable with three's classes.
import { Color } from 'three'

export const presets = {
  dusk: { sky: 0xe0a27c, fog: 0xc98d72, sun: 0xffa45c, sunI: 1.55, hemiSky: 0xb09ad0, hemiGround: 0x7d4a3a, hemiI: 1.08, lamp: 1 },
  night: { sky: 0x131b31, fog: 0x1a2239, sun: 0x9db3ea, sunI: 0.5, hemiSky: 0x5a6ba0, hemiGround: 0x33251f, hemiI: 0.82, lamp: 1 },
}
// The look a quest step wants (step.light, else the quest's), or 'day'.
export function lightFor(quest, step) {
  const name = step?.light ?? quest?.light
  return presets[name] ? name : 'day'
}
// rig: { scene, sun, hemi }. set(name) starts a short fade to that look ('day' or null
// restores the look the scene had when lighting() was called); tick(dt) runs it.
export function lighting({ scene, sun, hemi }, seconds = 1.2) {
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
  })
  const day = read()
  const look = (name) => {
    const p = presets[name]
    if (!p) return day
    const c = (v) => new Color(v)
    return { sky: c(p.sky), fog: c(p.fog), sun: c(p.sun), sunI: p.sunI, hemiSky: c(p.hemiSky), hemiGround: c(p.hemiGround), hemiI: p.hemiI, lamp: p.lamp }
  }
  let current = 'day',
    from = day,
    to = day,
    u = 1
  function apply(k) {
    scene.background.copy(from.sky).lerp(to.sky, k)
    scene.fog.color.copy(from.fog).lerp(to.fog, k)
    sun.color.copy(from.sun).lerp(to.sun, k)
    sun.intensity = from.sunI + (to.sunI - from.sunI) * k
    hemi.color.copy(from.hemiSky).lerp(to.hemiSky, k)
    hemi.groundColor.copy(from.hemiGround).lerp(to.hemiGround, k)
    hemi.intensity = from.hemiI + (to.hemiI - from.hemiI) * k
    lamp = from.lamp + (to.lamp - from.lamp) * k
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
      from = read()
      to = look(next)
      u = 0
      return true
    },
    tick(dt) {
      if (u >= 1) return
      u = Math.min(1, u + (dt || 0) / seconds)
      apply(u * u * (3 - 2 * u))
    },
  }
}
