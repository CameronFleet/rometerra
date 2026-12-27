// The way home for somebody who came here through a door from elsewhere: rome.home({ x, z, name }) (index.html, main.js) puts a pin on
// both maps and a small warm light in the air above that place. This file is only fetched when that is asked for. Nothing is saved.
import * as T from 'three'
import { bounds, elevation } from './geography.js'
import { chartOf, rome } from './map.js'
import { opensFor } from './home-gate.js'

// up: metres from the ground to the middle of the light, well above a gate (the city's own are 10 to 12 m tall); wide: the whole glow.
// gate: over the arch between the Porta Fontinalis and Caesar's Forum (home-gate.js), which is 9 m high: clear of its opening, which ends at 6.9.
// It is gone when he stands below it (`near`: his distance on the ground) and when the lens comes close, so that it never lies over a face.
export const GLOW = { up: 16, wide: 5, near: [9, 24], gate: 10.4, lens: [8, 18], far: [380, 300], breath: 7 }
const ease = (d, [none, full]) => { const k = Math.max(0, Math.min(1, (d - none) / (full - none))); return k * k * (3 - 2 * k) }
// How much of the light there is. t: seconds, or null with less motion.
export const glowing = (him, lens, t) => ease(him, GLOW.near) * ease(lens, GLOW.lens) * ease(lens, GLOW.far) * (t === null ? 0.92 : 0.92 + 0.06 * Math.sin((t * 2 * Math.PI) / GLOW.breath))

// What was asked for as a place on the map, or null if it can't be one.
export function homeAt(q) {
  const x = q?.x, z = q?.z, [x0, x1, z0, z1] = bounds
  if (!Number.isFinite(x) || !Number.isFinite(z) || x < x0 || x > x1 || z < z0 || z > z1 || chartOf({ x, z }) !== rome) return null
  const name = typeof q.name === 'string' ? q.name.replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40).trim() : '' // (the map writes it into the page)
  return { x, z, name: name || 'The way home' }
}

function picture() {
  const cv = document.createElement('canvas'), c = cv.getContext('2d')
  cv.width = cv.height = 128
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (const [at, color] of [[0, 'rgba(255,250,226,1)'], [0.13, 'rgba(255,240,190,.98)'], [0.22, 'rgba(255,205,110,.72)'], [0.45, 'rgba(255,170,70,.26)'], [1, 'rgba(255,150,50,0)']]) g.addColorStop(at, color)
  c.fillStyle = g
  c.fillRect(0, 0, 128, 128)
  const map = new T.CanvasTexture(cv)
  map.colorSpace = T.SRGBColorSpace
  return map
}
// One picture that always faces the lens. It looks after itself, and only in the frames in which it is drawn at all.
function light(p) {
  const o = new T.Sprite(new T.SpriteMaterial({ map: picture(), transparent: true, depthWrite: false, fog: false }))
  o.name = 'way home'
  o.scale.set(GLOW.wide, GLOW.wide, 1)
  o.raycast = () => {} // (a tap goes through it)
  o.onBeforeRender = (_, __, camera) => {
    const still = document.body.classList.contains('still')
    o.material.opacity = glowing(Math.hypot(p.x - o.position.x, p.z - o.position.z), camera.position.distanceTo(o.position), still ? null : performance.now() / 1000)
  }
  return o
}

export function wayHome({ view, p, mapExtras }) {
  let glow = null, pin = null
  const off = () => {
    const i = mapExtras.indexOf(pin)
    if (i >= 0) mapExtras.splice(i, 1)
    glow?.removeFromParent()
    glow?.material.map.dispose()
    glow?.material.dispose()
    glow = pin = null
  }
  return {
    // A place: there. null: nowhere any more. Anything else: as it was.
    set(q) {
      if (q === null) return off()
      const at = homeAt(q)
      if (!at) return
      const next = { id: 'home', type: 'landmark', near: true, sub: 'The way home', ...at }, i = mapExtras.indexOf(pin)
      if (i >= 0) mapExtras[i] = next
      else mapExtras.push(next)
      pin = next
      glow ||= light(p)
      glow.position.set(at.x, elevation(at.x, at.z) + (opensFor(at) ? GLOW.gate : GLOW.up), at.z)
      view.add(glow, at)
    },
  }
}
