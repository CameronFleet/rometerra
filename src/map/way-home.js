// The way home for somebody who came here through a door from elsewhere: rome.home({ x, z, name }) (index.html, main.js) puts a pin on
// both maps and a small warm light in the air above that place. This file is only fetched when that is asked for. Nothing is saved.
import * as T from 'three'
import { bounds, elevation } from './geography.js'
import { chartOf, rome } from './map.js'
import { homeGate, opensFor, without } from '../city/home-gate.js'

// up: metres from the ground to the middle of the light, well above a gate (the city's own are 10 to 12 m tall); wide: the whole glow.
// It is gone when he stands below it (`near`: his distance on the ground) and when the lens comes close, so that it never lies over a face.
export const GLOW = { up: 16, wide: 5, near: [9, 24], lens: [8, 18], far: [380, 300], breath: 7 }
const ease = (d, [none, full]) => { const k = Math.max(0, Math.min(1, (d - none) / (full - none))); return k * k * (3 - 2 * k) }
// Over the arch between the Porta Fontinalis and Caesar's Forum (home-gate.js) it lies lower and flatter, along the top of the wall on the city's
// side: an upright phone sees no higher. Its lower edge, faint already, stays 0.6 m above the opening (6.9 m), and he may stand right below it.
// out: metres before the middle of the wall, clear of the cornice.
export const OVER = { up: 9.35, wide: 9, high: 3.7, out: 1.95, near: [-1, 0], lens: [5, 10], far: GLOW.far, breath: GLOW.breath }
// How much of the light there is. t: seconds, or null with less motion.
export const glowing = (him, lens, t, how = GLOW) => ease(him, how.near) * ease(lens, how.lens) * ease(lens, how.far) * (t === null ? 0.92 : 0.92 + 0.06 * Math.sin((t * 2 * Math.PI) / GLOW.breath))

// What was asked for as a place on the map, or null if it can't be one.
export function homeAt(q) {
  const x = q?.x, z = q?.z, [x0, x1, z0, z1] = bounds
  if (!Number.isFinite(x) || !Number.isFinite(z) || x < x0 || x > x1 || z < z0 || z > z1 || chartOf({ x, z }) !== rome) return null
  const name = typeof q.name === 'string' ? q.name.replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40).trim() : '' // (the map writes it into the page)
  return { x, z, name: name || 'The way home' }
}

const AIR = [[0, 'rgba(255,250,226,1)'], [0.13, 'rgba(255,240,190,.98)'], [0.22, 'rgba(255,205,110,.72)'], [0.45, 'rgba(255,170,70,.26)'], [1, 'rgba(255,150,50,0)']],
  WALL = [[0, 'rgba(255,252,232,1)'], [0.16, 'rgba(255,242,190,1)'], [0.3, 'rgba(255,200,92,.9)'], [0.52, 'rgba(255,152,48,.6)'], [0.76, 'rgba(255,132,36,.22)'], [1, 'rgba(255,130,36,0)']] // (stronger: it lies on yellow stone, in full sun)
function picture(stops) {
  const cv = document.createElement('canvas'), c = cv.getContext('2d')
  cv.width = cv.height = 128
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (const [at, color] of stops) g.addColorStop(at, color)
  c.fillStyle = g
  c.fillRect(0, 0, 128, 128)
  const map = new T.CanvasTexture(cv)
  map.colorSpace = T.SRGBColorSpace
  return map
}
// One picture: it always faces the lens, or lies before the wall of the gate. It looks after itself, and only in the frames in which it is drawn at all.
function light(p, over) {
  const how = over ? OVER : GLOW, look = { map: picture(over ? WALL : AIR), transparent: true, depthWrite: false, fog: false }
  const o = over ? new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ ...look, side: T.DoubleSide })) : new T.Sprite(new T.SpriteMaterial(look))
  o.name = 'way home'
  o.scale.set(how.wide, how.high || how.wide, 1)
  if (over) o.rotation.y = homeGate.yaw
  o.raycast = () => {} // (a tap goes through it)
  o.onBeforeRender = (_, __, camera) => {
    const still = document.body.classList.contains('still')
    o.material.opacity = glowing(Math.hypot(p.x - o.position.x, p.z - o.position.z), camera.position.distanceTo(o.position), still ? null : performance.now() / 1000, how)
  }
  return o
}

export function wayHome({ view, p, mapExtras }) {
  let glow = null, pin = null, before = false
  const dark = () => {
    glow?.removeFromParent()
    glow?.material.map.dispose()
    glow?.material.dispose()
    if (before) glow?.geometry.dispose() // (a sprite's belongs to all of them)
    glow = null
  }
  const off = () => {
    const i = mapExtras.indexOf(pin)
    if (i >= 0) mapExtras.splice(i, 1)
    dark()
    pin = null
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
      const over = opensFor(at), spot = over ? without(0, OVER.out) : at
      if (over !== before) dark()
      before = over
      glow ||= light(p, over)
      glow.position.set(spot.x, elevation(spot.x, spot.z) + (over ? OVER.up : GLOW.up), spot.z)
      view.add(glow, at)
    },
  }
}
